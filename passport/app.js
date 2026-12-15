/* Taiwan Passport — a kid's offline-first PWA for iPad + Apple Pencil.
   Everything is stored on the iPad (IndexedDB). Optional OneDrive auto-upload
   (Microsoft Graph, app folder only) once a parent connects it. */
'use strict';

/* =========================================================== trip data */
const DAYS = [
  { n:1, say:"Hi! I'm Bao, a little Taiwan black bear. Let's fly to Taiwan together!", date:'2026-12-07', wd:'Monday', emoji:'✈️', c:'#1f8a8a', title:'Fly to Taiwan!', zh:'出發去台灣！',
    places:['Changi Airport','The Slide','Butterfly Garden','EVA plane','Taoyuan Airport','7-Eleven'],
    prompts:['Draw your plane flying over the clouds ✈️','Draw the butterflies at the airport 🦋','What do you think Taiwan looks like?','Draw everyone in the plane!'],
    bingo:[['✈️','Plane','飛機'],['🧳','Suitcase','行李'],['🦋','Butterfly','蝴蝶'],['🛝','Slide','溜滑梯'],['☁️','Cloud','雲'],['👩‍✈️','Pilot','機長'],['🏪','7-Eleven','便利商店'],['🌙','Moon','月亮'],['🚌','Bus','公車']] },
  { n:2, say:'Strawberry day! Can you find the biggest one?', date:'2026-12-08', wd:'Tuesday', emoji:'🍓', c:'#e5533d', title:'Strawberries & Mountains', zh:'草莓和高山',
    places:['Dahu strawberry farm','Chocolate house','Puli','Chocolate shop','Cingjing','Hot pot'],
    prompts:['Draw the biggest strawberry you picked 🍓','Draw the chocolates you saw in the shop 🍫','Draw the mountains on the way up ⛰️','Draw your hot pot dinner 🍲'],
    bingo:[['🍓','Strawberry','草莓'],['🪿','Goose','鵝'],['🪲','Beetle','甲蟲'],['🦋','Butterfly','蝴蝶'],['⛰️','Mountain','山'],['🛵','Scooter','機車'],['🍫','Chocolate','巧克力'],['🍲','Hot pot','火鍋'],['🌫️','Fog','霧']] },
  { n:3, say:"Baa! Let's say hello to the fluffy sheep!", date:'2026-12-09', wd:'Wednesday', emoji:'🐑', c:'#4f9a4f', title:'Sheep, Horses & Clouds', zh:'綿羊、馬和雲',
    places:['Green Green Grassland','Horse show','Hehuanshan','Swiss Garden','BBQ dinner'],
    prompts:['Draw the fluffiest sheep you met 🐑','Draw the horse show 🐎','Draw the sea of clouds from the mountain top ☁️','Draw the Swiss Garden lake ⛲'],
    bingo:[['🐑','Sheep','綿羊'],['🐎','Horse','馬'],['☁️','Cloud','雲'],['🌸','Flower','花'],['🌉','Bridge','橋'],['🤠','Cowboy hat','牛仔帽'],['⛲','Fountain','噴泉'],['🌲','Pine tree','松樹'],['🧣','Scarf','圍巾']] },
  { n:4, say:'Quack quack! Baby ducks today!', date:'2026-12-10', wd:'Thursday', emoji:'🐥', c:'#d9577f', title:'Baby Ducks & Tile Art', zh:'小鴨和馬賽克',
    places:['Yingge Old Street','Duck farm','Tile picture','Kumquat DIY','Chicken dinner','Luodong'],
    prompts:['Design your own teapot or bowl 🫖','Draw the baby ducks 🐥','Draw the super long tunnel 🚇','Draw your kumquat jam jar 🍊'],
    bingo:[['🫖','Teapot','茶壺'],['🏺','Vase','花瓶'],['🐥','Duckling','小鴨'],['🥚','Egg','蛋'],['🚇','Long tunnel','隧道'],['🍊','Kumquat','金棗'],['🌾','Rice field','稻田'],['🚆','Train','火車'],['☔','Rain','下雨']] },
  { n:5, say:'Capybaras love warm baths. Do you?', date:'2026-12-11', wd:'Friday', emoji:'🐐', c:'#4f9fd6', title:'Capybaras & Goats', zh:'水豚和山羊',
    places:['Zhang Mei farm','Capybaras','E-Long goat farm','Pickle making','Crayon Castle','Taxi Museum','Luodong Night Market'],
    prompts:['Draw a capybara having a bath 🛁','Draw yourself feeding a baby goat 🐐','Draw a funny taxi 🚕','Draw your yummiest night-market snack 🍢'],
    bingo:[['🦫','Capybara','水豚'],['🐐','Goat','山羊'],['🦌','Deer','鹿'],['🚕','Taxi','計程車'],['🏮','Lantern','燈籠'],['🧋','Bubble tea','珍珠奶茶'],['🍡','Snack stick','串燒'],['☂️','Umbrella','雨傘'],['🍼','Milk bottle','奶瓶']] },
  { n:6, say:'Wheee! Which ride will you try first?', date:'2026-12-12', wd:'Saturday', emoji:'🎡', c:'#8e5aa8', title:'Taipei Fun Day', zh:'台北好好玩',
    places:['LOCOFOOD','Shin Kong Mitsukoshi','Indoor playground','Mövenpick lunch','Slime workshop','Ningxia Night Market'],
    prompts:['Draw the ball pit and the slides 🛝','Draw the slime you made 🧪','Draw your yummy lunch 🍝','Draw the night market lights 🏮'],
    bingo:[['🎡','Ferris wheel','摩天輪'],['🎠','Carousel','旋轉木馬'],['🚇','MRT train','捷運'],['🏙️','Taipei 101','台北101'],['🎈','Balloon','氣球'],['🪀','Wooden toy','木頭玩具'],['🌳','Big tree','大樹'],['🛵','Scooter','機車'],['🍦','Ice cream','冰淇淋']] },
  { n:7, say:'Time to fly home. What was your favourite part?', date:'2026-12-13', wd:'Sunday', emoji:'🏠', c:'#e0a21c', title:'Going Home', zh:'回家囉',
    places:['Hù House','Taoyuan Airport','Forest play area','Plane home','Singapore'],
    prompts:['Draw the BEST thing about Taiwan ⭐','Draw your whole family on the trip ❤️','Draw a present for someone at home 🎁','Where should we go next time?'],
    bingo:[['🌅','Sunrise','日出'],['🛂','Passport','護照'],['🎁','Present','禮物'],['🌳','Forest play','森林'],['✈️','Plane','飛機'],['🪟','Window seat','窗戶'],['🧸','Teddy','泰迪熊'],['🍱','Lunch box','便當'],['🏠','Home','家']] },
];
const EXTRA_STICKERS = ['⭐','❤️','🌈','😄','🥰','🤩','🎉','👍','🌟','🍀','🐾','💖'];
const COLORS = ['#2b2340','#e5533d','#f28c28','#f2b632','#4f9a4f','#1f8a8a','#4f9fd6','#8e5aa8','#d9577f','#8b5a2b','#9aa0a6','#ffffff'];
const PAGE_W = 1240, PAGE_H = 1754;            // A4 at 150 dpi
const FONT_D = 'Fredoka', FONT_B = 'Andika';
const KID = 'Explorer';   // the child's real name is typed in Grown-ups and stays on the iPad, never in this public code
const BAO = pose => `art/bao-${pose}.svg`;
const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ICON = name => `art/icons/${slug(name)}.svg`;
const COLOR_PAGES = ['strawberry', 'sheep', 'capybara', 'duckling', 'goat', 'butterfly', 'teapot', 'taipei-101', 'ferris-wheel', 'lantern', 'bubble-tea', 'ice-cream', 'plane', 'teddy', 'home', 'flower'];
const DAY_PIC = ['plane', 'strawberry', 'sheep', 'duckling', 'capybara', 'ferris-wheel', 'home'];   // each day's chibi picture
const dayPic = (d, cls = 'dpic') => `<img class="${cls}" src="${ICON(DAY_PIC[d.n - 1])}" alt="">`;   // code-drawn car-bingo pictures (art-src/make_icons.py)      // Bao the bear (code-drawn SVG, original character)
// Bao as a little figure: the pose plus two overlays the app animates (blinking eyes, a talking mouth).
// --d starts each figure's bob and blink at a different moment, so several Baos never move in lockstep.
const baoFig = (pose, cls = '', label = '') => `<span class="bao-fig ${cls}" data-pose="${pose}" style="--d:-${(Math.random() * 4).toFixed(2)}s" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><img class="pose" src="${BAO(pose)}" alt=""><img class="blink" src="${BAO('blink')}" alt=""><img class="mouth" src="${BAO('mouth')}" alt=""></span>`;
const imgCache = {};
function loadImg(src) { return imgCache[src] || (imgCache[src] = new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; })); }

/* =========================================================== tiny helpers */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const app = $('#app');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const dayOf = n => DAYS[n - 1];
const taipeiDate = () => new Intl.DateTimeFormat('en-CA', { timeZone:'Asia/Taipei', year:'numeric', month:'2-digit', day:'2-digit' }).format(new Date());
function taipeiToday() { const s = taipeiDate(), d = DAYS.find(d => d.date === s); return d ? d.n : 0; }
const sleepsTo = iso => Math.round((Date.parse(iso) - Date.parse(taipeiDate())) / 864e5);   // whole days from today (Taipei) to that date
// What each day will be like, said before it comes, to build up excitement.
const TEASE = { 1:'We fly on a big plane to Taiwan!', 2:"We'll pick strawberries and drive up into the mountains!", 3:"We'll meet fluffy sheep and walk high up in the sky!",
  4:"We'll see pretty pottery, meet baby ducks and go through a super long tunnel!", 5:"We'll meet capybaras and feed baby goats!",
  6:'Wooden toys, rides and night-market lights in Taipei!', 7:'We fly home and tell everyone about our adventure!' };
function prettyDate(iso) { const [y, m, d] = iso.split('-').map(Number); return `${d} December ${y}`; }
function toast(msg, ms = 2200) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), ms);
}
function confetti(emojis = ['🎉','⭐','🍓','🎈','💖','🌈']) {
  const box = $('#confetti'); Sound.play('sparkle');
  const bao = document.createElement('img'); bao.src = BAO('cheer'); bao.className = 'bao-pop'; box.appendChild(bao); setTimeout(() => bao.remove(), 1800);
  for (let i = 0; i < 40; i++) {
    const e = document.createElement('i');
    e.textContent = emojis[i % emojis.length];
    e.style.left = Math.random() * 100 + 'vw';
    e.style.animationDuration = (1.6 + Math.random() * 1.6) + 's';
    e.style.animationDelay = Math.random() * .5 + 's';
    box.appendChild(e); setTimeout(() => e.remove(), 4000);
  }
}
const canvasToBlob = (c, type = 'image/png', q) => new Promise(r => c.toBlob(r, type, q));
// Share a picture through the iPad's / phone's own share menu (Messages, WhatsApp, AirDrop, Save Image);
// where that menu can't take pictures, the picture is saved to the device instead.
async function sharePic(c, name, text) {
  const blob = c instanceof Blob ? c : await canvasToBlob(c, 'image/jpeg', .92);
  const file = new File([blob], name, { type: blob.type || 'image/jpeg' });
  try {
    if (navigator.canShare && navigator.canShare({ files:[file] })) { await navigator.share({ files:[file], title:text, text }); return; }
  } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('📥 Saved the picture');
}
async function blobToImage(blob) {
  if (window.createImageBitmap) { try { return await createImageBitmap(blob); } catch (_) {} }
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(blob); });
}
// A small copy of a photo for grids (made once): a shelf of full-size photos is far too heavy for an iPad.
const thumbs = new Map();
function thumbURL(it, px = 280) {
  const k = it.id + ':' + it.updated;
  if (!thumbs.has(k)) thumbs.set(k, (async () => {
    const im = await blobToImage(it.blob), s = Math.min(1, px / Math.min(im.width, im.height)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.width * s)); c.height = Math.max(1, Math.round(im.height * s)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); if (im.close) im.close();
    const u = c.toDataURL('image/jpeg', .72); c.width = c.height = 0; return u;   // made on the spot (toBlob waits for a quiet moment, which can take long)
  })().catch(() => blobURL(it)));
  return thumbs.get(k);
}
// Fills every <img data-th="id"> under root with its small picture when it scrolls into view, one at a time.
function lazyThumbs(root, find) {
  let q = Promise.resolve();
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    const it = find(e.target.dataset.th); if (it) q = q.then(async () => { if (e.target.isConnected) e.target.src = await thumbURL(it); }).catch(() => {});
  }), { rootMargin:'300px' });
  root.querySelectorAll('img[data-th]').forEach(i => io.observe(i));
  return io;
}
const dimC = new Map();
async function dims(it) {   // a picture's width and height, read once
  const k = it.id + ':' + it.updated; let d = dimC.get(k);
  if (!d) { try { const im = await blobToImage(it.blob); d = [im.width, im.height]; if (im.close) im.close(); } catch (_) { d = [4, 3]; } dimC.set(k, d); }
  it.w = d[0]; it.h = d[1];
}
const urlCache = new Map();
function blobURL(item) {
  if (!item || !item.blob) return '';
  const k = item.id + ':' + item.updated;
  if (!urlCache.has(k)) urlCache.set(k, URL.createObjectURL(item.blob));
  return urlCache.get(k);
}
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c])); }

/* =========================================================== IndexedDB */
const DB = {
  db: null,
  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((res, rej) => {
      const r = indexedDB.open('taiwan-passport-2026', 1);
      r.onupgradeneeded = () => {
        const db = r.result;
        const items = db.createObjectStore('items', { keyPath:'id' });
        items.createIndex('day', 'day');
        db.createObjectStore('kv');
      };
      r.onsuccess = () => { this.db = r.result; res(this.db); };
      r.onerror = () => rej(r.error);
    });
  },
  async tx(store, mode, fn) {
    const db = await this.open();
    return new Promise((res, rej) => {
      if (store === 'items' && mode === 'readwrite') this._all = null;   // the kept list is out of date
      const t = db.transaction(store, mode); const s = t.objectStore(store);
      const out = fn(s); t.oncomplete = () => res(out && 'result' in out ? out.result : out); t.onerror = () => rej(t.error);
    });
  },
  put(item) { item.updated = Date.now(); return this.tx('items', 'readwrite', s => s.put(item)); },
  get(id) { return this.tx('items', 'readonly', s => s.get(id)); },
  del(id) { return this.tx('items', 'readwrite', s => s.delete(id)); },
  // With thousands of photos, reading everything takes a second or more on an iPad: the list is read once and kept until
  // something is saved or deleted. Each caller gets its own list (of the same things).
  async all() { const p = this._all || (this._all = this.tx('items', 'readonly', s => s.getAll())); try { return (await p).slice(); } catch (e) { if (this._all === p) this._all = null; throw e; } },
  async byDay(n) { return (await this.all()).filter(i => i.day === n).sort((a, b) => a.created - b.created); },
  kget(k) { return this.tx('kv', 'readonly', s => s.get(k)); },
  kset(k, v) { return this.tx('kv', 'readwrite', s => s.put(v, k)); },
  kdel(k) { return this.tx('kv', 'readwrite', s => s.delete(k)); },
};
async function saveItem(item) {
  item.created = item.created || Date.now();
  item.synced = false;
  await DB.put(item);
  Sync.kick(); if (typeof Merge !== 'undefined') Merge.kick();
  return item;
}

/* =========================================================== FAMILY: our own cartoon family, on this device only */
const FAMILY = [['dad', 'Daddy'], ['girl', null], ['helper', 'Our helper'], ['boy', 'Baby brother'], ['mum', 'Mummy']];   // names can be changed in Grown-ups (kept on this device)
const Family = {
  urls: {},
  async list() {
    const f = (await DB.kget('family')) || {}, nm = (await DB.kget('family-names')) || {}, name = (await DB.kget('name')) || KID;
    return FAMILY.filter(([k]) => f[k]).map(([k, l]) => {
      if (!this.urls[k]) this.urls[k] = URL.createObjectURL(f[k]);
      return { k, label: nm[k] || l || name, url: this.urls[k] };
    });
  },
  async set(k, file) {
    const f = (await DB.kget('family')) || {};
    if (file) {   // shrink to a small PNG that keeps the see-through background
      const bmp = await createImageBitmap(file), h = Math.min(420, bmp.height), w = Math.round(bmp.width * h / bmp.height);
      const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(bmp, 0, 0, w, h);
      f[k] = await new Promise(r => c.toBlob(r, 'image/png'));
    } else delete f[k];
    await DB.kset('family', f);
    if (this.urls[k]) { URL.revokeObjectURL(this.urls[k]); delete this.urls[k]; }
  },
  names(list) { const n = list.map(m => m.label); return n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1] : n[0] || ''; },
};

/* =========================================================== HINT: a little hand that shows what to do */
// Hint.show([{ at, label, drag: to, hold: ms }], { key }) moves a 👆 hand to each target and taps, drags or holds there.
// A target is a CSS selector, an element, [x, y] on screen, or a function that returns one of those.
// The hand loops a few times, and stops when the child touches the screen or the screen changes.
const Hint = {
  el: null, run: 0, key: '',
  fresh(name, max = 3) { const k = 'hint-' + name, n = +(localStorage.getItem(k) || 0); if (n >= max) return false; localStorage.setItem(k, n + 1); return true; },
  pt(sel, fx, fy) { return () => { const e = $(sel); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width * fx, r.top + r.height * fy]; }; },
  where(t) {
    if (typeof t === 'function') t = t();
    if (typeof t === 'string') t = $(t);
    if (!t) return null; if (Array.isArray(t)) return t;
    const r = t.getBoundingClientRect(); if (!r.width) return null;
    return [r.left + r.width / 2, r.top + r.height * .55];
  },
  stop() { this.run++; this.key = ''; if (this.el) this.el.hidden = true; },
  async show(steps, { key = '', loops = 3, wait = 700 } = {}) {
    if (key && key === this.key) return;
    this.stop(); this.key = key; const id = this.run, alive = () => id === this.run;
    if (!this.el) {
      this.el = document.createElement('div'); this.el.className = 'hint-hand'; this.el.setAttribute('aria-hidden', 'true');
      this.el.innerHTML = '<i class="rip"></i><span class="fing">👆</span><b class="lbl"></b>'; document.body.append(this.el);
    }
    const el = this.el, lbl = el.querySelector('.lbl');
    const move = (p, ms) => { el.style.transition = ms ? `transform ${ms}ms cubic-bezier(.45,0,.3,1)` : 'none'; el.style.transform = `translate(${p[0]}px,${p[1]}px)`; };
    await sleep(wait);
    let shown = false;
    for (let n = 0; n < loops; n++) {
      for (const st of steps) {
        if (!alive()) return;
        const p = this.where(st.at); if (!p) continue;
        lbl.textContent = st.label || ''; lbl.hidden = !st.label;
        if (!shown) { move([p[0] + 40, Math.min(innerHeight - 40, p[1] + 70)], 0); el.hidden = false; void el.offsetWidth; shown = true; }
        if (p[1] < 60 || p[1] > innerHeight - 60) { const t = typeof st.at === 'string' ? $(st.at) : st.at; if (t && t.scrollIntoView) { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); await sleep(500); } }
        const p2 = this.where(st.at) || p, q0 = st.drag && this.where(st.drag), far = Math.max(p2[0], q0 ? q0[0] : 0);
        el.className = 'hint-hand'; move(p2, 600);
        if (st.label) { lbl.style.left = '24px'; const w = lbl.offsetWidth; lbl.style.left = Math.max(8 - p2[0], Math.min(24, innerWidth - far - w - 8)) + 'px'; } await sleep(650); if (!alive()) return;
        if (st.drag) {
          el.classList.add('press'); await sleep(250);
          const q = this.where(st.drag); if (q) { move(q, 1000); await sleep(1050); }
          el.classList.remove('press');
        } else if (st.hold) {
          el.classList.add('press', 'hold'); await sleep(st.hold); el.classList.remove('press', 'hold');
        } else { el.classList.add('tap'); await sleep(550); el.classList.remove('tap'); }
        await sleep(300);
      }
      await sleep(800);
    }
    if (alive()) this.stop();
  },
};
addEventListener('pointerdown', () => { if (Hint.key || (Hint.el && !Hint.el.hidden)) Hint.stop(); }, true);

/* =========================================================== router */
// Talks per day on this device: 600 unless a grown-up sets another number in Grown-ups. It is kept under a new name
// ('bao-daily'), so a lower number saved by an older version ('bao-limit', up to 60) no longer stops Bao early.
const baoLimitOf = v => v || 600;
const APP_V = 'v67';   // keep in step with the cache name in sw.js; shown small in Bao's chat
const routes = {};
function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
window.addEventListener('hashchange', render);
let cleanup = null, rgen = 0;   // rgen counts screens: a slow screen checks it and gives up when she has moved on
async function render() {
  // The family's Orbit trip link (…/passport/#room=…&key=…) connects Bao in one tap: on a fresh load, and also when the
  // passport is already open in the tab (then only the # part changes and the page does not reload).
  const trip = location.hash.match(/room=([0-9a-f-]{36}).*?key=([0-9a-f]{64})/i);
  if (trip) { await DB.kset('bao-room', { id: trip[1], key: trip[2] }); await DB.kset('bao-on', true); history.replaceState(null, '', location.pathname + '#/'); setTimeout(() => toast('🐻 Bao is connected!', 3000), 600); }
  if (cleanup) { try { cleanup(); } catch (_) {} cleanup = null; }
  Hint.stop();
  const [, name = '', a, b] = (location.hash || '#/').split('/');
  const fn = routes[name] || routes[''];
  window.scrollTo(0, 0);
  document.body.dataset.screen = routes[name] ? name || 'home' : 'home';
  MapView.on = name === 'map';
  Buddy.where(routes[name] ? name : '', a && Number(a));
  const my = ++rgen, wait = setTimeout(() => { if (my === rgen) document.body.classList.add('opening'); }, 180);   // a slow screen shows Bao waiting
  try { await fn(a && Number(a), b); }
  catch (e) { console.error(e); if (my === rgen) toast('Oops! Tap it again 🐻'); }
  finally { clearTimeout(wait); if (my === rgen) document.body.classList.remove('opening'); }
}
function bar(title, sub, back = '#/') {
  return `<div class="bar"><button class="back" data-go="${back}" aria-label="Back">⬅️</button><h1>${title}${sub ? `<small>${sub}</small>` : ''}</h1><span id="cloud-chip"></span></div>`;
}
app.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) go(g.dataset.go); });

/* =========================================================== HOME */
routes[''] = async () => {
  const today = taipeiToday();
  const items = await DB.all();
  const name = (await DB.kget('name')) || KID;
  const badges = {}; for (const d of DAYS) badges[d.n] = await DB.kget('badge-' + d.n);
  app.innerHTML = `<div class="screen">
    <div class="cover">
      <div class="kicker">PASSPORT · 護照 · 2026</div>
      <h1>${esc(name)}'s Taiwan Adventure</h1>
      <div class="who">7 – 13 December 2026 · 7 days of fun</div>
      <div class="route">${DAYS.map(d => dayPic(d, 'rpic')).join('')}</div>
      <div class="sky" aria-hidden="true"><img class="cl c1" src="${ICON('cloud')}" alt=""><img class="cl c2" src="${ICON('cloud')}" alt=""><img class="cl c3" src="${ICON('rainbow')}" alt="">
        <img class="pl" src="${ICON('plane')}" alt=""><div class="hill"></div><img class="car" src="${ICON('taxi')}" alt=""><img class="tr t1" src="${ICON('big-tree')}" alt=""><img class="tr t2" src="${ICON('pine-tree')}" alt=""></div>
      ${baoFig('wave', 'bao-cover', 'Bao the bear says hi')}
      <button class="gear hold" id="gear" aria-label="Grown-ups: hold">⚙️<span class="fill"></span></button>
      ${Sound.buttons().replace('</div>', Full.button() + '</div>')}
      <div class="cloud" id="cloud-chip"></div>
    </div>
    ${dayOf(today) ? `<button class="h-today" style="--c:${dayOf(today).c}" data-go="#/day/${today}"><span class="h-today-pic">${dayPic(dayOf(today))}</span><span class="h-today-t"><small>Today · Day ${today}</small><b>${esc(dayOf(today).title)}</b></span><span class="h-today-go">▶</span></button>` : ''}
    <div id="h-fam"></div>
    <h2 class="h-play">Play &amp; learn</h2>
    <div class="h-tiles">${[['#/live', ICON('taxi'), 'Live Trip Map', '#4f9fd6'], ['#/camera', ICON('camera'), 'Fun Camera', '#f28c28'], ['#/stickers', ICON('star'), 'My Sticker Book', '#8e5aa8'], ['#/guard', ICON('lantern'), 'Zombie Guard', '#3d3563'], ['#/learn', BAO('think'), "Bao's Book", '#1f8a8a'], ['#/match', ICON('star'), 'Memory Game', '#d9577f'],
      ['#/book', ICON('passport'), 'My Memory Book', '#e5533d'], ['#/rewards', ICON('present'), 'Treasure Chest', '#e0a21c']]
      .map(([to, pic, t, c]) => `<button class="h-tile" style="--c:${c}" data-go="${to}"><img src="${pic}" alt=""><b>${t}</b></button>`).join('')}</div>
    <h2 class="h-play">All my days</h2>
    <div class="days">${DAYS.map((d, i) => {
      const cnt = items.filter(x => x.day === d.n).length;
      return `<button class="day-card ${today === d.n ? 'today' : ''}" style="--c:${d.c};--tilt:${[-1.2, .9, -.6, 1.3, -1, .7, -.8][i]}deg" data-go="#/day/${d.n}">
        <span class="tape"></span>${today === d.n ? '<span class="today-flag">TODAY</span>' : ''}
        <div class="num">DAY ${d.n}</div><div class="emo">${dayPic(d)}</div>
        <h3>${d.title}</h3><div class="date">${d.wd} · ${prettyDate(d.date)}</div>
        ${badges[d.n] ? '<span class="d-badge" title="Bao badge">⭐</span>' : ''}
        ${cnt ? `<div class="ink">${cnt}<br>${cnt === 1 ? 'MEMORY' : 'MEMORIES'}</div>` : ''}
      </button>`; }).join('')}
      <button class="day-card map-card" style="--c:#1f8a8a;--tilt:1deg" data-go="#/map"><span class="tape"></span>
        <div class="num">BAO'S MAP</div><div class="emo"><img class="dpic" src="art/taiwan-map.svg" alt="" style="border-radius:14px"></div><h3>Where are we?</h3><div class="date">${esc(MapView.nowNext())}</div></button>
    </div>
  </div>`;
  holdToOpen($('#gear'), () => go('#/parent'));
  Sound.paintAll(); Full.paint();
  $('.bao-cover').onclick = () => Buddy.show();
  Sync.paintChip();
  Family.list().then(fam => {
    const box = $('#h-fam'); if (!box || !fam.length) return;
    box.className = 'h-fam';
    box.innerHTML = `<b class="h-fam-t">Our explorers</b>${fam.map((m, i) => `<button class="fam" style="--d:${i * .15}s" data-k="${m.k}"><img src="${m.url}" alt=""><span>${esc(m.label)}</span></button>`).join('')}`;
    $$('.fam', box).forEach(b => b.onclick = () => { b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); Sound.play('pop'); });
  });
};
/* =========================================================== SCREEN AWAKE
   The iPad's auto-lock turned the screen off in the middle of Bao talking. While she is using the app (any tap in the
   last 5 minutes), while Bao is thinking and while he is talking, the app asks the iPad to keep the screen on.
   After 5 quiet minutes it lets the iPad lock as usual, so the battery isn't drained. */
const Awake = {
  lock: null, until: 0, QUIET: 5 * 60e3,
  async keep(ms = this.QUIET) {
    this.until = Math.max(this.until, Date.now() + ms);
    clearTimeout(this._t); this._t = setTimeout(() => this.check(), Math.max(1000, this.until - Date.now()));
    if (this.lock || document.hidden || !('wakeLock' in navigator)) return;
    try { this.lock = await navigator.wakeLock.request('screen'); this.lock.addEventListener('release', () => { this.lock = null; }); } catch (_) { this.lock = null; }
  },
  check() {
    if (Date.now() < this.until || Buddy.busy || ('speechSynthesis' in window && speechSynthesis.speaking)) return this.keep(30e3);
    if (this.lock) { this.lock.release().catch(() => {}); this.lock = null; }
  },
};
document.addEventListener('pointerdown', () => Awake.keep(), true);
document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() < Awake.until) Awake.keep(0); });   // the iPad drops the lock when the app is hidden

