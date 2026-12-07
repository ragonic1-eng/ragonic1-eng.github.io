/* =========================================================== MY STICKER BOOK (Dec 2026)
   Every sticker Arielle can put in the Fun Camera, and how to win the ones she hasn't got yet:
   - ✂️ her own drawings, cut out as stickers (Draw → "✂️ Make sticker"), and her photo stamps
   - 🧟 Zombie Guard: beat a round of a world to get its zombie, beat the boss to get the boss
   - 🏮 helpers join the team as she plays Zombie Guard
   - 🚗 everything she spots in car bingo
   - 📚 every Bao's Book page she reads
   - 🎁 the treasure-chest packs from Bao's daily missions
   Nothing new is stored for this: it is worked out from what the games already save, so it can't get out of step. */
const Stickers = {
  STARTER: ['star', 'heart', 'rainbow'],
  async mine() {   // her own: cut-out drawings first, then photo stamps
    const all = await DB.all();
    return all.filter(i => i.type === 'sticker').sort((a, b) => b.created - a.created).concat(all.filter(i => i.type === 'stamp').sort((a, b) => b.created - a.created));
  },
  async collection() {
    const { WORLDS, HELPERS, NEW_HELPER, ROUNDS } = window.Guard;
    const st = ((await DB.kget('guard7')) || { stars: {} }).stars || {};
    const won = k => (st[k] || 0) > 0;
    let maxGi = 0;
    for (const k of Object.keys(st)) if (won(k)) { const [w, r] = k.split('-').map(Number); maxGi = Math.max(maxGi, (w - 1) * ROUNDS + r); }
    const zom = [];
    WORLDS.forEach((W, w) => {
      const any = Object.keys(st).some(k => k.startsWith(`${w + 1}-`) && won(k));
      if (w < 6) W.zombies.forEach(z => zom.push({ k: 'zom', v: z, got: any, how: `Win a round in World ${w + 1} (${W.name}) of Zombie Guard to get me!` }));
      zom.push({ k: 'zom', v: W.boss, got: won(`${w + 1}-${ROUNDS}`), how: `Beat the World ${w + 1} boss in Zombie Guard to get me!` });
    });
    const help = Object.keys(HELPERS).map(h => ({ k: 'icon', v: HELPERS[h].icon, got: !NEW_HELPER[h] || maxGi >= NEW_HELPER[h],
      how: `Keep playing Zombie Guard. ${HELPERS[h].name} joins your team soon!` }));
    // the "fun" pictures: one entry per picture, won by any of the ways to get it
    const fun = new Map(), addFun = (v, got, how) => { const e = fun.get(v); if (!e) fun.set(v, { k: 'icon', v, got, how }); else if (got && !e.got) { e.got = true; e.how = how; } };
    this.STARTER.forEach(v => addFun(v, true, ''));
    for (const d of DAYS) {
      const on = (await DB.kget('bingo-' + d.n)) || [];
      d.bingo.forEach(([, en], i) => addFun(slug(en), !!on[i], `Spot the ${en.toLowerCase()} in Day ${d.n} car bingo to get me!`));
    }
    const seen = (await DB.kget('book-seen')) || [];
    if (typeof BOOK !== 'undefined') BOOK.forEach((e, i) => { if (e.icon) addFun(e.icon, seen.includes(i), `Read the "${e.en}" page in Bao's Book to get me!`); });
    const badges = await Rewards.badges();
    PRIZES.forEach(p => (p.icons || [p.icon]).forEach(v => addFun(v, badges >= p.at, `Finish Bao's mission on ${p.at} day${p.at > 1 ? 's' : ''} to get me!`)));
    return { zom, help, fun: [...fun.values()] };
  },
  id: s => `${s.k}:${s.v}`,
  async fresh(col) {   // which won stickers she hasn't seen yet; remembers them as seen
    const got = [...col.zom, ...col.help, ...col.fun].filter(s => s.got).map(this.id);
    const old = await DB.kget('stk-seen');
    if (!old) { await DB.kset('stk-seen', got); return new Set(); }   // first time: everything she has already is not "new"
    const neu = got.filter(x => !old.includes(x));
    if (neu.length) await DB.kset('stk-seen', old.concat(neu));
    return new Set(neu);
  },
  src: s => s.k === 'zom' ? `art/zombies/${s.v}.webp` : ICON(s.v),
  locked(b, how) { Sound.play('boop'); toast('🔒 ' + noEmoji(how), 2600); Voice.say(how); b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle'); },

  /* cut a drawing out of its paper and give it a white sticker edge (like a real die-cut sticker) */
  async fromCanvas(src) {
    const S = Math.min(1, 900 / Math.max(src.width, src.height)), W = Math.round(src.width * S), H = Math.round(src.height * S);
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0, W, H);
    const im = g.getImageData(0, 0, W, H), p = im.data;
    // the paper colour is whatever the corners are; wipe it out from the edges inwards (holes inside the drawing stay)
    const bg = [0, W - 1, (H - 1) * W, H * W - 1].map(i => [p[i * 4], p[i * 4 + 1], p[i * 4 + 2]]).sort((a, b) => (b[0] + b[1] + b[2]) - (a[0] + a[1] + a[2]))[0];
    const near = i => Math.abs(p[i * 4] - bg[0]) + Math.abs(p[i * 4 + 1] - bg[1]) + Math.abs(p[i * 4 + 2] - bg[2]) < 60;
    const seen = new Uint8Array(W * H), stack = [];
    for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x);
    for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1);
    while (stack.length) {
      const i = stack.pop(); if (seen[i] || !near(i)) continue;
      seen[i] = 1; p[i * 4 + 3] = 0;
      const x = i % W;
      if (x > 0) stack.push(i - 1); if (x < W - 1) stack.push(i + 1);
      if (i >= W) stack.push(i - W); if (i < W * (H - 1)) stack.push(i + W);
    }
    g.putImageData(im, 0, 0);
    // trim to what is left
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (p[(y * W + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0 || (x1 - x0) * (y1 - y0) < 200) return null;
    const pad = 16, ow = x1 - x0 + 1 + pad * 2, oh = y1 - y0 + 1 + pad * 2;
    const sil = document.createElement('canvas'); sil.width = ow; sil.height = oh;
    const sg = sil.getContext('2d'); sg.drawImage(c, x0, y0, ow - pad * 2, oh - pad * 2, pad, pad, ow - pad * 2, oh - pad * 2);
    sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#fff'; sg.fillRect(0, 0, ow, oh);
    const out = document.createElement('canvas'); out.width = ow; out.height = oh;
    const og = out.getContext('2d');
    for (let a = 0; a < 24; a++) og.drawImage(sil, Math.cos(a / 24 * Math.PI * 2) * 10, Math.sin(a / 24 * Math.PI * 2) * 10);
    og.drawImage(c, x0, y0, ow - pad * 2, oh - pad * 2, pad, pad, ow - pad * 2, oh - pad * 2);
    return canvasToBlob(out, 'image/png');
  },
};

