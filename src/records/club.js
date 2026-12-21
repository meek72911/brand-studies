const catalog = [
  {
    title: 'Echo Cut',
    artist: 'Bina Roy',
    genre: 'Breaks',
    bpm: 120,
    base: 45,
    mood: 'Kinetic',
    tags: ['Kinetic', 'Percussive', 'Warm sub'],
    labelColor: '#e84d1d',
    note: 'A clipped bass pulse and a bright offbeat melody. Start here if you like your drums up front.'
  },
  {
    title: 'Distant Keys',
    artist: 'Slow Colour',
    genre: 'Ambient',
    bpm: 75,
    base: 50,
    mood: 'Late-night',
    tags: ['Late-night', 'Glassy keys', 'Slow drift'],
    labelColor: '#e6e888',
    note: 'Spacious, glassy keys drift over a slow chord change. Best for the last stretch of a night train.'
  },
  {
    title: 'Soft Exit',
    artist: 'Mint Tapes',
    genre: 'Electronic',
    bpm: 105,
    base: 54,
    mood: 'Kinetic',
    tags: ['Kinetic', 'Sunny arps', 'Locked kick'],
    labelColor: '#e4f454',
    note: 'A springy high line dances over a low, even kick. The sunniest cut in this crate.'
  },
  {
    title: 'Fieldwork',
    artist: 'Dusk',
    genre: 'Ambient',
    bpm: 60,
    base: 43,
    mood: 'Deep focus',
    tags: ['Deep focus', 'Analog haze', 'Subtle pulse'],
    labelColor: '#7af2b8',
    note: 'Long, overlapping tones leave room for the low end to linger. A quiet side for early mornings.'
  },
  {
    title: 'Half Life',
    artist: 'Moon Bus',
    genre: 'Breaks',
    bpm: 135,
    base: 48,
    mood: 'Late-night',
    tags: ['Late-night', 'Broken beat', 'Night bus'],
    labelColor: '#e05824',
    note: 'A broken rhythm with a descending bass figure. For the ride home after the last set.'
  },
  {
    title: 'Push / Pull',
    artist: 'Cut Circuit',
    genre: 'Electronic',
    bpm: 150,
    base: 40,
    mood: 'Deep focus',
    tags: ['Deep focus', 'Wiry acid', 'Closing cut'],
    labelColor: '#beff33',
    note: 'A fast, wiry pattern over a locked kick. The closing track that brings the floor back.'
  }
];

const $ = id => document.getElementById(id);
let index = 0;
let activeMood = 'All';
let ctx;
let gainNode;
let source;
let timer;
const saved = new Set();

function formatTime(sec) {
  const s = Math.max(0, Math.min(16, Math.floor(sec)));
  return '00:' + String(s).padStart(2, '0');
}

function stop() {
  clearInterval(timer);
  if (source) {
    source.onended = null;
    try { source.stop(); } catch {}
    source.disconnect();
    source = null;
  }
  $('play').textContent = '▶ Play sample';
  $('play').setAttribute('aria-pressed', 'false');
  $('on-air').textContent = 'Standby';
  document.body.classList.remove('on');
  document.querySelector('progress').value = 0;
  $('elapsed').textContent = '00:00';
}