/* =========================================================== FULL SCREEN
   The browser bars go away, so she can't tap out into Safari by mistake. Browsers only allow full screen after a tap,
   so "auto" means: the first tap anywhere turns it on. The ⛶ button on the home screen switches it off (and it then
   stays off until it is switched on again). Not needed when the app is opened from the Home Screen icon. */
const Full = {
  el: document.documentElement,
  can() { return !!(this.el.requestFullscreen || this.el.webkitRequestFullscreen) && document.fullscreenEnabled !== false && document.webkitFullscreenEnabled !== false && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches; },
  is() { return !!(document.fullscreenElement || document.webkitFullscreenElement); },
  run(fn, ctx) { try { const p = fn && fn.call(ctx); if (p && p.catch) p.catch(() => {}); } catch (_) {} },
  on() { this.run(this.el.requestFullscreen || this.el.webkitRequestFullscreen, this.el); },
  off() { this.run(document.exitFullscreen || document.webkitExitFullscreen, document); },
  toggle() { if (this.is()) { localStorage.setItem('fs-off', '1'); this.off(); } else { localStorage.removeItem('fs-off'); this.on(); } },
  ICON_IN: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  ICON_OUT: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
  button() { return this.can() ? `<button id="fsbtn" data-quiet aria-label="Full screen">${this.ICON_IN}</button>` : ''; },
  paint() { const b = $('#fsbtn'); if (!b) return; const on = this.is(); b.innerHTML = on ? this.ICON_OUT : this.ICON_IN; b.setAttribute('aria-label', on ? 'Leave full screen' : 'Full screen'); b.classList.toggle('off', !on); },
};
// Taps that open the camera or photo picker, or hold the talk button, are left alone: going full screen in the same tap can stop them.
document.addEventListener('click', e => {
  if (e.target.closest('#fsbtn')) { Full.toggle(); return; }
  if (!Full.can() || Full.is() || localStorage.getItem('fs-off')) return;
  if (e.target.closest('#b-snap, #b-pic, #b-talk, #cam, #again, .bao-picks, input, label, select, textarea, [data-a="hear"]')) return;
  Full.on();
}, true);
['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.addEventListener(ev, () => Full.paint()));

function holdToOpen(btn, fn) {
  let t, start;
  const fill = btn.querySelector('.fill');
  const down = e => { e.preventDefault(); start = Date.now(); fill.style.transition = 'width 2s linear'; fill.style.width = '100%'; t = setTimeout(fn, 2000); };
  const up = () => { clearTimeout(t); fill.style.transition = 'none'; fill.style.width = '0'; if (Date.now() - start < 300) toast('Grown-ups: hold for 2 seconds'); };
  btn.addEventListener('pointerdown', down); btn.addEventListener('pointerup', up); btn.addEventListener('pointerleave', up);
}

/* =========================================================== DAY */
routes.day = async n => {
  const d = dayOf(n); if (!d) return go('#/');
  const items = await DB.byDay(n);
  const drawings = items.filter(i => i.type === 'drawing');
  const stamps = items.filter(i => i.type === 'stamp');
  const snaps = items.filter(i => i.type === 'snap'), shots = items.filter(i => i.type === 'shot');
  const journal = items.find(i => i.type === 'journal');
  const board = items.find(i => i.type === 'board');
  const bingo = items.find(i => i.type === 'bingo');
  const found = ((await DB.kget('bingo-' + n)) || []).filter(Boolean).length;
  app.innerHTML = `<div class="screen" style="--c:${d.c}">
    ${bar(`Day ${d.n}`, `${d.wd} · ${prettyDate(d.date)}`)}
    <div class="day-hero"><div class="big">${dayPic(d)}</div><h2>${d.title}</h2><div class="zh">${d.zh}</div>
      <div class="places">${d.places.map(p => `<span>📍 ${esc(p)}</span>`).join('')}</div></div>
    <div class="bao-says">${baoFig(n === 7 ? 'think' : 'cheer', '', 'Bao')}<p>${esc(d.say)}</p></div>
    ${await missionHTML(n)}
    <div class="acts">
      <button class="act" data-go="#/draw/${n}/new"><span class="i">🖍️</span><b>Draw</b><span>${esc(d.prompts[0])}</span>${drawings.length ? `<span class="count">${drawings.length}</span>` : ''}</button>
      <button class="act" data-go="#/camera/${n}"><span class="i">📸</span><b>Camera</b><span>Take as many photos as you like</span></button>
      <button class="act" data-go="#/photos/${n}"><span class="i">🖼️</span><b>My photos</b><span>Decorate them or make stamps</span>${shots.length ? `<span class="count">${shots.length}</span>` : ''}</button>
      <button class="act" data-go="#/stamp/${n}"><span class="i">📷</span><b>Stamp Maker</b><span>Take a photo and turn it into a stamp or sticker</span>${stamps.length ? `<span class="count">${stamps.length}</span>` : ''}</button>
      <button class="act" data-go="#/board/${n}"><span class="i">🗂️</span><b>Sticker Page</b><span>Stick your stamps on today's page</span>${board ? '<span class="count">✓</span>' : ''}</button>
      <button class="act" data-go="#/bingo/${n}"><span class="i">🎯</span><b>Car Bingo</b><span>Spot things out of the window!</span>${found ? `<span class="count">${found}/9</span>` : ''}</button>
      <button class="act" data-go="#/journal/${n}"><span class="i">😊</span><b>My Day</b><span>How was today? Faces, weather, best thing</span>${journal ? '<span class="count">✓</span>' : ''}</button>
      <button class="act" data-go="#/match"><span class="i">🃏</span><b>Memory Game</b><span>Find the matching pairs</span></button>
      <button class="act" data-go="#/map/${n}"><span class="i">🗺️</span><b>Bao's Map</b><span>Where do we go on Day ${n}?</span></button>
    </div>
    ${drawings.length ? `<div class="shelf"><h3>🖍️ My drawings <small>tap one to change it</small></h3><div class="thumbs">${drawings.map(i => `<button class="thumb" style="background-image:url(${blobURL(i)})" data-go="#/draw/${n}/${i.id}"><span class="ed">✏️</span></button>`).join('')}</div></div>` : ''}
    ${snaps.length ? `<div class="shelf"><h3>🤳 My fun photos <small>tap one to change it</small></h3><div class="thumbs">${snaps.map(i => `<div class="thumb" style="background-image:url(${blobURL(i)})" data-go="#/camera/${n}/${i.id}"><span class="ed">✏️</span><button class="x" data-del="${i.id}" aria-label="Delete">✕</button></div>`).join('')}</div></div>` : ''}
    ${stamps.length ? `<div class="shelf"><h3>📷 My stamps</h3><div class="thumbs">${stamps.map(i => `<div class="thumb sq" style="background-image:url(${blobURL(i)})"><button class="x" data-del="${i.id}" aria-label="Delete">✕</button></div>`).join('')}</div></div>` : ''}
  </div>`;
  $('.bao-says').onclick = () => Buddy.show();
  $$('[data-del]').forEach(b => b.onclick = async e => {
    e.stopPropagation();
    if (!confirm(b.dataset.del.startsWith('snap-') ? 'Throw away this photo?' : 'Throw away this stamp?')) return;
    const it = await DB.get(b.dataset.del);
    await DB.del(b.dataset.del);
    if (it && it.photoId) await DB.del(it.photoId);
    render();
  });
  Sync.paintChip();
};

/* =========================================================== DRAW PAD */
class Pad {
  constructor(canvas, w, h, bg = '#fffdf7') {
    Object.assign(this, { canvas, w, h, bg, strokes:[], redo:[], cur:null, penSeen:false, bgImg:null, mirror:false, page:null, mask:null, top:null, regions:new Map() });
    canvas.width = w; canvas.height = h;
    this.ctx = canvas.getContext('2d');
    this.tool = { kind:'crayon', color:COLORS[1], size:2 };
    const opt = { passive:false };
    canvas.addEventListener('pointerdown', e => this.down(e), opt);
    canvas.addEventListener('pointermove', e => this.move(e), opt);
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => canvas.addEventListener(t, e => this.up(e), opt));
    canvas.addEventListener('touchstart', e => { if (this.penSeen || e.touches.length === 1) e.preventDefault(); }, opt);
    this.redraw();
  }
  pt(e) {
    const r = this.canvas.getBoundingClientRect();
    const p = e.pointerType === 'pen' ? (e.pressure || .5) : .55;
    return [(e.clientX - r.left) * this.w / r.width, (e.clientY - r.top) * this.h / r.height, p];
  }
  down(e) {
    if (e.pointerType === 'pen') this.penSeen = true;
    else if (e.pointerType === 'touch' && this.penSeen) return;   // palm rejection once the Pencil is used
    e.preventDefault();
    if (this.tool.kind === 'fill') {
      if (!this.mask) { toast('Pick a colouring page first 🎨'); return; }
      const [x, y] = this.pt(e), s = { kind:'fill', color:this.tool.color, size:0, pts:[[Math.round(x), Math.round(y), 0]] };
      if (this.paintFill(this.ctx, s)) { Sound.play('bloop'); this.strokes.push(s); this.redo = []; this.onchange && this.onchange(); }
      return;
    }
    try { this.canvas.setPointerCapture(e.pointerId); } catch (_) {}
    this.cur = { ...this.tool, mirror:this.mirror, pts:[this.pt(e)], id:e.pointerId };
    this.drawSeg(this.ctx, this.cur, 0);
  }
  move(e) {
    if (!this.cur || e.pointerId !== this.cur.id) return;
    e.preventDefault();
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of (evs.length ? evs : [e])) {
      this.cur.pts.push(this.pt(ev));
      this.drawSeg(this.ctx, this.cur, this.cur.pts.length - 2);
    }
  }
  up(e) {
    if (!this.cur || e.pointerId !== this.cur.id) return;
    this.strokes.push({ kind:this.cur.kind, color:this.cur.color, size:this.cur.size, ...(this.cur.mirror ? { mirror:true } : {}), pts:this.cur.pts.map(p => p.map(v => Math.round(v * 10) / 10)) });
    this.redo = []; this.cur = null; this.onchange && this.onchange();
  }
  drawSeg(ctx, s, i) {
    const pts = s.pts; if (i < 0) i = 0;
    const a = pts[i], b = pts[i + 1] || pts[i];
    this.drawOne(ctx, s, a, b, i);
    if (s.mirror) this.drawOne(ctx, s, [this.w - a[0], a[1], a[2]], [this.w - b[0], b[1], b[2]], i);
  }
  drawOne(ctx, s, a, b, i) {
    const base = [6, 14, 30][s.size] || 14;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (s.kind === 'eraser') { ctx.strokeStyle = this.bg; ctx.lineWidth = base * 2.2; line(ctx, a, b); }
    else if (s.kind === 'pencil') { ctx.strokeStyle = s.color; ctx.lineWidth = base * .35 * (.4 + b[2] * 1.2); line(ctx, a, b); }
    else if (s.kind === 'brush') { ctx.strokeStyle = s.color; ctx.lineWidth = base * 1.4 * (.35 + b[2] * 1.1); line(ctx, a, b); }
    else if (s.kind === 'rainbow') { ctx.strokeStyle = `hsl(${(i * 7) % 360} 90% 66%)`; ctx.lineWidth = base * 1.25; line(ctx, a, b); }
    else if (s.kind === 'sparkle') {
      ctx.strokeStyle = s.color; ctx.shadowColor = '#fff6c8'; ctx.shadowBlur = base * .8; ctx.lineWidth = base * .8; line(ctx, a, b);
      if (i % 4 === 0) {   // little stars scattered along the stroke (same every redraw)
        const r = base * (.45 + (Math.abs(Math.sin(i * 7.3)) * .5)), ox = Math.sin(i * 12.9898) * base * 1.6, oy = Math.cos(i * 78.233) * base * 1.6;
        ctx.shadowBlur = 0; ctx.fillStyle = i % 8 ? '#ffffff' : '#ffe597'; ctx.beginPath();
        const x = b[0] + ox, y = b[1] + oy, k = r * .3;
        ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x + k, y - k, x + r, y); ctx.quadraticCurveTo(x + k, y + k, x, y + r);
        ctx.quadraticCurveTo(x - k, y + k, x - r, y); ctx.quadraticCurveTo(x - k, y - k, x, y - r); ctx.fill();
      }
    }
    else { // crayon: waxy, a bit grainy
      ctx.strokeStyle = s.color; const w = base * (.55 + b[2] * .9);
      ctx.globalAlpha = .9; ctx.lineWidth = w; line(ctx, a, b);
      ctx.globalAlpha = .35; ctx.lineWidth = Math.max(1, w * .25);
      const seed = (a[0] * 7 + a[1] * 13) % 1;
      for (let k = 0; k < 3; k++) {
        const ox = (Math.sin((a[0] + k * 31) * .7) + seed - .5) * w * .45, oy = (Math.cos((a[1] + k * 17) * .7) - .2) * w * .45;
        ctx.strokeStyle = k === 1 ? this.bg : s.color;
        line(ctx, [a[0] + ox, a[1] + oy], [b[0] + ox, b[1] + oy]);
      }
    }
    ctx.restore();
    function line(c, p, q) { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0] + .01, q[1]); c.stroke(); }
  }
  redraw() {
    const c = this.ctx; c.save(); c.globalAlpha = 1; c.fillStyle = this.bg; c.fillRect(0, 0, this.w, this.h); c.restore();
    if (this.bgImg) drawCover(c, this.bgImg, 0, 0, this.w, this.h, .35);
    for (const s of this.strokes) {
      if (s.kind === 'fill') { this.paintFill(c, s); continue; }
      for (let i = 0; i < Math.max(1, s.pts.length - 1); i++) this.drawSeg(c, s, i);
    }
  }
  // Colouring page: the line art sits on its own canvas above the drawing (multiply), so colour always stays under the lines
  async setPage(slug) {
    this.page = slug || null; this.mask = null; this.regions.clear();
    if (this.top) { this.top.remove(); this.top = null; }
    if (slug) {
      const img = await loadImg(`art/color/${slug}.svg`);
      const top = document.createElement('canvas'); top.width = this.w; top.height = this.h; top.className = 'pad-top';
      const t = top.getContext('2d'), S = Math.min(this.w, this.h) * .94;
      t.fillStyle = '#ffffff'; t.fillRect(0, 0, this.w, this.h); t.drawImage(img, (this.w - S) / 2, (this.h - S) / 2, S, S);
      const d = t.getImageData(0, 0, this.w, this.h).data, m = new Uint8Array(this.w * this.h);
      for (let i = 0; i < m.length; i++) m[i] = d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2] < 600 ? 1 : 0;   // the lines are walls
      this.mask = m; this.canvas.after(top); this.top = top;
    }
    this.redraw();
  }
  region(x, y) {
    const { w, h, mask } = this, key = x + ',' + y;
    if (this.regions.has(key)) return this.regions.get(key);
    let seed = -1;   // tapped right on a line? use the nearest open pixel
    for (let r = 0; r <= 8 && seed < 0; r++) for (let dy = -r; dy <= r && seed < 0; dy++) for (let dx = -r; dx <= r; dx++) {
      const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h && !mask[Y * w + X]) { seed = Y * w + X; break; }
    }
    if (seed < 0) return null;
    const reg = new Uint8Array(w * h), stack = [seed]; reg[seed] = 1;
    while (stack.length) {
      const i = stack.pop(), X = i % w;
      for (const j of [X > 0 ? i - 1 : -1, X < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < reg.length && !reg[j] && !mask[j]) { reg[j] = 1; stack.push(j); }
    }
    for (let pass = 0; pass < 3; pass++) {   // grow under the line edge so no white rim shows
      const add = [];
      for (let i = w; i < reg.length - w; i++) if (!reg[i] && (reg[i - 1] || reg[i + 1] || reg[i - w] || reg[i + w])) add.push(i);
      for (const i of add) reg[i] = 1;
    }
    if (this.regions.size > 24) this.regions.delete(this.regions.keys().next().value);
    this.regions.set(key, reg); return reg;
  }
  paintFill(ctx, s) {
    if (!this.mask) return false;
    const reg = this.region(s.pts[0][0], s.pts[0][1]); if (!reg) return false;
    const img = ctx.getImageData(0, 0, this.w, this.h), d = img.data, c = s.color.replace('#', '');
    const r = parseInt(c.slice(0, 2), 16), g = parseInt(c.slice(2, 4), 16), b = parseInt(c.slice(4, 6), 16);
    for (let i = 0; i < reg.length; i++) if (reg[i]) { const k = i * 4; d[k] = r; d[k + 1] = g; d[k + 2] = b; d[k + 3] = 255; }
    ctx.putImageData(img, 0, 0); return true;
  }
  flat() {   // the picture as saved: drawing plus the colouring page's lines
    if (!this.top) return this.canvas;
    const c = document.createElement('canvas'); c.width = this.w; c.height = this.h;
    const x = c.getContext('2d'); x.drawImage(this.canvas, 0, 0); x.globalCompositeOperation = 'multiply'; x.drawImage(this.top, 0, 0); return c;
  }
  undo() { if (this.strokes.length) { this.redo.push(this.strokes.pop()); this.redraw(); this.onchange && this.onchange(); } }
  redoIt() { if (this.redo.length) { this.strokes.push(this.redo.pop()); this.redraw(); this.onchange && this.onchange(); } }
  clear() { this.redo = this.strokes.splice(0).reverse(); this.redraw(); this.onchange && this.onchange(); }
}
function drawCover(ctx, img, x, y, w, h, alpha = 1) {
  const s = Math.max(w / img.width, h / img.height), iw = img.width * s, ih = img.height * s;
  ctx.save(); ctx.globalAlpha = alpha; ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); ctx.restore();
}
function drawContain(ctx, img, x, y, w, h) {
  const s = Math.min(w / img.width, h / img.height), iw = img.width * s, ih = img.height * s;
  ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
  return { x:x + (w - iw) / 2, y:y + (h - ih) / 2, w:iw, h:ih };
}
function toolbarHTML(opt = {}) {
  const pen = (k, ico, label, at) => { const open = (opt.pens || []).includes(k);
    return `<button class="tool ${open ? '' : 'locked'}" data-kind="${k}" ${open ? '' : `data-lock="${at}"`}><img src="${ICON(ico)}" alt="">${open ? '' : '<i class="lk">🔒</i>'}<small>${label}</small></button>`; };
  return `<div class="tools">
    ${COLORS.map((c, i) => `<button class="swatch ${i === 1 ? 'on' : ''}" style="background:${c}" data-color="${c}" aria-label="colour"></button>`).join('')}
  </div>
  <div class="tools">
    <button class="tool on" data-kind="crayon">🖍️<small>Crayon</small></button>
    <button class="tool" data-kind="pencil">✏️<small>Pencil</small></button>
    <button class="tool" data-kind="brush">🖌️<small>Paint</small></button>
    <button class="tool" data-kind="eraser">🧽<small>Rubber</small></button>
    ${opt.fill ? '<button class="tool" data-kind="fill">🪣<small>Fill</small></button>' : ''}
    ${opt.pens ? pen('rainbow', 'rainbow', 'Rainbow', 3) + pen('sparkle', 'star', 'Sparkle', 5) : ''}
    <button class="tool" data-act="mirror"><img src="${ICON('butterfly')}" alt=""><small>Mirror</small></button>
    <div class="sizes">${[0, 1, 2].map(s => `<button data-size="${s}" class="${s === 1 ? 'on' : ''}"><i style="width:${[8, 16, 28][s]}px;height:${[8, 16, 28][s]}px"></i></button>`).join('')}</div>
    <span class="spacer"></span>
    <button class="tool" data-act="undo">↩️<small>Undo</small></button>
    <button class="tool" data-act="redo">↪️<small>Redo</small></button>
    <button class="tool" data-act="clear">🗑️<small>Clear</small></button>
  </div>`;
}
function wireToolbar(root, pad) {
  $$('[data-color]', root).forEach(b => b.onclick = () => { $$('[data-color]', root).forEach(x => x.classList.remove('on')); b.classList.add('on'); pad.tool.color = b.dataset.color; if (pad.tool.kind === 'eraser') selectKind('crayon'); });
  const selectKind = k => { pad.tool.kind = k; $$('[data-kind]', root).forEach(x => x.classList.toggle('on', x.dataset.kind === k)); };
  $$('[data-kind]', root).forEach(b => b.onclick = () => b.dataset.lock
    ? toast(`Earn ${b.dataset.lock} Bao badges to unlock this pen! 🔒`, 3000) : selectKind(b.dataset.kind));
  const mir = $('[data-act=mirror]', root);
  if (mir) mir.onclick = () => { pad.mirror = !pad.mirror; mir.classList.toggle('on', pad.mirror); toast(pad.mirror ? 'Mirror on: both sides draw together 🦋' : 'Mirror off'); };
  $$('[data-size]', root).forEach(b => b.onclick = () => { $$('[data-size]', root).forEach(x => x.classList.remove('on')); b.classList.add('on'); pad.tool.size = +b.dataset.size; });
  $('[data-act=undo]', root).onclick = () => pad.undo();
  $('[data-act=redo]', root).onclick = () => pad.redoIt();
  $('[data-act=clear]', root).onclick = () => { if (pad.strokes.length && confirm('Start again with a clean page?')) pad.clear(); };
}

routes.draw = async (n, id) => {
  const d = dayOf(n); if (!d) return go('#/');
  let item = id && id !== 'new' ? await DB.get(id) : null;
  let pi = item ? item.prompt : ((await DB.byDay(n)).filter(i => i.type === 'drawing').length % d.prompts.length);
  app.innerHTML = `<div class="screen draw-wrap" style="--c:${d.c}">
    ${bar('Draw', `Day ${n} · ${d.title}`, `#/day/${n}`)}
    <div class="prompt"><img class="bao-mini" src="${BAO('think')}" alt=""><span id="ptxt">${esc(d.prompts[pi])}</span><button id="pnext" aria-label="Another idea">🔄</button>
      <button class="btn small gold" id="pages">🎨 Colour a picture</button></div>
    <div class="draw-main"><div class="canvas-box"><canvas id="pad"></canvas></div>
    <div class="side">${toolbarHTML({ fill:true, pens:await Rewards.pens() })}
    <div class="tools"><button class="btn gold" id="mkstk">✂️ Make sticker</button><span class="spacer"></span><button class="btn" id="share">📤 Share</button><button class="btn teal" id="save">💾 Save</button></div></div></div>
  </div>`;
  const pad = new Pad($('#pad'), 1600, 1200);
  // a drawing whose app was closed before it finished saving: its lines were kept in 'draw-draft', so bring them back
  const dr = await DB.kget('draw-draft');
  const back = dr && dr.n === n && (item ? dr.id === item.id : id === 'new' && !(await DB.get(dr.id)));
  if (back && !item) pi = dr.pi;
  const myId = item ? item.id : back ? dr.id : 'draw-' + uid();
  const src = back ? dr : item;
  if (src && src.strokes) { pad.strokes = src.strokes; pad.redraw(); }
  if (src && src.page) await pad.setPage(src.page);
  if (back) { history.replaceState(null, '', `#/draw/${n}/${myId}`); toast('🖍️ Here is the drawing you were making!', 2600); }
  wireToolbar(app, pad);
  if (!item && Hint.fresh('draw')) Hint.show([{ at: '.swatch:not(.on)', label: 'Pick a colour' }, { at: Hint.pt('#pad', .3, .4), drag: Hint.pt('#pad', .7, .6), label: 'Draw with your finger' }], { key: 'draw' });
  $('#pages').onclick = () => {
    const box = document.createElement('div'); box.className = 'pages-pick';
    box.innerHTML = `<div class="pp-card"><h3>Pick a picture to colour</h3><div class="pp-grid">
      <button data-page=""><span class="blank">📄</span><small>Blank page</small></button>
      ${COLOR_PAGES.map(p => `<button data-page="${p}"><img src="art/color/${p}.svg" alt=""><small>${p.replace(/-/g, ' ')}</small></button>`).join('')}</div>
      <button class="btn ghost small" data-page="x">Close</button></div>`;
    document.body.appendChild(box);
    box.onclick = async e => {
      const b = e.target.closest('[data-page]'); if (!b && e.target !== box) return;
      box.remove(); if (!b || b.dataset.page === 'x') return;
      if (pad.strokes.length && !confirm('Start a new picture? This drawing will be cleared.')) return;
      pad.strokes = []; pad.redo = []; await pad.setPage(b.dataset.page || null); dirty = !!b.dataset.page;
      if (b.dataset.page) { $$('[data-kind]', app).forEach(x => x.classList.toggle('on', x.dataset.kind === 'fill')); pad.tool.kind = 'fill'; toast('Tap a space to fill it with colour! 🪣'); }
    };
  };
  // keep the drawing as she goes (a few seconds after each line, and when the app is hidden or closed), so a half-done picture is never lost
  // every line is kept at once in 'draw-draft' (quick: just the lines); the full picture is saved a moment later
  let dirty = !!back, timer = 0, ver = 0;
  const autosave = () => { clearTimeout(timer); timer = 0; if (dirty && pad.strokes.length) save(true); };
  pad.onchange = () => {
    dirty = true; ver++;
    DB.kset('draw-draft', { n, id: myId, strokes: pad.strokes, page: pad.page, pi, ver });
    clearTimeout(timer); timer = setTimeout(autosave, 2500);
  };
  if (back) timer = setTimeout(autosave, 500);
  const onHide = () => { if (document.hidden) autosave(); };
  document.addEventListener('visibilitychange', onHide); addEventListener('pagehide', autosave);
  $('#pnext').onclick = () => { pi = (pi + 1) % d.prompts.length; $('#ptxt').textContent = d.prompts[pi]; };
  $('#share').onclick = () => pad.strokes.length || pad.page ? sharePic(pad.flat(), `my-drawing-day${n}.jpg`, `My drawing from Taiwan, Day ${n}! 🎨`) : toast('Draw something first! 🖍️');
  const save = async (quiet) => {
    if (!pad.strokes.length) return;
    const v = ver, blob = await canvasToBlob(pad.flat(), 'image/png');
    item = item || { id:myId, day:n, type:'drawing' };
    Object.assign(item, { blob, strokes:pad.strokes, page:pad.page, prompt:pi, promptText:d.prompts[pi], name:`drawing-${item.id.slice(5)}.png` });
    await saveItem(item);
    if (v === ver) { dirty = false; await DB.kdel('draw-draft'); }   // nothing new drawn while saving: the draft is no longer needed
    if (location.hash === `#/draw/${n}/new`) history.replaceState(null, '', `#/draw/${n}/${item.id}`);   // reopening the app comes back to this drawing
    if (quiet && !localStorage.getItem('draw-kept')) { localStorage.setItem('draw-kept', '1'); toast('💾 Your drawing keeps itself as you draw', 2600); }
    if (!quiet) { confetti(['🖍️', '⭐', d.emoji, '🎨']); toast('Saved in your passport! ⭐'); setTimeout(() => go(`#/day/${n}`), 900); }
  };
  $('#save').onclick = () => { if (!pad.strokes.length) return toast('Draw something first! 🖍️'); save(false); };
  $('#mkstk').onclick = async () => {   // cut the drawing out of the paper: it becomes a sticker for the Fun Camera and the sticker page
    if (!pad.strokes.length) return toast('Draw something first! 🖍️');
    const b = $('#mkstk'); if (b.disabled) return; b.disabled = true;
    try {
      await save(true);
      const blob = await Stickers.fromCanvas(pad.flat());
      if (!blob) return toast('Draw something bigger first! 🖍️');
      await saveItem({ id:'sticker-' + uid(), day:n, type:'sticker', blob, from:item.id, name:`sticker-${Date.now()}.png` });
      Sound.play('sparkle'); confetti(['✂️', '🌟', d.emoji, '✨']);
      toast('New sticker! ✂️ Find it in 📸 Fun Camera → Mine', 3000);
      Voice.say('Snip snip! Your drawing is a sticker now. Put it in a photo!');
    } finally { b.disabled = false; }
  };
  // autosave when leaving
  cleanup = () => {
    document.removeEventListener('visibilitychange', onHide); removeEventListener('pagehide', autosave);
    autosave();
  };
};

