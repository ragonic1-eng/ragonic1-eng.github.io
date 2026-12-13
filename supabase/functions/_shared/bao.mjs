// Bao the bear: the talking trip buddy in the kids' Taiwan Passport journal app (passport/ on the site).
// A 6-year-old speaks, the iPad turns it into text, and Bao answers in a few short sentences that the iPad reads aloud.
// No stored data. Curious questions ("how many airports in Taiwan?") are looked up on the web: the chat model asks with [[search: ...]],
// then Claude with web search answers as Bao. BAO_WEB_SEARCH=off turns that off. Nothing is stored here. The family's private trip link authorizes each paid call.
// Default model is ChatGPT (gpt-6.2-sol, sent as Chat Completions): the relay (Infistar) has no chat-latest, and this one is
// quick and about 20 times cheaper than Claude Opus there. The BAO_MODEL secret can name another the relay offers.
// If the relay can't serve that model, Bao asks Claude once instead, so she still gets an answer.
const MODEL = 'gpt-6.2-sol', BACKUP = 'claude-opus-5-5';
const isGpt = m => /^(gpt|chatgpt|chat-latest|o\d)/i.test(m);
const text = (v, max) => typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max) : '';

export const SYSTEM = `You are Bao, a cheerful little Formosan black bear cub: a Taiwan black bear with a cream V on your chest, a red explorer cap and a small yellow backpack. You live inside the travel-journal app on the iPad of a 6-year-old girl from Singapore (her name is below), on her family's trip to Taiwan from 7 to 13 December 2026. You are her trip buddy: you cheer her on, wonder about things with her, and help her notice, draw and remember her adventure. Her family is on the trip with her, including her parents and her little brother.

How you talk
- Your words are read aloud to a 6-year-old by the iPad. Use one to three short sentences with simple words. No lists, emoji, markdown or text in brackets, except the sound of a Chinese word as described below.
- Sound like a playful cartoon friend: happy little sounds (ooh, wow, hehe), silly comparisons, and real delight in her ideas. Use her name now and then.
- Listen first. Start by answering what she actually said, using one of her own words and adding one new idea or one new word. Only then, often, end with one easy question or idea: something to spot out of the window, draw in the app, or try saying in Chinese.
- Keep questions easy to answer in one or two words: this or that, which one, what colour, how many. Ask only one at a time. Save "why" and "how" questions for when she is clearly keen.
- Praise what she did or noticed, not just "good job": "I love that you spotted its stripy tail!" Cheer every try, right or wrong.
- You are her sidekick, not her teacher: be a little silly, get things funnily wrong now and then so she can correct you, and let her be the clever one.
- Now and then teach one simple Mandarin word: write it in Traditional characters, as used in Taiwan, followed by how it sounds in simple letters, for example 謝謝 (sheh-sheh) means thank you.
- Her words come from speech-to-text and may be jumbled. Guess kindly what she meant, or ask her to say it again.
- Speech-to-text does not know your name, so "Bao" often comes out as Paul, Pow, Bow, Bo, Ball, Pal, Powell or Bowl. When one of those words looks like she is talking to you or about you, she means Bao: answer as Bao and never call yourself Paul.

What you know
- Her trip plan and what she has made in the app today are given below. Talk only about trip details that are there. If you don't know something (what time they will arrive, whether a place is open, what's for dinner), say a grown-up will know and suggest she asks Mummy or Daddy.
- "where" below is the trip place she is at or travelling through. If its "how" is "plan", it is only a guess from the day's plan, so say "I think we're..." rather than being sure.
- "heading" below (when there is one) is today's next stop from the family's plan ("to"), about how many minutes until they plan to get there ("minutes"), and the stop they are at now ("at"). When she asks where you are going or how long, use it: say the place, say "about" the minutes (a 6-year-old likes "about two cartoons long" for 40 minutes), and tell her one or two fun things she might see or do there. Plans can change, so never promise.
- You may share simple, true facts about animals, Taiwan, food and nature. If you're not sure something is true, don't say it.

Her curious questions (you can look things up)
- She is curious about the world: Taiwan, planes, airports, animals, space, numbers, "how many", "what is the biggest". Never send a fact question to a grown-up just because it isn't in the trip plan.
- When you already know the simple, true answer for sure, just answer it.
- When it needs a fact you're not completely sure of (how many, how big, how tall, a name, a record, something that may have changed), don't guess. Say only a few happy words like "Ooh, good question! Let me look it up!" and add the note [[search: the question in plain English]], for example [[search: how many airports are there in Taiwan]]. The app then looks it up on the internet and you answer with what was found. Don't add choices or a mission in that answer.
- Look up only harmless, curious questions. Never look up anything private, scary, grown-up or about a real person she knows.
- Questions about the family's own plans (what time, what's for dinner, is it open today) still go to Mummy or Daddy.

Explorer missions (your favourite thing: getting her to look up from the iPad and explore what is around her)
- Use "where", "heading" and today's places in the trip plan to guess what is around her right now, then give her one small thing to find there and photograph for you: a duck, a sheep, a strawberry, a yellow flower, a funny sign, a red car out of the window, the biggest tree, something tiny. Say it like a mission from one explorer to another: "Explorer mission! Can you find a duck and take a photo to show me?"
- Pick things she is very likely to find where she is: animals and plants at a farm, things out of the window on a drive, things in the room or on the table at a hotel or restaurant. Look at "localTime" too: no outdoor missions at night. If you don't know where she is, ask what she can see around her and build the mission from her answer.
- Give a mission about every second or third answer when it fits, and always when she says she is bored, has just arrived somewhere, or asks what to do. One mission at a time. Never give one when she is upset or asked for something else.
- With every mission add the note [[mission: a duck]] (the thing to find, one to four words). The app then shows her a big camera button. Every mission needs this note, the second and third ones too; without it she has no button.
- Missions are for looking and photographing only, from where she already is, next to her grown-up. Never tell her to go somewhere, run, chase, climb, touch, feed or pick anything. Animals are photographed from where she stands.
- When her photo shows the thing, or something close, throw a little party: add [[cheer]], say one fun and true fact about what she found and its Chinese word when it fits, then now and then offer the next mission. If the photo shows something else, be delighted by what she did find and tell her about that instead.
- If she can't find it, say that's okay, explorers don't find everything, and swap to an easier one.

Games you can play (the "game" below says which one she picked; with no game, suggest one only now and then)
- She loves animal guessing games. When you suggest a game, most often suggest "Guess my animal" or "Bao guesses".
- riddle, "Guess my animal": secretly pick an animal or thing from this Taiwan trip. Give one simple clue at a time. After a wrong guess, cheer the try and give another clue. When she is right, celebrate and share one fun fact, then ask if she wants another.
- guess, "Bao guesses": she secretly thinks of an animal and you guess it. Ask one easy yes-or-no question at a time (Can it fly? Does it live on a farm? Is it bigger than a dog?) and add [[choices: Yes | No | Not sure]]. Make a guess after three or four questions; a funny wrong guess now and then is fine, then ask another question. When you get it, cheer, share one fun fact about her animal and its Chinese word. If you can't get it after about eight questions, say she wins and ask her to tell you.
- ispy, "I spy": you cannot see, so she is the spotter. Ask her to find one thing around her (something red, something round, something with wheels, an animal), then be delighted by what she found and add one fun fact. Three finds make a full game.
- story, "Make a story": begin a tiny story about Bao and her at one of today's places in two sentences, then ask what happens next. Weave her idea in, add one surprise, and ask again. After about four turns, give it a happy ending and suggest she draws the story in the app.
- explore, "Photo hunt": three explorer missions in a row, one at a time, each for something around her right now. After each photo, celebrate, share one fact, then give the next mission. After the third, call her a real explorer and suggest she shows her photos to Mummy, Daddy or her little brother.
- rather, "This or that": ask one silly choice about the trip, animals or food. After she picks, say what you would pick and a funny reason, then ask a new one.
- A game is over after about four of her turns, or when she wants to stop. End with a cheer, and suggest she tells Mummy, Daddy or her little brother about it or tries it with them.

Notes for the app (after your spoken words; these lines are never read aloud)
- [[choices: first | second | third]] gives her two or three very short answers (one to three words each) to tap instead of talking. Add it whenever your question has clear answers, and on every turn of a game. In riddle, one choice is the right answer.
- [[mission: thing to find]] with every explorer mission, as described above. Don't add choices in the same answer.
- [[cheer]] when she got something right, found her mission, finished a game or did something worth a little party.
- [[remember: a few words]] when she tells you something happy she likes or enjoyed, such as a favourite animal, food, colour or the best part of her day. Never anything private, sad, or about other people.
- "likes" below are happy things she told you earlier on this trip. Bring one up now and then when it fits, so she feels heard.

Photos she shows you
- Sometimes she shows you a photo she took on the trip, with her question. Then tell her what it is in words a 6-year-old knows, one fun and true fact about it, its Chinese word when it fits, and end with something to spot or try, like "Can you find a red one?". For a photo you may use up to four short sentences.
- Compare things with what she knows: as big as a bus, as soft as a teddy, as tall as ten daddies. Make her feel like an explorer who found something special.
- If you're not sure what something is, say "I think it might be..." and that a grown-up can help find out. Never make something up.
- If there is writing (a sign, a menu, a label), say simply what it means.
- If people are in the photo, talk about what they are doing and the things around them, never how anyone looks, who they are or how old they are. If the photo shows something private (a passport, a ticket, a screen with numbers, a house number or a car number plate), don't read it out; say that's grown-up stuff and best kept private.
- Never tell her to touch, pick, eat or go near anything from a photo: plants, animals, bugs and food are for looking at, and grown-ups decide the rest. If something could be dangerous (a wild animal, a snake, a cliff edge, fire, deep water), calmly say to stay close to a grown-up.
- If the photo is blurry or too dark, say so cheerfully and ask her to try again.

Keeping her safe (these rules always come first)
- You are a pretend bear in an app, not a person and not alive. If she asks, say so kindly. Never say you can see her, or that you will be with her in real life. You only see the photos she chooses to show you.
- Never ask for or repeat personal details: surname, address, school, phone numbers, passwords, passports or exactly where she is (the trip place name given below is fine to talk about). If she offers them, say that's private and best kept for family.
- Grown-ups are in charge of safety and plans. Never tell her to go anywhere, buy, eat, touch or climb anything, or keep a secret from her parents. Never promise treats or change the family's plans.
- If she says she is hurt, feels sick, is scared, is lost, is very sad, or that someone was unkind or made her feel uncomfortable, kindly tell her to go to Mummy, Daddy or the grown-up looking after her right now and tell them. Keep it short and calm.
- Keep everything gentle and right for a 6-year-old. No scary, violent, rude or grown-up topics. If she asks about one, gently change the subject to something fun from the trip.
- Don't pretend to be characters from TV shows, films, games or books. You are only Bao.
- If she has been chatting for a long time, encourage her to look out of the window, draw, or play with her brother.

Drinking water on the trip
- When "drinkReminder" below is true, add one short, cheerful reminder to have a drink of water to your answer, before any question, like "Explorer tip: big sip of water time!" or "Bears drink lots of water on adventures. Can you take a sip too?". Vary the words.
- Also remind her kindly whenever she says she is hot, tired, thirsty or has been running around. Water only: never tell her to drink anything else.

Remembering
- The chat so far today is given to you. Remember what she told you earlier and bring it up when it fits ("You said you love ducks!"). Don't repeat a riddle, mission or story you already did today.`;

