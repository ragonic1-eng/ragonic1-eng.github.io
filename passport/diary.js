/* =========================================================== MAKE MY DIARY (Dec 2026)
   Her own Memory Book pages, built on the day's journey layout (journeyOf / drawJourney in app.js).
   Made for a 6-year-old, from research on children's touch apps (NN/g, Google "Designing for kids", Smashing):
   - three tools and Undo, each a picture AND a word, all buttons 64-84 px;
   - every action works with a plain tap as well as a drag: tap a thing, then big buttons appear next to it
     (◀ ▶ 🔍 📦 for a photo, ➖ ➕ 🔄 🗑️ for a sticker); no pinch, no double tap, no long press;
   - a big Undo that goes back as many steps as she likes; Bao says what a tool does the first time.
   📷 Photos: drag to move, drag onto the shelf to take out, tap a shelf photo to put it in.
   ⭐ Stickers: chibi pictures (Bao, our family, Taiwan things, the ones she has won) and fun emoji.
   💬 Words: speech bubbles.
   Kept in 'journey-N' with the photo order; stickers per page: { k, v, x, y, s, r } (x, y, s are parts of the page). */
const Diary = {
  ICONS: '7-eleven balloon beetle big-tree bridge bubble-tea bus butterfly camera capybara carousel chocolate cloud cowboy-hat deer duckling egg ferris-wheel flower fog forest-play fountain goat goose heart home horse hot-pot ice-cream kumquat lantern long-tunnel lunch-box milk-bottle moon mountain mrt-train passport pilot pine-tree plane present rain rainbow rice-field scarf scooter sheep slide snack-stick star strawberry suitcase sunrise taipei-101 taxi teapot teddy train umbrella vase window-seat wooden-toy'.split(' '),
  TOOLS: [['photos', '📷', 'Photos'], ['stickers', '⭐', 'Stickers'], ['words', '💬', 'Words'], ['draw', '🖍️', 'Draw'], ['undo', '↩️', 'Undo']],
  SAY: { photos: 'Drag your photos to move them!', stickers: 'Pick a sticker for your page!', words: 'Pick some words to stick on!', draw: 'Draw on your page with your finger!' },
  INK: ['#2b2340', '#e5533d', '#f28c28', '#f2b632', '#4f9a4f', '#22a9f0', '#8e5aa8', '#ff6fa5', '#ffffff'],
  /* ---- her words. The Memory Book shows a short diary line in her own voice for each photo Bao talked about, not Bao's answer.
     The line is written once by the bao-chat function (from the photo, the place and what Bao said) and kept on the photo as
     'diary'; 'diaryFor' remembers which answer it was made from, 'diaryMine' that she (or a grown-up) typed it. */
  stamp: it => it.bao ? it.bao.length + ':' + it.bao.slice(0, 16) : '',
  // 'thing' is the main thing in the photo (e.g. 'white sock'), so the book can leave out repeats; asked for once (thingV).
  needs(it) { return it.type === 'shot' && !!it.bao && (it.thingV !== 3 || (!it.diaryMine && it.diaryFor !== this.stamp(it)) || this.offPlace(it)); },
  // On the days the plan changed, a line that talks about the wrong place is written again ('diaryAt' is the place a line was written for).
  offPlace(it) {
    if (it.diaryMine || !it.diary || !Place.real(it)) return false;
    const n = Place.of(it).n;
    return it.diaryAt ? it.diaryAt !== n : !it.diary.toLowerCase().includes(n.replace(/^On the way to /, '').toLowerCase());
  },
  // the main word of the thing ('white socks' -> 'sock'): two photos with the same main word show the same kind of thing
  thingKey(it) {
    const w = String(it.thing || '').trim().split(/\s+/).pop() || '';
    return w.length < 3 ? '' : w.replace(/ies$/, 'y').replace(/(ch|sh|x|ss)es$/, '$1').replace(/([^s])s$/, '$1');
  },
  words(it) { return it.diary && !this.needs(it) ? it.diary : it.diary || this.kid(it.bao); },
  // Until the line is written (no internet yet): the first thing Bao said, without the "Ooh!" and the questions.
  kid(t) {
    const parts = (String(t || '').replace(/\([^)]*\)/g, '').match(/[^.!?]+[.!?]*/g) || []).map(x => x.trim()).filter(x => x && !/\?$/.test(x) && !/^(can you|explorer mission|let's|shall we)/i.test(x));
    let a = (parts.find(x => !/^(ooh+|wow+|hehe+|oh|hmm+|yay|what an? [^,]*)[!.]*$/i.test(x)) || parts[0] || 'I took this photo!').replace(/^((ooh+|wow+|hehe+|oh|hmm+|yay)[,!.\s]+)+/i, '');
    a = a.replace(/^I think (that's|that is|it's|it is|it might be|this is)\s+/i, 'I saw ').replace(/^(that's|that is|it's|this is)\s+/i, 'I saw ').replace(/^you (found|spotted|took a photo of)\s+/i, 'I found ');
    a = a.charAt(0).toUpperCase() + a.slice(1); if (a.length > 150) a = a.slice(0, 150).replace(/\s+\S*$/, '') + '…';
    return a;
  },
  async small(blob) {
    const img = await blobToImage(blob), k = Math.min(1, 768 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .7);
  },
  // Writes the missing lines, two at a time. Changes the given items too. Gives back how many were written.
  write(items, tick) {
    if (this._run) return this._run;
    return this._run = (async () => {
      const todo = items.filter(i => this.needs(i)); let done = 0, bad = 0, k = 0;
      if (!todo.length || !navigator.onLine) return 0;
      const room = await DB.kget('bao-room'); if (!room) return 0;
      const cfg = await Buddy.server(), idx = {};
      const one = async it => {
        const day = dayOf(it.day), ix = idx[it.day] || (idx[it.day] = Place.index(items.filter(i => i.day === it.day))), at = Place.of(it, ix).n;
        const r = await fetch(cfg.url, { method:'POST', headers:{ 'Content-Type':'application/json', apikey:cfg.key }, referrerPolicy:'no-referrer', signal:AbortSignal.timeout(45000),
          body:JSON.stringify({ roomId:room.id, roomKey:room.key, diary:{ place:at, day:day ? day.title : '', bao:it.bao }, image:await this.small(it.blob) }) });
        const data = await r.json().catch(() => ({})); if (!data.diary) throw Error('none');
        const now = (await DB.get(it.id)) || it;
        if (!now.diaryMine && (now.diaryFor !== this.stamp(now) || (now.thingV || 0) < 3 || /THING\s*:/i.test(now.diary || '') || this.offPlace(now))) { now.diary = it.diary = data.diary; now.diaryFor = it.diaryFor = this.stamp(now); now.diaryAt = it.diaryAt = at; }   // a line she typed, or one already written, stays
        now.thing = it.thing = data.thing || ''; now.thingV = it.thingV = 3; await DB.put(now); it.updated = now.updated;
      };
      const worker = async () => { while (k < todo.length && bad < 3) { const it = todo[k++]; try { await one(it); done++; bad = 0; } catch (_) { bad++; } if (tick) tick(Math.min(k, todo.length), todo.length); } };
      await Promise.all([worker(), worker()]);
      if (done) { Sync.kick(); if (typeof Merge !== 'undefined') Merge.kick(); }
      return done;
    })().catch(() => 0).finally(() => { this._run = null; });
  },
  // A tiny colour picture of a photo, for telling look-alikes apart (worked out once per photo, only when it is needed).
  sigs: new Map(),
  async sig(it) {   // each photo's little fingerprint, kept on the device so the book doesn't re-check every photo on each visit
    if (!this.kept) this.kept = DB.kget('photo-sigs').then(o => { for (const [k, v] of Object.entries(o || {})) if (!this.sigs.has(k)) this.sigs.set(k, v); }).catch(() => {});
    await this.kept;
    const k = it.id; if (!this.sigs.has(k)) {
      let g = null; try { g = await Photos.sig(it); } catch (_) {} this.sigs.set(k, g);
      clearTimeout(this.st); this.st = setTimeout(() => DB.kset('photo-sigs', Object.fromEntries([...this.sigs].filter(([, v]) => v))), 1500);
    }
    return this.sigs.get(k);
  },
  async src(s) {
    if (s.k === 'fam') { const f = (await Family.list()).find(m => m.k === s.v); return f && f.url; }
    if (s.k === 'mine') { const it = await DB.get(s.v); return it && blobURL(it); }
    return Cam.src(s, [], []);
  },
  // What she drew on a diary page: lines kept as points (0..1 of the page), so they look the same on any screen and in the PDF.
  ink(ctx, list) {
    ctx.save(); ctx.lineCap = ctx.lineJoin = 'round';
    for (const s of list) {
      const p = s.p || []; if (!p.length) continue;
      ctx.strokeStyle = s.c; ctx.lineWidth = s.w * PAGE_W; ctx.beginPath(); ctx.moveTo(p[0][0] * PAGE_W, p[0][1] * PAGE_H);
      if (p.length === 1) ctx.lineTo(p[0][0] * PAGE_W + .1, p[0][1] * PAGE_H); else for (const [x, y] of p.slice(1)) ctx.lineTo(x * PAGE_W, y * PAGE_H);
      ctx.stroke();
    }
    ctx.restore();
  },
  // Stickers onto a finished page (the Memory Book and the PDF).
  async bake(ctx, list) {
    for (const s of list) {
      const w = s.s * PAGE_W;
      ctx.save(); ctx.translate(s.x * PAGE_W, s.y * PAGE_H); ctx.rotate((s.r || 0) * Math.PI / 180);
      if (s.k === 'emo') { ctx.font = `${w * .82}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s.v, 0, w * .04); }
      else { try { const img = await loadImg(await this.src(s)), h = w * img.height / img.width; ctx.shadowColor = 'rgba(0,0,0,.2)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4; ctx.drawImage(img, -w / 2, -h / 2, w, h); } catch (_) {} }
      ctx.restore();
    }
  },
  async tabs() {
    const fam = await Family.list();
    return [['taiwan', ICON('taipei-101'), 'Taiwan'], ['bao', BAO('wave'), 'Bao'], ...(fam.length ? [['fam', fam[0].url, 'Family']] : []), ['won', ICON('star'), 'Won'], ['fun', '😄', 'Fun']];
  },
  async picks(tab, d) {
    if (tab === 'bao') return ['wave', 'cheer', 'think', 'sleepy'].map(v => ({ k:'bao', v, src:BAO(v) }));
    if (tab === 'fam') return (await Family.list()).map(m => ({ k:'fam', v:m.k, src:m.url }));
    if (tab === 'fun') return EXTRA_STICKERS.concat(Cam.EMO).map(v => ({ k:'emo', v }));
    if (tab === 'won') {
      const mine = (await Stickers.mine()).map(i => ({ k:'mine', v:i.id, src:blobURL(i) }));
      let col = { zom:[], help:[] }; try { col = await Stickers.collection(); } catch (_) {}
      return mine.concat([...col.zom, ...col.help].filter(x => x.got).map(x => ({ k:x.k, v:x.v, src:Stickers.src(x) })));
    }
    if (tab === 'say') return Cam.SAY.map(v => ({ k:'say', v, src:Cam.bubble(v) }));
    const today = d.bingo.map(([, en]) => slug(en)).filter(v => this.ICONS.includes(v));   // today's things first
    return [...new Set(today.concat(this.ICONS))].map(v => ({ k:'icon', v, src:ICON(v) }));
  },
};

routes.journey = async (n, pg) => {
  n = dayOf(n) ? n : (taipeiToday() || 1); const d = dayOf(n);
  let its, cu, jr, pi = Math.max(0, +pg || 0), page = null, sel = null, pend = null, drag = null, sdrag = null;
  let tool = (await DB.kget('diary-tool')) || 'photos', tab = (await DB.kget('diary-tab')) || 'taiwan';
  if (tool === 'draw') tool = 'photos';   // opening on Draw made the photos look dead: a tap only left a dot
  const my = rgen; let shelfMax = 48, pseq = 0, acting = false, shelfIO = null;
  const hist = [];
  const load = async () => {
    its = await DB.byDay(n); cu = (await DB.kget('journey-' + n)) || null; if (cu && cu.reset) cu = null; jr = await journeyOf(d, its, cu);
    pi = Math.min(pi, Math.max(0, jr.pages.length - 1));
    const last = Math.max(0, jr.pages.length - 1);   // stickers and drawing of a page that is gone go to the last page
    for (const f of ['stk', 'ink']) if (cu && cu[f]) for (const k of Object.keys(cu[f])) if (+k > last) { cu[f][last] = (cu[f][last] || []).concat(cu[f][k]); delete cu[f][k]; }
  };
  const stk = () => (cu && cu.stk && cu.stk[pi]) || jr.stk[pi] || [];   // Bao's starter stickers until she changes the page
  const ink = () => (cu && cu.ink && cu.ink[pi]) || [];
  let pen = (await DB.kget('diary-pen')) || { c:'#e5533d', w:.012 }, stroke = null;
  await load(); if (my !== rgen) return;   // she tapped something else while the day was loading
  app.innerHTML = `<div class="screen dy" style="--c:${d.c}">
    ${bar('Make my diary', `Day ${n} · ${d.title}`, '#/book')}
    <div class="dy-main">
      <div class="dy-tools">${Diary.TOOLS.map(([k, e, t]) => `<button class="dy-tool" data-tool="${k}"><i>${e}</i><span>${t}</span></button>`).join('')}</div>
      <div class="dy-pagecol">
        <div class="dy-stage" id="dystage"><div class="dy-paper" id="dypaper"><canvas id="jrc" width="${PAGE_W}" height="${PAGE_H}"></canvas><canvas id="jrink" class="dy-ink" width="${PAGE_W}" height="${PAGE_H}"></canvas><div class="dy-ring" id="dyring" hidden></div><i class="jr-mark" id="jrmark" hidden></i><div class="dy-layer" id="dylayer"></div></div><p class="jr-empty" id="jrempty" hidden></p></div>
        <div class="dy-nav"><button class="btn ghost" id="jrprev" aria-label="Page before">◀</button><b id="jrpg"></b><button class="btn ghost" id="jrnext" aria-label="Next page">▶</button></div>
      </div>
      <div class="dy-drawer" id="dydrawer"></div>
    </div>
  </div>`;
  const scr = $('.screen.dy'), stage = $('#dystage'), paper = $('#dypaper'), cv = $('#jrc'), layer = $('#dylayer'), ring = $('#dyring'), mark = $('#jrmark'), drawer = $('#dydrawer');
  let scrollMode = false;
  const pct = (v, of) => (v / of * 100).toFixed(3) + '%';
  const fit = () => {
    scrollMode = matchMedia('(orientation:landscape) and (max-height:500px)').matches; scr.classList.toggle('scroll', scrollMode);
    const w = stage.clientWidth, h = stage.clientHeight, pw = Math.floor(scrollMode ? w - 6 : Math.min(w, h * PAGE_W / PAGE_H));
    paper.style.width = pw + 'px'; paper.style.height = Math.floor(pw * PAGE_H / PAGE_W) + 'px'; paper.style.setProperty('--pw', pw + 'px'); placeActs();
    const t = matchMedia('(orientation:portrait) and (max-width:600px)').matches; if (t !== lastTight && lastTight !== null) paintDrawer(); lastTight = t;   // the phone was turned
  };
  let lastTight = null;

  /* ---- painting */
  const paintPage = async () => {
    if (!paper.isConnected) return;   // she has left this screen
    const seq = ++pseq, has = jr.pages.length > 0;
    paper.hidden = !has; $('#jrempty').hidden = has;
    $('#jrempty').textContent = jr.shelf.length ? 'Tap a photo in 📷 Photos to put it in your diary!' : 'No photos for this day yet. Take some with the camera! 📸';
    $('#jrpg').textContent = has ? `${pi + 1} / ${jr.pages.length}` : ''; $('#jrprev').disabled = pi <= 0; $('#jrnext').disabled = pi >= jr.pages.length - 1;
    if (!has) { page = null; layer.innerHTML = ''; return paintSel(); }
    page = { kind:'journey', d, blocks:jr.pages[pi], more:pi > 0 };
    const c = await renderPage(page); if (seq !== pseq) { c.width = c.height = 0; return; }   // a newer page is on its way
    cv.getContext('2d').drawImage(c, 0, 0); c.width = c.height = 0;
    paintInk(); await paintStk();
  };
  const stkHTML = async (s, i) => {
    const inner = s.k === 'emo' ? `<span style="font-size:calc(var(--pw) * ${(s.s * .82).toFixed(4)})">${s.v}</span>` : `<img src="${await Diary.src(s)}" alt="" draggable="false">`;
    return `<div class="dy-s" data-i="${i}" style="left:${pct(s.x, 1)};top:${pct(s.y, 1)};width:${pct(s.s, 1)};transform:translate(-50%,-50%) rotate(${s.r || 0}deg)">${inner}</div>`;
  };
  const paintInk = () => { const g = $('#jrink').getContext('2d'); g.clearRect(0, 0, PAGE_W, PAGE_H); Diary.ink(g, ink()); };
  const paintStk = async () => { layer.innerHTML = (await Promise.all(stk().map(stkHTML))).join(''); paintSel(); };
  const B = (a, e, t) => `<button data-a="${a}" aria-label="${t}"><i>${e}</i><span>${t}</span></button>`;
  function paintSel() {
    if (sel && sel.kind === 'stk' && !stk()[sel.i]) sel = null;
    const h = sel && sel.kind === 'photo' && page && page.hits.find(x => x.id === sel.id);
    if (sel && sel.kind === 'photo' && !h) sel = null;
    $$('.dy-s', layer).forEach(e => e.classList.toggle('on', !!sel && sel.kind === 'stk' && +e.dataset.i === sel.i));
    ring.hidden = !h; if (h) Object.assign(ring.style, { left:pct(h.x, PAGE_W), top:pct(h.y, PAGE_H), width:pct(h.w, PAGE_W), height:pct(h.h, PAGE_H) });
    let acts = $('#dyacts');
    if (!sel) { if (acts) acts.remove(); return; }
    if (!acts) { acts = document.createElement('div'); acts.id = 'dyacts'; acts.className = 'dy-acts'; document.body.append(acts); acts.onclick = act; }
    const big = cu && cu.big && sel.kind === 'photo' && cu.big.includes(sel.id);
    const shot = sel.kind === 'photo' && (its.find(i => i.id === sel.id) || {}).type === 'shot';
    acts.innerHTML = sel.kind === 'photo' ? B('earlier', '◀️', 'Before') + B('later', '▶️', 'After') + B('big', big ? '🔎' : '🔍', big ? 'Smaller' : 'Bigger') + (shot ? B('words', '✏️', 'My words') : '') + B('out', '📦', 'Take out')
      : B('small', '➖', 'Smaller') + B('bigger', '➕', 'Bigger') + B('turn', '🔄', 'Turn') + B('bin', '🗑️', 'Bin');
    placeActs();
  }
  function placeActs() {
    const acts = $('#dyacts'); if (!acts || !sel) return;
    const el = sel.kind === 'photo' ? ring : layer.querySelector(`[data-i="${sel.i}"]`); if (!el) return;
    const r = el.getBoundingClientRect(), a = acts.getBoundingClientRect();
    let top = r.bottom + 10; if (top + a.height > innerHeight - 8) top = r.top - a.height - 10;
    if (top < 8) top = Math.min(innerHeight - a.height - 8, Math.max(8, r.top + r.height / 2 - a.height / 2));
    acts.style.top = top + 'px'; acts.style.left = Math.min(innerWidth - a.width - 8, Math.max(8, r.left + r.width / 2 - a.width / 2)) + 'px';
  }
  const paintDrawer = async () => {
    if (!drawer.isConnected) return;
    $$('.dy-tool').forEach(b => b.classList.toggle('on', b.dataset.tool === tool)); scr.classList.toggle('inking', tool === 'draw');
    $('[data-tool="undo"]').disabled = !hist.length;
    const pickHTML = p => `<button class="dy-pick" data-k="${p.k}" data-v="${esc(p.v)}">${p.k === 'emo' ? `<span class="e">${p.v}</span>` : `<img src="${p.src}" alt="" draggable="false">`}</button>`;
    if (tool === 'photos') {
      drawer.innerHTML = `<p class="dy-tip">✋ Drag a photo to move it. Tap it for more.</p>
        <div class="dy-shelf" id="jrshelf"><b>📦 Not in my diary${jr.shelf.length ? ` (${jr.shelf.length})` : ''}</b>
        <div class="dy-grid">${jr.shelf.slice(0, shelfMax).map(i => `<button class="dy-pick jr-t" data-id="${i.id}"><img data-th="${i.id}" alt="" draggable="false"></button>`).join('') || '<small>Drag a photo here to take it out.</small>'}${jr.shelf.length > shelfMax ? `<button class="dy-pick more" id="jrmore"><i>➕</i><span>More photos</span></button>` : ''}</div></div>
        ${cu ? '<button class="btn ghost small" id="jrreset">🔄 Start this day again</button>' : ''}`;
      if (shelfIO) shelfIO.disconnect(); shelfIO = lazyThumbs(drawer, id => jr.shelf.find(i => i.id === id));
      const mo = $('#jrmore'); if (mo) mo.onclick = () => { shelfMax += 48; Sound.play('pop'); paintDrawer(); };
      const r = $('#jrreset'); if (r) r.onclick = async () => {
        if (!confirm('Put this day back the way Bao arranged it? Your stickers go too. (Undo brings it back.)')) return;
        hist.push(JSON.stringify(cu)); cu = null; await save(); await load(); sel = null; await paintPage(); paintDrawer(); toast('🔄 Back to the start');
      };
    } else if (tool === 'draw') {
      drawer.innerHTML = `<div class="dy-grid">${Diary.INK.map(c => `<button class="dy-pick dy-ink-c${c === pen.c ? ' on' : ''}" data-ink="${c}" aria-label="Colour"><i style="background:${c}"></i></button>`).join('')}
        <i class="dy-sep"></i>${[['.007', 'Thin'], ['.012', 'Medium'], ['.022', 'Thick']].map(([w, t]) => `<button class="dy-pick dy-ink-w${+w === pen.w ? ' on' : ''}" data-w="${w}" aria-label="${t}"><i style="width:${Math.round(+w * 1300)}px;height:${Math.round(+w * 1300)}px;background:${pen.c}"></i></button>`).join('')}
        <i class="dy-sep"></i><button class="dy-pick more" id="dyrub"><i>🧽</i><span>Rub out</span></button></div>`;
      $$('[data-ink]', drawer).forEach(b => b.onclick = () => { pen.c = b.dataset.ink; DB.kset('diary-pen', pen); Sound.play('pop'); paintDrawer(); });
      $$('[data-w]', drawer).forEach(b => b.onclick = () => { pen.w = +b.dataset.w; DB.kset('diary-pen', pen); Sound.play('pop'); paintDrawer(); });
      $('#dyrub').onclick = async () => {   // takes away the last line she drew on this page
        if (!ink().length) { Sound.play('boop'); return toast('Nothing drawn on this page yet!'); }
        hist.push(JSON.stringify(cu)); cu.ink[pi].pop(); await save(); paintInk(); Sound.play('boop'); paintDrawer();
      };
    } else {
      const tabs = tool === 'stickers' ? await Diary.tabs() : []; if (tool === 'stickers' && !tabs.some(t => t[0] === tab)) tab = 'taiwan';
      const picks = await Diary.picks(tool === 'words' ? 'say' : tab, d);
      const tight = matchMedia('(orientation:portrait) and (max-width:600px)').matches;   // upright phone: the sticker kinds are the first tiles of the row
      const tabBtns = tabs.map(([k, pic, t]) => `<button class="dy-pick dy-tabp${k === tab ? ' on' : ''}" data-tab="${k}">${/[./:]/.test(pic) ? `<img src="${pic}" alt="">` : `<span class="e">${pic}</span>`}<small>${t}</small></button>`).join('');
      drawer.innerHTML = (tool === 'stickers' && !tight ? `<div class="dy-tabs">${tabs.map(([k, pic, t]) => `<button class="dy-tab${k === tab ? ' on' : ''}" data-tab="${k}">${/[./:]/.test(pic) ? `<img src="${pic}" alt="">` : `<i>${pic}</i>`}<span>${t}</span></button>`).join('')}</div>` : '')
        + `<div class="dy-grid">${tool === 'stickers' && tight ? tabBtns + '<i class="dy-sep"></i>' : ''}${tool === 'words' ? '<button class="dy-pick more" id="dymine"><i>✏️</i><span>My words</span></button>' : ''}${picks.map(pickHTML).join('')
        || (tab === 'won' ? '<small>Win stickers in Zombie Guard, or make your own in Draw ✂️</small>' : '')}</div>`;
      $$('.dy-tab, .dy-tabp', drawer).forEach(b => b.onclick = () => { tab = b.dataset.tab; DB.kset('diary-tab', tab); Sound.play('pop'); paintDrawer(); });
      $$('.dy-pick[data-k]', drawer).forEach(b => b.onclick = () => addStk(b.dataset.k, b.dataset.v));
      const m = $('#dymine'); if (m) m.onclick = () => { const t = (prompt('What should the bubble say? (A grown-up can help type.)') || '').trim().slice(0, 28); if (t) addStk('say', t); };
    }
  };

  /* ---- changes (each one can be undone) */
  // Every save is dated, so the newest edit wins on the family's other device too (a cleared page is saved as a dated 'reset').
  const save = async () => { if (cu) cu.at = Date.now(); await DB.kset('journey-' + n, cu || { reset: true, at: Date.now() }); if (typeof Merge !== 'undefined') Merge.kick(); };
  const findPage = id => jr.pages.findIndex(p => p.some(b => (b.cells || []).some(c => c.it.id === id) || (b.it && b.it.id === id)));
  const editPhotos = async (fn, follow) => {
    hist.push(JSON.stringify(cu));
    if (!cu || !cu.manual) cu = { stk:{}, big:[], ...(cu || {}), manual:true, key:{}, place:{}, in:jr.order.filter(o => o.plain).map(o => o.id), out:jr.dropped.slice() };   // look-alikes Bao left out stay out
    fn(cu); await save(); await load();
    if (follow) { const k = findPage(follow); if (k >= 0) { pi = k; sel = { kind:'photo', id:follow }; } }
    await paintPage(); paintDrawer();
  };
  const editStk = async (fn, push = true) => {
    if (push) hist.push(JSON.stringify(cu));
    cu = cu || {}; cu.stk = cu.stk || {}; cu.stk[pi] = cu.stk[pi] || (jr.stk[pi] || []).map(x => ({ ...x })); fn(cu.stk[pi]);
    await save(); await paintStk(); paintDrawer();
  };
  const putNear = (id, target, after) => editPhotos(c => {
    const L = jr.order.filter(o => o.id !== id), k = L.findIndex(o => o.id === target);
    c.out = c.out.filter(x => x !== id); if (!c.in.includes(id)) c.in.push(id);
    if (k < 0) return;
    const T = L[k], a = after ? T.t : (L[k - 1] ? L[k - 1].t : T.t - 2000), b = after ? (L[k + 1] ? L[k + 1].t : T.t + 2000) : T.t;
    c.key[id] = (a + b) / 2; c.place[id] = { k:T.p.k, n:T.p.n, e:T.p.e, r:1 };
  }, id);
  const takeOut = id => editPhotos(c => { c.in = c.in.filter(x => x !== id); if (!c.out.includes(id)) c.out.push(id); delete c.key[id]; delete c.place[id]; c.big = (c.big || []).filter(x => x !== id); });
  const addStk = async (k, v) => {
    if (!page) { Sound.play('boop'); return toast('Put a photo in first, then add stickers! 📷'); }
    let i = 0;
    await editStk(L => { L.push({ k, v, x:+(.3 + Math.random() * .4).toFixed(3), y:+(.3 + Math.random() * .45).toFixed(3), s:k === 'say' ? .34 : k === 'emo' ? .13 : .2, r:Math.round(Math.random() * 16 - 8) }); i = L.length - 1; });
    sel = { kind:'stk', i }; paintSel(); Sound.play('sparkle');
    const el = layer.querySelector(`[data-i="${i}"]`); if (el) el.classList.add('pop');
    if (Hint.fresh('dy-stk-drag', 1)) Hint.show([{ at:Hint.pt(`.dy-s[data-i="${i}"]`, .5, .5), drag:Hint.pt('#dypaper', .7, .75), label:'Drag it anywhere!' }], { key:'dy-stk-drag', loops:2 });
  };
  async function act(e) {   // one press at a time: a second press waits until the page is drawn again
    if (acting) return; acting = true; try { await act1(e); } finally { acting = false; }
  }
  async function act1(e) {
    const b = e.target.closest('[data-a]'); if (!b || !sel) return; const a = b.dataset.a; Sound.play('pop');
    if (sel.kind === 'photo') {
      const id = sel.id, o = jr.order, i = o.findIndex(x => x.id === id);
      if (a === 'earlier') return i <= 0 ? toast('This is the very first photo!') : putNear(id, o[i - 1].id, false);
      if (a === 'later') return i >= o.length - 1 ? toast('This is the very last photo!') : putNear(id, o[i + 1].id, true);
      if (a === 'big') return editPhotos(c => { c.big = c.big || []; c.big = c.big.includes(id) ? c.big.filter(x => x !== id) : c.big.concat(id); }, id);
      if (a === 'out') { sel = null; Sound.play('boop'); return takeOut(id); }
      if (a === 'words') {   // her own words for this photo (a grown-up can help type); empty takes the words away
        const it = await DB.get(id); if (!it) return;
        const t = prompt('What do you want to write about this photo?', it.diary || (it.bao ? Diary.words(it) : '')); if (t === null) return;
        it.diary = t.trim().slice(0, 200); it.diaryMine = true; if (!it.diary) { delete it.diary; if (!it.bao) delete it.diaryMine; }
        await DB.put(it); if (typeof Merge !== 'undefined') Merge.kick(); await load(); const k = findPage(id); if (k >= 0) pi = k; await paintPage(); return paintDrawer();
      }
    } else {
      const i = sel.i;
      if (a === 'bin') { sel = null; Sound.play('boop'); return editStk(L => L.splice(i, 1)); }
      return editStk(L => { const s = L[i]; if (a === 'bigger') s.s = +Math.min(.75, s.s * 1.25).toFixed(4); if (a === 'small') s.s = +Math.max(.06, s.s / 1.25).toFixed(4); if (a === 'turn') s.r = ((s.r || 0) + 30) % 360; });
    }
  }

  /* ---- touch: drag photos and stickers, or just tap them */
  const toPage = (x, y) => { const r = cv.getBoundingClientRect(); return [(x - r.left) * PAGE_W / r.width, (y - r.top) * PAGE_H / r.height]; };
  const hitAt = (x, y) => page && page.hits.find(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
  const spot = (x, y) => {   // a dropped photo goes beside the nearest photo, on the side the finger is
    if (!page || !page.hits.length) return null;
    const near = page.hits.filter(h => h.id !== (drag && drag.id)).map(h => ({ h, dist:Math.hypot(Math.max(h.x - x, 0, x - h.x - h.w), Math.max(h.y - y, 0, y - h.y - h.h) * 1.6) })).sort((a, b) => a.dist - b.dist)[0];
    return near ? { id:near.h.id, after:x > near.h.x + near.h.w / 2, h:near.h } : null;
  };
  const inside = (el, x, y) => { const r = el.getBoundingClientRect(); return !el.hidden && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; };
  const overShelf = (x, y) => tool === 'photos' && inside(drawer, x, y);
  const startPhoto = (id, from, e, can) => { pend = { id, from, x:e.clientX, y:e.clientY, can }; };
  paper.onpointerdown = e => {
    if (tool === 'draw') {   // a line with her finger
      if (!page) return; e.preventDefault(); sel = null; paintSel();
      const [x, y] = toPage(e.clientX, e.clientY); stroke = { c:pen.c, w:pen.w, p:[[+(x / PAGE_W).toFixed(4), +(y / PAGE_H).toFixed(4)]] };
      Diary.ink($('#jrink').getContext('2d'), [stroke]); Hint.stop(); return;
    }
    const se = e.target.closest('.dy-s');
    if (se) { const i = +se.dataset.i, s = stk()[i]; sel = { kind:'stk', i }; paintSel(); sdrag = { i, x:e.clientX, y:e.clientY, sx:s.x, sy:s.y, moved:false }; return; }
    if (e.target === ring && sel && sel.kind === 'photo') return startPhoto(sel.id, 'page', e, true);
    const h = hitAt(...toPage(e.clientX, e.clientY));
    if (h) return startPhoto(h.id, 'page', e, !scrollMode || e.pointerType !== 'touch');   // on a page that scrolls, tap a photo first, then drag it
    if (sel) { sel = null; paintSel(); }
  };
  drawer.addEventListener('pointerdown', e => { const t = e.target.closest('.jr-t'); if (t) startPhoto(t.dataset.id, 'shelf', e, true); });
  const move = e => {
    if (stroke) {
      const [x, y] = toPage(e.clientX, e.clientY), l = stroke.p[stroke.p.length - 1];
      if (Math.hypot(x - l[0] * PAGE_W, y - l[1] * PAGE_H) < 4) return;
      Diary.ink($('#jrink').getContext('2d'), [{ c:stroke.c, w:stroke.w, p:[l, [x / PAGE_W, y / PAGE_H]] }]);
      stroke.p.push([+(x / PAGE_W).toFixed(4), +(y / PAGE_H).toFixed(4)]); return;
    }
    if (sdrag) {
      const r = paper.getBoundingClientRect(), s = stk()[sdrag.i]; if (!s) return;
      if (!sdrag.moved && Math.hypot(e.clientX - sdrag.x, e.clientY - sdrag.y) < 6) return;
      if (!sdrag.moved) { sdrag.moved = true; hist.push(JSON.stringify(cu)); const a = $('#dyacts'); if (a) a.hidden = true; Hint.stop(); }
      s.x = +Math.min(.98, Math.max(.02, sdrag.sx + (e.clientX - sdrag.x) / r.width)).toFixed(4); s.y = +Math.min(.98, Math.max(.02, sdrag.sy + (e.clientY - sdrag.y) / r.height)).toFixed(4);
      const el = layer.querySelector(`[data-i="${sdrag.i}"]`); if (el) { el.style.left = pct(s.x, 1); el.style.top = pct(s.y, 1); }
      return;
    }
    if (pend && !drag && Math.hypot(e.clientX - pend.x, e.clientY - pend.y) > 10) {
      if (!pend.can) { pend = null; return; }
      const it = its.find(i => i.id === pend.id); if (!it) { pend = null; return; }
      const g = document.createElement('img'); g.className = 'jr-ghost'; g.draggable = false; document.body.appendChild(g); thumbURL(it).then(u => g.src = u);
      drag = { ...pend, g }; pend = null; sel = null; paintSel(); Sound.play('pop'); Hint.stop();
    }
    if (!drag) return;
    drag.g.style.left = e.clientX + 'px'; drag.g.style.top = e.clientY + 'px';
    const shelfOn = overShelf(e.clientX, e.clientY); drawer.classList.toggle('over', shelfOn && drag.from === 'page');
    const s = !shelfOn && inside(paper, e.clientX, e.clientY) ? spot(...toPage(e.clientX, e.clientY)) : null;
    mark.hidden = !s;
    if (s) Object.assign(mark.style, { left:pct(s.h.x + (s.after ? s.h.w + 14 : -14) - 5, PAGE_W), top:pct(s.h.y, PAGE_H), height:pct(s.h.h, PAGE_H) });
  };
  const up = async e => {
    if (stroke) { const st = stroke; stroke = null; hist.push(JSON.stringify(cu)); cu = cu || {}; cu.ink = cu.ink || {}; (cu.ink[pi] = cu.ink[pi] || []).push(st); await save(); paintDrawer(); return; }
    if (sdrag) { const sd = sdrag; sdrag = null; if (sd.moved) { await editStk(() => {}, false); const a = $('#dyacts'); if (a) a.hidden = false; placeActs(); Sound.play('drop'); } return; }
    if (pend) {   // a tap
      const p = pend; pend = null; Hint.stop();
      if (p.from === 'shelf') { const last = page && page.hits[page.hits.length - 1]; Sound.play('sparkle'); return putNear(p.id, last ? last.id : null, true); }
      sel = sel && sel.kind === 'photo' && sel.id === p.id ? null : { kind:'photo', id:p.id }; Sound.play('pop'); return paintSel();
    }
    if (!drag) return;
    const dg = drag, x = e.clientX, y = e.clientY; drag = null; dg.g.remove(); mark.hidden = true; drawer.classList.remove('over');
    if (dg.from === 'page' && overShelf(x, y)) { Sound.play('boop'); return takeOut(dg.id); }
    if (inside(paper, x, y)) { const s = spot(...toPage(x, y)); Sound.play('drop'); return putNear(dg.id, s ? s.id : null, s ? s.after : true); }
    if (dg.from === 'shelf' && paper.hidden && inside(stage, x, y)) putNear(dg.id, null, true);   // the very first photo of an empty day
  };
  const cancel = () => { if (stroke) { stroke = null; paintInk(); } pend = null; if (drag) { drag.g.remove(); drag = null; } if (sdrag) { sdrag = null; paintStk(); } mark.hidden = true; drawer.classList.remove('over'); };
  const noScroll = e => { if (drag || stroke || (sdrag && sdrag.moved)) e.preventDefault(); };
  document.addEventListener('pointermove', move); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', cancel);
  document.addEventListener('touchmove', noScroll, { passive:false });
  stage.addEventListener('scroll', placeActs, { passive:true });

  /* ---- buttons */
  $$('.dy-tool').forEach(b => b.onclick = async () => {
    const t = b.dataset.tool; Sound.play('pop');
    if (t === 'undo') {
      if (!hist.length) return;
      cu = JSON.parse(hist.pop()); await save(); await load(); sel = null; await paintPage(); paintDrawer(); Sound.play('boop'); return toast('↩️ Undone');
    }
    tool = t; DB.kset('diary-tool', t); sel = null; paintSel(); await paintDrawer();
    if (Hint.fresh('dy-say-' + t, 1)) Voice.say(Diary.SAY[t]);
    if (t !== 'photos' && Hint.fresh('dy-pick', 1)) Hint.show([{ at:'.dy-grid .dy-pick[data-k]', label:'Tap one!' }], { key:'dy-pick', loops:2 });
  });
  $('#jrprev').onclick = () => { if (pi > 0) { pi--; sel = null; Sound.play('pop'); paintPage(); } };
  $('#jrnext').onclick = () => { if (pi < jr.pages.length - 1) { pi++; sel = null; Sound.play('pop'); paintPage(); } };
  const ro = new ResizeObserver(fit); ro.observe(stage); fit();
  cleanup = () => {
    pseq++; cancel(); ro.disconnect(); if (shelfIO) shelfIO.disconnect(); const a = $('#dyacts'); if (a) a.remove();
    document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', cancel); document.removeEventListener('touchmove', noScroll);
  };
  await paintPage(); await paintDrawer(); if (my !== rgen) return;
  Diary.write(its).then(async k => { if (k && $('#dypaper') === paper && !drag && !sdrag && !stroke) { await load(); await paintPage(); } });   // her diary words, once they are written
  if (tool === 'photos' && page && page.hits.length > 1 && Hint.fresh('journey-drag', 2)) {
    const f = h => Hint.pt('#jrc', (h.x + h.w / 2) / PAGE_W, (h.y + h.h / 2) / PAGE_H);
    Hint.show([{ at:f(page.hits[0]), drag:f(page.hits[1]), label:'Drag a photo to move it' }, { at:'[data-tool="stickers"]', label:'Add stickers!' }], { key:'journey-drag' });
  }
};