/* =========================================================== STAMP MAKER */
const SHAPES = [['stamp', '📮'], ['circle', '⚪'], ['heart', '❤️'], ['star', '⭐'], ['cloud', '☁️']];
routes.stamp = async (n, id) => {
  const d = dayOf(n); if (!d) return go('#/');
  let src = null;   // a photo chosen in My photos
  const st = { img:null, file:null, shape:'stamp', label:d.places[0], zoom:1, ox:0, oy:0 };
  app.innerHTML = `<div class="screen" style="--c:${d.c}">
    ${bar('Stamp Maker', `Day ${n} · ${d.title}`, id ? `#/photos/${n}` : `#/day/${n}`)}
    <div id="stage-area"></div>
  </div>`;
  const area = $('#stage-area');
  const showStart = () => {
    area.innerHTML = `<div class="panel big-cam">
      <div class="lens">📷</div>
      <h2 style="font-family:var(--display);font-size:34px">Take a photo for your passport!</h2>
      <div class="row" style="justify-content:center"><button class="btn" id="cam">📸 Take photo</button><button class="btn ghost" id="pick">🖼️ Choose a photo</button></div>
    </div>`;
    $('#cam').onclick = () => pickImage('#cam-input');
    $('#pick').onclick = () => pickImage('#pick-input');
  };
  const pickImage = sel => {
    const inp = $(sel); inp.value = '';
    inp.onchange = async () => {
      const f = inp.files && inp.files[0]; if (!f) return;
      st.file = f; st.img = await blobToImage(f); st.zoom = 1; st.ox = st.oy = 0; showEditor();
    };
    inp.click();
  };
  const showEditor = () => {
    area.innerHTML = `<div class="stamp-grid">
      <div class="stamp-stage"><canvas id="sc"></canvas></div>
      <div class="panel">
        <h4>1. Pick a shape</h4><div class="opts">${SHAPES.map(([k, e]) => `<button class="opt ${k === st.shape ? 'on' : ''}" data-shape="${k}">${e}</button>`).join('')}</div>
        <h4>2. Where are you?</h4><div class="opts">${d.places.map(p => `<button class="opt txt ${p === st.label ? 'on' : ''}" data-label="${esc(p)}">${esc(p)}</button>`).join('')}</div>
        <h4>3. Zoom (drag the photo to move it)</h4><input type="range" id="zoom" min="1" max="3" step="0.01" value="${st.zoom}">
        <div class="row"><button class="btn ghost small" id="again">📸 New photo</button><span class="spacer"></span><button class="btn teal" id="ok">✅ Make my stamp!</button></div>
      </div></div>`;
    const c = $('#sc'); c.width = 900; c.height = 1080;
    const paint = () => renderStamp(c.getContext('2d'), st, d, c.width, c.height);
    paint();
    $$('[data-shape]').forEach(b => b.onclick = () => { st.shape = b.dataset.shape; $$('[data-shape]').forEach(x => x.classList.toggle('on', x === b)); paint(); });
    $$('[data-label]').forEach(b => b.onclick = () => { st.label = b.dataset.label; $$('[data-label]').forEach(x => x.classList.toggle('on', x === b)); paint(); });
    $('#zoom').oninput = e => { st.zoom = +e.target.value; paint(); };
    let drag = null;
    c.onpointerdown = e => { drag = [e.clientX, e.clientY, st.ox, st.oy]; c.setPointerCapture(e.pointerId); };
    c.onpointermove = e => { if (!drag) return; const r = c.getBoundingClientRect(), k = c.width / r.width; st.ox = drag[2] + (e.clientX - drag[0]) * k; st.oy = drag[3] + (e.clientY - drag[1]) * k; paint(); };
    c.onpointerup = c.onpointercancel = () => drag = null;
    $('#again').onclick = () => pickImage('#cam-input');
    $('#ok').onclick = async () => {
      $('#ok').disabled = true;
      const out = document.createElement('canvas'); out.width = 900; out.height = 1080;
      renderStamp(out.getContext('2d'), st, d, 900, 1080, true);
      const trimmed = trimCanvas(out);
      const blob = await canvasToBlob(trimmed, 'image/png');
      const stamp = { id:'stamp-' + uid(), day:n, type:'stamp', blob, shape:st.shape, label:st.label, name:`stamp-${st.label.replace(/[^\w]+/g, '-')}-${Date.now()}.png` };
      const photo = { id:'photo-' + uid(), day:n, type:'photo', blob:await shrinkPhoto(st.img, st.file), name:`photo-${Date.now()}.jpg`, label:st.label };
      stamp.photoId = photo.id;
      if (src) { stamp.place = photo.place = Place.of(src); stamp.at = photo.at = src.created; }   // the place and time of the photo it was made from
      await saveItem(photo); await saveItem(stamp);
      if (src) { src.stampId = stamp.id; await DB.put(src); }
      // drop the new stamp onto today's sticker page automatically
      const placed = (await DB.kget('board-' + n)) || [];
      placed.push({ ref:stamp.id, x:.3 + Math.random() * .4, y:.3 + Math.random() * .45, s:.34, r:(Math.random() * 16 - 8) });
      await DB.kset('board-' + n, placed);
      confetti(['📮', '⭐', d.emoji, '📸']); toast('New stamp! It\'s on your sticker page too 🗂️');
      setTimeout(() => go(src ? `#/photos/${n}` : `#/day/${n}`), 1000);
    };
  };
  if (id) { src = await DB.get(id); if (src && src.blob) { st.file = src.blob; st.img = await blobToImage(src.blob); return showEditor(); } src = null; }
  showStart();
};
async function shrinkPhoto(img, file) {
  const max = 2400, s = Math.min(1, max / Math.max(img.width, img.height));
  if (s === 1 && file && /jpe?g/i.test(file.type)) return file;
  const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return canvasToBlob(c, 'image/jpeg', .88);
}
function shapePath(ctx, shape, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) / 2;
  ctx.beginPath();
  if (shape === 'circle') ctx.arc(cx, cy, r, 0, Math.PI * 2);
  else if (shape === 'heart') {
    const s = r * 1.05, top = cy - s * .55;
    ctx.moveTo(cx, cy + s * .9);
    ctx.bezierCurveTo(cx - s * 1.5, cy - s * .1, cx - s * .9, top - s * .75, cx, top);
    ctx.bezierCurveTo(cx + s * .9, top - s * .75, cx + s * 1.5, cy - s * .1, cx, cy + s * .9);
  } else if (shape === 'star') {
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .5 : r * 1.02; ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  } else if (shape === 'cloud') {
    const bumps = [[-.55, .15, .42], [-.2, -.25, .5], [.25, -.2, .45], [.58, .12, .38], [0, .25, .5]];
    bumps.forEach(([bx, by, br]) => { ctx.moveTo(cx + bx * r + br * r, cy + by * r); ctx.arc(cx + bx * r, cy + by * r, br * r, 0, Math.PI * 2); });
  } else ctx.rect(x, y, w, h);
  ctx.closePath();
}
function renderStamp(ctx, st, d, W, H, final = false) {
  ctx.clearRect(0, 0, W, H);
  const fontD = `${FONT_D}, sans-serif`;
  if (st.shape === 'stamp') {
    // perforated postage stamp
    const m = 30, pr = 18;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#fffdf6'; ctx.fillRect(m, m, W - 2 * m, H - 2 * m); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'destination-out';
    for (let x = m; x <= W - m; x += pr * 2.4) { dot(x, m); dot(x, H - m); }
    for (let y = m; y <= H - m; y += pr * 2.4) { dot(m, y); dot(W - m, y); }
    ctx.restore();
    function dot(x, y) { ctx.beginPath(); ctx.arc(x, y, pr, 0, Math.PI * 2); ctx.fill(); }
    const ix = m + 46, iy = m + 46, iw = W - 2 * ix, ih = H - iy - 230;
    photo(ix, iy, iw, ih, 'rect');
    ctx.strokeStyle = d.c; ctx.lineWidth = 6; ctx.strokeRect(ix, iy, iw, ih);
    ctx.fillStyle = d.c; ctx.font = `700 58px ${fontD}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    fitText(st.label.toUpperCase(), ix, iy + ih + 82, iw - 150, 58, 700);
    ctx.fillStyle = '#5a5070'; ctx.font = `500 34px ${fontD}`;
    ctx.fillText(`TAIWAN · ${prettyDate(d.date).toUpperCase()}`, ix, iy + ih + 132);
    ctx.textAlign = 'right'; ctx.fillStyle = d.c; ctx.font = `700 64px ${fontD}`; ctx.fillText(`NT$${d.n}`, ix + iw, iy + ih + 84);
    // little postmark
    ctx.save(); ctx.translate(ix + iw - 120, iy + 120); ctx.rotate(-.3); ctx.globalAlpha = .75;
    ctx.strokeStyle = '#2b2340'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 92, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 76, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#2b2340'; ctx.textAlign = 'center'; ctx.font = `700 30px ${fontD}`; ctx.fillText('DAY ' + d.n, 0, -6); ctx.font = `500 22px ${fontD}`; ctx.fillText('台灣 2026', 0, 26);
    ctx.restore();
    return;
  }
  // sticker shapes with a thick white die-cut border
  const pad = 70, sz = Math.min(W, H - 160) - pad * 2, x = (W - sz) / 2, y = pad;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.2)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
  ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineWidth = 56;
  shapePath(ctx, st.shape, x, y, sz, sz); ctx.stroke(); ctx.fill(); ctx.restore();
  photo(x, y, sz, sz, st.shape);
  // ribbon label
  const ry = y + sz + 40, rw = Math.min(W - 80, 120 + st.label.length * 30);
  ctx.save(); ctx.translate(W / 2, ry); ctx.rotate(-.03);
  ctx.fillStyle = d.c; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-rw / 2, -46, rw, 92, 46) : ctx.rect(-rw / 2, -46, rw, 92); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 44px ${fontD}`; ctx.fillText(st.label, 0, 2, rw - 40); ctx.restore();

  function photo(px, py, pw, ph, shape) {
    if (!st.img) return;
    ctx.save(); shapePath(ctx, shape, px, py, pw, ph); ctx.clip();
    const s = Math.max(pw / st.img.width, ph / st.img.height) * st.zoom, iw = st.img.width * s, ih = st.img.height * s;
    ctx.drawImage(st.img, px + (pw - iw) / 2 + st.ox, py + (ph - ih) / 2 + st.oy, iw, ih);
    ctx.restore();
  }
  function fitText(t, x, y, maxW, size, wt) {
    let s = size; ctx.font = `${wt} ${s}px ${fontD}`;
    while (ctx.measureText(t).width > maxW && s > 26) { s -= 2; ctx.font = `${wt} ${s}px ${fontD}`; }
    ctx.fillText(t, x, y);
  }
}
function trimCanvas(c) {
  const ctx = c.getContext('2d'), { width:w, height:h } = c, data = ctx.getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (data[(y * w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 <= x0) return c;
  x0 = Math.max(0, x0 - 6); y0 = Math.max(0, y0 - 6); x1 = Math.min(w, x1 + 6); y1 = Math.min(h, y1 + 6);
  const o = document.createElement('canvas'); o.width = x1 - x0; o.height = y1 - y0;
  o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
  return o;
}

/* =========================================================== STICKER BOARD */
routes.board = async n => {
  const d = dayOf(n); if (!d) return go('#/');
  const items = await DB.byDay(n);
  const stamps = items.filter(i => i.type === 'stamp' || i.type === 'sticker');   // photo stamps and cut-out drawing stickers
  const byId = Object.fromEntries(stamps.map(s => [s.id, s]));
  let placed = ((await DB.kget('board-' + n)) || []).filter(p => p.emoji || p.icon || p.bao || byId[p.ref]);
  let sel = -1, dirty = false, moveHint = !placed.length;
  const icons = [...new Set(d.bingo.map(b => b[1]).concat(['Star', 'Heart', 'Rainbow'], await Rewards.stickers()))];
  const emojis = EXTRA_STICKERS.filter(e => !['⭐','❤️','🌈'].includes(e));
  app.innerHTML = `<div class="screen" style="--c:${d.c}">
    ${bar('Sticker Page', `Day ${n} · ${d.title}`, `#/day/${n}`)}
    <div class="board-wrap">
      <div><div class="board" id="board"><div class="btitle">Day ${n} · ${esc(d.title)} ${d.emoji}</div></div>
        <div class="sel-tools" id="seltools"></div></div>
      <div class="tray">
        <h4>📷 My stamps &amp; stickers</h4>
        <div class="grid">${stamps.map(s => `<button data-add="${s.id}" style="background-image:url(${blobURL(s)})"></button>`).join('') || '<p class="note" style="grid-column:1/-1">Make stamps with the camera first!</p>'}
        </div>
        <h4>🐻 Bao stickers</h4>
        <div class="grid">${['wave', 'cheer', 'think', 'sleepy'].map(p => `<button data-bao="${p}" style="background-image:url(${BAO(p)})"></button>`).join('')}</div>
        <h4>✨ Stickers</h4>
        <div class="grid">${icons.map(t => `<button data-icon="${slug(t)}" style="background-image:url(${ICON(t)})" aria-label="${esc(t)}"></button>`).join('')}${emojis.map(e => `<button data-emo="${e}">${e}</button>`).join('')}</div>
        <div style="margin-top:16px"><button class="btn teal" id="done" style="width:100%">💾 Save page</button></div>
      </div>
    </div></div>`;
  const board = $('#board');
  const paint = () => {
    $$('.stk', board).forEach(e => e.remove());
    placed.forEach((p, i) => {
      const el = document.createElement('div'); el.className = 'stk' + (i === sel ? ' sel' : ''); el.dataset.i = i;
      el.style.width = (p.s * 100) + '%'; el.style.left = (p.x * 100) + '%'; el.style.top = (p.y * 100) + '%';
      el.style.transform = `translate(-50%,-50%) rotate(${p.r}deg)`;
      if (p.emoji) { el.innerHTML = `<span class="e">${p.emoji}</span>`; }
      else if (p.bao) el.innerHTML = `<img src="${BAO(p.bao)}" alt="">`;
      else if (p.icon) el.innerHTML = `<img src="${ICON(p.icon)}" alt="">`;
      else el.innerHTML = `<img src="${blobURL(byId[p.ref])}" alt="">`;
      board.appendChild(el);
      if (p.emoji) { const e = el.firstChild; const fit = () => e.style.fontSize = (board.clientWidth * p.s * .85) + 'px'; fit(); }
    });
    if (sel >= 0 && moveHint) { moveHint = false; if (Hint.fresh('board-move', 2)) Hint.show([{ at: '.stk.sel', drag: Hint.pt('#board', .75, .65), label: 'Drag it anywhere!' }], { key: 'bmove', wait: 500 }); }
    $('#seltools').innerHTML = sel >= 0 ? `
      <button class="tool" data-t="small">➖<small>Smaller</small></button><button class="tool" data-t="big">➕<small>Bigger</small></button>
      <button class="tool" data-t="left">↺<small>Turn</small></button><button class="tool" data-t="right">↻<small>Turn</small></button>
      <button class="tool" data-t="front">⬆️<small>On top</small></button><button class="tool" data-t="del">🗑️<small>Remove</small></button>` : '<p class="note">Tap a sticker in the box to add it. Drag to move it.</p>';
    $$('[data-t]').forEach(b => b.onclick = () => tweak(b.dataset.t));
  };
  const tweak = t => {
    const p = placed[sel]; if (!p) return;
    if (t === 'small') p.s = Math.max(.08, p.s * .85);
    if (t === 'big') p.s = Math.min(.95, p.s * 1.18);
    if (t === 'left') p.r -= 12; if (t === 'right') p.r += 12;
    if (t === 'front') { placed.push(placed.splice(sel, 1)[0]); sel = placed.length - 1; }
    if (t === 'del') { placed.splice(sel, 1); sel = -1; }
    dirty = true; persist(); paint();
  };
  const persist = () => DB.kset('board-' + n, placed);
  if (!placed.length && Hint.fresh('board')) Hint.show([{ at: '.tray [data-bao]', label: 'Tap a sticker' }], { key: 'board' });
  $$('[data-add]').forEach(b => b.onclick = () => { placed.push({ ref:b.dataset.add, x:.5, y:.5, s:.34, r:(Math.random() * 12 - 6) }); sel = placed.length - 1; dirty = true; persist(); paint(); });
  $$('[data-bao]').forEach(b => b.onclick = () => { placed.push({ bao:b.dataset.bao, x:.3 + Math.random() * .4, y:.35 + Math.random() * .4, s:.26, r:(Math.random() * 14 - 7) }); sel = placed.length - 1; dirty = true; persist(); paint(); });
  $$('[data-icon]').forEach(b => b.onclick = () => { placed.push({ icon:b.dataset.icon, x:.3 + Math.random() * .4, y:.3 + Math.random() * .4, s:.18, r:(Math.random() * 20 - 10) }); sel = placed.length - 1; dirty = true; persist(); paint(); });
  $$('[data-emo]').forEach(b => b.onclick = () => { placed.push({ emoji:b.dataset.emo, x:.3 + Math.random() * .4, y:.3 + Math.random() * .4, s:.16, r:(Math.random() * 20 - 10) }); sel = placed.length - 1; dirty = true; persist(); paint(); });
  let drag = null;
  board.addEventListener('pointerdown', e => {
    const el = e.target.closest('.stk');
    if (!el) { sel = -1; paint(); return; }
    e.preventDefault(); sel = +el.dataset.i; const p = placed[sel];
    const r = board.getBoundingClientRect();
    drag = { id:e.pointerId, dx:(e.clientX - r.left) / r.width - p.x, dy:(e.clientY - r.top) / r.height - p.y };
    board.setPointerCapture(e.pointerId); paint();
  });
  board.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const r = board.getBoundingClientRect(), p = placed[sel]; if (!p) return;
    p.x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width - drag.dx));
    p.y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height - drag.dy));
    const el = $(`.stk[data-i="${sel}"]`, board); if (el) { el.style.left = p.x * 100 + '%'; el.style.top = p.y * 100 + '%'; }
    dirty = true;
  });
  const end = () => { if (drag) { drag = null; persist(); } };
  board.addEventListener('pointerup', end); board.addEventListener('pointercancel', end);
  const saveBoard = async quiet => {
    if (!placed.length) return;
    const c = await renderBoardPage(n, placed, byId);
    const blob = await canvasToBlob(c, 'image/jpeg', .9);
    await saveItem({ id:'board-' + n, day:n, type:'board', blob, name:'sticker-page.jpg', created:Date.now() });
    dirty = false;
    if (!quiet) { confetti(['🗂️', '⭐', d.emoji]); toast('Sticker page saved! 🗂️'); }
  };
  $('#done').onclick = () => placed.length ? saveBoard(false) : toast('Add some stickers first ✨');
  cleanup = () => { if (dirty) saveBoard(true); };
  paint();
};
async function renderBoardPage(n, placed, byId) {
  const d = dayOf(n);
  await fontsReady();
  const c = document.createElement('canvas'); c.width = PAGE_W; c.height = PAGE_H;
  const ctx = c.getContext('2d');
  paperBG(ctx, '#fffdf7');
  ctx.fillStyle = '#2b2340'; ctx.textAlign = 'center'; ctx.font = `600 58px ${FONT_D}`;
  ctx.fillText(`Day ${n} · ${d.title} ${d.emoji}`, PAGE_W / 2, 0.03 * PAGE_H + 58);
  for (const p of placed) {
    ctx.save(); ctx.translate(p.x * PAGE_W, p.y * PAGE_H); ctx.rotate(p.r * Math.PI / 180);
    const w = p.s * PAGE_W;
    if (p.emoji) { ctx.font = `${w * .85}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.emoji, 0, 0); }
    else if (p.bao) { const img = await loadImg(BAO(p.bao)); ctx.drawImage(img, -w / 2, -w / 2, w, w); }
    else if (p.icon) { const img = await loadImg(ICON(p.icon)); ctx.drawImage(img, -w / 2, -w / 2, w, w); }
    else {
      const img = await blobToImage(byId[p.ref].blob), h = w * img.height / img.width;
      ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
    }
    ctx.restore();
  }
  return c;
}

/* =========================================================== BINGO */
const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
routes.bingo = async n => {
  const d = dayOf(n); if (!d) return go('#/');
  let on = (await DB.kget('bingo-' + n)) || Array(9).fill(false);
  let had = LINES.filter(l => l.every(i => on[i])).length;
  app.innerHTML = `<div class="screen" style="--c:${d.c}">
    ${bar('Car Bingo', `Day ${n} · Spot them out of the window!`, `#/day/${n}`)}
    <div class="bingo-card">
      <div class="bingo-head"><span>${d.emoji}</span><b id="bb"></b><span>${d.emoji}</span></div>
      <div class="bingo-road" aria-hidden="true"><i id="b-fill"></i>${[...Array(9)].map((_, i) => `<em style="left:${(i + 1) / 9 * 100}%"></em>`).join('')}<span id="b-car">🚗</span><span class="flag">🏁</span></div>
      <div class="bingo">${d.bingo.map(([e, en, zh], i) => `<button class="cell ${on[i] ? 'on' : ''}" data-i="${i}" style="--i:${i}"><img class="e" src="${ICON(en)}" alt=""><b>${en}</b><small>${zh}</small><span class="tick" aria-hidden="true">✓</span></button>`).join('')}</div>
    </div>
    <div class="row bingo-btns"><button class="btn teal" id="save">💾 Save my card</button><button class="btn ghost small" id="reset">🔄 New card</button></div>
  </div>`;
  const banner = () => {   // the title, the little car driving to the flag, and a gold glow on finished lines
    const lines = LINES.filter(l => l.every(i => on[i])), k = lines.length, f = on.filter(Boolean).length;
    $('#bb').textContent = f === 9 ? '🏆 FULL CARD! 🏆' : k ? `BINGO! ×${k} 🎉` : f ? `${f} of 9 found!` : 'What can you spot?';
    $('#b-fill').style.width = f / 9 * 100 + '%'; $('#b-car').style.left = f / 9 * 100 + '%';
    $$('.bingo-road em').forEach((m, i) => m.classList.toggle('on', i < f));
    $$('.cell').forEach(c => c.classList.toggle('line', lines.some(l => l.includes(+c.dataset.i))));
    $('.bingo-card').classList.toggle('full', f === 9);
  };
  banner();
  if (!on.some(Boolean) && Hint.fresh('bingo')) Hint.show([{ at: '.cell[data-i="4"]', label: 'Spot it? Tap it!' }], { key: 'bingo' });
  $$('.cell').forEach(c => c.onclick = async () => {
    const i = +c.dataset.i; on[i] = !on[i]; c.classList.toggle('on', on[i]);
    await DB.kset('bingo-' + n, on);
    const k = LINES.filter(l => l.every(j => on[j])).length;
    if (k > had) { Sound.play('cheer'); confetti(['🎯', '🎉', d.bingo[i][0], '⭐']); }
    if (on[i]) { Sound.play('chime'); c.classList.remove('wiggle'); void c.offsetWidth; c.classList.add('wiggle'); Voice.say(`${d.bingo[i][1]}! ${d.bingo[i][2]}`); }
    if (on.every(Boolean)) confetti(['🏆', '🎉', '⭐', '🥳']);
    had = k; banner();
  });
  $('#reset').onclick = async () => { if (!confirm('Start a new bingo card?')) return; on = Array(9).fill(false); await DB.kset('bingo-' + n, on); render(); };
  $('#save').onclick = async () => {
    const c = await renderBingoCard(n, on);
    await saveItem({ id:'bingo-' + n, day:n, type:'bingo', blob:await canvasToBlob(c, 'image/png'), name:'car-bingo.png', found:on.filter(Boolean).length });
    toast('Bingo card saved! 🎯');
  };
};
async function renderBingoCard(n, on) {
  const d = dayOf(n); await fontsReady();
  const S = 1200, c = document.createElement('canvas'); c.width = S; c.height = S + 140;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fffdf7'; ctx.fillRect(0, 0, S, S + 140);
  ctx.fillStyle = d.c; ctx.font = `700 70px ${FONT_D}`; ctx.textAlign = 'center'; ctx.fillText('CAR BINGO ' + d.emoji, S / 2, 92);
  const g = 30, cw = (S - g * 4) / 3;
  const pics = await Promise.all(d.bingo.map(b => loadImg(ICON(b[1])).catch(() => null)));
  d.bingo.forEach(([e, en, zh], i) => {
    const x = g + (i % 3) * (cw + g), y = 140 + Math.floor(i / 3) * (cw + g);
    ctx.fillStyle = '#f4ead6'; roundRect(ctx, x, y, cw, cw, 34); ctx.fill();
    ctx.textBaseline = 'middle';
    if (pics[i]) ctx.drawImage(pics[i], x + cw * .26, y + cw * .1, cw * .48, cw * .48);
    else { ctx.font = `${cw * .42}px serif`; ctx.fillText(e, x + cw / 2, y + cw * .4); }
    ctx.fillStyle = '#2b2340'; ctx.font = `600 40px ${FONT_D}`; ctx.fillText(en, x + cw / 2, y + cw * .74);
    ctx.font = `400 32px ${FONT_B}`; ctx.fillStyle = '#5a5070'; ctx.fillText(zh, x + cw / 2, y + cw * .87);
    if (on[i]) { ctx.save(); ctx.translate(x + cw / 2, y + cw / 2); ctx.rotate(-.32); ctx.strokeStyle = d.c; ctx.lineWidth = 14; ctx.globalAlpha = .85; ctx.beginPath(); ctx.arc(0, 0, cw * .42, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = d.c; ctx.font = `700 52px ${FONT_D}`; ctx.fillText('FOUND!', 0, 0); ctx.restore(); }
    ctx.textBaseline = 'alphabetic'; ctx.fillStyle = d.c;
  });
  return c;
}

/* =========================================================== MEMORY GAME */
routes.match = async () => {
  const pool = [...new Set(DAYS.flatMap(d => d.bingo.map(b => b[1])))];
  const pick = shuffle(pool).slice(0, 8);
  const cards = shuffle([...pick, ...pick]).map((e, i) => ({ e, i, up:false, done:false }));
  let open = [], moves = 0, lock = false;
  const best = await DB.kget('match-best');
  app.innerHTML = `<div class="screen">
    ${bar('Memory Game', 'Find all the matching pairs', '#/')}
    <div class="mem-stats"><span class="chip" id="mv">🔁 Moves: 0</span><span class="chip">🏅 Best: ${best || '—'}</span></div>
    <div class="mem">${cards.map(c => `<button class="card" data-i="${c.i}"><span class="in"><span class="b"><img src="${BAO('wave')}" alt=""></span><span class="f"><img src="${ICON(c.e)}" alt="${esc(c.e)}"></span></span></button>`).join('')}</div>
  </div>`;
  $('.back').onclick = e => { e.stopPropagation(); history.length > 1 ? history.back() : go('#/'); };
  if (Hint.fresh('match')) Hint.show([{ at: '.mem .card[data-i="0"]', label: 'Tap a card' }, { at: '.mem .card[data-i="5"]', label: 'Find its twin!' }], { key: 'match' });
  $$('.card').forEach(el => el.onclick = async () => {
    const c = cards[+el.dataset.i]; if (lock || c.up || c.done) return;
    c.up = true; el.classList.add('up'); open.push([c, el]);
    if (open.length < 2) return;
    moves++; $('#mv').textContent = '🔁 Moves: ' + moves;
    const [[a, ea], [b, eb]] = open; open = [];
    if (a.e === b.e) {
      a.done = b.done = true; Sound.play('chime'); ea.classList.add('done'); eb.classList.add('done');
      if (cards.every(x => x.done)) {
        confetti(['🃏', '🎉', '⭐', '🏅']);
        if (!best || moves < best) { await DB.kset('match-best', moves); toast(`New record: ${moves} moves! 🏅`, 3000); } else toast(`You did it in ${moves} moves! 🎉`, 3000);
      }
    } else { lock = true; setTimeout(() => Sound.play('aww'), 300); await sleep(800); a.up = b.up = false; ea.classList.remove('up'); eb.classList.remove('up'); lock = false; }
  });
};
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* =========================================================== JOURNAL */
const MOODS = ['🤩', '😄', '🙂', '😴', '😢'], WEATHER = ['☀️', '⛅', '☁️', '🌧️', '🌫️'];
routes.journal = async n => {
  const d = dayOf(n); if (!d) return go('#/');
  const st = (await DB.kget('journal-' + n)) || { mood:-1, weather:-1, stars:0, strokes:[] };
  app.innerHTML = `<div class="screen" style="--c:${d.c}">
    ${bar('My Day', `Day ${n} · ${d.title}`, `#/day/${n}`)}
    <div class="jgrid">
      <div class="jbox"><h4>How do I feel?</h4><div class="faces" id="mood">${MOODS.map((m, i) => `<button data-i="${i}" class="${st.mood === i ? 'on' : ''}">${m}</button>`).join('')}</div></div>
      <div class="jbox"><h4>What was the weather?</h4><div class="faces" id="wx">${WEATHER.map((m, i) => `<button data-i="${i}" class="${st.weather === i ? 'on' : ''}">${m}</button>`).join('')}</div></div>
      <div class="jbox"><h4>How fun was today?</h4><div class="faces" id="stars">${[1, 2, 3, 4, 5].map(i => `<button data-i="${i}">${i <= st.stars ? '⭐' : '☆'}</button>`).join('')}</div></div>
    </div>
    <div class="prompt"><img class="bao-mini" src="${BAO('think')}" alt=""><span>The best thing today was… (write or draw!)</span></div>
    <div class="draw-main j" style="margin-top:12px"><div class="canvas-box"><canvas id="jpad"></canvas></div>
    <div class="side">${toolbarHTML()}
    <div class="tools"><span class="spacer"></span><button class="btn teal" id="save">💾 Save my day</button></div></div></div>
  </div>`;
  const pad = new Pad($('#jpad'), 1600, 800);
  pad.strokes = st.strokes || []; pad.redraw(); pad.tool.color = COLORS[0];
  wireToolbar(app, pad);
  $$('[data-color]').forEach(b => b.classList.toggle('on', b.dataset.color === COLORS[0]));
  if (!(st.strokes || []).length && Hint.fresh('journal')) Hint.show([{ at: '#mood button', label: 'How do you feel?' }, { at: Hint.pt('#jpad', .25, .4), drag: Hint.pt('#jpad', .6, .6), label: 'Draw or write here' }], { key: 'journal' });
  let dirty = false;
  const keep = () => { st.strokes = pad.strokes; dirty = true; return DB.kset('journal-' + n, st); };
  pad.onchange = keep;
  const pickRow = (id, key) => $$(`#${id} button`).forEach(b => b.onclick = () => { st[key] = +b.dataset.i; $$(`#${id} button`).forEach(x => x.classList.toggle('on', x === b)); keep(); });
  pickRow('mood', 'mood'); pickRow('wx', 'weather');
  $$('#stars button').forEach(b => b.onclick = () => { st.stars = +b.dataset.i; $$('#stars button').forEach(x => x.textContent = +x.dataset.i <= st.stars ? '⭐' : '☆'); keep(); });
  const save = async quiet => {
    const c = await renderJournalPage(n, st, pad.canvas);
    await saveItem({ id:'journal-' + n, day:n, type:'journal', blob:await canvasToBlob(c, 'image/jpeg', .9), name:'my-day.jpg' });
    dirty = false;
    if (!quiet) { confetti([MOODS[st.mood] || '😄', '⭐', d.emoji]); toast('Your day is saved! 📔'); setTimeout(() => go(`#/day/${n}`), 900); }
  };
  $('#save').onclick = () => save(false);
  cleanup = () => { if (dirty) save(true); };
};
async function renderJournalPage(n, st, padCanvas) {
  const d = dayOf(n); await fontsReady(); await bookArt();
  const c = document.createElement('canvas'); c.width = PAGE_W; c.height = PAGE_H;
  const ctx = c.getContext('2d'); paperBG(ctx, '#fffaf0');
  dayHeader(ctx, d, 'My Day');
  const box = (x, y, w, h, title, body) => {
    ctx.fillStyle = '#f4ead6'; roundRect(ctx, x, y, w, h, 30); ctx.fill();
    ctx.fillStyle = '#5a5070'; ctx.font = `600 34px ${FONT_D}`; ctx.textAlign = 'center'; ctx.fillText(title, x + w / 2, y + 54);
    ctx.font = `110px serif`; ctx.fillText(body, x + w / 2, y + 190);
  };
  const bw = (PAGE_W - 80 * 2 - 40 * 2) / 3;
  box(80, 330, bw, 240, 'I felt', MOODS[st.mood] || '—');
  box(80 + bw + 40, 330, bw, 240, 'Weather', WEATHER[st.weather] || '—');
  ctx.fillStyle = '#f4ead6'; roundRect(ctx, 80 + (bw + 40) * 2, 330, bw, 240, 30); ctx.fill();
  ctx.fillStyle = '#5a5070'; ctx.font = `600 34px ${FONT_D}`; ctx.textAlign = 'center'; ctx.fillText('Fun-o-meter', 80 + (bw + 40) * 2 + bw / 2, 384);
  ctx.font = `48px serif`; ctx.fillText('⭐'.repeat(st.stars) + '☆'.repeat(5 - st.stars), 80 + (bw + 40) * 2 + bw / 2, 490);
  ctx.fillStyle = '#2b2340'; ctx.font = `600 44px ${FONT_D}`; ctx.textAlign = 'left'; ctx.fillText('The best thing today was…', 80, 680);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.12)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#fff'; ctx.fillRect(80, 720, PAGE_W - 160, (PAGE_W - 160) / 2); ctx.restore();
  ctx.drawImage(padCanvas, 80, 720, PAGE_W - 160, (PAGE_W - 160) / 2);
  tape(ctx, 140, 700, 180, 46, -.12, d.c); tape(ctx, PAGE_W - 320, 700, 180, 46, .1, d.c);
  footer(ctx, d);
  return c;
}

