const $ = id => document.getElementById(id);
const sizes = ['XS', 'S', 'M', 'L', 'XL'];
const chestWidth = i => 52 + i * 4;
const garmentLength = i => 66 + i * 2;
const MIN_W = 44, MAX_W = 76;
let side = 0, rec = 2;

const dims = i => `Flat chest ${chestWidth(i)} cm · Length ${garmentLength(i)} cm`;

sizes.forEach((s, i) => {
  $('sizes').insertAdjacentHTML(
    'beforeend',
    `<label><input type="radio" name="size" value="${i}" ${i === 2 ? 'checked' : ''}><span class="size-btn">${s}</span></label>`
  );
  document.querySelector('tbody').insertAdjacentHTML(
    'beforeend',
    `<tr><th scope="row">${s}</th><td>${chestWidth(i)}</td><td>${garmentLength(i)}</td><td class="delta-cell">0 cm</td></tr>`
  );
});

const getSize = () => Number(document.querySelector('[name=size]:checked').value);
const getColour = () => Number(document.querySelectorAll('[name=colour]')[1].checked);
const nameOfKit = () => (getColour() ? 'Chalk' : 'Cobalt');

function updateThumbs() {
  const c = getColour();
  document.querySelectorAll('.thumb').forEach(btn => {
    const active = Number(btn.dataset.c) === c && Number(btn.dataset.s) === side;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active);
  });
}

function show(animate = true) {
  const c = getColour();
  const s = getSize();
  document.body.dataset.colour = c ? 'chalk' : 'cobalt';
  $('measure').textContent = `${sizes[s]} · ${dims(s)}`;
  $('colour-stamp').textContent = c ? 'CHALK / 01' : 'COBALT / 00';
  $('side-stamp').textContent = side ? 'BACK VIEW' : 'FRONT VIEW';

  document.querySelectorAll('tbody tr').forEach((el, i) => {
    el.classList.toggle('active', i === s);
  });

  const path = `kit${c}${side}.webp`;
  const img = $('kit');
  if (img.getAttribute('src') !== path) {
    img.classList.remove('flip');
    img.onload = () => {
      if (animate) img.classList.add('flip');
    };
    img.src = path;
  } else if (animate) {
    img.classList.remove('flip');
    void img.offsetWidth;
    img.classList.add('flip');
  }
  img.alt = `${nameOfKit()} racing jersey, ${side ? 'back' : 'front'}`;
  $('frame').textContent = side ? '02 / 02' : '01 / 02';
  $('turn').textContent = side ? 'Flip to front ↻' : 'Flip to back ↻';
  updateThumbs();
  updateFit(Number($('width').value));
}

function pct(cm) {
  return Math.max(0, Math.min(100, ((cm - MIN_W) / (MAX_W - MIN_W)) * 100));
}

function updateFit(rawVal) {
  const n = Math.max(MIN_W, Math.min(MAX_W, isNaN(rawVal) ? 60 : rawVal));
  rec = Math.max(0, Math.min(4, Math.round((n - 52) / 4)));
  const recWidth = chestWidth(rec);
  const diff = +(recWidth - n).toFixed(1);

  // Position visual comparator pins
  const halfBand = 2;
  $('meter-garment').style.left = `${pct(recWidth - halfBand)}%`;
  $('meter-garment').style.width = `${pct(recWidth + halfBand) - pct(recWidth - halfBand)}%`;
  $('meter-user').style.left = `${pct(n)}%`;

  // Update badge and feedback message
  const badge = $('fit-badge');
  badge.className = 'fit-badge';
  if (n < 52 || n > 68) {
    badge.textContent = n < 52 ? 'OUTSIDE · RELAXED' : 'OUTSIDE · SIZE LIMIT';
    badge.classList.add('warn');
  } else if (Math.abs(diff) <= 0.5) {
    badge.textContent = 'EXACT MATCH';
    badge.classList.add('exact');
  } else if (diff > 0) {
    badge.textContent = diff >= 2 ? 'RELAXED DRAPE' : 'SLIGHTLY ROOMY';
    badge.classList.add('relaxed');
  } else {
    badge.textContent = diff <= -2 ? 'SNUG / SIZE UP' : 'CLOSER FIT';
    badge.classList.add(diff <= -2 ? 'warn' : 'relaxed');
  }

  const diffText =
    diff === 0
      ? 'exact chest width'
      : `${Math.abs(diff)} cm ${diff > 0 ? 'wider' : 'narrower'} than your shirt`;
  $('match').textContent = `Closest: ${sizes[rec]} (${recWidth} cm) — ${diffText}`;
  $('apply').textContent = `Use size ${sizes[rec]} ↑`;

  document.querySelectorAll('tbody tr').forEach((row, i) => {
    row.classList.toggle('rec', i === rec);
    const d = +(chestWidth(i) - n).toFixed(1);
    row.querySelector('.delta-cell').textContent = d === 0 ? 'Exact' : `${d > 0 ? '+' : ''}${d} cm`;
  });
}

// Controls
$('turn').onclick = () => {
  side = 1 - side;
  show(true);
};

