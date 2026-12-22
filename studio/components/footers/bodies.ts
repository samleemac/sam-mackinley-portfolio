// Rigid bodies for the doubts footer: boxes that fall, pile up, tip over and
// come to rest. Contacts are found by the separating axis test, clipped to
// give up to two points a side, and solved with sequential impulses and
// friction, the approach most 2D game physics uses. Just big enough for a
// footer: a dozen boxes, a floor and two walls.

export type Body = {
  x: number;
  y: number;
  a: number;
  vx: number;
  vy: number;
  va: number;
  hw: number;
  hh: number;
  /** 1 / mass and 1 / moment of inertia. Zero means it can't be moved. */
  m: number;
  i: number;
};

export function body(x: number, y: number, w: number, h: number, a = 0): Body {
  const mass = w * h * 0.0004;
  return { x, y, a, vx: 0, vy: 0, va: 0, hw: w / 2, hh: h / 2, m: 1 / mass, i: 12 / (mass * (w * w + h * h)) };
}
const wall = (x: number, y: number, w: number, h: number): Body => ({ x, y, a: 0, vx: 0, vy: 0, va: 0, hw: w / 2, hh: h / 2, m: 0, i: 0 });
export const room = (W: number, H: number): Body[] => [wall(W / 2, H + 100, W + 600, 200), wall(-100, H / 2 - 600, 200, H + 2400), wall(W + 100, H / 2 - 600, 200, H + 2400)];

type Hit = { p: Body; q: Body; nx: number; ny: number; x: number; y: number; deep: number; jn: number; jt: number; bias: number };

const corners = (b: Body) => {
  const c = Math.cos(b.a);
  const s = Math.sin(b.a);
  return ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([i, j]) => [b.x + i * b.hw * c - j * b.hh * s, b.y + i * b.hw * s + j * b.hh * c] as [number, number]);
};

/** Deepest face of p against q: how far they overlap along it. */
function face(p: Body, q: Body, qc: [number, number][]) {
  const c = Math.cos(p.a);
  const s = Math.sin(p.a);
  let best = { gap: -Infinity, nx: 0, ny: 0, h: 0, side: 0 };
  for (const [nx, ny, h, side] of [[c, s, p.hw, p.hh], [-c, -s, p.hw, p.hh], [-s, c, p.hh, p.hw], [s, -c, p.hh, p.hw]]) {
    const gap = Math.min(...qc.map(([x, y]) => (x - p.x) * nx + (y - p.y) * ny)) - h;
    if (gap > best.gap) best = { gap, nx, ny, h, side };
  }
  return best;
}

function touch(a: Body, b: Body, out: Hit[]) {
  const r = Math.hypot(a.hw, a.hh) + Math.hypot(b.hw, b.hh);
  if (a.m && b.m && (a.x - b.x) ** 2 + (a.y - b.y) ** 2 > r * r) return;
  const ca = corners(a);
  const cb = corners(b);
  const fa = face(a, b, cb);
  if (fa.gap > 0) return;
  const fb = face(b, a, ca);
  if (fb.gap > 0) return;
  // The clearest face is the reference; the other box's nearest edge is cut to it.
  const useA = fa.gap > fb.gap - 0.6;
  const [ref, inc, f, ic] = useA ? [a, b, fa, cb] : [b, a, fb, ca];
  let k = 0;
  let low = Infinity;
  for (let i = 0; i < 4; i++) {
    const [x0, y0] = ic[i];
    const [x1, y1] = ic[(i + 1) % 4];
    const d = (x0 + x1) * f.nx + (y0 + y1) * f.ny;
    if (d < low) {
      low = d;
      k = i;
    }
  }
  let e = [ic[k], ic[(k + 1) % 4]];
  const tx = -f.ny;
  const ty = f.nx;
  for (const s of [1, -1]) {
    const lim = f.side + s * (ref.x * tx + ref.y * ty);
    const d = e.map(([x, y]) => s * (x * tx + y * ty) - lim);
    if (d[0] > 0 && d[1] > 0) return;
    if (d[0] * d[1] < 0) {
      const u = d[0] / (d[0] - d[1]);
      const mid: [number, number] = [e[0][0] + (e[1][0] - e[0][0]) * u, e[0][1] + (e[1][1] - e[0][1]) * u];
      e = d[0] > 0 ? [mid, e[1]] : [e[0], mid];
    }
  }
  for (const [x, y] of e) {
    const deep = f.h - ((x - ref.x) * f.nx + (y - ref.y) * f.ny);
    if (deep >= 0) out.push({ p: ref, q: inc, nx: f.nx, ny: f.ny, x, y, deep, jn: 0, jt: 0, bias: 0 });
  }
}

const GRAVITY = 0.62;

/** One step of a sixtieth of a second. Returns how much is still moving. */
export function step(bodies: Body[], fixed: Body[]) {
  for (const b of bodies) if (b.m) b.vy += GRAVITY;
  const hits: Hit[] = [];
  for (let i = 0; i < bodies.length; i++) {
    for (const w of fixed) touch(w, bodies[i], hits);
    for (let j = i + 1; j < bodies.length; j++) touch(bodies[i], bodies[j], hits);
  }
  const rel = (h: Hit, nx: number, ny: number) =>
    (h.q.vx - h.q.va * (h.y - h.q.y) - h.p.vx + h.p.va * (h.y - h.p.y)) * nx + (h.q.vy + h.q.va * (h.x - h.q.x) - h.p.vy - h.p.va * (h.x - h.p.x)) * ny;
  const push = (h: Hit, jx: number, jy: number) => {
    h.p.vx -= jx * h.p.m;
    h.p.vy -= jy * h.p.m;
    h.p.va -= ((h.x - h.p.x) * jy - (h.y - h.p.y) * jx) * h.p.i;
    h.q.vx += jx * h.q.m;
    h.q.vy += jy * h.q.m;
    h.q.va += ((h.x - h.q.x) * jy - (h.y - h.q.y) * jx) * h.q.i;
  };
  const weight = (h: Hit, nx: number, ny: number) => {
    const a = (h.x - h.p.x) * ny - (h.y - h.p.y) * nx;
    const b = (h.x - h.q.x) * ny - (h.y - h.q.y) * nx;
    return h.p.m + h.q.m + a * a * h.p.i + b * b * h.q.i;
  };
  for (const h of hits) {
    const v = rel(h, h.nx, h.ny);
    // Push out of overlaps gently, and bounce a little off a hard landing.
    h.bias = Math.min(4, Math.max(0, h.deep - 0.6) * 0.18) + (v < -4 ? -v * 0.18 : 0);
  }
  for (let n = 0; n < 10; n++) {
    for (const h of hits) {
      const jn = Math.max(0, h.jn + (h.bias - rel(h, h.nx, h.ny)) / weight(h, h.nx, h.ny));
      push(h, (jn - h.jn) * h.nx, (jn - h.jn) * h.ny);
      h.jn = jn;
      const tx = -h.ny;
      const ty = h.nx;
      const jt = Math.max(-h.jn * 0.5, Math.min(h.jn * 0.5, h.jt - rel(h, tx, ty) / weight(h, tx, ty)));
      push(h, (jt - h.jt) * tx, (jt - h.jt) * ty);
      h.jt = jt;
    }
  }
  let busy = 0;
  for (const b of bodies) {
    b.vx *= 0.995;
    b.va *= 0.985;
    b.x += b.vx;
    b.y += b.vy;
    b.a += b.va;
    busy = Math.max(busy, Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.va) * b.hw);
  }
  return busy;
}
