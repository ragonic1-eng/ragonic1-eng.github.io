/* =========================================================== LIVE TRIP MAP
   Today's real plan from the family's Orbit trip (the same private link that connects Bao), on a street map.
   Bao rides along: at the iPad's own location when a grown-up turned location on, otherwise where the plan says we are.
   The location stays on this iPad. Only a stop's name and the minutes to it go to Bao's chat. */
'use strict';

const Live = {
  on: false, trip: null, map: null, layer: null, bao: null, follow: true, fake: null,
  GENERIC: /^(lunch|dinner|brunch|breakfast|pit stop|regroup|check in)$/i,
  // A short, kid-friendly name for a card: no Chinese, no (notes), and "our hotel" for where we sleep.
  name(c) {
    if (c.category === 'hotel') return /^home/i.test(c.title) ? 'home' : 'our hotel';
    const clean = s => s.replace(/\([^)]*\)/g, '').replace(/[　-〿㐀-鿿豈-﫿＀-￯]+/g, '')
      .replace(/\b\d{1,2}:\d{2}\b/g, '').replace(/~?\s*\d+\s*(h|min)\b.*$/i, '').replace(/^[\s&·,–-]+|[\s&·,–-]+$/g, '').replace(/\s+/g, ' ').trim();
    const parts = c.title.split(' · ').map(clean).filter(Boolean);
    let n = parts[0] || clean(c.place?.name || '') || 'a fun place';
    if (this.GENERIC.test(n) && parts[1]) n = `${n} at ${parts[1]}`;
    return n.length > 42 ? n.slice(0, 40).replace(/\s+\S*$/, '') + '…' : n;
  },
  emoji(c) {
    const t = (c.title + ' ' + (c.place?.name || '')).toLowerCase();
    const k = [[/strawberr|草莓/, '🍓'], [/insect|butterfl|昆蟲/, '🦋'], [/sheep|grassland|farm · green/, '🐑'], [/horse|pastur|牧區/, '🐎'], [/skywalk|高空/, '☁️'],
      [/swiss/, '⛲'], [/duck|鴨/, '🐥'], [/goat|羊/, '🐐'], [/capybara|ama’s farm|阿嬤/, '🦫'], [/taxi/, '🚕'], [/chocolate|schokolake/, '🍫'], [/ceramic|pottery|陶/, '🏺'],
      [/night market|夜市/, '🏮'], [/amusement|樂園/, '🎡'], [/wooden|wooderful/, '🪀'], [/bakery|吐司/, '🍞'], [/hot pot|火鍋/, '🍲'], [/kumquat|agrioz|橘/, '🍊'],
      [/chicken|雞/, '🍗'], [/brewery|winery|酒廠/, '🏭'], [/park|playground/, '🛝'], [/airport|eva|機場/, '✈️'], [/^home/, '🏠']];
    for (const [re, e] of k) if (re.test(t)) return e;
    return { hotel:'🏨', food:'🍜', shopping:'🛍️', kids:'🎈' }[c.category] || '📍';
  },
  minutes() { return this.fake ? this.fake.min : Where.minutes(); },
  date() { return this.fake ? this.fake.date : taipeiDate(); },
  pin(c) { const p = c.place; return p && Number.isFinite(p.lat) && Number.isFinite(p.lon) ? { lat:p.lat, lng:p.lon } : null; },
  fresh() { const f = Where.fix; return f && Date.now() - f.t < 15 * 60e3 && Where.inTaiwan(f) ? f : null; },
  clock(m) { const h = Math.floor(m / 60) % 24; return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; },

  async load() {
    const room = await DB.kget('bao-room'); if (!room) return null;
    try {
      const cfg = await fetch('../config.json', { cache:'no-cache' }).then(r => r.json());
      if (cfg.provider !== 'supabase' || !/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(cfg.supabaseUrl)) throw Error('config');
      const r = await fetch(cfg.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/orbit_load_trip', { method:'POST', cache:'no-store', signal:AbortSignal.timeout(12000),
        headers:{ apikey:cfg.supabaseKey, 'Content-Type':'application/json' }, body:JSON.stringify({ p_id:room.id, p_key:room.key }) });
      const data = await r.json();
      if (!r.ok || data.error || !Array.isArray(data.trip?.days)) throw Error('trip');
      this.tileUrl = cfg.tileUrl; this.trip = data.trip; await DB.kset('live-trip', data.trip);   // kept on this iPad for the mountains, where signal drops
    } catch (_) { this.trip = this.trip || (await DB.kget('live-trip')) || null; }
    return this.trip;
  },

  // Where we are in today's plan: at a stop, on the way to the next one, not started yet, or done for the day.
  status() {
    const t = this.trip; if (!t) return null;
    const date = this.date(), now = this.minutes(), d = t.days.find(x => x.date === date);
    if (!d) return { phase:'off' };
    let s = d.start;
    const cards = d.cards.map(c => { const o = { c, start:s, end:s + c.duration }; s = o.end; return o; });
    const stops = cards.filter(o => !['travel', 'break'].includes(o.c.category) && !o.c.optional)
      .map(o => ({ ...o, id:o.c.id, name:this.name(o.c), emoji:this.emoji(o.c), pin:this.pin(o.c) }));
    let at = stops.find(o => o.start <= now && now < o.end) || null, next = stops.find(o => o.start > now) || null;
    const gps = this.fresh();
    // The plan says we should be at a stop, but the iPad's location says we're still far from it: we're running late, so we're on the way.
    if (at && gps && at.pin && Where.km(gps.lat, gps.lng, at.pin.lat, at.pin.lng) > 1.5) { next = at; at = null; }
    const prev = at || [...stops].reverse().find(o => o.end <= now && o !== next) || null;
    const phase = !stops.length ? 'off' : at ? 'at' : !prev ? 'before' : next ? 'going' : 'done';
    // Bao's spot: this iPad's location, else between the last and next stops that have a map pin, by the clock.
    const pinA = [...stops].reverse().find(o => o.pin && o.start <= now), pinB = stops.find(o => o.pin && o.start > now);
    let spot = null, how = 'plan';
    if (gps) { spot = { lat:gps.lat, lng:gps.lng }; how = 'gps'; }
    else if (at?.pin) spot = at.pin;
    else if (pinA && pinB) { const k = Math.min(1, Math.max(0, (now - pinA.end) / Math.max(1, pinB.start - pinA.end))); spot = { lat:pinA.pin.lat + (pinB.pin.lat - pinA.pin.lat) * k, lng:pinA.pin.lng + (pinB.pin.lng - pinA.pin.lng) * k }; }
    else spot = (pinA || pinB)?.pin || null;
    // The "are we there yet?" bar: by distance when the iPad knows where it is, else by the clock.
    let progress = 0, km = null, left = next ? Math.max(0, next.start - now) : 0;
    if (phase === 'going') {
      const from = prev.end, to = next.start; progress = Math.min(1, Math.max(0, (now - from) / Math.max(1, to - from)));
      if (gps && next.pin) {
        km = Where.km(gps.lat, gps.lng, next.pin.lat, next.pin.lng);
        const base = pinA ? Where.km(pinA.pin.lat, pinA.pin.lng, next.pin.lat, next.pin.lng) : 0;
        if (base > .3) progress = Math.min(1, Math.max(0, 1 - km / base));
        left = Math.max(1, Math.round(km * 2.1));   // with real location, minutes from the distance (winding roads, about 40 km/h), not the timetable
      }
    } else if (phase === 'at' || phase === 'done') progress = 1;
    return { phase, d, stops, at, next, prev, spot, how, progress, km, now, left };
  },
  // "About 40 minutes, that's 2 cartoons long" is easier for a 6-year-old than a clock.
  wait(m, km) {
    if ((km != null && km < .4) || m <= 5) return 'Almost there! 🎉';
    const c = Math.round(m / 20), t = m < 60 ? `about ${m} minutes` : `about ${Math.floor(m / 60)} hour${m >= 120 ? 's' : ''}${m % 60 >= 15 ? ` and ${m % 60} minutes` : ''}`;
    return m < 15 ? `Just ${m} more minutes!` : `${t[0].toUpperCase() + t.slice(1)}. That's ${c} cartoon${c === 1 ? '' : 's'} long 📺`;
  },
  lines(st) {
    const n = taipeiToday(), tomorrow = dayOf(n + 1);
    if (!st) return ['A grown-up can connect our trip in Grown-ups (the same link that wakes up Bao).', ''];
    if (st.phase === 'off') { const s = sleepsTo(DAYS[0].date); return [s > 0 ? `${s} sleep${s === 1 ? '' : 's'} until Taiwan! ✈️` : 'No trip plan for today.', 'Bao is waiting for the adventure.']; }
    const nx = st.next;
    if (st.phase === 'before') return [`Good morning! First stop: ${nx.emoji} ${nx.name}`, `We start at ${this.clock(nx.start)}. ${this.wait(st.left)}`];
    if (st.phase === 'at') return [st.how === 'gps' ? `We're at ${st.at.emoji} ${st.at.name}!` : `Bao thinks we're at ${st.at.emoji} ${st.at.name}`, nx ? `Next: ${nx.emoji} ${nx.name} at ${this.clock(nx.start)}` : 'This is our last stop today.'];
    if (st.phase === 'going') return [`We're on our way to ${nx.emoji} ${nx.name}!`, this.wait(st.left, st.km)];
    return ['All done for today! Sleep tight 🌙', tomorrow ? `Tomorrow: ${TEASE[tomorrow.n]}` : 'Next stop: our own beds at home!'];
  },
  // The big "how many minutes more?" number: only while we're on the way somewhere.
  countdown(st) {
    if (!st || st.phase !== 'going' || !st.next) return null;
    const almost = (st.km != null && st.km < .4) || st.left <= 2;
    return { min:st.left, almost, to:`${st.next.emoji} ${st.next.name}`, emoji:st.next.emoji };
  },
  // What Bao's chat may know about where we're heading: names and minutes only, never coordinates.
  heading() {
    const st = this.trip && this.status(); if (!st || !['before', 'at', 'going'].includes(st.phase)) return null;
    return { to:st.next ? st.next.name : '', minutes:st.next ? st.left : 0, at:st.at ? st.at.name : '', how:st.how };
  },

  async leaflet() {
    if (window.L) return;
    if (!$('#leaflet-css')) { const l = document.createElement('link'); l.id = 'leaflet-css'; l.rel = 'stylesheet'; l.href = '../vendor/leaflet/leaflet.css'; document.head.append(l); }
    await new Promise((res, rej) => { const s = document.createElement('script'); s.src = '../vendor/leaflet/leaflet.js'; s.onload = res; s.onerror = rej; document.head.append(s); });
  },
  drawMap(st) {
    const box = $('#lv-map'); if (!box || !window.L) return;
    if (!this.map) {
      this.map = L.map(box, { zoomControl:false, attributionControl:true }).setView([23.9, 121], 8);
      L.control.zoom({ position:'bottomright' }).addTo(this.map);
      L.tileLayer(this.tileUrl || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom:18, attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(this.map);
      this.layer = L.layerGroup().addTo(this.map);
      // Once someone moves or zooms the map by hand, stop re-centring until they tap Find Bao.
      this.map.on('dragstart', () => { this.follow = false; });
      // Turning the iPad: fit the map to its new size and keep Bao in view.
      this.resize = () => { if (!this.map) return; this.map.invalidateSize(); if (this.follow) this.frame(); }; addEventListener('resize', this.resize);
      box.addEventListener('touchstart', e => { if (e.touches.length > 1) this.follow = false; }, { passive:true });
      box.addEventListener('wheel', () => { this.follow = false; }, { passive:true });
      box.querySelector('.leaflet-control-zoom').addEventListener('click', () => { this.follow = false; });
    }
    this.layer.clearLayers();
    const pins = st.stops.filter(o => o.pin);
    if (pins.length > 1) L.polyline(pins.map(o => [o.pin.lat, o.pin.lng]), { color:'#2b2340', weight:4, opacity:.35, dashArray:'2 10', lineCap:'round' }).addTo(this.layer);
    if (st.spot && st.next?.pin) L.polyline([[st.spot.lat, st.spot.lng], [st.next.pin.lat, st.next.pin.lng]], { color:'#e5533d', weight:6, opacity:.85, dashArray:'1 12', lineCap:'round' }).addTo(this.layer);
    for (const o of pins) {
      const state = o === st.next ? 'next' : o === st.at ? 'here' : o.end <= st.now ? 'done' : 'later';
      L.marker([o.pin.lat, o.pin.lng], { icon:L.divIcon({ className:'lv-pin ' + state, html:`<span>${o.emoji}</span>${state === 'done' ? '<i>✓</i>' : ''}`, iconSize:[52, 52], iconAnchor:[26, 26] }), keyboard:false })
        .on('click', () => this.tell(o.id)).addTo(this.layer);
    }
    if (st.spot) {
      const icon = L.divIcon({ className:'lv-bao', html:`<img src="${BAO(st.phase === 'done' ? 'sleepy' : 'wave')}" alt="Bao"><b>${st.how === 'gps' ? '📍' : '🚗'}</b>`, iconSize:[72, 72], iconAnchor:[36, 60] });
      this.bao = L.marker([st.spot.lat, st.spot.lng], { icon, zIndexOffset:1000, keyboard:false }).on('click', () => this.sayNow()).addTo(this.layer);
    }
    if (this.follow) this.frame(st);
  },
  // Show Bao and the next stop together, or the whole day when Bao has nowhere to be yet.
  frame(st = this.status(), whole = false) {
    if (!this.map || !st) return;
    const pts = whole || !st.spot ? st.stops.filter(o => o.pin).map(o => [o.pin.lat, o.pin.lng]) : [[st.spot.lat, st.spot.lng], ...(st.next?.pin ? [[st.next.pin.lat, st.next.pin.lng]] : [])];
    if (st.spot && whole) pts.push([st.spot.lat, st.spot.lng]);
    if (pts.length > 1) this.map.fitBounds(pts, { padding:[60, 60], maxZoom:15 });
    else if (pts.length) this.map.setView(pts[0], 14);
  },
  paint(st) {
    const [big, small] = this.lines(st);
    $('#lv-now').textContent = big; $('#lv-sub').textContent = this.countdown(st) ? String(small).replace(/^About[^.]*\.\s*/, '') : small;
    const bar = $('#lv-bar'); bar.hidden = !st || st.phase !== 'going';
    if (st && st.phase === 'going') {
      $('#lv-fill').style.width = (st.progress * 100).toFixed(1) + '%'; $('#lv-car').style.left = `calc(${(st.progress * 100).toFixed(1)}% - 26px)`;
      $('#lv-from').textContent = st.prev.emoji; $('#lv-to').textContent = st.next.emoji;
    }
    const cd = $('#lv-count'), c = this.countdown(st); cd.hidden = !c;
    if (c) cd.innerHTML = c.almost ? `<b class="almost">🎉 Almost there!</b>` : `<b>${c.min}</b><span>minute${c.min === 1 ? '' : 's'} to go<br>until ${c.to}</span>`;
    $('#lv-how').textContent = !st || st.phase === 'off' ? '' : st.how === 'gps' ? '📍 Bao is following this iPad' : '🗓️ Bao is guessing from the plan';
    const list = $('#lv-stops'); if (!list) return;
    list.innerHTML = st && st.stops ? st.stops.map(o => {
      const state = o === st.next ? 'next' : o === st.at ? 'here' : o.end <= st.now ? 'done' : 'later';
      const tag = { next:'Next!', here:'We are here', done:'✓ Done', later:'Later' }[state];
      return `<button class="lv-stop ${state}" data-id="${esc(o.id)}"><span class="e">${o.emoji}</span><span class="t"><b>${esc(o.name)}</b><small>${this.clock(o.start)} · ${tag}</small></span></button>`;
    }).join('') : '';
    $$('.lv-stop', list).forEach(b => b.onclick = () => this.tell(b.dataset.id));
  },
  tell(id) {
    const st = this.status(), o = st?.stops?.find(x => x.id === id); if (!o) return;
    if (this.map && o.pin) { this.follow = false; this.map.flyTo([o.pin.lat, o.pin.lng], 15, { duration:.8 }); }
    const when = o === st.next ? `That's where we're going next, at ${this.clock(o.start)}!` : o === st.at ? "That's where we are right now!" : o.end <= st.now ? 'We went there already. What did you like?' : `We'll go there later, at ${this.clock(o.start)}.`;
    this.say(`${o.emoji} ${o.name}. ${when}`);
  },
  say(text) { Buddy.speak(text, $('#lv-baofig')); },
  sayNow() { const [a, b] = this.lines(this.status()); this.say(`${a} ${b}`.replace(/📺|🎉|🌙|✈️/g, '').trim()); },
  // Big Bao button: Bao's chat explains where we're going (when a grown-up turned chat on), or Bao says it himself.
  async askBao() {
    const st = this.status(), h = this.heading();
    if (!(await Buddy.chatReady()) || !h || !h.to) return this.sayNow();
    await Buddy.show("Ooh, let me look at our map!");
    Buddy.ask(st.phase === 'at' ? `Bao, where are we going after ${h.at}? What will we do there?` : `Bao, where are we going? What will we do at ${h.to}?`);
  },
  // Cheer once when the iPad's location says we've arrived at a stop.
  async arrived(st) {
    if (st.how !== 'gps' || !st.spot) return;
    const o = [st.at, st.next].find(x => x?.pin && Where.km(st.spot.lat, st.spot.lng, x.pin.lat, x.pin.lng) < .3); if (!o) return;
    const key = 'live-arr-' + this.date() + '-' + o.id; if (await DB.kget(key)) return; await DB.kset(key, 1);
    confetti([o.emoji, '⭐', '🎉']); this.say(`We made it! ${o.emoji} ${o.name}!`);
  },
  tick() { if (!this.on || !this.trip) return; const st = this.status(); this.paint(st); if (st && st.stops) { this.drawMap(st); this.arrived(st); } },
};

