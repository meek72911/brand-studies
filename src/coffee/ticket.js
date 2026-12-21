const get = selector => document.querySelector(selector);
const groups = [...document.querySelectorAll('fieldset')];

// [tasting notes, base ml, brew color, brew top Y, foam height]
const drinks = {
  'Flat white': ['A double ristretto under a silky layer of microfoam.', 180, '#8f4722', 82, 18],
  'Latte': ['Our mellow house espresso with a long pour of milk.', 280, '#b8763e', 102, 14],
  'Mocha': ['Bittersweet dark chocolate whisked into a double shot.', 240, '#4f2818', 74, 20]
};

const milkTints = {
  'Dairy': '#fff9ee',
  'Oat': '#f1e1c1',
  'Almond': '#ebd3b0'
};

const lines = new Map();
const currency = amount => '₹' + amount.toLocaleString('en-IN');
const prefersReducedMotion = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function selection() {
  const baseBtn = get('#base [aria-pressed="true"]');
  const sizeBtn = get('#size [aria-pressed="true"]');
  const milkBtn = get('#milk [aria-pressed="true"]');
  const tempBtn = get('#temp [aria-pressed="true"]');

  const base = baseBtn.firstChild.textContent.trim();
  const size = sizeBtn.firstChild.textContent.trim();
  const milk = milkBtn.firstChild.textContent.trim();
  const temp = tempBtn.firstChild.textContent.trim();

  const price = [baseBtn, sizeBtn, milkBtn, tempBtn]
    .reduce((sum, item) => sum + Number(item.dataset.price || 0), 0);

  const [notes, baseMl, colour, brewY, foamH] = drinks[base];
  const ml = Math.max(120, baseMl + Number(sizeBtn.dataset.ml || 0));
  const scale = Number(sizeBtn.dataset.scale || 1);
  const label = get('#order-name').value.trim();

  const drink = temp + ' ' + base.toLowerCase();
  const key = [drink, size, milk, label].join('|');

  return {
    key,
    name: drink + ' · ' + milk,
    drink,
    size,
    milk,
    price,
    temp,
    notes,
    ml,
    colour,
    brewY,
    foamH,
    scale,
    label
  };
}

