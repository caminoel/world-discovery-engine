"""Read the frozen M11 issue with no network outside the isolated Worker."""
from playwright.sync_api import expect, sync_playwright

BASE = "http://127.0.0.1:8790/"


def exercise(browser, width):
    p = browser.new_page(viewport={"width": width, "height": 900}, has_touch=width < 1000)
    p.set_default_timeout(5500)
    errors, reads = [], []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("console", lambda m: errors.append(m.text) if "Content Security Policy" in m.text else None)

    def guard(route):
        req = route.request
        if not req.url.startswith(BASE) or req.method != "GET":
            errors.append(req.url)
            return route.abort()
        if req.url.startswith(BASE + "api/"):
            reads.append(req.url)
            return route.fulfill(json={})
        if req.resource_type == "document":
            response = route.fetch()
            return route.fulfill(response=response, headers={**response.headers, "Content-Security-Policy":
                "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'"})
        return route.continue_()

    p.route("**/*", guard)
    find = p.locator

    def layout():
        assert not errors, errors
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert p.evaluate("!localStorage.length && !sessionStorage.length")
        for link in find(".dailyNotes a").all():
            expect(link).to_have_attribute("target", "_blank")
            expect(link).to_have_attribute("rel", "noopener noreferrer")

    def click(control):
        control.tap() if width < 1000 else control.click()

    def press(name):
        click(p.get_by_role("button", name=name, exact=True))

    p.goto(BASE + "#discover", wait_until="networkidle")
    click(find(".browse button").filter(has_text="Daily Discovery"))
    tiles = find(".dailyTile")
    expect(tiles).to_have_count(7)
    expect(find(".dailyDate time")).to_have_attribute("datetime", "2026-12-13")
    layout()
    press("ภูเขาน้ำแข็ง")
    expect(tiles).to_have_count(3)
    for index, slug in enumerate(["b22f", "d33c", "a84", "a85"]):
        origin = tiles.nth(index - 1) if index else find(".dailyFeature")
        origin.evaluate("el => el.scrollIntoView({block:'center'})")
        y = p.evaluate("scrollY")
        click(origin)
        expect(p).to_have_url(BASE + "#daily/ice/" + slug)
        expect(find(".dailyRead h2")).to_contain_text(slug.upper())
        expect(find(".dailyPoint")).to_have_count(2)
        assert find(".dailyNotes a").get_attribute("href").startswith("https://eonet.gsfc.nasa.gov/")
        for center in ["0", "180"]:
            press("กึ่งกลางที่ " + center + "°")
            expect(find(".dailyChart image")).to_have_count(1 if center == "0" else 2)
            coords = find(".dailyChart g").evaluate_all("""
                gs => gs.map(g=>[...g.querySelectorAll('circle')].map(c=>c.cx.baseVal.value))""")
            assert abs(coords[0][1] - coords[1][1]) > 40
            if not index:
                gap = abs(coords[0][0] - coords[1][0])
                assert gap > 719 if center == "0" else gap < 1
            layout()
        press("กลับไปที่รายการ")
        expect(p).to_have_url(BASE + "#daily/ice")
        expect(origin).to_be_focused()
        p.wait_for_function("y => Math.abs(scrollY-y)<2", arg=y)
    press("ป่าไม้")
    expect(tiles).to_have_count(3)
    find(".dailyFeature").press("Enter")
    rows = find(".forestRow")
    delta = find(".dailyDelta")
    expect(delta).to_contain_text("เพิ่มขึ้น 9.24")
    click(rows.nth(1))
    expect(delta).to_contain_text("เพิ่มขึ้น 5.69")
    click(rows.first)
    expect(delta).to_contain_text("ปีฐาน")
    expect(find(".dailyNotes a").first).to_have_attribute(
        "href", "https://data.worldbank.org/indicator/AG.LND.FRST.ZS?locations=VN")
    layout()
    p.go_back()
    expect(p).to_have_url(BASE + "#daily/forest")
    for lens in ("Curiosity", "Experience"):
        press(lens)
        expect(find(".dailyKicker").filter(has_text=lens)).to_have_count(4)
    assert reads == [BASE + "api/notebook"], reads

    p.goto(BASE + "#daily/forest/prt")
    p.reload(wait_until="networkidle")
    expect(delta).to_contain_text("เพิ่มขึ้น 0.05")
    click(rows.nth(1))
    expect(delta).to_contain_text("ลดลง 0.83")
    press("กลับไปที่รายการ")
    expect(p).to_have_url(BASE + "#daily/forest")
    p.goto(BASE + "#daily/forest/a85")
    press("เปิดรายการทั้งหมด")
    expect(tiles).to_have_count(7)
    layout()
    p.close()
    print(width, "OK")


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path="/usr/bin/chromium")
    for width in (1440, 768, 390, 320):
        exercise(browser, width)
    browser.close()
