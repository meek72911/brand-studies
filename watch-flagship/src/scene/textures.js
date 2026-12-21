import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function finalizeTexture(canvas, { color = true, repeat = [1, 1], anisotropy = 8 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export const DIAL_PRESETS = {
  midnight: {
    id: 'midnight',
    label: 'Midnight Sunburst',
    code: 'MN',
    base: '#081b33',
    mid: '#153a66',
    edge: '#030a14',
    ink: '#edd0a4',
    subInk: '#b7c7d9',
    track: '#d8b489',
    sunburst: true,
    roughness: 0.24,
    metalness: 0.58,
  },
  obsidian: {
    id: 'obsidian',
    label: 'Obsidian Enamel',
    code: 'OE',
    base: '#0c0e13',
    mid: '#181c24',
    edge: '#040507',
    ink: '#f0d4a8',
    subInk: '#b0b5bf',
    track: '#d6b385',
    sunburst: false,
    roughness: 0.08,
    metalness: 0.12,
  },
  ivory: {
    id: 'ivory',
    label: 'Champagne Ivory',
    code: 'CI',
    base: '#dcd0b8',
    mid: '#f0e7d4',
    edge: '#baa98c',
    ink: '#1a2333',
    subInk: '#495264',
    track: '#3d4149',
    sunburst: true,
    roughness: 0.32,
    metalness: 0.28,
  },
};

export const CASE_PRESETS = {
  rosegold: {
    id: 'rosegold',
    label: '18k Rose Gold',
    code: 'RG',
    color: 0xe3ad88,
    brushedColor: 0xd69f7a,
    swatch: '#d99f79',
    priceDelta: 0,
    weight: '78 g',
  },
  platinum: {
    id: 'platinum',
    label: '950 Platinum',
    code: 'PT',
    color: 0xe6e9ef,
    brushedColor: 0xd4d9e2,
    swatch: '#dfe3ea',
    priceDelta: 5800,
    weight: '104 g',
  },
  titanium: {
    id: 'titanium',
    label: 'Grade 5 Titanium',
    code: 'TI',
    color: 0x878e97,
    brushedColor: 0x767d86,
    swatch: '#7e858e',
    priceDelta: -6600,
    weight: '46 g',
  },
};

export const STRAP_PRESETS = {
  inkblue: {
    id: 'inkblue',
    label: 'Ink Blue Alligator',
    code: 'IB',
    base: '#101d2e',
    groove: '#060c14',
    highlight: '#243a56',
    stitch: '#4e6380',
    swatch: '#16283f',
  },
  espresso: {
    id: 'espresso',
    label: 'Espresso Alligator',
    code: 'ES',
    base: '#2f1c13',
    groove: '#140b07',
    highlight: '#4c3021',
    stitch: '#7d563f',
    swatch: '#3b2419',
  },
  obsidian: {
    id: 'obsidian',
    label: 'Obsidian Matte',
    code: 'OB',
    base: '#15171b',
    groove: '#08090b',
    highlight: '#282c34',
    stitch: '#484d57',
    swatch: '#1b1d22',
  },
};

/**
 * Generates high-resolution diffuse, bump, and roughness PBR textures for the dial plate.
 */
export function createDialTextures(presetKey = 'midnight') {
  const p = DIAL_PRESETS[presetKey] || DIAL_PRESETS.midnight;
  const size = 1024;
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.49;

  const [cCol, ctx] = makeCanvas(size, size);
  const [cBmp, btx] = makeCanvas(size, size);
  const [cRgh, rtx] = makeCanvas(size, size);

  // Base fill
  const rad = ctx.createRadialGradient(cx, cy, size * 0.03, cx, cy, r);
  rad.addColorStop(0, p.mid);
  rad.addColorStop(0.58, p.base);
  rad.addColorStop(1, p.edge);
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, size, size);

  btx.fillStyle = '#808080';
  btx.fillRect(0, 0, size, size);

  const baseRghVal = Math.round(p.roughness * 255);
  rtx.fillStyle = `rgb(${baseRghVal},${baseRghVal},${baseRghVal})`;
  rtx.fillRect(0, 0, size, size);

  // Radial sunburst brushing
  if (p.sunburst) {
    ctx.save();
    btx.save();
    ctx.translate(cx, cy);
    btx.translate(cx, cy);
    const rays = 720;
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * Math.PI * 2;
      const wave =
        0.5 +
        0.3 * Math.sin(i * 1.7) +
        0.2 * Math.cos(i * 4.3);
      const spec = Math.pow(Math.abs(Math.cos(a + 0.72)), 2.6);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r * 1.02, a, a + (Math.PI * 2) / rays);
      ctx.closePath();
      if (p.id === 'ivory') {
        ctx.fillStyle = `rgba(255,250,238,${(spec * 0.22 + wave * 0.04).toFixed(3)})`;
      } else {
        ctx.fillStyle = `rgba(148,196,240,${(spec * 0.24 + wave * 0.05).toFixed(3)})`;
      }
      ctx.fill();

      const gv = Math.round(112 + wave * 34);
      btx.beginPath();
      btx.moveTo(0, 0);
      btx.arc(0, 0, r * 1.02, a, a + (Math.PI * 2) / rays);
      btx.closePath();
      btx.fillStyle = `rgb(${gv},${gv},${gv})`;
      btx.fill();
    }
    ctx.restore();
    btx.restore();

    // Subtle concentric vignette on diffuse to keep edges rich
    const vig = ctx.createRadialGradient(cx, cy, r * 0.48, cx, cy, r);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, p.id === 'ivory' ? 'rgba(92,76,56,0.22)' : 'rgba(2,5,12,0.58)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, size, size);
  }

  // Outer railway minute track
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = p.track;
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.945, 0, Math.PI * 2);
  ctx.stroke();

  ctx.globalAlpha = 0.48;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.892, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const isHour = i % 5 === 0;
    ctx.save();
    ctx.rotate(a);
    ctx.globalAlpha = isHour ? 0.95 : 0.72;
    ctx.strokeStyle = isHour ? p.ink : p.track;
    ctx.lineWidth = isHour ? 3.8 : 2.1;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.944);
    ctx.lineTo(0, isHour ? -r * 0.893 : -r * 0.91);
    ctx.stroke();
    ctx.restore();
  }

  // Geometric Archeval 'A' monogram
  ctx.save();
  ctx.translate(0, -r * 0.485);
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = 3.2;
  ctx.lineJoin = 'round';
  ctx.globalAlpha = 0.98;
  ctx.beginPath();
  ctx.moveTo(-22, 16);
  ctx.lineTo(-7, -18);
  ctx.lineTo(8, 16);
  ctx.moveTo(-8, 16);
  ctx.lineTo(7, -18);
  ctx.lineTo(22, 16);
  ctx.moveTo(0, -23);
  ctx.lineTo(0, 12);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.lineWidth = 1.6;
  ctx.globalAlpha = 0.52;
  ctx.stroke();
  ctx.restore();

  // Brand typography
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = p.ink;
  ctx.globalAlpha = 0.98;
  ctx.font = '400 38px "Bodoni Moda", Georgia, serif';
  ctx.fillText('A R C H E V A L', 0, -r * 0.34);

  ctx.fillStyle = p.subInk;
  ctx.globalAlpha = 0.88;
  ctx.font = '400 18px "DM Sans", sans-serif';
  ctx.fillText('G E N È V E', 0, -r * 0.258);

  ctx.globalAlpha = 0.62;
  ctx.font = '400 13px "DM Sans", sans-serif';
  ctx.fillText('M E R I D I A N  ·  N º  0 1', 0, -r * 0.195);

  ctx.globalAlpha = 0.78;
  ctx.font = '400 13px "DM Sans", sans-serif';
  ctx.fillText('S W I S S', -58, r * 0.848);
  ctx.fillText('M A D E', 58, r * 0.848);

  // Recessed 24-hour subdial at 6 o'clock
  const subY = r * 0.39;
  const subR = r * 0.285;
  ctx.save();
  ctx.translate(0, subY);

  // Bump depression for subdial
  btx.save();
  btx.translate(cx, cy + subY);
  btx.fillStyle = '#383838';
  btx.beginPath();
  btx.arc(0, 0, subR * 1.02, 0, Math.PI * 2);
  btx.fill();
  btx.restore();

  // Outer brass chapter track
  ctx.fillStyle = p.id === 'ivory' ? '#232833' : '#061221';
  ctx.beginPath();
  ctx.arc(0, 0, subR, 0, Math.PI * 2);
  ctx.fill();

  // Inner day/night hemisphere disc
  const innerR = subR * 0.72;
  // Upper brushed brass daylight arc
  const goldG = ctx.createLinearGradient(-innerR, -innerR, innerR, 0);
  goldG.addColorStop(0, '#c8955c');
  goldG.addColorStop(0.5, '#f2d39b');
  goldG.addColorStop(1, '#bd874e');
  ctx.fillStyle = goldG;
  ctx.beginPath();
  ctx.arc(0, 0, innerR, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill();

  // Sun rays in upper hemisphere
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, innerR, Math.PI, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = 'rgba(72,44,18,0.42)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 16; i++) {
    const a = Math.PI + (i / 15) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * innerR, Math.sin(a) * innerR);
    ctx.stroke();
  }
  ctx.fillStyle = '#7c4f24';
  ctx.beginPath();
  ctx.arc(0, -innerR * 0.36, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Lower midnight night hemisphere
  ctx.fillStyle = '#071425';
  ctx.beginPath();
  ctx.arc(0, 0, innerR, 0, Math.PI);
  ctx.closePath();
  ctx.fill();

  // Crescent moon & stars
  ctx.fillStyle = '#f2d39b';
  ctx.beginPath();
  ctx.arc(0, innerR * 0.42, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#071425';
  ctx.beginPath();
  ctx.arc(6, innerR * 0.38, 11.5, 0, Math.PI * 2);
  ctx.fill();

  const stars = [[-36, 20, 2.2], [-22, 42, 1.7], [32, 24, 2.3], [44, 14, 1.5], [20, 48, 1.8], [-44, 34, 1.4]];
  ctx.fillStyle = '#ffe5b4';
  for (const [sx, sy, sr] of stars) {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Horizon divider
  ctx.strokeStyle = '#e5bd88';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-innerR, 0);
  ctx.lineTo(innerR, 0);
  ctx.stroke();

  // 24-hour chapter ring numerals
  ctx.fillStyle = '#ebd0a5';
  ctx.font = '400 17px "DM Sans", sans-serif';
  for (let h = 2; h <= 24; h += 2) {
    const a = (h / 24) * Math.PI * 2 - Math.PI / 2;
    const tr = subR * 0.86;
    ctx.save();
    ctx.translate(Math.cos(a) * tr, Math.sin(a) * tr);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(String(h), 0, 0);
    ctx.restore();
  }

  // Outer fine gold ring
  ctx.strokeStyle = '#d7ab76';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, subR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
  ctx.restore();

  return {
    map: finalizeTexture(cCol, { color: true, repeat: [1, 1] }),
    bumpMap: finalizeTexture(cBmp, { color: false, repeat: [1, 1] }),
    roughnessMap: finalizeTexture(cRgh, { color: false, repeat: [1, 1] }),
  };
}

/**
 * Generates procedural alligator leather PBR textures.
 */
export function createStrapTextures(presetKey = 'inkblue') {
  const p = STRAP_PRESETS[presetKey] || STRAP_PRESETS.inkblue;
  const w = 512;
  const h = 512;
  const [cCol, ctx] = makeCanvas(w, h);
  const [cBmp, btx] = makeCanvas(w, h);

  ctx.fillStyle = p.groove;
  ctx.fillRect(0, 0, w, h);
  btx.fillStyle = '#141414';
  btx.fillRect(0, 0, w, h);

  // Alligator belly tile grid (deterministic pseudo-random)
  const rows = 9;
  const rowH = h / rows;
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let r = 0; r < rows; r++) {
    const y0 = r * rowH;
    const cols = 5;
    let x = 0;
    const widths = [0.16, 0.22, 0.24, 0.22, 0.16].map(f => f * w);
    for (let c = 0; c < cols; c++) {
      const cw = widths[c];
      const pad = 4 + rand() * 3.5;
      const rx = 6 + rand() * 6;
      const x0 = x + pad;
      const wy = y0 + pad * 0.9;
      const tw = cw - pad * 2;
      const th = rowH - pad * 1.8;

      const g = ctx.createLinearGradient(x0, wy, x0 + tw, wy + th);
      g.addColorStop(0, p.highlight);
      g.addColorStop(0.55, p.base);
      g.addColorStop(1, p.groove);

      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(x0, wy, tw, th, rx);
      ctx.fill();

      const bg = btx.createRadialGradient(
        x0 + tw / 2,
        wy + th / 2,
        Math.min(tw, th) * 0.1,
        x0 + tw / 2,
        wy + th / 2,
        Math.max(tw, th) * 0.65
      );
      bg.addColorStop(0, '#ededed');
      bg.addColorStop(0.8, '#9b9b9b');
      bg.addColorStop(1, '#262626');
      btx.fillStyle = bg;
      btx.beginPath();
      btx.roundRect(x0, wy, tw, th, rx);
      btx.fill();

      x += cw;
    }
  }

  // Subtle fine leather grain noise
  for (let i = 0; i < 4500; i++) {
    const nx = rand() * w;
    const ny = rand() * h;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(nx, ny, 2, 2);
  }

  // Saddle stitching along left/right edges
  ctx.strokeStyle = p.stitch;
  ctx.lineWidth = 4.5;
  ctx.setLineDash([16, 12]);
  ctx.beginPath();
  ctx.moveTo(34, 0);
  ctx.lineTo(34, h);
  ctx.moveTo(w - 34, 0);
  ctx.lineTo(w - 34, h);
  ctx.stroke();

  return {
    map: finalizeTexture(cCol, { color: true, repeat: [1, 1.8] }),
    bumpMap: finalizeTexture(cBmp, { color: false, repeat: [1, 1.8] }),
  };
}

