const rooms = [
  {
    name: 'Garden room',
    exposure: 'East-facing · Ground level · Morning shade',
    story: 'A low window frames the frangipani tree. Twin beds and a shaded patio make this the coolest corner of the house.',
    facts: '28 m² · Ground floor · Twin',
    shortSpace: '28 m² · Twin',
    rate: 6400,
    maxGuests: 2,
    features: ['Frangipani patio', 'Lime-plastered walls', 'Ceiling fan & cross breeze'],
    plan: {
      scale: '28 m² · 1:50',
      outer: { x: 95, y: 42, w: 255, h: 170 },
      terrace: { x: 95, y: 212, w: 255, h: 36, label: 'SHADED PATIO', lx: 222, ly: 234 },
      bath: { x: 268, y: 42, w: 82, h: 76 },
      shower: { x: 276, y: 50, w: 32, h: 32 },
      basin: { cx: 328, cy: 68 },
      win: { x1: 112, x2: 204, y: 212 },
      hallX2: 268,
      bedA: { x: 114, y: 76, w: 54, h: 96, px: 120, pw: 42 },
      bedBOpacity: 1,
      nookOpacity: 0,
      table: { cx: 302, cy: 170, chairX: 291, chairY: 132 },
      door: 'M95 190A26 26 0 0 1 121 212',
      dimText: '28 m² · GROUND FLOOR'
    }
  },
  {
    name: 'Bay room',
    exposure: 'West-facing · First floor · Harbour breeze',
    story: 'Open the blue shutters for a view of the fishing fleet. A private balcony catches the breeze all afternoon.',
    facts: '36 m² · First floor · King',
    shortSpace: '36 m² · King',
    rate: 8200,
    maxGuests: 3,
    features: ['Blue louvred shutters', 'Private sea balcony', 'Writing desk by the sill'],
    plan: {
      scale: '36 m² · 1:50',
      outer: { x: 80, y: 38, w: 285, h: 172 },
      terrace: { x: 80, y: 210, w: 285, h: 40, label: 'SEA-FACING BALCONY', lx: 222, ly: 234 },
      bath: { x: 283, y: 38, w: 82, h: 76 },
      shower: { x: 291, y: 46, w: 32, h: 32 },
      basin: { cx: 343, cy: 64 },
      win: { x1: 98, x2: 238, y: 210 },
      hallX2: 283,
      bedA: { x: 116, y: 74, w: 114, h: 98, px: 124, pw: 98 },
      bedBOpacity: 0,
      nookOpacity: 0,
      table: { cx: 318, cy: 168, chairX: 307, chairY: 130 },
      door: 'M80 188A26 26 0 0 1 106 210',
      dimText: '36 m² · FIRST FLOOR'
    }
  },
  {
    name: 'The loft',
    exposure: 'Panoramic · Second floor · Sunset light',
    story: 'Climb a narrow flight to a reading nook under the rafters and a roof terrace facing the sunset.',
    facts: '44 m² · Second floor · King',
    shortSpace: '44 m² · King',
    rate: 9800,
    maxGuests: 3,
    features: ['Timber rafters', 'Built-in reading nook', 'Private sunset terrace'],
    plan: {
      scale: '44 m² · 1:50',
      outer: { x: 64, y: 34, w: 318, h: 174 },
      terrace: { x: 64, y: 208, w: 318, h: 44, label: 'SUNSET ROOF TERRACE', lx: 223, ly: 234 },
      bath: { x: 300, y: 34, w: 82, h: 74 },
      shower: { x: 308, y: 42, w: 32, h: 32 },
      basin: { cx: 360, cy: 60 },
      win: { x1: 86, x2: 256, y: 208 },
      hallX2: 300,
      bedA: { x: 98, y: 70, w: 118, h: 100, px: 106, pw: 102 },
      bedBOpacity: 0,
      nookOpacity: 1,
      table: { cx: 342, cy: 168, chairX: 331, chairY: 130 },
      door: 'M64 186A26 26 0 0 1 90 208',
      dimText: '44 m² · SECOND FLOOR'
    }
  }
];

const EXTRA_COT_RATE = 1500;
const get = id => document.getElementById(id);
const setAttr = (id, attrs) => {
  const el = get(id);
  if (!el) return;
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
};

const nights = get('nights');
for (let i = 1; i <= 7; i++) {
  nights.add(new Option(i + (i === 1 ? ' night' : ' nights'), String(i)));
}
nights.value = '2';

