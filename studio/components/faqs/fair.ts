import { sheet } from "../canvas2d";
import { seeded } from "../transitions/motion";

// The fair at closing time, and the strength tester. The tower's measured from
// its foot: `x` is its middle, `y` the ground, `T` how tall and `U` how wide.

type G = CanvasRenderingContext2D;
export type Tower = { x: number; y: number; T: number; U: number };

/** Where 0 (no) and 1 (the bell) are on the way up. */
export const levelY = (t: Tower, v: number) => t.y - t.U * 0.62 - v * (t.T - t.U * 1.5);

export function fairground(w: number, h: number, gy: number, k: number) {
  const { c, g } = sheet(w, h, k);
  const r = seeded(8);
  const sky = g.createLinearGradient(0, 0, 0, gy);
  sky.addColorStop(0, "#2a1155");
  sky.addColorStop(0.55, "#7a2272");
  sky.addColorStop(0.85, "#e0565f");
  sky.addColorStop(1, "#ff9a5a");
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) {
    g.fillStyle = `rgba(255,240,220,${0.2 + r() * 0.6})`;
    g.beginPath();
    g.arc(r() * w, r() ** 1.6 * gy * 0.7, 0.6 + r() * 1.1, 0, 7);
    g.fill();
  }
  // Big wheel, a long way off.
  const S = Math.min(w, h);
  const wx = w * 0.9;
  const wy = gy - S * 0.27;
  const wr = S * 0.235;
  g.strokeStyle = "#54185f";
  g.lineWidth = S * 0.008;
  g.beginPath();
  g.moveTo(wx, wy);
  g.lineTo(wx - wr * 0.5, gy);
  g.moveTo(wx, wy);
  g.lineTo(wx + wr * 0.5, gy);
  g.stroke();
  g.lineWidth = S * 0.005;
  for (const q of [1, 0.86]) {
    g.beginPath();
    g.arc(wx, wy, wr * q, 0, 7);
    g.stroke();
  }
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    g.lineWidth = S * 0.0025;
    g.beginPath();
    g.moveTo(wx, wy);
    g.lineTo(wx + Math.cos(a) * wr, wy + Math.sin(a) * wr);
    g.stroke();
    g.fillStyle = i % 2 ? "#ffcf5a" : "#ff8f7a";
    g.beginPath();
    g.arc(wx + Math.cos(a) * wr, wy + Math.sin(a) * wr, S * 0.0065, 0, 7);
    g.fill();
    g.fillStyle = "#54185f";
    g.beginPath();
    g.arc(wx + Math.cos(a) * wr, wy + Math.sin(a) * wr + S * 0.022, S * 0.014, 0, Math.PI);
    g.fill();
  }
  // Tents in front of it.
  const tent = (x: number, s: number, a: string, b: string) => {
    g.save();
    g.translate(x, gy);
    g.scale(s, s);
    const N = 8;
    for (let i = 0; i < N; i++) {
      g.fillStyle = i % 2 ? a : b;
      const p = (q: number) => -0.5 + q / N;
      g.beginPath();
      g.moveTo(p(i) * 0.86, 0);
      g.lineTo(p(i), -0.42);
      g.quadraticCurveTo(p(i) * 0.34, -0.55, 0, -0.86);
      g.quadraticCurveTo(p(i + 1) * 0.34, -0.55, p(i + 1), -0.42);
      g.lineTo(p(i + 1) * 0.86, 0);
      g.fill();
      g.beginPath();
      g.arc(p(i + 0.5), -0.42, 0.5 / N, 0, Math.PI);
      g.fill();
    }
    g.strokeStyle = b;
    g.lineWidth = 0.012;
    g.beginPath();
    g.moveTo(0, -0.85);
    g.lineTo(0, -1.0);
    g.stroke();
    g.fillStyle = a;
    g.beginPath();
    g.moveTo(0, -1.0);
    g.lineTo(0.13, -0.95);
    g.lineTo(0, -0.9);
    g.fill();
    g.restore();
  };
  tent(w * 0.68, S * 0.34, "#a3335f", "#6a1d5c");
  tent(w * 0.06, S * 0.3, "#8e2b62", "#5b1a59");
  // Lights strung across, with their glow.
  // Only on the right when it's wide: the questions are on the left.
  for (const [x0, y0, x1, y1, sag] of w < h ? ([[-0.02, 0.5, 0.5, 0.62, 0.07], [0.5, 0.62, 1.02, 0.44, 0.09]] as const) : ([[0.56, 0.5, 1.02, 0.4, 0.09]] as const)) {
    g.strokeStyle = "rgba(30,8,40,.7)";
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x0 * w, y0 * gy);
    g.quadraticCurveTo(((x0 + x1) / 2) * w, (Math.max(y0, y1) + sag * 2) * gy, x1 * w, y1 * gy);
    g.stroke();
    for (let i = 1; i < 14; i++) {
      const q = i / 14;
      const x = ((1 - q) ** 2 * x0 + 2 * q * (1 - q) * ((x0 + x1) / 2) + q * q * x1) * w;
      const y = ((1 - q) ** 2 * y0 + 2 * q * (1 - q) * (Math.max(y0, y1) + sag * 2) + q * q * y1) * gy + S * 0.012;
      const R = S * 0.035;
      const f = g.createRadialGradient(x, y, 0, x, y, R);
      f.addColorStop(0, "rgba(255,215,130,.75)");
      f.addColorStop(0.18, "rgba(255,190,90,.3)");
      f.addColorStop(1, "rgba(255,170,70,0)");
      g.fillStyle = f;
      g.fillRect(x - R, y - R, R * 2, R * 2);
      g.fillStyle = "#fff1c9";
      g.beginPath();
      g.arc(x, y, S * 0.0062, 0, 7);
      g.fill();
    }
  }
  const ground = g.createLinearGradient(0, gy, 0, h);
  ground.addColorStop(0, "#4a1548");
  ground.addColorStop(1, "#260a33");
  g.fillStyle = ground;
  g.fillRect(0, gy, w, h - gy);
  g.fillStyle = "rgba(255,150,90,.22)";
  g.fillRect(0, gy, w, 2);
  for (let i = 0; i < 90; i++) {
    g.fillStyle = `rgba(255,170,120,${r() * 0.1})`;
    g.fillRect(r() * w, gy + 4 + r() * (h - gy), 3 + r() * 8, 1.4);
  }
  return c;
}

