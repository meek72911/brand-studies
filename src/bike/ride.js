const el = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
const sizes = ['XS','S','M','L','XL'];
const format = n => '₹' + n.toLocaleString('en-IN');
el('sizes').innerHTML = sizes.map(size=>`<label><input type="radio" name="size" value="${size}" ${size==='M'?'checked':''}><span>${size}</span></label>`).join('');
function current() {
  const choice = name=>document.querySelector('input[name="'+name+'"]:checked').value;
  const gravel = choice('wheel') === 'gravel';
  const paint = +choice('paint');
  return {
    gravel,paint,
    size:choice('size'),finish:finishes[paint][0],
    wheel:gravel?'Gravel 650b':'Road 700c',
    weight:gravel?'9.7 kg':'9.1 kg',
    width:gravel?'47 mm':'32 mm',
    clearance:gravel?'50 mm':'38 mm',
    ring:gravel?'38T':'42T',
    price:format(gravel?196000:184000)
  };
}
function suggested() {
  const cm = +el('rider').value;
  el('cm').value = cm+' cm';
  const size = sizes[Math.min(4,Math.floor((cm-150)/10))];
  el('suggestion').value = 'Suggested '+size;
  return size;
}
function update(redraw=true) {
  const b=current();
  if (redraw) {
    el('frame').innerHTML = bicycle(b,'hero');
    el('mini').innerHTML = bicycle(b,'mini');
  }
  el('feedback').textContent='';
  el('caption').textContent=b.wheel+'  /  '+b.finish;
  el('colour').value=b.finish;
  el('result').textContent=b.weight+'  ·  '+b.width+' tyres  ·  '+b.ring+' chainring';
  el('price').textContent=b.price;
  el('build').innerHTML=`${b.finish} · ${b.wheel} · Size ${b.size}<br>${b.weight} · ${b.price}`;
  all('[data-build]').forEach(button=>{
    button.setAttribute('aria-pressed',(button.dataset.build==='gravel')===b.gravel);
  });
}
all('input[type="radio"]').forEach(radio=>radio.onchange=()=>update(radio.name!=='size'));
all('[data-build]').forEach(button=>button.onclick=()=>{
  document.querySelector('input[value="'+button.dataset.build+'"]').checked=true;
  update();
  el('try').scrollIntoView();
  document.querySelector('input[name="wheel"]:checked').focus({preventScroll:true});
});
el('rider').oninput=()=>{
  document.querySelector('input[value="'+suggested()+'"]').checked=true;
  update(false);
};
suggested();
update();
const views=[
  ['345 350 382 287','A single '+':ring'+' chainring keeps the cockpit simple. Choose Gravel for the smaller ring and easier climbing.'],
  ['732 48 302 226','A shallow drop keeps the lower grip within reach. Taped curves give the hands a second resting position.'],
  ['99 397 313 235','A wide-range rear cassette and a short chainstay put the gears and axle close together.']
];
function inspect(index){
  const b = current();
  el('detail').innerHTML=bicycle(b,'closeup',views[index][0]);
  el('note').textContent=views[index][1].replace(':ring',b.ring);
  all('[data-view]').forEach(button=>button.setAttribute('aria-pressed',+button.dataset.view===index));
}
el('zoom').onclick=()=>{inspect(0);el('inspect').showModal()};
all('[data-view]').forEach(button=>button.onclick=()=>inspect(+button.dataset.view));
el('close').onclick=()=>el('inspect').close();

// Paired tread diagram generated from two repeated tread patterns.
el('tread').innerHTML=[0,1].map(i=>{
  const path=i?'M-34 -6l12 4v7l-12-3zm68 0L22-2v7l12-3zM-17-5h13v8h-13zm21 0h13v8H4z':'M-23 -2l10 5m36-5-10 5M-5 0H5';
  return `<g transform="translate(${95+227*i} 76) rotate(24)" stroke="currentColor" stroke-width="1" fill="none">
    <rect x="-${i?39:26}" y="-61" width="${i?78:52}" height="122" rx="6"/>
    ${Array.from({length:i?9:18},(_,j)=>'<path transform="translate(0 '+(-53+j*(i?13:6))+')" d="'+path+'"/>').join('')}
  </g><text x="${148+228*i}" y="117" font-size="12" fill="currentColor" font-family="monospace">${i?'47':'32'} mm</text>`;
}).join('');

el('download').onclick=()=>{
  const b=current();
  const rows = [['Finish',b.finish],['Size',b.size],['Wheels',b.wheel],['Tyres',b.width],['Clearance',b.clearance],['Chainring',b.ring],['Weight',b.weight],['Concept price',b.price]];
  const sheet=`<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="1520" viewBox="0 0 1400 1520" font-family="Arial,sans-serif" fill="#183729">
    <rect width="1400" height="1520" fill="#f3f2eb"/>
    <text x="98" y="105" font-size="58" font-weight="bold" font-style="italic" letter-spacing="-4">Rillway</text>
    <text x="1300" y="101" font-size="24" text-anchor="end" letter-spacing="3">ALL-ROAD / BUILD SHEET</text>
    <path stroke="#183729" d="M100 142H1300M100 944H1300M100 1396H1300"/>
    ${bicycle(b,'print').replace('<svg ','<svg x="100" y="172" width="1200" height="740" ')}
    <text x="100" y="1037" font-size="74" letter-spacing="-5">Traverse 01</text>
    ${rows.map(([k,v],i)=>`<g transform="translate(${100+630*(i%2)} ${1125+Math.floor(i/2)*68})" font-size="28"><text>${k}</text><text x="570" text-anchor="end" font-weight="bold">${v}</text></g>`).join('')}
    <text x="100" y="1460" font-size="22">Independent concept by Sarthak Khedkar · Illustrative specifications · No order placed</text>
  </svg>`;
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([sheet],{type:'image/svg+xml;charset=utf-8'}));
  link.download='Rillway-Traverse-'+(b.gravel?'Gravel':'Road')+'-'+b.size+'.svg';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),3000);
  el('feedback').textContent='Build sheet prepared. Check your downloads.';
};
