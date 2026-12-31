/* =========================================================
   NEW YEAR on sammackinley.com
   Runs after the page's own script and dresses what's already there. It adds
   scenery and ties the photos to balloons; it never changes index.html, so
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
  const pick = a => a[(Math.random() * a.length) | 0];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const still = reduced;                       // the page's own reduced-motion flag
  const small = matchMedia(PHONE_HERO);
  const dpr = cap => Math.min(window.devicePixelRatio || 1, cap);
  const sizeTo = (cv, w, h, k) => { cv.width = Math.round(w * k); cv.height = Math.round(h * k); cv.style.width = w + 'px'; cv.style.height = h + 'px'; const g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); return g; };
  const sheet = (w, h, k = 1) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const g = c.getContext('2d'); g.scale(k, k); return { c, g }; };
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  const PAPER = ['#f6be3e', '#ffe9a0', '#ff6254', '#26b8ac', '#fff8e8', '#ff9fb2', '#8fd0ff'];

  let held = false;                            // "Stop the fireworks"
  try { held = localStorage.getItem('nyHold') === '1'; } catch (e) {}
  const quiet = () => still || held;

  /* =======================================================
     What time is it? The words, the clock and midnight all go by the visitor's own.
     To see midnight without waiting for it, add ?midnight to the address.
     ======================================================= */
  let shift = 0;
  if (/[?&]midnight\b/.test(location.search)) shift = +new Date(2027, 0, 1) - 20000 - Date.now();
  const now = () => new Date(Date.now() + shift);
  const YEAR = 2027, TWELVE = +new Date(YEAR, 0, 1);
  const phase = () => { const d = now(); return +d < TWELVE ? 'eve' : +d < +new Date(YEAR, 0, 7) ? 'new' : 'late'; };
  const WORDS = {
    eve: { greet: 'Ata o ano que vén!', under: 'That’s “see you next year” in Galician. It works right up to midnight.', hello: 'Nearly there! What brings you here?', dear: 'Dear Sam, next year I’d like' },
    new: { greet: 'Feliz aninovo!', under: 'That’s happy New Year in Galician, from me and the dogs.', hello: 'Happy New Year! What brings you here?', dear: 'Dear Sam, this year I’d like' },
    late: { greet: 'Feliz aninovo!', under: 'A bit late, I know. The balloons still had some air in them.', hello: 'Hey, I’m Sam. What brings you here?', dear: 'Dear Sam, this year I’d like' },
  };
  let say = WORDS[phase()];

  /* =======================================================
     Pieces of scenery that turn up more than once
     ======================================================= */
  const glow = (g, x, y, r, c, a) => { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(${c},${a})`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const poly = (g, pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([a, b]) => g.lineTo(a, b)); g.closePath(); g.fill(); };
  const NIGHT = { far: '#16375a', near: '#0b2036', wall: ['#3d5b7a', '#4a6784', '#2f4b69', '#5d7288', '#6b5a62'], roof: ['#5c3434', '#4a2c33', '#6b3d38'], lit: .78, lamp: '#ffd27a', stone: '#8298ae', wood: '#6b3f28' };
  const DAWN = { far: '#8fa3b4', near: '#5b7386', wall: ['#f3e2cf', '#e9d2bd', '#d9c4b4', '#fbeedd', '#e4b9a2'], roof: ['#b5624a', '#a65443', '#c4745a'], lit: .16, lamp: '#ffe9b0', stone: '#d8c9bb', wood: '#9a6242' };

  /** One house on the harbour. */
  function house(g, x, y, s, r, P) {
    const w = (11 + r() * 11) * s, h = (12 + r() * 16) * s, col = P.wall[(r() * P.wall.length) | 0], roof = P.roof[(r() * P.roof.length) | 0];
    g.fillStyle = col; g.fillRect(x, y - h, w, h);
    g.fillStyle = 'rgba(8,20,40,.2)'; g.fillRect(x + w * .72, y - h, w * .28, h);
    if (r() < .6) poly(g, [[x - 1.5 * s, y - h + .5], [x + w * .5, y - h - 6.5 * s], [x + w + 1.5 * s, y - h + .5]], roof);
    else poly(g, [[x - 1.5 * s, y - h + .5], [x + 1.5 * s, y - h - 5 * s], [x + w - 1.5 * s, y - h - 5 * s], [x + w + 1.5 * s, y - h + .5]], roof);
    const lights = [];
    for (let b = y - h + 4 * s; b < y - 4 * s; b += 6.4 * s) for (let a = x + 2.6 * s; a < x + w - 3 * s; a += 5 * s) {
      const on = r() < P.lit;
      g.fillStyle = on ? (r() < .82 ? P.lamp : '#fff1cf') : 'rgba(12,28,52,.5)';
      g.fillRect(a, b, 2.3 * s, 3.1 * s);
      if (on) lights.push([a + 1.1 * s, P.lamp]);
    }
    return { w, lights };
  }
  /** An hórreo: a granary on legs, so the mice don't get the maize. You know you're in Galicia. */
  function horreo(g, x, y, s, P) {
    g.save(); g.translate(x, y); g.scale(s, s);
    for (const a of [-26, -9, 9, 26]) { poly(g, [[a - 3, 2], [a - 1.8, -13], [a + 1.8, -13], [a + 3, 2]], P.stone); g.fillRect(a - 6, -15.5, 12, 3); }
    g.fillStyle = P.stone; g.fillRect(-34, -19, 68, 4);
    g.fillStyle = P.wood; g.fillRect(-31, -34, 62, 15);
    g.strokeStyle = 'rgba(30,14,8,.5)'; g.lineWidth = 1.1; g.beginPath(); for (let a = -29; a < 31; a += 3.6) { g.moveTo(a, -34); g.lineTo(a, -19); } g.stroke();
    g.fillStyle = P.stone; g.fillRect(-32.5, -35, 4, 17); g.fillRect(28.5, -35, 4, 17);
    poly(g, [[-38, -33], [-30, -47], [30, -47], [38, -33]], P.roof[0]);
    g.fillStyle = P.stone; g.fillRect(-31.5, -58, 3, 12); g.fillRect(-34.5, -55, 9, 2.8); poly(g, [[28, -46], [30, -58], [32, -46]], P.stone);
    g.restore();
  }
  function church(g, x, y, s, P) {
    g.save(); g.translate(x, y); g.scale(s, s);
    poly(g, [[-4, 0], [-4, -20], [16, -30], [36, -20], [36, 0]], P.wall[1]); poly(g, [[-7, -19], [16, -31], [39, -19], [36, -17], [16, -27], [-4, -17]], P.roof[1]);
    g.fillStyle = P.stone; g.fillRect(-20, -48, 17, 48); poly(g, [[-22, -48], [-11.5, -66], [-1, -48]], P.roof[0]);
    g.fillStyle = P.lamp; g.fillRect(-15, -43, 7, 9); g.fillStyle = 'rgba(20,20,40,.75)'; g.beginPath(); g.arc(-11.5, -37, 2.4, 0, TAU); g.fill();
    g.fillStyle = P.lamp; g.beginPath(); g.arc(16, -13, 3.4, 0, TAU); g.fill();
    g.strokeStyle = P.stone; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-11.5, -66); g.lineTo(-11.5, -74); g.moveTo(-14.5, -71); g.lineTo(-8.5, -71); g.stroke();
    g.restore();
  }
  function lighthouse(g, x, y, s, P) {
    g.save(); g.translate(x, y); g.scale(s, s);
    poly(g, [[-8, 0], [-5, -52], [5, -52], [8, 0]], P === NIGHT ? '#a9bccd' : '#fff6e8');
    for (const [a, b] of [[-14, -24], [-36, -45]]) { const q = v => 8 + 3 * v / 52; poly(g, [[-q(a), a], [-q(b), b], [q(b), b], [q(a), a]], '#d2503f'); }
    g.fillStyle = 'rgba(8,20,40,.22)'; poly(g, [[2, 0], [2, -52], [5, -52], [8, 0]], 'rgba(8,20,40,.22)');
    g.fillStyle = '#2a3a50'; g.fillRect(-7, -55, 14, 3); g.fillStyle = '#ffe9a8'; g.fillRect(-4, -63, 8, 8); poly(g, [[-6, -63], [0, -70], [6, -63]], '#d2503f');
    g.restore();
  }
  /** Both sides of the ría, with a gap in the middle for the sea. Returns the lights, for the water. */
  function port(g, w, sea, s, r, P, gap) {
    const lamps = [];
    const [a, b] = gap;
    const slope = (x, k, up) => { const e = x < a ? 1 - x / a : x > b ? (x - b) / (w - b) : 0; return sea - (e ** .62) * up * s * (.82 + .18 * Math.sin(x * .013 * k + k)) - (e > 0 ? Math.sin(x * .031 * k) * 3 * s * Math.min(1, e * 5) : 0); };
    const hill = (k, up, col) => { for (const [p, q] of [[0, a], [b, w]]) { g.fillStyle = col; g.beginPath(); g.moveTo(p, sea + 2); for (let x = p; x <= q; x += 5) g.lineTo(x, slope(x, k, up)); g.lineTo(q, slope(q, k, up)); g.lineTo(q, sea + 2); g.closePath(); g.fill(); } };
    hill(1, 118, P.far);
    if (P === NIGHT) for (let i = 0; i < w / 18; i++) { const x = r() * w; if (x > a * .86 && x < b + (w - b) * .14) continue; g.fillStyle = rgba(P.lamp, .35 + r() * .5); g.fillRect(x, mix(slope(x, 1, 118) + 5, sea - 26 * s, r() ** .7), 1.5, 1.5); }
    hill(1.6, 62, P.near);
    for (const [row, up, k] of [[1, 27, .8], [0, 3, 1]]) for (const [p, q] of [[-8, a * (row ? .72 : .93)], [b + (w - b) * (row ? .3 : .09), w]]) {
      for (let x = p; x < q;) {
        if (r() < .12) { x += (6 + r() * 14) * s; continue; }
        const h = house(g, x, sea - up * s + (row ? r() * 7 * s : 1), s * k, r, P);
        if (!row) lamps.push(...h.lights.slice(0, 2));
        x += h.w + (r() < .7 ? 0 : 3 * s);
      }
    }
    return { lamps, slope };
  }
  /** A little fishing boat, dressed for the occasion. */
  function boat(g, x, y, s, hull, lit) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.strokeStyle = lit ? '#93a5b8' : '#7b6654'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-4, -8); g.lineTo(-4, -46); g.stroke();
    g.fillStyle = '#f4ead9'; g.fillRect(-2, -21, 17, 13); g.fillStyle = hull; g.fillRect(-4, -23, 21, 3); g.fillStyle = lit ? '#ffd98a' : '#6c8798'; g.fillRect(1, -17.5, 5, 5); g.fillRect(8, -17.5, 5, 5);
    poly(g, [[-32, -11], [32, -9], [24, 3], [-24, 3]], hull); g.fillStyle = '#fff6e6'; poly(g, [[-32, -11], [32, -9], [31, -6.600], [-31, -8.600]], '#fff6e6');
    for (const [p, q] of [[[-31, -12], [-4, -46]], [[-4, -46], [31, -10]]]) {
      g.strokeStyle = 'rgba(20,30,50,.6)'; g.lineWidth = .8; g.beginPath(); g.moveTo(...p); g.quadraticCurveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 7, ...q); g.stroke();
      for (let i = 1; i < 6; i++) { const t = i / 6, a = mix(p[0], q[0], t), b = mix(p[1], q[1], t) + Math.sin(t * Math.PI) * 3.5; if (lit) glow(g, a, b, 6, '255,206,110', .55); g.fillStyle = PAPER[i % 4]; g.beginPath(); g.arc(a, b, 1.4, 0, TAU); g.fill(); }
    }
    g.restore();
  }
  /** The harbour wall you're standing on: big slabs, and what's left of the party so far. */
  function quay(g, w, y0, y1, vx, vy, r, tone, bits) {
    const f = g.createLinearGradient(0, y0, 0, y1);
    tone.forEach((c, i) => f.addColorStop(i / (tone.length - 1), c));
    g.fillStyle = f; g.fillRect(0, y0, w, y1 - y0);
    g.save(); g.beginPath(); g.rect(0, y0, w, y1 - y0); g.clip();
    const ys = [y0 + 9]; for (let d = 13; ys[ys.length - 1] < y1 + 40; d *= 1.42) ys.push(ys[ys.length - 1] + d);
    const at = (x, y) => vx + (x - vx) * (y - vy) / (y1 - vy);
    const wide = 128, from = vx - Math.ceil((vx / (y0 - vy) * (y1 - vy)) / wide) * wide, to = vx + (w - vx) / (y0 - vy) * (y1 - vy);
    for (let i = 0; i < ys.length - 1; i++) for (let x = from - (i % 2) * wide / 2; x < to; x += wide) {
      const [a, b] = [ys[i], ys[i + 1]], q = r();
      poly(g, [[at(x, a), a], [at(x + wide, a), a], [at(x + wide, b), b], [at(x, b), b]], q < .5 ? `rgba(255,246,226,${q * .15})` : `rgba(10,24,48,${(q - .5) * .2})`);
      g.strokeStyle = 'rgba(14,26,48,.3)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(at(x, a), a); g.lineTo(at(x, b), b); g.lineTo(at(x + wide, b), b); g.stroke();
      g.strokeStyle = 'rgba(255,248,230,.16)'; g.lineWidth = 1; g.beginPath(); g.moveTo(at(x, a) + 1.5, b - 1); g.lineTo(at(x, a) + 1.5, a + 1.2); g.lineTo(at(x + wide, a) - 1, a + 1.2); g.stroke();
    }
    g.fillStyle = 'rgba(255,248,232,.34)'; g.fillRect(0, y0, w, 2.4); g.fillStyle = 'rgba(12,24,46,.26)'; g.fillRect(0, y0 + 8, w, 1.8);
    for (let i = 0; i < bits; i++) {
      const y = mix(y0 + 12, y1, r() ** .8), k = .45 + .75 * (y - y0) / (y1 - y0);
      g.save(); g.translate(r() * w, y); g.scale(k, k * .55); g.rotate(r() * TAU);
      g.fillStyle = PAPER[(r() * PAPER.length) | 0]; g.globalAlpha = .9;
      if (r() < .3) { g.beginPath(); g.arc(0, 0, 3.4, 0, TAU); g.fill(); } else g.fillRect(-5, -2.5, 10, 5);
      g.restore();
    }
    g.restore();
  }
  function bollard(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = 'rgba(8,18,38,.35)'; g.beginPath(); g.ellipse(3, 1, 17, 4.5, 0, 0, TAU); g.fill();
    const f = g.createLinearGradient(-12, 0, 12, 0); f.addColorStop(0, '#33435a'); f.addColorStop(.35, '#6d8098'); f.addColorStop(1, '#1b283c');
    g.fillStyle = f; g.fillRect(-7, -20, 14, 20); g.beginPath(); g.ellipse(0, 0, 11, 3.6, 0, 0, TAU); g.fill(); g.beginPath(); g.roundRect(-13, -27, 26, 9, 4.5); g.fill();
    g.strokeStyle = '#e8d3a6'; g.lineWidth = 3; for (const b of [-13, -9.500]) { g.beginPath(); g.ellipse(0, b, 8, 2.4, 0, 0, Math.PI); g.stroke(); }
    g.restore();
  }
  function lamppost(g, x, y, h) {
    glow(g, x, y - h, 120, '255,206,120', .42); glow(g, x, y - h, 34, '255,240,200', .8);
    g.save(); g.translate(x, y + 6); g.scale(1, .26); glow(g, 0, 0, 170, '255,206,120', .4); g.restore();
    const f = g.createLinearGradient(x - 4, 0, x + 4, 0); f.addColorStop(0, '#24364f'); f.addColorStop(.4, '#5f7590'); f.addColorStop(1, '#152238');
    g.fillStyle = f; g.fillRect(x - 2.2, y - h + 12, 4.4, h - 8); g.fillRect(x - 6, y - 12, 12, 16); g.fillRect(x - 8, y + 2, 16, 4); g.fillRect(x - 5, y - h * .52, 10, 4);
    poly(g, [[x - 8, y - h + 12], [x - 11, y - h - 12], [x + 11, y - h - 12], [x + 8, y - h + 12]], '#ffe7ae'); poly(g, [[x - 14, y - h - 12], [x, y - h - 25], [x + 14, y - h - 12]], '#22334b');
    g.strokeStyle = '#22334b'; g.lineWidth = 1.6; g.strokeRect(x - 9, y - h + 11, 18, 2); g.beginPath(); g.moveTo(x, y - h - 12); g.lineTo(x, y - h + 12); g.stroke();
  }

  /* =======================================================
     The hero: the harbour at ten to midnight, with the time written in the sky
     Three layers, so fireworks go up behind the town: sky, bangs, land.
     ======================================================= */
  const hero = $('#hero'), stage = $('.hero-stage');
  const back = document.body.appendChild(el('div', 'ny-back')), land = document.body.appendChild(el('div', 'ny-land'));
  [back, land].forEach(n => n.setAttribute('aria-hidden', 'true'));
  const skyCv = back.appendChild(document.createElement('canvas')), sparks = back.appendChild(el('div'));
  const landCv = land.appendChild(document.createElement('canvas')), dialCv = land.appendChild(el('canvas', 'ny-dial'));
  const LEDGE = 96;
  const H = { w: 0, h: 0, sea: 0, crest: 0, cx: 0, cy: 0, r: 0, top: 0 };

  function paintHero() {
    const w = H.w = root.clientWidth, h = H.h = hero.offsetHeight, phone = small.matches;
    const hr = hero.getBoundingClientRect();
    H.top = hr.top + scrollY;
    const rel = n => { const b = n.getBoundingClientRect(); return { x0: b.left - hr.left, y0: b.top - hr.top, x1: b.right - hr.left, y1: b.bottom - hr.top }; };
    const name = rel($('.signature .name')), cta = rel($('.hero-cta')), brow = rel($('.hero-cta .cta-eyebrow'));
    const foot = cta.y0 + Math.min(cta.y1 - cta.y0, phone ? 260 : 120);
    H.sea = phone ? Math.min(Math.max(h * .66, foot + 8), h - 128) : Math.max(h * .625, brow.y1 + 8);
    H.crest = phone ? Math.min(Math.max(h * .785, H.sea + 62), h - 60) : Math.max(h * .745, H.sea + 92);
    H.cx = (name.x0 + name.x1) / 2; H.cy = (name.y0 + brow.y1) / 2;
    H.r = Math.min(Math.hypot((name.x1 - name.x0) / 2, (brow.y1 - name.y0) / 2) + (phone ? 12 : 34), phone ? w * .485 : 999);
    H.low = phone && innerHeight < 520;
    H.nameTop = name.y0;
    const k = dpr(1.6), r = seeded(31), g = sizeTo(skyCv, w, h, k), sea = H.sea, crest = H.crest;

    // ---- the sky
    const f = g.createLinearGradient(0, 0, 0, sea);
    [[0, '#050d1f'], [.36, '#0b2040'], [.74, '#174468'], [.93, '#3c6a80'], [1, '#c98a62']].forEach(([a, c]) => f.addColorStop(a, c));
    g.fillStyle = f; g.fillRect(0, 0, w, sea + 1);
    for (let i = 0; i < w * h / 4600; i++) { g.fillStyle = `rgba(${r() < .2 ? '255,232,190' : '226,240,255'},${.2 + r() * .65})`; g.beginPath(); g.arc(r() * w, r() ** 1.4 * sea * .9, r() ** 4 * 1.4 + .4, 0, TAU); g.fill(); }
    // What's left of the last lot, drifting off.
    for (let i = 0; i < 9; i++) { g.save(); g.translate(r() * w, sea * (.25 + r() * .5)); g.scale(2.6, .6); glow(g, 0, 0, 50 + r() * 70, '150,186,214', .07); g.restore(); }
    // ---- the water
    const wf = g.createLinearGradient(0, sea, 0, crest + 10);
    [[0, '#8a7a78'], [.12, '#2f5f7c'], [.5, '#174261'], [1, '#0b2541']].forEach(([a, c]) => wf.addColorStop(a, c));
    g.fillStyle = wf; g.fillRect(0, sea, w, h - sea);
    for (let i = 0; i < w * (crest - sea) / 520; i++) { const y = mix(sea + 2, crest, r()), q = .3 + (y - sea) / (crest - sea); g.fillStyle = r() < .6 ? `rgba(150,196,222,${.05 + r() * .13})` : `rgba(4,16,36,${.1 + r() * .16})`; g.fillRect(r() * w, y, (12 + r() * 44) * q, .8 + q); }

    // ---- the land
    const L = sizeTo(landCv, w, h + LEDGE, k), s = clamp(h / 900, .72, 1.12) * (phone ? .82 : 1);
    const gap = phone ? [w * .33, w * .68] : [w * .33, w * .665];
    const { lamps, slope } = port(L, w, sea, s, r, NIGHT, gap);
    if (!phone) church(L, w * .09, slope(w * .09, 1.6, 62) + 14, 1.05 * s, NIGHT);
    church(L, w * (phone ? .12 : .235), sea - 20 * s, (phone ? .7 : .8) * s, NIGHT);
    horreo(L, w * (phone ? .86 : .8), sea - 34 * s, .8 * s, NIGHT);
    H.lamp = [gap[1] + 14 * s, sea - 58 * s];
    poly(L, [[gap[1] - 16 * s, sea + 3], [gap[1] - 6 * s, sea - 7 * s], [gap[1] + 40 * s, sea - 9 * s], [gap[1] + 70 * s, sea + 3]], '#0b2036');
    lighthouse(L, H.lamp[0], sea - 7 * s, .82 * s, NIGHT);
    // Lights on the water, in long wobbly strokes.
    L.save(); L.beginPath(); L.rect(0, sea, w, crest - sea); L.clip();
    for (const [x, c] of [...lamps, [H.lamp[0], '#ffe9a8']]) { const n = 5 + r() * 7, l = (crest - sea) * (.3 + r() * .6); for (let i = 0; i < n; i++) { L.fillStyle = rgba(c, .5 * (1 - i / n)); const q = 1.5 + i * .75; L.fillRect(x - q + Math.sin(i * 2.1 + x) * 1.8, sea + 3 + l * i / n, q * 2, 1.7); } }
    L.restore();
    const boats = phone ? [[.2, .5, .62, '#d2503f'], [.79, .62, .7, '#1f8f88']] : [[.2, .5, .9, '#d2503f'], [.3, .28, .62, '#f0b840'], [.735, .5, .88, '#1f8f88']];
    boats.forEach(([a, d, q, c]) => { const x = w * a, y = mix(sea, crest, d); L.fillStyle = 'rgba(4,14,32,.4)'; L.beginPath(); L.ellipse(x, y + 4, 34 * q, 4.5 * q, 0, 0, TAU); L.fill(); boat(L, x, y, q * s, c, true); });
    quay(L, w, crest, h, w * .5, crest - (phone ? 90 : 150), r, ['#9aa2ab', '#77859a', '#54647d'], phone ? 60 : 190);
    if (!phone) { lamppost(L, w * .262, crest + 12, 176 * s); lamppost(L, w * .69, crest + 12, 176 * s); }
    else L.save(), glow(L, w * .74, crest + 40, 150, '255,206,120', .34), L.restore();
    (phone ? [.08, .5] : [.17, .4, .6, .93]).forEach(a => bollard(L, w * a, crest + 15, (phone ? .72 : .95) * s));
    // Over the edge: the front of the wall, going off into the dark.
    const e = L.createLinearGradient(0, h, 0, h + LEDGE); e.addColorStop(0, '#46566f'); e.addColorStop(.25, 'rgba(46,62,88,.92)'); e.addColorStop(1, 'rgba(18,42,70,0)');
    L.fillStyle = e; L.fillRect(0, h, w, LEDGE);
    for (let y = h + 16, i = 0; y < h + LEDGE; y += 26, i++) { const a = .5 * (1 - (y - h) / LEDGE); L.strokeStyle = `rgba(8,20,42,${a})`; L.lineWidth = 1.6; L.beginPath(); L.moveTo(0, y + 26); L.lineTo(w, y + 26); for (let x = (i % 2) * 40 + r() * 20; x < w; x += 70 + r() * 40) { L.moveTo(x, y); L.lineTo(x, y + 26); } L.stroke(); }
    L.fillStyle = '#8c97a6'; L.fillRect(0, h - 4, w, 15); L.fillStyle = 'rgba(255,248,230,.4)'; L.fillRect(0, h - 4, w, 2); L.fillStyle = 'rgba(8,18,40,.4)'; L.fillRect(0, h + 11, w, 4);

    sparks.innerHTML = '';
    if (!still) for (let i = 0; i < (phone ? 7 : 16); i++) { const n = el('i', 'ny-star'); n.style.cssText = `left:${r() * w}px;top:${26 + r() * sea * .6}px;--t:${2.4 + r() * 3}s;--d:-${r() * 4}s`; sparks.appendChild(n); }
    // Nobody sees the first of these if they've asked for no movement, so paint some that have already gone off.
    if (still) { g.save(); g.beginPath(); g.rect(0, 0, w, sea); g.clip(); g.globalCompositeOperation = 'lighter'; for (const [a, b, kind, c] of phone ? [[.2, .14, 'peony', 0], [.8, .2, 'willow', 1], [.55, .08, 'peony', 2]] : [[.25, .3, 'chrys', 0], [.72, .16, 'peony', 2], [.9, .52, 'willow', 1], [.08, .5, 'peony', 3], [.42, .1, 'palm', 1]]) { const q = makeBurst(w * a, h * b, kind, COLS[c], (phone ? 90 : 150)); drawBurst(g, q, q.life * .42, 0); } g.restore(); }
    dial(true);
  }

  /** The clock in the sky: the visitor's own time, with the ring closing up as the day runs out. */
  let ticked = -1;
  function dial(force) {
    const d = now(), sec = Math.floor(+d / 1000);
    if (!force && sec === ticked) return;
    ticked = sec;
    const { r } = H, q = r + 26, g = force || !H.dg ? (H.dg = sizeTo(dialCv, q * 2, q * 2, dpr(2))) : H.dg;
    if (force) { dialCv.style.left = H.cx - q + 'px'; dialCv.style.top = H.cy - q + 'px'; }
    g.clearRect(0, 0, q * 2, q * 2);
    g.save(); g.translate(q, q);
    // A bit of dark behind the words, so a bang never makes them hard to read.
    const v = g.createRadialGradient(0, 0, r * .2, 0, 0, r * 1.02); v.addColorStop(0, 'rgba(5,16,36,.62)'); v.addColorStop(.74, 'rgba(5,16,36,.5)'); v.addColorStop(1, 'rgba(5,16,36,0)'); g.fillStyle = v; g.fillRect(-q, -q, q * 2, q * 2);
    const line = (a, b, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
    const at = (t, l) => [Math.sin(t * TAU) * l * r, -Math.cos(t * TAU) * l * r];
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(255,220,140,.3)'; g.lineWidth = 1.2; for (const l of [1, .8]) { g.beginPath(); g.arc(0, 0, r * l, 0, TAU); g.stroke(); }
    for (let i = 0; i < 60; i++) line(at(i / 60, i % 5 ? .975 : .955), at(i / 60, 1), i % 5 ? 1 : 2, `rgba(255,224,150,${i % 5 ? .4 : .85})`);
    const day = (d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds()) / 86400;
    g.shadowColor = 'rgba(255,190,80,.8)'; g.shadowBlur = 14; g.strokeStyle = '#ffd36e'; g.lineWidth = 3.4; g.beginPath(); g.arc(0, 0, r * 1.035, -TAU / 4, -TAU / 4 + TAU * day); g.stroke();
    g.shadowBlur = 0;
    g.fillStyle = 'rgba(255,226,156,.92)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${clamp(r * .075, 13, 21)}px Georgia,"Times New Roman",serif`;
    ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => { g.save(); g.translate(...at(i / 12, .885)); g.rotate(i / 12 * TAU + (i > 3 && i < 9 ? Math.PI : 0)); g.fillText(n, 0, 1); g.restore(); });
    const m = (d.getMinutes() + d.getSeconds() / 60) / 60, hr = ((d.getHours() % 12) + m) / 12;
    g.shadowColor = 'rgba(255,190,80,.9)'; g.shadowBlur = 12;
    line(at(hr, .5), at(hr, .755), 7, '#ffe6ae'); line(at(m, .56), at(m, .95), 4, '#ffe6ae');
    const s = at(d.getSeconds() / 60, 1.035); g.fillStyle = '#ff7a66'; g.beginPath(); g.arc(...s, 5, 0, TAU); g.fill();
    g.restore();
  }

  /* ---------- bulbs over the harbour, and flags under it ---------- */
  const BULBS = [['#ffd98a', 'rgba(255,200,100,.55)'], ['#fff0cf', 'rgba(255,230,180,.5)'], ['#ffc65c', 'rgba(255,190,80,.55)'], ['#ff8a72', 'rgba(255,120,96,.5)']];
  const dip = (x, w, sag, dips, seed) => { const f = (x / w) * dips; return Math.sin((f % 1) * Math.PI) * sag * (.8 + .4 * Math.sin(Math.floor(f) * 2.1 + seed)) + 2; };
  function wire(top, w, sag, dips, seed) {
    const r = seeded(seed), box = el('div', 'ny-wire'), y = x => dip(clamp(x, 0, w - .1), w, sag, dips, seed);
    box.style.cssText = `top:${top}px;height:${sag * 1.4 + 40}px`;
    let d = ''; for (let x = -4; x <= w + 4; x += 8) d += `${d ? 'L' : 'M'}${x} ${y(x).toFixed(1)}`;
    box.innerHTML = `<svg><path d="${d}" fill="none" stroke="#0a1830" stroke-width="2.2"/></svg>`;
    const step = small.matches ? 34 : 46;
    for (let x = step * .5, i = 0; x < w; x += step, i++) { const [c, gl] = BULBS[(i * 3 + (i >> 2)) % 4], b = el('span', 'ny-bulb', '<i></i>'); b.style.cssText = `left:${x}px;top:${y(x)}px;--c:${c};--g:${gl};--t:${(2.6 + r() * 3.4).toFixed(2)}s;--d:-${(r() * 5).toFixed(2)}s`; box.appendChild(b); }
    return box;
  }
  function flags(top, w, sag, dips, seed) {
    const r = seeded(seed), hgt = sag * 1.3 + 60, cv = el('canvas', 'ny-flags'), g = sizeTo(cv, w, hgt, dpr(1.6)), y = x => dip(clamp(x, 0, w - .1), w, sag, dips, seed);
    cv.style.top = top + 'px';
    const step = small.matches ? 32 : 40;
    for (let x = 6, i = 0; x < w; x += step, i++) {
      const a = [x, y(x)], b = [x + step * .78, y(x + step * .78)], m = [(a[0] + b[0]) / 2 + (r() - .5) * 5, (a[1] + b[1]) / 2 + step * .95], c = ['#ff6254', '#f6be3e', '#26b8ac', '#fff4dc'][i % 4];
      g.shadowColor = 'rgba(3,12,28,.5)'; g.shadowBlur = 6; g.shadowOffsetY = 4; poly(g, [a, b, m], c); g.shadowColor = 'transparent';
      poly(g, [[mix(a[0], b[0], .52), mix(a[1], b[1], .52)], b, m], 'rgba(20,20,50,.14)');
      if (i % 2) { g.save(); g.beginPath(); [a, b, m].forEach(p => g.lineTo(...p)); g.clip(); g.fillStyle = i % 4 === 3 ? '#ff6254' : 'rgba(255,255,255,.75)'; for (let q = 0; q < 9; q++) { g.beginPath(); g.arc(a[0] + (q % 3) * step * .3 + 4, a[1] + 7 + Math.floor(q / 3) * 10, 1.9, 0, TAU); g.fill(); } g.restore(); }
    }
    g.strokeStyle = '#fff4dc'; g.lineWidth = 2.6; g.beginPath(); for (let x = -4; x <= w + 4; x += 6) g.lineTo(x, y(x)); g.stroke();
    return cv;
  }
  let hung = [];
  function hang() {
    hung.forEach(n => n.remove());
    const w = root.clientWidth, ph = small.matches;
    hung = [];
    if (H.nameTop > 120) { const n = wire(ph ? 56 : 60, w, ph ? 24 : 42, ph ? 2 : 4, 1); land.appendChild(n); hung.push(n); }
    const n = flags(H.top + H.h + (ph ? 22 : 30), w, ph ? 34 : 62, ph ? 1 : 3, 7); land.appendChild(n); hung.push(n);
    back.style.height = land.style.height = H.top + H.h + 240 + 'px';
  }

  /* =======================================================
     Fireworks
     Every spark is a formula, not a simulation: where it is at any moment comes
     from where it started, so its tail is just the same sum a little earlier.
     ======================================================= */
  const FX = document.body.appendChild(el('canvas', 'ny-fx')), CONF = document.body.appendChild(el('canvas', 'ny-fx')), FRONT = document.body.appendChild(el('canvas', 'ny-fx'));
  FX.id = 'nySky'; CONF.id = 'nyConf'; FRONT.id = 'nyFront';
  [FX, CONF, FRONT].forEach(c => c.setAttribute('aria-hidden', 'true'));
  const S = { w: 0, h: 0, up: [], bursts: [], smoke: [], next: 1.1, show: 0, dots: 1, sharp: 1, gust: 0, y: scrollY, conf: [], near: [], fly: [], rain: 0 };
  const COLS = [['#ffb7a8', '#ff5f4f', '#ffd98a'], ['#fff0c2', '#ffc34d', '#ff9d3c'], ['#d8fff9', '#35d6c6', '#bff3ff'], ['#ffd3e0', '#ff7fa6', '#fff0c2'], ['#eaf6ff', '#79bfff', '#fff3cf'], ['#f4ffd8', '#a6e05a', '#ffe08a']];
  const HALO = {};
  const halo = c => HALO[c] || (HALO[c] = (() => { const { c: cv, g } = sheet(128, 128); const f = g.createRadialGradient(64, 64, 0, 64, 64, 64); f.addColorStop(0, rgba(c, .9)); f.addColorStop(.22, rgba(c, .42)); f.addColorStop(.6, rgba(c, .1)); f.addColorStop(1, rgba(c, 0)); g.fillStyle = f; g.fillRect(0, 0, 128, 128); return cv; })());

  /* Things to write in the sky, as dots. */
  const DRAW = {
    2027: g => { g.font = '900 92px Inter,Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('2027', 120, 64); },
    heart: g => g.fill(new Path2D('M120 112C60 72 66 18 96 18c14 0 22 10 24 18 2-8 10-18 24-18 30 0 36 54-24 94z')),
    paw: g => { for (const [x, y, a, b, t] of [[120, 82, 27, 22, 0], [84, 54, 11, 15, -.4], [106, 32, 11, 16, -.1], [134, 32, 11, 16, .1], [156, 54, 11, 15, .4]]) { g.beginPath(); g.ellipse(x, y, a, b, t, 0, TAU); g.fill(); } },
    cursor: g => g.fill(new Path2D('M92 10v92l22-20 14 34 16-7-14-33h30z')),
    star: g => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10, q = i % 2 ? 23 : 56; g.lineTo(120 + Math.sin(a) * q, 66 - Math.cos(a) * q); } g.fill(); },
  };
  const SHAPES = {};
  function dotsOf(name) {
    if (SHAPES[name]) return SHAPES[name];
    const { c, g } = sheet(240, 128); g.fillStyle = '#fff'; DRAW[name](g);
    const d = g.getImageData(0, 0, c.width, c.height).data, on = (x, y) => x >= 0 && y >= 0 && x < 240 && y < 128 && d[(y * 240 + x) * 4 + 3] > 120, out = [];
    const step = name === '2027' ? 5.4 : 6.6;
    // Outlines read better than solid shapes, so keep the edges and thin out the middle.
    for (let y = 1; y < 127; y += step) for (let x = 1; x < 239; x += step) { const a = x | 0, b = y | 0; if (!on(a, b)) continue; const edge = !on(a - 6, b) || !on(a + 6, b) || !on(a, b - 6) || !on(a, b + 6); if (edge || name === '2027' || Math.random() < .16) out.push([(a - 120) / 60, (b - 64) / 60]); }
    return (SHAPES[name] = out);
  }

  function makeBurst(x, y, kind, cols, R) {
    const b = { x, y, kind, cols, R, t: 0, life: 2.2, k: 1.9, g: 46, seg: 4, dl: .05, tw: 9, wide: 2.5, home: 0 };
    const P = [];                               // [x0, y0, vx, vy, colour, phase]
    const ball = (n, sp, col, even = .06) => { for (let i = 0; i < n; i++) { const z = Math.random() * 2 - 1, a = Math.random() * TAU, q = Math.sqrt(1 - z * z), v = sp * (1 - Math.random() * even); P.push([0, 0, Math.cos(a) * q * v, Math.sin(a) * q * v, col, Math.random()]); } };
    const N = n => Math.round(n * S.dots);
    if (DRAW[kind]) { Object.assign(b, { k: 3.4, g: 9, life: 2.9, seg: 1, dl: .05, wide: 3, dots: true, tw: 2 }); const big = R * (kind === '2027' ? .78 : .62); for (const [a, c] of dotsOf(kind)) P.push([0, 0, a * big * b.k, c * big * b.k, 1, Math.random()]); }
    else if (kind === 'chrys') { Object.assign(b, { seg: 7, dl: .075, life: 2.5, k: 1.5, tw: 1.7 }); ball(N(150), R * b.k, 1, .1); ball(N(40), R * .45 * b.k, 0); }
    else if (kind === 'willow') { Object.assign(b, { seg: 9, dl: .1, life: 3.5, k: 1.15, g: 74, tw: 1.6, wide: 2 }); ball(N(120), R * .98 * b.k, 1, .3); }
    else if (kind === 'palm') { Object.assign(b, { seg: 9, dl: .085, life: 2.8, k: 1.35, g: 84, wide: 4, tw: 2 }); for (let i = 0; i < 13; i++) { const a = i * TAU / 13 + Math.random() * .2, v = R * (.8 + Math.random() * .25) * b.k; P.push([0, 0, Math.cos(a) * v, Math.sin(a) * v - R * .2, 1, Math.random()]); } ball(N(50), R * .34 * b.k, 0); }
    else if (kind === 'ring') { Object.assign(b, { life: 1.8, seg: 3, dl: .05 }); const n = N(64), tilt = rnd(.25, .8), a0 = rnd(-.6, .6); for (let i = 0; i < n; i++) { const a = i * TAU / n, p = Math.cos(a) * R * b.k, q = Math.sin(a) * R * tilt * b.k; P.push([0, 0, p * Math.cos(a0) - q * Math.sin(a0), p * Math.sin(a0) + q * Math.cos(a0), 2, Math.random()]); } ball(N(90), R * .55 * b.k, 1); }
    else if (kind === 'cross') {
      // Each star goes off again: work out where it'll be, and start four more from there.
      Object.assign(b, { life: 1.7, seg: 4, dl: .05, k: 2 });
      const at = .5, d = (1 - Math.exp(-1.6 * at)) / 1.6;
      for (let i = 0; i < 14; i++) { const a = i * TAU / 14, v = R * (.75 + Math.random() * .5) * 1.6; for (let j = 0; j < 4; j++) { const q = j * TAU / 4 + .5; P.push([Math.cos(a) * v * d, Math.sin(a) * v * d + 6, Math.cos(q) * R * .55, Math.sin(q) * R * .55, 1 + (i % 2), Math.random()]); } }
    } else { ball(N(170), R * b.k, 1); if (Math.random() < .7 || kind === 'double') ball(N(70), R * .52 * b.k, 2); b.tw = 1.3; }
    b.P = P; b.n = P.length;
    b.groups = [0, 1, 2].map(c => P.map((p, i) => (p[4] === c ? i : -1)).filter(i => i >= 0));
    b.px = Array.from({ length: b.seg + 1 }, () => new Float32Array(b.n)); b.py = b.px.map(() => new Float32Array(b.n));
    return b;
  }

  function drawBurst(g, b, t, oy, mirror) {
    const { seg, dl, k, n, P, px, py, life } = b, fade = clamp((life - t) / (life * .55)) ** 1.25;
    for (let s = 0; s <= seg; s++) { const q = Math.max(0, t - s * dl), d = (1 - Math.exp(-k * q)) / k, fall = b.g * (q - d) / k; for (let i = 0; i < n; i++) { const p = P[i]; px[s][i] = b.x + p[0] + p[2] * d; py[s][i] = b.y + p[1] + p[3] * d + fall - oy; } }
    if (mirror != null) {
      // The same thing again in the water: squashed, broken up and a good deal dimmer.
      const top = H.sea + H.top - oy, end = H.crest + H.top - oy;
      g.strokeStyle = b.cols[1]; g.globalAlpha = fade * .42; g.lineWidth = 1.5; g.beginPath();
      for (let i = 0; i < n; i += 2) { const y = top + (top - py[0][i]) * .4; if (y < top || y > end) continue; const x = px[0][i] + Math.sin(y * .5 + t * 5) * 5, l = 5 + 8 * (y - top) / (end - top); g.moveTo(x - l, y); g.lineTo(x + l, y); }
      g.stroke(); g.globalAlpha = 1;
      return;
    }
    // The pop of light as it opens. Never more than two a second, however many go off: fast flashing can make people ill.
    const flash = b.calm ? 0 : clamp(1 - t / .34);
    if (flash > 0) { const q = b.R * (.7 + (1 - flash) * .8); g.globalAlpha = flash * .55; g.drawImage(halo(b.cols[0]), b.x - q, b.y - oy - q, q * 2, q * 2); }
    const q = b.R * 1.9; g.globalAlpha = fade * (.46 / Math.max(1, Math.sqrt(S.bursts.length / 1.6))) * clamp(t * 4); g.drawImage(halo(b.cols[1]), b.x - q, b.y - oy - q, q * 2, q * 2);
    const live = i => t < b.tw || Math.sin(t * 34 + P[i][5] * 60) > -.1;
    b.groups.forEach((list, c) => {
      if (!list.length) return;
      const hot = t < life * .16, col = hot ? b.cols[0] : t > life * .62 && c === 1 ? b.cols[2] : b.cols[c];
      if (!b.dots) for (let s = seg - 1; s >= 0; s--) {
        g.strokeStyle = s > seg * .5 ? b.cols[2] : col; g.lineCap = 'round';
        g.globalAlpha = fade * (1 - s / seg) ** 1.4 * .95; g.lineWidth = b.wide * (1 - s / seg * .6); g.beginPath();
        for (const i of list) if (live(i)) { g.moveTo(px[s][i], py[s][i]); g.lineTo(px[s + 1][i], py[s + 1][i]); }
        g.stroke();
      }
      // The bright end of each one.
      const r = b.wide * (b.dots ? 1 : t > b.tw ? .95 : .62);
      if (b.dots) { g.globalAlpha = fade * .34; g.fillStyle = b.cols[1]; g.beginPath(); for (const i of list) if (live(i)) { const x = px[0][i], y = py[0][i]; g.moveTo(x + r * 2.4, y); g.arc(x, y, r * 2.4, 0, TAU); } g.fill(); }
      g.globalAlpha = fade * (hot || b.dots ? 1 : .8); g.fillStyle = b.dots ? b.cols[0] : t > b.tw ? '#fff6da' : b.cols[0]; g.beginPath();
      for (const i of list) if (live(i)) { const x = px[0][i], y = py[0][i]; g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); }
      g.fill();
    });
    g.globalAlpha = 1;
  }

  const KINDS = ['peony', 'peony', 'chrys', 'chrys', 'willow', 'palm', 'ring', 'cross', 'double'];
  function launch(o = {}) {
    if (still) return;
    const { w, h } = S, kind = o.kind || pick(KINDS), base = Math.min(w, h * 1.1), text = kind === '2027';
    const R = o.R || base * (text ? (small.matches ? .52 : .4) : DRAW[kind] ? .3 : rnd(.24, .36));
    let x = o.x, y = o.y;
    if (x == null) {
      // Somewhere you'll see it: a few guesses, and the one with the least in front of it wins.
      const busy = scrollY < H.h ? $$('.sticker', stage).filter(n => !n.classList.contains('ny-nogo') && n.offsetParent).map(n => n.getBoundingClientRect()) : [];
      let best = 1e9;
      for (let i = 0; i < 9; i++) { const a = text ? w * rnd(.4, .6) : rnd(w * .05, w * .95), b = rnd(h * .1, h * (text ? .2 : .44)); const hid = busy.reduce((m, q) => m + Math.max(0, 60 + Math.max(q.width, q.height) / 2 - Math.hypot(a - (q.left + q.right) / 2, b - (q.top + q.bottom) / 2)), 0) + S.bursts.reduce((m, q) => m + (q.t < 1 ? Math.max(0, 200 - Math.hypot(a - q.x, b - (q.y - scrollY))) : 0), 0); if (hid < best) { best = hid; x = a; y = b; } }
    }
    const ground = scrollY < H.h * .8 ? Math.min(h + 20, H.top + H.sea - scrollY) : h + 20;
    S.up.push({ x0: x + rnd(-60, 60), y0: Math.max(ground, y + 90) + scrollY, x1: x, y1: y + scrollY, t: 0, T: o.quick ? .62 : rnd(.85, 1.25), kind, R, cols: o.cols || (kind === 'willow' || kind === 'palm' ? COLS[1] : text ? COLS[1] : kind === 'heart' ? COLS[0] : pick(COLS)) });
  }
  const finale = s => { S.show = Math.max(S.show, s); S.next = 0; };

  function sky(dt, t) {
    const g = S.fx, { w, h } = S, oy = scrollY;
    g.clearRect(0, 0, w, h);
    g.globalCompositeOperation = 'lighter';
    beam(g, t);
    S.smoke = S.smoke.filter(p => { p.t += dt; const a = clamp(p.t * 1.5) * clamp((p.T - p.t) / 3) * .11, q = p.r + p.t * 13; if (a > 0) { g.globalAlpha = a; g.drawImage(halo('#9db8cf'), p.x + p.t * 9 - q, p.y - oy - q * .7, q * 2, q * 1.4); } return p.t < p.T; });
    g.globalAlpha = 1; g.lineCap = 'round';
    S.up = S.up.filter(u => {
      u.t += dt;
      const at = q => { const e = clamp(q / u.T), f = 1 - (1 - e) ** 2.1; return [mix(u.x0, u.x1, f) + Math.sin(e * 22) * 2.4 * e, mix(u.y0, u.y1, f) - oy]; };
      for (let i = 0; i < 6; i++) { const a = at(u.t - i * .035), b = at(u.t - (i + 1) * .035); g.strokeStyle = i ? '#ffb95a' : '#fff3d0'; g.globalAlpha = (1 - i / 6) * .8; g.lineWidth = 2.8 - i * .35; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
      const [x, y] = at(u.t); g.fillStyle = '#ffdf9a'; for (let i = 0; i < 3; i++) { g.globalAlpha = Math.random() * .8; g.fillRect(x + rnd(-3.5, 3.5), y + rnd(4, 30), 1.6, 1.6); }
      if (u.t < u.T) return true;
      const b = makeBurst(u.x1, u.y1, u.kind, u.cols, u.R);
      if (t - (S.lit || 0) < .5) b.calm = true; else S.lit = t;
      S.bursts.push(b);
      S.smoke.push({ x: u.x1, y: u.y1, r: u.R * .5, t: 0, T: 6 });
      return false;
    });
    const wet = oy < H.top + H.crest;
    S.bursts = S.bursts.filter(b => {
      b.t += dt;
      if (b.t > b.life) return false;
      if (b.y - oy > -b.R * 2 && b.y - oy < h + b.R) drawBurst(g, b, b.t, oy);
      if (wet && b.y < H.top + H.sea) drawBurst(g, b, b.t, oy, true);
      return true;
    });
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    plane(g, dt, t);
    // What goes up next.
    const o = air.getBoundingClientRect(), open = oy < H.h * .72 || (o.top < h * .45 && o.bottom > h * 1.05);
    S.show = Math.max(0, S.show - dt); S.next -= dt;
    if (S.next > 0 || C.on) return;
    if (S.show > 0) { launch(Math.random() < .12 ? { kind: pick(['heart', 'star', '2027', 'paw']) } : {}); S.next = rnd(.16, .46) * (S.dots < 1 ? 1.35 : 1); }
    else if (open) { launch(Math.random() < .13 ? { kind: pick(['heart', 'paw', 'cursor', 'star', '2027']) } : {}); S.next = Math.random() < .36 ? rnd(.12, .35) : rnd(.7, 1.9) * (S.dots < 1 ? 1.2 : 1); }
    else S.next = .6;
  }
  /** The lighthouse, still at work. */
  function beam(g, t) {
    if (scrollY > H.h || !H.lamp) return;
    const [x, y0] = H.lamp, y = y0 + H.top - scrollY, a = t * .42, c = Math.cos(a), l = S.w * .62 * Math.abs(c) + 40, dir = Math.sign(c) || 1, up = -l * .16;
    const f = g.createLinearGradient(x, y, x + dir * l, y + up); f.addColorStop(0, `rgba(255,238,190,${.3 * Math.abs(c)})`); f.addColorStop(1, 'rgba(255,238,190,0)');
    g.fillStyle = f; g.beginPath(); g.moveTo(x, y - 2); g.lineTo(x + dir * l, y + up - l * .07 - 6); g.lineTo(x + dir * l, y + up + l * .05 + 6); g.lineTo(x, y + 2); g.fill();
    g.globalAlpha = .4 + .5 * clamp(1 - Math.abs(c) * 3); g.drawImage(halo('#ffe9a8'), x - 26, y - 26, 52, 52); g.globalAlpha = 1;
  }
  // A click on a bit of empty sky sends one up to it.
  addEventListener('click', e => {
    if (quiet() || e.target.closest('a,button,input,textarea,select,label,form,article,.sticker,.walker,.walker-say,.finder,.sticky,.bug,.lightbox,.pc,.ny-2027,.vinyl-player,footer') || document.body.matches('.lb-lock,.pc-lock')) return;
    launch({ x: e.clientX, y: Math.max(60, e.clientY), quick: true, kind: Math.random() < .25 ? pick(['heart', 'paw', 'star', 'cursor']) : undefined });
  });

  /* =======================================================
     A little plane goes over with the time on a banner
     ======================================================= */
  const P = { at: 4, x: 0, on: false, text: '', cv: null };
  function banner(text) {
    const f = '800 19px Inter,Arial,sans-serif', m = sheet(1, 1).g; m.font = f;
    const w = Math.ceil(m.measureText(text).width) + 40, { c, g } = sheet(w, 34, 2);
    g.fillStyle = '#fff6e2'; g.beginPath(); g.moveTo(0, 2); g.lineTo(w, 2); g.lineTo(w, 32); g.lineTo(0, 32); g.lineTo(11, 17); g.closePath(); g.fill();
    g.fillStyle = '#ff6254'; g.fillRect(3, 2, w, 3); g.fillRect(3, 29, w, 3);
    g.fillStyle = '#14294a'; g.font = f; g.textBaseline = 'middle'; g.fillText(text, 24, 18);
    P.cv = c; P.w = w; P.text = text;
  }
  function plane(g, dt, t) {
    if (scrollY > H.h * .8) { P.on = false; return; }
    if (!P.on) {
      P.at -= dt; if (P.at > 0) return;
      const left = TWELVE - now(), m = Math.ceil(left / 60000), hrs = Math.floor(m / 60);
      banner(left > 0 ? (m > 2880 ? `${Math.floor(m / 1440)} days of 2026 left` : hrs ? `${hrs} h ${m % 60} min of 2026 left` : m > 1 ? `${m} minutes of 2026 left` : 'Got your grapes ready?') : pick(['Feliz 2027', 'Happy New Year', 'Feliz aninovo']));
      P.on = true; P.x = -40;
    }
    const s = small.matches ? .72 : 1, { w } = S;
    P.x += dt * (small.matches ? 62 : 92);
    const y = x => (small.matches ? H.nameTop * .66 : H.cy + 46) + H.top - scrollY + Math.sin(x * .008) * 9;
    const Y = y(P.x);
    // The banner's drawn in slices, each a bit behind the last, so it ripples.
    const from = P.x - 34 * s, step = 4;
    g.strokeStyle = 'rgba(230,238,248,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(P.x - 14 * s, Y); g.lineTo(from, y(from) - 12 * s); g.moveTo(P.x - 14 * s, Y); g.lineTo(from, y(from) + 12 * s); g.stroke();
    for (let a = 0; a < P.w; a += step) { const x = from - (P.w - a) * s, q = (P.w - a) / P.w; g.drawImage(P.cv, a * 2, 0, step * 2, 68, x, y(x) - 17 * s + Math.sin(x * .05 - t * 7) * 3.6 * q, step * s + .6, 34 * s); }
    g.save(); g.translate(P.x, Y); g.scale(s, s); g.rotate(Math.cos(P.x * .008) * .07);
    g.fillStyle = '#ff6254'; g.beginPath(); g.moveTo(-17, -3); g.quadraticCurveTo(2, -9, 15, -5); g.quadraticCurveTo(21, 0, 14, 5); g.quadraticCurveTo(0, 7, -17, 0); g.fill();
    poly(g, [[-18, -2], [-22, -13], [-15, -12], [-9, -4]], '#d8483c'); g.fillStyle = '#fff6e2'; g.beginPath(); g.roundRect(-6, -15, 20, 3.6, 1.8); g.roundRect(-7, 2, 21, 3.8, 1.9); g.fill();
    g.strokeStyle = '#fff6e2'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-1, -12); g.lineTo(-2, 3); g.moveTo(9, -12); g.lineTo(9, 3); g.stroke();
    g.fillStyle = '#14294a'; g.beginPath(); g.arc(1, -8, 3.2, 0, TAU); g.arc(6, 10, 2.4, 0, TAU); g.fill(); g.strokeStyle = '#14294a'; g.beginPath(); g.moveTo(6, 6); g.lineTo(6, 9); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(20, 0, 1.6, 10 * Math.abs(Math.sin(t * 40)) + 2, 0, 0, TAU); g.fill();
    g.restore();
    if (P.x - P.w * s > w + 80) { P.on = false; P.at = 26; }
  }

  /* =======================================================
     Confetti that lands on things
     Each ledge is the top of something. Paper settles on it, the cursor brushes
     it off, and shaking a sticker shakes it loose.
     ======================================================= */
  const ledges = [], STEP = 3, UP = 22;
  class Ledge {
    constructor(host, o) {
      Object.assign(this, { host, o, on: false, dirty: true, bits: null });
      this.cv = host.appendChild(el('canvas', 'ny-ledge')); this.cv.setAttribute('aria-hidden', 'true');
      ledges.push(this); this.fit();
    }
    fit() {
      const { host, o } = this, w = this.w = host.offsetWidth, h = host.offsetHeight;
      this.on = w > 0 && h > 0; if (!this.on) return;
      const n = this.n = Math.ceil(w / STEP) + 1, deep = this.deep = Math.min(h, o.deep ?? Math.max(16, (o.r || 0) + 10));
      this.up = o.up ?? UP;
      this.g = sizeTo(this.cv, w + 16, this.up + deep, dpr(2));
      this.cv.style.left = -8 - (host.clientLeft || 0) + 'px'; this.cv.style.top = -this.up - (host.clientTop || 0) + 'px';
      this.base = new Float32Array(n); this.pile = new Float32Array(n);
      for (let i = 0; i < n; i++) { const x = i * STEP, e = Math.min(x, w - x), R = o.r || 0; this.base[i] = o.round ? w / 2 - Math.sqrt(Math.max(0, (w / 2) ** 2 - (x - w / 2) ** 2)) + (o.y || 0) : e < R ? R - Math.sqrt(Math.max(0, R * R - (R - e) ** 2)) : 0; }
      const want = this.want = Math.round(w / 9 * (o.fill ?? 1)), r = seeded(w + ledges.indexOf(this) * 19);
      const old = this.bits; this.bits = [];
      if (old && this.was === w) { old.forEach(b => this.keep(b)); } else for (let i = 0; i < want; i++) this.land(mix(.02, .98, r()) * w, null, r);
      this.was = w; this.dirty = true; this.place();
    }
    keep(b) { this.bits.push(b); const i = clamp(Math.round(b.x / STEP), 0, this.n - 1); for (let j = i - 1; j <= i + 1; j++) if (j >= 0 && j < this.n) this.pile[j] += 1.5; }
    /** False if there's no room, or it's too steep to stay on. */
    land(x, c, r = Math.random) {
      const i = clamp(Math.round(x / STEP), 0, this.n - 1);
      if (this.pile[i] > (this.o.max || 9) || (this.o.round && this.base[i] > this.w * .2)) return false;
      this.keep({ x, y: this.base[i] - this.pile[i] - 1.2, a: (r() - .5) * 1.5, w: 5 + r() * 4, h: 2.4 + r() * 1.6, c: c || PAPER[(r() * PAPER.length) | 0], k: r() });
      this.dirty = true; return true;
    }
    place() { if (!this.on) return; const b = this.host.getBoundingClientRect(), top = b.top + scrollY, left = b.left + scrollX; this.dx = this.left == null ? 0 : left - this.left; this.dy = this.top == null ? 0 : top - this.top; this.left = left; this.top = top; this.k = b.width / this.w || 1; this.bh = b.height; }
    lose(test) { const off = this.bits.filter(test); if (!off.length) return off; const rest = this.bits.filter(b => !off.includes(b)); this.bits = []; this.pile.fill(0); rest.forEach(b => this.keep(b)); this.dirty = true; return off; }
    sweep(px, py, r) { const x = (px - this.left) / this.k, y = (py - this.top) / this.k; if (x < -r || x > this.w + r || y < -this.up || y > this.deep + 6) return []; return this.lose(b => Math.abs(b.x - x) < r && Math.abs(b.y - y) < r); }
    draw() {
      const { g } = this; this.dirty = false;
      g.clearRect(0, 0, this.w + 16, this.up + this.deep);
      for (const b of this.bits) {
        g.save(); g.translate(b.x + 8, b.y + this.up); g.rotate(b.a);
        g.fillStyle = 'rgba(20,24,50,.28)'; g.fillRect(-b.w / 2 + .6, -b.h / 2 + 1.4, b.w, b.h);
        g.fillStyle = b.c;
        if (b.k < .2) { g.beginPath(); g.arc(0, -.5, 2.7, 0, TAU); g.fill(); } else if (b.k > .9) { g.strokeStyle = b.c; g.lineWidth = 1.8; g.beginPath(); for (let i = 0; i <= 12; i++) g.lineTo(i - 6, -2 + Math.sin(i * 1.05) * 2.4); g.stroke(); } else { g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-b.w / 2, -b.h / 2, b.w, .9); }
        g.restore();
      }
    }
  }
  const ledge = (s, o) => $$(s).forEach(n => new Ledge(n, o));

  const piece = (fresh, near) => ({ x: Math.random() * S.w, y: fresh ? -14 : Math.random() * S.h, z: near ? 1.2 : rnd(.55, 1), v: near ? rnd(70, 105) : rnd(30, 62), a: Math.random() * TAU, va: rnd(-2.2, 2.2), f: Math.random() * TAU, vf: rnd(2.5, 6), p: Math.random() * TAU, c: pick(PAPER), w: rnd(5, 9), h: rnd(3, 5), dot: Math.random() < .18 });
  function sizeFx() {
    S.w = root.clientWidth; S.h = innerHeight; S.dots = (isTouch || S.w < 700 ? .62 : 1) * (S.sharp < 1 ? .7 : 1);
    const k = dpr(isTouch ? 1.4 : 1.25) * S.sharp;
    S.fx = sizeTo(FX, S.w, S.h, k); S.cg = sizeTo(CONF, S.w, S.h, k); S.fg = sizeTo(FRONT, S.w, S.h, k);
    [FX, CONF, FRONT].forEach(c => { c.style.width = c.style.height = ''; });
    const a = S.w * S.h;
    S.conf = Array.from({ length: Math.round(clamp(a / 21000, 18, 70)) }, () => piece(false, false));
    S.near = Array.from({ length: Math.round(clamp(a / 120000, 3, 11)) }, () => piece(false, true));
  }
  const paper = (g, f, x, y, a = 1) => {
    const flip = Math.cos(f.f), q = f.z;
    g.save(); g.translate(x, y); g.rotate(f.a); g.scale(q, q * (Math.abs(flip) * .92 + .08)); g.globalAlpha = a;
    g.fillStyle = f.c; if (f.dot) { g.beginPath(); g.arc(0, 0, 3.4, 0, TAU); g.fill(); } else g.fillRect(-f.w / 2, -f.h / 2, f.w, f.h);
    if (flip < 0) { g.fillStyle = 'rgba(10,20,50,.2)'; g.fillRect(-f.w / 2, -f.h / 2, f.w, f.h); }
    g.restore();
  };
  /** Throw some: from x, y on screen, mostly towards (dx, dy). */
  function toss(x, y, n, dx = 0, dy = -160, wild = 150, cols) {
    if (still) return;
    for (let i = 0; i < n && S.fly.length < 420; i++) { const p = piece(true, false); const a = Math.random() * TAU, v = Math.random() * wild; Object.assign(p, { x, y, vx: dx * rnd(.5, 1.15) + Math.cos(a) * v, vy: dy * rnd(.5, 1.15) + Math.sin(a) * v, t: rnd(1.6, 3.2), z: rnd(.7, 1.15), c: cols ? pick(cols) : p.c }); S.fly.push(p); }
  }
  function confetti(dt, t) {
    const { w, h, cg, fg } = S, ds = scrollY - S.y; S.y = scrollY;
    S.gust *= Math.exp(-dt * 1.5);
    const wind = Math.sin(t * .13) * 10 + Math.sin(t * .37 + 1) * 6 + S.gust;
    const live = ledges.filter(c => c.on && c.top - scrollY > -40 && c.top - scrollY < h && c.bh);
    const lands = (f, was) => { for (const c of live) { if (f.x < c.left || f.x > c.left + c.w * c.k) continue; const i = clamp(Math.round((f.x - c.left) / c.k / STEP), 0, c.n - 1), line = c.top - scrollY + (c.base[i] - c.pile[i]) * c.k; if (was <= line && f.y >= line && c.land((f.x - c.left) / c.k, f.c)) return true; } return false; };
    cg.clearRect(0, 0, w, h); fg.clearRect(0, 0, w, h);
    const run = (list, g, near) => { for (const f of list) {
      const was = f.y; f.a += f.va * dt; f.f += f.vf * dt; f.x += (wind * f.z + Math.sin(t * 1.3 + f.p) * 24) * dt; f.y += f.v * (1 + Math.sin(t * 2 + f.p) * .3) * dt;
      if (f.y < h && f.y > was && lands(f, was)) { Object.assign(f, piece(true, near)); continue; }
      f.y -= ds * (near ? 1.1 : f.z * .7);
      if (f.y > h + 16 || f.y < -16) { const all = h + 32; f.y = ((f.y + 16) % all + all) % all - 16; f.x = Math.random() * w; }
      if (f.x > w + 14) f.x = -12; else if (f.x < -14) f.x = w + 12;
      paper(g, f, f.x, f.y, near ? .9 : .85);
    } };
    run(S.conf, cg, false); run(S.near, fg, true);
    if (S.rain > 0) { S.rain -= dt; for (let i = 0; i < 5 * S.dots; i++) { const p = piece(true, false); Object.assign(p, { vx: rnd(-40, 40), vy: rnd(60, 200), t: 4.5, z: rnd(.8, 1.3) }); if (S.fly.length < 420) S.fly.push(p); } }
    S.fly = S.fly.filter(p => {
      const was = p.y; p.t -= dt; p.vy += 420 * dt; p.vx *= Math.exp(-dt * 1.9); p.vy *= Math.exp(-dt * (p.vy > 0 ? 3 : 1.5)); p.a += p.va * 2 * dt; p.f += p.vf * 1.7 * dt; p.x += (p.vx + wind) * dt; p.y += p.vy * dt - ds;
      if (p.vy > 0 && p.y > was && lands(p, was)) return false;
      if (p.foam) { fg.globalAlpha = clamp(p.t * 2) * .9; fg.fillStyle = '#fff8e6'; fg.beginPath(); fg.arc(p.x, p.y, p.h * .7, 0, TAU); fg.fill(); fg.globalAlpha = 1; } else paper(fg, p, p.x, p.y, clamp(p.t * 2));
      return p.t > 0 && p.y < h + 20;
    });
  }
  let lx = 0, ly = 0, lt = 0;
  const brush = e => {
    const dt = Math.max(8, e.timeStamp - lt), dx = e.clientX - lx, dy = e.clientY - ly;
    if (dt < 200) S.gust = clamp(S.gust + dx / dt * 8, -110, 110);
    lx = e.clientX; ly = e.clientY; lt = e.timeStamp;
    for (const c of ledges) { if (!c.on) continue; const off = c.sweep(e.clientX + scrollX, e.clientY + scrollY, 13); if (off.length) { if (quiet()) c.draw(); else toss(e.clientX, e.clientY, Math.min(6, off.length), clamp(dx / dt * 260, -260, 260), clamp(dy / dt * 160 - 70, -240, 90), 60, off.map(b => b.c)); } }
  };
  addEventListener('pointermove', brush, { passive: true });
  addEventListener('pointerdown', brush, { passive: true });

  /* =======================================================
     Sounds, only ever because somebody pressed something
     ======================================================= */
  let audio = null;
  const sound = f => { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); f(audio, audio.currentTime + .005); } catch (e) {} };
  const chime = (f = 392, vol = .13, long = 2.4) => sound((a, t) => { const out = a.createGain(); out.gain.value = vol; out.connect(a.destination); for (const [m, v, d] of [[.5, .5, long], [1, 1, long * .8], [1.19, .35, long * .5], [2, .4, long * .4], [2.74, .22, .5], [5.4, .1, .22]]) { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .05); } });
  const pop = (low = 1) => sound((a, t) => { const n = a.sampleRate * .09, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 5; const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 900 * low; f.Q.value = .8; g.gain.value = .5; s.connect(f).connect(g).connect(a.destination); s.start(t); });

  /* =======================================================
     Midnight
     ======================================================= */
  const C = { on: false, real: false, end: 0, unit: 1000, n: 13 };
  const over = document.body.appendChild(el('div', 'ny-count', '<b></b><span></span>'));
  over.setAttribute('aria-hidden', 'true');
  const heard = document.body.appendChild(el('p', 'ny-sr')); heard.setAttribute('role', 'status');
  let done = +now() >= TWELVE;
  function count(end, unit, real) { if (C.on) return; Object.assign(C, { on: true, end, unit, real, n: 13 }); regrow(); $('span', over).innerHTML = '<i></i>'.repeat(12); over.className = 'ny-count on'; }
  function midnight() {
    if (!C.on) { const left = TWELVE - now(); if (!done && left < 12000) count(TWELVE - shift, 1000, true); else return; }
    const n = Math.ceil((C.end - Date.now()) / C.unit);
    if (n === C.n || n > 12) return;
    C.n = n;
    if (n > 0) {
      const b = $('b', over); b.textContent = n; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
      $$('i', over).forEach((g, i) => g.classList.toggle('gone', i >= n));
      grapes[12 - n]?.classList.add('gone');
      if (!C.real || audio) chime(294, .16, 1.8);
      return;
    }
    const real = C.real; C.on = false; if (real) done = true;
    over.className = 'ny-count on done'; $('b', over).textContent = String(YEAR); $('span', over).textContent = 'Feliz aninovo!';
    heard.textContent = real ? 'Happy New Year!' : 'Happy New Year! That was only a practice.';
    setTimeout(() => { over.className = 'ny-count'; }, 3600);
    setTimeout(regrow, 5200);
    if (real) speak();
    if (P.on) banner('Feliz 2027');
    if (still) return;
    if (held) hold(false);
    S.rain = real ? 9 : 3.5;
    const { w, h } = S;
    launch({ kind: '2027', x: w / 2, y: h * .2, quick: true }); [.14, .86, .3, .7].forEach((a, i) => setTimeout(() => launch({ x: w * a, y: h * (.2 + (i % 2) * .16), quick: true, kind: ['chrys', 'willow', 'peony', 'palm'][i] }), 160 * i));
    finale(real ? 75 : 9);
  }

  /* ---------- how long's left, under his name ---------- */
  const left = el('button', 'ny-left', '<b></b><span></span>'); left.type = 'button';
  left.addEventListener('pointerdown', e => e.stopPropagation());
  left.addEventListener('click', e => { e.stopPropagation(); chime(294, .0001, .1); if (+now() > TWELVE - 14000 && !done) return; count(Date.now() + 12 * 620 + 200, 620, false); });
  let shown = '';
  function clock() {
    const d = TWELVE - now(), two = n => String(n).padStart(2, '0');
    let a, b;
    if (d > 0) { const s = Math.ceil(d / 1000), days = Math.floor(s / 86400); a = `${days > 1 ? days + 'd ' : ''}${two(Math.floor(s / 3600) % (days > 1 ? 24 : 99))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`; b = 'until 2027. Can’t wait?'; }
    else { const n = Math.floor(-d / 864e5) + 1; a = `Day ${n}`; b = 'of 2027. See it in again?'; }
    if (a + b === shown) return;
    shown = a + b; $('b', left).textContent = a; $('span', left).textContent = b;
  }
  clock();

  /* =======================================================
     Dressing the things on the desk
     ======================================================= */
  /** A paper streamer that's landed on something. */
  const curl = (len, amp, turns, c, c2) => { let a = '', b = ''; for (let i = 0; i <= turns * 2; i++) { const y0 = i * len / (turns * 2), y1 = y0 + len / (turns * 2), s = i % 2 ? -1 : 1, q = amp * (1 - i / (turns * 2) * .3); const p = `M${20 - s * q} ${y0.toFixed(1)}C${20 - s * q} ${mix(y0, y1, .7).toFixed(1)} ${20 + s * q} ${mix(y0, y1, .3).toFixed(1)} ${20 + s * q} ${y1.toFixed(1)}`; if (i % 2) b += p; else a += p; } return `<svg viewBox="0 0 40 ${Math.ceil(len + 6)}" fill="none" stroke-linecap="round" stroke-width="7" aria-hidden="true"><path d="${b}" stroke="${c2}"/><path d="${a}" stroke="${c}"/></svg>`; };
  const HAT = `<svg class="ny-hat" viewBox="0 0 90 110" aria-hidden="true"><defs><clipPath id="nyCone"><path d="M10 94L45 16l35 78c-18 11-52 11-70 0z"/></clipPath></defs><path d="M10 94L45 16l35 78c-18 11-52 11-70 0z" fill="#ff6254"/><g clip-path="url(#nyCone)" fill="#ffd873"><path d="M-4 84l98-34v12L-4 96zM-4 60l98-34v12L-4 72zM-4 108l98-34v12L-4 120z"/></g><path d="M58 101L45 16l35 78c-6 4-14 6-22 7z" fill="#7a1420" opacity=".22"/><g fill="#fff6e2">${Array.from({ length: 10 }, (_, i) => `<ellipse cx="45" cy="6" rx="4.2" ry="11" transform="rotate(${i * 36} 45 15)"/>`).join('')}</g><circle cx="45" cy="15" r="6" fill="#f6be3e"/></svg>`;
  const ROSETTE = `<svg class="ny-rosette" viewBox="0 0 90 90" aria-hidden="true">${Array.from({ length: 16 }, (_, i) => `<path d="M45 45L38 4l7-3 7 3z" fill="${i % 2 ? '#f6be3e' : '#ffe9a0'}" transform="rotate(${i * 22.500} 45 45)"/><path d="M45 45L45 1l7 3z" fill="#7a4a06" opacity=".16" transform="rotate(${i * 22.500} 45 45)"/>`).join('')}<circle cx="45" cy="45" r="19" fill="#ff6254"/><circle cx="45" cy="45" r="15.5" fill="none" stroke="#fff6e2" stroke-width="1.4" stroke-dasharray="2.5 3"/><text x="45" y="51" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="16" fill="#fff6e2">27</text></svg>`;

  /* Twelve grapes, one for each chime. Eat them all by midnight and you're lucky all year. */
  let grapes = [], eaten = 0;
  function vine() {
    const box = el('div', 'ny-vine'), cv = box.appendChild(document.createElement('canvas')), g = sizeTo(cv, 250, 250, 2), r = seeded(5);
    cv.setAttribute('aria-hidden', 'true');
    g.lineCap = 'round';
    const ring = (q, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, d = 92 + Math.sin(a * 7 + q) * 4.5; g.lineTo(125 + Math.cos(a) * d, 125 + Math.sin(a) * d); } g.closePath(); g.stroke(); };
    ring(0, 7, '#4a2c18'); ring(0, 4, '#8a5a34'); ring(2.4, 5, '#5b371f'); ring(2.4, 2.4, '#a8744a');
    const leaf = (x, y, a, s, c) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.shadowColor = 'rgba(4,14,20,.45)'; g.shadowBlur = 5; g.shadowOffsetY = 3; g.fillStyle = c; g.fill(new Path2D('M0 2C-9 4-15 0-15-8c-6-2-6-8-2-12 0-7 6-9 9-6 1-7 6-9 8-11 2 2 7 4 8 11 3-3 9-1 9 6 4 4 4 10-2 12 0 8-6 12-15 10z')); g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(230,255,200,.5)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(0, 1); g.lineTo(0, -30); g.moveTo(0, -6); g.lineTo(-12, -15); g.moveTo(0, -6); g.lineTo(12, -15); g.stroke(); g.restore(); };
    for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * TAU + (r() - .5) * .12, d = 96 + r() * 7; leaf(125 + Math.cos(a) * d, 125 + Math.sin(a) * d, a + Math.PI / 2 + (r() - .5) * .9, .66 + r() * .22, ['#2f7d4a', '#3f9558', '#58a85c', '#26693f'][i % 4]); }
    for (let i = 0; i < 6; i++) { const a = r() * TAU, x = 125 + Math.cos(a) * 104, y = 125 + Math.sin(a) * 104; g.strokeStyle = '#7fb765'; g.lineWidth = 1.5; g.beginPath(); for (let q = 0; q < 26; q++) { const b = q * .42; g.lineTo(x + Math.cos(b + a) * (9 - q * .3) + Math.cos(a) * q * .5, y + Math.sin(b + a) * (9 - q * .3) + Math.sin(a) * q * .5); } g.stroke(); }
    grapes = Array.from({ length: 12 }, (_, i) => {
      const n = el('button', 'ny-grape'), a = i / 12 * TAU; n.type = 'button'; n.tabIndex = -1; n.setAttribute('aria-hidden', 'true');
      n.style.cssText = `left:${125 + Math.sin(a) * 92}px;top:${125 - Math.cos(a) * 92}px`;
      n.addEventListener('pointerdown', e => e.stopPropagation());
      n.addEventListener('click', e => {
        e.stopPropagation();
        if (n.classList.contains('gone') || C.on) return;
        n.classList.add('gone'); eaten++;
        chime(392 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19][eaten - 1] / 12), .12, 1.5);
        const b = n.getBoundingClientRect(); launch({ x: b.left + b.width / 2 + rnd(-160, 160), y: Math.max(70, b.top + rnd(-40, 120)), quick: true });
        if (eaten < 12) return;
        heard.textContent = 'All twelve. That’s your luck sorted.'; launch({ kind: '2027', quick: true }); finale(8); S.rain = still ? 0 : 3; setTimeout(regrow, 7000);
      });
      return box.appendChild(n);
    });
    return box;
  }
  function regrow() { eaten = 0; grapes.forEach(g => g.classList.remove('gone')); }

  const live = [];                              // bits of the page whose words change at midnight
  function speak() { say = WORDS[phase()]; live.forEach(f => f()); }
  function dress() {
    // Keeps Sam's feet on the harbour: he walks round stickers, and this one is everything that isn't it.
    const no = el('div', 'sticker link-sticker ny-nogo'); no.setAttribute('aria-hidden', 'true'); stage.appendChild(no);
    $('.signature').appendChild(left);
    $('.analog-clock')?.prepend(vine());
    $('.device .card')?.insertAdjacentHTML('beforeend', HAT);
    const add = (s, cls, html) => { const h = $(s); if (h) { const n = el('span', 'ny-curl ' + cls, html); n.setAttribute('aria-hidden', 'true'); h.appendChild(n); } };
    $('.board .kraft')?.insertAdjacentHTML('beforeend', ROSETTE);
    add('.board .kraft', 'c1', curl(120, 9, 5, '#26b8ac', '#157a72')); add('.term .win', 'c2', curl(96, 8, 4, '#ff6254', '#b23329')); add('.vinyl .card', 'c3', curl(84, 7, 4, '#f6be3e', '#a8741a'));
    add('.finder', 'c4', curl(150, 11, 5, '#ff6254', '#b23329')); add('.finder', 'c5', curl(118, 9, 5, '#26b8ac', '#157a72'));
    const wink = $('#walkerWink'); if (wink) wink.src = 'newyear/wink.webp';
    COLORS.splice(0, COLORS.length, ...PAPER.slice(0, 5));
    // The words. The page puts its own back now and then, so keep an eye on them.
    const swap = (node, words) => {
      if (!node) return;
      let mine = null;
      const f = () => { const w = words[node.textContent] || (mine && node.textContent === mine.text && mine.f); if (!w) return; const text = typeof w === 'function' ? w() : w; if (typeof w === 'function') mine = { text, f: w }; if (text !== node.textContent) node.textContent = text; };
      f(); live.push(f); new MutationObserver(f).observe(node, { childList: true, characterData: true, subtree: true });
    };
    const dear = () => say.dear;
    swap($('#ideaEyebrow'), { 'Got an idea? Tell me — I\'ll build it.': dear, 'Got an idea? Tell me — I’ll build it.': dear });
    swap($('#walkerLine'), { 'Hey, I’m Sam. What brings you here?': () => say.hello, 'Got an idea? Pop it in here.': 'Got a resolution? Pop it in here.', 'This way.': 'This way. Mind the balloons.' });
    const term = $('.term .body');
    if (term) for (const n of term.childNodes) if (n.nodeType === 3 && n.data.includes('ls interests/')) n.data = n.data.replace('interests/', 'resolutions/');
    const p = $('.work-head p');
    if (p) p.textContent = isTouch ? 'Client sites, concepts and new builds, all held up by balloons. Tap a photo to see it bigger. You’re allowed to pop the balloons.' : 'Client sites, concepts and new builds, all held up by balloons. Hover over a photo to watch it scroll. You’re allowed to pop the balloons.';
    const greet = el('p', 'ny-greet'), under = el('p');
    $('footer').prepend(greet, under);
    const f = () => { greet.textContent = say.greet; under.textContent = say.under; }; f(); live.push(f);
    for (const n of $('footer .made').childNodes) if (n.nodeType === 3 && n.data.includes('Shipped on Vercel')) n.data = ' Shipped with a bang, hosted on Vercel ';
    const icon = $('link[rel="icon"]');
    if (icon) icon.href = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#0b2040"/>${Array.from({ length: 12 }, (_, i) => `<path d="M16 9V${i % 2 ? 4 : 2}" stroke="${['#f6be3e', '#ff6254', '#26b8ac'][i % 3]}" stroke-width="2.2" stroke-linecap="round" transform="rotate(${i * 30} 16 16)"/>`).join('')}<circle cx="16" cy="16" r="3" fill="#fff6e2"/></svg>`);
  }

  /* =======================================================
     Sam's sparkler
     ======================================================= */
  const TIPS = [[188, 178], [190, 175], [190, 171], [190, 171], [190, 171], [190, 175], [198, 186], [198, 186], null, null, [198, 200], null, [36, 58], [204, 60]];
  const fizz = [];
  function sparkler(host, cell, k) {
    const cv = host.appendChild(el('canvas', 'ny-fizz')), g = sizeTo(cv, 90, 90, dpr(2));
    fizz.push(() => {
      const t = TIPS[cell()];
      cv.style.visibility = t ? '' : 'hidden'; if (!t) return;
      cv.style.left = t[0] * k() - 45 + 'px'; cv.style.top = t[1] * k() - 45 + 'px';
      g.clearRect(0, 0, 90, 90); g.globalCompositeOperation = 'lighter';
      g.globalAlpha = .55 + Math.random() * .25; g.drawImage(halo('#ffc34d'), 5, 5, 80, 80); g.globalAlpha = 1;
      g.lineCap = 'round';
      for (let i = 0; i < 17; i++) { const a = Math.random() * TAU, d = 5 + Math.random() ** 1.6 * 27, q = Math.random() * .6; g.strokeStyle = pick(['#fff6da', '#ffd873', '#ffb04a']); g.lineWidth = .8 + Math.random() * .9; g.beginPath(); g.moveTo(45 + Math.cos(a) * d * q, 45 + Math.sin(a) * d * q); g.lineTo(45 + Math.cos(a) * d, 45 + Math.sin(a) * d); g.stroke(); if (Math.random() < .3) { g.fillStyle = '#fff'; g.fillRect(45 + Math.cos(a) * d - 1, 45 + Math.sin(a) * d - 1, 2, 2); } }
      g.fillStyle = '#fff'; g.beginPath(); g.arc(45, 45, 2.6, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
    });
  }
  const frame = $('#walkerFrame');
  if (frame) sparkler($('#walkerBody'), () => clamp(Math.round(-parseFloat(frame.style.backgroundPosition || '-770') / 77), 0, 13), () => .35);
  /* On a phone there's no room for him to wander, so he stands on the harbour and waves. */
  const sam = el('button', 'ny-sam', '<span></span><em class="ny-says"></em>'); sam.type = 'button'; sam.setAttribute('aria-label', 'Sam, in 2027 glasses. Tap to say hello');
  hero.appendChild(sam);
  let pose = 10, posed = 0;
  const stand = n => { pose = n; sam.style.setProperty('--n', n); };
  stand(12);
  sparkler(sam, () => pose, () => sam.offsetWidth / 220);
  const HI = ['Do they suit me?', 'Mind the sparkler.', 'Best seat in the house.', 'I can’t see much in these.'];
  let hi = 0;
  sam.addEventListener('click', () => { const b = $('.ny-says', sam); b.textContent = HI[hi++ % HI.length]; b.classList.add('on'); stand(13); if (!still) { sam.classList.remove('hop'); void sam.offsetWidth; sam.classList.add('hop'); launch({ x: S.w * rnd(.15, .85), y: S.h * rnd(.12, .3), quick: true, kind: pick(['heart', 'star', 'paw', 'chrys']) }); } clearTimeout(posed); posed = setTimeout(() => { b.classList.remove('on'); stand(12); }, 2600); });

  /* =======================================================
     A gull, who wasn't invited
     ======================================================= */
  const gull = el('div', 'ny-gull', `<svg viewBox="0 0 48 44" aria-hidden="true"><g class="legs" stroke="#f0a02c" stroke-width="1.7" stroke-linecap="round"><path d="M21 35l-1 6M26 35l1 6M17.5 41.500h4M25 41.500h4"/></g>
    <path d="M4 27L-4 25l3 5 8 2z" fill="#26313f"/><path d="M5 26c4-8 13-12 21-12 2-7 13-8 15-1 2 11-6 23-19 23C13 36 7 32 5 26z" fill="#fbfaf5"/><path d="M8 33c6 4 16 4 22-1-6 1-14 0-19-4z" fill="#d3dbe2"/>
    <path class="w1" d="M3 26c5-7 16-9 23-4 0 6-7 9-14 8-4 0-7-2-9-4z" fill="#9fb0c0"/><path class="w1" d="M3 26c2 2 5 4 9 4l-3-5z" fill="#26313f"/><path class="w2" d="M12 24C6 12 0 0 6-10c9 7 17 20 18 34z" fill="#9fb0c0"/>
    <path d="M41 12l8 2.5-8 3z" fill="#f6b13c"/><circle cx="37" cy="11.5" r="1.7" fill="#1a1210"/><circle cx="37.6" cy="10.9" r=".550" fill="#fff"/><path d="M28 9L32-7l9 13c-4 2-9 3-13 3z" fill="#26b8ac"/><path d="M30 2l7-1.5M29 6.5l10-2" stroke="#fff6e2" stroke-width="1.7"/><circle cx="32" cy="-7.5" r="3" fill="#ff6254"/></svg>`);
  gull.setAttribute('aria-hidden', 'true'); stage.appendChild(gull);
  const G = { wait: 2.5, t: 1, T: 1, face: 1, lift: 0, hop: 0 };
  const perches = () => (small.matches ? [['#ideaInput', .84], ['#ideaInput', .2]] : [['.term .win', .3], ['.term .win', .8], ['.device .card', .74], ['.board .kraft', .5], ['.vinyl .card', .3], ['.cta-form', .9]]).map(([s, f]) => { const n = $(s); if (!n || !n.offsetParent) return null; const b = n.getBoundingClientRect(), h = hero.getBoundingClientRect(); return { n, f, x: b.left - h.left + b.width * f, y: b.top - h.top + 1 }; }).filter(Boolean);
  const same = p => perches().find(q => q.n === p.n && q.f === p.f);
  function bird(dt) {
    if (scrollY > H.h) return;
    if (G.t < 1) {
      G.t = Math.min(1, G.t + dt / G.T);
      const p = same(G.goal); if (p) G.to = [p.x, p.y];
      const e = smooth(0, 1, G.t); G.pos = [mix(G.from[0], G.to[0], e), mix(G.from[1], G.to[1], e) - Math.sin(e * Math.PI) * G.lift];
      if (G.t === 1) { gull.classList.remove('fly'); G.wait = rnd(6, 14); G.perch = G.goal; const c = ledges.find(q => q.host === G.goal.n); if (c && c.on) { const off = c.sweep(G.to[0], G.to[1] + H.top, 14); toss(G.to[0], G.to[1] + H.top - scrollY, Math.min(8, off.length), 0, -90, 70); } }
    } else {
      G.wait -= dt; if (G.perch) { const p = same(G.perch); if (p) G.pos = [p.x, p.y]; else G.wait = 0; }
      G.hop -= dt; if (G.hop < -1.6 - Math.random() * 4) { G.hop = .24; if (Math.random() < .5) G.face *= -1; }
      if (G.wait <= 0) go();
    }
    if (G.pos) gull.style.transform = `translate(${G.pos[0].toFixed(1)}px,${(G.pos[1] - (G.hop > 0 ? Math.sin(G.hop / .24 * Math.PI) * 5 : 0)).toFixed(1)}px) scaleX(${G.face})`;
  }
  function go() {
    const all = perches().filter(p => !G.perch || p.n !== G.perch.n || p.f !== G.perch.f);
    gull.style.visibility = all.length || perches().length ? '' : 'hidden';
    if (!all.length) { G.wait = 3; return; }
    G.goal = pick(all); G.from = G.pos || [H.w + 50, H.h * .2]; G.to = [G.goal.x, G.goal.y];
    const d = Math.hypot(G.to[0] - G.from[0], G.to[1] - G.from[1]); G.T = .6 + d / 430; G.lift = 34 + d * .14; G.t = 0; G.face = G.to[0] >= G.from[0] ? 1 : -1; gull.classList.add('fly');
  }
  addEventListener('pointermove', e => { if (G.t < 1 || !G.pos || quiet()) return; const h = hero.getBoundingClientRect(); if (Math.hypot(e.clientX - h.left - G.pos[0], e.clientY - h.top - G.pos[1] + 16) < 60) go(); }, { passive: true });

  /* =======================================================
     The work, tied to balloons, floating off towards the first morning of the year
     ======================================================= */
  const play = $('#play'), air = el('div', 'ny-air', `<canvas class="ny-ground" aria-hidden="true"></canvas><div class="ny-2027" aria-hidden="true">${[1, 2, 3, 4].map(n => `<img src="newyear/balloon-${n}.webp" alt="" draggable="false" style="--i:${n}">`).join('')}</div><div class="ny-rows"></div><div class="ny-under"></div>`);
  const rowsEl = $('.ny-rows', air), under = $('.ny-under', air), groundCv = $('.ny-ground', air);

  /** Foil, rubber, or see-through with paper in it. */
  function balloonArt([hi, mid, lo, rim], kind) {
    const { c, g } = sheet(120, 156, 2), body = new Path2D('M60 6C92 6 113 32 113 62c0 34-29 62-48 74h-10C36 124 7 96 7 62 7 32 28 6 60 6z');
    const f = g.createRadialGradient(42, 36, 4, 60, 66, 78); f.addColorStop(0, hi); f.addColorStop(.42, mid); f.addColorStop(.86, lo); f.addColorStop(1, rim);
    if (kind === 'clear') {
      const q = g.createRadialGradient(60, 62, 20, 60, 64, 66); q.addColorStop(0, 'rgba(232,244,255,.1)'); q.addColorStop(.75, 'rgba(226,240,255,.24)'); q.addColorStop(1, 'rgba(255,255,255,.72)'); g.fillStyle = q; g.fill(body);
      g.save(); g.clip(body); const r = seeded(4); for (let i = 0; i < 54; i++) { const y = 30 + r() ** .55 * 98; g.save(); g.translate(60 + (r() - .5) * 96, y); g.rotate(r() * TAU); g.fillStyle = PAPER[i % 5]; g.fillRect(-4, -2.3, 8, 4.6); g.restore(); } g.restore();
    } else { g.fillStyle = f; g.fill(body); }
    g.save(); g.clip(body);
    if (kind === 'foil') { for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; g.strokeStyle = i % 2 ? 'rgba(255,250,220,.5)' : 'rgba(90,50,0,.2)'; g.lineWidth = 2; g.beginPath(); g.moveTo(60 + Math.cos(a) * 56, 64 + Math.sin(a) * 62); g.lineTo(60 + Math.cos(a) * 43, 64 + Math.sin(a) * 48); g.stroke(); } const q = g.createLinearGradient(20, 90, 100, 116); q.addColorStop(0, 'rgba(255,240,190,0)'); q.addColorStop(.5, 'rgba(255,240,190,.55)'); q.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = q; g.fillRect(0, 84, 120, 22); }
    const b = g.createRadialGradient(84, 118, 4, 78, 96, 52); b.addColorStop(0, 'rgba(255,214,170,.5)'); b.addColorStop(1, 'rgba(255,214,170,0)'); g.fillStyle = b; g.fillRect(20, 50, 100, 90);
    g.fillStyle = 'rgba(255,255,255,.78)'; g.beginPath(); g.ellipse(36, 34, 8, 15, .62, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(24, 56, 3, 7, .2, 0, TAU); g.fill();
    g.restore();
    g.fillStyle = kind === 'clear' ? '#dfe9f2' : lo; g.beginPath(); g.moveTo(54, 134); g.lineTo(66, 134); g.lineTo(70, 146); g.quadraticCurveTo(60, 150, 50, 146); g.closePath(); g.fill();
    return c.toDataURL('image/png');
  }
  const AIR = [balloonArt(['#fff6cf', '#f3c257', '#b9801f', '#7d500d'], 'foil'), balloonArt(['#ffc3b5', '#ff6254', '#d23c33', '#94211d']), balloonArt(['#b8fff4', '#2cc0b3', '#148078', '#0a4f4b']), balloonArt(['#ffffff', '#fbf0dd', '#dcc6a8', '#a98f70']), balloonArt(['#fff', '#fff', '#fff', '#fff'], 'clear')];
  // Four to a photo: where each one floats, how big, and which.
  const BUNCH = [[-43, -112, 62], [40, -120, 66], [-4, -152, 70], [2, -92, 58]];
  const MIXES = [[1, 3, 0, 4], [2, 0, 4, 3], [0, 4, 1, 2], [3, 1, 2, 0], [4, 2, 3, 1]];
  function bunch(card, i) {
    const box = el('div', 'ny-bunch'), set = MIXES[i % 5]; let gone = 0;
    const line = ([x, y, s]) => `<path d="M60 170Q${60 + x * .35} ${170 + (y + s * .6) * .5} ${60 + x} ${170 + y + s * .62}"/>`;
    box.innerHTML = `<svg viewBox="0 0 120 176" aria-hidden="true"><g fill="none" stroke="rgba(255,248,226,.85)" stroke-width="1.1">${BUNCH.map(line).join('')}</g><path d="M60 172c-9-9-19-7-17-1 1 5 11 5 17 1zM60 172c9-9 19-7 17-1-1 5-11 5-17 1z" fill="#ffd873" stroke="#a8741a" stroke-width=".800"/></svg>`;
    const lines = $$('g path', box);
    BUNCH.forEach(([x, y, s], j) => {
      const n = el('button', 'ny-balloon'); n.type = 'button'; n.tabIndex = -1; n.setAttribute('aria-hidden', 'true');
      n.style.cssText = `left:${x}px;top:${y}px;width:${s}px;background-image:url(${AIR[set[j]]});--t:${(3.4 + (i * 7 + j * 3) % 5 * .5).toFixed(1)}s;--d:-${((i * 1.7 + j) % 4).toFixed(1)}s`;
      n.addEventListener('click', e => {
        e.stopPropagation(); if (n.classList.contains('pop')) return;
        const b = n.getBoundingClientRect(); n.classList.add('pop'); lines[j].style.opacity = 0; gone++; pop(1.2 + Math.random() * .8);
        toss(b.left + b.width / 2, b.top + b.height * .42, 22, 0, -60, 260); card.style.setProperty('--sink', gone * 9 + 'px');
        setTimeout(() => { n.classList.remove('pop'); lines[j].style.opacity = ''; gone--; card.style.setProperty('--sink', gone * 9 + 'px'); }, 5200 + Math.random() * 1500);
      });
      box.appendChild(n);
    });
    card.appendChild(box);
  }

  const ORDER = ['Elle Vie', 'Ostara East', 'Routes2Change', 'Recipy', 'TORC', 'Wrangle & Bloom', 'Faye Ranch', 'Gijs (concept)', 'James (concept)', 'Yoyogi (concept)'];
  const all = $$('#siteGallery .polaroid:not(.yours)');
  const rank = c => { const i = ORDER.indexOf($('.nm', c).textContent); return i < 0 ? 99 : i; };
  const photos = all.map((c, i) => [c, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(p => p[0]);
  const yours = $('#siteGallery .polaroid.yours');
  photos.forEach(bunch);
  let shape = '';
  function tie() {
    const w = root.clientWidth, want = w > 959 ? '343' : w > 640 ? '23' : '1';
    if (want === shape) return;
    shape = want; rowsEl.replaceChildren();
    for (let i = 0, y = 0; i < photos.length; y++) {
      const n = +want[y % want.length], row = el('div', 'ny-row');
      for (let x = 0; x < n && i < photos.length; x++, i++) {
        const c = photos[i];
        c.style.setProperty('--drop', (want === '1' ? 0 : [46, 0, 62, 18, 54, 8, 36][(i * 3 + y) % 7]) + 'px'); c.style.setProperty('--side', want === '1' ? (i % 2 ? '30px' : '-30px') : '0px');
        c.style.setProperty('--rot', [-2.2, 1.6, -1.2, 2.4, -1.8, 1.2, 2][i % 7] + 'deg'); c.style.setProperty('--bt', (5.4 + (i * 5) % 7 * .5).toFixed(1) + 's'); c.style.setProperty('--bd', `-${((i * 2.3) % 6).toFixed(1)}s`);
        row.appendChild(c);
      }
      rowsEl.appendChild(row);
    }
  }

  /* ---------- the ground, and the sun coming up over it ---------- */
  function paintDawn() {
    const w = root.clientWidth, h = air.offsetHeight, phone = w <= 640, tall = Math.round(phone ? 760 : 640), g = sizeTo(groundCv, w, tall, dpr(phone ? 2 : 1.5)), r = seeded(44);
    const deck = tall - (phone ? 330 : 128), sea = deck - (phone ? 84 : 96), s = clamp(w / 1300, .7, 1.1), cx = w / 2, R = Math.min(w * (phone ? .34 : .17), 230);
    glow(g, cx, sea, Math.min(R * 2.6, sea - 2), '255,226,160', .75);
    g.save(); g.beginPath(); g.rect(0, 0, w, sea); g.clip(); const f = g.createLinearGradient(0, sea - R, 0, sea); f.addColorStop(0, '#fff6d6'); f.addColorStop(.6, '#ffdf9a'); f.addColorStop(1, '#ffb673'); g.fillStyle = f; g.beginPath(); g.arc(cx, sea + R * .12, R, 0, TAU); g.fill(); g.restore();
    const q = g.createLinearGradient(0, sea, 0, deck); q.addColorStop(0, '#ffd29a'); q.addColorStop(.25, '#e9a98c'); q.addColorStop(1, '#6f93a8'); g.fillStyle = q; g.fillRect(0, sea, w, deck - sea + 2);
    for (let i = 0; i < w * .5; i++) { const y = mix(sea + 2, deck, r()), k = (y - sea) / (deck - sea), near = Math.abs(r() + r() - 1) * (R * .7 + k * R * 1.2), sun = r() < .45; g.fillStyle = sun ? `rgba(255,240,196,${.3 + r() * .5})` : r() < .5 ? 'rgba(255,220,186,.22)' : 'rgba(70,104,130,.2)'; g.fillRect(sun ? cx + (r() < .5 ? -1 : 1) * near : r() * w, y, (10 + r() * 34) * (.4 + k), 1 + k * 1.2); }
    const gap = phone ? [w * .24, w * .78] : [w * .3, w * .71];
    port(g, w, sea, s * 1.05, r, DAWN, gap);
    church(g, w * .11, sea - 26 * s, 1.05 * s, DAWN); if (!phone) horreo(g, w * .9, sea - 38 * s, .95 * s, DAWN);
    poly(g, [[gap[1] - 14 * s, sea + 3], [gap[1] - 4 * s, sea - 7 * s], [gap[1] + 46 * s, sea - 9 * s], [gap[1] + 80 * s, sea + 3]], DAWN.near); lighthouse(g, gap[1] + 18 * s, sea - 7 * s, .95 * s, DAWN);
    boat(g, w * (phone ? .15 : .24), mix(sea, deck, .6), (phone ? .8 : 1.05) * s, '#d2503f', false); boat(g, w * (phone ? .87 : .78), mix(sea, deck, .5), (phone ? .7 : .95) * s, '#1f8f88', false);
    quay(g, w, deck, tall, w * .5, deck - 150, r, ['#dccab8', '#e8dac9', '#efe4d6'], phone ? 70 : 170);
    const end = g.createLinearGradient(0, tall - 60, 0, tall); end.addColorStop(0, 'rgba(239,228,214,0)'); end.addColorStop(1, '#efe4d6'); g.fillStyle = end; g.fillRect(0, tall - 60, w, 60);
    // The sky's the page's own background, and has to know where the horizon ended up.
    const base = air.getBoundingClientRect().bottom + scrollY, hz = base - tall + sea, start = air.getBoundingClientRect().top + scrollY, px = v => Math.round(v) + 'px';
    document.body.style.backgroundImage = `linear-gradient(#07142b 0,#0f2b4a ${px(H.h)},#0f2a4a ${px(start)},#1b4468 ${px(mix(start, hz, .5))},#3f6d8c ${px(Math.max(mix(start, hz, .6), hz - 720))},#8b9bb0 ${px(hz - 420)},#d6a59c ${px(hz - 230)},#f7c795 ${px(hz - 90)},#ffe3b0 ${px(hz)},#efe4d6 ${px(hz + 60)})`;
  }

  /* ---------- on the harbour wall ---------- */
  function furnish() {
    const l = el('div', 'ny-side l'), r = el('div', 'ny-side r');
    const talk = host => { const b = el('span', 'ny-says'); b.setAttribute('aria-hidden', 'true'); host.appendChild(b); let off = 0; return txt => { $$('.ny-says.on').forEach(o => o !== b && o.classList.remove('on')); b.textContent = txt; heard.textContent = txt; b.classList.add('on'); clearTimeout(off); off = setTimeout(() => b.classList.remove('on'), 3000); }; };
    const dog = (file, cls, name, lines) => { const n = el('button', 'ny-dog ' + cls, `<img src="newyear/${file}.webp" alt="" loading="lazy" draggable="false">`); n.type = 'button'; n.setAttribute('aria-label', name); const tell = talk(n); let i = 0; n.addEventListener('click', () => { tell(lines[i++ % lines.length]); if (still) return; n.classList.remove('hop'); void n.offsetWidth; n.classList.add('hop'); }); return n; };
    const cava = el('button', 'ny-cava', `<svg viewBox="0 0 120 170" aria-hidden="true"><g class="flutes" stroke="#fffdf4" stroke-width="1.8" fill="rgba(255,255,255,.26)">${[84, 106].map(x => `<path d="M${x - 8} 96h16l-3 34c-1 7-9 7-10 0z"/><path d="M${x - 6.800} 108h13.6l-2 22c-1 6-8.5 6-9.5 0z" fill="#ffd36e" stroke="none"/><path d="M${x} 136v24M${x - 8} 162h16" fill="none"/>`).join('')}</g><path d="M24 164V84c0-14 11-16 11-32V26h14v26c0 16 11 18 11 32v80c0 3-2 4-4 4H28c-2 0-4-1-4-4z" fill="#174a35"/><path d="M29 160V86c0-10 6-14 9-24" stroke="#5fae84" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/><path d="M34 26h16v24c0 5 2 9 4 13H30c2-4 4-8 4-13z" fill="#f0bd45"/><path d="M44 26h6v24c0 5 2 9 4 13H45z" fill="#b9801f" opacity=".6"/><rect x="24" y="104" width="36" height="38" fill="#fff6e2"/><path d="M24 109h36M24 137h36" stroke="#f0bd45" stroke-width="1.6"/><text x="42" y="127" text-anchor="middle" font-family="Georgia,serif" font-size="11.5" font-weight="700" fill="#7a2a20">CAVA</text><g class="cork"><path d="M35 26v-9c-4-2-4-10 7-10s11 8 7 10v9z" fill="#d8b17c" stroke="#8a5f30" stroke-width="1.2"/></g></svg>`);
    cava.type = 'button'; cava.setAttribute('aria-label', 'Open the cava');
    const cheers = talk(cava), TOAST = ['¡Salud!', 'Mind the ceiling.', 'That’s the good glasses, too.']; let c = 0;
    cava.addEventListener('click', () => { if (cava.classList.contains('open')) return; cava.classList.add('open'); pop(.45); cheers(TOAST[c++ % 3]); const b = cava.getBoundingClientRect(), x = b.left + b.width * .35, y = b.top + b.height * .14; if (!still) for (let i = 0; i < 70; i++) { const p = piece(true, false); Object.assign(p, { foam: true, x: x + rnd(-3, 3), y, vx: rnd(-90, 90), vy: rnd(-520, -160), t: rnd(.5, 1.2), h: rnd(2, 5.5) }); S.fly.push(p); } setTimeout(() => cava.classList.remove('open'), 4200); });
    const popper = el('button', 'ny-popper', `<svg viewBox="0 0 100 110" aria-hidden="true"><path d="M8 104L34 36l34 34z" fill="#ff6254"/><path d="M8 104l9-24 15 15zM24 61l5-13 27 27-13 5z" fill="#ffd873"/><path d="M8 104l46-20 14-14-9-9z" fill="#7a1420" opacity=".2"/><ellipse cx="51" cy="53" rx="25" ry="9" transform="rotate(45 51 53)" fill="#8f2b26"/><ellipse cx="51" cy="53" rx="20" ry="6" transform="rotate(45 51 53)" fill="#4e1512"/><g fill="none" stroke-width="4" stroke-linecap="round"><path d="M56 44c4-14 18-8 16-22" stroke="#26b8ac"/><path d="M62 52c14-2 10-16 26-12" stroke="#f6be3e"/><path d="M50 38c-4-12 6-14 2-26" stroke="#ff9fb2"/></g><g><circle cx="86" cy="22" r="3.5" fill="#ff6254"/><circle cx="66" cy="8" r="3" fill="#f6be3e"/><rect x="80" y="54" width="7" height="4" transform="rotate(30 80 54)" fill="#26b8ac"/></g></svg>`);
    popper.type = 'button'; popper.setAttribute('aria-label', 'Pull the party popper');
    const bang = talk(popper), BANG = ['Bang.', 'I’ll sweep up. In February.', 'There’s always one more.']; let k = 0;
    popper.addEventListener('click', () => { const b = popper.getBoundingClientRect(); pop(.8); toss(b.left + b.width * .55, b.top + b.height * .4, 90, rnd(80, 200), -620, 230); bang(BANG[k++ % 3]); if (still) return; popper.classList.remove('kick'); void popper.offsetWidth; popper.classList.add('kick'); });
    const box = el('div', 'ny-box', '<button type="button"><span>Twelve chimes, twelve grapes</span><b>Practise midnight</b></button>');
    $('button', box).addEventListener('click', () => { chime(294, .0001, .1); if (!C.on) count(Date.now() + 12 * 620 + 200, 620, false); });
    l.append(cava, dog('dachshund', 'low', 'The dachshund', ['These ones are silent. I checked.', 'Is it morning yet?', 'I stayed up. Mostly.']), dog('cavapoo', 'big', 'The cavapoo', ['Best. Night. Ever.', 'Grapes are bad for dogs. I’ll have ham.', 'Again! Again!']));
    r.append(popper, box);
    if (yours) {
      $('.yours-tag', yours).textContent = 'You’re invited';
      const sub = $('.yours-sub', yours), input = $('input', yours), words = () => { sub.textContent = input.value.trim() ? 'next one up in 2027' : 'could be up here in 2027'; };
      words(); input.addEventListener('input', words); under.append(l, yours, r);
    } else under.append(l, r);
  }

  /* =======================================================
     Putting it all up
     ======================================================= */
  dress(); furnish(); play.appendChild(air); tie();
  const ctl = el('button', 'ny-ctl', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M12 8V3M12 21v-5M8 12H3M21 12h-5M9.2 9.2L5.6 5.6M18.4 18.4l-3.6-3.6M14.8 9.2l3.6-3.6M5.6 18.4l3.6-3.6"/></svg><span></span>');
  ctl.type = 'button';
  function hold(v) { held = v; try { localStorage.setItem('nyHold', v ? '1' : '0'); } catch (e) {} root.classList.toggle('ny-hold', v); $('span', ctl).textContent = v ? 'Light the fuse' : 'Stop the fireworks'; if (v) for (const k of ['up', 'bursts', 'smoke', 'fly']) S[k] = []; if (v && S.fx) [S.fx, S.cg, S.fg].forEach(g => g.clearRect(0, 0, S.w, S.h)); }
  hold(held);
  if (!still) document.body.appendChild(ctl);
  ctl.addEventListener('click', e => { e.stopPropagation(); hold(!held); if (!held) S.next = .1; });

  const finder = $('#finder'), fringe = finder.appendChild(el('canvas', 'ny-fringe'));
  /** A gold foil curtain along the bottom of the window. */
  function trim() {
    const w = finder.offsetWidth, g = sizeTo(fringe, w, 64, dpr(2)), r = seeded(21);
    fringe.style.left = '-1px'; fringe.style.top = finder.offsetHeight - 3 + 'px';
    for (const deep of [0, 1]) for (let x = 7; x < w - 8; x += 3.6) { const l = (deep ? 34 : 42) + r() * 16, k = r(), sw = (r() - .5) * 5; const f = g.createLinearGradient(0, 0, 0, l); f.addColorStop(0, '#9a6a18'); f.addColorStop(.25 + k * .3, k > .6 ? '#fff0b4' : '#e9b445'); f.addColorStop(.7, deep ? '#c98f2a' : '#a8741a'); f.addColorStop(1, k > .4 ? '#ffdf8a' : '#b9801f'); g.strokeStyle = f; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + sw, l * .5, x + sw * .6, l); g.stroke(); }
    g.fillStyle = '#f0bd45'; g.fillRect(6, 0, w - 12, 3.5);
  }

  let ready = false;
  function lay() {
    tie(); paintHero(); hang(); trim();
    sam.style.top = H.crest + (H.h - H.crest) * .8 - sam.offsetHeight + 'px';
    paintDawn();
    ledges.forEach(c => c.fit());
    if (window.ScrollTrigger) ScrollTrigger.refresh();
    root.classList.toggle('ny-down', H.low || scrollY > H.h - 70);
    if (quiet()) ledges.forEach(c => c.on && c.draw());
    ready = true;
  }
  const pen = getComputedStyle($('.signature .name'));
  document.fonts.addEventListener('loadingdone', () => { if (ready) lay(); });
  Promise.race([document.fonts.load(`${pen.fontWeight} ${pen.fontSize} ${pen.fontFamily}`).then(() => document.fonts.ready), new Promise(go => setTimeout(go, 2500))]).catch(() => {}).then(() => {
    ledge('.board .kraft', { r: 6 }); ledge('.device .card', { r: 18, fill: .8 }); ledge('.vinyl .card', { r: 18 }); ledge('.term .win', { r: 11 }); ledge('.cta-form', { r: 26, fill: .5, max: 4 });
    ledge('.sticky', { r: 1 }); ledge('.bug', { r: 1, fill: .6 }); ledge('.finder', { r: 12, fill: 1.3 });
    photos.forEach(n => new Ledge(n, { r: 2, fill: .8 })); if (yours) new Ledge(yours, { r: 5, fill: .7 });
    // On a phone the idea form is a plain stack, so there's nothing there for paper to sit on.
    const bar = ledges.find(c => c.host.matches('.cta-form')), fit = bar.fit.bind(bar);
    bar.fit = () => { bar.cv.style.display = small.matches ? 'none' : ''; if (small.matches) bar.on = false; else fit(); };
    new ResizeObserver(() => { if (ready) bar.fit(); }).observe(bar.host);
    sizeFx(); lay();
    if (still) { const p = perches()[0]; if (p) gull.style.transform = `translate(${p.x}px,${p.y}px)`; fizz.forEach(f => f()); }

    // Nothing sways while it's off the screen.
    const seen = (n, cls) => new IntersectionObserver(([e]) => root.classList.toggle(cls, !e.isIntersecting), { rootMargin: '120px 0px' }).observe(n);
    seen(hero, 'ny-far-hero'); seen(air, 'ny-far-air');
    let last = performance.now(), look = 0, lit = 0, slow = 0, frames = 0;
    const loop = ms => {
      requestAnimationFrame(loop);
      const dt = Math.min(.05, (ms - last) / 1000), t = ms / 1000; last = ms;
      root.classList.toggle('ny-down', H.low || scrollY > H.h - 70);
      // A machine that's struggling gets fewer sparks, once.
      if (S.sharp === 1 && document.hasFocus() && ++frames > 90) { slow = slow * .97 + dt * .03; if (frames > 260 && slow > .034) { S.sharp = .72; sizeFx(); } }
      midnight();
      const near = scrollY < H.h;
      if (near) { clock(); dial(); }
      look -= dt; if (look < 0) { look = .4; ledges.forEach(c => { c.place(); if (!held && c.on && c.bits.length < c.want * .7 && Math.random() < .5) c.land(Math.random() * c.w); }); }
      for (const c of ledges) if (c.host.closest('.sticker.dragging')) { c.place(); const v = Math.hypot(c.dx, c.dy); if (v > 5) { const off = c.lose(() => Math.random() < clamp(v / 90, 0, .4)); if (off.length) toss(c.left - scrollX + Math.random() * c.w * c.k, c.top - scrollY, Math.min(6, off.length), 0, -60, 90, off.map(b => b.c)); } }
      if (!held) { sky(dt, t); confetti(dt, t); bird(dt); lit += dt; if (near && lit > .04) { lit = 0; fizz.forEach(f => f()); } }
      for (const c of ledges) if (c.on && c.dirty && c.top - scrollY < S.h + 60 && c.top + c.bh - scrollY > -80) c.draw();
    };
    if (still) { addEventListener('scroll', () => root.classList.toggle('ny-down', H.low || scrollY > H.h - 70), { passive: true }); setInterval(() => { midnight(); clock(); dial(); }, 250); }
    else requestAnimationFrame(loop);

    // Only when the width changes: phones change height every time the address bar slides away.
    let w = root.clientWidth, h = innerHeight, wait = 0;
    addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => { sizeFx(); if (root.clientWidth !== w || Math.abs(innerHeight - h) > 160) { w = root.clientWidth; h = innerHeight; lay(); } }, 180); });
    new ResizeObserver(() => { if (ready) { trim(); ledges.find(c => c.host === finder)?.place(); } }).observe(finder);
    // The sky's painted to fit, so if the page gets taller, paint it again. (A few goes, never for ever.)
    let tall = document.body.scrollHeight, grew = 0, goes = 0;
    new ResizeObserver(() => { clearTimeout(grew); grew = setTimeout(() => { const n = document.body.scrollHeight; if (Math.abs(n - tall) > 6 && goes++ < 40) { tall = n; paintDawn(); } }, 220); }).observe(document.body);
  });
})();
