"""3D engine pieces that need no database: frame extraction and splat conversion."""


def test_ply_to_splat_converts_and_drops_floaters(tmp_path):
    """The converter must keep solid splats, drop near-invisible ones, and
    produce 32 bytes per splat in the layout the web viewer expects."""
    import numpy as np

    from app.services.splat_convert import ply_to_splat

    n = 1000
    fields = ["x", "y", "z", "f_dc_0", "f_dc_1", "f_dc_2", "opacity", "scale_0", "scale_1", "scale_2", "rot_0", "rot_1", "rot_2", "rot_3"]
    data = np.zeros(n, dtype=[(f, "<f4") for f in fields])
    rng = np.random.default_rng(0)
    data["x"], data["y"], data["z"] = rng.normal(0, 1, (3, n))
    data["opacity"] = np.where(np.arange(n) < 800, 3.0, -6.0)   # 800 solid (sigmoid~0.95), 200 near-invisible (~0.002)
    data["scale_0"] = data["scale_1"] = data["scale_2"] = np.log(0.05)
    data["rot_0"] = 1.0

    ply = tmp_path / "in.ply"
    with open(ply, "wb") as f:
        header = "ply\nformat binary_little_endian 1.0\nelement vertex %d\n" % n
        header += "".join(f"property float {name}\n" for name in fields) + "end_header\n"
        f.write(header.encode())
        data.tofile(f)

    out = tmp_path / "out.splat"
    stats = ply_to_splat(ply, out)
    assert 700 <= stats["out"] <= 800        # the 200 invisible ones (and a few outliers) are gone
    assert out.stat().st_size == stats["out"] * 32
    assert out.stat().st_size < ply.stat().st_size


def test_ply_to_splat_keeps_the_faint_haze_that_walls_are_built_from(tmp_path):
    """Regression: dropping everything under 5% opacity (46% of a real scan) and the biggest 1% left black
    holes behind the furniture. Faint splats and the large background ones must survive; only invisible
    splats and absurd outliers go."""
    import numpy as np

    from app.services.splat_convert import ply_to_splat

    n = 2000
    fields = ["x", "y", "z", "f_dc_0", "f_dc_1", "f_dc_2", "opacity", "scale_0", "scale_1", "scale_2", "rot_0", "rot_1", "rot_2", "rot_3"]
    data = np.zeros(n, dtype=[(f, "<f4") for f in fields])
    rng = np.random.default_rng(1)
    data["x"], data["y"], data["z"] = rng.uniform(-2, 2, (3, n))
    data["opacity"][:1000] = np.log(0.03 / 0.97)         # faint but visible: 3%
    data["opacity"][1000:1800] = 2.0                      # solid
    data["opacity"][1800:] = np.log(0.005 / 0.995)        # invisible: 0.5%
    data["scale_0"] = data["scale_1"] = data["scale_2"] = np.log(0.05)
    data["scale_0"][:30] = np.log(0.8)                    # 1.5% are large background splats
    data["rot_0"] = 1.0
    ply = tmp_path / "in.ply"
    with open(ply, "wb") as f:
        f.write(("ply\nformat binary_little_endian 1.0\nelement vertex %d\n" % n + "".join(f"property float {k}\n" for k in fields) + "end_header\n").encode())
        data.tofile(f)

    stats = ply_to_splat(ply, tmp_path / "o.splat", max_count=None)
    assert stats["out"] >= 1790, "the 1000 faint splats and the large ones must be kept (only the 200 invisible go)"
    kept = np.fromfile(tmp_path / "o.splat", dtype=[("p", "<f4", 3), ("s", "<f4", 3), ("c", "u1", 4), ("r", "u1", 4)])
    assert (kept["s"].max(axis=1) > 0.5).sum() >= 28, "the large background splats must stay"


def test_short_videos_are_sampled_more_densely_than_long_ones():
    """Frames that are too far apart cannot be linked into a camera path (2 of 28 placed with every 8th frame
    of the playroom, 83% with every 3rd), so a quick phone clip gets more frames per second than a minute-long
    one, with the total kept near 240."""
    from app.services.extractor import MAX_FPS, MIN_FPS, choose_fps

    assert choose_fps(60) == 4 and choose_fps(120) == MIN_FPS and choose_fps(600) == MIN_FPS
    assert choose_fps(30) == 8 and choose_fps(20) == 12 and choose_fps(5) == MAX_FPS
    assert choose_fps(None) == MIN_FPS and choose_fps(0) == MIN_FPS


def test_extractor_samples_a_short_video_densely_by_default(tmp_path):
    import cv2
    import numpy as np

    from app.services.extractor import extract_frames, video_seconds

    video = tmp_path / "short.mp4"
    writer = cv2.VideoWriter(str(video), cv2.VideoWriter_fourcc(*"mp4v"), 10, (320, 240))
    for i in range(50):                                   # 5 seconds
        writer.write(np.full((240, 320, 3), 30 + i * 4, np.uint8))
    writer.release()
    assert 4.5 < video_seconds(str(video)) < 5.5
    assert extract_frames(str(video), str(tmp_path / "dense")) >= 55          # 12 per second, not 4
    assert extract_frames(str(video), str(tmp_path / "sparse"), fps=4) <= 22