// Render an original 16-second pattern into a mono PCM buffer. No audio leaves the browser.
function synth(i) {
  const { genre, bpm, base } = catalog[i];
  const sr = 24000;
  const buf = ctx.createBuffer(1, 16 * sr, sr);
  const data = buf.getChannelData(0);
  const step = 30 / bpm;
  const sequences = [
    [0, 7, 12, 3, 10, 5, 3, 7],
    [0, 3, 7, 10, 12, 10, 7, 3],
    [0, 4, 7, 11, 14, 7, 4, 11],
    [0, 5, 10, 14, 12, 10, 5, 7],
    [12, 10, 7, 3, 5, 3, 0, -2],
    [0, 12, 3, 7, 5, 3, 10, 7]
  ];
  const seq = sequences[i];
  const ambient = genre === 'Ambient';
  for (let j = 0; j * step < 16; j++) {
    const f = 440 * 2 ** ((base + seq[j % 8] + 12 - 69) / 12);
    const start = Math.floor(j * step * sr);
    const kick = genre === 'Breaks' ? [0, 3, 6].includes(j % 8) : j % 2 === 0;
    for (let k = 0; k < sr * (ambient ? 2.4 : 0.65) && k + start < data.length; k++) {
      const t = k / sr;
      const a = 2 * Math.PI * t;
      let value = 0.16 * Math.min(1, t * 65) * Math.exp(-t * (ambient ? 2 : 8)) * (Math.sin(a * f) + 0.32 * Math.sin(a * f * 1.501));
      if (kick && !ambient) value += 0.28 * Math.sin(54 * a + 5 * (1 - Math.exp(-47 * t))) * Math.exp(-15 * t);
      if (!ambient && j % 2) value += 0.07 * Math.sin(7301 * a + Math.sin(1318 * a) * 7) * Math.exp(-55 * t);
      data[start + k] += value * Math.min(1, (data.length - start - k) / 4000);
    }
  }
  return buf;
}

$('play').onclick = async () => {
  if (source) {
    stop();
    return;
  }
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (!gainNode) {
      gainNode = ctx.createGain();
      gainNode.gain.value = Number($('gain').value);
      gainNode.connect(ctx.destination);
    }
    await ctx.resume();
    stop();
    source = ctx.createBufferSource();
    source.buffer = synth(index);
    source.connect(gainNode);
    source.onended = stop;
    source.start();
    const start = ctx.currentTime;
    timer = setInterval(() => {
      const elapsed = ctx.currentTime - start;
      document.querySelector('progress').value = elapsed;
      $('elapsed').textContent = formatTime(elapsed);
    }, 120);
    document.body.classList.add('on');
    $('play').textContent = '■ Stop sample';
    $('play').setAttribute('aria-pressed', 'true');
    $('on-air').textContent = 'On air';
    $('notice').textContent = '';
  } catch {
    stop();
    $('notice').textContent = 'Playback unavailable. Allow audio in your browser to listen.';
  }
};

$('gain').oninput = () => {
  const val = Number($('gain').value);
  $('gain-val').textContent = Math.round(val * 100) + '%';
  if (gainNode) gainNode.gain.value = val;
};

function updateSaveUI() {
  const count = saved.size;
  $('download').disabled = !count;
  $('counter').textContent = 'Saved (' + count + ')';
  $('export-summary').textContent =
    count + (count === 1 ? ' record saved to crate' : ' records saved to crate');
  $('keep').textContent = saved.has(index) ? '✓ Saved' : '+ Save';
  $('keep').setAttribute('aria-pressed', String(saved.has(index)));
}

function toggleSave(i) {
  if (saved.has(i)) saved.delete(i);
  else saved.add(i);
  crate();
}

