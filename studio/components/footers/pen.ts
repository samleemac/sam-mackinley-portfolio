// Turns any name, in any font, into the path a pen would take to write it.
//
// The name is drawn once out of sight and thinned to its centreline, one
// pixel wide (Zhang and Suen's method). Walking that line gives the order the
// pen moves in, and the distance from the line to the edge of the letter
// gives how hard it presses. Draw along it at that width and you get the
// typeface back exactly, thick strokes and hairlines included.

export type Pen = {
  /** x, y, radius for every step of the pen; start marks a lift. */
  x: Float32Array;
  y: Float32Array;
  r: Float32Array;
  start: Uint8Array;
  n: number;
  /** The finished lettering, as an alpha mask to trim the strokes with. */
  glyph: HTMLCanvasElement;
  right: number;
  left: number;
  base: number;
};

export const PEN_W = 1000;
export const PEN_H = 270;
const cache = new Map<string, Pen>();

export function penFor(name: string, family: string): Pen | null {
  const key = `${name}|${family}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const W = PEN_W;
  const H = PEN_H;
  const glyph = document.createElement("canvas");
  glyph.width = W * 2;
  glyph.height = H * 2;
  const gx = glyph.getContext("2d");
  const small = document.createElement("canvas");
  small.width = W;
  small.height = H;
  const sx = small.getContext("2d", { willReadFrequently: true });
  if (!gx || !sx) return null;

  let size = 172;
  const font = (px: number) => `italic 400 ${px}px ${family}`;
  sx.font = font(size);
  const wide = sx.measureText(name).width;
  if (wide > 860) size *= 860 / wide;
  const base = 165;
  for (const [c, k] of [[sx, 1], [gx, 2]] as const) {
    c.setTransform(k, 0, 0, k, 0, 0);
    c.font = font(size);
    c.textAlign = "center";
    c.fillStyle = "#000";
    c.fillText(name, W / 2, base);
  }

  const px = sx.getImageData(0, 0, W, H).data;
  const on = new Uint8Array(W * H);
  let left = W;
  let right = 0;
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      if (px[(y * W + x) * 4 + 3] > 110) {
        on[y * W + x] = 1;
        if (x < left) left = x;
        if (x > right) right = x;
      }
    }
  }
  if (right <= left) return null;

  // Distance to the edge of the letter (two passes, chamfer weights).
  const dist = new Float32Array(W * H);
  for (let i = 0; i < on.length; i++) dist[i] = on[i] ? 1e6 : 0;
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const o = y * W + x;
      if (on[o]) dist[o] = Math.min(dist[o], dist[o - 1] + 1, dist[o - W] + 1, dist[o - W - 1] + 1.414, dist[o - W + 1] + 1.414);
    }
  }
  for (let y = H - 2; y > 0; y--) {
    for (let x = W - 2; x > 0; x--) {
      const o = y * W + x;
      if (on[o]) dist[o] = Math.min(dist[o], dist[o + 1] + 1, dist[o + W] + 1, dist[o + W + 1] + 1.414, dist[o + W - 1] + 1.414);
    }
  }

  // Thin to one pixel.
  let ink: number[] = [];
  for (let i = 0; i < on.length; i++) if (on[i]) ink.push(i);
  const around = [-W, -W + 1, 1, W + 1, W, W - 1, -1, -W - 1];
  for (let changed = true, guard = 0; changed && guard < 60; guard++) {
    changed = false;
    for (let pass = 0; pass < 2; pass++) {
      const off: number[] = [];
      for (const o of ink) {
        let b = 0;
        let a = 0;
        for (let k = 0; k < 8; k++) {
          const v = on[o + around[k]];
          b += v;
          if (!v && on[o + around[(k + 1) & 7]]) a++;
        }
        if (b < 2 || b > 6 || a !== 1) continue;
        const N = on[o - W];
        const E = on[o + 1];
        const Z = on[o + W];
        const Q = on[o - 1];
        if (pass === 0 ? N * E * Z || E * Z * Q : N * E * Q || N * Z * Q) continue;
        off.push(o);
      }
      if (off.length) changed = true;
      for (const o of off) on[o] = 0;
      ink = ink.filter((o) => on[o]);
    }
  }

  // Group into letters (joined-up runs), left to right.
  const group = new Int32Array(W * H).fill(-1);
  const groups: { left: number; list: number[] }[] = [];
  for (const o of ink) {
    if (group[o] >= 0) continue;
    const g = { left: W, list: [] as number[] };
    const stack = [o];
    group[o] = groups.length;
    while (stack.length) {
      const q = stack.pop() as number;
      g.list.push(q);
      g.left = Math.min(g.left, q % W);
      for (const d of around) {
        if (on[q + d] && group[q + d] < 0) {
          group[q + d] = groups.length;
          stack.push(q + d);
        }
      }
    }
    groups.push(g);
  }
  groups.sort((a, b) => a.left - b.left);

  // Walk each one: keep going the way you're going, and when the line runs
  // out, lift and carry on from the nearest part not written yet.
  const xs: number[] = [];
  const ys: number[] = [];
  const rs: number[] = [];
  const st: number[] = [];
  const seen = new Uint8Array(W * H);
  const free = (o: number) => around.filter((d) => on[o + d] && !seen[o + d]);
  for (const g of groups) {
    const ends = g.list.filter((o) => around.reduce((n, d) => n + on[o + d], 0) === 1);
    let cur = (ends.length ? ends : g.list).reduce((a, b) => ((b % W) + Math.floor(b / W) * 0.25 < (a % W) + Math.floor(a / W) * 0.25 ? b : a));
    let todo = g.list.length;
    let lift = 1;
    while (todo > 0) {
      let dx = 0;
      let dy = 0;
      for (;;) {
        seen[cur] = 1;
        todo--;
        const x = cur % W;
        const y = Math.floor(cur / W);
        xs.push(x + 0.5);
        ys.push(y + 0.5);
        rs.push(dist[cur]);
        st.push(lift);
        lift = 0;
        const ways = free(cur);
        if (!ways.length) break;
        let best = ways[0];
        let score = -9;
        for (const d of ways) {
          const vy = Math.round(d / W);
          const vx = d - vy * W;
          const v = (vx * dx + vy * dy) / Math.hypot(vx, vy);
          if (v > score) {
            score = v;
            best = d;
          }
        }
        cur += best;
        const vy = Math.round(best / W);
        const vx = best - vy * W;
        dx = dx * 0.8 + vx * 0.2;
        dy = dy * 0.8 + vy * 0.2;
      }
      if (todo <= 0) break;
      const x = xs[xs.length - 1];
      const y = ys[ys.length - 1];
      let near = -1;
      let gap = 1e9;
      for (const o of g.list) {
        if (seen[o]) continue;
        const d = (o % W - x) ** 2 + (Math.floor(o / W) - y) ** 2;
        if (d < gap) {
          gap = d;
          near = o;
        }
      }
      if (near < 0) break;
      lift = gap > 9 ? 1 : 0;
      cur = near;
    }
  }

  // Smooth out the pixel steps, but never across a lift.
  const n = xs.length;
  const pen: Pen = { x: new Float32Array(n), y: new Float32Array(n), r: new Float32Array(n), start: Uint8Array.from(st), n, glyph, left, right, base };
  for (let i = 0; i < n; i++) {
    let a = i;
    let b = i;
    while (a > 0 && i - a < 4 && !st[a]) a--;
    while (b < n - 1 && b - i < 4 && !st[b + 1]) b++;
    const k = Math.min(i - a, b - i);
    let sx2 = 0;
    let sy2 = 0;
    let sr = 0;
    for (let j = i - k; j <= i + k; j++) {
      sx2 += xs[j];
      sy2 += ys[j];
      sr += rs[j];
    }
    const m = k * 2 + 1;
    pen.x[i] = sx2 / m;
    pen.y[i] = sy2 / m;
    pen.r[i] = sr / m;
  }
  if (cache.size > 12) cache.clear();
  cache.set(key, pen);
  return pen;
}

/** The underline a hand adds at the end: out, back under, and away. */
export function flourish(pen: Pen) {
  const { left, right, base } = pen;
  const w = right - left;
  const y = base + 44;
  const P = [
    [right - w * 0.02, base + 16],
    [right + 46, base + 2],
    [right + 30, y + 6],
    [left + w * 0.5, y + 2],
    [left - 26, y + 6],
    [left - 58, y + 36],
    [left + w * 0.12, y + 30],
    [left + w * 0.52, y + 20],
    [left + w * 0.8, y + 26],
  ];
  const out: [number, number, number][] = [];
  const at = (i: number) => P[Math.max(0, Math.min(P.length - 1, i))];
  for (let i = 0; i < P.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < 40; k++) {
      const t = k / 40;
      const f = (n: 0 | 1) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t);
      const u = (i + t) / (P.length - 1);
      // Light at the turns, heavier on the long pulls, and off to nothing.
      out.push([f(0), f(1), Math.max(0.5, (1.1 + 1.9 * Math.sin(u * Math.PI * 3) ** 2) * Math.min(1, (1 - u) * 6))]);
    }
  }
  return out;
}
