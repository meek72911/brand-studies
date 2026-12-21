// Prices in INR, workshop time in quarter hours (1 unit = 15 min, labour = ₹200/unit = ₹800/hr).
const services = [
  ['Oil & filter', 'Engine oil, filter and fitting', [1800, 2200, 3000], [3, 3, 4]],
  ['Brake inspection', 'Check pads, discs and fluid. No replacements', [0, 0, 0], [3, 3, 4]],
  ['Wheel alignment', 'Measure and adjust front wheel angles', [0, 0, 0], [4, 4, 5]],
  ['Cabin air filter', 'New pollen filter and fitting', [600, 800, 1000], [1, 1, 1]],
  ['Wheel balancing', 'All four wheels, including weights', [200, 200, 400], [3, 3, 4]]
];

const $ = id => document.getElementById(id);
const money = n => '₹' + n.toLocaleString('en-IN');
const duration = n => Math.floor(n / 60) + 'h ' + (n % 60) + 'm';
const row = (key, value, extraClass = '') =>
  '<div class="row ' + extraClass + '"><span>' + key + '</span><b>' + value + '</b></div>';

const prefersReducedMotion = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let report = '';
let lastTotal = -1;
let scrollDeg = -23;
let selectionOffsetDeg = 0;

// Build industrial service ticket rows
services.forEach(([title, info], i) => {
  const num = String(i + 1).padStart(2, '0');
  $('menu').insertAdjacentHTML(
    'beforeend',
    '<label class="service-row" for="s' + i + '">' +
      '<span class="service-check-wrap">' +
        '<input type="checkbox" id="s' + i + '">' +
        '<span class="service-num">' + num + '</span>' +
      '</span>' +
      '<span class="service-body">' +
        '<span class="service-title">' + title + '</span>' +
        '<span class="service-desc">' + info + '</span>' +
        '<span class="service-tags">' +
          '<span class="service-tag" id="parts-tag-' + i + '"></span>' +
          '<span class="service-tag" id="lab-tag-' + i + '"></span>' +
        '</span>' +
      '</span>' +
      '<span class="service-right">' +
        '<b class="service-price" id="p' + i + '"></b>' +
        '<span class="service-state" id="st' + i + '">ADD</span>' +
      '</span>' +
    '</label>'
  );
});

const classButtons = [...document.querySelectorAll('.class-btn')];

function syncClassButtons() {
  const current = $('vehicle').value;
  classButtons.forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.class === current));
  });
}

function updateRotorAngle() {
  const rotor = $('hero-rotor');
  if (!rotor || prefersReducedMotion()) return;
  const deg = Math.round(scrollDeg + selectionOffsetDeg);
  rotor.style.setProperty('--rotor-angle', deg + 'deg');
  const degReadout = $('rotor-deg');
  if (degReadout) {
    degReadout.textContent = (deg < 0 ? '−' + Math.abs(deg) : deg) + '°';
  }
}

classButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    $('vehicle').value = btn.dataset.class;
    render();
  });
});

