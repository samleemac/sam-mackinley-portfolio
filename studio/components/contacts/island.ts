import { seeded } from "../transitions/motion";

// The island the tuner goes round. Heights are worked out once from noise and
// a rough outline, then drawn like a proper map: tints, a low sun from the
// north-west, a contour every so often, and depths in the sea.

export const LAND = { w: 1000, h: 760 };
export type Place = { name: string; x: number; y: number; day: number; side: "l" | "r" | "t" | "b" };
/** Round the coast, clockwise, in the order she drives it. */
export const PLACES: Place[] = [
  { name: "Kettle Bay", x: 292, y: 196, day: 0, side: "l" },
  { name: "Marl", x: 432, y: 128, day: 0, side: "t" },
  { name: "Northhythe", x: 590, y: 120, day: 1, side: "t" },
  { name: "Gannet Row", x: 726, y: 190, day: 1, side: "r" },
  { name: "Saltcote", x: 822, y: 312, day: 2, side: "r" },
  { name: "Brack", x: 796, y: 452, day: 2, side: "r" },
  { name: "Long Oxter", x: 690, y: 574, day: 3, side: "r" },
  { name: "Little Oxter", x: 540, y: 632, day: 3, side: "b" },
  { name: "Fen End", x: 376, y: 596, day: 4, side: "b" },
  { name: "Thrum", x: 240, y: 486, day: 4, side: "l" },
  { name: "Westing", x: 206, y: 340, day: 0, side: "l" },
];
const CX = 515;
const CY = 378;

const N = 256;
const grid = (() => {
  const r = seeded(41);
  return Float32Array.from({ length: N * N }, () => r());
})();
function noise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const f = (v: number) => v * v * v * (v * (v * 6 - 15) + 10);
  const u = f(x - xi);
  const v = f(y - yi);
  const g = (a: number, b: number) => grid[((b % N) + N) % N * N + (((a % N) + N) % N)];
  const a = g(xi, yi) + (g(xi + 1, yi) - g(xi, yi)) * u;
  const b = g(xi, yi + 1) + (g(xi + 1, yi + 1) - g(xi, yi + 1)) * u;
  return a + (b - a) * v;
}
const layers = (x: number, y: number, n: number) => {
  let v = 0;
  let a = 0.5;
  for (let i = 0; i < n; i++) {
    v += noise(x, y) * a;
    // Turned a little each time, so the grid underneath never shows.
    const u = x * 1.62 - y * 1.22 + 17;
    y = x * 1.22 + y * 1.62 + 9;
    x = u;
    a *= 0.5;
  }
  return v;
};

