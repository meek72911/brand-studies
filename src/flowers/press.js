const get = selector => document.querySelector(selector);
const kinds = Object.keys(Garden.varieties);
const initial = ['cornflower','cosmos','chamomile','poppy','chamomile'];
let flowers = [...initial];
const card = get('#card');
const art = document.createElement('canvas');
art.width = 1200;
art.height = 1020;
const paper = () => get('[data-paper][aria-pressed=true]').dataset.paper;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const hint = 'Save a card with your note or just the flowers on a transparent background. Both are PNGs. Your note stays on this device.';

function assemble() {
  const c = art.getContext('2d');
  c.clearRect(0,0,1200,1020);
  if (!flowers.length) return;
  // Balanced hand-tied arrangements, with room for each new stem.
  const slots = [
    [],
    [[600,335]],
    [[441,305],[757,397]],
    [[564,245],[364,465],[794,443]],
    [[430,229],[748,261],[326,494],[639,498]],
    [[596,169],[335,307],[848,320],[523,455],[782,563]],
    [[450,178],[752,210],[260,390],[572,369],[918,443],[548,557]],
    [[470,167],[724,161],[267,348],[575,323],[879,370],[416,527],[721,525]],
    [[383,184],[618,154],[826,230],[208,380],[496,335],[890,480],[358,552],[659,523]],
    [[335,218],[551,153],[789,180],[204,419],[474,359],[686,351],[946,395],[416,564],[752,566]]
  ][flowers.length];
  const size = [0,243,196,174,157,147,135,126,119,112][flowers.length];
  Garden.sprig(c,600,789,590,-.68);
  Garden.sprig(c,600,789,570,.75,1);
  Garden.sprig(c,600,795,452,-1.02,2);
  Garden.sprig(c,600,795,412,1.01,2);
  for(const [i,[x,y]] of slots.entries()){
    Garden.stem(c,x,y,600,767,10,(x-570)*.19);
    const cut = 595 + (600-x)*.36 + (i%2)*17;
    Garden.stem(c,600,760,cut,908+(i*23)%74,10,(i%2===0?-1:1)*8);
    Garden.leaf(c,x*.42+348,y*.42+444,170,i%2===0?-.83:.91,i);
  }
  slots.forEach(([x,y],i) => {
    const type = flowers[i];
    Garden.flower(c,type,x,y,size*Garden.varieties[type].size,i*2.46,.94+(i%2)*.06,i);
  });
  const ribbon = (path,colour) => {
    c.fillStyle=colour;c.fill(new Path2D(path));
  };
  ribbon('M599 764 Q496 806 382 935 L391 873 L332 875 Q485 795 574 737Z','#93302e');
  ribbon('M598 774 Q770 787 813 967 L839 921 L891 947 Q777 777 620 748Z','#b23830');
  ribbon('M617 759 C328 434 274 866 605 779 Q409 749 450 708 Q470 669 597 774Z','#b32d27');
  ribbon('M597 763 C935 492 881 912 594 765 Q822 797 781 729 Q746 686 597 780Z','#c7432e');
  ribbon('M572 746 Q590 722 632 746 L625 786 Q593 802 566 780Z','#842f2f');
  ribbon('M575 748 Q601 735 623 747 Q592 752 578 770Z','#dc6951');
}

function linesFor(c,text,width) {
  const parts = text.trim().split(/\s+/u);
  const lines=[];
  let line='';
  for(const word of parts) {
    const next = line ? line+' '+word : word;
    if (c.measureText(next).width <= width) { line=next; continue; }
    if(line) lines.push(line);
    line='';
    // Keep unspaced messages on the card as well.
    for(const char of word){
      if(c.measureText(line+char).width>width){ lines.push(line);line=''; }
      line+=char;
    }
  }
  if(line) lines.push(line);
  return lines;
}

