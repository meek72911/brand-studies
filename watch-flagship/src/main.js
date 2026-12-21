import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createStudioEnvironment } from './scene/studioEnv.js';
import { buildWatchModel } from './scene/watchModel.js';
import { CASE_PRESETS, DIAL_PRESETS, STRAP_PRESETS } from './scene/textures.js';
import { createTickEngine } from './audio/tickEngine.js';

gsap.registerPlugin(ScrollTrigger);

const $ = sel => document.querySelector(sel);
const $$ = sel => [...document.querySelectorAll(sel)];
const byId = id => document.getElementById(id);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const isDesktop = () => window.innerWidth >= 960;

/* -------------------------------------------------------------------------- */
/*  HEADER SCROLL STATE                                                       */
/* -------------------------------------------------------------------------- */
const header = byId('site-header');
window.addEventListener('scroll', () => {
  header?.classList.toggle('is-scrolled', window.scrollY > 40);
}, { passive: true });

/* -------------------------------------------------------------------------- */
/*  CONFIGURATOR STATE                                                        */
/* -------------------------------------------------------------------------- */
const BASE_PRICE = 38400;
const cfgState = {
  case: 'rosegold',
  dial: 'midnight',
  strap: 'inkblue',
};

function currentRef() {
  return `AR-01-${CASE_PRESETS[cfgState.case].code}-${DIAL_PRESETS[cfgState.dial].code}-${STRAP_PRESETS[cfgState.strap].code}`;
}

function currentPrice() {
  const chf = BASE_PRICE + CASE_PRESETS[cfgState.case].priceDelta;
  return `CHF ${chf.toLocaleString('en-US')}`;
}

let watchAPI = null;

function syncConfigUI() {
  const c = CASE_PRESETS[cfgState.case];
  const d = DIAL_PRESETS[cfgState.dial];
  const s = STRAP_PRESETS[cfgState.strap];
  const ref = currentRef();
  const price = currentPrice();

  byId('lbl-case').textContent = c.label;
  byId('lbl-dial').textContent = d.label;
  byId('lbl-strap').textContent = s.label;
  byId('cfg-ref').textContent = ref;
  byId('cfg-price').textContent = price;
  byId('cfg-weight').textContent = c.weight;
  byId('inq-ref').textContent = ref;
  byId('inq-price').textContent = price;

  byId('spec-case').textContent = c.label + (cfgState.case === 'rosegold' ? ' (5N)' : '');
  byId('spec-dial').textContent = `${d.label}, applied batons`;
  byId('spec-strap').textContent = `${s.label}, pin buckle`;

  $$('[data-opt-case]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.optCase === cfgState.case)));
  $$('[data-opt-dial]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.optDial === cfgState.dial)));
  $$('[data-opt-strap]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.optStrap === cfgState.strap)));

  byId('cfg-announce').textContent = `Updated configuration: ${ref}, ${price}`;
}

$$('[data-opt-case]').forEach(btn => {
  btn.addEventListener('click', () => {
    cfgState.case = btn.dataset.optCase;
    watchAPI?.setCase(cfgState.case);
    syncConfigUI();
  });
});
$$('[data-opt-dial]').forEach(btn => {
  btn.addEventListener('click', () => {
    cfgState.dial = btn.dataset.optDial;
    watchAPI?.setDial(cfgState.dial);
    syncConfigUI();
  });
});
$$('[data-opt-strap]').forEach(btn => {
  btn.addEventListener('click', () => {
    cfgState.strap = btn.dataset.optStrap;
    watchAPI?.setStrap(cfgState.strap);
    syncConfigUI();
  });
});

/* -------------------------------------------------------------------------- */
/*  WORLD-TIME DUAL-TIME ENGINE (Syncs directly with 3D Watch Hands!)         */
/* -------------------------------------------------------------------------- */
const ZONES = [
  { name: 'London', tz: 'Europe/London', note: 'Home reference' },
  { name: 'New York', tz: 'America/New_York', note: 'North America' },
  { name: 'Mumbai', tz: 'Asia/Kolkata', note: 'India Standard' },
  { name: 'Tokyo', tz: 'Asia/Tokyo', note: 'Japan Standard' },
];

const zoneFmt = ZONES.map(z => ({
  ...z,
  time: new Intl.DateTimeFormat('en-GB', { timeZone: z.tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
  ymd: new Intl.DateTimeFormat('en-CA', { timeZone: z.tz, year: 'numeric', month: '2-digit', day: '2-digit' }),
  date: new Intl.DateTimeFormat('en-GB', { timeZone: z.tz, weekday: 'short', day: 'numeric', month: 'short' }),
  shortTz: new Intl.DateTimeFormat('en-GB', { timeZone: z.tz, timeZoneName: 'short' }),
}));

function getTzOffsetMin(tz, date) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'longOffset' }).formatToParts(date);
  const val = parts.find(p => p.type === 'timeZoneName')?.value || 'GMT';
  if (val === 'GMT' || val === 'UTC') return 0;
  const m = val.match(/GMT([+-])(\d{1,2})(?::?(\d{2}))?/);
  if (!m) return 0;
  return (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] || 0));
}