routes.live = async () => {
  Live.on = true; Live.follow = true; Live.map = null;
  app.innerHTML = `<div class="screen live-screen">${bar('Live Trip Map', 'Where is Bao taking us?')}
    <div class="lv-wrap">
      <div class="lv-mapcol"><div id="lv-map" class="lv-map"><p class="map-wait">Unfolding the map…</p></div>
        <div class="lv-tools"><button class="btn small ghost" id="lv-find">🐻 Find Bao</button><button class="btn small ghost" id="lv-all">🗺️ Whole day</button></div></div>
      <aside class="lv-side">
        <div class="lv-card">
          <div class="lv-top">${baoFig('wave', 'lv-baofig').replace('class="bao-fig ', 'id="lv-baofig" class="bao-fig ')}<div><p id="lv-now" class="lv-now">Bao is looking at the map…</p><p id="lv-sub" class="lv-sub"></p></div></div>
          <div class="lv-count" id="lv-count" hidden></div>
          <div class="lv-bar" id="lv-bar" hidden><span id="lv-from"></span><div class="lv-track"><div class="lv-fill" id="lv-fill"></div><span class="lv-car" id="lv-car">🚗</span></div><span id="lv-to"></span></div>
          <button class="btn teal lv-ask" id="lv-ask">🐻 Bao, where are we going?</button>
          <small class="lv-how" id="lv-how"></small>
        </div>
        <h3 class="lv-h">Today's stops</h3><div class="lv-stops" id="lv-stops"></div>
      </aside>
    </div></div>`;
  $('#lv-ask').onclick = () => Live.askBao();
  $('#lv-find').onclick = () => { Live.follow = true; Live.frame(); };
  $('#lv-all').onclick = () => { Live.follow = false; Live.frame(undefined, true); };
  $('#lv-baofig').onclick = () => Live.sayNow();
  const timers = [setInterval(() => Live.tick(), 10000), setInterval(() => Live.load().then(() => Live.tick()), 120000)];
  cleanup = () => { timers.forEach(clearInterval); Live.on = false; if (Live.resize) removeEventListener('resize', Live.resize); if (Live.map) { Live.map.remove(); Live.map = null; } };
  await Live.load();
  if (!Live.on) return;
  const st = Live.status(); Live.paint(st);
  if (!st || !st.stops) { $('#lv-map').innerHTML = `<p class="map-wait">${st ? 'No stops on the map today.' : 'A grown-up needs to connect our trip first (Grown-ups › Talk to Bao).'}</p>`; return; }
  try { await Live.leaflet(); if (!Live.on) return; $('#lv-map').innerHTML = ''; Live.drawMap(st); }
  catch (_) { $('#lv-map').innerHTML = '<p class="map-wait">The map pictures need internet. Bao still knows where we are going!</p>'; }
  Live.arrived(st);
  setTimeout(() => Live.sayNow(), 700);
};

