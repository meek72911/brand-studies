const el = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];

const forms = {
  arc: {
    name: 'Arc Vase',
    height: '28 cm tall',
    size: 'Ø 21 cm',
    number: '01',
    photos: window.arcPhotos,
    brief: 'A loop handle meets a ribbed body. Set a single branch in the narrow neck or leave the vase empty.'
  },
  cup: {
    name: 'Loop Mug',
    height: '9 cm tall',
    size: '320 ml',
    number: '02',
    photos: window.cupPhotos,
    brief: 'A round handle with room for two fingers. The smooth walls catch a soft band of light around your morning coffee.'
  }
};

const glazes = {
  jade: { name: 'Sea glass', family: 'Copper celadon', note: 'Pools a cool jade inside horizontal ribs and breaks pale green along raised throwing lines.' },
  milk: { name: 'Oat milk', family: 'Wood ash satin', note: 'Soft bone ivory over iron-speckled clay, revealing a warm toasted biscuit rim near the foot.' },
  rust: { name: 'Ember', family: 'Iron tenmoku', note: 'Kiln-ember rust that deepens inside the handle curve and gathers subtle mineral flecking on smooth walls.' }
};

const glazeKeys = Object.keys(glazes);
const formKeys = Object.keys(forms);
const shelfKey = 'luma-kiln-v1';
const shelf = new Set();
let form = 'arc', glaze = 'jade', pin = null;
let temporary = false;

const image = (f, g) => forms[f].photos[g];
const title = (f, g) => `${forms[f].name} in ${glazes[g].name}`;
const say = text => { el('message').textContent = text; };
const save = el('save');
const compare = el('compare');
const slider = el('reveal');
const key = () => `${form}-${glaze}`;

try {
  const list = JSON.parse(localStorage.getItem(shelfKey) || '[]');
  for (const f of formKeys) {
    for (const g of glazeKeys) {
      if (list.includes(`${f}-${g}`)) shelf.add(`${f}-${g}`);
    }
  }
} catch {
  temporary = true;
}

function persistShelf() {
  try {
    localStorage.setItem(shelfKey, JSON.stringify([...shelf]));
  } catch {
    temporary = true;
  }
}

function showSaved() {
  el('count').textContent = shelf.size;
  el('storage').textContent =
    (temporary ? 'Saved for this visit only. ' : 'Saved in this browser. ') +
    (shelf.size ? 'Select a piece to reopen it or remove it from your shelf.' : 'Save a piece above to begin your collection.');
  el('saved').replaceChildren();
  for (const id of shelf) {
    const [f, g] = id.split('-');
    if (!forms[f] || !glazes[g]) continue;
    const card = document.createElement('div');
    card.className = 'saved-card';

    const openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'saved-open';
    openBtn.innerHTML = `<img alt=""><span><b>${forms[f].name}</b><span>${glazes[g].name} · ${glazes[g].family} →</span></span>`;
    openBtn.querySelector('img').src = image(f, g);
    openBtn.onclick = () => openPiece(f, g);

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'saved-remove';
    removeBtn.setAttribute('aria-label', `Remove ${title(f, g)} from shelf`);
    removeBtn.textContent = '×';
    removeBtn.onclick = () => {
      shelf.delete(id);
      persistShelf();
      showSaved();
      showSaveState();
      say(`${title(f, g)} removed from your shelf.`);
    };

    card.append(openBtn, removeBtn);
    el('saved').append(card);
  }
}

function openPiece(f, g) {
  form = f;
  glaze = g;
  pin = null;
  draw();
  const room = el('room');
  room.tabIndex = -1;
  room.focus({preventScroll: true});
  room.scrollIntoView({block: 'start'});
}

function showSaveState() {
  const saved = shelf.has(key());
  save.setAttribute('aria-pressed', saved);
  save.querySelector('span').textContent = saved ? 'Remove from shelf' : 'Save to shelf';
}

function paintSplit() {
  el('split').style.setProperty('--x', slider.value + '%');
  slider.setAttribute('aria-valuetext', `${slider.value}% ${glazes[pin].name}, ${100 - slider.value}% ${glazes[glaze].name}`);
}

