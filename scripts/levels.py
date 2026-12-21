"""Check complete puzzle solutions and fit controls using DOM events on distributed pages."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--disable-gpu'],timeout=90000)
 for w,h in [(1440,900),(390,844),(320,720),(780,960)]:
  page=b.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce' if w in (320,780) else 'no-preference')
  page.set_default_timeout(90000)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
  page.on('requestfailed',lambda r:errors.append(r.url))
  for route in ['game','bike']:
   page.goto(Path('dist',route,'index.html').resolve().as_uri())
   result=page.evaluate("""route=>{
    const q=s=>document.querySelector(s),click=s=>q(s).click(),txt=s=>q(s).textContent
    const test=(flag,id)=>{if(!flag)throw Error(id)}
    if(route==='game'){
     click('#start');click('[data-move=right]');test(txt('#count').includes('1 move ·'),'counter');click('#undo')
     test(txt('#count').includes('0 moves'),'undo')
     const seq=['ruurrurrrruu','uuuuurrdrrddrddrruuuuu','ddrrddllrrduuuururrrdrdddd']
     seq.forEach((s,i)=>{
      for(let d of s)q('#board').dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,key:'Arrow'+({r:'Right',l:'Left',u:'Up',d:'Down'})[d]}))
      test(q('#done').open&&txt('#award').includes('Perfect'),'level '+i)
      if(i<2)click('#next')
     })
     click('#replay');test(txt('#count').includes('0 moves'),'replay')
     click('#leave');test(txt('#progress').includes('3 / 3'),'stars')
    }else{
     click('[data-build=gravel]');test(txt('#price').includes('1,96,000'),'price')
     click('#zoom');click('[data-view="2"]');test(txt('#note').includes('cassette'),'hub');click('#close')
     q('#rider').value=200;q('#rider').dispatchEvent(new Event('input',{bubbles:true}))
     test(txt('#build').includes('Size XL'),'fit')
     click('[data-build=road]');test(txt('#result').includes('9.1 kg'),'weight')
    }
    test(document.documentElement.scrollWidth<=innerWidth,'width')
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)test(!document.getAnimations().length,'motion')
    return route==='game'?'3 stars, undo and replay':'road / gravel, detail and XL'
   }""",route)
   assert not errors,errors
   print(w,h,route,result,'PASS',flush=True)
  page.close()
 b.close()
