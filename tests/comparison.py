"""M19 comparison, calendar, entry points and recovery on the loopback Worker only."""
from playwright.sync_api import expect, sync_playwright

BASE = "http://127.0.0.1:8790/"


def exercise(browser, width):
    p = browser.new_page(viewport={"width": width, "height": 940}, has_touch=width < 1000)
    p.set_default_timeout(6000)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("request", lambda r: None if r.url.startswith(BASE) and r.method == 'GET'
         or r.url == BASE + "api/research" and r.post_data_json["op"] == "read" else errors.append(r.url))
    p.on("console", lambda msg: errors.append(msg.text) if "Content Security Policy" in msg.text else None)

    def csp(route):
        response = route.fetch()
        route.fulfill(response=response, headers={**response.headers, "Content-Security-Policy":
            "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'"})

    def press(name):
        control = p.get_by_role("button", name=name, exact=True)
        control.tap() if width < 1000 else control.click()

    def layout():
        assert not errors, errors
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")

    p.route(BASE, csp)
    p.goto(BASE + "#earth", wait_until="networkidle")
    find = p.locator
    press("เทียบพื้นที่และเวลา")
    expect(find(".pairSurface svg")).to_be_visible()
    expect(find(".monthBars button")).to_have_count(12)
    expect(find(".sunChart p")).to_contain_text("B มี")
    expect(find(".compareLink")).to_contain_text("คำถามที่เชื่อม")
    layout()
    month = p.get_by_label("เดือนที่เปรียบเทียบ")
    month.press("End")
    expect(find(".sunChart p")).to_contain_text("A มี")
    expect(month).to_have_value("12")
    press("ดูทั้งโลก")
    press("เปิดเรื่อง A")
    expect(find(".reading h2")).to_be_visible()
    press("ย้อนกลับ")
    expect(month).to_have_value("12")
    press("ขยายดูคู่ที่เลือก")
    press("สลับสองคำถาม")
    expect(month).to_have_value("12")
    expect(find(".compareLink")).to_contain_text("ยังไม่มีเส้นแนะนำ")
    expect(find(".sunChart p")).to_contain_text("B มี")
    left = p.get_by_label("คำถาม A", exact=True)
    right = p.get_by_label("คำถาม B", exact=True)
    left.select_option("eruption")
    right.select_option("harvest")
    expect(find(".pairCaption")).to_contain_text("หมุดอ้างอิงเดียวกัน")
    expect(find(".placeBrief").last).to_contain_text("แทนตลาดไม่ได้")
    left.select_option("mint")
    right.select_option("passes")
    expect(find(".pairSurface circle")).to_have_count(4)
    press("ดูทั้งโลก")
    expect(find(".pairSurface svg")).to_contain_text("A+B")
    find(".monthBars button").first.click()
    p.reload(wait_until="networkidle")
    expect(month).to_have_value("1")
    expect(find(".pairSurface svg")).to_contain_text("A+B")
    layout()
    for layer in ["land", "lakes"]:
        url = BASE + "images/world-" + layer + ".svg"
        p.route(url, lambda route: route.abort())
        p.reload(wait_until="networkidle")
        expect(find(".pairMap [role=alert]")).to_be_visible()
        expect(find(".placeBrief")).to_have_count(2)
        expect(find(".sunChart")).to_be_visible()
        p.unroute(url)
        press("ลองอีกครั้ง")
        expect(find(".pairSurface svg")).to_be_visible()
        expect(find(".pairMap [role=alert]")).to_have_count(0)
    p.goto(BASE + "#connections/cross/language")
    press("เทียบพื้นที่และเวลา")
    expect(left).to_have_value("language")
    expect(right).to_have_value("motif")
    press("ย้อนกลับ")
    expect(find(".neighbor[aria-pressed=true]")).to_contain_text("ซามาร์คันด์")
    p.goto(BASE + "#earth/compare/light/light")
    expect(find(".panel [role=alert]")).to_contain_text("ต่างกัน")
    press("กลับแผนที่สำรวจ")
    find(".placeButtons button").filter(has_text="Patagonia").click()
    view = p.evaluate("history.state.atlas")
    press("เทียบพื้นที่และเวลา")
    expect(left).to_have_value("light")
    press("ย้อนกลับ")
    expect(find(".picked")).to_contain_text("Patagonia")
    assert p.evaluate("history.state.atlas") == view
    layout()
    p.close()
    print("M19 passed", width, flush=True)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium")
    for size in (1440, 390, 768, 320):
        exercise(browser, size)
    browser.close()
