import { sheet } from "../canvas2d";
import { clamp, seeded } from "../transitions/motion";

type G = CanvasRenderingContext2D;
/** Half the parcel, across and down. */
export const PW = 1.16;
export const PH = 0.86;

const ease = (x: number) => x * x * (3 - 2 * x);

function leaf(g: G, x: number, y: number, a: number, l: number, c: string) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(l * 0.5, -l * 0.34, l, 0);
  g.quadraticCurveTo(l * 0.5, l * 0.34, 0, 0);
  g.fill();
  g.strokeStyle = "rgba(255,255,255,.28)";
  g.lineWidth = l * 0.035;
  g.beginPath();
  g.moveTo(l * 0.08, 0);
  g.lineTo(l * 0.9, 0);
  g.stroke();
  g.restore();
}

/** What's going in it: a box of flowers, seen from above. */
export function flowers(px: number) {
  const { c, g } = sheet(Math.ceil(PW * 2 * px), Math.ceil(PH * 2 * px));
  g.scale(px, px);
  g.translate(PW, PH);
  const r = seeded(12);
  g.fillStyle = "#f7f1e6";
  g.fillRect(-PW, -PH, PW * 2, PH * 2);
  g.fillStyle = "#24402f";
  g.fillRect(-PW + 0.06, -PH + 0.06, PW * 2 - 0.12, PH * 2 - 0.12);
  g.save();
  g.beginPath();
  g.rect(-PW + 0.06, -PH + 0.06, PW * 2 - 0.12, PH * 2 - 0.12);
  g.clip();
  const greens = ["#3f7a52", "#2f6547", "#6fa07a", "#88b39a", "#265440"];
  for (let i = 0; i < 130; i++) leaf(g, (r() * 2 - 1) * PW, (r() * 2 - 1) * PH, r() * 6.3, 0.2 + r() * 0.22, greens[(r() * 5) | 0]);
  const star = (x: number, y: number, z: number) => {
    // Poinsettia: two rows of points and a yellow middle.
    for (const [n, l, col, o] of [[7, 1, "#b5152f", 0], [7, 0.78, "#d92a43", 0.45], [5, 0.48, "#ee5064", 0.2]] as const)
      for (let i = 0; i < n; i++) leaf(g, x, y, (i / n) * 6.283 + o + x, z * l, col);
    g.fillStyle = "#f7cf4b";
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.arc(x + Math.cos(i * 1.05) * z * 0.09, y + Math.sin(i * 1.05) * z * 0.09, z * 0.055, 0, 7);
      g.fill();
    }
  };
  const rose = (x: number, y: number, z: number, a: string, b: string) => {
    for (let i = 0; i < 5; i++) {
      const q = 1 - i * 0.18;
      for (let j = 0; j < 5; j++) {
        const an = (j / 5) * 6.283 + i * 0.7;
        g.fillStyle = (i + j) % 2 ? a : b;
        g.beginPath();
        g.arc(x + Math.cos(an) * z * 0.44 * q, y + Math.sin(an) * z * 0.44 * q, z * 0.54 * q, 0, 7);
        g.fill();
      }
    }
  };
  star(-0.62, -0.36, 0.42);
  star(0.7, 0.34, 0.44);
  rose(-0.02, -0.4, 0.27, "#fff", "#f3e6e0");
  rose(0.62, -0.42, 0.25, "#ffd9d6", "#f7bdbd");
  rose(-0.7, 0.4, 0.27, "#ffd9d6", "#f7bdbd");
  rose(0.14, 0.42, 0.25, "#fff", "#f3e6e0");
  star(0.12, 0.02, 0.36);
  rose(-0.42, 0.06, 0.2, "#fff", "#f3e6e0");
  g.fillStyle = "#c51d36";
  for (let i = 0; i < 34; i++) {
    g.beginPath();
    g.arc((r() * 2 - 1) * PW * 0.92, (r() * 2 - 1) * PH * 0.9, 0.028, 0, 7);
    g.fill();
  }
  g.restore();
  return c;
}

