import { clamp, seeded } from "../transitions/motion";

// The back of somebody's head. A few dozen locks do the swinging; the five hundred
// hairs you see are drawn in between them. Everything's measured in half-heads.

export const LOCKS = 27;
export const NODES = 13;
/** Where each lock lets go of the skull: across, and down from the crown. */
export const LEAVE = Array.from({ length: LOCKS }, (_, i) => {
  const u = (i / (LOCKS - 1)) * 2 - 1;
  return { u, x: 1.13 * Math.sin((u * Math.PI) / 2), y: 1.5 - 0.1 * u * u };
});
/** How far out hair wants to be at a given depth: in at the neck, out over the shoulders. */
const lie = (u: number, y: number) => {
  const neck = Math.exp(-(((y - 2.35) / 0.6) ** 2)) * 0.13;
  const out = clamp((y - 2.6) / 3) * 0.2;
  return 1 - neck + out - Math.abs(u) * clamp((y - 4.6) / 2) * 0.1;
};

export type Lock = { p: Float32Array; o: Float32Array };
export function locks(): Lock[] {
  return LEAVE.map((l) => {
    const p = new Float32Array(NODES * 2);
    for (let k = 0; k < NODES; k++) {
      p[k * 2] = l.x;
      p[k * 2 + 1] = l.y + k * 0.1;
    }
    return { p, o: p.slice() };
  });
}

/** A tick, in half-heads. `end` is how far down it's cut. Says how much it's still swinging. */
export function sway(all: Lock[], end: number, wind: number, dt: number) {
  let most = 0;
  const h = dt / 2;
  for (let s = 0; s < 2; s++)
    all.forEach((q, i) => {
      const l = LEAVE[i];
      const seg = Math.max(0.012, (end - l.y) / (NODES - 1));
      const { p, o } = q;
      const drag = Math.exp(-h * 2.6);
      for (let k = 1; k < NODES; k++) {
        const j = k * 2;
        const vx = (p[j] - o[j]) * drag;
        const vy = (p[j + 1] - o[j + 1]) * drag;
        o[j] = p[j];
        o[j + 1] = p[j + 1];
        const t = k / (NODES - 1);
        p[j] += vx + wind * t * h * h * (1 + 0.35 * Math.sin(i * 1.7));
        p[j + 1] += vy + 26 * h * h;
        const y = l.y + seg * k;
        const hold = 0.05 - 0.036 * t;
        p[j] += (l.x * lie(l.u, y) - p[j]) * hold;
        p[j + 1] += (y - p[j + 1]) * 0.12;
        most = Math.max(most, (Math.abs(vx) + Math.abs(vy)) / h);
      }
      p[0] = l.x;
      p[1] = l.y;
      for (let n = 0; n < 4; n++)
        for (let k = 1; k < NODES; k++) {
          const a = k * 2 - 2;
          const b = k * 2;
          const dx = p[b] - p[a];
          const dy = p[b + 1] - p[a + 1];
          const d = Math.hypot(dx, dy) || 1e-4;
          const m = (d - seg) / d;
          const w = k === 1 ? 1 : 0.5;
          p[b] -= dx * m * w;
          p[b + 1] -= dy * m * w;
          if (k > 1) {
            p[a] += dx * m * 0.5;
            p[a + 1] += dy * m * 0.5;
          }
        }
    });
  // Locks don't pass through each other: anything that's overtaken its neighbour comes back.
  for (let k = 1; k < NODES; k++)
    for (let i = 1; i < LOCKS; i++) {
      const a = all[i - 1].p;
      const b = all[i].p;
      const gap = b[k * 2] - a[k * 2];
      if (gap < 0.012) {
        const m = (0.012 - gap) / 2;
        a[k * 2] -= m;
        b[k * 2] += m;
      }
    }
  return most;
}

export type Hair = { a: number; f: number; tone: number; band: number; long: number; ph: number; amp: number; side: number };
export const TONES = 6;
export const BANDS = 5;
/** Every hair: which two locks it's between, its colour, and how well behaved it is. */
export function hairs(n: number): Hair[] {
  const r = seeded(31);
  return Array.from({ length: n }, (_, i) => {
    const at = ((i + r()) / n) * (LOCKS - 1);
    const a = Math.min(LOCKS - 2, Math.floor(at));
    const u = (at / (LOCKS - 1)) * 2 - 1;
    const wild = r() < 0.05;
    return {
      a,
      f: at - a,
      tone: Math.floor(r() * TONES),
      band: Math.min(BANDS - 1, Math.floor(Math.abs(u) * BANDS)),
      long: 1 - r() ** 3 * 0.05,
      ph: r() * 6.28,
      amp: wild ? 0.05 + r() * 0.05 : 0.008 + r() * 0.02,
      side: (r() - 0.5) * (wild ? 0.12 : 0.03),
    };
  }).sort((p, q) => ((p.ph * 97) % 1) - ((q.ph * 97) % 1));
}

/** Where a hair is, `t` of the way from the crown (0) round the skull (1) and down to the end (2). */
export function along(all: Lock[], q: Hair, t: number, out: { x: number; y: number }) {
  const u = LEAVE[q.a].u + (LEAVE[q.a + 1].u - LEAVE[q.a].u) * q.f;
  const wave = Math.sin(t * 7.5 + q.ph + u * 2) * q.amp;
  if (t <= 1) {
    // Out from the crown and round the back of the head.
    const ph = 0.06 + t * 1.72;
    const s = Math.sin((u * Math.PI) / 2);
    out.x = 1.13 * s * Math.sin(Math.min(ph, Math.PI / 2)) + wave * t + 0.05 * (1 - t) * Math.cos(u * 3);
    out.y = 1.3 - 1.31 * Math.cos(ph) * (1 - 0.02 * Math.sin(q.ph));
    const l = LEAVE[q.a];
    const m = LEAVE[q.a + 1];
    // Meet the lock exactly where it starts.
    const e = Math.max(0, (t - 0.6) / 0.4) ** 2;
    out.x += (l.x + (m.x - l.x) * q.f + wave - out.x) * e;
    out.y += (l.y + (m.y - l.y) * q.f - out.y) * e;
    return out;
  }
  const k = Math.min(NODES - 1.001, (t - 1) * (NODES - 1) * q.long);
  const i = Math.floor(k);
  const g = k - i;
  const a = all[q.a].p;
  const b = all[q.a + 1].p;
  const px = (p: Float32Array, c: number) => p[i * 2 + c] + (p[i * 2 + 2 + c] - p[i * 2 + c]) * g;
  const d = t - 1;
  out.x = px(a, 0) + (px(b, 0) - px(a, 0)) * q.f + wave * (1 + d * 1.5) + q.side * d;
  out.y = px(a, 1) + (px(b, 1) - px(a, 1)) * q.f;
  return out;
}
