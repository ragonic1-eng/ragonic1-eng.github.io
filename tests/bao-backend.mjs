// node --test tests/bao-backend.mjs — Bao's edge function with mocked Supabase and relay responses (no network).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createBaoHandler, cleanTalk, cleanContext, cleanAnswer, parseAnswer, cleanDiary, splitDiary } from '../supabase/functions/_shared/bao.mjs';

const ROOM = '13c244bf-c3b2-4819-9369-7ae3bdd9817a', KEY = 'a'.repeat(64), ORIGIN = 'https://ragonic1-eng.github.io';
let ENV;
const BASE = { DASHSCOPE_API_KEY: 'test-key', QWEN_BASE_URL: 'https://relay.example/v1', SUPABASE_URL: 'https://db.example', SUPABASE_SERVICE_ROLE_KEY: 'svc' };
const GPT_OK = { choices: [{ finish_reason: 'stop', message: { content: 'Wow, **Mei**! Sheep go baa!' } }] };
const CLAUDE_OK = { stop_reason: 'end_turn', content: [{ type: 'text', text: 'Hi **Mei**! Shall we draw a sheep?' }] };
// gpt / claude: [status, body] the relay answers on Chat Completions / Messages.
function setup({ model, claim = { ok: true }, gpt = [200, GPT_OK], claude = [200, CLAUDE_OK] } = {}) {
  ENV = { ...BASE, ...(model ? { BAO_MODEL: model } : {}) };
  const calls = [];
  const fetcher = async (url, opts) => {
    calls.push({ url, body: opts.body && JSON.parse(opts.body) });
    if (url.includes('/rpc/orbit_claim_bao')) return new Response(JSON.stringify(claim));
    const [status, body] = url.endsWith('/chat/completions') ? gpt : claude;
    return new Response(JSON.stringify(body), { status });
  };
  return { calls, handler: createBaoHandler({ env: n => ENV[n], fetcher }) };
}
const post = (body, origin = ORIGIN) => new Request('https://fn.example/bao-chat', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: JSON.stringify(body) });
const talk = { roomId: ROOM, roomKey: KEY, messages: [{ role: 'user', text: 'hello bao' }], context: { name: 'Mei', today: 3, days: [{ date: '2026-12-07', title: 'Fly', places: ['Changi'] }] } };

