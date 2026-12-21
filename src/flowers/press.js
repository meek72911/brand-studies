const get = selector => document.querySelector(selector);
const kinds = Object.keys(Garden.varieties);
const latinNames = {
  poppy: 'Papaver rhoeas',
  cosmos: 'Cosmos bipinnatus',
  cornflower: 'Centaurea cyanus',
  chamomile: 'Matricaria chamomilla'
};

const initial = ['cornflower','cosmos','chamomile','poppy','chamomile'];
let flowers = [...initial];
const history = [];

const card = get('#card');
const art = document.createElement('canvas');
art.width = 1200;
art.height = 1020;

const paper = () => get('[data-paper][aria-pressed=true]').dataset.paper;
const noteStyle = () => get('[data-style][aria-pressed=true]').dataset.style;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const hint = 'Save a card with your note or just the flowers on a transparent background. Both are PNGs. Your note stays on this device.';

// Pre-build subtle cotton rag paper fiber speckles once (100% deterministic offline)
const grainCanvas = document.createElement('canvas');
grainCanvas.width = 240;
grainCanvas.height = 240;
(() => {
  const g = grainCanvas.getContext('2d');
  let s = 4219;
  const rnd = () => ((s = Math.imul(1664525, s) + 1013904223 >>> 0) / 4294967296);
  for (let i = 0; i < 650; i++) {
    const x = rnd() * 240, y = rnd() * 240;
    const alpha = 0.016 + rnd() * 0.028;
    g.fillStyle = rnd() > 0.45 ? `rgba(110,72,58,${alpha})` : `rgba(255,255,255,${alpha * 1.4})`;
    g.fillRect(x, y, 1 + rnd() * 1.4, 1);
  }
})();

function pushHistory() {
  history.push([...flowers]);
  if (history.length > 40) history.shift();
}

function assemble() {
  const c = art.getContext('2d');
  c.clearRect(0, 0, 1200, 1020);
  if (!flowers.length) return;
  // Balanced hand-tied arrangements, with room for each new stem.
  const slots = [
    [],
    [[600,335]],
    [[441,305],[757,397]],
    [[564,245],[364,465],[794,443]],
    [[430,229],[748,261],[326,494],[639,498]],
    [[596,169],[335,307],[848,320],[523,455],[782,563]],
    [[450,178],[752,210],[260,390],[572,369],[918,443],[548,557]],
    [[470,167],[724,161],[267,348],[575,323],[879,370],[416,527],[721,525]],
    [[383,184],[618,154],[826,230],[208,380],[496,335],[890,480],[358,552],[659,523]],
    [[335,218],[551,153],[789,180],[204,419],[474,359],[686,351],[946,395],[416,564],[752,566]]
  ][flowers.length];
  const size = [0,243,196,174,157,147,135,126,119,112][flowers.length];
  Garden.sprig(c,600,789,590,-.68);
  Garden.sprig(c,600,789,570,.75,1);
  Garden.sprig(c,600,795,452,-1.02,2);
  Garden.sprig(c,600,795,412,1.01,2);
  for (const [i,[x,y]] of slots.entries()) {
    Garden.stem(c,x,y,600,767,10,(x-570)*.19);
    const cut = 595 + (600-x)*.36 + (i%2)*17;
    Garden.stem(c,600,760,cut,908+(i*23)%74,10,(i%2===0?-1:1)*8);
    Garden.leaf(c,x*.42+348,y*.42+444,170,i%2===0?-.83:.91,i);
  }
  slots.forEach(([x,y], i) => {
    const type = flowers[i];
    Garden.flower(c,type,x,y,size*Garden.varieties[type].size,i*2.46,.94+(i%2)*.06,i);
  });
  const ribbon = (path, colour) => {
    c.fillStyle = colour;
    c.fill(new Path2D(path));
  };
  ribbon('M599 764 Q496 806 382 935 L391 873 L332 875 Q485 795 574 737Z','#93302e');
  ribbon('M598 774 Q770 787 813 967 L839 921 L891 947 Q777 777 620 748Z','#b23830');
  ribbon('M617 759 C328 434 274 866 605 779 Q409 749 450 708 Q470 669 597 774Z','#b32d27');
  ribbon('M597 763 C935 492 881 912 594 765 Q822 797 781 729 Q746 686 597 780Z','#c7432e');
  ribbon('M572 746 Q590 722 632 746 L625 786 Q593 802 566 780Z','#842f2f');
  ribbon('M575 748 Q601 735 623 747 Q592 752 578 770Z','#dc6951');
}

