// All artwork is generated locally from the same measurements as the build sheet.
// SVG IDs are scoped so detail, full frame, CAD view and printable sheet can coexist.
const finishes = [
  ['Alpine pine', '#183729', '#799880', '#355f4d', '#b9ce91'],
  ['Kiln orange', '#802f14', '#ffad72', '#e5622d', '#ffe6af'],
  ['Mist silver', '#5c666d', '#eef5fc', '#adbcc6', '#1c2a33']
];

const geometryData = {
  XS: { stack: 528, reach: 368, topTube: 515, headAngle: 70.5, seatAngle: 74.0, chainstay: 425, wheelbase: 1006, bbDrop: 72, standover: 728, rider: '150–159 cm' },
  S:  { stack: 548, reach: 378, topTube: 532, headAngle: 71.0, seatAngle: 73.5, chainstay: 425, wheelbase: 1014, bbDrop: 72, standover: 752, rider: '160–169 cm' },
  M:  { stack: 572, reach: 389, topTube: 550, headAngle: 71.5, seatAngle: 73.0, chainstay: 425, wheelbase: 1024, bbDrop: 72, standover: 778, rider: '170–179 cm' },
  L:  { stack: 598, reach: 400, topTube: 570, headAngle: 72.0, seatAngle: 73.0, chainstay: 425, wheelbase: 1034, bbDrop: 72, standover: 806, rider: '180–189 cm' },
  XL: { stack: 624, reach: 412, topTube: 590, headAngle: 72.0, seatAngle: 72.5, chainstay: 425, wheelbase: 1052, bbDrop: 72, standover: 832, rider: '190–200 cm' }
};