/* =========================================================== PAGE ART helpers */
function fontsReady() { return document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(); }
function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
/* Book art in a bright school-reader style: painted scenes and Bao poses (art/book, painted for this app), bubbly
   candy-coloured titles with a white rim, rounded label tags and speech bubbles. Her own photos are never changed. */
const ART = { day:{}, bao:{} };
let artLoad = null;
function bookArt() {
  const get = async (set, key, file) => { try { set[key] = await loadImg(`art/book/${file}.webp`); } catch (_) {} };
  return artLoad || (artLoad = Promise.all([get(ART, 'cover', 'cover'), get(ART, 'end', 'end'), ...DAYS.map(d => get(ART.day, d.n, 'day' + d.n)), ...['cheer', 'wave', 'write', 'peek'].map(n => get(ART.bao, n, 'bao-' + n))]));
}
const CANDY = ['#ff4f7b', '#ffaa1d', '#22a9f0', '#43c143', '#9b5cf6', '#ff7a2f'];
function mix(hex, t, to = 255) {   // hex colour moved t of the way to white (to = 255) or black (to = 0)
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v + (to - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
// A word in fat, bouncy letters: each letter its own colour, a white rim, a dark edge and a soft drop shadow.
function bubbleText(ctx, text, cx, y, size, o = {}) {
  const cols = o.cols || CANDY, edge = o.edge || '#3a2a63';
  ctx.save(); ctx.font = `700 ${size}px ${FONT_D}`;
  let ws = [...text].map(ch => ctx.measureText(ch).width), sp = size * .01, total = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
  if (o.maxW && total > o.maxW) { size *= o.maxW / total; ctx.font = `700 ${size}px ${FONT_D}`; ws = [...text].map(ch => ctx.measureText(ch).width); sp = size * .01; total = o.maxW; }
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
  let x = o.left ? cx : cx - total / 2, k = 0;
  const pos = [...text].map((ch, i) => { const p = { ch, x:x + ws[i] / 2, r:ch === ' ' ? 0 : (i % 2 ? 1 : -1) * (o.tilt ?? .07) * (.6 + (i * 37 % 5) / 10), dy:(i % 2 ? -1 : 1) * size * (o.bounce ?? .035), col:ch === ' ' ? null : cols[k++ % cols.length] }; x += ws[i] + sp; return p; });
  const each = f => pos.forEach(p => { if (!p.col) return; ctx.save(); ctx.translate(p.x, y + p.dy); ctx.rotate(p.r); f(p); ctx.restore(); });
  each(p => { ctx.strokeStyle = ctx.fillStyle = 'rgba(40,20,70,.28)'; ctx.lineWidth = size * .3; ctx.strokeText(p.ch, size * .05, size * .08); });
  each(p => { ctx.strokeStyle = edge; ctx.lineWidth = size * .3; ctx.strokeText(p.ch, 0, 0); });
  each(p => { ctx.strokeStyle = '#fff'; ctx.lineWidth = size * .16; ctx.strokeText(p.ch, 0, 0); });
  each(p => { const g = ctx.createLinearGradient(0, -size * .75, 0, 0); g.addColorStop(0, p.col.startsWith('#') ? mix(p.col, .45) : p.col); g.addColorStop(.55, p.col); g.addColorStop(1, p.col.startsWith('#') ? mix(p.col, .18, 0) : p.col); ctx.fillStyle = g; ctx.fillText(p.ch, 0, 0); });
  each(p => { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(-size * .13, -size * .52, size * .07, size * .035, -.5, 0, Math.PI * 2); ctx.fill(); });
  ctx.restore();
  return size;
}
// A rounded label tag (like the section tags in a school reader): coloured border, light fill, dark words.
function pill(ctx, text, cx, y, size, col, o = {}) {
  ctx.save(); ctx.font = `${o.w || 600} ${size}px ${o.font || FONT_D}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = Math.min(ctx.measureText(text).width, o.maxW || 1e9) + size * 1.3, h = size * 1.75, x = o.left ? cx : cx - w / 2;
  ctx.shadowColor = 'rgba(40,20,70,.18)'; ctx.shadowOffsetY = 5; ctx.shadowBlur = 8;
  ctx.fillStyle = o.fill || '#fff'; roundRect(ctx, x, y - h / 2, w, h, h / 2); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = col; ctx.lineWidth = size * .14; ctx.stroke();
  ctx.fillStyle = o.ink || '#2b2340'; ctx.fillText(text, x + w / 2, y + size * .06, o.maxW || undefined);
  ctx.restore();
  return w;
}
function paperBG(ctx, col) {
  const g = ctx.createLinearGradient(0, 0, 0, PAGE_H); g.addColorStop(0, col); g.addColorStop(1, '#fff1dc');
  ctx.fillStyle = g; ctx.fillRect(0, 0, PAGE_W, PAGE_H);
  ctx.fillStyle = 'rgba(120,90,40,.08)';
  for (let y = 18; y < PAGE_H; y += 34) for (let x = 18; x < PAGE_W; x += 34) { ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill(); }
}
// The grassy wave along the bottom of a day's page, with little flowers.
function grass(ctx, d) {
  ctx.save(); const y0 = PAGE_H - 78;
  ctx.fillStyle = mix(d.c, .78); ctx.beginPath(); ctx.moveTo(0, PAGE_H);
  for (let x = 0; x <= PAGE_W; x += 20) ctx.lineTo(x, y0 + Math.sin(x / 95) * 12);
  ctx.lineTo(PAGE_W, PAGE_H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = mix(d.c, .45); ctx.lineWidth = 4; ctx.stroke();
  [[60, '#ff6f91'], [330, '#ffc233'], [910, '#7cc7ff'], [1180, '#ff8a3d']].forEach(([x, c]) => {
    const y = y0 + 34 + Math.sin(x / 95) * 12; ctx.fillStyle = c;
    for (let a = 0; a < 5; a++) { ctx.beginPath(); ctx.arc(x + Math.cos(a * 1.257) * 11, y + Math.sin(a * 1.257) * 11, 9, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#fff6c2'; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}
function tape(ctx, x, y, w, h, rot, col) {
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(rot); ctx.globalAlpha = .7;
  ctx.fillStyle = col; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.globalAlpha = .25; ctx.fillStyle = '#fff'; for (let i = -w / 2; i < w / 2; i += 22) ctx.fillRect(i, -h / 2, 10, h);
  ctx.restore();
}
function dayHeader(ctx, d, sub) {
  // a puffy banner in the day's colour with a stitched edge, and the day's painted scene in a round window
  ctx.save();
  ctx.shadowColor = 'rgba(40,20,70,.22)'; ctx.shadowOffsetY = 8; ctx.shadowBlur = 14;
  const g = ctx.createLinearGradient(0, 56, 0, 276); g.addColorStop(0, mix(d.c, .25)); g.addColorStop(1, d.c);
  ctx.fillStyle = g; roundRect(ctx, 50, 56, PAGE_W - 100, 220, 60); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 4; ctx.setLineDash([14, 10]); roundRect(ctx, 66, 72, PAGE_W - 132, 188, 48); ctx.stroke(); ctx.setLineDash([]);
  pill(ctx, `DAY ${d.n} · ${d.wd.toUpperCase()} · ${prettyDate(d.date).toUpperCase()}`, 104, 124, 28, '#fff', { left:true, ink:mix(d.c, .3, 0), fill:'#fff' });
  ctx.restore();
  bubbleText(ctx, sub || d.title, 112, 236, 76, { left:true, cols:['#ffffff'], edge:mix(d.c, .45, 0), maxW:PAGE_W - 470, tilt:.035, bounce:.02 });
  const img = ART.day[d.n], cx = PAGE_W - 170, cy = 166, r = 118;
  ctx.save(); ctx.shadowColor = 'rgba(40,20,70,.25)'; ctx.shadowOffsetY = 6; ctx.shadowBlur = 12;
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, r + 12, 0, Math.PI * 2); ctx.fill(); ctx.shadowColor = 'transparent';
  if (img) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip(); drawCover(ctx, img, cx - r * 1.33, cy - r, r * 2.66, r * 2); }
  else { ctx.font = '130px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(d.emoji, cx, cy + 8); }
  ctx.restore();
  ctx.strokeStyle = mix(d.c, .2); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, r + 12, 0, Math.PI * 2); ctx.stroke();
}
function footer(ctx, d) {
  if (d) grass(ctx, d);
  ctx.fillStyle = d ? mix(d.c, .5, 0) : '#9a8f7a'; ctx.font = `500 28px ${FONT_B}`; ctx.textAlign = 'center';
  ctx.fillText(`${d ? d.title + ' · ' : ''}Taiwan · December 2026`, PAGE_W / 2, PAGE_H - 24);
}

/* =========================================================== MEMORY BOOK */
async function bookPages() {
  const all = await DB.all();
  const pages = [{ kind:'cover' }];
  for (const d of DAYS) {
    const its = all.filter(i => i.day === d.n).sort((a, b) => a.created - b.created);
    if (!its.length) continue;
    const jr = await journeyOf(d, its);
    pages.push({ kind:'divider', d, route:jr.route });
    jr.pages.forEach((blocks, k) => pages.push({ kind:'journey', d, blocks, more:k > 0, k, stk:jr.stk[k], ink:jr.ink[k], label:'My diary ✂️' }));
    const draws = [];   // a drawing she left empty gets no page
    for (const it of its.filter(i => i.type === 'drawing')) if (!(await blankPic(it))) draws.push(it);
    for (const it of draws) if (!it.w) await dims(it);
    for (let k = 0; k < draws.length;) {   // wide drawings share a page two by two
      const two = draws[k].w > draws[k].h && draws[k + 1] && draws[k + 1].w > draws[k + 1].h;
      pages.push(two ? { kind:'drawings', d, items:draws.slice(k, k + 2), label:'Drawings' } : { kind:'drawing', d, item:draws[k], label:'Drawing' }); k += two ? 2 : 1;
    }
    const j = its.find(i => i.type === 'journal'); if (j) pages.push({ kind:'full', d, item:j, label:'My day' });
    const b = its.find(i => i.type === 'board'); if (b) pages.push({ kind:'full', d, item:b, label:'Sticker page' });
    its.filter(i => i.type === 'keep').forEach(it => pages.push({ kind:'full', d, item:it, label:'Made on the other device' }));   // a page both devices made: the older one is kept too (merge.js)
    const bg = its.find(i => i.type === 'bingo'); if (bg) pages.push({ kind:'bingo', d, item:bg, label:'Car bingo' });
  }
  pages.push({ kind:'end' });
  return pages;
}
const blanks = new Map();
async function blankPic(it) {   // true when a drawing has (almost) nothing drawn on it
  if (!blanks.has(it.id)) {
    let b = false;
    try {
      const im = await blobToImage(it.blob), c = document.createElement('canvas'); c.width = 80; c.height = Math.max(1, Math.round(80 * im.height / im.width));
      const g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height); const px = g.getImageData(0, 0, c.width, c.height).data; let ink = 0;
      for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 20 && px[i] + px[i + 1] + px[i + 2] < 690) ink++;
      if (im.close) im.close(); c.width = c.height = 0;
      b = ink / (px.length / 4) < .002;
    } catch (_) {}
    blanks.set(it.id, b);
  }
  return blanks.get(it.id);
}
/* The day's story for the Memory Book: what she photographed, in the order it happened, with a signpost for each place.
   In: decorated photos, photos Bao talked about, stamps (when there is no sticker page) and Stamp Maker photos.
   A place with fewer than three of those is filled up with her plain photos from there, so no stop is left out; a place with
   only photos (none with her words) is filled up to six, so its page is full of pictures instead of empty space. */
const JR = { X0:180, W:PAGE_W - 180 - 70, TOP:320, BOT:PAGE_H - 110, GAP:28, HEAD:104, TRAIL:100, SIDE:330 };
async function journeyOf(d, its, cu) {
  if (cu === undefined) cu = await DB.kget('journey-' + d.n);
  if (cu && cu.reset) cu = null;   // 'Start this day again' (kept as a dated note so the other device follows)   // what she arranged herself (Arrange my photos), if anything
  const C = cu || {}, inn = new Set(C.in || []), out = new Set(C.out || []), bigs = new Set(C.big || []), keyOf = C.key || {}, placeOf = C.place || {};
  const idx = Place.index(its), board = its.some(i => i.type === 'board'), live = new Set(its.map(i => i.id));
  // The stop she filed a photo under. On a day that changed, one filed under the old plan's stops (no 'r') takes the real stop at the spot she put it.
  const filed = it => {
    const p = placeOf[it.id], when = keyOf[it.id] || Place.time(it, idx); if (!p) return null;
    return p.r || p.k === 'road' || String(p.k).startsWith('label-') || !REAL[Place.clockOf(when).date] ? p : Place.at(when) || p;
  };
  const wordy = i => i.type === 'shot' && !!(i.bao || i.diary);   // a photo with her diary words
  const main0 = i => i.type === 'snap' || wordy(i) || (i.type === 'stamp' && !board) || (i.type === 'photo' && board);
  const plain0 = i => i.type === 'shot' && !wordy(i) && !(i.snapId && live.has(i.snapId)) && !(i.stampId && live.has(i.stampId));
  const cand = its.filter(i => main0(i) || plain0(i)), plain = i => plain0(i) && !inn.has(i.id);
  let ents = cand.filter(i => !out.has(i.id)).map(it => ({ it, t:keyOf[it.id] || Place.time(it, idx), p:filed(it) || Place.of(it, idx), plain:plain(it) })).sort((a, b) => a.t - b.t);
  // No look-alikes: when two of the day's photos look almost the same, only one goes in (the one with her words first), and a
  // different photo from that place takes the empty spot. A photo she put in herself always stays.
  // The same goes for two photos of the same kind of thing (three photos of her socks): the first one stays.
  // Photos taken a few seconds apart (a burst) only need to look roughly alike; within a couple of minutes, fairly alike.
  const seen = [], things = new Set(), tk = it => Diary.thingKey(it);
  const dif = (a, b) => { let s = 0; for (let i = 0; i < a.small.length; i++) s += Math.abs(a.small[i] - b.small[i]); return s / a.small.length; };
  const alike = async it => {
    if (tk(it) && things.has(tk(it))) return true;
    const g = await Diary.sig(it); if (!g) return false;
    return seen.some(o => Photos.same(g, o.g) || (Math.abs((it.created || 0) - o.t) < 20000 && dif(g, o.g) < 32) || (Math.abs((it.created || 0) - o.t) < 150000 && dif(g, o.g) < 28));
  };
  const plainAlike = async it => {   // a plain photo that only fills space must be clearly different from every photo already in
    if (await alike(it)) return true;
    const g = await Diary.sig(it); return !!g && seen.some(o => dif(g, o.g) < 24);
  };
  const note = async it => { const g = await Diary.sig(it); if (g) seen.push({ g, t:it.created || 0 }); if (tk(it)) things.add(tk(it)); };
  const drop = new Set();
  if (!C.manual) {
    for (const e of ents.filter(e => !e.plain).sort((a, b) => wordy(b.it) - wordy(a.it) || a.t - b.t)) { if (!inn.has(e.it.id) && await alike(e.it)) drop.add(e.it.id); else await note(e.it); }
    ents = ents.filter(e => !drop.has(e.it.id));
  } else for (const e of ents) if (!e.plain) await note(e.it);   // her own choices: fill-ins must differ from all of them
  const secs = [];
  for (const e of ents) { const s = secs[secs.length - 1]; if (s && s.p.n === e.p.n) s.all.push(e); else secs.push({ p:e.p, t:e.t, all:[e] }); }
  for (const s of secs) {
    let keep = s.all.filter(e => !e.plain);
    if (s.p.e === '🚗' && !C.manual && keep.length > 4) {   // on the road: four photos at most, spread over the drive (the rest wait on her shelf)
      const mine = keep.filter(e => inn.has(e.it.id)), rest = keep.filter(e => !inn.has(e.it.id)), n = Math.max(0, 4 - mine.length);
      const pick = new Set(Array.from({ length:Math.min(n, rest.length) }, (_, k) => rest[Math.floor((k + .5) * rest.length / n)]));
      rest.forEach(e => { if (!pick.has(e)) drop.add(e.it.id); }); keep = keep.filter(e => !drop.has(e.it.id));
    }
    const goal = s.p.e === '🚗' ? 4 : keep.some(e => wordy(e.it)) ? (C.manual ? 3 : 6) : 9;   // more memories: up to nine photos at a stop (six with her words; three on a day she arranged herself)
    const extra = s.all.filter(e => e.plain), want = Math.min(extra.length, Math.max(0, goal - keep.length));
    for (let k = 0; k < want; k++) {   // spread over her time there; a look-alike gives its spot to the nearest photo that is different
      const at = Math.floor((k + .5) * extra.length / want), tryOrder = extra.map((e, i) => i).sort((a, b) => Math.abs(a - at) - Math.abs(b - at)).slice(0, 12);
      for (const i of tryOrder) { const e = extra[i]; if (keep.includes(e) || await plainAlike(e.it)) continue; keep.push(e); await note(e.it); break; }
    }
    s.ents = keep.sort((a, b) => a.t - b.t); s.items = s.ents.map(e => e.it);
    for (const it of s.items) if (!it.w || !it.h) await dims(it);
  }
  // Blocks: a signpost, then rows of photos that fill the page width (2 wide photos or 3 tall ones in a row).
  const m = document.createElement('canvas').getContext('2d'), blocks = [], ar = it => Math.min(1.9, Math.max(.68, it.w / it.h));
  for (const s of secs) {
    blocks.push({ kind:'head', h:JR.HEAD, sec:s });
    let row = [], sum = 0;
    const flush = last => {
      if (!row.length) return;
      const h = Math.min((JR.W - JR.GAP * (row.length - 1)) / sum, last && row.length === 1 ? 400 : 450);
      blocks.push({ kind:'row', h, sec:s, cells:row.map(it => ({ it, w:ar(it) * h })) }); row = []; sum = 0;
    };
    for (const it of s.items) {
      if (wordy(it)) {   // her diary words go next to the photo, on a little note
        flush(true);
        const a = ar(it), ph = Math.min(400, 440 / a), pw = ph * a, tw = JR.W - pw - 60;
        m.font = `500 38px ${FONT_B}`; const lines = []; let line = '';
        for (const word of Diary.words(it).split(/\s+/)) { const t = line ? line + ' ' + word : word; if (m.measureText(t).width > tw - 70 && line) { lines.push(line); line = word; } else line = t; }
        if (line) lines.push(line);
        const show = lines.slice(0, 9); if (show.length < lines.length) show[8] += '…';
        blocks.push({ kind:'bao', h:Math.max(ph, show.length * 54 + 110), sec:s, it, pw, ph, lines:show });
        continue;
      }
      const a = ar(it);
      if (bigs.has(it.id)) { flush(true); const h = Math.min(JR.W / a, 640); blocks.push({ kind:'row', h, sec:s, cells:[{ it, w:a * h }] }); continue; }   // a photo she made big
      if (row.length && (JR.W - JR.GAP * row.length) / (sum + a) < 330) flush(false);
      row.push(it); sum += a;
      if ((JR.W - JR.GAP * (row.length - 1)) / sum <= 390) flush(false);
    }
    flush(true);
    // A place with one short row: its name sits beside the photos instead of above them, so three places fit on a page.
    const mine = blocks.filter(b => b.sec === s), r = mine[1];
    if (mine.length === 2 && r.kind === 'row' && r.cells.reduce((w, c) => w + c.w + JR.GAP, 0) <= JR.W - JR.SIDE) {
      blocks.splice(blocks.indexOf(mine[0]), 1); r.side = true;
      const sum = r.cells.reduce((t, c) => t + ar(c.it), 0); r.h = Math.max(200, Math.min(450, (JR.W - JR.SIDE - JR.GAP * (r.cells.length - 1)) / sum)); r.cells = r.cells.map(c => ({ ...c, w:ar(c.it) * r.h }));   // as big as the space beside the name allows
    }
  }
  // Stops with just one photo (and no words) stand side by side, two or three in a row, each with its own name tag,
  // instead of one small photo per row with empty space beside it.
  const one = b => b && b.kind === 'row' && b.side && b.cells.length === 1;
  for (let i = 0; i < blocks.length; i++) {
    if (!one(blocks[i]) || !one(blocks[i + 1])) continue;
    const run = [blocks[i], blocks[i + 1]]; if (one(blocks[i + 2])) run.push(blocks[i + 2]);
    const w = (JR.W - JR.GAP * (run.length - 1)) / run.length;
    blocks.splice(i, run.length, { kind:'solos', side:true, h:Math.min(540, w / .75 + 70), sec:run[0].sec, cells:run.map(r => ({ it:r.cells[0].it, w, sec:r.sec })) });
  }
  // Pages: a signpost never sits alone at the bottom, and a place that runs over gets its signpost again.
  // Photo rows may shrink a little (to 75%) so one more row fits instead of starting a nearly empty page; what is left
  // over on a page is shared out between the rows.
  const pages = [], avail = JR.BOT - JR.TOP, soft = b => b.kind === 'row';
  const fits = list => list.reduce((t, b) => t + (soft(b) ? b.h * .75 : b.h) + JR.GAP, -JR.GAP) <= avail;
  let page = null;
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i], group = b.kind === 'head' && blocks[i + 1] ? [b, blocks[i + 1]] : [b];
    if (!page || !fits(page.concat(group))) { page = []; pages.push(page); if (b.kind !== 'head' && !b.side) page.push({ kind:'head', h:JR.HEAD, sec:b.sec, cont:true }); }
    page.push({ ...b });
  }
  for (const pg of pages) {
    const fixed = pg.reduce((t, b) => t + (soft(b) ? 0 : b.h) + JR.GAP, -JR.GAP), rows = pg.reduce((t, b) => t + (soft(b) ? b.h : 0), 0);
    const k = rows ? Math.min(1, (avail - fixed) / rows) : 1, spare = Math.min(70, Math.max(0, avail - fixed - rows * k) / pg.length);
    let y = JR.TOP + spare / 2;
    for (const b of pg) { if (soft(b) && k < 1) { b.h *= k; b.cells = b.cells.map(c => ({ ...c, w:c.w * k })); } b.y = y; y += b.h + JR.GAP + (b.kind === 'head' ? 0 : spare); }
  }
  const route = []; for (const s of secs) if (s.p.e !== '🚗' && !route.includes(s.p.n)) route.push(s.p.n);
  const order = secs.flatMap(s => s.ents.map(e => ({ id:e.it.id, t:e.t, p:s.p, plain:e.plain }))), shown = new Set(order.map(o => o.id));
  const last = Math.max(0, pages.length - 1), stk = {};   // her stickers, per page (a page that is gone gives its stickers to the last page)
  for (const [k, l] of Object.entries(C.stk || {})) { const kk = Math.min(+k, last); stk[kk] = (stk[kk] || []).concat(l); }
  pages.forEach((pg, k) => { if (stk[k] === undefined) stk[k] = autoStk(pg, d, k); });
  const ink = {}; for (const [k, l] of Object.entries(C.ink || {})) { const kk = Math.min(+k, last); ink[kk] = (ink[kk] || []).concat(l); }   // what she drew on the pages   // Bao's starter stickers; once she changes a page, they are hers
  return { pages, stk, ink, route:route.slice(0, 8), order, dropped:[...drop], shelf:cand.filter(i => !shown.has(i.id)).sort((a, b) => Place.time(a, idx) - Place.time(b, idx)) };
}
// A few stickers from the day's things (and some happy ones), put only in the empty spaces of a diary page, never on a photo
// or her words. They are ordinary stickers: she can move them, make them bigger or throw them in the bin.
function autoStk(pg, d, k) {
  const used = [];   // what is on the page: [x0, y0, x1, y1]
  for (const b of pg) {
    if (b.kind === 'head') used.push([JR.TRAIL - 60, b.y, PAGE_W - 360, b.y + JR.HEAD]);
    else if (b.kind === 'solos') used.push([JR.TRAIL - 60, b.y - 24, PAGE_W - 40, b.y + b.h + 10]);
    else if (b.kind === 'row') {
      const tot = b.cells.reduce((s, c) => s + c.w, 0) + JR.GAP * (b.cells.length - 1), x = b.side ? JR.X0 + JR.SIDE + (JR.W - JR.SIDE - tot) / 2 : JR.X0 + (JR.W - tot) / 2;
      used.push([x - 20, b.y - 24, x + tot + 20, b.y + b.h + 10]); if (b.side) used.push([JR.TRAIL - 60, b.y, JR.X0 + JR.SIDE, b.y + b.h]);
    } else used.push([JR.X0 - 10, b.y - 20, PAGE_W - 40, b.y + Math.max(b.ph, b.h) + 10]);
  }
  used.push([0, 0, PAGE_W, JR.TOP - 20], [0, PAGE_H - 190, 200, PAGE_H]);   // the banner, and Bao peeking at the bottom
  const free = (x, y, r) => x - r > 20 && x + r < PAGE_W - 20 && y - r > JR.TOP - 20 && y + r < PAGE_H - 60 && !used.some(u => x + r > u[0] && x - r < u[2] && y + r > u[1] && y - r < u[3]);
  let seed = d.n * 97 + k * 31 + 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const things = d.bingo.map(([, en]) => slug(en)).filter(v => Diary.ICONS.includes(v)), happy = ['⭐', '🌈', '💖', '🌟', '🎉', '🍀'];
  const out = [];
  for (let tries = 0; tries < 400 && out.length < 4; tries++) {
    const r = 55 + rnd() * 35, x = 40 + rnd() * (PAGE_W - 80), y = JR.TOP + rnd() * (PAGE_H - JR.TOP - 60);
    if (!free(x, y, r) || out.some(s => Math.hypot(s.x * PAGE_W - x, s.y * PAGE_H - y) < 260)) continue;
    used.push([x - r, y - r, x + r, y + r]);
    const icon = out.length % 2 === 0 && things.length;
    out.push(icon ? { k:'icon', v:things[(k * 3 + out.length) % things.length], x:+(x / PAGE_W).toFixed(4), y:+(y / PAGE_H).toFixed(4), s:+(r * 2 / PAGE_W).toFixed(4), r:Math.round(rnd() * 24 - 12), auto:1 }
      : { k:'emo', v:happy[(k + out.length) % happy.length], x:+(x / PAGE_W).toFixed(4), y:+(y / PAGE_H).toFixed(4), s:+(r * 1.7 / PAGE_W).toFixed(4), r:Math.round(rnd() * 24 - 12), auto:1 });
  }
  return out;
}
async function drawJourney(ctx, p, pic) {
  const d = p.d, B = p.blocks, last = B[B.length - 1];
  dayHeader(ctx, d, p.more ? 'My journey goes on…' : 'My journey'); p.hits = [];
  // the trail down the side, from signpost to signpost
  ctx.save(); ctx.strokeStyle = d.c; ctx.globalAlpha = .55; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.setLineDash([2, 22]);
  ctx.beginPath(); ctx.moveTo(JR.TRAIL, JR.TOP + 20); ctx.lineTo(JR.TRAIL, last.y + last.h); ctx.stroke(); ctx.restore();
  let n = 0;
  for (const b of B) {
    const sign = side => {
      const road = b.sec.p.e === '🚗', cy = b.y + 50;
      if (p.fx) p.fx.push({ a:'stop', x:JR.TRAIL, y:cy, n:b.sec.p.n });   // the animated book drives a little car down the trail
      ctx.save(); ctx.shadowColor = 'rgba(40,20,70,.2)'; ctx.shadowOffsetY = 4; ctx.shadowBlur = 8;
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(JR.TRAIL, cy, 58, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      const rg = ctx.createRadialGradient(JR.TRAIL - 14, cy - 18, 6, JR.TRAIL, cy, 48); rg.addColorStop(0, road ? '#e2ddd2' : mix(d.c, .45)); rg.addColorStop(1, road ? '#b9b2a3' : d.c);
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(JR.TRAIL, cy, 47, 0, Math.PI * 2); ctx.fill();
      ctx.font = '52px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.sec.p.e, JR.TRAIL, cy + 4); ctx.textBaseline = 'alphabetic';
      const name = b.sec.p.n + (b.cont ? ' (more)' : ''); let yy = b.y + 52;
      if (p.fx) p.fx.push({ a:'say', x:JR.TRAIL - 60, y:b.y - 10, w:side ? JR.X0 + JR.SIDE - JR.TRAIL + 40 : 700, h:side ? 190 : JR.HEAD + 10, text:b.sec.p.n });
      if (side) {
        ctx.textAlign = 'left'; ctx.fillStyle = road ? '#6f6a5e' : '#2b2340'; ctx.font = `700 ${road ? 40 : 44}px ${FONT_D}`;
        const words = name.split(' '); let line = ''; for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > JR.SIDE - 30 && line) { ctx.fillText(line, JR.X0, yy); line = w; yy += 50; } else line = t; } ctx.fillText(line, JR.X0, yy, JR.SIDE - 30);
        ctx.strokeStyle = road ? '#cfc8b8' : mix(d.c, .35); ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(JR.X0, yy + 14); ctx.lineTo(JR.X0 + Math.min(JR.SIDE - 40, ctx.measureText(line).width), yy + 14); ctx.stroke();
      } else {   // the place's name on a label tag, like the section tags in a school reader
        const w = pill(ctx, name, JR.X0 - 6, cy - 4, road ? 34 : 40, road ? '#cfc8b8' : d.c, { left:true, fill:road ? '#f6f3ec' : mix(d.c, .86), ink:road ? '#6f6a5e' : '#2b2340', w:700, maxW:JR.W - 300 });
        ctx.textAlign = 'left'; ctx.fillStyle = '#8a7f6a'; ctx.font = `500 30px ${FONT_B}`; ctx.fillText('🕒 ' + Place.clock(b.sec.t), JR.X0 + w + 14, cy + 8); return;
      }
      ctx.fillStyle = '#8a7f6a'; ctx.font = `400 30px ${FONT_B}`; ctx.fillText(Place.clock(b.sec.t), JR.X0, yy + 48);
    };
    if (b.kind === 'head') sign(false);
    else if (b.kind === 'solos') {   // two or three stops in a row: a name tag over each photo
      let x = JR.X0;
      for (const c of b.cells) {
        const road = c.sec.p.e === '🚗', ph = b.h - 70, img = await pic(c.it.blob), rot = [-.014, .012, -.008, .016][n++ % 4];
        if (p.fx) p.fx.push({ a:'stop', x:c === b.cells[0] ? JR.TRAIL : x + c.w / 2, y:b.y + 30, n:c.sec.p.n, skip:c !== b.cells[0] });
        if (c === b.cells[0]) {   // the stop's dot on the trail
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(JR.TRAIL, b.y + 30, 44, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = road ? '#b9b2a3' : d.c; ctx.beginPath(); ctx.arc(JR.TRAIL, b.y + 30, 35, 0, Math.PI * 2); ctx.fill();
          ctx.font = '40px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c.sec.p.e, JR.TRAIL, b.y + 33); ctx.textBaseline = 'alphabetic';
        }
        if (p.fx) p.fx.push({ a:'say', x, y:b.y - 10, w:c.w, h:96, text:c.sec.p.n });
        pill(ctx, c.sec.p.n, x + c.w / 2, b.y + 28, 30, road ? '#cfc8b8' : d.c, { fill:road ? '#f6f3ec' : mix(d.c, .86), ink:road ? '#6f6a5e' : '#2b2340', w:700, maxW:c.w - 50 });
        ctx.fillStyle = '#8a7f6a'; ctx.font = `500 24px ${FONT_B}`; ctx.textAlign = 'center'; ctx.fillText(Place.clock(c.sec.t), x + c.w / 2, b.y + 82);
        const py = b.y + 96, h2 = ph - 26;
        ctx.save(); ctx.translate(x + c.w / 2, py + h2 / 2); ctx.rotate(rot);
        if (c.it.type === 'stamp') drawContain(ctx, img, -c.w / 2, -h2 / 2, c.w, h2);
        else { ctx.shadowColor = 'rgba(0,0,0,.2)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6; ctx.fillStyle = '#fff'; ctx.fillRect(-c.w / 2, -h2 / 2, c.w, h2);
          ctx.shadowColor = 'transparent'; drawCover(ctx, img, -c.w / 2 + 12, -h2 / 2 + 12, c.w - 24, h2 - 24); }
        ctx.restore();
        p.hits.push({ id:c.it.id, x, y:py, w:c.w, h:h2 });
        x += c.w + JR.GAP;
      }
    } else if (b.kind === 'row') {
      if (b.side) sign(true);
      const total = b.cells.reduce((s, c) => s + c.w, 0) + JR.GAP * (b.cells.length - 1); let x = b.side ? JR.X0 + JR.SIDE + (JR.W - JR.SIDE - total) / 2 : JR.X0 + (JR.W - total) / 2;
      for (const c of b.cells) {
        const img = await pic(c.it.blob), rot = [-.014, .012, -.008, .016][n++ % 4];
        ctx.save(); ctx.translate(x + c.w / 2, b.y + b.h / 2); ctx.rotate(rot);
        if (c.it.type === 'stamp') drawContain(ctx, img, -c.w / 2, -b.h / 2, c.w, b.h);
        else {
          ctx.shadowColor = 'rgba(0,0,0,.2)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6; ctx.fillStyle = '#fff'; ctx.fillRect(-c.w / 2, -b.h / 2, c.w, b.h);
          ctx.shadowColor = 'transparent'; drawCover(ctx, img, -c.w / 2 + 12, -b.h / 2 + 12, c.w - 24, b.h - 24);
        }
        ctx.restore();
        p.hits.push({ id:c.it.id, x, y:b.y, w:c.w, h:b.h });
        if (c === b.cells[0] && c.it.type !== 'stamp') tape(ctx, x + c.w / 2 - 70, b.y - 16, 140, 38, rot * 6, d.c);
        x += c.w + JR.GAP;
      }
    } else {
      const img = await pic(b.it.blob), bx = JR.X0 + b.pw + 60, bw = JR.W - b.pw - 60, bh = b.lines.length * 54 + 110, by = b.y + Math.max(0, (b.ph - bh) / 2);
      p.hits.push({ id:b.it.id, x:JR.X0, y:b.y, w:b.pw, h:b.ph });
      ctx.save(); ctx.translate(JR.X0 + b.pw / 2, b.y + b.ph / 2); ctx.rotate(-.014);
      ctx.shadowColor = 'rgba(0,0,0,.2)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6; ctx.fillStyle = '#fff'; ctx.fillRect(-b.pw / 2, -b.ph / 2, b.pw, b.ph);
      ctx.shadowColor = 'transparent'; drawCover(ctx, img, -b.pw / 2 + 12, -b.ph / 2 + 12, b.pw - 24, b.ph - 24); ctx.restore();
      // her words in a speech bubble pointing at the photo: a coloured rim, faint writing lines, and Bao writing along
      ctx.save(); ctx.translate(bx + bw / 2, by + bh / 2); ctx.rotate(.008); ctx.translate(-bw / 2, -bh / 2);
      const bub = () => { roundRect(ctx, 0, 0, bw, bh, 34); ctx.moveTo(2, bh / 2 - 26); ctx.lineTo(-40, bh / 2 + 4); ctx.lineTo(2, bh / 2 + 24); };
      ctx.shadowColor = 'rgba(40,20,70,.16)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 6; ctx.fillStyle = '#fffdf6'; bub(); ctx.fill(); ctx.shadowColor = 'transparent';
      ctx.strokeStyle = d.c; ctx.lineWidth = 6; ctx.lineJoin = 'round'; roundRect(ctx, 0, 0, bw, bh, 34); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2, bh / 2 - 26); ctx.lineTo(-40, bh / 2 + 4); ctx.lineTo(2, bh / 2 + 24); ctx.fillStyle = '#fffdf6'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fffdf6'; ctx.fillRect(-1, bh / 2 - 22, 8, 42);
      ctx.strokeStyle = mix(d.c, .7); ctx.lineWidth = 2; ctx.setLineDash([6, 8]); b.lines.forEach((l, i) => { ctx.beginPath(); ctx.moveTo(30, 76 + i * 54); ctx.lineTo(bw - 30, 76 + i * 54); ctx.stroke(); }); ctx.setLineDash([]);
      ctx.textAlign = 'left'; ctx.fillStyle = '#2b2a52'; ctx.font = `500 38px ${FONT_B}`; b.lines.forEach((l, i) => ctx.fillText(l, 36, 64 + i * 54));
      if (p.fx) {
        const words = []; let s = 0;
        b.lines.forEach((l, li) => { let x0 = 36; for (const w of l.split(' ')) { const ww = ctx.measureText(w).width; words.push({ x:bx + x0 - 6, y:by + 64 + li * 54 - 40, w:ww + 12, h:52, s, e:s + w.length }); x0 += ctx.measureText(w + ' ').width; s += w.length + 1; } });
        p.fx.push({ a:'say', x:bx - 40, y:by, w:bw + 40, h:bh, text:b.lines.join(' ').replace(/…$/, ''), words, cue:1 });
      }
      if (ART.bao.write) ctx.drawImage(ART.bao.write, bw - 96, bh - 94, 84 * ART.bao.write.width / ART.bao.write.height, 84);
      else { ctx.font = '40px serif'; ctx.textAlign = 'right'; ctx.fillText('✏️', bw - 14, bh - 12); }
      ctx.restore();
    }
  }
}
async function renderPage(p) {
  const open = [], pic = async b => { const im = await blobToImage(b); open.push(im); return im; };
  try { return await paintPageArt(p, pic); } finally { for (const im of open) if (im.close) im.close(); }
}
async function paintPageArt(p, pic) {
  await fontsReady();
  const c = document.createElement('canvas'); c.width = PAGE_W; c.height = PAGE_H;
  const ctx = c.getContext('2d');
  const name = (await DB.kget('name')) || KID;
  await bookArt();
  // In the animated book (p.fx is a list) these pictures are not painted: the player puts them on top, moving.
  const put = (im, x, y, w, h, a, r = 0, o = '50% 100%') => p.fx ? p.fx.push({ src:im.src, x, y, w, h, a, r, o }) : ctx.drawImage(im, x, y, w, h);
  if (p.kind === 'cover') {
    // a sunny painted meadow, a bouncy candy-coloured title, and the family jumping for joy with Bao
    if (ART.cover) drawCover(ctx, ART.cover, 0, 0, PAGE_W, PAGE_H);
    else { const g = ctx.createLinearGradient(0, 0, 0, PAGE_H); g.addColorStop(0, '#5cc8ff'); g.addColorStop(.6, '#dff5ff'); g.addColorStop(.62, '#8fd86b'); g.addColorStop(1, '#4fae45'); ctx.fillStyle = g; ctx.fillRect(0, 0, PAGE_W, PAGE_H); }
    pill(ctx, 'TAIWAN PASSPORT · 台灣護照', PAGE_W / 2, 104, 34, '#e5533d', { ink:'#e5533d', w:700 });
    const T = (t, y, sz) => bubbleText(ctx, t, PAGE_W / 2, y, sz, { maxW:PAGE_W - 140 });
    T(`${name}'s`, 290, 130); T('Taiwan', 470, 196); T('Adventure!', 640, 150);
    if (p.fx) p.fx.push({ a:'say', x:80, y:170, w:PAGE_W - 160, h:620, text:`${name}'s Taiwan Adventure! 台灣歡樂之旅`, cue:1 });
    // the Chinese title on a red ribbon, and the dates on a little tag
    ctx.save(); ctx.translate(PAGE_W / 2, 742); ctx.rotate(-.025);
    ctx.fillStyle = '#b8322a'; [[-1, 1], [1, -1]].forEach(([s]) => { ctx.beginPath(); ctx.moveTo(s * 250, -34); ctx.lineTo(s * 330, -34); ctx.lineTo(s * 300, 0); ctx.lineTo(s * 330, 34); ctx.lineTo(s * 250, 34); ctx.fill(); });
    ctx.shadowColor = 'rgba(40,20,70,.25)'; ctx.shadowOffsetY = 6; ctx.shadowBlur = 10; ctx.fillStyle = '#e5533d'; roundRect(ctx, -270, -46, 540, 92, 20); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#ffd36e'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); roundRect(ctx, -256, -34, 512, 68, 14); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#fff'; ctx.font = `700 52px ${FONT_B}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('台灣歡樂之旅', 0, 4); ctx.restore();
    pill(ctx, '7 – 13 December 2026', PAGE_W / 2, 850, 34, '#22a9f0', { ink:'#1b5f8f' });
    // the family (their own cartoon pictures, kept on this device) jumping across the meadow, Bao in front
    const fam = await Family.list(), imgs = [];
    for (const m of fam) { try { imgs.push(await loadImg(m.url)); } catch (_) {} }
    const shadow = (x, y, w) => { ctx.fillStyle = 'rgba(30,70,20,.22)'; ctx.beginPath(); ctx.ellipse(x, y, w, w * .22, 0, 0, Math.PI * 2); ctx.fill(); };
    const n = imgs.length, gap = (PAGE_W - 60 - 300) / Math.max(1, n);   // Bao gets the front corner on the right
    imgs.forEach((im, i) => {
      let h = n > 4 ? 330 : 380, w = h * im.width / im.height; if (w > gap * 1.15) { h *= gap * 1.15 / w; w = gap * 1.15; }
      const x = 60 + gap * (i + .5), up = i % 2 ? 70 : 10, base = 1440 + (i % 2 ? -20 : 30);
      shadow(x, base + 18, w * .38);
      if (p.fx) put(im, x - w / 2, base - up - h, w, h, 'hop', (i % 2 ? 1 : -1) * .09);
      else { ctx.save(); ctx.translate(x, base - up); ctx.rotate((i % 2 ? 1 : -1) * .09); ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore(); }
    });
    const bao = ART.bao.cheer;
    if (bao) { const h = n ? 360 : 520, w = h * bao.width / bao.height, x = n ? PAGE_W - 170 : PAGE_W / 2, y = n ? 1700 : 1560; shadow(x, y + 10, w * .4); put(bao, x - w / 2, y - h - 40, w, h, 'jump'); }
    if (!n && ART.bao.wave) { const im = ART.bao.wave, h = 300, w = h * im.width / im.height; shadow(250, 1600, w * .4); put(im, 250 - w / 2, 1590 - h, w, h, 'wave'); }
    return c;
  }
  if (p.kind === 'end') {
    paperBG(ctx, '#fff7e8'); ctx.textAlign = 'center'; ctx.fillStyle = '#2b2340';
    if (ART.end) {
      const w = PAGE_W - 160, h = w * .75;
      ctx.save(); ctx.translate(PAGE_W / 2, 120 + h / 2); ctx.rotate(-.012); ctx.shadowColor = 'rgba(40,20,70,.25)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 10;
      ctx.fillStyle = '#fff'; roundRect(ctx, -w / 2 - 18, -h / 2 - 18, w + 36, h + 36, 44); ctx.fill(); ctx.shadowColor = 'transparent';
      roundRect(ctx, -w / 2, -h / 2, w, h, 32); ctx.clip(); ctx.drawImage(ART.end, -w / 2, -h / 2, w, h); ctx.restore();
    } else { try { const b = await loadImg(BAO('sleepy')); ctx.drawImage(b, PAGE_W / 2 - 210, 180, 420, 420); } catch (_) {} }
    bubbleText(ctx, 'The End!', PAGE_W / 2, 1060, 150);
    if (p.fx) p.fx.push({ a:'say', x:120, y:940, w:PAGE_W - 240, h:270, text:'The End! Thank you, Taiwan! 謝謝台灣！', cue:1 });
    pill(ctx, 'Thank you, Taiwan!  謝謝台灣！', PAGE_W / 2, 1170, 44, '#e5533d', { w:700 });
    ctx.font = `500 40px ${FONT_B}`; ctx.fillStyle = '#5a5070'; ctx.textAlign = 'center'; ctx.fillText(`Made by ${name}, age 6, on the road in December 2026`, PAGE_W / 2, 1280);
    const fam = await Family.list(); let x = PAGE_W / 2 - (fam.length * 150) / 2 + 75;
    for (const m of fam) { try { const im = await loadImg(m.url), h = 210, w = h * im.width / im.height; put(im, x - w / 2, 1540 - h, w, h, 'hop'); } catch (_) {} x += 150; }
    if (!fam.length) { ctx.font = '90px serif'; ctx.fillText('✈️ 🍓 🐑 🐥 🐐 🎡 🏠', PAGE_W / 2, 1480); }
    grass(ctx, { c:'#4f9a4f' });
    return c;
  }
  const d = p.d;
  if (p.kind === 'divider') {
    // like the first page of a chapter in a school reader: the day's painted scene, a DAY badge, a bouncy title and the route as tags
    const g = ctx.createLinearGradient(0, 0, 0, PAGE_H); g.addColorStop(0, mix(d.c, .55)); g.addColorStop(1, mix(d.c, .88));
    ctx.fillStyle = g; ctx.fillRect(0, 0, PAGE_W, PAGE_H);
    ctx.fillStyle = 'rgba(255,255,255,.35)'; for (let y = 30; y < PAGE_H; y += 70) for (let x = (y / 70 % 2) * 35 + 30; x < PAGE_W; x += 70) { ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill(); }
    const w = PAGE_W - 140, h = w * .75, top = 150;
    ctx.save(); ctx.translate(PAGE_W / 2, top + h / 2); ctx.rotate(-.015);
    ctx.shadowColor = 'rgba(40,20,70,.28)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12; ctx.fillStyle = '#fff'; roundRect(ctx, -w / 2 - 20, -h / 2 - 20, w + 40, h + 40, 56); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.save(); roundRect(ctx, -w / 2, -h / 2, w, h, 40); ctx.clip();
    if (ART.day[d.n]) ctx.drawImage(ART.day[d.n], -w / 2, -h / 2, w, h); else { ctx.fillStyle = mix(d.c, .3); ctx.fillRect(-w / 2, -h / 2, w, h); ctx.font = '300px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(d.emoji, 0, 0); }
    ctx.restore(); ctx.strokeStyle = d.c; ctx.lineWidth = 8; roundRect(ctx, -w / 2 - 20, -h / 2 - 20, w + 40, h + 40, 56); ctx.stroke(); ctx.restore();
    if (p.fx && ART.day[d.n]) p.fx.push({ src:ART.day[d.n].src, x:PAGE_W / 2 - w / 2, y:top, w, h, a:'scene', r:-.015, o:'50% 50%' });   // the day's picture slowly drifts closer
    // the DAY badge: a round sticker over the corner of the picture
    const bc = p.fx ? document.createElement('canvas') : null, bx = bc ? bc.getContext('2d') : ctx;   // in the animated book it sits on top of the moving picture
    if (bc) { bc.width = bc.height = 300; }
    bx.save(); bx.translate(bc ? 150 : 150, bc ? 150 : top + 10); bx.rotate(-.12); bx.shadowColor = 'rgba(40,20,70,.3)'; bx.shadowBlur = 14; bx.shadowOffsetY = 8;
    bx.fillStyle = '#fff'; bx.beginPath(); for (let a = 0; a < 24; a++) { const r = a % 2 ? 112 : 126, t = a * Math.PI / 12; bx.lineTo(Math.cos(t) * r, Math.sin(t) * r); } bx.closePath(); bx.fill(); bx.shadowColor = 'transparent';
    bx.fillStyle = d.c; bx.beginPath(); bx.arc(0, 0, 100, 0, Math.PI * 2); bx.fill();
    bx.fillStyle = '#fff'; bx.textAlign = 'center'; bx.font = `700 40px ${FONT_D}`; bx.fillText('DAY', 0, -30); bx.font = `700 110px ${FONT_D}`; bx.fillText(d.n, 0, 70); bx.restore();
    if (bc) p.fx.push({ src:bc.toDataURL(), x:0, y:top + 10 - 150, w:300, h:300, a:'badge', r:0, o:'50% 50%' });
    const ty = top + h + 190;
    bubbleText(ctx, d.title, PAGE_W / 2, ty, 104, { maxW:PAGE_W - 120 });
    if (p.fx) p.fx.push({ a:'say', x:70, y:ty - 120, w:PAGE_W - 140, h:250, text:`Day ${d.n}! ${d.title} ${d.zh}`, cue:1 });
    pill(ctx, d.zh, PAGE_W / 2, ty + 100, 46, d.c, { font:FONT_B, w:700, fill:'#fff' });
    ctx.fillStyle = mix(d.c, .55, 0); ctx.font = `600 40px ${FONT_D}`; ctx.textAlign = 'center'; ctx.fillText(`${d.wd} · ${prettyDate(d.date)}`, PAGE_W / 2, ty + 200);
    // where she went, as little tags joined by a dotted path
    const stops = (p.route && p.route.length ? p.route : d.places).slice(0, 8), rows = [[]];
    ctx.font = `600 32px ${FONT_D}`;
    for (const s2 of stops) { const r = rows[rows.length - 1], wNow = r.reduce((t, x) => t + ctx.measureText(x).width + 42 + 56, 0); if (r.length && wNow + ctx.measureText(s2).width + 42 > PAGE_W - 500) rows.push([s2]); else r.push(s2); }
    rows.slice(0, 3).forEach((r, ri) => {
      const ws = r.map(x => ctx.measureText(x).width + 42), tot = ws.reduce((a, b) => a + b, 0) + 56 * (r.length - 1), y = ty + 290 + ri * 84;
      let x = (PAGE_W - tot) / 2;
      r.forEach((s2, k) => {
        if (k) { ctx.strokeStyle = mix(d.c, .2); ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.setLineDash([2, 14]); ctx.beginPath(); ctx.moveTo(x - 48, y); ctx.lineTo(x - 8, y); ctx.stroke(); ctx.setLineDash([]); }
        pill(ctx, s2, x, y, 32, d.c, { left:true }); if (p.fx) p.fx.push({ a:'stop', x:x + ws[k] / 2, y:y - 8, n:s2, route:1 }, { a:'say', x, y:y - 34, w:ws[k], h:60, text:s2 }); x += ws[k] + 56;
      });
    });
    grass(ctx, d);
    const bw = d.n % 2 ? ART.bao.wave : ART.bao.cheer;   // Bao waves (or cheers) from the grass
    if (bw) { const h = 250, w = h * bw.width / bw.height, x = d.n % 2 ? PAGE_W - 130 - w / 2 : 130 - w / 2 + 20; put(bw, x, PAGE_H - h - 20, w, h, d.n % 2 ? 'wave' : 'jump'); }
    return c;
  }
  if (p.kind === 'full') { const img = await pic(p.item.blob); ctx.drawImage(img, 0, 0, PAGE_W, PAGE_H); return c; }
  paperBG(ctx, '#fffaf0'); footer(ctx, d);   // the grass first, so photos and her stickers sit on top
  if (p.kind === 'drawing') {
    dayHeader(ctx, d, 'My drawing');
    ctx.fillStyle = '#2b2340'; ctx.font = `600 44px ${FONT_D}`; ctx.textAlign = 'center';
    wrapText(ctx, p.item.promptText || '', PAGE_W / 2, 380, PAGE_W - 160, 54);
    if (p.fx && p.item.promptText) p.fx.push({ a:'say', x:80, y:320, w:PAGE_W - 160, h:120, text:p.item.promptText, cue:1 });
    const img = await pic(p.item.blob), w = PAGE_W - 140, h = w * img.height / img.width, y = 470;
    ctx.save(); ctx.translate(PAGE_W / 2, y + h / 2); ctx.rotate(-.015); ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#fff'; ctx.fillRect(-w / 2 - 20, -h / 2 - 20, w + 40, h + 40); ctx.shadowColor = 'transparent'; ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.restore();
    tape(ctx, 120, y - 30, 200, 52, -.2, d.c); tape(ctx, PAGE_W - 330, y - 30, 200, 52, .18, d.c);
    ctx.fillStyle = '#5a5070'; ctx.font = `400 34px ${FONT_B}`; ctx.fillText(new Date(p.item.created).toLocaleString('en-SG', { timeZone:'Asia/Taipei', weekday:'long', hour:'numeric', minute:'2-digit' }), PAGE_W / 2, y + h + 110);
  } else if (p.kind === 'journey') {
    await drawJourney(ctx, p, pic);
    if (ART.bao.peek) { const im = ART.bao.peek, w = 170, h = w * im.height / im.width; put(im, 14, PAGE_H - h - 4, w, h, 'peek'); }   // Bao peeking up at the bottom of the trail
    if (p.ink && p.ink.length && typeof Diary !== 'undefined') Diary.ink(ctx, p.ink);
    if (p.stk && p.stk.length && typeof Diary !== 'undefined' && !p.fx) await Diary.bake(ctx, p.stk);   // the player makes them dance instead
  } else if (p.kind === 'drawings') {
    dayHeader(ctx, d, 'My drawings');
    const top = 320, boxH = (PAGE_H - top - 120) / 2;
    for (let i = 0; i < p.items.length; i++) {
      const it = p.items[i], img = await pic(it.blob), y0 = top + i * boxH;
      ctx.fillStyle = '#2b2340'; ctx.font = `600 38px ${FONT_D}`; ctx.textAlign = 'center'; ctx.fillText(it.promptText || '', PAGE_W / 2, y0 + 56, PAGE_W - 160);
      if (p.fx && it.promptText) p.fx.push({ a:'say', x:80, y:y0 + 6, w:PAGE_W - 160, h:76, text:it.promptText, cue:1 });
      const k = Math.min((PAGE_W - 260) / img.width, (boxH - 150) / img.height), w = img.width * k, h = img.height * k, cy = y0 + 90 + (boxH - 110) / 2;
      ctx.save(); ctx.translate(PAGE_W / 2, cy); ctx.rotate(i ? .015 : -.015); ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
      ctx.fillStyle = '#fff'; ctx.fillRect(-w / 2 - 16, -h / 2 - 16, w + 32, h + 32); ctx.shadowColor = 'transparent'; ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.restore();
      tape(ctx, PAGE_W / 2 - 90, cy - h / 2 - 40, 180, 46, i ? .1 : -.1, d.c);
    }
  } else if (p.kind === 'stamps' || p.kind === 'photos') {
    dayHeader(ctx, d, p.kind === 'stamps' ? 'My stamps' : 'My photos');
    const cols = 2, rows = p.kind === 'stamps' ? 3 : 2, gx = 70, top = 330, cw = (PAGE_W - gx * 3) / cols, ch = (PAGE_H - top - 140 - (rows - 1) * 40) / rows;
    for (let i = 0; i < p.items.length; i++) {
      const img = await pic(p.items[i].blob), x = gx + (i % cols) * (cw + gx), y = top + Math.floor(i / cols) * (ch + 40);
      ctx.save(); ctx.translate(x + cw / 2, y + ch / 2); ctx.rotate([-.04, .05, .03, -.05, .02, -.03][i]);
      if (p.kind === 'photos') { ctx.shadowColor = 'rgba(0,0,0,.2)'; ctx.shadowBlur = 16; ctx.fillStyle = '#fff'; ctx.fillRect(-cw / 2, -ch / 2, cw, ch); ctx.shadowColor = 'transparent'; drawCover(ctx, img, -cw / 2 + 18, -ch / 2 + 18, cw - 36, ch - 90); ctx.fillStyle = '#5a5070'; ctx.font = `400 30px ${FONT_B}`; ctx.textAlign = 'center'; ctx.fillText(p.items[i].label || '', 0, ch / 2 - 28); }
      else drawContain(ctx, img, -cw / 2, -ch / 2, cw, ch);
      ctx.restore();
    }
  } else if (p.kind === 'snaps') {   // fun-camera photos: the whole picture (stickers can sit at the edges), in a tilted white frame
    dayHeader(ctx, d, 'My fun photos');
    const top = 330, boxH = (PAGE_H - top - 150 - 50 * (p.items.length - 1)) / p.items.length, boxW = PAGE_W - 160;
    for (let i = 0; i < p.items.length; i++) {
      const img = await pic(p.items[i].blob), k = Math.min((boxW - 40) / img.width, (boxH - 40) / img.height), w = img.width * k, h = img.height * k;
      ctx.save(); ctx.translate(PAGE_W / 2, top + boxH / 2 + i * (boxH + 50)); ctx.rotate(i ? .025 : -.025);
      ctx.shadowColor = 'rgba(0,0,0,.2)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; ctx.fillStyle = '#fff'; ctx.fillRect(-w / 2 - 20, -h / 2 - 20, w + 40, h + 40);
      ctx.shadowColor = 'transparent'; ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.restore();
      tape(ctx, PAGE_W / 2 - 90, top + i * (boxH + 50) + boxH / 2 - h / 2 - 46, 180, 48, i ? .12 : -.1, d.c);
    }
  } else if (p.kind === 'baophoto') {   // a photo she showed Bao, with what he told her about it
    dayHeader(ctx, d, 'Bao told me…');
    const img = await pic(p.item.blob), top = 330, maxW = PAGE_W - 200, maxH = PAGE_H * .48, k = Math.min(maxW / img.width, maxH / img.height), w = img.width * k, h = img.height * k;
    ctx.save(); ctx.translate(PAGE_W / 2, top + h / 2 + 20); ctx.rotate(-.02);
    ctx.shadowColor = 'rgba(0,0,0,.2)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; ctx.fillStyle = '#fff'; ctx.fillRect(-w / 2 - 20, -h / 2 - 20, w + 40, h + 40);
    ctx.shadowColor = 'transparent'; ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.restore();
    tape(ctx, PAGE_W / 2 - 90, top - 20, 180, 48, -.08, d.c);
    const by = top + h + 110, bx = 300, bw = PAGE_W - bx - 90;
    ctx.font = `500 40px ${FONT_D}`; ctx.textAlign = 'left';
    const lines = []; let line = '';
    for (const word of p.item.bao.split(' ')) { const t = line ? line + ' ' + word : word; if (ctx.measureText(t).width > bw - 80 && line) { lines.push(line); line = word; } else line = t; }
    if (line) lines.push(line);
    const show = lines.slice(0, Math.floor((PAGE_H - by - 200) / 52)), bh = show.length * 52 + 70;
    ctx.fillStyle = '#fff3d6'; roundRect(ctx, bx, by, bw, bh, 40); ctx.fill();
    ctx.beginPath(); ctx.moveTo(bx + 4, by + 60); ctx.lineTo(bx - 40, by + 90); ctx.lineTo(bx + 4, by + 110); ctx.fill();
    ctx.fillStyle = '#2b2340'; show.forEach((l, i) => ctx.fillText(i === show.length - 1 && show.length < lines.length ? l + '…' : l, bx + 40, by + 70 + i * 52));
    try { const b = await loadImg(BAO('wave')); ctx.drawImage(b, 70, by - 20, 200, 200); } catch (_) {}
    ctx.fillStyle = '#5a5070'; ctx.font = `400 32px ${FONT_B}`; ctx.textAlign = 'center';
    ctx.fillText(new Date(p.item.created).toLocaleString('en-SG', { timeZone:'Asia/Taipei', weekday:'long', hour:'numeric', minute:'2-digit' }), PAGE_W / 2, by + bh + 70);
  } else if (p.kind === 'bingo') {
    dayHeader(ctx, d, 'Car Bingo');
    const img = await pic(p.item.blob), w = PAGE_W - 200, h = w * img.height / img.width;
    ctx.drawImage(img, 100, 340, w, h);
  }
  return c;
}
function wrapText(ctx, t, x, y, maxW, lh) {
  const words = t.split(' '); let line = '', yy = y;
  for (const w of words) { const test = line ? line + ' ' + w : w; if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); line = w; yy += lh; } else line = test; }
  if (line) ctx.fillText(line, x, yy);
}
routes.book = async () => {
  const my = rgen; let pages = await bookPages(); if (my !== rgen) return;   // she went somewhere else while the book was being put together
  app.innerHTML = `<div class="screen">
    ${bar('My Memory Book', `${pages.length} pages so far — it grows every day!`)}
    <div class="book-actions">
      <button class="btn play" data-go="#/play">🎬 Play my book</button>
      <button class="btn" id="pdf">📕 Make my PDF book</button>
      <button class="btn teal" id="arr">✂️ Make my diary</button>
      <span class="note" id="pdfnote">Keeps forever: save it to OneDrive or Files.</span>
    </div>
    <div class="progress" id="prog" hidden><i></i></div>
    <div class="pages" id="pages">${pages.map((p, i) => `<div class="page-th" data-i="${i}"><canvas></canvas><span>${i + 1}${p.label ? ' · ' + p.label : ''}</span></div>`).join('')}</div>
  </div>`;
  let alive = true; cleanup = () => alive = false;
  // Her diary words for the photos Bao talked about are written now (once each), then the pages are shown again.
  const writing = Diary.write(await DB.all(), (k, n) => { const e = $('#pdfnote'); if (alive && e && !$('#share')) e.textContent = `✏️ Writing my diary… ${k} of ${n}`; })
    .then(async n => { if (n && alive && my === rgen && location.hash.startsWith('#/book') && !$('#pdf').disabled) { const y = scrollY; await render(); if (location.hash.startsWith('#/book')) scrollTo(0, y); } return n; });
  const firstJ = pages.find(p => p.kind === 'journey' && p.d.n === taipeiToday()) || pages.find(p => p.kind === 'journey');
  $('#arr').onclick = () => go(`#/journey/${firstJ ? firstJ.d.n : taipeiToday() || 1}`);
  // Tap a page to change it where it was made: her diary (and the day's first page) in Make my diary, a drawing in the
  // drawing pad (two on one page: the top or bottom half), My Day, the sticker page and Car Bingo in their own screens.
  const where = (p, e, t) => {
    const n = p.d && p.d.n;
    if (p.kind === 'journey') return `#/journey/${n}/${p.k}`;
    if (p.kind === 'divider') return `#/journey/${n}/0`;
    if (p.kind === 'drawing') return `#/draw/${n}/${p.item.id}`;
    if (p.kind === 'drawings') { const r = t.getBoundingClientRect(), it = p.items[e && e.clientY > r.top + r.height / 2 ? 1 : 0] || p.items[0]; return `#/draw/${n}/${it.id}`; }
    if (p.kind === 'bingo') return `#/bingo/${n}`;
    if (p.kind === 'full' && p.item.type === 'journal') return `#/journal/${n}`;
    if (p.kind === 'full' && p.item.type === 'board') return `#/board/${n}`;
    return null;
  };
  $$('.page-th').forEach(t => { const p = pages[+t.dataset.i]; if (where(p, null, t)) { t.classList.add('tap'); t.onclick = e => go(where(p, e, t)); } });
  (async () => { // thumbnails, one at a time, those on screen first, with a breath between so taps and scrolling stay quick
    const todo = new Set(pages.map((_, i) => i)), seen = new Set();
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? seen.add(+e.target.dataset.i) : seen.delete(+e.target.dataset.i)), { rootMargin:'400px' });
    $$('.page-th').forEach(t => io.observe(t));
    while (todo.size && alive) {
      await new Promise(r => setTimeout(r, 40));
      const i = [...seen].find(k => todo.has(k)) ?? todo.values().next().value; todo.delete(i);
      const th = $(`.page-th[data-i="${i}"] canvas`); if (!th) break;
      const full = await renderPage(pages[i]); if (!alive) break;
      th.width = 310; th.height = Math.round(310 * PAGE_H / PAGE_W); th.getContext('2d').drawImage(full, 0, 0, th.width, th.height);
      full.width = full.height = 0;   // give the big picture's memory back straight away
    }
    io.disconnect();
  })();
  $('#pdf').onclick = async () => {
    const btn = $('#pdf'); btn.disabled = true; const prog = $('#prog'); prog.hidden = false;
    if (await writing) pages = await bookPages();   // with her new diary words
    const jpgs = [];
    for (let i = 0; i < pages.length; i++) {
      const c = await renderPage(pages[i]);
      jpgs.push({ bytes:new Uint8Array(await (await canvasToBlob(c, 'image/jpeg', .86)).arrayBuffer()), w:PAGE_W, h:PAGE_H }); c.width = c.height = 0;
      $('i', prog).style.width = ((i + 1) / pages.length * 100) + '%';
      await sleep(10);
    }
    const pdf = makePDF(jpgs, `${(await DB.kget('name')) || KID}'s Taiwan Adventure 2026`);
    const blob = new Blob([pdf], { type:'application/pdf' });
    await saveItem({ id:'book', day:0, type:'book', blob, name:'Taiwan-Memory-Book-2026.pdf' });
    confetti(['📕', '🎉', '⭐', '🇹🇼']);
    btn.disabled = false;
    $('#pdfnote').innerHTML = `<button class="btn teal small" id="share">📤 Save / share the PDF</button>`;
    $('#share').onclick = () => shareBlob(blob, 'Taiwan-Memory-Book-2026.pdf');
  };
};
async function shareBlob(blob, filename) {
  const file = new File([blob], filename, { type:blob.type });
  if (navigator.canShare && navigator.canShare({ files:[file] })) {
    try { await navigator.share({ files:[file], title:filename }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); a.remove();
}

/* =========================================================== minimal PDF writer (JPEG pages) */
function makePDF(pages, title) {
  const enc = new TextEncoder(), chunks = [], offsets = []; let len = 0;
  const push = d => { const b = typeof d === 'string' ? enc.encode(d) : d; chunks.push(b); len += b.length; };
  const PW = 595.28, PH = 841.89, N = pages.length;
  // object ids: 1 catalog, 2 pages, 3 info, then 3 per page (page, content, image)
  const pid = i => 4 + i * 3;
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const obj = (id, body) => { offsets[id] = len; push(`${id} 0 obj\n`); body(); push('\nendobj\n'); };
  obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => push(`<< /Type /Pages /Count ${N} /Kids [${pages.map((_, i) => `${pid(i)} 0 R`).join(' ')}] >>`));
  const safe = title.replace(/[()\\]/g, '').replace(/[^\x20-\x7E]/g, '');
  obj(3, () => push(`<< /Title (${safe}) /Creator (Taiwan Passport) >>`));
  pages.forEach((p, i) => {
    const id = pid(i), cs = `q ${PW} 0 0 ${PH} 0 0 cm /Im0 Do Q`;
    obj(id, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>`));
    obj(id + 1, () => push(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`));
    obj(id + 2, () => { push(`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.bytes.length} >>\nstream\n`); push(p.bytes); push('\nendstream'); });
  });
  const total = 4 + N * 3, xref = len;
  let x = `xref\n0 ${total}\n0000000000 65535 f \n`;
  for (let i = 1; i < total; i++) x += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  push(x + `trailer\n<< /Size ${total} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF`);
  const out = new Uint8Array(len); let o = 0; for (const c of chunks) { out.set(c, o); o += c.length; }
  return out;
}

