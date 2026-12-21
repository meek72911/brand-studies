"""End-to-end checks on each distributable through the actual gallery."""
from pathlib import Path
import os,sys
from playwright.sync_api import sync_playwright
from gallery import projects
from PIL import Image
def check(browser,portable,width,height):
 reduced=width==390
 page=browser.new_page(viewport=dict(width=width,height=height),reduced_motion='reduce' if reduced else 'no-preference')
 page.set_default_timeout(90000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)[:250]))
 page.on('console',lambda m: errors.append(m.text[:250]) if m.type=='error' else None)
 page.on('requestfailed',lambda r:errors.append(r.url[:140]))
 entry=Path('Sarthak-Studio-Index.html' if portable else 'dist/index.html').resolve().as_uri()
 page.goto(entry)
 page.evaluate('document.fonts.ready')
 page.evaluate("Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()}))")
 assert page.locator('article a').count()==10
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 if not portable:
  page.screenshot(path=f'proof/gallery{width}.png',full_page=True)
 page.locator('#list').click()
 assert page.locator('#projects.list').count()
 page.locator('#grid').click()
 print(entry.split('/')[-1],width,height,'reduce' if reduced else 'normal',flush=True)
 for route,brand,*_ in projects[4:]+projects[:4]:
  if len(sys.argv)>1 and route not in sys.argv:continue
  print('Opening',route,flush=True)
  page.locator(f'[data-card="{route}"] a').click()
  if portable:
   page.wait_for_selector('#demo:visible')
   frame=page.locator('#demo').element_handle().content_frame()
   frame.wait_for_selector('[data-return]',state='attached')
   frame.wait_for_load_state('load')
  else:
   page.wait_for_url('**/'+route+'/index.html')
   frame=page.main_frame
  assert brand.lower() in frame.title().lower(),frame.title()
  frame.evaluate('document.fonts.ready')
  def bounds():
   assert frame.evaluate('document.documentElement.scrollWidth<=innerWidth'),(route,width)
   assert not errors,errors
  bounds()
  def key(sel,button='Enter'):
   frame.locator(sel).first.press(button)
  def download(sel,needle=None):
   with page.expect_download(timeout=60000) as event:key(sel)
   d=event.value
   assert d.path().stat().st_size>50
   if needle:assert needle in d.path().read_text()
   if d.suggested_filename.endswith('.png'):Image.open(d.path()).verify()
   print('Download',d.suggested_filename,flush=True)
  if route=='garage':
   key('a.cta');key('#s0','Space');key('#s2','Space')
   assert '3,200' in frame.inner_text('#receipt')
   download('#save','₹3,200')
  elif route=='coffee':
   key('#oat');key('#add')
   assert '190' in frame.inner_text('#sum')
   download('#save','190')
  elif route=='watch':
   key('.cities button:nth-child(3)','Space')
   assert frame.text_content('#city')=='Mumbai'
  elif route=='flowers':
   key('#add-poppy');assert '6 stems' in frame.inner_text('#count')
   download('#save')
  elif route=='game':
   key('#start');key('#hint');assert 'moves to safe harbor' in frame.text_content('#result')
  elif route=='street':
   key('#turn');key('[name=colour]:checked','ArrowRight')
   frame.locator('#kit').evaluate('e=>e.decode()')
   assert frame.locator('#kit').get_attribute('alt')=='Chalk racing jersey, back'
   download('#save','Chalk')
  elif route=='hotel':
   key('[name=room]:checked','ArrowRight');frame.select_option('#nights','3')
   download('#itinerary','24,600')
  elif route=='records':
   key('#next');key('#keep')
   frame.evaluate("Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()}))")
   key('#play');frame.wait_for_function("document.querySelector('progress').value>0")
   key('#play');download('#download','Distant Keys')
  elif route=='bike':
   key('[data-build=gravel]')
   assert '650b' in frame.text_content('#build')
   download('#download')
  elif route=='clay':
   key('[data-form=cup]');key('#compare');key('[data-glaze=rust]')
   frame.locator('#front').evaluate('e=>e.decode()')
   download('#export')
  bounds()
  key('[data-return]' if portable else 'a[href="../index.html"]')
  if portable:page.wait_for_selector('#demo',state='hidden')
  else:page.wait_for_url(entry)
  assert page.locator('article').count()==10
  assert not errors,errors
  print('PASS',brand,flush=True)
 page.close()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--disable-gpu'],timeout=90000)
 print('Chromium',b.version,flush=True)
 for portable in ([True] if os.getenv('PORTABLE') else [True,False]):
  for w,h in [(390,844),(1440,900)]:check(b,portable,w,h)
 b.close()
