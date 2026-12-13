"""Drive only the loopback fixture. Simulate missing layers and check history."""
from playwright.sync_api import expect, sync_playwright

BASE = "http://127.0.0.1:8790/"


def walkthrough(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 940}, has_touch=width < 1000)
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: None if r.url.startswith(BASE) else errors.append(r.url))
    page.on("console", lambda msg: errors.append(msg.text) if "Content Security Policy" in msg.text else None)

    def button(name):
        return page.get_by_role("button", name=name, exact=True)

    def click(control):
        control.tap() if width < 1000 else control.click()

    def camera():
        return page.evaluate("history.state.atlas")

    def protect(route):
        response = route.fetch()
        route.fulfill(response=response, headers={**response.headers, "Content-Security-Policy":
            "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'"})

    page.route(BASE, protect)
    page.goto(BASE + "#earth", wait_until="networkidle")
    find = page.locator
    expect(find(".placeButtons button")).to_have_count(10)
    expect(find(".card")).to_have_count(23)
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert find(".worldLayers img").evaluate_all("imgs=>imgs.length===2 && imgs.every(i=>i.naturalWidth>0)")
    click(find(".earthPin.multi").filter(has_text="2").last)
    expect(button("เลือก ทะเลอารัล")).to_be_visible()
    click(button("เลือก ทะเลอารัล"))
    expect(find(".picked")).to_contain_text("North Aral Sea")
    expect(find(".card")).to_have_count(2)
    expect(find(".cityName").first).to_be_visible()
    click(button("ชื่อเมือง"))
    expect(find(".cityName")).to_have_count(0)
    click(button("เส้นพิกัด"))
    expect(find(".worldGrid")).to_have_count(0)
    surface = find(".mapSurface")
    surface.focus()
    before = camera()
    page.keyboard.press("ArrowRight")
    page.keyboard.press("=")
    assert camera()["camera"]["lon"] > before["camera"]["lon"]
    assert camera()["camera"]["zoom"] > before["camera"]["zoom"]
    box = surface.bounding_box()
    x, y = box["x"] + box["width"] * .25, box["y"] + box["height"] * .65
    before = camera()
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 23, y + 25, steps=32)
    page.mouse.up()
    assert camera()["camera"]["lon"] < before["camera"]["lon"]
    if width == 390:
        session = page.context.new_cdp_session(page)
        z = camera()["camera"]["zoom"]
        for action, gap in [("touchStart", 36), ("touchMove", 70), ("touchEnd", 0)]:
            points = [{"x": x, "y": y, "id": 1}, {"x": x + gap, "y": y, "id": 2}] if gap else []
            session.send("Input.dispatchTouchEvent", {"type": action, "touchPoints": points})
        page.wait_for_function("z=>history.state.atlas.camera.zoom>z", arg=z)
    view = camera()
    rect = find(".worldLayers").get_attribute("style")
    click(find(".earthActions button").first)
    click(find(".card h3 button").first)
    expect(find(".reading h2")).to_be_visible()
    click(button("ย้อนกลับ"))
    expect(find(".picked")).to_contain_text("North Aral Sea")
    expect(find(".worldLayers")).to_have_attribute("style", rect)
    assert camera() == view
    expect(find(".worldGrid")).to_have_count(0)
    page.reload(wait_until="networkidle")
    assert camera() == view
    click(button("ทุกสถานที่"))
    expect(find(".card")).to_have_count(23)
    for layer in ["lakes", "land"]:
        asset = BASE + "images/world-" + layer + ".svg"
        page.route(asset, lambda route: route.abort())
        page.reload(wait_until="networkidle")
        expect(button("ลองอีกครั้ง")).to_be_visible()
        if layer == "land":
            expect(find(".earthPin")).to_have_count(0)
        else:
            expect(find(".earthPin").first).to_be_visible()
        find(".placeButtons button").filter(has_text="Patagonia").press("Enter")
        expect(find(".card")).to_have_count(3)
        expect(find(".picked")).to_contain_text("PATAGONIA")
        page.unroute(asset)
        click(button("ลองอีกครั้ง"))
        expect(find(".earthPin.chosen")).to_be_visible()
        expect(button("ลองอีกครั้ง")).to_have_count(0)
        click(button("ทุกสถานที่"))
    assert not errors, errors
    page.close()
    print("Atlas passed", width, flush=True)


with sync_playwright() as driver:
    browser = driver.chromium.launch(executable_path="/usr/bin/chromium")
    for width in [1440, 390, 768]:
        walkthrough(browser, width)
    browser.close()