const guests = get('guests');
const arrival = get('arrival');

const today = new Date();
today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
const todayISO = today.toISOString().slice(0, 10);
arrival.min = todayISO;
arrival.value = todayISO;
arrival.required = true;

const costs = n => '₹' + n.toLocaleString('en-IN');

function isValidISODate(str) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const [y, m, d] = str.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function morphPlan(p) {
  get('plan-scale').textContent = p.scale;

  setAttr('p-outer', { x: p.outer.x, y: p.outer.y, width: p.outer.w, height: p.outer.h });
  setAttr('p-terrace', { x: p.terrace.x, y: p.terrace.y, width: p.terrace.w, height: p.terrace.h });
  setAttr('p-bath', { x: p.bath.x, y: p.bath.y, width: p.bath.w, height: p.bath.h });
  setAttr('p-shower', { x: p.shower.x, y: p.shower.y, width: p.shower.w, height: p.shower.h });
  setAttr('p-basin', { cx: p.basin.cx, cy: p.basin.cy });
  setAttr('p-window', { x1: p.win.x1, x2: p.win.x2, y1: p.win.y, y2: p.win.y });
  setAttr('p-hall', { x1: p.outer.x, x2: p.hallX2, y1: p.outer.y + 16, y2: p.outer.y + 16 });

  setAttr('p-bed-a-frame', { x: p.bedA.x, y: p.bedA.y, width: p.bedA.w, height: p.bedA.h });
  setAttr('p-bed-a-pillow', { x: p.bedA.px, y: p.bedA.y + 6, width: p.bedA.pw, height: 17 });
  setAttr('p-bed-a-sheet', { x1: p.bedA.x, x2: p.bedA.x + p.bedA.w, y1: p.bedA.y + 32, y2: p.bedA.y + 32 });

  get('p-bed-b').style.opacity = String(p.bedBOpacity);
  get('p-nook').style.opacity = String(p.nookOpacity);
  if (p.nookOpacity) {
    setAttr('p-nook-desk', { x: 244, y: 74, width: 36, height: 92 });
    setAttr('p-nook-lamp', { cx: 262, cy: 92 });
  }

  setAttr('p-table', { cx: p.table.cx, cy: p.table.cy });
  setAttr('p-chair', { x: p.table.chairX, y: p.table.chairY });
  setAttr('p-door-arc', { d: p.door });

  const xEnd = p.outer.x + p.outer.w;
  setAttr('p-dim-line', { x1: p.outer.x, x2: xEnd });
  setAttr('p-dim-l', { x1: p.outer.x, x2: p.outer.x });
  setAttr('p-dim-r', { x1: xEnd, x2: xEnd });
  setAttr('p-dim-text', { x: Math.round((p.outer.x + xEnd) / 2) });
  get('p-dim-text').textContent = p.dimText;

  setAttr('p-terrace-label', { x: p.terrace.lx, y: p.terrace.ly });
  get('p-terrace-label').textContent = p.terrace.label;
}

function getRoomIndex() {
  const checked = document.querySelector('input[name="room"]:checked');
  return checked ? Number(checked.value) : 0;
}

function roomTotal(room, numNights, numGuests) {
  const extra = numGuests === 3 && room.maxGuests >= 3 ? EXTRA_COT_RATE : 0;
  return (room.rate + extra) * numNights;
}

function validateArrival() {
  const raw = arrival.value;
  if (!raw || !isValidISODate(raw)) {
    arrival.setAttribute('aria-invalid', 'true');
    return { valid: false, message: 'Enter a valid arrival date (YYYY-MM-DD).' };
  }
  if (raw < todayISO) {
    arrival.setAttribute('aria-invalid', 'true');
    return { valid: false, message: 'Choose today or a later arrival date.' };
  }
  arrival.removeAttribute('aria-invalid');
  const [y, m, d] = raw.split('-').map(Number);
  return { valid: true, date: new Date(Date.UTC(y, m - 1, d)) };
}

