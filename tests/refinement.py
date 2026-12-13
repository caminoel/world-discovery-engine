"""Private directory and two-tab conflict rehearsal against the isolated fixture."""
from playwright.sync_api import sync_playwright, expect

BASE = "http://127.0.0.1:8790/"


def exercise(browser, width):
    p = browser.new_page(viewport={"width": width, "height": 900})
    p.set_default_timeout(5500)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("request", lambda r: None if r.url.startswith(BASE) and "TEST" not in r.url else errors.append("unexpected URL"))
    p.on("dialog", lambda d: d.accept())
    button = lambda name: p.get_by_role("button", name=name, exact=True)
    field = lambda name: p.get_by_label(name, exact=True)
    title = field("ชื่อเรื่อง")

    def save():
        button("บันทึกร่าง").click()
        expect(p.locator(".ed [role=status]")).to_contain_text("บันทึกร่างรุ่น")

    p.goto(BASE + "#editorial/mint", wait_until="networkidle")
    title.fill("TEST-FIRST")
    save()
    p.locator(".edBrands button").last.click()
    title.fill("TEST-TRAVEL")
    save()
    button("เปิด Research Lab").click()
    question = p.get_by_label("คำถามวิจัย")
    expect(question).to_be_visible()
    y = button("บันทึกแฟ้ม").bounding_box()["y"]
    print(width, "save at", y)
    assert y < 900
    question.fill("TEST-QUESTION")
    button("บันทึกแฟ้ม").click()
    expect(p.locator(".caseSave [role=status]")).to_contain_text("บันทึกรุ่น")
    p.reload()
    button("เปิด Editorial Bridge").click()
    expect(title).to_have_value("TEST-TRAVEL")
    button("ค้นหา").click()
    search = field("คำค้น")
    search.fill("Potosi")
    hits = p.locator("dialog .relations button")
    expect(hits).to_have_count(2)
    search.fill("TEST-")
    expect(hits).to_have_count(0)
    button("งานของฉัน").click()
    expect(hits).to_have_count(3)
    search.fill("TEST-FIRST")
    hits.click()
    expect(title).to_have_value("TEST-FIRST")
    assert "TEST" not in p.evaluate("JSON.stringify(history.state)")
    other = browser.new_page()
    other.goto(p.url, wait_until="networkidle")
    other.get_by_label("ชื่อเรื่อง", exact=True).fill("TEST-NEW")
    other.get_by_role("button", name="บันทึกร่าง", exact=True).click()
    expect(other.locator(".ed [role=status]")).to_contain_text("บันทึกร่างรุ่น")
    other.close()
    title.fill("TEST-LOCAL")
    button("บันทึกร่าง").click()
    compare = p.locator(".compareDraft")
    expect(compare).to_contain_text("TEST-LOCAL")
    expect(compare).to_contain_text("TEST-NEW")
    merge = button("รวมเป็นร่างเพื่อตรวจอีกครั้ง")
    expect(merge).to_be_disabled()
    compare.locator("input").first.check()
    merge.click()
    expect(title).to_have_value("TEST-LOCAL")
    expect(p.locator(".ed [role=status]")).to_contain_text("ยังไม่ได้บันทึก")
    save()
    p.reload()
    expect(title).to_have_value("TEST-LOCAL")
    for i in range(2):
        button("ลบชุดงานแบรนด์นี้").click()
        expect(title).to_have_value("")
        if i == 0:
            p.locator(".edBrands button").last.click()
            expect(title).to_have_value("TEST-TRAVEL")
    button("ค้นหา").click()
    button("งานของฉัน").click()
    search.fill("TEST-")
    expect(hits).to_have_count(1)
    hits.click()
    expect(question).to_have_value("TEST-QUESTION")
    button("ประวัติ").click()
    button("ลบแฟ้มวิจัย").click()
    button("ยืนยันลบแฟ้ม").click()
    expect(p.locator(".caseSave [role=status]")).to_have_text("ลบแฟ้มวิจัยแล้ว")
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors, errors
    p.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium")
    for width in (1440, 768, 390):
        exercise(browser, width)
    browser.close()
