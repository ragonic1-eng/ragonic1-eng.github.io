// Zombie Guard (was Night Market Guard): an original lane-defence mini game for the Taiwan Passport. Seven worlds, one per trip day,
// 10 rounds each. Zombies are painted sprites (zombies.js); helpers and streets are drawn in code.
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
// Seven worlds, one for each day of the trip, with 10 rounds each. A world opens on its trip day (Taipei time),
// or early if a grown-up says so; inside a world, each round opens when the one before is won.
// Rounds 1-3 teach the world's new zombie, 4-6 mix it with older ones, 7-9 are harder with a big wave, 10 is the boss.
const WORLDS = [
  { name: 'Airport Adventure', zombies: ['suitcase'], boss: 'luggage', theme: 'airport' },
  { name: 'Strawberry Mountains', zombies: ['farmer'], boss: 'thief', theme: 'farm' },
  { name: 'Woolly Grassland', zombies: ['woolly'], boss: 'fog', theme: 'grass' },
  { name: 'Pottery Town', zombies: ['pothead'], boss: 'kiln', theme: 'pottery' },
  { name: 'Capybara Farm', zombies: ['goathorn'], boss: 'hotspring', theme: 'ranch' },
  { name: 'Taipei Night Market', zombies: ['zombie', 'lanternhead', 'signhead', 'scooter'], boss: 'grumble', theme: 'market' },
  { name: 'Zombie Parade Home', zombies: [], boss: 'parade', theme: 'home' },
];
WORLDS.forEach((W, i) => { W.day = DAYS[i]; W.emoji = DAYS[i].emoji; });
WORLDS[6].zombies = WORLDS.slice(0, 6).flatMap(W => W.zombies);
const ROUNDS = 10;
const NEW_HELPER = { tower: 3, ice: 7, pot: 13 };   // the helper joins on this round number (counted across all worlds)
const HELPER_TIP = { tower: 'Taipei 101 joined! Put it in front to protect your bubble teas.', ice: 'Shaved Ice joined! It makes zombies slow and shivery.', pot: 'Hot Pot joined! It goes WHOOSH where lots of zombies are.' };
const TIPS = ['Lanterns first, then bubble teas!', 'Tap the glowing ✨ to collect it!', 'Put strong Taipei 101s in front of the zombies.', 'Two bubble teas in a row are twice as strong!',
  'Save some glow for the big wave at the end!', 'Shaved Ice slows the fast ones down.', 'Hot Pot is best where lots of zombies bunch up.'];
