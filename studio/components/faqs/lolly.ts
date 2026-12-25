import { sheet } from "../canvas2d";
import { seeded } from "../transitions/motion";

// Five lollies, lying on their side with the tip to the left. Each is painted
// once, a unit being its height, and then the bites are taken out of the painting.

export const LONG = 1.95;
type G = CanvasRenderingContext2D;

/** Round at the tip, squarer where the stick goes in. */
export function outline(g: G, grow = 0) {
  const h = 0.5 + grow;
  const l = LONG + grow;
  g.beginPath();
  g.moveTo(0.46, -h);
  g.lineTo(l - 0.1, -h);
  g.quadraticCurveTo(l, -h, l, -h + 0.1);
  g.lineTo(l, h - 0.1);
  g.quadraticCurveTo(l, h, l - 0.1, h);
  g.lineTo(0.46, h);
  g.bezierCurveTo(0.12, h, -grow, 0.3, -grow, 0);
  g.bezierCurveTo(-grow, -0.3, 0.12, -h, 0.46, -h);
  g.closePath();
}

const slice = (g: G, x: number, y: number, r: number, a: number, rim: string, flesh: string, mid: string, seed: string) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(1, 0.94);
  g.fillStyle = rim;
  g.beginPath();
  g.arc(0, 0, r, 0, 7);
  g.fill();
  g.fillStyle = flesh;
  g.beginPath();
  g.arc(0, 0, r * 0.9, 0, 7);
  g.fill();
  g.strokeStyle = mid;
  g.lineWidth = r * 0.05;
  for (let i = 0; i < 18; i++) {
    const q = (i / 18) * Math.PI * 2;
    g.beginPath();
    g.moveTo(Math.cos(q) * r * 0.3, Math.sin(q) * r * 0.3);
    g.lineTo(Math.cos(q) * r * 0.78, Math.sin(q) * r * 0.78);
    g.stroke();
  }
  g.fillStyle = mid;
  g.beginPath();
  g.ellipse(0, 0, r * 0.32, r * 0.25, 0, 0, 7);
  g.fill();
  g.fillStyle = seed;
  for (let i = 0; i < 18; i++) {
    const q = ((i + 0.5) / 18) * Math.PI * 2;
    g.beginPath();
    g.ellipse(Math.cos(q) * r * 0.47, Math.sin(q) * r * 0.45, r * 0.065, r * 0.03, q, 0, 7);
    g.fill();
  }
  g.restore();
};

export type Lolly = { ice: string; crumbs: string[]; paint: (g: G, r: () => number) => void };