function render() {
  syncClassButtons();

  const v = $('vehicle').selectedIndex;
  const vehicle = $('vehicle').value;
  let parts = 0;
  let labour = 0;
  let time = 0;
  let lines = '';
  const items = [];
  let mask = 0;

  services.forEach(([title, info, prices, units], i) => {
    const p = prices[v];
    const l = units[v] * 200;
    const t = units[v] * 15;
    const checked = $('s' + i).checked;

    $('p' + i).textContent = money(p + l);
    $('parts-tag-' + i).textContent = p > 0 ? 'PARTS ' + money(p) : 'INSPECTION / NO PARTS';
    $('lab-tag-' + i).textContent = t + ' MIN · LABOUR ' + money(l);
    $('st' + i).textContent = checked ? 'ADDED' : 'ADD';

    if (!checked) return;

    mask += (1 << i);
    lines += row(title, money(p + l), 'row-item');
    items.push(
      title + ' — ' + money(p + l) + '\n' +
      info + '\n' +
      'Parts ' + money(p) + ' / Labour ' + money(l) + ' / ' + t + ' min'
    );
    parts += p;
    labour += l;
    time += t;
  });

  const total = parts + labour;
  const activeCount = items.length;
  const jobCode = activeCount ? String(((v + 1) * 100) + mask).padStart(3, '0') : '000';

  $('ticket-id').textContent = 'JOB #PF–' + jobCode;
  $('selected-count').textContent = activeCount + ' / ' + services.length + ' ACTIVE';
  $('status').textContent = '';
  $('save').disabled = !activeCount;
  $('print').disabled = !activeCount;

  // Workshop load bar (relative to a 3h = 180 min bay slot)
  const loadPct = Math.min(100, Math.round((time / 180) * 100));
  $('meter-fill').style.width = loadPct + '%';
  $('load-pct').textContent = loadPct + '% OF 3H SLOT';

  // Parts vs Labour split bar
  const partsPct = total > 0 ? Math.round((parts / total) * 100) : 0;
  const labourPct = total > 0 ? 100 - partsPct : 0;
  $('split-parts').style.width = partsPct + '%';
  $('split-labour').style.width = labourPct + '%';
  $('parts-pct').textContent = partsPct + '%';
  $('labour-pct').textContent = labourPct + '%';

  const shouldBump = total !== lastTotal && lastTotal !== -1;
  lastTotal = total;

  $('receipt').innerHTML =
    '<h3><span>' + vehicle + '</span></h3>' +
    (lines || '<div class="empty-ticket">Select at least one service on the left to build your workshop ticket.</div>') +
    '<hr class="ticket-rule">' +
    row('Parts', money(parts)) +
    row('Labour', money(labour)) +
    row('Workshop time', duration(time)) +
    '<div class="total' + (shouldBump ? ' bump' : '') + '">' +
      row('TOTAL', money(total)) +
    '</div>';

  $('running').textContent = activeCount
    ? 'Review ' + activeCount + ' job' + (activeCount > 1 ? 's' : '') + ' · ' + money(total) + ' ↓'
    : '';

  // Gentle rotor spin linked to selection state
  selectionOffsetDeg = (v * 14) + (activeCount * 12);
  updateRotorAngle();

  report = [
    'PITFORM / SAMPLE SERVICE ESTIMATE',
    'JOB #PF–' + jobCode + ' · ' + new Date().toLocaleDateString('en-IN') + ' · ' + vehicle + ' · Petrol',
    ...items,
    'Parts ' + money(parts) + '\nLabour ' + money(labour) + '\nTime ' + duration(time) + '\nTOTAL ' + money(total) + ' (tax included)',
    'INR · Labour at ₹800/hour. Additional repairs excluded.',
    'Independent concept. No booking or payment. Confirm pricing with a garage.'
  ].join('\n\n');
}

$('choices').addEventListener('change', render);

$('clear').addEventListener('click', () => {
  document.querySelectorAll('#menu input[type="checkbox"]').forEach(el => {
    el.checked = false;
  });
  render();
  $('status').textContent = 'Worksheet cleared.';
});

$('select-all').addEventListener('click', () => {
  document.querySelectorAll('#menu input[type="checkbox"]').forEach(el => {
    el.checked = true;
  });
  render();
  $('status').textContent = 'All 5 routine services added.';
});

$('save').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob(['\uFEFF', report], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Pitform-' + $('vehicle').value + '-estimate.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  $('status').textContent = 'Estimate downloaded (.txt). Check your browser downloads.';
});

$('print').addEventListener('click', () => {
  window.print();
});

// Subtle scroll-linked rotor rotation
let ticking = false;
window.addEventListener('scroll', () => {
  if (prefersReducedMotion() || ticking) return;
  ticking = true;
  window.requestAnimationFrame(() => {
    const heroHeight = Math.max(window.innerHeight, 600);
    const ratio = Math.min(1, window.scrollY / heroHeight);
    scrollDeg = -23 + (ratio * 38);
    updateRotorAngle();
    ticking = false;
  });
}, { passive: true });

window.addEventListener('pageshow', render);
render();