test('answers with ChatGPT (gpt-6.2-sol) in plain text after claiming the allowance', async () => {
  const { calls, handler } = setup();
  const r = await handler(post(talk)); const data = await r.json();
  assert.equal(r.status, 200); assert.equal(data.text, 'Wow, Mei! Sheep go baa!');
  assert.ok(calls[0].url.endsWith('/rpc/orbit_claim_bao'));
  const sent = calls[1].body; assert.equal(calls[1].url, 'https://relay.example/v1/chat/completions'); assert.equal(calls.length, 2);
  assert.equal(sent.model, 'gpt-6.2-sol'); assert.equal(sent.messages[0].role, 'system');
  assert.deepEqual(sent.messages.slice(1), [{ role: 'user', content: 'hello bao' }]);
  assert.match(sent.messages[0].content, /You are Bao/); assert.match(sent.messages[0].content, /"tripDay":3/);
  assert.ok(!JSON.stringify(sent).includes(KEY), 'the trip key never reaches the model');
});
test('if the relay cannot serve the GPT model, Claude answers instead', async () => {
  const { calls, handler } = setup({ gpt: [404, { error: 'model not found' }] });
  const data = await (await handler(post(talk))).json();
  assert.equal(data.text, 'Hi Mei! Shall we draw a sheep?');
  assert.equal(calls[2].url, 'https://relay.example/v1/messages'); assert.equal(calls[2].body.model, 'claude-opus-5-5');
});
test('a busy relay (429) is not retried on the backup', async () => {
  const { calls, handler } = setup({ gpt: [429, { error: 'busy' }] });
  const r = await handler(post(talk)); assert.equal(r.status, 429); assert.equal(calls.length, 2);
});
test('BAO_MODEL can choose Claude through the Messages API', async () => {
  const { calls, handler } = setup({ model: 'claude-opus-5-5' });
  const data = await (await handler(post(talk))).json();
  assert.equal(data.text, 'Hi Mei! Shall we draw a sheep?'); assert.equal(calls[1].url, 'https://relay.example/v1/messages');
  assert.match(calls[1].body.system, /You are Bao/); assert.equal(calls.length, 2);
});
test('refuses without the trip capability and before any paid call', async () => {
  const { calls, handler } = setup();
  const r = await handler(post({ ...talk, roomKey: 'nope' })); assert.equal(r.status, 401); assert.equal(calls.length, 0);
});
test('rejects other origins', async () => {
  const { handler } = setup(); assert.equal((await handler(post(talk, 'https://evil.example'))).status, 403);
});
test('passes on the daily limit message', async () => {
  const { calls, handler } = setup({ claim: { status: 429, error: 'Bao has talked a lot today' } });
  const r = await handler(post(talk)); assert.equal(r.status, 429); assert.equal(calls.length, 1);
});
test('a refusal or content filter becomes a gentle grown-up redirect', async () => {
  for (const opts of [{ gpt: [200, { choices: [{ finish_reason: 'content_filter', message: { content: null } }] }] },
    { gpt: [200, { choices: [{ finish_reason: 'stop', message: { content: null, refusal: 'no' } }] }] },
    { model: 'claude-opus-5-5', claude: [200, { stop_reason: 'refusal', content: [] }] }]) {
    const { handler } = setup(opts);
    const data = await (await handler(post(talk))).json(); assert.match(data.text, /Mummy or Daddy/);
  }
});
test('provider errors give a friendly message', async () => {
  const { handler } = setup({ gpt: [500, { error: 'boom' }], claude: [500, { error: 'boom' }] });
  const r = await handler(post(talk)); assert.equal(r.status, 502); assert.match((await r.json()).error, /nap/);
});
test('cleaners keep only what Bao needs', () => {
  assert.equal(cleanTalk([{ role: 'assistant', text: 'hi' }]), null);
  assert.deepEqual(cleanTalk([{ role: 'assistant', text: 'hi' }, { role: 'user', text: 'a' }, { role: 'user', text: 'b' }]), [{ role: 'user', content: 'a\nb' }]);
  const c = cleanContext({ name: 'Mei<script>', today: 99, made: { drawings: 2, journal: 'yes' } });
  assert.equal(c.name, 'Meiscript'); assert.equal(c.today, 0); assert.deepEqual(c.made, { drawings: 2, stamps: 0, bingo: 0, journal: false });
  assert.equal(cleanAnswer('## Hi\n\n*there*'), 'Hi there');
});

test('where: only a trip place name and how it was known, never coordinates', () => {
  assert.deepEqual(cleanContext({ where: { place: 'Cingjing 清境', how: 'gps', lat: 24.06, lng: 121.16 } }).where, { place: 'Cingjing 清境', how: 'gps' });
  assert.deepEqual(cleanContext({ where: { place: 'Yilan <b>24.7</b>', how: 'plan' } }).where, { place: 'Yilan bb', how: 'plan' });
  assert.equal(cleanContext({ where: { place: 'Taipei', how: 'wifi' } }).where, null);
  assert.equal(cleanContext({ where: { place: '25.05,121.53', how: 'gps' } }).where, null);
  assert.equal(cleanContext({}).where, null);
});

test('heading: next stop names and minutes only, never coordinates', () => {
  assert.deepEqual(cleanContext({ heading: { to: 'our hotel', minutes: 55, at: '', how: 'gps', lat: 24.06 } }).heading, { to: 'our hotel', minutes: 55, at: '', how: 'gps' });
  assert.deepEqual(cleanContext({ heading: { to: 'Feeling 18 Bakery <b>', minutes: 9999, at: 'SUHU Café', how: 'wifi' } }).heading, { to: 'Feeling 18 Bakery b', minutes: 0, at: 'SUHU Café', how: 'plan' });
  assert.equal(cleanContext({ heading: { to: '24.06,121.16', minutes: 5 } }).heading, null);
  assert.equal(cleanContext({ heading: 'Taipei' }).heading, null);
  assert.equal(cleanContext({}).heading, null);
});

