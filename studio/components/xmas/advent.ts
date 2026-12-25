import { sheet } from "../canvas2d";
import { seeded } from "../transitions/motion";

type G = CanvasRenderingContext2D;

export type Choc = { name: string; line: string; shape: keyof typeof SHAPES; c: string; hi: string; top: string };

const D = { c: "#3a1a10", hi: "#7d4a30" };
const M = { c: "#7a4223", hi: "#c48653" };
const W = { c: "#eddcb8", hi: "#fffaf0" };
const R = { c: "#c9506c", hi: "#ff9fb0" };

export const CHOCS: Choc[] = [
  { name: "Sea salt", line: "The one everybody says is their favourite.", shape: "square", ...D, top: "#fff" },
  { name: "Toasted hazelnut", line: "One whole nut, from Reinosa, wearing a coat.", shape: "dome", ...M, top: "#d9a263" },
  { name: "Orange stick", line: "Peel, sugar, dark chocolate. Five days’ work.", shape: "stick", ...D, top: "#ff9a2e" },
  { name: "Milk star", line: "For whoever got to the door before you did.", shape: "star", ...M, top: "#ffd98a" },
  { name: "Raspberry heart", line: "Sharp. It’s a compliment, eventually.", shape: "heart", ...R, top: "#fff" },
  { name: "Cocoa truffle", line: "Wear something you don’t mind.", shape: "truffle", ...D, top: "#a8683d" },
  { name: "White fir", line: "White chocolate and lemon. Better than it sounds.", shape: "tree", ...W, top: "#3f8f5f" },
  { name: "Gold coin", line: "Worth more than the real ones.", shape: "coin", c: "#c98d1d", hi: "#ffe9a0", top: "#8d5d0b" },
  { name: "Coffee bean", line: "Breakfast, technically.", shape: "bean", ...D, top: "#c08a5a" },
  { name: "Chestnut", line: "Tastes like standing next to the man with the cart.", shape: "dome", ...D, top: "#e7c79a" },
  { name: "Mint leaf", line: "After dinner. Or instead of it.", shape: "leaf", ...D, top: "#79d4a5" },
  { name: "Honey", line: "From Uncle Suso’s bees, who don’t know.", shape: "square", ...M, top: "#ffbd3d" },
  { name: "Halfway", line: "A big one, because it’s a long month.", shape: "bar", ...M, top: "#ffd98a" },
  { name: "Pistachio", line: "Green all the way through.", shape: "dome", ...W, top: "#8fbf4f" },
  { name: "Ruby shell", line: "Nothing to do with the sea. It’s just a nice shape.", shape: "shell", ...R, top: "#fff" },
  { name: "Burnt caramel", line: "On purpose, this time.", shape: "square", ...D, top: "#e8912c" },
  { name: "Milk coin", line: "Second payday of the month.", shape: "coin", c: "#b9bcc7", hi: "#ffffff", top: "#6b6f7e" },
  { name: "Gingerbread", line: "Tastes like a tin your gran kept.", shape: "star", ...D, top: "#fff" },
  { name: "Cherry in rum", line: "Not one for the children.", shape: "heart", ...D, top: "#e2374b" },
  { name: "Olive oil", line: "Trust us. Everybody asks for the recipe.", shape: "leaf", ...M, top: "#cfd04a" },
  { name: "Snowball", line: "Coconut. You either are or you aren’t.", shape: "truffle", ...W, top: "#fff" },
  { name: "Almond fir", line: "Two days to go. Hold your nerve.", shape: "tree", ...M, top: "#fff0c9" },
  { name: "Quince", line: "Tomorrow’s the good one. This one’s good too.", shape: "shell", ...M, top: "#ffb24a" },
  { name: "The big one", line: "Everything we’re good at, in a star.", shape: "star", c: "#d49a24", hi: "#fff0b0", top: "#fff" },
];

const poly = (n: number, inner: number) => {
  const p = new Path2D();
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? inner : 1;
    p.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  p.closePath();
  return p;
};

