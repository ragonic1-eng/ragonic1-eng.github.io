// node --test tests/bao-backend.mjs — Bao's edge function with mocked Supabase and Claude responses (no network).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createBaoHandler, cleanTalk, cleanContext, cleanAnswer } from '../supabase/functions/_shared/bao.mjs';

const ROOM = '13c244bf-c3b2-4819-9369-7ae3bdd9817a', KEY = 'a'.repeat(64), ORIGIN = 'https://ragonic1-eng.github.io';
let ENV;
const BASE = { DASHSCOPE_API_KEY: 'test-key', QWEN_BASE_URL: 'https://relay.example/v1', SUPABASE_URL: 'https://db.example', SUPABASE_SERVICE_ROLE_KEY: 'svc' };
function setup({ model, claim = { ok: true }, claude = { stop_reason: 'end_turn', content: [{ type: 'text', text: 'Hi **Mei**! Shall we draw a sheep?' }] }, status = 200 } = {}) {
  ENV = { ...BASE, ...(model ? { BAO_MODEL: model } : {}) };
  const calls = [];
  const fetcher = async (url, opts) => {
    calls.push({ url, body: opts.body && JSON.parse(opts.body) });
    if (url.includes('/rpc/orbit_claim_bao')) return new Response(JSON.stringify(claim));
    return new Response(JSON.stringify(claude), { status });
  };
  return { calls, handler: createBaoHandler({ env: n => ENV[n], fetcher }) };
}
const post = (body, origin = ORIGIN) => new Request('https://fn.example/bao-chat', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: JSON.stringify(body) });
const talk = { roomId: ROOM, roomKey: KEY, messages: [{ role: 'user', text: 'hello bao' }], context: { name: 'Mei', today: 3, days: [{ date: '2026-12-07', title: 'Fly', places: ['Changi'] }] } };

test('answers in plain text after claiming the allowance', async () => {
  const { calls, handler } = setup();
  const r = await handler(post(talk)); const data = await r.json();
  assert.equal(r.status, 200); assert.equal(data.text, 'Hi Mei! Shall we draw a sheep?');
  assert.ok(calls[0].url.endsWith('/rpc/orbit_claim_bao'));
  const sent = calls[1].body; assert.equal(calls[1].url, 'https://relay.example/v1/messages');
  assert.equal(sent.model, 'claude-opus-5-5'); assert.deepEqual(sent.messages, [{ role: 'user', content: 'hello bao' }]);
  assert.match(sent.system, /You are Bao/); assert.match(sent.system, /"tripDay":3/);
  assert.ok(!JSON.stringify(sent).includes(KEY), 'the trip key never reaches the model');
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
test('a refusal becomes a gentle grown-up redirect', async () => {
  const { handler } = setup({ claude: { stop_reason: 'refusal', content: [] } });
  const data = await (await handler(post(talk))).json(); assert.match(data.text, /Mummy or Daddy/);
});
test('provider errors give a friendly message', async () => {
  const { handler } = setup({ status: 500, claude: { error: 'boom' } });
  const r = await handler(post(talk)); assert.equal(r.status, 502); assert.match((await r.json()).error, /nap/);
});
test('a GPT model goes through Chat Completions on the same relay', async () => {
  const { calls, handler } = setup({ model: 'gpt-6.2-sol', claude: { choices: [{ finish_reason: 'stop', message: { content: 'Wow, Mei! Sheep go baa!' } }] } });
  const data = await (await handler(post(talk))).json();
  assert.equal(data.text, 'Wow, Mei! Sheep go baa!'); assert.equal(calls[1].url, 'https://relay.example/v1/chat/completions');
  assert.equal(calls[1].body.messages[0].role, 'system'); assert.equal(calls[1].body.model, 'gpt-6.2-sol');
});
test('cleaners keep only what Bao needs', () => {
  assert.equal(cleanTalk([{ role: 'assistant', text: 'hi' }]), null);
  assert.deepEqual(cleanTalk([{ role: 'assistant', text: 'hi' }, { role: 'user', text: 'a' }, { role: 'user', text: 'b' }]), [{ role: 'user', content: 'a\nb' }]);
  const c = cleanContext({ name: 'Mei<script>', today: 99, made: { drawings: 2, journal: 'yes' } });
  assert.equal(c.name, 'Meiscript'); assert.equal(c.today, 0); assert.deepEqual(c.made, { drawings: 2, stamps: 0, bingo: 0, journal: false });
  assert.equal(cleanAnswer('## Hi\n\n*there*'), 'Hi there');
});
