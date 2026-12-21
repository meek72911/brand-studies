"""Generate the gallery from actual desktop screenshots, without a build dependency at runtime."""
from pathlib import Path
from PIL import Image
from html import escape
projects=[
 ('garage','Pitform','Auto service','Itemise a service estimate and take the worksheet with you.'),
 ('coffee','Skipshot','Coffee cart','Mix a drink and save a ticket for the whole coffee run.'),
 ('watch','Archeval','Watchmaking','Compare four cities on a live dual-time dial.'),
 ('flowers','Petal Post','Floristry','Build a bouquet stem by stem and write the enclosure card.'),
 ('game','Lumen Ferry','Puzzle game','Steer between islands and collect lights before dawn.'),
 ('street','Lapform','Streetwear','Flip the jersey and compare sizes against your favourite tee.'),
 ('hotel','Nila Cove','Guesthouse','Compare three rooms and plan a stay on the Konkan coast.'),
 ('records','Side B Club','Record shop','Listen to original synth loops and take home a track list.'),
 ('bike','Rillway','Cycling','Compare components, choose a finish and save a build sheet.'),
 ('clay','Luma Kiln','Ceramics','Explore ceramic forms and save a glaze study.')]
if __name__=='__main__':
 out=Path('src/previews')
 out.mkdir(exist_ok=True)
 cards=[]
 for i,(route,name,kind,description) in enumerate(projects,1):
  shot='pit1440-home' if route=='garage' else route+'1440'
  image=Image.open('proof/'+shot+'.png').convert('RGB')
  assert image.size[0]==1440,image.size
  image.crop((0,0,1440,900)).resize((960,600),Image.Resampling.LANCZOS).save(out/(route+'.webp'),quality=83)
  lazy=' loading="lazy"' if i>2 else ''
  cards.append(f'''<article data-card="{route}"><a href="{route}/index.html">
 <figure><img src="previews/{route}.webp" width="960" height="600" alt=""{lazy}></figure>
 <div class="meta"><small>{i:02d} &nbsp; / &nbsp; {kind}</small><h2>{name}</h2><p>{escape(description)}</p></div>
 <span class="go" aria-hidden="true">→</span></a></article>''')
 Path('src/index.html').write_text('''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sarthak Khedkar — Studio Index</title><link rel="stylesheet" href="index.css"></head>
<body class="catalog"><a class="skip" href="#work">Skip to projects</a>
<header><a href="#top"><b>SK</b> Sarthak Khedkar</a><a href="#work">Project index ↓</a></header>
<main id="top">
<section class="intro"><div><small>Independent projects &nbsp; / &nbsp; 01–10</small>
<h1>Brand studies<span>.</span></h1></div>
<p>Ten fictional brands by Sarthak Khedkar. Explore the sites, play a puzzle or build something to keep. Everything runs on your device.</p></section>
<section id="work" aria-label="Selected work">
<div class="tools"><small>Work index (10)</small><div><button id="grid" aria-pressed="true">Grid</button><button id="list" aria-pressed="false">List</button></div></div>
<div id="projects">'''+'\n'.join(cards)+'''</div></section>
</main><footer><span>Independent concepts by Sarthak Khedkar</span><a href="#top">Back to top ↑</a></footer>
<script>
const projects=document.getElementById('projects')
function view(list){
 projects.classList.toggle('list',list)
 document.getElementById('list').setAttribute('aria-pressed',list)
 document.getElementById('grid').setAttribute('aria-pressed',!list)
 try{sessionStorage.setItem('sk-gallery-mode',list?'list':'grid')}catch{}
}
document.getElementById('grid').onclick=()=>view(false)
document.getElementById('list').onclick=()=>view(true)
try{view(sessionStorage.getItem('sk-gallery-mode')==='list')}catch{}
</script></body></html>''')
