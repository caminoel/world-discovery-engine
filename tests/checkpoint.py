"""Check the read-only private preview, including download and reload without real votes."""
import json
import sys
from playwright.sync_api import expect, sync_playwright

base = "http://127.0.0.1:" + str(int(sys.argv[1])) + "/"

def exercise(browser, width):
    page = browser.new_page(viewport={"width":width,"height":900})
    page.set_default_timeout(3500)
    errors, requests = [], []
    page.on("pageerror",lambda e:errors.append(str(e)))
    def guard(route):
        request = route.request
        if request.method != "GET" or not request.url.startswith(base):
            errors.append(request.method)
            return route.abort()
        requests.append(request.url)
        return route.continue_()
    page.route("**/*",guard)
    find = page.locator
    def layout():
        assert not errors, errors
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert page.evaluate("!localStorage.length && !sessionStorage.length")
    def press(name):
        page.get_by_role("button",name=name,exact=True).click()
    page.goto(base+"index.html#daily", wait_until="networkidle")
    titles=set()
    for n in range(6):
        expect(find(".shelfSwitch span")).to_contain_text(f"{n+1} / 6")
        expect(find(".shelfList button")).to_have_count(15)
        titles.update(find(".shelfStories strong").all_inner_texts())
        assert find(".shelfHero img").evaluate("el => el.decode().then(()=>el.naturalWidth>0)")
        layout()
        press("ชุดถัดไป")
    assert len(titles)==18
    press("ชุดก่อนหน้า")
    find(".shelfSide").first.click()
    press("กลับไปที่รายการ")
    expect(find(".shelfSwitch span")).to_contain_text("6 / 6")
    expect(find(".shelfSide").first).to_be_focused()
    for i,n in enumerate([4,5,6,3]):
        find(".shelfThemes button").nth(i+1).click()
        expect(find(".shelfList button")).to_have_count(n)
        expect(find(".shelfStories")).to_have_count(0)
        layout()
    find(".shelfList button").nth(1).click()
    press("กลับไปที่รายการ")
    expect(find(".shelfList button")).to_have_count(3)
    expect(find(".shelfList button").nth(1)).to_be_focused()
    find(".shelfThemes button").first.click()
    press("ชุดถัดไป")
    press("ชุดถัดไป")
    find(".shelfHero").click()
    expect(page).to_have_url(base+"index.html#daily/sky/gulf")
    press("กลับไปที่รายการ")
    expect(find(".shelfSwitch span")).to_contain_text("2 / 6")
    assert sum('/api/' in r for r in requests)==1
    # Test image failure before either asset enters a fresh page's decoded cache.
    page.close()
    page=browser.new_page(viewport={"width":width,"height":900})
    find=page.locator
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.route("**/*",guard)
    page.route(base+"images/nile-lift.jpg",lambda r:r.fulfill(status=404,body=""))
    page.route(base+"images/world-land.svg",lambda r:r.fulfill(status=404,body=""))
    page.goto(base+"index.html#daily",wait_until="networkidle")
    expect(find(".shelfHero")).to_contain_text("โหลดภาพไม่ได้")
    expect(find(".shelfSide")).to_have_count(2)
    layout()
    requests.clear()
    page.goto(base+"review/",wait_until="networkidle")
    expect(find(".day")).to_have_count(7)
    before=requests[:]
    for i,v in enumerate(["read","more","more","read","passed","away","away"]):
        row=find(".day").nth(i)
        row.locator("select").select_option(v)
        if i<3:
            row.locator("input").first.check()
            row.locator("input").nth(1).check()
    expect(find("#verdict")).to_contain_text("ถึงเกณฑ์ทดลอง")
    find(".day").nth(4).locator("input").last.check()
    expect(find("#verdict")).to_contain_text("เข้าใจผิด 1 วัน")
    layout()
    with page.expect_download() as download:
        find("#save").click()
    file=download.value.path()
    data=json.loads(file.read_text())
    assert set(data)=={"version","days"}
    assert len(data["days"])==7 and all(set(d)=={"outcome","limits","concern","fresh"} for d in data["days"])
    assert requests==before
    page.reload(wait_until="networkidle")
    expect(find("#count")).to_contain_text("0 / 7")
    before=requests[:]
    find("#file").set_input_files(file)
    expect(find("#count")).to_contain_text("7 / 7")
    expect(find("#verdict")).to_contain_text("เข้าใจผิด 1 วัน")
    find("#file").set_input_files({"name":"wrong.json","mimeType":"application/json","buffer":b'{"x":"wrong"}'})
    expect(find("[role=alert]")).to_be_visible()
    expect(find("#count")).to_contain_text("7 / 7")
    assert requests==before and all(url.startswith(base+'review/') for url in requests)
    layout()
    page.close()
    print(width,"OK")

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path="/usr/bin/chromium")
    for width in (1440,768,390,320):
        exercise(browser,width)
    browser.close()
