// Turning a wobbly line into a bent bar: even it out, work out how it would
// come round a bending fork, and draw it as steel, hot where it's just been bent.

export type Pt = { x: number; y: number };
/** The finished line, a point every GAP pixels, with the way it's heading at each. */
export type Bar = { p: Pt[]; dir: Pt[]; x: number; y: number; w: number; h: number; len: number; bends: number };
const GAP = 4;

function even(pts: Pt[], gap: number) {
  const out = [pts[0]];
  let left = gap;
  for (let i = 1; i < pts.length; i++) {
    let a = pts[i - 1];
    const b = pts[i];
    let d = Math.hypot(b.x - a.x, b.y - a.y);
    while (d >= left) {
      const k = left / d;
      a = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
      out.push(a);
      d -= left;
      left = gap;
    }
    left -= d;
  }
  return out;
}

/** A bar can't turn a sharp corner, so the line is softened just enough to be bendable. */
export function makeBar(raw: Pt[]): Bar | null {
  let p = even(raw, GAP);
  if (p.length < 12) return null;
  for (let n = 0; n < 14; n++) p = p.map((q, i) => (i && i < p.length - 1 ? { x: (p[i - 1].x + q.x * 2 + p[i + 1].x) / 4, y: (p[i - 1].y + q.y * 2 + p[i + 1].y) / 4 } : q));
  p = even(p, GAP);
  const dir = p.map((_, i) => {
    const a = p[Math.max(0, i - 2)];
    const b = p[Math.min(p.length - 1, i + 2)];
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: (b.x - a.x) / d, y: (b.y - a.y) / d };
  });
  let turn = 0;
  for (let i = 1; i < dir.length; i++) turn += Math.abs(Math.asin(Math.max(-1, Math.min(1, dir[i - 1].x * dir[i].y - dir[i - 1].y * dir[i].x))));
  const xs = p.map((q) => q.x);
  const ys = p.map((q) => q.y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { p, dir, x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y, len: p.length * GAP, bends: Math.max(1, Math.round(turn / (Math.PI / 2))) };
}

/** A smooth line through a few points, for the ones we've drawn already. */
export function through(pts: [number, number][]) {
  const out: Pt[] = [];
  const at = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < 16; k++) {
      const t = k / 16;
      const f = (n: 0 | 1) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t);
      out.push({ x: f(0), y: f(1) });
    }
  }
  return out;
}

/** The bar part-way through: bent up to `done`, and the rest still sticking straight out. */
export function bentTo(bar: Bar, done: number): Pt[] {
  const i = Math.min(bar.p.length - 1, Math.max(0, Math.floor(done)));
  if (i >= bar.p.length - 1) return bar.p;
  const o = bar.p[i];
  const d = bar.dir[i];
  return bar.p.map((q, n) => (n <= i ? q : { x: o.x + d.x * (n - i) * GAP, y: o.y + d.y * (n - i) * GAP }));
}

const HOT = [
  [23, 24, 26],
  [70, 16, 10],
  [176, 34, 8],
  [246, 104, 16],
  [255, 190, 74],
  [255, 240, 196],
];
export function glow(t: number) {
  const v = Math.max(0, Math.min(0.999, t)) * (HOT.length - 1);
  const i = Math.floor(v);
  const c = HOT[i].map((a, n) => Math.round(a + (HOT[i + 1][n] - a) * (v - i)));
  return `rgb(${c.join()})`;
}

const run = (g: CanvasRenderingContext2D, p: Pt[], a: number, b: number, dx = 0, dy = 0) => {
  g.beginPath();
  g.moveTo(p[a].x + dx, p[a].y + dy);
  for (let i = a + 1; i <= b; i++) g.lineTo(p[i].x + dx, p[i].y + dy);
  g.stroke();
};

/** The shadow on the wall, thrown well clear of the canvas and blurred back into place. */
export function shade(g: CanvasRenderingContext2D, p: Pt[], thick: number, dx: number, dy: number, blur: number, k: number, dark: number) {
  g.save();
  g.lineJoin = g.lineCap = "round";
  g.lineWidth = thick;
  g.shadowColor = `rgba(26, 32, 40, ${dark})`;
  g.shadowBlur = blur * k;
  g.shadowOffsetX = (dx + 6000) * k;
  g.shadowOffsetY = dy * k;
  run(g, p, 0, p.length - 1, -6000, 0);
  g.restore();
}

