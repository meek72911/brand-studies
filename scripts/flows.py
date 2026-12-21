from pathlib import Path
import os,sys
from playwright.sync_api import sync_playwright
from PIL import Image
root=Path(os.getenv('SITE','src')).resolve()
def run(b,name,width,height,reduced):
 page=b.new_page(viewport=dict(width=width,height=height),reduced_motion='reduce' if reduced else 'no-preference')
 errors=[]
 page.on('console',lambda msg: errors.append(msg.text) if msg.type=='error' else None)
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.on('requestfailed',lambda r:errors.append(r.url))
 page.goto((root/'index.html').as_uri())
 page.locator(f'a[href="{name}/index.html"]').first.click()
 page.wait_for_load_state('load')
 page.evaluate('document.fonts.ready')
 def shot(suffix=''):
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(name,width)
  if reduced:
   assert not page.evaluate('document.getAnimations().length')
   return
  path=f'proof/{name}{width}{suffix}.png'
  page.screenshot(path=path,animations='disabled')
  im=Image.open(path).convert('RGB');im.thumbnail((710,590));im.save(path+'.jpg',quality=90)
 def key(sel,k='Enter'):
  page.locator(sel).focus();page.keyboard.press(k)
 def download(sel,*checks):
  with page.expect_download() as info:key(sel)
  d=info.value;txt=d.path().read_text()
  assert all(t in txt for t in checks),txt
  if width==1440:d.save_as('proof/'+d.suggested_filename)
 shot()
 if name=='street':
  key('#turn');page.wait_for_selector('[src="kit01.webp"]')
  key('[name=colour]:checked','ArrowRight');page.wait_for_selector('[src="kit11.webp"]')
  page.fill('#width','63');page.keyboard.press('Enter')
  assert 'Closest fit · L' in page.inner_text('#match')
  key('#apply');assert '64 cm' in page.inner_text('#measure')
  shot('-size')
  download('#save','Chalk','64 cm','L','₹2,790')
  page.fill('#width','39');page.keyboard.press('Enter');assert 'Outside' in page.inner_text('#match')
 elif name=='hotel':
  key('[name=room]:checked','ArrowRight')
  page.select_option('#nights','3')
  assert '24,600' in page.inner_text('#price')
  page.fill('#arrival','2096-02-28')
  assert '2 March 2096' in page.inner_text('#departure')
  page.locator('#compare').evaluate('e=>e.scrollIntoView({block:"center"})')
  shot('-plan')
  download('#itinerary','2096-02-28','2 March 2096','Bay room','₹24,600')
  page.fill('#arrival','2000-01-01');assert not page.locator('#arrival').evaluate('e=>e.checkValidity()')
 else:
  key('#play');page.wait_for_function("document.querySelector('progress').value>0",timeout=10000)
  assert page.evaluate('source.buffer.getChannelData(0).some(v=>Math.abs(v)>.03)')
  key('#next');assert page.evaluate('source===null')
  key('#keep');key('#prev');key('#prev');assert page.inner_text('#title')=='Push / Pull'
  key('#keep');key('#counter');assert page.locator('#albums button').count()==2
  shot('-crate')
  download('#download','Distant Keys','Push / Pull')
  page.select_option('#filter','Ambient');assert page.locator('#albums button').count()==2
  key('#albums button:last-child');assert page.inner_text('#title')=='Fieldwork'
  key('#play');page.wait_for_function('source!==null');key('#play');assert page.evaluate('source===null')
 page.locator('footer a').last.click();page.wait_for_selector('.catalog')
 assert not errors,errors
 print(name,width,height,'reduce' if reduced else 'normal','PASS',flush=True)
 page.close()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--disable-gpu'])
 for w,h,r in [(1440,900,False),(390,844,False),(320,700,True),(768,1024,True)]:
  for n in sys.argv[1:] or ['street','records','hotel']:run(b,n,w,h,r)
 b.close()