function mix() {
  const { drink, size, milk, ml, price, notes, temp, colour, brewY, foamH, scale } = selection();

  get('#drink').textContent = drink;
  get('#recipe').textContent = size + ' · ' + milk + ' · ' + ml + ' ml';
  get('#cup-badge').textContent = size.toUpperCase() + ' · ' + temp.toUpperCase();
  get('#total').textContent = currency(price);
  get('#flavour').textContent = notes;
  get('#notice').textContent = '';

  const preview = get('#cup-preview');
  preview.classList.toggle('cold', temp === 'Iced');

  // Update animated SVG cup layers and size scale
  const cupScale = get('.cup-scale');
  cupScale.style.setProperty('--cup-scale', String(scale));

  const brewLayer = get('#cup-brew-layer');
  brewLayer.setAttribute('fill', colour);
  brewLayer.setAttribute('y', String(brewY));
  brewLayer.setAttribute('height', String(156 - brewY));

  const milkLayer = get('#cup-milk-layer');
  milkLayer.setAttribute('fill', milkTints[milk] || '#fff9ee');

  const foamLayer = get('#cup-foam-layer');
  foamLayer.setAttribute('height', String(temp === 'Iced' ? 8 : foamH));
  foamLayer.setAttribute('fill', temp === 'Iced' ? '#fffaf2cc' : '#fffdf8');

  if (!prefersReducedMotion()) {
    get('#live-cup').animate([
      { transform: 'rotate(0deg)' },
      { transform: 'translateY(-10px) rotate(6deg)' },
      { transform: 'rotate(-3deg)' },
      { transform: 'rotate(0deg)' }
    ], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
  }
}

groups.forEach(group => group.addEventListener('click', event => {
  const choice = event.target.closest('button');
  if (!choice) return;
  group.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
  choice.setAttribute('aria-pressed', 'true');
  mix();
}));

function draw() {
  const items = get('#items');
  items.replaceChildren();
  let total = 0;
  let count = 0;

  for (const line of lines.values()) {
    const { key, name, size, qty, price, ml, label } = line;
    total += price * qty;
    count += qty;

    const row = document.createElement('div');
    row.className = 'row';

    const titleWrap = document.createElement('div');
    if (label) {
      const badge = document.createElement('span');
      badge.className = 'row-label';
      badge.textContent = 'For ' + label;
      titleWrap.append(badge);
    }

    const title = document.createElement('div');
    title.className = 'row-title';
    title.textContent = name;
    titleWrap.append(title);

    const meta = document.createElement('span');
    meta.className = 'row-meta';
    meta.textContent = size + ' · ' + ml + ' ml · ' + currency(price * qty);
    titleWrap.append(meta);

    const adjust = document.createElement('div');
    adjust.className = 'qty';

    function makeQtyBtn(delta) {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', (delta > 0 ? 'Add one ' : 'Remove one ') + name + (label ? ' for ' + label : ''));
      button.textContent = delta > 0 ? '+' : '−';
      button.addEventListener('click', () => {
        const index = [...items.children].indexOf(row);
        line.qty += delta;
        if (!line.qty) lines.delete(key);
        get('#notice').textContent = '';
        draw();
        const match = items.children[index] || items.lastElementChild;
        const target = match?.querySelector(delta > 0 ? 'button:nth-child(3)' : 'button:first-child');
        (target || get('#add')).focus();
      });
      return button;
    }

    const qtyNum = document.createElement('span');
    qtyNum.textContent = String(qty);

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'btn-remove';
    removeBtn.setAttribute('aria-label', 'Remove ' + name + (label ? ' for ' + label : '') + ' from ticket');
    removeBtn.textContent = '×';
    removeBtn.addEventListener('click', () => {
      lines.delete(key);
      get('#notice').textContent = 'Removed ' + name + ' from ticket.';
      draw();
      get('#add').focus();
    });

    adjust.append(makeQtyBtn(-1), qtyNum, makeQtyBtn(1), removeBtn);
    row.append(titleWrap, adjust);
    items.append(row);
  }

  if (!count) {
    const empty = document.createElement('div');
    empty.className = 'empty-ticket';
    empty.textContent = 'Mix a drink on the left to stamp your ticket.';
    items.append(empty);
  }

  get('#counter').textContent = String(count);
  get('#sum').textContent = currency(total);
  get('#save').disabled = !count;
  get('#clear-ticket').hidden = !count;
  get('#basket').style.position = count && get('#basket').offsetHeight > innerHeight - 50 ? 'static' : '';
}

get('#add').addEventListener('click', () => {
  const drink = selection();
  const line = lines.get(drink.key) || { ...drink, qty: 0 };
  line.qty++;
  lines.set(line.key, line);
  get('#order-name').value = '';
  draw();
  get('#notice').innerHTML =
    'Stamped ' + (drink.label ? 'for ' + escapeHtml(drink.label) + ' ' : '') +
    'onto ticket. <a href="#basket">Review picks ↓</a>';
});

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

get('#clear-ticket').addEventListener('click', () => {
  lines.clear();
  draw();
  get('#notice').textContent = 'Ticket cleared.';
  get('#add').focus();
});

get('#save').addEventListener('click', () => {
  const text = [
    'Skipshot · Coffee on wheels, Pune',
    'Ticket NO. 042 · ' + new Date().toLocaleDateString('en-IN'),
    'Sample ticket · No order or payment',
    ''
  ];
  for (const { name, size, qty, ml, price, label } of lines.values()) {
    const forTag = label ? ' [For: ' + label + ']' : '';
    text.push(qty + ' × ' + name + ' (' + size + ', ' + ml + ' ml)' + forTag + ' @ ' + currency(price) + ' = ' + currency(price * qty));
  }
  text.push('', 'Total ' + get('#sum').textContent);

  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text.join('\n')], { type: 'text/plain;charset=utf-8' }));
  link.download = 'Skipshot-ticket.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  get('#notice').textContent = 'Ticket downloaded (Skipshot-ticket.txt).';
});

mix();
draw();