function linesFor(c, text, width) {
  const parts = text.trim().split(/\s+/u);
  const lines = [];
  let line = '';
  for (const word of parts) {
    const next = line ? line + ' ' + word : word;
    if (c.measureText(next).width <= width) { line = next; continue; }
    if (line) lines.push(line);
    line = '';
    for (const char of word) {
      if (c.measureText(line + char).width > width) { lines.push(line); line = ''; }
      line += char;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function compose() {
  const c = card.getContext('2d');
  c.fillStyle = paper();
  c.fillRect(0, 0, card.width, card.height);

  // Subtle cotton rag paper grain overlay
  const pat = c.createPattern(grainCanvas, 'repeat');
  if (pat) {
    c.fillStyle = pat;
    c.fillRect(0, 0, card.width, card.height);
  }

  // Herbarium double hairline frame & corner accents
  c.strokeStyle = '#8b574c';
  c.lineWidth = 2;
  c.strokeRect(34, 34, 1132, 1412);
  c.lineWidth = 1;
  c.strokeRect(46, 46, 1108, 1388);

  // Delicate corner ticks
  c.strokeStyle = '#3f5340';
  c.lineWidth = 1.5;
  const corners = [[46,46,1,1],[1154,46,-1,1],[46,1434,1,-1],[1154,1434,-1,-1]];
  for (const [cx, cy, dx, dy] of corners) {
    c.beginPath();
    c.moveTo(cx, cy + dy * 28);
    c.lineTo(cx, cy);
    c.lineTo(cx + dx * 28, cy);
    c.stroke();
  }

  // Pressed masthead
  c.textAlign = 'center';
  c.fillStyle = '#532722';
  c.font = 'italic 34px Bodoni, Georgia, serif';
  c.fillText('Petal Post', 600, 100);

  c.font = '14px Georgia, serif';
  c.fillStyle = '#465845';
  const countLabel = flowers.length === 0 ? 'EMPTY PRESS' : `${flowers.length} ${flowers.length === 1 ? 'STEM' : 'STEMS'} · BOTANICAL PRESS`;
  c.fillText(countLabel, 600, 126);

  // Bouquet illustration
  c.drawImage(art, 60, 102, 1080, 918);

  // Subtle divider above note
  c.strokeStyle = 'rgba(139,87,76,0.42)';
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(430, 1074);
  c.lineTo(770, 1074);
  c.stroke();

  // Note typography
  const message = get('#note').value.trim();
  const name = get('#signature').value.trim();
  const italicPrefix = noteStyle() === 'italic' ? 'italic ' : '';
  let fontSize = 56, lines;
  do {
    c.font = `${italicPrefix}${fontSize}px Bodoni, Georgia, serif`;
    lines = linesFor(c, message, 960);
    if (lines.length <= 4) break;
    fontSize -= 2;
  } while (fontSize >= 24);

  c.fillStyle = '#4d2224';
  const lineHeight = fontSize * 1.28;
  const start = 1208 - (lines.length - 1) * lineHeight / 2 - (name ? 28 : 0);
  lines.forEach((line, i) => c.fillText(line, 600, start + i * lineHeight, 960));

  if (name) {
    c.font = '34px Bodoni, Georgia, serif';
    c.fillStyle = '#465845';
    c.fillText('— ' + name, 600, 1364, 960);
  }

  // Tiny catalog stamp footer
  c.font = '12px Georgia, serif';
  c.fillStyle = 'rgba(70,88,69,0.72)';
  c.fillText('HERBARIUM EDITION · Nº 04', 600, 1416);

  get('#chars').textContent = get('#note').value.length + ' / 100';
  const details = kinds
    .map(type => [type, flowers.filter(f => f === type).length])
    .filter(([, n]) => n)
    .map(([type, n]) => Garden.varieties[type].name + ' × ' + n)
    .join(', ');
  const description = (details || 'Empty bouquet') + '. ' + message + ' ' + name;
  card.setAttribute('aria-label', description);
  get('#full').setAttribute('aria-label', description);
}

function renderDots(n) {
  const wrap = get('#stem-dots');
  wrap.innerHTML = '';
  for (let i = 0; i < 9; i++) {
    const dot = document.createElement('span');
    dot.className = 'stem-dot' + (i < n ? ' filled' : '');
    wrap.append(dot);
  }
}

function renderChips() {
  const wrap = get('#bouquet-chips');
  wrap.innerHTML = '';
  if (!flowers.length) {
    const empty = document.createElement('span');
    empty.className = 'tray-empty';
    empty.textContent = 'No stems tied yet — choose a flower above.';
    wrap.append(empty);
    return;
  }
  flowers.forEach((type, idx) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'stem-chip';
    chip.setAttribute('aria-label', `Remove ${Garden.varieties[type].name} at position ${idx + 1}`);
    chip.innerHTML = `${Garden.varieties[type].name} <span class="chip-x" aria-hidden="true">×</span>`;
    chip.addEventListener('click', () => {
      pushHistory();
      flowers.splice(idx, 1);
      update();
    });
    wrap.append(chip);
  });
}

function update(animate = true) {
  const n = flowers.length;
  for (const type of kinds) {
    const qty = flowers.filter(item => item === type).length;
    get('#number-' + type).textContent = qty;
    get('#remove-' + type).disabled = !qty;
    get('#add-' + type).disabled = n === 9;
    get('[data-species="' + type + '"]').disabled = n === 9;
  }
  get('#count').textContent = n === 9 ? '9 stems · Full' : n + (n === 1 ? ' stem' : ' stems');
  renderDots(n);
  renderChips();

  get('#undo').disabled = history.length === 0;
  get('#shuffle').disabled = n < 2;
  for (const id of ['#clear','#save','#cutout']) get(id).disabled = !n;
  get('#status').textContent = n ? hint : 'Pick at least one stem to export a card or bouquet.';

  assemble();
  compose();
  if (animate && !reduce.matches) {
    card.animate([
      {transform:'rotate(-.7deg) scale(.975)'},
      {transform:'rotate(.35deg) scale(1.006)'},
      {transform:'rotate(0) scale(1)'}
    ], {duration:340, easing:'ease-out'});
  }
}

for (const [index, type] of kinds.entries()) {
  const variety = Garden.varieties[type];
  const row = document.createElement('div');
  row.className = 'choice';
  row.innerHTML = `
    <canvas aria-hidden="true" width="124" height="124"></canvas>
    <div class="choice-label">
      <span class="choice-name">${variety.name}</span>
      <span class="choice-latin">${latinNames[type]}</span>
    </div>
  `;
  Garden.flower(row.firstElementChild.getContext('2d'), type, 62, 62, 47, index);

  function step(add) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = add ? '+' : '−';
    button.id = (add ? 'add-' : 'remove-') + type;
    button.setAttribute('aria-label', (add ? 'Add ' : 'Remove ') + type);
    button.addEventListener('click', () => {
      if (add && flowers.length < 9) {
        pushHistory();
        flowers.push(type);
      } else if (!add && flowers.includes(type)) {
        pushHistory();
        flowers.splice(flowers.lastIndexOf(type), 1);
      }
      update();
      if (button.disabled) get((add ? '#remove-' : '#add-') + type).focus();
    });
    return button;
  }

  const number = document.createElement('output');
  number.id = 'number-' + type;
  number.setAttribute('aria-label', variety.name + ' count');
  row.append(step(false), number, step(true));
  get('#choices').append(row);

  const plate = document.querySelectorAll('.plates canvas')[index].getContext('2d');
  Garden.stem(plate, 215, 175, 270, 440, 6, 44);
  Garden.leaf(plate, 268, 399, 154, -1.13, index);
  Garden.leaf(plate, 259, 340, 144, .78, index + 1);
  Garden.flower(plate, type, 215, 175, 145, index, .95, 1);

  get('[data-species="' + type + '"]').addEventListener('click', () => {
    if (flowers.length < 9) {
      pushHistory();
      flowers.push(type);
    }
    update();
    get('#view').focus({preventScroll:true});
    get('.preview').scrollIntoView({block:'center'});
  });
}

get('#undo').addEventListener('click', () => {
  if (!history.length) return;
  flowers = history.pop();
  update();
});

get('#shuffle').addEventListener('click', () => {
  if (flowers.length < 2) return;
  pushHistory();
  for (let i = flowers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [flowers[i], flowers[j]] = [flowers[j], flowers[i]];
  }
  update();
});

get('#clear').addEventListener('click', () => {
  if (!flowers.length) return;
  pushHistory();
  flowers = [];
  update();
  get('#add-poppy').focus();
});

get('#restore').addEventListener('click', () => {
  pushHistory();
  flowers = [...initial];
  update();
});

// Ctrl/Cmd+Z undo when not editing text inputs
document.addEventListener('keydown', ev => {
  if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'z' && !ev.shiftKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT') return;
    if (history.length) {
      ev.preventDefault();
      flowers = history.pop();
      update();
    }
  }
});

