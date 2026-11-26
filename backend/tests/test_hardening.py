"""Input validation and token-scope rules (from the full project review)."""

from fastapi.testclient import TestClient

from app.core.database import SessionLocal
from app.main import app
from app.models.project import Project, ProjectStatus


def _client():
    return TestClient(app)


def _signup(client, email, password="secret123"):
    r = client.post("/auth/signup", json={"email": email, "password": password})
    assert r.status_code == 201, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_a_file_link_token_is_not_a_login():
    """File tokens travel in URLs (logs, referrers), so they must never work as an API login."""
    with _client() as client:
        headers = _signup(client, "scope@example.com")
        file_token = client.post("/files/token", headers=headers).json()["token"]
        r = client.get("/projects", headers={"Authorization": f"Bearer {file_token}"})
        assert r.status_code == 401
        # the normal login token still works
        assert client.get("/projects", headers=headers).status_code == 200


def test_signup_password_rules():
    with _client() as client:
        for bad in ("abc", "x" * 73, "é" * 40):  # too short, over 72 bytes, 80 bytes
            r = client.post("/auth/signup", json={"email": "pw@example.com", "password": bad})
            assert r.status_code == 422, f"{bad!r} should be refused"
        assert client.post("/auth/signup", json={"email": "pw@example.com", "password": "x" * 72}).status_code == 201


def test_login_still_accepts_short_passwords_of_older_accounts():
    with _client() as client:
        # an account created before the minimum existed, so insert it directly
        from app.models.user import User
        from app.utils.security import hash_password

        with SessionLocal() as db:
            db.add(User(email="old@example.com", password_hash=hash_password("abc")))
            db.commit()
        r = client.post("/auth/login", json={"email": "old@example.com", "password": "abc"})
        assert r.status_code == 200


def test_project_names_are_trimmed_and_limited():
    with _client() as client:
        headers = _signup(client, "names@example.com")
        for bad in ("", "   ", "x" * 121):
            assert client.post("/projects", json={"name": bad}, headers=headers).status_code == 422, repr(bad)
        r = client.post("/projects", json={"name": "  Main hall  "}, headers=headers)
        assert r.status_code == 201 and r.json()["name"] == "Main hall"
        pid = r.json()["id"]
        assert client.patch(f"/projects/{pid}", json={"name": " "}, headers=headers).status_code == 422
        assert client.patch(f"/projects/{pid}", json={"name": "Renamed"}, headers=headers).json()["name"] == "Renamed"


def test_calibration_sizes_must_be_positive():
    with _client() as client:
        headers = _signup(client, "calib@example.com")
        pid = client.post("/projects", json={"name": "Calibrate"}, headers=headers).json()["id"]
        for query in ("room_width_m=-5", "room_width_m=0", "room_height_m=-1", "room_width_m=5000"):
            assert client.get(f"/projects/{pid}/analytics?{query}", headers=headers).status_code == 422, query
        assert client.get(f"/projects/{pid}/analytics?room_width_m=4", headers=headers).status_code == 200


def test_a_splat_cannot_be_attached_while_the_scan_is_processing():
    with _client() as client:
        headers = _signup(client, "busy@example.com")
        pid = client.post("/projects", json={"name": "Busy"}, headers=headers).json()["id"]
        with SessionLocal() as db:
            project = db.get(Project, pid)
            project.status = ProjectStatus.DETECTING
            db.commit()
        r = client.post(f"/projects/{pid}/splat", files={"file": ("m.splat", b"x" * 64, "application/octet-stream")}, headers=headers)
        assert r.status_code == 409