function compose() {
  const c=card.getContext('2d');
  c.fillStyle=paper();c.fillRect(0,0,card.width,card.height);
  c.strokeStyle='#884d44';c.lineWidth=2;c.strokeRect(35,35,1130,1410);
  c.lineWidth=1;c.strokeRect(44,44,1112,1392);
  c.textAlign='center';c.fillStyle='#532722';
  c.font='italic 32px Bodoni, Georgia, serif';c.fillText('Petal Post',600,100);
  c.drawImage(art,60,100,1080,918);
  const message = get('#note').value.trim();
  const name = get('#signature').value.trim();
  let fontSize=58, lines;
  do{
    c.font='italic '+fontSize+'px Bodoni, Georgia, serif';
    lines=linesFor(c,message,975);
    if(lines.length<=4) break;
    fontSize-=2;
  }while(fontSize>=24);
  const lineHeight=fontSize*1.29;
  const start=1210-(lines.length-1)*lineHeight/2-(name?28:0);
  lines.forEach((line,i)=>c.fillText(line,600,start+i*lineHeight,975));
  if(name){
    c.font='36px Bodoni, Georgia, serif';
    c.fillText('— '+name,600,1372,970);
  }
  get('#chars').textContent=get('#note').value.length+' / 100';
  const details = kinds.map(type=>[type,flowers.filter(f=>f===type).length])
    .filter(([,n])=>n).map(([type,n])=>Garden.varieties[type].name+' × '+n).join(', ');
  const description = (details || 'Empty bouquet') + '. '+message+' '+name;
  card.setAttribute('aria-label',description);
  get('#full').setAttribute('aria-label',description);
}
function update(animate=true) {
  const n=flowers.length;
  for (const type of kinds){
    const qty=flowers.filter(item=>item===type).length;
    get('#number-'+type).textContent=qty;
    get('#remove-'+type).disabled=!qty;
    get('#add-'+type).disabled=n===9;
    get('[data-species="'+type+'"]').disabled=n===9;
  }
  get('#count').textContent=n===9?'9 stems · Full':n+(n===1?' stem':' stems');
  for (const id of ['#clear','#save','#cutout']) get(id).disabled=!n;
  get('#status').textContent=n?hint:'Pick at least one stem to export a card or bouquet.';
  assemble();
  compose();
  if(animate && !reduce.matches) {
    card.animate([
      {transform:'rotate(-1deg) scale(.965)'},{transform:'rotate(.5deg) scale(1.01)'},{transform:'rotate(0) scale(1)'}
    ],{duration:380,easing:'ease-out'});
  }
}

for (const [index,type] of kinds.entries()){
  const variety=Garden.varieties[type];
  const row=document.createElement('div');
  row.className='choice';
  row.innerHTML='<canvas aria-hidden="true" width="124" height="124"></canvas><span>'+variety.name+'</span>';
  Garden.flower(row.firstChild.getContext('2d'),type,62,62,47,index);
  function step(add){
    const button=document.createElement('button');
    button.textContent=add?'+':'−';
    button.id=(add?'add-':'remove-')+type;
    button.setAttribute('aria-label',(add?'Add ':'Remove ')+type);
    button.addEventListener('click',()=>{
      if(add && flowers.length<9) flowers.push(type);
      else if(!add && flowers.includes(type)) flowers.splice(flowers.lastIndexOf(type),1);
      update();
      if(button.disabled) get((add?'#remove-':'#add-')+type).focus();
    });
    return button;
  }
  const number=document.createElement('output');
  number.id='number-'+type;
  number.setAttribute('aria-label',variety.name+' count');
  row.append(step(false),number,step(true));
  get('#choices').append(row);
  const plate=document.querySelectorAll('.plates canvas')[index].getContext('2d');
  Garden.stem(plate,215,175,270,440,6,44);
  Garden.leaf(plate,268,399,154,-1.13,index);
  Garden.leaf(plate,259,340,144,.78,index+1);
  Garden.flower(plate,type,215,175,145,index,.95,1);
  get('[data-species="'+type+'"]').addEventListener('click',()=>{
    if(flowers.length<9) flowers.push(type);
    update();
    get('#view').focus({preventScroll:true});
    get('.preview').scrollIntoView({block:'center'});
  });
}

get('#clear').addEventListener('click',()=>{ flowers=[];update();get('#add-poppy').focus(); });
get('#restore').addEventListener('click',()=>{ flowers=[...initial];update(); });
document.querySelectorAll('[data-paper]').forEach(button=>{
  button.addEventListener('click',()=>{
    get('[data-paper][aria-pressed=true]').setAttribute('aria-pressed','false');
    button.setAttribute('aria-pressed','true');
    compose();
  });
});
for(const input of ['#note','#signature']) get(input).addEventListener('input',compose);
for (const button of ['#view','#review']) get(button).addEventListener('click',()=>{
  get('#full').getContext('2d').drawImage(card,0,0);
  get('dialog').showModal();
});
get('#close').addEventListener('click',()=>get('dialog').close());

async function download(canvas,filename) {
  await document.fonts.ready;
  compose();
  canvas.toBlob(blob=>{
    if(!blob){get('#status').textContent='Could not create the image. Please try again.';return;}
    const link=document.createElement('a');
    link.download=filename;
    link.href=URL.createObjectURL(blob);
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),10000);
  },'image/png');
}
get('#save').addEventListener('click',()=>download(card,'Petal-Post-card.png'));
get('#cutout').addEventListener('click',()=>download(art,'Petal-Post-bouquet.png'));
update(false);
document.fonts.ready.then(compose);
Garden.border();
if ('ResizeObserver' in window) new ResizeObserver(Garden.border).observe(get('.garden'));
else window.addEventListener('resize',Garden.border);