routes.stickers = async () => {
  const fam = await Family.list(), mine = await Stickers.mine(), col = await Stickers.collection(), neu = await Stickers.fresh(col);
  const all = [...col.zom, ...col.help, ...col.fun], have = all.filter(s => s.got).length + mine.length + fam.length + 4;
  const n = Cam.day();
  const tile = s => `<button class="sb-t ${s.got ? '' : 'locked'} ${neu.has(Stickers.id(s)) ? 'new' : ''}" data-how="${s.got ? '' : esc(s.how)}"><img src="${Stickers.src(s)}" alt="">${s.got ? '' : '<i>🔒</i>'}</button>`;
  const sec = (title, list, extra = '') => `<section class="sb-sec"><h3>${title} <small>${list.filter(s => s.got).length} / ${list.length}</small></h3><div class="sb-grid">${list.map(tile).join('')}${extra}</div></section>`;
  app.innerHTML = `<div class="screen sbook">
    ${bar('My Sticker Book', `You have ${have} stickers! Use them in the 📸 Fun Camera`, '#/')}
    <div class="sb-top"><button class="btn teal" data-go="#/camera">📸 Fun Camera</button><button class="btn gold" data-go="#/draw/${n}/new">🖍️ Draw a sticker</button></div>
    <section class="sb-sec"><h3>✂️ Made by me <small>${mine.length}</small></h3><div class="sb-grid">
      ${mine.map(i => `<div class="sb-t mine"><img src="${blobURL(i)}" alt="">${i.type === 'sticker' ? `<button class="x" data-del="${i.id}" aria-label="Throw away">✕</button>` : ''}</div>`).join('')}
      <button class="sb-t add" data-go="#/draw/${n}/new"><span>🖍️</span><small>Draw, then tap ✂️ Make sticker</small></button></div></section>
    ${fam.length ? `<section class="sb-sec"><h3>👨‍👩‍👧 Our family</h3><div class="sb-grid">${fam.map(m => `<div class="sb-t"><img src="${m.url}" alt=""><small>${esc(m.label)}</small></div>`).join('')}</div></section>` : ''}
    ${sec('🧟 Zombie Guard zombies', col.zom, `<button class="sb-t add" data-go="#/guard"><span>🏮</span><small>Play Zombie Guard</small></button>`)}
    ${sec('🏮 Zombie Guard helpers', col.help)}
    ${sec('🚗 Car bingo, Bao’s Book and treasure', col.fun)}
  </div>`;
  if (neu.size) { confetti(['🌟', '🎉', '✨']); toast(`🎉 ${neu.size} new sticker${neu.size > 1 ? 's' : ''}!`, 2600); }
  $$('.sb-t.locked').forEach(b => b.onclick = () => Stickers.locked(b, b.dataset.how));
  $$('[data-del]').forEach(b => b.onclick = async e => {
    e.stopPropagation(); if (!confirm('Throw away this sticker?')) return;
    await DB.del(b.dataset.del); render();
  });
};
