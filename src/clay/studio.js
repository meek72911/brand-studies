const el = id=>document.getElementById(id);
const all = selector=>[...document.querySelectorAll(selector)];
const forms={
  arc:{name:'Arc Vase',height:'28 cm tall',size:'Ø 21 cm',number:'01',photos:window.arcPhotos,
    brief:'A loop handle meets a ribbed body. Set a single branch in the narrow neck or leave the vase empty.'},
  cup:{name:'Loop Mug',height:'9 cm tall',size:'320 ml',number:'02',photos:window.cupPhotos,
    brief:'A round handle with room for two fingers. The smooth walls catch a soft band of light around your morning coffee.'}
};
const glazes={jade:'Sea glass',milk:'Oat milk',rust:'Ember'};
const shelfKey='luma-kiln-v1';
const shelf=new Set();
let form='arc',glaze='jade',pin=null;
let temporary=false;
const image=(f,g)=>forms[f].photos[g];
const title=(f,g)=>`${forms[f].name} in ${glazes[g]}`;
const say=text=>{el('message').textContent=text};
const save=el('save');
const compare=el('compare');
const slider=el('reveal');
const key=()=>`${form}-${glaze}`;

try {
  const list=JSON.parse(localStorage.getItem(shelfKey)||'[]');
  for(const f of Object.keys(forms))for(const g of Object.keys(glazes)){
    if(list.includes(`${f}-${g}`))shelf.add(`${f}-${g}`);
  }
} catch { temporary=true; }

function showSaved(){
  el('count').textContent=shelf.size;
  el('storage').textContent=(temporary?'Saved for this visit only. ':'Saved in this browser. ')+
    (shelf.size?'Select a piece to reopen it.':'Save a piece above to start your collection.');
  el('saved').replaceChildren();
  for(const id of shelf){
    const [f,g]=id.split('-');
    const button=document.createElement('button');
    button.innerHTML=`<img alt=""><span><b>${forms[f].name}</b>${glazes[g]} →</span>`;
    button.querySelector('img').src=image(f,g);
    button.onclick=()=>openPiece(f,g);
    el('saved').append(button);
  }
}
function openPiece(f,g){
  form=f;
  glaze=g;
  pin=null;
  draw();
  const room=el('room');
  room.tabIndex=-1;
  room.focus({preventScroll:true});
  room.scrollIntoView({block:'start'});
}
function showSaveState(){
  const saved=shelf.has(key());
  save.setAttribute('aria-pressed',saved);
  save.querySelector('span').textContent=saved?'Remove from shelf':'Save to shelf';
}
function paintSplit(){
  el('split').style.setProperty('--x',slider.value+'%');
  slider.setAttribute('aria-valuetext',`${slider.value}% ${glazes[pin]}, ${100-slider.value}% ${glazes[glaze]}`);
}
function draw(){
  const meta=forms[form];
  const comparing=pin!==null;
  const front=el('front');
  if(front.src!==image(form,glaze)){
    front.src=image(form,glaze);
    front.classList.remove('change');
    if(!comparing){
      void front.offsetWidth;
      front.classList.add('change');
    }
  }
  front.alt=title(form,glaze);
  el('title').textContent=meta.name;
  for(const field of ['brief','dimension','measure','figureNumber','figureName']) {
    el(field).textContent=({brief:meta.brief,dimension:meta.height,measure:meta.size,figureNumber:'Fig. '+meta.number,figureName:glazes[glaze]})[field];
  }
  for(const button of all('[data-form]'))button.setAttribute('aria-pressed',button.dataset.form===form);
  for(const button of all('[data-glaze]'))button.setAttribute('aria-pressed',button.dataset.glaze===glaze);
  el('split').hidden=!comparing;
  el('visual').querySelector('figcaption').hidden=comparing;
  compare.setAttribute('aria-pressed',comparing);
  compare.querySelector('span').textContent=comparing?'End comparison':'Compare';
  el('hint').textContent=comparing?
    `${glazes[pin]} is pinned on the left. Drag the divider or use the arrow keys. Save adds ${glazes[glaze]} to your shelf.`:
    'Pick a glaze or compare two on the same piece.';
  if(comparing){
    el('back').src=image(form,pin);
    el('back').alt=title(form,pin);
    el('leftName').textContent=glazes[pin];
    el('rightName').textContent=glazes[glaze];
    paintSplit();
  }
  showSaveState();
  say('');
}
for(const button of all('[data-form]'))button.onclick=()=>{form=button.dataset.form;draw()};
for(const button of all('[data-glaze]')){
  const g=button.dataset.glaze;
  button.querySelector('i').style.background=`url(${image('arc',g)}) 49% 65% / 300% auto`;
  button.onclick=()=>{
    if(pin===g)pin=glaze;
    glaze=g;
    draw();
  };
}
for(const button of all('[data-sample]')){
  const g=button.dataset.sample;
  button.querySelector('img').src=image('arc',g);
  button.onclick=()=>openPiece(form,g);
}
compare.onclick=()=>{
  if(pin===null){
    pin=glaze;
    glaze=Object.keys(glazes)[(Object.keys(glazes).indexOf(glaze)+1)%3];
    slider.value=50;
  }else pin=null;
  draw();
  if(pin)slider.focus({preventScroll:true});
};
slider.oninput=paintSplit;
save.onclick=()=>{
  const added=!shelf.has(key());
  if(added)shelf.add(key());else shelf.delete(key());
  try{localStorage.setItem(shelfKey,JSON.stringify([...shelf]))}catch{temporary=true}
  showSaved();
  showSaveState();
  say(title(form,glaze)+(added?(temporary?' saved for this visit.':' saved in this browser.'):' removed from your shelf.'));
};

// Use in-memory WebP data so exporting a PNG also works from an extracted file:// preview.
el('export').onclick=async()=>{
  const f=form, picks=pin?[pin,glaze]:[glaze];
  try{
    const pictures=await Promise.all(picks.map(async g=>{
      const img=new Image();
      img.src=image(f,g);
      await img.decode();
      return img;
    }));
    await document.fonts.ready;
    const card=document.createElement('canvas');
    const ctx=card.getContext('2d');
    card.width=80+680*picks.length;
    card.height=1110;
    ctx.fillStyle='#faf6ed';
    ctx.fillRect(0,0,card.width,card.height);
    ctx.fillStyle='#9f4327';
    ctx.font='52px Fraunces, Georgia';
    ctx.fillText('Luma Kiln',60,84);
    ctx.font='22px DM, Arial';
    ctx.textAlign='right';
    ctx.fillText('GLAZE STUDY   /   '+forms[f].number,card.width-60,77);
    ctx.textAlign='left';
    ctx.fillStyle='#392b22';
    pictures.forEach((pic,i)=>{
      const x=60+680*i;
      ctx.drawImage(pic,x,126,640,735);
      ctx.font='48px Fraunces, Georgia';
      ctx.fillText(glazes[picks[i]],x,932);
      ctx.font='26px DM, Arial';
      ctx.fillText([forms[f].name,forms[f].height,forms[f].size].join('   ·   '),x,982);
    });
    ctx.fillStyle='#705c4f';
    ctx.font='21px DM, Arial';
    ctx.fillText('Independent concept by Sarthak Khedkar',60,1054);
    const a=document.createElement('a');
    a.download=`luma-${f}-${picks.join('-')}.png`;
    a.href=card.toDataURL('image/png');
    a.click();
    say('PNG card prepared for download.');
  }catch{say('Unable to prepare the PNG. Check the extracted studio files and try again.')}
};
el("back").src=image("arc","jade");
draw();
showSaved();
