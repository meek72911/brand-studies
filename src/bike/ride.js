const el = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
const sizes = ['XS','S','M','L','XL'];
const format = n => '₹' + n.toLocaleString('en-IN');
let showCad = true;

el('sizes').innerHTML = sizes.map(size =>
  `<label><input type="radio" name="size" value="${size}" ${size==='M'?'checked':''}><span>${size}</span></label>`
).join('');

function current() {
  const choice = name => document.querySelector(`input[name="${name}"]:checked`).value;
  const gravel = choice('wheel') === 'gravel';
  const paint = +choice('paint');
  const size = choice('size');
  const g = geometryData[size];
  const wheelOffset = gravel ? 6 : 0;
  return {
    gravel,
    paint,
    size,
    cad: showCad,
    finish: finishes[paint][0],
    wheel: gravel ? 'Gravel 650b' : 'Road 700c',
    weight: gravel ? '9.7 kg' : '9.1 kg',
    width: gravel ? '47 mm' : '32 mm',
    clearance: gravel ? '50 mm' : '38 mm',
    ring: gravel ? '38T' : '42T',
    price: format(gravel ? 196000 : 184000),
    geo: {
      stack: g.stack,
      reach: g.reach,
      topTube: g.topTube,
      headAngle: g.headAngle,
      seatAngle: g.seatAngle,
      chainstay: g.chainstay + wheelOffset,
      wheelbase: g.wheelbase + wheelOffset,
      bbDrop: g.bbDrop + (gravel ? 2 : 0),
      standover: g.standover,
      rider: g.rider
    }
  };
}

function renderGeometryTable(b) {
  el('geo-note').textContent = `Showing ${b.wheel} geometry (${b.gravel ? '+6 mm wheelbase/chainstay, +2 mm BB drop' : 'baseline tarmac tune'}). Select any size row to sync the blueprint.`;
  el('geo-body').innerHTML = sizes.map(sz => {
    const g = geometryData[sz];
    const wheelOffset = b.gravel ? 6 : 0;
    const bb = g.bbDrop + (b.gravel ? 2 : 0);
    const active = sz === b.size;
    return `<tr class="${active ? 'is-active' : ''}" data-geo-size="${sz}">
      <th scope="row"><button type="button" class="geo-size-btn" data-pick-size="${sz}" aria-pressed="${active}">${sz}</button></th>
      <td>${g.rider}</td>
      <td>${g.stack}</td>
      <td>${g.reach}</td>
      <td>${g.topTube}</td>
      <td>${g.headAngle.toFixed(1)}°</td>
      <td>${g.seatAngle.toFixed(1)}°</td>
      <td>${g.chainstay + wheelOffset}</td>
      <td>${g.wheelbase + wheelOffset}</td>
      <td>${bb}</td>
    </tr>`;
  }).join('');

  all('[data-geo-size]').forEach(row => {
    row.onclick = () => {
      const sz = row.dataset.geoSize;
      const radio = document.querySelector(`input[name="size"][value="${sz}"]`);
      if (radio) {
        radio.checked = true;
        update(true);
      }
    };
  });
}

function suggested() {
  const cm = +el('rider').value;
  el('cm').value = cm + ' cm';
  const size = sizes[Math.min(4, Math.floor((cm - 150) / 10))];
  el('suggestion').value = 'Suggested ' + size;
  return size;
}

