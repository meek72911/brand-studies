const catalog=[
 ['Echo Cut','Bina Roy','Breaks',120,45,'A clipped bass pulse and a bright offbeat melody. Start here if you like your drums up front.'],
 ['Distant Keys','Slow Colour','Ambient',75,50,'Spacious, glassy keys drift over a slow chord change. Best for the last stretch of a night train.'],
 ['Soft Exit','Mint Tapes','Electronic',105,54,'A springy high line dances over a low, even kick. The sunniest cut in this crate.'],
 ['Fieldwork','Dusk','Ambient',60,43,'Long, overlapping tones leave room for the low end to linger. A quiet side for early mornings.'],
 ['Half Life','Moon Bus','Breaks',135,48,'A broken rhythm with a descending bass figure. For the ride home after the last set.'],
 ['Push / Pull','Cut Circuit','Electronic',150,40,'A fast, wiry pattern over a locked kick. The closing track that brings the floor back.']
]
const $=id=>document.getElementById(id)
let index=0,ctx,source,timer
const saved=new Set()
function stop(){
 clearInterval(timer)
 if(source){source.onended=null;source.stop();source.disconnect();source=null}
 $('play').textContent='▶ Play sample'
 document.body.classList.remove('on')
 $('play').setAttribute('aria-pressed','false')
 document.querySelector('progress').value=0
}
// Render an original pattern into a mono buffer. No audio leaves the browser.
function synth(i){
 const [, ,genre,bpm,base]=catalog[i],sr=24000
 const buf=ctx.createBuffer(1,16*sr,sr),data=buf.getChannelData(0)
 const step=30/bpm,seq=[[0,7,12,3,10,5,3,7],[0,3,7,10,12,10,7,3],[0,4,7,11,14,7,4,11],[0,5,10,14,12,10,5,7],[12,10,7,3,5,3,0,-2],[0,12,3,7,5,3,10,7]][i]
 const ambient=genre==='Ambient'
 for(let j=0;j*step<16;j++){
  const f=440*2**((base+seq[j%8]+12-69)/12)
  const start=Math.floor(j*step*sr)
  const kick=genre==='Breaks'?[0,3,6].includes(j%8):j%2===0
  for(let k=0;k<sr*(ambient?2.4:.65)&&k+start<data.length;k++){
   const t=k/sr,a=2*Math.PI*t
   let value=.16*Math.min(1,t*65)*Math.exp(-t*(ambient?2:8))*(Math.sin(a*f)+.32*Math.sin(a*f*1.501))
   if(kick&&!ambient)value+=.28*Math.sin(54*a+5*(1-Math.exp(-47*t)))*Math.exp(-15*t)
   if(!ambient&&j%2)value+=.07*Math.sin(7301*a+Math.sin(1318*a)*7)*Math.exp(-55*t)
   data[start+k]+=value*Math.min(1,(data.length-start-k)/4000)
  }
 }
 return buf
}
$('play').onclick=async()=>{
 if(source){stop();return}
 try{
  ctx??=new AudioContext()
  await ctx.resume()
  stop()
  source=ctx.createBufferSource();source.buffer=synth(index);source.connect(ctx.destination)
  source.onended=stop;source.start()
  const start=ctx.currentTime
  timer=setInterval(()=>document.querySelector('progress').value=ctx.currentTime-start,150)
  document.body.classList.add('on')
  $('play').textContent='■ Stop sample'
  $('play').setAttribute('aria-pressed','true')
 }catch{stop();$('notice').textContent='Playback unavailable. Allow audio in your browser to listen.'}
}
function crate(){
 const f=$('filter').value
 $('albums').replaceChildren()
 catalog.forEach(([title,artist,genre],i)=>{
  if(f!=='All records'&&f!==genre&&!(f==='Saved'&&saved.has(i)))return
  const el=document.createElement('button')
  el.innerHTML='<img loading="lazy" alt="" src="lp'+i+'.webp">'+title+(saved.has(i)?' ✓':'')+'<span>'+artist+' · '+genre+'</span>'
  el.onclick=()=>{show(i);$('play').focus({preventScroll:true});$('deck').scrollIntoView()}
  $('albums').append(el)
 })
 if(!$('albums').children.length)$('albums').textContent='Save a record above to start a list.'
 $('download').disabled=!saved.size
 $('counter').textContent='Saved ('+saved.size+')'
 $('keep').textContent=saved.has(index)?'✓ Saved':'+ Save'
 $('keep').setAttribute('aria-pressed',saved.has(index))
}
function show(i){
 stop();index=(i+catalog.length)%catalog.length
 const [title,artist,genre,bpm,,note]=catalog[index]
 $('title').textContent=title;$('artist').textContent=artist;$('liner').textContent=note
 $('serial').textContent='SB–00'+(index+1)+' / '+genre.toUpperCase()+' / '+bpm+' BPM'
 $('art').classList.remove('swap')
 $('art').onload=()=>$('art').classList.add('swap')
 $('art').src='lp'+index+'.webp';$('art').alt=title+' record sleeve'
 $('position').textContent='0'+(index+1)+' / 06'
 $('notice').textContent=''
 crate()
}
$('keep').onclick=()=>{saved.has(index)?saved.delete(index):saved.add(index);crate()}
$('prev').onclick=()=>show(index-1)
$('next').onclick=()=>show(index+1)
$('filter').onchange=crate
$('counter').onclick=()=>{$('filter').value='Saved';crate()}
$('download').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['SIDE B CLUB / Listening list\n'+[...saved].map(i=>catalog[i].slice(0,4).join(' · ')+' BPM').join('\n')],{type:'text/plain;charset=utf-8'}))
 a.download='Side-B-Club.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
window.addEventListener('pagehide',stop)
show(0)