/**
 * Generates Côtes de Genève (Geneva Stripes) metallic brushing texture for Calibre AR-01 bridges.
 */
export function createGenevaStripeTexture() {
  const size = 512;
  const [cCol, ctx] = makeCanvas(size, size);
  const [cBmp, btx] = makeCanvas(size, size);

  const stripes = 8;
  const sw = size / stripes;

  for (let i = 0; i < stripes; i++) {
    const x0 = i * sw;
    const g = ctx.createLinearGradient(x0, 0, x0 + sw, 0);
    g.addColorStop(0, '#9fa6b0');
    g.addColorStop(0.18, '#e3e7ed');
    g.addColorStop(0.5, '#c4cbd4');
    g.addColorStop(0.84, '#f0f3f7');
    g.addColorStop(1, '#8b929d');
    ctx.fillStyle = g;
    ctx.fillRect(x0, 0, sw, size);

    // Subtle arched brushing marks inside each stripe
    btx.fillStyle = '#909090';
    btx.fillRect(x0, 0, sw, size);
    for (let y = 0; y < size; y += 6) {
      btx.strokeStyle = y % 12 === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(60,60,60,0.24)';
      btx.lineWidth = 2;
      btx.beginPath();
      btx.arc(x0 + sw * 0.5, y + sw * 0.7, sw * 0.75, Math.PI * 1.15, Math.PI * 1.85);
      btx.stroke();
    }
    // Crisp groove between stripes
    ctx.fillStyle = 'rgba(40,45,54,0.38)';
    ctx.fillRect(x0, 0, 1.5, size);
    btx.fillStyle = '#303030';
    btx.fillRect(x0, 0, 2, size);
  }

  return {
    map: finalizeTexture(cCol, { color: true }),
    bumpMap: finalizeTexture(cBmp, { color: false }),
  };
}

