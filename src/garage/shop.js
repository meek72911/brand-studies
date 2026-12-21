// Prices in INR, workshop time in quarter hours.
const services=[
 ['Oil & filter','Engine oil, filter and fitting',[1800,2200,3000],[3,3,4]],
 ['Brake inspection','Check pads, discs and fluid. No replacements',[0,0,0],[3,3,4]],
 ['Wheel alignment','Measure and adjust front wheel angles',[0,0,0],[4,4,5]],
 ['Cabin air filter','New pollen filter and fitting',[600,800,1000],[1,1,1]],
 ['Wheel balancing','All four wheels, including weights',[200,200,400],[3,3,4]]
]
const $=id=>document.getElementById(id)
const money=n=>'₹'+n.toLocaleString('en-IN')
const duration=n=>Math.floor(n/60)+'h '+n%60+'m'
const row=(key,value)=>'<div class="row"><span>'+key+'</span><b>'+value+'</b></div>'
let report=''
services.forEach(([title,info],i)=>{
 $('menu').insertAdjacentHTML('beforeend','<label><input type="checkbox" id="s'+i+'"><span><b>'+title+'</b><sub>'+info+'</sub></span><b id="p'+i+'"></b></label>')
})
function render(){
 const v=$('vehicle').selectedIndex
 const vehicle=$('vehicle').value
 let parts=0,labour=0,time=0,lines='',items=[]
 services.forEach(([title,info,prices,units],i)=>{
   const p=prices[v],l=units[v]*200,t=units[v]*15
   $('p'+i).textContent=money(p+l)
   if(!$('s'+i).checked)return
   lines+=row(title,money(p+l))
   items.push(title+' — '+money(p+l)+'\n'+info+'\nParts '+money(p)+' / Labour '+money(l)+' / '+t+' min')
   parts+=p;labour+=l;time+=t
 })
 $('status').textContent=''
 $('save').disabled=!items.length
 $('receipt').innerHTML='<h3>'+vehicle+'</h3>'+(lines||'<p>Select at least one service to create an estimate.</p>')+'<hr>'+row('Parts',money(parts))+row('Labour',money(labour))+row('Workshop time',duration(time))+'<div class="total">'+row('TOTAL',money(parts+labour))+'</div>'
 $('running').textContent=items.length?'Review '+items.length+' · '+money(parts+labour)+' ↓':''
 report=['PITFORM / SAMPLE SERVICE ESTIMATE',new Date().toLocaleDateString('en-IN')+' · '+vehicle+' · Petrol',...items,'Parts '+money(parts)+'\nLabour '+money(labour)+'\nTime '+duration(time)+'\nTOTAL '+money(parts+labour)+' (tax included)','INR · Labour at ₹800/hour. Additional repairs excluded.','Independent concept. No booking or payment. Confirm pricing with a garage.'].join('\n\n')
}
$('choices').onchange=render
$('clear').onclick=()=>{document.querySelectorAll('input').forEach(el=>el.checked=false);render()}
$('save').onclick=()=>{
 const url=URL.createObjectURL(new Blob(['\uFEFF',report],{type:'text/plain;charset=utf-8'}))
 const link=document.createElement('a')
 link.href=url;link.download='Pitform-'+$('vehicle').value+'-estimate.txt';link.click()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
 $('status').textContent='Download requested. Check your browser’s downloads.'
}
window.onpageshow=render
render()
