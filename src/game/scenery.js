// A tiny pixel painter. One canvas pixel represents a single tile of color,
// with normalized anchors to recompose the nocturnal harbor for narrow displays.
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
  if (!sky.clientWidth || !sky.clientHeight) return;
  const ratio=sky.clientWidth/sky.clientHeight;
  const slim=matchMedia("(max-aspect-ratio:1/1),(max-width:740px)").matches;
  const h=sky.height=slim?464:320;
  const w=sky.width=Math.round(h*ratio);
  const {box,disk,glow,grad}=painter(sky.getContext('2d'));
  const rnd=seeded(w*21+19);
  const sea=Math.floor(h*(slim?.80:.724));
  const tower=Math.round(w*(slim?.80:.823));
  const moon=Math.round(w*(slim?.48:.625));
  const yMoon=sea-(slim?68:88);
  const radius=slim?22:32;
  const base=sea-(slim?29:42);
  const ink='#06111c',pineDeep='#0c2233',ridgeMid='#143245',amberRim='#e6a15c',cream='#fff3c4';

  // Deep navy-teal night sky gradient warming gently near the horizon
  grad(0,sea,slim
    ?['#040b14','#071522','#0b2234','#103146','#184457','#295865','#556a66']
    :['#040b14','#081927','#0d293b','#164052','#285966','#636f68']
  );

  // Faint moonlight atmosphere
  glow(moon,yMoon,132,'#8fd8d830');
  glow(moon,yMoon,86,'#ffd99535');

  // Starfield with crisp cross-shaped glint stars
  for(let i=0;i<w*1.35;i++){
    const x=rnd(w),y=rnd(sea-14),c=['#d8f1f5','#9cc4d4','#ffe2a3','#b7d9e8','#7aa6ba'][rnd(5)];
    box(x,y,1,1,c);
    if(rnd(16)===0){
      box(x-1,y,3,1,c);box(x,y-2,1,5,c);box(x,y,1,1,'#fffbe6');
      glow(x,y,6,'#ffe8b055');
    }
  }
  function meteor(x,y){
    for(let i=0;i<32;i++) box(x+i,y-Math.floor(i*.48),1,1,'rgba(255,226,163,'+(1-i/32)*.85+')');
    box(x-1,y,3,1,cream);box(x,y-1,1,3,cream);
  }
  meteor(w*.47,h*.22);
  meteor(w*.71,h*.11);

  // Nocturnal harvest moon
  glow(moon,yMoon,radius*2.5,'#ffe19c5c');
  disk(moon,yMoon,radius+3,'#ffd68b2e');
  disk(moon,yMoon,radius,'#fff0bc');
  disk(moon+1,yMoon,radius-2,'#ffe4a6');
  disk(moon+3,yMoon-2,radius-4,'#fff7d6');
  for(let i=0;i<42;i++){
    const x=rnd(radius*2)-radius,y=rnd(radius*2)-radius;
    if(x*x+y*y<(radius-4)**2) disk(moon+x,yMoon+y,rnd(3),'#d6ba8458');
  }

  // Drifting night clouds with cool slate underside and amber moonlit rim
  function cloud(x,y,size,depth){
    const c=depth?'#1a394c':'#102636';
    for(let i=0;i<size;i++){
      const height=Math.max(1,Math.floor((Math.sin(i*.15)+2.2)*Math.sin(i*Math.PI/size)*4)+rnd(3));
      box(x+i,y-height,1,height,c);
      box(x+i,y-height,1,1,depth?'#c9a67c':'#4b7382');
    }
    for(let i=0;i<10;i++) box(x+rnd(size+36)-18,y+rnd(8),rnd(size*.44)+2,1,depth?'#3d6172':'#224152');
  }
  cloud(moon-116,yMoon+20,108,1);
  cloud(moon+28,yMoon-12,88,0);
  cloud(w-52,yMoon+30,78,1);
  cloud(w*.14,yMoon+18,96,0);

  // Soft horizon mist ribbons
  for(let i=0;i<90;i++){
    box(rnd(w),sea-rnd(46),rnd(32)+2,1,['#ffd29633','#7ab8c233','#d8a97422'][rnd(3)]);
  }

  // Distant coastal ridges with warm harbor cottage lights
  for(let j=0;j<3;j++){
    for(let x=0;x<w;x++){
      const u=x/w;
      const height=Math.floor((Math.cos(x/41+j*3)+Math.sin(x/14+j)+3)*((3-j)*2.1)*Math.min(1,Math.abs(u-.60)*6+.13))+rnd(3);
      box(x,sea-height,1,height,['#183a4d','#0e2736','#081926'][j]);
      if(j===2&&rnd(8)===0){
        box(x,sea-height-rnd(6),rnd(6)+1,height+2,'#081926');
        box(x+1,sea-rnd(5)-1,1,1,'#ffc66b');
      }
    }
  }

  // Deep navy-teal harbour water
  grad(sea,h,['#214b5c','#133245','#0c2434','#081926','#040d16']);
  for(let i=0;i<w*5.2;i++){
    const y=rnd(h-sea),x=rnd(w),s=3+rnd(10);
    const moonPath=Math.abs(x-moon)<rnd(28+y*.52);
    const beamPath=x<tower&&x>tower-120&&Math.abs(y-18)<rnd(18);
    const c=moonPath
      ?['#ffd38a','#fff2be','#9cc9c7','#e8b16a'][rnd(4)]
      :beamPath
        ?['#ffc86b99','#ffe6a388','#5b8f9c66'][rnd(3)]
        :['#4c8da055','#122f4277','#67f0e41f','#08172488'][rnd(4)];
    if(y<(h-sea)*.94 || !moonPath) box(x,sea+y,s,1,c);
  }

  // Basalt outcrops & shoreline foam
  function rock(x,y,r){
    for(let i=-r;i<=r;i++){
      const d=Math.round(Math.sqrt(r*r-i*i)*.47)+rnd(2);
      box(x+i,y-d,1,d,ink);
      box(x+i,y-d,1,1,i<0?'#597a8c':'#1f3847');
    }
    box(x-r-2,y,r*2+4,1,'#7ba8b8');
    box(x-r+2,y+1,r*2,2,ink);
  }
  for(let i=0;i<9;i++) rock(tower-rnd(74),sea+9+rnd(15),3+rnd(11));

  const coast = tower-(slim?42:66);
  const offset = slim?41:61;
  for(let x=coast;x<w;x++){
    const k=(x-coast)/offset;
    const cliff=base+Math.round(Math.max(0,1-k*1.5)*44)+rnd(2)-Math.max(0,Math.floor((x-tower-20)*.26));
    const low=sea+Math.floor(11+Math.sin(x*.17)*4+(x-coast)*.10);
    box(x,cliff,1,low-cliff,ink);
    if(rnd(3)>0) box(x,cliff,1,Math.min(low-cliff,rnd(18)+4),'#112736');
    box(x,cliff,1,2+rnd(2),ridgeMid);
    if(rnd(2)) box(x,cliff-1,1,1,amberRim);
    if(rnd(4)===0) box(x,low,1,rnd(17),'#05101899');
    if(rnd(5)===0) box(x,low,5,1,'#84b4c2');
  }

  function pine(x,y,size,shade){
    box(x,y-size,2,size,shade);
    for(let i=0;i<size*.88;i++){
      const n=Math.floor(i*.205*(1-(i%6)*.08)+rnd(2));
      box(x-n,y-size+i,n*2+1,1,shade);
      if(rnd(8)===0) box(x-n,y-size+i,1,1,'#4d7384');
    }
  }
  for(let x=tower+18;x<w;x+=5+rnd(7)) pine(x,base+6,21+rnd(42)+Math.floor((x-tower)*.25),pineDeep);
  for(let x=tower+25;x<w;x+=5+rnd(8)) pine(x,base+6,21+rnd(52),ink);
  pine(tower-24,base+9,31,pineDeep);pine(tower-31,base+11,23,ink);

  // Lighthouse with dramatic warm amber beam, red signal bands & keeper's house
  function lighthouse(x,y){
    const height=slim?49:74, top=y-height;
    for(let i=0;i<height;i++){
      const r=6+Math.floor(i/height*6);
      const band=(i<height*.30&&i>height*.11)||(i<height*.73&&i>height*.52);
      box(x-r-1,top+i,r*2+3,1,ink);
      box(x-r,top+i,r*2+1,1,band?'#7d2c36':'#526d7c');
      box(x-r,top+i,r+3,1,band?'#d94f47':'#f0d2a8');
      box(x-r,top+i,2,1,band?'#ff985e':'#fff3c8');
      if(rnd(4)===0) box(x+rnd(6)-5,top+i,2,1,band?'#b5393e':'#cfa37f');
    }
    for(let i=0;i<2;i++){
      box(x-3,top+height*(i?.76:.36),5,8,ink);
      box(x-2,top+height*(i?.76:.36)+1,3,5,'#ffc254');
    }
    box(x-13,top-5,27,5,ink);
    box(x-11,top,23,2,pineDeep);
    box(x-8,top-18,17,13,ink);
    box(x-6,top-17,13,11,'#ff9e4a');
    for(let i=-1;i<2;i++) box(x-5+i*5+4,top-17,3,10,cream);
    box(x-12,top-20,25,3,ink);
    for(let i=0;i<8;i++) box(x-i-1,top-28+i,2*i+3,1,'#8c2e38');
    box(x,top-35,1,9,ink);box(x-1,top-36,3,2,cream);
    box(x-13,top-10,27,1,ink);
    for(let i=-12;i<=12;i+=4) box(x+i,top-10,1,6,ink);

    // Wide sweeping amber beacon beam
    const beamLen=Math.min(185,w*.5);
    for(let n=0;n<beamLen;n++){
      const dh=3+n*.17;
      box(x-n,top-13-dh,1,dh*2,'rgba(255,204,107,'+Math.max(0,(1-n/beamLen)*.48)+')');
    }
    glow(x,top-13,38,'#ffb24ad9');
    glow(x,top-13,70,'#ffaa4244');
    box(x-3,top-16,7,6,'#fffde0');

    // Keeper's cottage
    box(x+7,y-15,35,19,ink);
    box(x+9,y-13,31,16,'#334c5c');
    box(x+9,y-13,14,16,'#e3a97b');
    box(x+32,y-26,4,10,ink);
    for(let i=0;i<12;i++){
      box(x+15-i,y-25+i,19+2*i,1,ink);
      box(x+16-i,y-25+i,18+2*i,1,i<3?'#b54549':'#3d2c36');
    }
    for(let i=0;i<3;i++){
      box(x+12+i*10,y-10,6,8,ink);box(x+13+i*10,y-9,4,6,'#ffc957');
      glow(x+14+i*10,y-7,11,'#ff9e38a8');
    }
    box(x-24,y+3,70,3,ink);
    if(slim){
      box(x-58,y+24,32,3,ink);
      for(const dx of [55,46,37]) box(x-dx,y+26,2,9,ink);
      box(x-58,y+23,29,1,'#b88868');
    }
    for(let i=0;i<9;i++){
      box(x-32-i*3,y+6+i*2,7,3,'#142a38');
      box(x-32-i*3,y+6+i*2,3,1,'#e6ab74');
    }
  }
  lighthouse(tower,base);

  for(let i=0;i<7;i++) rock(w-rnd(Math.round(w*.14)),h-4-rnd(19),6+rnd(24));
  for(let i=0;i<14;i++) rock(rnd(Math.round(w*.21)),h-4-rnd(12),3+rnd(30));
  for(let i=0;i<12;i++) pine(rnd(Math.round(w*.068)),h,24+rnd(75),'#040c14');
  for(let i=0;i<5;i++){
    const x=moon-38+rnd(62),y=yMoon-36-rnd(18);
    box(x-3,y,2,1,'#142c3b');box(x-1,y+1,3,1,'#142c3b');box(x+2,y,2,1,'#142c3b');
  }
}

