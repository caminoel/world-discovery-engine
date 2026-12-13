"""Optional Codex Cloud browser check against the isolated notebook and ranking fixture.

Uses the cloud image's Python Playwright and Chromium. No app dependencies.
"""

from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright

BASE = "http://127.0.0.1:8790/"


def walkthrough(browser, width, output):
    touch = width < 1051
    page = browser.new_page(viewport={"width": width, "height": 900}, has_touch=touch)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("requestfailed", lambda request: errors.append(request.url))
    page.on("request", lambda r: None if r.url.startswith(BASE) else errors.append(r.url))
    page.goto(BASE, wait_until="networkidle")
    page.evaluate("document.fonts.ready")

    def click(control):
        if touch:
            control.tap()
        else:
            control.click()

    def button(name):
        return page.get_by_role("button", name=name, exact=True)

    def press(name):
        click(button(name))

    def nav(name):
        if touch:
            press("เปิดเมนู")
        press(name)
        expect(page.locator("h1")).to_have_text(name)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")

    find = page.locator
    page.screenshot(path=output / f"discover-{width}.jpg", quality=90)
    press("เรื่องเด่นถัดไป")
    press("เรื่องเด่นก่อนหน้า")
    button("เริ่มสำรวจ").focus()
    page.keyboard.press("Enter")
    expect(find(".reading h2")).to_contain_text("บอร์เนียว")
    if width == 1440:
        page.screenshot(path=output / "question.jpg", quality=90, full_page=True)
    click(find(".relations button").first)
    expect(find(".reading h2")).to_contain_text("คล้ายกัน")
    press("เปิด Research Lab")
    expect(find(".evidence")).to_contain_text("ยังอนุมัติหรือส่งออกไม่ได้")
    press("ย้อนกลับ")
    expect(find(".responses")).to_be_visible()
    press("ย้อนกลับ")
    expect(find(".reading h2")).to_contain_text("บอร์เนียว")
    if not touch:
        expect(find(".relations button").first).to_be_focused()

    click(find(".reading .save"))
    expect(find(".reading .save")).to_have_attribute("aria-pressed", "true")
    controls = find(".responses .chip")
    expect(controls).to_have_count(10)
    for control in controls.all():
        for expected in ("true", "false"):
            click(control)
            expect(control).to_have_attribute("aria-pressed", expected)
    nav("Story Bank")
    expect(find(".empty")).to_be_visible()
    nav("Discover")
    press("Experience")
    expect(find(".card")).to_have_count(10)
    click(find(".card h3 button").first)
    press("เก็บไว้ค้นคว้า")
    press("ส่งไปที่ Patourlogy")
    nav("หมอๆ ตะลุยโลก")
    expect(find(".empty")).to_be_visible()
    nav("Patourlogy")
    expect(find(".card")).to_have_count(1)
    click(find(".card h3 button").first)
    press("ส่งไปที่ หมอๆ ตะลุยโลก")
    nav("Story Bank")
    expect(find(".card")).to_have_count(1)
    for brand in ("หมอๆ ตะลุยโลก", "Patourlogy"):
        expect(find(".card")).to_contain_text(brand)
    nav("Saved Discoveries")
    expect(find(".card")).to_have_count(2)
    click(find(".card .save").last)
    expect(find(".card")).to_have_count(1)
    nav("Research Lab")
    expect(find(".cards").first).to_contain_text("ปาตาโกเนีย")
    nav("Knowledge Library")
    expect(find(".card")).to_have_count(23)
    nav("Explore Earth")
    click(find(".placeButtons button").filter(has_text="Patagonia"))
    expect(find(".card")).to_have_count(3)
    nav("Connections")
    click(find(".neighbor").first)
    press("ตามไปคำถามนี้")
    press("ค้นหา")
    find("input").fill("asdfxxx")
    expect(find("dialog")).to_contain_text("ไม่พบ")
    find("input").fill("ธัญพืช")
    page.keyboard.press("Enter")
    expect(find(".evidence")).to_contain_text("ยังไม่มีแผน")
    nav("Saved Discoveries")
    page.reload(wait_until="networkidle")
    expect(find(".card")).to_have_count(1)
    other = browser.new_page()
    other.goto(BASE + "#bank", wait_until="networkidle")
    expect(other.locator(".card")).to_have_count(1)
    for brand in ("หมอๆ ตะลุยโลก", "Patourlogy"):
        expect(other.locator(".card")).to_contain_text(brand)
    other.locator(".card h3 button").click()
    expect(other.locator("main")).to_contain_text("อยู่ในคิวค้นคว้า")
    other.get_by_role("button", name="ดูประวัติและจัดการข้อมูล").click()
    other.get_by_role("button", name="ล้างข้อมูลเรื่องนี้").click()
    other.get_by_role("button", name="ยืนยันล้างข้อมูล").click()
    expect(other.locator(".responses [aria-pressed=true]")).to_have_count(0)
    other.close()
    click(find(".card h3 button"))
    press("ดูประวัติและจัดการข้อมูล")
    expect(find(".activity li")).to_have_count(20)
    press("ดูรายการก่อนหน้า")
    expect(find(".activity li")).to_have_count(1)
    press("ล้างข้อมูลเรื่องนี้")
    press("ยกเลิก")
    expect(find(".reading .save")).to_have_attribute("aria-pressed", "true")
    press("ดูประวัติและจัดการข้อมูล")
    press("ล้างข้อมูลเรื่องนี้")
    press("ยืนยันล้างข้อมูล")
    expect(find(".reading .save")).to_have_attribute("aria-pressed", "false")
    nav("Saved Discoveries")
    page.reload(wait_until="networkidle")
    expect(find(".empty")).to_be_visible()
    page.goto(BASE + "#topic/missing")
    press("กลับไปหน้า Discover")
    press("Curiosity")
    click(find(".card h3 button").last)
    press("ย้อนกลับ")
    expect(button("Curiosity")).to_have_attribute("aria-pressed", "true")
    page.wait_for_function("scrollY > 0")
    nav("Curiosity Engine")
    expect(find(".rankItem")).to_have_count(10)
    top = find(".rankItem").first
    expect(top.locator("strong")).to_have_text("90")
    click(top.locator("summary"))
    expect(top.locator(".metric")).to_have_count(6)
    expect(top.locator(".locked")).to_contain_text("ยังไม่มี")
    if width <= 850:
        click(find(".controls summary"))
    page.get_by_role("slider", name="การเชื่อมโยง").press("End")
    expect(top.locator("strong")).to_have_text("100")
    expect(top).to_contain_text("คลองสุเอซ")
    expect(top).to_contain_text("ค้นคว้าเท่านั้น")
    press("บันทึกรอบนี้")
    expect(button("บันทึกแล้ว")).to_be_disabled()
    press("ค่าเริ่มต้น")
    expect(top.locator("strong")).to_have_text("90")
    page.reload(wait_until="networkidle")
    if width <= 850:
        click(find(".controls summary"))
    press("รอบที่บันทึก")
    click(find(".runHistory button").first)
    expect(top.locator("strong")).to_have_text("100")
    click(top.locator("h3 button"))
    expect(find(".reading h2")).to_contain_text("คลองสุเอซ")
    expect(find(".illustrated")).to_be_visible()
    press("ย้อนกลับ")
    expect(top.locator("strong")).to_have_text("100")
    if width <= 850:
        click(find(".controls summary"))
    press("รอบที่บันทึก")
    click(find(".runHistory .square").first)
    press("ยืนยันลบรอบ")
    expect(top.locator("strong")).to_have_text("90")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    nav("Experience Engine")
    expect(find(".rankItem")).to_have_count(10)
    expect(top.locator("strong")).to_have_text("98")
    expect(top).to_contain_text("ปาตาโกเนีย")
    click(top.locator(".fieldSummary summary"))
    expect(top.locator(".fieldNotes dt")).to_have_count(3)
    click(top.locator(".why summary"))
    expect(top.locator(".metric")).to_have_count(6)
    expect(top.locator(".locked")).to_contain_text("ยังไม่มี")
    click(top.locator(".fieldSummary button"))
    expect(top.locator(".fieldSummary button")).to_have_attribute("aria-pressed", "true")
    nav("Story Bank")
    expect(find(".card")).to_have_count(1)
    expect(find(".card")).to_contain_text("โอกาสพัฒนาทริป")
    for brand in ("Patourlogy", "หมอๆ ตะลุยโลก"):
        nav(brand)
        expect(find(".empty")).to_be_visible()
    nav("Experience Engine")
    click(top.locator("h3 button"))
    expect(find(".travelDetails .fieldNotes")).to_be_visible()
    click(find(".otherLens"))
    expect(find(".reading h2")).to_contain_text("ท้องฟ้า")
    press("ย้อนกลับ")
    press("ดูประวัติและจัดการข้อมูล")
    press("ล้างข้อมูลเรื่องนี้")
    press("ยืนยันล้างข้อมูล")
    expect(button("โอกาสพัฒนาทริป")).to_have_attribute("aria-pressed", "false")
    nav("Experience Engine")
    if width <= 850:
        click(find(".controls summary"))
    page.get_by_role("slider", name="บทบาทของฤดูกาล").press("End")
    expect(top.locator("strong")).to_have_text("100")
    expect(top).to_contain_text("ค้นคว้าเท่านั้น")
    expect(top).to_contain_text("เส้นวอลเลซ")
    press("บันทึกรอบนี้")
    expect(button("บันทึกแล้ว")).to_be_disabled()
    nav("Curiosity Engine")
    expect(top.locator("strong")).to_have_text("90")
    if width <= 850:
        click(find(".controls summary"))
    press("รอบที่บันทึก")
    expect(find(".runHistory")).to_contain_text("ยังไม่มีรอบ")
    nav("Experience Engine")
    expect(top.locator("strong")).to_have_text("100")
    page.reload(wait_until="networkidle")
    if width <= 850:
        click(find(".controls summary"))
    press("รอบที่บันทึก")
    click(find(".runHistory button").first)
    expect(top.locator("strong")).to_have_text("100")
    click(find(".runHistory .square").first)
    press("ยืนยันลบรอบ")
    expect(top.locator("strong")).to_have_text("98")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors, errors
    page.close()
    print(f"Passed {width}px", flush=True)


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser()
    parser.add_argument("--screenshots", type=Path)
    args = parser.parse_args()
    with sync_playwright() as playwright, TemporaryDirectory() as temp:
        browser = playwright.chromium.launch(executable_path="/usr/bin/chromium")
        for size in (1440, 768, 390):
            walkthrough(browser, size, args.screenshots or Path(temp))
        browser.close()
