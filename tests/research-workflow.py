"""Exercise the offline M12 preview without opening external links."""
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import sys
from playwright.sync_api import sync_playwright, expect

sys.path.insert(0, str(Path('scripts/checkpoint').resolve()))
from preview import Preview


def check(browser, url, width):
    page = browser.new_page(viewport=dict(width=width, height=810), has_touch=width < 800)
    page.set_default_timeout(4000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))

    def intercept(route):
        req = route.request
        if not req.url.startswith(url) or req.method != 'GET' or '?' in req.url:
            errors.append(req.url)
            return route.abort()
        route.continue_()

    page.route('**/*', intercept)
    loc = page.locator

    def click(target):
        if width < 800:
            target.tap()
        else:
            target.click()

    def fits():
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert page.evaluate("Array.from(document.links).every(a=>a.origin===location.origin || a.protocol==='https:' && a.rel.includes('noreferrer'))")

    page.goto(url + 'check.html#border')
    expect(loc('h2')).to_contain_text('10 ล้าน')
    page.evaluate('document.fonts.ready')
    expect(loc('.note.context')).to_contain_text('15 ล้าน')
    click(loc('#timer'))
    expect(loc('#timer')).to_have_text('หยุดเวลา')
    click(loc('.actions button').nth(1))
    expect(loc('#queue button')).to_have_count(1)
    click(loc('.actions .go'))
    click(loc('#queue button'))
    expect(loc('.actions button').nth(1)).to_have_attribute('aria-pressed', 'true')
    click(loc('#sources'))
    expect(loc('#timer')).to_have_text('เริ่มจับเวลา')
    expect(loc('#panel a[href^="https"]')).to_have_count(0)
    click(loc('#questions'))
    expect(loc('#timer')).to_have_text('จับเวลาต่อ')
    click(loc('#clear'))
    expect(loc('#queue button')).to_have_count(0)
    for i in range(4):
        click(loc('#topics a').nth(i))
        for mode in ('questions', 'sources'):
            click(loc('#' + mode))
            total = 4 if i < 3 else (5 if mode == 'questions' else 6)
            expect(loc('#choices button')).to_have_count(total)
            for j in range(total):
                click(loc('#choices button').nth(j))
                expect(loc('#choices [aria-current=step]')).to_have_count(1)
                click(loc('.passage summary').first)
                expect(loc('mark').first).to_be_visible()
                if i == 1 and mode == 'questions' and j == 2:
                    expect(loc('.note')).to_have_count(3)
                    expect(loc('#panel')).to_contain_text('1 กลุ่มต้นทาง')
                if i == 2 and mode == 'questions' and j == 0:
                    expect(loc('.alert')).to_contain_text('ครัวสุโขทัย')
                    expect(loc('.note.supports')).to_have_count(0)
                    expect(loc('#panel')).to_contain_text('ผู้เชี่ยวชาญ')
                fits()
    click(loc('.actions button').first)
    page.reload()
    expect(loc('#counts')).to_contain_text('0 / 5')
    assert page.evaluate('localStorage.length+sessionStorage.length') == 0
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