export const LOLLIES: Lolly[] = [
  {
    // Kiwi, in lime.
    ice: "#d9f2a4",
    crumbs: ["#b7e05c", "#8cc63a", "#e4f6b8"],
    paint: (g) => {
      const f = g.createLinearGradient(0, 0, LONG, 0);
      f.addColorStop(0, "#c5ec62");
      f.addColorStop(1, "#8ed04a");
      g.fillStyle = f;
      g.fillRect(-0.1, -0.7, LONG + 0.3, 1.4);
      for (const [x, y, r, a] of [[0.42, -0.1, 0.3, 0.3], [1.0, 0.2, 0.33, 1.2], [1.05, -0.45, 0.24, 2], [1.62, -0.12, 0.31, 0.7], [0.5, 0.48, 0.22, 0]]) slice(g, x, y, r, a, "#6c8f2a", "#7fbf33", "#e9f5c4", "#23300c");
    },
  },
  {
    // The one with three stripes, which everybody had.
    ice: "#ffd9a0",
    crumbs: ["#f5333f", "#ff8a1f", "#ffd02e"],
    paint: (g) => {
      for (const [x, w, c] of [[-0.1, 0.78, "#f0283c"], [0.68, 0.66, "#ff8420"], [1.34, 0.9, "#ffcf2a"]] as const) {
        g.fillStyle = c;
        g.fillRect(x, -0.7, w, 1.4);
      }
      for (const x of [0.68, 1.34]) {
        const f = g.createLinearGradient(x - 0.07, 0, x + 0.07, 0);
        f.addColorStop(0, x < 1 ? "#f0283c" : "#ff8420");
        f.addColorStop(1, x < 1 ? "#ff8420" : "#ffcf2a");
        g.fillStyle = f;
        g.fillRect(x - 0.07, -0.7, 0.14, 1.4);
      }
    },
  },
  {
    // Watermelon, rind at the bottom.
    ice: "#ffc3c0",
    crumbs: ["#f2414f", "#ff7a80", "#ffffff"],
    paint: (g, r) => {
      g.fillStyle = "#f0404f";
      g.fillRect(-0.1, -0.7, 1.62, 1.4);
      g.fillStyle = "#fff3e2";
      g.fillRect(1.46, -0.7, 0.16, 1.4);
      const f = g.createLinearGradient(1.6, 0, LONG, 0);
      f.addColorStop(0, "#9bd65b");
      f.addColorStop(1, "#2f8f3f");
      g.fillStyle = f;
      g.fillRect(1.6, -0.7, 0.6, 1.4);
      g.fillStyle = "#2a1210";
      for (let i = 0; i < 17; i++) {
        const x = 0.2 + (i % 6) * 0.22 + r() * 0.06;
        const y = -0.33 + Math.floor(i / 6) * 0.33 + (i % 2) * 0.13 + r() * 0.05;
        g.save();
        g.translate(x, y);
        g.rotate(r() * 0.8 - 0.4);
        g.beginPath();
        g.ellipse(0, 0, 0.036, 0.021, 0, 0, 7);
        g.fill();
        g.restore();
      }
    },
  },
  {
    // Orange, dipped, with bits on.
    ice: "#ffd39a",
    crumbs: ["#3d1d12", "#5a2c1b", "#ff9a2e"],
    paint: (g, r) => {
      const f = g.createLinearGradient(0, 0, LONG, 0);
      f.addColorStop(0, "#ffb340");
      f.addColorStop(1, "#ff8a1c");
      g.fillStyle = f;
      g.fillRect(-0.1, -0.7, LONG + 0.3, 1.4);
      g.fillStyle = "#43200f";
      g.beginPath();
      g.moveTo(-0.2, -0.8);
      g.lineTo(1.16, -0.8);
      g.bezierCurveTo(1.1, -0.42, 1.36, -0.4, 1.3, -0.22);
      g.bezierCurveTo(1.24, -0.06, 1.05, -0.1, 1.08, 0.06);
      g.bezierCurveTo(1.12, 0.24, 1.46, 0.16, 1.42, 0.34);
      g.bezierCurveTo(1.38, 0.5, 1.14, 0.4, 1.12, 0.8);
      g.lineTo(-0.2, 0.8);
      g.fill();
      const dots = ["#ff5a7a", "#ffd94a", "#5ad1c8", "#ffffff", "#9d7bff"];
      g.lineCap = "round";
      g.lineWidth = 0.03;
      for (let i = 0; i < 62; i++) {
        const x = 0.06 + r() * 0.98;
        const y = r() - 0.5;
        const a = r() * 6.3;
        g.strokeStyle = dots[i % 5];
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + Math.cos(a) * 0.05, y + Math.sin(a) * 0.05);
        g.stroke();
      }
    },
  },
  {
    // Strawberries and yogurt, not quite stirred.
    ice: "#ffe9ee",
    crumbs: ["#ff8fb0", "#ffd3de", "#e63e63"],
    paint: (g, r) => {
      g.fillStyle = "#ffd6e1";
      g.fillRect(-0.1, -0.7, LONG + 0.3, 1.4);
      for (let i = 0; i < 11; i++) {
        g.strokeStyle = ["#ff7fa5", "#fff7f4", "#f5577f"][i % 3];
        g.lineWidth = 0.05 + r() * 0.09;
        g.beginPath();
        const x = -0.2 + i * 0.23;
        g.moveTo(x, -0.7);
        g.bezierCurveTo(x + 0.4, -0.3, x - 0.32, 0.12, x + 0.22, 0.7);
        g.stroke();
      }
      for (const [x, y, a] of [[0.42, 0.12, 0.4], [0.98, -0.24, 2.2], [1.34, 0.22, 1.1], [1.76, -0.16, 0.2]]) {
        g.save();
        g.translate(x, y);
        g.rotate(a);
        g.fillStyle = "#d92f50";
        g.beginPath();
        g.moveTo(0, 0.2);
        g.bezierCurveTo(0.24, 0.02, 0.17, -0.17, 0, -0.12);
        g.bezierCurveTo(-0.17, -0.17, -0.24, 0.02, 0, 0.2);
        g.fill();
        g.fillStyle = "#ff8fa4";
        g.beginPath();
        g.moveTo(0, 0.12);
        g.bezierCurveTo(0.12, 0.02, 0.09, -0.08, 0, -0.05);
        g.bezierCurveTo(-0.09, -0.08, -0.12, 0.02, 0, 0.12);
        g.fill();
        g.restore();
      }
    },
  },
];