function isZoneDST(tz, date) {
  const y = date.getUTCFullYear();
  const jan = getTzOffsetMin(tz, new Date(Date.UTC(y, 0, 15)));
  const jul = getTzOffsetMin(tz, new Date(Date.UTC(y, 6, 15)));
  if (jan === jul) return false;
  return getTzOffsetMin(tz, date) === Math.max(jan, jul);
}

function dayDiff(refYmd, targetYmd) {
  const a = Date.UTC(...refYmd.split('-').map((n, i) => (i === 1 ? Number(n) - 1 : Number(n))));
  const b = Date.UTC(...targetYmd.split('-').map((n, i) => (i === 1 ? Number(n) - 1 : Number(n))));
  return Math.round((b - a) / 86400000);
}

let selectedZone = 0;
let fixedTime = null;
const wtSlider = byId('wt-offset');
const wtPauseBtn = byId('wt-pause');
const wtZonesWrap = byId('wt-zones');

const zoneRows = zoneFmt.map((z, i) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'zone-row';
  btn.setAttribute('aria-pressed', String(i === 0));
  btn.innerHTML = `
    <div>
      <div class="zone-head">
        <span class="zone-name">${z.name}</span>
        <span class="zone-badge zone-phase">Day</span>
        <span class="zone-badge is-dst zone-dst" hidden>DST</span>
        <span class="zone-badge zone-roll" hidden></span>
      </div>
      <div class="zone-date"></div>
    </div>
    <span class="zone-time">—</span>
    <span class="zone-bar" aria-hidden="true"><span class="zone-bar-cursor"></span></span>
  `;
  btn.addEventListener('click', () => {
    selectedZone = i;
    updateWorldTime();
  });
  wtZonesWrap.appendChild(btn);
  return btn;
});

function currentClockDate() {
  const offset = Number(wtSlider.value);
  return new Date((fixedTime ?? Date.now()) + offset * 60000);
}

function updateWorldTime() {
  const offset = Number(wtSlider.value);
  const date = currentClockDate();
  const refYmd = zoneFmt[0].ymd.format(date);

  zoneFmt.forEach((z, i) => {
    const tStr = z.time.format(date);
    const ymd = z.ymd.format(date);
    const hrs = Number(tStr.slice(0, 2));
    const mins = Number(tStr.slice(3, 5));
    const totalPct = ((hrs * 60 + mins) / 1440) * 100;
    const isDay = hrs >= 6 && hrs < 18;
    const dst = isZoneDST(z.tz, date);
    const roll = dayDiff(refYmd, ymd);

    const row = zoneRows[i];
    row.setAttribute('aria-pressed', String(i === selectedZone));
    row.querySelector('.zone-time').textContent = tStr;
    row.querySelector('.zone-date').textContent = `${z.date.format(date)} · ${z.note}`;
    row.querySelector('.zone-phase').textContent = isDay ? 'Day' : 'Night';
    row.querySelector('.zone-dst').hidden = !dst;
    const rollEl = row.querySelector('.zone-roll');
    if (i === 0 || roll === 0) {
      rollEl.hidden = true;
    } else {
      rollEl.hidden = false;
      rollEl.textContent = roll > 0 ? `+${roll}d` : `${roll}d`;
    }
    row.querySelector('.zone-bar-cursor').style.left = `${totalPct.toFixed(2)}%`;

    if (i === selectedZone) {
      const tzLabel = z.shortTz.formatToParts(date).find(p => p.type === 'timeZoneName')?.value || '';
      byId('wt-city').textContent = z.name;
      byId('wt-clock').textContent = tStr;
      byId('wt-secs').textContent = `:${String(date.getSeconds()).padStart(2, '0')}`;
      byId('wt-meta').textContent = `${tzLabel}${dst ? ' (DST)' : ''} · ${i === 0 ? 'Home reference' : roll === 0 ? 'Same day' : roll > 0 ? `+${roll} day` : `${roll} day`}`;
    }
  });

  if (!offset) {
    byId('wt-shift').textContent = fixedTime ? 'Paused' : 'Now';
  } else {
    const h = Math.floor(offset / 60);
    const m = offset % 60;
    byId('wt-shift').textContent = m ? `+${h} h ${m} m` : `+${h} h`;
  }

  wtPauseBtn.classList.toggle('is-stopped', fixedTime !== null);
  wtPauseBtn.textContent = fixedTime !== null ? 'Resume' : offset ? 'Preview' : 'Live';
}