const PIC = 'data:image/jpeg;base64,' + 'A'.repeat(4000);
test('a photo goes with her latest question: image_url for ChatGPT, an image block for Claude', async () => {
  let { calls, handler } = setup();
  let r = await handler(post({ ...talk, image: PIC })); assert.equal(r.status, 200);
  const last = calls[1].body.messages.at(-1);
  assert.equal(last.content[1].image_url.url, PIC); assert.match(last.content[0].text, /showing you this photo\. hello bao/);
  ({ calls, handler } = setup({ model: 'claude-opus-5-5' }));
  await handler(post({ ...talk, image: PIC }));
  const c = calls[1].body.messages.at(-1).content;
  assert.deepEqual(c[0], { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: 'A'.repeat(4000) } });
  assert.match(calls[1].body.system, /Photos she shows you/);
});
test('photos: anything that is not a small picture is refused before any paid call', async () => {
  for (const image of ['https://evil.example/x.jpg', 'data:image/svg+xml;base64,AAAA', 'data:image/jpeg;base64,' + 'A'.repeat(900000)]) {
    const { calls, handler } = setup();
    const r = await handler(post({ ...talk, image })); assert.ok([400, 413].includes(r.status)); assert.equal(calls.length, 0);
  }
  const { handler } = setup();
  assert.equal((await handler(post({ ...talk, context: { ...talk.context, pad: 'x'.repeat(30000) } }))).status, 413);
});

test('notes for the app are taken out of the spoken words', () => {
  const a = parseAnswer('Ooh, it has **stripes**! Is it big or small?\n[[choices: Big | Small <b> | Tiny one | Extra]]\n[[cheer]] [[remember: loves capybaras]]');
  assert.equal(a.text, 'Ooh, it has stripes! Is it big or small?'); assert.deepEqual(a.choices, ['Big', 'Small b', 'Tiny one']);
  assert.equal(a.cheer, true); assert.equal(a.remember, 'loves capybaras');
  assert.deepEqual(parseAnswer('Hi! [[choices: only one]] [[remember: room 207]]'), { text: 'Hi!', choices: [], cheer: false, remember: '', mission: '' });
  assert.deepEqual(parseAnswer('Explorer mission! Find a duck! [[mission: a <b>duck</b>]] [[choices: Yes | No]]'), { text: 'Explorer mission! Find a duck!', choices: [], cheer: false, remember: '', mission: 'a bduckb' });
});
test('game and likes reach the model only when they are clean', async () => {
  const c = cleanContext({ game: 'riddle', likes: ['capybaras <3', 12, 'x'.repeat(200)] });
  assert.equal(c.game, 'riddle'); assert.deepEqual(c.likes.slice(0, 1), ['capybaras 3']); assert.equal(c.likes[1].length, 60);
  assert.equal(cleanContext({ game: 'poker' }).game, '');
  const { calls, handler } = setup({ gpt: [200, { choices: [{ finish_reason: 'stop', message: { content: 'Is it a sheep? [[choices: Yes | No]]' } }] }] });
  const data = await (await handler(post({ ...talk, context: { ...talk.context, game: 'riddle' } }))).json();
  assert.deepEqual(data, { text: 'Is it a sheep?', choices: ['Yes', 'No'], cheer: false, remember: '', mission: '' });
  assert.equal(cleanContext({ game: 'explore' }).game, 'explore');
  assert.match(calls[1].body.messages[0].content, /"game":"riddle"/);
});

