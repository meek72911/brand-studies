const byId = id => document.getElementById(id);
const repeat = (count, draw) => Array.from({length:count},(_,i)=>draw(i)).join('');
const gradient = (name, stops, direction='x1="0" x2="1" y1="0" y2=".35"') =>
  `<linearGradient id="${name}" ${direction}>${stops.map(([offset,color])=>`<stop offset="${offset}" stop-color="#${color}"/>`).join('')}</linearGradient>`;

// The strap, crown, case, crystal and dial are separate layers in one coordinate system.
const metals = [[0,'6a412f'],[.036,'ffdfbc'],[.106,'724131'],[.19,'eeb688'],[.24,'fff6df'],[.28,'ffd6b0'],[.395,'885334'],[.44,'573021'],[.56,'ba805e'],[.68,'f9c198'],[.76,'ffedcf'],[.78,'fff3d9'],[.89,'ab6e4a'],[.94,'76432e'],[1,'ffdfa9']];
byId('piece').innerHTML = `
<defs>
 ${gradient('gold',metals)}
 ${gradient('bevel',metals,'x1=".22" x2=".61" y1="1" y2="0"')}
 ${gradient('edge',[[0,'8f5337'],[.36,'ffc49a'],[.52,'fff8dc'],[.7,'ffe2b6'],[1,'ab6946']])}
 ${gradient('strap',[[0,'07090c'],[.01,'111e2a'],[.04,'04060a'],[.13,'1e2a37'],[.28,'223443'],[.8,'0b111c'],[.93,'060a0f'],[.974,'192634'],[1,'03070b']],'x1="0" x2="1" y1="0" y2="0"')}
 ${gradient('knurl',metals,'x1="0" x2="0" y1="0" y2="1"')}
 <linearGradient id="sun" x1="0" y1="0" x2=".78" y2=".86">
  <stop stop-color="#96d3ff" stop-opacity=".22"/><stop offset=".54" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#304e73" stop-opacity=".09"/>
 </linearGradient>
 <radialGradient id="shade"><stop stop-color="#061930" stop-opacity="0"/><stop offset=".77" stop-color="#031629" stop-opacity="0"/><stop offset=".96" stop-color="#031122" stop-opacity=".52"/><stop offset="1" stop-color="#02060a" stop-opacity=".97"/></radialGradient>
 <pattern width="74" height="44" patternUnits="userSpaceOnUse" id="leather">
  <path d="M0 3Q17 -2 34 3V23Q19 26 0 23M39 4Q54 0 74 3V23Q61 26 39 23Z M18 27H62V42H18Z M0 27H15V42H0 M74 27H65V42H74" stroke-width="2" stroke="#000" opacity=".29" fill="none"/>
 </pattern>
 <g id="band">
  <rect x="-139" y="-960" width="278" height="772" fill="url(#strap)"/>
  <rect x="-134" y="-960" width="268" height="772" fill="url(#leather)" opacity=".62"/>
  ${[-1,1].map(s=>`<g transform="scale(${s} 1)">
   <path d="M115 -930V-235" stroke="#050a11" stroke-width="6"/>
   <path d="M115 -930V-235" stroke="#65717b" stroke-width="2.6" stroke-dasharray="9 5"/>
   <path d="M81 -218L101 -288Q121 -324 137 -340L157 -338Q161 -234 230 -144Z" fill="url(#bevel)" stroke="#9e6244" stroke-width="2"/>
   <path d="M128 -275L137 -340L151 -334Q149 -250 201 -184Z" fill="url(#gold)"/>
  </g>`).join('')}
 </g>
</defs>
<use href="#band"/><use href="#band" transform="rotate(180)"/>
<g transform="translate(268)">
 <rect x="-5" y="-29" width="33" height="58" rx="7" fill="url(#knurl)"/>
 <rect x="13" y="-38" width="25" height="76" rx="6" fill="url(#knurl)"/>
 ${repeat(17,i=>`<path d="M14 ${i*4.2-34}h22" stroke="#321908" stroke-width="2" opacity=".82"/>`)}
 <rect x="36" y="-33" width="5" height="66" rx="3" fill="url(#knurl)"/>
</g>
<circle r="280" fill="url(#bevel)" stroke="#412513" stroke-width="2"/>
<circle r="276" fill="url(#gold)" stroke="url(#edge)" stroke-width="1.7"/>
<circle r="269" fill="url(#bevel)" stroke="#371c11" stroke-width="1.8"/>
<circle r="266" fill="url(#gold)" stroke="url(#edge)" stroke-width="1.5"/>
<circle r="251" fill="url(#bevel)" stroke="#603623" stroke-width="2"/>
<g id="dial" text-anchor="middle" fill="#ffe1be" font-family="Bodoni, serif">
 <circle r="246" fill="#061a2e" stroke="url(#edge)" stroke-width="1.3"/>
 ${repeat(640,i=>{
  const a=i*360/640;
  const light=Math.pow(Math.abs(Math.cos((a+51)*Math.PI/180)),3);
  const opacity=(light*.53+.075)*(.62+Math.sin(i*81)*.20+Math.cos(i*93)*.14);
  return `<path d="M0 0L-1.5 -245H1.5Z" transform="rotate(${a})" fill="#6eb1d9" opacity="${opacity.toFixed(3)}"/>`
 })}
 <circle r="246" fill="url(#shade)"/>
 <circle r="232" fill="none" stroke="#e5bc90" opacity=".83"/>
 ${repeat(60,i=>`<path transform="rotate(${i*6})" d="M0 -231v${i%5?8:13}" stroke="#f9d5a8" stroke-width="${i%5?1.4:3}"/>`)}
 ${repeat(12,i=>`<g transform="rotate(${i*30})">
   <path d="M-6 -214h13L4 -175H-3Z" transform="translate(2 3)" fill="#020917"/>
   <path d="M-6 -214h12L3 -175H-3Z" fill="#af7452" stroke="#ffdfb0"/>
   <path d="M-6 -214H0V-175H-3Z" fill="#fff1cf"/>
 </g>`)}
 <path d="M-24 -124 L-9 -143 L6 -124 H-24 M-4 -124 L11 -143 L26 -124 H-4 M1 -145 V-129" stroke="#ffdfaf" stroke-width="1.7" fill="none"/>
 <text y="-94" font-size="19" letter-spacing="4">ARCHEVAL</text>
 <text y="-75" font-family="DM" font-size="8.5" letter-spacing="3.4">MERIDIAN</text>
 <g transform="translate(0 100)">
  <circle r="66" fill="url(#gold)"/><circle r="62" fill="#081827"/>
  <path d="M-59 0A59 59 0 0 1 59 0Z" fill="url(#edge)"/>
  ${repeat(24,i=>`<path d="M0 -58v${i%3?3:6}" transform="rotate(${i*15})" stroke="${i<6||i>18?'#201713':'#d8b798'}" stroke-width="1.4"/>`)}
  <g font-family="DM" font-size="12"><text y="-36" fill="#261912">12</text><text y="46">24</text><text x="-42" y="13">6</text><text x="40" y="13">18</text></g>
  <path d="M-7 -17H7M0 -24V-10 M-5 -22L5 -12M5 -22L-5 -12" stroke="#593c21"/>
  <circle cy="-17" r="4.6" fill="#593c21"/>
  <path d="M-20 21h6m-3 -3v6m28 -8h6m-3 -3v6m7 8h5m-2.5 -2.5v5" stroke="#ffdfaf"/>
  <g id="home" class="hand"><path d="M0 -51L4 -28L1 9H-1L-4 -28Z" fill="#c07d51" stroke="#402517"/></g>
  <circle r="4.5" fill="url(#edge)"/>
 </g>
 <g id="hour" class="hand">
  <path d="M0 -145L13 -43L6 18H-6L-13 -43Z" fill="#020914" transform="translate(3 5)"/>
  <path d="M0 -145L13 -43L6 18H-6L-13 -43Z" fill="#b57350" stroke="#ffe5bd"/>
  <path d="M0 -145V18H-6L-13 -43Z" fill="#ffe2b4"/>
 </g>
 <g id="minute" class="hand">
  <path d="M0 -214L8 -49L4 27H-4L-8 -49Z" fill="#020914" transform="translate(3 5)"/>
  <path d="M0 -214L8 -49L4 27H-4L-8 -49Z" fill="#b57350" stroke="#ffe5bd"/>
  <path d="M0 -214V27H-4L-8 -49Z" fill="#fff0c4"/>
 </g>
 <g id="second">
  <path d="M0 -227V64" stroke="#efa776" stroke-width="1.8"/>
  <circle cy="52" r="7" stroke="#efa776" stroke-width="2.5" fill="none"/>
 </g>
 <circle r="10" fill="url(#edge)" stroke="#48311e"/><circle r="5" fill="#101820" stroke="#fcd098"/>
 <circle r="245" fill="url(#sun)"/>
</g>`;