/** The coast's distance from the middle at each angle: through every place, and a bit past it. */
const RIM = (() => {
  const pts = PLACES.map((p) => ({ a: Math.atan2(p.y - CY, p.x - CX), r: Math.hypot(p.x - CX, p.y - CY) + 34 })).sort((p, q) => p.a - q.a);
  return Float32Array.from({ length: 720 }, (_, i) => {
    const a = (i / 720) * Math.PI * 2 - Math.PI;
    let k = pts.findIndex((p) => p.a > a);
    if (k < 0) k = pts.length;
    const p = pts[(k - 1 + pts.length) % pts.length];
    const q = pts[k % pts.length];
    const span = (((q.a - p.a) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) || 1;
    const t = ((((a - p.a) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / span;
    return p.r + (q.r - p.r) * (t * t * (3 - 2 * t));
  });
})();

/** Height above the sea, roughly -1 to 1. Above nought is land. */
export function height(x: number, y: number) {
  const dx = x - CX;
  const dy = y - CY;
  const a = Math.atan2(dy, dx) + Math.PI;
  const f = (a / (Math.PI * 2)) * 720;
  const i = Math.floor(f) % 720;
  const rim = RIM[i] + (RIM[(i + 1) % 720] - RIM[i]) * (f - Math.floor(f));
  const wild = (layers(x / 74, y / 74, 4) - 0.47) * 128;
  const shore = (rim + wild - Math.hypot(dx, dy)) / 210;
  if (shore < 0) return Math.max(-1, shore * 0.9);
  const u = (x * 0.8 + y * 0.6) / 190;
  const v = (y * 0.8 - x * 0.6) / 190;
  const ridge = 1 - Math.abs(layers(u + 4, v + 8, 5) * 2.1 - 1);
  const up = Math.min(1, shore * 0.95) * (0.14 + 1.15 * Math.pow(Math.max(0, ridge), 2.3));
  return 1 - Math.exp(-up * 2.05) + 0.012;
}

export const onLand = (x: number, y: number) => height(x, y) > 0.015;

const LANDS = [
  [0, 238, 232, 186],
  [0.08, 214, 224, 158],
  [0.26, 162, 203, 132],
  [0.46, 104, 172, 124],
  [0.66, 72, 138, 116],
  [0.8, 128, 156, 138],
  [1, 246, 245, 234],
];
const SEAS = [
  [0, 92, 168, 178],
  [0.1, 46, 128, 150],
  [0.4, 22, 92, 122],
  [1, 14, 68, 98],
];
const ramp = (table: number[][], v: number) => {
  let i = 0;
  while (i < table.length - 2 && v > table[i + 1][0]) i++;
  const [a, b] = [table[i], table[i + 1]];
  const t = Math.max(0, Math.min(1, (v - a[0]) / (b[0] - a[0])));
  return [1, 2, 3].map((n) => a[n] + (b[n] - a[n]) * t);
};

/** Draw it all to a canvas, covering `view` (in map units) at the size asked for. */
export function drawIsland(w: number, h: number, view: { x: number; y: number; k: number }) {
  const cv = document.createElement("canvas");
  cv.width = Math.max(2, Math.round(w));
  cv.height = Math.max(2, Math.round(h));
  const g = cv.getContext("2d");
  if (!g) return cv;
  const im = g.createImageData(cv.width, cv.height);
  const W = cv.width;
  const H = cv.height;
  const z = new Float32Array((W + 1) * (H + 1));
  // Heights are worked out every few pixels and smoothed between: the hills don't need more, and a phone can't spare it.
  const E = 4;
  const cw = Math.ceil(W / E) + 2;
  const ch = Math.ceil(H / E) + 2;
  const rough = new Float32Array(cw * ch);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) rough[y * cw + x] = height(view.x + (x * E) / view.k, view.y + (y * E) / view.k);
  // How the sun falls on each of those, taken across its neighbours so it's smooth.
  const sun = new Float32Array(cw * ch);
  for (let y = 0; y < ch; y++)
    for (let x = 0; x < cw; x++) {
      const gx = rough[y * cw + Math.min(cw - 1, x + 1)] - rough[y * cw + Math.max(0, x - 1)];
      const gy = rough[Math.min(ch - 1, y + 1) * cw + x] - rough[Math.max(0, y - 1) * cw + x];
      sun[y * cw + x] = 1 + Math.max(-0.4, Math.min(0.32, ((-(gx + gy) * view.k) / (2 * E)) * 22));
    }
  const lit = new Float32Array((W + 1) * (H + 1));
  for (let y = 0; y <= H; y++) {
    const cy = Math.floor(y / E);
    const v = y / E - cy;
    for (let x = 0; x <= W; x++) {
      const cx = Math.floor(x / E);
      const u = x / E - cx;
      const o = cy * cw + cx;
      const p = rough[o] + (rough[o + 1] - rough[o]) * u;
      const q = rough[o + cw] + (rough[o + cw + 1] - rough[o + cw]) * u;
      z[y * (W + 1) + x] = p + (q - p) * v;
      const l = sun[o] + (sun[o + 1] - sun[o]) * u;
      const m = sun[o + cw] + (sun[o + cw + 1] - sun[o + cw]) * u;
      lit[y * (W + 1) + x] = l + (m - l) * v;
    }
  }
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * (W + 1) + x;
      const v = z[i];
      let c: number[];
      if (v > 0) {
        c = ramp(LANDS, v);
        c = c.map((n) => n * lit[i]);
      } else c = ramp(SEAS, -v);
      // A line where the height passes a step, a heavier one at the shore.
      const step = v > 0 ? 0.085 : 0.16;
      const band = Math.floor(v / step);
      const edge = band !== Math.floor(z[i + 1] / step) || band !== Math.floor(z[i + W + 1] / step);
      const coast = v > 0 !== z[i + 1] > 0 || v > 0 !== z[i + W + 1] > 0;
      const dark = coast ? 0.42 : edge ? (v > 0 ? 0.84 : 1.14) : 1;
      const o = (y * W + x) * 4;
      im.data[o] = c[0] * dark;
      im.data[o + 1] = c[1] * dark;
      im.data[o + 2] = c[2] * dark;
      im.data[o + 3] = 255;
    }
  g.putImageData(im, 0, 0);
  return cv;
}