function update(redraw = true) {
  const b = current();
  if (redraw) {
    el('frame').innerHTML = bicycle(b, 'hero');
    el('mini').innerHTML = bicycle({...b, cad: false}, 'mini');
  }
  el('feedback').textContent = '';
  el('caption').textContent = `${b.wheel}  /  ${b.finish}  /  Size ${b.size}`;
  el('sheet-code').textContent = `SIZE ${b.size}  ·  T800 CARBON  ·  REV C`;
  el('strip-clearance').textContent = b.clearance;
  el('colour').value = b.finish;
  el('quick-geo').innerHTML = `
    <div><span>Stack</span><b>${b.geo.stack} mm</b></div>
    <div><span>Reach</span><b>${b.geo.reach} mm</b></div>
    <div><span>Wheelbase</span><b>${b.geo.wheelbase} mm</b></div>
  `;
  el('result').textContent = `${b.weight}  ·  ${b.width} tyres  ·  ${b.ring} chainring`;
  el('price').textContent = b.price;
  el('build').innerHTML = `${b.finish} · ${b.wheel} · Size ${b.size}<br>${b.weight} · ${b.price}`;
  el('sheet-specs').innerHTML = `
    <div><span>Stack</span><b>${b.geo.stack} mm</b></div>
    <div><span>Reach</span><b>${b.geo.reach} mm</b></div>
    <div><span>Head ∠</span><b>${b.geo.headAngle.toFixed(1)}°</b></div>
    <div><span>Wheelbase</span><b>${b.geo.wheelbase} mm</b></div>
  `;
  all('[data-build]').forEach(button => {
    button.setAttribute('aria-pressed', (button.dataset.build === 'gravel') === b.gravel);
  });
  renderGeometryTable(b);
}

el('cad-toggle').onclick = () => {
  showCad = !showCad;
  el('cad-toggle').setAttribute('aria-pressed', showCad);
  update(true);
};

all('input[type="radio"]').forEach(radio => {
  radio.onchange = () => update(true);
});

all('[data-build]').forEach(button => {
  button.onclick = () => {
    document.querySelector(`input[name="wheel"][value="${button.dataset.build}"]`).checked = true;
    update(true);
    el('try').scrollIntoView();
    document.querySelector('input[name="wheel"]:checked').focus({preventScroll: true});
  };
});

el('rider').oninput = () => {
  document.querySelector(`input[name="size"][value="${suggested()}"]`).checked = true;
  update(true);
};

suggested();
update(true);

const views = [
  ['345 350 382 287', 'A single :ring chainring keeps the cockpit simple. Choose Gravel for the smaller ring and easier climbing.'],
  ['732 48 302 226', 'A shallow drop keeps the lower grip within reach. Taped curves give the hands a second resting position.'],
  ['99 397 313 235', 'A wide-range rear cassette, flat-mount disc caliper, and short chainstay keep the rear triangle crisp.']
];

function inspect(index) {
  const b = current();
  el('detail').innerHTML = bicycle({...b, cad: false}, 'closeup', views[index][0]);
  el('note').textContent = views[index][1].replace(':ring', b.ring);
  all('[data-view]').forEach(button => button.setAttribute('aria-pressed', +button.dataset.view === index));
}

el('zoom').onclick = () => { inspect(0); el('inspect').showModal(); };
all('[data-view]').forEach(button => button.onclick = () => inspect(+button.dataset.view));
el('close').onclick = () => el('inspect').close();
el('inspect').onclick = event => { if (event.target === el('inspect')) el('inspect').close(); };

// Paired tread diagram generated from two repeated tread patterns.
el('tread').innerHTML = [0, 1].map(i => {
  const path = i
    ? 'M-34 -6l12 4v7l-12-3zm68 0L22-2v7l12-3zM-17-5h13v8h-13zm21 0h13v8H4z'
    : 'M-23 -2l10 5m36-5-10 5M-5 0H5';
  return `<g transform="translate(${95 + 227 * i} 76) rotate(24)" stroke="currentColor" stroke-width="1" fill="none">
    <rect x="-${i ? 39 : 26}" y="-61" width="${i ? 78 : 52}" height="122" rx="6"/>
    ${Array.from({length: i ? 9 : 18}, (_, j) => `<path transform="translate(0 ${-53 + j * (i ? 13 : 6)})" d="${path}"/>`).join('')}
  </g><text x="${148 + 228 * i}" y="117" font-size="12" fill="currentColor" font-family="ui-monospace, monospace">${i ? '47' : '32'} mm</text>`;
}).join('');

