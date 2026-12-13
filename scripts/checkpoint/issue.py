"""Only static editorial assets, no draft responses or personal data."""
from pathlib import Path

def add_issue(files):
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

    reader = Path(__file__).resolve().parents[1] / "deep"
    types["jpg"] = "image/jpeg"
    for name in ("index.html", "reader.css", "reader.mjs", "stories.mjs",
                 "mills.jpg", "museum.jpg", "spices.jpg", "curry.jpg", "stone.jpg"):
        item = reader / name
        if reader.is_symlink() or item.is_symlink() or not item.resolve().is_relative_to(reader):
            raise ValueError("Unexpected link")
        files["/deep/" + name] = (types[item.suffix[1:]], item.read_bytes())
    files["/deep/"] = files["/deep/index.html"]
    files["/deep/thai.woff2"] = files["/review/thai.woff2"]