/** The outside, and the paler, wetter inside you see where it's been bitten. */
export function freeze(n: number, u: number) {
  const L = LOLLIES[n];
  const r = seeded(n * 71 + 9);
  const pad = 0.12;
  const make = () => {
    const s = sheet(LONG + pad * 2, 1 + pad * 2, u);
    s.g.translate(pad, 0.5 + pad);
    return s;
  };
  const skin = make();
  {
    const { g } = skin;
    g.save();
    outline(g);
    g.clip();
    L.paint(g, r);
    // Two long grooves, from the mould.
    for (const y of [-0.21, 0.21]) {
      const f = g.createLinearGradient(0, y - 0.085, 0, y + 0.085);
      f.addColorStop(0, "rgba(60,10,30,.2)");
      f.addColorStop(0.35, "rgba(60,10,30,.07)");
      f.addColorStop(0.75, "rgba(255,255,255,.12)");
      f.addColorStop(1, "rgba(255,255,255,.42)");
      g.fillStyle = f;
      g.beginPath();
      g.roundRect(0.36, y - 0.085, LONG - 0.56, 0.17, 0.085);
      g.fill();
    }
    // Round the edges off, then frost.
    const v = g.createLinearGradient(0, -0.5, 0, 0.5);
    v.addColorStop(0, "rgba(255,255,255,.5)");
    v.addColorStop(0.12, "rgba(255,255,255,.12)");
    v.addColorStop(0.3, "rgba(255,255,255,0)");
    v.addColorStop(0.72, "rgba(80,0,40,0)");
    v.addColorStop(1, "rgba(80,0,40,.34)");
    g.fillStyle = v;
    g.fillRect(-0.2, -0.6, LONG + 0.4, 1.2);
    const e = g.createLinearGradient(0, 0, 0.4, 0);
    e.addColorStop(0, "rgba(255,255,255,.34)");
    e.addColorStop(0.4, "rgba(255,255,255,.08)");
    e.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = e;
    g.fillRect(-0.1, -0.6, 0.6, 1.2);
    for (let i = 0; i < 420; i++) {
      g.fillStyle = `rgba(255,255,255,${0.1 + r() * 0.4})`;
      const s = 0.002 + r() * 0.006;
      g.beginPath();
      g.arc(r() * LONG, r() - 0.5, s, 0, 7);
      g.fill();
    }
    g.strokeStyle = "rgba(255,255,255,.88)";
    g.lineCap = "round";
    g.lineWidth = 0.034;
    g.beginPath();
    g.moveTo(0.44, -0.415);
    g.lineTo(1.24, -0.415);
    g.moveTo(1.36, -0.415);
    g.lineTo(1.43, -0.415);
    g.stroke();
    g.restore();
  }
  const core = make();
  {
    const { g } = core;
    g.save();
    outline(g, -0.012);
    g.clip();
    g.fillStyle = L.ice;
    g.fillRect(-0.2, -0.7, LONG + 0.5, 1.4);
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = r() < 0.55 ? `rgba(255,255,255,${0.2 + r() * 0.5})` : `rgba(120,40,60,${0.03 + r() * 0.09})`;
      const s = 0.006 + r() * 0.018;
      g.fillRect(r() * LONG, r() - 0.5, s, s * (0.5 + r()));
    }
    g.restore();
  }
  return { skin, core, make, pad };
}

export type Bite = { x: number; y: number; r: number; a: number };

/** A mouthful, teeth and all. `deep` is how far the hole goes at this layer. */
export function bite(g: G, b: Bite, deep: number) {
  g.beginPath();
  g.arc(b.x, b.y, b.r * 0.84 * deep, 0, 7);
  g.fill();
  for (let i = 0; i < 11; i++) {
    const q = b.a + (i / 11) * Math.PI * 2;
    g.beginPath();
    g.arc(b.x + Math.cos(q) * b.r * 0.78 * deep, b.y + Math.sin(q) * b.r * 0.78 * deep, b.r * 0.25 * deep, 0, 7);
    g.fill();
  }
}
