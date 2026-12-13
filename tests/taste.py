"""Exercise the opt-in boundary with an intercepted, synthetic notebook on loopback."""
from playwright.sync_api import expect, sync_playwright

BASE = "http://127.0.0.1:8790/"


def exercise(browser, width):
    p = browser.new_page(viewport={"width": width, "height": 920}, has_touch=width < 1000)
    p.set_default_timeout(5500)
    errors, requests = [], []
    p.on("pageerror", lambda error: errors.append(str(error)))
    p.on("console", lambda m: errors.append(m.text) if "Content Security Policy" in m.text else None)
    p.on("request", lambda r: requests.append(r.url) if r.method == "GET" and r.url.startswith(BASE)
         else errors.append(r.url))

    def csp(route):
        response = route.fetch()
        route.fulfill(response=response, headers={**response.headers, "Content-Security-Policy":
            "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'"})

    def click(control):
        control.tap() if width < 1000 else control.click()

    def press(name):
        click(p.get_by_role("button", name=name, exact=True))

    def layout():
        assert not errors, errors
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert p.evaluate("!localStorage.length && !sessionStorage.length")
        assert p.url == BASE + "#taste"

    snapshot = {key: {"actions": actions, "revision": 1, "saved": False}
                for key, actions in {
                    "language": ["Fascinating", "Explore Further"],
                    "silver": ["Explore Further"],
                    "detour": ["Fascinating"],
                    "trees": ["Not Credible", "Fascinating"],
                    "ports": ["Save for Research"],
                }.items()}
    failed = False
    p.route(BASE, csp)
    p.route(BASE + "api/notebook", lambda r: r.fulfill(status=503) if failed else r.fulfill(json=snapshot))
    p.goto(BASE + "#discover", wait_until="networkidle")
    press("แนะนำตามความสนใจ")
    find = p.locator
    options = find(".tasteOptions button")
    picks = find(".tastePick")
    status = find(".tasteHeading [role=status]")
    expect(status).to_contain_text("เลือกอีก 3")
    expect(picks).to_have_count(0)
    p.wait_for_load_state("networkidle")
    layout()
    press("ลองชุดตัวอย่าง")
    press("ดูคำแนะนำ")
    expect(find("#taste-results")).to_be_focused()
    expect(picks).to_have_count(3)
    expect(find(".tastePick.outside")).to_have_count(1)
    click(find(".tastePick summary").first)
    expect(find(".tastePick details[open] li")).to_have_count(3)
    click(find(".outside summary"))
    expect(find(".outside p")).to_contain_text("ยังไม่อยู่ในชุด")
    layout()
    press("ลำดับเดิม")
    expect(find(".tastePick summary")).to_have_count(0)
    press("ตามความสนใจ")
    click(find(".tastePick h3 button").first)
    expect(find(".reading h2")).to_be_visible()
    press("ย้อนกลับ")
    expect(picks).to_have_count(3)
    assert p.evaluate("history.state.focus === null")
    press("เริ่มใหม่")
    expect(picks).to_have_count(0)
    click(find(".tasteInputs [aria-expanded]"))
    expect(options).to_have_count(23)
    for i in range(3):
        click(options.nth(i))
    expect(picks).to_have_count(3)
    p.wait_for_load_state("networkidle")
    requests.clear()
    press("เปิดใช้ความคิดเห็นจากสมุด")
    expect(find(".tasteInputs")).to_contain_text("จากสมุด 3 เรื่อง · เลือกเพิ่มชั่วคราว 0 เรื่อง")
    click(find(".tasteInputs summary"))
    expect(find(".tasteSkipped")).to_contain_text("ไม่น่าเชื่อถือ")
    click(options.filter(has_text="น่าสนใจมาก · สำรวจต่อ"))
    expect(picks).to_have_count(0)
    expect(status).to_contain_text("เลือกอีก 1")
    click(options.filter(has_text="กดเพื่อใช้ต่อ"))
    expect(picks).to_have_count(3)
    layout()
    press("ปิดและล้างการทดลอง")
    expect(status).to_contain_text("เลือกอีก 3")
    press("เปิดใช้ความคิดเห็นจากสมุด")
    expect(picks).to_have_count(3)
    assert not requests, requests

    failed = True
    p.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
    expect(find(".tastePage")).to_contain_text("พักคำแนะนำ")
    expect(picks).to_have_count(0)
    press("ปิดและล้างการทดลอง")
    failed = False
    del snapshot["silver"]
    p.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
    press("เปิดใช้ความคิดเห็นจากสมุด")
    expect(status).to_contain_text("เลือกอีก 1")
    p.reload(wait_until="networkidle")
    expect(status).to_contain_text("เลือกอีก 3")
    expect(find(".tasteSkipped")).to_have_count(0)
    layout()
    p.close()
    print(f"Passed {width}px", flush=True)


if __name__ == "__main__":
    with sync_playwright() as driver:
        browser = driver.chromium.launch(executable_path="/usr/bin/chromium")
        for size in (1440, 768, 390, 320):
            exercise(browser, size)
        browser.close()