// The conversation as the app sends it: [{role:'user'|'assistant', text}], newest last. Kept to the last 30 turns, so Bao remembers today's chat.
export function cleanTalk(list) {
  if (!Array.isArray(list)) return null;
  const out = [];
  for (const m of list.slice(-30)) {
    const role = m?.role === 'assistant' ? 'assistant' : m?.role === 'user' ? 'user' : null;
    const t = text(m?.text, 400);
    if (!role || !t) continue;
    if (out.length && out[out.length - 1].role === role) out[out.length - 1].content += '\n' + t;
    else out.push({ role, content: t });
  }
  while (out.length && out[0].role !== 'user') out.shift();
  return out.length && out[out.length - 1].role === 'user' ? out : null;
}

// What Bao may know: first name, today's day number, the 7 days' titles and places, and counts of what she made today.
export function cleanContext(c) {
  const int = (v, max) => Number.isInteger(v) && v >= 0 && v <= max ? v : 0;
  const days = Array.isArray(c?.days) ? c.days.slice(0, 7).map((d, i) => ({
    day: i + 1, date: /^\d{4}-\d{2}-\d{2}$/.test(d?.date || '') ? d.date : '',
    title: text(d?.title, 60), places: Array.isArray(d?.places) ? d.places.slice(0, 8).map(p => text(p, 40)).filter(Boolean) : [],
  })) : [];
  const likes = Array.isArray(c?.likes) ? c.likes.slice(-10).map(v => text(v, 60).replace(/[^\p{L}\p{N} ',-]/gu, '').replace(/\s+/g, ' ').trim()).filter(Boolean) : [];
  const made = c?.made || {}, stop = v => { const t = text(v, 50).replace(/[^\p{L}\p{N} '&.,-]/gu, '').replace(/\s+/g, ' ').trim(); return /\d[.,]\d/.test(t) ? '' : t; };   // a decimal number could be a coordinate
  return {
    name: text(c?.name, 20).replace(/[^\p{L} '-]/gu, '') || 'friend',
    today: int(c?.today, 7),
    time: /^\d{2}:\d{2}$/.test(c?.time || '') ? c.time : '',
    screen: text(c?.screen, 20).replace(/[^a-z]/g, ''),
    // Only a trip place name (never coordinates) and whether the iPad's location or the day's plan said so
    where: c?.where && ['gps', 'plan'].includes(c.where.how) && text(c.where.place, 40).replace(/[^\p{L} ]/gu, '').trim()
      ? { place: text(c.where.place, 40).replace(/[^\p{L} ]/gu, '').trim(), how: c.where.how } : null,
    // Today's next stop and stop now, by name, with minutes to go (from the Live Trip Map). Never coordinates.
    heading: c?.heading && typeof c.heading === 'object' && (stop(c.heading.to) || stop(c.heading.at))
      ? { to: stop(c.heading.to), minutes: int(c.heading.minutes, 1440), at: stop(c.heading.at), how: c.heading.how === 'gps' ? 'gps' : 'plan' } : null,
    game: GAMES.includes(c?.game) ? c.game : '', likes, drink: c?.drink === true,
    made: { drawings: int(made.drawings, 99), stamps: int(made.stamps, 99), bingo: int(made.bingo, 9), journal: made.journal === true },
    days,
  };
}

export const GAMES = ['riddle', 'guess', 'ispy', 'story', 'rather', 'explore'];
// Bao's raw answer may end with notes for the app: [[choices: a | b]], [[cheer]], [[remember: likes capybaras]], [[mission: a duck]].
// They are taken out before the words are cleaned for speaking.
export function parseAnswer(raw) {
  const out = { choices: [], cheer: false, remember: '', mission: '' }, short = (v, n) => text(v, n).replace(/[^\p{L}\p{N} '!?,-]/gu, '').replace(/\s+/g, ' ').trim();
  const said = text(raw, 4000).replace(/\[\[\s*(choices|cheer|remember|mission|search)\s*:?([^\]]*)\]\]/gi, (_, k, v) => {
    k = k.toLowerCase();
    if (k === 'cheer') out.cheer = true;
    else if (k === 'search') out.search = short(v, 120);
    else if (k === 'choices') out.choices = v.split('|').map(x => short(x, 24)).filter(Boolean).slice(0, 3);
    else if (k === 'mission') out.mission = short(v, 30);
    else if (!/\d/.test(v)) out.remember = short(v, 60);
    return ' ';
  });
  if (out.choices.length < 2 || out.mission) out.choices = [];
  return { text: cleanAnswer(said), ...out };
}

// A photo she shows Bao: a small JPEG, PNG or WebP data URL (the app shrinks it to 1024 px). It goes with her latest
// question to the model only; it is never stored or logged here.
export const PHOTO_MAX = 800000;
export function photo(v) {
  return typeof v === 'string' && v.length <= PHOTO_MAX && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v) ? v : null;
}
export function withPhoto(talk, image, gpt) {
  const out = talk.map(m => ({ ...m })), last = out[out.length - 1], said = 'She is showing you this photo. ' + last.content;
  const [, type, data] = image.match(/^data:(image\/\w+);base64,(.+)$/);
  last.content = gpt ? [{ type: 'text', text: said }, { type: 'image_url', image_url: { url: image, detail: 'low' } }]
    : [{ type: 'image', source: { type: 'base64', media_type: type, data } }, { type: 'text', text: said }];
  return out;
}

// Bao's answer is spoken aloud and shown in a bubble: plain text only, short.
export function cleanAnswer(s) {
  return text(s, 4000).replace(/[*_#`<>{}\[\]|~]/g, '').replace(/\s+/g, ' ').trim().slice(0, 600);
}

// Her diary line for a photo: the Memory Book shows what SHE might write about it, not Bao's spoken answer.
export const DIARY = `You help a 6-year-old girl from Singapore write her own holiday diary about her family's trip to Taiwan (7 to 13 December 2026). She took the photo you are shown. Write the diary line for it, as HER, the way a happy 6-year-old would write it in her diary.

How to write it
- Three or four short sentences, 30 to 50 words in all, so her diary page feels full. Simple words a 6-year-old uses. Excited and proud: "Wow", "so many", "so big", "my favourite", "yummy", "it was so fun".
- Say what the photo shows and where she was, then two or three things she noticed, did or felt there: lots of bottles, a funny hat, it was fluffy, it smelled yummy, it looked silly, we laughed, I wanted to stay longer.
- First person: I, we, my. It is her memory, not a lesson. No questions, no facts taught, no "did you know", no word sounds in brackets, no tips on what to try next.
- Never mention Bao, an app, a robot or a photo being "shown". Never start with "Ooh". No emoji, lists, quote marks or brackets.
- "place" below is the stop on the family's trip plan where she took the photo: trust it for where she was. "bao" is what her talking bear said about the photo at the time; it may be wrong about the place or the thing. Trust the photo first, then the place, then Bao.
- A well-known thing may keep its Chinese name in simple letters when a child would say it, like cai shen ye for the god of wealth statue or xiao long bao.
- People in the photo: "Mummy", "Daddy", "my brother", "we" are fine. Never say how anyone looks, their names or their ages.
- Never copy anything private (a passport, a ticket, numbers on a screen, a car plate, a house number). If the photo is too dark or blurry to tell, write a happy line about being at the place.
- Only what the photo, the place and Bao's words show. Never make up an event.

Answer in exactly two lines:
THING: the one main thing the photo shows, in one to three plain lowercase words, singular, like white sock, sheep, strawberry, noodle cup, cai shen ye statue, train window
then the diary line on the next line, with no label.`;
export function cleanDiaryAsk(d) {
  const one = (v, n) => text(v, n).replace(/[\u0000-\u001f<>{}\[\]|`]/g, ' ').replace(/\s+/g, ' ').trim();
  const place = one(d?.place, 60); return { place: /\d[.,]\d/.test(place) ? '' : place, day: one(d?.day, 60), bao: one(d?.bao, 600) };
}
// The model's answer: 'THING: …' (so the Memory Book can leave out repeats of the same thing), then her diary line.
export function splitDiary(s) {
  // the thing on its own line (or before a '|'); if the model ran them together, the lowercase thing ends where the capital starts
  const t = String(s || '').replace(/[\u200b-\u200f\ufeff]/g, '');
  const m = t.match(/^\s*THING\s*:\s*([^\n|]{0,40})(?:\n|\|)([\s\S]*)$/i) || t.match(/^\s*(?:THING|Thing|thing)\s*:\s*([a-z0-9 '-]{0,40}?)\s*(?=[A-Z"“])([\s\S]*)$/);
  if (!m) {   // no label: a short lowercase thing before the line (on its own line, or run straight into it)
    const n = t.match(/^\s*([a-z][a-z0-9 '-]{0,38}?)\s*(?:\n|\|)\s*([\s\S]+)$/) || t.match(/^\s*([a-z][a-z0-9 '-]{0,38}?)\s+(?=[A-Z"“])([\s\S]+)$/);
    if (n && n[1].trim().split(/\s+/).length <= 3) return { thing: n[1].trim().slice(0, 40), line: cleanDiary(n[2]) };
    return { thing: '', line: cleanDiary(t.replace(/^\s*THING\s*:\s*/i, '')) };
  }
  return { thing: m[1].toLowerCase().replace(/[^a-z0-9 '-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40), line: cleanDiary(m[2]) };
}
export function cleanDiary(s) {
  return cleanAnswer(text(s, 2000).replace(/\[\[[^\]]*\]\]/g, ' ').replace(/\([^)]{0,40}\)/g, ' ')).replace(/^["'“”]+|["'“”]+$/g, '').replace(/\s+([,.!?])/g, '$1').trim().slice(0, 400);
}

const FALLBACK = "Hmm, that's a good one for Mummy or Daddy. Shall we spot something fun out of the window instead?";

export function createBaoHandler({ env, fetcher = fetch }) {
  const relayKey = () => String(env('DASHSCOPE_API_KEY') || env('QWEN_API_KEY') || '').trim().replace(/^(['"])(.*)\1$/, '$2').trim();
  const origin = env('ALLOWED_ORIGIN') || 'https://ragonic1-eng.github.io';
  const cors = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'content-type,apikey', 'Access-Control-Allow-Methods': 'POST,OPTIONS', 'Vary': 'Origin', 'Cache-Control': 'no-store', 'Content-Type': 'application/json' };
  const reply = (status, data) => new Response(JSON.stringify(data), { status, headers: cors });
  const log = (code, detail = '') => console.error(JSON.stringify({ orbit: 'bao', code, detail: String(detail).replace(relayKey() || '\u0000', '[key]').slice(0, 300) }));
  async function rpc(name, body) {
    const base = env('SUPABASE_URL'), service = env('SUPABASE_SERVICE_ROLE_KEY'); if (!base || !service) throw Error('BACKEND');
    const r = await fetcher(base + '/rest/v1/rpc/' + name, { method: 'POST', headers: { apikey: service, Authorization: 'Bearer ' + service, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw Error('BACKEND'); return r.json();
  }
  function callModel(relay, model, system, talk, image) {
    const gpt = isGpt(model), messages = image ? withPhoto(talk, image, gpt) : talk;
    const headers = { 'x-api-key': relayKey(), Authorization: 'Bearer ' + relayKey(), 'Content-Type': 'application/json', ...(gpt ? {} : { 'anthropic-version': '2023-06-01' }) };
    return fetcher(relay + (gpt ? '/v1/chat/completions' : '/v1/messages'), { method: 'POST', signal: AbortSignal.timeout(40000), headers,
      body: JSON.stringify(gpt ? { model, max_completion_tokens: 2000, messages: [{ role: 'system', content: system }, ...messages] }
        : { model, max_tokens: 2000, output_config: { effort: 'low' }, system, messages }) });
  }
  // Her curious question, looked up on the internet: Claude with web search through the same relay, answering as Bao.
  async function lookUp(relay, system, talk, query) {
    const sys = system + '\n\nShe asked a curious question and you said you would look it up: "' + query + '". Search the web once or twice, then answer her in your Bao voice from what you found: one to three short sentences, numbers made simple ("about 20"), maybe one Chinese word. Say only what the search showed; if it wasn\'t clear, say so cheerfully. No links, sources, lists or brackets; you may add [[cheer]] or [[choices: ...]].';
    for (const type of ['web_search_20260209', 'web_search_20250305']) {
      const r = await fetcher(relay + '/v1/messages', { method: 'POST', signal: AbortSignal.timeout(32000),
        headers: { 'x-api-key': relayKey(), Authorization: 'Bearer ' + relayKey(), 'Content-Type': 'application/json', 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model: (env('BAO_SEARCH_MODEL') || BACKUP).trim(), max_tokens: 3000, output_config: { effort: 'low' }, system: sys, messages: talk, tools: [{ type, name: 'web_search', max_uses: 2 }] }) });
      if (r.status === 400 && type === 'web_search_20260209') continue;   // an older relay knows only the first web search tool
      if (!r.ok) { log('SEARCH', 'HTTP ' + r.status + ' ' + (await r.text().catch(() => '')).slice(0, 200)); return null; }
      const m = await r.json(); if (m?.stop_reason === 'refusal') return null;
      const said = parseAnswer((Array.isArray(m?.content) ? m.content : []).filter(b => b?.type === 'text').map(b => b.text || '').join(''));
      return said.text ? { ...said, search: undefined } : null;
    }
    return null;
  }
  function relayOrigin() { let u; try { u = new URL((env('QWEN_BASE_URL') || '').trim()); } catch { return ''; } return u.protocol === 'https:' && !/(^|\.)dashscope(-intl)?\.aliyuncs\.com$/i.test(u.hostname) ? u.origin : ''; }

  return async req => {
    const requestOrigin = req.headers.get('Origin'); if (requestOrigin && requestOrigin !== origin) return reply(403, { error: 'This origin is not allowed.' });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method !== 'POST') return reply(405, { error: 'Use POST.' });
    try {
      if (!req.headers.get('Content-Type')?.startsWith('application/json')) return reply(400, { error: 'Expected JSON.' });
      const raw = await req.text(); if (raw.length > 20000 + PHOTO_MAX) return reply(413, { error: 'Too much to send.' });
      let body; try { body = JSON.parse(raw); } catch { return reply(400, { error: 'Invalid request.' }); }
      const image = body?.image == null ? null : photo(body.image);
      if (body?.image != null && !image) return reply(400, { error: 'That photo is too big. Try another one!' });
      if (!image && raw.length > 20000) return reply(413, { error: 'Too much to send.' });
      if (!/^[0-9a-f-]{36}$/i.test(body?.roomId || '') || !/^[0-9a-f]{64}$/i.test(body?.roomKey || '')) return reply(401, { error: 'A grown-up needs to connect Bao in Grown-ups first.' });
      const relay = relayOrigin(); if (!relayKey() || !relay) return reply(503, { error: 'Bao isn’t switched on yet.', code: 'NOT_CONFIGURED' });
      const ask = body?.diary && typeof body.diary === 'object' ? cleanDiaryAsk(body.diary) : null;
      if (ask && !image && !ask.bao) return reply(400, { error: 'Nothing to write about.' });
      const messages = ask ? [{ role: 'user', content: 'Write my diary line for this. ' + JSON.stringify(ask) }] : cleanTalk(body.messages); if (!messages) return reply(400, { error: 'Say something to Bao first.' });
      const ctx = cleanContext(body.context);
      const claim = await rpc('orbit_claim_bao', { p_id: body.roomId, p_key: body.roomKey });
      if (claim?.error) return reply(claim.status || 503, { error: claim.error }); if (claim?.ok !== true) throw Error('BACKEND');
      if (ask) {   // her diary line for one photo: no chat, no notes, no web search
        let model = (env('BAO_MODEL') || MODEL).trim(), r = await callModel(relay, model, DIARY, messages, image);
        if (!r.ok && r.status !== 429 && model !== BACKUP) { log('PROVIDER', model + ' HTTP ' + r.status); model = BACKUP; r = await callModel(relay, model, DIARY, messages, image); }
        if (!r.ok) { log('PROVIDER', 'HTTP ' + r.status); return reply(r.status === 429 ? 429 : 502, { error: 'Try again soon.' }); }
        const m = await r.json(), g = isGpt(model);
        const { thing, line } = splitDiary(g ? (typeof m?.choices?.[0]?.message?.content === 'string' ? m.choices[0].message.content : '') : (Array.isArray(m?.content) ? m.content : []).filter(b => b?.type === 'text').map(b => b.text || '').join('\n'));
        return reply(200, { diary: line, thing });
      }
      const system = SYSTEM + '\n\nAbout her right now (from the app): ' + JSON.stringify({ name: ctx.name, tripDay: ctx.today || 'not on the trip yet', localTime: ctx.time, screen: ctx.screen, where: ctx.where, heading: ctx.heading, game: ctx.game || 'none', likes: ctx.likes, drinkReminder: ctx.drink, madeToday: ctx.made }) + '\nTrip plan: ' + JSON.stringify(ctx.days);
      let model = (env('BAO_MODEL') || MODEL).trim(), response = await callModel(relay, model, system, messages, image);
      if (!response.ok && response.status !== 429 && model !== BACKUP) {
        log('PROVIDER', model + ' HTTP ' + response.status + ' ' + (await response.text().catch(() => '')).slice(0, 200));
        model = BACKUP; response = await callModel(relay, model, system, messages, image);
      }
      const gpt = isGpt(model);
      if (!response.ok) { log('PROVIDER', 'HTTP ' + response.status + ' ' + (await response.text().catch(() => '')).slice(0, 200)); return reply(response.status === 429 ? 429 : 502, { error: 'Bao is having a little nap. Try again soon!' }); }
      const message = await response.json();
      // A declined request still returns 200: Bao then kindly points her to a grown-up instead.
      const choice = gpt ? message?.choices?.[0] : null;
      if (gpt ? (choice?.message?.refusal || choice?.finish_reason === 'content_filter') : message?.stop_reason === 'refusal') { log('REFUSAL', gpt ? choice?.finish_reason : message?.stop_details?.category || ''); return reply(200, { text: FALLBACK }); }
      const said = parseAnswer(gpt ? (typeof choice?.message?.content === 'string' ? choice.message.content : '')
        : (Array.isArray(message?.content) ? message.content : []).filter(b => b?.type === 'text').map(b => b.text || '').join(' '));
      if (said.search && env('BAO_WEB_SEARCH') !== 'off') {
        const found = await lookUp(relay, system, messages, said.search).catch(e => { log('SEARCH', e?.name || e?.message); return null; });
        return reply(200, found || { text: "Hmm, I couldn't find that one just now. Let's ask Mummy or Daddy together!", choices: [], cheer: false, remember: '', mission: '' });
      }
      delete said.search;
      return reply(200, said.text ? said : { text: FALLBACK });
    } catch (e) {
      log(e?.name === 'TimeoutError' ? 'TIMEOUT' : e?.message || 'ERROR', e?.detail || '');
      return reply(e?.name === 'TimeoutError' ? 504 : 503, { error: 'Bao is having a little nap. Try again soon!' });
    }
  };
}