test('keeps 30 turns of today\'s chat, the Bao guesses game and the drink reminder flag', () => {
  const list = Array.from({ length: 41 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', text: 'turn ' + i }));
  const kept = cleanTalk(list);
  assert.equal(kept[kept.length - 1].content, 'turn 40'); assert.ok(kept.length >= 29 && kept.length <= 30);
  assert.equal(cleanContext({ game: 'guess' }).game, 'guess');
  assert.equal(cleanContext({ drink: true }).drink, true); assert.equal(cleanContext({ drink: 'yes' }).drink, false);
});

test('a curious question is looked up on the web, and Bao answers from what was found', async () => {
  const ask = { choices: [{ finish_reason: 'stop', message: { content: 'Ooh, good question! Let me look it up! [[search: how many airports are there in Taiwan]]' } }] };
  const found = { stop_reason: 'end_turn', content: [{ type: 'server_tool_use', name: 'web_search' }, { type: 'web_search_tool_result', content: [] }, { type: 'text', text: 'Wow, Mei! Taiwan has about 17 airports ' }, { type: 'text', text: 'for passenger planes! [[cheer]]' }] };
  const { calls, handler } = setup({ gpt: [200, ask], claude: [200, found] });
  const data = await (await handler(post({ ...talk, messages: [{ role: 'user', text: 'how many airports in Taiwan' }] }))).json();
  assert.equal(data.text, 'Wow, Mei! Taiwan has about 17 airports for passenger planes!'); assert.equal(data.cheer, true); assert.ok(!data.search);
  const s = calls[2]; assert.equal(s.url, 'https://relay.example/v1/messages'); assert.equal(s.body.tools[0].name, 'web_search');
  assert.match(s.body.system, /how many airports are there in Taiwan/); assert.ok(!JSON.stringify(s.body).includes(KEY));
});
test('if the look-up fails, Bao says so kindly instead of guessing', async () => {
  const ask = { choices: [{ finish_reason: 'stop', message: { content: 'Let me look it up! [[search: tallest building in Taiwan]]' } }] };
  const { handler } = setup({ gpt: [200, ask], claude: [500, { error: 'down' }] });
  const data = await (await handler(post(talk))).json();
  assert.match(data.text, /couldn't find/); assert.ok(!/search/.test(JSON.stringify(data)));
});
test('the prompt lets Bao look up curious questions instead of sending them to a grown-up', async () => {
  const { SYSTEM } = await import('../supabase/functions/_shared/bao.mjs');
  assert.match(SYSTEM, /\[\[search:/); assert.match(SYSTEM, /Never send a fact question to a grown-up/);
});

test('diary: writes her own line for a photo, with the place and Bao\'s words, and no chat prompt', async () => {
  const { calls, handler } = setup({ gpt: [200, { choices: [{ finish_reason: 'stop', message: { content: '"Wow, so many bottles at the wine place! (jiu) I liked the funny statue." [[cheer]]' } }] }] });
  const r = await handler(post({ roomId: ROOM, roomKey: KEY, diary: { place: 'Puli Brewery', day: 'Sun Moon Lake', bao: 'Ooh, what a funny picture!' }, image: 'data:image/jpeg;base64,AAAA' }));
  const data = await r.json(); assert.equal(r.status, 200);
  assert.equal(data.diary, 'Wow, so many bottles at the wine place! I liked the funny statue.');
  const sent = calls[1].body; assert.match(sent.messages[0].content, /holiday diary/); assert.doesNotMatch(sent.messages[0].content, /You are Bao/);
  assert.match(JSON.stringify(sent.messages[1].content), /Puli Brewery/); assert.equal(sent.messages[1].content[1].type, 'image_url');
  assert.ok(!JSON.stringify(sent).includes(KEY));
});
test('diary: needs a photo or Bao\'s words, and the trip link', async () => {
  const { calls, handler } = setup();
  assert.equal((await handler(post({ roomId: ROOM, roomKey: KEY, diary: { place: 'Farm' } }))).status, 400);
  assert.equal((await handler(post({ roomId: ROOM, roomKey: 'no', diary: { bao: 'a sheep' } }))).status, 401); assert.equal(calls.length, 0);
  assert.equal(cleanDiary('  “I saw a sheep !”  '), 'I saw a sheep!');
});
test('diary: also names the main thing, so the book can skip repeats', async () => {
  const { handler } = setup({ gpt: [200, { choices: [{ finish_reason: 'stop', message: { content: 'THING: White Sock!\nI saw my fluffy white sock in the car. It felt so soft!' } }] }] });
  const data = await (await handler(post({ roomId: ROOM, roomKey: KEY, diary: { place: 'On the road', bao: 'A sock!' }, image: 'data:image/jpeg;base64,AAAA' }))).json();
  assert.equal(data.thing, 'white sock'); assert.equal(data.diary, 'I saw my fluffy white sock in the car. It felt so soft!');
  assert.deepEqual(splitDiary('I saw a sheep.'), { thing: '', line: 'I saw a sheep.' });
  assert.deepEqual(splitDiary('cartoon boy I saw a funny sign. We laughed.'), { thing: 'cartoon boy', line: 'I saw a funny sign. We laughed.' });
  assert.deepEqual(splitDiary('sheep\nI saw a fluffy sheep.'), { thing: 'sheep', line: 'I saw a fluffy sheep.' });
  assert.deepEqual(splitDiary('we saw a big sheep and it was so fluffy and soft today.'), { thing: '', line: 'we saw a big sheep and it was so fluffy and soft today.' });
  assert.deepEqual(splitDiary('\u200bTHING: brewery sign I was at Puli Brewery.'), { thing: 'brewery sign', line: 'I was at Puli Brewery.' });
});