function crate() {
  const genreFilter = $('filter').value;
  $('albums').replaceChildren();

  catalog.forEach((rec, i) => {
    if (genreFilter !== 'All records' && genreFilter !== rec.genre && !(genreFilter === 'Saved' && saved.has(i))) return;
    if (activeMood !== 'All' && rec.mood !== activeMood) return;

    const card = document.createElement('article');
    card.className = 'album-card' + (i === index ? ' is-current' : '');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'album-select';
    btn.innerHTML =
      '<div class="album-art-wrap">' +
        '<img loading="lazy" alt="' + rec.title + ' record sleeve" src="lp' + i + '.webp">' +
        (i === index ? '<span class="deck-badge">On deck</span>' : '') +
      '</div>' +
      '<div class="album-meta-top">' +
        '<span>SB–00' + (i + 1) + ' · ' + rec.genre.toUpperCase() + '</span>' +
        '<span>' + rec.bpm + ' BPM</span>' +
      '</div>' +
      '<span class="album-title">' + rec.title + (saved.has(i) ? ' ✓' : '') + '</span>' +
      '<span class="album-sub">' + rec.artist + '</span>';
    btn.onclick = () => {
      show(i);
      $('play').focus({ preventScroll: true });
      $('deck').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const foot = document.createElement('div');
    foot.className = 'card-foot';

    const moodTag = document.createElement('span');
    moodTag.className = 'card-mood';
    moodTag.textContent = rec.mood;

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'quick-save';
    saveBtn.textContent = saved.has(i) ? '✓ Saved' : '+ Save';
    saveBtn.setAttribute('aria-pressed', String(saved.has(i)));
    saveBtn.setAttribute('aria-label', (saved.has(i) ? 'Remove ' : 'Save ') + rec.title + (saved.has(i) ? ' from crate' : ' to crate'));
    saveBtn.onclick = e => {
      e.stopPropagation();
      toggleSave(i);
    };

    foot.append(moodTag, saveBtn);
    card.append(btn, foot);
    $('albums').append(card);
  });

  if (!$('albums').children.length) {
    const empty = document.createElement('p');
    empty.className = 'empty-crate';
    empty.textContent = genreFilter === 'Saved'
      ? 'Save a record above to start a crate list.'
      : 'No records match this genre and mood combination.';
    $('albums').append(empty);
  }

  updateSaveUI();
}

function show(i) {
  stop();
  index = (i + catalog.length) % catalog.length;
  const rec = catalog[index];
  $('title').textContent = rec.title;
  $('artist').textContent = rec.artist;
  $('liner').textContent = rec.note;
  $('serial').textContent = 'SB–00' + (index + 1) + ' · ' + rec.genre.toUpperCase() + ' · ' + rec.bpm + ' BPM · 33⅓ RPM';
  $('label-cat').textContent = 'SB–00' + (index + 1);
  document.documentElement.style.setProperty('--label-hue', rec.labelColor);
  $('mood-tags').innerHTML = rec.tags.map(t => '<li>' + t + '</li>').join('');

  $('art').classList.remove('swap');
  void $('art').offsetWidth;
  $('art').src = 'lp' + index + '.webp';
  $('art').alt = rec.title + ' record sleeve';
  $('art').classList.add('swap');

  $('position').textContent = '0' + (index + 1) + ' / 0' + catalog.length;
  $('notice').textContent = '';
  crate();
}

$('keep').onclick = () => toggleSave(index);
$('prev').onclick = () => show(index - 1);
$('next').onclick = () => show(index + 1);
$('filter').onchange = crate;

document.querySelectorAll('.pill[data-mood]').forEach(pill => {
  pill.onclick = () => {
    activeMood = pill.dataset.mood;
    document.querySelectorAll('.pill[data-mood]').forEach(p => {
      const on = p === pill;
      p.classList.toggle('active', on);
      p.setAttribute('aria-pressed', String(on));
    });
    crate();
  };
});

$('counter').onclick = () => {
  $('filter').value = 'Saved';
  activeMood = 'All';
  document.querySelectorAll('.pill[data-mood]').forEach(p => {
    const on = p.dataset.mood === 'All';
    p.classList.toggle('active', on);
    p.setAttribute('aria-pressed', String(on));
  });
  crate();
};

$('download').onclick = () => {
  const lines = [
    'SIDE B CLUB / Listening crate',
    'Saved records: ' + saved.size,
    '',
    ...[...saved].map((i, idx) => {
      const r = catalog[i];
      return String(idx + 1).padStart(2, '0') + '. ' + r.title + ' — ' + r.artist + ' (' + r.genre + ' · ' + r.bpm + ' BPM · ' + r.mood + ')';
    }),
    '',
    'Six fictional releases · Original 16-second synth sketches · Side B Club.'
  ];
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
  a.download = 'Side-B-Club.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  $('notice').textContent = 'Downloaded Side-B-Club.txt (' + saved.size + ' saved).';
};

// Keyboard deck shortcuts (ignored inside form inputs)
window.addEventListener('keydown', e => {
  if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
  if (e.code === 'ArrowRight') show(index + 1);
  else if (e.code === 'ArrowLeft') show(index - 1);
  else if (e.code === 'Space' && document.activeElement === document.body) {
    e.preventDefault();
    $('play').click();
  }
});

window.addEventListener('pagehide', stop);
show(0);