/* =========================================================== ONEDRIVE SYNC (optional) */
const Sync = {
  AUTH:'https://login.microsoftonline.com/common/oauth2/v2.0',
  SCOPE:'Files.ReadWrite.AppFolder offline_access',
  busy:false, state:'off', pending:0,
  redirect() { return location.origin + location.pathname; },
  async cfg() { return { clientId:await DB.kget('od-client'), tok:await DB.kget('od-token'), folder:(await DB.kget('od-folder')) || 'Taiwan Passport 2026' }; },
  async signIn() {
    const { clientId } = await this.cfg(); if (!clientId) return toast('Add the app ID first');
    const verifier = b64url(crypto.getRandomValues(new Uint8Array(48)));
    const challenge = b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
    const state = uid();
    localStorage.setItem('od-pkce', JSON.stringify({ verifier, state }));
    const q = new URLSearchParams({ client_id:clientId, response_type:'code', redirect_uri:this.redirect(), response_mode:'query', scope:this.SCOPE, code_challenge:challenge, code_challenge_method:'S256', state, prompt:'select_account' });
    location.href = `${this.AUTH}/authorize?${q}`;
  },
  async handleRedirect() {
    const q = new URLSearchParams(location.search);
    if (!q.get('code') && !q.get('error')) return;
    const saved = JSON.parse(localStorage.getItem('od-pkce') || '{}'); localStorage.removeItem('od-pkce');
    history.replaceState(null, '', location.pathname + '#/parent');
    if (q.get('error')) return toast('OneDrive sign-in cancelled');
    if (q.get('state') !== saved.state) return toast('Sign-in did not match, try again');
    const { clientId } = await this.cfg();
    const body = new URLSearchParams({ client_id:clientId, grant_type:'authorization_code', code:q.get('code'), redirect_uri:this.redirect(), code_verifier:saved.verifier, scope:this.SCOPE });
    const r = await fetch(`${this.AUTH}/token`, { method:'POST', body });
    const j = await r.json();
    if (!r.ok) { toast('OneDrive sign-in failed'); console.warn(j); return; }
    await this.storeTok(j); toast('OneDrive connected ☁️'); this.kick();
  },
  async storeTok(j) { await DB.kset('od-token', { access:j.access_token, refresh:j.refresh_token, exp:Date.now() + (j.expires_in - 120) * 1000 }); },
  async token() {
    const { clientId, tok } = await this.cfg();
    if (!clientId || !tok) throw new Error('signin');
    if (tok.access && tok.exp > Date.now()) return tok.access;
    if (!tok.refresh) throw new Error('signin');
    const r = await fetch(`${this.AUTH}/token`, { method:'POST', body:new URLSearchParams({ client_id:clientId, grant_type:'refresh_token', refresh_token:tok.refresh, scope:this.SCOPE }) });
    const j = await r.json(); if (!r.ok) { await DB.kset('od-token', { ...tok, access:null, refresh:null }); throw new Error('signin'); }
    await this.storeTok(j); return j.access_token;
  },
  path(item, folder) {
    const d = item.day && dayOf(item.day);
    const dir = d ? `${folder}/Day ${d.n} - ${d.wd} ${d.date.slice(8)} Dec` : folder;
    return `${dir}/${item.name || item.id}`;
  },
  async upload(item, folder) {
    const tk = await this.token();
    const p = this.path(item, folder).split('/').map(encodeURIComponent).join('/');
    const base = `https://graph.microsoft.com/v1.0/me/drive/special/approot:/${p}:`;
    if (item.blob.size < 3.9e6) {
      const r = await fetch(`${base}/content`, { method:'PUT', headers:{ Authorization:'Bearer ' + tk, 'Content-Type':item.blob.type || 'application/octet-stream' }, body:item.blob });
      if (r.status === 401) { await DB.kset('od-token', { ...(await DB.kget('od-token')), exp:0 }); throw new Error('retry'); }
      if (!r.ok) throw new Error('upload ' + r.status);
      return;
    }
    const s = await fetch(`${base}/createUploadSession`, { method:'POST', headers:{ Authorization:'Bearer ' + tk, 'Content-Type':'application/json' }, body:JSON.stringify({ item:{ '@microsoft.graph.conflictBehavior':'replace' } }) });
    if (!s.ok) throw new Error('session ' + s.status);
    const { uploadUrl } = await s.json(), size = item.blob.size, CH = 327680 * 10;
    for (let o = 0; o < size; o += CH) {
      const end = Math.min(size, o + CH);
      const r = await fetch(uploadUrl, { method:'PUT', headers:{ 'Content-Range':`bytes ${o}-${end - 1}/${size}` }, body:item.blob.slice(o, end) });
      if (!r.ok && r.status !== 202) throw new Error('chunk ' + r.status);
    }
  },
  kick() { clearTimeout(this._t); this._t = setTimeout(() => this.run(), 400); },
  async run() {
    if (this.busy) return; this.busy = true;
    try {
      const { clientId, tok, folder } = await this.cfg();
      const todo = (await DB.all()).filter(i => !i.synced && i.blob);
      this.pending = todo.length;
      if (!clientId) { this.state = 'off'; return; }
      if (!tok || !tok.refresh) { this.state = 'signin'; return; }
      if (!navigator.onLine) { this.state = 'offline'; return; }
      this.state = 'syncing'; this.paintChip();
      for (const it of todo) {
        try { await this.upload(it, folder); }
        catch (e) { if (e.message === 'retry') { try { await this.upload(it, folder); } catch (e2) { throw e2; } } else throw e; }
        const fresh = await DB.get(it.id);
        if (fresh && fresh.updated === it.updated) { fresh.synced = true; fresh.syncedAt = Date.now(); await DB.tx('items', 'readwrite', s => s.put(fresh)); }
        this.pending--; this.paintChip();
      }
      this.state = 'ok';
    } catch (e) {
      this.state = e.message === 'signin' ? 'signin' : 'error'; console.warn('sync', e);
    } finally { this.busy = false; this.paintChip(); }
  },
  paintChip() {
    const el = $('#cloud-chip'); if (!el) return;
    const map = { off:'', ok:'☁️ All saved to OneDrive', syncing:`☁️ Uploading… ${this.pending}`, offline:`☁️ ${this.pending} waiting for internet`, signin:`☁️ ${this.pending} waiting · grown-up: reconnect`, error:`☁️ ${this.pending} waiting · will retry` };
    const t = this.state === 'ok' && this.pending ? `☁️ ${this.pending} waiting` : map[this.state];
    el.innerHTML = t ? `<span class="chip">${t}</span>` : '';
  },
};
function b64url(bytes) { let s = ''; bytes.forEach(b => s += String.fromCharCode(b)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
window.addEventListener('online', () => Sync.kick());
setInterval(() => { if (document.visibilityState === 'visible') Sync.kick(); }, 60000);

/* =========================================================== BAO BUDDY (always one tap away) */
// Bao speaks with the iPad's own voices (works offline). Fun facts, Chinese words and screen tips are built in;
// chatting needs internet and a grown-up to connect the family's Orbit trip in Grown-ups.
const SCREEN_LINES = {
  '': n => n && dayOf(n) ? `Today is Day ${n}! ${dayOf(n).say}` : (Date.now() < Date.parse('2026-12-07T00:00:00+08:00') ? "We fly to Taiwan soon! Are you excited?" : "Hello! I'm Bao. Tap a day to look at our adventure!"),
  day: n => dayOf(n).say,
  draw: n => `Ooh, a drawing! ${pick(dayOf(n || 1).prompts)}`,
  stamp: () => "Take a photo of something special, and we'll turn it into a stamp!",
  stickers: () => 'This is your sticker book! Tap a grey one and I will tell you how to win it.',
  camera: () => 'Say cheese! Take as many photos as you like. Tonight we decorate them in My photos.',
  photos: () => 'Which photo do you love? Tap it to decorate it for your book, or make it a stamp!',
  board: () => 'Drag your stamps and stickers around. Make it super pretty!',
  bingo: () => 'Look out of the window! Tap a picture when you spot it.',
  match: () => "Find the two cards that match. I'll cheer for you!",
  journal: () => 'How was your day? Pick a face, then tell me the best thing!',
  book: () => 'This is your memory book. Look at all the fun we had!',
  map: () => MapView.nowLine() + ' Tap a place and I will hop there!',
  live: () => { const [a, b] = Live.lines(Live.trip && Live.status()); return `${a} ${b}`.replace(/📺|🎉|🌙|✈️/g, '').trim(); },
  learn: () => "This is my book about Taiwan! Tap a picture and I'll read it to you.",
  guard: () => 'Keep the zombies away from our snack stall! A new world opens every day of our trip.',
};
const pick = a => a[Math.floor(Math.random() * a.length)];
const noEmoji = s => s.replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}️‍]/gu, '').replace(/\s+/g, ' ').trim();