function seeded(n) { let x = n * 9301 + 49297; return () => (x = (x * 9301 + 49297) % 233280) / 233280; }
function makeRound(w, r) {   // w 0..6, r 1..10
  const W = WORLDS[w], gi = w * ROUNDS + r, rnd = seeded(gi * 7 + 3), pick1 = a => a[Math.floor(rnd() * a.length)];
  const team = ['lantern', 'tea', ...Object.keys(NEW_HELPER).filter(k => gi >= NEW_HELPER[k])];
  const own = W.zombies, older = WORLDS.slice(0, w).flatMap(x => x.zombies).slice(-5), puffs = gi < 8 ? ['drizzle'] : ['drizzle', 'puffy', 'brolly'];
  const places = W.day.places, name = r === ROUNDS ? 'Boss: ' + Zombies.TYPES[W.boss].name : (r > places.length ? 'Back to ' : '') + places[(r - 1) % places.length];
  const newbie = Object.keys(NEW_HELPER).find(k => NEW_HELPER[k] === gi);
  const tip = r === 1 ? `Meet the ${Zombies.TYPES[own[0]].name}! ${Zombies.TYPES[own[0]].desc}` : r === ROUNDS ? `👑 Boss round! ${Zombies.TYPES[W.boss].desc}`
    : newbie ? HELPER_TIP[newbie] : TIPS[gi % TIPS.length];
  if (gi === 1) return { w, r, name, team, tip: 'Drag a helper card onto the street to put it there. Tap the glowing ✨ to collect it!', hpMul: 1,
    waves: [[22, 'drizzle'], [38, 'drizzle'], [50, 'drizzle'], [60, 'drizzle'], [70, 'drizzle'], [86, 'drizzle', 3, 1]] };
  const d = Math.min(1, w / 6 + (r - 1) / 18);   // 0 = gentle, 1 = hardest
  const waves = [], n = 5 + Math.round(r * .45 + w * .6), first = 20 - w, gap = 12 - d * 4;
  let at = first;
  for (let i = 0; i < n; i++) {
    const type = r <= 3 ? (i % 3 === 2 ? pick1(puffs) : pick1(own)) : pick1([...own, ...own, ...(older.length ? older : own), ...puffs]);
    waves.push([Math.round(at), type, 1 + (rnd() < d * .5 ? 1 : 0)]); at += gap * (.8 + rnd() * .4);
  }
  if (r >= 4) waves.push([Math.round(at + 10), pick1(own), 2 + Math.floor(d * 2), 1], [Math.round(at + 12), pick1(older.length ? older : puffs), 1 + Math.floor(d * 2)]);
  if (r === ROUNDS) waves.push([Math.round(at + 24), W.boss, 1, 1], [Math.round(at + 27), pick1(own), 2]);
  return { w, r, name, team, tip, waves, hpMul: 1 + w * .07 + (r - 1) * .02 };
}
// What each world looks like: sky, hills, the ground tiles, the four signs and the gate. SKY draws the skyline.
const THEMES = {
  airport: { kind: 'airport', sky: ['#5fb4ea', '#b9e2fb', '#fff1d6'], hill: '#8fbfda', peaks: .18, ground: ['#cfd6dc', '#c3cad1', '#9fb4c8', '#94a9be'], tiles: true,
             signs: [['登機', '#5ef2e0'], ['行李', '#ffd54a'], ['出口', '#7dff9a'], ['免稅', '#ff8fb1']], gate: '入境', gateC: '#2a6fb0' },
  farm:    { kind: 'farm', sky: ['#7cc8f5', '#d4effd', '#fff3dc'], hill: '#5f9e5a', peaks: .42, ground: ['#8b5a3c', '#80533a', '#79b65a', '#70ad52'], grass: true, dots: '#e5333d',
             signs: [['草莓', '#ff5d6c'], ['巧克力', '#e0a46a'], ['清境', '#7dff9a'], ['火鍋', '#ffb347']], gate: '大湖', gateC: '#c0392b' },
  grass:   { kind: 'grass', sky: ['#8fd3ff', '#e0f5ff', '#ffffff'], hill: '#6fb45a', peaks: .34, ground: ['#7cc35d', '#74ba55', '#8fcf6a', '#86c763'], grass: true, dots: '#fff7e0',
             signs: [['綿羊', '#ffffff'], ['草原', '#7dff9a'], ['騎馬', '#ffd54a'], ['雲端', '#9fe8ff']], gate: '清境', gateC: '#3d8a3a' },
  pottery: { kind: 'pottery', sky: ['#f0a35e', '#ffd5a0', '#fff0d6'], hill: '#c98a5a', peaks: .22, ground: ['#b9a58a', '#ad9a80', '#c7b08f', '#bba586'],
             signs: [['陶瓷', '#5ec2d8'], ['鶯歌', '#ffd54a'], ['小鴨', '#fff07a'], ['金棗', '#ff9d3c']], gate: '老街', gateC: '#8f4a2a' },
  ranch:   { kind: 'ranch', sky: ['#7cc8f5', '#cdeeff', '#f4ffe0'], hill: '#7aa95a', peaks: .3, ground: ['#a88458', '#9c7a50', '#8fcf6a', '#86c763'], grass: true,
             signs: [['水豚', '#e0a46a'], ['山羊', '#ffffff'], ['溫泉', '#ff8fb1'], ['羅東', '#ffd54a']], gate: '牧場', gateC: '#7a4a2c' },
  market:  { kind: 'market', night: true, sky: ['#2e2a5a', '#7b4f8f', '#f19a6a'], hill: '#5a3f78', ground: ['#c96a4f', '#bf5f45', '#b9b2a6', '#aea698'],
             signs: [['夜市', '#ff5d8f'], ['珍奶', '#5ef2e0'], ['雞排', '#ffd54a'], ['小吃', '#a98bff']], gate: '夜市', gateC: '#c0392b' },
  home:    { kind: 'airport', night: true, sky: ['#3a2f66', '#c0628a', '#ffb36b'], hill: '#6a4a82', peaks: .18, ground: ['#c96a4f', '#bf5f45', '#9fb4c8', '#94a9be'],
             signs: [['回家', '#ffd54a'], ['再見', '#ff8fb1'], ['台灣', '#5ef2e0'], ['謝謝', '#7dff9a']], gate: '機場', gateC: '#8e5aa8' },
};
const SKY = {
  airport(x, W, gy, cell, gx) {   // terminal, control tower and a plane taking off
    x.fillStyle = '#e8eef3'; x.fillRect(W * .25, gy - cell * .42, W * .45, cell * .42);
    x.fillStyle = '#7fb3d9'; for (let i = 0; i < 14; i++) x.fillRect(W * .26 + i * W * .032, gy - cell * .34, W * .022, cell * .16);
    x.fillStyle = '#d0d8e0'; x.beginPath(); x.ellipse(W * .475, gy - cell * .42, W * .23, cell * .14, 0, Math.PI, 0); x.fill();
    x.fillStyle = '#f2f4f6'; x.fillRect(W * .8, gy - cell * .85, cell * .14, cell * .85); x.fillStyle = '#4c7da6'; x.fillRect(W * .8 - cell * .08, gy - cell * .98, cell * .3, cell * .16);
    x.save(); x.translate(W * .62, gy * .38); x.rotate(-.18); x.fillStyle = '#ffffff';
    x.beginPath(); x.ellipse(0, 0, cell * .42, cell * .07, 0, 0, 7); x.fill();
    x.beginPath(); x.moveTo(-cell * .05, 0); x.lineTo(-cell * .22, cell * .2); x.lineTo(-cell * .1, cell * .2); x.lineTo(cell * .1, 0); x.fill();
    x.beginPath(); x.moveTo(-cell * .32, 0); x.lineTo(-cell * .42, -cell * .16); x.lineTo(-cell * .34, -cell * .16); x.lineTo(-cell * .22, 0); x.fill();
    x.fillStyle = '#1f8a8a'; x.fillRect(-cell * .3, -cell * .015, cell * .62, cell * .03); x.restore();
  },
  farm(x, W, gy, cell) {   // greenhouses and strawberry rows on the hills
    for (let i = 0; i < 3; i++) { const hx = W * (.3 + i * .22), hw = cell * .9; x.fillStyle = 'rgba(235,248,255,.85)'; x.beginPath(); x.ellipse(hx, gy, hw / 2, cell * .4, 0, Math.PI, 0); x.fill();
      x.strokeStyle = 'rgba(120,150,170,.6)'; x.lineWidth = 1.5; for (let k = 1; k < 5; k++) { x.beginPath(); x.moveTo(hx - hw / 2 + k * hw / 5, gy); x.lineTo(hx - hw / 2 + k * hw / 5, gy - cell * .38 * Math.sin(k / 5 * Math.PI)); x.stroke(); } }
    x.fillStyle = '#e5333d'; for (let i = 0; i < 30; i++) { x.beginPath(); x.arc((i * 61.7) % W, gy - cell * .06 - (i % 3) * 3, 2.6, 0, 7); x.fill(); }
  },
  grass(x, W, gy, cell) {   // fluffy sheep on a second green hill, and a fence
    x.fillStyle = '#8fd06e'; x.beginPath(); x.moveTo(0, gy); for (let i = 0; i <= 10; i++) x.lineTo(i * W / 10, gy - cell * (.16 + .1 * Math.sin(i * 1.3))); x.lineTo(W, gy); x.fill();
    for (let i = 0; i < 9; i++) { const sx = W * (.08 + i * .105), sy = gy - cell * (.12 + .06 * Math.sin(i * 1.3)); x.fillStyle = '#fff';
      for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(sx + (k - 1.5) * cell * .05, sy - (k % 2) * cell * .03, cell * .05, 0, 7); x.fill(); } x.fillStyle = '#3b3340'; x.beginPath(); x.arc(sx - cell * .11, sy, cell * .03, 0, 7); x.fill(); }
    x.strokeStyle = '#9b6b3f'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, gy - cell * .05); x.lineTo(W, gy - cell * .05); x.stroke();
    for (let i = 0; i < W; i += cell * .4) { x.beginPath(); x.moveTo(i, gy); x.lineTo(i, gy - cell * .12); x.stroke(); }
  },
  pottery(x, W, gy, cell) {   // brick kiln chimneys with smoke, and big pots
    for (let i = 0; i < 4; i++) { const cx = W * (.2 + i * .2), ch = cell * (.55 + (i % 2) * .2); x.fillStyle = '#a0522d'; x.fillRect(cx - cell * .07, gy - ch, cell * .14, ch);
      x.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(cx + k * cell * .08, gy - ch - cell * (.08 + k * .1), cell * (.06 + k * .03), 0, 7); x.fill(); } }
    [['#3f7cc0', .1], ['#e3d3b4', .5], ['#3f7cc0', .9]].forEach(([c, f]) => { x.fillStyle = c; x.beginPath(); x.ellipse(W * f, gy - cell * .14, cell * .12, cell * .15, 0, 0, 7); x.fill(); x.fillRect(W * f - cell * .05, gy - cell * .34, cell * .1, cell * .08); });
  },
  ranch(x, W, gy, cell) {   // a red barn, a fence and steamy hot springs
    const bx = W * .62; x.fillStyle = '#c0392b'; x.fillRect(bx, gy - cell * .5, cell * .8, cell * .5); x.fillStyle = '#8f2a20'; x.beginPath(); x.moveTo(bx - cell * .06, gy - cell * .5); x.lineTo(bx + cell * .4, gy - cell * .82); x.lineTo(bx + cell * .86, gy - cell * .5); x.fill();
    x.fillStyle = '#fff'; x.fillRect(bx + cell * .3, gy - cell * .3, cell * .2, cell * .3);
    x.fillStyle = '#7fd0e8'; x.beginPath(); x.ellipse(W * .3, gy - cell * .05, cell * .5, cell * .08, 0, 0, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,.6)'; for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(W * .22 + k * cell * .16, gy - cell * (.2 + (k % 2) * .1), cell * .07, 0, 7); x.fill(); }
    x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, gy - cell * .08); x.lineTo(W, gy - cell * .08); x.stroke();
  },
};
const key = (w, r) => `${w + 1}-${r}`;
const worldOpen = async w => w === 0 || taipeiDate() >= WORLDS[w].day.date || ((await DB.kget('guard-open')) || 0) > w;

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
const loadSave = async () => (await DB.kget('guard7')) || { stars: {} };
const done = (save, w) => [...Array(ROUNDS)].filter((_, i) => save.stars[key(w, i + 1)]).length;

