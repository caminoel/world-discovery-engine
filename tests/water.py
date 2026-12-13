"""Run the M11 editorial preview against a static, read-only build."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from mimetypes import guess_type
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit
import sys

from playwright.sync_api import expect, sync_playwright

DIST = Path("dist").resolve()
ASSETS = {
    "/" + p.relative_to(DIST).as_posix(): p
    for p in DIST.rglob("*")
    if p.is_file() and p.resolve().is_relative_to(DIST) and not p.is_symlink()
}
for name in ("index.html", "stories.js", "scenes.js", "app.js", "water.css"):
    ASSETS["/water/" + name] = Path("scripts/water") / name
ASSETS["/water/"] = ASSETS["/water/index.html"]
ASSETS["/water/thai.woff2"] = Path(
    "node_modules/@fontsource-variable/noto-sans-thai/files/noto-sans-thai-thai-wght-normal.woff2"
)


class Preview(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == "/api/notebook":
            data, mime = b"{}", "application/json"
        elif path in ASSETS:
            asset = ASSETS[path]
            data, mime = asset.read_bytes(), guess_type(asset.name)[0]
        else:
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header("Content-Type", mime or "application/octet-stream")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Cache-Control", "private, no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy", "default-src 'self'; frame-ancestors 'none'; "
                         "object-src 'none'; base-uri 'none'; form-action 'none'")
        self.end_headers()
        self.wfile.write(data)


def exercise(browser, base, width):
    p = browser.new_page(viewport={"width": width, "height": 840}, has_touch=width < 800)
    p.set_default_timeout(3500)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))

    def local_only(route):
        r = route.request
        if r.method != "GET" or not r.url.startswith(base) or "?" in r.url:
            errors.append(r.url)
            return route.abort()
        route.continue_()

    p.route("**/*", local_only)
    p.goto(base + "water/#unknown")
    expect(p.locator("h1")).to_contain_text("อยุธยา")
    p.goto(base + "water/#siam")
    click = lambda x: x.tap() if width < 800 else x.click()
    for i, (slug, detour, correct, word) in enumerate([
        ("siam", "locks", 1, "โกดัง"),
        ("petra", "nile", 0, "สวน"),
        ("beemster", "sky/aral", 1, "เสาเข็ม"),
    ]):
        expect(p.locator("nav [aria-current]")).to_have_attribute("href", "#" + slug)
        expect(p.locator("#answer")).to_be_hidden()
        before = p.locator("svg").inner_html()
        click(p.locator("#choices button").nth(1 - correct))
        expect(p.locator("#response")).not_to_contain_text("ใช่แล้ว")
        expect(p.locator("#body")).to_contain_text(word)
        assert p.locator("svg").inner_html() != before
        click(p.locator("#compare button").first)
        assert p.locator("svg").inner_html() == before
        click(p.locator("#compare button").last)
        click(p.locator("summary"))
        assert p.locator("#sources a").count() >= 2
        for a in p.locator("#sources a").all():
            assert a.get_attribute("href").startswith("https://")
            assert "noreferrer" in a.get_attribute("rel")
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        click(p.locator("#reset"))
        p.locator("#choices button").nth(correct).focus()
        p.keyboard.press("Enter")
        expect(p.locator("#response")).to_contain_text("ใช่แล้ว")
        click(p.locator("#reset"))
        click(p.locator("#skip"))
        expect(p.locator("#response")).not_to_contain_text("ใช่แล้ว")
        expect(p.locator("#detour")).to_have_attribute("href", "/index.html#daily/" + detour)
        expect(p.locator("#response")).to_contain_text(word)
        assert p.evaluate("!localStorage.length && !sessionStorage.length")
        click(p.locator("#bridge"))
    expect(p.locator("nav [aria-current]")).to_have_attribute("href", "#siam")
    p.go_back()
    expect(p.locator("nav [aria-current]")).to_have_attribute("href", "#beemster")
    expect(p.locator("#answer")).to_be_visible()
    p.reload()
    expect(p.locator("#answer")).to_be_hidden()
    assert not errors, errors
    p.close()
    print("Interactive water stories passed", width)


if __name__ == "__main__":
    assert "/index.html" in ASSETS, "Build the reader first"
    with ThreadingHTTPServer(("127.0.0.1", 8794), Preview) as server:
        if sys.argv[1:] == ["--serve"]:
            server.serve_forever()
        else:
            Thread(target=server.serve_forever, daemon=True).start()
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
                for size in (1440, 768, 390, 320):
                    exercise(browser, "http://127.0.0.1:8794/", size)
                browser.close()
            server.shutdown()