const Voice = {
  en: null, zh: null,
  // One Bao voice: a grown-up can choose it in Grown-ups (saved on this device); otherwise a light, friendly voice is picked.
  // Both languages use the same raised pitch and pace, so Bao sounds like one bear cub, not two different people.
  PITCH: 1.45,
  // How fast Bao talks. A little quicker than the iPad's normal pace by default; a grown-up can change it in Grown-ups.
  speed() { const n = Number(localStorage.getItem('bao-speed')); return n >= .8 && n <= 1.5 ? n : 1.2; },
  pick() {
    const vs = 'speechSynthesis' in window ? speechSynthesis.getVoices() : [];
    const en = vs.filter(v => /^en/i.test(v.lang)), want = localStorage.getItem('bao-voice');
    this.en = en.find(v => v.name === want) || en.find(v => /Samantha|Karen|Tessa|Catherine|Serena|Google US English|en-us-x-(sfg|tpc|iob)|Female/i.test(v.name)) || en[0] || null;
    const zh = vs.filter(v => /zh[-_]TW|cmn[-_]TW/i.test(v.lang)), zhAny = vs.filter(v => /^(zh|cmn)/i.test(v.lang));
    this.zh = zh.find(v => /Mei-?Jia|Female|x-(ctc|ctd)/i.test(v.name)) || zh[0] || zhAny[0] || null;
  },
  english() { return ('speechSynthesis' in window ? speechSynthesis.getVoices() : []).filter(v => /^en/i.test(v.lang)); },
  // Chinese characters are read by a Taiwanese voice, everything else by an English one.
  say(text, done, onWord) {   // onWord(where in the text the word he is saying starts), for lighting words up
    if (!('speechSynthesis' in window) || Buddy.mute) return done && done();
    speechSynthesis.cancel(); if (!this.en) this.pick();
    const clean = noEmoji(text), parts = clean.split(/([㐀-鿿]+)/).filter(p => p.trim()); let base = 0;
    if (!parts.length) return done && done();
    Sound.duck(true); clearTimeout(this._duck); this._duck = setTimeout(() => Sound.duck(false), 3000 + text.length * 90 / this.speed());   // music goes quiet while Bao talks
    parts.forEach((p, i) => {
      const zh = /[㐀-鿿]/.test(p), u = new SpeechSynthesisUtterance(zh ? p : p.replace(/[()]/g, ', '));
      const v = zh ? this.zh : this.en; if (v) u.voice = v;
      u.lang = zh ? 'zh-TW' : (v ? v.lang : 'en-GB'); u.pitch = this.PITCH; u.rate = (zh ? .8 : 1) * this.speed();
      const off = clean.indexOf(p, base); base = off + p.length;
      if (onWord) { u.onstart = () => onWord(off); u.onboundary = e => { if (!e.name || e.name === 'word') onWord(off + e.charIndex); }; }
      if (i === parts.length - 1) { u.onend = u.onerror = () => { clearTimeout(this._duck); Sound.duck(false); done && done(); }; }
      speechSynthesis.speak(u);
    });
  },
  stop() { if ('speechSynthesis' in window) speechSynthesis.cancel(); Sound.duck(false); },
};
if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => Voice.pick();