routes.guard = async (w, r) => {
  const save = await loadSave();
  if (w && r && WORLDS[w - 1] && await worldOpen(w - 1) && (+r === 1 || save.stars[key(w - 1, +r - 1)])) return play(makeRound(w - 1, +r), save);
  if (w && WORLDS[w - 1]) return worldMenu(w - 1, save);
  const open = await Promise.all(WORLDS.map((_, i) => worldOpen(i)));
  const allGi = Math.max(1, ...Object.keys(save.stars).map(k => { const [a, b] = k.split('-').map(Number); return (a - 1) * ROUNDS + b + 1; }));
  const have = ['lantern', 'tea', ...Object.keys(NEW_HELPER).filter(k => allGi >= NEW_HELPER[k])];
  app.innerHTML = `<div class="screen guard-menu">
    ${bar('🏮 Zombie Guard', "Keep the zombies away from Bao's snack stall! A new world opens every day of our trip.", '#/')}
    <div class="g-worlds">${WORLDS.map((W, i) => {
      const n = done(save, i);
      return `<button class="g-world ${open[i] ? '' : 'locked'}" style="--c:${W.day.c};--d:${i * .07}s" ${open[i] ? `data-go="#/guard/${i + 1}"` : `data-lock="${i}"`}>
        <img class="anim-z" src="${Zombies.card(W.boss)}" alt=""><b>${open[i] ? W.emoji : '🔒'} ${W.name}</b>
        <span>${open[i] ? `${n}/${ROUNDS} ${n === ROUNDS ? '🏆' : '⭐'}` : 'Opens ' + W.day.wd}</span><i style="width:${n * 10}%"></i></button>`;
    }).join('')}</div>
    <h2 class="g-h">Meet the snack team</h2>
    <div class="g-team">${Object.keys(HELPERS).map(k => teamCard(k, !have.includes(k))).join('')}</div>
    <h2 class="g-h">Watch out for…</h2>
    <div class="g-team">${Object.keys(ENEMIES).map(puffCard).join('')}</div>
  </div>`;
  $$('[data-lock]').forEach(b => b.onclick = async () => {
    const i = +b.dataset.lock; toast(`${WORLDS[i].name} opens on ${WORLDS[i].day.wd}, when we get there! 🔒`);
    if (await parentGate()) { await DB.kset('guard-open', Math.max(i + 1, (await DB.kget('guard-open')) || 0)); toast('Opened early 🔓'); go('#/guard'); }
  });
  if (open[0] && !done(save, 0)) Hint.show([{ at: '.g-world', label: 'Start here!' }], { key: 'g-world', wait: 900 });
};
function worldMenu(w, save) {
  const W = WORLDS[w];
  app.innerHTML = `<div class="screen guard-menu">
    ${bar(`${W.emoji} ${W.name}`, `Day ${w + 1}: ${W.day.title}`, '#/guard')}
    <div class="g-levels">${[...Array(ROUNDS)].map((_, i) => {
      const r = i + 1, open = r === 1 || save.stars[key(w, r - 1)], st = save.stars[key(w, r)] || 0, R = makeRound(w, r);
      return `<button class="g-level ${open ? '' : 'locked'} ${r === ROUNDS ? 'boss' : ''}" ${open ? `data-go="#/guard/${w + 1}/${r}"` : 'data-lock'}>
        <b>${open ? (r === ROUNDS ? '👑' : r) : '🔒'}</b><span>${R.name}</span><em>${st ? '⭐'.repeat(st) : ''}</em></button>`;
    }).join('')}</div>
    <h2 class="g-h">Zombies in this world</h2>
    <div class="g-team">${[...new Set([...W.zombies.slice(0, 4), W.boss])].map(puffCard).join('')}</div>
  </div>`;
  $$('[data-lock]').forEach(b => b.onclick = () => toast('Win the round before to open this one! 🔒'));
  const next = [...Array(ROUNDS)].findIndex((_, i) => !save.stars[key(w, i + 1)]);
  if (next >= 0) Hint.show([{ at: `.g-level:nth-child(${next + 1})`, label: 'Play!' }], { key: 'g-round', wait: 900, loops: 1 });
}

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

