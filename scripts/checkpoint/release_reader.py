"""Stage only the owner reader, after Vite has prepared a fresh dist directory."""
from pathlib import Path
import json

from issue import add_reader, demo_edition

root = Path(__file__).resolve().parents[2]
target = root / "dist" / "deep"
font = root / "node_modules/@fontsource-variable/noto-sans-thai/files/noto-sans-thai-thai-wght-normal.woff2"
files = {}
add_reader(files, ("font/woff2", font.read_bytes()))
files.pop("/deep/")  # Directory alias handled by the router
files["/deep/edition-story.html"] = ("text/html", demo_edition())
manifest = json.loads((root / "config/reader-assets.json").read_text())
if sorted(files) != sorted("/deep/" + name for name in manifest):
    raise ValueError("Review changes to the reader allowlist")
target.mkdir()
for name in manifest:
    data = files["/deep/" + name][1]
    if not data or Path(name).name != name:
        raise ValueError("Invalid reader artifact")
    with (target / name).open("xb") as asset:
        asset.write(data)
print(f"Staged {len(files)} private reader assets")