/**
 * Generates overlapping engine-turned Perlage texture for mainplate recesses.
 */
export function createPerlageTexture() {
  const size = 512;
  const [cCol, ctx] = makeCanvas(size, size);
  const [cBmp, btx] = makeCanvas(size, size);
  ctx.fillStyle = '#b4bac2';
  ctx.fillRect(0, 0, size, size);
  btx.fillStyle = '#707070';
  btx.fillRect(0, 0, size, size);

  const step = 36;
  for (let y = -step; y < size + step; y += step * 0.65) {
    const off = (Math.round(y / (step * 0.65)) % 2) * (step * 0.5);
    for (let x = -step; x < size + step; x += step) {
      const cx = x + off;
      const g = ctx.createRadialGradient(cx, y, 2, cx, y, step * 0.62);
      g.addColorStop(0, '#edf0f5');
      g.addColorStop(0.55, '#a8b0ba');
      g.addColorStop(0.82, '#e2e6ec');
      g.addColorStop(1, 'rgba(130,136,146,0.2)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, y, step * 0.62, 0, Math.PI * 2);
      ctx.fill();

      btx.strokeStyle = 'rgba(255,255,255,0.45)';
      btx.lineWidth = 1.6;
      btx.beginPath();
      btx.arc(cx, y, step * 0.35, 0, Math.PI * 2);
      btx.stroke();
    }
  }

  return {
    map: finalizeTexture(cCol, { color: true }),
    bumpMap: finalizeTexture(cBmp, { color: false }),
  };
}

/**
 * Generates engraved caseback bezel lettering as transparent overlay.
 */
export function createCasebackEngravingTexture() {
  const size = 1024;
  const [c, ctx] = makeCanvas(size, size);
  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.fillStyle = '#2d1c12';
  ctx.font = '700 28px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const drawArcText = (text, radius, startAngle, step) => {
    for (let i = 0; i < text.length; i++) {
      const a = startAngle + i * step;
      ctx.save();
      ctx.rotate(a);
      ctx.fillText(text[i], 0, -radius);
      ctx.restore();
    }
  };

  drawArcText('ARCHEVAL · GENÈVE · MERIDIAN Nº 01', 428, -1.06, 0.064);
  drawArcText('38MM · CAL. AR-01 · 28,800 VPH · SWISS MADE', 428, 1.88, 0.058);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