/** Printed paper, big enough for any flap. */
export function paper(px: number) {
  const { c, g } = sheet(Math.ceil(PW * 2 * px), Math.ceil(PH * 2 * px));
  g.scale(px, px);
  g.fillStyle = "#1f6b52";
  g.fillRect(0, 0, 9, 9);
  for (let y = 0; y < 9; y++)
    for (let x = 0; x < 12; x++) {
      const X = x * 0.24 + (y % 2) * 0.12;
      const Y = y * 0.21 + 0.06;
      if ((x + y) % 3) {
        g.strokeStyle = "#f4ead2";
        g.lineWidth = 0.012;
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(X, Y + 0.06);
        g.lineTo(X, Y - 0.06);
        for (const e of [0.035, 0, -0.032])
          for (const d of [-1, 1]) {
            g.moveTo(X, Y + e);
            g.lineTo(X + d * (0.04 + e * 0.3), Y + e - 0.028);
          }
        g.stroke();
      } else {
        g.fillStyle = "#f2b84b";
        g.beginPath();
        g.arc(X, Y, 0.021, 0, 7);
        g.fill();
      }
    }
  return c;
}

export type Look = { sides: number; ends: number; ribbon: number; bow: number };

/** The parcel in whatever state it's got to. One unit is `px` across the sheets above. */
export function parcel(g: G, q: Look, box: HTMLCanvasElement, print: HTMLCanvasElement) {
  const lift = (x: number) => Math.sin(clamp(x) * Math.PI);
  // The paper underneath, plain side up.
  const flap = (dir: "l" | "r" | "t" | "b", p0: number) => {
    const p = ease(clamp(p0));
    const across = dir === "l" || dir === "r";
    const neg = dir === "l" || dir === "t";
    const edge = across ? PW : PH;
    const len = across ? PW * 1.04 : PH * 0.98;
    // Out flat, up, then over.
    const x = Math.cos(p * Math.PI) * len;
    const up = 1 + lift(p) * 0.1;
    const o = across ? PH * up : PW * up;
    const taper = across ? 1 : 0.8;
    const A = across ? PH : PW;
    const pts: [number, number][] = [
      [-edge, -A],
      [-edge - x, -o * taper],
      [-edge - x, o * taper],
      [-edge, A],
    ];
    const at = ([a, b]: [number, number]): [number, number] => {
      const m = neg ? a : -a;
      return across ? [m, b] : [b, m];
    };
    const path = new Path2D();
    pts.forEach((v, i) => path[i ? "lineTo" : "moveTo"](...at(v)));
    path.closePath();
    const front = p > 0.5;
    g.save();
    g.shadowColor = `rgba(50,20,60,${0.22 + lift(p) * 0.3})`;
    g.shadowBlur = 14 + lift(p) * 40;
    g.shadowOffsetY = 4 + lift(p) * 22;
    g.fillStyle = front ? "#1f6b52" : "#e2c79c";
    g.fill(path);
    g.restore();
    g.save();
    g.clip(path);
    if (front) g.drawImage(print, -PW, -PH, PW * 2, PH * 2);
    const sh = across ? g.createLinearGradient(neg ? -edge : edge, 0, neg ? -edge - x : edge + x, 0) : g.createLinearGradient(0, neg ? -edge : edge, 0, neg ? -edge - x : edge + x);
    sh.addColorStop(0, front ? "rgba(255,255,255,.2)" : "rgba(120,80,30,.3)");
    sh.addColorStop(0.14, "rgba(255,255,255,0)");
    sh.addColorStop(1, `rgba(0,0,0,${0.05 + lift(p) * 0.3})`);
    g.fillStyle = sh;
    g.fillRect(-3, -3, 6, 6);
    g.restore();
  };
  if (q.ends < 0.5) {
    flap("t", q.ends);
    flap("b", q.ends);
  }
  if (q.sides < 0.5) {
    flap("l", q.sides);
    flap("r", q.sides);
  }
  g.save();
  g.shadowColor = "rgba(50,20,60,.42)";
  g.shadowBlur = 34;
  g.shadowOffsetY = 16;
  g.fillStyle = "#f7f1e6";
  g.fillRect(-PW, -PH, PW * 2, PH * 2);
  g.restore();
  g.drawImage(box, -PW, -PH, PW * 2, PH * 2);
  if (q.sides >= 0.5) {
    flap("l", q.sides);
    flap("r", q.sides);
  }
  if (q.ends >= 0.5) {
    flap("t", q.ends);
    flap("b", q.ends);
  }
  // Ribbon: one way, then the other.
  const r1 = ease(clamp(q.ribbon * 2));
  const r2 = ease(clamp(q.ribbon * 2 - 1));
  const kx = -0.36;
  const band = (x: number, y: number, w: number, h: number, up: boolean) => {
    if (w <= 0 || h <= 0) return;
    g.save();
    g.shadowColor = "rgba(20,0,20,.4)";
    g.shadowBlur = 7;
    g.shadowOffsetY = 3;
    const f = up ? g.createLinearGradient(x, 0, x + w, 0) : g.createLinearGradient(0, y, 0, y + h);
    for (const [o, c] of [[0, "#a10f2b"], [0.25, "#ef4560"], [0.5, "#cf1f3c"], [0.78, "#e8364f"], [1, "#8d0a23"]] as const) f.addColorStop(o, c);
    g.fillStyle = f;
    g.fillRect(x, y, w, h);
    g.restore();
  };
  band(-PW, -0.09, PW * 2 * r1, 0.18, false);
  band(kx - 0.09, -PH, 0.18, PH * 2 * r2, true);
  const b = q.bow;
  if (b > 0.01) {
    g.save();
    g.translate(kx, 0);
    // Holly first, so the bow holds it.
    for (const [a, l] of [[-0.5, 0.5], [0.35, 0.46], [2.5, 0.42]]) leaf(g, 0, 0, a, l * clamp(b), "#2f7a4c");
    g.scale(b, b);
    g.shadowColor = "rgba(20,0,20,.42)";
    g.shadowBlur = 12;
    g.shadowOffsetY = 6;
    for (const d of [-1, 1]) {
      const f = g.createLinearGradient(0, 0, d * 0.6, 0);
      f.addColorStop(0, "#8d0a23");
      f.addColorStop(0.45, "#e8364f");
      f.addColorStop(1, "#c01733");
      g.fillStyle = f;
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(d * 0.1, 0.22, d * 0.26, 0.42, d * 0.38, 0.58);
      g.lineTo(d * 0.42, 0.42);
      g.lineTo(d * 0.56, 0.44);
      g.bezierCurveTo(d * 0.42, 0.24, d * 0.2, 0.1, 0, 0);
      g.fill();
      g.beginPath();
      g.moveTo(0, 0.02);
      g.bezierCurveTo(d * 0.24, -0.46, d * 0.7, -0.42, d * 0.68, -0.1);
      g.bezierCurveTo(d * 0.68, 0.2, d * 0.28, 0.2, 0, 0.02);
      g.fill();
      g.fillStyle = "#7d0a20";
      g.beginPath();
      g.moveTo(d * 0.1, -0.03);
      g.bezierCurveTo(d * 0.28, -0.28, d * 0.54, -0.28, d * 0.54, -0.1);
      g.bezierCurveTo(d * 0.52, 0.06, d * 0.28, 0.08, d * 0.1, -0.03);
      g.fill();
    }
    g.fillStyle = "#e8364f";
    g.beginPath();
    g.roundRect(-0.12, -0.12, 0.24, 0.24, 0.08);
    g.fill();
    g.fillStyle = "#ffb9c0";
    g.globalAlpha = 0.35;
    g.beginPath();
    g.roundRect(-0.09, -0.1, 0.07, 0.19, 0.03);
    g.fill();
    g.restore();
  }
}
