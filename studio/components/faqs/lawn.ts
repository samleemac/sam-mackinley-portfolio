import { sheet } from "../canvas2d";
import { seeded } from "../transitions/motion";

// A lawn from above, long and then cut, and the ride-on that does the cutting.

type G = CanvasRenderingContext2D;

const TALL = ["#2c7a2a", "#378c30", "#459c37", "#55ab3d", "#6cba48"];

/** A square of long grass that repeats without a join. */
function turf(k: number) {
  const N = 240;
  const { c, g } = sheet(N, N, k);
  const r = seeded(5);
  g.fillStyle = "#2f7d2b";
  g.fillRect(0, 0, N, N);
  g.lineCap = "round";
  for (let i = 0; i < 5200; i++) {
    const x = r() * N;
    const y = (i / 5200) * N;
    const l = 7 + r() * 9;
    const b = (r() - 0.5) * 9;
    g.strokeStyle = TALL[(r() * 5) | 0];
    g.lineWidth = 1 + r() * 0.9;
    for (const ox of x < 12 ? [0, N] : x > N - 12 ? [0, -N] : [0])
      for (const oy of y < 18 ? [0, N] : [0]) {
        g.beginPath();
        g.moveTo(x + ox, y + oy);
        g.quadraticCurveTo(x + ox + b * 0.2, y + oy - l * 0.6, x + ox + b, y + oy - l);
        g.stroke();
      }
  }
  return c;
}

const tiled = (g: G, tile: HTMLCanvasElement, w: number, h: number, k: number) => {
  const p = g.createPattern(tile, "repeat")!;
  p.setTransform(new DOMMatrix().scale(1 / k));
  g.fillStyle = p;
  g.fillRect(0, 0, w, h);
};

export function longGrass(w: number, h: number, k: number) {
  const { c, g } = sheet(w, h, k);
  const r = seeded(17);
  tiled(g, turf(k), w, h, k);
  // Nobody's lawn is one colour.
  for (let i = 0; i < 22; i++) {
    const x = r() * w;
    const y = r() * h;
    const s = Math.min(w, h) * (0.16 + r() * 0.24);
    const f = g.createRadialGradient(x, y, 0, x, y, s);
    f.addColorStop(0, i % 2 ? "rgba(170,205,70,.17)" : "rgba(10,60,20,.2)");
    f.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = f;
    g.fillRect(x - s, y - s, s * 2, s * 2);
  }
  // Daisies and dandelions, which is why you rang.
  const n = Math.round((w * h) / 8200);
  for (let i = 0; i < n; i++) {
    const x = r() * w;
    const y = r() * h;
    const s = 3.2 + r() * 2.4;
    g.fillStyle = "rgba(10,50,10,.35)";
    g.beginPath();
    g.arc(x + 1.5, y + 3, s * 1.1, 0, 7);
    g.fill();
    if (i % 3) {
      g.fillStyle = "#fff";
      for (let q = 0; q < 9; q++) {
        g.beginPath();
        g.ellipse(x + Math.cos(q * 0.7) * s * 0.7, y + Math.sin(q * 0.7) * s * 0.7, s * 0.52, s * 0.26, q * 0.7, 0, 7);
        g.fill();
      }
    }
    g.fillStyle = "#ffd22e";
    g.beginPath();
    g.arc(x, y, i % 3 ? s * 0.42 : s * 0.95, 0, 7);
    g.fill();
  }
  return c;
}

/** Biggest the words can be, one line each. */
export function sizeFor(g: G, lines: string[], font: string, wide: number, tall: number) {
  g.font = `400 100px ${font}`;
  const w = Math.max(...lines.map((l) => g.measureText(l).width));
  return Math.min((wide / w) * 100, tall / (lines.length * 1.04));
}

