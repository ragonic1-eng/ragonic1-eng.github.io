// Offline cache for the Taiwan Passport app
const V = 'passport-v66';
const SHELL = ['./', 'index.html', 'style.css', 'sound.js', 'app.js', 'frames.js', 'camera.js', 'zombies.js', 'game.js', 'learn.js', 'stickers.js', 'live.js', 'merge.js', 'diary.js', 'player.js', 'audio/drop.mp3', 'audio/drop2.mp3', 'audio/pop.mp3', 'audio/chime.mp3', 'audio/sparkle.mp3', 'audio/fanfare.mp3', 'audio/boop.mp3', 'audio/bloop.mp3', 'audio/music-sunny.mp3', 'audio/music-calm.mp3', 'audio/music-night.mp3', 'audio/aww.mp3', 'audio/cheer.mp3', 'audio/page-flip.mp3', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'art/bao-wave.svg', 'art/bao-cheer.svg', 'art/bao-think.svg', 'art/bao-sleepy.svg', 'art/bao-blink.svg', 'art/bao-mouth.svg', 'art/taiwan-map.svg'];
// the car-bingo and sticker pictures, so bingo and the memory game work with no signal
const ICONS = '7-eleven balloon beetle big-tree bridge bubble-tea bus butterfly camera capybara carousel chocolate cloud cowboy-hat deer duckling egg ferris-wheel flower fog forest-play fountain goat goose heart home horse hot-pot ice-cream kumquat lantern long-tunnel lunch-box milk-bottle moon mountain mrt-train passport pilot pine-tree plane present rain rainbow rice-field scarf scooter sheep slide snack-stick star strawberry suitcase sunrise taipei-101 taxi teapot teddy train umbrella vase window-seat wooden-toy'.split(' ').map(n => `art/icons/${n}.svg`);
const ZOMBIES = 'zombie lanternhead lanternhead-bare signhead signhead-bare scooter scooter-bare grumble grumble-bare gear-lantern gear-sign gear-scooter gear-board suitcase luggage farmer thief woolly fog pothead kiln goathorn hotspring parade'.split(' ').map(n => `art/zombies/${n}.webp`);
const BOOK = 'cover end day1 day2 day3 day4 day5 day6 day7 bao-cheer bao-wave bao-write bao-peek'.split(' ').map(n => `art/book/${n}.webp`);   // the Memory Book's painted pictures
const COLOR = 'strawberry sheep capybara teapot taipei-101 butterfly duckling goat plane lantern bubble-tea teddy ice-cream home ferris-wheel flower'.split(' ').map(n => `art/color/${n}.svg`);
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.concat(ICONS, COLOR, ZOMBIES, BOOK).map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.hostname.includes('microsoft') || u.hostname.includes('graph')) return;  // never cache sign-in or uploads
  const isFont = u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  if (u.origin !== location.origin && !isFont) return;
  // stale-while-revalidate: instant offline, refresh in the background when online
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: u.origin === location.origin });
    const code = u.origin === location.origin && /(\/|\.html|\.js|\.css)$/.test(u.pathname);
    const net = (code ? fetch(e.request.url, { cache: 'no-cache' }) : fetch(e.request)).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    // the app's own code comes from the network first (so a new version shows at once), the saved copy when offline or slow
    if (code) return hit ? Promise.race([net, new Promise(r => setTimeout(() => r(hit), 4000))]) : net;
    return hit || net;
  }));
});
