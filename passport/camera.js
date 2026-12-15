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
    if (s.k === 'say') return Cam.bubble(s.v);
    return null;
  },
  // Colour looks for a photo: the pixels are changed in code, so it works with no internet and looks the same when saved.
  LOOKS: [['none', 'Normal'], ['sunny', 'Sunny'], ['cool', 'Snowy'], ['pop', 'Rainbow'], ['dream', 'Dreamy'], ['old', 'Old photo'], ['bw', 'Black and white']],
  look(id, d) {
    if (id === 'none') return;
    const p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      let r = p[i], g = p[i + 1], b = p[i + 2]; const y = .299 * r + .587 * g + .114 * b;
      if (id === 'bw') r = g = b = y * 1.05;
      else if (id === 'old') { r = y * 1.07 + 28; g = y * .95 + 12; b = y * .74; }
      else if (id === 'sunny') { r = r * 1.1 + 12; g = g * 1.04 + 6; b = b * .88; }
      else if (id === 'cool') { r = r * .9; g = g + 4; b = b * 1.12 + 12; }
      else if (id === 'pop') { r = (y + (r - y) * 1.7 - 128) * 1.1 + 128; g = (y + (g - y) * 1.7 - 128) * 1.1 + 128; b = (y + (b - y) * 1.7 - 128) * 1.1 + 128; }
      else if (id === 'dream') { r = r * .82 + 56; g = g * .78 + 44; b = b * .82 + 60; }
      p[i] = r; p[i + 1] = g; p[i + 2] = b;
    }
  },
  PENS: ['#e63946', '#ff9f1c', '#ffd23f', '#2a9d8f', '#3a86ff', '#9b5de5', '#ff70a6', '#ffffff', '#222222', 'rainbow'],
  SAY: ['Wow!', 'So cute!', 'Yummy!', 'I love Taiwan!', '我愛台灣', 'Hello!', '你好!', 'Best day ever!', 'So fun!', 'Look at this!', 'Brrr, so cold!', 'Hee hee!', 'Baa!', 'So yummy 好吃!', 'Thank you 謝謝!', 'Me!'],
  EMO: ['🐑', '🐐', '🐴', '🦆', '🐥', '🦢', '🐻', '🐼', '🐶', '🐱', '🐰', '🦋', '🐞', '🐝', '🐟', '🦄',
    '🍓', '🍊', '🍡', '🍜', '🥟', '🍗', '🍦', '🧋', '🍰', '🍭', '🍉', '🥛',
    '☀️', '⛅', '🌧️', '❄️', '🌸', '🌻', '🌲', '⛰️', '🌙', '✨', '🔥', '💧',
    '✈️', '🚗', '🚌', '🚂', '🎡', '🎠', '🏮', '🎈', '🎁', '👑', '🎀', '🕶️', '🎩', '📸',
    '😂', '😎', '😜', '😴', '🥳', '😋', '🤗', '😮', '💕', '💯', '👋', '✌️'],
  bubbles: {},
  bubble(text) {   // a speech bubble, drawn once as a picture so the photo and the saved book look the same
    if (this.bubbles[text]) return this.bubbles[text];
    const c = document.createElement('canvas'), g = c.getContext('2d'), F = 72, font = `700 ${F}px ${getComputedStyle(document.documentElement).getPropertyValue('--display') || 'sans-serif'}`;
    g.font = font; const tw = Math.ceil(g.measureText(text).width), pad = 44, lw = 8;
    c.width = tw + pad * 2 + lw * 2; c.height = F + pad * 1.6 + 46 + lw * 2;
    const w = c.width - lw * 2, h = F + pad * 1.6, x = lw, y = lw, r = h / 2;
    g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = '#2b2b3a'; g.fillStyle = '#fff';
    g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
    g.lineTo(x + r * 1.5, y + h); g.lineTo(x + r * .7, y + h + 40); g.lineTo(x + r * .95, y + h); g.arc(x + r, y + r, r, Math.PI / 2, -Math.PI / 2); g.closePath();
    g.fill(); g.stroke();
    g.font = font; g.fillStyle = '#2b2b3a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, y + h / 2 + 4);
    return this.bubbles[text] = c.toDataURL('image/png');
  },
  ink(g, W, H, strokes) {   // her finger drawing on the photo; sizes are parts of the photo's width so it saves the same
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const s of strokes) {
      g.lineWidth = Math.max(1, s.w * W);
      if (s.c !== 'rainbow') { g.strokeStyle = g.fillStyle = s.c; g.beginPath(); s.p.forEach(([x, y], i) => i ? g.lineTo(x * W, y * H) : g.moveTo(x * W, y * H)); if (s.p.length === 1) g.lineTo(s.p[0][0] * W + .01, s.p[0][1] * H); g.stroke(); }
      else for (let i = 0; i < s.p.length; i++) { const a = s.p[Math.max(0, i - 1)], b = s.p[i]; g.strokeStyle = `hsl(${(i * 9) % 360} 95% 58%)`; g.beginPath(); g.moveTo(a[0] * W, a[1] * H); g.lineTo(b[0] * W + .01, b[1] * H); g.stroke(); }
    }
  },
  // a phone gets a full-screen camera; the iPad keeps the picture beside the buttons
  phone: () => matchMedia('(max-width:600px) and (orientation:portrait), (orientation:landscape) and (max-height:520px)').matches,
  day() { const t = taipeiToday(); if (t) return t; return taipeiDate() < DAYS[0].date ? 1 : DAYS.length; },
  // Phones can save HEIC pictures ("High efficiency pictures"), which the browser cannot open.
  heic: f => /hei[cf]/i.test(f.type || '') || /\.hei[cf]$/i.test(f.name || ''),
  told(ok, bad) {   // say how many photos came in, and why any did not
    Sound.play(ok ? 'drop' : 'boop');
    const added = ok ? `📸 ${ok > 1 ? ok + ' photos' : 'Photo'} added to My photos. ` : '';
    if (!bad.length) return toast(added, 2000);
    toast(added + (bad.some(Cam.heic)
      ? `${bad.length > 1 ? bad.length + ' photos are' : 'That photo is'} a HEIC picture the app can't open. In the phone's Camera settings, turn off "High efficiency pictures" and take it again.`
      : `${bad.length > 1 ? bad.length + ' photos' : 'That photo'} didn't open. Try another one.`), 8000);
  },
  async add(files, n) {   // photos from the phone's or iPad's own gallery join that day's photos
    const bad = []; let ok = 0;
    for (const file of files) {
      try {
        const img = await blobToImage(file), w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = Math.min(1, 2400 / Math.max(w, h));
        const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const blob = await canvasToBlob(c, 'image/jpeg', .88); if (!blob) throw new Error('blob');
        await saveItem({ id: 'shot-' + uid(), day: n, type: 'shot', blob, w: c.width, h: c.height, place: Place.now(), name: `photo-${Date.now()}.jpg` });
        ok++;
      } catch (_) { bad.push(file); }
    }
    Cam.told(ok, bad); return ok;
  },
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
    ['look', '🎨', 'Colours'],
    ['draw', '🖍️', 'Draw'],
    ['say', '💬', 'Words'],
    ['emo', '😀', 'Stickers'],
    ['mine', mine[0] ? blobURL(mine[0]) : ICON('flower'), 'Mine'],
    ['fam', fam[0] ? fam[0].url : ICON('home'), 'Family'],
    ['bao', BAO('wave'), 'Bao'],
    ['zom', 'art/zombies/zombie.webp', 'Zombies'],
    ['help', ICON('lantern'), 'Helpers'],
    ['fun', ICON('star'), 'Fun'],
  ];
  let tab = (await DB.kget('cam-tab')) || (fam.length ? 'fam' : 'bao');
  let stk = (edit && edit.raw ? (edit.stk || []).map(x => ({ ...x })) : []).filter(s => (s.k !== 'fam' || fam.some(m => m.k === s.v)) && (s.k !== 'mine' || mine.some(i => i.id === s.v)));   // stickers stay put between photos, so she can take a few in a row
  let look = edit && edit.raw && edit.look || 'none', ink = edit && edit.raw ? (edit.ink || []).map(s => ({ ...s, p: s.p.slice() })) : [], pen = { c: Cam.PENS[0], w: .014 }, lookPics = null;
  const rawC = document.createElement('canvas');   // the plain photo; the one on screen has the colour look on it
  let z = 1, dz = 1, zcap = null, ztrack = null, zbusy = false;   // camera zoom: the lens does what it can, the picture is enlarged for the rest
  let sel = -1, mode = 'live', facing = (await DB.kget('cam-facing')) || 'environment', stream = null, shot = null, busy = false;
  const dayShots = (await DB.byDay(n)).filter(i => i.type === 'shot');
  let shots = dayShots.length;

  app.innerHTML = `<div class="screen cam${shoot ? ' shoot' : ' deco'}" style="--c:${d.c}">
    <div class="cam-top"><button class="back" data-go="${back}" aria-label="Back">⬅️</button><b>${shoot ? '📸 Camera' : '✨ Decorate my photo'}</b><span class="cam-day">Day ${n} · ${esc(d.title)}</span></div>
    <div class="cam-main">
      <div class="cam-left"><div class="cam-box" id="cbox"><div class="cam-stage" id="stage">
        <video id="vid" playsinline muted autoplay></video><canvas id="shot" hidden></canvas><canvas id="fcv" class="cam-frame"></canvas><canvas id="ink" class="cam-frame"></canvas>
        <div class="cam-msg" id="msg" hidden></div>
        <div class="cam-layer" id="layer"></div>
        <div class="cam-flash" id="flash"></div>
      </div>${shoot ? `<div class="cam-zoom" id="czoom" hidden>${[['Far', 20], ['Closer', 30], ['Closest', 40]].map(([t, px], i) => `<button data-z="${i}" aria-label="${t}"><img src="${ICON('flower')}" alt="" style="width:${px}px;height:${px}px"><small>${t}</small></button>`).join('')}</div>` : ''}</div>
      <div class="cam-tools" id="ctools"></div></div>
      <div class="cam-side">
        ${shoot ? '<p class="cam-tip big">Take as many photos as you like! 📸<br>Tonight, decorate them in 🖼️ My photos.</p>' : ''}
        <div class="cam-tabs"${shoot ? ' hidden' : ''}>${TABS.map(([k, pic, t]) => `<button class="cam-tab" data-tab="${k}">${/[./:]/.test(pic) ? `<img src="${pic}" alt="">` : `<i class="e">${pic}</i>`}<span>${t}</span></button>`).join('')}</div>
        <div class="cam-row" id="crow"${shoot ? ' hidden' : ''}></div>
        <div class="cam-ctrl" id="ctrl"></div>
      </div>
    </div></div>`;
  const stage = $('#stage'), box = $('#cbox'), vid = $('#vid'), shotC = $('#shot'), layer = $('#layer'), msg = $('#msg');

  /* ---------- the picture area always keeps the photo's own shape, so what she sees is exactly what is saved */
  const size = () => mode === 'live' ? [vid.videoWidth || 3, vid.videoHeight || 4] : [shotC.width, shotC.height];
  const fit = () => {
    const [w, h] = size(), r = box.getBoundingClientRect(), k = Math.min(r.width / w, r.height / h);
    const full = shoot && mode === 'live' && Cam.phone();   // phone camera: the picture fills the whole screen
    stage.style.width = (full ? Math.floor(r.width) : Math.floor(w * k)) + 'px'; stage.style.height = (full ? Math.floor(r.height) : Math.floor(h * k)) + 'px';
    paintFrame(); paintInk(); paintStk();
  };
  const ro = new ResizeObserver(fit); ro.observe(box);
  vid.addEventListener('resize', fit); vid.addEventListener('loadedmetadata', fit);

  /* ---------- camera on / off */
  const stop = () => { if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; };
  const start = async () => {
    stop(); mode = 'live'; shot = null; shotC.hidden = true; vid.hidden = false; msg.hidden = true;
    z = dz = 1; zcap = ztrack = null;
    try {
      // a phone screen is tall, so ask for a tall (16:9) picture there; the iPad keeps 4:3
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw Object.assign(Error('no camera here'), { name: 'NoMediaDevices' });
      try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 2560 }, height: { ideal: Cam.phone() ? 1440 : 1920 } }, audio: false }); }
      catch (e) { if (/NotAllowed|Security/.test(e.name)) throw e; stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing }, audio: false }); }   // one simpler try before giving up
      if (!document.body.contains(vid)) return stop();
      stream.getVideoTracks()[0].addEventListener('ended', () => { if (document.visibilityState === 'visible' && document.body.contains(vid)) start(); });   // the device took the camera away: ask again   // she left the screen while the camera was waking up
      vid.srcObject = stream; await vid.play().catch(() => {});
      ztrack = stream.getVideoTracks()[0];
      try { const c = ztrack.getCapabilities && ztrack.getCapabilities().zoom; if (c && c.min >= .5 && c.max > 1.5 && c.max <= 30) zcap = c; } catch (_) {}   // the real lens zoom (Android phones); others enlarge the picture
    } catch (e) {
      vid.hidden = true; msg.hidden = false;
      stop(); asleep(e);
    }
    paintCtrl(); fit(); setZoom(1);
  };

  // Why the camera could not wake, in words a grown-up can act on, with a big button to try again.
  function asleep(e) {
    const n = e && e.name || '', ios = /iPad|iPhone|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document;
    const why = /NotAllowed|Security/.test(n) ? ['The camera is not allowed yet.', ios ? 'Grown-up: Settings › Apps › Safari › Camera › Allow. Then press Wake.' : 'Grown-up: tap the icon left of the web address › Permissions › Camera › Allow. Then press Wake.']
      : /NotReadable|TrackStart|Abort/.test(n) ? ['Another app is using the camera.', 'Close the Camera app, a video call or another tab, then press Wake.']
      : n === 'NoMediaDevices' ? ['This browser cannot use the camera.', 'Grown-up: open the app from its icon or in ' + (ios ? 'Safari' : 'Chrome') + ', not inside another app.']
      : ['The camera is asleep.', 'Press Wake to try again.'];
    console.warn('camera', n, e && e.message);
    msg.innerHTML = `<span>😴</span><b>${why[0]}</b><small>${why[1]}</small><button class="btn big" id="cwake">⏰ Wake the camera</button><small>Or press the big red button to use the ${ios ? 'iPad' : 'phone'}'s camera, or 🖼️ to pick a photo.</small>`;
    $('#cwake').onclick = () => { Sound.play('pop'); start(); };
  }
  // Back from another app or a locked screen: the camera was switched off, so wake it again by itself.
  const onBack = () => { if (document.visibilityState === 'visible' && mode === 'live' && document.body.contains(vid) && !(stream && stream.getVideoTracks().some(t => t.readyState === 'live'))) start(); };
  document.addEventListener('visibilitychange', onBack);

  /* ---------- zoom: three big picture buttons (a small, a medium and a big flower), and two fingers also work */
  const ZOOMS = [1, 2, 4];
  const lensFor = v => Math.min(zcap.max, Math.max(Math.max(1, zcap.min), v));
  const setZoom = v => {
    z = Math.min(5, Math.max(1, v));
    let lens = 1;
    if (zcap && ztrack) {
      lens = lensFor(z);
      if (!zbusy) { zbusy = true; const want = lens; ztrack.applyConstraints({ advanced: [{ zoom: want }] }).catch(() => { zcap = null; }).finally(() => { zbusy = false; if (!zcap || Math.abs(want - lensFor(z)) > .05) setZoom(z); }); }
    }
    dz = z / lens;
    vid.style.transform = `scaleX(${facing === 'user' ? -1 : 1}) scale(${dz})`;
    const zb = $('#czoom'); if (zb) { zb.hidden = !stream; const near = ZOOMS.reduce((b, x, i) => Math.abs(x - z) < Math.abs(ZOOMS[b] - z) ? i : b, 0); $$('button', zb).forEach((b, i) => b.classList.toggle('on', i === near)); }
  };
  $$('#czoom button').forEach(b => b.onclick = () => { const i = +b.dataset.z; setZoom(ZOOMS[i]); Sound.play('pop'); Voice.say(['Far away!', 'Closer!', 'Super close!'][i]); });
  const view = () => {   // the part of the camera picture she can see on screen: that is what the photo keeps
    const vw = vid.videoWidth, vh = vid.videoHeight, a = (stage.clientWidth || vw) / (stage.clientHeight || vh);
    let w = vw, h = vh; if (vw / vh > a) w = vh * a; else h = vw / a;
    w /= dz; h /= dz; return [(vw - w) / 2, (vh - h) / 2, w, h];
  };

  /* ---------- the photo frame (drawn at screen sharpness; drawn again at full size when the photo is saved) */
  const paintFrame = () => {
    const cv = $('#fcv'), dpr = Math.min(2, devicePixelRatio || 1), w = stage.clientWidth, h = stage.clientHeight; if (!w) return;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
    Frames.draw(g, cv.width, cv.height, frame, CAPS[frame.cap]);
  };
  const paintInk = () => {
    const cv = $('#ink'), dpr = Math.min(2, devicePixelRatio || 1), w = stage.clientWidth, h = stage.clientHeight; if (!w) return;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    Cam.ink(cv.getContext('2d'), cv.width, cv.height, ink);
  };
  const applyLook = () => {   // the photo on screen = the plain photo with the chosen colours
    shotC.width = rawC.width; shotC.height = rawC.height;
    const g = shotC.getContext('2d', { willReadFrequently: true }); g.drawImage(rawC, 0, 0);
    if (look !== 'none') { const px = g.getImageData(0, 0, shotC.width, shotC.height); Cam.look(look, px); g.putImageData(px, 0, 0); }
  };
  const lookThumbs = () => {   // her own photo in every look, so she can see before she chooses
    if (lookPics) return lookPics;
    const k = 132 / Math.max(rawC.width, rawC.height, 1), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(rawC.width * k)); c.height = Math.max(1, Math.round(rawC.height * k));
    const g = c.getContext('2d', { willReadFrequently: true });
    return lookPics = Cam.LOOKS.map(([id]) => { g.drawImage(rawC, 0, 0, c.width, c.height); const px = g.getImageData(0, 0, c.width, c.height); Cam.look(id, px); g.putImageData(px, 0, 0); return c.toDataURL('image/jpeg', .8); });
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
      <button class="tool" data-t="flip">↔️<small>Flip</small></button><button class="tool" data-t="copy">👯<small>Again</small></button><button class="tool" data-t="del">🗑️<small>Remove</small></button>`
      : `<p class="cam-tip">${tab === 'draw' ? 'Draw on your photo with your finger!' : stk.length ? 'Drag a sticker to move it. Two fingers make it bigger!' : 'Tap a sticker to put it in your photo!'}</p>`;
    $$('[data-t]').forEach(b => b.onclick = () => tweak(b.dataset.t));
  };
  const keep = () => {};   // stickers belong to the photo being decorated
  const tweak = t => {
    const s = stk[sel]; if (!s) return;
    if (t === 'small') s.s = Math.max(.06, s.s * .85);
    if (t === 'big') s.s = Math.min(1.2, s.s * 1.18);
    if (t === 'left') s.r -= 15; if (t === 'right') s.r += 15;
    if (t === 'flip') s.f = !s.f;
    if (t === 'copy') { stk.push({ ...s, x: Math.min(.95, s.x + .08), y: Math.min(.95, s.y + .06) }); sel = stk.length - 1; }
    if (t === 'del') { stk.splice(sel, 1); sel = -1; Sound.play('boop'); } else Sound.play('pop');
    keep(); paintStk();
  };
  const add = (k, v) => {
    const big = k === 'fam' || k === 'zom' || k === 'bao' || k === 'mine';   // people and zombies start big enough to stand in the photo
    stk.push({ k, v, x: .3 + Math.random() * .4, y: big ? .62 : .3 + Math.random() * .3, s: big ? .32 : k === 'say' ? Math.min(.8, .2 + v.length * .028) : .18, r: big ? 0 : Math.round(Math.random() * 20 - 10), f: false });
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
    if (tab === 'look') { const pics = lookThumbs(); row.innerHTML = Cam.LOOKS.map(([id, t], i) => `<button class="cam-pick frm lookp ${look === id ? 'fsel' : ''}" data-look="${id}"><img src="${pics[i]}" alt=""><span>${t}</span></button>`).join(''); }
    if (tab === 'draw') row.innerHTML = `<button class="cam-pick more" id="inkundo"><span class="e">↩️</span><span>Undo</span></button>`
      + Cam.PENS.map(c => `<button class="cam-pick pen ${pen.c === c ? 'fsel' : ''}" data-pen="${c}" aria-label="Colour"><i style="background:${c === 'rainbow' ? 'conic-gradient(red,orange,yellow,lime,cyan,blue,magenta,red)' : c}"></i></button>`).join('')
      + [[.007, 14, 'Thin'], [.014, 24, 'Medium'], [.03, 40, 'Fat']].map(([w, px, t]) => `<button class="cam-pick pen ${pen.w === w ? 'fsel' : ''}" data-penw="${w}" aria-label="${t} pen"><i style="background:#2b2b3a;width:${px}px;height:${px}px"></i><span>${t}</span></button>`).join('')
      + `<button class="cam-pick more" id="inkclear"><span class="e">🧽</span><span>Rub out all</span></button>`;
    if (tab === 'say') row.innerHTML = `<button class="cam-pick more" id="saymine"><span class="e">✏️</span><span>My words</span></button>`
      + Cam.SAY.map(t => `<button class="cam-pick sayp" data-k="say" data-v="${esc(t)}"><img src="${Cam.bubble(t)}" alt="${esc(t)}"></button>`).join('');
    if (tab === 'emo') row.innerHTML = EXTRA_STICKERS.concat(Cam.EMO).map(e => `<button class="cam-pick emo" data-k="emo" data-v="${e}">${e}</button>`).join('');
    if (tab === 'mine') row.innerHTML = mine.map(i => `<button class="cam-pick" data-k="mine" data-v="${i.id}"><img src="${blobURL(i)}" alt=""></button>`).join('')
      + `<button class="cam-pick more" data-go="#/draw/${n}/new"><span class="e">🖍️</span><span>Draw one!</span></button>`;
    const pickHTML = x => `<button class="cam-pick ${x.got ? '' : 'locked'} ${neu.has(Stickers.id(x)) ? 'new' : ''}" data-k="${x.k}" data-v="${x.v}" data-how="${x.got ? '' : esc(x.how)}"><img src="${Stickers.src(x)}" alt="">${x.got ? '' : '<i>🔒</i>'}</button>`;
    if (tab === 'zom') row.innerHTML = won(col.zom).map(pickHTML).join('');
    if (tab === 'help') row.innerHTML = won(col.help).map(pickHTML).join('');
    if (tab === 'fun') row.innerHTML = col.fun.filter(x => x.got).map(pickHTML).join('')
      + EXTRA_STICKERS.map(e => `<button class="cam-pick emo" data-k="emo" data-v="${e}">${e}</button>`).join('') + col.fun.filter(x => !x.got).map(pickHTML).join('');
    if (['mine', 'zom', 'help', 'fun'].includes(tab)) row.innerHTML += `<button class="cam-pick more" data-go="#/stickers"><span class="e">📒</span><span>Sticker Book</span></button>`;
    if (tab !== 'frame' && tab !== 'look' && tab !== 'draw') row.scrollLeft = 0;
    $$('[data-look]', row).forEach(b => b.onclick = () => { look = b.dataset.look; applyLook(); Sound.play('sparkle'); Voice.say(Cam.LOOKS.find(l => l[0] === look)[1] + '!'); paintRow(); });
    $$('[data-pen]', row).forEach(b => b.onclick = () => { pen.c = b.dataset.pen; Sound.play('pop'); paintRow(); });
    $$('[data-penw]', row).forEach(b => b.onclick = () => { pen.w = +b.dataset.penw; Sound.play('pop'); paintRow(); });
    const iu = $('#inkundo'); if (iu) iu.onclick = () => { ink.pop(); Sound.play('boop'); paintInk(); };
    const ic = $('#inkclear'); if (ic) ic.onclick = () => { if (ink.length && confirm('Rub out all your drawing on this photo?')) { ink = []; paintInk(); } };
    const sm = $('#saymine'); if (sm) sm.onclick = () => { const t = (prompt('What should the bubble say?') || '').trim().slice(0, 28); if (t) add('say', t); };
    $$('[data-frame]', row).forEach(b => b.onclick = () => setFrame(b.dataset.frame, b.classList.contains('fsel')));
    const fw = $('#fwords'); if (fw) fw.onclick = () => {   // what the frame says: tap to go to the next words, Bao reads them out
      frame.cap = (frame.cap + 1) % CAPS.length; keepFrame(); paintFrame(); Sound.play('pop');
      const t = CAPS[frame.cap]; toast(t ? '🏷️ ' + t : '🏷️ No words', 1600); if (t) Voice.say(noEmoji(t));
    };
    $$('.cam-pick:not(.more):not([data-frame]):not([data-look]):not(.pen)', row).forEach(b => b.onclick = () => b.classList.contains('locked') ? Stickers.locked(b, b.dataset.how) : add(b.dataset.k, b.dataset.v));
  };
  $$('.cam-tab').forEach(b => b.onclick = () => { tab = b.dataset.tab; DB.kset('cam-tab', tab); Sound.play('pop'); if (tab === 'draw') sel = -1; paintRow(); paintStk(); });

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
  const keepShot = async (src, w, h, mirror, crop) => {   // keep the photo straight away; decorating comes later
    const [sx, sy, sw, sh] = crop || [0, 0, w, h];
    const k = Math.min(1, 2400 / Math.max(sw, sh)), c = document.createElement('canvas');
    c.width = Math.round(sw * k); c.height = Math.round(sh * k);
    const g = c.getContext('2d'); if (mirror) { g.translate(c.width, 0); g.scale(-1, 1); }
    g.drawImage(src, sx, sy, sw, sh, 0, 0, c.width, c.height);
    const blob = await canvasToBlob(c, 'image/jpeg', .88);
    const it = await saveItem({ id: 'shot-' + uid(), day: n, type: 'shot', blob, w: c.width, h: c.height, place: Place.now(), name: `photo-${Date.now()}.jpg` });
    lastShot = blobURL(it); shots++;
    if (!document.body.contains(stage)) return;
    paintCtrl(); const t = $('#cthumb'); if (t) { t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop'); }
    if (shots === 1 || Hint.fresh('cam-later', 1)) Voice.say(pick(['Snap! Take as many as you like.', 'Got it! Tonight we can decorate your photos.']));
  };

  const flip = async () => { facing = facing === 'user' ? 'environment' : 'user'; DB.kset('cam-facing', facing); Sound.play('bloop'); await start(); };
  const freeze = (src, w, h, mirror) => {   // put a still picture under the stickers
    const k = Math.min(1, 2400 / Math.max(w, h));
    rawC.width = Math.round(w * k); rawC.height = Math.round(h * k);
    const g = rawC.getContext('2d');
    if (mirror) { g.translate(rawC.width, 0); g.scale(-1, 1); }
    g.drawImage(src, 0, 0, rawC.width, rawC.height);
    lookPics = null; applyLook();
    shot = shotC; mode = 'shot'; shotC.hidden = false; vid.hidden = true; msg.hidden = true;
    stop(); paintCtrl(); fit();
  };
  function snap() {
    if (!stream || !vid.videoWidth) return pickFile('#cam-input');   // no live camera: the big button opens the iPad's own camera
    const f = $('#flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
    Sound.play('drop');
    keepShot(vid, vid.videoWidth, vid.videoHeight, facing === 'user', view());
  }
  const pickFile = sel => {
    const inp = $(sel); inp.value = '';
    inp.multiple = sel === '#pick-input';
    inp.onchange = async () => {   // photos from the iPad join today's photos too
      const files = [...(inp.files || [])], bad = []; inp.multiple = false;
      for (const file of files) { try { const img = await blobToImage(file); await keepShot(img, img.naturalWidth || img.width, img.naturalHeight || img.height, false); } catch (_) { bad.push(file); } }
      if (files.length) Cam.told(files.length - bad.length, bad);
    };
    inp.click();
  };

  /* ---------- bake photo + stickers into one picture for the memory book */
  async function save() {
    if (busy || !shot) return; busy = true; $('#ckeep').disabled = true;
    const W = shot.width, H = shot.height, out = document.createElement('canvas'); out.width = W; out.height = H;
    const g = out.getContext('2d'); g.drawImage(shot, 0, 0);
    Frames.draw(g, W, H, frame, CAPS[frame.cap]);   // the frame goes under the stickers, so stickers can sit on the frame
    Cam.ink(g, W, H, ink);
    for (const s of stk) {
      const w = s.s * W;
      g.save(); g.translate(s.x * W, s.y * H); g.rotate(s.r * Math.PI / 180); if (s.f) g.scale(-1, 1);
      if (s.k === 'emo') { g.font = `${w * .82}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s.v, 0, 0); }
      else { try { const img = await loadImg(Cam.src(s, fam, mine)), h = w * img.height / img.width; g.drawImage(img, -w / 2, -h / 2, w, h); } catch (_) {} }
      g.restore();
    }
    const blob = await canvasToBlob(out, 'image/jpeg', .88), raw = await canvasToBlob(rawC, 'image/jpeg', .9);
    const looks = { frame: { ...frame }, stk: stk.map(x => ({ ...x })), look, ink: ink.map(s => ({ ...s, p: s.p.slice() })) };   // kept with the photo so she can change it later
    if (edit.type === 'snap') {
      Object.assign(edit, { blob, raw, w: W, h: H }, looks); await saveItem(edit);
      confetti(['✏️', '⭐', d.emoji, '💖']); toast('Changed! ✏️', 2200); Voice.say('Ooh, even better!');
    } else {
      const item = await saveItem({ id: 'snap-' + uid(), day: n, type: 'snap', blob, raw, w: W, h: H, from: from.id, place: Place.of(from), at: from.created, name: `fun-photo-${Date.now()}.jpg`, ...looks });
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
  let zp = null, line = null;
  stage.addEventListener('pointerdown', e => {
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (shoot) { if (pts.size === 2) { const [a, b] = [...pts.values()]; zp = { d: Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, z }; } return; }   // camera: two fingers zoom
    if (tab === 'draw' && mode === 'shot') { e.preventDefault(); grab(e); line = { id: e.pointerId, s: { c: pen.c, w: pen.w, p: [rel(e).map(v => +v.toFixed(4))] } }; ink.push(line.s); paintInk(); return; }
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
    if (shoot) { if (zp && pts.size >= 2) { const [a, b] = [...pts.values()]; setZoom(zp.z * Math.hypot(b[0] - a[0], b[1] - a[1]) / zp.d); } return; }
    if (line) { if (e.pointerId === line.id) { const p = rel(e).map(v => +v.toFixed(4)), q = line.s.p[line.s.p.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > .004) { line.s.p.push(p); paintInk(); } } return; }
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
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) { pinch = null; zp = null; } if (line && e.pointerId === line.id) line = null; if (drag && e.pointerId === drag.id) drag = null; if (!pts.size) keep(); };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);

  cleanup = () => { stop(); ro.disconnect(); document.removeEventListener('visibilitychange', onBack); };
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
  else if (stream && Hint.fresh('cam-zoom', 2)) Hint.show([{ at: '#czoom [data-z="1"]', label: 'Tap the flower to see closer!' }], { key: 'cam-zoom', wait: 900 });
};