function draw() {
  const meta = forms[form];
  const gMeta = glazes[glaze];
  const comparing = pin !== null;
  const front = el('front');
  const plateNum = formKeys.indexOf(form) * glazeKeys.length + glazeKeys.indexOf(glaze) + 1;

  if (front.src !== image(form, glaze)) {
    front.src = image(form, glaze);
    front.classList.remove('change');
    if (!comparing) {
      void front.offsetWidth;
      front.classList.add('change');
    }
  }
  front.alt = title(form, glaze);
  el('title').textContent = meta.name;
  el('plate-id').textContent = `PLATE ${String(plateNum).padStart(2, '0')} / 06`;
  el('brief').textContent = meta.brief;
  el('dimension').textContent = meta.height;
  el('measure').textContent = meta.size;
  el('figureNumber').textContent = 'Fig. ' + meta.number;
  el('figureName').textContent = gMeta.name;
  el('glaze-note-card').innerHTML = `<b>${gMeta.name} · ${gMeta.family}</b> — ${gMeta.note}`;

  for (const button of all('[data-form]')) {
    button.setAttribute('aria-pressed', button.dataset.form === form);
  }
  for (const button of all('[data-glaze]')) {
    button.setAttribute('aria-pressed', button.dataset.glaze === glaze);
  }

  el('split').hidden = !comparing;
  el('visual').querySelector('figcaption').hidden = comparing;
  compare.setAttribute('aria-pressed', comparing);
  compare.querySelector('span').textContent = comparing ? 'End comparison' : 'Compare two';
  el('hint').textContent = comparing
    ? `${glazes[pin].name} is pinned on the left. Drag the divider or use the arrow keys. Save adds ${gMeta.name} to your shelf.`
    : 'Pick a glaze or compare two side by side on the same piece.';

  if (comparing) {
    el('back').src = image(form, pin);
    el('back').alt = title(form, pin);
    el('leftName').textContent = glazes[pin].name;
    el('rightName').textContent = gMeta.name;
    paintSplit();
  }
  showSaveState();
  say('');
}

for (const button of all('[data-form]')) {
  button.onclick = () => { form = button.dataset.form; draw(); };
}

for (const button of all('[data-glaze]')) {
  const g = button.dataset.glaze;
  button.querySelector('i').style.background = `url(${image('arc', g)}) 49% 65% / 300% auto`;
  button.onclick = () => {
    if (pin === g) pin = glaze;
    glaze = g;
    draw();
  };
}

for (const button of all('[data-sample]')) {
  const g = button.dataset.sample;
  button.querySelector('img').src = image('arc', g);
  button.onclick = () => openPiece(form, g);
}

compare.onclick = () => {
  if (pin === null) {
    pin = glaze;
    glaze = glazeKeys[(glazeKeys.indexOf(glaze) + 1) % glazeKeys.length];
    slider.value = 50;
  } else {
    pin = null;
  }
  draw();
  if (pin) slider.focus({preventScroll: true});
};

slider.oninput = paintSplit;

save.onclick = () => {
  const added = !shelf.has(key());
  if (added) shelf.add(key()); else shelf.delete(key());
  persistShelf();
  showSaved();
  showSaveState();
  say(title(form, glaze) + (added ? (temporary ? ' saved for this visit.' : ' saved in this browser.') : ' removed from your shelf.'));
};

// Use in-memory WebP data so exporting a PNG also works from a file:// preview.
el('export').onclick = async () => {
  const f = form, picks = pin ? [pin, glaze] : [glaze];
  try {
    const pictures = await Promise.all(picks.map(async g => {
      const img = new Image();
      img.src = image(f, g);
      await img.decode();
      return img;
    }));
    await document.fonts.ready;
    const card = document.createElement('canvas');
    const ctx = card.getContext('2d');
    card.width = 120 + 680 * picks.length;
    card.height = 1140;

    // Bone paper ground and delicate museum hairline frame
    ctx.fillStyle = '#f6f1e7';
    ctx.fillRect(0, 0, card.width, card.height);
    ctx.strokeStyle = '#d6c9b6';
    ctx.lineWidth = 2;
    ctx.strokeRect(32, 32, card.width - 64, card.height - 64);

    ctx.fillStyle = '#9b4125';
    ctx.font = '50px Fraunces, Georgia, serif';
    ctx.fillText('Luma Kiln', 72, 102);

    ctx.fillStyle = '#695647';
    ctx.font = '18px DM, Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`CONE 10 REDUCTION   ·   GLAZE STUDY   /   ${forms[f].number}`, card.width - 72, 96);
    ctx.textAlign = 'left';

    pictures.forEach((pic, i) => {
      const x = 80 + 680 * i;
      ctx.drawImage(pic, x, 140, 640, 725);
      ctx.strokeStyle = 'rgba(44,33,26,0.14)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, 140, 640, 725);

      ctx.fillStyle = '#2c211a';
      ctx.font = '46px Fraunces, Georgia, serif';
      ctx.fillText(glazes[picks[i]].name, x, 934);

      ctx.fillStyle = '#695647';
      ctx.font = '22px DM, Arial, sans-serif';
      ctx.fillText([forms[f].name, glazes[picks[i]].family, forms[f].height, forms[f].size].join('   ·   '), x, 978);
    });

    ctx.strokeStyle = '#d6c9b6';
    ctx.beginPath();
    ctx.moveTo(72, 1026);
    ctx.lineTo(card.width - 72, 1026);
    ctx.stroke();

    ctx.fillStyle = '#695647';
    ctx.font = '19px DM, Arial, sans-serif';
    ctx.fillText('Luma Kiln — Independent ceramic study by Sarthak Khedkar', 72, 1072);

    const a = document.createElement('a');
    a.download = `luma-${f}-${picks.join('-')}.png`;
    a.href = card.toDataURL('image/png');
    a.click();
    say('PNG specimen card prepared for download.');
  } catch {
    say('Unable to prepare the PNG. Check the local studio files and try again.');
  }
};

el('back').src = image('arc', 'jade');
draw();
showSaved();