async function play(L, save) {
  const WD = WORLDS[L.w], TH = THEMES[WD.theme], lvl = L.r === ROUNDS ? `👑 ${L.name}` : `Round ${L.r}: ${L.name}`;
  app.innerHTML = `<div class="screen guard">
    ${bar(lvl, `${WD.emoji} ${WD.name}`, `#/guard/${L.w + 1}`)}
    <div class="g-hud">
      <div class="g-glow" id="g-glow"><span>✨</span><b>${START_GLOW}</b></div>
      <div class="g-cards">${L.team.map(k => `<button class="g-seed" data-k="${k}" data-quiet aria-label="${HELPERS[k].name}, ${HELPERS[k].cost} glow"><img src="${ICON(HELPERS[k].icon)}" alt=""><b>✨${HELPERS[k].cost}</b><i class="cd"></i></button>`).join('')}<button class="g-shovel" id="g-shovel" data-quiet aria-label="Shovel: take a helper away"><span>🪏</span><b>Remove</b></button></div>
      <div class="g-lives" id="g-lives" aria-label="Lives"></div>
      <button class="g-pause" id="g-pause" data-quiet aria-label="Pause">⏸️</button>
    </div>
    <div class="g-board"><canvas id="g-cv"></canvas><div class="g-banner" id="g-banner"></div><div class="g-over" id="g-over"><div class="g-panel"><h2>Getting the snacks ready…</h2></div></div></div>
    <div class="g-prog" aria-hidden="true"><i id="g-prog"></i><span>🌧️</span></div>
  </div>`;
  const cv = $('#g-cv'), g = cv.getContext('2d'), over = $('#g-over');
  // the start/pause/win panels cover the whole screen, so they live on <body> (the screen's pop-in transform would trap them)
  document.body.append(over); over.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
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
  const hpMul = L.hpMul || 1;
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
    let gr = x.createLinearGradient(0, 0, 0, gy); TH.sky.forEach((c, i) => gr.addColorStop([0, .65, 1][i], c));
    x.fillStyle = gr; x.fillRect(0, 0, W, gy + 2);
    if (TH.night) { x.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 26; i++) { const sx = (i * 137.5) % W, sy = (i * 53) % (gy * .45); x.fillRect(sx, sy, 1.6, 1.6); }
      x.fillStyle = '#fff4c8'; x.beginPath(); x.arc(W * .14, gy * .3, cell * .17, 0, 7); x.fill(); }                    // moon
    else { x.fillStyle = '#fff6c0'; x.beginPath(); x.arc(W * .12, gy * .3, cell * .16, 0, 7); x.fill();                    // sun and clouds
      x.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 4; i++) { const cx2 = W * (.3 + i * .2), cy2 = gy * (.2 + (i % 2) * .12); for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(cx2 + k * cell * .13, cy2 - (k === 1 ? cell * .05 : 0), cell * .09, 0, 7); x.fill(); } } }
    x.fillStyle = TH.hill; x.beginPath(); x.moveTo(0, gy);                                                               // mountains
    for (let i = 0; i <= 12; i++) x.lineTo(i * W / 12, gy - cell * (TH.peaks || .28) * (1 + .65 * Math.abs(Math.sin(i * 1.7))));
    x.lineTo(W, gy); x.fill();
    if (TH.kind !== 'market') { SKY[TH.kind](x, W, gy, cell, gx); } else {
    x.fillStyle = '#3b2c5c';                                                                                              // city blocks
    for (let i = 0, bx = 0; bx < W; i++) { const bw = cell * (.28 + (i * 37 % 10) / 30), bh = cell * (.18 + (i * 53 % 10) / 28); x.fillRect(bx, gy - bh, bw - 2, bh); bx += bw; }
    x.fillStyle = 'rgba(255,214,110,.7)';                                                                                 // lit windows
    for (let i = 0; i < 60; i++) x.fillRect((i * 97.3) % W, gy - cell * (.05 + (i * 31 % 13) / 70), 2.5, 3);
    const tx = gx + cell * 5.2, base = gy, th = cell * .82, tw = cell * .2;                                              // Taipei 101
    x.fillStyle = '#2a2450';
    for (let i = 0; i < 8; i++) { const y0 = base - th * .18 - i * th * .085; x.beginPath(); x.moveTo(tx - tw * .55, y0); x.lineTo(tx + tw * .55, y0); x.lineTo(tx + tw * .45, y0 - th * .085); x.lineTo(tx - tw * .45, y0 - th * .085); x.fill(); }
    x.fillRect(tx - tw * .6, base - th * .18, tw * 1.2, th * .18); x.fillRect(tx - 1.5, base - th - cell * .12, 3, cell * .2);
    x.fillStyle = 'rgba(159,232,255,.8)'; for (let i = 0; i < 8; i++) x.fillRect(tx - 1, base - th * .2 - i * th * .085, 2, 2);
    }
    // neon snack signs above the stalls
    TH.signs.map(([t, col], i) => [t, col, [.1, .34, .6, .83][i]]).forEach(([t, col, f], i) => {
      const sx = gx + COLS * cell * f, sw = cell * .78, sh = cell * .34, sy = gy - sh - cell * .2 - (i % 2) * cell * .08;
      x.fillStyle = 'rgba(30,20,50,.85)'; roundRect(x, sx - sw / 2, sy, sw, sh, 8); x.fill();
      x.strokeStyle = col; x.lineWidth = 2.5; x.shadowColor = col; x.shadowBlur = 10; roundRect(x, sx - sw / 2 + 3, sy + 3, sw - 6, sh - 6, 6); x.stroke();
      x.fillStyle = col; x.font = `700 ${sh * .55}px "PingFang TC","Heiti TC","Noto Sans TC",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(t, sx, sy + sh / 2 + 1); x.shadowBlur = 0;
    });
    // the street: red-brick arcade paving, a grey tile path every other row, a little gutter between rows
    for (let r = 0; r < ROWS; r++) for (let c2 = 0; c2 < COLS; c2++) {
      const X = gx + c2 * cell, Y = gy + r * cell, red = r % 2 === 0;
      x.fillStyle = TH.ground[(red ? 0 : 2) + (r + c2) % 2];
      x.fillRect(X, Y, cell, cell);
      x.strokeStyle = red ? 'rgba(120,40,25,.35)' : 'rgba(80,70,60,.25)'; x.lineWidth = 1;
      if (TH.grass) { x.strokeStyle = 'rgba(40,90,30,.35)'; for (let k = 0; k < 6; k++) { const bx = X + ((k * 37 + r * 13 + c2 * 29) % 90) / 100 * cell, by = Y + ((k * 53 + c2 * 17) % 80) / 100 * cell + cell * .12; x.beginPath(); x.moveTo(bx, by); x.lineTo(bx - 2, by - 6); x.moveTo(bx, by); x.lineTo(bx + 2, by - 7); x.stroke(); }
        if (!red && TH.dots) { x.fillStyle = TH.dots; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(X + cell * (.2 + k * .3), Y + cell * (.3 + (k % 2) * .4), cell * .05, 0, 7); x.fill(); } } }
      else if (red && !TH.tiles) { for (let k = 1; k < 4; k++) { x.beginPath(); x.moveTo(X, Y + k * cell / 4); x.lineTo(X + cell, Y + k * cell / 4); x.stroke(); }
                 for (let k = 0; k < 4; k++) { const off = k % 2 ? cell / 4 : 0; for (let m = 0; m < 2; m++) { const bx = X + off + m * cell / 2; x.beginPath(); x.moveTo(bx, Y + k * cell / 4); x.lineTo(bx, Y + (k + 1) * cell / 4); x.stroke(); } } }
      else { x.beginPath(); x.moveTo(X + cell / 2, Y); x.lineTo(X + cell / 2, Y + cell); x.moveTo(X, Y + cell / 2); x.lineTo(X + cell, Y + cell / 2); x.stroke(); }
      x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(X + 2, Y + 2, cell - 4, 3);
    }
    x.fillStyle = 'rgba(40,25,30,.35)'; for (let r = 1; r < ROWS; r++) x.fillRect(gx, gy + r * cell - 1.5, COLS * cell, 3);
    // the red 夜市 gate where the puffs come in
    const gxr = W - cell * .1; x.fillStyle = TH.gateC; x.fillRect(gxr - cell * .1, gy - cell * .55, cell * .14, ROWS * cell + cell * .55);
    x.fillStyle = TH.gateC; roundRect(x, gxr - cell * .55, gy - cell * .68, cell * .6, cell * .3, 6); x.fill();
    x.fillStyle = '#ffd54a'; x.font = `700 ${cell * .18}px "PingFang TC","Heiti TC",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(TH.gate, gxr - cell * .25, gy - cell * .53);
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
  const updLives = () => { $('#g-lives').textContent = '❤️'.repeat(Math.max(0, Math.min(3, S.lives))) + '🤍'.repeat(Math.max(0, 3 - S.lives)); };
  updLives();
  function updCards() {
    $$('.g-seed').forEach(b => {
      const k = b.dataset.k, D = HELPERS[k], cd = S.cd[k] || 0;
      b.classList.toggle('poor', S.glow < D.cost); b.classList.toggle('sel', S.sel === k);
      $('#g-shovel').classList.toggle('sel', S.sel === 'shovel');
      b.querySelector('.cd').style.height = (cd / D.recharge * 100) + '%';
    });
    $('#g-prog').style.width = ((S.total - S.queue.length) / S.total * 100) + '%';
  }
  $$('.g-seed').forEach(b => b.onclick = () => {
    if (justDragged) return;
    const k = b.dataset.k, D = HELPERS[k];
    if (S.cd[k]) { Sound.play('boop'); return toast(`${D.name} is getting ready…`, 1200); }
    if (S.glow < D.cost) { Sound.play('boop'); return toast(`You need ✨${D.cost} glow`, 1400); }
    S.sel = S.sel === k ? null : k; Sound.play(S.sel ? 'pop' : 'boop'); updCards();
  });
  $('#g-shovel').onclick = () => { if (justDragged) return; S.sel = S.sel === 'shovel' ? null : 'shovel'; Sound.play(S.sel ? 'pop' : 'boop'); updCards(); if (S.sel) toast('Tap a helper to take it away', 1400); };

  /* ---------- drag a card (or the shovel) onto the street; tapping the card and then the street works too ---------- */
  const ghost = document.createElement('div'); ghost.className = 'g-ghost'; ghost.hidden = true; document.body.append(ghost);
  let drag = null, justDragged = false;
  function startDrag(e, k) {
    if (!S.run || S.paused || S.over || drag) return;
    if (k !== 'shovel' && (S.cd[k] || S.glow < HELPERS[k].cost)) return;   // the tap explains why it can't go yet
    drag = { k, id: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false };
    ghost.innerHTML = k === 'shovel' ? '<span>🪏</span>' : `<img src="${ICON(HELPERS[k].icon)}" alt="">`;
  }
  $$('.g-seed').forEach(b => b.addEventListener('pointerdown', e => startDrag(e, b.dataset.k)));
  $('#g-shovel').addEventListener('pointerdown', e => startDrag(e, 'shovel'));
  const onMove = e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 10) return;
    if (!drag.moved) { drag.moved = true; S.sel = drag.k; Sound.play('pop'); updCards(); Hint.stop(); }
    ghost.hidden = false; ghost.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
    const [, , r, c] = cellAt(e); S.hover = [r, c];
  };
  const onUp = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null; ghost.hidden = true;
    if (!d.moved) return;   // just a tap: the click handler takes it from here
    justDragged = true; setTimeout(() => justDragged = false, 80);
    const [, , r, c] = cellAt(e), on = r >= 0 && r < ROWS && c >= 0 && c < COLS;
    if (on && d.k === 'shovel') { const h = S.grid[r][c]; if (h) dig(h); else Sound.play('boop'); }
    else if (on && !S.grid[r][c] && S.run && !S.over) place(d.k, r, c);
    else Sound.play('boop');
    S.sel = null; updCards();
  };
  addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
  function dig(h) {   // the shovel takes a helper away and gives back half its glow
    h.dead = true; S.grid[h.r][h.c] = null; S.helpers = S.helpers.filter(x => x !== h);
    S.glow += Math.floor(HELPERS[h.k].cost / 2); updGlow(); Sound.play('pop');
    for (let i = 0; i < 10; i++) S.fx.push({ kind: 'dot', x: h.c + .5, y: h.r + .8, vx: (Math.random() - .5) * 2, vy: -Math.random() * 1.6, life: .5, max: .5, col: '#a8693f', s: .05 });
  }
  function banner(t) { const b = $('#g-banner'); b.textContent = t; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); }

  /* ---------- things in the game ---------- */
  function addGlow(x, y, ty, value, sky) { S.glows.push({ x, y, ty, value, sky, age: 0, fly: 0 }); }
  function collect(o) {
    if (o.fly) return; o.fly = .001; if (glowTips > 0) glowTips--; o.sx = gx + o.x * cell; o.sy = gy + o.y * cell;
    const a = glowEl.getBoundingClientRect(), b = cv.getBoundingClientRect(); o.tx = a.left + a.width / 2 - b.left; o.ty2 = a.top + a.height / 2 - b.top;
    Sound.play('drop', 1.2);
  }
  function spawnPuff(type, at) {
    const D = ENEMIES[type], used = S.puffs.filter(p => p.x > COLS - 1).map(p => p.r);
    const free = [...Array(ROWS).keys()].filter(r => !used.includes(r)), r = at ? at.r : pick(free.length ? free : [...Array(ROWS).keys()]);
    const hp = Math.round(D.hp * hpMul);
    S.puffs.push({ type, D, r, x: at ? at.x : COLS + .55, hp, max: hp, shield: D.shield || 0, age: 0, seed: Math.random() * 9, hitT: 0, slowT: 0, drip: 0, bite: null, sumT: D.summon ? D.summon[1] * .6 : 0, hopT: 0 });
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
      if (q.big) { banner(ENEMIES[q.type].boss ? `👑 ${ENEMIES[q.type].name} is coming!` : ENEMIES[q.type].zombie ? '🧟 A big wave of zombies!' : '🌧️ A big wave of puffs!'); Sound.play('chime'); }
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
      if (p.D.summon && p.x < COLS - .4 && (p.sumT -= dt) <= 0) {   // bosses call their friends
        p.sumT = p.D.summon[1]; const kinds = p.D.summon[0] === '*' ? WD.zombies : [p.D.summon[0]];
        const r2 = Math.max(0, Math.min(ROWS - 1, p.r + pick([-1, 0, 1])));
        spawnPuff(pick(kinds), { r: r2, x: p.x + .4 }); snd('pop', .3);
        for (let i = 0; i < 10; i++) S.fx.push({ kind: 'dot', x: p.x + .4, y: r2 + .6, vx: (Math.random() - .5) * 2, vy: -Math.random() * 2, life: .5, max: .5, col: '#e6d3b0', s: .05 });
      }
      if (p.D.heal && !p.bite && p.hp < p.max) p.hp = Math.min(p.max, p.hp + p.D.heal * dt);
      if (p.hopT > 0) { p.hopT -= dt; p.x -= 1.5 / .7 * dt; continue; }   // mid-jump over a helper
      const h = S.helpers.find(h => !h.dead && h.r === p.r && p.x - (h.c + .5) > .15 && p.x - (h.c + .5) < .72);
      if (h && p.D.hop && !p.hopped) { p.hopped = true; p.hopT = .7; snd('pop', .3); continue; }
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
    Zombies.draw(g, p.type, X(p.x), Y(p.r + .94) - (p.hopT > 0 ? Math.sin((1 - p.hopT / .7) * Math.PI) * cell * .7 : 0), s, { t: p.age + p.seed, walk: !p.bite, bite: !!p.bite, flash: p.hitT > 0, cold: p.slowT > 0, gearOn: p.shield > 0, gearHp: D.shield ? p.shield / D.shield : 1 });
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
    if (S.sel === 'shovel' && S.hover) { const [r, c] = S.hover; if (r >= 0 && r < ROWS && c >= 0 && c < COLS && S.grid[r][c]) { g.fillStyle = 'rgba(229,83,61,.35)'; g.fillRect(X(c), Y(r), cell, cell); } }
    else if (S.sel && S.hover) { const [r, c] = S.hover; if (r >= 0 && r < ROWS && c >= 0 && c < COLS && !S.grid[r][c]) { g.fillStyle = 'rgba(255,230,140,.35)'; g.fillRect(X(c), Y(r), cell, cell); g.globalAlpha = .5; g.save(); g.translate(X(c + .5), Y(r + .5)); sprite(spr[HELPERS[S.sel].icon], cell * .8); g.restore(); g.globalAlpha = 1; } }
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
    if (S.sel === 'shovel') { if (h) dig(h); else Sound.play('boop'); S.sel = null; updCards(); return; }
    if (!S.sel) { if (h) toast(`${HELPERS[h.k].name}: ${HELPERS[h.k].skill}`, 1400); else { Sound.play('boop'); toast('Drag a helper card here! 👆', 1400); } return; }
    if (h) return Sound.play('boop');
    place(S.sel, r, c);
  });

  /* ---------- start, pause, win, lose ---------- */
  function panel(html) { over.innerHTML = `<div class="g-panel">${html}</div>`; over.hidden = false; }
  function startPanel() {
    const story = famIn.length ? `<div class="g-fam">${famIn.map(m => `<img src="${m.url}" alt="${esc(m.label)}">`).join('')}</div><p class="g-story">Street zombies are chasing ${esc(Family.names(famIn))} to Bao's snack stall! Keep everyone safe!</p>` : '';
    panel(`${story || baoFig('wave')}<h2>${lvl}</h2><p>${L.tip}</p>
      <div class="g-team">${L.team.map(k => teamCard(k, false)).join('')}</div>
      <div class="row"><button class="btn teal" id="g-go">▶️ Start!</button><button class="btn ghost" data-go="#/guard/${L.w + 1}">🏮 Rounds</button></div>`);
    $('#g-go').onclick = () => { over.hidden = true; S.run = true; Voice.say((famIn.length ? `The zombies are chasing ${Family.names(famIn)}! ` : '') + L.tip); };
  }
  $('#g-pause').onclick = () => {
    if (!S.run || S.over) return;
    S.paused = true; Sound.play('boop');
    panel(`<h2>Paused</h2><p>The zombies are waiting…</p><div class="row"><button class="btn teal" id="g-res">▶️ Keep playing</button><button class="btn ghost" data-go="#/guard/${L.w + 1}">🏮 Rounds</button></div>`);
    $('#g-res').onclick = () => { over.hidden = true; S.paused = false; };
  };
  async function end(won) {
    if (S.over) return; S.over = true; S.run = false;
    if (won) {
      const story0 = famIn.length ? `<div class="g-fam cheer">${famIn.map(m => `<img src="${m.url}" alt="">`).join('')}</div>` : '';
      const stars = Math.max(1, Math.min(3, S.lives)), fresh = !save.stars[key(L.w, L.r)];
      save.stars[key(L.w, L.r)] = Math.max(save.stars[key(L.w, L.r)] || 0, stars); await DB.kset('guard7', save);
      const next = L.r < ROUNDS ? makeRound(L.w, L.r + 1) : null, newbie = next && fresh ? next.team.find(k => !L.team.includes(k)) : null;
      const nextW = !next && WORLDS[L.w + 1], nextOpen = nextW && await worldOpen(L.w + 1);
      Sound.play('cheer'); confetti(L.r === ROUNDS ? ['🏆', '👑', '✨', '⭐', '🎉'] : ['🏮', '✨', '🧋', '⭐', '🌈', '🍧']);
      panel(`${story0}${baoFig('cheer')}<h2>${L.r === ROUNDS ? `You beat ${Zombies.TYPES[WD.boss].name}!` : 'Hooray! Everyone is safe!'}</h2><div class="stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
        ${!next ? (nextW ? `<p>${WD.name} is done! 🏆 ${nextOpen ? `${nextW.emoji} ${nextW.name} is ready!` : `${nextW.emoji} ${nextW.name} opens on ${nextW.day.wd}, when we get there.`}</p>` : '<p>You beat every world. You are a Zombie Guard hero! 🏆</p>') : ''}
        ${newbie ? `<p>A new helper joined the team!</p><div class="g-team">${teamCard(newbie, false)}</div>` : ''}
        <div class="row">${next ? `<button class="btn teal" data-go="#/guard/${L.w + 1}/${L.r + 1}">➡️ Next round</button>` : nextOpen ? `<button class="btn teal" data-go="#/guard/${L.w + 2}">➡️ Next world</button>` : ''}<button class="btn ghost" data-go="#/guard/${L.w + 1}">🏮 Rounds</button></div>`);
      Voice.say(newbie ? `Hooray! ${HELPERS[newbie].name} joined the team!` : 'Hooray! You saved the snacks!');
    } else {
      Sound.play('aww');
      panel(`${baoFig('sleepy')}<h2>Oh no, the zombies got to the stall!</h2><p>Let's try again. Lanterns first, then bubble teas!</p>
        <div class="row"><button class="btn teal" id="g-again">🔁 Try again</button><button class="btn ghost" data-go="#/guard/${L.w + 1}">🏮 Rounds</button></div>`);
      $('#g-again').onclick = () => go(`#/guard/${L.w + 1}/${L.r}`);
      Voice.say("Oh no! Let's try again!");
    }
  }

  /* ---------- coaching: the show-me hand points at what to do next ---------- */
  // First time on level 1: put down 2 lanterns and 2 bubble teas, and catch the first glows.
  // Later levels: put down the new helper once.
  const before = L.w + L.r > 1 ? (L.r > 1 ? makeRound(L.w, L.r - 1) : makeRound(L.w - 1, ROUNDS)).team : [], fresh1 = L.w + L.r === 1 && !Object.keys(save.stars).length;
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
    if (k) { const rc = spot(k);
      return Hint.show([rc ? { at: `.g-seed[data-k="${k}"]`, drag: () => onScreen(rc[1] + .5, rc[0] + .5), label: `Drag ${HELPERS[k].name} onto the street` } : { at: `.g-seed[data-k="${k}"]`, label: `Tap ${HELPERS[k].name}` }], { key: 'g-card-' + k, wait: 600 }); }
    if (Hint.key.startsWith('g-')) Hint.stop();
  }

  layout(); updCards();
  addEventListener('resize', layout);
  let last = performance.now(), raf, uiT = 0;
  const SPEED = Math.min(10, +new URLSearchParams(location.search).get('speed') || 1);   // for testing only: ?speed=8 fast-forwards with spare lives
  if (SPEED > 1) S.lives = 99;
  const frame = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (S.run && !S.paused && !document.hidden) { for (let i = 0; i < SPEED && S.run; i++) update(dt); if ((uiT += dt) > .1) { uiT = 0; updCards(); } if ((coachT += dt) > .5) { coachT = 0; coach(); } }
    draw(); raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  cleanup = () => { cancelAnimationFrame(raf); removeEventListener('resize', layout); removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp); ghost.remove(); over.remove(); Voice.stop(); };
  startPanel();
}
window.Guard = { WORLDS, HELPERS, NEW_HELPER, ROUNDS };   // read by the Sticker Book (stickers.js) to know which zombies and helpers are won
})();
