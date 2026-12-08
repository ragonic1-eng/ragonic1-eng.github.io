/* =========================================================== FUN CAMERA (Dec 2026)
   A real camera for Arielle. During the day she just takes photos (each one is kept at once as a 'shot', no
   editing in the way). At the end of the day, 🖼️ My photos (#/photos/N) lets her choose which ones to decorate
   for her book (frames + stickers, opened here as #/camera/N/shot-…) or to turn into a passport stamp.
   Stickers: our family chibis (kept on this iPad only), Bao, the Zombie Guard zombies and helpers, and fun pictures.
   One finger drags a sticker, two fingers make it bigger and turn it; big buttons do the same for small hands.
   "Keep it!" bakes the photo and stickers into one picture, saved as a 'snap' for that day, so it goes into the PDF book. */
const Cam = {
  src(s, fam, mine = []) {   // the picture for one sticker
    if (s.k === 'fam') return (fam.find(m => m.k === s.v) || {}).url;
    if (s.k === 'mine') { const it = mine.find(i => i.id === s.v); return it && blobURL(it); }
    if (s.k === 'bao') return BAO(s.v);
    if (s.k === 'zom') return `art/zombies/${s.v}.webp`;
    if (s.k === 'icon') return ICON(s.v);
    return null;
  },
  day() { const t = taipeiToday(); if (t) return t; return taipeiDate() < DAYS[0].date ? 1 : DAYS.length; },
};