const SHAPES = {
  square: () => {
    const p = new Path2D();
    p.roundRect(-0.8, -0.8, 1.6, 1.6, 0.18);
    return p;
  },
  dome: () => new Path2D("M-.9 0A.9 .9 0 1 0 .9 0A.9 .9 0 1 0 -.9 0"),
  truffle: () => new Path2D("M-.86 .1Q-.95 -.5 -.4 -.8Q.2 -1.02 .66 -.6Q1.04 -.1 .78 .44Q.44 .94 -.16 .86Q-.76 .78 -.86 .1"),
  stick: () => new Path2D("M-.98 .52L.66 -.86Q.9 -.98 1 -.7L-.62 .86Q-.94 .98 -.98 .52"),
  star: () => poly(5, 0.5),
  heart: () => new Path2D("M0 .92C-1.3 .02 -1.02 -.9 -.46 -.86C-.16 -.84 0 -.6 0 -.46C0 -.6 .16 -.84 .46 -.86C1.02 -.9 1.3 .02 0 .92"),
  tree: () => new Path2D("M0 -1L.5 -.34L.3 -.34L.74 .22L.46 .22L.9 .76L.18 .76L.18 1L-.18 1L-.18 .76L-.9 .76L-.46 .22L-.74 .22L-.3 -.34L-.5 -.34Z"),
  coin: () => new Path2D("M-.92 0A.92 .92 0 1 0 .92 0A.92 .92 0 1 0 -.92 0"),
  bean: () => new Path2D("M-.62 .66C-1.16 .12 -.5 -.94 .3 -.86C1.12 -.76 .98 .3 .34 .74C.02 .96 -.38 .92 -.62 .66"),
  leaf: () => new Path2D("M-.86 .84C-1 -.1 -.3 -.96 .9 -.9C1 .3 .1 1 -.86 .84"),
  bar: () => {
    const p = new Path2D();
    p.roundRect(-0.98, -0.66, 1.96, 1.32, 0.1);
    return p;
  },
  shell: () => new Path2D("M0 .84L-.34 .84L-.3 .62C-1 .4 -1.06 -.2 -.84 -.44C-.7 -.76 -.4 -.8 -.32 -.78C-.16 -1 .16 -1 .32 -.78C.4 -.8 .7 -.76 .84 -.44C1.06 -.2 1 .4 .3 .62L.34 .84Z"),
};