def test_extractor_keeps_short_side_720_for_portrait_and_landscape(tmp_path):
    """Phone video is usually portrait. It must keep full resolution (720 wide),
    not shrink to 405 px wide."""
    import cv2
    import numpy as np

    from app.services.extractor import extract_frames

    for name, (w, h) in {"portrait": (360, 640), "landscape": (640, 360)}.items():
        video = tmp_path / f"{name}.mp4"
        writer = cv2.VideoWriter(str(video), cv2.VideoWriter_fourcc(*"mp4v"), 8, (w, h))
        for i in range(16):
            writer.write(np.full((h, w, 3), 40 + i * 5, np.uint8))
        writer.release()
        out = tmp_path / f"frames_{name}"
        assert extract_frames(str(video), str(out)) > 0
        frame = cv2.imread(str(next(out.glob("*.jpg"))))
        assert min(frame.shape[:2]) == 720, f"{name}: {frame.shape}"
        assert (frame.shape[0] > frame.shape[1]) == (name == "portrait")


def _fake_brush(tmp_path, body: str):
    """A stand-in trainer: a small Python script that behaves like Brush's command line."""
    import os
    import sys

    code = "import sys, pathlib\nargs = sys.argv\n" + body
    if os.name == "nt":
        # Windows cannot run a #! script, so write the Python file and a .cmd that launches it.
        script = tmp_path / "brush_app.py"
        script.write_text(code)
        launcher = tmp_path / "brush_app.cmd"
        launcher.write_text(f'@echo off\r\n"{sys.executable}" "{script}" %*\r\n')
        return str(launcher)
    script = tmp_path / "brush_app"
    script.write_text("#!/usr/bin/env python3\n" + code)
    script.chmod(0o755)
    return str(script)


FAKE_OK = '''
export = pathlib.Path(args[args.index("--export-path") + 1])
splats = int(args[args.index("--max-splats") + 1])
(export / "export_00100.ply").write_text(f"model with at most {splats} splats")
'''


def test_trainer_is_found_even_in_a_nested_windows_style_folder(tmp_path, monkeypatch):
    from app.services import reconstruct

    nested = tmp_path / "tools" / "brush-app-x86_64-pc-windows-msvc" / "brush-app-x86_64-pc-windows-msvc"
    nested.mkdir(parents=True)
    exe = nested / "brush_app.exe"
    exe.write_text("x")
    exe.chmod(0o755)
    (tmp_path / "tools" / "brush-app-x86_64-pc-windows-msvc.zip").write_text("not an exe")
    monkeypatch.setattr(reconstruct, "BASE_DIR", tmp_path)
    monkeypatch.delenv("BRUSH_PATH", raising=False)
    assert reconstruct.find_brush() == str(exe)


def test_trainer_retries_with_lower_memory_settings_when_the_gpu_runs_out(tmp_path, monkeypatch):
    """A 4 GB laptop GPU crashes on the first attempt; the retry must use far lighter settings."""
    from app.services import reconstruct

    brush = _fake_brush(tmp_path, '''
splats = int(args[args.index("--max-splats") + 1])
if splats > 500_000:
    sys.stderr.write("wgpu error: Out of memory while allocating buffer\\n")
    sys.exit(101)
''' + FAKE_OK)
    monkeypatch.setattr(reconstruct, "find_brush", lambda: brush)
    dataset = tmp_path / "ds"
    dataset.mkdir()
    seen = []
    out = reconstruct.train_splat(dataset, tmp_path / "out" / "m.ply", lambda *a: seen.append(a[2]), steps=12000, max_resolution=1280, max_splats=1_000_000)
    assert "at most 300000 splats" in out.read_text()
    assert any("lower graphics-memory" in m for m in seen)


def test_trainer_always_trains_without_view_dependent_colour(tmp_path, monkeypatch):
    from app.services import reconstruct

    brush = _fake_brush(tmp_path, '''
assert args[args.index("--sh-degree") + 1] == "0"
''' + FAKE_OK)
    monkeypatch.setattr(reconstruct, "find_brush", lambda: brush)
    (tmp_path / "ds").mkdir()
    reconstruct.train_splat(tmp_path / "ds", tmp_path / "o" / "m.ply", lambda *a: None)


def test_trainer_stops_growing_splats_early_and_polishes(tmp_path, monkeypatch):
    """Brush's own schedule never stops growing in a run shorter than 30000 steps, which left short runs
    unpolished (measured: 1.4 dB worse in the viewer). Growth must end part-way through."""
    from app.services import reconstruct

    brush = _fake_brush(tmp_path, '''
assert args[args.index("--growth-stop-iter") + 1] == "9900"
assert args[args.index("--growth-grad-threshold") + 1] == "0.00002"
''' + FAKE_OK)
    monkeypatch.setattr(reconstruct, "find_brush", lambda: brush)
    (tmp_path / "ds").mkdir()
    reconstruct.train_splat(tmp_path / "ds", tmp_path / "o" / "m.ply", lambda *a: None, steps=18000)