/** Mown, in rows, with the words left standing. */
export function shortGrass(w: number, h: number, k: number, rows: number, lines: string[], font: string) {
  const { c, g } = sheet(w, h, k);
  const r = seeded(lines.join("").length * 31 + 2);
  const rh = h / rows;
  for (let i = 0; i < rows; i++) {
    const f = g.createLinearGradient(0, i * rh, 0, (i + 1) * rh);
    const [a, b] = i % 2 ? ["#8fc646", "#86bd40"] : ["#b9e067", "#aed85c"];
    f.addColorStop(0, a);
    f.addColorStop(1, b);
    g.fillStyle = f;
    g.fillRect(0, i * rh, w, rh + 1);
    g.fillStyle = "rgba(60,120,20,.24)";
    g.fillRect(0, i * rh - 0.8, w, 1.6);
  }
  const specks = (w * h) / 26;
  for (let i = 0; i < specks; i++) {
    const y = r() * h;
    const back = Math.floor(y / rh) % 2;
    g.fillStyle = r() < 0.5 ? `rgba(240,255,170,${0.16 + r() * 0.22})` : `rgba(50,110,20,${0.12 + r() * 0.2})`;
    g.fillRect(r() * w, y, (back ? 2 : 3.4) + r() * 3, 1);
  }
  // Which bits he went round.
  const px = sizeFor(g, lines, font, w * 0.9, h * 0.76);
  const m = sheet(w, h);
  m.g.font = `400 ${px}px ${font}`;
  m.g.textAlign = "center";
  m.g.textBaseline = "alphabetic";
  const lh = px * 1.04;
  lines.forEach((l, i) => m.g.fillText(l, w / 2, h / 2 + (i - lines.length / 2) * lh + px * 0.88));
  const tall = Math.max(5, px * 0.075);
  g.save();
  g.filter = `blur(${(tall * 0.35 * k).toFixed(1)}px)`;
  g.globalAlpha = 0.6;
  const dark = sheet(w, h);
  dark.g.drawImage(m.c, 0, 0);
  dark.g.globalCompositeOperation = "source-in";
  dark.g.fillStyle = "#1c5a16";
  dark.g.fillRect(0, 0, w, h);
  g.drawImage(dark.c, tall * 0.55, tall * 0.75, w, h);
  g.restore();
  g.drawImage(dark.c, 0, 0, w, h);
  const D = m.g.getImageData(0, 0, m.c.width, m.c.height).data;
  const W = m.c.width;
  const step = Math.max(2.6, px / 44);
  g.lineCap = "round";
  for (let y = 0; y < h; y += step)
    for (let x = 0; x < w; x += step * 1.15) {
      const X = x + (r() - 0.5) * step * 1.6;
      const Y = y + (r() - 0.5) * step * 1.6;
      const at = ((Y | 0) * W + (X | 0)) * 4 + 3;
      if (!(D[at] > 120)) continue;
      const l = tall * (0.6 + r() * 0.75);
      const b = (r() - 0.5) * l * 0.8;
      g.strokeStyle = TALL[Math.min(4, (r() * 4.2) | 0)];
      g.lineWidth = step * (0.36 + r() * 0.3);
      g.beginPath();
      g.moveTo(X, Y);
      g.quadraticCurveTo(X + b * 0.2, Y - l * 0.6, X + b, Y - l);
      g.stroke();
    }
  return c;
}