/** One chocolate, one unit across the middle. */
export function chocolate(g: G, o: Choc, i: number) {
  const p = SHAPES[o.shape]();
  const r = seeded(i + 3);
  // A paper case, pleated.
  g.save();
  g.scale(1.24, 1.24);
  g.fillStyle = i % 2 ? "#f6ead2" : "#e9c46a";
  g.fill(poly(26, 0.9));
  g.fillStyle = "rgba(70,25,10,.35)";
  g.beginPath();
  g.arc(0, 0.03, 0.84, 0, 7);
  g.fill();
  g.restore();
  g.save();
  g.shadowColor = "rgba(30,5,0,.6)";
  g.shadowBlur = 8;
  g.shadowOffsetY = 3;
  const f = g.createLinearGradient(-0.6, -1, 0.5, 1);
  f.addColorStop(0, o.hi);
  f.addColorStop(0.42, o.c);
  f.addColorStop(1, o.c);
  g.fillStyle = f;
  g.fill(p);
  g.restore();
  g.save();
  g.clip(p);
  // Moulded edge: light from the top left.
  g.lineWidth = 0.2;
  g.strokeStyle = "rgba(255,255,255,.22)";
  g.save();
  g.translate(0.05, 0.06);
  g.stroke(p);
  g.restore();
  g.strokeStyle = "rgba(20,4,0,.3)";
  g.save();
  g.translate(-0.05, -0.06);
  g.stroke(p);
  g.restore();
  g.fillStyle = g.strokeStyle = o.top;
  g.lineCap = "round";
  g.lineWidth = 0.09;
  if (o.shape === "square" || o.shape === "shell" || o.shape === "leaf") {
    g.beginPath();
    for (let k = -4; k < 5; k++) {
      g.moveTo(-1, k * 0.34 + 0.5);
      g.lineTo(1, k * 0.34 - 0.5);
    }
    if (o.shape === "shell") g.globalAlpha = 0.55;
    if (o.shape === "square" && i === 0) {
      g.globalAlpha = 1;
      g.beginPath();
      for (let k = 0; k < 16; k++) g.rect(r() * 1.1 - 0.55, r() * 1.1 - 0.55, 0.11, 0.11);
      g.fill();
    } else g.stroke();
  } else if (o.shape === "truffle") {
    for (let k = 0; k < 90; k++) {
      g.globalAlpha = 0.35 + r() * 0.6;
      g.fillRect(r() * 2 - 1, r() * 2 - 1, 0.07, 0.07);
    }
  } else if (o.shape === "dome") {
    g.beginPath();
    g.ellipse(0, -0.05, 0.34, 0.42, 0.5, 0, 7);
    g.fill();
    g.fillStyle = "rgba(60,20,0,.28)";
    g.beginPath();
    g.ellipse(0.07, 0.03, 0.24, 0.32, 0.5, 0, 7);
    g.fill();
  } else if (o.shape === "stick") {
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(0.5, -0.5);
    g.lineTo(1.2, -1.1);
    g.stroke();
  } else if (o.shape === "coin") {
    g.lineWidth = 0.07;
    g.beginPath();
    g.arc(0, 0, 0.7, 0, 7);
    g.stroke();
    g.scale(0.44, 0.44);
    g.fill(poly(5, 0.45));
  } else if (o.shape === "bean") {
    g.beginPath();
    g.moveTo(-0.5, 0.56);
    g.bezierCurveTo(-0.1, 0.3, 0.1, -0.3, 0.4, -0.66);
    g.stroke();
  } else if (o.shape === "bar") {
    g.strokeStyle = "rgba(30,5,0,.45)";
    g.beginPath();
    for (const x of [-0.33, 0.33]) {
      g.moveTo(x, -0.7);
      g.lineTo(x, 0.7);
    }
    g.moveTo(-1, 0);
    g.lineTo(1, 0);
    g.stroke();
  } else {
    for (let k = 0; k < 12; k++) {
      g.beginPath();
      g.arc(r() * 1.3 - 0.65, r() * 1.3 - 0.6, 0.065, 0, 7);
      g.fill();
    }
  }
  g.restore();
}