function renderComparison(selectedIndex, numNights, numGuests) {
  const guestLabel = numGuests === 1 ? 'one guest' : numGuests === 2 ? 'two guests' : 'three guests';
  get('compare-caption').textContent = 'Compare the same ' + numNights + '-night stay for ' + guestLabel;

  get('compare').innerHTML = rooms.map((room, j) => {
    const chosen = selectedIndex === j;
    const unsupported = numGuests === 3 && room.maxGuests < 3;
    const nightRate = room.rate + (numGuests === 3 && room.maxGuests >= 3 ? EXTRA_COT_RATE : 0);
    const totalCell = unsupported ? 'Max 2 guests' : costs(roomTotal(room, numNights, numGuests));
    return (
      '<tr data-room-index="' + j + '" class="' + (chosen ? 'chosen' : '') + '">' +
        '<td><span class="room-mark" aria-hidden="true">' + (chosen ? '✓' : '') + '</span>' + room.name + '</td>' +
        '<td>' + room.shortSpace + '</td>' +
        '<td>' + costs(nightRate) + '</td>' +
        '<td>' + totalCell + '</td>' +
      '</tr>'
    );
  }).join('');

  get('compare').querySelectorAll('tr').forEach(row => {
    row.onclick = () => {
      const idx = row.dataset.roomIndex;
      const radio = document.querySelector('input[name="room"][value="' + idx + '"]');
      if (radio) {
        radio.checked = true;
        update(true);
      }
    };
  });
}

function update(changePlan = true) {
  const i = getRoomIndex();
  const room = rooms[i];
  const numNights = Number(nights.value);
  const numGuests = Number(guests.value);

  if (changePlan) {
    get('exposure').textContent = room.exposure;
    get('title').textContent = room.name;
    get('story').textContent = room.story;
    get('facts').textContent = room.facts;
    get('features').innerHTML = room.features.map(f => '<li>' + f + '</li>').join('');
    morphPlan(room.plan);
  }

  const unsupported = numGuests === 3 && room.maxGuests < 3;
  if (unsupported) {
    get('price').textContent = 'Max 2 guests';
    get('guest-note').textContent = 'Garden room sleeps up to two guests (twin beds). Select Bay or The loft for an extra cot (+₹1,500/night).';
  } else {
    const total = roomTotal(room, numNights, numGuests);
    get('price').textContent = costs(total) + ' total';
    get('guest-note').textContent =
      numGuests === 3
        ? 'Includes extra cot supplement of ' + costs(EXTRA_COT_RATE) + ' per night.'
        : '';
  }

  const check = validateArrival();
  if (!check.valid) {
    get('departure').textContent = check.message;
  } else {
    const dep = new Date(check.date.getTime());
    dep.setUTCDate(dep.getUTCDate() + numNights);
    const fmt = { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' };
    const isLeapStay = (check.date.getUTCMonth() === 1 && check.date.getUTCDate() === 29) || (dep.getUTCMonth() === 1 && dep.getUTCDate() === 29);
    get('departure').textContent =
      'Departure · ' + dep.toLocaleDateString('en-IN', fmt) +
      ' (' + numNights + (numNights === 1 ? ' night' : ' nights') + (isLeapStay ? ' · leap day included' : '') + ')';
  }

  get('save-status').textContent = '';
  renderComparison(i, numNights, numGuests);
}

document.querySelector('fieldset').addEventListener('change', () => update(true));
nights.addEventListener('change', () => update(false));
guests.addEventListener('change', () => update(false));
arrival.addEventListener('input', () => update(false));

get('itinerary').addEventListener('click', () => {
  const check = validateArrival();
  if (!check.valid) {
    arrival.focus();
    get('save-status').textContent = check.message;
    return;
  }
  const i = getRoomIndex();
  const room = rooms[i];
  const numNights = Number(nights.value);
  const numGuests = Number(guests.value);
  const effectiveGuests = numGuests === 3 && room.maxGuests < 3 ? '3 (note: room max 2)' : String(numGuests);

  const lines = [
    'NILA COVE / Sample stay itinerary',
    'Konkan coast · Maharashtra · 16°12′ N, 73°27′ E',
    '',
    'Arrival · ' + arrival.value,
    get('departure').textContent,
    'Guests · ' + effectiveGuests,
    '',
    'Room · ' + room.name,
    'Details · ' + room.facts,
    'Estimate · ' + (numGuests === 3 && room.maxGuests < 3
      ? 'Exceeds Garden room capacity (select Bay or Loft for 3 guests)'
      : nights.selectedOptions[0].text + ' · ' + get('price').textContent),
    '',
    'Breakfast included for two. Independent concept by Sarthak Khedkar. No reservation made.'
  ];

  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
  a.download = 'Nila-Cove-' + arrival.value + '.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  get('save-status').textContent = 'Downloaded Nila-Cove-' + arrival.value + '.txt';
});

update(true);