wtSlider.addEventListener('input', updateWorldTime);
wtPauseBtn.addEventListener('click', () => {
  fixedTime = fixedTime === null ? Date.now() : null;
  updateWorldTime();
});
$$('[data-wt-step]').forEach(btn => {
  btn.addEventListener('click', () => {
    const next = Math.max(0, Math.min(1440, Number(wtSlider.value) + Number(btn.dataset.wtStep)));
    wtSlider.value = String(next);
    updateWorldTime();
  });
});
byId('wt-reset').addEventListener('click', () => {
  fixedTime = null;
  wtSlider.value = '0';
  updateWorldTime();
});

updateWorldTime();
window.setInterval(updateWorldTime, 1000);

/* -------------------------------------------------------------------------- */
/*  AUDIO MECHANICAL TICK ENGINE                                              */
/* -------------------------------------------------------------------------- */
const tickEngine = createTickEngine();
const soundBtn = byId('sound-toggle');
soundBtn.addEventListener('click', () => {
  const on = tickEngine.toggle();
  soundBtn.setAttribute('aria-pressed', String(on));
});

/* -------------------------------------------------------------------------- */
/*  ESCAPEMENT OSCILLOSCOPE CANVAS                                            */
/* -------------------------------------------------------------------------- */
const escCanvas = byId('escapement-canvas');
const escCtx = escCanvas?.getContext('2d');
function drawEscapement(t) {
  if (!escCtx) return;
  const w = escCanvas.width;
  const h = escCanvas.height;
  escCtx.clearRect(0, 0, w, h);

  // Subtle centerline
  escCtx.strokeStyle = 'rgba(226,180,133,0.16)';
  escCtx.lineWidth = 1;
  escCtx.beginPath();
  escCtx.moveTo(0, h / 2);
  escCtx.lineTo(w, h / 2);
  escCtx.stroke();

  // 4 Hz damped balance waveform
  escCtx.strokeStyle = '#e2b485';
  escCtx.lineWidth = 1.6;
  escCtx.beginPath();
  for (let x = 0; x <= w; x += 2) {
    const u = x / w;
    const phase = (u * 4.5 - t * 2.0) * Math.PI * 2;
    const beatPulse = Math.pow(Math.abs(Math.sin(phase * 0.5)), 14);
    const carrier = Math.sin(phase * 6) * beatPulse;
    const y = h / 2 - carrier * (h * 0.36) - Math.sin(phase) * 4;
    if (x === 0) escCtx.moveTo(x, y);
    else escCtx.lineTo(x, y);
  }
  escCtx.stroke();
}