const Buddy = {
  open: false, mute: false, talk: [], last: '', screen: '', day: 0, rec: null, busy: false,
  mount() {
    ['wave', 'cheer', 'think', 'sleepy', 'blink', 'mouth'].forEach(p => loadImg(BAO(p)).catch(() => {}));   // no blank flash when Bao changes pose
    const b = document.createElement('button'); b.id = 'buddy'; b.setAttribute('aria-label', 'Talk to Bao');
    b.innerHTML = `${baoFig('wave')}<span class="dot"></span>`; b.onclick = () => this.show();
    const nudge = document.createElement('button'); nudge.id = 'bao-nudge'; nudge.hidden = true; nudge.onclick = () => this.show(this.nudged);
    const s = document.createElement('div'); s.id = 'bao-sheet'; s.hidden = true; s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', 'Bao');
    s.innerHTML = `<div class="bao-card">
      <button class="bao-close" aria-label="Close">✕</button>
      <div class="bao-stage">${baoFig('wave').replace('class="bao-fig ', 'id="bao-face" class="bao-fig ')}</div>
      <div class="bao-log" id="bao-log" aria-live="polite"></div>
      <form class="bao-type" id="bao-type" hidden><input id="bao-input" autocomplete="off" enterkeyhint="send" placeholder="Type, or tap 🎤 on the keyboard"><button class="btn small teal">Send</button></form>
      <div class="bao-btns">
        <button class="btn teal big-talk" id="b-talk" data-quiet aria-label="Hold to talk to Bao"><span class="ring"></span><span class="mic">🎤</span><span class="lbl">Hold to talk to Bao</span><span class="waves" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></button>
        <button class="btn orange b-snap" id="b-snap" hidden>📷 Show Bao</button>
        <button class="btn ghost b-pic" id="b-pic" hidden aria-label="Show Bao a photo from my photos">🖼️</button>
        <button class="btn teal" id="b-play" hidden>🎲 Play</button>
        <button class="btn" id="b-fact">📚 Fun fact</button>
        <button class="btn" id="b-word">🀄 Chinese word</button>
        <button class="btn ghost" id="b-again" aria-label="Say it again">🔊</button>
      </div><small class="bao-ver">${APP_V}</small></div>`;
    document.body.append(b, nudge, s);
    s.querySelector('.bao-close').onclick = () => this.hide();
    s.addEventListener('click', e => { if (e.target === s) this.hide(); });
    $('#b-fact').onclick = () => this.fact();
    $('#b-word').onclick = () => this.word();
    $('#b-again').onclick = () => this.last && this.speak(this.last);
    $('#b-play').onclick = () => this.play();
    $('#b-snap').onclick = () => this.snap('#cam-input');
    $('#b-pic').onclick = () => this.snap('#pick-input');
    this.wireTalk();
    $('#bao-type').onsubmit = e => { e.preventDefault(); const t = $('#bao-input').value.trim(); $('#bao-input').value = ''; if (t) this.ask(t); };
    DB.kget('bao-mute').then(m => { this.mute = !!m; });
  },
  where(name, n) {
    this.screen = name; this.day = n || 0;
    const b = $('#buddy'); if (b) b.hidden = name === 'parent';
    if (this.open) this.hide();
  },
  async show(first) {
    const s = $('#bao-sheet'); clearTimeout(this._ht); s.classList.remove('closing'); this.unnudge();
    this.open = true; s.hidden = false; document.body.classList.add('bao-open');
    const on = await this.chatReady();
    $('#b-talk').hidden = $('#b-snap').hidden = $('#b-pic').hidden = $('#b-play').hidden = !on;
    $('#b-fact').hidden = $('#b-word').hidden = on;   // with Bao's chat on, these two live in 🎲 Play
    this.talk = (await DB.kget('bao-talk-' + taipeiDate())) || [];   // today's chat, so Bao remembers what she said earlier
    this.photo = null; this.game = ''; this.mission = ''; $('#bao-log').innerHTML = ''; $('#bao-type').hidden = true; this.pose('wave');
    let line = first || (SCREEN_LINES[this.screen] || SCREEN_LINES[''])(this.day || taipeiToday());
    if (!first && await this.drinkDue(true)) line += ' Explorer tip: have a big sip of water!';
    this.bubble('bao', line + (on ? ' Hold the big button and talk to me!' : ''));
    if (on && Hint.fresh('talk')) Hint.show([{ at: '#b-talk', hold: 1600, label: 'Hold & talk' }], { key: 'talk', wait: 1500 });
    this.speak(line);   // first speech inside a tap also unlocks the iPad's voice for later replies
  },
  // The sheet slides away a little faster than it came in, then hides.
  hide() {
    this.open = false; Voice.stop(); Hint.stop(); if (this.rec) try { this.rec.abort(); } catch (_) {}
    const s = $('#bao-sheet'); if (s.hidden) return;
    s.classList.add('closing'); clearTimeout(this._ht);
    this._ht = setTimeout(() => { s.hidden = true; s.classList.remove('closing'); document.body.classList.remove('bao-open'); }, 200);
  },
  pose(p) { const f = $('#bao-face'); if (f) { f.dataset.pose = p; f.querySelector('.pose').src = BAO(p); } },
  // Bao's mouth moves while the iPad speaks. A newer line cancels the older one, so only the newest may stop the mouth.
  speak(text, fig = $('#bao-face')) {
    this.last = text; const tok = this._tok = (this._tok || 0) + 1; Awake.keep(60e3 + text.length * 120);
    if (fig && fig.id === 'bao-face' && fig.dataset.pose === 'sleepy') this.pose('wave');
    fig && fig.classList.add('talking');
    const stop = () => { if (tok === this._tok) $$('.bao-fig.talking').forEach(f => f.classList.remove('talking')); };
    clearTimeout(this._st); this._st = setTimeout(stop, 1500 + text.length * 90 / Voice.speed());   // in case the iPad never says it's finished
    Voice.say(text, stop);
  },
  // Bao pops up by the button to say something without opening the sheet (e.g. on reaching a new place).
  nudge(text) {
    if (this.open) { this.bubble('bao', text); return this.speak(text); }
    if (MapView.on) { MapView.place(true); $('#mapcard').innerHTML = `<p>${esc(text)}</p>`; return MapView.say(text); }   // on the map, Bao himself says it
    const n = $('#bao-nudge'), b = $('#buddy'); if (!n || !b || b.hidden) return;
    this.nudged = text; n.textContent = text; n.hidden = false; n.classList.remove('show'); void n.offsetWidth; n.classList.add('show');
    b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop');
    this.speak(text, b.querySelector('.bao-fig'));
    clearTimeout(this._nt); this._nt = setTimeout(() => this.unnudge(), 14000);
  },
  unnudge() { const n = $('#bao-nudge'); if (!n || n.hidden) return; n.classList.remove('show'); setTimeout(() => { if (!n.classList.contains('show')) n.hidden = true; }, 250); },
  bubble(who, text) {
    const log = $('#bao-log'); const p = document.createElement('p'); p.className = who; p.textContent = text;
    log.appendChild(p); log.scrollTop = log.scrollHeight; return p;
  },
  // A fun fact from Bao's Encyclopedia (learn.js) that fits the day, with a button to read the whole page.
  fact() {
    const i = pick(bookForDay(this.day || taipeiToday())), e = BOOK[i], t = `${e.en}! ${pick(e.facts)}`;
    const p = this.bubble('bao', t), b = document.createElement('button');
    b.className = 'btn small teal b-more'; b.textContent = '📚 Read more'; b.onclick = () => { this.hide(); go(`#/learn/${i + 1}`); };
    p.append(b); this.speak(t);
  },
  word() {
    const d = dayOf(this.day || taipeiToday()) || pick(DAYS); const [, en, zh] = pick(d.bingo);
    const t = `In Chinese, ${en.toLowerCase()} is ${zh}. Can you say ${zh}?`; this.bubble('bao', t); this.speak(t);
  },
  // Big buttons under Bao's words, so she can tap an answer instead of talking (speech-to-text often mishears children).
  picks(list, fn) {
    $$('#bao-log .bao-picks').forEach(n => n.remove());
    if (!list || !list.length) return;
    const row = document.createElement('div'); row.className = 'bao-picks';
    list.forEach(([label, value]) => { const b = document.createElement('button'); b.className = 'btn small ghost'; b.textContent = label; b.onclick = () => { if (this.busy) return; Sound.play('pop'); row.remove(); fn(value, label); }; row.append(b); });
    $('#bao-log').append(row); $('#bao-log').scrollTop = 1e6;
  },
  // Games with Bao: each one is a few short turns with tap-answers, then Bao sends her back to the real world.
  GAMES: [['🐾 Guess my animal', 'riddle', "Let's play Guess my animal!"], ['🐻 Bao guesses', 'guess', "Let's play Bao guesses! I'm thinking of an animal. Can you guess it?"], ['🕵️ I spy', 'ispy', "Let's play I spy!"], ['📖 Make a story', 'story', "Let's make a story together!"], ['🤪 This or that', 'rather', "Let's play This or that!"], ['📸 Photo hunt', 'explore', "Let's play Photo hunt! What can I find around me?"]],
  play() {
    if (this.busy) return;
    const online = navigator.onLine, t = online ? 'Yay! What shall we play?' : 'No internet for games, but I know fun facts and Chinese words!';
    this.bubble('bao', t); this.speak(t); this.pose('cheer');
    const games = online ? this.GAMES.map(g => [g[0], () => { this.game = g[1]; this.photo = null; this.ask(g[2]); }]) : [];
    this.picks([...games, ['📚 Fun fact', () => this.fact()], ['🀄 Chinese word', () => this.word()]], fn => fn());
  },
  // Show Bao a photo: he says what it is in simple words, with a fun fact and something to spot. Follow-up questions
  // (hold to talk) are about the same photo until the chat closes. The photo is shrunk and sent once per question,
  // only to Bao's chat; it is not kept there. The full photo stays in the iPad's own photos.
  snap(sel) {
    if (this.busy) return;
    if (!navigator.onLine) { const t = "I need internet to look at photos. Let's try again soon!"; this.bubble('bao', t); return this.speak(t); }
    Voice.stop();
    const inp = $(sel); inp.value = '';
    inp.onchange = async () => {
      const f = inp.files && inp.files[0]; if (!f) return;
      try {
        const img = await blobToImage(f), k = Math.min(1, 1024 / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        this.photo = c.toDataURL('image/jpeg', .72);
        // A photo she takes for Bao is hers too: keep a good copy in today's "My photos", like the Fun Camera does.
        const day = taipeiToday(); this.shotId = null;
        if (sel === '#cam-input' && dayOf(day)) {
          const id = this.shotId = 'shot-' + uid();
          const k2 = Math.min(1, 2048 / Math.max(img.width, img.height)), big = document.createElement('canvas');
          big.width = Math.round(img.width * k2); big.height = Math.round(img.height * k2); big.getContext('2d').drawImage(img, 0, 0, big.width, big.height);
          big.toBlob(blob => blob && saveItem({ id, day, type:'shot', blob, w:big.width, h:big.height, place:Place.now(), name:`bao-photo-${Date.now()}.jpg` }).then(() => toast('📸 Saved in My photos')).catch(() => {}), 'image/jpeg', .88);
        }
      } catch (_) { const t = "Hmm, I couldn't open that photo. Can you try another one?"; this.bubble('bao', t); return this.speak(t); }
      const p = this.bubble('me photo', ''), pic = new Image(); pic.src = this.photo; pic.alt = 'My photo'; p.append(pic);
      pic.onload = () => { $('#bao-log').scrollTop = 1e6; };
      const m = this.mission; this.mission = '';
      this.ask(m ? `Look what I found! Is this ${m}?` : 'What is this in my photo? Tell me about it!', true);
    };
    inp.click();
  },
  async chatReady() { return !!(await DB.kget('bao-on')) && !!(await DB.kget('bao-room')); },
  // Voice in: the iPad's own speech recognition when it has it, otherwise the keyboard (which has its own 🎤).
  listen() {
    if (this.busy) return;
    if (!navigator.onLine) { const t = "I can only chat when there's internet. Want a fun fact instead?"; this.bubble('bao', t); return this.speak(t); }
    Voice.stop();
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return this.typeMode();
    const rec = this.rec = new SR(); rec.lang = 'en-US'; rec.interimResults = true; rec.continuous = true;   // keeps listening for as long as the button is held
    const btn = $('#b-talk'), lbl = btn.querySelector('.lbl'); btn.classList.add('listening'); lbl.textContent = 'Listening… let go to send'; this.pose('think');
    let said = '', live = this.bubble('me live', '…');
    // speech-to-text doesn't know "Bao", so it writes Paul, Pow, Bow... put Bao's name back
    const fixName = t => t.replace(/(paul|paulo|pau|pao|pow|powell|bau|baw|bowie|bow|boa|bauer)/gi, 'Bao');
    rec.onresult = e => { said = fixName([...e.results].map(r => r[0].transcript).join(' ')); live.textContent = said; };
    rec.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') this.typeMode(); };
    rec.onend = () => {
      btn.classList.remove('listening'); lbl.textContent = 'Hold to talk to Bao'; this.rec = null; live.classList.remove('live');
      if (said.trim()) this.ask(said.trim(), live);
      else { live.remove(); this.pose('wave'); if (Date.now() - this.downAt < 700) this.bubble('bao', 'Keep your finger on the button while you talk, then let go!'); }
    };
    try { rec.start(); } catch (_) { this.typeMode(); }
  },
  // Push to talk: hold the big button while talking, let go to send. The button sinks and glows while it is held.
  wireTalk() {
    const btn = $('#b-talk');
    const down = e => {
      e.preventDefault(); if (this.holding) return;
      this.holding = true; this.downAt = Date.now(); btn.classList.add('holding'); Sound.play('bloop'); this.listen();
      if (!btn.classList.contains('listening')) btn.classList.remove('holding');   // no microphone here, so the keyboard opened instead
    };
    const up = () => {
      if (!this.holding) return; this.holding = false; btn.classList.remove('holding'); Sound.play('pop');
      if (this.rec) try { this.rec.stop(); } catch (_) {}
    };
    btn.addEventListener('touchstart', down, { passive: false });   // a touch counts as a tap for the iPad's microphone permission
    btn.addEventListener('mousedown', down);
    ['touchend', 'touchcancel', 'mouseup', 'mouseleave'].forEach(ev => btn.addEventListener(ev, up));
    btn.addEventListener('contextmenu', e => e.preventDefault());
  },
  // While Bao's answer is on its way: bouncing paw prints, a thought cloud over his head and a little line that keeps changing.
  WAITS: ['Hmm, let me think…', 'Ooh, good one!', 'Using my bear brain…', 'Looking in my backpack…', 'Almost got it…'],
  LOOKS: ['Let me look…', 'Ooh, what is it?', 'Looking very closely…', 'Almost got it…'],
  waiting(p, photo) {
    const lines = photo ? this.LOOKS : this.WAITS, f = $('#bao-face'); let i = photo ? 0 : Math.floor(Math.random() * 3);
    p.innerHTML = '<span class="paws" aria-hidden="true"><i>🐾</i><i>🐾</i><i>🐾</i></span><small></small>';
    const next = () => { p.lastChild.textContent = lines[i++ % lines.length]; };
    next(); const t = setInterval(next, 2400); f && f.classList.add('waiting');
    return () => { clearInterval(t); f && f.classList.remove('waiting'); };
  },
  // What Bao said about a photo she took stays with that photo, so she can look back in My photos and her Memory Book.
  async keepWords(id, text) {
    for (let i = 0; i < 6; i++) {
      const it = await DB.get(id);
      if (it) { it.bao = text; await DB.put(it); Sync.kick(); return; }
      await sleep(700);   // the photo may still be saving
    }
  },
  typeMode() { $('#bao-type').hidden = false; $('#bao-input').focus(); },
  async ask(text, shown) {
    if (this.busy) return; this.busy = true;
    const shotId = shown ? this.shotId : null; this.shotId = null;
    this.picks();
    if (!shown) this.bubble('me', text);
    const key = 'bao-count-' + taipeiDate();
    const used = (await DB.kget(key)) || 0, limit = baoLimitOf(await DB.kget('bao-daily'));
    if (used >= limit) { this.busy = false; const t = "I'm sleepy from all our chatting! Let's draw something, and talk again tomorrow."; this.bubble('bao', t); this.speak(t); return this.pose('sleepy'); }
    this.talk.push({ role:'user', text });
    const wait = this.bubble('bao thinking', '…'), ready = this.waiting(wait, this.photo && shown); this.pose('think');
    let answer, extra = {}, ctxDrink = false;
    try {
      const [cfg, room, ctx] = await Promise.all([this.server(), DB.kget('bao-room'), this.context()]); ctxDrink = ctx.drink;
      const r = await fetch(cfg.url, { method:'POST', headers:{ 'Content-Type':'application/json', apikey:cfg.key }, referrerPolicy:'no-referrer', signal:AbortSignal.timeout(45000),
        body:JSON.stringify({ roomId:room.id, roomKey:room.key, messages:this.talk, context:ctx, ...(this.photo ? { image:this.photo } : {}) }) });
      const data = await r.json().catch(() => ({}));
      answer = data.text || data.error || 'Hmm, I missed that. Can you say it again?';
      if (data.text) {
        this.talk.push({ role:'assistant', text:data.text }); this.talk = this.talk.slice(-30); await DB.kset(key, used + 1); extra = data;
        await DB.kset('bao-talk-' + taipeiDate(), this.talk); if (ctxDrink) await DB.kset('bao-drink-at', Date.now());
        // Happy things she told Bao (a favourite animal, the best part of the day) stay on this iPad, so Bao can bring them up later.
        if (typeof data.remember === 'string' && data.remember) { const likes = ((await DB.kget('bao-likes')) || []).filter(l => l !== data.remember); likes.push(data.remember); await DB.kset('bao-likes', likes.slice(-10)); }
      }
      else this.talk.pop();
    } catch (_) { this.talk.pop(); answer = "Oops, I can't hear the internet right now. Let's try again in a bit!"; }
    ready(); wait.classList.remove('thinking'); wait.textContent = answer; $('#bao-log').scrollTop = 1e6;
    this.busy = false;
    if (shotId && extra.text) this.keepWords(shotId, extra.text);
    if (this.open) {
      this.speak(answer);
      if (extra.cheer) { this.pose('cheer'); confetti(); Sound.play('cheer'); }
      // An explorer mission from Bao: one big camera button, so finding the thing and showing him is a single tap.
      this.mission = typeof extra.mission === 'string' && extra.mission ? extra.mission : (/explorer mission/i.test(extra.text || '') ? 'it' : '');   // 'it': Bao gave a mission but forgot its note
      if (this.mission) { this.picks([['📷 I found ' + this.mission + '!', 1], ['Another one, please', 0]], v => v ? this.snap('#cam-input') : (this.mission = '', this.ask("I can't find it. Can I have another mission?"))); const cam = $('#bao-log .bao-picks .btn'); cam.classList.remove('ghost'); cam.classList.add('orange'); }
      else if (Array.isArray(extra.choices)) this.picks(extra.choices.map(c => [c, c]), c => this.ask(c));
    }
    const log = (await DB.kget('bao-log')) || [];
    log.push({ t:Date.now(), me:(this.photo && shown ? '📷 ' : '') + text, bao:answer }); await DB.kset('bao-log', log.slice(-300));
  },
  async server() {
    if (!this._cfg) this._cfg = fetch('../config.json', { cache:'no-cache' }).then(r => r.json()).then(c => ({ url:String(c.supabaseUrl).replace(/\/$/, '') + '/functions/v1/bao-chat', key:c.supabaseKey }));
    return this._cfg.catch(e => { this._cfg = null; throw e; });
  },
  // On trip days Bao reminds her to drink water at most every 30 minutes (mark: the reminder is said now, without the server).
  async drinkDue(mark) {
    if (!taipeiToday() || Date.now() - ((await DB.kget('bao-drink-at')) || 0) < 30 * 60e3) return false;
    if (mark) await DB.kset('bao-drink-at', Date.now());
    return true;
  },
  async context() {
    const today = taipeiToday(), items = today ? await DB.byDay(today) : [];
    const time = new Intl.DateTimeFormat('en-GB', { timeZone:'Asia/Taipei', hour:'2-digit', minute:'2-digit', hour12:false }).format(new Date());
    const w = Where.now();   // only a place name from the trip plan leaves the iPad, never coordinates
    return { name:(await DB.kget('name')) || KID, today, time, screen:this.screen || 'home', where:{ place:Where.label(w), how:w.how }, heading:Live.heading(), game:this.game || '', likes:(await DB.kget('bao-likes')) || [], drink:await this.drinkDue(),
      made:{ drawings:items.filter(i => i.type === 'drawing').length, stamps:items.filter(i => i.type === 'stamp').length,
        bingo:today ? ((await DB.kget('bingo-' + today)) || []).filter(Boolean).length : 0, journal:items.some(i => i.type === 'journal') },
      days:DAYS.map(d => ({ date:d.date, title:d.title, places:d.places })) };
  },
};

/* =========================================================== BAO'S MAP + WHERE ARE WE NOW? */
// Trip stops on Bao's map: town-level public landmarks, never where the family sleeps. `line` is what Bao says about each one.
const STOPS = {
  sg:       { name:'Changi Airport', zh:'樟宜機場', lat:1.357, lng:103.988, r:45, line:"This is Changi Airport in Singapore! It has a giant indoor waterfall and a butterfly garden." },
  tpe:      { name:'Taoyuan Airport', zh:'桃園機場', lat:25.077, lng:121.232, r:10, line:"Taoyuan Airport! This is where our plane lands in Taiwan. Hello in Chinese is 你好 (nee-how)." },
  dahu:     { name:'Dahu', zh:'大湖', lat:24.42, lng:120.87, r:12, line:"Dahu is the strawberry town! Can you find the biggest, reddest strawberry?" },
  puli:     { name:'Puli', zh:'埔里', lat:23.97, lng:120.96, r:9, line:"Puli is a town in the middle of Taiwan. We found a shop full of chocolates here!" },
  cingjing: { name:'Cingjing', zh:'清境', lat:24.06, lng:121.16, r:10, line:"Cingjing is high up in the mountains. It's chilly up here, and there are fluffy sheep!" },
  yingge:   { name:'Yingge', zh:'鶯歌', lat:24.94, lng:121.36, r:7, line:"Yingge is the pottery town. Can you spot a teapot or a big vase?" },
  yilan:    { name:'Yilan', zh:'宜蘭', lat:24.72, lng:121.75, r:22, line:"Yilan has baby ducks, capybaras and goats. Quack quack!" },
  taipei:   { name:'Taipei', zh:'台北', lat:25.05, lng:121.53, r:12, line:"Taipei is the big city! Can you see Taipei 101, the super tall tower?" },
};
const DAY_STOPS = { 1:['sg', 'tpe'], 2:['dahu', 'puli', 'cingjing'], 3:['cingjing'], 4:['yilan'], 5:['yilan'], 6:['taipei'], 7:['tpe', 'sg'] };
// A rough plan for each day (Taipei time, minutes after midnight): where we probably are until then.
// The iPad's own location wins when a grown-up has turned it on and it has a recent fix.
const PLAN = { 1:[[930, 'sg'], [1200, 'sky'], [1440, 'tpe']], 2:[[570, 'tpe'], [660, 'road'], [840, 'dahu'], [900, 'road'], [990, 'puli'], [1050, 'road'], [1440, 'cingjing']],
  3:[[1440, 'cingjing']], 4:[[540, 'cingjing'], [920, 'road'], [1440, 'yilan']], 5:[[1440, 'yilan']],
  6:[[600, 'yilan'], [660, 'road'], [1440, 'taipei']], 7:[[420, 'taipei'], [480, 'road'], [600, 'tpe'], [870, 'sky'], [1440, 'sg']] };
const MOVING = { road:"We're on the road! Let's play car bingo. What can you see out of the window?", sky:"We're flying high in the sky! Look down at the fluffy clouds." };

const Where = {
  fix: null, watching: null, last: null,
  km(a, b, c, d) { const r = x => x * Math.PI / 180, h = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); },
  near(lat, lng) { let best = null, score = 1; for (const [id, s] of Object.entries(STOPS)) { const k = this.km(lat, lng, s.lat, s.lng) / s.r; if (k <= score) { best = id; score = k; } } return best; },
  minutes() { const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone:'Asia/Taipei', hour:'2-digit', minute:'2-digit', hour12:false }).format(new Date()).split(':').map(Number); return h * 60 + m; },
  planned() { const n = taipeiToday(); if (!n) return 'sg'; const m = this.minutes(); return PLAN[n].find(([until]) => m < until)[1]; },
  inTaiwan(p) { return p.lat > 21.8 && p.lat < 25.4 && p.lng > 119.9 && p.lng < 122.1; },
  // { id: a stop, 'road' or 'sky'; how: 'gps' (this iPad's location) or 'plan' }
  now() {
    if (this.fix && Date.now() - this.fix.t < 15 * 60e3) {
      const id = this.near(this.fix.lat, this.fix.lng);
      if (id) return { id, how:'gps' };
      if (this.inTaiwan(this.fix)) return { id:'road', how:'gps' };
    }
    return { id:this.planned(), how:'plan' };
  },
  label(w) { return w.id === 'road' ? 'on the road' : w.id === 'sky' ? 'flying in the plane' : STOPS[w.id].name; },
  async start() {
    if (this.watching != null || !navigator.geolocation || !(await DB.kget('where-on'))) return;
    this.watching = navigator.geolocation.watchPosition(p => this.got(p), () => {}, { enableHighAccuracy:false, maximumAge:120000, timeout:60000 });
  },
  stop() { if (this.watching != null) navigator.geolocation.clearWatch(this.watching); this.watching = null; },
  got(p) { this.fix = { lat:p.coords.latitude, lng:p.coords.longitude, t:Date.now() }; this.react(); if (MapView.on) MapView.place(false); if (Live.on) Live.tick(); },   // kept in memory only
  // Bao cheers on reaching a new place (once per place per day) and suggests bingo when the car sets off (at most every 2 hours).
  async react() {
    const w = this.now(); if (w.how !== 'gps' || this.last === w.id) return; this.last = w.id;
    if (w.id === 'road') { if (Date.now() - ((await DB.kget('road-said')) || 0) < 2 * 3600e3) return; await DB.kset('road-said', Date.now()); return Buddy.nudge(MOVING.road); }
    if (!taipeiToday()) return;
    const key = 'seen-' + taipeiDate() + '-' + w.id; if (await DB.kget(key)) return; await DB.kset(key, 1);
    Buddy.nudge("We're here! " + STOPS[w.id].line);
  },
};

const MapView = {
  on: false, svg: null,
  load() { return this.svg || (this.svg = fetch('art/taiwan-map.svg').then(r => { if (!r.ok) throw Error(r.status); return r.text(); }).catch(e => { this.svg = null; throw e; })); },
  // "Now / next" in one short line, for the home screen card.
  nowNext() {
    const n = taipeiToday(), w = Where.now();
    if (!n) { const s = sleepsTo(DAYS[0].date); return s > 0 ? (s === 1 ? 'Tomorrow we fly to Taiwan! ✈️' : `${s} sleeps until Taiwan! ✈️`) : 'Look back at our whole trip 🗺️'; }
    const next = dayOf(n + 1);
    return `Now: ${Where.label(w)}` + (next ? ` · Tomorrow: ${next.emoji}` : ' · Then home 🏠');
  },
  // What Bao says on the map: where we are, and what's coming to look forward to.
  nowLine() {
    const n = taipeiToday(), w = Where.now();
    if (!n) { const s = sleepsTo(DAYS[0].date); return s > 0 ? `${s === 1 ? 'Tomorrow' : `In ${s} sleeps`} we fly to Taiwan! ${TEASE[1]}` : 'Our Taiwan trip is all done. What a big adventure!'; }
    const here = w.id === 'road' || w.id === 'sky' ? MOVING[w.id] : `${w.how === 'gps' ? "We're in" : 'Today we are in'} ${STOPS[w.id].name}!`;
    const next = dayOf(n + 1);
    return `It's Day ${n}. ${here}` + (next ? ` Tomorrow: ${TEASE[next.n]}` : ' Tonight we sleep in our own beds!');
  },
  xy(id) {
    if (id === 'sky') return [410, 205];
    if (id === 'road') {
      const f = Where.fix, map = $('.tw-map');
      if (f && Date.now() - f.t < 15 * 60e3 && map && Where.inTaiwan(f)) { const [l0, la, k, c] = map.dataset.proj.split(',').map(Number); return [(f.lng - l0) * k * c, (la - f.lat) * k]; }
      const n = taipeiToday(), plan = PLAN[n] || [], m = Where.minutes(), i = plan.findIndex(([u]) => m < u);
      const prev = plan.slice(0, i).reverse().find(p => STOPS[p[1]]), nxt = plan.slice(i).find(p => STOPS[p[1]]);
      const a = this.xy(prev ? prev[1] : 'sg'), b = this.xy(nxt ? nxt[1] : 'tpe'); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    }
    const g = $(`.tw-map .stop[data-id="${id}"]`); return g ? [+g.dataset.x, +g.dataset.y] : [500, 350];
  },
  move(id, hop = true) {
    const g = $('#mapbao'); if (!g) return; const [x, y] = this.xy(id);
    g.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    if (hop) { const h = g.firstElementChild; h.classList.remove('hop'); void h.getBoundingClientRect(); h.classList.add('hop'); }
  },
  place(hop) {
    const w = Where.now(); this.move(w.id, hop);
    const dot = $('#medot'), f = Where.fix, map = $('.tw-map');
    if (dot && map && f && Date.now() - f.t < 15 * 60e3 && Where.inTaiwan(f)) { const [l0, la, k, c] = map.dataset.proj.split(',').map(Number); dot.setAttribute('cx', (f.lng - l0) * k * c); dot.setAttribute('cy', (la - f.lat) * k); dot.removeAttribute('display'); }
  },
  card(id) {
    const s = STOPS[id], days = DAYS.filter(d => DAY_STOPS[d.n].includes(id));
    $('#mapcard').innerHTML = `<h3>${esc(s.name)} <span>${s.zh}</span></h3><p>${esc(s.line)}</p>
      <div class="row">${days.map(d => `<button class="btn small" style="background:${d.c}" data-go="#/day/${d.n}">${dayPic(d, 'bpic')} Day ${d.n}</button>`).join('')}</div>`;
  },
  say(text) { const f = $('#mapbao .bao-fig'); Buddy.speak(text, f); },
  async visit(id) {
    if (this.busy) return; this.move(id); this.card(id); this.mark(); this.say(STOPS[id].line);
  },
  // Tapping a day on the trip road: Bao hops through that day's places in order.
  async tour(n) {
    if (this.busy) return; this.busy = true; const d = dayOf(n);
    $$('.rd').forEach(b => b.classList.toggle('sel', +b.dataset.day === n));
    const s = sleepsTo(d.date);
    this.say(`${s > 0 ? (s === 1 ? 'Tomorrow' : `In ${s} sleeps`) : s === 0 ? 'Today' : `On Day ${n}`}: ${s >= 0 ? TEASE[n] : d.say}`);
    for (const id of DAY_STOPS[n]) { if (!this.on) break; this.move(id); this.card(id); await sleep(950); }
    this.busy = false;
  },
  // Days already done look finished, today's road marches, days to come wait faintly.
  mark() {
    const n = taipeiToday(), before = !n && sleepsTo(DAYS[0].date) > 0;
    $$('.tw-map .m-leg').forEach(p => { const d = +p.dataset.day, state = before ? 'future' : !n ? 'past' : d < n ? 'past' : d === n ? 'now' : 'future'; p.setAttribute('class', 'm-leg ' + state); });
  },
  async road() {
    const n = taipeiToday(), badges = {}; for (const d of DAYS) badges[d.n] = await DB.kget('badge-' + d.n);
    return `<div class="now-box">${baoFig('wave', 'nb-bao')}<p>${esc(this.nowLine())}</p></div>
      <div class="road">${DAYS.map(d => {
        const s = sleepsTo(d.date), st = s < 0 ? 'done' : s === 0 ? 'now' : 'next';
        const when = s < 0 ? (badges[d.n] ? '⭐ Done, badge earned!' : '✓ Done') : s === 0 ? '📍 TODAY · we are here!' : s === 1 ? 'Tomorrow! 1 more sleep' : `In ${s} sleeps`;
        return `<button class="rd ${st}" style="--c:${d.c}" data-day="${d.n}"><span class="rd-dot">${dayPic(d)}</span><span class="rd-t"><b>Day ${d.n} · ${esc(d.title)}</b><small>${when}</small>${st !== 'done' ? `<i>${esc(TEASE[d.n])}</i>` : ''}</span></button>`;
      }).join('')}</div>`;
  },
};

