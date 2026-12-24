import { seeded } from "../transitions/motion";

// A grapevine worked out from who told whom. Each branch runs from one
// person's bunch to the next, so the plant is the family tree.

export type P2 = [number, number];
export type Leaf = { t: number; x: number; y: number; a: number; size: number; kind: number };
export type Branch = { from: number; to: number; pts: P2[]; thick: [number, number]; leaves: Leaf[]; curl: { t: number; x: number; y: number; a: number; flip: number; size: number }[] };

export const LEAVES = 6;

/** Points along a branch, with the wander a real one has. */
function run(a: P2, b: P2, rnd: () => number, u: number, trunk: boolean): P2[] {
  const n = 26;
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const rise = trunk ? 0 : -long * 0.2;
  const p1 = rnd() * 6;
  const p2 = rnd() * 6;
  const nx = -(b[1] - a[1]) / (long || 1);
  const ny = (b[0] - a[0]) / (long || 1);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const e = Math.sin(t * Math.PI);
    const w = (Math.sin(t * 7 + p1) * 7 + Math.sin(t * 15 + p2) * 3) * e * u * (trunk ? 1.3 : 1);
    return [a[0] + (b[0] - a[0]) * t + nx * w, a[1] + (b[1] - a[1]) * t + ny * w + rise * e];
  });
}

export function grow(at: P2[], parent: number[], base: P2, u: number): Branch[] {
  const rnd = seeded(41);
  const under = at.map(() => 1);
  for (let i = at.length - 1; i > 0; i--) under[parent[i]] += under[i];
  return at.map((b, i) => {
    const from = i ? parent[i] : -1;
    const a = i ? at[from] : base;
    const pts = run(a, b, rnd, u, !i);
    const thick: [number, number] = [(2.6 + Math.sqrt(i ? under[i] : 15) * 2.5) * u, (2.4 + Math.sqrt(under[i]) * 1.7) * u];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const many = i ? Math.max(4, Math.round(long / (23 * u))) : 3;
    const spot = (t: number) => {
      const k = Math.min(pts.length - 2, Math.floor(t * (pts.length - 1)));
      const f = t * (pts.length - 1) - k;
      return [pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f, Math.atan2(pts[k + 1][1] - pts[k][1], pts[k + 1][0] - pts[k][0])];
    };
    const leaves = Array.from({ length: many }, (_, k): Leaf => {
      const t = Math.min(0.985, (i ? 0.1 : 0.62) + ((k + rnd() * 0.6) / many) * (i ? 0.9 : 0.36));
      const [x, y, d] = spot(t);
      const side = k % 2 ? 1 : -1;
      return { t, x, y, a: d + side * (0.75 + rnd() * 0.8), size: (25 + rnd() * 19) * u * (i ? 1 : 0.8), kind: Math.floor(rnd() * LEAVES) };
    });
    const curl = (i ? [0.34, 0.78] : []).map((t) => {
      const [x, y, d] = spot(t);
      return { t, x, y, a: d - 1 - rnd() * 0.6, flip: rnd() > 0.5 ? 1 : -1, size: (9 + rnd() * 6) * u };
    });
    return { from, to: i, pts, thick, leaves, curl };
  });
}

const GREENS = [
  ["#2f6b2a", "#4a8b35"],
  ["#3b7a2c", "#5c9f3c"],
  ["#28602f", "#3f8040"],
  ["#5a8f2e", "#7fb142"],
  ["#336f33", "#548f3b"],
  ["#7d7a22", "#b4632c"],
];

/** Five lobes and some teeth, pointing along +x from its stalk. */
function outline(g: CanvasRenderingContext2D, s: number) {
  const tips: [number, number][] = [[-0.28, -0.5], [0.22, -0.72], [1, 0], [0.22, 0.72], [-0.28, 0.5]];
  const dips: [number, number][] = [[0.02, -0.42], [0.42, -0.34], [0.42, 0.34], [0.02, 0.42]];
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(-0.2 * s, -0.12 * s, tips[0][0] * s, tips[0][1] * s);
  tips.slice(1).forEach(([x, y], i) => {
    const [dx, dy] = dips[i];
    const [px, py] = tips[i];
    // Out of the last tip, into the dip, up to the next one, with a tooth each way.
    g.quadraticCurveTo(((px + dx) / 2 + 0.07) * s, ((py + dy) / 2 - Math.sign(py || dy) * -0.05) * s, dx * s, dy * s);
    g.lineTo((dx + (x - dx) * 0.42 - (y - dy) * 0.18) * s, (dy + (y - dy) * 0.42 + (x - dx) * 0.18 * Math.sign(y || -dy) * -1) * s);
    g.lineTo((dx + (x - dx) * 0.52) * s, (dy + (y - dy) * 0.5) * s);
    g.lineTo(x * s, y * s);
  });
  g.quadraticCurveTo(-0.2 * s, 0.12 * s, 0, 0);
  g.closePath();
}

export function leafSprites(size: number) {
  return GREENS.map(([dark, light], i) => {
    const c = document.createElement("canvas");
    c.width = c.height = Math.ceil(size * 2);
    const g = c.getContext("2d")!;
    g.translate(size * 0.72, size);
    const s = size * 1.15;
    g.scale(1, i % 2 ? 1 : 0.92);
    const fill = g.createLinearGradient(-0.2 * s, -0.6 * s, 0.9 * s, 0.5 * s);
    fill.addColorStop(0, light);
    fill.addColorStop(1, dark);
    g.fillStyle = fill;
    g.lineJoin = "round";
    outline(g, s);
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = "rgb(0 0 0 / 0.13)";
    g.fillRect(-s, 0, 3 * s, s);
    g.strokeStyle = "rgb(235 255 190 / 0.5)";
    g.lineWidth = s * 0.026;
    g.beginPath();
    for (const [x, y] of [[0.94, 0], [0.2, -0.66], [0.2, 0.66], [-0.24, -0.44], [-0.24, 0.44]]) {
      g.moveTo(0, 0);
      g.quadraticCurveTo(x * 0.5 * s, y * 0.3 * s, x * s, y * s);
    }
    for (const k of [0.3, 0.5, 0.7]) {
      g.moveTo(k * s, 0);
      g.lineTo((k + 0.16) * s, -0.17 * s);
      g.moveTo(k * s, 0);
      g.lineTo((k + 0.16) * s, 0.17 * s);
    }
    g.stroke();
    g.restore();
    return c;
  });
}

/** The same leaf as a shadow. */
export function shade(sprite: HTMLCanvasElement, colour: string) {
  const c = document.createElement("canvas");
  c.width = sprite.width;
  c.height = sprite.height;
  const g = c.getContext("2d")!;
  g.drawImage(sprite, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = colour;
  g.fillRect(0, 0, c.width, c.height);
  return c;
}

/** Where each grape hangs in a bunch, top row first. */
export const GRAPES: [number, number, number][] = (() => {
  const rnd = seeded(7);
  const out: [number, number, number][] = [];
  [3, 4, 4, 3, 3, 2, 1].forEach((n, r) => {
    for (let i = 0; i < n; i++) out.push([(i - (n - 1) / 2) * 0.92 + (rnd() - 0.5) * 0.24, 0.8 + r * 0.8 + (rnd() - 0.5) * 0.2, 0.92 + rnd() * 0.2]);
  });
  return out;
})();
