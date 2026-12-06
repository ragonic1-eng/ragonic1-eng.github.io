// Taiwan Passport sounds: a cute music-box tune and little tap sounds, all made live with Web Audio
// (no audio files, nothing to download, works offline). Music and sounds can each be switched off on the home screen.
// Note for grown-ups: on an iPhone or iPad the ring/silent switch can mute web sounds.
const Sound = (() => {
  const st = { music: localStorage.getItem('snd-music') !== 'off', sfx: localStorage.getItem('snd-sfx') !== 'off' };
  const MUSIC_VOL = .16, DUCK_VOL = .045;
  let ctx = null, musicBus, sfxBus, noiseBuf, timer = null, nextT = 0, step = 0, loop = 0, ducked = false;

  function init() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = new AC();
    const master = ctx.createGain(); master.gain.value = .9; master.connect(ctx.destination);
    // a soft echo makes the music box and sparkles shimmer
    const echo = ctx.createDelay(1), fb = ctx.createGain(), wet = ctx.createGain();
    echo.delayTime.value = .27; fb.gain.value = .28; wet.gain.value = .22;
    echo.connect(fb); fb.connect(echo); echo.connect(wet); wet.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(master); musicBus.connect(echo);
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
    squeak() { const t = ctx.currentTime; tone(sfxBus, t, 700, .2, { vol: .24, f2: 1500, glide: .08 }); tone(sfxBus, t + .1, 1500, .12, { vol: .11, f2: 1100, glide: .06 }); },
  };
  function play(name, ...a) { if (!st.sfx || !init() || ctx.state !== 'running') return; try { SFX[name](...a); } catch (e) { /* never let a sound break a tap */ } }

  /* ------------------------------------------------ music: "Bao's Sunny Steps", 16 bars in C major, 100 bpm, loops */
  const EIGHTH = 60 / 100 / 2;
  const CH = { C: [48, 55, 60, 64], Am: [45, 52, 57, 60], F: [41, 48, 53, 57], G: [43, 50, 55, 59], Em: [40, 47, 52, 55] };
  const PROG = ['C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G', 'F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'C'];
  const TUNE = ['E5 2 G5 2 A5 1 G5 1 E5 2', 'C5 2 D5 1 E5 1 D5 2 - 2', 'F5 2 A5 2 G5 1 F5 1 E5 2', 'D5 2 E5 1 F5 1 G5 4',
                'E5 1 F5 1 G5 2 C6 2 G5 2', 'A5 2 G5 1 E5 1 C5 4', 'D5 1 E5 1 F5 2 A5 2 G5 1 F5 1', 'D5 2 B4 2 D5 4',
                'A5 1 G5 1 F5 2 A5 2 C6 2', 'B5 2 G5 2 D5 4', 'G5 2 E5 1 G5 1 B5 2 G5 2', 'A5 2 E5 2 C5 4',
                'F5 1 G5 1 A5 2 C6 2 A5 2', 'G5 1 A5 1 B5 2 D6 2 B5 2', 'C6 3 G5 1 E5 2 G5 2', 'C6 4 - 4'];
  const midi = s => ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 })[s[0]] + 12 * (+s.slice(-1) + 1);
  const MEL = {};   // eighth index -> [midi, length in eighths]
  TUNE.forEach((bar, b) => { const p = bar.split(' '); let at = b * 8; for (let i = 0; i < p.length; i += 2) { if (p[i] !== '-') MEL[at] = [midi(p[i]), +p[i + 1]]; at += +p[i + 1]; } });
  const ARP = [0, 2, 1, 3, 2, 1, 3, 1], STEPS = TUNE.length * 8;

  function playStep(i, t) {
    const chord = CH[PROG[i >> 3]], k = i % 8;
    const m = MEL[i];
    if (m) {   // music box melody (a little brighter on every second time round)
      tone(musicBus, t, hz(m[0]), m[1] * EIGHTH * 1.5 + .35, { vol: .2, partial: 4, pvol: loop % 2 ? .4 : .22 });
      if (loop % 2) tone(musicBus, t, hz(m[0] + 12), m[1] * EIGHTH + .2, { vol: .035, type: 'triangle' });
    }
    tone(musicBus, t, hz(chord[ARP[k]] + 12), .34, { vol: .075, partial: 4, pvol: .12 });           // marimba arpeggio
    if (k === 0 || k === 4) tone(musicBus, t, hz(chord[0]), EIGHTH * 3.6, { type: 'triangle', vol: .15, attack: .01 });   // soft bass
    if (k % 2) hiss(musicBus, t, .045, .035, 7500, 1.2);                                              // tiny shaker
  }
  function tick() {
    while (nextT < ctx.currentTime + .2) {
      playStep(step, nextT);
      nextT += EIGHTH * (step % 2 ? .92 : 1.08);   // a gentle skip/swing
      step = (step + 1) % STEPS; if (!step) loop++;
    }
  }
  function startMusic() {
    if (!ctx || timer || !st.music || ctx.state !== 'running') return;
    nextT = ctx.currentTime + .1;
    musicBus.gain.cancelScheduledValues(ctx.currentTime);
    musicBus.gain.setTargetAtTime(ducked ? DUCK_VOL : MUSIC_VOL, ctx.currentTime, .6);
    timer = setInterval(tick, 50);
  }
  function stopMusic() {
    if (!timer) return; clearInterval(timer); timer = null;
    musicBus.gain.cancelScheduledValues(ctx.currentTime); musicBus.gain.setTargetAtTime(0, ctx.currentTime, .15);
  }

  /* ------------------------------------------------ wiring */
  // iPads only allow sound after a tap: the first tap starts the music.
  function unlock() {
    if (!init()) return;
    if (ctx.state !== 'running') ctx.resume().then(startMusic).catch(() => {}); else startMusic();
  }
  document.addEventListener('pointerdown', e => {
    unlock();
    const el = e.target.closest('button, a, [data-go], .cell, .card, .bao-cover, .bao-fig, label, select');
    if (!el || el.matches('[data-snd]')) return;
    if (el.matches('[data-lock], .locked')) return play('boop');
    if (el.matches('[data-color]')) { const all = [...el.parentNode.querySelectorAll('[data-color]')]; return play('drop', .75 + all.indexOf(el) * .07); }
    if (el.matches('[data-add], [data-bao], [data-icon], [data-emo], .card')) return play('pop');
    if (el.matches('.bao-cover, .bao-fig, .bao-says')) return play('squeak');
    play('drop');
  }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-snd]'); if (!b) return;
    const k = b.dataset.snd; set(k, !st[k]);
    if (k === 'sfx' && st.sfx) play('drop');
    window.toast && toast(k === 'music' ? (st.music ? 'Music on 🎵' : 'Music off') : (st.sfx ? 'Sounds on 🔔' : 'Sounds off'));
  });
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
    ducked = on; if (!ctx || !timer) return;
    musicBus.gain.cancelScheduledValues(ctx.currentTime); musicBus.gain.setTargetAtTime(on ? DUCK_VOL : MUSIC_VOL, ctx.currentTime, .25);
  }
  const buttons = () => `<div class="snd"><button data-snd="music"></button><button data-snd="sfx"></button></div>`;
  const paintAll = root => (root || document).querySelectorAll('[data-snd]').forEach(paint);
  return { play, duck, buttons, paintAll, on: k => st[k] };
})();