/* The countdown pill: on every screen while we're driving, so "how many minutes more?" is always one look away.
   Tapping it opens the Live Trip Map. It hides on the map itself and on drawing and game screens. */
const Countdown = {
  QUIET: ['live', 'parent', 'draw', 'board', 'stamp', 'journal', 'guard', 'camera', 'journey'],
  paint() {
    let b = $('#lv-pill');
    if (!b) { b = document.createElement('button'); b.id = 'lv-pill'; b.hidden = true; b.onclick = () => go('#/live'); document.body.append(b); }
    const c = Live.trip && !document.hidden ? Live.countdown(Live.status()) : null;
    b.hidden = !c || this.QUIET.includes(document.body.dataset.screen);
    if (!c) return;
    b.innerHTML = c.almost ? `🎉 Almost there! ${c.emoji}` : `🚗 <b>${c.min}</b> min to ${c.emoji}`;
    b.setAttribute('aria-label', c.almost ? 'Almost there! Open the live trip map' : `${c.min} minutes to go. Open the live trip map`);
  },
  async start() {
    if (!(await DB.kget('bao-room'))) return;
    await Live.load(); this.paint();
    setInterval(() => this.paint(), 15000);
    setInterval(() => { if (!document.hidden) Live.load().then(() => this.paint()); }, 180000);
    addEventListener('hashchange', () => setTimeout(() => this.paint(), 50));
    document.addEventListener('visibilitychange', () => this.paint());
  },
};
Countdown.start();

