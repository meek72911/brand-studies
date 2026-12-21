// All flowers and sprigs are drawn locally. A repeatable seed fixes the individual petal shapes.
const Garden = (() => {
  const tau = 2 * Math.PI;
  const varieties = {
    poppy: {name:'Poppy',size:1.12,petals:5,width:78,ring:2,colours:['#5b180e','#b11512','#e52912','#fc4b2b','#ffa074'],heart:'#27180f'},
    cosmos: {name:'Cosmos',size:1,petals:8,width:39,ring:1,colours:['#7b1438','#bf214d','#ed6893','#faafbf','#fff2e6'],heart:'#8a4b0b'},
    cornflower: {name:'Cornflower',size:.78,petals:13,width:23,ring:2,colours:['#130d51','#292996','#4559b8','#6785d9','#becff5'],heart:'#201238'},
    chamomile: {name:'Chamomile',size:.7,petals:17,width:13,ring:1,colours:['#ac861b','#dac99a','#fffbe8','#fffef6','#fffdf6'],heart:'#ad5905'}
  };
  function seed(n) {
    return () => ((n = Math.imul(1664525,n) + 1013904223 >>> 0) / 4294967296);
  }
  function line(c, d, colour, width) {
    c.strokeStyle = colour;
    c.lineWidth = width;
    c.stroke(new Path2D(d));
  }
  function dot(c,x,y,r,col) {
    c.fillStyle = col;
    c.beginPath(); c.arc(x,y,r,0,tau); c.fill();
  }
  function petal(c,v,random,type) {
    const w = v.width * (.9 + random() * .17);
    const path = new Path2D();
    path.moveTo(0,0);
    path.bezierCurveTo(-w*.58,-13,-w*1.23,-67,-w*.9,-86);
    const teeth = type === 'cornflower' ? 5 : type === 'poppy' ? 22 : 8;
    for (let i=0;i<teeth;i++) {
      const x = (i+1)/teeth * 1.8 - .9;
      const y = -102 + 19*x*x + (type === 'cornflower' ? 12 : 4)*random();
      const offset = type === 'cornflower' ? 27 : type === 'cosmos' ? 6 : 2;
      path.quadraticCurveTo((x-.9/teeth)*w, y+offset, x*w,y);
    }
    path.bezierCurveTo(w*1.25,-57,w*.4,-10,0,0);
    const g = c.createLinearGradient(-10,0,9,-103);
    [0,.2,.47,.85,1].forEach((stop,k)=>g.addColorStop(stop,v.colours[k]));
    c.fillStyle=g;
    c.fill(path);
    c.strokeStyle='rgba(90,35,12,.18)';
    c.lineWidth=.45;
    c.stroke(path);
    c.save();
    c.clip(path);
    for(let i=0;i<75;i++){
      const x = (2*random()-1)*w;
      const curve = (random()-.5)*w*.34;
      c.beginPath(); c.moveTo(x*.06,-3);
      c.bezierCurveTo(x*.48+curve,-22,x*1.1+curve,-69,x*1.1,-108);
      c.strokeStyle = random()>.55 ? 'rgba(88,12,26,.085)' : 'rgba(255,255,225,.17)';
      c.lineWidth = .15+random()*.7;
      c.stroke();
    }
    for(let i=0;i<135;i++) dot(c,(random()*2-1)*w,-random()*100,.16+random()*.5,'rgba(75,18,7,.105)');
    c.restore();
  }
  const cache = new Map();
  function sprite(type,variant) {
    const key=type+variant;
    if (cache.has(key)) return cache.get(key);
    const v=varieties[type];
    const r=seed(78329+variant*763);
    const sheet=document.createElement('canvas');
    sheet.width=sheet.height=560;
    const c=sheet.getContext('2d');
    c.translate(280,280);c.scale(2,2);
    for (let ring=0;ring<v.ring;ring++) {
      for(let i=0;i<v.petals;i++){
        c.save();
        c.rotate((i+ring*.55)*tau/v.petals + (r()-.5)*.16);
        const scale=(1-ring*(type==='cornflower' ? .36 : .21))*(.92+r()*.12);
        c.scale(scale,scale);
        petal(c,v,r,type);
        c.restore();
      }
    }
    const dark=type==='poppy'||type==='cornflower';
    const radius=type==='chamomile'?34:type==='cornflower'?26:22;
    dot(c,0,0,radius,v.heart);
    for(let i=0;i<160;i++) {
      const a=r()*tau, x=Math.cos(a), y=Math.sin(a), len=radius*(.7+r()*(dark?.95:.5));
      c.beginPath();c.moveTo(x*radius*.35,y*radius*.35);c.lineTo(x*len,y*len);
      c.strokeStyle=dark?'#2a1625':'#be6114';c.lineWidth=.8;c.stroke();
      dot(c,x*len,y*len,r()*1.4+.6,dark ? (r()>.8?'#cd9457':'#2b1922') : (r()>.65?'#fff095':'#f4a809'));
    }
    for(let i=0;i<360;i++) {
      const a=r()*tau,len=Math.sqrt(r())*radius*.95;
      dot(c,Math.cos(a)*len,Math.sin(a)*len,.4+r()*1.25,dark ? (r()>.7?'#824633':'#141522') : (r()>.5?'#ffe269':'#e87c04'));
    }
    if (type==='poppy') {
      dot(c,0,0,13,'#6c672b');
      for(let i=0;i<14;i++){
        c.rotate(tau/14);line(c,'M0 1L0 12','#d8ad64',1);
      }
    }
    cache.set(key,sheet);
    return sheet;
  }
  function flower(c,type,x,y,r,angle=0,aspect=1,variant=0) {
    c.save();c.translate(x,y);c.rotate(angle);c.scale(1,aspect);
    c.drawImage(sprite(type,variant%2),-r*1.4,-r*1.4,r*2.8,r*2.8);
    c.restore();
  }
  function leaf(c,x,y,length,angle,shade=0) {
    c.save();
    c.translate(x,y);c.rotate(angle);c.scale(length/100,length/100);
    const tints=[['#303f28','#678345'],['#435431','#929b58'],['#244330','#577051']];
    const [a,b]=tints[shade%3];
    const shape=new Path2D('M0 0 C-23 -27 -16 -54 15 -100 C10 -53 38 -34 0 0');
    const g=c.createLinearGradient(-10,-60,19,-50);
    g.addColorStop(0,b);g.addColorStop(.45,a);g.addColorStop(.52,b);g.addColorStop(1,a);
    c.fillStyle=g;c.fill(shape);
    line(c,'M0 0 Q1 -50 15 -100','#b4ad76',.65);
    c.clip(shape);
    for(let i=0;i<11;i++){
      const y=-8-i*7;
      line(c,'M0 '+y+' l22 -20 M6 '+y+' l-23 -29','rgba(245,228,156,.4)',.5);
    }
    c.restore();
  }
  function sprig(c,x,y,length,angle,variant=0){
    c.save();
    c.translate(x,y);c.rotate(angle);c.scale(length/300,length/300);
    line(c,'M0 0 Q-45 -140 0 -295','#49532e',3.2);
    for(let i=0;i<12;i++){
      const t=(i+1)/13;
      leaf(c,-90*t*(1-t),-292*t,95-i*4,(i%2===0?-1:1)*(1.1-t*.62),i+variant);
    }
    leaf(c,-2,-286,64,.14,variant);
    c.restore();
  }
  function stem(c,x,y,baseX,baseY,w,bend) {
    const h=baseY-y;
    const p=new Path2D();
    p.moveTo(baseX,baseY);p.quadraticCurveTo((baseX+x)*.5+bend,y+h*.54,x,y);
    c.lineWidth=w;c.strokeStyle='#3a522b';c.stroke(p);
    c.lineWidth=w*.26;c.strokeStyle='#96a159';c.stroke(p);
  }
  function border() {
    const canvas=document.querySelector('#border');
    const rect=canvas.getBoundingClientRect();
    const w=Math.round(rect.width),h=Math.round(rect.height);
    const density=Math.min(devicePixelRatio,2);
    canvas.width=w*density;canvas.height=h*density;
    const c=canvas.getContext('2d');
    c.scale(density,density);
    const small=w<730;
    const unit=small? Math.min(w/550,.98) : Math.min(w/1330,h/650);
    for(let side=0;side<2;side++){
      c.save();
      c.translate(side?w:0,h);
      c.scale(side?-unit:unit,unit);
      const high=small?255:h/unit;
      const dy=high/700;
      const left=side===0;
      const stems=small ? [
        [20,212,86,left?'cosmos':'poppy'],[132,134,74,left?'poppy':'cosmos'],
        [83,58,53,'chamomile'],[212,68,52,'cornflower'],[33,62,62,'cornflower']
      ] : [
        [32,626,118,left?'cosmos':'cornflower'],[211,560,62,'chamomile'],
        [112,434,128,left?'poppy':'cosmos'],[289,358,75,left?'cornflower':'poppy'],
        [52,269,76,left?'cornflower':'chamomile'],[183,184,113,left?'cosmos':'poppy'],
        [308,89,67,left?'chamomile':'cornflower'],[19,58,117,left?'poppy':'cosmos']
      ];
      const sprigs=small ? [[0,-20,264,.29],[110,-46,212,.58],[98,-40,176,1.24]] :
        [[5,62,466,.13],[2,433,285,.93],[31,180,386,.45],[142,148,208,.92],[0,-10,332,.76],[21,-28,349,1.26],[142,-54,257,1.05],[5,196,276,-.04]];
      for(const [x,y,l,a] of sprigs) sprig(c,x,-y*(small?1:dy),l,a,side);
      for (const [x,y,r] of stems) stem(c,x,-y*(small?1:dy),18,44,6,r*.67);
      for (const [i,[x,y,r,type]] of stems.entries()) {
        flower(c,type,x,-y*(small?1:dy),r,side*.7+i*1.86,.88+(i%3)*.055,i+side);
      }
      c.restore();
    }
  }
  return {varieties,flower,sprig,stem,leaf,border};
})();
