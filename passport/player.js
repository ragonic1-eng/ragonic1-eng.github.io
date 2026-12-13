/* =========================================================== PLAY MY BOOK
   The Memory Book as an animated picture book. Pages turn with a papery sound; her stickers pop on and then wiggle, bob or
   dance; Bao waves and hops on the chapter pages; the day's picture drifts slowly closer; sparkles twinkle and petals fall;
   and the calm lullaby plays while she reads (the 🎵 and 🔔 buttons switch music and sounds off).
   Swipe, tap the arrows, tap the left or right side of the page, or use the arrow keys. Nothing here changes her book. */
routes.play = async (start) => {
  const pages = await bookPages();
  let i = Math.max(0, Math.min(pages.length - 1, start || 0)), busy = false, alive = true, cur = null;
  app.innerHTML = `<div class="pb">
    <div class="pb-top"><button class="pb-x" data-go="#/book" aria-label="Close the book">✖</button><b>My Taiwan Adventure</b>${Sound.buttons()}</div>
    <div class="pb-stage" id="pbs"><div class="pb-book" id="pbb"></div></div>
    <div class="pb-nav"><button class="pb-arrow" id="pbp" aria-label="Back a page">◀</button><span id="pbn"></span><button class="pb-arrow" id="pbx" aria-label="Next page">▶</button></div>
  </div>`;
  Sound.paintAll(app); Sound.unlock();
  const book = $('#pbb'), stage = $('#pbs'), cache = new Map();
  const fit = () => { const k = Math.min(stage.clientWidth / PAGE_W, stage.clientHeight / PAGE_H); book.style.width = PAGE_W * k + 'px'; book.style.height = PAGE_H * k + 'px'; };
  const key = e => { if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1); };
  fit(); addEventListener('resize', fit); addEventListener('keydown', key);
  cleanup = () => { alive = false; removeEventListener('resize', fit); removeEventListener('keydown', key); };

  const MOVES = ['wig', 'bob', 'beat', 'sway', 'jelly', 'spin'];
  const pc = (v, of) => (v / of * 100).toFixed(3) + '%';
  function sprinkle(L, list, n, cls, [x0, y0, x1, y1]) {   // little twinkling or drifting things over the page
    for (let q = 0; q < n; q++) {
      const e = document.createElement('span'); e.className = 'pb-sp ' + cls; e.textContent = list[q % list.length];
      e.style.cssText = `left:${x0 + Math.random() * (x1 - x0)}%;top:${y0 + Math.random() * (y1 - y0)}%;animation-delay:${(Math.random() * (cls === 'twk' ? 3 : 9)).toFixed(2)}s;font-size:${(3 + Math.random() * 3).toFixed(1)}cqw`;
      L.appendChild(e);
    }
  }
  function build(n) {
    if (!cache.has(n)) cache.set(n, (async () => {
      const p = { ...pages[n], fx:[] }, c = await renderPage(p), el = document.createElement('div'), L = document.createElement('div');
      el.className = 'pb-page'; c.className = 'pb-canvas'; L.className = 'pb-fx'; el.append(c, L);
      for (const f of p.fx) {   // Bao, the family and the day's picture, moving
        const b = document.createElement('div'), im = new Image(); im.src = f.src; im.alt = '';
        b.className = 'pb-pic ' + f.a; b.appendChild(im);
        b.style.cssText = `left:${pc(f.x, PAGE_W)};top:${pc(f.y, PAGE_H)};width:${pc(f.w, PAGE_W)};height:${pc(f.h, PAGE_H)};transform:rotate(${f.r}rad);transform-origin:${f.o}`;
        L.appendChild(b);
      }
      let k = 0;
      for (const s of (p.kind === 'journey' && p.stk) || []) {   // her stickers (and Bao's starter ones): pop on, then dance
        const b = document.createElement('div'), pop = document.createElement('div'), mv = document.createElement('div');
        b.className = 'pb-stk'; pop.className = 'pop'; mv.className = 'mv ' + MOVES[(k * 7 + n) % MOVES.length];
        b.style.cssText = `left:${(s.x * 100).toFixed(2)}%;top:${(s.y * 100).toFixed(2)}%;width:${(s.s * 100).toFixed(2)}%;transform:translate(-50%,-50%) rotate(${s.r || 0}deg)`;
        pop.style.animationDelay = (.45 + k * .22).toFixed(2) + 's'; mv.style.animationDelay = ((k * .37) % 1.4).toFixed(2) + 's';
        if (s.k === 'emo') { const t = document.createElement('span'); t.textContent = s.v; t.style.fontSize = (s.s * 82).toFixed(2) + 'cqw'; mv.appendChild(t); }
        else { const im = new Image(); im.alt = ''; try { im.src = await Diary.src(s); } catch (_) {} mv.appendChild(im); }
        pop.appendChild(mv); b.appendChild(pop); L.appendChild(b); k++;
      }
      el.dataset.stk = k;
      if (p.kind === 'cover') { sprinkle(L, ['✨', '⭐', '💫'], 10, 'twk', [5, 2, 95, 52]); sprinkle(L, ['🎈', '💖', '🎈'], 4, 'rise', [6, 70, 94, 92]); }
      if (p.kind === 'divider') { sprinkle(L, ['✨', '⭐'], 8, 'twk', [8, 9, 92, 52]); sprinkle(L, [p.d.emoji, '🌸', '🍃', '💖'], 6, 'fall', [4, 0, 96, 1]); }
      if (p.kind === 'end') sprinkle(L, ['🎉', '⭐', '💖', '🌈', '🎈', '🇹🇼'], 14, 'fall', [3, 0, 97, 1]);
      if (p.kind === 'journey' || p.kind === 'drawing' || p.kind === 'drawings') sprinkle(L, ['✨'], 3, 'twk', [6, 3, 94, 14]);
      const sh = document.createElement('div'); sh.className = 'pb-shade'; el.appendChild(sh);
      return el;
    })());
    for (const k of cache.keys()) if (Math.abs(k - n) > 3) cache.delete(k);   // keep only the pages near her
    return cache.get(n);
  }
  function arrive(el, n) {
    el.classList.add('in'); $('#pbn').textContent = `${n + 1} / ${pages.length}`;
    $('#pbp').disabled = n === 0; $('#pbx').disabled = n === pages.length - 1;
    for (let k = 0; k < Math.min(4, +el.dataset.stk || 0); k++) setTimeout(() => alive && cur === el && Sound.play('pop'), 450 + k * 220);
    if (pages[n].kind === 'end') setTimeout(() => { if (alive && cur === el) { confetti(['🎉', '⭐', '💖', '🇹🇼']); Sound.play('cheer'); } }, 700);
    build(n + 1); if (n) build(n - 1);   // get the next pages ready
  }
  async function turn(dir) {
    const n = i + dir; if (busy || n < 0 || n >= pages.length) return;
    busy = true;
    try {
      const el = await build(n); if (!alive) return;
      el.classList.remove('in'); el.style.transform = '';
      const old = cur, T = 'perspective(2600px) rotateY(', E = { duration:850, easing:'cubic-bezier(.45,.05,.3,1)' };
      Sound.play('flip');
      if (dir > 0) {   // the page lifts from the right and turns over to the left, showing the next one under it
        book.insertBefore(el, old);
        const sh = el.querySelector('.pb-shade'); sh.animate([{ opacity:.55 }, { opacity:0 }], E);
        await old.animate([{ transform:T + '0deg)' }, { transform:T + '-180deg)' }], E).finished;
      } else {         // turning back: the earlier page comes over from the left on top
        book.appendChild(el); old.querySelector('.pb-shade').animate([{ opacity:0 }, { opacity:.55 }], E);
        await el.animate([{ transform:T + '-180deg)' }, { transform:T + '0deg)' }], E).finished;
      }
      if (!alive) return;
      old.remove(); old.classList.remove('in'); cur = el; i = n; arrive(el, n);
    } finally { busy = false; }
  }
  $('#pbx').onclick = () => turn(1); $('#pbp').onclick = () => turn(-1);
  let sx = null, sy = 0;   // swipe, or tap the left / right side of the page
  stage.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; });
  stage.addEventListener('pointerup', e => {
    if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) return turn(dx < 0 ? 1 : -1);
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) { const r = book.getBoundingClientRect(); if (e.clientX > r.left + r.width * .62) turn(1); else if (e.clientX < r.left + r.width * .38) turn(-1); }
  });
  const first = await build(i); if (!alive) return;
  book.appendChild(first); cur = first; requestAnimationFrame(() => arrive(first, i));
};
