import { seeded } from "../transitions/motion";
import type { Spring } from "../navs/showpiece";

// A macaw made of feathers. Each one is laid over the last like a roof tile
// and hangs from its own small spring, so stroking it, startling it or making
// it talk all ruffle the same bird.

export type Feather = { x: number; y: number; a: number; w: number; l: number; c: string; d: string; s: Spring; part: number };

/** The bird is worked out in a box about 400 by 760, standing on y = 520. */
const RED = ["#e5281e", "#d81f1c", "#ee3a25", "#c91a1d"];
const GOLD = ["#ffc21f", "#ffb310", "#ffd24a"];
const BLUE = ["#1267c4", "#0d55ad", "#1c7bd9", "#0a4794"];
const darker = (c: string) => {
  const n = parseInt(c.slice(1), 16);
  const f = (v: number) => Math.round(v * 0.7);
  return `rgb(${f(n >> 16)} ${f((n >> 8) & 255)} ${f(n & 255)})`;
};

export function plumage(): Feather[] {
  const rnd = seeded(19);
  const out: Feather[] = [];
  const add = (x: number, y: number, a: number, w: number, l: number, cs: string[], part: number) => {
    const c = cs[Math.floor(rnd() * cs.length)];
    out.push({ x, y, a: a + (rnd() - 0.5) * 0.12, w: w * (0.92 + rnd() * 0.16), l: l * (0.92 + rnd() * 0.16), c, d: darker(c), s: { x: 0, v: 0 }, part });
  };
  // Tail, longest first, underneath everything.
  for (let i = 0; i < 7; i++) {
    const u = i - 3;
    add(212 + u * 9, 470 - Math.abs(u) * 5, 0.03 + u * 0.035, 25, 318 - Math.abs(u) * 34, u % 2 ? BLUE : RED, 0);
  }
  // Breast, bottom row up.
  for (let r = 9; r >= 0; r--) {
    const y = 236 + r * 27;
    const wide = 74 + Math.sin((r / 9) * Math.PI * 0.86) * 32;
    const n = 6;
    for (let i = 0; i < n; i++) {
      const u = (i + (r % 2) * 0.5) / (n - 0.5) - 0.5;
      add(176 + u * 2 * wide - r * 1.6, y - Math.abs(u) * 14, u * -0.55, 35, 48, RED, 1);
    }
  }
  // Wing: long blues, then gold, then red over the shoulder.
  for (let r = 0; r < 6; r++) add(284 - r * 7, 372 + r * 9, 0.2 - r * 0.045, 27, 186 - r * 9, BLUE, 2);
  for (let r = 4; r >= 0; r--)
    for (let i = 0; i < 5; i++) {
      const cs = r > 2 ? BLUE : r > 1 ? GOLD : RED;
      add(224 + i * 17 + r * 3, 286 + r * 27 + i * 5, 0.24 - i * 0.05, 31, 60 + r * 7, cs, 2);
    }
  // Neck and head, small and close.
  for (let r = 8; r >= 0; r--) {
    const y = 104 + r * 17;
    const wide = 45 + Math.sin(Math.min(1, r / 6) * 1.5) * 26;
    for (let i = 0; i < 6; i++) {
      const u = (i + (r % 2) * 0.5) / 5.5 - 0.5;
      add(184 + u * 2 * wide, y - (1 - u * u * 4) * 10 + 8, u * -0.7, 27, 33, RED, 3);
    }
  }
  return out;
}

/** One feather: a blade with a rib, hanging down from its root. */
export function quill(g: CanvasRenderingContext2D, f: Feather, bend: number) {
  const { w, l } = f;
  g.save();
  g.translate(f.x, f.y);
  g.rotate(-f.a + bend);
  g.beginPath();
  g.moveTo(-w * 0.24, 0);
  g.bezierCurveTo(-w * 0.66, l * 0.34, -w * 0.56, l * 0.84, 0, l);
  g.bezierCurveTo(w * 0.56, l * 0.84, w * 0.66, l * 0.34, w * 0.24, 0);
  g.closePath();
  g.fillStyle = f.c;
  g.fill();
  g.strokeStyle = f.d;
  g.lineWidth = 1.5;
  g.stroke();
  // The half that's turned away from the light.
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(0, l);
  g.bezierCurveTo(w * 0.56, l * 0.84, w * 0.66, l * 0.34, w * 0.24, 0);
  g.fillStyle = f.d;
  g.globalAlpha = 0.34;
  g.fill();
  g.globalAlpha = 0.5;
  g.beginPath();
  g.moveTo(0, l * 0.12);
  g.lineTo(0, l * 0.9);
  g.stroke();
  g.globalAlpha = 1;
  g.restore();
}