/* =========================================================== MY PHOTOS: choose what to do with the day's photos
   Tap a photo: ✨ decorate it for the Memory Book (frames + stickers) or 📮 make it a passport stamp. */
routes.photos = async (n, mode) => {
  n = dayOf(n) ? n : Cam.day();
  const d = dayOf(n), items = await DB.byDay(n), shots = items.filter(i => i.type === 'shot').reverse();
  const snaps = new Set(items.filter(i => i.type === 'snap').map(i => i.id)), stamps = new Set(items.filter(i => i.type === 'stamp').map(i => i.id));
  const used = i => (i.snapId && snaps.has(i.snapId)) || (i.stampId && stamps.has(i.stampId)) || i.bao;
  const pick = new Set(), choosing = mode === 'choose' || mode === 'tidy';
  app.innerHTML = `<div class="screen photos${choosing ? ' choosing' : ''}" style="--c:${d.c}">
    ${bar('My photos', `Day ${n} · ${d.title}`, `#/day/${n}`)}
    <div class="ph-days">${DAYS.map(x => `<button class="${x.n === n ? 'on' : ''}" data-go="#/photos/${x.n}">Day ${x.n}</button>`).join('')}</div>
    ${shots.length > 1 ? `<div class="ph-tools">${choosing
      ? `<p class="ph-tip" id="phtip">${mode === 'tidy' ? '' : 'Tap photos, then 🗑️ throw them away or 📍 say where they were taken.'}</p>`
      : `<button class="btn gold" id="phtidy">🧹 Tidy up</button><button class="btn ghost" id="phchoose">✅ Choose photos</button><span class="ph-count">${shots.length} photos</span>`}</div>` : ''}
    ${choosing ? '' : `<p class="ph-tip">${shots.length ? 'Tap a photo to ✨ decorate it for your book or 📮 make a stamp!' : 'No photos for this day yet.'}</p>`}
    <div class="ph-grid">
      ${choosing ? '' : `<button class="ph-t cam" data-go="#/camera/${n}"><span>📸</span><small>Camera</small></button><button class="ph-t cam" id="phadd" aria-label="Add photos from the gallery"><span>🖼️</span><small>Add photos</small></button>`}
      ${shots.map((i, k) => { const pl = Place.of(i), first = !k || Place.of(shots[k - 1]).n !== pl.n;   // a little sign each time the place changes
        return `${first ? `<h3 class="ph-place"><span>${pl.e}</span>${esc(pl.n)}<small>${Place.clock(i.created)}</small></h3>` : ''}<button class="ph-t" data-id="${i.id}"><img data-th="${i.id}" alt="">${i.snapId && snaps.has(i.snapId) ? '<i class="b">✨</i>' : ''}${i.stampId && stamps.has(i.stampId) ? '<i class="b s">📮</i>' : ''}${i.bao ? '<i class="b bao">🐻</i>' : ''}<i class="tick">✓</i></button>`; }).join('')}
    </div>
    ${choosing ? `<div class="ph-bar"><button class="btn ghost" id="phall">Choose all</button><button class="btn ghost" id="phcancel">Cancel</button><button class="btn ghost" id="phplace" disabled aria-label="Set the place of the chosen photos">📍<span> Place</span></button><button class="btn red" id="phbin" disabled>🗑️ Throw away</button></div>` : ''}
  </div>`;
  lazyThumbs(app, id => shots.find(i => i.id === id));   // small pictures, made as they scroll into view
  const paintPick = () => {
    $$('.ph-t[data-id]').forEach(b => b.classList.toggle('picked', pick.has(b.dataset.id)));
    const bin = $('#phbin'); if (!bin) return;
    bin.disabled = $('#phplace').disabled = !pick.size; bin.textContent = pick.size ? `🗑️ Throw away ${pick.size}` : '🗑️ Throw away';
    $('#phall').textContent = pick.size === shots.length ? 'Choose none' : 'Choose all';
  };
  if (choosing) {
    $$('.ph-t[data-id]').forEach(b => b.onclick = () => { const id = b.dataset.id; pick.has(id) ? pick.delete(id) : pick.add(id); Sound.play(pick.has(id) ? 'pop' : 'boop'); paintPick(); });
    $('#phcancel').onclick = () => go(`#/photos/${n}`);
    $('#phplace').onclick = async () => {   // put many photos in the right place at once
      const to = await Place.choose(n); if (!to) return;
      for (const i of shots) if (pick.has(i.id)) { i.place = to; await DB.put(i); }
      if (typeof Merge !== 'undefined') Merge.kick();
      Sound.play('sparkle'); toast(`📍 ${pick.size} ${pick.size === 1 ? 'photo is' : 'photos are'} now at ${to.n}`); go(`#/photos/${n}`);
    };
    $('#phall').onclick = () => { if (pick.size === shots.length) pick.clear(); else shots.forEach(i => pick.add(i.id)); paintPick(); };
    $('#phbin').onclick = async () => {
      const gone = shots.filter(i => pick.has(i.id)); if (!gone.length) return;
      const keepsake = gone.filter(used).length;
      if (!confirm(`Throw away ${gone.length} ${gone.length === 1 ? 'photo' : 'photos'}?${keepsake ? `\n(${keepsake} of them made a stamp or a decorated photo: those stay.)` : ''}\nYou can press Undo straight after.`)) return;
      for (const i of gone) await DB.del(i.id);
      Sound.play('boop'); go(`#/photos/${n}`);
      setTimeout(() => Photos.undo(gone, n), 60);
    };
    if (mode === 'tidy') Photos.lookAlikes(shots, used).then(({ extra, groups }) => {
      extra.forEach(id => pick.add(id)); paintPick();
      const tip = $('#phtip'); if (!tip) return;
      tip.innerHTML = extra.length
        ? `🧹 Found <b>${groups}</b> ${groups === 1 ? 'group' : 'groups'} of look-alike photos. The best one of each stays; the <b>${extra.length}</b> ticked ones can go. Tap a photo to change.`
        : '✨ No look-alike photos here! Tap any photo you want to throw away.';
      Voice.say(extra.length ? 'I found look-alike photos!' : 'Your photos are all different!');
      const first = $('.ph-t.picked'); if (first) first.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
    cleanup = () => { const u = $('.ph-undo'); if (u && u.dataset.day != n) u.remove(); };
    return;
  }
  $('#phadd').onclick = () => {   // photos taken with the phone's own camera app
    const inp = $('#pick-input'); inp.value = ''; inp.multiple = true;
    inp.onchange = async () => { const files = [...(inp.files || [])]; inp.multiple = false; if (files.length && await Cam.add(files, n) && location.hash.startsWith('#/photos')) routes.photos(n); };
    inp.click();
  };
  const t = $('#phtidy'); if (t) t.onclick = () => { Sound.play('sparkle'); go(`#/photos/${n}/tidy`); };
  const c = $('#phchoose'); if (c) c.onclick = () => { Sound.play('pop'); go(`#/photos/${n}/choose`); };
  $$('.ph-t[data-id]').forEach(b => b.onclick = () => {
    const it = shots.find(i => i.id === b.dataset.id); Sound.play('pop'); Hint.stop();
    const box = document.createElement('div'); box.className = 'ph-sheet';
    const pl = Place.of(it);
    box.innerHTML = `<div class="ph-card"><img src="${blobURL(it)}" alt="">
      ${it.bao ? `<div class="ph-bao">${baoFig('wave')}<p>${esc(it.bao)}</p><button class="btn ghost small" data-a="hear" aria-label="Hear Bao again">🔊</button></div>` : ''}
      <div class="ph-acts">
        <button class="ph-where" data-a="where"><span>${pl.e}</span><b>${esc(pl.n)}</b><small>${Place.clock(it.created)} · change</small></button>
        <button class="btn teal" data-a="dec">✨ ${it.snapId && snaps.has(it.snapId) ? 'Change my decorated photo' : 'Decorate for my book'}</button>
        <button class="btn gold" data-a="stamp">📮 Make a stamp</button>
        <div class="row"><button class="btn ghost small" data-a="del">🗑️ Throw away</button><span class="spacer"></span><button class="btn ghost small" data-a="x">Close</button></div>
      </div></div>`;
    document.body.appendChild(box);
    box.onclick = async e => {
      const a = e.target.closest('[data-a]'); if (!a && e.target !== box) return;
      const act = a ? a.dataset.a : 'x';
      if (act === 'hear') return Voice.say(it.bao);
      if (act === 'where') {
        const to = await Place.choose(n, Place.of(it)); if (!to) return;
        it.place = to; await DB.put(it); if (typeof Merge !== 'undefined') Merge.kick();
        box.remove(); Sound.play('sparkle'); toast(`📍 ${to.n}`); return render();
      }
      if (act === 'del' && !confirm('Throw away this photo? (Stamps and decorated photos you made from it stay.)')) return;
      box.remove();
      if (act === 'dec') go(`#/camera/${n}/${it.id}`);
      if (act === 'stamp') go(`#/stamp/${n}/${it.id}`);
      if (act === 'del') { await DB.del(it.id); render(); Photos.undo([it], n); }
    };
  });
  cleanup = () => { const s = $('.ph-sheet'); if (s) s.remove(); };
  if (shots.length > 6 && Hint.fresh('photos-tidy', 2)) Hint.show([{ at: '#phtidy', label: 'Too many photos? Tidy up!' }], { key: 'photos-tidy', wait: 700 });
  else if (shots.length && Hint.fresh('photos-pick', 2)) Hint.show([{ at: '.ph-t[data-id]', label: 'Tap a photo' }], { key: 'photos-pick', wait: 700 });
};

/* Helpers for My photos: find look-alike photos (taken close together and looking almost the same), and Undo. */
const Photos = {
  at: i => i.created || i.updated || 0,
  // A tiny 12×12 colour picture of each photo, plus how sharp and how bright it is, so look-alikes can be compared on the device.
  async sig(it) {
    const im = await createImageBitmap(it.blob), N = 12, c = document.createElement('canvas'); c.width = c.height = N * 4;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, c.width, c.height); im.close && im.close();
    const px = g.getImageData(0, 0, c.width, c.height).data, W = c.width, grey = new Float32Array(W * W);
    for (let i = 0; i < grey.length; i++) grey[i] = px[i * 4] * .3 + px[i * 4 + 1] * .59 + px[i * 4 + 2] * .11;
    const small = new Float32Array(N * N * 3);
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const q = ((y >> 2) * N + (x >> 2)) * 3, k = (y * W + x) * 4; for (let ch = 0; ch < 3; ch++) small[q + ch] += px[k + ch] / 16; }
    let sharp = 0, light = 0;
    for (let y = 1; y < W - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x, l = 4 * grey[k] - grey[k - 1] - grey[k + 1] - grey[k - W] - grey[k + W]; sharp += l * l; }
    for (const v of grey) light += v / grey.length;
    return { small, sharp, light };
  },
  same(a, b) { let d = 0; for (let i = 0; i < a.small.length; i++) d += Math.abs(a.small[i] - b.small[i]); return d / a.small.length < 14; },
  // Look-alikes: photos taken within 20 seconds of the one before AND looking almost the same. The sharpest one of each
  // group stays (a photo she decorated, stamped or Bao talked about always stays). Very dark photos (lens covered) go too.
  async lookAlikes(shots, used) {
    const list = shots.slice().sort((a, b) => Photos.at(a) - Photos.at(b)), sigs = new Map(), extra = new Set();
    for (const it of list) { const g = await Diary.sig(it); if (g) sigs.set(it.id, g); }   // fingerprints are kept, so tidying a big day is quick the second time
    let groups = 0, run = [];
    const close = () => {
      if (run.length > 1) {
        groups++;
        const keep = run.filter(used).length ? run.filter(used) : [run.reduce((b, i) => sigs.get(i.id).sharp > sigs.get(b.id).sharp ? i : b)];
        run.forEach(i => { if (!keep.includes(i)) extra.add(i.id); });
      }
      run = [];
    };
    for (const it of list) {
      const s = sigs.get(it.id); if (!s) { close(); continue; }
      const prev = run[run.length - 1];
      if (prev && Photos.at(it) - Photos.at(prev) < 20000 && this.same(s, sigs.get(prev.id))) run.push(it);
      else { close(); run = [it]; }
    }
    close();
    for (const it of list) { const s = sigs.get(it.id); if (s && s.light < 18 && !used(it)) extra.add(it.id); }
    return { extra: [...extra], groups };
  },
  // A bar with Undo for 12 seconds after throwing photos away: Undo puts them all back exactly as they were.
  undo(gone, n) {
    document.querySelectorAll('.ph-undo').forEach(e => e.remove());
    const bar = document.createElement('div'); bar.className = 'ph-undo'; bar.dataset.day = n;
    bar.innerHTML = `<span>🗑️ ${gone.length} ${gone.length === 1 ? 'photo' : 'photos'} thrown away</span><button class="btn gold">↩️ Undo</button>`;
    document.body.appendChild(bar);
    const t = setTimeout(() => bar.remove(), 12000);
    bar.querySelector('button').onclick = async () => {
      clearTimeout(t); bar.remove();
      for (const it of gone) await DB.tx('items', 'readwrite', s => s.put(it));
      Sound.play('sparkle'); toast(`↩️ ${gone.length} ${gone.length === 1 ? 'photo is' : 'photos are'} back`); render();
    };
  },
};