function bicycle({paint, gravel, size = 'M', cad = false}, prefix, box = '0 0 1200 740') {
  const [name,shade,light,mid,decal] = finishes[paint];
  const geo = geometryData[size] || geometryData.M;
  const wheelOffset = gravel ? 6 : 0;
  const qty = gravel ? 28 : 24;
  const tire = gravel ? 214 : 216;
  const rim = gravel ? 184 : 196;
  const depth = gravel ? 16 : 25;
  const chainring = gravel ? 62 : 69;
  const repeat = (n,callback) => Array.from({length:n}, (_,i)=>callback(i)).join('');
  const gradient = (id,stops,dir='x') =>
    `<linearGradient id="${id}" x1="0%" y1="0%" x2="${dir==='x'?'100%':'0%'}" y2="${dir==='x'?'0%':'100%'}">${stops.map(([t,c])=>'<stop offset="'+t+'%" stop-color="'+c+'"/>').join('')}</linearGradient>`;
  const tube = [[0,shade],[14,mid],[26,light],[31,light],[51,mid],[80,shade],[96,shade],[100,mid]];
  const steel = [[0,'#33383a'],[18,'#81847e'],[31,'#eeeeea'],[47,'#c3c4bc'],[73,'#474847'],[89,'#222325'],[100,'#a4a69f']];
  const carbon = [[0,'#151713'],[21,'#494b48'],[39,'#323432'],[82,'#10110e'],[100,'#292c27']];
  const rotorColor = [[0,'#5d646b'],[35,'#dde4ea'],[55,'#9da6ae'],[80,'#3e4348'],[100,'#cbd2d9']];
  const definitions = `<defs>
    ${gradient('lacquer',tube)}${gradient('lacquerH',tube,'y')}
    ${gradient('chrome',steel)}${gradient('chromeH',steel,'y')}
    ${gradient('black',carbon)}${gradient('blackH',carbon,'y')}
    ${gradient('rotor',rotorColor)}
    <radialGradient id="shadow"><stop stop-color="#0a1624" stop-opacity=".48"/><stop offset="1" stop-color="#0a1624" stop-opacity="0"/></radialGradient>
    <radialGradient id="rubber"><stop offset=".92" stop-color="#222320"/><stop offset=".97" stop-color="#3c3d38"/><stop offset=".99" stop-color="#191a18"/><stop offset="1" stop-color="#080908"/></radialGradient>
    <pattern id="tape" width="7" height="7" patternTransform="rotate(26)" patternUnits="userSpaceOnUse"><path d="M0 0V7" stroke="#ffffff" stroke-opacity=".22" stroke-width="2"/></pattern>
    <path id="rimtext" d="M-${rim-9} 0a${rim-9} ${rim-9} 0 1 1 ${2*(rim-9)} 0"/>
    <path id="tiretext" d="M-${tire-12} 0a${tire-12} ${tire-12} 0 1 1 ${2*(tire-12)} 0"/>
    <g id="wheel">
      <circle r="${tire}" fill="url(#rubber)"/>
      <circle r="${rim+(gravel?12:8)}" fill="none" stroke="${gravel?'#b7895c':'#c2986d'}" stroke-width="${gravel?20:13}"/>
      <circle r="${rim+2}" stroke="#5b452f" stroke-width="2" fill="none"/>
      <circle r="${tire-3}" stroke="${gravel?'#8c897f':'#686862'}" stroke-width="${gravel?5.5:2}" stroke-dasharray="${gravel?'6 4':'1 2.5'}" fill="none" opacity="${gravel?.7:.5}"/>
    </g>
    <mask id="ring" maskUnits="userSpaceOnUse" x="-230" y="-230" width="460" height="460"><circle r="225" fill="white"/><circle r="${rim-depth}" fill="black"/></mask>
    <g id="assembled">
      <g mask="url(#ring)"><use href="#wheel"/><circle r="${rim}" fill="url(#blackH)"/></g>
      <circle r="${rim-3}" stroke="#757a7e" fill="none" stroke-width="1"/>
      <circle r="${rim-depth+1}" stroke="#0c0e10" fill="none" stroke-width="2.4"/>
      ${repeat(qty, i=>`<g transform="rotate(${i*360/qty})">
        <path d="M${i%2?-14:14} -1 0 -${rim-depth}" stroke="${i%3?'#2a2d30':'#7e8388'}" stroke-width="1.5" fill="none"/>
        <path d="M0 -${rim-depth}v8" stroke="#131618" stroke-width="3"/>
      </g>`)}
      ${repeat(3, i=>`<g transform="rotate(${i*120+11})">
        <text font-size="${gravel?10:14}" fill="#9ea3a8" font-style="italic" font-weight="bold" letter-spacing="2"><textPath href="#rimtext" startOffset="41%">RW / ${gravel?'GR47':'AR32'}</textPath></text>
      </g>`)}
      <text font-size="8" fill="#241911" font-weight="bold" letter-spacing="1.6"><textPath href="#tiretext" startOffset="44%">RILLWAY  •  ${gravel?'47–584':'32–622'}</textPath></text>
      <path d="M0 ${rim-depth}v-22" stroke="#191b1c" stroke-width="4"/><path d="M0 ${rim-depth-18}v-6" stroke="#c3b489" stroke-width="3"/>
      <circle r="48" stroke="url(#rotor)" stroke-width="8" fill="none"/>
      <circle r="48" stroke="#363b40" stroke-width="2.6" stroke-dasharray="3.5 4.5" fill="none"/>
      <circle r="41" stroke="#53595f" stroke-width="1" fill="none"/>
      ${repeat(6,i=>'<path transform="rotate('+60*i+')" d="M-4 -13Q13 -18 13 -45l-5 -2Q6 -30 -11 -19Z" fill="#7c8084" stroke="#3c4044"/>')}
      <circle r="21" fill="url(#chromeH)"/><circle r="18" fill="#131517"/><circle r="11" fill="url(#chrome)"/>
    </g>
  </defs>`;
  // Rounded tubes are drawn on local axes so each specular highlight follows the tube.
  function tubePath(x1,y1,x2,y2,w,h, material='lacquerH') {
    const a=Math.atan2(y2-y1,x2-x1)*180/Math.PI;
    const l=Math.hypot(x2-x1,y2-y1);
    return `<path transform="translate(${x1} ${y1}) rotate(${a})" d="M0 ${-w/2}L${l} ${-h/2}Q${l+5} 0 ${l} ${h/2}L0 ${w/2}Q-5 0 0 ${-w/2}" fill="url(#${material})"/>`;
  }
  const wheels = [244,956].map((x,i)=>`<g transform="translate(${x} 500)"><g class="spin" transform="rotate(${i?16:-20})"><use href="#assembled"/></g></g>`).join('');
  const saddle = `
    ${tubePath(428,222,383,84,22,22,'blackH')}
    <path d="M320 61q3 24 47 24h41l45-26" fill="none" stroke="#1b1d1a" stroke-width="6"/>
    <path d="M286 42C321 38 346 58 380 55l86-4q19 0 19 10l-17 5-109 4q-50 4-77-16z" fill="url(#blackH)" stroke="#131412" stroke-width="2"/>
    <path d="M293 46q43 13 72 12l106-5" stroke="#7c7f7c" fill="none" stroke-width="1.8"/>
    <rect x="363" y="78" width="33" height="15" rx="6" fill="#212220"/>
    <circle cx="375" cy="85" r="4" fill="url(#chrome)"/>
    ${tubePath(418,190,414,178,28,28,'blackH')}
    <path d="M399 143l-5-16m9 15-5-16m9 15-5-16" stroke="#a9aca8" stroke-width="1"/>
  `;
  const frame = `
    ${tubePath(244,500,438,249,11,15)}
    ${tubePath(244,500,527,536,14,29)}
    ${tubePath(420,190,528,537,28,37)}
    ${tubePath(424,206,812,156,22,32)}
    ${tubePath(524,535,837,251,42,53)}
    ${tubePath(806,141,846,276,45,39)}
    <path d="M826 277Q856 318 929 485l18 21q13 11 18-7l-53-121-49-109Z" fill="url(#lacquer)"/>
    <path d="M862 288 949 486" stroke="${light}" stroke-width="2.6" opacity=".62"/>
    <path d="M872 313l19 41m-13-45 19 41m-13-44 19 41" stroke="${decal}" stroke-width="3"/>
    <rect x="899" y="460" width="24" height="14" rx="3" transform="rotate(66 911 467)" fill="#1b1e21" stroke="#4d5359" stroke-width="1"/>
    <circle cx="957" cy="500" r="11.5" fill="#171a1c"/><circle cx="957" cy="500" r="5" fill="url(#chrome)"/>
    <path d="M431 219q11-2 19 10l-7-15 29-4-40-1Z" fill="${mid}"/>
    <text x="0" y="0" transform="translate(612 475) rotate(-42) scale(1.27 1)" font-family="Arial,sans-serif" font-size="41" letter-spacing="-2.5" font-weight="900" font-style="italic" fill="${decal}">Rillway</text>
    <text transform="translate(479 204) rotate(-7.3)" font-size="9" font-weight="bold" letter-spacing="1.3" fill="${decal}">TRAVERSE • 01</text>
    <path d="M433 281l28-9m-26 15 28-9m-26 15 28-9" stroke="${decal}" stroke-width="3"/>
    ${[[466,362],[479,405],[621,410],[654,380],[275,447],[287,432],[895,382],[908,412]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3.6" stroke="#171819" fill="url(#chrome)"/>').join('')}
  `;
  const bars = `
    ${tubePath(803,141,790,95,38,33,'blackH')}
    ${tubePath(790,104,897,100,24,28,'blackH')}
    ${tubePath(798,124,794,111,37,36,'blackH')}
    <path d="M777 106l-3-15 39-3 2 13M879 87l27-3 3 30-28 1Z" fill="url(#black)"/>
    <path d="M798 119l-9-29" stroke="#73756d" stroke-width="2"/>
    <circle cx="898" cy="101" r="13" fill="#171814" stroke="#61625c" stroke-width="2"/>
    <path d="M906 103l30 8q40 7 40 53c1 46-27 62-92 61" fill="none" stroke="#171915" stroke-width="25" stroke-linecap="round"/>
    <path d="M906 103l30 8q40 7 40 53c1 46-27 62-92 61" fill="none" stroke="url(#tape)" stroke-width="25"/>
    <path d="M931 109q15-7 29-30l15-5q24 17 7 64l-14 11-21-27Z" fill="url(#black)" stroke="#161816" stroke-width="3"/>
    <path d="M981 130q19 36 3 71l-7 1q13-48-10-65M879 212h9v26h-9z" fill="#161713"/>
    <path d="M933 114q-8 115-93 114" fill="none" stroke="#181b16" stroke-width="3"/>
    <path d="M946 120q-17 131-108 129" fill="none" stroke="#181b16" stroke-width="2"/>
  `;
  const gears = `
    <g transform="translate(244 500)">
      ${repeat(8,i=>'<circle r="'+(56-i*5.3)+'" fill="url(#chrome)" stroke="#31342e" stroke-width="3" stroke-dasharray="4 3"/>')}
      <circle r="15" fill="url(#black)"/><circle r="7" fill="url(#chrome)"/>
    </g>
    <rect x="292" y="458" width="28" height="13" rx="3" fill="#1c2023" stroke="#53595f" stroke-width="1"/>
    <g transform="translate(525 536)">
      <circle r="${chainring-2}" fill="none" stroke="#222421" stroke-width="10"/>
      <circle r="${chainring}" fill="none" stroke="#0d100d" stroke-width="7" stroke-dasharray="6 4"/>
      <circle r="${chainring-14}" fill="none" stroke="#30312d" stroke-width="7"/>
      ${repeat(5,i=>`<g transform="rotate(${i*72})"><path d="M-9 -16l-7 -${chainring-37}h35L12 -9Z" fill="url(#black)"/><circle cy="-${chainring-27}" r="5" fill="url(#chrome)"/></g>`)}
      <circle r="25" fill="url(#blackH)"/><circle r="13" fill="url(#chrome)"/>
    </g>
    ${['stroke="#181a16" stroke-width="7"','stroke="#b9b8ac" stroke-width="4" stroke-dasharray="6 2"'].map(stroke=>`<path d="M242 466 526 ${536-chainring}A${chainring} ${chainring} 0 0 1 525 ${536+chainring}L294 612Q268 615 279 580l-52-52Q187 475 242 466Z" fill="none" ${stroke}/>`).join('')}
    <path d="M240 500 211 537 228 566 261 554 298 601" fill="none" stroke="#171916" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M212 524l48-3 8 28-50 7Z" fill="url(#blackH)"/>
    <circle cx="292" cy="595" r="15" fill="#1c1f18"/><circle cx="292" cy="595" r="7" fill="url(#chrome)"/>
    ${tubePath(526,536,634,590,31,19,'blackH')}
    <circle cx="525" cy="536" r="14" fill="#191b17" stroke="#555851" stroke-width="3"/>
    <circle cx="525" cy="536" r="6" fill="#080906"/>
    <path d="M609 584h50v11h-50zm-212-111h45v11h-45z" fill="#181a17"/>
  `;
  const blueprintOverlay = cad ? `
    <g class="cad-layer" fill="none" font-family="ui-monospace, 'SF Mono', 'Courier New', monospace" font-size="13" letter-spacing="0.8">
      <!-- Reference axis lines -->
      <path d="M244 500H956" stroke="#8fd3ff" stroke-width="1.2" stroke-dasharray="6 4" opacity="0.65"/>
      <path d="M525 140V688" stroke="#8fd3ff" stroke-width="1" stroke-dasharray="5 5" opacity="0.5"/>
      <path d="M244 500V700M956 500V700" stroke="#8fd3ff" stroke-width="1" stroke-dasharray="3 4" opacity="0.55"/>
      <!-- Wheelbase dimension -->
      <path d="M244 686H956" stroke="#c7ebff" stroke-width="1.4"/>
      <path d="M244 678v16M956 678v16" stroke="#c7ebff" stroke-width="1.4"/>
      <rect x="524" y="672" width="152" height="26" rx="3" fill="#102741" stroke="#8fd3ff" stroke-width="1"/>
      <text x="600" y="689" text-anchor="middle" fill="#eaf6ff" font-weight="600">WB ${geo.wheelbase + wheelOffset} MM</text>
      <!-- Stack dimension -->
      <path d="M770 156H860M525 536H860M848 156V536" stroke="#8fd3ff" stroke-width="1.2"/>
      <path d="M842 156h12M842 536h12" stroke="#8fd3ff" stroke-width="1.2"/>
      <rect x="858" y="330" width="96" height="24" rx="3" fill="#102741" stroke="#8fd3ff" stroke-width="1"/>
      <text x="906" y="346" text-anchor="middle" fill="#eaf6ff">ST ${geo.stack}</text>
      <!-- Reach dimension -->
      <path d="M525 102H806M806 102V148" stroke="#8fd3ff" stroke-width="1.2"/>
      <path d="M525 96v12M806 96v12" stroke="#8fd3ff" stroke-width="1.2"/>
      <rect x="614" y="88" width="102" height="24" rx="3" fill="#102741" stroke="#8fd3ff" stroke-width="1"/>
      <text x="665" y="104" text-anchor="middle" fill="#eaf6ff">RC ${geo.reach}</text>
      <!-- Chainstay dimension -->
      <path d="M244 590L525 626" stroke="#8fd3ff" stroke-width="1.1" stroke-dasharray="4 3"/>
      <text x="380" y="628" text-anchor="middle" fill="#b8e4ff" font-size="11.5">CS ${geo.chainstay + wheelOffset} MM</text>
      <!-- Angle arcs -->
      <text x="488" y="255" fill="#d9f2ff" font-size="11.5" font-weight="600">${geo.seatAngle.toFixed(1)}°</text>
      <text x="762" y="242" fill="#d9f2ff" font-size="11.5" font-weight="600">${geo.headAngle.toFixed(1)}°</text>
      <text x="536" y="576" fill="#b8e4ff" font-size="11.5">BB −${geo.bbDrop + (gravel ? 2 : 0)}</text>
      <!-- Crosshair nodes -->
      ${[[244,500],[956,500],[525,536],[806,141],[424,206]].map(([cx,cy])=>
        `<g stroke="#8fd3ff" stroke-width="1.3"><circle cx="${cx}" cy="${cy}" r="7" fill="none"/><path d="M${cx-12} ${cy}h24M${cx} ${cy-12}v24"/></g>`
      ).join('')}
    </g>
  ` : '';
  const outer = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" role="img" aria-label="Traverse 01 in ${name} with ${gravel?'gravel':'road'} wheels, size ${size}" font-family="Arial,sans-serif">
    ${definitions}
    <ellipse cx="600" cy="708" rx="593" ry="31" fill="url(#shadow)" opacity="${cad?'.24':'.38'}"/>
    ${[244,956].map(x=>'<ellipse cx="'+x+'" cy="'+(501+tire)+'" rx="156" ry="10" fill="url(#shadow)"/>').join('')}
    ${wheels}
    ${tubePath(525,536,418,480,29,20,'blackH')}
    ${saddle}${frame}${bars}${gears}${blueprintOverlay}
  </svg>`;
  return outer.replaceAll('id="','id="'+prefix).replaceAll('url(#','url(#'+prefix).replaceAll('href="#','href="#'+prefix);
}
