const $=id=>document.getElementById(id)
const sizes=['XS','S','M','L','XL']
let side=0,rec=0
const dims=i=>'Flat chest '+(52+i*4)+' cm · Length '+(66+i*2)+' cm'
sizes.forEach((s,i)=>{
 $('sizes').insertAdjacentHTML('beforeend','<label><input type="radio" name="size" value="'+i+'" '+(i===2?'checked':'')+'><span>'+s+'</span></label>')
 document.querySelector('tbody').insertAdjacentHTML('beforeend','<tr><th>'+s+'</th><td>'+(52+i*4)+'</td><td>'+(66+i*2)+'</td></tr>')
})
const size=()=>Number(document.querySelector('[name=size]:checked').value)
const colour=()=>Number(document.querySelectorAll('[name=colour]')[1].checked)
const nameOfKit=()=>colour()?'Chalk':'Cobalt'
function show(){
 $('measure').textContent=dims(size())
 document.querySelectorAll('tbody tr').forEach((el,i)=>el.classList.toggle('active',i===size()))
 const path='kit'+colour()+side+'.webp'
 if($('kit').getAttribute('src')!==path){
  $('kit').classList.remove('flip')
  $('kit').onload=()=>$('kit').classList.add('flip')
  $('kit').src=path
 }
 $('kit').alt=nameOfKit()+' racing jersey, '+(side?'back':'front')
 $('frame').textContent=side?'02 / 02':'01 / 02'
 $('turn').textContent=side?'Flip to front ↻':'Flip to back ↻'
}
$('turn').onclick=()=>{side=1-side;show()}
document.querySelector('main').onchange=show
$('width').oninput=()=>{$('apply').hidden=true;$('match').textContent=''}
document.querySelector('form').onsubmit=e=>{
 e.preventDefault()
 const n=Number($('width').value)
 rec=Math.max(0,Math.min(4,Math.round((n-52)/4)))
 const diff=52+4*rec-n
 $('match').textContent=(n<52||n>68?'Outside this size range. Closest ':'Closest fit · ')+sizes[rec]+' — '+(diff===0?'exact width':Math.abs(diff)+' cm '+(diff>0?'wider':'narrower'))
 $('apply').hidden=false
}
$('apply').onclick=()=>{
 const el=document.querySelectorAll('[name=size]')[rec]
 el.checked=true;show();el.focus();$('sizes').scrollIntoView({block:'center'})
}
$('save').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['LAPFORM / LF-27\nPaddock mesh jersey · '+nameOfKit()+' · '+sizes[size()]+'\n'+dims(size())+'\n₹2,790 · Sample only. No order placed.'],{type:'text/plain;charset=utf-8'}))
 a.download='Lapform-'+nameOfKit()+'-'+sizes[size()]+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
window.onpageshow=show
show()
