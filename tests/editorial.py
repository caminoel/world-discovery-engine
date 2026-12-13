"""Private two-brand workflow with synthetic data on the loopback fixture only."""
import json
import subprocess

from playwright.sync_api import expect, sync_playwright

BASE = "http://127.0.0.1:8790/"


def exercise(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 910}, has_touch=width < 500)
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: None if r.url.startswith(BASE) else errors.append(r.url))
    page.on("dialog", lambda d: d.accept())

    def post(api, **data):
        res = page.request.post(BASE + "api/" + api, data={"id": "language", **data}, headers={"Origin": BASE.rstrip("/")})
        assert res.ok, res.status
        return res.json()

    def button(label):
        control = page.locator(".ed").get_by_role("button", name=label, exact=True)
        control.tap() if width < 500 else control.click()

    def change():
        page.locator(".edBrands button").nth(1).click()

    def layout():
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert not errors, errors

    def save():
        button("บันทึกร่าง")
        expect(page.locator(".ed [role=status]")).to_contain_text("บันทึกร่างรุ่น")

    page.goto(BASE + "#editorial", wait_until="networkidle")
    title = page.get_by_label("ชื่อเรื่อง", exact=True)
    title.fill("TEST-DRAFT")
    save()
    change()
    expect(title).to_have_value("")
    title.fill("TEST-TRAVEL")
    save()
    page.reload()
    expect(title).to_have_value("TEST-TRAVEL")
    button("4 · ตรวจชุดงาน")
    expect(page.locator(".ed ul")).to_contain_text("ฉบับทดลอง")
    expect(page.locator(".ed pre")).to_have_count(0)
    layout()
    button("ลบชุดงานแบรนด์นี้")
    expect(title).to_have_value("")
    page.locator(".edBrands button").first.click()
    expect(title).to_have_value("TEST-DRAFT")

    fixture = json.loads(subprocess.check_output([
        "node", "--input-type=module", "-e",
        "import {fixture} from './tests/research-fixture.mjs';console.log(JSON.stringify(fixture()))",
    ]))
    raw = post("research", op="draft", draft=fixture["draft"], revision=0, reason="")
    case = post("research", op="review", review=fixture["review"], revision=raw["record"]["seq"])
    entry = post("notebook", action="brand:connected-world", revision=0)
    page.reload(wait_until="networkidle")
    page.get_by_label("หมวดเนื้อหา").select_option("maps")
    page.get_by_label("คำถามของผู้อ่าน").fill("TEST-Q")
    page.get_by_label("มุมเล่า", exact=True).fill("TEST-ANGLE")
    button("2 · ต้นฉบับ")
    page.get_by_label("ย่อหน้า 1").fill("TEST-STORY")
    page.get_by_label("TEST-CLAIM").check()
    button("3 · ภาพและแผนที่")
    page.get_by_label("จุดประสงค์").fill("TEST-NO-ASSETS")
    page.get_by_label("ใช้ภาพประกอบ").check()
    page.get_by_label("ใช้แผนที่").check()
    layout()
    page.get_by_label("ใช้ภาพประกอบ").uncheck()
    page.get_by_label("ใช้แผนที่").uncheck()
    page.get_by_label("รหัสหลักฐาน").fill("TEST-RIGHTS")
    page.get_by_label("วันหยุดใช้").fill("2099-01-01")
    button("4 · ตรวจชุดงาน")
    page.get_by_label("เป็นงานจริง").check()
    save()
    expect(page.locator(".ed pre")).to_contain_text("TEST-CLAIM")
    page.get_by_label("ฉันตรวจ").check()
    button("อนุมัติชุดงานรุ่นนี้")
    expect(page.locator(".edStatus h2").first).to_have_text("อนุมัติแล้ว")
    page.reload()
    expect(page.locator(".ed pre")).to_contain_text("packageId")
    layout()
    post("research", op="erase", revision=case["record"]["seq"])
    button("โหลดชุดงานล่าสุด")
    expect(page.locator(".edStatus h2").first).to_have_text("ระงับชุดงาน")
    expect(page.locator(".ed pre")).to_have_count(0)
    button("ลบชุดงานแบรนด์นี้")
    expect(title).to_have_value("")
    post("notebook", action="clear", revision=entry["language"]["revision"])
    page.close()
    print(width, "editorial passed")


with sync_playwright() as driver:
    browser = driver.chromium.launch(executable_path="/usr/bin/chromium")
    for size in (1440, 768, 390):
        exercise(browser, size)
    browser.close()
