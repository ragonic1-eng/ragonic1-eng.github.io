// Taiwan Passport sounds. Recorded sounds and two music tracks (audio/*.mp3, made with Higgsfield Seed Audio and
// Sonilo Music) play when they have loaded; until then, or if they fail, the same sounds and a music-box tune are made
// live with Web Audio. Music and sounds can each be switched off on the home screen.
// Note for grown-ups: on an iPhone or iPad the ring/silent switch can mute web sounds.
const Sound = (() => {
  const st = { music: localStorage.getItem('snd-music') !== 'off', sfx: localStorage.getItem('snd-sfx') !== 'off' };
  const MUSIC_VOL = .16;
  let ctx = null, musicBus, synthBus, sfxBus, dryBus, noiseBuf, srcNode = null, srcGain = null, curMood = null, timer = null, nextT = 0, step = 0, loop = 0, ducked = false;

  function init() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    // iPad / iPhone: without this, the ring/silent switch mutes every sound in the app (Safari 16.4+ / iOS 17+)
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    ctx = new AC();
    const master = ctx.createGain(); master.gain.value = .9; master.connect(ctx.destination);
    // a soft echo makes the music box and sparkles shimmer
    const echo = ctx.createDelay(1), fb = ctx.createGain(), wet = ctx.createGain();
    echo.delayTime.value = .27; fb.gain.value = .28; wet.gain.value = .22;
    echo.connect(fb); fb.connect(echo); echo.connect(wet); wet.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(master);
    synthBus = ctx.createGain(); synthBus.connect(musicBus); synthBus.connect(echo);   // only the made-live tune gets the echo
    dryBus = ctx.createGain(); dryBus.gain.value = .85; dryBus.connect(master);          // recorded sounds play dry
    sfxBus = ctx.createGain(); sfxBus.gain.value = .7; sfxBus.connect(master); sfxBus.connect(echo);
    const n = ctx.sampleRate * .25 | 0; noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  // one note: optional pitch glide (f2) and a quieter overtone (partial) for a bell / music-box colour
  function tone(bus, t, f, dur, o = {}) {
    const { type = 'sine', vol = .3, attack = .005, f2 = 0, glide = .06, partial = 0, pvol = .3 } = o;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(f, t); if (f2) osc.frequency.exponentialRampToValueAtTime(f2, t + glide);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    osc.connect(g); g.connect(bus); osc.start(t); osc.stop(t + dur + .05);
    if (partial) tone(bus, t, f * partial, dur * .45, { vol: vol * pvol, attack });
  }
  function hiss(bus, t, dur, vol, freq = 6000, q = 1) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(bus); s.start(t); s.stop(t + dur + .02);
  }

  /* ------------------------------------------------ little sounds */
  const SFX = {
    drop(p = 1) {   // water droplet: a quick rising "bloop", a touch different every time
      const t = ctx.currentTime, b = (520 + Math.random() * 90) * p;
      tone(sfxBus, t, b, .16, { vol: .32, f2: b * 2.6, glide: .07 });
      tone(sfxBus, t + .05, b * 2.2, .09, { vol: .07, f2: b * 3.2, glide: .04 });
    },
    bloop() { const t = ctx.currentTime; tone(sfxBus, t, 300, .22, { vol: .32, f2: 820, glide: .1 }); tone(sfxBus, t + .09, 600, .16, { vol: .14, f2: 1300, glide: .07 }); },
    pop() { const t = ctx.currentTime; tone(sfxBus, t, 1000, .09, { vol: .3, f2: 420, glide: .05 }); hiss(sfxBus, t, .03, .12, 3000, .8); },
    chime() { const t = ctx.currentTime; tone(sfxBus, t, hz(88), .5, { vol: .17, type: 'triangle', partial: 2.01 }); tone(sfxBus, t + .09, hz(95), .7, { vol: .17, type: 'triangle', partial: 2.01 }); },
    sparkle() { const t = ctx.currentTime; [84, 88, 91, 96, 100].forEach((m, i) => tone(sfxBus, t + i * .06, hz(m), .35, { vol: .11, type: 'triangle', partial: 3, pvol: .2 })); },
    fanfare() {
      const t = ctx.currentTime;
      [[72, 0], [76, .12], [79, .24], [84, .36]].forEach(([m, d]) => tone(sfxBus, t + d, hz(m), .4, { vol: .2, type: 'triangle', partial: 2 }));
      [72, 76, 79, 84].forEach(m => tone(sfxBus, t + .5, hz(m), 1.2, { vol: .09, type: 'triangle' }));
    },
    boop() { const t = ctx.currentTime; tone(sfxBus, t, hz(67), .15, { vol: .2, type: 'triangle' }); tone(sfxBus, t + .13, hz(62), .24, { vol: .18, type: 'triangle' }); },
    aww() { SFX.boop(); },
    cheer() { SFX.fanfare(); },
    squeak() { const t = ctx.currentTime; tone(sfxBus, t, 700, .2, { vol: .24, f2: 1500, glide: .08 }); tone(sfxBus, t + .1, 1500, .12, { vol: .11, f2: 1100, glide: .06 }); },
    // Night Market Guard
    pew() { const t = ctx.currentTime; tone(sfxBus, t, 700, .09, { vol: .09, type: 'triangle', f2: 1300, glide: .05 }); },                         // pearl shot
    flick() { const t = ctx.currentTime; tone(sfxBus, t, 900, .14, { vol: .09, type: 'triangle', f2: 450, glide: .1 }); hiss(sfxBus, t, .08, .05, 9000, 2); },   // icy scoop
    zap() { const t = ctx.currentTime; hiss(sfxBus, t, .12, .1, 4500, 3); tone(sfxBus, t, 1400, .1, { vol: .05, type: 'square', f2: 380, glide: .09 }); },
    steam() { const t = ctx.currentTime; hiss(sfxBus, t, .7, .28, 1400, .5); tone(sfxBus, t, 220, .45, { vol: .14, f2: 70, glide: .35 }); },
    flip() {   // a page turning: a papery swish that rises and falls, and a soft landing
      const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noiseBuf; s.loop = true; f.type = 'bandpass'; f.Q.value = .9;
      f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(4200, t + .28); f.frequency.exponentialRampToValueAtTime(1500, t + .6);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.22, t + .12); g.gain.exponentialRampToValueAtTime(.08, t + .4); g.gain.exponentialRampToValueAtTime(.0001, t + .65);
      s.connect(f); f.connect(g); g.connect(sfxBus); s.start(t); s.stop(t + .7);
      tone(sfxBus, t + .55, 150, .14, { vol: .09, f2: 90, glide: .1 });
    },
    zoom() {   // a little car or plane setting off
      const t = ctx.currentTime; tone(sfxBus, t, 260, .45, { vol: .12, type: 'sawtooth', f2: 520, glide: .35 }); hiss(sfxBus, t, .4, .12, 2500, .8);
    },
    poof() { const t = ctx.currentTime; tone(sfxBus, t, 480, .14, { vol: .16, f2: 1150, glide: .1 }); [86, 90, 93].forEach((m, i) => tone(sfxBus, t + .05 + i * .05, hz(m), .22, { vol: .06, type: 'triangle' })); },
  };
  /* ------------------------------------------------ recorded sounds and music (loaded after the first tap) */
  const FILES = { drop: 'drop', drop2: 'drop2', pop: 'pop', chime: 'chime', sparkle: 'sparkle', fanfare: 'fanfare', boop: 'boop',
                  bloop: 'bloop', aww: 'aww', cheer: 'cheer', flip: 'page-flip', sunny: 'music-sunny', calm: 'music-calm', night: 'music-night' };
  const SAMPLE = { drop: () => Math.random() < .5 ? 'drop' : 'drop2', pop: 'pop', chime: 'chime', sparkle: 'sparkle', fanfare: 'fanfare',
                   boop: 'boop', bloop: 'bloop', aww: 'aww', cheer: 'cheer', flip: 'flip' };
  const buf = {}, loading = {};
  function load(k) {
    if (!loading[k]) loading[k] = fetch(`audio/${FILES[k]}.mp3`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(a => new Promise((res, rej) => ctx.decodeAudioData(a, res, rej))).then(b => (buf[k] = b)).catch(() => null);
    return loading[k];
  }
  function play(name, p) {
    if (!st.sfx || !init()) return;
    if (ctx.state !== 'running') { if (!play.wait) { play.wait = 1; ctx.resume().then(() => { play.wait = 0; if (ctx.state === 'running') play(name, p); }).catch(() => { play.wait = 0; }); } return; }
    try {
      const k = typeof SAMPLE[name] === 'function' ? SAMPLE[name]() : SAMPLE[name];
      if (k && buf[k]) {
        const src = ctx.createBufferSource(); src.buffer = buf[k];
        src.playbackRate.value = name === 'drop' ? (p || 1) * (.94 + Math.random() * .12) : name === 'flip' ? .92 + Math.random() * .16 : 1;   // colours step up in pitch; no two page turns alike
        src.connect(dryBus); src.start();
      } else SFX[name](p);
    } catch (e) { /* never let a sound break a tap */ }
  }

  /* ------------------------------------------------ music made live: "Bao's Sunny Steps" (C major, 100 bpm) plays until
     the recordings load; "Lantern Hop" (G major pentatonic, 132 bpm, with drums) is the Night Market Guard game tune */
  const CH = { C: [48, 55, 60, 64], Am: [45, 52, 57, 60], F: [41, 48, 53, 57], G: [43, 50, 55, 59], Em: [40, 47, 52, 55], D: [38, 45, 50, 57] };
  const SUNNY = ['E5 2 G5 2 A5 1 G5 1 E5 2', 'C5 2 D5 1 E5 1 D5 2 - 2', 'F5 2 A5 2 G5 1 F5 1 E5 2', 'D5 2 E5 1 F5 1 G5 4',
                'E5 1 F5 1 G5 2 C6 2 G5 2', 'A5 2 G5 1 E5 1 C5 4', 'D5 1 E5 1 F5 2 A5 2 G5 1 F5 1', 'D5 2 B4 2 D5 4',
                'A5 1 G5 1 F5 2 A5 2 C6 2', 'B5 2 G5 2 D5 4', 'G5 2 E5 1 G5 1 B5 2 G5 2', 'A5 2 E5 2 C5 4',
                'F5 1 G5 1 A5 2 C6 2 A5 2', 'G5 1 A5 1 B5 2 D6 2 B5 2', 'C6 3 G5 1 E5 2 G5 2', 'C6 4 - 4'];
  const HOP = ['G5 1 A5 1 B5 2 D6 2 B5 2', 'A5 2 D5 2 A5 1 B5 1 A5 2', 'G5 1 E5 1 G5 2 B5 2 G5 2', 'E5 2 G5 1 E5 1 D5 4',
               'G5 1 A5 1 B5 2 D6 2 E6 2', 'D6 1 B5 1 A5 2 D5 2 - 2', 'E5 1 G5 1 A5 2 G5 2 E5 2', 'D5 2 E5 2 A5 4',
               'B5 1 B5 1 B5 2 E6 2 B5 2', 'A5 1 G5 1 E5 2 G5 4', 'D6 1 B5 1 G5 2 B5 2 D6 2', 'E6 2 D6 2 A5 4',
               'G5 1 A5 1 G5 1 E5 1 G5 2 A5 2', 'B5 1 A5 1 G5 1 A5 1 D6 4', 'B5 2 A5 2 G5 2 D5 2', 'G5 4 - 4'];
  const midi = s => ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 })[s[0]] + 12 * (+s.slice(-1) + 1);
  function song(tune, prog, bpm, swing, drums) {
    const mel = {};   // eighth index -> [midi, length in eighths]
    tune.forEach((bar, b) => { const p = bar.split(' '); let at = b * 8; for (let i = 0; i < p.length; i += 2) { if (p[i] !== '-') mel[at] = [midi(p[i]), +p[i + 1]]; at += +p[i + 1]; } });
    return { mel, prog, E: 60 / bpm / 2, swing, drums, steps: tune.length * 8 };
  }
  const SONGS = {
    sunny: song(SUNNY, ['C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G', 'F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'C'], 100, .08, false),
    game: song(HOP, ['G', 'D', 'Em', 'C', 'G', 'D', 'C', 'D', 'Em', 'C', 'G', 'D', 'C', 'D', 'G', 'G'], 132, .05, true),
  };
  const ARP = [0, 2, 1, 3, 2, 1, 3, 1];
  let S = SONGS.sunny, songName = 'sunny';

  function playStep(i, t) {
    const chord = CH[S.prog[i >> 3]], k = i % 8, m = S.mel[i], EIGHTH = S.E;
    if (S.drums) {   // Lantern Hop: plucky lead, bouncing octave bass, off-beat chord plinks, little kick, snare and shaker
      if (m) { tone(synthBus, t, hz(m[0]), m[1] * EIGHTH + .18, { vol: .17, type: 'triangle', partial: 2, pvol: .25 }); tone(synthBus, t, hz(m[0] + 12), .12, { vol: .04 }); }
      if (k % 2 === 0) tone(synthBus, t, hz(chord[0] - 12 + (k % 4 ? 12 : 0)), EIGHTH * 1.6, { type: 'triangle', vol: .2, attack: .008 });
      if (k === 1 || k === 5) tone(synthBus, t, hz(chord[2] + 12), .12, { vol: .06, partial: 3, pvol: .2 });
      if (k === 3 || k === 7) tone(synthBus, t, hz(chord[3] + 12), .12, { vol: .06, partial: 3, pvol: .2 });
      if (k === 0 || k === 4) tone(synthBus, t, 140, .16, { vol: .3, f2: 48, glide: .12 });
      if (k === 2 || k === 6) hiss(synthBus, t, .1, .09, 2200, .7);
      hiss(synthBus, t, .03, k % 2 ? .03 : .02, 8000, 1.5);
      return;
    }
    if (m) {   // music box melody (a little brighter on every second time round)
      tone(synthBus, t, hz(m[0]), m[1] * EIGHTH * 1.5 + .35, { vol: .2, partial: 4, pvol: loop % 2 ? .4 : .22 });
      if (loop % 2) tone(synthBus, t, hz(m[0] + 12), m[1] * EIGHTH + .2, { vol: .035, type: 'triangle' });
    }
    tone(synthBus, t, hz(chord[ARP[k]] + 12), .34, { vol: .075, partial: 4, pvol: .12 });           // marimba arpeggio
    if (k === 0 || k === 4) tone(synthBus, t, hz(chord[0]), EIGHTH * 3.6, { type: 'triangle', vol: .15, attack: .01 });   // soft bass
    if (k % 2) hiss(synthBus, t, .045, .035, 7500, 1.2);                                              // tiny shaker
  }
  function tick() {
    while (nextT < ctx.currentTime + .2) {
      playStep(step, nextT);
      nextT += S.E * (step % 2 ? 1 - S.swing : 1 + S.swing);   // a gentle skip/swing
      step = (step + 1) % S.steps; if (!step) loop++;
    }
  }
  // sunny track everywhere, the calm lullaby on the journal pages, a night-market tune on Taipei day (day 6),
  // and the made-live Lantern Hop in the Night Market Guard game (it has no recording)
  const mood = () => /^#\/guard/.test(location.hash) ? 'game' : /^#\/(journal|play)/.test(location.hash) ? 'calm' : /^#\/\w+\/6(\/|$)/.test(location.hash) ? 'night' : 'sunny';
  function level() { const v = srcNode ? .55 : MUSIC_VOL; return ducked ? v * .3 : v; }
  function setBus(tc = .5) { musicBus.gain.cancelScheduledValues(ctx.currentTime); musicBus.gain.setTargetAtTime(level(), ctx.currentTime, tc); }
  function startMusic() {
    if (!ctx || !st.music || ctx.state !== 'running') return;
    const m = mood(), file = FILES[m];
    if (file && buf[m]) { if (curMood !== m) { stopSynth(); playTrack(m); } return; }
    const want = SONGS[m] ? m : 'sunny';
    if (!file && srcNode) fadeTrack();                         // the game tune has no recording: let the recording go
    if (!srcNode && (!timer || songName !== want)) startSynth(want);
    if (file) load(m).then(b => { if (b && st.music && !document.hidden && (timer || srcNode)) startMusic(); });
  }
  function startSynth(name) {
    stopSynth(); S = SONGS[name]; songName = name; step = 0; loop = 0;
    nextT = ctx.currentTime + .1; timer = setInterval(tick, 50); setBus(.6);
  }
  function fadeTrack() {
    const o = srcNode; srcGain.gain.setTargetAtTime(0, ctx.currentTime, .3); setTimeout(() => { try { o.stop(); } catch (e) {} }, 1500);
    srcNode = null; srcGain = null; curMood = null;
  }
  function playTrack(m) {
    const t = ctx.currentTime;
    if (srcNode) { const o = srcNode; srcGain.gain.setTargetAtTime(0, t, .5); setTimeout(() => { try { o.stop(); } catch (e) {} }, 2500); }
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = buf[m]; s.loop = true; g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(1, t, .7);
    s.connect(g); g.connect(musicBus); s.start(t);
    srcNode = s; srcGain = g; curMood = m; setBus();
  }
  function stopSynth() { if (timer) { clearInterval(timer); timer = null; } }
  function stopMusic() {
    stopSynth();
    if (srcNode) { const o = srcNode; setTimeout(() => { try { o.stop(); } catch (e) {} }, 600); srcNode = null; srcGain = null; curMood = null; }
    musicBus.gain.cancelScheduledValues(ctx.currentTime); musicBus.gain.setTargetAtTime(0, ctx.currentTime, .15);
  }

  /* ------------------------------------------------ wiring */
  // iPads only allow sound after a tap: the first tap starts the music.
  function unlock() {
    if (!init()) return;
    if (!unlock.kick) { unlock.kick = 1; try { const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0); } catch (e) {} }   // a silent blip wakes the speaker
    if (!unlock.done) { unlock.done = true; Object.keys(SAMPLE).forEach(k => typeof SAMPLE[k] === 'string' && load(SAMPLE[k])); load('drop'); load('drop2'); }
    if (ctx.state !== 'running') ctx.resume().then(startMusic).catch(() => {}); else startMusic();
  }
  document.addEventListener('pointerdown', e => {
    unlock();
    const el = e.target.closest('button, a, [data-go], .cell, .card, .bao-cover, .bao-fig, label, select');
    if (!el || el.matches('[data-snd], [data-quiet]')) return;
    if (el.matches('[data-lock], .locked')) return play('boop');
    if (el.matches('[data-color]')) { const all = [...el.parentNode.querySelectorAll('[data-color]')]; return play('drop', .75 + all.indexOf(el) * .07); }
    if (el.matches('[data-add], [data-bao], [data-icon], [data-emo], .card')) return play('pop');
    if (el.matches('.bao-cover, .bao-fig, .bao-says')) return play('squeak');
    play('drop');
  }, true);
  const wake = () => { if (!ctx || ctx.state !== 'running') { unlock.kick = 0; unlock(); } };
  document.addEventListener('touchend', wake, true); document.addEventListener('pointerup', wake, true);
  document.addEventListener('click', e => {
    wake();
    const b = e.target.closest('[data-snd]'); if (!b) return;
    const k = b.dataset.snd; set(k, !st[k]);
    if (k === 'sfx' && st.sfx) play('drop');
    window.toast && toast(k === 'music' ? (st.music ? 'Music on 🎵' : 'Music off') : (st.sfx ? 'Sounds on 🔔' : 'Sounds off'));
  });
  addEventListener('hashchange', () => { if (ctx && (timer || srcNode)) startMusic(); });
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) { stopMusic(); ctx.suspend(); } else ctx.resume().then(startMusic).catch(() => {});
  });
  function set(k, v) {
    st[k] = v; localStorage.setItem('snd-' + k, v ? 'on' : 'off');
    if (k === 'music') v ? unlock() : ctx && stopMusic();
    document.querySelectorAll(`[data-snd="${k}"]`).forEach(b => paint(b));
  }
  function paint(b) {
    const k = b.dataset.snd, on = st[k];
    b.textContent = k === 'music' ? (on ? '🎵' : '🔇') : (on ? '🔔' : '🔕');
    b.classList.toggle('off', !on); b.setAttribute('aria-label', (k === 'music' ? 'Music ' : 'Sounds ') + (on ? 'on' : 'off'));
  }
  // music goes quiet while Bao is talking
  function duck(on) {
    ducked = on; if (ctx && (timer || srcNode)) setBus(.25);
  }
  const buttons = () => `<div class="snd"><button data-snd="music"></button><button data-snd="sfx"></button></div>`;
  const paintAll = root => (root || document).querySelectorAll('[data-snd]').forEach(paint);
  return { play, duck, buttons, paintAll, on: k => st[k], unlock };
})();