routes.camera = async (n, id) => {
  n = dayOf(n) ? n : Cam.day();
  let edit = id ? await DB.get(id) : null;   // #/camera/N/shot-… decorates a photo; #/camera/N/snap-… changes a decorated one (its plain photo, frame and stickers are saved with it)
  if (id && (!edit || (edit.type !== 'snap' && edit.type !== 'shot'))) return go(`#/day/${n}`);
  let from = null;   // the plain photo being decorated
  if (edit && edit.type === 'shot') { from = edit; const done = from.snapId && await DB.get(from.snapId); edit = done || { type: 'new', blob: from.blob }; }
  const shoot = !edit, back = from || (edit && edit.from) ? `#/photos/${n}` : `#/day/${n}`;
  const d = dayOf(n);
  const fam = await Family.list();
  const mine = await Stickers.mine(), col = await Stickers.collection(), neu = await Stickers.fresh(col);
  const won = list => list.filter(x => x.got).concat(list.filter(x => !x.got));   // the ones she has first, then the ones to win
  await Frames.ready();
  const name = (await DB.kget('name')) || KID;
  const CAPS = ['', `Day ${n} · ${d.title}`, ...d.places, 'Taiwan 2026 台灣', `${name}'s Taiwan trip`, 'Best day ever! ⭐'];   // what a frame can say
  let frame = shoot ? { id: 'none', c: 0, cap: 1 } : edit.raw ? { ...edit.frame } : (await DB.kget('cam-frame')) || { id: 'none', c: 0, cap: 1 };
  const keepFrame = () => DB.kset('cam-frame', frame);   // the next photo she decorates starts with the frame she last chose
  if (frame.cap >= CAPS.length) frame.cap = 1;
  const TABS = [
    ['frame', Frames.thumb('polaroid', 1), 'Frames'],
    ['mine', mine[0] ? blobURL(mine[0]) : ICON('flower'), 'Mine'],
    ['fam', fam[0] ? fam[0].url : ICON('home'), 'Family'],
    ['bao', BAO('wave'), 'Bao'],
    ['zom', 'art/zombies/zombie.webp', 'Zombies'],
    ['help', ICON('lantern'), 'Helpers'],
    ['fun', ICON('star'), 'Fun'],
  ];
  let tab = (await DB.kget('cam-tab')) || (fam.length ? 'fam' : 'bao');
  let stk = (edit && edit.raw ? (edit.stk || []).map(x => ({ ...x })) : []).filter(s => (s.k !== 'fam' || fam.some(m => m.k === s.v)) && (s.k !== 'mine' || mine.some(i => i.id === s.v)));   // stickers stay put between photos, so she can take a few in a row
  let sel = -1, mode = 'live', facing = (await DB.kget('cam-facing')) || 'environment', stream = null, shot = null, busy = false;
  const dayShots = (await DB.byDay(n)).filter(i => i.type === 'shot');
  let shots = dayShots.length;

  app.innerHTML = `<div class="screen cam" style="--c:${d.c}">
    <div class="cam-top"><button class="back" data-go="${back}" aria-label="Back">⬅️</button><b>${shoot ? '📸 Camera' : '✨ Decorate my photo'}</b><span class="cam-day">Day ${n} · ${esc(d.title)}</span></div>
    <div class="cam-main">
      <div class="cam-left"><div class="cam-box" id="cbox"><div class="cam-stage" id="stage">
        <video id="vid" playsinline muted autoplay></video><canvas id="shot" hidden></canvas><canvas id="fcv" class="cam-frame"></canvas>
        <div class="cam-msg" id="msg" hidden></div>
        <div class="cam-layer" id="layer"></div>
        <div class="cam-flash" id="flash"></div>
      </div></div>
      <div class="cam-tools" id="ctools"></div></div>
      <div class="cam-side">
        ${shoot ? '<p class="cam-tip big">Take as many photos as you like! 📸<br>Tonight, decorate them in 🖼️ My photos.</p>' : ''}
        <div class="cam-tabs"${shoot ? ' hidden' : ''}>${TABS.map(([k, pic, t]) => `<button class="cam-tab" data-tab="${k}"><img src="${pic}" alt=""><span>${t}</span></button>`).join('')}</div>
        <div class="cam-row" id="crow"${shoot ? ' hidden' : ''}></div>
        <div class="cam-ctrl" id="ctrl"></div>
      </div>
    </div></div>`;
  const stage = $('#stage'), box = $('#cbox'), vid = $('#vid'), shotC = $('#shot'), layer = $('#layer'), msg = $('#msg');

  /* ---------- the picture area always keeps the photo's own shape, so what she sees is exactly what is saved */
  const size = () => mode === 'live' ? [vid.videoWidth || 3, vid.videoHeight || 4] : [shotC.width, shotC.height];
  const fit = () => {
    const [w, h] = size(), r = box.getBoundingClientRect(), k = Math.min(r.width / w, r.height / h);
    stage.style.width = Math.floor(w * k) + 'px'; stage.style.height = Math.floor(h * k) + 'px';
    paintFrame(); paintStk();
  };
  const ro = new ResizeObserver(fit); ro.observe(box);
  vid.addEventListener('resize', fit); vid.addEventListener('loadedmetadata', fit);

  /* ---------- camera on / off */
  const stop = () => { if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; };
  const start = async () => {
    stop(); mode = 'live'; shot = null; shotC.hidden = true; vid.hidden = false; msg.hidden = true;
    vid.classList.toggle('mirror', facing === 'user');
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1440 } }, audio: false });
      if (!document.body.contains(vid)) return stop();   // she left the screen while the camera was waking up
      vid.srcObject = stream; await vid.play().catch(() => {});
    } catch (e) {
      vid.hidden = true; msg.hidden = false;
      msg.innerHTML = `<span>😴</span><b>The camera is asleep.</b><small>Press the big red button to take a photo, or 🖼️ to pick one.</small>`;
    }
    paintCtrl(); fit();
  };

  /* ---------- the photo frame (drawn at screen sharpness; drawn again at full size when the photo is saved) */
  const paintFrame = () => {
    const cv = $('#fcv'), dpr = Math.min(2, devicePixelRatio || 1), w = stage.clientWidth, h = stage.clientHeight; if (!w) return;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
    Frames.draw(g, cv.width, cv.height, frame, CAPS[frame.cap]);
  };
  const setFrame = (id, again) => {
    if (again && id !== 'none') { frame.c = (frame.c || 0) + 1; Sound.play('sparkle'); }   // tap the chosen frame again: new colours
    else { frame.id = id; frame.c = 0; Sound.play('pop'); if (id !== 'none') Voice.say(Frames.byId(id).name + '!'); }
    keepFrame(); paintFrame(); paintRow();
    if (id !== 'none' && !again && Hint.fresh('cam-frame-col', 2)) Hint.show([{ at: '.cam-pick.fsel', label: 'Tap again for new colours!' }], { key: 'cam-fcol', wait: 700, loops: 2 });
  };

  /* ---------- stickers on the picture */
  const paintStk = () => {
    const W = stage.clientWidth;
    layer.innerHTML = stk.map((s, i) => {
      const src = Cam.src(s, fam, mine);
      const inner = s.k === 'emo' ? `<span class="e" style="font-size:${s.s * W * .82}px">${s.v}</span>` : src ? `<img src="${src}" alt="" draggable="false">` : '';
      return `<div class="cs${i === sel ? ' sel' : ''}" data-i="${i}" style="left:${s.x * 100}%;top:${s.y * 100}%;width:${s.s * 100}%;transform:translate(-50%,-50%) rotate(${s.r}deg) scaleX(${s.f ? -1 : 1})">${inner}</div>`;
    }).join('');
    paintTools();
  };
  const paintTools = () => {
    if (shoot) return $('#ctools').innerHTML = '';
    $('#ctools').innerHTML = sel >= 0 ? `
      <button class="tool" data-t="small">➖<small>Smaller</small></button><button class="tool" data-t="big">➕<small>Bigger</small></button>
      <button class="tool" data-t="left">↺<small>Turn</small></button><button class="tool" data-t="right">↻<small>Turn</small></button>
      <button class="tool" data-t="flip">↔️<small>Flip</small></button><button class="tool" data-t="del">🗑️<small>Remove</small></button>`
      : `<p class="cam-tip">${stk.length ? 'Drag a sticker to move it. Two fingers make it bigger!' : 'Tap a sticker to put it in your photo!'}</p>`;
    $$('[data-t]').forEach(b => b.onclick = () => tweak(b.dataset.t));
  };
  const keep = () => {};   // stickers belong to the photo being decorated
  const tweak = t => {
    const s = stk[sel]; if (!s) return;
    if (t === 'small') s.s = Math.max(.06, s.s * .85);
    if (t === 'big') s.s = Math.min(1.2, s.s * 1.18);
    if (t === 'left') s.r -= 15; if (t === 'right') s.r += 15;
    if (t === 'flip') s.f = !s.f;
    if (t === 'del') { stk.splice(sel, 1); sel = -1; Sound.play('boop'); } else Sound.play('pop');
    keep(); paintStk();
  };
  const add = (k, v) => {
    const big = k === 'fam' || k === 'zom' || k === 'bao' || k === 'mine';   // people and zombies start big enough to stand in the photo
    stk.push({ k, v, x: .3 + Math.random() * .4, y: big ? .62 : .3 + Math.random() * .3, s: big ? .32 : .18, r: big ? 0 : Math.round(Math.random() * 20 - 10), f: false });
    sel = stk.length - 1; Sound.play('pop'); keep(); paintStk();
    if (Hint.fresh('cam-move', 2)) Hint.show([{ at: '.cs.sel', drag: Hint.pt('#stage', .78, .7), label: 'Drag it where you like!' }], { key: 'cam-move', wait: 400 });
  };

  /* ---------- the sticker box */
  const paintRow = () => {
    $$('.cam-tab').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    const row = $('#crow');
    if (tab === 'fam') row.innerHTML = fam.length ? fam.map(m => `<button class="cam-pick" data-k="fam" data-v="${m.k}"><img src="${m.url}" alt=""><span>${esc(m.label)}</span></button>`).join('')
      : `<p class="cam-tip">Ask a grown-up to add our family pictures (⚙️ Grown-ups → Our family).</p>`;
    if (tab === 'bao') row.innerHTML = ['wave', 'cheer', 'think', 'sleepy'].map(p => `<button class="cam-pick" data-k="bao" data-v="${p}"><img src="${BAO(p)}" alt=""></button>`).join('');
    if (tab === 'frame') row.innerHTML = `<button class="cam-pick more words" id="fwords"><span class="e">🏷️</span><span>Words</span></button>`
      + `<button class="cam-pick ${frame.id === 'none' ? 'fsel' : ''}" data-frame="none"><span class="e">🚫</span><span>No frame</span></button>`
      + Frames.list.map(f => `<button class="cam-pick frm ${frame.id === f.id ? 'fsel' : ''}" data-frame="${f.id}"><img src="${Frames.thumb(f.id, frame.id === f.id ? frame.c % f.cols.length : 0)}" alt="">${frame.id === f.id && f.cols.length > 1 ? '<i class="pal">🎨</i>' : ''}</button>`).join('');
    if (tab === 'mine') row.innerHTML = mine.map(i => `<button class="cam-pick" data-k="mine" data-v="${i.id}"><img src="${blobURL(i)}" alt=""></button>`).join('')
      + `<button class="cam-pick more" data-go="#/draw/${n}/new"><span class="e">🖍️</span><span>Draw one!</span></button>`;
    const pickHTML = x => `<button class="cam-pick ${x.got ? '' : 'locked'} ${neu.has(Stickers.id(x)) ? 'new' : ''}" data-k="${x.k}" data-v="${x.v}" data-how="${x.got ? '' : esc(x.how)}"><img src="${Stickers.src(x)}" alt="">${x.got ? '' : '<i>🔒</i>'}</button>`;
    if (tab === 'zom') row.innerHTML = won(col.zom).map(pickHTML).join('');
    if (tab === 'help') row.innerHTML = won(col.help).map(pickHTML).join('');
    if (tab === 'fun') row.innerHTML = col.fun.filter(x => x.got).map(pickHTML).join('')
      + EXTRA_STICKERS.map(e => `<button class="cam-pick emo" data-k="emo" data-v="${e}">${e}</button>`).join('') + col.fun.filter(x => !x.got).map(pickHTML).join('');
    if (tab !== 'fam' && tab !== 'bao') row.innerHTML += `<button class="cam-pick more" data-go="#/stickers"><span class="e">📒</span><span>Sticker Book</span></button>`;
    if (tab !== 'frame') row.scrollLeft = 0;
    $$('[data-frame]', row).forEach(b => b.onclick = () => setFrame(b.dataset.frame, b.classList.contains('fsel')));
    const fw = $('#fwords'); if (fw) fw.onclick = () => {   // what the frame says: tap to go to the next words, Bao reads them out
      frame.cap = (frame.cap + 1) % CAPS.length; keepFrame(); paintFrame(); Sound.play('pop');
      const t = CAPS[frame.cap]; toast(t ? '🏷️ ' + t : '🏷️ No words', 1600); if (t) Voice.say(noEmoji(t));
    };
    $$('.cam-pick:not(.more):not([data-frame])', row).forEach(b => b.onclick = () => b.classList.contains('locked') ? Stickers.locked(b, b.dataset.how) : add(b.dataset.k, b.dataset.v));
  };
  $$('.cam-tab').forEach(b => b.onclick = () => { tab = b.dataset.tab; DB.kset('cam-tab', tab); Sound.play('pop'); paintRow(); });

  /* ---------- the big buttons */
  const paintCtrl = () => {
    const thumb = `<button class="cam-thumb" id="cthumb" aria-label="My photos"${lastShot ? ` style="background-image:url(${lastShot})"` : ' hidden'}>${shots ? `<b>${shots}</b>` : ''}</button>`;
    $('#ctrl').innerHTML = shoot
      ? `${thumb}<button class="cam-side-btn" id="cpick" aria-label="Add photos from the iPad">🖼️<small>Add</small></button>
         <button class="cam-shutter" id="csnap" aria-label="Take the photo"><i></i></button>
         <button class="cam-side-btn" id="cflip" aria-label="Turn the camera around"${stream ? '' : ' hidden'}>🔄<small>Turn</small></button>`
      : `<button class="btn ghost" data-go="${back}">↩️ No change</button><button class="btn teal" id="ckeep">✅ Keep it!</button>`;
    const on = (id, fn) => { const b = $('#' + id); if (b) b.onclick = fn; };
    on('csnap', snap); on('cflip', flip); on('ckeep', save);
    on('cpick', () => pickFile('#pick-input'));
    on('cthumb', () => go(`#/photos/${n}`));
  };
  let lastShot = dayShots.length ? blobURL(dayShots[dayShots.length - 1]) : null;
  const keepShot = async (src, w, h, mirror) => {   // keep the photo straight away; decorating comes later
    const k = Math.min(1, 2400 / Math.max(w, h)), c = document.createElement('canvas');
    c.width = Math.round(w * k); c.height = Math.round(h * k);
    const g = c.getContext('2d'); if (mirror) { g.translate(c.width, 0); g.scale(-1, 1); }
    g.drawImage(src, 0, 0, c.width, c.height);
    const blob = await canvasToBlob(c, 'image/jpeg', .88);
    const it = await saveItem({ id: 'shot-' + uid(), day: n, type: 'shot', blob, w: c.width, h: c.height, name: `photo-${Date.now()}.jpg` });
    lastShot = blobURL(it); shots++;
    if (!document.body.contains(stage)) return;
    paintCtrl(); const t = $('#cthumb'); if (t) { t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop'); }
    if (shots === 1 || Hint.fresh('cam-later', 1)) Voice.say(pick(['Snap! Take as many as you like.', 'Got it! Tonight we can decorate your photos.']));
  };

  const flip = async () => { facing = facing === 'user' ? 'environment' : 'user'; DB.kset('cam-facing', facing); Sound.play('bloop'); await start(); };
  const freeze = (src, w, h, mirror) => {   // put a still picture under the stickers
    const k = Math.min(1, 2400 / Math.max(w, h));
    shotC.width = Math.round(w * k); shotC.height = Math.round(h * k);
    const g = shotC.getContext('2d');
    if (mirror) { g.translate(shotC.width, 0); g.scale(-1, 1); }
    g.drawImage(src, 0, 0, shotC.width, shotC.height);
    shot = shotC; mode = 'shot'; shotC.hidden = false; vid.hidden = true; msg.hidden = true;
    stop(); paintCtrl(); fit();
  };
  function snap() {
    if (!stream || !vid.videoWidth) return pickFile('#cam-input');   // no live camera: the big button opens the iPad's own camera
    const f = $('#flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
    Sound.play('drop');
    keepShot(vid, vid.videoWidth, vid.videoHeight, facing === 'user');
  }
  const pickFile = sel => {
    const inp = $(sel); inp.value = '';
    inp.multiple = sel === '#pick-input';
    inp.onchange = async () => {   // photos from the iPad join today's photos too
      const files = [...(inp.files || [])]; inp.multiple = false;
      for (const file of files) { try { const img = await blobToImage(file); await keepShot(img, img.naturalWidth || img.width, img.naturalHeight || img.height, false); } catch (_) {} }
      if (files.length) { Sound.play('drop'); toast(`📸 ${files.length > 1 ? files.length + ' photos' : 'Photo'} added to My photos`, 2000); }
    };
    inp.click();
  };

  /* ---------- bake photo + stickers into one picture for the memory book */
  async function save() {
    if (busy || !shot) return; busy = true; $('#ckeep').disabled = true;
    const W = shot.width, H = shot.height, out = document.createElement('canvas'); out.width = W; out.height = H;
    const g = out.getContext('2d'); g.drawImage(shot, 0, 0);
    Frames.draw(g, W, H, frame, CAPS[frame.cap]);   // the frame goes under the stickers, so stickers can sit on the frame
    for (const s of stk) {
      const w = s.s * W;
      g.save(); g.translate(s.x * W, s.y * H); g.rotate(s.r * Math.PI / 180); if (s.f) g.scale(-1, 1);
      if (s.k === 'emo') { g.font = `${w * .82}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s.v, 0, 0); }
      else { try { const img = await loadImg(Cam.src(s, fam, mine)), h = w * img.height / img.width; g.drawImage(img, -w / 2, -h / 2, w, h); } catch (_) {} }
      g.restore();
    }
    const blob = await canvasToBlob(out, 'image/jpeg', .88), raw = await canvasToBlob(shot, 'image/jpeg', .9);
    const looks = { frame: { ...frame }, stk: stk.map(x => ({ ...x })) };   // kept with the photo so she can change it later
    if (edit.type === 'snap') {
      Object.assign(edit, { blob, raw, w: W, h: H }, looks); await saveItem(edit);
      confetti(['✏️', '⭐', d.emoji, '💖']); toast('Changed! ✏️', 2200); Voice.say('Ooh, even better!');
    } else {
      const item = await saveItem({ id: 'snap-' + uid(), day: n, type: 'snap', blob, raw, w: W, h: H, from: from.id, name: `fun-photo-${Date.now()}.jpg`, ...looks });
      from.snapId = item.id; await DB.put(from);
      confetti(['📸', '⭐', d.emoji, '💖']); toast('Saved in your Memory Book! 📖', 2600);
      Voice.say(pick(['What a great photo!', 'Ooh, I love it!', 'That one goes in your book!']));
    }
    setTimeout(() => go(back), 900);
  }

  /* ---------- touch: one finger drags, two fingers grow and turn the chosen sticker */
  const pts = new Map(); let drag = null, pinch = null;
  const grab = e => { try { stage.setPointerCapture(e.pointerId); } catch (_) {} };
  const rel = e => { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  stage.addEventListener('pointerdown', e => {
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    const el = e.target.closest('.cs');
    if (pts.size === 1) {
      if (!el) { if (sel >= 0) { sel = -1; paintStk(); } return; }
      e.preventDefault(); grab(e);
      if (sel !== +el.dataset.i) { sel = +el.dataset.i; paintStk(); }
      const s = stk[sel], [x, y] = rel(e); drag = { id: e.pointerId, dx: x - s.x, dy: y - s.y };
    } else if (pts.size === 2 && sel >= 0) {
      grab(e);
      const [a, b] = [...pts.values()], s = stk[sel];
      pinch = { d: Math.hypot(b[0] - a[0], b[1] - a[1]), a: Math.atan2(b[1] - a[1], b[0] - a[0]), s: s.s, r: s.r }; drag = null;
    }
  });
  stage.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    const s = stk[sel]; if (!s) return;
    if (pinch && pts.size >= 2) {
      const [a, b] = [...pts.values()];
      s.s = Math.min(1.2, Math.max(.06, pinch.s * Math.hypot(b[0] - a[0], b[1] - a[1]) / pinch.d));
      s.r = pinch.r + (Math.atan2(b[1] - a[1], b[0] - a[0]) - pinch.a) * 180 / Math.PI;
    } else if (drag && e.pointerId === drag.id) {
      const [x, y] = rel(e); s.x = Math.min(1, Math.max(0, x - drag.dx)); s.y = Math.min(1.1, Math.max(-.1, y - drag.dy));
    } else return;
    const el = $(`.cs[data-i="${sel}"]`, layer); if (!el) return;
    el.style.left = s.x * 100 + '%'; el.style.top = s.y * 100 + '%'; el.style.width = s.s * 100 + '%';
    el.style.transform = `translate(-50%,-50%) rotate(${s.r}deg) scaleX(${s.f ? -1 : 1})`;
    const em = $('.e', el); if (em) em.style.fontSize = s.s * stage.clientWidth * .82 + 'px';
  });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (drag && e.pointerId === drag.id) drag = null; if (!pts.size) keep(); };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);

  cleanup = () => { stop(); ro.disconnect(); };
  paintRow(); paintStk();
  if (edit) {   // start from the plain photo with its frame and stickers, ready to move or change
    const img = await blobToImage(edit.raw || edit.blob); freeze(img, img.naturalWidth || img.width, img.naturalHeight || img.height, false);
    if (edit.type === 'snap' && !edit.raw) toast('These stickers are stuck on. You can add more!', 2800);
    if (Hint.fresh('cam-dec', 2)) Hint.show([{ at: '.cam-tab', label: 'Pick a frame and stickers' }, { at: '#ckeep', label: 'Then keep it!' }], { key: 'cam-dec', wait: 900 });
    return;
  }
  await start();
  if (neu.size) { confetti(['🌟', '🎉', '✨']); toast(`🎉 ${neu.size} new sticker${neu.size > 1 ? 's' : ''}! Look for NEW`, 2800); }
  if (Hint.fresh('cam-shoot', 2)) Hint.show([{ at: '#csnap', label: 'Take lots of photos!' }], { key: 'cam-shoot', wait: 900 });
};

/* =========================================================== MY PHOTOS: choose what to do with the day's photos
   Tap a photo: ✨ decorate it for the Memory Book (frames + stickers) or 📮 make it a passport stamp. */
routes.photos = async n => {
  n = dayOf(n) ? n : Cam.day();
  const d = dayOf(n), items = await DB.byDay(n), shots = items.filter(i => i.type === 'shot').reverse();
  const snaps = new Set(items.filter(i => i.type === 'snap').map(i => i.id)), stamps = new Set(items.filter(i => i.type === 'stamp').map(i => i.id));
  app.innerHTML = `<div class="screen photos" style="--c:${d.c}">
    ${bar('My photos', `Day ${n} · ${d.title}`, `#/day/${n}`)}
    <div class="ph-days">${DAYS.map(x => `<button class="${x.n === n ? 'on' : ''}" data-go="#/photos/${x.n}">Day ${x.n}</button>`).join('')}</div>
    <p class="ph-tip">${shots.length ? 'Tap a photo to ✨ decorate it for your book or 📮 make a stamp!' : 'No photos for this day yet.'}</p>
    <div class="ph-grid">
      <button class="ph-t cam" data-go="#/camera/${n}"><span>📸</span><small>Camera</small></button>
      ${shots.map(i => `<button class="ph-t" data-id="${i.id}"><img src="${blobURL(i)}" alt="">${i.snapId && snaps.has(i.snapId) ? '<i class="b">✨</i>' : ''}${i.stampId && stamps.has(i.stampId) ? '<i class="b s">📮</i>' : ''}${i.bao ? '<i class="b bao">🐻</i>' : ''}</button>`).join('')}
    </div></div>`;
  $$('.ph-t[data-id]').forEach(b => b.onclick = () => {
    const it = shots.find(i => i.id === b.dataset.id); Sound.play('pop'); Hint.stop();
    const box = document.createElement('div'); box.className = 'ph-sheet';
    box.innerHTML = `<div class="ph-card"><img src="${blobURL(it)}" alt="">
      ${it.bao ? `<div class="ph-bao">${baoFig('wave')}<p>${esc(it.bao)}</p><button class="btn ghost small" data-a="hear" aria-label="Hear Bao again">🔊</button></div>` : ''}
      <div class="ph-acts">
        <button class="btn teal" data-a="dec">✨ ${it.snapId && snaps.has(it.snapId) ? 'Change my decorated photo' : 'Decorate for my book'}</button>
        <button class="btn gold" data-a="stamp">📮 Make a stamp</button>
        <div class="row"><button class="btn ghost small" data-a="del">🗑️ Throw away</button><span class="spacer"></span><button class="btn ghost small" data-a="x">Close</button></div>
      </div></div>`;
    document.body.appendChild(box);
    box.onclick = async e => {
      const a = e.target.closest('[data-a]'); if (!a && e.target !== box) return;
      const act = a ? a.dataset.a : 'x';
      if (act === 'hear') return Voice.say(it.bao);
      if (act === 'del' && !confirm('Throw away this photo? (Stamps and decorated photos you made from it stay.)')) return;
      box.remove();
      if (act === 'dec') go(`#/camera/${n}/${it.id}`);
      if (act === 'stamp') go(`#/stamp/${n}/${it.id}`);
      if (act === 'del') { await DB.del(it.id); render(); }
    };
  });
  cleanup = () => { const s = $('.ph-sheet'); if (s) s.remove(); };
  if (shots.length && Hint.fresh('photos-pick', 2)) Hint.show([{ at: '.ph-t[data-id]', label: 'Tap a photo' }], { key: 'photos-pick', wait: 700 });
};
