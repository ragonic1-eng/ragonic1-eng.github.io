// Night Market Guard: an original lane-defence mini game for the Taiwan Passport (code-drawn, no image model).
// Bao's snack stall is at the left of a Taiwan night-market street. Cheeky rain puffs drift in through the 夜市 gate
// on the right; the snack team stops them. Every helper has its own health, power, speed and skill, and its own
// idle, attack and hurt animation, drawn frame by frame in drawHelper().
(() => {
const COLS = 8, ROWS = 5, START_GLOW = 150;
const HELPERS = {
  lantern: { name: 'Sky Lantern', icon: 'lantern', cost: 50, recharge: 5, hp: 6, health: 2, power: 1, speed: 2, skill: 'Glow Drop + Spark',
             desc: 'Makes ✨ glow to buy helpers, and zaps a tiny spark at puffs that come close.', glowEvery: 10, zapEvery: 3, zapRange: 2.5, dmg: 1 },
  tea:     { name: 'Bubble Tea', icon: 'bubble-tea', cost: 100, recharge: 5, hp: 6, health: 2, power: 3, speed: 4, skill: 'Pearl Shot',
             desc: 'Shoots chewy tapioca pearls all the way down its row.', rate: 1.4, dmg: 1 },
  tower:   { name: 'Taipei 101', icon: 'taipei-101', cost: 50, recharge: 16, hp: 40, health: 5, power: 2, speed: 2, skill: 'Lightning Rod',
             desc: 'Super strong and tall. Zaps any puff that tries to nibble it.', rate: 1.2, dmg: 1 },
  ice:     { name: 'Shaved Ice', icon: 'ice-cream', cost: 150, recharge: 7, hp: 6, health: 2, power: 3, speed: 3, skill: 'Frosty Scoop',
             desc: 'Throws icy scoops that make puffs slow and shivery.', rate: 1.9, dmg: 1, slow: 3 },
  pot:     { name: 'Hot Pot', icon: 'hot-pot', cost: 125, recharge: 22, hp: 99, health: 5, power: 5, speed: 1, skill: 'Steam Burst',
             desc: 'Bubbles up, then whooshes hot steam on every puff around it.', fuse: 1.3, dmg: 30, radius: 1.6 },
};
const PUFFS = {
  drizzle: { name: 'Drizzle', icon: 'rain', hp: 5, speed: .22, size: .95, bite: 1, desc: 'A cheeky little rain cloud.' },
  puffy:   { name: 'Big Puffy', icon: 'cloud', hp: 11, speed: .19, size: 1.05, bite: 1, desc: 'Fluffier, so it takes more hits.' },
  brolly:  { name: 'Brolly Drizzle', icon: 'rain', hp: 5, shield: 7, speed: .2, size: .95, bite: 1, desc: 'Hides behind an umbrella. Pop it off!' },
  typhoon: { name: 'Tiny Typhoon', icon: 'cloud', hp: 48, speed: .1, size: 1.55, bite: 2, boss: true, desc: 'The big swirly boss of the rain puffs.' },
};
const ENEMIES = { ...PUFFS };
for (const [k, z] of Object.entries(Zombies.TYPES)) ENEMIES[k] = { ...z, zombie: true, size: z.size || 1 };
// [seconds, enemy, how many, big wave]
const LEVELS = [
  { name: 'Lantern Lane', team: ['lantern', 'tea'], tip: 'Tap a helper card, then tap the street to put it there. Tap the glowing ✨ to collect it!',
    waves: [[22, 'drizzle'], [38, 'drizzle'], [50, 'drizzle'], [60, 'drizzle'], [70, 'drizzle'], [86, 'drizzle', 3, 1]] },
  { name: 'Rainy Raohe', team: ['lantern', 'tea', 'tower'], tip: 'Street zombies are coming! Put Taipei 101 in front to protect your bubble teas!',
    waves: [[20, 'drizzle'], [32, 'zombie'], [42, 'puffy'], [52, 'drizzle', 2], [64, 'zombie'], [74, 'puffy'], [90, 'zombie', 2, 1], [92, 'drizzle', 2]] },
  { name: 'Frosty Shilin', team: ['lantern', 'tea', 'tower', 'ice'], tip: 'Shaved Ice makes them slow. Knock the lanterns off the zombies\' heads!',
    waves: [[20, 'drizzle'], [30, 'brolly'], [40, 'zombie', 2], [52, 'lanternhead'], [60, 'brolly'], [70, 'puffy', 2], [88, 'lanternhead', 2, 1], [90, 'zombie', 2]] },
  { name: 'Steamy Street', team: ['lantern', 'tea', 'tower', 'ice', 'pot'], tip: 'Scooter zombies are fast! Hot Pot goes WHOOSH where lots of them are.',
    waves: [[18, 'zombie'], [28, 'puffy'], [38, 'lanternhead', 2], [50, 'scooter'], [60, 'signhead'], [72, 'brolly', 2], [90, 'zombie', 3, 1], [92, 'scooter'], [94, 'signhead']] },
  { name: 'Typhoon Night', team: ['lantern', 'tea', 'tower', 'ice', 'pot'], tip: 'A Tiny Typhoon AND zombies! Get lots of bubble teas ready.',
    waves: [[18, 'drizzle'], [28, 'zombie', 2], [40, 'signhead'], [50, 'scooter', 2], [62, 'lanternhead', 2], [76, 'puffy', 2], [96, 'typhoon', 1, 1], [98, 'zombie', 2], [104, 'scooter']] },
  { name: 'Zombie Parade', team: ['lantern', 'tea', 'tower', 'ice', 'pot'], tip: 'Big Grumble hides behind a giant shop sign. Save a Hot Pot for him!',
    waves: [[16, 'zombie'], [26, 'lanternhead'], [36, 'scooter'], [44, 'zombie', 2], [54, 'signhead'], [64, 'scooter', 2], [74, 'lanternhead', 2], [96, 'grumble', 1, 1], [98, 'signhead', 2], [104, 'zombie', 3]] },
];

const pips = (n, of = 5) => '●'.repeat(n) + `<span class="off">${'●'.repeat(of - n)}</span>`;
function teamCard(k, locked) {
  const h = HELPERS[k];
  return `<div class="g-card ${locked ? 'locked' : ''}"><img class="anim-${k}" src="${ICON(h.icon)}" alt=""><b>${locked ? '???' : h.name}</b>
    <span class="skill">⚡ ${h.skill}</span><p>${h.desc}</p>
    <dl><dt>❤️ Health</dt><dd>${pips(h.health)}</dd><dt>💥 Power</dt><dd>${pips(h.power)}</dd><dt>⏩ Speed</dt><dd>${pips(h.speed)}</dd><dt>✨ Cost</dt><dd>${h.cost}</dd></dl></div>`;
}
function puffCard(k) {
  const p = ENEMIES[k];
  const pic = p.zombie ? `<img class="anim-z" src="${Zombies.card(k)}" alt="">` : `<img class="anim-${p.icon}" src="${ICON(p.icon)}" alt="">`;
  return `<div class="g-card enemy">${pic}<b>${p.name}</b><span class="skill">${p.boss ? (p.zombie ? '👑 Boss' : '🌀 Boss') : p.zombie ? '🧟 Zombie' : '🌧️ Puff'}</span><p>${p.desc}</p></div>`;
}
const loadSave = async () => (await DB.kget('guard')) || { beaten: 0, stars: {} };

routes.guard = async n => {
  const save = await loadSave();
  if (n && LEVELS[n - 1] && n <= save.beaten + 1) return play(n, save);
  const have = LEVELS[Math.min(save.beaten, LEVELS.length - 1)].team;
  app.innerHTML = `<div class="screen guard-menu">
    ${bar('🏮 Night Market Guard', "Keep the rain puffs and street zombies away from Bao's snack stall!", '#/')}
    <div class="g-levels">${LEVELS.map((L, i) => {
      const open = i <= save.beaten, st = save.stars[i + 1] || 0;
      return `<button class="g-level ${open ? '' : 'locked'}" ${open ? `data-go="#/guard/${i + 1}"` : 'data-lock'}><b>${open ? i + 1 : '🔒'}</b><span>${L.name}</span><em>${st ? '⭐'.repeat(st) : ''}</em></button>`;
    }).join('')}</div>
    <h2 class="g-h">Meet the snack team</h2>
    <div class="g-team">${Object.keys(HELPERS).map(k => teamCard(k, !have.includes(k))).join('')}</div>
    <h2 class="g-h">Watch out for…</h2>
    <div class="g-team">${Object.keys(ENEMIES).map(puffCard).join('')}</div>
  </div>`;
  $$('[data-lock]').forEach(b => b.onclick = () => toast('Win the level before to open this one! 🔒'));
};

// SVG pictures drawn once into little canvases, so the game draws them fast on an iPad
const sprCache = {};
function raster(src, px = 240) {
  return sprCache[src] || (sprCache[src] = loadImg(src).then(img => {
    const r = (img.naturalHeight || img.height) / (img.naturalWidth || img.width) || 1, c = document.createElement('canvas');
    c.width = px; c.height = Math.round(px * r); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c;
  }));
}
const easeBack = x => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);
const RAINBOW = ['#e5533d', '#f28c28', '#f2b632', '#4f9a4f', '#4f9fd6', '#8e5aa8', '#d9577f'];

async function play(n, save) {
  const L = LEVELS[n - 1];
  app.innerHTML = `<div class="screen guard">
    ${bar(`Level ${n}: ${L.name}`, 'Night Market Guard', '#/guard')}
    <div class="g-hud">
      <div class="g-glow" id="g-glow"><span>✨</span><b>${START_GLOW}</b></div>
      <div class="g-cards">${L.team.map(k => `<button class="g-seed" data-k="${k}" data-quiet aria-label="${HELPERS[k].name}, ${HELPERS[k].cost} glow"><img src="${ICON(HELPERS[k].icon)}" alt=""><b>✨${HELPERS[k].cost}</b><i class="cd"></i></button>`).join('')}</div>
      <div class="g-lives" id="g-lives" aria-label="Lives"></div>
      <button class="g-pause" id="g-pause" data-quiet aria-label="Pause">⏸️</button>
    </div>
    <div class="g-board"><canvas id="g-cv"></canvas><div class="g-banner" id="g-banner"></div><div class="g-over" id="g-over"><div class="g-panel"><h2>Getting the snacks ready…</h2></div></div></div>
    <div class="g-prog" aria-hidden="true"><i id="g-prog"></i><span>🌧️</span></div>
  </div>`;
  const cv = $('#g-cv'), g = cv.getContext('2d'), over = $('#g-over');
  const spr = {};
  const icons = [...new Set([...L.team.map(k => HELPERS[k].icon), ...Object.values(PUFFS).map(p => p.icon), 'umbrella', 'star'])];
  await Promise.all([...icons.map(async k => spr[k] = await raster(ICON(k))), raster(BAO('wave'), 300).then(c => spr.bao = c), Zombies.ready]);
  const fam = await Family.list();   // our own family, if a grown-up added their pictures on this device
  await Promise.all(fam.map(async m => { m.img = await loadImg(m.url).catch(() => null); }));
  const famOk = fam.filter(m => m.img).slice(0, 5), FAM_ROWS = famOk.length > 4 ? [0, 1, 2, 3, 4] : [0, 1, 3, 4];
  const famIn = famOk.map((m, i) => ({ ...m, r: FAM_ROWS[i], jump: 0 }));
  if (!$('#g-cv')) return;   // left the screen while loading

  const S = { glow: START_GLOW, lives: 3, t: 0, sel: null, run: false, paused: false, over: false, shake: 0,
              grid: Array.from({ length: ROWS }, () => Array(COLS).fill(null)), helpers: [], puffs: [], shots: [], glows: [], fx: [], zaps: [], decals: [],
              queue: [], total: 0, skyT: 7, cd: {}, lastSnd: {} };
  L.waves.forEach(([at, type, count = 1, big = 0]) => { for (let i = 0; i < count; i++) S.queue.push({ at: at + i * .9, type, big: big && !i }); });
  S.queue.sort((a, b) => a.at - b.at); S.total = S.queue.length;
  const snd = (k, gap = .12) => { if (S.t - (S.lastSnd[k] || -9) >= gap) { S.lastSnd[k] = S.t; Sound.play(k); } };

  /* ---------- layout: the street fills the width, and the whole board fits on screen ---------- */
  let W, H, cell, gx, gy, bg, dpr;
  function layout() {
    dpr = Math.min(2, devicePixelRatio || 1);
    const box = cv.parentNode, scr = box.parentNode, side = getComputedStyle(scr).display === 'grid';   // short landscape: the HUD sits in a side column
    const full = scr.clientWidth - (side ? $('.g-hud').offsetWidth + 14 : 0);
    const room = innerHeight - box.getBoundingClientRect().top - 46;
    cell = Math.max(44, Math.min(full / (COLS + 1.55), room / (ROWS + .95)));
    W = Math.min(full, Math.round(cell * (COLS + 1.75))); box.style.width = W + 'px';   // the street keeps its shape; it sits in the middle on wide screens
    gy = cell * .95; H = Math.round(gy + ROWS * cell + cell * .08);
    gx = W - COLS * cell - cell * .12;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    bg = paintStreet();
  }

  /* ---------- the night-market street, painted once into its own canvas ---------- */
  function paintStreet() {
    const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr;
    const x = c.getContext('2d'); x.scale(dpr, dpr);
    // dusk sky with the mountains and Taipei's skyline
    let gr = x.createLinearGradient(0, 0, 0, gy); gr.addColorStop(0, '#2e2a5a'); gr.addColorStop(.65, '#7b4f8f'); gr.addColorStop(1, '#f19a6a');
    x.fillStyle = gr; x.fillRect(0, 0, W, gy + 2);
    x.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 26; i++) { const sx = (i * 137.5) % W, sy = (i * 53) % (gy * .45); x.fillRect(sx, sy, 1.6, 1.6); }
    x.fillStyle = '#fff4c8'; x.beginPath(); x.arc(W * .14, gy * .3, cell * .17, 0, 7); x.fill();                       // moon
    x.fillStyle = '#5a3f78'; x.beginPath(); x.moveTo(0, gy);                                                             // mountains
    for (let i = 0; i <= 12; i++) x.lineTo(i * W / 12, gy - cell * (.28 + .18 * Math.abs(Math.sin(i * 1.7))));
    x.lineTo(W, gy); x.fill();
    x.fillStyle = '#3b2c5c';                                                                                              // city blocks
    for (let i = 0, bx = 0; bx < W; i++) { const bw = cell * (.28 + (i * 37 % 10) / 30), bh = cell * (.18 + (i * 53 % 10) / 28); x.fillRect(bx, gy - bh, bw - 2, bh); bx += bw; }
    x.fillStyle = 'rgba(255,214,110,.7)';                                                                                 // lit windows
    for (let i = 0; i < 60; i++) x.fillRect((i * 97.3) % W, gy - cell * (.05 + (i * 31 % 13) / 70), 2.5, 3);
    const tx = gx + cell * 5.2, base = gy, th = cell * .82, tw = cell * .2;                                              // Taipei 101
    x.fillStyle = '#2a2450';
    for (let i = 0; i < 8; i++) { const y0 = base - th * .18 - i * th * .085; x.beginPath(); x.moveTo(tx - tw * .55, y0); x.lineTo(tx + tw * .55, y0); x.lineTo(tx + tw * .45, y0 - th * .085); x.lineTo(tx - tw * .45, y0 - th * .085); x.fill(); }
    x.fillRect(tx - tw * .6, base - th * .18, tw * 1.2, th * .18); x.fillRect(tx - 1.5, base - th - cell * .12, 3, cell * .2);
    x.fillStyle = 'rgba(159,232,255,.8)'; for (let i = 0; i < 8; i++) x.fillRect(tx - 1, base - th * .2 - i * th * .085, 2, 2);
    // neon snack signs above the stalls
    [['夜市', '#ff5d8f', .1], ['珍奶', '#5ef2e0', .34], ['雞排', '#ffd54a', .6], ['小吃', '#a98bff', .83]].forEach(([t, col, f], i) => {
      const sx = gx + COLS * cell * f, sw = cell * .78, sh = cell * .34, sy = gy - sh - cell * .2 - (i % 2) * cell * .08;
      x.fillStyle = 'rgba(30,20,50,.85)'; roundRect(x, sx - sw / 2, sy, sw, sh, 8); x.fill();
      x.strokeStyle = col; x.lineWidth = 2.5; x.shadowColor = col; x.shadowBlur = 10; roundRect(x, sx - sw / 2 + 3, sy + 3, sw - 6, sh - 6, 6); x.stroke();
      x.fillStyle = col; x.font = `700 ${sh * .55}px "PingFang TC","Heiti TC","Noto Sans TC",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(t, sx, sy + sh / 2 + 1); x.shadowBlur = 0;
    });
    // the street: red-brick arcade paving, a grey tile path every other row, a little gutter between rows
    for (let r = 0; r < ROWS; r++) for (let c2 = 0; c2 < COLS; c2++) {
      const X = gx + c2 * cell, Y = gy + r * cell, red = r % 2 === 0;
      x.fillStyle = red ? ((r + c2) % 2 ? '#c96a4f' : '#bf5f45') : ((r + c2) % 2 ? '#b9b2a6' : '#aea698');
      x.fillRect(X, Y, cell, cell);
      x.strokeStyle = red ? 'rgba(120,40,25,.35)' : 'rgba(80,70,60,.25)'; x.lineWidth = 1;
      if (red) { for (let k = 1; k < 4; k++) { x.beginPath(); x.moveTo(X, Y + k * cell / 4); x.lineTo(X + cell, Y + k * cell / 4); x.stroke(); }
                 for (let k = 0; k < 4; k++) { const off = k % 2 ? cell / 4 : 0; for (let m = 0; m < 2; m++) { const bx = X + off + m * cell / 2; x.beginPath(); x.moveTo(bx, Y + k * cell / 4); x.lineTo(bx, Y + (k + 1) * cell / 4); x.stroke(); } } }
      else { x.beginPath(); x.moveTo(X + cell / 2, Y); x.lineTo(X + cell / 2, Y + cell); x.moveTo(X, Y + cell / 2); x.lineTo(X + cell, Y + cell / 2); x.stroke(); }
      x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(X + 2, Y + 2, cell - 4, 3);
    }
    x.fillStyle = 'rgba(40,25,30,.35)'; for (let r = 1; r < ROWS; r++) x.fillRect(gx, gy + r * cell - 1.5, COLS * cell, 3);
    // the red 夜市 gate where the puffs come in
    const gxr = W - cell * .1; x.fillStyle = '#c0392b'; x.fillRect(gxr - cell * .1, gy - cell * .55, cell * .14, ROWS * cell + cell * .55);
    x.fillStyle = '#e04a3a'; roundRect(x, gxr - cell * .55, gy - cell * .68, cell * .6, cell * .3, 6); x.fill();
    x.fillStyle = '#ffd54a'; x.font = `700 ${cell * .18}px "PingFang TC","Heiti TC",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('夜市', gxr - cell * .25, gy - cell * .53);
    // Bao's snack stall: striped awning, wooden counter, sign
    const sw = gx - cell * .06;
    x.fillStyle = '#7a4a2c'; x.fillRect(0, gy, sw, ROWS * cell);
    x.fillStyle = '#a8693f'; for (let k = 0; k < ROWS * 3; k++) x.fillRect(0, gy + k * cell / 3, sw, 2);
    for (let k = 0; k * cell * .3 < sw; k++) { x.fillStyle = k % 2 ? '#fff6e6' : '#e5533d'; x.fillRect(k * cell * .3, gy - cell * .3, cell * .3, cell * .3);
      x.beginPath(); x.arc(k * cell * .3 + cell * .15, gy, cell * .15, 0, Math.PI); x.fill(); }
    x.fillStyle = '#ffd54a'; roundRect(x, sw * .1, gy + cell * .18, sw * .8, cell * .38, 8); x.fill();
    x.fillStyle = '#7a2a1c'; x.font = `700 ${cell * .2}px "PingFang TC","Heiti TC",sans-serif`; x.fillText('寶寶小吃', sw / 2, gy + cell * .37);
    return c;
  }

  /* ---------- the HUD ---------- */
  const glowEl = $('#g-glow b');
  const updGlow = () => { glowEl.textContent = S.glow; };
  const updLives = () => { $('#g-lives').textContent = '❤️'.repeat(Math.max(0, S.lives)) + '🤍'.repeat(3 - Math.max(0, S.lives)); };
  updLives();
  function updCards() {
    $$('.g-seed').forEach(b => {
      const k = b.dataset.k, D = HELPERS[k], cd = S.cd[k] || 0;
      b.classList.toggle('poor', S.glow < D.cost); b.classList.toggle('sel', S.sel === k);
      b.querySelector('.cd').style.height = (cd / D.recharge * 100) + '%';
    });
    $('#g-prog').style.width = ((S.total - S.queue.length) / S.total * 100) + '%';
  }
  $$('.g-seed').forEach(b => b.onclick = () => {
    const k = b.dataset.k, D = HELPERS[k];
    if (S.cd[k]) { Sound.play('boop'); return toast(`${D.name} is getting ready…`, 1200); }
    if (S.glow < D.cost) { Sound.play('boop'); return toast(`You need ✨${D.cost} glow`, 1400); }
    S.sel = S.sel === k ? null : k; Sound.play(S.sel ? 'pop' : 'boop'); updCards();
  });
  function banner(t) { const b = $('#g-banner'); b.textContent = t; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); }

  /* ---------- things in the game ---------- */
  function addGlow(x, y, ty, value, sky) { S.glows.push({ x, y, ty, value, sky, age: 0, fly: 0 }); }
  function collect(o) {
    if (o.fly) return; o.fly = .001; if (glowTips > 0) glowTips--; o.sx = gx + o.x * cell; o.sy = gy + o.y * cell;
    const a = glowEl.getBoundingClientRect(), b = cv.getBoundingClientRect(); o.tx = a.left + a.width / 2 - b.left; o.ty2 = a.top + a.height / 2 - b.top;
    Sound.play('drop', 1.2);
  }
  function spawnPuff(type) {
    const D = ENEMIES[type], used = S.puffs.filter(p => p.x > COLS - 1).map(p => p.r);
    const free = [...Array(ROWS).keys()].filter(r => !used.includes(r)), r = pick(free.length ? free : [...Array(ROWS).keys()]);
    S.puffs.push({ type, D, r, x: COLS + .55, hp: D.hp, max: D.hp, shield: D.shield || 0, age: 0, seed: Math.random() * 9, hitT: 0, slowT: 0, drip: 0, bite: null });
  }
  function place(k, r, c) {
    const D = HELPERS[k];
    if (S.glow < D.cost || S.cd[k]) { Sound.play('boop'); return; }
    S.glow -= D.cost; S.cd[k] = D.recharge; S.sel = null; updGlow(); updCards();
    const h = { k, r, c, hp: D.hp, max: D.hp, t: k === 'pot' ? D.fuse : .4, g: 5, age: 0, at: 0, hurt: 0, mk: 0, seed: Math.random() * 9 };
    S.grid[r][c] = h; S.helpers.push(h); Sound.play('pop');
    for (let i = 0; i < 10; i++) S.fx.push({ kind: 'dust', x: c + .5, y: r + .85, vx: (Math.random() - .5) * 2, vy: -Math.random() * 1.2, life: .5, max: .5, col: '#f5e6c8', s: .06 });
  }
  function hit(p, dmg, slow) {
    if (p.dead) return; p.hitT = .14;
    if (p.shield > 0) {
      p.shield -= dmg;
      if (p.shield <= 0) {
        if (p.D.zombie) {   // the armour falls off: a lantern, a sign, a shop board, or the scooter tumbles away
          S.fx.push({ kind: 'gear', gear: p.D.gear, x: p.x + (p.D.gear === 'scooter' ? 0 : -.1), y: p.r + (p.D.gear === 'scooter' ? .9 : .2), vx: 1.2, vy: p.D.gear === 'scooter' ? -1 : -2.6, rot: 0, life: 1.2, max: 1.2, s: p.D.size });
          if (p.D.speed2) p.speedNow = p.D.speed2;
          for (let i = 0; i < 8; i++) S.fx.push({ kind: 'dot', x: p.x, y: p.r + .3, vx: (Math.random() - .5) * 3, vy: -Math.random() * 2.5, life: .6, max: .6, col: pick(['#ffd54a', '#e5533d', '#5ec2d8']), s: .04 });
        } else S.fx.push({ kind: 'brolly', x: p.x - .2, y: p.r + .1, vx: 1.4, vy: -2.6, rot: 0, life: 1.3, max: 1.3 });
        Sound.play('pop');
      }
      return;
    }
    p.hp -= dmg; if (slow) p.slowT = slow;
    if (p.hp <= 0) {
      p.dead = true; snd('poof', .05);
      if (p.D.zombie) S.fx.push({ kind: 'zfall', type: p.type, x: p.x, y: p.r + .92, vx: 0, vy: 0, life: .7, max: .7, s: p.D.size, slow: !!p.slowT });
      for (let i = 0; i < (p.D.boss ? 40 : 16); i++) { const a = Math.random() * 7, v = 1 + Math.random() * 2;
        S.fx.push({ kind: i % 3 ? 'dot' : 'star', x: p.x, y: p.r + .45, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: .8, max: .8, col: pick(RAINBOW), s: .05 + Math.random() * .05 }); }
      if (p.D.boss) { S.shake = .5; addGlow(p.x, p.r + .2, p.r + .6, 50); }
    }
  }
  function zap(h, p, dmg, col, fromY) { S.zaps.push({ x1: h.c + .5, y1: fromY, x2: p.x, y2: p.r + .45, life: .22, col }); hit(p, dmg); snd('zap', .15); }
  function aheadInRow(h, range = COLS) {
    let best = null;
    for (const p of S.puffs) if (!p.dead && p.r === h.r && p.x > h.c + .3 && p.x < Math.min(COLS + .15, h.c + .5 + range) && (!best || p.x < best.x)) best = p;
    return best;
  }

  /* ---------- one step of the game ---------- */
  function update(dt) {
    S.t += dt; S.shake = Math.max(0, S.shake - dt);
    while (S.queue.length && S.queue[0].at <= S.t) {
      const q = S.queue.shift();
      if (q.big) { banner(q.type === 'typhoon' ? '🌀 The Tiny Typhoon is coming!' : q.type === 'grumble' ? '👑 Big Grumble is coming!' : ENEMIES[q.type].zombie ? '🧟 A big wave of zombies!' : '🌧️ A big wave of puffs!'); Sound.play('chime'); }
      spawnPuff(q.type);
    }
    S.skyT -= dt; if (S.skyT <= 0) { S.skyT = 11; addGlow(.5 + Math.random() * (COLS - 1), -.3, .7 + Math.random() * (ROWS - 1.2), 25, true); }
    for (const k in S.cd) S.cd[k] = Math.max(0, S.cd[k] - dt);

    for (const h of S.helpers) {
      const D = HELPERS[h.k]; h.age += dt; h.at = Math.max(0, h.at - dt); h.hurt = Math.max(0, h.hurt - dt); h.mk = Math.max(0, h.mk - dt); h.t -= dt;
      if (h.k === 'tea' || h.k === 'ice') {
        if (h.t <= 0 && aheadInRow(h)) { h.t = D.rate; h.at = .4; S.shots.push({ k: h.k, r: h.r, x: h.c + .78, dmg: D.dmg, slow: D.slow || 0, age: 0 }); snd(h.k === 'tea' ? 'pew' : 'flick'); }
      } else if (h.k === 'lantern') {
        h.g -= dt; if (h.g <= 0) { h.g = D.glowEvery; h.mk = .6; addGlow(h.c + .5 + (Math.random() - .5) * .4, h.r + .25, h.r + .78, 25); }
        const p = aheadInRow(h, D.zapRange); if (p && h.t <= 0) { h.t = D.zapEvery; h.at = .4; zap(h, p, D.dmg, '#ffd54a', h.r + .55); }
      } else if (h.k === 'tower') {
        const p = S.puffs.find(p => p.bite === h); if (p && h.t <= 0) { h.t = D.rate; h.at = .4; zap(h, p, D.dmg, '#9fe8ff', h.r + .08); }
      } else if (h.k === 'pot' && h.t <= 0 && !h.dead) {
        h.dead = true; S.grid[h.r][h.c] = null; S.shake = .35; snd('steam', .05);
        for (const p of S.puffs) if (Math.abs(p.r - h.r) <= 1 && Math.abs(p.x - (h.c + .5)) <= D.radius) hit(p, D.dmg);
        for (let i = 0; i < 34; i++) { const a = Math.random() * 7, v = .6 + Math.random() * 2.2;
          S.fx.push({ kind: 'steam', x: h.c + .5, y: h.r + .5, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .6, life: .9, max: .9, s: .14 + Math.random() * .14 }); }
      }
    }
    for (const p of S.puffs) {
      if (p.dead) continue;
      p.age += dt; p.hitT = Math.max(0, p.hitT - dt); p.slowT = Math.max(0, p.slowT - dt);
      const slow = p.slowT ? .5 : 1;
      const h = S.helpers.find(h => !h.dead && h.r === p.r && p.x - (h.c + .5) > .15 && p.x - (h.c + .5) < .72);
      p.bite = h || null;
      if (h) {
        h.hp -= p.D.bite * dt * slow; h.hurt = .15; p.drip -= dt;
        if (p.drip <= 0) { p.drip = .3;
          if (p.D.zombie) { S.fx.push({ kind: 'dot', x: h.c + .6, y: h.r + .45, vx: (Math.random() - .2) * 1.5, vy: -1 - Math.random(), life: .45, max: .45, col: pick(['#c9a27a', '#8a5a3a', '#e6d3b0']), s: .04 }); snd('pew', .5); }
          else S.fx.push({ kind: 'drop', x: h.c + .5 + (Math.random() - .3) * .4, y: h.r + .1, vx: 0, vy: 1.5, life: .45, max: .45, s: .05 }); }
        if (h.hp <= 0) { h.dead = true; S.grid[h.r][h.c] = null; snd('aww', .4);
          for (let i = 0; i < 10; i++) S.fx.push({ kind: 'dot', x: h.c + .5, y: h.r + .5, vx: (Math.random() - .5) * 2, vy: -Math.random() * 2, life: .6, max: .6, col: '#d8cbb0', s: .06 }); }
      } else {
        p.x -= (p.speedNow || p.D.speed) * slow * dt;
        if (p.D.zombie && (p.crackAt === undefined || p.crackAt - p.x > .55) && p.x < COLS) {   // the street cracks where zombies stomp
          p.crackAt = p.x; S.decals.push({ x: p.x + (Math.random() - .5) * .2, r: p.r, skid: p.D.gear === 'scooter' && p.shield > 0, seed: Math.random() * 99, rot: Math.random() * 6 });
          if (S.decals.length > 80) S.decals.shift();
        }
      }
      if (p.x < -.3) {   // a puff reached Bao's stall
        p.dead = true; S.lives--; updLives(); S.shake = .4; Sound.play('aww'); famIn.forEach(m => { if (Math.abs(m.r - p.r) <= 1) m.jump = .5; });
        for (let i = 0; i < 14; i++) S.fx.push(p.D.zombie ? { kind: 'dot', x: -.2, y: p.r + .4, vx: (Math.random() - .5) * 2.5, vy: -1 - Math.random() * 2, life: .7, max: .7, col: pick(['#c96a4f', '#8a5a3a', '#e6d3b0']), s: .06 }
                                                       : { kind: 'drop', x: -.2, y: p.r + .4, vx: (Math.random() - .5) * 2.5, vy: -1 - Math.random() * 2, life: .7, max: .7, s: .06 });
        if (S.lives <= 0) return end(false);
      }
    }
    S.helpers = S.helpers.filter(h => !h.dead);
    for (const s of S.shots) {
      s.age += dt; s.x += (s.k === 'tea' ? 5 : 4) * dt;
      const p = S.puffs.find(p => !p.dead && p.r === s.r && Math.abs(p.x - s.x) < .32);
      if (p) { s.done = true; hit(p, s.dmg, s.slow); for (let i = 0; i < 5; i++) S.fx.push({ kind: 'dot', x: s.x, y: s.r + .45, vx: -Math.random() * 1.5, vy: (Math.random() - .5) * 2, life: .3, max: .3, col: s.k === 'tea' ? '#5a3524' : '#bfeaff', s: .04 }); }
      if (s.x > COLS + .4) s.done = true;
    }
    S.shots = S.shots.filter(s => !s.done);
    S.puffs = S.puffs.filter(p => !p.dead);
    for (const o of S.glows) {
      o.age += dt;
      if (o.fly) { o.fly += dt * 2.4; if (o.fly >= 1) { o.done = true; S.glow += o.value; updGlow(); glowEl.parentNode.classList.add('bump'); setTimeout(() => glowEl.parentNode.classList.remove('bump'), 150); } }
      else { if (o.y < o.ty) o.y = Math.min(o.ty, o.y + (o.sky ? 1.1 : 1.8) * dt); if (o.age > 8) collect(o); }   // never left behind: it flies in by itself
    }
    S.glows = S.glows.filter(o => !o.done);
    for (const f of S.fx) { f.life -= dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.kind !== 'steam' && f.kind !== 'zfall') f.vy += (f.kind === 'brolly' || f.kind === 'gear' ? 5 : 3) * dt; if (f.kind === 'brolly' || f.kind === 'gear') f.rot += dt * 6; }
    S.fx = S.fx.filter(f => f.life > 0);
    for (const m of famIn) if (m.jump > 0) m.jump = Math.max(0, m.jump - dt);
    for (const z of S.zaps) z.life -= dt;
    S.zaps = S.zaps.filter(z => z.life > 0);
    if (!S.queue.length && !S.puffs.length) end(true);
  }

  /* ---------- drawing ---------- */
  const X = x => gx + x * cell, Y = y => gy + y * cell;
  function sprite(img, w, ox = .5, oy = .5) { const h = w * img.height / img.width; g.drawImage(img, -w * ox, -h * oy, w, h); }
  function flash(img, w, ox, oy, a) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; sprite(img, w, ox, oy); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  function bar2(x, y, f, col) { const w = cell * .56; g.fillStyle = 'rgba(0,0,0,.35)'; roundRect(g, x - w / 2, y, w, 7, 3.5); g.fill(); g.fillStyle = col; roundRect(g, x - w / 2, y, w * Math.max(0, f), 7, 3.5); g.fill(); }

  function drawLanternString() {   // red lanterns hanging over the street, softly swinging and glowing
    const n = 9;
    g.strokeStyle = '#2b1b2e'; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 40; i++) { const x = gx - cell * .2 + i / 40 * (COLS * cell + cell * .2); g.lineTo(x, gy * .62 + Math.sin(i / 40 * Math.PI * 3) * cell * .06); }
    g.stroke();
    for (let i = 0; i < n; i++) {
      const f = (i + .5) / n, x = gx - cell * .2 + f * (COLS * cell + cell * .2), y = gy * .62 + Math.sin(f * Math.PI * 3) * cell * .06, sw = Math.sin(S.t * 1.6 + i) * .12;
      g.save(); g.translate(x, y); g.rotate(sw);
      const gl = g.createRadialGradient(0, cell * .14, 1, 0, cell * .14, cell * .3); gl.addColorStop(0, `rgba(255,170,80,${.35 + .1 * Math.sin(S.t * 3 + i)})`); gl.addColorStop(1, 'rgba(255,170,80,0)');
      g.fillStyle = gl; g.beginPath(); g.arc(0, cell * .14, cell * .3, 0, 7); g.fill();
      g.fillStyle = '#d93a2f'; g.beginPath(); g.ellipse(0, cell * .14, cell * .1, cell * .08, 0, 0, 7); g.fill();
      g.fillStyle = '#ffd54a'; g.fillRect(-cell * .05, cell * .05, cell * .1, cell * .025); g.fillRect(-cell * .05, cell * .21, cell * .1, cell * .025);
      g.strokeStyle = '#ffd54a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, cell * .235); g.lineTo(0, cell * .3); g.stroke();
      g.restore();
    }
  }
  function drawFamily() {   // each family member stands in a row of the stall; they wobble when a zombie comes close, and hop when one gets through
    for (const m of famIn) {
      const near = S.puffs.some(p => p.r === m.r && p.x < 2.2), h = cell * .98, w = h * m.img.width / m.img.height;
      const x = (gx - cell * .06) * (m.r % 2 ? .3 : .7), y = Y(m.r + .97);
      const hop = m.jump > 0 ? Math.sin(m.jump / .5 * Math.PI) * cell * .3 : 0;
      g.save(); g.translate(x, y - hop - Math.abs(Math.sin(S.t * 2 + m.r)) * 2); g.rotate(near ? Math.sin(S.t * 14 + m.r) * .07 : Math.sin(S.t * 1.5 + m.r) * .02);
      g.fillStyle = 'rgba(30,15,25,.25)'; g.beginPath(); g.ellipse(0, hop, w * .3, h * .04, 0, 0, 7); g.fill();
      g.drawImage(m.img, -w / 2, -h, w, h);
      if (near) { g.font = `${cell * .26}px sans-serif`; g.textAlign = 'center'; g.fillText('😱', w * .35, -h * .9); }
      g.restore();
    }
  }
  function drawBao() {   // Bao minds the stall: bobs, and jumps a little when puffs get close
    const crowd = famIn.some(m => m.r === 2);   // someone stands in the middle row: Bao steps to the side and shrinks a little
    const near = S.puffs.some(p => p.x < 1.5), w = Math.min((gx - cell * .1) * .9, cell * 1.5) * (crowd ? .62 : 1), x = (gx - cell * .06) * (crowd ? .27 : .5), y = Y(ROWS / 2 + (crowd ? .45 : .35));
    g.save(); g.translate(x, y + Math.sin(S.t * 2.2) * 3 - (near ? Math.abs(Math.sin(S.t * 9)) * 6 : 0)); g.rotate(near ? Math.sin(S.t * 9) * .05 : 0); sprite(spr.bao, w); g.restore();
  }
  function drawHelper(h) {
    const D = HELPERS[h.k], s = cell * .92, t = S.t + h.seed, cx = X(h.c + .5), cy = Y(h.r + .5);
    const pop = h.age < .35 ? easeBack(h.age / .35) : 1, a = h.at > 0 ? 1 - h.at / .4 : -1;
    let sx = 1, sy = 1, rot = 0, dx = 0, dy = 0, oy = .5;
    g.save();
    if (h.k === 'lantern') {   // floats and sways from the top; glows brighter when it zaps or drops glow
      oy = .08; rot = Math.sin(t * 1.7) * .09; dy = -s * .42 + Math.sin(t * 2.3) * cell * .03;
      if (h.mk) dy -= Math.sin((1 - h.mk / .6) * Math.PI) * cell * .12;
      if (a >= 0) sx = sy = 1 + Math.sin(a * Math.PI) * .12;
      const gl = g.createRadialGradient(cx, cy, 2, cx, cy, s * .6), k = .22 + .08 * Math.sin(t * 3) + (a >= 0 ? .25 * Math.sin(a * Math.PI) : 0);
      gl.addColorStop(0, `rgba(255,200,90,${k})`); gl.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = gl; g.fillRect(cx - s, cy - s, s * 2, s * 2);
    } else if (h.k === 'tea') {   // breathes; squashes and kicks back when it fires a pearl
      oy = .95; dy = s * .45; const b = Math.sin(t * 3); sy = 1 + b * .035; sx = 1 - b * .03;
      if (a >= 0) { const k = a < .25 ? a / .25 : 1 - (a - .25) / .75; sy = 1 - k * .15; sx = 1 + k * .12; dx = -k * cell * .07; }
    } else if (h.k === 'tower') {   // stands tall and sways a tiny bit; the tip crackles when it zaps
      oy = .95; dy = s * .45; sy = 1 + Math.sin(t * 1.2) * .015; rot = Math.sin(t * .9) * .015;
      if (a >= 0) dx = Math.sin(a * 40) * 2.5 * (1 - a);
    } else if (h.k === 'ice') {   // jelly wobble; leans back, then flings a scoop forward
      oy = .95; dy = s * .45; rot = Math.sin(t * 3.2) * .06; sx = 1 + Math.sin(t * 6.4) * .02;
      if (a >= 0) rot = a < .35 ? -.3 * (a / .35) : -.3 + .5 * Math.sin((a - .35) / .65 * Math.PI);
    } else if (h.k === 'pot') {   // rattles and swells faster and faster, then bursts
      const f = 1 - Math.max(0, h.t) / D.fuse; oy = .95; dy = s * .45 - Math.abs(Math.sin(t * 26)) * cell * .05 * f;
      sx = sy = 1 + f * .25; rot = Math.sin(t * 40) * .05 * f;
    }
    if (h.hurt) dx += Math.sin(S.t * 70) * cell * .025;
    g.translate(cx + dx, cy + dy); g.rotate(rot); g.scale(sx * pop, sy * pop);
    g.fillStyle = 'rgba(40,20,20,.2)'; if (h.k !== 'lantern') { g.beginPath(); g.ellipse(0, 0, s * .32, s * .07, 0, 0, 7); g.fill(); }
    sprite(spr[D.icon], s, .5, oy);
    if (h.hurt) flash(spr[D.icon], s, .5, oy, .3);
    if (h.k === 'pot') flash(spr[D.icon], s, .5, oy, Math.max(0, 1 - h.t / D.fuse) * .35 * (Math.sin(S.t * 30) > 0 ? 1 : .3));
    g.restore();
    // extras that belong to each helper
    if (h.k === 'tea' && a >= 0) { g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(cx + cell * (.1 + i * .06), cy - s * .38 - a * cell * .25 - i * 6, 3 + i, 0, 7); g.fill(); } }
    if (h.k === 'tower') { for (let i = 0; i < 4; i++) { const on = Math.sin(t * 2 + i * 1.3) > 0; g.fillStyle = on ? '#9fe8ff' : 'rgba(159,232,255,.25)'; g.fillRect(cx - 2 + dx, cy + s * .2 - i * s * .14, 4, 4); }
      if (a >= 0 || Math.sin(t * 1.3) > .96) { g.strokeStyle = '#e6fbff'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 4; i++) { const ang = i * 1.57 + t * 6; g.moveTo(cx, cy - s * .44); g.lineTo(cx + Math.cos(ang) * 8, cy - s * .44 + Math.sin(ang) * 8); } g.stroke(); } }
    if (h.k === 'ice') { g.fillStyle = 'rgba(220,245,255,.9)'; for (let i = 0; i < 3; i++) { const ang = t * 1.5 + i * 2.1; g.beginPath(); g.arc(cx + Math.cos(ang) * s * .42, cy - s * .1 + Math.sin(ang) * s * .2, 2.5, 0, 7); g.fill(); } }
    if (h.k === 'pot') { const f = 1 - Math.max(0, h.t) / D.fuse; g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 4; i++) { const p = (t * 1.4 + i / 4) % 1; g.beginPath(); g.arc(cx + Math.sin(i * 2 + t * 3) * s * .15, cy - s * .2 - p * s * (.4 + f * .5), (4 + p * 8) * (1 + f), 0, 7); g.globalAlpha = 1 - p; g.fill(); } g.globalAlpha = 1; }
    if (h.hp < h.max && h.k !== 'pot') bar2(cx, cy + cell * .4, h.hp / h.max, '#4f9a4f');
  }
  function drawDecal(d) {   // cracked bricks and rubble (or skid marks from a scooter)
    const cx = X(d.x), cy = Y(d.r + .62), k = cell / 100;
    g.save(); g.translate(cx, cy);
    if (d.skid) { g.strokeStyle = 'rgba(40,25,30,.28)'; g.lineWidth = 4 * k; g.beginPath(); g.moveTo(-28 * k, 10 * k); g.lineTo(28 * k, 8 * k); g.moveTo(-28 * k, 22 * k); g.lineTo(28 * k, 20 * k); g.stroke(); g.restore(); return; }
    g.rotate(d.rot); g.strokeStyle = 'rgba(60,25,20,.55)'; g.lineWidth = 2.2 * k; g.beginPath();
    let r = d.seed; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    for (let a = 0; a < 3; a++) { g.moveTo(0, 0); let px = 0, py = 0; for (let i = 0; i < 4; i++) { px += (rnd() * 14 + 4) * k * Math.cos(a * 2.1 + rnd()); py += (rnd() * 14 + 4) * k * Math.sin(a * 2.1 + rnd()); g.lineTo(px, py); } }
    g.stroke();
    g.fillStyle = 'rgba(70,40,30,.35)'; g.beginPath(); g.ellipse(0, 0, 8 * k, 5 * k, 0, 0, 7); g.fill();
    for (let i = 0; i < 4; i++) { g.fillStyle = ['#a8523c', '#8f8678', '#c96a4f', '#6f5a4a'][i]; g.beginPath(); const bx = (rnd() - .5) * 34 * k, by = (rnd() - .5) * 20 * k; g.moveTo(bx, by); g.lineTo(bx + 6 * k, by + 2 * k); g.lineTo(bx + 3 * k, by + 6 * k); g.closePath(); g.fill(); }
    g.restore();
  }
  function drawZombie(p) {
    const D = p.D, s = cell * 1.08 * D.size;
    Zombies.draw(g, p.type, X(p.x), Y(p.r + .94), s, { t: p.age + p.seed, walk: !p.bite, bite: !!p.bite, flash: p.hitT > 0, cold: p.slowT > 0, gearOn: p.shield > 0, gearHp: D.shield ? p.shield / D.shield : 1 });
    if (p.hp < p.max) bar2(X(p.x), Y(p.r + .94) + 4, p.hp / p.max, D.boss ? '#8e5aa8' : '#4f9a4f');
  }
  function drawPuff(p) {
    if (p.D.zombie) return drawZombie(p);
    const D = p.D, s = cell * D.size, cx = X(p.x), cy = Y(p.r + .45), t = p.age + p.seed;
    let sx = 1, sy = 1, rot = Math.sin(t * 2) * .06, dy = Math.sin(t * 4) * cell * .05;
    if (p.bite) { const k = Math.abs(Math.sin(t * 6)); rot = -.16 - k * .08; sx = 1 + k * .06; sy = 1 - k * .06; }   // leaning in for a nibble
    if (p.hitT) { sx *= 1.12; sy *= .88; }
    g.fillStyle = 'rgba(40,20,30,.22)'; g.beginPath(); g.ellipse(cx, Y(p.r + .9), s * .3, s * .06, 0, 0, 7); g.fill();
    if (D.boss) {   // the typhoon's swirl
      g.save(); g.translate(cx, cy); g.rotate(-t * 3); g.strokeStyle = 'rgba(120,140,200,.55)'; g.lineWidth = 4;
      for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(0, 0, s * (.4 + i * .1), i * 2, i * 2 + 2.2); g.stroke(); } g.restore();
    }
    g.save(); g.translate(cx, cy + dy); g.rotate(rot); g.scale(sx, sy);
    sprite(spr[D.icon], s);
    if (p.hitT) flash(spr[D.icon], s, .5, .5, .45);
    if (p.slowT) { g.globalAlpha = .35; g.fillStyle = '#9fdcff'; g.beginPath(); g.ellipse(0, 0, s * .45, s * .38, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
    if (p.shield > 0) { g.save(); g.translate(-s * .32, -s * .12); g.rotate(-.35 + Math.sin(t * 3) * .08); sprite(spr.umbrella, s * .7); g.restore(); }
    g.restore();
    if (p.slowT) { g.fillStyle = '#e6f7ff'; for (let i = 0; i < 3; i++) { const ang = t * 2 + i * 2.1; g.save(); g.translate(cx + Math.cos(ang) * s * .4, cy + Math.sin(ang) * s * .3); g.rotate(.785); g.fillRect(-3, -3, 6, 6); g.restore(); } }
    if (p.hp < p.max) bar2(cx, Y(p.r + .9) + 4, p.hp / p.max, D.boss ? '#8e5aa8' : '#4f9fd6');
  }
  function draw() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    if (S.shake) g.translate((Math.random() - .5) * 10 * S.shake, (Math.random() - .5) * 10 * S.shake);
    g.drawImage(bg, 0, 0, W, H);
    S.decals.forEach(drawDecal);
    drawLanternString(); drawFamily(); drawBao();
    if (S.sel && S.hover) { const [r, c] = S.hover; if (r >= 0 && r < ROWS && c >= 0 && c < COLS && !S.grid[r][c]) { g.fillStyle = 'rgba(255,230,140,.35)'; g.fillRect(X(c), Y(r), cell, cell); g.globalAlpha = .5; g.save(); g.translate(X(c + .5), Y(r + .5)); sprite(spr[HELPERS[S.sel].icon], cell * .8); g.restore(); g.globalAlpha = 1; } }
    for (let r = 0; r < ROWS; r++) { S.helpers.filter(h => h.r === r).forEach(drawHelper); S.puffs.filter(p => p.r === r).sort((a, b) => b.x - a.x).forEach(drawPuff); }
    for (const s of S.shots) {
      const cx = X(s.x), cy = Y(s.r + .42);
      if (s.k === 'tea') { g.fillStyle = '#4a2a1c'; g.beginPath(); g.arc(cx, cy, cell * .1, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(cx - cell * .03, cy - cell * .03, cell * .03, 0, 7); g.fill(); }
      else { const arc = Math.sin(Math.min(1, s.age * 1.5) * Math.PI) * cell * .15; g.fillStyle = '#ffd1e3'; g.beginPath(); g.arc(cx, cy - arc, cell * .12, 0, 7); g.fill(); g.fillStyle = '#bff0e0'; g.beginPath(); g.arc(cx + cell * .05, cy - arc - cell * .04, cell * .07, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(cx - 2, cy - arc - cell * .07, 3, 3); }
    }
    for (const z of S.zaps) {   // zig-zag sparks
      g.strokeStyle = z.col; g.lineWidth = 3; g.shadowColor = z.col; g.shadowBlur = 12; g.beginPath(); g.moveTo(X(z.x1), Y(z.y1));
      for (let i = 1; i < 6; i++) { const f = i / 6; g.lineTo(X(z.x1 + (z.x2 - z.x1) * f) + (Math.random() - .5) * 10, Y(z.y1 + (z.y2 - z.y1) * f) + (Math.random() - .5) * 10); }
      g.lineTo(X(z.x2), Y(z.y2)); g.stroke(); g.shadowBlur = 0;
    }
    for (const f of S.fx) {
      const k = f.life / f.max, x = X(f.x), y = Y(f.y); g.globalAlpha = Math.min(1, k * 1.5);
      if (f.kind === 'steam') { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, cell * f.s * (1.6 - k * .6), 0, 7); g.fill(); }
      else if (f.kind === 'drop') { g.fillStyle = '#7cc4f0'; g.beginPath(); g.ellipse(x, y, cell * f.s * .6, cell * f.s, 0, 0, 7); g.fill(); }
      else if (f.kind === 'brolly') { g.save(); g.translate(x, y); g.rotate(f.rot); sprite(spr.umbrella, cell * .6); g.restore(); }
      else if (f.kind === 'gear') { const sz = cell * 1.08 * (f.s || 1); g.save(); g.translate(x, y); g.rotate(f.rot * (f.gear === 'scooter' ? .4 : 1)); g.scale(sz, sz); g.translate(0, f.gear === 'scooter' ? 0 : 1); Zombies.gear(g, f.gear, { t: 0, gearHp: 0 }); g.restore(); }
      else if (f.kind === 'zfall') { const k2 = 1 - f.life / f.max, sz = cell * 1.08 * (f.s || 1); g.save(); g.translate(x, y); g.rotate(k2 * 1.4); Zombies.draw(g, f.type, 0, 0, sz, { t: 0, cold: f.slow }); g.restore(); }
      else if (f.kind === 'star') { g.save(); g.translate(x, y); g.rotate(f.life * 6); g.fillStyle = f.col; g.beginPath(); for (let i = 0; i < 10; i++) { const rr = (i % 2 ? .4 : 1) * cell * f.s * 1.6, a2 = i * Math.PI / 5; g.lineTo(Math.cos(a2) * rr, Math.sin(a2) * rr); } g.fill(); g.restore(); }
      else { g.fillStyle = f.col; g.beginPath(); g.arc(x, y, cell * f.s, 0, 7); g.fill(); }
      g.globalAlpha = 1;
    }
    for (const o of S.glows) {   // glow: a warm pulsing light with a smiling star inside
      let x = X(o.x), y = Y(o.y), sc = 1;
      if (o.fly) { const e = 1 - Math.pow(1 - Math.min(1, o.fly), 3); x = o.sx + (o.tx - o.sx) * e; y = o.sy + (o.ty2 - o.sy) * e; sc = 1 - e * .5; }
      const r = cell * .33 * sc * (1 + .06 * Math.sin(o.age * 6));
      const gl = g.createRadialGradient(x, y, 2, x, y, r * 1.6); gl.addColorStop(0, 'rgba(255,236,140,.95)'); gl.addColorStop(.5, 'rgba(255,200,80,.5)'); gl.addColorStop(1, 'rgba(255,200,80,0)');
      g.fillStyle = gl; g.beginPath(); g.arc(x, y, r * 1.6, 0, 7); g.fill();
      g.save(); g.translate(x, y); g.rotate(Math.sin(o.age * 2) * .2); sprite(spr.star, r * 1.5); g.restore();
    }
  }

  /* ---------- taps ---------- */
  function cellAt(e) { const b = cv.getBoundingClientRect(), mx = e.clientX - b.left, my = e.clientY - b.top; return [mx, my, Math.floor((my - gy) / cell), Math.floor((mx - gx) / cell)]; }
  cv.addEventListener('pointermove', e => { const [, , r, c] = cellAt(e); S.hover = [r, c]; });
  cv.addEventListener('pointerdown', e => {
    if (!S.run || S.paused || S.over) return;
    const [mx, my, r, c] = cellAt(e); S.hover = [r, c];
    for (const o of S.glows) if (!o.fly && Math.hypot(mx - X(o.x), my - Y(o.y)) < cell * .55) return collect(o);
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return;
    const h = S.grid[r][c];
    if (!S.sel) { if (h) toast(`${HELPERS[h.k].name}: ${HELPERS[h.k].skill}`, 1400); else { Sound.play('boop'); toast('Tap a helper card first! 👆', 1400); } return; }
    if (h) return Sound.play('boop');
    place(S.sel, r, c);
  });

  /* ---------- start, pause, win, lose ---------- */
  function panel(html) { over.innerHTML = `<div class="g-panel">${html}</div>`; over.hidden = false; }
  function startPanel() {
    const story = famIn.length ? `<div class="g-fam">${famIn.map(m => `<img src="${m.url}" alt="${esc(m.label)}">`).join('')}</div><p class="g-story">Street zombies are chasing ${esc(Family.names(famIn))} to Bao's snack stall! Keep everyone safe!</p>` : '';
    panel(`${story || baoFig('wave')}<h2>Level ${n}: ${L.name}</h2><p>${L.tip}</p>
      <div class="row"><button class="btn teal" id="g-go">▶️ Start!</button></div>
      <div class="g-team">${L.team.map(k => teamCard(k, false)).join('')}</div>`);
    $('#g-go').onclick = () => { over.hidden = true; S.run = true; Voice.say((famIn.length ? `The zombies are chasing ${Family.names(famIn)}! ` : '') + L.tip); };
  }
  $('#g-pause').onclick = () => {
    if (!S.run || S.over) return;
    S.paused = true; Sound.play('boop');
    panel(`<h2>Paused</h2><p>The puffs are waiting…</p><div class="row"><button class="btn teal" id="g-res">▶️ Keep playing</button><button class="btn ghost" data-go="#/guard">🏮 Levels</button></div>`);
    $('#g-res').onclick = () => { over.hidden = true; S.paused = false; };
  };
  async function end(won) {
    if (S.over) return; S.over = true; S.run = false;
    if (won) {
      const stars = Math.max(1, S.lives), fresh = n > save.beaten;
      save.beaten = Math.max(save.beaten, n); save.stars[n] = Math.max(save.stars[n] || 0, stars); await DB.kset('guard', save);
      const next = LEVELS[n], newbie = next && fresh ? next.team.find(k => !L.team.includes(k)) : null;
      Sound.play('cheer'); confetti(['🏮', '✨', '🧋', '⭐', '🌈', '🍧']);
      panel(`${baoFig('cheer')}<h2>Hooray! The snacks are safe!</h2><div class="stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
        ${!next ? '<p>You beat every level. You are a Night Market Guard hero! 🏆</p>' : ''}
        <div class="row">${next ? `<button class="btn teal" data-go="#/guard/${n + 1}">➡️ Next level</button>` : ''}<button class="btn ghost" data-go="#/guard">🏮 Levels</button></div>
        ${newbie ? `<p style="margin-top:14px">A new helper joined the team!</p><div class="g-team" style="grid-template-columns:minmax(150px,240px);justify-content:center">${teamCard(newbie, false)}</div>` : ''}`);
      Voice.say(newbie ? `Hooray! ${HELPERS[newbie].name} joined the team!` : 'Hooray! You saved the snacks!');
    } else {
      Sound.play('aww');
      panel(`${baoFig('sleepy')}<h2>Oh no, the snacks got wet!</h2><p>Let's try again. Lanterns first, then bubble teas!</p>
        <div class="row"><button class="btn teal" id="g-again">🔁 Try again</button><button class="btn ghost" data-go="#/guard">🏮 Levels</button></div>`);
      $('#g-again').onclick = () => go(`#/guard/${n}`);
      Voice.say("Oh no! Let's try again!");
    }
  }

  /* ---------- coaching: the show-me hand points at what to do next ---------- */
  // First time on level 1: put down 2 lanterns and 2 bubble teas, and catch the first glows.
  // Later levels: put down the new helper once.
  const before = n > 1 ? LEVELS[n - 2].team : [], fresh1 = n === 1 && !save.beaten;
  const goal = fresh1 ? { lantern: 2, tea: 2 } : Object.fromEntries(L.team.filter(k => !before.includes(k)).map(k => [k, 1]));
  let glowTips = fresh1 ? 3 : 0, coachT = 0;
  const SPOT = { lantern: 0, tea: 1, ice: 2, tower: 4, pot: 5 };
  const onScreen = (x, y) => { const b = cv.getBoundingClientRect(); return [b.left + X(x), b.top + Y(y)]; };
  function spot(k) {
    const rows = [2, 1, 3, 0, 4].sort((a, b) => S.puffs.filter(p => p.r === b).length - S.puffs.filter(p => p.r === a).length);
    for (const dc of [0, 1, -1, 2]) { const c = (SPOT[k] || 0) + dc; if (c < 0 || c >= COLS) continue; for (const r of rows) if (!S.grid[r][c]) return [r, c]; }
    return null;
  }
  function coach() {
    if (!S.run || S.paused || S.over) return;
    if (S.sel && goal[S.sel]) { const rc = spot(S.sel); if (rc) return Hint.show([{ at: () => onScreen(rc[1] + .5, rc[0] + .5), label: 'Tap here!' }], { key: 'g-cell-' + rc, wait: 300 }); }
    const o = glowTips > 0 && S.glows.find(o => !o.fly && o.age > .6);
    if (o) return Hint.show([{ at: () => o.fly ? null : onScreen(o.x, o.y), label: 'Tap the glow!' }], { key: 'g-glow', wait: 200, loops: 2 });
    const k = !S.sel && Object.keys(goal).find(k => S.helpers.filter(h => h.k === k).length < goal[k] && !S.cd[k] && S.glow >= HELPERS[k].cost);
    if (k) return Hint.show([{ at: `.g-seed[data-k="${k}"]`, label: `Tap ${HELPERS[k].name}` }], { key: 'g-card-' + k, wait: 600 });
    if (Hint.key.startsWith('g-')) Hint.stop();
  }

  layout(); updCards();
  addEventListener('resize', layout);
  let last = performance.now(), raf, uiT = 0;
  const frame = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (S.run && !S.paused && !document.hidden) { update(dt); if ((uiT += dt) > .1) { uiT = 0; updCards(); } if ((coachT += dt) > .5) { coachT = 0; coach(); } }
    draw(); raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  cleanup = () => { cancelAnimationFrame(raf); removeEventListener('resize', layout); Voice.stop(); };
  startPanel();
}
})();