/** Round bar, lit from the upper left. Drawn in lengths, so where it crosses itself the later part lies on top. */
export function drawBar(g: CanvasRenderingContext2D, p: Pt[], thick: number, heat: (i: number) => number) {
  const n = p.length - 1;
  const piece = 26;
  g.save();
  g.lineJoin = "round";
  for (let a = 0; a < n; a += piece) {
    const b = Math.min(n, a + piece + 1);
    g.lineCap = "butt";
    g.strokeStyle = "rgba(12, 14, 18, .28)";
    g.lineWidth = thick * 1.35;
    // Starts a little late, so it never falls on the length before.
    if (b - a > 6) run(g, p, a ? a + 4 : 0, Math.min(n, a + piece), thick * 0.16, thick * 0.2);
    g.lineCap = a === 0 || b === n ? "round" : "butt";
    const layers: [string, number, number][] = [
      ["#121315", 1, 0],
      ["#25282c", 0.8, 0.05],
      ["#474d54", 0.46, 0.16],
      ["#8d959d", 0.2, 0.22],
      ["#e3e8ec", 0.07, 0.25],
    ];
    for (const [c, w, off] of layers) {
      g.strokeStyle = c;
      g.lineWidth = thick * w;
      run(g, p, Math.max(0, a - 2), b, -thick * off, -thick * off);
    }
    // Where it's hot, the colour is its own light.
    g.lineCap = "round";
    for (const [gain, w, off] of [[1, 0.98, 0], [1.25, 0.45, 0.1]]) {
      for (let i = Math.max(0, a - 2); i < b; i++) {
        const t = heat(i);
        if (t < 0.04) continue;
        g.globalAlpha = Math.min(1, t * 3);
        g.strokeStyle = glow(Math.min(1, t * gain));
        g.lineWidth = thick * w;
        run(g, p, i, i + 1, -thick * off, -thick * off);
      }
    }
    g.globalAlpha = 1;
  }
  g.restore();
}

/** A domed screw, holding it to the wall. */
export function screw(g: CanvasRenderingContext2D, at: Pt, r: number) {
  const d = g.createRadialGradient(at.x - r * 0.35, at.y - r * 0.4, 0, at.x, at.y, r);
  d.addColorStop(0, "#dfe5e9");
  d.addColorStop(0.25, "#7b848c");
  d.addColorStop(1, "#17191c");
  g.fillStyle = "rgba(20, 26, 34, .35)";
  g.beginPath();
  g.arc(at.x + r * 0.35, at.y + r * 0.45, r * 1.05, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = d;
  g.beginPath();
  g.arc(at.x, at.y, r, 0, Math.PI * 2);
  g.fill();
}

/** Plaster: a trowelled wall, made once at a quarter of the size. */
export function plaster(w: number, h: number) {
  const cv = document.createElement("canvas");
  cv.width = Math.max(2, Math.round(w / 2));
  cv.height = Math.max(2, Math.round(h / 2));
  const g = cv.getContext("2d");
  if (!g) return cv;
  g.fillStyle = "#dde1e1";
  g.fillRect(0, 0, cv.width, cv.height);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  g.lineCap = "round";
  for (let i = 0; i < 900; i++) {
    const x = rnd() * cv.width;
    const y = rnd() * cv.height;
    const a = rnd() * Math.PI * 2;
    const r = 18 + rnd() * 70;
    g.strokeStyle = rnd() > 0.5 ? "rgba(255, 255, 255, .09)" : "rgba(120, 132, 138, .05)";
    g.lineWidth = 4 + rnd() * 20;
    g.beginPath();
    g.arc(x, y, r, a, a + 0.5 + rnd());
    g.stroke();
  }
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = rnd() > 0.4 ? "rgba(80, 92, 98, .12)" : "rgba(255, 255, 255, .5)";
    g.fillRect(rnd() * cv.width, rnd() * cv.height, 0.6 + rnd(), 0.6 + rnd());
  }
  return cv;
}