/* =========================================================== PLACES: where each photo was taken
   Every photo keeps the NAME of the stop it was taken at (never coordinates), so My photos and the Memory Book can tell
   the day's story in order. The name comes from this device's own location when a grown-up turned it on (the nearest
   stop of today's plan), otherwise from the plan's clock. She or a grown-up can change it in My photos. */
/* What really happened on the days that did not go to plan (8 to 12 Dec), worked out from the times of the family's own photos:
   [from, until (minutes after midnight, Taipei), name, emoji]. On these days this list names the photos, not the plan and not
   the name a photo was given when it was taken, unless she or a grown-up picked the place by hand. */
const REAL = {
  '2026-12-08': [[0, 480, 'Our hotel', '🏨'], [600, 780, 'Strawberry farm', '🍓'], [815, 855, 'Schokolake Country House', '🍫'], [975, 1005, 'Puli Brewery', '🏭'], [1020, 1040, 'Feeling 18 chocolate shop', '🍫'], [1105, 1200, 'Hot pot dinner', '🍲'], [1200, 1320, 'Our hotel', '🏨']],
  '2026-12-09': [[495, 585, 'Our hotel', '🏨'], [600, 645, 'Qingjing Farm', '🐑'], [645, 690, 'Horse show', '🐎'], [690, 765, 'Qingjing Farm', '🐑'], [795, 845, 'Lunch at Inako Valley View Restaurant', '🍜'], [895, 945, 'Hehuanshan', '⛰️'], [985, 1045, 'Small Swiss Garden', '⛲'], [1065, 1155, 'BBQ dinner', '🍖'], [1155, 1320, 'Our hotel', '🏨']],
  '2026-12-10': [[465, 540, 'Our hotel', '🏨'], [690, 710, 'Highway rest stop', '🚻'], [780, 820, 'Lunch in Yingge', '🍜'], [920, 995, 'Jia Niao Duck Farm', '🐥'], [1020, 1090, 'Dinner', '🍜'], [1125, 1320, 'Our hotel', '🏨']],
  '2026-12-11': [[420, 565, 'Our hotel', '🏨'], [585, 670, 'Zhang Mei Ama’s Farm', '🦫'], [695, 750, 'E-Long Goat Farm', '🐐'], [755, 795, 'Pickle making', '🫙'], [795, 820, 'Noodle soup shop', '🍜'], [850, 935, 'Crayon Castle', '🖍️'], [945, 1010, 'Taxi Museum', '🚕'], [1055, 1115, 'Dinner', '🍣'], [1120, 1205, 'Luodong Night Market', '🏮'], [1215, 1320, 'Our hotel', '🏨']],
  '2026-12-12': [[510, 545, 'Our hotel', '🏨'], [600, 650, 'Brunch at LOCOFOOD', '🥞'], [685, 810, 'Shin Kong Mitsukoshi playground', '🛝'], [810, 885, 'Lunch at Mövenpick', '🍝'], [885, 1005, 'Shin Kong Mitsukoshi', '🛍️'], [1005, 1040, 'Slime workshop', '🧪'], [1040, 1065, 'Shin Kong Mitsukoshi', '🛍️'], [1090, 1135, 'Our hotel', '🏨'], [1140, 1230, 'Ningxia Night Market', '🏮']],
};
const Place = {
  clockOf(ts) {
    const f = this.fmt || (this.fmt = new Intl.DateTimeFormat('en-CA', { timeZone:'Asia/Taipei', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hour12:false }));
    const p = Object.fromEntries(f.formatToParts(new Date(ts)).map(x => [x.type, x.value]));
    return { date:`${p.year}-${p.month}-${p.day}`, min:(+p.hour % 24) * 60 + +p.minute };
  },
  // The day's stops with their times (driving legs left out).
  real(it) { return !!REAL[this.clockOf(it.at || it.created || 0).date]; },
  stops(date) {
    if (REAL[date]) return REAL[date].map(([start, end, n, e], i) => ({ start, end, k:'real-' + date.slice(8) + '-' + i, n, e, pin:null }));
    const d = Live.trip && Live.trip.days.find(x => x.date === date); if (!d) return [];
    let s = d.start; const out = [];
    for (const c of d.cards) { const o = { start:s, end:s + c.duration }; s = o.end; if (c.category !== 'travel') { const n = Live.name(c); out.push({ ...o, k:c.id, n:n[0].toUpperCase() + n.slice(1), e:Live.emoji(c), pin:Live.pin(c) }); } }
    return out;
  },
  // { k: id, n: name, e: emoji, how: 'gps' | 'plan' | 'pick' } for a moment in time; fix = this device's location just then, if known.
  at(ts, fix) {
    const { date, min } = this.clockOf(ts), stops = this.stops(date);
    if (!stops.length) {   // no trip plan on this device: the town, from the small built-in plan
      const day = DAYS.find(d => d.date === date); let id = fix && Where.near(fix.lat, fix.lng);
      if (!id && day) id = PLAN[day.n].find(([until]) => min < until)[1];
      if (!id) return null;
      const how = fix ? 'gps' : 'plan';
      return id === 'road' ? { k:'road', n:'On the road', e:'🚗', how } : id === 'sky' ? { k:'sky', n:'In the plane', e:'✈️', how } : { k:id, n:STOPS[id].name, e:'📍', how };
    }
    const tag = (s, how) => ({ k:s.k, n:s.n, e:s.e, how }), road = (s, how) => ({ k:'road-' + s.k, n:'On the way to ' + s.n, e:'🚗', how });
    const cur = stops.find(s => s.start <= min && min < s.end), next = stops.find(s => s.start > min), prev = [...stops].reverse().find(s => s.end <= min);
    if (fix) {
      const km = s => s.pin ? Where.km(fix.lat, fix.lng, s.pin.lat, s.pin.lng) : 99;
      if (cur && km(cur) < 1.2) return tag(cur, 'gps');
      const best = stops.reduce((b, s) => km(s) < km(b) ? s : b);
      if (km(best) < 1.2) return tag(best, 'gps');
      if (cur && !cur.pin) return tag(cur, 'plan');   // a stop with no map pin (a restaurant picked on the day)
      if (cur || next) return road(cur || next, 'gps');
      return tag(prev, 'plan');
    }
    if (cur) return tag(cur, 'plan');
    return prev && next ? road(next, 'plan') : tag(next || prev, 'plan');
  },
  now() { const f = Where.fix; return this.at(Date.now(), f && Date.now() - f.t < 5 * 60e3 ? f : null); },
  // Decorated photos and stamps belong to the photo they were made from.
  index(items) {
    const m = new Map();
    for (const i of items) if (i.type === 'shot') { if (i.snapId) m.set(i.snapId, i); if (i.stampId) m.set(i.stampId, i); }
    for (const i of items) if (i.type === 'stamp' && i.photoId && m.has(i.id)) m.set(i.photoId, m.get(i.id));
    return m;
  },
  time(it, idx) { const s = idx && idx.get(it.id); return (s && s.created) || it.at || it.created || 0; },
  of(it, idx) {
    const s = idx && idx.get(it.id); if (s) return this.of(s);
    if (it.place && (it.place.how === 'pick' || !this.real(it))) return it.place;
    const gone = it.label && this.real(it) && (d => d && d.date === this.clockOf(it.at || it.created || 0).date && !d.places.includes(it.label))(dayOf(it.day));   // a stamp named after a stop we skipped
    if (it.label && !gone && (it.type === 'stamp' || it.type === 'photo')) return { k:'label-' + it.label, n:it.label, e:'📍', how:'pick' };   // "Where are you?" from the Stamp Maker
    return this.at(it.at || it.created || Date.now()) || { k:'none', n:'Somewhere in Taiwan', e:'📍', how:'plan' };
  },
  clock(ts) { const m = this.clockOf(ts).min; return Live.clock(m); },
  // What she can choose from when the guess is wrong: the day's stops, then "in the car".
  choices(n) {
    const d = dayOf(n), seen = new Set(), out = [];
    for (const s of this.stops(d.date)) if (!seen.has(s.n)) { seen.add(s.n); out.push({ k:s.k, n:s.n, e:s.e }); }
    if (!out.length) d.places.forEach(p => out.push({ k:'label-' + p, n:p, e:'📍' }));
    out.push({ k:'road', n:'In the car', e:'🚗' });
    return out;
  },
  // A full-screen list of big buttons; gives back the chosen place, or null.
  choose(n, current) {
    return new Promise(res => {
      const box = document.createElement('div'); box.className = 'pl-sheet';
      box.innerHTML = `<div class="pl-card"><h3>📍 Where was this?</h3><div class="pl-list">${this.choices(n).map((c, i) => `<button class="pl-opt${current && current.n === c.n ? ' on' : ''}" data-i="${i}"><span>${c.e}</span>${esc(c.n)}</button>`).join('')}</div><button class="btn ghost" data-x>Cancel</button></div>`;
      document.body.appendChild(box);
      const list = this.choices(n);
      box.onclick = e => {
        const o = e.target.closest('.pl-opt'), x = e.target.closest('[data-x]') || e.target === box;
        if (!o && !x) return;
        box.remove(); res(o ? { ...list[+o.dataset.i], how:'pick' } : null);
      };
      const on = box.querySelector('.pl-opt.on'); if (on) on.scrollIntoView({ block:'center' });
    });
  },
};