def test_quality_presets_choose_the_training_length(monkeypatch):
    import importlib

    from app.core import config

    for preset, steps in {"fast": 7000, "balanced": 12000, "high": 18000, "max": 30000, "": 18000}.items():
        monkeypatch.setenv("SPLAT_QUALITY", preset)
        monkeypatch.delenv("SPLAT_TRAIN_STEPS", raising=False)
        assert importlib.reload(config).Settings().SPLAT_TRAIN_STEPS == steps
    monkeypatch.setenv("SPLAT_TRAIN_STEPS", "9000")
    assert importlib.reload(config).Settings().SPLAT_TRAIN_STEPS == 9000, "an exact number of steps beats the preset"
    monkeypatch.delenv("SPLAT_TRAIN_STEPS")
    monkeypatch.delenv("SPLAT_QUALITY")
    importlib.reload(config)


def test_trainer_failure_messages_tell_people_what_to_do():
    from app.services.reconstruct import explain_trainer_failure

    assert "ran out of memory" in explain_trainer_failure(101, "Out of memory")
    assert "SPLAT_MAX_SPLATS" in explain_trainer_failure(101, "device lost")
    assert "Visual C++" in explain_trainer_failure(3221225781, "")
    assert "graphics adapter" in explain_trainer_failure(101, "No suitable adapter found")
    assert "stopped unexpectedly" in explain_trainer_failure(2, "something odd")


def test_missing_trainer_says_where_to_get_it(tmp_path, monkeypatch):
    import pytest

    from app.services import reconstruct

    monkeypatch.setattr(reconstruct, "find_brush", lambda: None)
    with pytest.raises(reconstruct.ReconstructionError, match="github.com/ArthurBrussee/brush"):
        reconstruct.train_splat(tmp_path, tmp_path / "m.ply", lambda *a: None)


def test_ply_to_splat_caps_the_number_of_splats_keeping_the_most_important(tmp_path):
    import numpy as np

    from app.services.splat_convert import ply_to_splat

    n = 500
    fields = ["x", "y", "z", "f_dc_0", "f_dc_1", "f_dc_2", "opacity", "scale_0", "scale_1", "scale_2", "rot_0", "rot_1", "rot_2", "rot_3"]
    data = np.zeros(n, dtype=[(f, "<f4") for f in fields])
    data["x"] = np.linspace(-1, 1, n)
    data["opacity"] = 3.0
    data["scale_0"] = data["scale_1"] = data["scale_2"] = np.log(np.linspace(0.01, 0.1, n))   # bigger index = bigger splat
    data["rot_0"] = 1.0
    ply = tmp_path / "in.ply"
    with open(ply, "wb") as f:
        f.write(("ply\nformat binary_little_endian 1.0\nelement vertex %d\n" % n + "".join(f"property float {k}\n" for k in fields) + "end_header\n").encode())
        data.tofile(f)
    stats = ply_to_splat(ply, tmp_path / "o.splat", max_count=100)
    assert stats["out"] == 100
    kept = np.fromfile(tmp_path / "o.splat", dtype=[("p", "<f4", 3), ("s", "<f4", 3), ("c", "u1", 4), ("r", "u1", 4)])
    assert kept["s"].max(axis=1).min() > 0.05, "the largest, most important splats must be the ones kept"


def test_structure_file_round_trips_and_drops_unreliable_points(tmp_path):
    """The point cloud the browser draws: same coordinates in, same coordinates out."""
    import numpy as np

    from app.services import structure
    from tests.test_spatial import make_reconstruction

    rec, _ = make_reconstruction()
    points = list(rec.points3D.values())
    for p in points[:50]:
        p.error = 99.0                                   # a few terrible points
    path = tmp_path / "structure.points"
    n = structure.write_points(rec, path)
    xyz, rgb = structure.read_points(path)
    assert n == len(xyz) == len(rgb)
    assert 0.85 * len(points) < n < len(points), "the least reliable ~10% are dropped"
    assert rgb[0].tolist() == [200, 120, 40]
    originals = np.array([p.xyz for p in points])
    for p in xyz[:20]:   # stored as 32-bit floats, so compare by distance rather than exact decimals
        assert np.linalg.norm(originals - p, axis=1).min() < 1e-4
    assert path.stat().st_size == 8 + n * 12 + n * 3, "tiny and trivial to parse in JavaScript"


def test_structure_file_with_wrong_header_is_refused(tmp_path):
    import pytest

    from app.services import structure

    bad = tmp_path / "x.points"
    bad.write_bytes(b"NOPE" + b"\x00" * 20)
    with pytest.raises(ValueError):
        structure.read_points(bad)
