import { sheet } from "../canvas2d";
import { seeded } from "../transitions/motion";

// The campsite, sliced down the middle so you can see what's buried in it.

type G = CanvasRenderingContext2D;

const tent = (g: G, x: number, y: number, s: number, a: string, b: string) => {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.fillStyle = b;
  g.beginPath();
  g.moveTo(0.1, -1);
  g.lineTo(1.5, -0.86);
  g.lineTo(1.95, 0);
  g.lineTo(0.8, 0);
  g.fill();
  g.fillStyle = a;
  g.beginPath();
  g.moveTo(0.1, -1);
  g.lineTo(0.84, 0);
  g.lineTo(-0.7, 0);
  g.fill();
  const f = g.createLinearGradient(0, -0.8, 0, 0);
  f.addColorStop(0, "#7a4a18");
  f.addColorStop(1, "#ffcf70");
  g.fillStyle = f;
  g.beginPath();
  g.moveTo(0.1, -0.82);
  g.quadraticCurveTo(0.12, -0.3, 0.42, 0);
  g.lineTo(-0.22, 0);
  g.quadraticCurveTo(0.08, -0.3, 0.1, -0.82);
  g.fill();
  g.strokeStyle = "rgba(60,40,10,.4)";
  g.lineWidth = 0.02;
  g.beginPath();
  g.moveTo(0.1, -1);
  g.lineTo(-1.05, 0.04);
  g.moveTo(1.5, -0.86);
  g.lineTo(2.3, 0.04);
  g.stroke();
  g.restore();
};

const pine = (g: G, x: number, y: number, h: number, col: string) => {
  g.fillStyle = "#5b3a20";
  g.fillRect(x - h * 0.025, y - h * 0.16, h * 0.05, h * 0.17);
  g.fillStyle = col;
  for (let i = 0; i < 4; i++) {
    const t = y - h * (0.1 + i * 0.2);
    const w = h * (0.25 - i * 0.045);
    g.beginPath();
    g.moveTo(x - w, t);
    g.quadraticCurveTo(x, t + h * 0.045, x + w, t);
    g.lineTo(x, t - h * 0.31);
    g.fill();
  }
};

export const soilAt = (x: number, gy: number, L: number) => gy + Math.sin(x / (L * 1.3)) * L * 0.012;

