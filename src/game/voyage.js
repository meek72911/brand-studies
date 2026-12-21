const get = id => document.getElementById(id);
const levels=[
  ['Candle Bay',[
    '.....#.D',
    '..#.....',
    '..#..*..',
    '.*..##..',
    '....#...',
    'S.......'
  ]],
  ['Glass Narrows',[
    '.*.#...D',
    '.#...#..',
    '.###.##.',
    '...#.*#.',
    '.#....#*',
    'S..##...'
  ]],
  ['Last Beacon',[
    'S.#.*..#',
    '.#..##.*',
    '...#....',
    '##...##.',
    '*..#..#.',
    '..*.#..D'
  ]]
].map(([name,rows])=>{
  const cells=[...rows.join('')];
  const lights=cells.flatMap((tile,index)=>tile==='*'?[index]:[]);
  return {name,cells,lights,start:cells.indexOf('S'),dock:cells.indexOf('D'),goal:(1<<lights.length)-1};
});
const directions={right:1,up:-8,left:-1,down:8};
function step(level,state,dir){
  const to=state.pos+directions[dir];
  if(to<0||to>=48||level.cells[to]==='#'||Math.abs(to%8-state.pos%8)>1)return null;
  const i=level.lights.indexOf(to);
  return {pos:to,mask:i<0?state.mask:state.mask|(1<<i)};
}
function solved(level,state){return state.pos===level.dock&&state.mask===level.goal}
// Search position and inventory together. The same search gives the opening
// par and a legal hint even if the player backtracks across a collected light.
function shortest(level,initial){
  const queue=[{state:initial,moves:[]}];
  const seen=new Set();
  for(let i=0;i<queue.length;i++){
    const {state,moves}=queue[i];
    if(solved(level,state))return moves;
    const key=state.pos+state.mask*48;
    if(seen.has(key))continue;
    seen.add(key);
    for(const dir of Object.keys(directions)){
      const next=step(level,state,dir);
      if(next)queue.push({state:next,moves:[...moves,dir]});
    }
  }
  throw new Error('Unreachable dock');
}
levels.forEach(level=>level.par=shortest(level,{pos:level.start,mask:0}).length);
const icons={
 lamp:'<path fill="#734b80" d="M10 3h4v6h6v6h-6v6h-4v-6H4V9h6Z"/><path fill="#ffac4b" d="M11 4h2v4h2v2h4v3h-4v2h-2v4h-2v-4H9v-2H5v-3h4V8h2Z"/><path fill="#fff9bd" d="M11 7h2v3h3v3h-3v3h-2v-3H8v-3h3zM3 5h2v2H3zm15 11h2v2h-2z"/>',
 rock:'<path fill="#716da9" d="M2 18h20v2H2zM6 21h12v1H6z"/><path fill="#191539" d="M2 16h2v-4h2V9h3V5h5v4h3v3h3v3h2v3H2Z"/><path fill="#6f6398" d="M4 15v-3h2V9h3V5h5v2h-3v3H9v2H7v3zm11-4h3v2h-3z"/><path fill="#383061" d="M9 17v-3h3v-3h2v5h5v1Z"/>',
 dock:'<path fill="#191539" d="M3 19h19v3H3zM7 7h10v14H7zM6 6h12v2H6zM8 4h8v2H8z"/><path fill="#ffe1ae" d="M9 8h6v11H9z"/><path fill="#ed5762" d="M9 10h6v3H9zm0 5h6v3H9zM10 2h4v2h-4z"/><path fill="#ffd648" d="M9 5h6v2H9z"/>',
 ship:'<path fill="#171638" d="M1 13h22v2h-2v2h-2v2H5v-2H3v-2H1zM6 7h11v7H6zm2-3h3v3H8z"/><path fill="#f05e59" d="M2 13h20v2H2zM6 7h11v1H6z"/><path fill="#ffefbc" d="M7 9h9v4H7zM3 15h18v1H3zM18 9h2v2h-2zM6 20h12v1H6z"/><path fill="#574c82" d="M8 10h2v2H8zm4 0h2v2h-2z"/>'
};
function icon(name){return '<svg class="'+name+'" aria-hidden="true" viewBox="0 0 24 24" shape-rendering="crispEdges">'+icons[name]+'</svg>'}
['lamp','rock','dock'].forEach(name=>get(name+'-icon').innerHTML=icon(name));
get('ship').innerHTML=icon('ship');
const tiles=Array.from({length:48},()=>get('tiles').appendChild(document.createElement('div')));
const key='lumen-ferry-v2-bests';
let storage=true,bests=[0,0,0];
try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(Array.isArray(saved))bests=bests.map((v,i)=>Number.isInteger(saved[i])&&saved[i]>=levels[i].par?saved[i]:0);
  localStorage.setItem(key,JSON.stringify(bests));
}catch{storage=false}
let index=0,current,level,historyStack=[],active=false;
let audio=null,audible=false;
function ping(freq){
  if(!audible)return;
  const wave=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
  wave.frequency.value=freq;
  wave.type='triangle';
  gain.gain.setValueAtTime(.065,t);
  gain.gain.exponentialRampToValueAtTime(.001,t+.26);
  wave.connect(gain).connect(audio.destination);
  wave.start(t);wave.stop(t+.27);
}
get('sound').onclick=()=>{
  try{
    if(!audio)audio=new AudioContext();
    audio.resume();
    audible=!audible;
    get('sound').setAttribute('aria-pressed',audible);
    get('sound').querySelector('span').textContent=audible?'Sound on':'Sound off';
    ping(523);
  }catch{get('sound').textContent='Sound unavailable';get('sound').disabled=true}
};
function logbook(){
  const done=bests.filter(Boolean).length;
  const stars=bests.filter((score,i)=>score===levels[i].par).length;
  get('progress').textContent=done+' / 3 voyages · '+stars+' / 3 stars';
  get('ports').innerHTML=levels.map((course,i)=>`
    <article class="port">
      <div class="kicker">0${i+1} · ${course.lights.length} lights ${bests[i]===course.par?'★':''}</div>
      <h3>${course.name}</h3>
      <p>Par ${course.par} · Best ${bests[i]||'—'}</p>
      <button data-route="${i}">${bests[i]?'Replay':'Play'} →</button>
    </article>`).join('');
  document.querySelectorAll('[data-route]').forEach(button=>button.onclick=()=>begin(+button.dataset.route));
  get('saved').textContent=storage?'Best scores stay in this browser. No account required.':'Browser storage is unavailable. Scores last until you close or refresh this page.';
  get('start-label').textContent=done===3?'Play again':done?'Continue':'Play now';
}
function boardWater(){
  const {grad,box}=painter(get('ocean').getContext('2d'));
  const rnd=seeded(127+index);
  grad(0,192,[['#523f86','#1f285d'],['#294c79','#172557'],['#6a406d','#32255f']][index]);
  for(let n=0;n<470;n++)box(rnd(256),rnd(192),1+rnd(9),1,n%2?'#a99ce020':'#16193736');
}
function status(message){
  const remaining=level.lights.filter((_,i)=>!(current.mask&(1<<i))).length;
  get('ledger').textContent='✦ '+(level.lights.length-remaining)+' / '+level.lights.length+' lights';
  get('count').textContent=historyStack.length+(historyStack.length===1?' move':' moves')+' · Par '+level.par;
  get('result').textContent=message||(remaining?'Collect all lights, then reach the lighthouse.':'All lights aboard. Sail to the lighthouse!');
  get('undo').disabled=!historyStack.length;
}
function render(message){
  for(let i=0;i<48;i++){
    const l=level.lights.indexOf(i);
    const tile=level.cells[i]==='#'?'rock':i===level.dock?'dock':l!==-1&&!(current.mask&(1<<l))?'lamp':'';
    if(tiles[i].dataset.tile!==tile){
      tiles[i].dataset.tile=tile;
      tiles[i].innerHTML=tile?icon(tile):'';
    }
  }
  get('ship').style.transform='translate('+(current.pos%8)*100+'%,'+Math.floor(current.pos/8)*100+'%)';
  get('board').setAttribute('aria-label','Harbor puzzle. Ferry in column '+(current.pos%8+1)+', row '+(Math.floor(current.pos/8)+1)+'. Lighthouse in column '+(level.dock%8+1)+', row '+(Math.floor(level.dock/8)+1)+'.');
  status(message);
}
function begin(i){
  index=i; level=levels[i]; current={pos:level.start,mask:0};
  historyStack=[];active=true;
  get('home').hidden=true;
  get('try').hidden=false;
  get('harbor').classList.add('playing');
  get('level').textContent=level.name;
  boardWater();render();
  get('board').focus({preventScroll:true});
  if(get('harbor').offsetHeight<=innerHeight+2)get('harbor').scrollIntoView();
  else get('try').scrollIntoView({block:'center'});
  ping(392);
}
function move(dir){
  if(!active)return;
  const next=step(level,current,dir);
  if(!next){status('Blocked. Try another direction.');ping(147);return}
  historyStack.push(current);
  const lit=current.mask!==next.mask;
  current=next;
  const win=solved(level,current);
  render(win?'Safe harbor!':current.pos===level.dock?'The lighthouse needs every light.':undefined);
  ping(win?784:lit?660:294);
  if(!win)return;
  active=false;
  const score=historyStack.length;
  bests[index]=Math.min(bests[index]||Infinity,score);
  if(storage)try{localStorage.setItem(key,JSON.stringify(bests))}catch{storage=false}
  logbook();
  get('award').textContent=score===level.par?'Perfect route ★':'Voyage complete';
  get('done-title').textContent=bests.every(Boolean)?'All beacons lit':'Safe harbor';
  get('record').textContent=level.name+' · '+score+' moves. Par '+level.par+'. Your best is '+bests[index]+'.';
  get('next').textContent=index===levels.length-1?'Back to menu':'Next voyage →';
  get('done').showModal();
}
function menu(charts=false){
  active=false;
  get('try').hidden=true;
  get('home').hidden=false;
  get('harbor').classList.remove('playing');
  (charts?document.querySelector('[data-route="'+index+'"]'):get('start')).focus({preventScroll:true});
  get(charts?'charts':'harbor').scrollIntoView();
}
get('start').onclick=()=>begin(Math.max(0,bests.findIndex(s=>s===0)));
get('leave').onclick=()=>menu();
get('learn').onclick=get('help').onclick=()=>get('manual').showModal();
get('got-it').onclick=()=>get('manual').close();
get('reset').onclick=()=>begin(index);
get('undo').onclick=()=>{
  if(historyStack.length){current=historyStack.pop();render('Last move undone.');ping(246)}
  get('board').focus({preventScroll:true});
};
get('hint').onclick=()=>{
  const moves=shortest(level,current);
  status('Try '+moves[0]+'. '+moves.length+(moves.length===1?' move':' moves')+' to safe harbor.');
};
get('replay').onclick=()=>{get('done').close();begin(index)};
get('next').onclick=()=>{get('done').close();if(index===levels.length-1)menu();else begin(index+1)};
get('log').onclick=()=>{get('done').close();menu(true)};
get('done').oncancel=event=>{event.preventDefault();get('done').close();menu()};
document.querySelectorAll('[data-move]').forEach(button=>button.onclick=()=>move(button.dataset.move));
get('try').addEventListener('keydown',event=>{
  if(!active||event.ctrlKey||event.altKey||event.metaKey)return;
  const dir={arrowleft:'left',arrowright:'right',arrowup:'up',arrowdown:'down',a:'left',s:'down',d:'right',w:'up'}[event.key.toLowerCase()];
  if(dir){event.preventDefault();move(dir)}
});
logbook();
