import logging
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text

from app.core.config import settings
from app.core.database import Base, SessionLocal, engine
from app.models.project import PROCESSING_STATUSES, Project, ProjectStatus

from app.api.auth import router as auth_router
from app.api.projects import router as projects_router
from app.api.upload import router as upload_router
from app.api.detection import router as detection_router
from app.api.chat import router as chat_router
from app.api.files import router as files_router

logger = logging.getLogger("uvicorn.error")


def _fail_interrupted_projects() -> None:
    """A server restart kills background jobs; don't leave projects spinning forever."""
    with SessionLocal() as db:
        stuck = db.query(Project).filter(Project.status.in_(PROCESSING_STATUSES))
        for project in stuck:
            project.status = ProjectStatus.FAILED
            project.error_message = "Processing was interrupted by a server restart. Upload the video again."
        db.commit()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Create tables on startup (dev convenience — use Alembic for prod)
    Base.metadata.create_all(engine)
    _fail_interrupted_projects()
    if settings.JWT_SECRET_KEY == "dev-only-secret":
        logger.warning("JWT_SECRET_KEY is not set, so tokens are signed with a public development key. Set it in backend/.env.")
    yield


app = FastAPI(title=settings.APP_NAME, version="0.1.0", lifespan=lifespan)


@app.exception_handler(Exception)
async def unhandled_exception_handler(_request, exc):
    """Return JSON for unhandled errors.

    Without this, Starlette's ServerErrorMiddleware re-raises and the browser
    reports a misleading CORS failure (because the error response bypasses
    CORSMiddleware). The real error goes to the server log, not to the client.
    """
    logger.exception("Unhandled error", exc_info=exc)
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})

# Any localhost port is fine: if Vite's default port 5173 is taken it silently moves to
# 5174, and a fixed list made every request fail with a confusing CORS error.
# For a deployed site, list its address in CORS_ORIGINS (comma separated).
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"^http://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_origins=[o.strip() for o in os.getenv("CORS_ORIGINS", "").split(",") if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok", "app": settings.APP_NAME}


@app.get("/health/db")
def health_db():
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return {"status": "ok", "database": "connected"}
    except Exception as exc:
        return {"status": "error", "detail": str(exc)}


app.include_router(auth_router)
app.include_router(projects_router)
app.include_router(upload_router)
app.include_router(detection_router)
app.include_router(chat_router)
app.include_router(files_router)