/** The town on the front, for somebody else to cut doors in. */
export function town(w: number, h: number, k: number) {
  const { c, g } = sheet(Math.ceil(w * k), Math.ceil(h * k));
  g.scale(k, k);
  const r = seeded(24);
  const sky = g.createLinearGradient(0, 0, 0, h * 0.72);
  sky.addColorStop(0, "#3d2a63");
  sky.addColorStop(0.45, "#b1507e");
  sky.addColorStop(0.8, "#f78f6d");
  sky.addColorStop(1, "#ffd59a");
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  const u = Math.sqrt(w * h) / 10;
  g.fillStyle = "#fff3cf";
  g.beginPath();
  g.arc(w * 0.76, h * 0.15, u * 0.72, 0, 7);
  g.fill();
  g.fillStyle = "rgba(255,243,207,.18)";
  g.beginPath();
  g.arc(w * 0.76, h * 0.15, u * 1.15, 0, 7);
  g.fill();
  g.fillStyle = "#fff";
  for (let i = 0; i < 46; i++) {
    g.globalAlpha = 0.3 + r() * 0.7;
    g.beginPath();
    g.arc(r() * w, r() * h * 0.4, u * (0.012 + r() * 0.022), 0, 7);
    g.fill();
  }
  g.globalAlpha = 1;
  const hill = (y: number, a: number, col: string, f: number) => {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w + 4; x += 4) g.lineTo(x, y - a * (Math.sin((x / w) * f + f) * 0.6 + Math.sin((x / w) * f * 2.3) * 0.4));
    g.lineTo(w, h);
    g.fill();
  };
  hill(h * 0.44, u * 0.7, "#c9739a", 5);
  hill(h * 0.5, u * 0.5, "#e9b3bd", 7);
  const lit = ["#ffd66b", "#ffe9a8", "#ffb84d", "#5a2b45"];
  const house = (x: number, y: number, bw: number, bh: number, col: string) => {
    const rf = bw * (0.42 + r() * 0.3);
    g.fillStyle = col;
    g.fillRect(x, y - bh, bw, bh);
    g.beginPath();
    g.moveTo(x, y - bh);
    g.lineTo(x + bw / 2, y - bh - rf);
    g.lineTo(x + bw, y - bh);
    g.fill();
    g.fillStyle = "rgba(60,10,50,.16)";
    g.beginPath();
    g.moveTo(x + bw * 0.5, y - bh - rf);
    g.lineTo(x + bw, y - bh);
    g.lineTo(x + bw, y);
    g.lineTo(x + bw * 0.5, y);
    g.fill();
    // Chimney, then the snow over the lot.
    g.fillStyle = "#6d2b3d";
    g.fillRect(x + bw * 0.72, y - bh - rf * 0.95, bw * 0.13, rf * 0.6);
    g.strokeStyle = "#fffdfa";
    g.lineJoin = g.lineCap = "round";
    g.lineWidth = bw * 0.13;
    g.beginPath();
    g.moveTo(x - bw * 0.05, y - bh + bw * 0.02);
    g.lineTo(x + bw / 2, y - bh - rf);
    g.lineTo(x + bw * 1.05, y - bh + bw * 0.02);
    g.stroke();
    g.fillStyle = "#fffdfa";
    g.beginPath();
    g.roundRect(x + bw * 0.69, y - bh - rf * 1.02, bw * 0.19, bw * 0.08, bw * 0.04);
    g.fill();
    const n = Math.max(2, Math.round(bh / (bw * 0.42)));
    for (let j = 0; j < n; j++)
      for (const q of [0.17, 0.44, 0.71]) {
        if (j === n - 1 && q === 0.44) {
          g.fillStyle = "#4a1d33";
          g.beginPath();
          g.roundRect(x + bw * 0.39, y - bw * 0.36, bw * 0.22, bw * 0.38, [bw * 0.11, bw * 0.11, 0, 0]);
          g.fill();
          continue;
        }
        g.fillStyle = lit[(r() * 4) | 0];
        g.fillRect(x + bw * q, y - bh + bw * 0.13 + (j * bh) / n, bw * 0.15, bw * 0.2);
        g.fillStyle = "#fffdfa";
        g.fillRect(x + bw * (q - 0.02), y - bh + bw * 0.33 + (j * bh) / n, bw * 0.19, bw * 0.035);
      }
  };
  const row = (y: number, bw: number, cols: string[]) => {
    let i = 0;
    for (let x = -bw * r() * 0.5; x < w; i++) {
      const b = bw * (0.8 + r() * 0.45);
      house(x, y + r() * bw * 0.12, b, b * (0.9 + r() * 0.8), cols[i % cols.length]);
      x += b * (0.98 + r() * 0.16);
    }
  };
  row(h * 0.6, u * 1.25, ["#b4567a", "#d9795f", "#8f4a7c", "#e09a62"]);
  // The church, because there's always one.
  const cx = w * 0.3;
  const cw = u * 0.95;
  g.fillStyle = "#f3d9b6";
  g.fillRect(cx, h * 0.27, cw, h * 0.4);
  g.fillStyle = "rgba(90,30,60,.2)";
  g.fillRect(cx + cw * 0.55, h * 0.27, cw * 0.45, h * 0.4);
  g.fillStyle = "#33506f";
  g.beginPath();
  g.moveTo(cx - cw * 0.12, h * 0.275);
  g.lineTo(cx + cw / 2, h * 0.27 - u * 1.7);
  g.lineTo(cx + cw * 1.12, h * 0.275);
  g.fill();
  g.fillStyle = "#fffdfa";
  g.beginPath();
  g.moveTo(cx - cw * 0.16, h * 0.28);
  g.lineTo(cx + cw * 0.5, h * 0.27 - u * 1.74);
  g.lineTo(cx + cw * 0.56, h * 0.27 - u * 1.3);
  g.quadraticCurveTo(cx + cw * 0.24, h * 0.27 - u * 0.5, cx + cw * 0.2, h * 0.28);
  g.fill();
  g.fillStyle = "#fff8e4";
  g.beginPath();
  g.arc(cx + cw / 2, h * 0.27 + cw * 0.5, cw * 0.3, 0, 7);
  g.fill();
  g.strokeStyle = "#4a1d33";
  g.lineWidth = cw * 0.06;
  g.beginPath();
  g.moveTo(cx + cw / 2, h * 0.27 + cw * 0.28);
  g.lineTo(cx + cw / 2, h * 0.27 + cw * 0.5);
  g.lineTo(cx + cw * 0.64, h * 0.27 + cw * 0.6);
  g.stroke();
  row(h * 0.76, u * 1.7, ["#2f6f78", "#f0b04c", "#d4513f", "#f5dcbc", "#3d8c74", "#e88a7d"]);
  hill(h * 0.79, u * 0.22, "#fbeef0", 6);
  // Trees, and lights strung between them.
  const fir = (x: number, y: number, s: number) => {
    for (let i = 0; i < 4; i++) {
      const ty = y - s * i * 0.24;
      const tw = s * (0.36 - i * 0.07);
      g.fillStyle = i % 2 ? "#1f6a5a" : "#17574c";
      g.beginPath();
      g.moveTo(x - tw, ty);
      g.quadraticCurveTo(x, ty + s * 0.09, x + tw, ty);
      g.lineTo(x, ty - s * 0.42);
      g.fill();
      g.fillStyle = "#fffdfa";
      g.beginPath();
      g.moveTo(x - tw, ty);
      g.quadraticCurveTo(x - tw * 0.4, ty - s * 0.06, x, ty - s * 0.2);
      g.lineTo(x, ty - s * 0.42);
      g.fill();
    }
  };
  const xs = [0.05, 0.36, 0.63, 0.95];
  for (const [i, x] of xs.entries()) fir(w * x, h * 0.9 + (i % 2) * u * 0.1, u * (1.3 + (i % 2) * 0.4));
  hill(h * 0.92, u * 0.16, "#ffffff", 9);
  g.fillStyle = "#e7d9ee";
  g.beginPath();
  g.ellipse(w * 0.5, h * 0.965, w * 0.2, h * 0.022, 0, 0, 7);
  g.fill();
  const bulbs = ["#ffdf57", "#ff5a4f", "#59d3b6", "#ff9ad0"];
  for (let i = 0; i < 3; i++) {
    const a = w * xs[i];
    const b = w * xs[i + 1];
    const y = h * 0.9 - u * 1.4;
    const at = (q: number): [number, number] => [a + (b - a) * q, y + Math.sin(q * Math.PI) * u * 0.55];
    g.strokeStyle = "#3a1530";
    g.lineWidth = u * 0.03;
    g.beginPath();
    for (let q = 0; q <= 1.001; q += 0.05) g.lineTo(...at(q));
    g.stroke();
    for (let j = 0; j < 9; j++) {
      const [x, y1] = at((j + 0.5) / 9);
      g.fillStyle = bulbs[(j + i) % 4];
      g.beginPath();
      g.ellipse(x, y1 + u * 0.08, u * 0.055, u * 0.085, 0, 0, 7);
      g.fill();
    }
  }
  g.fillStyle = "#fff";
  for (let i = 0; i < 130; i++) {
    g.globalAlpha = 0.5 + r() * 0.5;
    g.beginPath();
    g.arc(r() * w, r() * h, u * (0.018 + r() * 0.035), 0, 7);
    g.fill();
  }
  g.globalAlpha = 1;
  return { c, g };
}
