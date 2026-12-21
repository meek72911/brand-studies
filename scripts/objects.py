"""Run from project root with Python Playwright and Pillow. SITE=dist selects production."""
from datetime import datetime, timezone
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
import os
import sys

root = Path(os.environ.get("SITE","src")).resolve()
out = Path("proof")
out.mkdir(exist_ok=True)

def check(page):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), page.url
    assert page.evaluate("Array.from(document.images).every(i=>!i.complete||i.naturalWidth>0)")
    if page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches"):
        assert page.evaluate("document.getAnimations().length===0")

def keyboard(page, selector, key="Enter"):
    page.locator(selector).first.focus()
    page.keyboard.press(key)

def watch(page):
    # Verify an explicit winter instant across the date line, then US daylight saving.
    page.clock.set_fixed_time(datetime(2026,12,21,20,30,tzinfo=timezone.utc))
    keyboard(page, ".cities button:nth-child(3)", "Space")
    assert page.inner_text("#clock")=="02:00"
    assert page.text_content("#city")=="Mumbai"
    assert page.locator("#table time").all_text_contents()==["20:30","15:30","02:00","05:30"]
    assert "22 Dec" in page.locator("#table small").nth(2).inner_text()
    before=page.locator("#minute").evaluate("e=>e.style.transform")
    keyboard(page, "#pause")
    assert "Resume" in page.text_content("#pause").title()
    keyboard(page, "#offset","ArrowRight")
    assert page.input_value("#offset")=="15"
    assert page.inner_text("#clock")=="02:15"
    assert before!=page.locator("#minute").evaluate("e=>e.style.transform")
    keyboard(page,"#table button:nth-child(4)")
    assert page.inner_text("#clock")=="05:45"
    check(page)
    page.clock.set_fixed_time(datetime(2026,3,8,6,55,tzinfo=timezone.utc))
    keyboard(page,"#reset")
    assert page.input_value("#offset")=="0"
    assert page.locator("#table time").nth(1).inner_text()=="01:55"
    keyboard(page,"#offset","ArrowRight")
    assert page.locator("#table time").nth(1).inner_text()=="03:10"
    keyboard(page,"#reset")
    if page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches"):
        assert not page.is_visible("#second")

def clay(page, width, reduced):
    for shape in ["cup","arc"]:
        keyboard(page,'[data-form="'+shape+'"]')
        for g in ["rust","milk","jade"]:
            keyboard(page,'[data-glaze="'+g+'"]',"Space")
            page.locator("#front").evaluate("img=>img.decode()")
            assert page.locator("#front").evaluate("i=>i.naturalWidth")>800
    keyboard(page, "#compare")
    assert page.is_visible("#split")
    assert page.inner_text("#leftName")=="Sea glass"
    assert page.inner_text("#rightName")=="Oat milk"
    page.keyboard.press("ArrowRight")
    assert page.input_value("#reveal")=="51"
    keyboard(page,'[data-glaze="rust"]')
    assert page.inner_text("#rightName")=="Ember"
    check(page)
    keyboard(page,'[data-form="cup"]')
    assert page.inner_text("#title")=="Loop Mug"
    keyboard(page,"#save")
    assert page.inner_text("#count")=="1"
    with page.expect_download(timeout=60000) as event:
        keyboard(page,"#export")
    download=event.value
    assert download.suggested_filename=="luma-cup-jade-rust.png"
    with Image.open(download.path()) as im:
        assert im.format=="PNG" and im.size==(1440,1110)
        if not reduced and width==1440:
            im.save(out/"clay-card.png")
    page.reload()
    assert page.inner_text("#count")=="1"
    keyboard(page,"#saved button")
    assert page.inner_text("#title")=="Loop Mug"
    assert page.get_attribute('[data-glaze="rust"]',"aria-pressed")=="true"
    keyboard(page,"#save","Space")
    assert page.inner_text("#count")=="0"
    keyboard(page,'[data-sample="milk"]')
    assert page.get_attribute('[data-glaze="milk"]',"aria-pressed")=="true"
    check(page)

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROME"),args=["--disable-gpu"],timeout=90000)
    print("Chromium",browser.version,flush=True)
    for route in (sys.argv[1:] or ["watch","clay"]):
        for width,height,motion in [(1440,900,"no-preference"),(390,844,"no-preference"),(390,844,"reduce"),(320,700,"reduce")]:
            page=browser.new_page(viewport=dict(width=width,height=height),reduced_motion=motion)
            page.set_default_timeout(60000)
            errors=[]
            page.on("pageerror",lambda e: errors.append(str(e)))
            page.on("console",lambda m:errors.append(m.text) if m.type=="error" else None)
            page.on("requestfailed",lambda r: errors.append(r.url[:140]))
            page.goto((root/"index.html").as_uri())
            page.locator(f'a[href="{route}/index.html"]').first.click()
            page.wait_for_url((root/route/"index.html").as_uri())
            page.evaluate("document.fonts.ready")
            if route=="clay":page.locator("#front").evaluate("img=>img.decode()")
            check(page)
            assert not errors, errors
            if motion!="reduce":
                page.screenshot(path=out/f"{route}{width}.png",animations="disabled",timeout=90000)
            if route=="watch":watch(page)
            else:clay(page,width,motion=="reduce")
            keyboard(page,'header a[href="../index.html"]')
            page.wait_for_url((root/"index.html").as_uri())
            assert not errors, errors
            print(route,width,motion,"pass",flush=True)
            page.close()
    browser.close()