export function camp(w: number, h: number, gy: number, L: number, k: number) {
  const { c, g } = sheet(w, h, k);
  const r = seeded(31);
  const sky = g.createLinearGradient(0, 0, 0, gy);
  sky.addColorStop(0, "#a5dcf2");
  sky.addColorStop(0.7, "#e6f3dc");
  sky.addColorStop(1, "#fdeebc");
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#fff6d2";
  g.beginPath();
  g.arc(w * 0.83, gy - L * 1.75, L * 0.27, 0, 7);
  g.fill();
  // Hills, going back.
  for (const [amp, lift, col, f] of [[0.2, 0.86, "#bfdcb6", 1.7], [0.16, 0.6, "#93c48e", 2.6]] as const) {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(0, gy);
    for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, gy - L * (lift + amp * Math.sin((x / w) * f * 3 + f) + amp * 0.4 * Math.sin((x / w) * f * 7)));
    g.lineTo(w + 8, gy);
    g.fill();
  }
  for (let i = 0; i < 15; i++) {
    const x = ((i + r() * 0.6) / 15) * w;
    // Shorter on the left, where the writing is.
    pine(g, x, gy - L * (0.28 + r() * 0.12), L * (x < w * 0.56 ? 0.36 + r() * 0.24 : 0.5 + r() * 0.5), ["#3f8a5a", "#357a50", "#4b9762"][i % 3]);
  }
  g.fillStyle = "#79b64c";
  g.beginPath();
  g.moveTo(0, gy + 4);
  for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, gy - L * (0.32 + 0.035 * Math.sin((x / w) * 9)));
  g.lineTo(w + 8, gy + 4);
  g.fill();
  tent(g, w * 0.69, gy - L * 0.27, L * 0.42, "#ff6b3d", "#d94a22");
  tent(g, w * 0.93, gy - L * 0.3, L * 0.3, "#ffd23c", "#e0a51b");
  // The lawn.
  const lawn = g.createLinearGradient(0, gy - L * 0.24, 0, gy);
  lawn.addColorStop(0, "#5fa638");
  lawn.addColorStop(1, "#3f8a2a");
  g.fillStyle = lawn;
  g.beginPath();
  g.moveTo(0, h);
  for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, gy - L * (0.2 + 0.02 * Math.sin((x / w) * 13 + 1)));
  g.lineTo(w + 8, h);
  g.fill();
  // And under it.
  const soil = g.createLinearGradient(0, gy, 0, h);
  soil.addColorStop(0, "#8a5530");
  soil.addColorStop(0.3, "#74441f");
  soil.addColorStop(1, "#4c2a13");
  g.fillStyle = soil;
  g.beginPath();
  g.moveTo(0, h);
  for (let x = 0; x <= w + 6; x += 6) g.lineTo(x, soilAt(x, gy, L) + L * 0.035);
  g.lineTo(w + 8, h);
  g.fill();
  g.save();
  g.clip();
  for (const [d, col] of [[0.95, "rgba(50,24,8,.28)"], [1.35, "rgba(40,18,6,.3)"]] as const) {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, gy + L * (d + 0.07 * Math.sin(x / (L * 0.9) + d * 7) + 0.03 * Math.sin(x / (L * 0.31))));
    g.lineTo(w + 8, h);
    g.fill();
  }
  const deep = h - gy;
  for (let i = 0; i < (w * deep) / 900; i++) {
    const x = r() * w;
    const y = gy + L * 0.07 + r() * deep;
    const s = L * (0.004 + r() ** 3 * 0.018);
    g.fillStyle = r() < 0.5 ? `rgba(255,214,160,${0.08 + r() * 0.16})` : `rgba(40,16,4,${0.12 + r() * 0.2})`;
    g.beginPath();
    g.ellipse(x, y, s * 1.4, s, r() * 3, 0, 7);
    g.fill();
  }
  for (let i = 0; i < 13; i++) {
    const x = r() * w;
    // Anywhere but on top of something he's meant to find.
    const y = gy + L * (i % 3 ? 0.86 + r() * 1.1 : 0.14 + r() * 0.1);
    const s = L * (0.035 + r() * 0.06);
    g.fillStyle = ["#a99a86", "#8f8170", "#b9ab95"][i % 3];
    g.beginPath();
    g.ellipse(x, y, s * 1.3, s, r() - 0.5, 0, 7);
    g.fill();
    g.fillStyle = "rgba(255,255,255,.2)";
    g.beginPath();
    g.ellipse(x - s * 0.3, y - s * 0.35, s * 0.7, s * 0.34, -0.2, 0, 7);
    g.fill();
  }
  // Roots, and a worm who's read all this already.
  g.lineCap = "round";
  g.strokeStyle = "rgba(225,180,125,.35)";
  for (let i = 0; i < 24; i++) {
    const x = ((i + r()) / 24) * w;
    g.lineWidth = L * (0.006 + r() * 0.008);
    g.beginPath();
    g.moveTo(x, gy);
    g.bezierCurveTo(x + (r() - 0.5) * L * 0.2, gy + L * 0.1, x + (r() - 0.5) * L * 0.3, gy + L * 0.16, x + (r() - 0.5) * L * 0.4, gy + L * (0.16 + r() * 0.2));
    g.stroke();
  }
  g.strokeStyle = "#e58f86";
  g.lineWidth = L * 0.038;
  const wx = w * 0.4;
  const wy = gy + L * 0.62;
  g.beginPath();
  g.moveTo(wx, wy);
  g.bezierCurveTo(wx + L * 0.08, wy - L * 0.14, wx + L * 0.16, wy + L * 0.12, wx + L * 0.25, wy - L * 0.02);
  g.stroke();
  g.fillStyle = "#1d0f0a";
  g.beginPath();
  g.arc(wx + L * 0.25, wy - L * 0.026, L * 0.006, 0, 7);
  g.fill();
  g.restore();
  // Grass along the cut edge.
  for (let x = -4; x < w + 4; x += L * 0.022) {
    const y = soilAt(x, gy, L);
    const s = L * (0.05 + r() * 0.055);
    g.strokeStyle = ["#4f9a31", "#5fae3b", "#3b8427", "#74c04a"][(r() * 4) | 0];
    g.lineWidth = L * 0.013;
    g.beginPath();
    g.moveTo(x, y + L * 0.045);
    g.quadraticCurveTo(x, y - s * 0.4, x + (r() - 0.5) * s * 0.9, y - s);
    g.stroke();
  }
  return c;
}

/** The hole so far, in cross section. */
export function hole(g: G, x: number, gy: number, L: number, d: number, dir: number) {
  if (d < 0.02) return;
  const D = L * 0.66 * d;
  const W = L * (0.24 + 0.14 * d);
  g.save();
  g.translate(x, gy);
  g.scale(dir, 1);
  const path = (e: number) => {
    g.beginPath();
    g.moveTo(-W * 1.5 - e, -L * 0.1);
    g.lineTo(-W * 1.45 - e, L * 0.02);
    g.bezierCurveTo(-W * 1.1 - e, D * 0.3, -W * 0.85 - e, D * 0.95 + e, 0, D + e);
    g.bezierCurveTo(W * 0.9 + e, D + e, W * 0.86 + e, D * 0.4, W * 1.02 + e, L * 0.02);
    g.lineTo(W * 1.06 + e, -L * 0.1);
  };
  g.save();
  g.beginPath();
  g.rect(-L, 0, L * 2, L);
  g.clip();
  path(L * 0.03);
  g.fillStyle = "#a96d3f";
  g.fill();
  path(0);
  const f = g.createLinearGradient(0, 0, 0, D);
  f.addColorStop(0, "#3d2110");
  f.addColorStop(1, "#24110a");
  g.fillStyle = f;
  g.fill();
  g.restore();
  g.restore();
}