function drawFerry(){
  const {box,glow,disk}=painter(document.getElementById('ferry').getContext('2d'));
  const ink='#06111c', gold='#ffc45c';
  for(let i=0;i<6;i++) box(6+i*2,29+i,53-i*4,1,i<2?'#e85a48':ink);
  box(6,28,54,2,ink);box(7,27,51,1,'#ffb866');
  box(12,22,35,6,ink);box(13,22,31,4,'#3c5a6b');
  box(22,13,23,12,ink);box(23,15,20,8,'#e68c4c');
  for(let j=0;j<4;j++) box(24+j*5,16,3,5,'#fff5a8');
  box(19,12,29,3,ink);box(19,12,28,1,gold);
  box(25,6,6,7,ink);box(24,6,8,2,'#e25b49');box(38,3,1,9,ink);
  box(39,4,8,3,'#f0744e');box(39,7,4,1,'#ffc969');
  box(55,19,1,9,ink);box(54,18,3,3,gold);
  glow(55,19,11,'#ffae49bf');glow(33,18,16,'#ff8d4888');
  for(let i=0;i<5;i++) box(7+(i%3)*4,35+i,41-i*4,1,['#fff6cc','#4a788a','#e89e6d','#102838','#67f0e444'][i]);
  for(let i=0;i<3;i++) disk(21-i*6,5-i*2,i+1,'#c6dee680');
}

// Seven-column custom pixel display lettering with a stepped enamel shadow.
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
    for(let i=0;i<7;i++) if(bits&(1<<(6-i))) d+='M'+(3+8*col+i)+' '+(1+row*11+j)+'h1v1h-1z';
  });
}));
document.getElementById('title').innerHTML=`<defs><path id="glyphs" d="${d}"/></defs>
  <use href="#glyphs" transform="translate(.75 1.6)" fill="#050d16" stroke="#050d16" stroke-width="1.25"/>
  <use href="#glyphs" transform="translate(0 1.05)" fill="#b34c3a" stroke="#050d16" stroke-width=".6"/>
  <use href="#glyphs" transform="translate(0 .68)" fill="#f5a250"/>
  <use href="#glyphs" fill="#fff2c8"/>`;

drawSky();
drawFerry();
new ResizeObserver(drawSky).observe(document.getElementById('sky'));
