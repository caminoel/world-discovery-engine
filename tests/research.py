"""Exercise private cases with opaque tokens only on the local test Worker."""
from playwright.sync_api import expect, sync_playwright

BASE = "http://127.0.0.1:8790/"


def exercise(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 900}, has_touch=width < 500)
    page.set_default_timeout(4500)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: None if r.url.startswith(BASE) else errors.append(r.url))

    # Synthetic effort counts only. No field values and no instrumentation in the app.
    page.add_init_script("""
        window.effort = {changes: 0, clicks: 0}
        document.addEventListener('change', e => {
            if (e.target.closest('.research')) effort.changes++
        })
        document.addEventListener('click', e => {
            if (e.target.closest('.research button')) effort.clicks++
        })
    """)

    def button(name):
        control = page.get_by_role("button", name=name, exact=True)
        control.tap() if width < 500 else control.click()

    def field(label, root=page):
        return root.get_by_label(label)

    def layout():
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert not errors, errors

    page.goto(BASE + "#case/harvest", wait_until="networkidle")
    expect(field("คำถามวิจัย")).to_have_value("")
    field("คำถามวิจัย").fill("TEST-Q")
    field("ขอบเขต").fill("TEST-SCOPE")
    field("สรุปผลตามหลักฐาน").fill("TEST-SUMMARY")
    page.locator(".editor .tick input").last.check()
    layout()
    button("แหล่งข้อมูล 0")
    for n in (1, 2):
        button("เพิ่มแหล่งข้อมูล")
        row = page.locator(".researchRow").last
        field("ประเภทแหล่ง", row).select_option("original")
        for label in ["ชื่อเอกสารหรือชุดข้อมูล", "ผู้เขียนหรือสถาบัน", "ผู้เผยแพร่", "วันที่เผยแพร่หรือรุ่นเอกสาร",
                      "ภาษา", "URL หรือรหัสจดหมายเหตุ", "สิทธิ์และหลักฐานการอนุญาต", "ข้อความให้เครดิต"]:
            field(label, row).fill(f"TEST-{n}")
        field("รหัสต้นทางร่วม", row).fill(f"TEST-ORIGIN-{n}")
        field("วันที่เข้าถึง", row).fill("2020-01-01")
    layout()
    button("ข้อกล่าวอ้าง 0")
    button("เพิ่มข้อกล่าวอ้าง")
    field("ข้อความที่ต้องตรวจ").fill("TEST-CLAIM")
    field("ขอบเขตของข้อความ").fill("TEST-SCOPE")
    for n in (1, 2):
        button("เชื่อมหลักฐาน")
        row = page.locator(".sourceLink").last
        field("แหล่งที่อ้าง", row).select_option(index=n)
        field("น้ำหนักต่อข้อกล่าวอ้าง", row).select_option("supports")
        field("ความน่าเชื่อถือสำหรับข้อนี้", row).select_option("reliable")
        for label in ["ตำแหน่งในต้นฉบับ", "สาระจากต้นฉบับ", "เกี่ยวข้องกับข้อความนี้อย่างไร", "เหตุผลที่ให้ระดับนี้"]:
            field(label, row).fill(f"TEST-{n}")
    expect(page.locator(".researchRow h3")).to_contain_text("2 / 2")
    layout()
    save_top = page.locator(".caseSave button").first.evaluate(
        "el => Math.round(el.getBoundingClientRect().top + scrollY)")
    button("บันทึกแฟ้ม")
    notice = page.locator(".caseSave [role=status]")
    expect(notice).to_contain_text("บันทึกรุ่น")
    button("ทบทวน")
    for label in ["ชื่อหรือรหัสผู้ตรวจ", "วิธีตรวจอิสระและผลที่พบ", "ข้อจำกัดของผลตรวจ"]:
        field(label).fill("TEST-ONLY")
    for control in page.locator(".editor .tick input").all():
        control.check()
    button("บันทึกผลตรวจ")
    gate = page.locator(".caseGate h2")
    expect(gate).to_have_text("หลักฐานครบตามเกณฑ์")
    layout()
    print("Research effort", width, "save top", save_top, page.evaluate("window.effort"))
    page.goto(BASE + "#lab")
    page.reload()
    page.locator(".caseList button", has_text="TEST-Q").click()
    expect(gate).to_have_text("หลักฐานครบตามเกณฑ์")
    button("ทบทวน")
    field("เหตุผลเปิดทบทวนใหม่").fill("TEST-REOPEN")
    button("เปิดทบทวนใหม่")
    expect(gate).to_have_text("รอทบทวนใหม่")
    button("ประวัติ")
    page.locator(".revisionList button").nth(1).click()
    expect(field("คำถามวิจัย")).to_be_disabled()
    button("กลับรุ่นล่าสุด")
    expect(field("คำถามวิจัย")).to_be_enabled()
    button("ประวัติ")
    button("ลบแฟ้มวิจัย")
    button("ยืนยันลบแฟ้ม")
    expect(notice).to_have_text("ลบแฟ้มวิจัยแล้ว")
    expect(field("คำถามวิจัย")).to_have_value("")
    layout()
    page.close()
    print("Research walkthrough passed", width)


with sync_playwright() as driver:
    browser = driver.chromium.launch(executable_path="/usr/bin/chromium")
    for width in [1440, 390]:
        exercise(browser, width)
    browser.close()