document.querySelectorAll('[data-paper]').forEach(button => {
  button.addEventListener('click', () => {
    get('[data-paper][aria-pressed=true]').setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    compose();
  });
});

document.querySelectorAll('[data-style]').forEach(button => {
  button.addEventListener('click', () => {
    get('[data-style][aria-pressed=true]').setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    compose();
  });
});

for (const input of ['#note','#signature']) {
  get(input).addEventListener('input', compose);
}

for (const button of ['#view','#review']) {
  get(button).addEventListener('click', () => {
    get('#full').getContext('2d').drawImage(card, 0, 0);
    get('dialog').showModal();
  });
}
get('#close').addEventListener('click', () => get('dialog').close());

async function download(canvas, filename, label) {
  await document.fonts.ready;
  compose();
  canvas.toBlob(blob => {
    if (!blob) {
      get('#status').textContent = 'Could not create the image. Please try again.';
      return;
    }
    const link = document.createElement('a');
    link.download = filename;
    link.href = URL.createObjectURL(blob);
    link.click();
    get('#status').textContent = `Saved ${label} (${filename}).`;
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  }, 'image/png');
}

get('#save').addEventListener('click', () => download(card, 'Petal-Post-card.png', 'your greeting card PNG'));
get('#cutout').addEventListener('click', () => download(art, 'Petal-Post-bouquet.png', 'your transparent bouquet PNG'));

update(false);
document.fonts.ready.then(compose);
Garden.border();
if ('ResizeObserver' in window) new ResizeObserver(Garden.border).observe(get('.garden'));
else window.addEventListener('resize', Garden.border);
