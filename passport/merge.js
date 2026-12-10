/* =========================================================== MERGE: the same photos and drawings on every family device
   The iPad and the phone each keep their own data. Whenever the app is open with internet, each device uploads what it
   made and downloads what it is missing, through the family's private trip link (the one Bao uses). After that both
   devices hold everything, so the Memory Book can be made on either one with no internet.
   - Everything is encrypted on the device first (key made from the trip link); the storage only holds unreadable bytes.
   - Nothing is ever deleted by merging. A thing she deletes on one device stays on the other one.
   - Pages that exist once per day (My Day, Sticker Page, Car Bingo): the newest one is used; if both devices made their
     own, the older one is kept as an extra picture (type 'keep') and is never lost.
   - Progress (badges, stars, stickers seen, Bao's notes) only ever grows: the best of both devices. */
const Merge = {
  busy: false, last: null, again: false,
  ONCE: /^(journal|board|bingo|journey)-\d+$/,                       // one per day: fixed id, with its saved state under the same name
  GROW: /^(badge-\d+|guard7|guard-open|book-seen|stk-seen|match-best|promises|bao-likes)$/,
  skip: id => id === 'book' || id.startsWith('kv-'),         // the PDF is made again from the pieces
  async server() {
    const test = localStorage.getItem('merge-test-url'); if (test) return { url: test, key: 'test' };
    if (!this._cfg) this._cfg = fetch('../config.json', { cache: 'no-cache' }).then(r => r.json()).then(c => ({ url: String(c.supabaseUrl).replace(/\/$/, '') + '/functions/v1/passport-sync', key: c.supabaseKey }));
    return this._cfg.catch(e => { this._cfg = null; throw e; });
  },
  async ask(action, names) {
    const [cfg, room] = await Promise.all([this.server(), DB.kget('bao-room')]);
    const r = await fetch(cfg.url, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: cfg.key }, body: JSON.stringify({ roomId: room.id, roomKey: room.key, action, names }), signal: AbortSignal.timeout(40000), referrerPolicy: 'no-referrer' });
    const data = await r.json().catch(() => ({})); if (!r.ok) throw new Error(data.error || 'merge ' + r.status);
    return data;
  },
  async key() {
    const room = await DB.kget('bao-room');
    if (this._key && this._keyOf === room.key) return this._key;
    const raw = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('passport-merge|' + room.key));
    this._keyOf = room.key; return this._key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  },
  // One thing (with any pictures inside it) -> encrypted bytes, and back.
  async pack(obj) {
    const blobs = [], meta = new TextEncoder().encode(JSON.stringify({ s: null, m: obj }, (k, v) => v instanceof Blob ? { $b: blobs.push(v) - 1, t: v.type } : v).replace('"s":null', '"s":' + JSON.stringify(blobs.map(b => b.size))));
    const head = new Uint8Array(4); new DataView(head.buffer).setUint32(0, meta.length);
    const plain = await new Blob([head, meta, ...blobs]).arrayBuffer(), iv = crypto.getRandomValues(new Uint8Array(12));
    return new Blob([iv, await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await this.key(), plain)]);
  },
  async unpack(buf) {
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(buf, 0, 12) }, await this.key(), new Uint8Array(buf, 12));
    const n = new DataView(plain).getUint32(0), text = new TextDecoder().decode(new Uint8Array(plain, 4, n)), sizes = JSON.parse(text).s, at = [];
    let o = 4 + n; for (const s of sizes) { at.push(o); o += s; }
    return JSON.parse(text, (k, v) => v && typeof v === 'object' && Number.isInteger(v.$b) ? new Blob([plain.slice(at[v.$b], at[v.$b] + sizes[v.$b])], { type: v.t || '' }) : v).m;
  },
  // Progress only grows: bigger numbers, more ticks, longer lists. (The memory-game record is the smallest number.)
  grow(k, a, b) {
    if (a === undefined || a === null) return b; if (b === undefined || b === null) return a;
    if (k === 'match-best') return Math.min(a, b);
    if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
    if (typeof a === 'boolean' || typeof b === 'boolean') return !!a || !!b;
    if (Array.isArray(a) && Array.isArray(b)) { const seen = new Set(a.map(x => JSON.stringify(x))); return a.concat(b.filter(x => !seen.has(JSON.stringify(x)))); }
    if (typeof a === 'object' && typeof b === 'object') { const out = { ...a }; for (const key of Object.keys(b)) out[key] = this.grow('', a[key], b[key]); return out; }
    return a || b;
  },
  async pool(list, fn) { let i = 0; await Promise.all([0, 1, 2].map(async () => { while (i < list.length) await fn(list[i++]); })); },
  async fetchOne(url) { const r = await fetch(url, { signal: AbortSignal.timeout(120000) }); if (!r.ok) throw new Error('download ' + r.status); return this.unpack(await r.arrayBuffer()); },
  async send(names, things) {
    for (let i = 0; i < names.length; i += 20) {
      const part = names.slice(i, i + 20), { urls } = await this.ask('up', part);
      await this.pool(part, async n => {
        if (!urls[n]) { this.seen[n] = 1; return; }   // already in the storage
        const r = await fetch(urls[n], { method: 'PUT', headers: { 'Content-Type': 'application/octet-stream', 'x-upsert': 'true' }, body: await this.pack(await things(n)), signal: AbortSignal.timeout(180000) });
        if (!r.ok) throw new Error('upload ' + r.status);
        this.seen[n] = 1; this.sent++;
      });
      await DB.kset('merge-seen', this.seen);
    }
  },
  kick(ms = 8000) { clearTimeout(this._t); this._t = setTimeout(() => this.run(), ms); },
  async run() {
    if (this.busy) { this.again = true; return this.last; }
    const room = await DB.kget('bao-room');
    if (!room) return this.last = { state: 'off' };
    if (navigator.onLine === false) return this.last = { ...(await DB.kget('merge-last')), state: 'offline' };
    this.busy = true; this.sent = 0; let got = 0;
    try {
      const me = (await DB.kget('merge-device')) || uid(); await DB.kset('merge-device', me);
      this.seen = (await DB.kget('merge-seen')) || {};
      const remote = (await this.ask('list')).items.map(i => i.name), has = new Set(remote);
      const split = n => { const d = n.lastIndexOf('.'); return [n.slice(0, d), Number(n.slice(d + 1))]; };
      // 1. Bring in what the other device made.
      const fresh = remote.filter(n => !this.seen[n] && split(n)[0] !== 'kv-' + me), theirs = [];
      for (let i = 0; i < fresh.length; i += 50) {
        const part = fresh.slice(i, i + 50), { urls } = await this.ask('down', part);
        await this.pool(part.filter(n => urls[n]), async n => {
          const [id, upd] = split(n), thing = await this.fetchOne(urls[n]);
          if (id.startsWith('kv-')) theirs.push(thing);
          else {
            const mine = await DB.get(id), mineKnown = mine && this.seen[id + '.' + mine.updated];
            const keep = async it => { if (it && it.blob) { const c = { ...it, id: `keep-${id}-${it.updated}`, type: 'keep', was: it.type, name: 'other-device-' + (it.name || id) }; delete c.$kv; await DB.tx('items', 'readwrite', s => s.put(c)); } };
            if (mine && mine.updated >= upd) { if (this.ONCE.test(id) && mine.updated > upd && !mineKnown) await keep(thing); }   // mine is newer: theirs stays as an extra picture
            else {
              if (mine && this.ONCE.test(id) && !mineKnown) await keep(mine);
              const kv = thing.$kv; delete thing.$kv; thing.synced = false;
              await DB.tx('items', 'readwrite', s => s.put(thing));
              if (kv !== undefined && this.ONCE.test(id)) await DB.kset(id, kv);
              got++;
            }
          }
          this.seen[n] = 1;
        });
        await DB.kset('merge-seen', this.seen);
      }
      // 2. Progress: the best of both.
      const keys = await DB.tx('kv', 'readonly', s => s.getAllKeys()), mineKv = { grow: {}, once: {} };
      for (const k of keys) if (typeof k === 'string') { if (this.GROW.test(k)) mineKv.grow[k] = await DB.kget(k); else if (this.ONCE.test(k)) mineKv.once[k] = await DB.kget(k); }
      for (const t of theirs) {
        for (const [k, v] of Object.entries(t.grow || {})) if (this.GROW.test(k)) { const best = this.grow(k, mineKv.grow[k], v); if (JSON.stringify(best) !== JSON.stringify(mineKv.grow[k])) { mineKv.grow[k] = best; await DB.kset(k, best); } }
        for (const [k, v] of Object.entries(t.once || {})) if (this.ONCE.test(k) && (mineKv.once[k] === undefined || this.newer(k, v, mineKv.once[k]))) { mineKv.once[k] = v; await DB.kset(k, v); }   // a page she started there and not here, or a diary page she changed there later
      }
      // 3. Send what this device made (or changed) that the storage doesn't have yet.
      const items = (await DB.all()).filter(i => !this.skip(i.id) && /^[A-Za-z0-9_-]{1,64}$/.test(i.id) && Number.isFinite(i.updated));
      const todo = items.filter(i => !has.has(i.id + '.' + i.updated) && !remote.some(n => split(n)[0] === i.id && split(n)[1] > i.updated));
      await this.send(todo.map(i => i.id + '.' + i.updated), async n => {
        const it = { ...(await DB.get(split(n)[0])) }; delete it.synced; delete it.syncedAt;
        if (this.ONCE.test(it.id)) { const kv = await DB.kget(it.id); if (kv !== undefined) it.$kv = kv; }
        return it;
      });
      const kvText = JSON.stringify(mineKv);
      if (kvText !== await DB.kget('merge-kv-sent')) { const n = `kv-${me}.${Date.now()}`; await this.send([n], async () => mineKv); await DB.kset('merge-kv-sent', kvText); todo.push({ id: 'kv-' + me, updated: split(n)[1] }); }
      // 4. Tidy: drop older copies of things that now have a newer copy in the storage.
      const old = remote.filter(n => todo.some(i => i.id === split(n)[0] && i.updated > split(n)[1]));
      for (let i = 0; i < old.length; i += 100) await this.ask('del', old.slice(i, i + 100)).catch(() => {});
      for (const n of old) delete this.seen[n];
      await DB.kset('merge-seen', this.seen);
      this.last = { state: 'ok', at: Date.now(), count: items.length, got, sent: this.sent };
      await DB.kset('merge-last', this.last);
      if (got) { toast(`📥 ${got} new ${got === 1 ? 'thing' : 'things'} from the other device`, 3500); if (/^#\/($|day\/|photos\/|stickers)/.test(location.hash || '#/')) render(); }
    } catch (e) {
      console.warn('merge', e); this.last = { ...(await DB.kget('merge-last')), state: 'error', error: String(e.message || e).slice(0, 120) };
    } finally { this.busy = false; if (this.again) { this.again = false; this.kick(3000); } }
    return this.last;
  },
  // Diary pages (journey-N) carry the time of their last edit: the newest one wins on every device.
  newer: (k, theirs, mine) => /^journey-/.test(k) && Number.isFinite(theirs?.at) && theirs.at > (Number.isFinite(mine?.at) ? mine.at : 0),
  async statusText() {
    const room = await DB.kget('bao-room'), l = this.last || (await DB.kget('merge-last')) || {};
    if (!room) return 'Off. Connect the family trip link (in the Bao box above) on both devices to turn it on.';
    const when = l.at ? new Date(l.at).toLocaleString('en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    if (this.busy) return 'Merging now…';
    if (l.state === 'error') return `Could not merge just now (${l.error}). It tries again by itself.` + (when ? ` Last good merge: ${when}.` : '');
    if (navigator.onLine === false) return when ? `No internet. Everything up to ${when} is on this device.` : 'No internet yet. It merges by itself when there is.';
    return when ? `✅ Merged ${when}: ${l.count} things on this device.` : 'On. It merges by itself when the app is open with internet.';
  },
};
window.addEventListener('online', () => Merge.kick(2000));
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') Merge.kick(2000); });
setInterval(() => { if (document.visibilityState === 'visible') Merge.kick(0); }, 120000);
Merge.kick(3000);
