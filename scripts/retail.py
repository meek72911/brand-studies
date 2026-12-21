"""Run from project root with Python Playwright and Pillow. SITE points to an optional build."""
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image

root = Path(os.getenv("SITE", "src")).resolve()
out = Path("proof")
out.mkdir(exist_ok=True)

def run(page, name, width, reduced):
    def shot(suffix=""):
        if reduced or width not in (1440, 390):
            return
        image = out / f"{name}{width}{suffix}.png"
        page.screenshot(path=image, animations="disabled")
        thumb = Image.open(image).convert("RGB")
        thumb.thumbnail((850,750))
        thumb.save(str(image)+".jpg",quality=92)
    def keyclick(selector):
        page.locator(selector).focus()
        page.keyboard.press("Enter")
    def nooverflow():
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (name,width)
    errors = []
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.on("console",lambda message:errors.append(message.text) if message.type=="error" else None)
    page.on("requestfailed",lambda request:errors.append(request.url))
    page.goto((root / "index.html").as_uri())
    page.locator(f'a[href="{name}/index.html"]').first.click()
    page.wait_for_load_state()
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(900)
    if reduced:
        assert page.evaluate("document.getAnimations().length === 0")
    nooverflow()
    shot()
    if name == "coffee":
        assert "Skipshot" in page.title()
        keyclick(".intro .cta")
        assert page.locator("#save").is_disabled()
        keyclick("#oat")
        assert page.inner_text("#total") == "₹190"
        if reduced:
            assert page.evaluate("document.getAnimations().length === 0")
        keyclick("#add")
        keyclick("#temp button:last-of-type")
        keyclick("#base button:nth-of-type(2)")
        keyclick("#add")
        assert page.inner_text("#sum") == "₹410"
        keyclick(".row:first-child button:last-child")
        assert page.inner_text("#sum") == "₹600"
        keyclick(".row:first-child button:first-child")
        assert page.inner_text("#counter") == "2"
        nooverflow()
        page.locator("#basket").evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
        shot("-ticket")
        with page.expect_download(timeout=60000) as event:
            keyclick("#save")
        data = Path(event.value.path()).read_text()
        assert "Hot flat white · Oat" in data and "Iced mocha · Oat" in data and "₹410" in data
        if width==1440 and not reduced:
            event.value.save_as(out / event.value.suggested_filename)
        for _ in range(2):
            keyclick(".row:first-child button:first-child")
        assert page.locator("#save").is_disabled()
    else:
        check_flowers(page,keyclick,nooverflow,shot,width,reduced)
    page.locator('header a[href="../index.html"]').first.click()
    assert page.url.split('#')[0] == (root / "index.html").as_uri()
    assert not errors, errors
    print(name,width,"reduce" if reduced else "standard","PASS",flush=True)

def check_flowers(page,keyclick,nooverflow,shot,width,reduced):
    assert "Petal Post" in page.title()
    keyclick(".cover .primary")
    keyclick("#add-poppy")
    assert page.inner_text("#count")=="6 stems"
    if reduced:
        assert page.evaluate("document.getAnimations().length === 0")
    for _ in range(3):
        keyclick("#add-cosmos")
    assert page.locator("#add-poppy").is_disabled()
    assert "Full" in page.inner_text("#count")
    keyclick("#remove-chamomile")
    assert page.inner_text("#count")=="8 stems"
    keyclick("#clear")
    assert page.locator("#save").is_disabled() and page.locator("#cutout").is_disabled()
    keyclick("#restore")
    assert page.inner_text("#count")=="5 stems"
    keyclick('[data-species="cosmos"]')
    assert page.inner_text("#count")=="6 stems"
    keyclick('button[data-paper="#dfe8dd"]')
    page.locator("#note").fill("A little colour for your new home.")
    page.locator("#signature").fill("Sarthak")
    page.locator(".preview").evaluate("el=>el.scrollIntoView({block:'start',behavior:'instant'})")
    if width<730: page.evaluate("window.scrollBy({top:-24,behavior:'instant'})")
    shot("-builder")
    keyclick("#review")
    assert page.locator("dialog").is_visible()
    keyclick("#close")
    assert not page.locator("dialog").is_visible()
    keyclick("#view")
    assert page.locator("dialog").is_visible()
    page.keyboard.press("Escape")
    assert not page.locator("dialog").is_visible()
    nooverflow()
    for button,dimensions in [("#save",(1200,1480)),("#cutout",(1200,1020))]:
        with page.expect_download(timeout=60000) as event:
            keyclick(button)
        print("Saved",event.value.suggested_filename,flush=True)
        image=Image.open(event.value.path()).convert("RGBA")
        assert image.size==dimensions
        if button=="#save":
            assert image.getpixel((0,0))==(223,232,221,255)
            assert len(image.crop((60,1060,1140,1400)).getcolors(maxcolors=1000000))>1
        else:
            assert image.getpixel((0,0))[3]==0 and image.getbbox()
        if width==1440 and not reduced:
            event.value.save_as(out / event.value.suggested_filename)
            image.thumbnail((530,620))
            image.save(str(out / event.value.suggested_filename)+".small.png")
    page.locator("#note").fill("W"*100)
    assert page.inner_text("#chars")=="100 / 100"
    nooverflow()

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROME"),args=["--disable-gpu"])
    print("Chromium",browser.version,flush=True)
    for route in sys.argv[1:] or ["coffee","flowers"]:
        for width,height,reduced in [(390,844,False),(1440,900,False),(390,844,True),(320,700,True),(768,1024,True)]:
            page = browser.new_page(viewport={"width":width,"height":height},reduced_motion="reduce" if reduced else "no-preference")
            page.set_default_timeout(45000)
            run(page,route,width,reduced)
            page.close()
    browser.close()
