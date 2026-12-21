"""Run from the repository root with Python, Pillow, Playwright and CHROMIUM=/path/to/chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,sys
from PIL import Image
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[1]
proof = root / "proof"
proof.mkdir(exist_ok=True)
routes = sys.argv[1:] or ['bike','game']

def snap(page, name, full=False):
    path = proof / f'{name}.png'
    page.screenshot(path=path,full_page=full)
    im = Image.open(path)
    im.thumbnail((850,1200))
    im.convert("RGB").save(proof/(name+'.jpg'),quality=90)

def bike(page,w):
    page.locator('input[name=paint]:checked').focus()
    page.keyboard.press('ArrowRight')
    assert page.locator('#colour').inner_text()=='Kiln orange'
    page.locator('input[name=wheel]:checked').focus()
    page.keyboard.press('ArrowRight')
    assert '9.7 kg' in page.locator('#result').inner_text()
    assert '1,96,000' in page.locator('#price').inner_text()
    assert page.locator('[data-build=gravel]').get_attribute('aria-pressed')=='true'
    page.locator('#zoom').click()
    page.locator('[data-view="2"]').click()
    assert 'cassette' in page.locator('#note').inner_text()
    if w==1440:snap(page,'bike1440-detail')
    page.keyboard.press('Escape')
    page.locator('[data-build=road]').click()
    assert '9.1 kg' in page.locator('#result').inner_text()
    page.locator('input[name=wheel]:checked').focus()
    page.keyboard.press('ArrowRight')
    page.locator('#rider').focus()
    page.keyboard.press('End')
    assert 'Size XL' in page.locator('#build').inner_text()
    assert '200 cm' in page.locator('#cm').inner_text()
    page.locator('input[name=size]:checked').focus()
    page.keyboard.press('ArrowLeft')
    assert 'Size L' in page.locator('#build').inner_text()
    assert page.locator('input[name=size]:checked').input_value()=='L'
    if w in (390,1440):
        page.locator('#fit').scroll_into_view_if_needed()
        page.wait_for_timeout(650)
        snap(page,f'bike{w}-fit')
    with page.expect_download() as download:
        page.locator('#download').click()
    data=download.value
    assert data.suggested_filename=='Rillway-Traverse-Gravel-L.svg'
    svg=ET.parse(data.path()).getroot()
    labels=list(svg.itertext())
    for expected in ['Kiln orange','L','Gravel 650b','9.7 kg','₹1,96,000']:
        assert expected in labels,expected
    if w==1440:
        destination=proof/data.suggested_filename
        data.save_as(destination)
        page.goto(destination.as_uri())
        assert page.locator('svg').count()==2

def game(page,w):
    page.locator('#learn').click()
    assert page.locator('#manual').is_visible()
    page.keyboard.press('Escape')
    page.locator('#start').focus()
    page.keyboard.press('Enter')
    assert page.locator('#level').inner_text()=='Candle Bay'
    page.keyboard.press('ArrowLeft')
    assert 'Blocked' in page.locator('#result').inner_text()
    page.locator('#hint').click()
    assert '12 moves' in page.locator('#result').inner_text()
    page.locator('[data-move=right]').click()
    assert '1 move ' in page.locator('#count').inner_text()
    page.locator('#undo').click()
    assert '0 moves' in page.locator('#count').inner_text()
    page.keyboard.press('w')
    page.locator('#reset').click()
    assert '0 moves' in page.locator('#count').inner_text()
    if w in (390,1440):
        page.wait_for_timeout(250)
        snap(page,f'game{w}-board')
    sequences=['ruurrurrrruu','uuuuurrdrrddrddrruuuuu','ddrrddllrrduuuururrrdrdddd']
    for i,seq in enumerate(sequences):
        assert f'Par {len(seq)}' in page.locator('#count').inner_text()
        page.locator('#board').focus()
        for c in seq:
            direction={'r':'Right','u':'Up','d':'Down','l':'Left'}[c]
            if w==390 and i==0:
                page.locator('[data-move='+direction.lower()+']').tap()
            else:
                page.keyboard.press('Arrow'+direction)
        assert page.locator('#done').is_visible(),page.locator('#result').inner_text()
        assert 'Perfect' in page.locator('#award').text_content()
        if i<2:
            page.locator('#next').click()
    assert 'All beacons lit' in page.locator('#done-title').inner_text()
    if w==1440:snap(page,'game1440-complete')
    page.locator('#replay').click()
    assert '0 moves' in page.locator('#count').inner_text()
    assert 'Last Beacon' in page.locator('#level').inner_text()
    page.locator('#leave').click()
    assert '3 / 3 stars' in page.locator('#progress').inner_text()
    if 'stay' in page.locator('#saved').inner_text():
        page.reload()
        assert '3 / 3 stars' in page.locator('#progress').inner_text()
        print("Scores persisted on reload",flush=True)

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM"),args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'])
    for route in routes:
        for w,h in [(1440,900),(390,844),(320,720),(780,960)]:
            reduced=w in [780,320]
            page = browser.new_page(viewport={'width':w,'height':h},has_touch=(w==390),reduced_motion='reduce' if reduced else 'no-preference')
            page.set_default_timeout(60000)
            errors = []
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
            page.on('requestfailed',lambda r: errors.append(r.url))
            page.goto((root/'src'/route/'index.html').as_uri())
            page.evaluate('document.fonts.ready')
            page.wait_for_timeout(1000)
            width=page.evaluate('document.documentElement.scrollWidth')
            print(route,w,'rendered',width,errors,flush=True)
            assert width==w
            assert page.locator('header a[href="../index.html"]').is_visible()
            if reduced:
                assert page.evaluate('document.getAnimations().length')==0
            if w in (1440,390):snap(page,f'{route}{w}')
            if route=='bike':bike(page,w)
            else:game(page,w)
            assert not errors,errors
            print(route,w,'flows complete',flush=True)
            page.close()
    browser.close()
