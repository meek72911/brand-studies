"""Build both the static distribution and a portable one-file preview."""
from pathlib import Path
import shutil,base64,mimetypes,json,re
from gallery import projects
root=Path('src').resolve()
out=Path('dist')
def uri(p):
 p=p.resolve()
 assert p.is_relative_to(root)
 mime=mimetypes.guess_type(p.name)[0]
 assert mime,p
 return 'data:'+mime+';base64,'+base64.b64encode(p.read_bytes()).decode()
def embed(path,home=False):
 page=path.read_text()
 folder=path.parent
 def css(m):
  p=folder/m[1]
  def sub(x):
   u=x[1].strip().strip('"').strip("'")
   if u.startswith(('#','data:')):return x[0]
   return 'url("'+uri(p.parent/u)+'")'
  return '<style>'+re.sub(r'url\(([^)]+)\)',sub,p.read_text())+'</style>'
 page=re.sub(r'<link rel="stylesheet" href="([^"]+)">',css,page)
 scripts=[]
 if folder.name in ('street','records'):
  assets={p.name:uri(p) for p in folder.glob('*.webp')}
  scripts.append('const imagesByName='+json.dumps(assets))
 def image(m):
  return m[1]+uri(folder/m[2])
 page=re.sub(r'(<img\b[^>]*?\bsrc=")([^"]+)',image,page)
 def script(m):
  s=(folder/m[1]).read_text()
  if folder.name=='street':
   s=s.replace('const path=','const path=imagesByName[').replace("side+'.webp'","side+'.webp']")
  if folder.name=='records':
   s=s.replace("'lp'+index+'.webp'","imagesByName['lp'+index+'.webp']").replace('src="lp\'+i+\'.webp"','src="\'+imagesByName[\'lp\'+i+\'.webp\']+\'"')
  assert '</script' not in s.lower()
  scripts.append(s)
  return ''
 page=re.sub(r'<script[^>]*?\bsrc="([^"]+)"[^>]*></script>',script,page)
 if home:
  return re.sub(r'href="([a-z]+)/index\.html"',r'href="#site/\1"',page)
 page=page.replace('<head>', '<head><base href="about:srcdoc">',1)
 assert 'href="../index.html"' in page,path
 page=page.replace('href="../index.html"', 'href="#" data-return')
 scripts.append("""document.querySelectorAll('[data-return]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();parent.postMessage('gallery','*')}))""")
 return page.replace('</body>',''.join('<script>'+s+'</script>' for s in scripts)+'</body>')
if __name__=='__main__':
 assert Path('src/index.css').exists()
 if out.exists():shutil.rmtree(out)
 shutil.copytree(root,out,ignore=shutil.ignore_patterns('assets','.*','__pycache__'))
 pages={}
 for route,brand,*_ in projects:
  path=root/route/'index.html'
  pages[route]=embed(path)
  size=sum(p.stat().st_size for p in path.parent.rglob('*') if p.is_file())
  print(brand,round(size/1024),'KiB')
  assert size<2*1024**2
 shell="""<style>#demo{position:fixed;inset:0;height:100%;width:100%;background:white;z-index:20;border:0}</style>
<iframe id="demo" title="Project" hidden sandbox="allow-scripts allow-downloads allow-forms allow-modals"></iframe>
<script type="application/json" id="library">PAGES_JSON</script>
<script>
(()=>{
 const data=JSON.parse(document.getElementById('library').textContent),frame=document.getElementById('demo')
 let current='',last
 function sync(){
  const id=location.hash.slice(6)
  const route=location.hash.startsWith('#site/')&&Object.hasOwn(data,id)?id:''
  if(current===route)return
  current=route
  frame.hidden=!route
  document.body.style.overflow=route?'hidden':''
  document.querySelectorAll('body>header,body>main,body>footer,.skip').forEach(el=>el.inert=!!route)
  if(route){
   frame.srcdoc=data[route];frame.title=route;frame.focus({preventScroll:true})
  }else{
   frame.removeAttribute('srcdoc');last?.focus({preventScroll:true})
  }
 }
 document.querySelectorAll('article a').forEach(a=>a.addEventListener('click',()=>last=a))
 window.addEventListener('message',e=>{
  if(e.source===frame.contentWindow&&e.data==='gallery'){
   history.replaceState(null,'','#work');sync()
  }
 })
 window.addEventListener('hashchange',sync);sync()
})()
</script>""".replace('PAGES_JSON',json.dumps(pages).replace('<','\\u003c'))
 licenses='\n'.join(p.read_text() for p in out.rglob('*.txt') if 'ofl' in p.name.lower() or 'license' in p.name.lower())
 home=embed(root/'index.html',True)
 output=Path('Sarthak-Studio-Index.html')
 output.write_text(home.replace('</body>',shell+'<!-- Font licenses\n'+licenses.replace('--','—')+'-->\n</body>'))
 print('Portable HTML',output.stat().st_size,'bytes')
 assert output.stat().st_size<12*1024**2