/* -------------------------------------------------------------------------- */
/*  OPTICAL 4.5× WATCHMAKER'S LOUPE GALLERY                                   */
/* -------------------------------------------------------------------------- */
const PLATES = [
  {
    code: 'PLATE 01 / 04',
    src: './assets/macro-dial.webp',
    alt: 'Extreme macro view of the Archeval Meridian Nº 01 midnight sunburst dial and 24-hour day-night subdial',
    tag: 'Dial Architecture',
    title: 'Midnight Sunburst & 24-Hour Day / Night',
    copy: 'Each brass blank receives 720 radial brushing strokes from the central pinion outward, galvanic navy lacquer, applied 18k rose-gold batons with subtle luminous dots, and a recessed brushed-brass hemisphere marking London daylight hours.',
    specs: [
      ['Optic', '120 mm Macro · f/11'],
      ['Surface', 'Galvanic Navy Sunburst'],
    ],
  },
  {
    code: 'PLATE 02 / 04',
    src: './assets/macro-caseback.webp',
    alt: 'Sapphire exhibition caseback revealing Calibre AR-01 mechanical movement with Geneva stripes, blued screws, and skeleton rotor',
    tag: 'Calibre AR-01',
    title: 'Geneva Stripes, Ruby Chatons & Skeleton Rotor',
    copy: 'Viewed through flat rear sapphire, the in-house automatic movement pairs wave-brushed rhodium bridges with heat-blued slotted screws, six synthetic rubies seated in gold chatons, and a 22k solid rose-gold oscillating weight.',
    specs: [
      ['Regulation', '6 Positions · 31 Days'],
      ['Finishing', 'Côtes de Genève · Perlage'],
    ],
  },
  {
    code: 'PLATE 03 / 04',
    src: './assets/macro-crown.webp',
    alt: 'Side profile macro showing the brushed stepped rose gold midcase, chamfered lug, and engraved fluted winding crown',
    tag: 'Casework & Profile',
    title: '8.4 mm Stepped Flank & Fluted Monogram Crown',
    copy: 'Alternating satin-brushed flanks and mirror-polished bevels slim the visual profile dramatically. Each crown is milled with 24 sharp flutes and capped with the recessed geometric Archeval monogram.',
    specs: [
      ['Profile', '8.4 mm Total Height'],
      ['Crown', 'Push-pull · Engraved Cap'],
    ],
  },
  {
    code: 'PLATE 04 / 04',
    src: './assets/macro-wrist.webp',
    alt: 'Archeval Meridian Nº 01 worn on the wrist under a tailored charcoal cashmere cuff beside a Geneva watchmaker desk',
    tag: 'Proportions in Light',
    title: 'Tailored to 38 mm on the Wrist',
    copy: 'Curved lug horns drop 45.2 mm tip-to-tip so the Meridian slips effortlessly beneath a structured shirt cuff while maintaining crisp legibility under warm evening tungsten light.',
    specs: [
      ['Lug-to-Lug', '45.2 mm'],
      ['Strap', '20 / 16 mm Tapered Alligator'],
    ],
  },
];

let activePlate = 0;
let zoomLevel = 4.5;
const loupeStage = byId('loupe-stage');
const loupeImg = byId('loupe-base-img');
const loupeLens = byId('loupe-lens');
const loupeLensInner = byId('loupe-lens-inner');
const loupeMag = byId('loupe-mag');
const loupeCoords = byId('loupe-coords');

function setLoupePlate(idx) {
  activePlate = idx;
  const p = PLATES[idx];
  loupeImg.src = p.src;
  loupeImg.alt = p.alt;
  loupeLensInner.style.backgroundImage = `url("${p.src}")`;
  byId('loupe-plate-code').textContent = p.code;
  byId('plate-tag').textContent = p.tag;
  byId('plate-title').textContent = p.title;
  byId('plate-copy').textContent = p.copy;
  byId('plate-specs').innerHTML = p.specs
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
    .join('');
  $$('.plate-thumbs button').forEach((b, i) => b.setAttribute('aria-selected', String(i === idx)));
}

setLoupePlate(0);

$$('.plate-thumbs button').forEach(btn => {
  btn.addEventListener('click', () => setLoupePlate(Number(btn.dataset.plate)));
});