export function tower(t: Tower, w: number, h: number, k: number, font: string, marks: { v: number; s: string }[]) {
  const { c, g } = sheet(w, h, k);
  const { x, y, T, U } = t;
  const top = y - T;
  // Shadow and foot.
  g.fillStyle = "rgba(20,4,30,.5)";
  g.beginPath();
  g.ellipse(x, y + U * 0.03, U * 1.35, U * 0.13, 0, 0, 7);
  g.fill();
  const wood = g.createLinearGradient(x - U, 0, x + U, 0);
  wood.addColorStop(0, "#8c1430");
  wood.addColorStop(0.5, "#d42a44");
  wood.addColorStop(1, "#8c1430");
  g.fillStyle = wood;
  g.beginPath();
  g.moveTo(x - U * 0.86, y);
  g.lineTo(x - U * 0.6, y - U * 0.42);
  g.lineTo(x + U * 0.6, y - U * 0.42);
  g.lineTo(x + U * 0.86, y);
  g.fill();
  // The board, cream with a red edge.
  g.fillStyle = "#b81f3a";
  g.beginPath();
  g.roundRect(x - U * 0.52, top + U * 0.55, U * 1.04, T - U * 0.92, U * 0.09);
  g.fill();
  const face = g.createLinearGradient(x - U * 0.42, 0, x + U * 0.42, 0);
  face.addColorStop(0, "#f7dfae");
  face.addColorStop(0.5, "#fff4d8");
  face.addColorStop(1, "#f0d09a");
  g.fillStyle = face;
  g.beginPath();
  g.roundRect(x - U * 0.43, top + U * 0.64, U * 0.86, T - U * 1.1, U * 0.05);
  g.fill();
  // Hot at the top, cold at the bottom.
  const n = marks.length;
  marks.forEach((m, i) => {
    const a = i ? (marks[i - 1].v + m.v) / 2 : -0.045;
    const b = i < n - 1 ? (m.v + marks[i + 1].v) / 2 : 1.0;
    const y0 = levelY(t, b);
    const y1 = levelY(t, a);
    g.fillStyle = ["#2f8fc4", "#2fa89a", "#f2b52c", "#f07a2b", "#e0304a"][i];
    g.fillRect(x - U * 0.43, y0 + 1.5, U * 0.2, y1 - y0 - 3);
    g.fillRect(x + U * 0.23, y0 + 1.5, U * 0.2, y1 - y0 - 3);
    g.save();
    g.fillStyle = "#4d1236";
    g.textAlign = "center";
    g.textBaseline = "middle";
    // Up the side, a letter at a time: a fair's never short of paint.
    const chars = m.s;
    const room = y1 - y0 - 12;
    const px = Math.min(U * 0.145, room / (chars.length * 0.66));
    g.font = `400 ${px}px ${font}`;
    g.fillStyle = "#fff8e6";
    for (const s of [-1, 1]) {
      g.save();
      g.translate(x + s * U * 0.33, (y0 + y1) / 2);
      g.rotate((-Math.PI / 2) * -s);
      g.fillText(chars, 0, px * 0.04, room);
      g.restore();
    }
    g.restore();
  });
  // The slot it runs in.
  const slot = g.createLinearGradient(x - U * 0.09, 0, x + U * 0.09, 0);
  slot.addColorStop(0, "#1c0a22");
  slot.addColorStop(0.6, "#4a2350");
  slot.addColorStop(1, "#1c0a22");
  g.fillStyle = slot;
  g.beginPath();
  g.roundRect(x - U * 0.085, levelY(t, 1) - U * 0.05, U * 0.17, levelY(t, 0) - levelY(t, 1) + U * 0.2, U * 0.08);
  g.fill();
  for (let i = 0; i <= 20; i++) {
    g.fillStyle = "rgba(77,18,54,.55)";
    const l = i % 5 ? 0.05 : 0.1;
    const ty = levelY(t, i / 20);
    g.fillRect(x - U * (0.1 + l), ty, U * l, 1.6);
    g.fillRect(x + U * 0.1, ty, U * l, 1.6);
  }
  return c;
}

