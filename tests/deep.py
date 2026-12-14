"""Run after npm run build, with Playwright and Chromium available."""
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import sys
from playwright.sync_api import sync_playwright, expect

sys.path.insert(0, str(Path('scripts/checkpoint').resolve()))
from preview import Preview


def check(browser, base, width):
    page = browser.new_page(viewport=dict(width=width, height=810), reduced_motion='reduce', has_touch=width < 800)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.set_default_timeout(3500)

    def check_request(route):
        req = route.request
        if any(f in req.url for f in ("report.mjs", "check.mjs", "check.html")) or not req.url.startswith(base) or req.method != "GET" or "?" in req.url:
            errors.append(req.url)
            return route.abort()
        route.continue_()

    page.route("**/*", check_request)
    response = page.goto(base + '#missing')
    assert "connect-src 'none'" in response.headers["content-security-policy"]
    expect(page.locator(".covers a")).to_have_count(4)
    page.evaluate('document.fonts.ready')

    def click(loc):
        loc.tap() if width < 800 else loc.click()

    def fits():
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert page.evaluate("Array.from(document.images).every(x=>x.complete && x.naturalWidth>0)")

    fits()
    for slug, count in [('atlas', 3), ('water', 3), ('border', 4), ('chilli', 4)]:
        click(page.locator('.covers .' + slug))
        expect(page.locator('article.' + slug)).to_be_visible()
        assert page.evaluate('scrollY') == 0
        expect(page.locator('.intro')).to_be_in_viewport()
        expect(page.locator('article details[open], .chapter details, a[href*="check.html"]')).to_have_count(0)
        expect(page.locator('.cite ol')).not_to_be_visible()
        click(page.locator('.quick summary'))
        expect(page.locator('.quick p')).to_be_visible()
        click(page.locator('.quick summary'))
        assert page.evaluate("Array.from(document.links).every(a=>a.hash && a.origin===location.origin || a.protocol==='https:' && a.rel.includes('noreferrer'))")
        fits()
        expect(page.locator('.intro')).to_be_in_viewport()
        steps = page.locator('.tabs button')
        expect(steps).to_have_count(count)
        titles = set()
        for j in range(count):
            click(steps.nth(j))
            expect(steps.nth(j)).to_have_attribute('aria-pressed','true')
            expect(page.locator('[aria-pressed=true]')).to_have_count(1)
            titles.add(page.locator('.info strong').inner_text())
            if slug == 'atlas':
                expect(page.locator('.intro span[lang=en]').first).to_have_text('Greenland')
                expect(page.locator('.atlas-map')).to_have_attribute('role','img')
                expect(page.locator('.atlas-map path[fill]')).to_have_count(0 if j==2 else 2)
                expect(page.locator('.atlas-map rect')).to_have_count(15 if j==2 else 0)
                expect(page.locator('figcaption a').last).to_have_text('Public Domain Mark 1.0')
            elif slug == 'border':
                expect(page.locator('.lands b:visible')).to_have_count(2 if j == 0 else 4)
            else:
                expect(page.locator('.scene .' + (['high','low','dry'] if slug == 'water'
                                                  else ['ginger','red','red','green'])[j])).to_be_visible()
            fits()
        assert len(titles) == count
        expect(page.locator('.more a')).to_have_count(2)
        click(page.locator('.cite summary'))
        expect(page.locator('.cite ol')).to_be_visible()
        expect(page.locator('.cite li small')).to_have_count({'atlas':8,'water':6,'border':5,'chilli':8}[slug])
        if slug == 'border':
            expect(page.locator('.chapter').last).not_to_contain_text('ผู้ลี้ภัยสิบล้านคน')
            expect(page.locator('.cite')).to_contain_text('ผู้ลี้ภัยสิบล้านคน')
        fits()
        more = page.locator('.more a').first
        more.scroll_into_view_if_needed()
        y = page.evaluate('scrollY')
        click(more)
        expect(page.locator('article.' + slug)).to_have_count(0)
        page.go_back()
        expect(page.locator('article.' + slug)).to_be_visible()
        expect(steps.last).to_have_attribute('aria-pressed','true')
        expect(page.locator('.cite[open]')).to_have_count(1)
        assert abs(page.evaluate('scrollY') - y) < 4
        click(page.locator('.back'))
        expect(page.locator('.covers')).to_be_visible()
    page.goto(base+'#border')
    expect(page.locator('.hero')).to_be_visible()
    page.reload()
    expect(page.locator('article.border')).to_be_visible()
    assert page.evaluate('localStorage.length + sessionStorage.length') == 0
    assert not errors, errors
    page.close()
    print('OK', width)


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), Preview) as server, sync_playwright() as p:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
        for width in (320,390,768,1440):
            check(browser, 'http://127.0.0.1:%d/deep/' % server.server_port, width)
        browser.close()
        server.shutdown()