$$('.zoom-pills button').forEach(btn => {
  btn.addEventListener('click', () => {
    zoomLevel = Number(btn.dataset.zoom);
    loupeMag.textContent = `${zoomLevel}×`;
    $$('.zoom-pills button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
  });
});

function moveLoupe(clientX, clientY) {
  const rect = loupeStage.getBoundingClientRect();
  const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  const ny = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
  const lx = nx * rect.width;
  const ly = ny * rect.height;

  loupeLens.style.left = `${lx}px`;
  loupeLens.style.top = `${ly}px`;

  const lw = loupeLens.offsetWidth || 200;
  const lh = loupeLens.offsetHeight || 200;
  const bgW = rect.width * zoomLevel;
  const bgH = rect.height * zoomLevel;
  const bx = -(nx * bgW - lw / 2);
  const by = -(ny * bgH - lh / 2);

  loupeLensInner.style.backgroundSize = `${bgW}px ${bgH}px`;
  loupeLensInner.style.backgroundPosition = `${bx}px ${by}px`;
  loupeCoords.textContent = `${zoomLevel}× · X ${Math.round(nx * 100)}% · Y ${Math.round(ny * 100)}%`;
}

loupeStage.addEventListener('pointerenter', e => {
  loupeStage.classList.add('is-magnifying');
  moveLoupe(e.clientX, e.clientY);
});
loupeStage.addEventListener('pointermove', e => {
  if (!loupeStage.classList.contains('is-magnifying')) return;
  moveLoupe(e.clientX, e.clientY);
});
loupeStage.addEventListener('pointerdown', e => {
  loupeStage.setPointerCapture?.(e.pointerId);
  loupeStage.classList.add('is-magnifying');
  moveLoupe(e.clientX, e.clientY);
});
loupeStage.addEventListener('pointerleave', () => {
  loupeStage.classList.remove('is-magnifying');
  loupeCoords.textContent = 'HOVER OR DRAG TO MAGNIFY';
});
loupeStage.addEventListener('pointerup', e => {
  if (e.pointerType !== 'mouse') {
    loupeStage.classList.remove('is-magnifying');
  }
});

/* -------------------------------------------------------------------------- */
/*  INQUIRY DIALOG                                                            */
/* -------------------------------------------------------------------------- */
const inqDialog = byId('inquiry-dialog');
const inqForm = byId('inquiry-form');
const inqDone = byId('inquiry-done');

$$('[data-open-inquiry]').forEach(b => b.addEventListener('click', () => {
  inqForm.hidden = false;
  inqDone.hidden = true;
  inqDialog.showModal();
}));
byId('inquiry-close').addEventListener('click', () => inqDialog.close());
byId('inquiry-reset').addEventListener('click', () => inqDialog.close());
inqDialog.addEventListener('click', e => { if (e.target === inqDialog) inqDialog.close(); });
inqForm.addEventListener('submit', e => {
  e.preventDefault();
  const name = byId('inq-name').value.trim() || 'Guest';
  const salon = byId('inq-salon').value;
  byId('inq-done-name').textContent = name;
  byId('inq-done-ref').textContent = currentRef();
  byId('inq-done-salon').textContent = salon;
  inqForm.hidden = true;
  inqDone.hidden = false;
});

/* -------------------------------------------------------------------------- */
/*  THREE.JS 3D SCENE + GSAP SCROLL CHOREOGRAPHY                              */
/* -------------------------------------------------------------------------- */
const canvas = byId('watch-canvas');
const backdrop = byId('webgl-backdrop');
const fallbackImg = byId('webgl-fallback');
const inspectHud = byId('inspect-hud');
const inspectToggleBtn = byId('inspect-toggle-btn');

let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
} catch {
  renderer = null;
}

