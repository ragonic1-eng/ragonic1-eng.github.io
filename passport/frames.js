/* =========================================================== PHOTO FRAMES for the Fun Camera (Dec 2026)
   Cute Taiwan-trip frames drawn in code, so they fit any photo shape (tall, wide, phone or iPad) and stay sharp.
   Arielle picks a frame, taps it again to change its colours, and taps 🏷️ Words to choose what it says.
   Every size is in "u" = 1% of the photo's short side, so the preview and the saved photo look the same. */
const Frames = {
  im: {},
  ICONS: ['strawberry', 'sheep', 'vase', 'capybara', 'duckling', 'goat', 'lantern', 'bubble-tea', 'cloud', 'plane', 'star', 'heart', 'taipei-101', 'butterfly'],
  async ready() {
    if (!this._ready) this._ready = Promise.all(this.ICONS.map(n => loadImg(ICON(n)).then(i => this.im[n] = i).catch(() => {}))).then(fontsReady);
    return this._ready;
  },
  icon(g, n, x, y, s, rot = 0) { const i = this.im[n]; if (!i) return; g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(i, -s / 2, -s / 2, s, s); g.restore(); },
  // the frame area: everything except a (rounded) window in the middle; l t r b are the border widths
  ring(g, W, H, l, t, r, b, rad = 0) {
    g.beginPath(); g.rect(0, 0, W, H);
    const x = l, y = t, w = W - l - r, h = H - t - b; rad = Math.min(rad, w / 2, h / 2);
    g.moveTo(x + rad, y); g.arcTo(x + w, y, x + w, y + h, rad); g.arcTo(x + w, y + h, x, y + h, rad); g.arcTo(x, y + h, x, y, rad); g.arcTo(x, y, x + w, y, rad); g.closePath();
  },
  win(g, W, H, l, t, r, b, rad = 0, fresh = true) {   // just the window, for strokes and clipping
    const x = l, y = t, w = W - l - r, h = H - t - b; rad = Math.min(rad, w / 2, h / 2);
    if (fresh) g.beginPath(); g.moveTo(x + rad, y); g.arcTo(x + w, y, x + w, y + h, rad); g.arcTo(x + w, y + h, x, y + h, rad); g.arcTo(x, y + h, x, y, rad); g.arcTo(x, y, x + w, y, rad); g.closePath();
  },
  along(W, H, inset, step, fn) {   // call fn(x, y) at even steps around a rectangle inset from the edge
    const w = W - inset * 2, h = H - inset * 2, n = k => Math.max(1, Math.round(k / step));
    const nx = n(w), ny = n(h);
    for (let i = 0; i <= nx; i++) { fn(inset + w * i / nx, inset); fn(inset + w * i / nx, H - inset); }
    for (let i = 1; i < ny; i++) { fn(inset, inset + h * i / ny); fn(W - inset, inset + h * i / ny); }
  },
  text(g, t, x, y, size, col, weight = 600) {
    g.font = `${weight} ${size}px ${FONT_D}, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col;
    let s = size; while (g.measureText(t).width > g.canvas.width * .8 && s > size * .5) { s *= .92; g.font = `${weight} ${s}px ${FONT_D}, sans-serif`; }
    g.fillText(t, x, y);
  },
  pill(g, t, x, y, u, bg = '#fffaf0', fg = '#2b2340') {   // the default caption: a little label
    g.font = `600 ${6 * u}px ${FONT_D}, sans-serif`;
    const w = Math.min(g.measureText(t).width + 9 * u, g.canvas.width * .86), h = 10 * u;
    g.save(); g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 2 * u; g.shadowOffsetY = .8 * u; g.fillStyle = bg;
    roundRect(g, x - w / 2, y - h / 2, w, h, h / 2); g.fill(); g.restore();
    this.text(g, t, x, y + .3 * u, 6 * u, fg);
  },

  list: [
    { id: 'polaroid', name: 'Snapshot', cols: ['#ffffff', '#ffd6e0', '#cdeee0', '#d6e8ff', '#fff1b8'],
      draw(g, W, H, u, c, cap) {
        const F = Frames, side = 5 * u, bot = 19 * u;
        g.fillStyle = c; F.ring(g, W, H, side, side, side, bot); g.fill('evenodd');
        g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = .6 * u; F.win(g, W, H, side, side, side, bot); g.stroke();
        g.fillStyle = 'rgba(255,236,160,.75)';   // two bits of tape
        [[W * .2, -.35], [W * .8, .3]].forEach(([x, r]) => { g.save(); g.translate(x, side * .6); g.rotate(r); g.fillRect(-9 * u, -2.6 * u, 18 * u, 5.2 * u); g.restore(); });
        F.text(g, cap || '♥ Taiwan 2026 ♥', W / 2, H - bot / 2, 7 * u, '#5a5070');
        F.icon(g, 'heart', W - side - 5 * u, H - bot / 2, 9 * u, .2);
        return true;
      } },
    { id: 'plane', name: 'Plane window', cols: ['#e9edf2', '#d6e8ff', '#ffe1e8', '#e6f4e0'],
      draw(g, W, H, u, c, cap) {
        const F = Frames, l = 13 * u, t = 11 * u, b = 19 * u, rad = 24 * u;
        g.fillStyle = c; F.ring(g, W, H, l, t, l, b, rad); g.fill('evenodd');
        g.strokeStyle = 'rgba(80,90,110,.35)'; g.lineWidth = 3.4 * u; F.win(g, W, H, l - 1.7 * u, t - 1.7 * u, l - 1.7 * u, b - 1.7 * u, rad + 1.7 * u); g.stroke();
        g.strokeStyle = '#fff'; g.lineWidth = 1.2 * u; F.win(g, W, H, l, t, l, b, rad); g.stroke();
        g.save(); F.win(g, W, H, l, t, l, b, rad); g.clip();   // the window blind, pulled down a little
        const gr = g.createLinearGradient(0, t, 0, t + 9 * u); gr.addColorStop(0, '#f4f4f4'); gr.addColorStop(1, '#dcdfe4');
        g.fillStyle = gr; g.fillRect(0, 0, W, t + 8 * u); g.fillStyle = '#c5ccd6'; roundRect(g, W / 2 - 5 * u, t + 6 * u, 10 * u, 2.4 * u, 1.2 * u); g.fill(); g.restore();
        F.icon(g, 'cloud', 8 * u, H - 9 * u, 14 * u); F.icon(g, 'cloud', W - 8 * u, 8 * u, 14 * u);
        F.icon(g, 'plane', W - 10 * u, H - 10 * u, 16 * u, -.25);
        F.text(g, cap || 'Flying to Taiwan ✈️', W / 2, H - b / 2, 6.5 * u, '#3d4a63');
        return true;
      } },
    { id: 'strawberry', name: 'Strawberry', cols: ['#e5533d', '#ff8fab', '#f28c28'],
      draw(g, W, H, u, c) {
        const F = Frames, b = 9 * u;
        g.fillStyle = c; F.ring(g, W, H, b, b, b, b, 5 * u); g.fill('evenodd');
        g.save(); F.ring(g, W, H, b, b, b, b, 5 * u); g.clip('evenodd'); g.fillStyle = '#ffe07a';
        for (let y = 2 * u, row = 0; y < H; y += 4.2 * u, row++) for (let x = (row % 2) * 2.4 * u + 1.5 * u; x < W; x += 4.8 * u) { g.beginPath(); g.ellipse(x, y, .7 * u, 1.1 * u, 0, 0, 7); g.fill(); }
        g.restore();
        g.strokeStyle = '#fff'; g.lineWidth = 1 * u; F.win(g, W, H, b, b, b, b, 5 * u); g.stroke();
        g.fillStyle = '#4f9a4f';   // leafy tops along the top edge
        for (let x = 4 * u; x < W; x += 9 * u) { g.beginPath(); g.moveTo(x - 3.5 * u, 0); g.quadraticCurveTo(x, 6 * u, x + 3.5 * u, 0); g.fill(); }
        [[b, b, -.4], [W - b, b, .4], [b, H - b, .3], [W - b, H - b, -.3]].forEach(([x, y, r]) => F.icon(g, 'strawberry', x, y, 22 * u, r));
      } },
    { id: 'sheep', name: 'Fluffy sheep', cols: ['#ffffff', '#e3f1ff', '#fff3d6', '#f1e6ff'],
      draw(g, W, H, u, c) {
        const F = Frames;
        g.save(); g.shadowColor = 'rgba(0,0,0,.18)'; g.shadowBlur = 2 * u; g.fillStyle = c;
        F.ring(g, W, H, 4 * u, 4 * u, 4 * u, 4 * u); g.fill('evenodd');
        g.beginPath(); F.along(W, H, 4 * u, 6.5 * u, (x, y) => { g.moveTo(x + 5 * u, y); g.arc(x, y, 5 * u, 0, 7); }); g.fill();
        g.restore();
        g.fillStyle = 'rgba(124,195,107,.9)';   // a strip of grass along the bottom
        g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 3 * u) g.lineTo(x, H - (x / u % 6 < 3 ? 7 : 4) * u); g.lineTo(W, H); g.fill();
        F.icon(g, 'sheep', 14 * u, H - 13 * u, 28 * u, -.08); F.icon(g, 'sheep', W - 13 * u, H - 11 * u, 21 * u, .1);
        F.icon(g, 'cloud', W - 11 * u, 9 * u, 15 * u); F.icon(g, 'butterfly', 10 * u, 10 * u, 11 * u, -.3);
      } },
    { id: 'porcelain', name: 'Yingge pottery', cols: ['#2a5aa8', '#c0392b', '#2f7d5b', '#8e5aa8'],
      draw(g, W, H, u, c) {
        const F = Frames, b = 10 * u;
        g.fillStyle = '#fbf8ef'; F.ring(g, W, H, b, b, b, b, 3 * u); g.fill('evenodd');
        g.strokeStyle = c; g.lineWidth = .9 * u;
        F.win(g, W, H, 1.8 * u, 1.8 * u, 1.8 * u, 1.8 * u, 3 * u); g.stroke();
        F.win(g, W, H, b - 1.5 * u, b - 1.5 * u, b - 1.5 * u, b - 1.5 * u, 3 * u); g.stroke();
        g.fillStyle = c;   // little blue-and-white flowers between the lines
        F.along(W, H, b / 2 + .2 * u, 7 * u, (x, y) => {
          for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; g.beginPath(); g.ellipse(x + Math.cos(a) * 1.3 * u, y + Math.sin(a) * 1.3 * u, .9 * u, .6 * u, a, 0, 7); g.fill(); }
          g.beginPath(); g.arc(x, y, .55 * u, 0, 7); g.fillStyle = '#fbf8ef'; g.fill(); g.fillStyle = c;
        });
        [[b, b], [W - b, b], [b, H - b], [W - b, H - b]].forEach(([x, y], i) => F.icon(g, 'vase', x, y, 20 * u, [-.2, .2, .15, -.15][i]));
      } },
    { id: 'farm', name: 'Animal farm', cols: ['#b07a45', '#d9a066', '#8b5a2b'],
      draw(g, W, H, u, c) {
        const F = Frames, b = 8 * u;
        g.fillStyle = c; F.ring(g, W, H, b, b, b, b); g.fill('evenodd');
        g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = .5 * u;
        for (let x = 6 * u; x < W; x += 7 * u) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, b); g.moveTo(x, H - b); g.lineTo(x, H); g.stroke(); }
        for (let y = 6 * u; y < H; y += 7 * u) { g.beginPath(); g.moveTo(0, y); g.lineTo(b, y); g.moveTo(W - b, y); g.lineTo(W, y); g.stroke(); }
        g.fillStyle = 'rgba(60,40,20,.5)'; F.along(W, H, b / 2, 14 * u, (x, y) => { g.beginPath(); g.arc(x, y, .6 * u, 0, 7); g.fill(); });
        g.fillStyle = '#6fbf5a';   // grass tufts over the bottom of the photo
        for (let x = b; x < W - b; x += 2.6 * u) { g.beginPath(); g.moveTo(x - 1.3 * u, H - b); g.lineTo(x, H - b - (2 + (x / u * 7 % 3)) * u); g.lineTo(x + 1.3 * u, H - b); g.fill(); }
        F.icon(g, 'capybara', 16 * u, H - 14 * u, 30 * u); F.icon(g, 'duckling', W - 12 * u, H - 11 * u, 20 * u, .1); F.icon(g, 'goat', W - 13 * u, 13 * u, 22 * u, .1);
      } },
    { id: 'nightmarket', name: 'Night market', cols: ['#2b2340', '#1d3f5c', '#5b1f3a'],
      draw(g, W, H, u, c, cap) {
        const F = Frames, b = 7 * u, bot = 16 * u;
        g.fillStyle = c; F.ring(g, W, H, b, b, b, bot, 3 * u); g.fill('evenodd');
        g.save(); let k = 0;   // glowing light bulbs all round
        F.along(W, H, b / 2, 5.5 * u, (x, y) => { if (y > H - bot) return; const col = ['#ffd54a', '#ff8fab', '#7fe0ff'][k++ % 3]; g.shadowColor = col; g.shadowBlur = 2.5 * u; g.fillStyle = col; g.beginPath(); g.arc(x, y, 1.2 * u, 0, 7); g.fill(); });
        g.restore();
        g.strokeStyle = '#3a3a3a'; g.lineWidth = .5 * u;   // a string of red lanterns across the top
        const p = s => [b + (W - 2 * b) * s, b + 2 * u + Math.sin(s * Math.PI) * 9 * u];
        g.beginPath(); for (let s = 0; s <= 1.001; s += .05) { const [x, y] = p(s); s ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
        [.12, .31, .5, .69, .88].forEach((s, i) => { const [x, y] = p(s); F.icon(g, 'lantern', x, y + 6 * u, 14 * u, Math.sin(i * 2) * .12); });
        const bw = Math.min(W * .7, 70 * u), by = H - bot / 2;   // a shop sign at the bottom
        g.fillStyle = '#e5533d'; roundRect(g, W / 2 - bw / 2, by - 5.5 * u, bw, 11 * u, 2 * u); g.fill();
        g.strokeStyle = '#ffd54a'; g.lineWidth = .7 * u; g.stroke();
        F.text(g, cap || '夜市 Night Market', W / 2, by + .3 * u, 6 * u, '#fff4c2', 700);
        return true;
      } },
    { id: 'stamp', name: 'Postage stamp', cols: ['#e5533d', '#1f8a8a', '#4f9fd6', '#8e5aa8'],
      draw(g, W, H, u, c, cap) {
        const F = Frames, edge = 3 * u, side = 10 * u, bot = 17 * u;
        g.fillStyle = '#ead9b5'; F.ring(g, W, H, edge, edge, edge, edge); g.fill('evenodd');   // envelope paper round the outside
        g.fillStyle = '#fffdf7'; g.beginPath(); g.rect(edge, edge, W - 2 * edge, H - 2 * edge); F.win(g, W, H, side, side, side, bot, 0, false); g.fill('evenodd');   // the white stamp
        g.fillStyle = '#ead9b5';   // perforation bites F.along(W, H, edge, 4.4 * u, (x, y) => { g.beginPath(); g.arc(x, y, 1.6 * u, 0, 7); g.fill(); });
        g.strokeStyle = c; g.lineWidth = .8 * u; F.win(g, W, H, side - 1.6 * u, side - 1.6 * u, side - 1.6 * u, bot - 1.6 * u); g.stroke();
        F.text(g, cap || 'TAIWAN 台灣', W / 2, H - bot / 2 - 1 * u, 6 * u, c, 700);
        F.text(g, 'NT$ 2026', W - side - 9 * u, H - bot / 2 - 1 * u, 3.6 * u, '#7a6f8c');
        g.save(); g.translate(W - side - 11 * u, side + 11 * u); g.rotate(-.18); g.strokeStyle = 'rgba(43,35,64,.55)'; g.lineWidth = .7 * u;   // a round postmark
        g.beginPath(); g.arc(0, 0, 10 * u, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 7.5 * u, 0, 7); g.stroke();
        F.text(g, 'TAIPEI', 0, -2.5 * u, 3.4 * u, 'rgba(43,35,64,.6)', 700); F.text(g, 'DEC 2026', 0, 2.5 * u, 3 * u, 'rgba(43,35,64,.6)', 700);
        for (let i = 0; i < 3; i++) { g.beginPath(); for (let x = -36 * u; x <= -11 * u; x += u) g.lineTo(x, -3 * u + i * 3 * u + Math.sin(x / u) * .8 * u); g.stroke(); }
        g.restore();
        return true;
      } },
    { id: 'bubbletea', name: 'Bubble tea', cols: ['#d9b38c', '#b9a3d9', '#a8c98a', '#f5b8c8'],
      draw(g, W, H, u, c, cap) {
        const F = Frames, b = 7 * u, bot = 16 * u;
        g.fillStyle = c; F.ring(g, W, H, b, b, b, bot, 6 * u); g.fill('evenodd');
        g.save(); F.ring(g, W, H, b, b, b, bot, 6 * u); g.clip('evenodd');
        for (let y = H - bot + 2 * u; y < H; y += 3.3 * u) for (let x = (y / u % 2) * 1.6 * u; x < W; x += 3.6 * u) {   // tapioca pearls at the bottom
          g.fillStyle = '#4a2c1d'; g.beginPath(); g.arc(x, y, 1.6 * u, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(x - .5 * u, y - .5 * u, .45 * u, 0, 7); g.fill();
        }
        g.restore();
        g.save(); g.translate(W - 14 * u, 0); g.rotate(.35); g.fillStyle = '#ff6f91'; g.fillRect(-2.4 * u, -5 * u, 4.8 * u, 26 * u); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-2.4 * u, -5 * u, 1.4 * u, 26 * u); g.restore();
        F.icon(g, 'bubble-tea', 12 * u, H - 16 * u, 26 * u, -.12);
        F.pill(g, cap || 'Bubble tea time! 🧋', W / 2, H - bot / 2, u, '#fffaf0', '#4a2c1d');
        return true;
      } },
    { id: 'rainbow', name: 'Rainbow', cols: ['#e5533d', '#ff8fab'],
      draw(g, W, H, u, c) {
        const F = Frames, cols = [c, '#f28c28', '#f2b632', '#4f9a4f', '#4f9fd6', '#8e5aa8'];
        cols.forEach((col, i) => { g.fillStyle = col; F.ring(g, W, H, (6 - i) * 1.7 * u, (6 - i) * 1.7 * u, (6 - i) * 1.7 * u, (6 - i) * 1.7 * u, (12 - i) * u); g.fill('evenodd'); });
        [[8, 8, 18], [92, 8, 15], [8, 92, 14], [92, 92, 18]].forEach(([x, y, s]) => F.icon(g, 'cloud', x / 100 * W, y / 100 * H, s * u));
        F.icon(g, 'star', W * .5, 4 * u, 8 * u); F.icon(g, 'heart', W * .5, H - 4 * u, 8 * u);
      } },
    { id: 'taipei', name: 'Taipei sky', cols: ['#4f9fd6', '#f28c28', '#2b2340'],
      draw(g, W, H, u, c, cap) {
        const F = Frames, b = 6 * u, bot = 20 * u;
        g.fillStyle = c; F.ring(g, W, H, b, b, b, bot, 4 * u); g.fill('evenodd');
        g.fillStyle = 'rgba(255,255,255,.85)';   // a little city skyline along the bottom
        let x = 0; while (x < W) { const w = (4 + (x / u * 13 % 5)) * u, h = (5 + (x / u * 7 % 8)) * u; g.fillRect(x, H - h - 1 * u, w - .6 * u, h + 1 * u); x += w; }
        F.icon(g, 'taipei-101', W - 15 * u, H - bot - 4 * u, 40 * u);
        g.fillStyle = '#fff'; F.along(W, H, b / 2, 9 * u, (x, y) => { if (y > H - bot) return; g.beginPath(); g.arc(x, y, .7 * u, 0, 7); g.fill(); });
        F.pill(g, cap || 'Hello Taipei! 你好', W / 2 - 8 * u, H - bot / 2 - 2 * u, u);
        return true;
      } },
  ],
  byId(id) { return this.list.find(f => f.id === id); },
  // draw frame f (with colour index ci and caption text) on a W×H canvas context
  draw(g, W, H, st, cap) {
    const f = this.byId(st && st.id); if (!f) return;
    const u = Math.min(W, H) / 100, col = f.cols[(st.c || 0) % f.cols.length];
    g.save(); const own = f.draw(g, W, H, u, col, cap); g.restore();
    if (cap && !own) { g.save(); this.pill(g, cap, W / 2, H - 9 * u, u); g.restore(); }
  },
  thumbs: {},
  thumb(id, c = 0) {   // a little preview for the frame picker, on a pretend sunny photo
    const k = id + c; if (this.thumbs[k]) return this.thumbs[k];
    const cv = document.createElement('canvas'); cv.width = 150; cv.height = 150; const g = cv.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 150); gr.addColorStop(0, '#9fd8ff'); gr.addColorStop(.62, '#d8f1ff'); gr.addColorStop(.63, '#8fd07a'); gr.addColorStop(1, '#5aa84a');
    g.fillStyle = gr; g.fillRect(0, 0, 150, 150);
    this.draw(g, 150, 150, { id, c });
    return this.thumbs[k] = cv.toDataURL('image/png');
  },
};