/** The ride-on, from a bird's point of view, facing right. A unit is how wide it cuts. */
export function mower(g: G, wheel: number) {
  g.save();
  g.fillStyle = "rgba(10,50,10,.34)";
  g.beginPath();
  g.roundRect(-0.6, -0.42, 1.24, 0.98, 0.2);
  g.fill();
  // Wheels.
  g.fillStyle = "#20231f";
  for (const [x, y, l, t] of [[-0.42, -0.41, 0.34, 0.17], [-0.42, 0.41, 0.34, 0.17]] as const) {
    g.beginPath();
    g.roundRect(x - l / 2, y - t / 2, l, t, 0.05);
    g.fill();
  }
  for (const y of [-0.3, 0.3]) {
    g.save();
    g.translate(0.5, y);
    g.rotate(wheel * 0.5);
    g.beginPath();
    g.roundRect(-0.12, -0.06, 0.24, 0.12, 0.04);
    g.fill();
    g.restore();
  }
  // Cutting deck.
  g.fillStyle = "#a81f1a";
  g.beginPath();
  g.roundRect(-0.2, -0.5, 0.46, 1, 0.14);
  g.fill();
  g.fillStyle = "#cf2f26";
  g.beginPath();
  g.roundRect(-0.17, -0.47, 0.4, 0.9, 0.12);
  g.fill();
  // Body and bonnet.
  const f = g.createLinearGradient(0, -0.24, 0, 0.24);
  f.addColorStop(0, "#ff6a4d");
  f.addColorStop(0.5, "#ea3b2a");
  f.addColorStop(1, "#b9241a");
  g.fillStyle = f;
  g.beginPath();
  g.roundRect(-0.56, -0.25, 0.62, 0.5, 0.1);
  g.fill();
  g.beginPath();
  g.roundRect(0.06, -0.2, 0.6, 0.4, 0.13);
  g.fill();
  g.fillStyle = "rgba(255,255,255,.34)";
  g.beginPath();
  g.roundRect(0.14, -0.15, 0.42, 0.055, 0.027);
  g.fill();
  g.fillStyle = "#ffe9a8";
  for (const y of [-0.11, 0.11]) {
    g.beginPath();
    g.ellipse(0.64, y, 0.03, 0.055, 0, 0, 7);
    g.fill();
  }
  // Him: knees, arms, shoulders, hat.
  g.strokeStyle = "#2c4f86";
  g.lineCap = "round";
  g.lineWidth = 0.13;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(-0.28, s * 0.1);
    g.lineTo(-0.02, s * 0.16);
    g.stroke();
  }
  g.strokeStyle = "#2a2d2a";
  g.lineWidth = 0.035;
  g.beginPath();
  g.ellipse(0.05, 0, 0.07, 0.13, wheel * 0.4, 0, 7);
  g.stroke();
  g.strokeStyle = "#f4f1e6";
  g.lineWidth = 0.1;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(-0.28, s * 0.19);
    g.quadraticCurveTo(-0.12, s * 0.26, 0.03, s * 0.11);
    g.stroke();
    g.fillStyle = "#d99a6c";
    g.beginPath();
    g.arc(0.045, s * 0.1, 0.05, 0, 7);
    g.fill();
  }
  g.fillStyle = "#f4f1e6";
  g.beginPath();
  g.ellipse(-0.3, 0, 0.13, 0.25, 0, 0, 7);
  g.fill();
  g.fillStyle = "rgba(60,20,10,.28)";
  g.beginPath();
  g.arc(-0.25, 0.03, 0.22, 0, 7);
  g.fill();
  const hat = g.createRadialGradient(-0.31, -0.05, 0.01, -0.27, 0, 0.23);
  hat.addColorStop(0, "#ffe9ae");
  hat.addColorStop(1, "#dcae55");
  g.fillStyle = hat;
  g.beginPath();
  g.arc(-0.27, 0, 0.225, 0, 7);
  g.fill();
  g.strokeStyle = "rgba(140,90,30,.35)";
  g.lineWidth = 0.009;
  for (const q of [0.205, 0.18, 0.155]) {
    g.beginPath();
    g.arc(-0.27, 0, q, 0, 7);
    g.stroke();
  }
  g.fillStyle = "#23603a";
  g.beginPath();
  g.arc(-0.27, 0, 0.125, 0, 7);
  g.fill();
  g.fillStyle = "#f6d98d";
  g.beginPath();
  g.arc(-0.275, -0.006, 0.105, 0, 7);
  g.fill();
  g.restore();
}