if (!renderer) {
  backdrop.hidden = true;
  fallbackImg.hidden = false;
  // Still drive escapement canvas smoothly
  const clock = new THREE.Clock();
  const loopFallback = () => {
    drawEscapement(clock.getElapsedTime());
    requestAnimationFrame(loopFallback);
  };
  loopFallback();
} else {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const envRT = createStudioEnvironment(renderer);
  scene.environment = envRT.texture;

  const camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(0, 0.15, 9.6);

  // Sculpted atelier lighting
  const keyLight = new THREE.DirectionalLight(0xfff0dc, 2.8);
  keyLight.position.set(5, 6.5, 7);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x9bc4f2, 1.9);
  rimLight.position.set(-6, 3.5, -5);
  scene.add(rimLight);

  const warmBounce = new THREE.PointLight(0xe5a46d, 14, 18, 1.4);
  warmBounce.position.set(3.5, -3.5, 4.5);
  scene.add(warmBounce);

  const rearFill = new THREE.PointLight(0xffdfb8, 18, 18, 1.4);
  rearFill.position.set(-1.5, 2, -6);
  scene.add(rearFill);

  const subtleFill = new THREE.AmbientLight(0xd9e4f5, 0.32);
  scene.add(subtleFill);

  watchAPI = buildWatchModel();
  scene.add(watchAPI.root);

  // OrbitControls (only active in Free Inspect mode!)
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 3.2;
  controls.maxDistance = 12.8;
  controls.enabled = false;

  // Target animated rig state driven smoothly by GSAP ScrollTrigger or Configurator presets
  const rig = {
    x: isDesktop() ? 2.1 : 0,
    y: isDesktop() ? 0.05 : 2.15,
    rotX: 0.14,
    rotY: -0.28,
    rotZ: 0.04,
    camZ: isDesktop() ? 11.2 : 16.0,
    explode: 0,
    lightAngle: 0,
  };

  let inspecting = false;
  let configActive = false;
  let pointerX = 0;
  let pointerY = 0;

  window.addEventListener('pointermove', e => {
    pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    pointerY = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  function applyRig() {
    watchAPI.root.position.set(rig.x, rig.y, 0);
    watchAPI.root.rotation.set(
      rig.rotX + (inspecting ? 0 : pointerY * 0.05),
      rig.rotY + (inspecting ? 0 : pointerX * 0.08),
      rig.rotZ
    );
    watchAPI.setExplode(rig.explode);
    if (!inspecting) {
      camera.position.set(0, 0.12, rig.camZ);
      camera.lookAt(0, 0, 0);
    }
    keyLight.position.set(
      5 * Math.cos(rig.lightAngle),
      6.2,
      7 * Math.sin(rig.lightAngle + 1.0)
    );
  }

  // Smooth Camera Preset helper (used in Configurator & Free Inspect HUD)
  function animatePreset(name) {
    const desk = isDesktop();
    const presets = {
      front: { x: desk ? -2.05 : 0, y: desk ? 0.55 : 1.75, rotX: 0.05, rotY: 0, rotZ: 0, camZ: desk ? 11.8 : 15.2, explode: 0 },
      angle: { x: desk ? -2.05 : 0, y: desk ? 0.55 : 1.75, rotX: 0.24, rotY: -0.62, rotZ: 0.05, camZ: desk ? 11.4 : 14.8, explode: 0 },
      back: { x: desk ? -2.05 : 0, y: desk ? 0.55 : 1.75, rotX: 0.10, rotY: Math.PI, rotZ: 0, camZ: desk ? 10.6 : 13.6, explode: 0 },
      explode: { x: desk ? -2.05 : 0, y: desk ? 0.55 : 1.75, rotX: 0.34, rotY: -0.82, rotZ: 0.08, camZ: desk ? 13.4 : 16.4, explode: 1 },
    };
    const p = presets[name];
    if (!p) return;

    $$('[data-cam]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cam === name)));
    if (inspecting) {
      gsap.to(rig, { explode: p.explode, duration: 0.85, ease: 'power3.out' });
      const targetPos = name === 'back' ? [0, 0.2, -7.8] : name === 'explode' ? [4.6, 2.3, 9.8] : name === 'angle' ? [3.6, 1.5, 8.2] : [0, 0.15, 9.6];
      gsap.to(camera.position, { x: targetPos[0], y: targetPos[1], z: targetPos[2], duration: 1.0, ease: 'power3.inOut' });
    } else {
      gsap.to(rig, { ...p, duration: 1.05, ease: 'power3.inOut', overwrite: 'auto' });
    }
  }

  function enterInspect(initialAngle = null) {
    inspecting = true;
    document.body.classList.add('is-inspecting');
    backdrop.classList.add('is-interactive');
    inspectHud.hidden = false;
    inspectToggleBtn?.setAttribute('aria-pressed', 'true');
    controls.enabled = true;

    gsap.to(rig, { x: 0, y: 0, rotX: 0, rotY: 0, rotZ: 0, duration: 0.75, ease: 'power3.out', overwrite: 'auto' });
    if (initialAngle === 'back') {
      gsap.to(camera.position, { x: 0, y: 0.2, z: -8.0, duration: 0.9, ease: 'power3.inOut' });
    } else {
      gsap.to(camera.position, { x: 1.6, y: 0.6, z: 9.2, duration: 0.9, ease: 'power3.inOut' });
    }
    controls.target.set(0, 0, 0);
  }

  function exitInspect() {
    inspecting = false;
    document.body.classList.remove('is-inspecting');
    backdrop.classList.remove('is-interactive');
    inspectHud.hidden = true;
    inspectToggleBtn?.setAttribute('aria-pressed', 'false');
    controls.enabled = false;
    ScrollTrigger.refresh();
  }

  byId('hero-inspect-btn')?.addEventListener('click', () => enterInspect('front'));
  $$('[data-open-inspect]').forEach(b => b.addEventListener('click', () => enterInspect(b.dataset.openInspect)));
  inspectToggleBtn?.addEventListener('click', () => (inspecting ? exitInspect() : enterInspect('front')));
  byId('inspect-exit-btn')?.addEventListener('click', exitInspect);
  $$('[data-inspect-angle]').forEach(b => b.addEventListener('click', () => animatePreset(b.dataset.inspectAngle)));
  $$('[data-cam]').forEach(b => b.addEventListener('click', () => animatePreset(b.dataset.cam)));

  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && inspecting) exitInspect();
  });

  /* --- APPLE-STYLE GSAP SCROLL CHOREOGRAPHY --- */
  const beats = $$('.story-beat');
  const dots = $$('.story-dot');

  function setActiveBeat(idx) {
    beats.forEach((b, i) => b.classList.toggle('is-visible', i === idx));
    dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
  }

  if (!reducedMotion.matches) {
    const storyTL = gsap.timeline({
      scrollTrigger: {
        trigger: '#story',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.15,
        onUpdate: self => {
          if (inspecting) return;
          const p = self.progress;
          if (p < 0.34) setActiveBeat(0);
          else if (p < 0.70) setActiveBeat(1);
          else setActiveBeat(2);
        },
      },
    });

    // Beat 0: Macro sweep across dial & sapphire
    storyTL
      .to(rig, {
        x: () => (isDesktop() ? 2.15 : 0),
        y: () => (isDesktop() ? -0.08 : 1.05),
        rotX: -0.18,
        rotY: -0.45,
        rotZ: -0.04,
        camZ: () => (isDesktop() ? 8.2 : 11.4),
        explode: 0,
        lightAngle: 1.2,
        duration: 0.9,
        ease: 'power2.inOut',
      }, 0)
      .fromTo(beats[0], { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.18 }, 0.02)
      .to(beats[0], { opacity: 0, y: -20, duration: 0.16 }, 0.78)

      // Beat 1: Exploded 7-layer Anatomy Cutaway!
      .to(rig, {
        x: () => (isDesktop() ? 2.45 : 0),
        y: () => (isDesktop() ? 0.0 : 1.05),
        rotX: 0.32,
        rotY: -0.78,
        rotZ: 0.10,
        camZ: () => (isDesktop() ? 12.6 : 16.0),
        explode: 1,
        lightAngle: 2.3,
        duration: 0.85,
        ease: 'power2.inOut',
      }, 0.95)
      .fromTo(beats[1], { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.18 }, 1.05)
      .to(beats[1], { opacity: 0, y: -20, duration: 0.16 }, 1.92)

      // Beat 2: Seamless 180° Flip to Live Calibre AR-01 Caseback!
      .to(rig, {
        x: () => (isDesktop() ? 2.1 : 0),
        y: () => (isDesktop() ? 0.0 : 1.05),
        rotX: 0.10,
        rotY: Math.PI - 0.14,
        rotZ: 0,
        camZ: () => (isDesktop() ? 9.6 : 12.6),
        explode: 0,
        lightAngle: 3.6,
        duration: 0.9,
        ease: 'power2.inOut',
      }, 2.10)
      .fromTo(beats[2], { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.18 }, 2.25);

    ScrollTrigger.create({
      trigger: '#configure',
      start: 'top 75%',
      end: 'bottom 25%',
      onEnter: () => {
        configActive = true;
        if (!inspecting) animatePreset('front');
      },
      onLeaveBack: () => {
        configActive = false;
      },
    });
  } else {
    beats.forEach(b => b.classList.add('is-visible'));
  }

  /* --- RESIZE --- */
  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    if (!inspecting && configActive) animatePreset('front');
    ScrollTrigger.refresh();
  });

  /* --- SINGLE MASTER RENDER LOOP --- */
  let lastScroll = window.scrollY;
  let lastTime = performance.now();
  const clock = new THREE.Clock();

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const elapsed = clock.getElapsedTime();

    const scrollVel = (window.scrollY - lastScroll) / Math.max(dt, 0.008);
    lastScroll = window.scrollY;

    // Keep live watch hands synchronized with World-Time Lab selected zone & offset!
    const liveDate = currentClockDate();
    const selOff = getTzOffsetMin(ZONES[selectedZone].tz, liveDate);
    const homeOff = getTzOffsetMin(ZONES[0].tz, liveDate);
    watchAPI.updateTime(liveDate, selOff, homeOff);
    watchAPI.updateMechanics(elapsed, dt, scrollVel);

    if (inspecting) {
      controls.update();
    } else {
      applyRig();
    }

    renderer.render(scene, camera);
    drawEscapement(elapsed);
  }
  requestAnimationFrame(frame);
}

syncConfigUI();