el('download').onclick = () => {
  const b = current();
  const specs = [
    ['Finish', b.finish],
    ['Size', b.size],
    ['Wheels', b.wheel],
    ['Tyres', b.width],
    ['Clearance', b.clearance],
    ['Chainring', b.ring],
    ['Weight', b.weight],
    ['Concept price', b.price]
  ];
  const geoRows = [
    ['Stack', `${b.geo.stack} mm`],
    ['Reach', `${b.geo.reach} mm`],
    ['Top tube', `${b.geo.topTube} mm`],
    ['Head angle', `${b.geo.headAngle.toFixed(1)}°`],
    ['Seat angle', `${b.geo.seatAngle.toFixed(1)}°`],
    ['Chainstay', `${b.geo.chainstay} mm`],
    ['Wheelbase', `${b.geo.wheelbase} mm`],
    ['BB drop', `${b.geo.bbDrop} mm`]
  ];
  const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1680" viewBox="0 0 1440 1680" font-family="ui-monospace, Menlo, Consolas, monospace" fill="#102741">
    <rect width="1440" height="1680" fill="#f4f2ec"/>
    <rect x="44" y="44" width="1352" height="1592" fill="none" stroke="#102741" stroke-width="2"/>
    <rect x="84" y="156" width="1272" height="772" fill="#102741"/>
    <text x="84" y="110" font-family="Arial,sans-serif" font-size="56" font-weight="900" font-style="italic" letter-spacing="-3">Rillway</text>
    <text x="1356" y="96" font-size="20" text-anchor="end" letter-spacing="2.5">DWG RW–TRV–01 · REV C · SCALE 1:10</text>
    <text x="1356" y="124" font-size="16" text-anchor="end" fill="#4b5d6d" letter-spacing="1.5">ALL-ROAD ENGINEERING BUILD SHEET</text>
    ${bicycle({...b, cad: true}, 'print').replace('<svg ', '<svg x="120" y="172" width="1200" height="740" ')}
    <text x="84" y="1008" font-family="Arial,sans-serif" font-size="60" letter-spacing="-3">Traverse 01 — Size ${b.size}</text>
    <path stroke="#102741" stroke-opacity="0.3" d="M84 1036H1356M84 1344H1356M84 1568H1356"/>
    <text x="84" y="1074" font-size="15" font-weight="700" letter-spacing="2" fill="#4b5d6d">BUILD SPECIFICATION</text>
    <text x="744" y="1074" font-size="15" font-weight="700" letter-spacing="2" fill="#4b5d6d">FRAME GEOMETRY (${b.wheel.toUpperCase()})</text>
    ${specs.map(([k, v], i) => `<g transform="translate(84 ${1116 + i * 32})" font-size="20"><text fill="#4b5d6d">${k}</text><text x="610" text-anchor="end" font-weight="700">${v}</text></g>`).join('')}
    ${geoRows.map(([k, v], i) => `<g transform="translate(744 ${1116 + i * 32})" font-size="20"><text fill="#4b5d6d">${k}</text><text x="612" text-anchor="end" font-weight="700">${v}</text></g>`).join('')}
    <text x="84" y="1608" font-size="18" fill="#4b5d6d">Independent concept by Sarthak Khedkar · Illustrative specifications · No order placed</text>
    <text x="1356" y="1608" font-size="18" text-anchor="end" fill="#102741" font-weight="700">RW–TRV–01 / ${b.size}</text>
  </svg>`;
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([sheet], {type: 'image/svg+xml;charset=utf-8'}));
  link.download = `Rillway-Traverse-${b.gravel ? 'Gravel' : 'Road'}-${b.size}.svg`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 3000);
  el('feedback').textContent = 'SVG build sheet prepared. Check your downloads.';
};
