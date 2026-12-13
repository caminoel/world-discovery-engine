"""Run against the development preview, using synthetic choices only."""
import sys
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

base = "http://127.0.0.1:" + sys.argv[1] + "/focus/"
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
    for width in (320, 390, 768, 1024, 1440):
        page = browser.new_page(viewport={"width": width, "height": 830})
        page.set_default_timeout(4000)
        errors, requests = [], []
        page.on("pageerror", lambda err: errors.append(err))
        page.on("request", lambda req: requests.append((req.method, req.url)))
        response = page.goto(base)
        assert "connect-src 'none'" in response.headers["content-security-policy"]
        page.locator(".lead").wait_for()
        def fits():
            assert page.evaluate("""[document.documentElement,document.querySelector('dialog')]
                .every(el => el.scrollWidth <= el.clientWidth)""")
        fits()
        assert page.locator(".story").count() == 8
        assert page.evaluate("Array.from(document.images).every(i=>i.naturalWidth && i.offsetHeight>0)")
        page.locator("#titles").click()
        assert page.locator(".votes").count() == 8
        fits()
        page.locator(".votes").nth(1).locator("button").nth(1).click()
        page.locator(".votes").nth(0).locator("button").first.click()
        page.locator(".back").click()
        assert page.locator("button.row").count() == 2
        page.locator("button.row").first.click()
        page.locator("summary").click()
        assert page.locator("details a").count() == 2
        assert page.evaluate("""Array.from(document.querySelectorAll('details a')).every(
          a=>a.protocol==='https:' && a.rel.includes('noreferrer'))""")
        assert page.locator(".votes button").first.get_attribute("aria-pressed") == "true"
        page.locator(".votes button").first.click()
        page.locator(".another").click()
        assert page.locator("details a").count() == 3
        fits()
        page.keyboard.press("Escape")
        assert page.locator("#summary b").inner_text() == '1'
        for tab in page.locator("nav button").all()[1:]:
            tab.click()
            assert page.locator(".story").count() == 2
            for card in page.locator(".story").all():
                card.click()
                assert page.locator("#dialog-title").inner_text() == card.locator("strong").inner_text()
                fits()
                page.locator(".close").click()
        page.locator("#summary").click()
        page.locator(".back").click()
        assert page.locator("#summary b").inner_text() == '0'
        page.locator(".close").click()
        page.locator(".lead").click()
        page.locator(".votes button").first.click()
        page.reload()
        page.locator(".lead").wait_for()
        assert page.locator("#summary b").inner_text() == '0'
        assert page.evaluate("!localStorage.length && !sessionStorage.length")
        assert not errors, errors
        assert all(method == "GET" and url.startswith(base) and not urlsplit(url).query for method, url in requests)
        for name in ("pipeline.mjs", "result.log", "reveal.json"):
            assert page.request.get(base + name).status == 404
        print("Passed", width)
        page.close()
    browser.close()
