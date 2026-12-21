from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import os
root=Path(os.environ.get('SITE','src')).resolve()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--disable-gpu'])
 print(b.version,flush=True)
 for width,height,motion in [(1440,900,'no-preference'),(390,844,'no-preference'),(390,844,'reduce'),(320,700,'reduce')]:
  page=b.new_page(viewport=dict(width=width,height=height),reduced_motion=motion)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
  page.on('requestfailed',lambda r:errors.append(r.url))
  page.goto((root/'index.html').as_uri())
  page.locator('a[href="garage/index.html"]').click()
  page.wait_for_selector('#save')
  page.evaluate('document.fonts.ready')
  def snap(name):
   if motion=='reduce':return
   path=f'proof/pit{width}-{name}.png'
   page.screenshot(path=path,animations='disabled')
   im=Image.open(path);im.thumbnail((710,620));im.save(path+'.jpg' if im.mode=='RGB' else path+'.png')
  snap('home')
  if motion=='reduce':assert not page.evaluate('document.getAnimations().length')
  page.locator('a.cta').click()
  assert page.locator('#save').is_disabled()
  page.locator('#vehicle').focus()
  for key in ['ArrowDown','ArrowDown','Tab','Space','Tab','Space']:page.keyboard.press(key)
  assert page.locator('#s1').is_checked()
  assert '₹4,600' in page.locator('#receipt').inner_text()
  page.locator('#summary').evaluate("el=>el.scrollIntoView({block:'center'})")
  snap('worksheet')
  page.locator('#clear').click()
  assert page.locator('#save').is_disabled()
  page.select_option('#vehicle',label='Hatchback')
  page.check('#s0');page.check('#s2')
  page.locator('#clear').focus();page.keyboard.press('Tab')
  if page.locator('#running:focus').count():page.keyboard.press('Tab')
  with page.expect_download(timeout=5000) as info:page.keyboard.press('Enter')
  d=info.value
  report=d.path().read_text(encoding='utf-8-sig')
  for term in ['Hatchback','Oil & filter','Wheel alignment','Parts ₹1,800','Labour ₹1,400','Time 1h 45m','TOTAL ₹3,200']:assert term in report,report
  assert 'Brake inspection' not in report
  if width==1440:d.save_as('proof/'+d.suggested_filename)
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  page.locator('footer a').click();page.wait_for_selector('.catalog')
  assert not errors,errors
  print(width,height,motion,'PASS',flush=True)
  page.close()
 b.close()