/** The bell and its star, which move, so they're drawn every time. */
export function bell(g: G, t: Tower, swing: number, lit: number) {
  const { x, U } = t;
  const by = t.y - t.T + U * 0.36;
  if (lit > 0.01) {
    const f = g.createRadialGradient(x, by, 0, x, by, U * 1.7);
    f.addColorStop(0, `rgba(255,220,120,${0.75 * lit})`);
    f.addColorStop(1, "rgba(255,200,90,0)");
    g.fillStyle = f;
    g.fillRect(x - U * 1.8, by - U * 1.8, U * 3.6, U * 3.6);
  }
  g.save();
  g.translate(x, by);
  g.fillStyle = lit > 0.3 ? "#ffd84a" : "#d99a22";
  g.beginPath();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + swing * 0.12;
    const r = U * (i % 2 ? 0.45 : 0.58);
    g[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
  }
  g.fill();
  g.fillStyle = "#b81f3a";
  g.beginPath();
  g.arc(0, 0, U * 0.42, 0, 7);
  g.fill();
  g.translate(0, -U * 0.27);
  g.rotate(swing);
  const f = g.createLinearGradient(-U * 0.3, 0, U * 0.3, 0);
  f.addColorStop(0, "#a8660c");
  f.addColorStop(0.32, "#ffe9a0");
  f.addColorStop(0.55, "#f0b32a");
  f.addColorStop(1, "#8a4f08");
  g.fillStyle = f;
  g.beginPath();
  g.moveTo(-U * 0.05, 0);
  g.bezierCurveTo(-U * 0.26, U * 0.04, -U * 0.16, U * 0.34, -U * 0.31, U * 0.46);
  g.lineTo(U * 0.31, U * 0.46);
  g.bezierCurveTo(U * 0.16, U * 0.34, U * 0.26, U * 0.04, U * 0.05, 0);
  g.fill();
  g.fillStyle = "#8a4f08";
  g.beginPath();
  g.roundRect(-U * 0.33, U * 0.44, U * 0.66, U * 0.06, U * 0.03);
  g.fill();
  g.beginPath();
  g.arc(-swing * U * 0.5, U * 0.53, U * 0.065, 0, 7);
  g.fill();
  g.restore();
}

