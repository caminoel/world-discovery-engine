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