document.querySelectorAll('.thumb').forEach(btn => {
  btn.onclick = () => {
    const c = Number(btn.dataset.c);
    side = Number(btn.dataset.s);
    document.querySelectorAll('[name=colour]')[c].checked = true;
    show(true);
  };
});

document.querySelector('main').onchange = () => show(true);

$('width-range').oninput = e => {
  $('width').value = e.target.value;
  updateFit(Number(e.target.value));
};

$('width').oninput = e => {
  const v = Number(e.target.value);
  if (!isNaN(v)) {
    $('width-range').value = Math.max(MIN_W, Math.min(MAX_W, v));
    updateFit(v);
  }
};

$('fit-form').onsubmit = e => {
  e.preventDefault();
  updateFit(Number($('width').value));
};

$('apply').onclick = () => {
  const el = document.querySelectorAll('[name=size]')[rec];
  el.checked = true;
  show(false);
  el.focus();
  $('sizes').scrollIntoView({ block: 'center' });
};

// Local .txt fit card export
function downloadTxt() {
  const s = getSize();
  const text = [
    'LAPFORM / LF-27',
    `Paddock Mesh Jersey · ${nameOfKit()} · Size ${sizes[s]}`,
    dims(s),
    `Reference shirt width: ${$('width').value} cm`,
    '₹2,790 · Concept study only · No order placed.'
  ].join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  a.download = `Lapform-${nameOfKit()}-${sizes[s]}.txt`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

// Local high-res PNG poster fit card export
async function downloadPng() {
  const s = getSize();
  const c = getColour();
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 600;
  const ctx = canvas.getContext('2d');

  try {
    await document.fonts.ready;
  } catch {}

  const accent = c ? '#0d0d0d' : '#1838cf';
  const bg = c ? '#ebe5d8' : '#101010';
  const fg = c ? '#0d0d0d' : '#f5f4ef';

  // Background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 960, 600);

  // Volt top strip
  ctx.fillStyle = '#d4ff2a';
  ctx.fillRect(0, 0, 960, 56);
  ctx.fillStyle = '#0d0d0d';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('LAPFORM / LF—27  ·  DROP 01 FIT CARD  ·  ARCHIVE SPEC', 44, 35);

  // Giant Bebas Neue header
  ctx.fillStyle = fg;
  ctx.font = '148px Team, Impact, sans-serif';
  ctx.fillText('PADDOCK', 44, 210);
  ctx.fillText('JERSEY', 44, 336);

  // Colour / Size badge
  ctx.fillStyle = accent;
  ctx.fillRect(610, 98, 306, 232);
  ctx.strokeStyle = c ? '#0d0d0d' : '#d4ff2a';
  ctx.lineWidth = 4;
  ctx.strokeRect(610, 98, 306, 232);
  ctx.fillStyle = c ? '#f5f4ef' : '#d4ff2a';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('COLOURWAY / SIZE', 640, 144);
  ctx.fillStyle = '#ffffff';
  ctx.font = '96px Team, Impact, sans-serif';
  ctx.fillText(`${nameOfKit().toUpperCase()}`, 640, 236);
  ctx.fillText(`SIZE ${sizes[s]}`, 640, 310);

  // Spec strip
  ctx.fillStyle = fg;
  ctx.fillRect(44, 382, 872, 2);
  ctx.font = 'bold 26px monospace';
  ctx.fillText(`CHEST: ${chestWidth(s)} CM    LENGTH: ${garmentLength(s)} CM    REF TEE: ${$('width').value} CM`, 44, 434);

  // Ruler bar
  ctx.fillStyle = c ? 'rgba(13,13,13,0.14)' : 'rgba(255,255,255,0.12)';
  ctx.fillRect(44, 468, 872, 34);
  const gLeft = 44 + (pct(chestWidth(s) - 2) / 100) * 872;
  const gWidth = ((pct(chestWidth(s) + 2) - pct(chestWidth(s) - 2)) / 100) * 872;
  ctx.fillStyle = '#d4ff2a';
  ctx.fillRect(gLeft, 472, Math.max(12, gWidth), 26);
  const uX = 44 + (pct(Number($('width').value)) / 100) * 872;
  ctx.fillStyle = '#f45816';
  ctx.fillRect(uX - 3, 464, 6, 42);

  // Footer
  ctx.fillStyle = c ? '#333' : '#bbb';
  ctx.font = '18px monospace';
  ctx.fillText('₹2,790 · UNISEX RELAXED CUT · 220 GSM MESH · CONCEPT STUDY ONLY', 44, 558);

  canvas.toBlob(blob => {
    if (!blob) return downloadTxt();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Lapform-FitCard-${nameOfKit()}-${sizes[s]}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }, 'image/png');
}

$('save').onclick = downloadPng;
$('save-txt').onclick = downloadTxt;

document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.ctrlKey || e.altKey || e.metaKey) return;
  const k = e.key.toLowerCase();
  if (k === 'f') {
    side = 1 - side;
    show(true);
  } else if (k === 'c') {
    const radios = document.querySelectorAll('[name=colour]');
    radios[1 - getColour()].checked = true;
    show(true);
  }
});

window.onpageshow = () => show(false);
show(false);