export function puck(g: G, t: Tower, v: number) {
  const { x, U } = t;
  const y = levelY(t, v);
  g.save();
  g.shadowColor = "rgba(30,0,30,.6)";
  g.shadowBlur = 10;
  g.shadowOffsetY = 4;
  const f = g.createLinearGradient(x - U * 0.21, 0, x + U * 0.21, 0);
  f.addColorStop(0, "#7b8794");
  f.addColorStop(0.35, "#ffffff");
  f.addColorStop(0.6, "#c2ccd6");
  f.addColorStop(1, "#5d6975");
  g.fillStyle = f;
  g.beginPath();
  g.roundRect(x - U * 0.21, y - U * 0.075, U * 0.42, U * 0.15, U * 0.05);
  g.fill();
  g.restore();
  g.fillStyle = "#e0304a";
  g.fillRect(x - U * 0.21, y - U * 0.02, U * 0.42, U * 0.04);
}

/** Pad and mallet. `a` is how far back it's swung: 0 is down on the pad. */
export function mallet(g: G, t: Tower, a: number, squash: number) {
  const { x, y, U } = t;
  g.fillStyle = "#2a0d33";
  g.beginPath();
  g.roundRect(x - U * 0.34, y - U * 0.48, U * 0.68, U * 0.12, U * 0.04);
  g.fill();
  g.fillStyle = "#ffd84a";
  g.beginPath();
  g.roundRect(x - U * 0.3, y - U * (0.6 - squash * 0.09), U * 0.6, U * (0.13 - squash * 0.03), U * 0.05);
  g.fill();
  g.save();
  // Swung from the left, by somebody just out of shot.
  g.translate(x - U * 1.62, y - U * 0.5);
  g.rotate(-a);
  const L = U * 1.62;
  g.fillStyle = "#8a4f26";
  g.beginPath();
  g.roundRect(-U * 0.1, -U * 0.055 - U * 0.24, L, U * 0.11, U * 0.05);
  g.fill();
  g.fillStyle = "rgba(255,220,160,.35)";
  g.fillRect(-U * 0.05, -U * 0.28, L * 0.95, U * 0.025);
  const f = g.createLinearGradient(L - U * 0.22, 0, L + U * 0.22, 0);
  f.addColorStop(0, "#c98a4a");
  f.addColorStop(0.4, "#f0bd7c");
  f.addColorStop(1, "#8f5626");
  g.fillStyle = f;
  g.beginPath();
  g.roundRect(L - U * 0.22, -U * 0.24 - U * 0.36, U * 0.44, U * 0.72 * 0.7, U * 0.07);
  g.fill();
  g.beginPath();
  g.roundRect(L - U * 0.22, -U * 0.24 - U * 0.36, U * 0.44, U * 0.5, U * 0.07);
  g.fill();
  g.fillStyle = "#b81f3a";
  g.fillRect(L - U * 0.22, -U * 0.54, U * 0.44, U * 0.055);
  g.fillRect(L - U * 0.22, -U * 0.19, U * 0.44, U * 0.055);
  g.restore();
}
