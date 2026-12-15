/* =========================================================== PLAY MY BOOK
   The Memory Book as an interactive picture book, full screen.
   - Turning: swipe left or right. The page curls under her finger like real paper (the 20thingsilearned / StPageFlip way:
     the corner follows the finger, the fold is the line halfway between the corner and the finger, the part past the fold
     is mirrored over as the back of the paper, with shading along the fold and a shadow on the page underneath).
     Let go past the middle and it turns, with a paper sound; otherwise it falls back.
   - Tapping: her words and the titles are read out by Bao, each word lit up as he says it (🔊 marks them); stickers jump
     and Bao says what they are (in English and Chinese); Bao, the family, photos and the little car or plane react with
     a sound. Tapping never turns the page.
   - Moving: stickers dance, Bao waves and hops, the day's picture drifts, sparkles twinkle, petals fall, and a car or plane
     travels from stop to stop. The calm lullaby plays (🎵 switches it off). Nothing here changes her book. */
routes.play = async (start) => {
  const my = rgen, pages = await bookPages(); if (my !== rgen) return;
  let i = Math.max(0, Math.min(pages.length - 1, start || 0)), alive = true, cur = null, flipping = false, talk = null;
  app.innerHTML = `<div class="pb" id="pb">
    <div class="pb-stage" id="pbs"><div class="pb-book" id="pbb"></div><canvas class="pb-flip" id="pbf" hidden></canvas></div>
    <button class="pb-x" data-go="#/book" aria-label="Close the book">✖</button>
    <button class="pb-share" id="pbshare" aria-label="Share this page">📤</button>
    <div class="pb-snd">${Sound.buttons()}</div><div class="pb-n" id="pbn"></div>
  </div>`;
  Sound.paintAll(app); Sound.unlock();
  const stage = $('#pbs'), book = $('#pbb'), fc = $('#pbf'), g = fc.getContext('2d'), cache = new Map(), done = new Map();
  $('#pbshare').onclick = async () => sharePic(await renderPage(pages[i]), `my-taiwan-book-page${i + 1}.jpg`, 'A page from my Taiwan memory book! 📖');
  let box = { x:0, y:0, w:1, h:1 }, dpr = 1; const small = new Map();
  const shrink = c => {   // the page picture at screen size, made once, so each frame of a turn draws quickly
    if (!small.has(c)) { const s = document.createElement('canvas'); s.width = Math.round(box.w * dpr); s.height = Math.round(box.h * dpr); s.getContext('2d').drawImage(c, 0, 0, s.width, s.height); small.set(c, s); if (small.size > 6) small.delete(small.keys().next().value); }
    return small.get(c);
  };
  function fit() {
    const W = stage.clientWidth, H = stage.clientHeight, k = Math.min(W / PAGE_W, H / PAGE_H);
    box = { w:PAGE_W * k, h:PAGE_H * k }; box.x = (W - box.w) / 2; box.y = (H - box.h) / 2;
    Object.assign(book.style, { width:box.w + 'px', height:box.h + 'px', left:box.x + 'px', top:box.y + 'px' });
    dpr = Math.min(1.5, devicePixelRatio || 1); fc.width = W * dpr; small.clear(); fc.height = H * dpr; fc.style.width = W + 'px'; fc.style.height = H + 'px';
  }
  const key = e => { if (e.key === 'ArrowRight') go1(1); if (e.key === 'ArrowLeft') go1(-1); };
  fit(); addEventListener('resize', fit); addEventListener('keydown', key);
  const free = o => { if (!o) return; o.still.width = o.still.height = 0; const c = o.el.querySelector('canvas'); if (c) c.width = c.height = 0; };   // big pictures give their memory back at once
  cleanup = () => { alive = false; Voice.stop(); removeEventListener('resize', fit); removeEventListener('keydown', key); done.forEach(free); small.clear(); };

  /* ------------------------------------------------ names for the stickers Bao can say */
  const NAMES = {}; for (const d of DAYS) for (const [, en, zh] of d.bingo || []) NAMES[slug(en)] = [en, zh];
  const nameOf = s => s.k === 'icon' ? (NAMES[s.v] || [s.v.replace(/-/g, ' ')]) : s.k === 'bao' ? ['Bao'] : null;
  const MOVES = ['wig', 'bob', 'beat', 'sway', 'jelly', 'spin'];
  const pc = (v, of) => (v / of * 100).toFixed(3) + '%';
  const at = (el, f) => { el.style.left = pc(f.x, PAGE_W); el.style.top = pc(f.y, PAGE_H); el.style.width = pc(f.w, PAGE_W); el.style.height = pc(f.h, PAGE_H); };
  function sprinkle(L, list, n, cls, [x0, y0, x1, y1]) {
    for (let q = 0; q < n; q++) {
      const e = document.createElement('span'); e.className = 'pb-sp ' + cls; e.textContent = list[q % list.length];
      e.style.cssText = `left:${x0 + Math.random() * (x1 - x0)}%;top:${y0 + Math.random() * (y1 - y0)}%;animation-delay:${(Math.random() * (cls === 'twk' ? 3 : 9)).toFixed(2)}s;font-size:${(3 + Math.random() * 3).toFixed(1)}cqw`;
      L.appendChild(e);
    }
  }
  const edge = c => {   // the colours at the page's edges, so the screen around the page looks like more of the page
    const x = c.getContext('2d'), avg = (sx, sy, w, h) => { const d = x.getImageData(sx, sy, w, h).data; let r = 0, gg = 0, b = 0, n = d.length / 4; for (let q = 0; q < d.length; q += 4) { r += d[q]; gg += d[q + 1]; b += d[q + 2]; } return `rgb(${r / n | 0},${gg / n | 0},${b / n | 0})`; };
    return { t:avg(0, 2, PAGE_W, 2), b:avg(0, PAGE_H - 4, PAGE_W, 2), l:avg(2, 0, 2, PAGE_H), r:avg(PAGE_W - 4, 0, 2, PAGE_H) };
  };

  // The still picture of a page, for turning it: the page as drawn, with Bao, the family, the DAY badge and her stickers
  // painted where they stand (much quicker than drawing the whole page a second time).
  async function stillOf(c, p) {
    const s = document.createElement('canvas'); s.width = PAGE_W; s.height = PAGE_H; const x = s.getContext('2d'); x.drawImage(c, 0, 0);
    for (const f of p.fx) {
      if (!f.src || f.a === 'scene') continue;
      try {
        const im = await loadImg(f.src), [ox, oy] = f.o.split(' ').map(v => parseFloat(v) / 100), cx = f.x + f.w * ox, cy = f.y + f.h * oy;
        const k = Math.min(f.w / im.width, f.h / im.height), w = im.width * k, h = im.height * k;   // like object-fit: contain
        x.save(); x.translate(cx, cy); x.rotate(f.r || 0); x.drawImage(im, f.x + (f.w - w) / 2 - cx, f.y + (f.h - h) / 2 - cy, w, h); x.restore();
      } catch (_) {}
    }
    if (p.kind === 'journey' && p.stk && p.stk.length) await Diary.bake(x, p.stk);
    return s;
  }
  /* ------------------------------------------------ one page: a still picture (for turning) and a living one (for reading) */
  function build(n) {
    if (!cache.has(n)) cache.set(n, (async () => {
      const p = { ...pages[n], fx:[] }, c = await renderPage(p), still = await stillOf(c, p);
      const el = document.createElement('div'), L = document.createElement('div');
      el.className = 'pb-page'; c.className = 'pb-canvas'; L.className = 'pb-fx'; el.append(c, L);
      for (const f of p.fx.filter(f => f.src)) {   // Bao, the family, the day's picture and the DAY badge, moving
        const b = document.createElement('div'), im = new Image(); im.src = f.src; im.alt = '';
        b.className = 'pb-pic ' + f.a; b.appendChild(im); at(b, f); b.style.transform = `rotate(${f.r}rad)`; b.style.transformOrigin = f.o;
        if (f.a !== 'scene') b.dataset.tap = /hop/.test(f.a) ? 'fam' : f.a === 'badge' ? 'badge' : 'bao';
        L.appendChild(b);
      }
      for (const f of p.fx.filter(f => f.a === 'say')) {   // words Bao can read out
        const b = document.createElement('div'); b.className = 'pb-hot say'; b.dataset.tap = 'say'; b._f = f; at(b, f);
        if (f.cue) { const s = document.createElement('i'); s.textContent = '🔊'; b.appendChild(s); }
        L.appendChild(b);
      }
      for (const h of p.hits || []) {   // her photos
        const b = document.createElement('div'); b.className = 'pb-hot photo'; b.dataset.tap = 'photo'; at(b, h); L.appendChild(b);
      }
      let k = 0;
      for (const s of (p.kind === 'journey' && p.stk) || []) {   // stickers: pop on, then dance
        const b = document.createElement('div'), pop = document.createElement('div'), mv = document.createElement('div');
        b.className = 'pb-stk'; b.dataset.tap = 'stk'; b._s = s; pop.className = 'pop'; mv.className = 'mv ' + MOVES[(k * 7 + n) % MOVES.length];
        b.style.cssText = `left:${(s.x * 100).toFixed(2)}%;top:${(s.y * 100).toFixed(2)}%;width:${(s.s * 100).toFixed(2)}%;transform:translate(-50%,-50%) rotate(${s.r || 0}deg)`;
        pop.style.animationDelay = (.35 + k * .2).toFixed(2) + 's'; mv.style.animationDelay = ((k * .37) % 1.4).toFixed(2) + 's';
        if (s.k === 'emo') { const t = document.createElement('span'); t.textContent = s.v; t.style.fontSize = (s.s * 82).toFixed(2) + 'cqw'; mv.appendChild(t); }
        else { const im = new Image(); im.alt = ''; try { im.src = await Diary.src(s); } catch (_) {} mv.appendChild(im); }
        pop.appendChild(mv); b.appendChild(pop); L.appendChild(b); k++;
      }
      el.dataset.stk = k;
      const stops = p.fx.filter(f => f.a === 'stop' && !f.skip);
      if (stops.length > 1) { const v = document.createElement('div'); v.className = 'pb-go'; v.dataset.tap = 'go'; v._stops = stops; v.innerHTML = '<span></span>'; L.appendChild(v); }
      if (p.kind === 'cover') { sprinkle(L, ['✨', '⭐', '💫'], 10, 'twk', [5, 2, 95, 52]); sprinkle(L, ['🎈', '💖', '🎈'], 4, 'rise', [6, 70, 94, 92]); }
      if (p.kind === 'divider') { sprinkle(L, ['✨', '⭐'], 8, 'twk', [8, 9, 92, 52]); sprinkle(L, ['🌸', '🍃', '💖', '🌼'], 6, 'fall', [4, 0, 96, 1]); }
      if (p.kind === 'end') sprinkle(L, ['🎉', '⭐', '💖', '🌈', '🎈', '🇹🇼'], 14, 'fall', [3, 0, 97, 1]);
      if (p.kind === 'journey' || p.kind === 'drawing' || p.kind === 'drawings') sprinkle(L, ['✨'], 3, 'twk', [6, 3, 94, 14]);
      const out = { el, still, edge:edge(still), p };
      done.set(n, out); return out;
    })().catch(e => { cache.delete(n); throw e; }));   // a page that failed is tried again next time
    // keep the page she is on and two each side (and the one being made); the rest give their memory back
    for (const k of new Set([...cache.keys(), ...done.keys()])) if (Math.abs(k - i) > 2 && k !== n) { const o = done.get(k); cache.delete(k); done.delete(k); if (o && o.el !== cur) free(o); }
    return cache.get(n);
  }

  /* ------------------------------------------------ the car or plane going from stop to stop */
  function drive(v, el) {
    const S = v._stops, sp = v.firstChild, PAUSE = 800, MOVE = 1700, per = PAUSE + MOVE, total = per * (S.length - 1) + 1600;
    const t0 = performance.now();
    const ride = (a, b) => /airport|plane|flight/i.test(a.n + ' ' + b.n) ? '✈️' : '🚗';
    (function step(now) {
      if (!alive || cur !== el || !v.isConnected) return;
      let t = (now - t0 + (v._kick || 0)) % total, h = Math.min(S.length - 2, Math.floor(t / per)), u = (t - h * per - PAUSE) / MOVE;
      const a = S[h], b = S[h + 1], last = t >= per * (S.length - 1);
      let x, y, op = 1;
      if (last) { x = S[S.length - 1].x; y = S[S.length - 1].y; op = Math.max(0, 1 - (t - per * (S.length - 1)) / 1600); }
      else if (u <= 0) { x = a.x; y = a.y; }
      else { const e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; x = a.x + (b.x - a.x) * e; y = a.y + (b.y - a.y) * e - Math.sin(Math.PI * e) * 110; }
      const dx = b.x - a.x, em = ride(a, b), face = em === '🚗' ? (dx > 20 ? -1 : 1) : (dx < -20 ? -1 : 1);
      if (sp.textContent !== em) sp.textContent = em;
      v.style.transform = `translate(${(x / PAGE_W * 100).toFixed(2)}cqw, ${((y - 60) / PAGE_H * 100).toFixed(2)}cqh) translate(-50%,-50%)`; v.style.opacity = t < 300 ? t / 300 : op;
      sp.style.transform = `scaleX(${face})`;
      requestAnimationFrame(step);
    })(t0);
  }

  /* ------------------------------------------------ showing a page */
  function show(n, o) {
    if (cur && cur !== o.el) cur.remove();
    o.el.classList.remove('in'); if (!o.el.isConnected) book.appendChild(o.el);
    cur = o.el; i = n; void o.el.offsetWidth; o.el.classList.add('in');
    const tall = stage.clientHeight / stage.clientWidth > PAGE_H / PAGE_W, E = o.edge;
    stage.style.background = tall ? `linear-gradient(${E.t} 0 50%, ${E.b} 50% 100%)` : `linear-gradient(90deg, ${E.l} 0 50%, ${E.r} 50% 100%)`;
    const nb = $('#pbn'); nb.textContent = `${n + 1} / ${pages.length}`; nb.classList.remove('on'); void nb.offsetWidth; nb.classList.add('on');
    for (let k = 0; k < Math.min(4, +o.el.dataset.stk || 0); k++) setTimeout(() => alive && cur === o.el && Sound.play('pop'), 350 + k * 200);
    const v = o.el.querySelector('.pb-go'); if (v) drive(v, o.el);
    setTimeout(() => { if (alive && cur === o.el) o.el.querySelectorAll('[data-tap]').forEach((t, k) => setTimeout(() => cur === o.el && poke(t, true), k * 90)); }, 1600);   // a little hop shows what she can tap
    if (pages[n].kind === 'end') setTimeout(() => { if (alive && cur === o.el) { confetti(['🎉', '⭐', '💖', '🇹🇼']); Sound.play('cheer'); } }, 700);
    clearTimeout(show.t); show.t = setTimeout(() => { if (alive && cur === o.el) build(n + 1).then(() => { if (alive && n && cur === o.el) setTimeout(() => build(n - 1), 300); }); }, 900);
  }
  const poke = (t, quiet) => { t.classList.remove('poke'); void t.offsetWidth; t.classList.add(quiet ? 'hint' : 'poke'); setTimeout(() => t.classList.remove('poke', 'hint'), 900); };

  /* ------------------------------------------------ the paper curl */
  function clip(pts, f) {   // the part of a polygon where f(x, y) >= 0
    const out = [];
    for (let q = 0; q < pts.length; q++) {
      const a = pts[q], b = pts[(q + 1) % pts.length], fa = f(a), fb = f(b);
      if (fa >= 0) out.push(a);
      if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    return out;
  }
  const path = pts => { g.beginPath(); pts.forEach(([x, y], q) => q ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  // top: the page being turned; under: the page it uncovers; C: the corner being lifted; P: where that corner is now
  function curl(top, under, P, C) {
    const W = box.w, H = box.h;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, fc.width, fc.height);
    g.setTransform(dpr, 0, 0, dpr, box.x * dpr, box.y * dpr);
    const dx = C[0] - P[0], dy = C[1] - P[1], L = Math.hypot(dx, dy);
    if (L < 1) { g.drawImage(top, 0, 0, W, H); return; }
    const nx = dx / L, ny = dy / L, mx = (C[0] + P[0]) / 2, my = (C[1] + P[1]) / 2, k = mx * nx + my * ny;
    const rect = [[0, 0], [W, 0], [W, H], [0, H]], keep = clip(rect, ([x, y]) => k - (x * nx + y * ny)), flap = clip(rect, ([x, y]) => x * nx + y * ny - k);
    const sw = Math.min(L * .5, W * .3);
    // the page underneath, darker close to the fold
    g.save(); path(flap); g.clip(); g.drawImage(under, 0, 0, W, H);
    let gr = g.createLinearGradient(mx, my, mx + nx * sw, my + ny * sw); gr.addColorStop(0, 'rgba(30,20,50,.45)'); gr.addColorStop(1, 'rgba(30,20,50,0)');
    g.fillStyle = gr; g.fillRect(-W, -H, 3 * W, 3 * H); g.restore();
    // the part of the turning page that is still flat, with the flap's shadow falling on it
    if (keep.length > 2) {
      g.save(); path(keep); g.clip(); g.drawImage(top, 0, 0, W, H);
      gr = g.createLinearGradient(mx, my, mx - nx * sw * .5, my - ny * sw * .5); gr.addColorStop(0, 'rgba(30,20,50,.3)'); gr.addColorStop(1, 'rgba(30,20,50,0)');
      g.fillStyle = gr; g.fillRect(-W, -H, 3 * W, 3 * H); g.restore();
    }
    // the flap: the back of the paper, mirrored over the fold, with the page showing faintly through
    if (flap.length > 2) {
      g.save(); g.transform(1 - 2 * nx * nx, -2 * nx * ny, -2 * nx * ny, 1 - 2 * ny * ny, 2 * k * nx, 2 * k * ny);
      path(flap); g.fillStyle = '#fbf5e8'; g.fill(); g.strokeStyle = 'rgba(60,40,80,.18)'; g.lineWidth = 1.5; g.stroke();
      path(flap); g.clip(); g.globalAlpha = .13; g.drawImage(top, 0, 0, W, H); g.globalAlpha = 1;
      gr = g.createLinearGradient(mx, my, mx + nx * L / 2, my + ny * L / 2);
      gr.addColorStop(0, 'rgba(60,40,80,.28)'); gr.addColorStop(.18, 'rgba(255,255,255,.35)'); gr.addColorStop(.6, 'rgba(255,255,255,.05)'); gr.addColorStop(1, 'rgba(60,40,80,.14)');
      g.fillStyle = gr; g.fillRect(-W, -H, 3 * W, 3 * H); g.restore();
    }
  }
  // The corner may not leave the spine by more than the page is wide (the page is fixed at its left edge).
  function hold(P, C) { const S = [0, C[1]], d = Math.hypot(P[0] - S[0], P[1] - S[1]), W = box.w; return d > W ? [S[0] + (P[0] - S[0]) * W / d, S[1] + (P[1] - S[1]) * W / d] : P; }
  let fl = null;   // the turn in progress: { dir, top, under, C, P, from, to }
  async function begin(dir, y) {
    const n = i + dir; if (flipping || n < 0 || n >= pages.length || !done.has(i)) return null;
    let b; try { b = done.get(n) || await build(n); } catch (e) { console.error(e); return null; }
    const a = done.get(i); if (!alive || flipping || !a) return null;
    const C = [box.w, y != null && y < box.h * .45 ? 0 : box.h];
    flipping = true; Voice.stop(); talk = null;
    fl = dir > 0 ? { dir, n, top:shrink(a.still), under:shrink(b.still), C, P:C.slice(), o:b } : { dir, n, top:shrink(b.still), under:shrink(a.still), C, P:[-box.w, C[1]], o:b };
    Sound.play('flip');   // the paper sound starts as soon as the page lifts
    fc.hidden = false; book.style.visibility = 'hidden'; curl(fl.top, fl.under, fl.P, fl.C);
    return fl;
  }
  function settle(turn) {   // let go: finish the turn, or fall back
    const f = fl, A = f.P.slice(), C = f.C, goEnd = turn === (f.dir > 0), B = goEnd ? [-box.w, C[1]] : C.slice();
    const t0 = performance.now(), D = 260 + 380 * Math.hypot(B[0] - A[0], B[1] - A[1]) / (2 * box.w);
    (function step(now) {
      if (!alive) return;
      const u = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - u, 3), lift = Math.sin(Math.PI * e) * box.h * .06 * (C[1] ? -1 : 1);
      f.P = hold([A[0] + (B[0] - A[0]) * e, A[1] + (B[1] - A[1]) * e + (turn ? lift : 0)], C); curl(f.top, f.under, f.P, C);
      if (u < 1) return requestAnimationFrame(step);
      fc.hidden = true; book.style.visibility = ''; flipping = false; fl = null;
      if (turn) show(f.n, f.o);
    })(t0);
  }
  async function go1(dir) {   // arrow keys: a whole turn on its own
    if (!(await begin(dir))) return;
    if (dir < 0) { fl.P = [-box.w, fl.C[1]]; }
    settle(true);
  }

  /* ------------------------------------------------ fingers: swipe to turn, tap to play */
  let down = null;
  stage.addEventListener('pointerdown', e => {
    if (flipping || e.target.closest('button')) return;
    const r = stage.getBoundingClientRect();
    down = { id:e.pointerId, x:e.clientX, y:e.clientY, px:e.clientX - r.left - box.x, py:e.clientY - r.top - box.y, t:performance.now(), tap:e.target.closest('[data-tap]'), drag:false };
  });
  stage.addEventListener('pointermove', async e => {
    if (!down || down.id !== e.pointerId) return;
    const dx = e.clientX - down.x, r = stage.getBoundingClientRect(), fx = e.clientX - r.left - box.x, fy = e.clientY - r.top - box.y;
    if (!down.drag) {
      if (Math.abs(dx) < 14 || Math.abs(dx) < Math.abs(e.clientY - down.y)) return;
      const d = down; d.drag = 'wait'; try { stage.setPointerCapture(e.pointerId); } catch (_) {}
      if (!(await begin(dx < 0 ? 1 : -1, d.py))) { d.drag = 'no'; return; }
      if (down !== d) { settle(true); return; }   // the next page took a moment and she has already let go: finish the turn for her
      d.drag = true; d.dir = fl.dir;
    }
    if (down.drag !== true || !fl) return;
    // the corner follows the finger: the whole swipe across the page is the whole turn
    const W = box.w, x0 = down.dir > 0 ? W : -W, px = Math.max(-W, Math.min(W, x0 + (fx - down.px) * 2));
    fl.P = hold([px, fl.C[1] + (fy - down.py) * .5], fl.C);
    if (!fl.raf) fl.raf = requestAnimationFrame(() => { if (fl) { fl.raf = 0; curl(fl.top, fl.under, fl.P, fl.C); } });
    down.lastX = e.clientX; down.lastT = performance.now(); down.vx = (e.clientX - (down.prevX ?? down.x)) / Math.max(1, down.lastT - (down.prevT ?? down.t)); down.prevX = e.clientX; down.prevT = down.lastT;
  });
  const up = e => {
    if (!down || down.id !== e.pointerId) return;
    const d = down; down = null;
    if (d.drag === true && fl) { const flick = d.dir > 0 ? d.vx < -.5 : d.vx > .5; settle(flick || (d.dir > 0 ? fl.P[0] < 0 : fl.P[0] > 0)); return; }
    if (!d.drag && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 12 && d.tap) tap(d.tap);
  };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);

  /* ------------------------------------------------ what a tap does */
  const sayIt = (text, hl) => {   // Bao reads; the word he is saying lights up
    Voice.say(text, () => { if (talk === hl) { hl && hl.remove(); talk = null; } }, hl && (ci => {
      const w = hl._words.find(w => ci >= w.s && ci < w.e); if (!w) return;
      Object.assign(hl.style, { left:pc(w.x, PAGE_W), top:pc(w.y, PAGE_H), width:pc(w.w, PAGE_W), height:pc(w.h, PAGE_H) }); hl.hidden = false;
    }));
  };
  function tap(t) {
    const kind = t.dataset.tap; poke(t);
    if (kind === 'say') {
      const f = t._f, L = t.parentNode; L.querySelectorAll('.pb-word').forEach(x => x.remove());
      let hl = null;
      if (f.words && f.words.length) { hl = document.createElement('div'); hl.className = 'pb-word'; hl.hidden = true; hl._words = f.words; L.appendChild(hl); }
      talk = hl; Sound.play('chime'); setTimeout(() => sayIt(f.text, hl), 250); return;
    }
    if (kind === 'stk') { const s = t._s, nm = nameOf(s); Sound.play(s.k === 'bao' ? 'squeak' : 'pop'); if (nm) setTimeout(() => Voice.say(nm.join('! ') + '!'), 200); else Sound.play('sparkle'); return; }
    if (kind === 'bao') { Sound.play('squeak'); Voice.say(['Hee hee! That tickles!', 'Hi! I am Bao!', 'Let us turn the page!', 'Wow, what a fun day!'][Math.random() * 4 | 0]); return; }
    if (kind === 'fam') { Sound.play('boop'); return; }
    if (kind === 'badge') { Sound.play('fanfare'); return; }
    if (kind === 'photo') { Sound.play('sparkle'); return; }
    if (kind === 'go') { Sound.play('zoom'); t._kick = (t._kick || 0) + 900; }
  }

  const first = await build(i); if (!alive) return;
  show(i, first);
};