const cityButtons = [...document.querySelectorAll('.cities button')];
const zones = ['Europe/London','America/New_York','Asia/Kolkata','Asia/Tokyo'];
const formatters = zones.map(timeZone=>({
  time:new Intl.DateTimeFormat('en-GB',{timeZone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}),
  date:new Intl.DateTimeFormat('en-GB',{timeZone,weekday:'short',day:'numeric',month:'short',timeZoneName:'shortOffset'})
}));
let selected = 0;
let fixedTime = null;
const slider = byId('offset');
const pause = byId('pause');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const tableButtons = cityButtons.map((button,i)=>{
  const row=document.createElement('button');
  row.innerHTML=`<span class="place">${button.textContent}</span><small></small><time></time>`;
  byId('table').append(row);
  button.onclick=row.onclick=()=>{
    selected=i;
    update(true);
  };
  return row;
});
const angles={};
function turn(id,degrees){
  const prior=angles[id]??degrees;
  const delta=((degrees-prior)%360+540)%360-180;
  angles[id]=prior+delta;
  byId(id).style.transform=`rotate(${angles[id]}deg)`;
}

function update(announce=false){
  const offset=Number(slider.value);
  const date=new Date((fixedTime??Date.now())+offset*60000);
  const times=formatters.map(f=>f.time.format(date));
  const minutes=times.map(t=>Number(t.slice(0,2))*60+Number(t.slice(3)));
  const seconds=date.getSeconds();
  turn('hour',minutes[selected]/2);
  turn('minute',minutes[selected]*6);
  turn('home',minutes[0]/4+180);
  byId('second').style.display=reduced.matches?'none':'';
  turn('second',seconds*6);
  const city=cityButtons[selected].textContent;
  byId('clock').textContent=times[selected];
  byId('city').textContent=city;
  const stopped=fixedTime!==null;
  pause.classList.toggle('stopped',stopped);
  pause.textContent=stopped?'Resume':offset?'Preview':'Live';
  pause.setAttribute('aria-label',stopped?'Resume live time':offset?'Pause preview time':'Pause live time');
  pause.title=pause.getAttribute('aria-label');
  const shift=offset?`+${Math.floor(offset/60)} h ${offset%60} min`:stopped?'Paused':'Now';
  byId('shift').textContent=shift;
  slider.setAttribute('aria-valuetext',shift);
  tableButtons.forEach((row,i)=>{
    row.setAttribute('aria-pressed',selected===i);
    cityButtons[i].setAttribute('aria-pressed',selected===i);
    row.querySelector('time').textContent=times[i];
    row.querySelector('small').textContent=formatters[i].date.format(date);
  });
  if(announce) byId('announcement').textContent=`${city}, ${times[selected]}, ${shift}`;
}
slider.oninput=()=>update(true);
byId('reset').onclick=()=>{
  fixedTime=null;
  slider.value=0;
  update(true);
};
pause.onclick=()=>{
  fixedTime=fixedTime===null?Date.now():null;
  update(true);
};
update();
setInterval(()=>{if(fixedTime===null&&!document.hidden)update()},1000);
document.addEventListener('visibilitychange',()=>update());
reduced.addEventListener('change',()=>update());
