// Passport merge: lets the family's iPad and phone hold the same photos, drawings and stamps from the kids' Taiwan Passport app.
// Each device uploads what it made and downloads what it is missing. Everything is encrypted on the device with a key
// made from the private trip link, so this server and its storage only ever hold unreadable bytes. Nothing is deleted
// here except an older copy of the same item after a newer one has arrived. The trip link authorizes every call.
const BUCKET = 'passport', MAX_ITEMS = 4000;
const NAME = /^[A-Za-z0-9_-]{1,64}\.\d{1,16}$/;   // "<item id>.<time it last changed>"
const uuid = v => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
export const cleanNames = list => Array.isArray(list) && list.length && list.length <= 100 && list.every(n => typeof n === 'string' && NAME.test(n)) ? [...new Set(list)] : null;

export function createPassportHandler({ env, fetcher = fetch }) {
  const origin = env('ALLOWED_ORIGIN') || 'https://ragonic1-eng.github.io';
  const cors = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'content-type,apikey', 'Access-Control-Allow-Methods': 'POST,OPTIONS', 'Vary': 'Origin', 'Cache-Control': 'no-store', 'Content-Type': 'application/json' };
  const reply = (status, data) => new Response(JSON.stringify(data), { status, headers: cors });
  const log = (code, detail = '') => console.error(JSON.stringify({ orbit: 'passport', code, detail: String(detail).slice(0, 300) }));
  const base = () => String(env('SUPABASE_URL') || '').replace(/\/$/, '');
  async function call(path, method, body) {
    const service = env('SUPABASE_SERVICE_ROLE_KEY'); if (!base() || !service) throw Error('BACKEND');
    const r = await fetcher(base() + path, { method, headers: { apikey: service, Authorization: 'Bearer ' + service, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) });
    if (!r.ok) { let t = ''; try { t = await r.text(); } catch {} throw Error('BACKEND ' + path.split('/').slice(0, 5).join('/') + ' ' + r.status + ' ' + t.slice(0, 120)); }
    return r.json();
  }
  async function list(room) {
    const out = [];
    for (let offset = 0; offset < MAX_ITEMS + 1000; offset += 1000) {
      const page = await call('/storage/v1/object/list/' + BUCKET, 'POST', { prefix: room, limit: 1000, offset, sortBy: { column: 'name', order: 'asc' } });
      for (const o of page) if (NAME.test(o?.name || '')) out.push({ name: o.name, size: Number(o.metadata?.size) || 0 });
      if (page.length < 1000) break;
    }
    return out;
  }
  return async request => {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return reply(405, { error: 'Use POST.' });
    let input; try { input = await request.json(); } catch { return reply(400, { error: 'The request could not be read.' }); }
    const { roomId, roomKey, action } = input || {};
    if (!uuid(roomId) || typeof roomKey !== 'string' || !/^[0-9a-f]{64}$/i.test(roomKey)) return reply(401, { error: 'Connect the family trip link first.' });
    try {
      const claim = await call('/rest/v1/rpc/orbit_claim_passport', 'POST', { p_id: roomId, p_key: roomKey });
      if (claim?.ok !== true) return reply(claim?.status || 401, { error: claim?.error || 'The family trip link was not accepted.' });
      const room = roomId.toLowerCase();
      if (action === 'list') return reply(200, { items: await list(room) });
      const names = cleanNames(input.names); if (!names) return reply(400, { error: 'Give 1 to 100 item names.' });
      if (action === 'up') {
        const have = await list(room), there = new Set(have.map(o => o.name));
        if (have.length + names.length > MAX_ITEMS) return reply(413, { error: 'The shared storage is full.' });
        const urls = {};   // a name already stored gets no link: it is the same item at the same time, so there is nothing to send
        for (const n of names) if (!there.has(n)) { const s = await call(`/storage/v1/object/upload/sign/${BUCKET}/${room}/${n}`, 'POST', {}); urls[n] = base() + '/storage/v1' + s.url; }
        return reply(200, { urls });
      }
      if (action === 'down') {
        const signed = await call('/storage/v1/object/sign/' + BUCKET, 'POST', { expiresIn: 900, paths: names.map(n => room + '/' + n) });
        const urls = {}; for (const s of signed) if (s?.signedURL && !s.error) urls[String(s.path).slice(room.length + 1)] = base() + '/storage/v1' + s.signedURL;
        return reply(200, { urls });
      }
      if (action === 'del') { await call('/storage/v1/object/' + BUCKET, 'DELETE', { prefixes: names.map(n => room + '/' + n) }); return reply(200, { ok: true }); }
      return reply(400, { error: 'Unknown action.' });
    } catch (e) { log('FAILED', e?.message); return reply(502, { error: 'The shared storage could not be reached. It will try again.' }); }
  };
}
