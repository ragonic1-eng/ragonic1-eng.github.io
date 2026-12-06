// Street zombies for Night Market Guard: painted cartoon zombies (Higgsfield, Nano Banana 2 and GPT Image 2.6, Dec 2026),
// cut out into sprites in art/zombies/. The game moves them: a waddle and bob when walking, a lean-in chomp when biting,
// a white flash when hit, an icy tint when slowed. Each wears a broken bit of Taiwan street life as armour:
// a red lantern, a 夜市 sign, a scooter or a 小吃 shop board. When it breaks, the zombie switches to its "-bare" picture
// and the gear picture tumbles away.
const Zombies = (() => {
  const TYPES = {
    zombie:      { name: 'Street Zombie', hp: 8, speed: .2, bite: 1.2, desc: 'A grumpy night-market zombie. It stomps and cracks the bricks!' },
    lanternhead: { name: 'Lantern Auntie', gear: 'lantern', shield: 7, hp: 8, speed: .2, bite: 1.2, desc: 'Crashed through the lanterns and wears one as a hat.' },
    signhead:    { name: 'Sign-head Zombie', gear: 'sign', shield: 14, hp: 8, speed: .18, bite: 1.2, desc: 'Smashed through a 夜市 sign and wears it. Knock it off!' },
    scooter:     { name: 'Scooter Zombie', gear: 'scooter', shield: 6, hp: 8, speed: .5, speed2: .2, bite: 1.2, desc: 'Zooms in on a battered scooter. Break it to slow him down!' },
    grumble:     { name: 'Big Grumble', gear: 'board', shield: 24, hp: 60, speed: .1, bite: 3, size: 1.45, boss: true, desc: 'The zombie chef boss. He hides under a 小吃 shop sign!' },
    // the trip worlds: one new zombie and one boss for each day
    suitcase:  { name: 'Suitcase Zombie', hp: 9, speed: .21, bite: 1.2, desc: 'Lost at the airport and stuck to his suitcase. Bonk!' },
    luggage:   { name: 'Lost Luggage Giant', hp: 50, speed: .1, bite: 2.5, size: 1.45, boss: true, summon: ['suitcase', 9], desc: 'A tower of lost bags. Suitcase Zombies keep falling out of it!' },
    farmer:    { name: 'Strawberry Farmer', hp: 10, speed: .2, bite: 1.2, desc: 'Muddy boots and a basket hat full of strawberries.' },
    thief:     { name: 'Strawberry Thief', hp: 48, speed: .17, bite: 2, size: 1.35, boss: true, desc: 'He tiptoes fast with a sack of stolen strawberries. Stop him!' },
    woolly:    { name: 'Woolly Zombie', hp: 16, speed: .16, bite: 1, desc: 'So fluffy that he takes lots of hits. Baa!' },
    fog:       { name: 'Mountain Fog', hp: 52, speed: .12, bite: 2, size: 1.4, boss: true, float: true, desc: 'A grumpy cloud that floats over the grass.' },
    pothead:   { name: 'Pot-head Zombie', hp: 14, speed: .19, bite: 1.3, desc: 'Wears a cracked vase from Yingge as a helmet.' },
    kiln:      { name: 'Kiln Giant', hp: 85, speed: .08, bite: 3, size: 1.5, boss: true, desc: 'A huge hot pottery oven on legs. Super strong and slow!' },
    goathorn:  { name: 'Goat-horn Zombie', hp: 10, speed: .25, bite: 1.2, hop: true, desc: 'Boing! He jumps over the first helper in his way.' },
    hotspring: { name: 'Hot-spring Grumble', hp: 60, speed: .1, bite: 2.5, size: 1.45, boss: true, heal: 1.2, desc: 'He gets better in his warm tub. Keep hitting him!' },
    parade:    { name: 'Zombie Parade Dragon', hp: 110, speed: .09, bite: 3, size: 1.6, boss: true, summon: ['*', 8], desc: 'The biggest boss of all, with zombies marching inside!' },
  };
  const NAMES = ['zombie', 'lanternhead', 'lanternhead-bare', 'signhead', 'signhead-bare', 'scooter', 'scooter-bare', 'grumble', 'grumble-bare',
                 'gear-lantern', 'gear-sign', 'gear-scooter', 'gear-board',
                 'suitcase', 'luggage', 'farmer', 'thief', 'woolly', 'fog', 'pothead', 'kiln', 'goathorn', 'hotspring', 'parade'];
  const url = n => `art/zombies/${n}.webp`;
  const IM = {};   // name -> { img, ice, hit } (the ice and hit versions are tinted copies made once)
  function tinted(img, col) {
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
    return c;
  }
  const ready = Promise.all(NAMES.map(n => new Promise(res => {
    const img = new Image();
    img.onload = () => { IM[n] = { img, ice: tinted(img, 'rgba(120,200,255,.45)'), hit: tinted(img, 'rgba(255,255,255,.55)') }; res(); };
    img.onerror = () => res();
    img.src = url(n);
  })));

  const TALL = 1.22;   // how tall a painting stands, as a share of the size the game asks for (the boss's size is already in s)
  const pic = (type, st) => IM[TYPES[type].gear && !st.gearOn ? type + '-bare' : type];

  // (x, y) is where the feet touch the street; s is the size the game gives (about one street square)
  function draw(g, type, x, y, s, st = {}) {
    const P = pic(type, st); if (!P) return;
    const D = TYPES[type], t = st.t || 0, h = s * TALL, w = h * P.img.naturalWidth / P.img.naturalHeight;
    const riding = type === 'scooter' && st.gearOn;
    const ph = t * (riding ? 14 : 5.5 / (D.size || 1));
    let rot = 0, dy = 0, sx = 1, sy = 1, dx = 0;
    if (D.float && !st.bite) {   // floats: bobs up and down above its shadow
      dy = -h * (.12 + .05 * Math.sin(t * 2.2)); rot = Math.sin(t * 1.3) * .05; sx = 1 + Math.sin(t * 3) * .03;
    } else if (st.bite) {   // lean in and chomp
      const c = Math.sin(t * 11);
      rot = -.16 + c * .05; sx = 1 + Math.max(0, c) * .04; sy = 1 - Math.max(0, c) * .03;
    } else if (riding) {   // a bumpy, wobbly ride
      dy = -Math.abs(Math.sin(ph)) * h * .015; rot = -.04 + Math.sin(ph * .5) * .03;
    } else if (st.walk) {   // waddle: rock side to side and bob on each step
      const b = Math.sin(ph); rot = b * .07; dy = -Math.abs(b) * h * .035; sy = 1 - Math.abs(Math.cos(ph)) * .025; sx = 2 - sy;
    }
    if (st.gearOn && D.gear && st.gearHp < .5) dx = Math.sin(t * 40) * s * .012;   // the gear is nearly off: shaky
    g.save();
    g.fillStyle = 'rgba(30,15,25,.28)'; g.beginPath(); g.ellipse(x, y, w * .36, h * .045, 0, 0, 7); g.fill();
    g.translate(x + dx, y + dy); g.rotate(rot); g.scale(sx, sy);
    g.drawImage(st.cold ? P.ice : P.img, -w / 2, -h, w, h);
    if (st.flash) { g.globalAlpha = .8; g.drawImage(P.hit, -w / 2, -h, w, h); }
    g.restore();
  }

  // The headgear on its own, for the tumble when it breaks. Drawn in "size" units: the game scales by the zombie size
  // and moves down one unit first (except the scooter), so the gear starts at the zombie's head.
  const GEAR = { lantern: [.8, -1], sign: [.95, -1], board: [1.35, -1.05], scooter: [1.15, -.38] };
  function gear(g, kind) {
    const P = IM['gear-' + kind], [w, cy] = GEAR[kind] || [.8, -1]; if (!P) return;
    const h = w * P.img.naturalHeight / P.img.naturalWidth;
    g.drawImage(P.img, -w / 2, cy - h / 2, w, h);
  }

  const card = type => url(type);
  return { TYPES, draw, gear, card, ready };
})();