routes.map = async n => {
  app.innerHTML = `<div class="screen map-screen">${bar("Bao's Map", 'Where are we? Tap a place or a day')}
    <button class="btn teal map-live" data-go="#/live">🚗 Live Trip Map: follow Bao today</button>
    <div class="map-wrap"><div class="map-col"><div class="map-box" id="mapbox"><p class="map-wait">Unfolding the map…</p></div><div class="map-card" id="mapcard"></div></div>
    <aside class="road-col" id="roadcol">${await MapView.road()}</aside></div></div>`;
  try { $('#mapbox').innerHTML = await MapView.load(); }
  catch (_) { $('#mapbox').innerHTML = '<p class="map-wait">The map needs one visit with internet first.</p>'; return; }
  MapView.mark(); MapView.place(false);
  const w = Where.now(); if (STOPS[w.id]) MapView.card(w.id); else $('#mapcard').innerHTML = `<p>${esc(MOVING[w.id])}</p>`;
  $('.tw-map').addEventListener('click', e => { const s = e.target.closest('.stop'); if (s) MapView.visit(s.dataset.id); });
  $$('.rd').forEach(b => b.onclick = () => MapView.tour(+b.dataset.day));
  $('#roadcol .now-box').onclick = () => MapView.say(MapView.nowLine());
  const sel = $('.rd.now') || $('.rd.next'); if (sel) sel.scrollIntoView({ block:'nearest' });
  if (n && dayOf(n)) { await sleep(400); MapView.tour(n); }
};

/* Rewards: every day badge unlocks a prize. Stickers join every sticker page; pens join the drawing pad. */
const PRIZES = [
  { at:1, id:'party',   name:'Party sticker pack',   icons:['balloon', 'present', 'ice-cream'] },
  { at:2, id:'cuddly',  name:'Cuddly sticker pack',  icons:['teddy', 'heart', 'star'] },
  { at:3, id:'rainbow', name:'Rainbow pen',          pen:'rainbow', icon:'rainbow' },
  { at:4, id:'night',   name:'Night market pack',    icons:['moon', 'lantern', 'ferris-wheel'] },
  { at:5, id:'sparkle', name:'Sparkle pen',          pen:'sparkle', icon:'star' },
  { at:6, id:'sky',     name:'Sky friends pack',     icons:['sunrise', 'cloud', 'plane'] },
  { at:7, id:'trophy',  name:'Super Explorer trophy', icon:'passport' },
];
const Rewards = {
  async badges() { let k = 0; for (const d of DAYS) if (await DB.kget('badge-' + d.n)) k++; return k; },
  async unlocked() { const k = await this.badges(); return PRIZES.filter(p => p.at <= k); },
  async stickers() { return (await this.unlocked()).flatMap(p => p.icons || []); },
  async pens() { return (await this.unlocked()).filter(p => p.pen).map(p => p.pen); },
};
routes.rewards = async () => {
  const k = await Rewards.badges(), promise = (await DB.kget('promises')) || {};
  const got = await Promise.all(DAYS.map(d => DB.kget('badge-' + d.n)));
  const next = PRIZES.find(p => p.at > k);
  app.innerHTML = `<div class="screen">
    ${bar('My Treasure Chest', 'Finish Bao’s mission each day to earn a badge', '#/')}
    <div class="chest">
      <div class="chest-top">${baoFig(k ? 'cheer' : 'wave', 'chest-bao', 'Bao')}
        <div><h2>${k ? `You have ${k} badge${k === 1 ? '' : 's'}!` : 'Your first badge is waiting!'}</h2>
        <p>${next ? `${next.at - k} more badge${next.at - k === 1 ? '' : 's'} to unlock the <b>${next.name}</b>.` : 'You unlocked every prize. Super Explorer!'}</p></div></div>
      <div class="badges">${DAYS.map(d => `<button class="bdg" data-go="#/day/${d.n}" style="--c:${d.c}" aria-label="Day ${d.n}">
        <span class="medal ${got[d.n - 1] ? 'on' : ''}">${got[d.n - 1] ? `<img src="${ICON('star')}" alt="">` : `<span>${d.n}</span>`}</span><b>DAY ${d.n}</b></button>`).join('')}</div>
      <h3 class="chest-h">Prizes</h3>
      <div class="prizes">${PRIZES.map(p => {
        const open = p.at <= k, pics = p.icons || [p.icon];
        return `<div class="prize ${open ? 'open' : ''}"><div class="pics">${pics.map(i => `<img src="${ICON(i)}" alt="">`).join('')}</div>
          <b>${p.name}</b><small>${open ? (p.pen ? 'In your drawing pad!' : p.icons ? 'On every sticker page!' : 'You did it!') : `${p.at} badge${p.at === 1 ? '' : 's'}`}</small>${open ? '' : '<span class="lock">🔒</span>'}</div>`; }).join('')}</div>
      ${promise.p3 || promise.p7 ? `<h3 class="chest-h">Special prizes from Mummy and Daddy</h3><div class="promises">
        ${[[3, promise.p3], [7, promise.p7]].filter(x => x[1]).map(([n, t]) => `<div class="promise ${k >= n ? 'open' : ''}"><span>${k >= n ? '🎁' : '🔒'}</span><div><b>${esc(t)}</b><small>${k >= n ? 'Unlocked! Show a grown-up!' : `at ${n} badges`}</small></div></div>`).join('')}</div>` : ''}
    </div></div>`;
};
/* Bao's daily mission: four things to do each day. Finishing them all earns the day's Bao badge. */
async function missionFor(n) {
  const items = await DB.byDay(n);
  const found = ((await DB.kget('bingo-' + n)) || []).filter(Boolean).length;
  return [
    ['🖍️', 'Draw a picture', items.some(i => i.type === 'drawing'), `#/draw/${n}/new`],
    ['📷', 'Make a stamp', items.some(i => i.type === 'stamp'), `#/stamp/${n}`],
    ['🎯', 'Spot 3 bingo things', found >= 3, `#/bingo/${n}`],
    ['😊', 'Fill in My Day', items.some(i => i.type === 'journal'), `#/journal/${n}`],
  ];
}
async function missionHTML(n) {
  const m = await missionFor(n), done = m.filter(x => x[2]).length, all = done === m.length;
  if (all && !(await DB.kget('badge-' + n))) {
    await DB.kset('badge-' + n, Date.now());
    const k = await Rewards.badges(), prize = PRIZES.find(p => p.at === k);
    setTimeout(() => { Sound.play('fanfare'); confetti(['⭐', '🐻', '🎉', dayOf(n).emoji]); toast(`You earned your Day ${n} Bao badge! ⭐${prize ? ` You unlocked the ${prize.name}!` : ''}`, 4500); Voice.say(`Wow! You earned your Day ${n} badge!${prize ? ` And you unlocked the ${prize.name}!` : ''} I'm so proud of you!`); }, 400);
  }
  return `<div class="mission ${all ? 'done' : ''}"><div class="m-head"><img src="${BAO(all ? 'cheer' : 'think')}" alt=""><div><b>Bao's mission</b><span>${all ? `Day ${n} badge earned! ⭐` : `${done} of ${m.length} done. Finish all 4 for a badge!`}</span></div>${all ? '<div class="badge">⭐<small>DAY ' + n + '</small></div>' : ''}</div>
    <div class="m-list">${m.map(([e, t, ok, go]) => `<button class="m-item ${ok ? 'ok' : ''}" data-go="${go}"><span class="m-e">${e}</span><span>${t}</span><span class="m-c">${ok ? '✓' : ''}</span></button>`).join('')}</div></div>`;
}

/* =========================================================== PARENT AREA */
// A question a 6-year-old can't answer yet, different every time, instead of only a long press.
function parentGate() {
  if (Date.now() - (+sessionStorage.getItem('gate-ok') || 0) < 6e5) return Promise.resolve(true);
  const a = 3 + Math.floor(Math.random() * 7), b = 6 + Math.floor(Math.random() * 4), ans = a * b;
  const opts = shuffle([...new Set([ans, ans + a, ans - b, ans + 10])]).slice(0, 4);
  if (!opts.includes(ans)) opts[0] = ans;
  return new Promise(res => {
    const box = document.createElement('div'); box.className = 'gate';
    box.innerHTML = `<div class="gate-card"><h3>Grown-ups only</h3><p>What is <b>${a} × ${b}</b>?</p>
      <div class="gate-opts">${shuffle(opts).map(o => `<button class="btn" data-v="${o}">${o}</button>`).join('')}</div>
      <button class="btn ghost small" data-v="x">Go back</button></div>`;
    document.body.append(box);
    box.onclick = e => { const v = e.target.closest('[data-v]'); if (!v) return; box.remove();
      const ok = +v.dataset.v === ans; if (ok) sessionStorage.setItem('gate-ok', Date.now()); else if (v.dataset.v !== 'x') toast('Ask a grown-up to help 🙂');
      res(ok); };
  });
}
routes.parent = async () => {
  if (!(await parentGate())) return go('#/');
  const famNames = (await DB.kget('family-names')) || {};
  const { clientId, tok, folder } = await Sync.cfg();
  const name = (await DB.kget('name')) || KID;
  const all = await DB.all();
  const est = navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate() : null;
  const persisted = navigator.storage && navigator.storage.persisted ? await navigator.storage.persisted() : false;
  const baoRoom = await DB.kget('bao-room'), baoOn = !!(await DB.kget('bao-on')), baoMute = !!(await DB.kget('bao-mute'));
  const baoLimit = baoLimitOf(await DB.kget('bao-daily')), baoLog = (await DB.kget('bao-log')) || [];
  const baoToday = (await DB.kget('bao-count-' + taipeiDate())) || 0, baoLikes = (await DB.kget('bao-likes')) || [];
  const whereOn = !!(await DB.kget('where-on')), w = Where.now();
  app.innerHTML = `<div class="screen">
    ${bar('Grown-ups', 'Settings and backup')}
    <div class="form">
      <label>Child's name</label><input type="text" id="nm" value="${esc(name)}">
      <div class="row"><button class="btn small teal" id="savename">Save name</button></div>
    </div>
    <div class="form" style="margin-top:20px">
      <label>👨‍👩‍👧‍👦 Our family in the app</label>
      <p>Add the family's cartoon pictures (see-through PNG or WebP). They stand at Bao's snack stall in Night Market Guard, where the zombies chase them, and on the home page. <b>The pictures stay on this device only</b>: they are not uploaded or backed up, so add them on each device.</p>
      <div class="fam-slots">${FAMILY.map(([k, l]) => `<div class="fam-slot" data-k="${k}"><div class="pic"><img alt="" hidden><span>👤</span></div><input class="fam-name" maxlength="20" placeholder="${esc(l || name)}" value="${esc(famNames[k] || '')}" aria-label="Name">
        <label class="btn small teal">Choose<input type="file" accept="image/png,image/webp,image/*" hidden></label><button class="btn small ghost" data-rm hidden>Remove</button></div>`).join('')}</div>
    </div>
    <div class="form" style="margin-top:20px">
      <label>🏆 Real-life prizes (optional)</label>
      <p>Shown in her Treasure Chest, unlocked by Bao badges (one badge per day when she finishes Bao's mission).</p>
      <label for="p3">At 3 badges</label><input type="text" id="p3" maxlength="60" placeholder="e.g. Pick the bubble tea flavour" value="${esc(((await DB.kget('promises')) || {}).p3 || '')}">
      <label for="p7">At 7 badges</label><input type="text" id="p7" maxlength="60" placeholder="e.g. Choose a toy at Yingge" value="${esc(((await DB.kget('promises')) || {}).p7 || '')}">
      <div class="row"><button class="btn small teal" id="savepromise">Save prizes</button></div>
    </div>
    <div class="form" style="margin-top:20px">
      <label>🐻 Talk to Bao (AI chat)</label>
      <p>Status: <b class="status">${baoRoom ? (baoOn ? 'On' : 'Connected, switched off') : 'Not connected'}</b>${baoRoom ? ` · trip ${esc(baoRoom.id.slice(0, 8))}…` : ''} · ${baoToday} talk(s) today.</p>
      <p>Bao answers with ChatGPT (OpenAI) through the family's Orbit server, using the same key as Orbit's chat. The key never comes to this iPad. Each question, the child's first name, the trip outline, the name of the place you're at, any photo she chooses to show Bao, and the happy things Bao remembers (below) go to the AI to get an answer. Photos are shrunk and not kept on the server. Needs internet. Fun facts, Chinese words, the map and Bao's voice work offline.</p>
      <label for="baolink">Paste the family Orbit trip link (once)</label><input type="text" id="baolink" placeholder="${baoRoom ? 'Connected. Paste again only to change it.' : 'https://…#room=…&key=…'}" autocomplete="off">
      <label for="baolim">Talks per day on this iPad</label><input type="number" id="baolim" min="5" max="1000" value="${baoLimit}">
      <div class="row checks"><label><input type="checkbox" id="baoon" ${baoOn ? 'checked' : ''}> Bao can chat</label><label><input type="checkbox" id="baomute" ${baoMute ? 'checked' : ''}> Bao stays quiet (no voice)</label></div>
      <label for="baovoice">Bao's voice on this device</label>
      <div class="row"><select id="baovoice"><option value="">Automatic</option>${Voice.english().map(v => `<option ${localStorage.getItem('bao-voice') === v.name ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select><button class="btn small ghost" id="baovtest">🔊 Test</button></div>
      <label for="baospeed">How fast Bao talks</label>
      <select id="baospeed">${[[1, 'Normal'], [1.2, 'A bit faster'], [1.35, 'Fast'], [1.5, 'Very fast']].map(([v, n]) => `<option value="${v}" ${Voice.speed() === v ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <div class="row"><button class="btn small teal" id="baosave">Save</button><button class="btn small ghost" id="baoforget">Disconnect</button></div>
      <p>Bao remembers (on this iPad only): <b>${baoLikes.length ? esc(baoLikes.join(' · ')) : 'nothing yet'}</b> ${baoLikes.length ? '<button class="btn small ghost" id="baolikes">Forget these</button>' : ''}</p>
      <details class="bao-read"><summary>Read Bao's chats (${baoLog.length})</summary>${baoLog.length ? baoLog.slice(-60).reverse().map(l => `<p><small>${new Date(l.t).toLocaleString('en-GB', { timeZone:'Asia/Taipei', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' })}</small><br><b>${esc(name)}:</b> ${esc(l.me)}<br><b>Bao:</b> ${esc(l.bao)}</p>`).join('') : '<p>No chats yet.</p>'}
        ${baoLog.length ? '<button class="btn small ghost" id="baoclear">Clear chat history</button>' : ''}</details>
    </div>
    <div class="form" style="margin-top:20px">
      <label>📍 Bao knows where we are</label>
      <p>Uses this iPad's location to show Bao on the map and to let Bao cheer when you reach a new place. It also names the place on each photo she takes, for My photos and the Memory Book. The location itself stays on this iPad and is never saved; only the place name (like "Duck farm") is kept with a photo and goes into Bao's chat. A Wi-Fi-only iPad often can't find itself on the road. Then Bao follows the trip plan.</p>
      <p>Now: <b>${esc(Where.label(w))}</b> (${w.how === 'gps' ? 'from location' : 'from the trip plan'})</p>
      <div class="row checks"><label><input type="checkbox" id="whereon" ${whereOn ? 'checked' : ''}> Use this iPad's location</label></div>
      <div class="row"><button class="btn small teal" id="wheresave">Save</button></div>
    </div>
    <div class="form" style="margin-top:20px">
      <label>☁️ OneDrive auto-upload</label>
      <p>Status: <b class="status">${!clientId ? 'Not set up' : tok && tok.refresh ? 'Connected' : 'Needs sign-in'}</b> · ${all.filter(i => !i.synced).length} item(s) waiting · ${all.length} saved on this iPad.</p>
      <p>Files go to <b>OneDrive › Apps › (this app) › ${esc(folder)}</b>, one folder per day. The app can only see its own folder.</p>
      <label for="cid">App (client) ID from Microsoft Entra</label><input type="text" id="cid" value="${esc(clientId || '')}" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx">
      <label for="fold">Folder name</label><input type="text" id="fold" value="${esc(folder)}">
      <p>Redirect URI to register (Single-page application): <b>${esc(Sync.redirect())}</b></p>
      <div class="row"><button class="btn small teal" id="savecfg">Save</button><button class="btn small" id="signin">Sign in to OneDrive</button><button class="btn small ghost" id="syncnow">Upload now</button><button class="btn small ghost" id="signout">Disconnect</button></div>
    </div>
    <div class="form" style="margin-top:20px">
      <label>📲 Same on the iPad and the phone</label>
      <p>Photos, drawings, stamps and pages made on one device are copied to the other by themselves, whenever the app is open with internet. It uses the family trip link from the Bao box. Nothing is deleted. Before a flight, open the app on both devices with Wi-Fi and wait for the tick.</p>
      <p id="mergestate"><b>${esc(await Merge.statusText())}</b></p>
      <div class="row"><button class="btn small teal" id="mergenow">🔄 Merge now</button></div>
    </div>
    <div class="form" style="margin-top:20px">
      <label>💾 Manual backup (no setup needed)</label>
      <p>Shares every drawing, stamp, photo and page as files. Choose <b>OneDrive</b> or <b>Save to Files</b> in the share sheet.</p>
      <div class="row"><button class="btn small teal" id="shareall">📤 Share everything</button><button class="btn small ghost" id="sharenew">📤 Share only new since last backup</button></div>
    </div>
    <div class="form" style="margin-top:20px">
      <label>📱 Storage on this iPad</label>
      <p>${est ? `Using ${(est.usage / 1e6).toFixed(1)} MB.` : ''} ${persisted ? 'Protected from automatic clean-up ✅' : 'Not yet protected from automatic clean-up.'}</p>
      <div class="row"><button class="btn small ghost" id="persist">Protect storage</button><button class="btn small ghost" id="wipe">Delete everything</button></div>
      <p>Tip: add this app to the Home Screen (Share › Add to Home Screen) so it works offline in the car and keeps its storage.</p>
    </div>
  </div>`;
  $('#savepromise').onclick = async () => { await DB.kset('promises', { p3:$('#p3').value.trim().slice(0, 60), p7:$('#p7').value.trim().slice(0, 60) }); toast('Prizes saved 🏆'); };
  const jump = document.createElement('nav'); jump.className = 'p-jump';
  $$('.form > label:first-child', app).forEach((l, i) => { const f = l.parentNode; f.id = 'pf' + i;
    const b = document.createElement('button'); b.className = 'chip'; b.textContent = l.textContent.replace(/\s*\(.*\)/, ''); b.onclick = () => f.scrollIntoView({ behavior: 'smooth', block: 'start' }); jump.append(b); });
  $('.bar', app).after(jump);
  const famPaint = async () => { const fam = await Family.list();
    $$('.fam-slot').forEach(el => { const m = fam.find(x => x.k === el.dataset.k), img = el.querySelector('img');
      img.hidden = !m; el.querySelector('.pic span').hidden = !!m; el.querySelector('[data-rm]').hidden = !m; if (m) img.src = m.url; }); };
  famPaint();
  $$('.fam-slot').forEach(el => {
    el.querySelector('input').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { await Family.set(el.dataset.k, f); toast('Added 🎉'); } catch (_) { toast('That picture did not open. Try a PNG.'); } famPaint(); };
    el.querySelector('[data-rm]').onclick = async () => { await Family.set(el.dataset.k, null); famPaint(); };
    el.querySelector('.fam-name').onchange = async e => { const nm = (await DB.kget('family-names')) || {}; nm[el.dataset.k] = e.target.value.trim(); await DB.kset('family-names', nm); toast('Saved'); };
  });
  $('#savename').onclick = async () => { await DB.kset('name', $('#nm').value.trim() || KID); toast('Saved'); };
  $('#baovoice').onchange = e => { e.target.value ? localStorage.setItem('bao-voice', e.target.value) : localStorage.removeItem('bao-voice'); Voice.pick(); };
  $('#baospeed').onchange = e => { localStorage.setItem('bao-speed', e.target.value); Voice.say("This is how fast I talk now!"); };
  $('#baovtest').onclick = () => Voice.say("Hi! I'm Bao. 你好! Let's go on an adventure!");
  $('#baosave').onclick = async () => {
    const link = $('#baolink').value.trim();
    if (link) {
      const m = link.match(/room=([0-9a-f-]{36}).*?key=([0-9a-f]{64})/i);
      if (!m) return toast('That link has no room and key in it. Copy the full Orbit share link.', 3500);
      await DB.kset('bao-room', { id:m[1], key:m[2] });
    }
    await DB.kset('bao-daily', Math.min(1000, Math.max(5, parseInt($('#baolim').value, 10) || 600)));
    await DB.kset('bao-on', $('#baoon').checked); await DB.kset('bao-mute', $('#baomute').checked); Buddy.mute = $('#baomute').checked;
    toast('Saved'); render();
  };
  $('#wheresave').onclick = async () => {
    const on = $('#whereon').checked; await DB.kset('where-on', on);
    if (!on) { Where.stop(); Where.fix = null; return toast('Location off. Bao follows the trip plan.'); }
    if (!navigator.geolocation) return toast('This iPad has no location.');
    navigator.geolocation.getCurrentPosition(p => { Where.got(p); toast('Location on 📍'); render(); },
      () => toast('The iPad said no. Allow location for this app in Settings › Privacy › Location Services.', 4500), { enableHighAccuracy:false, timeout:20000 });
    Where.start();
  };
  $('#baoforget').onclick = async () => { await DB.kdel('bao-room'); await DB.kset('bao-on', false); toast('Bao disconnected'); render(); };
  if ($('#baolikes')) $('#baolikes').onclick = async () => { await DB.kdel('bao-likes'); toast('Bao forgot them'); render(); };
  if ($('#baoclear')) $('#baoclear').onclick = async () => { if (confirm("Clear Bao's chat history on this iPad?")) { await DB.kdel('bao-log'); render(); } };
  $('#savecfg').onclick = async () => { await DB.kset('od-client', $('#cid').value.trim()); await DB.kset('od-folder', $('#fold').value.trim() || 'Taiwan Passport 2026'); toast('Saved'); render(); };
  $('#signin').onclick = async () => { await DB.kset('od-client', $('#cid').value.trim()); Sync.signIn(); };
  $('#syncnow').onclick = async () => { await Sync.run(); toast(Sync.state === 'ok' ? 'All uploaded ☁️' : 'Not uploaded: ' + Sync.state); render(); };
  $('#signout').onclick = async () => { await DB.kdel('od-token'); toast('Disconnected'); render(); };
  const shareFiles = async onlyNew => {
    const last = (await DB.kget('last-share')) || 0;
    const list = (await DB.all()).filter(i => i.blob && (!onlyNew || i.updated > last));
    if (!list.length) return toast('Nothing new to share');
    const files = list.map(i => new File([i.blob], `${i.day ? 'Day' + i.day + '-' : ''}${i.name || i.id}`, { type:i.blob.type }));
    try {
      if (navigator.canShare && navigator.canShare({ files })) { await navigator.share({ files }); await DB.kset('last-share', Date.now()); }
      else { for (const f of files) { await shareBlob(f, f.name); await sleep(300); } await DB.kset('last-share', Date.now()); }
    } catch (e) { if (e.name !== 'AbortError') toast('Could not share: ' + e.message); }
  };
  $('#mergenow').onclick = async () => { $('#mergestate').innerHTML = '<b>Merging now…</b>'; await Merge.run(); if ($('#mergestate')) $('#mergestate').innerHTML = `<b>${esc(await Merge.statusText())}</b>`; };
  $('#shareall').onclick = () => shareFiles(false);
  $('#sharenew').onclick = () => shareFiles(true);
  $('#persist').onclick = async () => { const ok = navigator.storage && navigator.storage.persist ? await navigator.storage.persist() : false; toast(ok ? 'Storage protected ✅' : 'iPad said no: add to Home Screen first'); render(); };
  $('#wipe').onclick = async () => {
    if (!confirm('Delete ALL drawings, stamps, photos and pages on this iPad? This cannot be undone.')) return;
    if (prompt('Type DELETE to confirm') !== 'DELETE') return;
    indexedDB.deleteDatabase('taiwan-passport-2026'); DB.db = null; toast('Deleted'); go('#/');
  };
};

/* =========================================================== boot */
(async () => {
  await DB.open();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  await Sync.handleRedirect();
  Buddy.mount();
  if (document.readyState === 'loading') await new Promise(r => addEventListener('DOMContentLoaded', r, { once: true }));   // game.js and learn.js add their screens first
  render();
  Sync.kick();
  Where.start();   // only if a grown-up turned location on; only while the app is open
  document.addEventListener('visibilitychange', () => document.hidden ? Where.stop() : Where.start());
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    // A new version takes over in the background. Reload into it at the home screen, never in the middle of a drawing.
    const had = !!navigator.serviceWorker.controller; let fresh = false;
    const home = () => !location.hash || location.hash === '#/';
    const reloadIfHome = () => { if (fresh && home()) { fresh = false; location.reload(); } };
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) { fresh = true; reloadIfHome(); } });
    addEventListener('hashchange', reloadIfHome);
    navigator.serviceWorker.register('sw.js').then(reg => document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); })).catch(() => {});
  }
})();

/* =========================================================== SCROLL CUES */
// A box that scrolls on its own hides things. When one has more to show, it fades at the edge and a bouncing arrow appears;
// tapping the arrow scrolls it along. (Dec 2026: the user found inner scrolling "a hidden function".)
const ScrollCue = {
  SEL: '.tray, .tray .grid, .side, .road-col, .thumbs, .g-panel, .pp-card, .cam-row, .cam-tabs, .pl-list, .dy-grid, .dy-tabs',
  arrows: new Map(),
  tick() {
    const seen = new Set();
    document.querySelectorAll(this.SEL).forEach(el => {
      const cs = getComputedStyle(el), r = el.getBoundingClientRect();
      const y = /(auto|scroll)/.test(cs.overflowY) && el.scrollHeight - el.clientHeight - el.scrollTop > 8;
      const x = !y && /(auto|scroll)/.test(cs.overflowX) && el.scrollWidth - el.clientWidth - el.scrollLeft > 8;
      el.classList.toggle('cue-y', y); el.classList.toggle('cue-x', x);
      if ((!x && !y) || !r.width || r.bottom < 40 || r.top > innerHeight - 40) return;
      const cx = x ? Math.min(r.right, innerWidth) - 28 : r.left + r.width / 2, cy = y ? Math.min(r.bottom, innerHeight) - 28 : r.top + r.height / 2;
      const hit = document.elementFromPoint(x ? cx - 40 : cx, y ? cy - 40 : cy);
      if (!hit || !(el.contains(hit) || hit.classList.contains('cue-arrow'))) return;   // covered by something else
      let a = this.arrows.get(el);
      if (!a) { a = document.createElement('button'); a.className = 'cue-arrow'; a.setAttribute('aria-label', 'Show more'); a.dataset.quiet = '';
        a.onclick = () => el.scrollBy({ top: y ? el.clientHeight * .7 : 0, left: x ? el.clientWidth * .7 : 0, behavior: 'smooth' });
        document.body.append(a); this.arrows.set(el, a); }
      a.textContent = y ? '▼' : '▶'; a.classList.toggle('x', x); a.style.left = cx + 'px'; a.style.top = cy + 'px';
      a.style.zIndex = el.closest('.g-over,.pages-pick,.gate,#bao-sheet') ? 70 : 39; seen.add(el);
    });
    for (const [el, a] of this.arrows) if (!seen.has(el)) { a.remove(); this.arrows.delete(el); }
  },
};
setInterval(() => ScrollCue.tick(), 400);
addEventListener('scroll', () => ScrollCue.tick(), { capture: true, passive: true });
