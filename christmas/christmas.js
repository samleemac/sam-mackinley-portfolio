/* =========================================================
   CHRISTMAS on sammackinley.com
   Runs after the page's own script and dresses what's already there. It adds
   scenery and moves the photos to a tree; it never changes index.html, so
   turning the switch off leaves the usual site exactly as it was.
   ========================================================= */
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const seeded = s => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  const still = reduced;                       // the page's own reduced-motion flag
  const small = matchMedia(PHONE_HERO);
  const dpr = cap => Math.min(window.devicePixelRatio || 1, cap);
  const sizeTo = (cv, w, h, k) => { cv.width = Math.round(w * k); cv.height = Math.round(h * k); cv.style.width = w + 'px'; cv.style.height = h + 'px'; const g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); return g; };
  const sheet = (w, h, k = 1) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const g = c.getContext('2d'); g.scale(k, k); return { c, g }; };

  let held = false;                            // "Stop the snow"
  try { held = localStorage.getItem('xmasHold') === '1'; } catch (e) {}
  const quiet = () => still || held;

  /* What day is it? The words keep up, so nothing's wrong if the tree stays up late. */
  const now = new Date();
  const day = (m, d) => now.getMonth() === m && now.getDate() >= d;
  const season = day(11, 1) && now.getDate() <= 26 ? 'christmas' : day(11, 27) || (now.getMonth() === 0 && now.getDate() <= 6) ? 'newyear' : now.getMonth() >= 10 ? 'christmas' : 'late';
  const SAY = {
    christmas: { greet: 'Bo Nadal!', under: 'That’s merry Christmas in Galician, from me and the dogs.', hello: 'Merry Christmas! What brings you here?', dear: 'Dear Sam, for Christmas I’d like' },
    newyear: { greet: 'Feliz aninovo!', under: 'That’s happy New Year in Galician, from me and the dogs.', hello: 'Happy New Year! What brings you here?', dear: 'Dear Sam, this year I’d like' },
    late: { greet: 'Still up, then.', under: 'The tree comes down when the dogs say so.', hello: 'Hey, I’m Sam. What brings you here?', dear: 'Dear Sam, this year I’d like' },
  }[season];

  /* =======================================================
     Pieces of scenery that turn up more than once
     ======================================================= */
  function icicles(g, x0, x1, yAt, max, seed) {
    const r = seeded(seed);
    for (let x = x0 + 3; x < x1 - 3;) {
      const w = 4 + r() * 7;
      const l = (r() ** 2.2 * .85 + .15) * max * (.55 + .45 * Math.sin(x * .021 + seed));
      const y = yAt(x + w / 2) - 2;
      const f = g.createLinearGradient(0, y, 0, y + l);
      f.addColorStop(0, 'rgba(236,246,255,.98)');
      f.addColorStop(.5, 'rgba(178,212,240,.85)');
      f.addColorStop(1, 'rgba(226,242,255,.55)');
      g.fillStyle = f;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + w * .34, y + l * .5, x + w * .5, y + l);
      g.quadraticCurveTo(x + w * .68, y + l * .5, x + w, y);
      g.fill();
      g.strokeStyle = 'rgba(255,255,255,.85)';
      g.lineWidth = .9;
      g.beginPath();
      g.moveTo(x + w * .3, y + 2);
      g.quadraticCurveTo(x + w * .42, y + l * .5, x + w * .48, y + l * .86);
      g.stroke();
      x += w * (.8 + r() * .5) + (r() < .2 ? r() * 16 : 0);
    }
  }
  /** A little fir with snow on it, for a long way off. */
  function fir(g, x, y, h, r, tone = '#14435a') {
    const n = 5;
    g.fillStyle = '#0d2c40';
    g.fillRect(x - h * .03, y - h * .12, h * .06, h * .13);
    for (let i = 0; i < n; i++) {
      const t = y - h * (.1 + .17 * i), w = h * (.3 - .052 * i), b = h * .32;
      g.fillStyle = tone;
      g.beginPath();
      g.moveTo(x, t - b);
      for (let k = 0; k <= 6; k++) g.lineTo(x + w * (1 - k / 3), t + (k % 2 ? -h * .02 : h * .018) - Math.abs(1 - k / 3) * -h * .012);
      g.fill();
      g.fillStyle = 'rgba(240,248,255,.94)';
      g.beginPath();
      g.moveTo(x - w * .06, t - b * .98);
      g.quadraticCurveTo(x - w * .5, t - b * .4, x - w * (.92 - r() * .12), t - h * .005);
      g.quadraticCurveTo(x - w * .42, t - b * .14, x - w * .1, t - b * .34);
      g.quadraticCurveTo(x + w * .1, t - b * .18, x + w * (.3 + r() * .3), t - b * .2);
      g.quadraticCurveTo(x + w * .2, t - b * .55, x + w * .04, t - b);
      g.fill();
    }
  }
  const glow = (g, x, y, r, c, a) => { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(${c},${a})`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const poly = (g, pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([a, b]) => g.lineTo(a, b)); g.fill(); };
  /** A stone farmhouse with somebody in. */
  function house(g, x, y, s, r, lit = true) {
    g.save(); g.translate(x, y); g.scale(s, s);
    if (lit) glow(g, 6, -6, 70, '255,196,96', .3);
    poly(g, [[-30, 2], [-30, -20], [-16, -35], [-2, -20], [-2, 2]], '#5d7389');
    poly(g, [[-2, 2], [-2, -20], [34, -20], [34, 2]], '#7188a0');
    for (let i = 0; i < 18; i++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.12)' : 'rgba(10,30,60,.16)'; g.fillRect(-28 + r() * 58, -18 + r() * 17, 4 + r() * 4, 2 + r() * 2); }
    poly(g, [[-16, -40], [-34, -19], [-30, -15], [-16, -33], [-2, -17], [0, -20]], '#e8f2fb');
    poly(g, [[-16, -40], [24, -40], [38, -17], [-1, -17]], '#ffffff');
    poly(g, [[-1, -17], [38, -17], [38, -15], [-1, -14.5]], '#a9c6e0');
    g.fillStyle = '#64798f'; g.fillRect(12, -50, 8, 14); g.fillStyle = '#fff'; g.fillRect(10.5, -52.5, 11, 4);
    g.fillStyle = lit ? '#ffd37a' : '#24435f';
    g.fillRect(-20, -17, 8, 8); g.fillRect(3, -14, 7, 7); g.fillRect(24, -14, 7, 7);
    g.fillStyle = '#7a3b22'; g.fillRect(13, -13, 8, 15);
    g.strokeStyle = 'rgba(70,40,20,.55)'; g.lineWidth = 1;
    for (const [a, b, w] of [[-20, -17, 8], [3, -14, 7], [24, -14, 7]]) { g.beginPath(); g.moveTo(a + w / 2, b); g.lineTo(a + w / 2, b + w); g.moveTo(a, b + w / 2); g.lineTo(a + w, b + w / 2); g.stroke(); }
    for (let i = 0; i < 7; i++) { g.fillStyle = `rgba(214,230,245,${.26 - i * .03})`; g.beginPath(); g.arc(17 + i * 4 + Math.sin(i * 1.3) * 3, -58 - i * 8, 3.4 + i * 1.7, 0, TAU); g.fill(); }
    g.restore();
  }
  /** An hórreo: a granary on legs, so the mice don't get the maize. You know you're in Galicia. */
  function horreo(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    for (const a of [-26, -9, 9, 26]) { poly(g, [[a - 3, 2], [a - 1.8, -13], [a + 1.8, -13], [a + 3, 2]], '#8398ad'); g.fillStyle = '#a5b8ca'; g.fillRect(a - 6, -15.5, 12, 3); }
    g.fillStyle = '#8197ac'; g.fillRect(-34, -19, 68, 4);
    g.fillStyle = '#7d4a2c'; g.fillRect(-31, -34, 62, 15);
    g.strokeStyle = 'rgba(40,18,8,.55)'; g.lineWidth = 1.1; g.beginPath();
    for (let a = -29; a < 31; a += 3.6) { g.moveTo(a, -34); g.lineTo(a, -19); }
    g.stroke();
    g.fillStyle = '#8197ac'; g.fillRect(-32.5, -35, 4, 17); g.fillRect(28.5, -35, 4, 17);
    poly(g, [[-38, -33], [-30, -47], [30, -47], [38, -33]], '#ffffff');
    poly(g, [[-38, -33], [38, -33], [37, -31], [-37, -31]], '#a9c6e0');
    g.fillStyle = '#9db2c6';
    g.fillRect(-31.5, -58, 3, 12); g.fillRect(-34.5, -55, 9, 2.8);
    poly(g, [[28, -46], [30, -58], [32, -46]], '#9db2c6');
    g.restore();
  }
  /** Snow you could walk on: white where the moon gets it, blue where it doesn't. */
  function drift(g, w, yAt, bottom, top, low) {
    g.beginPath();
    g.moveTo(0, bottom);
    for (let x = 0; x <= w + 6; x += 6) g.lineTo(x, yAt(x));
    g.lineTo(w, bottom);
    g.closePath();
    const y = Math.min(...[0, .25, .5, .75, 1].map(f => yAt(w * f)));
    const f = g.createLinearGradient(0, y, 0, bottom);
    f.addColorStop(0, top); f.addColorStop(1, low);
    g.fillStyle = f;
    g.fill();
  }
  const dents = (g, w, y0, y1, n, r) => {
    for (let i = 0; i < n; i++) {
      const y = mix(y0, y1, r()), k = .4 + .9 * (y - y0) / (y1 - y0 || 1), x = r() * w, l = (40 + r() * 130) * k;
      const f = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      f.addColorStop(0, `rgba(120,164,206,${.1 + r() * .1})`); f.addColorStop(1, 'rgba(120,164,206,0)');
      g.save(); g.translate(x, y); g.scale(l, 7 * k + r() * 6); g.fillStyle = f; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore();
    }
    for (let i = 0; i < n * 3; i++) { g.fillStyle = `rgba(255,255,255,${.5 + r() * .5})`; const q = .5 + r() * 1.1; g.fillRect(r() * w, mix(y0, y1, r()), q, q); }
  };

  /* =======================================================
     The hero: a big moon behind the name, and somewhere to stand
     ======================================================= */
  const hero = $('#hero'), stage = $('.hero-stage');
  const back = el('div', 'xm-back');
  back.setAttribute('aria-hidden', 'true');
  document.body.prepend(back);
  const art = back.appendChild(document.createElement('canvas'));
  const prints = back.appendChild(document.createElement('canvas'));
  const sparks = back.appendChild(el('div'));
  const LEDGE = 104;
  const H = { w: 0, h: 0, mx: 0, my: 0, mr: 0, crest: () => 0 };

  function paintHero() {
    const w = H.w = root.clientWidth, h = H.h = hero.offsetHeight;
    const hr = hero.getBoundingClientRect();
    const rel = n => { const r = n.getBoundingClientRect(); return [r.left - hr.left, r.top - hr.top, r.right - hr.left, r.top - hr.top + Math.min(r.height, 170)]; };
    const parts = [rel($('.signature .name')), rel($('.hero-cta'))];
    const x0 = Math.min(...parts.map(p => p[0])), x1 = Math.max(...parts.map(p => p[2])), y0 = parts[0][1], y1 = parts[1][3];
    H.mx = (x0 + x1) / 2;
    H.my = (y0 + y1) / 2;
    H.mr = Math.hypot(Math.min(x1 - x0, 470), y1 - y0) / 2 + (small.matches ? 26 : 62);
    const phone = small.matches;
    const base = phone ? Math.max(h * .8, y1 - 24) : h * .745;
    H.crest = x => base - Math.sin((x / w) * 3.5 + .5) * h * .034 + Math.sin((x / w) * 8.6 + 1) * h * .009;
    const k = dpr(1.6);
    const g = sizeTo(art, w, h + LEDGE, k);
    const r = seeded(24);
    // A phone on its side: the moon's behind the menu, so the menu needs a bit of sky of its own.
    H.low = phone && innerHeight < 520;
    H.name = y0;
    // Anything low enough to sit behind the idea form would only make it hard to read.
    const form = rel($('.hero-cta')), clear = x => x < form[0] - 34 || x > form[2] + 34 || far(x) > form[3] + 34;
    g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip();

    // Stars. More of them than you'd get in town.
    for (let i = 0; i < w * h / 5200; i++) {
      const x = r() * w, y = r() ** 1.35 * h * .8, q = r() ** 4 * 1.5 + .45;
      if (Math.hypot(x - H.mx, y - H.my) < H.mr + 12) continue;
      g.fillStyle = `rgba(${r() < .2 ? '255,232,190' : '226,240,255'},${.25 + r() * .7})`;
      g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill();
    }
    // The moon.
    glow(g, H.mx, H.my, H.mr * 2.1, '255,240,204', .34);
    glow(g, H.mx, H.my, H.mr * 1.35, '255,244,216', .4);
    g.save();
    g.beginPath(); g.arc(H.mx, H.my, H.mr, 0, TAU); g.clip();
    const m = g.createRadialGradient(H.mx - H.mr * .3, H.my - H.mr * .34, H.mr * .1, H.mx, H.my, H.mr);
    m.addColorStop(0, '#fffaf0'); m.addColorStop(.7, '#fbf2da'); m.addColorStop(1, '#eddcb4');
    g.fillStyle = m; g.fillRect(H.mx - H.mr, H.my - H.mr, H.mr * 2, H.mr * 2);
    for (let i = 0; i < 26; i++) {
      const a = r() * TAU, d = Math.sqrt(r()) * H.mr, q = (r() ** 2.4 * .2 + .02) * H.mr, x = H.mx + Math.cos(a) * d, y = H.my + Math.sin(a) * d;
      g.fillStyle = `rgba(206,184,132,${.06 + r() * .08})`;
      g.beginPath(); g.ellipse(x, y, q * 1.15, q, a, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,250,.3)'; g.lineWidth = 1.2;
      g.beginPath(); g.arc(x, y, q, .3, 2.2); g.stroke();
    }
    g.restore();

    // A long way off: hills, firs, a village.
    const far = x => H.crest(x) - h * .052 - Math.sin((x / w) * 5.2 + 2.2) * h * .026;
    drift(g, w, x => far(x) - h * .034 + Math.sin(x / w * 11) * h * .012, h, '#4a7698', '#7ba4c4');
    drift(g, w, far, h, '#a9c9e2', '#bcd6ea');
    const s = clamp(h / 900, .7, 1.1) * (phone ? .8 : 1);
    const wood = (a, b, n) => { for (let i = 0; i < n; i++) { const x = mix(a, b, (i + r()) / n) * w; fir(g, x, far(x) + 7 * s, (26 + r() * 32) * s, r); } };
    wood(-.02, phone ? .16 : .2, phone ? 5 : 12); wood(phone ? .84 : .87, 1.02, phone ? 5 : 10);
    if (!phone && w > 1100) { wood(.335, .37, 2); wood(.6, .625, 2); }
    const spots = phone ? [[.27, .62], [.4, .5]] : [[.235, .74], [.273, .92], [.312, .68]];
    spots.forEach(([a, q]) => clear(w * a) && house(g, w * a, far(w * a) + 8 * s, q * s, r));
    const barn = w * (phone ? .73 : .665);
    if (clear(barn)) horreo(g, barn, far(barn) + 8 * s, .82 * s);
    g.restore();
    // Near enough to stand on.
    drift(g, w, H.crest, h + 40, '#fbfdff', '#dbe9f5');
    dents(g, w, base + 16, h, phone ? 16 : 46, r);
    // The edge of it, and what's hanging off the edge.
    const lip = x => h + 8 + Math.sin(x * .011) * 7 + Math.sin(x * .034 + 2) * 4;
    g.beginPath(); g.moveTo(0, h - 40);
    g.lineTo(w, h - 40);
    for (let x = w; x >= -6; x -= 6) g.lineTo(x, lip(x));
    g.closePath();
    const f = g.createLinearGradient(0, h - 40, 0, h + 20);
    f.addColorStop(0, 'rgba(219,233,245,0)'); f.addColorStop(.4, '#d8e7f4'); f.addColorStop(1, '#b4cfe6');
    g.fillStyle = f; g.fill();
    icicles(g, 0, w, lip, 74, 5);

    const pg = sizeTo(prints, w, h, Math.min(k, 1.25));
    H.pg = pg;
    // A few that really do twinkle.
    sparks.innerHTML = '';
    if (!still) for (let i = 0; i < (phone ? 7 : 16); i++) {
      const x = r() * w, y = 30 + r() * h * .5;
      if (Math.hypot(x - H.mx, y - H.my) < H.mr + 14) continue;
      const n = el('i', 'xm-spark');
      n.style.cssText = `left:${x}px;top:${y}px;--t:${2.4 + r() * 3}s;--d:-${r() * 4}s`;
      sparks.appendChild(n);
    }
  }

  /* ---------- a string of big old-fashioned bulbs ---------- */
  const BULBS = [['#ff4b3e', 'rgba(255,75,62,.5)'], ['#ffc23d', 'rgba(255,190,70,.5)'], ['#3ecb7a', 'rgba(70,215,130,.42)'], ['#4fa8ff', 'rgba(90,170,255,.48)'], ['#ffe9c4', 'rgba(255,226,170,.5)']];
  function wire(top, w, sag, dips, seed) {
    const r = seeded(seed), box = el('div', 'xm-wire');
    const y = x => { const f = (x / w) * dips, t = f % 1; return Math.sin(t * Math.PI) * sag * (.8 + .4 * Math.sin(Math.floor(f) * 2.1 + seed)) + 2; };
    box.style.cssText = `top:${top}px;height:${sag * 1.4 + 40}px`;
    let d = '';
    for (let x = -4; x <= w + 4; x += 8) d += `${d ? 'L' : 'M'}${x} ${y(clamp(x, 0, w - .1)).toFixed(1)}`;
    box.innerHTML = `<svg aria-hidden="true"><path d="${d}" fill="none" stroke="#123c30" stroke-width="2.4"/><path d="${d}" fill="none" stroke="rgba(170,220,190,.35)" stroke-width=".8" transform="translate(0 -.8)"/></svg>`;
    const step = small.matches ? 38 : 52;
    for (let x = step * .5, i = 0; x < w; x += step, i++) {
      const [c, gl] = BULBS[i % BULBS.length], b = el('span', 'xm-bulb', '<i></i>');
      b.style.cssText = `left:${x}px;top:${y(x)}px;--c:${c};--g:${gl};--a:${(r() * 26 - 13).toFixed(1)}deg;--t:${(2.6 + r() * 3.4).toFixed(2)}s;--d:-${(r() * 5).toFixed(2)}s`;
      box.appendChild(b);
    }
    return box;
  }
  let wires = [];
  function hangWires() {
    wires.forEach(n => n.remove());
    const w = root.clientWidth, about = $('#about').offsetTop;
    wires = [...(H.name > 120 ? [wire(small.matches ? 58 : 62, w, small.matches ? 26 : 44, small.matches ? 2 : 4, 1)] : []), wire(about + 34, w, small.matches ? 40 : 66, small.matches ? 1 : 3, 7)];
    wires.forEach(n => back.appendChild(n));
    back.style.height = Math.min(document.body.scrollHeight, about + 500) + 'px';
  }

  /* =======================================================
     Snow that lands on things
     Each cap is a row of heights along the top of something: flakes add to it,
     the cursor sweeps it off, and shaking a sticker shakes it loose.
     ======================================================= */
  const caps = [];
  const STEP = 2, UP = 30;
  class Cap {
    constructor(host, o) {
      this.host = host; this.o = o; this.dirty = true; this.on = false;
      this.cv = document.createElement('canvas');
      this.cv.className = 'xm-cap';
      this.cv.setAttribute('aria-hidden', 'true');
      host.appendChild(this.cv);
      caps.push(this);
      this.fit();
    }
    fit() {
      const { host, o } = this;
      const w = this.w = host.offsetWidth, h = host.offsetHeight;
      this.on = w > 0 && h > 0;
      // Letters drawn in the wrong font would leave their snow hanging in the air.
      if (o.text) { const c = getComputedStyle(host); this.on &&= document.fonts.check(`${c.fontWeight} ${c.fontSize} ${c.fontFamily}`); }
      if (!this.on) return;
      this.pad = o.pad ?? 5;
      this.up = o.up ?? UP;
      const deep = this.deep = Math.min(h, o.deep ?? Math.max(16, (o.r || 0) + 10));
      const n = this.n = Math.ceil(w / STEP) + 1;
      this.g = sizeTo(this.cv, w + this.pad * 2, this.up + deep, dpr(2));
      this.cv.style.left = -this.pad - (host.clientLeft || 0) + 'px';
      this.cv.style.top = -this.up - (host.clientTop || 0) + 'px';
      const base = this.base = new Float32Array(n), room = this.room = new Float32Array(n);
      const r = seeded(Math.round(w) + caps.indexOf(this) * 17);
      if (o.text) this.trace(base, room, o);
      else for (let i = 0; i < n; i++) {
        const x = i * STEP, e = Math.min(x, w - x), R = o.r || 0;
        base[i] = o.round ? w / 2 - Math.sqrt(Math.max(0, (w / 2) ** 2 - (x - w / 2) ** 2)) + (o.y || 0) : e < R ? R - Math.sqrt(Math.max(0, R * R - (R - e) ** 2)) : 0;
        const a = o.round ? clamp(1.25 - base[i] / (w * .2)) : 1;
        room[i] = o.max * a * Math.pow(clamp((e + 2) / Math.max(16, R * .8)), .55);
      }
      // Nobody's snow is level.
      const p = r() * 9, q = 40 + r() * 40;
      for (let i = 0; i < n; i++) room[i] *= .8 + .24 * Math.sin(i * STEP / q + p) + .12 * Math.sin(i * STEP / 13 + p * 2);
      const old = this.h_;
      this.h_ = new Float32Array(n);
      for (let i = 0; i < n; i++) room[i] = room[i] || 0;
      for (let i = 0; i < n; i++) this.h_[i] = old ? old[Math.round(i / n * old.length)] || 0 : room[i] * (o.start ?? .62);
      this.dirty = true;
      this.place();
    }
    /** Snow on writing sits on whatever ink's highest, where it's flat enough to stay. */
    trace(base, room, o) {
      const cs = getComputedStyle(this.host), mark = el('span');
      mark.style.cssText = 'display:inline-block;width:0;height:0';
      this.host.insertBefore(mark, this.host.firstChild);
      const by = mark.offsetTop + mark.offsetHeight, bx = mark.offsetLeft;
      mark.remove();
      const head = 40, { c, g } = sheet(this.w + 20, this.host.offsetHeight + head * 2);
      g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      g.textBaseline = 'alphabetic';
      g.fillText(this.host.textContent.trim(), bx, by + head);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      const top = i => { const x = Math.round(i * STEP); for (let y = 0; y < c.height; y++) if (d[(y * c.width + x) * 4 + 3] > 120) return y - head; return NaN; };
      for (let i = 0; i < base.length; i++) base[i] = top(i);
      for (let i = 0; i < base.length; i++) {
        const a = base[i - 1], b = base[i + 1];
        // Past either end there's nothing to compare with, and that has to count as a cliff, not as NaN.
        const run = Math.abs(b - a), sl = run >= 0 ? run / (STEP * 2) : 9;
        room[i] = Number.isNaN(base[i]) ? 0 : o.max / (1 + sl * sl * 1.5);
      }
      const q = room.slice();
      for (let i = 1; i < q.length - 1; i++) room[i] = Number.isNaN(base[i]) ? 0 : (q[i - 1] + q[i] * 2 + q[i + 1]) / 4;
      this.up = 46; this.deep = this.host.offsetHeight;
      this.g = sizeTo(this.cv, this.w + this.pad * 2, this.up + this.deep, dpr(2));
      this.cv.style.top = -this.up + 'px';
    }
    /** Where it is on the page, so flakes and fingers can find it. */
    place() {
      if (!this.on) return;
      const b = this.host.getBoundingClientRect();
      const top = b.top + scrollY, left = b.left + scrollX;
      this.dx = this.left == null ? 0 : left - this.left; this.dy = this.top == null ? 0 : top - this.top;
      this.left = left; this.top = top; this.k = b.width / this.w || 1; this.bh = b.height;
    }
    add(x, amt) {
      const c = (x - this.left) / this.k / STEP;
      for (let i = Math.max(0, Math.floor(c - 5)); i <= Math.min(this.n - 1, c + 5); i++) {
        const f = Math.exp(-((i - c) ** 2) / 8);
        this.h_[i] = Math.min(this.room[i] * 1.12, this.h_[i] + amt * f);
      }
      this.dirty = true;
    }
    sweep(px, py, r) {
      const x = (px - this.left) / this.k, y = (py - this.top) / this.k;
      if (x < -r || x > this.w + r || y < -this.up || y > this.deep + 6) return 0;
      let off = 0;
      for (let i = Math.max(0, Math.floor((x - r) / STEP)); i <= Math.min(this.n - 1, (x + r) / STEP); i++) {
        const b = this.base[i];
        if (Number.isNaN(b) || y < b - this.h_[i] - 9 || y > b + 13) continue;
        const f = 1 - Math.abs(i * STEP - x) / r, take = this.h_[i] * clamp(f * 1.7);
        this.h_[i] -= take; off += take;
      }
      if (off > .4) this.dirty = true;
      return off;
    }
    shake(v) {
      const f = clamp(v / 26, 0, .5);
      let off = 0;
      for (let i = 0; i < this.n; i++) { const t = this.h_[i] * f * (.4 + .6 * Math.random()); this.h_[i] -= t; off += t; }
      this.dirty = true;
      return off;
    }
    settle(dt) {
      const { h_: h, room } = this;
      for (let i = 0; i < this.n; i++) if (h[i] < room[i]) h[i] = Math.min(room[i], h[i] + dt * .05);
      for (let i = 1; i < this.n - 1; i++) { const t = (h[i - 1] + h[i + 1]) / 2 - h[i]; if (Math.abs(t) > .7 && !this.o.text) h[i] += t * .25; }
    }
    draw() {
      const { g, h_: h, base, n } = this;
      this.dirty = false;
      g.save();
      g.clearRect(0, 0, this.w + this.pad * 2, this.up + this.deep);
      g.translate(this.pad, this.up);
      // One test and its opposite, so there's no value that can leave this going round forever.
      const lies = j => h[j] >= .5 && !Number.isNaN(base[j]);
      for (let i = 0; i < n;) {
        while (i < n && !lies(i)) i++;
        const a = i;
        while (i < n && lies(i)) i++;
        if (i - a < 3) continue;
        const lip = j => Math.min(4.6, h[j] * .34) * (.62 + .38 * Math.sin(j * .55 + this.w));
        g.beginPath();
        g.moveTo((a - .5) * STEP, base[a] + 1);
        for (let j = a; j < i; j++) g.lineTo(j * STEP, base[j] - h[j]);
        g.quadraticCurveTo((i - 1) * STEP + 2.4, base[i - 1] - h[i - 1] * .4, (i - .5) * STEP, base[i - 1] + 1);
        for (let j = i - 1; j >= a; j--) g.lineTo(j * STEP, base[j] + lip(j) + 1);
        g.closePath();
        const f = g.createLinearGradient(0, -this.o.max * 1.2, 0, 5);
        f.addColorStop(0, '#ffffff'); f.addColorStop(.62, '#f5faff'); f.addColorStop(1, '#c3d9ec');
        g.fillStyle = this.o.text ? '#fdfeff' : f;
        g.shadowColor = 'rgba(40,84,128,.45)'; g.shadowBlur = 5; g.shadowOffsetY = this.o.text ? 1.5 : 3;
        g.fill();
        g.shadowColor = 'transparent';
        g.strokeStyle = this.o.text ? 'rgba(110,150,190,.65)' : 'rgba(126,166,204,.55)';
        g.lineWidth = 1;
        g.beginPath();
        for (let j = a; j < i; j++) g.lineTo(j * STEP, base[j] + lip(j) + .8);
        g.stroke();
      }
      g.restore();
    }
  }
  const cap = (s, o) => $$(s).forEach(n => new Cap(n, o));

  /* =======================================================
     Falling snow: one layer behind the page, a thinner one in front
     ======================================================= */
  const behind = document.body.appendChild(el('canvas', 'xm-snow')), front = document.body.appendChild(el('canvas', 'xm-snow'));
  behind.id = 'xmSnowBack'; front.id = 'xmSnowFront';
  [behind, front].forEach(c => c.setAttribute('aria-hidden', 'true'));
  const S = { w: 0, h: 0, flakes: [], near: [], puffs: [], gust: 0, y: scrollY };
  const DOT = (() => { const { c, g } = sheet(32, 32); const f = g.createRadialGradient(16, 16, 0, 16, 16, 16); f.addColorStop(0, 'rgba(255,255,255,1)'); f.addColorStop(.45, 'rgba(250,253,255,.9)'); f.addColorStop(1, 'rgba(226,240,255,0)'); g.fillStyle = f; g.fillRect(0, 0, 32, 32); return c; })();
  // No two alike, or nine alike anyway.
  const STARS = Array.from({ length: 9 }, (_, n) => {
    const { c, g } = sheet(64, 64), r = seeded(n * 91 + 4);
    g.translate(32, 32); g.lineCap = 'round';
    const arms = Array.from({ length: 3 }, () => [.3 + r() * .6, .16 + r() * .24]), tip = r() < .5, hub = .12 + r() * .2;
    for (const [col, w] of [['rgba(120,164,206,.4)', 5], ['#ffffff', 2.7]]) {
      g.strokeStyle = col; g.lineWidth = w;
      for (let i = 0; i < 6; i++) {
        g.save(); g.rotate(i * TAU / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -26);
        for (const [a, b] of arms) for (const m of [-1, 1]) { g.moveTo(0, -26 * a); g.lineTo(m * 26 * b, -26 * (a + b * .85)); }
        if (tip) { g.moveTo(-4, -26); g.lineTo(4, -26); }
        g.moveTo(-26 * hub, -26 * hub * 1.7); g.lineTo(26 * hub, -26 * hub * 1.7);
        g.stroke(); g.restore();
      }
    }
    return c;
  });
  const flake = (fresh, near) => {
    const z = near ? .75 + Math.random() * .5 : Math.random() ** 1.4;
    return { x: Math.random() * S.w, y: fresh ? -12 : Math.random() * S.h, z, r: near ? 2.2 + Math.random() * 2.6 : .9 + z * 2.2, v: near ? 62 + Math.random() * 40 : 20 + z * 46, w: .5 + Math.random() * 1.3, p: Math.random() * TAU, s: near ? Math.random() < .42 : z > .72 && Math.random() < .4, n: (Math.random() * STARS.length) | 0, a: Math.random() * TAU, va: Math.random() * 1.6 - .8 };
  };
  function sizeSnow() {
    S.w = root.clientWidth; S.h = window.innerHeight;
    const k = dpr(isTouch ? 1.5 : 1.25);
    S.bg = sizeTo(behind, S.w, S.h, k); S.fg = sizeTo(front, S.w, S.h, k);
    [behind, front].forEach(c => { c.style.width = c.style.height = ''; });
    const area = S.w * S.h, n = Math.round(clamp(area / 7400, 60, 210)), m = Math.round(clamp(area / 40000, 9, 34));
    S.flakes = Array.from({ length: n }, () => flake(false, false));
    S.near = Array.from({ length: m }, () => flake(false, true));
  }
  function puff(x, y, n, dx = 0, dy = 0) {
    if (still) return;
    for (let i = 0; i < n && S.puffs.length < 260; i++) S.puffs.push({ x: x + (Math.random() - .5) * 16, y: y + (Math.random() - .5) * 6, vx: dx * .3 + (Math.random() - .5) * 90, vy: dy * .2 - 20 - Math.random() * 80, r: 1 + Math.random() * 2.6, t: .7 + Math.random() * .7 });
  }
  const put = (g, f, x, y) => {
    if (f.s) { const q = f.r * 4.7; g.save(); g.translate(x, y); g.rotate(f.a); g.globalAlpha = .92; g.drawImage(STARS[f.n], -q / 2, -q / 2, q, q); g.restore(); g.globalAlpha = 1; }
    else { const q = f.r * 2.5; g.drawImage(DOT, x - q / 2, y - q / 2, q, q); }
  };
  function snow(dt, t) {
    const { w, h, bg, fg } = S;
    const ds = scrollY - S.y; S.y = scrollY;
    S.gust *= Math.exp(-dt * 1.5);
    const wind = Math.sin(t * .13) * 12 + Math.sin(t * .37 + 1) * 7 + S.gust;
    const live = caps.filter(c => c.on && c.top - scrollY > -40 && c.top - scrollY < h && c.bh);
    bg.clearRect(0, 0, w, h); fg.clearRect(0, 0, w, h);
    const run = (list, g, near) => {
      for (const f of list) {
        const was = f.y;
        f.x += (wind * (.4 + f.z) + Math.sin(t * f.w + f.p) * 13) * dt;
        f.y += f.v * dt; f.a += f.va * dt;
        if (f.z > .45 && f.y < h) for (const c of live) {
          const top = c.top - scrollY;
          if (f.x < c.left || f.x > c.left + c.w * c.k) continue;
          const i = Math.round((f.x - c.left) / c.k / STEP), line = top + (Number.isNaN(c.base[i]) ? 1e6 : (c.base[i] - c.h_[i]) * c.k);
          if (was <= line && f.y >= line) { c.add(f.x, f.r * .3); Object.assign(f, flake(true, near)); break; }
        }
        f.y -= ds * (near ? 1.1 : .25 + f.z * .6);
        // Off one end and on at the other by the same amount, or a jump down the page sends them all back in one line.
        if (f.y > h + 14 || f.y < -14) { const all = h + 28; f.y = ((f.y + 14) % all + all) % all - 14; f.x = Math.random() * w; }
        if (f.x > w + 14) f.x = -12; else if (f.x < -14) f.x = w + 12;
        put(g, f, f.x, f.y);
      }
    };
    run(S.flakes, bg, false); run(S.near, fg, true);
    S.puffs = S.puffs.filter(p => {
      p.t -= dt; p.vy += 330 * dt; p.vx *= Math.exp(-dt * 2.4); p.x += p.vx * dt; p.y += p.vy * dt - ds;
      const q = p.r * 2.6 * clamp(p.t * 3); fg.drawImage(DOT, p.x - q / 2, p.y - q / 2, q, q);
      return p.t > 0 && p.y < h;
    });
  }
  // A passing cursor is a bit of wind, and a brush.
  let lx = 0, ly = 0, lt = 0;
  const brush = e => {
    const dt = Math.max(8, e.timeStamp - lt), dx = e.clientX - lx, dy = e.clientY - ly;
    if (dt < 200) S.gust = clamp(S.gust + dx / dt * 9, -120, 120);
    lx = e.clientX; ly = e.clientY; lt = e.timeStamp;
    for (const c of caps) {
      if (!c.on) continue;
      const off = c.sweep(e.clientX + scrollX, e.clientY + scrollY, 15);
      if (off > 5) puff(e.clientX, e.clientY, Math.min(9, 2 + off / 7), dx / dt * 1000 * .3, dy / dt * 1000 * .2);
      if (off > .4 && quiet()) c.draw();
    }
  };
  addEventListener('pointermove', brush, { passive: true });
  addEventListener('pointerdown', brush, { passive: true });

  /* =======================================================
     The sleigh goes over every so often
     ======================================================= */
  const sleigh = { at: 5, x: 0, on: false, dust: [] };
  function deer(g, x, y, s, run, lead) {
    g.save(); g.translate(x, y); g.scale(s, s); g.rotate(Math.sin(run) * .05);
    g.strokeStyle = g.fillStyle = '#0a1d33'; g.lineCap = g.lineJoin = 'round';
    const leg = (a, b, p) => { const q = Math.sin(run + p), k = Math.cos(run + p); g.lineWidth = 1.7; g.beginPath(); g.moveTo(a, b); g.lineTo(a + q * 5, b + 5.4); g.lineTo(a + q * 9 - Math.max(0, k) * 4.4, b + 10.5 - Math.max(0, k) * 2.4); g.stroke(); };
    leg(-8, 2, 0); leg(-6, 2, .6); leg(7, 2, 2.6); leg(9, 2, 3.2);
    g.beginPath(); g.ellipse(0, 0, 11, 4.6, 0, 0, TAU); g.fill();
    g.lineWidth = 4.4; g.beginPath(); g.moveTo(8, -1); g.lineTo(13.5, -9); g.stroke();
    g.beginPath(); g.ellipse(16.4, -10.6, 4.6, 2.3, .34, 0, TAU); g.fill();
    g.lineWidth = 1.2; g.beginPath();
    g.moveTo(13, -11); g.lineTo(11, -18); g.lineTo(13.5, -22); g.moveTo(11.3, -16.6); g.lineTo(8, -20); g.moveTo(14, -12); g.lineTo(14.6, -18.4); g.lineTo(18, -21); g.moveTo(-11, -1.5); g.lineTo(-13.6, -4.4);
    g.stroke();
    if (lead) { glow(g, 21, -9.4, 9, '255,70,60', .8); g.fillStyle = '#ff4b3e'; g.beginPath(); g.arc(20.8, -9.4, 1.8, 0, TAU); g.fill(); }
    g.restore();
  }
  function fly(dt, t) {
    if (scrollY > H.h) { sleigh.on = false; return; }
    if (!sleigh.on) { sleigh.at -= dt; if (sleigh.at > 0) return; sleigh.on = true; sleigh.x = -260; }
    const g = S.bg, s = small.matches ? .74 : 1, w = S.w;
    sleigh.x += dt * (small.matches ? 96 : 150);
    const path = x => (small.matches ? H.my - H.mr * .8 : H.h * .36) - Math.sin(clamp((x + 200) / (w + 400)) * Math.PI) * H.h * (small.matches ? .02 : .02) - (x / w - .5) * H.h * .07 + Math.sin(x * .012) * 5 - scrollY * .9;
    const at = d => [sleigh.x + d * s, path(sleigh.x + d * s)];
    // Gold dust off the back.
    if (Math.random() < dt * 60) sleigh.dust.push({ x: sleigh.x - 24 * s, y: path(sleigh.x) + 4, t: 1.5, r: .8 + Math.random() * 1.6, v: Math.random() * 16 });
    sleigh.dust = sleigh.dust.filter(p => { p.t -= dt; p.y += p.v * dt; g.fillStyle = `rgba(255,${200 + ((p.r * 30) | 0)},130,${clamp(p.t) * (.5 + .5 * Math.sin(t * 20 + p.x))})`; g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); return p.t > 0; });
    const herd = [42, 74, 106, 138];
    g.strokeStyle = 'rgba(10,29,51,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(...at(12)); herd.forEach(d => g.lineTo(at(d)[0], at(d)[1] - 1)); g.stroke();
    herd.forEach((d, i) => deer(g, ...at(d), .92 * s, t * 13 - i * .9, i === 3));
    const [x, y] = at(0);
    g.save(); g.translate(x, y); g.scale(s, s); g.rotate(-.05);
    g.fillStyle = g.strokeStyle = '#0a1d33'; g.lineWidth = 2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-20, 11); g.lineTo(13, 11); g.quadraticCurveTo(21, 10, 19, 3); g.stroke();
    g.beginPath(); g.moveTo(-20, -9); g.quadraticCurveTo(-23, 5, -12, 6.5); g.lineTo(11, 6.5); g.quadraticCurveTo(17, 4, 15, -4); g.quadraticCurveTo(9, 1, 1, -.5); g.quadraticCurveTo(-7, -2, -9, -7); g.quadraticCurveTo(-14, -12, -20, -9); g.fill();
    g.beginPath(); g.moveTo(-14, 6); g.lineTo(-14, 11); g.moveTo(8, 6); g.lineTo(8, 11); g.stroke();
    g.beginPath(); g.ellipse(-12, -11, 7.4, 8, -.2, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(2.6, -7.5, 5.6, 7.4, .1, 0, TAU); g.fill();
    g.beginPath(); g.arc(4, -17, 3.7, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(0, -18.6); g.quadraticCurveTo(1, -26, -5, -25); g.quadraticCurveTo(4, -28, 8, -19); g.fill();
    g.lineWidth = 2.2; g.beginPath(); g.moveTo(4, -9); g.lineTo(11, -10.5 + Math.sin(t * 5)); g.stroke();
    g.restore();
    if (sleigh.x > w + 60) { sleigh.on = false; sleigh.at = 38; }
  }

  /* =======================================================
     Sam's footprints
     ======================================================= */
  const walker = $('#walker');
  const steps = { list: [], x: null, y: 0, foot: 1, drawn: 0 };
  function track(t) {
    if (!walker || small.matches || !walker.offsetParent) return;
    const m = /translate3d\(([-\d.]+)px,\s*([-\d.]+)px/.exec(walker.style.transform);
    if (!m) return;
    const x = +m[1] + 38, y = +m[2] + 109;
    if (steps.x == null) { steps.x = x; steps.y = y; }
    const dx = x - steps.x, dy = y - steps.y, d = Math.hypot(dx, dy);
    if (d > 21) {
      steps.foot *= -1;
      const a = Math.atan2(dy, dx), side = Math.abs(dx) > Math.abs(dy);
      if (y > H.crest(x) + 4) steps.list.push({ x: x + (side ? 0 : steps.foot * 6), y: y + (side ? steps.foot * 2.4 : 0), a, t });
      steps.x = x; steps.y = y;
      if (steps.list.length > 150) steps.list.shift();
      steps.drawn = 0;
    }
    if (t - steps.drawn < .8) return;
    steps.drawn = t;
    const g = H.pg;
    g.clearRect(0, 0, H.w, H.h);
    steps.list = steps.list.filter(p => t - p.t < 46);
    for (const p of steps.list) {
      const f = clamp(1 - (t - p.t) / 46);
      g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.globalAlpha = f;
      g.fillStyle = 'rgba(112,152,194,.66)'; g.beginPath(); g.ellipse(1.6, 0, 5.4, 2.5, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(-6, 0, 2.7, 2.1, 0, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1; g.beginPath(); g.ellipse(1.6, 1, 5.8, 2.9, 0, .2, 2.9); g.stroke();
      g.restore();
    }
    g.globalAlpha = 1;
  }

  /* =======================================================
     A robin
     ======================================================= */
  const robin = el('div', 'xm-robin', `<svg viewBox="0 0 34 30" aria-hidden="true">
    <g class="legs" stroke="#7a4a2a" stroke-width="1.3" stroke-linecap="round"><path d="M16 23l-1 5M19.5 23l.6 5"/></g>
    <path d="M7 15L-2 11.5l1.4 4.2L8 20z" fill="#6b4a30"/>
    <path d="M6 16C6 8.6 12 4.4 18 5c2-3.6 11-3.4 11.6 3 .3 9-4.6 15.6-12.6 15.8C10.4 24 6 21 6 16z" fill="#8a6242"/>
    <path d="M29 7c1.6 7-1.8 14.8-8.6 16.2C16.600 22 16 15.600 19.800 11.400 21.800 8.800 24 5 29 7z" fill="#e4542b"/>
    <path d="M20.400 23.200c-3 .8-7 .4-9.400-1.200 3 .4 5.600-1 6.600-3.400z" fill="#fff6ea"/>
    <path d="M29.400 7.400l4.200 1.500-4.200 1.500z" fill="#3a2a20"/><circle cx="26" cy="6.800" r="1.350" fill="#1a1210"/><circle cx="26.500" cy="6.300" r=".450" fill="#fff"/>
    <path class="w1" d="M6.500 14.500c2-3.600 7.500-4 10-1.300.4 4-3 7.300-7.600 6.800-1.600-.8-2.800-3-2.400-5.500z" fill="#5f412a"/>
    <path class="w2" d="M9 14C6 5 3-3 6-9c5 4 11 13 11.500 22z" fill="#6b4a30"/></svg>`);
  robin.setAttribute('aria-hidden', 'true');
  stage.appendChild(robin);
  const R = { wait: 3, on: false, perch: null, from: [0, 0], to: [0, 0], t: 1, T: 1, face: 1 };
  const perches = () => (small.matches ? [['.cta-form button', .86], ['#ideaInput', .16], ['#ideaInput', .8]] : [['.term .win', .3], ['.term .win', .8], ['.device .card', .8], ['.board .kraft', .8], ['.vinyl .card', .24], ['.cta-form', .955]])
    .map(([s, f]) => { const n = $(s); if (!n || !n.offsetParent) return null; const b = n.getBoundingClientRect(), h = hero.getBoundingClientRect(); const c = caps.find(q => q.host === n && q.on); const i = c ? Math.round(f * (c.n - 1)) : 0; return { n, f, x: b.left - h.left + b.width * f, y: b.top - h.top + (c ? c.base[i] - c.h_[i] * .5 : 1) }; }).filter(Boolean);
  function bird(dt) {
    if (scrollY > H.h) return;
    if (R.t < 1) {
      R.t = Math.min(1, R.t + dt / R.T);
      if (R.goal) { const p = perches().find(q => q.n === R.goal.n && q.f === R.goal.f); if (p) R.to = [p.x, p.y]; }
      const e = smooth(0, 1, R.t), x = mix(R.from[0], R.to[0], e), y = mix(R.from[1], R.to[1], e) - Math.sin(e * Math.PI) * R.lift;
      R.pos = [x, y];
      if (R.t === 1) { robin.classList.remove('fly'); R.wait = 5 + Math.random() * 7; R.perch = R.goal; const c = caps.find(q => q.host === R.goal.n); if (c) { c.sweep(R.to[0], R.to[1] + H.top + 2, 7); puff(R.to[0], R.to[1] - scrollY, 5); } }
    } else {
      R.wait -= dt;
      if (R.perch) { const p = perches().find(q => q.n === R.perch.n && q.f === R.perch.f); if (p) R.pos = [p.x, p.y]; else R.wait = 0; }
      R.hop = (R.hop || 0) - dt;
      if (R.hop < -1.2 - Math.random() * 3) { R.hop = .22; if (Math.random() < .5) R.face *= -1; }
      if (R.wait <= 0) go();
    }
    if (!R.pos) return;
    const j = R.hop > 0 ? Math.sin((R.hop / .22) * Math.PI) * 5 : 0;
    robin.style.transform = `translate(${R.pos[0].toFixed(1)}px,${(R.pos[1] - j).toFixed(1)}px) scaleX(${R.face})`;
  }
  function go() {
    const all = perches().filter(p => !R.perch || p.n !== R.perch.n || p.f !== R.perch.f);
    // Once an idea's been sent there's nowhere left on a phone but the words, so he goes.
    robin.style.visibility = all.length || perches().length ? '' : 'hidden';
    if (!all.length) { R.wait = 3; return; }
    R.goal = all[(Math.random() * all.length) | 0];
    R.from = R.pos || [H.w + 40, H.h * .2]; R.to = [R.goal.x, R.goal.y];
    const d = Math.hypot(R.to[0] - R.from[0], R.to[1] - R.from[1]);
    R.T = .5 + d / 520; R.lift = 26 + d * .12; R.t = 0; R.face = R.to[0] >= R.from[0] ? 1 : -1;
    robin.classList.add('fly');
  }
  addEventListener('pointermove', e => {
    if (R.t < 1 || !R.pos || quiet()) return;
    const h = hero.getBoundingClientRect();
    if (Math.hypot(e.clientX - h.left - R.pos[0], e.clientY - h.top - R.pos[1] + 12) < 58) go();
  }, { passive: true });

  /* =======================================================
     Dressing the things on the desk
     ======================================================= */
  function needles(g, x, y, a, l, w, r, cols) {
    // One sprig: a stalk with needles down both sides.
    for (const [col, lw, off] of cols) {
      g.strokeStyle = col; g.lineWidth = lw; g.beginPath();
      for (let d = 0; d < l; d += 2.7) {
        const f = d / l, n = w * (1 - f * .55) * (.8 + r() * .4);
        const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d + off;
        for (const m of [-1, 1]) { const b = a + m * (.62 + r() * .35); g.moveTo(px, py); g.lineTo(px + Math.cos(b) * n, py + Math.sin(b) * n); }
      }
      g.stroke();
    }
  }
  const BERRY = (g, x, y, q) => { const f = g.createRadialGradient(x - q * .35, y - q * .4, q * .1, x, y, q); f.addColorStop(0, '#ff9b8e'); f.addColorStop(.35, '#dc2b34'); f.addColorStop(1, '#8c0f1d'); g.fillStyle = f; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); };
  function bow(g, x, y, s, a = '#dc2b34', b = '#a3121f') {
    g.save(); g.translate(x, y); g.scale(s, s);
    const p = (d, c) => { g.fillStyle = c; g.fill(new Path2D(d)); };
    p('M-3 3C-12 14-20 26-26 40l9-3 5 8C-4 30 0 16 1 5z', b); p('M3 3c9 11 17 23 23 37l-9-3-5 8C4 30 0 16-1 5z', a);
    p('M0 0C-12-18-34-24-38-12c-3 10 2 22 10 21C-18 8-8 4 0 0z', a); p('M0 0c12-18 34-24 38-12 3 10-2 22-10 21C18 8 8 4 0 0z', a);
    p('M-3-1C-14-10-26-14-31-8c-2 6 2 11 7 10 8-1 15-2 21-3z', b); p('M3-1C14-10 26-14 31-8c2 6-2 11-7 10-8-1-15-2-21-3z', b);
    p('M-7-6C-3-9 3-9 7-6c2 4 2 9 0 12-4 3-10 3-14 0-2-3-2-8 0-12z', a); p('M-5-5c3-2 6-2 9-1-3 1-6 3-8 6z', 'rgba(255,255,255,.35)');
    g.restore();
  }
  function wreath() {
    const cv = el('canvas', 'xm-wreath'), g = sizeTo(cv, 246, 258, 2), r = seeded(12);
    g.lineCap = 'round';
    const cx = 123, cy = 119, all = [];
    for (let i = 0; i < 250; i++) { const a = r() * TAU, d = 78 + r() * 26; all.push([a, d]); }
    all.sort((p, q) => p[1] - q[1]);
    all.forEach(([a, d], i) => {
      const deep = i / all.length, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, dir = a + (i % 2 ? 1.1 : 1.9) + (r() - .5) * .7;
      const lit = clamp(.5 - Math.sin(a + .7) * .3 + deep * .35);
      needles(g, x, y, dir, 19, 8.5, r, [['#0c3425', 2.2, 1.4], [`hsl(${150 - lit * 18} ${42 + lit * 8}% ${19 + lit * 17}%)`, 1.5, 0], [`hsla(${128 - lit * 10} 42% ${38 + lit * 22}% / .8)`, .8, -.7]]);
    });
    for (let i = 0; i < 9; i++) {
      const a = .5 + i * TAU / 9 + r() * .2, d = 88 + r() * 8, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
      if (Math.abs(a - Math.PI / 2) < .5) continue;
      if (i % 3 === 1) { const f = g.createRadialGradient(x - 3, y - 4, 1, x, y, 9); f.addColorStop(0, '#fff6d8'); f.addColorStop(.3, '#f3c14b'); f.addColorStop(1, '#8f5d0c'); g.fillStyle = f; g.beginPath(); g.arc(x, y, 8.6, 0, TAU); g.fill(); }
      else for (const [q, z] of [[-5, 1], [4, -3], [3, 6]]) BERRY(g, x + q, y + z, 4.4);
    }
    bow(g, cx, cy + 92, .92);
    return cv;
  }
  const HOLLY = `<svg class="xm-holly" viewBox="0 0 90 70" aria-hidden="true"><g stroke="#0d3a28" stroke-width="1.600" stroke-linejoin="round">
    <path d="M44 40C34 30 30 36 22 28c-3 4-9 1-14 5 4 3 3 9 9 10 0 5 7 5 10 10 6-2 8 2 17-13z" fill="#1f7a50"/><path d="M44 40C30 40 22 38 12 35" fill="none" stroke="#a8dcb8"/>
    <path d="M48 38c2-14 8-12 9-22 5 1 8-5 14-6-1 5 4 8 2 13 4 3 1 9 3 14-6 1-7 6-28 1z" fill="#27905f"/><path d="M48 38C56 30 62 22 68 14" fill="none" stroke="#b9e8c6"/></g>
    <g stroke="#7d0d19" stroke-width="1.300"><circle cx="43" cy="37" r="7" fill="#dc2b34"/><circle cx="52" cy="44" r="7" fill="#c9202f"/><circle cx="41" cy="48" r="6.400" fill="#e23b43"/></g>
    <g fill="#fff" opacity=".75"><circle cx="41" cy="34.500" r="1.700"/><circle cx="50" cy="41.500" r="1.700"/><circle cx="39" cy="46" r="1.500"/></g></svg>`;
  const HAT = `<svg class="xm-hat" viewBox="0 0 100 78" aria-hidden="true"><path d="M20 58C20 22 44 4 62 8c20 4 30 22 27 44-2 6-9 5-9 0 0-12-4-18-9-20 7 9 9 15 8 26z" fill="#d32634"/><path d="M62 8c20 4 30 22 27 44-2 6-9 5-9 0 0-12-4-20-11-26 3-6 0-13-7-18z" fill="#a5131f"/>
    <g fill="#d6e2ee"><circle cx="19" cy="61" r="9.500"/><circle cx="31" cy="57" r="9.500"/><circle cx="43" cy="55" r="9.500"/><circle cx="55" cy="55" r="9.500"/><circle cx="67" cy="57" r="9.500"/><circle cx="78" cy="61" r="9.500"/><circle cx="85" cy="56" r="10"/></g>
    <g fill="#fff"><circle cx="19" cy="59" r="8.700"/><circle cx="31" cy="55" r="8.700"/><circle cx="43" cy="53" r="8.700"/><circle cx="55" cy="53" r="8.700"/><circle cx="67" cy="55" r="8.700"/><circle cx="77" cy="59" r="8.700"/><circle cx="85" cy="53.500" r="9"/></g></svg>`;

  function dress() {
    const sky = el('div', 'sticker link-sticker xm-sky');
    sky.setAttribute('aria-hidden', 'true');
    stage.appendChild(sky);
    $('.analog-clock')?.prepend(wreath());
    $('.device .card')?.insertAdjacentHTML('beforeend', HAT);
    $('.board .kraft')?.insertAdjacentHTML('beforeend', HOLLY);
    const wink = $('#walkerWink'); if (wink) wink.src = 'christmas/wink.webp';
    COLORS.splice(0, COLORS.length, '#ffffff', '#cfe5f6', '#f3c14b', '#dc2b34', '#3ecb7a');
    // The words. The page puts its own back now and then, so keep an eye on them.
    const swap = (node, words) => {
      if (!node) return;
      const f = () => { const w = words[node.textContent]; if (w && w !== node.textContent) node.textContent = w; };
      f(); new MutationObserver(f).observe(node, { childList: true, characterData: true, subtree: true });
    };
    swap($('#ideaEyebrow'), { 'Got an idea? Tell me — I\'ll build it.': SAY.dear, 'Got an idea? Tell me — I’ll build it.': SAY.dear });
    swap($('#walkerLine'), { 'Hey, I’m Sam. What brings you here?': SAY.hello, 'Got an idea? Pop it in here.': 'Got a wish? Pop it in here.', 'This way.': 'This way. Mind the tree.' });
    const term = $('.term .body');
    if (term) for (const n of term.childNodes) if (n.nodeType === 3 && n.data.includes('ls interests/')) n.data = n.data.replace('interests/', 'under-the-tree/');
    const p = $('.work-head p');
    if (p) p.textContent = isTouch ? 'Client sites, concepts and new builds, all hung on the tree. Tap a photo to see it bigger, and ring the baubles while you’re here.' : 'Client sites, concepts and new builds, all hung on the tree. Hover over a photo to watch it scroll, and ring the baubles while you’re here.';
    const foot = $('footer');
    foot.prepend(el('p', 'xm-greet', SAY.greet), el('p', '', SAY.under));
    const made = $('footer .made');
    for (const n of made.childNodes) if (n.nodeType === 3 && n.data.includes('Shipped on Vercel')) n.data = ' Shipped by sleigh, hosted on Vercel ';
    const icon = $('link[rel="icon"]');
    if (icon) icon.href = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect y="4" width="32" height="28" rx="7" fill="#c9202f"/><text x="16" y="28" text-anchor="middle" font-family="Georgia,serif" font-size="22" font-weight="700" fill="#fff">S</text><path d="M0 12C0 5 4 2 9 3c2-3 7-3 9 0 5-2 14-1 14 9-2 3-4 0-6 1-2 3-4 1-6-1-2 0-3 4-6 2-2-2-3-2-5 0-3 1-3-2-5-2-1 0-3 2-4 0z" fill="#fff"/></svg>');
  }

  /* =======================================================
     The tree
     ======================================================= */
  const play = $('#play'), T = { bulbs: [], lit: 0, mode: 0, tiles: [], glow: null, w: 0, h: 0 };
  const tree = el('div', 'xm-tree', `<div class="xm-art" aria-hidden="true"></div><div class="xm-glow" aria-hidden="true"><canvas></canvas></div>
    <div class="xm-star" aria-hidden="true"></div><div class="xm-rows"></div><div class="xm-baubles" aria-hidden="true"></div><div class="xm-under"></div>`);
  const rowsEl = $('.xm-rows', tree), artEl = $('.xm-art', tree), baubleEl = $('.xm-baubles', tree), under = $('.xm-under', tree);

  $('.xm-star', tree).innerHTML = (() => {
    const pt = (a, r) => [60 + Math.sin(a) * r, 60 - Math.cos(a) * r];
    let s = '';
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8, R1 = i % 2 ? 36 : 58, r1 = 19;
      const tip = pt(a, R1), l = pt(a - TAU / 16, r1), q = pt(a + TAU / 16, r1), up = Math.cos(a - .7);
      s += `<path d="M60 60L${l}L${tip}z" fill="${['#ffe9a6', '#ffdc7c'][i % 2]}" opacity="${.9 + up * .1}"/><path d="M60 60L${q}L${tip}z" fill="${up > 0 ? '#e9a92c' : '#c9841a'}"/>`;
    }
    return `<svg viewBox="0 0 120 120">${s}<circle cx="60" cy="60" r="8" fill="#fff6d6"/></svg>`;
  })();

  const TIE = c => `<svg class="xm-tie" viewBox="0 0 46 58" aria-hidden="true"><path d="M23 0V36" stroke="#8a6416" stroke-width="2.600"/><path d="M22.500 0V36" stroke="#ffdc7c" stroke-width="1.300"/>
    <g transform="translate(23 41) scale(.46)"><path d="M-3 3C-12 14-18 22-22 32l9-3 5 7C-4 24 0 14 1 5z" fill="${c[1]}"/><path d="M3 3c9 11 15 19 19 29l-9-3-5 7C4 24 0 14-1 5z" fill="${c[0]}"/><path d="M0 0C-12-18-34-24-38-12c-3 10 2 22 10 21C-18 8-8 4 0 0z" fill="${c[0]}"/><path d="M0 0c12-18 34-24 38-12 3 10-2 22-10 21C18 8 8 4 0 0z" fill="${c[0]}"/><path d="M-3-1C-14-10-26-14-31-8c-2 6 2 11 7 10 8-1 15-2 21-3zM3-1C14-10 26-14 31-8c2 6-2 11-7 10-8-1-15-2-21-3z" fill="${c[1]}"/><path d="M-7-6C-3-9 3-9 7-6c2 4 2 9 0 12-4 3-10 3-14 0-2-3-2-8 0-12z" fill="${c[0]}"/></g></svg>`;
  const RIBBON = [['#e0313c', '#a3121f'], ['#ffd873', '#cf9526'], ['#fffaf0', '#cbd9e6']];
  // Who hangs where: the first is by itself under the star.
  const ORDER = ['Elle Vie', 'Ostara East', 'Routes2Change', 'Recipy', 'TORC', 'Wrangle & Bloom', 'Faye Ranch', 'Gijs (concept)', 'James (concept)', 'Yoyogi (concept)'];
  const all = $$('#siteGallery .polaroid:not(.yours)');
  const rank = c => { const i = ORDER.indexOf(c.querySelector('.nm').textContent); return i < 0 ? 99 : i; };
  const photos = all.map((c, i) => [c, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(p => p[0]);
  const yours = $('#siteGallery .polaroid.yours');
  photos.forEach((c, i) => { $('.peg', c).innerHTML = TIE(RIBBON[i % 3]); });

  let shape = '';
  function hang() {
    const w = root.clientWidth, want = w > 959 ? '1234' : w > 640 ? '12223' : '1';
    if (want === shape) return;
    shape = want;
    const plan = want === '1' ? photos.map(() => 1) : [...want].map(Number);
    let left = photos.length - plan.reduce((a, b) => a + b, 0);
    while (left > 0) { const n = Math.min(left, plan[plan.length - 1]); plan.push(n); left -= n; }   // room for the next site he adds
    rowsEl.replaceChildren();
    let i = 0;
    plan.forEach((n, y) => {
      const row = el('div', 'xm-row');
      for (let x = 0; x < n && i < photos.length; x++, i++) {
        const c = photos[i], off = Math.abs(x - (n - 1) / 2);
        c.style.setProperty('--drop', (want === '1' ? 0 : [0, 26, 8, 30][(i * 2 + y) % 4] + off * 7) + 'px');
        c.style.setProperty('--side', want === '1' ? (i % 2 ? '26px' : '-26px') : '0');
        c.style.setProperty('--rot', [-2.2, 1.6, -1.2, 2.4, -1.8, 1.2, 2][i % 7] + 'deg');
        row.appendChild(c);
      }
      rowsEl.appendChild(row);
    });
  }

  /* ---------- the shape of it, taken from where the photos ended up ---------- */
  function measure() {
    const o = tree.getBoundingClientRect();
    T.w = root.clientWidth; T.h = tree.offsetHeight; T.cx = T.w / 2;
    const star = $('.xm-star', tree);
    T.top = star.offsetTop + star.offsetHeight * .62;
    const phone = shape === '1';
    T.rows = $$('.xm-row', rowsEl).map(row => {
      // Offsets are from the block of rows; --side is a nudge the layout doesn't know about.
      const cs = [...row.children].map(c => {
        const w = c.offsetWidth, side = parseFloat(c.style.getPropertyValue('--side')) || 0;
        return { x: c.offsetLeft + rowsEl.offsetLeft + w / 2 + side, y: c.offsetTop + rowsEl.offsetTop, w, h: c.offsetHeight };
      });
      return { cs, y0: Math.min(...cs.map(c => c.y)), y1: Math.max(...cs.map(c => c.y + c.h)), hw: Math.max(...cs.map(c => Math.abs(c.x - T.cx) + c.w / 2)) };
    });
    const last = T.rows[T.rows.length - 1];
    T.foot = last.y1 + 74;
    const pts = [[T.top, 5], [T.top + 46, 30], [T.top + 120, 84]];
    T.rows.forEach((r, i) => pts.push([(r.y0 + r.y1) / 2, Math.max(pts[pts.length - 1][1] + 10, phone ? Math.min(T.w * .66, r.hw + 44 + i * 26) : r.hw + (i === 0 ? 62 : 78))]));
    pts.push([T.foot, pts[pts.length - 1][1] + (phone ? 6 : 46)]);
    T.half = y => { if (y <= pts[0][0]) return 0; for (let i = 1; i < pts.length; i++) if (y <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]]; const f = (y - a[0]) / (b[0] - a[0]); return mix(a[1], b[1], f); } return pts[pts.length - 1][1]; };
    T.ground = T.foot + (phone ? 6 : 0);
  }

  /** One spray of branches: the whole tree's a few hundred of these, lowest first. */
  function spray(g, x, y, a, l, r, lit, snowy) {
    g.lineCap = 'round';
    const bend = Math.cos(a) * .3, at = f => { const b = a + bend * (f - .3); return [x + Math.cos(b) * l * f, y + Math.sin(b) * l * f - f * f * l * .1]; };
    const hue = 152 - lit * 14, sat = 38 + lit * 8, L = 10.5 + lit * 14;
    const twigs = [[0, 1, 0, 14], [.18, .62, -.62, 11], [.2, .64, .6, 11], [.42, .5, -.5, 9], [.45, .5, .52, 9]];
    const seg = [];
    for (const [s, len, da, nl] of twigs) {
      const [ox, oy] = at(s), b = a + da, tl = l * len;
      for (let d = 0; d < tl; d += 3.5) {
        const f = d / tl, px = da ? ox + Math.cos(b) * d : at(f)[0], py = da ? oy + Math.sin(b) * d - f * f * tl * .1 : at(f)[1], n = nl * (1 - f * .5) * (.75 + r() * .5);
        for (const m of [-1, 1]) { const q = b + m * (.55 + r() * .4) * (1 - f * .25); seg.push([px, py, px + Math.cos(q) * n, py + Math.sin(q) * n, m, f]); }
      }
    }
    const pass = (col, w, dy, keep) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (const s of seg) if (keep(s)) { g.moveTo(s[0], s[1] + dy); g.lineTo(s[2], s[3] + dy); } g.stroke(); };
    pass(`hsl(${hue + 8} 48% ${L * .42}%)`, 3.4, 4, () => true);
    pass(`hsl(${hue} ${sat}% ${L}%)`, 2, 0, () => true);
    pass(`hsl(${hue - 14} ${sat + 4}% ${L + 12}%)`, 1.2, -1, s => s[5] > .35);
    pass(`hsla(${hue - 30} 44% ${L + 28}% / .75)`, .8, -1.6, s => s[5] > .6 && s[4] * Math.cos(a) < .2);
    if (!snowy) return;
    // Snow, lying along the top of it in lumps, with a few needles coming through.
    const lumps = (list, w) => {
      for (const [col, dy, k] of [['rgba(96,146,188,.85)', 1.8, 1.08], ['#dcebf7', 0, 1], ['#ffffff', -1.5, .72]]) {
        g.fillStyle = col; g.beginPath();
        for (const [px, py, f, q] of list) { const n = w * k * Math.sin(Math.PI * clamp(f * .92 + .08)) ** .6 * q; g.moveTo(px + n * 1.25, py + dy); g.ellipse(px, py + dy - n * .42, n * 1.25, n * .72, a * .3 - .45, 0, TAU); }
        g.fill();
      }
    };
    const pile = [];
    for (let f = .3; f < 1; f += .085) { const [px, py] = at(f); pile.push([px, py - 2.4 + (r() - .5) * 2.4, (f - .3) / .7, .7 + r() * .6]); }
    lumps(pile, 5.4 + r() * 2.6);
    for (const [s, da] of [[.2, .6], [.18, -.62]]) if (r() < .55) {
      const [ox, oy] = at(s), b = a + da, side = [];
      for (let f = .4; f < 1; f += .16) side.push([ox + Math.cos(b) * l * .6 * f, oy + Math.sin(b) * l * .6 * f - f * f * 5 - 1.6, (f - .4) / .6, .7 + r() * .5]);
      lumps(side, 3.6 + r() * 1.4);
    }
    g.strokeStyle = `hsl(${hue - 10} ${sat}% ${L + 9}%)`; g.lineWidth = 1.1; g.beginPath();
    for (const s of seg) if (s[5] > .45 && r() < .16) { g.moveTo(mix(s[0], s[2], .35), mix(s[1], s[3], .35)); g.lineTo(s[2], s[3]); }
    g.stroke();
  }

  const wireY = (i, u) => T.wires[i].y + (1 - u * u) * T.wires[i].sag + Math.sin(u * 9 + i) * 4;
  function plan() {
    const r = seeded(77), phone = shape === '1';
    // Branches.
    T.sprays = [];
    const gy = phone ? 25 : 27, gx = phone ? 44 : 50;
    for (let y = T.foot, j = 0; y > T.top + 4; y -= gy, j++) {
      const hw = T.half(y), n = Math.max(1, Math.round(hw * 2 / gx));
      const row = [];
      for (let i = 0; i <= n; i++) {
        const u = n ? (i + (j % 2 ? .5 : 0)) / n * 2 - 1 : 0;
        if (u > 1.02) continue;
        const e = Math.sign(u) * Math.abs(u) ** 1.15;
        const x = T.cx + u * hw * .93 + (r() - .5) * 14;
        if (x < -80 || x > T.w + 80) continue;
        const l = mix(62, 84, Math.abs(u) ** 2) * (hw < 90 ? .55 + hw / 200 : 1) * (.88 + r() * .24);
        row.push({ x, y: y + (r() - .5) * 13 + Math.abs(e) * 8, a: Math.PI / 2 - e * 1.32 + (r() - .5) * .2, l, lit: clamp(.42 - e * .26 + (r() - .5) * .42 + Math.abs(e) * .1), snow: r() < .2 + Math.abs(e) ** 3 * .34, u });
      }
      if (hw < 70) row.push({ x: T.cx, y: y + 6, a: Math.PI / 2, l: 40 + hw * .4, lit: .5, snow: false, u: 0 });
      row.sort((a, b) => Math.abs(b.u) - Math.abs(a.u));
      T.sprays.push(...row);
    }
    for (const [dx, a, l] of [[-7, -2.2, 46], [8, -.95, 46], [0, -Math.PI / 2, 40]]) T.sprays.push({ x: T.cx + dx, y: T.top + 34, a, l, lit: .62, snow: false, u: 0 });
    // Lights: a wire that goes round and round, and every bulb's place in the queue.
    T.wires = [];
    for (let y = T.top + 74, i = 0; y < T.foot - 24; y += phone ? 104 : 96, i++) T.wires.push({ y, sag: 26 + Math.min(46, T.half(y) * .09) });
    T.bulbs = [];
    T.wires.forEach((q, i) => {
      const hw = T.half(q.y) * .97, n = Math.max(3, Math.round(hw * 2 / (phone ? 34 : 42)));
      for (let k = 0; k <= n; k++) {
        const u = (i % 2 ? 1 - k / n : k / n) * 2 - 1, x = T.cx + u * hw;
        if (x < -20 || x > T.w + 20) continue;
        T.bulbs.push({ x: x + (r() - .5) * 8, y: wireY(i, u) + 5 + r() * 5, c: T.bulbs.length % BULBS.length, a: (r() - .5) * 1.2, p: r() * TAU, w: .7 + r() * 1.5 });
      }
    });
  }

  function paintTile(tile) {
    const { y0, y1 } = tile;
    const k = Math.min(dpr(2), shape === '1' ? 2 : 1.5);
    const g = sizeTo(tile.cv, T.w, y1 - y0, k);
    g.setTransform(k, 0, 0, k, 0, -y0 * k);
    tile.done = true;
    const jobs = [];
    const horizon = x => T.ground - 78 - Math.sin(x / T.w * 5 + 1) * 16;
    if (y1 > T.ground - 260) jobs.push(() => {
      const r = seeded(63), w = T.w, base = T.h, s = clamp(w / 1300, .62, 1.05);
      drift(g, w, x => horizon(x) - 62 - Math.sin(x / w * 7 + 4) * 24, base, '#2f6284', '#5f92b4');
      drift(g, w, x => horizon(x) - 14 - Math.sin(x / w * 9 + 1) * 13, base, '#7fabca', '#a7c9e1');
      const far = x => horizon(x) - 14 - Math.sin(x / w * 9 + 1) * 13;
      for (let i = 0; i < (w > 700 ? 30 : 12); i++) { const x = r() * w; fir(g, x, far(x) + 12, (34 + r() * 46) * s, r); }
      if (w > 700) { [[.045, .95], [.085, 1.25], [.13, .85], [.93, 1.2], [.885, .9]].forEach(([a, q]) => house(g, w * a, far(w * a) + 14, q * s * 1.05, r)); horreo(g, w * .972, far(w * .972) + 18, 1.1 * s); }
      drift(g, w, horizon, base, '#eef5fb', '#dfebf6');
      dents(g, w, T.ground - 40, base - 44, 40, r);
    });
    // The trunk, and the hollow it stands in.
    if (y1 > T.foot - 60) jobs.push(() => {
      const tw = clamp(T.w * .03, 26, 40), y = T.foot + 58;
      const f = g.createLinearGradient(T.cx - tw, 0, T.cx + tw, 0); f.addColorStop(0, '#3a2215'); f.addColorStop(.45, '#7d5233'); f.addColorStop(1, '#2b180e');
      g.fillStyle = f; g.fillRect(T.cx - tw, T.foot - 50, tw * 2, 110);
      const d = g.createRadialGradient(0, 0, 0, 0, 0, 1); d.addColorStop(0, 'rgba(60,100,140,.62)'); d.addColorStop(1, 'rgba(60,100,140,0)');
      g.save(); g.translate(T.cx, y - 4); g.scale(Math.min(T.half(T.foot) * .95, T.w * .5), 44); g.fillStyle = d; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore();
    });
    // Dark all the way through first, so there's never a gap to see daylight in.
    jobs.push(() => {
      g.fillStyle = '#082419'; g.beginPath(); g.moveTo(T.cx, T.top + 6);
      for (let y = T.top + 6; y < T.foot + 8; y += 12) g.lineTo(T.cx - T.half(y) * mix(.55, .9, clamp((y - T.top) / 200)), y);
      for (let y = T.foot + 8; y > T.top + 6; y -= 12) g.lineTo(T.cx + T.half(y) * mix(.55, .9, clamp((y - T.top) / 200)), y);
      g.fill();
    });
    const near = T.sprays.filter(s => s.y > y0 - 120 && s.y < y1 + 60);
    for (let i = 0; i < near.length; i += 14) jobs.push(() => { for (const s of near.slice(i, i + 14)) spray(g, s.x, s.y, s.a, s.l, seeded(Math.round(s.x * 7 + s.y * 13)), s.lit, s.snow); });
    jobs.push(() => {
      T.wires.forEach((q, i) => {
        if (q.y > y1 + 60 || q.y < y0 - 110) return;
        const hw = T.half(q.y) * .97;
        for (const [c, w] of [['#04150e', 2.6], ['#2f6b4c', 1.1]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let u = -1; u <= 1.001; u += .03) g.lineTo(T.cx + u * hw, wireY(i, u)); g.stroke(); }
      });
      for (const b of T.bulbs) {
        if (b.y < y0 - 20 || b.y > y1 + 20) continue;
        g.save(); g.translate(b.x, b.y - 4); g.rotate(b.a);
        g.fillStyle = '#0c2a1d'; g.fillRect(-2.6, -2, 5.2, 5);
        g.fillStyle = BULBS[b.c][0]; g.globalAlpha = .55; g.beginPath(); g.ellipse(0, 7.6, 3.7, 6.2, 0, 0, TAU); g.fill();
        g.globalAlpha = .5; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-1.2, 5.4, .9, 2, .2, 0, TAU); g.fill();
        g.restore();
      }
      g.globalAlpha = 1;
    });
    // A few milliseconds at a time, so the page never sticks.
    const run = () => { const t = performance.now(); while (jobs.length && performance.now() - t < 9) jobs.shift()(); if (jobs.length && !tile.gone) setTimeout(run, 0); };
    run();
  }
  let seer = null;
  function tiles() {
    T.tiles.forEach(t => { t.gone = true; t.cv.remove(); });
    seer?.disconnect();
    T.tiles = [];
    const n = Math.ceil(T.h / 1100), size = T.h / n;
    seer = new IntersectionObserver(es => es.forEach(e => { const t = T.tiles.find(q => q.cv === e.target); if (t && e.isIntersecting && !t.done) paintTile(t); }), { rootMargin: '1500px 0px' });
    for (let i = 0; i < n; i++) {
      const y0 = Math.round(size * i), y1 = Math.round(size * (i + 1)), cv = document.createElement('canvas');
      cv.style.cssText = `left:0;top:${y0}px;width:${T.w}px;height:${y1 - y0}px`;
      artEl.appendChild(cv);
      T.tiles.push({ y0, y1, cv });
      seer.observe(cv);
    }
  }

  /* ---------- fairy lights ---------- */
  const HALO = BULBS.map(([c]) => { const { c: cv, g } = sheet(96, 96); const n = parseInt(c.slice(1), 16), q = `${n >> 16},${(n >> 8) & 255},${n & 255}`; const f = g.createRadialGradient(48, 48, 0, 48, 48, 48); f.addColorStop(0, `rgba(${q},.95)`); f.addColorStop(.1, `rgba(${q},.7)`); f.addColorStop(.26, `rgba(${q},.26)`); f.addColorStop(1, `rgba(${q},0)`); g.fillStyle = f; g.fillRect(0, 0, 96, 96); g.save(); g.translate(48, 49); g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(0, 0, 2.6, 5, 0, 0, TAU); g.fill(); g.restore(); return cv; });
  const MODES = [
    { id: 'twinkle', name: 'Twinkle', f: (b, t) => .62 + .38 * Math.sin(t * b.w * 1.5 + b.p) },
    { id: 'glow', name: 'Slow glow', f: (b, t) => .12 + .88 * smooth(-.5, .6, Math.sin(t * .8 + b.c * TAU / 5)) },
    { id: 'chase', name: 'Chasing', f: (b, t, i) => .16 + .84 * smooth(.35, 1, Math.cos(i * .36 - t * 2.4)) },
    { id: 'posh', name: 'Posh', white: true, f: (b, t) => .84 + .16 * Math.sin(t * .7 + b.p) },
    { id: 'off', name: 'Off', f: () => 0 },
  ];
  const LINE = { twinkle: 'Lights, setting 1 of 5', glow: 'Lights, setting 2 of 5', chase: 'Lights, setting 3 of 5', posh: 'White ones only', off: 'Have you seen the price of it?' };
  function lights(t) {
    const cv = T.glow || (T.glow = $('.xm-glow canvas', tree));
    const o = tree.getBoundingClientRect(), h = window.innerHeight;
    if (o.bottom < 0 || o.top > h) return;
    const k = Math.min(dpr(1.5), 1.5), ch = cv.clientHeight;
    if (cv.width !== Math.round(T.w * k) || cv.height !== Math.round(ch * k)) { cv.width = Math.round(T.w * k); cv.height = Math.round(ch * k); }
    const g = cv.getContext('2d');
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, T.w, ch);
    if (!T.lit) return;
    g.globalCompositeOperation = 'lighter';
    // The canvas sticks to the top of the window, except at the two ends of the tree.
    const off = cv.getBoundingClientRect().top - o.top, m = MODES[T.mode], last = T.bulbs.length;
    T.bulbs.forEach((b, i) => {
      const y = b.y - off + 3;
      if (y < -60 || y > ch + 60 || i > T.lit * last) return;
      const v = still ? (m.id === 'off' ? 0 : .85) : m.f(b, t, i), fresh = still ? 0 : clamp(1 - (T.lit * last - i) / 9);
      if (v + fresh <= .02) return;
      const q = 78 + v * 34 + fresh * 60;
      g.globalAlpha = clamp(v + fresh);
      g.drawImage(HALO[m.white ? 4 : b.c], b.x - q / 2, y - q / 2, q, q);
    });
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  function switchOn() {
    if (T.lit) return;
    tree.classList.add('xm-lit');
    if (still) { T.lit = 1; lights(0); return; }
    T.lit = .001;
  }

  /* ---------- baubles, each one a note ---------- */
  function baubleArt(kind) {
    const { c, g } = sheet(120, 170, 1.5), x = 60, y = 108, q = 50;
    const COL = [['#ff8f86', '#d3202e', '#6d0714'], ['#fff3c4', '#eeb334', '#7a4a06'], ['#ffffff', '#efe6d3', '#a08f6c'], ['#7fe0b0', '#14714c', '#04301f'], ['#e9f6ff', '#8fc2e6', '#2c638f']][kind];
    g.strokeStyle = '#e8c25a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 44); g.stroke();
    g.strokeStyle = '#d9a93a'; g.lineWidth = 3; g.beginPath(); g.arc(x, 47, 6, 0, TAU); g.stroke();
    const cp = g.createLinearGradient(x - 12, 0, x + 12, 0); cp.addColorStop(0, '#8f6414'); cp.addColorStop(.4, '#ffe9a0'); cp.addColorStop(1, '#8f6414');
    g.fillStyle = cp; g.beginPath(); g.roundRect(x - 12, 51, 24, 13, 3); g.fill();
    g.save(); g.beginPath(); g.arc(x, y, q, 0, TAU); g.clip();
    const f = g.createRadialGradient(x - 17, y - 20, 3, x, y, q * 1.04); f.addColorStop(0, COL[0]); f.addColorStop(.42, COL[1]); f.addColorStop(1, COL[2]);
    g.fillStyle = f; g.fillRect(0, 50, 120, 120);
    if (kind === 0 || kind === 4) {
      g.strokeStyle = kind ? 'rgba(255,255,255,.85)' : 'rgba(255,240,214,.92)'; g.lineWidth = 4;
      for (const [dy, a] of [[-9, 5], [9, 5]]) { g.beginPath(); for (let i = 0; i <= 14; i++) { const u = i / 7 - 1; g.lineTo(x + Math.sin(u * 1.45) * q, y + dy + 12 * (1 - u * u) + (i % 2 ? a : -a)); } g.stroke(); }
      g.fillStyle = g.strokeStyle; for (let i = -3; i <= 3; i++) { const u = i / 3.4; g.beginPath(); g.arc(x + Math.sin(u * 1.4) * q, y + 11 * (1 - u * u), 3.4, 0, TAU); g.fill(); }
    }
    if (kind === 2) { g.globalAlpha = .95; g.drawImage(STARS[3], x - 34, y - 32, 68, 68); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 1; g.strokeStyle = '#c9202f'; g.lineWidth = 3.4; g.translate(x, y + 2); for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -28); g.moveTo(-8, -26); g.lineTo(0, -17); g.lineTo(8, -26); g.stroke(); } g.setTransform(1.5, 0, 0, 1.5, 0, 0); g.globalCompositeOperation = 'source-over'; }
    // The moon in it, the snow under it, and the lights all round it.
    g.fillStyle = 'rgba(255,255,255,.88)'; g.beginPath(); g.ellipse(x - 20, y - 24, 11, 7, -.7, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(x - 30, y - 6, 3, 7, .2, 0, TAU); g.fill();
    const s = g.createRadialGradient(x + 8, y + 62, 4, x + 4, y + 48, 40); s.addColorStop(0, 'rgba(214,234,255,.66)'); s.addColorStop(1, 'rgba(214,234,255,0)'); g.fillStyle = s; g.fillRect(0, y, 120, 60);
    [[34, 6, 0], [30, 22, 1], [38, -12, 2], [22, 34, 3]].forEach(([a, b, i]) => { g.fillStyle = BULBS[i][0]; g.globalAlpha = .7; g.beginPath(); g.arc(x + a, y + b, 2, 0, TAU); g.fill(); });
    g.restore();
    return c.toDataURL('image/png');
  }
  let art_ = null, bells = null, note = 0;
  // Jingle Bells, 1857. One note a bauble, whichever you press.
  const TUNE = [4, 4, 4, 4, 4, 4, 4, 7, 0, 2, 4, 5, 5, 5, 5, 5, 4, 4, 4, 4, 2, 2, 4, 2, 7, 4, 4, 4, 4, 4, 4, 4, 7, 0, 2, 4, 5, 5, 5, 5, 5, 4, 4, 4, 7, 7, 5, 2, 0];
  function ring(vol = 1) {
    try {
      bells = bells || new (window.AudioContext || window.webkitAudioContext)();
      if (bells.state === 'suspended') bells.resume();
      const t = bells.currentTime + .005, f = 783.99 * 2 ** (TUNE[note] / 12), out = bells.createGain();
      out.gain.value = .13 * vol; out.connect(bells.destination);
      for (const [m, a, d] of [[1, 1, 1.7], [2.001, .5, 1.1], [3.01, .22, .6], [5.42, .12, .28]]) {
        const o = bells.createOscillator(), g = bells.createGain();
        o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + .004); g.gain.exponentialRampToValueAtTime(.0008, t + d);
        o.connect(g).connect(out); o.start(t); o.stop(t + d + .05);
      }
    } catch (e) {}
    note = (note + 1) % TUNE.length;
    if (!note) { S.gust = 90; if (!still && T.lit) T.lit = .001; }    // all the way through: once more, with the lights
  }
  function swing(b, v = 1) {
    if (still) return;
    const a = (13 + Math.random() * 6) * v * (Math.random() < .5 ? -1 : 1);
    b.animate([0, 1, -.72, .5, -.32, .18, -.08, 0].map(f => ({ rotate: a * f + 'deg' })), { duration: 1900, easing: 'ease-in-out' });
  }
  function baubles() {
    art_ = art_ || [0, 1, 2, 3, 4].map(baubleArt);
    baubleEl.replaceChildren();
    const r = seeded(9), phone = shape === '1', list = [];
    const at = (x, y, s) => list.push({ x, y, s });
    if (phone) T.rows.forEach((q, i) => {
      const c = q.cs[0], side = c.x < T.cx ? 1 : -1, room = side > 0 ? T.w - (c.x + c.w / 2) : c.x - c.w / 2;
      const x = side > 0 ? T.w - room * .46 : room * .46;
      if (T.half(q.y0 + 60) > Math.abs(x - T.cx)) { at(x, q.y0 + 26 + r() * 40, 44 + r() * 8); if (i > 1) at(side > 0 ? 22 : T.w - 22, q.y1 - 34 + r() * 20, 34 + r() * 6); }
      if (i > 2) at(T.cx + side * (52 + r() * 40), q.y1 + 12, 34 + r() * 6);
    });
    else T.rows.forEach((q, i) => {
      const e = q.cs;
      for (let k = 0; k < e.length - 1; k++) at((e[k].x + e[k + 1].x) / 2, q.y0 + 44 + r() * 90, Math.min(54, (e[k + 1].x - e[k].x - e[k].w) * 1.16));
      for (const m of [-1, 1]) { const x = T.cx + m * (q.hw + 34); at(x, q.y0 + 74 + r() * 60, 46 + r() * 12); }
      const next = T.rows[i + 1];
      if (next) for (const m of [-1, 1]) at(T.cx + m * (next.hw * (.2 + r() * .1)), q.y1 + 4 + r() * 8, 44 + r() * 8);
      if (next && i) for (const m of [-1, 1]) at(T.cx + m * next.hw * .86, q.y1 - 6 + r() * 14, 44 + r() * 10);
    });
    if (!phone) for (const [u, d] of [[-.78, -46], [-.42, -30], [-.08, -36], [.3, -28], [.66, -44]]) at(T.cx + u * T.half(T.foot), T.foot + d - 12, 46 + r() * 12);
    list.forEach((b, i) => {
      const n = el('button', 'xm-bauble');
      n.type = 'button'; n.tabIndex = -1;
      n.style.cssText = `left:${b.x.toFixed(1)}px;top:${b.y.toFixed(1)}px;--s:${b.s.toFixed(1)}px;background-image:url(${art_[(i * 2 + (i >> 2)) % 5]})`;
      n.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') swing(n, .6); });
      n.addEventListener('click', () => { ring(); swing(n, 1.3); });
      baubleEl.appendChild(n);
    });
  }

  /* ---------- under the tree ---------- */
  const GIFTS = [
    { box: ['#27784f', '#1b5a3b', '#2f8d5e'], tie: ['#ffd873', '#d9a032'], say: 'Socks. Every year.', prize: '<path d="M42 4h20v26c0 6 14 8 14 17 0 8-13 10-22 5C46 47 42 42 42 34z" fill="#e0313c" stroke="#6d0714" stroke-width="2"/><path d="M42 11h20M42 19h20" stroke="#fffaf0" stroke-width="4"/>' },
    { box: ['#f0bd45', '#c98f22', '#ffd467'], tie: ['#cf2836', '#97121f'], say: '404. Present not found.', prize: '<g font-family="JetBrains Mono,monospace" font-weight="700"><rect x="26" y="4" width="68" height="40" rx="6" fill="#fffaf0" stroke="#16283d" stroke-width="2.500"/><text x="60" y="33" text-anchor="middle" font-size="25" fill="#cf2836">404</text></g>' },
    { box: ['#cfe5f6', '#9cc3e0', '#e6f3fd'], tie: ['#cf2836', '#97121f'], say: 'Turrón. The hard kind.', prize: '<g stroke="#7a5320" stroke-width="2"><rect x="30" y="10" width="60" height="34" rx="3" fill="#f0d3a0"/><g fill="#fff4dc"><ellipse cx="43" cy="20" rx="6" ry="4" transform="rotate(20 43 20)"/><ellipse cx="61" cy="31" rx="6.500" ry="4" transform="rotate(-24 61 31)"/><ellipse cx="77" cy="20" rx="6" ry="4" transform="rotate(40 77 20)"/><ellipse cx="45" cy="35" rx="5.500" ry="3.500"/></g></g>' },
  ];
  const giftSVG = q => `<svg viewBox="0 0 120 120" aria-hidden="true"><g class="prize">${q.prize}</g>
    <path d="M12 50h96v62a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" fill="${q.box[0]}"/><path d="M12 50h30v66H16a4 4 0 0 1-4-4z" fill="${q.box[2]}" opacity=".5"/><path d="M84 50h24v62a4 4 0 0 1-4 4H84z" fill="${q.box[1]}" opacity=".7"/><path d="M12 50h96v9H12z" fill="#000" opacity=".16"/>
    <path d="M51 50h18v66H51z" fill="${q.tie[0]}"/><path d="M64 50h5v66h-5z" fill="${q.tie[1]}"/>
    <g class="lid"><path d="M6 32h108a3 3 0 0 1 3 3v16a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V35a3 3 0 0 1 3-3z" fill="${q.box[0]}"/><path d="M6 32h108a3 3 0 0 1 3 3v4H3v-4a3 3 0 0 1 3-3z" fill="${q.box[2]}"/><path d="M50 32h20v22H50z" fill="${q.tie[0]}"/><path d="M64 32h6v22h-6z" fill="${q.tie[1]}"/>
    <path d="M60 32C48 12 22 8 21 19c-1 10 20 15 39 13z" fill="${q.tie[0]}"/><path d="M60 32C72 12 98 8 99 19c1 10-20 15-39 13z" fill="${q.tie[0]}"/><path d="M57 31C46 20 32 15 28 20c-2 6 14 11 29 11zM63 31c11-11 25-16 29-11 2 6-14 11-29 11z" fill="${q.tie[1]}"/><ellipse cx="60" cy="30" rx="7" ry="6" fill="${q.tie[0]}"/></g></svg>`;

  function furnish() {
    const heard = el('p', 'xm-sr'); heard.setAttribute('role', 'status');
    const l = el('div', 'xm-side l'), r = el('div', 'xm-side r');
    const talk = (host, words) => {
      const b = el('span', 'xm-says'); b.setAttribute('aria-hidden', 'true'); host.appendChild(b);
      let off = 0;
      return txt => { $$('.xm-says.on').forEach(o => o !== b && o.classList.remove('on')); b.textContent = txt; heard.textContent = txt; b.classList.add('on'); clearTimeout(off); off = setTimeout(() => b.classList.remove('on'), 2800); };
    };
    const dog = (file, cls, name, lines) => {
      const n = el('button', 'xm-dog ' + cls, `<img src="christmas/${file}.webp" alt="" loading="lazy" draggable="false">`);
      n.type = 'button'; n.setAttribute('aria-label', name);
      const tell = talk(n);
      let i = 0;
      n.addEventListener('click', () => { tell(lines[i++ % lines.length]); if (still) return; n.classList.remove('hop'); void n.offsetWidth; n.classList.add('hop'); });
      return n;
    };
    const gift = (q, w) => {
      const n = el('button', 'xm-gift', giftSVG(q));
      n.type = 'button'; n.style.setProperty('--w', w + 'px'); n.setAttribute('aria-label', 'Open a present'); n.setAttribute('aria-pressed', 'false');
      const tell = talk(n);
      n.addEventListener('click', () => { const on = n.classList.toggle('open'); n.setAttribute('aria-pressed', on); n.setAttribute('aria-label', on ? 'Put it back in the box' : 'Open a present'); if (on) tell(q.say); });
      return n;
    };
    const box = el('div', 'xm-box', '<button type="button"><span></span><b></b></button>');
    const label = () => { const m = MODES[T.mode]; box.dataset.mode = m.id; $('b', box).textContent = m.name; $('span', box).textContent = LINE[m.id]; };
    label();
    $('button', box).addEventListener('click', () => { do T.mode = (T.mode + 1) % MODES.length; while (still && (T.mode === 1 || T.mode === 2)); T.lit = 1; tree.classList.toggle('xm-lit', MODES[T.mode].id !== 'off'); label(); heard.textContent = 'Lights: ' + MODES[T.mode].name; if (quiet()) lights(performance.now() / 1000); });
    l.append(gift(GIFTS[0], 96), dog('dachshund', 'low', 'The dachshund', ['I’m a reindeer now.', 'Wake me in January.', 'Is that turrón?']), dog('cavapoo', 'big', 'The cavapoo', ['Which one’s mine?', 'I’ve been very good.', 'Again! Again!']));
    r.append(gift(GIFTS[1], 118), gift(GIFTS[2], 90), box);
    if (yours) {
      $('.photo', yours).insertAdjacentHTML('beforebegin', `<svg class="xm-bow" viewBox="-44 -26 88 74" aria-hidden="true"><path d="M-3 3C-12 14-20 26-26 40l9-3 5 8C-4 30 0 16 1 5z" fill="#cf9526"/><path d="M3 3c9 11 17 23 23 37l-9-3-5 8C4 30 0 16-1 5z" fill="#f3c14b"/><path d="M0 0C-12-18-34-24-38-12c-3 10 2 22 10 21C-18 8-8 4 0 0zM0 0c12-18 34-24 38-12 3 10-2 22-10 21C18 8 8 4 0 0z" fill="#ffd873"/><path d="M-3-1C-14-10-26-14-31-8c-2 6 2 11 7 10 8-1 15-2 21-3zM3-1C14-10 26-14 31-8c2 6-2 11-7 10-8-1-15-2-21-3z" fill="#cf9526"/><path d="M-7-6C-3-9 3-9 7-6c2 4 2 9 0 12-4 3-10 3-14 0-2-3-2-8 0-12z" fill="#ffe08c"/></svg>`);
      $('.yours-tag', yours).textContent = 'To: you. From: Sam';
      const sub = $('.yours-sub', yours), input = $('input', yours);
      const words = () => { sub.textContent = input.value.trim() ? 'next one under the tree' : 'could be under here next'; };
      words(); input.addEventListener('input', words);
      under.append(l, yours, r);
    } else under.append(l, r);
    tree.appendChild(heard);
  }

  /* =======================================================
     Putting it all up
     ======================================================= */
  dress();
  furnish();
  play.appendChild(tree);
  hang();
  root.classList.toggle('xm-hold', held);

  const ctl = el('button', 'xm-ctl', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3.300 7l17.400 10M20.700 7L3.300 17M9.500 3.500L12 6l2.500-2.500M9.500 20.500L12 18l2.500 2.500M3 10.500l3.400-.9L5.500 6.200M21 13.500l-3.400.9.900 3.400M5.500 17.800l.9-3.400-3.400-.9M18.500 6.200l-.9 3.400 3.400.9"/></svg><span></span>');
  ctl.type = 'button';
  const name = () => { ctl.querySelector('span').textContent = held ? 'Let it snow' : 'Stop the snow'; };
  name();
  if (!still) document.body.appendChild(ctl);
  ctl.addEventListener('click', () => {
    held = !held;
    try { localStorage.setItem('xmasHold', held ? '1' : '0'); } catch (e) {}
    root.classList.toggle('xm-hold', held);
    name();
    if (held) { S.bg.clearRect(0, 0, S.w, S.h); S.fg.clearRect(0, 0, S.w, S.h); }
  });

  const finder = $('#finder');
  const ice = finder.appendChild(el('canvas', 'xm-ice'));
  function frost() { const w = finder.offsetWidth, g = sizeTo(ice, w, 60, dpr(2)); ice.style.left = '-1px'; ice.style.top = finder.offsetHeight - 3 + 'px'; icicles(g, 8, w - 8, () => 3, 40, 21); }

  let ready = false;
  function lay() {
    hang();
    paintHero();
    H.top = hero.offsetTop;
    hangWires();
    frost();
    measure(); plan(); tiles(); baubles();
    caps.forEach(c => c.fit());
    if (window.ScrollTrigger) ScrollTrigger.refresh();
    root.classList.toggle('xm-down', H.low || scrollY > H.h - 70);
    if (quiet()) { caps.forEach(c => c.on && c.draw()); if (T.lit) lights(0); }
    ready = true;
  }

  // The snow on his name follows the letters, so it needs the real handwriting. "Ready" can be true before that's
  // even been asked for, so ask for it. On a bad connection go ahead without it and redo the snow when it turns up.
  const pen = getComputedStyle($('.signature .name')), nib = `${pen.fontWeight} ${pen.fontSize} ${pen.fontFamily}`;
  document.fonts.addEventListener('loadingdone', () => { if (ready) { caps.forEach(c => { if (c.o.text) c.h_ = null; }); lay(); } });
  Promise.race([document.fonts.load(nib).then(() => document.fonts.ready), new Promise(go => setTimeout(go, 2500))]).catch(() => {}).then(() => {
    // How much snow each thing can hold.
    cap('.signature .name', { text: true, max: 8, start: .8 });
    cap('.board .kraft', { r: 6, max: 13 });
    cap('.device .card', { r: 18, max: 13 });
    cap('.vinyl .card', { r: 18, max: 13 });
    cap('.term .win', { r: 11, max: 12 });
    cap('.cta-form', { r: 26, max: 8, start: .5 });
    cap('.analog-clock', { round: true, y: -31, max: 12, up: 60, deep: 60, start: .8 });
    cap('.sticky', { r: 1, max: 12 });
    cap('.bug', { r: 1, max: 7 });
    cap('.finder', { r: 12, max: 19, up: 40 });
    photos.forEach(n => new Cap(n, { r: 2, max: 10 }));
    if (yours) new Cap(yours, { r: 5, max: 9 });
    // On a phone the idea form is a plain stack, so there's nothing there for snow to sit on.
    const bar = caps.find(c => c.host.matches('.cta-form')), fit = bar.fit.bind(bar);
    bar.fit = () => { bar.cv.style.display = small.matches ? 'none' : ''; if (small.matches) bar.on = false; else fit(); };
    // The form's a different width at every step, and its snow has to be too.
    new ResizeObserver(() => { if (ready) bar.fit(); }).observe(bar.host);
    sizeSnow();
    lay();
    if (still) { R.pos = null; const p = perches()[0]; if (p) robin.style.transform = `translate(${p.x}px,${p.y}px)`; }

    new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { switchOn(); o.disconnect(); } }), { rootMargin: '0px 0px -38% 0px' }).observe(rowsEl);

    let last = performance.now(), look = 0;
    const loop = ms => {
      requestAnimationFrame(loop);
      const dt = Math.min(.05, (ms - last) / 1000), t = ms / 1000;
      last = ms;
      root.classList.toggle('xm-down', H.low || scrollY > H.h - 70);
      if (!still && T.lit && T.lit < 1) T.lit = Math.min(1, T.lit + dt / 2.6);
      if (!quiet() || (T.lit && T.lit < 1)) lights(quiet() ? 0 : t); else if (T.lit && T.sy !== scrollY) { T.sy = scrollY; lights(0); }
      if (still) return;
      look -= dt;
      if (look < 0) { look = .4; caps.forEach(c => { c.place(); if (!held) c.settle(.4); c.dirty = true; }); }
      for (const c of caps) {
        const st = c.host.closest('.sticker.dragging');
        if (!st) continue;
        c.place();
        const v = Math.hypot(c.dx, c.dy);
        if (v > 5) { const off = c.shake(v); if (off > 6) puff(c.left - scrollX + Math.random() * c.w * c.k, c.top - scrollY, Math.min(7, off / 10)); }
      }
      track(t);
      if (!held) { snow(dt, t); fly(dt, t); bird(dt); }
      else if (S.puffs.length) { S.fg.clearRect(0, 0, S.w, S.h); S.puffs = S.puffs.filter(p => { p.t -= dt; p.vy += 330 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const q = p.r * 2.6 * clamp(p.t * 3); S.fg.drawImage(DOT, p.x - q / 2, p.y - q / 2, q, q); return p.t > 0; }); }
      for (const c of caps) if (c.on && c.dirty && c.top - scrollY < S.h + 60 && c.top + c.bh - scrollY > -80) c.draw();
    };
    if (still) { addEventListener('scroll', () => { root.classList.toggle('xm-down', H.low || scrollY > H.h - 70); if (T.lit) lights(0); }, { passive: true }); caps.forEach(c => c.on && c.draw()); }
    else requestAnimationFrame(loop);

    // Only when the width changes: phones change height every time the address bar slides away.
    let w = root.clientWidth, h = innerHeight, wait = 0;
    addEventListener('resize', () => {
      clearTimeout(wait);
      wait = setTimeout(() => { sizeSnow(); if (root.clientWidth !== w || Math.abs(innerHeight - h) > 160) { w = root.clientWidth; h = innerHeight; lay(); } }, 180);
    });
    // The Finder grows and shrinks as you open things in it.
    new ResizeObserver(() => { if (ready) { frost(); caps.find(c => c.host === finder)?.place(); } }).observe(finder);
    // The ground's painted to fit, so if anything makes this taller, paint it again. (A few goes, never for ever.)
    let grew = 0, goes = 0;
    new ResizeObserver(() => { clearTimeout(grew); grew = setTimeout(() => { if (Math.abs(tree.offsetHeight - T.h) > 4 && goes++ < 12) lay(); }, 160); }).observe(tree);
  });
})();
