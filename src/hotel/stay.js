const rooms = [
  ['Garden room','A low window frames the frangipani tree. Twin beds and a shaded patio make this the coolest corner of the house.', '28 m² · Ground floor · Twin', 6400],
  ['Bay room','Open the blue shutters for a view of the fishing fleet. A private balcony catches the breeze all afternoon.', '36 m² · First floor · King', 8200],
  ['The loft','Climb a narrow flight to a reading nook under the rafters and a roof terrace facing the sunset.', '44 m² · Second floor · King', 9800]
];
const get = id => document.getElementById(id);
const nights = get('nights');
for(let i=1;i<=7;i++) nights.add(new Option(i + (i===1?' night':' nights'),i));
const box = (x,y,w,h) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';
function plan(i) {
  const width=255+i*30;
  const bed=(x,w)=>box(x,61,w,98)+box(x+5,67,w-10,18)+box(x,91,w,68);
  return '<g transform="translate('+((400-width)/2)+' 0)">'+
    box(0,28,width,176)+box(width-82,28,82,77)+box(width-74,36,30,30)+
    '<path d="M0 204v32h'+width+'v-32M0 45h'+(width-82)+'M15 196h90"/>'+
    (i===0?bed(15,54)+bed(91,54):bed(38,113))+
    '<circle cx="'+(width-52)+'" cy="160" r="20"/>'+
    box(width-63,120,22,12)+(i===2?box(170,64,38,95):'')+'</g>';
}
function update(changePlan=true){
  const i=Number(document.querySelector(':checked[name=room]').value);
  const [name,story,facts,rate]=rooms[i];
  if(changePlan){
    get('title').textContent=name;
    get('story').textContent=story;
    get('facts').textContent=facts;
    get('plan').innerHTML=plan(i);
  }
  get('price').textContent='₹'+(rate*nights.value).toLocaleString('en-IN')+' total';
  compare(i);
}
document.querySelector('fieldset').onchange=()=>update();
nights.onchange=()=>update(false);
const arrival=get('arrival');
const today=new Date();
today.setMinutes(today.getMinutes()-today.getTimezoneOffset());
arrival.min=today.toISOString().slice(0,10);
arrival.value=arrival.min;
arrival.required=true;
const costs=n=>'₹'+n.toLocaleString('en-IN');
function compare(i){
  get('compare').innerHTML=rooms.map(([name,,,rate],j)=>'<tr class="'+(i===j?'chosen':'')+'"><td>'+(i===j?'✓ ':'')+name+'</td><td>'+costs(rate)+'</td><td>'+costs(rate*nights.value)+'</td></tr>').join('');
  const date=arrival.valueAsDate;
  if(!date||!arrival.validity.valid){get('departure').textContent='Choose today or a later arrival date.';return}
  date.setUTCDate(date.getUTCDate()+Number(nights.value));
  get('departure').textContent='Departure · '+date.toLocaleDateString('en-IN',{timeZone:'UTC',dateStyle:'long'});
}
arrival.oninput=()=>update(false);
get('itinerary').onclick=()=>{
  if(!arrival.reportValidity())return;
  const i=Number(document.querySelector('[name=room]:checked').value);
  const lines=['NILA COVE / Sample itinerary for two','Arrival · '+arrival.value,get('departure').textContent,rooms[i][0],rooms[i][2],nights.selectedOptions[0].text+' × '+costs(rooms[i][3])+' · '+get('price').textContent,'Breakfast included. Independent concept. No reservation made.'];
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));
  a.download='Nila-Cove-'+arrival.value+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
update();
