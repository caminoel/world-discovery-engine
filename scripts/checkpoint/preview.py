"""Local M11 review fixture. Serve only built assets and the blank review form."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from mimetypes import guess_type
from pathlib import Path
from issue import add_issue, demo_edition
from urllib.parse import urlsplit

root = Path(__file__).resolve().parents[2]
dist = root / "dist"
files = {"/api/notebook": ("application/json", b"{}")}
for item in dist.rglob("*"):
    if item.is_file() and not item.is_symlink() and item.resolve().is_relative_to(dist):
        files["/" + item.relative_to(dist).as_posix()] = (
            guess_type(item.name)[0] or "application/octet-stream", item.read_bytes()
        )
if "/index.html" not in files:
    raise RuntimeError("Run npm run build first")
for name in ["index.html", "review.css", "review.mjs", "rules.mjs"]:
    mime = "text/javascript" if name.endswith(".mjs") else guess_type(name)[0]
    files["/review/" + name] = (mime, (Path(__file__).parent / name).read_bytes())
files["/review/"] = files["/review/index.html"]
files["/review/thai.woff2"] = (
    "font/woff2",
    (root / "node_modules/@fontsource-variable/noto-sans-thai/files/noto-sans-thai-thai-wght-normal.woff2").read_bytes(),
)

add_issue(files)

class Preview(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        path = urlsplit(self.path).path
        mime, body = files.get(path, ("text/plain", b""))
        if path == "/deep/edition-story.html":
            mime, body = "text/html; charset=utf-8", demo_edition()
            self.send_response(200 if body else 503)
            body = body or "พักร่างเพื่อตรวจทาน".encode()
        else:
            self.send_response(200 if path in files else 404)
        self.send_header("Content-Type", mime)
        self.send_header("Cache-Control", "no-store, private")
        self.send_header("Referrer-Policy", "no-referrer")
        connect = "'none'" if path.startswith(("/review/", "/focus/", "/deep/")) else "'self'"
        self.send_header(
            "Content-Security-Policy",
            "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; "
            f"font-src 'self'; connect-src {connect}; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
        )
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8794), Preview).serve_forever()
