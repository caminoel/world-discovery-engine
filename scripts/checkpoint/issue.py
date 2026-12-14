"""Only static editorial assets, no draft responses or personal data."""
from pathlib import Path
import json
import os
import subprocess
from threading import BoundedSemaphore

def add_issue(files, *, compare_dust=False):
    base = Path(__file__).resolve().parents[1] / "discovery" / "relevance"
    types = {"html": "text/html", "css": "text/css", "mjs": "text/javascript", "svg": "image/svg+xml"}
    assets = ["index.html", "issue.css", "reader.mjs", "rank.mjs", "issue.mjs"]
    assets.extend(name + ".svg" for name in ("ports", "rubber", "strait", "coast", "silk", "angkor", "rain", "famine"))
    for name in assets:
        item = base / name
        if item.is_symlink():
            raise ValueError("Unexpected link")
        files["/focus/" + name] = (types[item.suffix[1:]], item.read_bytes())
    files["/focus/"] = files["/focus/index.html"]
    files["/focus/thai.woff2"] = files["/review/thai.woff2"]

    add_reader(files, files["/review/thai.woff2"], compare_dust=compare_dust)
    reader = Path(__file__).resolve().parents[1] / "deep"
    lab = reader.parent / "research"
    # Run the same read-only, offline compiler as the CLI. Keep the report in memory.
    root = reader.parents[1]
    command = ["node", "--permission"]
    command.extend("--allow-fs-read=./" + path for path in
                   ("scripts/research", "scripts/deep", "src", "worker", "config"))
    try:
        result = subprocess.run(command + ["scripts/research/cli.mjs", "--preview"],
                                cwd=root, env={"PATH": os.environ["PATH"]},
                                capture_output=True, timeout=10, check=True)
        reports = json.loads(result.stdout)
    except (OSError, subprocess.SubprocessError, ValueError):
        # Never reuse an older report. Leave the original M11 previews available.
        files["/deep/check.html"] = ("text/html", (
            '<!doctype html><html lang="th"><meta charset="utf-8"><title>รอตรวจข้อมูล</title>'
            '<p>หยุดการเทียบหลักฐานชั่วคราว ต้องตรวจต้นฉบับและชุดข้อมูลอีกครั้ง</p>'
            '<a href="./">กลับไปอ่านเรื่องเดิม</a></html>'
        ).encode())
        return
    module = "export default " + json.dumps(reports, ensure_ascii=False, separators=(",", ":"))
    files["/deep/report.mjs"] = ("text/javascript", module.encode())
    for name in ("check.html", "check.css", "check.mjs"):
        item = lab / name
        if lab.is_symlink() or item.is_symlink() or not item.resolve().is_relative_to(lab):
            raise ValueError("Unexpected link")
        files["/deep/" + name] = (types[item.suffix[1:]], item.read_bytes())


_compiler = BoundedSemaphore()

def demo_edition():
    """Only fixed public input. No HTTP request parameters enter the compiler."""
    root = Path(__file__).resolve().parents[2]
    paths = ("scripts/research", "scripts/deep", "scripts/discovery", "src", "config")
    command = ["node", "--permission"] + ["--allow-fs-read=./" + path for path in paths]
    if not _compiler.acquire(blocking=False):
        return None
    try:
        return subprocess.run(
            command + ["scripts/research/edition/cli.mjs", "demo"], cwd=root,
            capture_output=True, env={"PATH": os.environ["PATH"]}, timeout=10, check=True,
        ).stdout
    except (OSError, subprocess.SubprocessError):
        return None
    finally:
        _compiler.release()

def add_reader(files, font, *, compare_dust=False):
    """The standalone reader excludes research tools, assessment and private trials."""
    types = {"html": "text/html", "css": "text/css", "mjs": "text/javascript", "svg": "image/svg+xml"}
    reader = Path(__file__).resolve().parents[1] / "deep"
    types["jpg"] = "image/jpeg"
    for name in ("index.html", "reader.css", "reader.mjs", "stories.mjs",
                 "atlas.mjs", "coasts.mjs", "projection.mjs", "icefjord.jpg", "chart.jpg",
                 "mills.jpg", "museum.jpg", "spices.jpg", "curry.jpg", "stone.jpg"):
        item = reader / name
        if reader.is_symlink() or item.is_symlink() or not item.resolve().is_relative_to(reader):
            raise ValueError("Unexpected link")
        files["/deep/" + name] = (types[item.suffix[1:]], item.read_bytes())
    files["/deep/"] = files["/deep/index.html"]
    files["/deep/thai.woff2"] = font

    lab = reader.parent / "research"
    for name in ("field-reader.css", "field-reader.mjs", "series.css", "dust.svg", "desk/desk.css"):
        item = lab / name
        if item.is_symlink() or not item.resolve().is_relative_to(lab):
            raise ValueError("Unexpected link")
        files["/deep/" + item.name] = (types[item.suffix[1:]], item.read_bytes())
    for name in ("index.html", "harbor.svg", "edition.css"):
        item = lab / "edition" / name
        if item.is_symlink() or not item.resolve().is_relative_to(lab):
            raise ValueError("Unexpected link")
        public = "edition.html" if name == "index.html" else name
        files["/deep/" + public] = (types[item.suffix[1:]], item.read_bytes())

    matching = reader.parent / "matching"
    for name in ("angles.html", "angles.css", "angles.mjs", "model.mjs"):
        item = matching / name
        if matching.is_symlink() or item.is_symlink() or not item.resolve().is_relative_to(matching):
            raise ValueError("Unexpected link")
        files["/deep/" + name] = (types[item.suffix[1:]], item.read_bytes())
    bundle = subprocess.run(
        ["node", "scripts/matching/build.mjs"], cwd=reader.parents[1],
        env={"PATH": os.environ["PATH"]}, capture_output=True, timeout=30, check=True,
    )
    editor = json.loads(bundle.stdout)
    files["/deep/bridge.mjs"] = ("text/javascript", editor["js"].encode())
    files["/deep/bridge.css"] = ("text/css", editor["css"].encode())
    # Pass only the selected public records, never a path supplied by the reader.
    catalog = subprocess.run(
        ["node", "--permission", "--allow-fs-read=./scripts/matching", "--allow-fs-read=./scripts/deep",
         "--allow-fs-read=./scripts/research", "--allow-fs-read=./scripts/discovery",
         "--allow-fs-read=./config", "--allow-fs-read=./src",
         "--input-type=module", "-e",
         "import {catalog} from './scripts/matching/catalog.mjs'; process.stdout.write(JSON.stringify(catalog))"],
        cwd=reader.parents[1], env={"PATH": os.environ["PATH"]}, capture_output=True, timeout=10, check=True,
    )
    files["/deep/angle-data.mjs"] = ("text/javascript", b"export default " + catalog.stdout)

    # Only compile the pinned public demonstration. No private files or credentials.
    mode = "compare" if compare_dust else "preview"
    result = subprocess.run(
        ["node", "--permission", "--allow-fs-read=./scripts/research", "--allow-fs-read=./scripts/deep",
         "scripts/research/desk/cli.mjs", mode], cwd=reader.parents[1], env={"PATH": os.environ["PATH"]},
        capture_output=True, timeout=10, check=True,
    )
    files["/deep/wind.html"] = ("text/html; charset=utf-8", result.stdout)
