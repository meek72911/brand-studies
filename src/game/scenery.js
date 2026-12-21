// A tiny pixel painter. One canvas pixel represents a single tile of color,
// with normalized anchors to recompose the sky and island for narrow displays.
function painter(context) {
  const box=(x,y,w,h,c)=>{
    context.fillStyle=c;
    context.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  };
  const disk=(x,y,r,c)=>{
    for(let i=-r;i<=r;i++){
      const dx=Math.round(Math.sqrt(r*r-i*i));
      box(x-dx,y+i,dx*2+1,1,c);
    }
  };
  const glow=(x,y,r,c)=>{
    const g=context.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,c);
    g.addColorStop(1,c.slice(0,7)+'00');
    box(x-r,y-r,2*r,2*r,g);
  };
  const grad=(a,b,colors)=>{
    const g=context.createLinearGradient(0,a,0,b);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
    box(0,a,context.canvas.width,b-a,g);
  };
  return {box,disk,glow,grad};
}
function seeded(seed){
  let n = seed;
  return m=>{n=(Math.imul(n,1664525)+1013904223)>>>0; return Math.floor(n/4294967296*m)};
}
function drawSky(){
  const sky=document.getElementById('sky');
  if (!sky.clientWidth || !sky.clientHeight) return; // Preview closed during resize.
  const ratio=sky.clientWidth/sky.clientHeight;
  const slim=matchMedia("(max-aspect-ratio:1/1),(max-width:700px)").matches;
  const h=sky.height=slim?464:320;
  const w=sky.width=Math.round(h*ratio);
  const {box,disk,glow,grad}=painter(sky.getContext('2d'));
  const rnd=seeded(w*21+19);
  const sea=Math.floor(h*(slim?.80:.724));
  const tower=Math.round(w*(slim?.81:.823));
  const sun=Math.round(w*(slim?.478:.625));
  const ySun=sea-(slim?64:86);
  const radius=slim?23:34;
  const base=sea-(slim?29:42);
  const ink='#171638',violet='#393066',lilac='#7463aa',rose='#ee817d',cream='#fff8b6';
  grad(0,sea,slim?['#100e2b','#202052','#282763','#3d337d','#73549c','#d476a0','#ffb18e']:['#100e2b','#272559','#544397','#b7659b','#ffac83']);
  glow(sun,ySun,124,'#ff987557');
  for(let i=0;i<w*1.25;i++){
    const x=rnd(w),y=rnd(sea-10),c=['#ad98f7','#9887dc','#ffdd9b','#e5dcff','#9694db'][rnd(5)];
    box(x,y,1,1,c);
    if(rnd(14)===0){
      box(x-1,y,3,1,c);box(x,y-2,1,5,c);box(x,y,1,1,'#fffbe0');
      glow(x,y,6,'#ffeabc77');
    }
  }
  function meteor(x,y){
    for(let i=0;i<30;i++) box(x+i,y-Math.floor(i*.5),1,1,'rgba(252,204,164,'+(1-i/30)+')');
    box(x-1,y,3,1,cream);box(x,y-1,1,3,cream);
  }
  meteor(w*.477,h*.25);
  meteor(w*.71,h*.11);
  glow(sun,ySun,radius*2.3,'#ffb07abd');
  disk(sun,ySun,radius+3,'#ffc38044');
  disk(sun,ySun,radius,cream);
  disk(sun+1,ySun,radius-2,'#ffe0a0');
  disk(sun+3,ySun-2,radius-4,'#ffefb1');
  for(let i=0;i<40;i++){
    const x=rnd(radius*2)-radius,y=rnd(radius*2)-radius;
    if(x*x+y*y<(radius-4)**2)disk(sun+x,ySun+y,rnd(3),'#ffd69c90');
  }
  function cloud(x,y,size,depth){
    const c=depth?'#b3679e':'#644e94';
    for(let i=0;i<size;i++){
      const height=Math.max(1,Math.floor((Math.sin(i*.15)+2.2)*Math.sin(i*Math.PI/size)*4)+rnd(3));
      box(x+i,y-height,1,height,c);
      box(x+i,y-height,1,1,depth?'#ffac89':'#9d659f');
    }
    for(let i=0;i<11;i++) box(x+rnd(size+40)-20,y+rnd(9),rnd(size*.46)+2,1,depth?'#ee8895':'#8e5b9b');
  }
  cloud(sun-114,ySun+18,107,1);
  cloud(sun+25,ySun-13,90,0);
  cloud(w-47,ySun+31,77,1);
  cloud(w*.16,ySun+16,97,0);
  for(let i=0;i<94;i++){
    box(rnd(w),sea-rnd(51),rnd(29)+1,1,['#ffd29677','#ef96a177','#fa9e8d55'][rnd(3)]);
  }
  // Three distant ridges, with individual windows on the coastline.
  for(let j=0;j<3;j++){
    for(let x=0;x<w;x++){
      const u=x/w;
      const height=Math.floor((Math.cos(x/41+j*3)+Math.sin(x/14+j)+3)*((3-j)*2.1)*Math.min(1,Math.abs(u-.60)*6+.13))+rnd(3);
      box(x,sea-height,1,height,['#9a5687','#674981','#413872'][j]);
      if(j===2&&rnd(7)===0){
        box(x,sea-height-rnd(7),rnd(6)+1,height+2,'#413872');
        box(x+1,sea-rnd(5)-1,1,1,'#ffbf7a');
      }
    }
  }
  grad(sea,h,['#b36299','#594a95','#343575','#202552','#121431']);
  for(let i=0;i<w*5;i++){
    const y=rnd(h-sea),x=rnd(w),s=3+rnd(10);
    const light=Math.abs(x-sun)<rnd(29+y*.55);
    const c=light?['#ff9d78','#fff4b4','#ec8485','#ffce86'][rnd(4)]:['#a776cd66','#262a6877','#9077ce77','#191a4988'][rnd(4)];
    if(y<(h-sea)*.93 || !light)box(x,sea+y,s,1,c);
  }
  // Basalt outcrops and mirrored edge at water level.
  function rock(x,y,r){
    for(let i=-r;i<=r;i++){
      const d=Math.round(Math.sqrt(r*r-i*i)*.47)+rnd(2);
      box(x+i,y-d,1,d,ink);
      box(x+i,y-d,1,1,i<0?'#b26891':'#473969');
    }
    box(x-r-2,y,r*2+4,1,'#d3819a');
    box(x-r+2,y+1,r*2,2,'#171638');
  }
  for(let i=0;i<9;i++)rock(tower-rnd(74),sea+9+rnd(15),3+rnd(11));
  const coast = tower-(slim?42:66);
  const offset = slim?41:61;
  for(let x=coast;x<w;x++){
    const k=(x-coast)/offset;
    const cliff=base+Math.round(Math.max(0,1-k*1.5)*44)+rnd(2)-Math.max(0,Math.floor((x-tower-20)*.26));
    const low=sea+Math.floor(11+Math.sin(x*.17)*4+(x-coast)*.10);
    box(x,cliff,1,low-cliff,ink);
    if(rnd(3)>0)box(x,cliff,1,Math.min(low-cliff,rnd(18)+4),'#33285b');
    box(x,cliff,1,2+rnd(2),lilac);
    if(rnd(2))box(x,cliff-1,1,1,rose);
    if(rnd(4)===0)box(x,low,1,rnd(17),'#16153388');
    if(rnd(5)===0)box(x,low,5,1,'#d67ba1');
  }
  function pine(x,y,size,shade){
    box(x,y-size,2,size,shade);
    for(let i=0;i<size*.88;i++){
      const n=Math.floor(i*.205*(1-(i%6)*.08)+rnd(2));
      box(x-n,y-size+i,n*2+1,1,shade);
      if(rnd(7)===0)box(x-n,y-size+i,1,1,lilac);
    }
  }
  for(let x=tower+18;x<w;x+=5+rnd(7))pine(x,base+6,21+rnd(42)+Math.floor((x-tower)*.25),violet);
  for(let x=tower+25;x<w;x+=5+rnd(8))pine(x,base+6,21+rnd(52),ink);
  pine(tower-24,base+9,31,violet);pine(tower-31,base+11,23,ink);
  // Lantern, red bands, gallery rail, masonry and keeper's house.
  function lighthouse(x,y){
    const height=slim?49:74, top=y-height;
    for(let i=0;i<height;i++){
      const r=6+Math.floor(i/height*6);
      const band=(i<height*.30&&i>height*.11)||(i<height*.73&&i>height*.52);
      box(x-r-1,top+i,r*2+3,1,ink);
      box(x-r,top+i,r*2+1,1,band?'#9b3556':'#8a71a4');
      box(x-r,top+i,r+3,1,band?'#e55956':'#ffdaad');
      box(x-r,top+i,2,1,band?'#ff9c62':'#fff3bf');
      if(rnd(4)===0)box(x+rnd(6)-5,top+i,2,1,band?'#c94452':'#e8a287');
    }
    for(let i=0;i<2;i++){
      box(x-3,top+height*(i?.76:.36),5,8,ink);
      box(x-2,top+height*(i?.76:.36)+1,3,5,'#ffbd58');
    }
    box(x-13,top-5,27,5,ink);
    box(x-11,top,23,2,violet);
    box(x-8,top-18,17,13,ink);
    box(x-6,top-17,13,11,'#ff9c4f');
    for(let i=-1;i<2;i++)box(x-5+i*5+4,top-17,3,10,cream);
    box(x-12,top-20,25,3,ink);
    for(let i=0;i<8;i++)box(x-i-1,top-28+i,2*i+3,1,'#9d3c61');
    box(x,top-35,1,9,ink);box(x-1,top-36,3,2,cream);
    box(x-13,top-10,27,1,ink);
    for(let i=-12;i<=12;i+=4)box(x+i,top-10,1,6,ink);
    for(let n=0;n<Math.min(111,w*.36);n++){
      const dh=3+n*.15;
      box(x-n,top-13-dh,1,dh*2,'rgba(255,217,119,'+Math.max(0,(1-n/Math.min(111,w*.36))*.43)+')');
    }
    glow(x,top-13,28,'#ffb14ad9');
    box(x-3,top-16,7,6,'#fffdd1');
    box(x+7,y-15,35,19,ink);
    box(x+9,y-13,31,16,'#905974');
    box(x+9,y-13,14,16,'#feb283');
    box(x+32,y-26,4,10,ink);
    for(let i=0;i<12;i++){
      box(x+15-i,y-25+i,19+2*i,1,ink);
      box(x+16-i,y-25+i,18+2*i,1,i<3?'#c74e62':'#69315a');
    }
    for(let i=0;i<3;i++){
      box(x+12+i*10,y-10,6,8,ink);box(x+13+i*10,y-9,4,6,'#ffc552');
      glow(x+14+i*10,y-7,9,'#ff963599');
    }
    box(x-24,y+3,70,3,ink);
    if(slim){
      box(x-58,y+24,32,3,ink);
      for(const dx of [55,46,37])box(x-dx,y+26,2,9,ink);
      box(x-58,y+23,29,1,'#c77e90');
    }
    for(let i=0;i<9;i++){
      box(x-32-i*3,y+6+i*2,7,3,'#272044');
      box(x-32-i*3,y+6+i*2,3,1,'#ffb177');
    }
  }
  lighthouse(tower,base);
  for(let i=0;i<7;i++)rock(w-rnd(Math.round(w*.14)),h-4-rnd(19),6+rnd(24));
  for(let i=0;i<14;i++)rock(rnd(Math.round(w*.21)),h-4-rnd(12),3+rnd(30));
  for(let i=0;i<12;i++)pine(rnd(Math.round(w*.068)),h,24+rnd(75),'#11112d');
  for(let i=0;i<5;i++){
    const x=sun-35+rnd(57),y=ySun-37-rnd(16);
    box(x-3,y,2,1,'#39305c');box(x-1,y+1,3,1,'#39305c');box(x+2,y,2,1,'#39305c');
  }
}
function drawFerry(){
  const {box,glow,disk}=painter(document.getElementById('ferry').getContext('2d'));
  const ink='#140f32', gold='#ffbb50';
  for(let i=0;i<6;i++)box(6+i*2,29+i,53-i*4,1,i<2?'#fc6a51':ink);
  box(6,28,54,2,ink);box(7,27,51,1,'#ffb160');
  box(12,22,35,6,ink);box(13,22,31,4,'#904765');
  box(22,13,23,12,ink);box(23,15,20,8,'#f28a54');
  for(let j=0;j<4;j++)box(24+j*5,16,3,5,'#fff69e');
  box(19,12,29,3,ink);box(19,12,28,1,gold);
  box(25,6,6,7,ink);box(24,6,8,2,'#e76a5b');box(38,3,1,9,ink);
  box(39,4,8,3,'#ff7958');box(39,7,4,1,'#ffc969');
  box(55,19,1,9,ink);box(54,18,3,3,gold);
  glow(55,19,10,'#ffae49ad');glow(33,18,15,'#ff754880');
  for(let i=0;i<5;i++)box(7+(i%3)*4,35+i,41-i*4,1,['#fff8ce','#7b69a5','#ec817d','#2d255a','#f3988277'][i]);
  for(let i=0;i<3;i++)disk(21-i*6,5-i*2,i+1,'#ebc3dd80');
}
// Seven-column custom display lettering with a stepped enamel shadow.
const letters={
 L:[96,96,96,96,96,96,96,127,127],
 U:[99,99,99,99,99,99,99,127,62],
 M:[99,119,127,127,107,99,99,99,99],
 E:[127,127,96,96,126,96,96,127,127],
 N:[99,115,123,127,111,103,99,99,99],
 F:[127,127,96,96,126,96,96,96,96],
 R:[126,127,99,99,126,124,110,103,99],
 Y:[99,99,99,119,62,28,28,28,28]
};
let d='';
['LUMEN','FERRY'].forEach((word,row)=>[...word].forEach((letter,col)=>{
  letters[letter].forEach((bits,j)=>{
    for(let i=0;i<7;i++)if(bits&(1<<(6-i)))d+='M'+(3+8*col+i)+' '+(1+row*11+j)+'h1v1h-1z';
  });
}));
document.getElementById('title').innerHTML=`<defs><path id="glyphs" d="${d}"/></defs>
  <use href="#glyphs" transform="translate(.7 1.55)" fill="#191338" stroke="#191338" stroke-width="1.2"/>
  <use href="#glyphs" transform="translate(0 1)" fill="#bf5166" stroke="#191338" stroke-width=".6"/>
  <use href="#glyphs" transform="translate(0 .68)" fill="#fa9961"/>
  <use href="#glyphs" fill="#fff0be"/>`;
drawSky();
drawFerry();
new ResizeObserver(drawSky).observe(document.getElementById('sky'));
