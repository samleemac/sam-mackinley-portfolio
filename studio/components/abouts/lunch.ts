import { sheet } from "../canvas2d";
import { seeded } from "../transitions/motion";

// Everything on the table, seen from the lampshade. Units are a plate's: a dinner
// plate is 92 across the middle, and whoever's eating off it sits below.

type G = CanvasRenderingContext2D;
export const SEAT = { w: 440, h: 480, x: 220, y: 190 };

const disc = (g: G, x: number, y: number, r: number, fill: string | CanvasGradient) => {
  g.fillStyle = fill;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
};
const blob = (g: G, x: number, y: number, rx: number, ry: number, a: number, fill: string) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, rx, ry, a, 0, 7);
  g.fill();
};
const path = (g: G, d: string, fill?: string, stroke?: string, w = 2) => {
  const p = new Path2D(d);
  if (fill) {
    g.fillStyle = fill;
    g.fill(p);
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = w;
    g.stroke(p);
  }
};
const round = (g: G, r: number, stops: [number, string][]) => {
  const f = g.createRadialGradient(0, 0, 0, 0, 0, r);
  for (const [at, c] of stops) f.addColorStop(at, c);
  return f;
};

function plate(g: G, rim = "#1d4a8c") {
  disc(g, 0, 0, 92, round(g, 92, [[0, "#fffdf8"], [0.66, "#fbf7ee"], [0.7, "#ded7c8"], [0.74, "#fffdf8"], [0.94, "#f6f0e4"], [1, "#d3cab8"]]));
  g.strokeStyle = rim;
  g.lineWidth = 3;
  g.beginPath();
  g.arc(0, 0, 85, 0, 7);
  g.stroke();
}

function fork(g: G, x: number, y: number, a: number) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.lineCap = "round";
  path(g, "M0 4V74", undefined, "#8f979e", 7);
  path(g, "M0 4V74", undefined, "#dfe5e9", 4);
  path(g, "M-9 -34V-10C-9 2 9 2 9 -10V-34M-3 -34V-8M3 -34V-8", undefined, "#8f979e", 4.4);
  path(g, "M-9 -34V-10C-9 2 9 2 9 -10V-34M-3 -34V-8M3 -34V-8", undefined, "#e8edf0", 2.6);
  g.restore();
}
function knife(g: G, x: number, y: number, a: number) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  path(g, "M-4 74V8L-5 -34C-5 -46 7 -40 7 -26V8H4V74C4 80-4 80-4 74Z", "#dfe5e9", "#8f979e", 1.6);
  path(g, "M4 -30V4", undefined, "#fff", 1.6);
  g.restore();
}
function glass(g: G, x: number, y: number, drink: string) {
  disc(g, x + 3, y + 5, 25, "rgb(60 10 10 / 0.16)");
  disc(g, x, y, 24, "rgb(255 255 255 / 0.62)");
  disc(g, x, y, 20, drink);
  g.strokeStyle = "rgb(255 255 255 / 0.9)";
  g.lineWidth = 2.4;
  g.beginPath();
  g.arc(x, y, 23, 0, 7);
  g.stroke();
  g.beginPath();
  g.arc(x, y, 14, 3.4, 4.6);
  g.stroke();
}

/* ---------- What they're having ---------- */

function tortilla(g: G) {
  plate(g);
  const r = seeded(5);
  const slice = (a: number, out: number) => {
    g.save();
    g.rotate(a);
    g.translate(out + 2.4, 0);
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, 64, -Math.PI / 6, Math.PI / 6);
    g.closePath();
    g.fillStyle = "#c97a17";
    g.fill();
    g.save();
    g.clip();
    g.translate(-2, -3);
    disc(g, 0, 0, 63, round(g, 63, [[0, "#ffd34f"], [0.75, "#f8bb35"], [1, "#d98a1c"]]));
    for (let i = 0; i < 26; i++) blob(g, r() * 62, (r() - 0.5) * 62, 2 + r() * 8, 1 + r() * 4, r() * 3, ["rgb(178 92 14 / 0.32)", "rgb(255 236 150 / 0.55)", "rgb(140 62 6 / 0.26)"][i % 3]);
    g.restore();
    g.restore();
  };
  for (let i = 0; i < 6; i++) slice((i * Math.PI) / 3 - 0.5, i === 1 ? 17 : 0);
}

function sardines(g: G) {
  plate(g, "#c8452e");
  g.save();
  g.rotate(-0.1);
  g.shadowColor = "rgb(60 20 10 / 0.35)";
  g.shadowBlur = 12;
  g.shadowOffsetY = 5;
  g.fillStyle = "#b9c0c6";
  g.beginPath();
  g.roundRect(-70, -46, 140, 92, 26);
  g.fill();
  g.shadowColor = "transparent";
  g.fillStyle = "#eef2f4";
  g.beginPath();
  g.roundRect(-66, -42, 132, 84, 23);
  g.fill();
  g.fillStyle = "#d59a23";
  g.beginPath();
  g.roundRect(-60, -36, 120, 72, 19);
  g.fill();
  g.save();
  g.clip();
  // Lined up by size, obviously.
  for (let i = 0; i < 5; i++) {
    const x = -47 + i * 23.5;
    const h = 22 + i * 3.4;
    const f = g.createLinearGradient(x - 11, 0, x + 11, 0);
    f.addColorStop(0, "#33475a");
    f.addColorStop(0.34, "#7d95a6");
    f.addColorStop(0.6, "#e9eff0");
    f.addColorStop(1, "#8b9aa3");
    g.fillStyle = f;
    g.beginPath();
    g.ellipse(x, 2, 10.6, h, 0, 0, 7);
    g.fill();
    path(g, `M${x - 8} ${h - 1}L${x} ${h - 9}L${x + 8} ${h - 1}Z`, "#5d7282");
    disc(g, x - 2, -h + 13, 2.6, "#fff");
    disc(g, x - 2, -h + 13, 1.5, "#14202b");
    for (let k = 0; k < 5; k++) disc(g, x - 4, -h + 23 + k * 6.4, 1.1, "rgb(20 32 43 / 0.55)");
  }
  g.fillStyle = "rgb(255 205 80 / 0.24)";
  g.fillRect(-70, -50, 140, 100);
  for (const [x, y, q] of [[-30, 22, 5], [10, 27, 3.4], [34, -24, 4.4], [-8, -29, 3]]) disc(g, x, y, q, "rgb(255 238 170 / 0.75)");
  g.restore();
  // Lid, rolled back.
  path(g, "M-52 -47C-52 -64 52 -64 52 -47Z", "#cfd6da", "#8a949b", 2);
  path(g, "M-49 -52H49M-46 -57H46", undefined, "#9aa4ab", 1.6);
  g.restore();
}

function lentils(g: G) {
  const r = seeded(21);
  disc(g, 0, 0, 90, round(g, 90, [[0, "#6d2f12"], [0.78, "#5a2510"], [0.82, "#b04a20"], [0.9, "#e2733a"], [1, "#a8431c"]]));
  g.save();
  g.beginPath();
  g.arc(0, 0, 71, 0, 7);
  g.clip();
  disc(g, 0, 0, 71, round(g, 71, [[0, "#9a4a1c"], [1, "#6b2c10"]]));
  for (let i = 0; i < 460; i++) {
    const a = r() * 7;
    const q = Math.sqrt(r()) * 70;
    const [x, y] = [Math.cos(a) * q, Math.sin(a) * q];
    blob(g, x, y, 4.3, 3.6, a, ["#7a4a20", "#8f5c2b", "#6b3d18", "#a06a33"][i % 4]);
    blob(g, x - 0.8, y - 1, 1.8, 1.2, a, "rgb(255 220 160 / 0.4)");
  }
  for (const [x, y, s] of [[-30, -22, 15], [22, 20, 17], [-14, 34, 14], [36, -30, 13]]) {
    disc(g, x + 1, y + 2, s, "rgb(40 10 0 / 0.4)");
    disc(g, x, y, s, "#c2311b");
    for (let i = 0; i < 9; i++) disc(g, x + (r() - 0.5) * s * 1.4, y + (r() - 0.5) * s * 1.4, 1 + r() * 1.6, "#f3b79c");
    g.strokeStyle = "#7d1809";
    g.lineWidth = 1.8;
    g.beginPath();
    g.arc(x, y, s - 0.6, 0, 7);
    g.stroke();
  }
  for (const [x, y] of [[4, -44], [-46, 12], [48, 6], [6, 2], [-2, 58]]) {
    disc(g, x, y, 8.6, "#e98a1f");
    disc(g, x, y, 4, "#f6ac44");
  }
  g.save();
  g.translate(8, -20);
  g.rotate(0.6);
  path(g, "M-24 0C-12 -12 12 -12 26 0C12 11 -12 11 -24 0Z", "#6c7d3a", "#424f1c", 1.4);
  path(g, "M-24 0H24", undefined, "#a5b56c", 1.4);
  g.restore();
  for (const [x, y, q] of [[-52, -30, 6], [20, 46, 4], [54, 30, 5], [-34, 50, 4]]) disc(g, x, y, q, "rgb(255 170 70 / 0.42)");
  g.restore();
}

function fridge(g: G) {
  // The box it's been in since Sunday.
  g.save();
  g.rotate(0.08);
  g.shadowColor = "rgb(60 20 10 / 0.35)";
  g.shadowBlur = 12;
  g.shadowOffsetY = 5;
  g.fillStyle = "#3fb8a8";
  g.beginPath();
  g.roundRect(-86, -64, 172, 128, 22);
  g.fill();
  g.shadowColor = "transparent";
  g.fillStyle = "#d8f3ee";
  g.beginPath();
  g.roundRect(-78, -56, 156, 112, 16);
  g.fill();
  g.save();
  g.clip();
  const r = seeded(9);
  g.fillStyle = "#fbf6e6";
  g.fillRect(-78, -56, 78, 112);
  for (let i = 0; i < 260; i++) blob(g, -78 + r() * 78, -56 + r() * 112, 4.6, 1.8, r() * 3, ["#fffdf4", "#efe6cc", "#f8f1db"][i % 3]);
  for (let i = 0; i < 14; i++) blob(g, -72 + r() * 66, -50 + r() * 100, 5, 4, r() * 3, ["#d9382b", "#5fa03a", "#f0b52b"][i % 3]);
  for (const [x, y] of [[26, -30], [30, 2]]) {
    blob(g, x, y, 21, 15.5, 0.3, "#e8e2d2");
    blob(g, x, y, 19.5, 14, 0.3, "#fffefa");
    blob(g, x + 2, y, 9, 8.4, 0.3, "#f6a81c");
    blob(g, x, y - 2, 3, 2, 0.3, "#ffd982");
  }
  for (const [x, y] of [[60, -38], [64, -16], [62, 8], [54, 28], [32, 36], [12, 42]]) {
    disc(g, x, y, 14, "#2f7a35");
    disc(g, x, y, 12, "#d6ecb0");
    for (let i = 0; i < 6; i++) blob(g, x + Math.cos(i) * 5, y + Math.sin(i) * 5, 2.2, 1, i, "#f7fbe4");
  }
  path(g, "M0 -60V60", undefined, "#9fded4", 5);
  g.restore();
  g.restore();
}

function peas(g: G) {
  plate(g, "#3d8b4a");
  // In rows of ten. Nobody's asked her to.
  for (let i = 0; i < 74; i++) {
    const x = -58.5 + (i % 10) * 13;
    const y = -48 + Math.floor(i / 10) * 13;
    if (Math.hypot(x, y) > 72) continue;
    disc(g, x + 1.4, y + 2.4, 6, "rgb(40 60 20 / 0.28)");
    disc(g, x, y, 6, "#4fa32f");
    disc(g, x - 0.8, y - 0.8, 4.4, "#74c447");
    disc(g, x - 2, y - 2.2, 1.6, "#d5f3b2");
  }
  g.save();
  g.translate(38, 42);
  g.rotate(-0.4);
  path(g, "M-20 -9H16C24 -9 24 9 16 9H-20C-26 9 -26 -9 -20 -9Z", "#f0a27e", "#c26b48", 1.6);
  path(g, "M-14 -8L-8 8M-2 -8L4 8M10 -8L15 7", undefined, "#a84f2e", 2.4);
  g.restore();
}

function gone(g: G) {
  plate(g, "#e0a11d");
  const r = seeded(14);
  g.lineCap = "round";
  path(g, "M-44 -18C-10 -46 34 -30 48 2", undefined, "rgb(214 120 30 / 0.34)", 13);
  path(g, "M-34 20C-6 40 22 38 40 24", undefined, "rgb(214 120 30 / 0.26)", 9);
  for (let i = 0; i < 40; i++) blob(g, (r() - 0.5) * 118, (r() - 0.5) * 108, 1 + r() * 2.8, 1 + r() * 2, r() * 3, ["#b9742a", "#8c4f16", "#e2ab5b"][i % 3]);
  path(g, "M-52 34C-38 48 -20 50 -12 46L-18 36C-28 40 -38 36 -44 28Z", "#c98a3b", "#8c5518", 1.6);
  fork(g, -6, 10, 0.72);
  knife(g, 14, 12, 0.72);
}

/* ---------- Who's having it ---------- */

type Who = { food: (g: G) => void; drink: string; skin: string; top: string; dark: string; hair: (g: G) => void; stripe?: string; reach?: boolean; put?: boolean };
const strands = (g: G, col: string, n: number, seed: number, d: (r: () => number, i: number) => string, w = 1.6) => {
  const r = seeded(seed);
  for (let i = 0; i < n; i++) path(g, d(r, i), undefined, col, w);
};

const PEOPLE: Who[] = [
  {
    food: tortilla, drink: "#b8dcec", skin: "#eebd98", top: "#12716b", dark: "#0a4a46",
    hair: (g) => {
      blob(g, 0, 4, 45, 47, 0, "#b9b6b4");
      strands(g, "#8d8987", 34, 2, (r, i) => `M${Math.cos(i * 0.185) * 44} ${4 + Math.sin(i * 0.185) * 45}Q${Math.cos(i * 0.185) * 20 + (r() - 0.5) * 10} ${10 + Math.sin(i * 0.185) * 20} 0 18`);
      disc(g, 0, 20, 21, "#a5a19f");
      g.strokeStyle = "#7e7a78";
      g.lineWidth = 2;
      for (const q of [15, 9.5, 4]) {
        g.beginPath();
        g.arc(1, 20, q, q, q + 5);
        g.stroke();
      }
      path(g, "M-22 34L24 6", undefined, "#d23f31", 4);
    },
  },
  {
    food: sardines, drink: "#8e1f35", skin: "#f3c9a9", top: "#f4f1ea", dark: "#b9b4a6", stripe: "#1f3f8a",
    hair: (g) => {
      const r = seeded(3);
      for (let i = 0; i < 90; i++) {
        const a = r() * 7;
        const q = Math.sqrt(r()) * 44;
        const [x, y] = [Math.cos(a) * q, 3 + Math.sin(a) * q];
        disc(g, x, y, 10, ["#c4511c", "#a9410f", "#d8662c"][i % 3]);
        g.strokeStyle = "rgb(110 36 4 / 0.55)";
        g.lineWidth = 1.6;
        g.beginPath();
        g.arc(x, y, 5.6, a, a + 4);
        g.stroke();
      }
    },
  },
  {
    food: lentils, drink: "#7c1428", skin: "#e8b18c", top: "#7a4a2c", dark: "#4b2b17",
    hair: (g) => {
      disc(g, 0, 2, 44, round(g, 44, [[0, "#f7cfae"], [0.7, "#ecb791"], [1, "#d4956c"]]));
      blob(g, -10, -10, 13, 8, -0.6, "rgb(255 255 255 / 0.42)");
      strands(g, "#f4f1ec", 46, 8, (r, i) => {
        const a = 0.12 + (i / 46) * 2.9;
        return `M${Math.cos(a) * 36} ${2 + Math.sin(a) * 36}L${Math.cos(a) * (46 + r() * 6)} ${2 + Math.sin(a) * (46 + r() * 6)}`;
      }, 4);
      // His glasses, up there since nineteen eighty-something.
      g.strokeStyle = "#2b2220";
      g.lineWidth = 3;
      for (const x of [-15, 15]) {
        g.beginPath();
        g.ellipse(x, -18, 11, 8, 0, 0, 7);
        g.fillStyle = "rgb(255 255 255 / 0.45)";
        g.fill();
        g.stroke();
      }
      path(g, "M-4 -18H4M-26 -18L-42 -4M26 -18L42 -4", undefined, "#2b2220", 3);
    },
  },
  {
    food: fridge, drink: "#f08a24", skin: "#c98a5f", top: "#ee5f94", dark: "#b13566",
    hair: (g) => {
      path(g, "M-48 6C-52 -40 -20 -46 0 -44C20 -46 52 -40 48 6C52 40 30 54 0 54C-30 54 -52 40 -48 6Z", "#231a22");
      strands(g, "#4d3d4c", 30, 5, (r, i) => `M0 ${-30 + i * 0.6}Q${(i % 2 ? 1 : -1) * (24 + r() * 10)} ${-22 + i} ${(i % 2 ? 1 : -1) * (42 + r() * 6)} ${-8 + i * 1.7}`);
      path(g, "M0 -40V44", undefined, "#c98a5f", 1.6);
      for (const x of [-49, 49]) {
        g.strokeStyle = "#f2c230";
        g.lineWidth = 3;
        g.beginPath();
        g.arc(x, 10, 7, 0, 7);
        g.stroke();
      }
    },
  },
  {
    food: peas, drink: "#cfe8f0", skin: "#f0c3a0", top: "#7a56a8", dark: "#4e3376",
    hair: (g) => {
      blob(g, 0, 3, 45, 46, 0, "#7a4a22");
      strands(g, "#54300f", 40, 6, (r, i) => `M${Math.cos(i * 0.157) * 44} ${3 + Math.sin(i * 0.157) * 45}L${(r() - 0.5) * 6} 30`);
      strands(g, "#a4703c", 14, 7, (r, i) => `M${Math.cos(3.4 + i * 0.2) * 40} ${3 + Math.sin(3.4 + i * 0.2) * 41}L0 28`, 1.4);
      disc(g, 0, 32, 9, "#2a9d8f");
      path(g, "M-9 34C-16 60 -8 92 6 108C16 88 18 58 9 34Z", "#7a4a22", "#54300f", 1.6);
      path(g, "M-3 42C-6 62 -2 84 5 98M4 42C6 60 8 76 7 92", undefined, "#a4703c", 1.4);
    },
  },
  {
    food: gone, drink: "#f3d9a4", skin: "#d99a70", top: "#2d3a46", dark: "#17212a", put: true,
    hair: (g) => {
      blob(g, 0, 4, 45, 45, 0, "#1f1713");
      path(g, "M-34 -16C-30 -48 0 -58 30 -44C44 -36 42 -14 34 -4C12 -18 -14 -20 -34 -16Z", "#32251e");
      strands(g, "#5e493c", 16, 4, (r, i) => `M${-30 + i * 3.8} ${-12 + r() * 6}Q${-20 + i * 3.4} ${-34 - r() * 8} ${-2 + i * 2.6} ${-46 + r() * 10}`);
    },
  },
];

/** One person, their plate and everything within reach. */
export function place(i: number, s: number) {
  const p = PEOPLE[i];
  const { c, g } = sheet(SEAT.w, SEAT.h, s);
  g.translate(SEAT.x, SEAT.y);
  g.lineJoin = g.lineCap = "round";
  if (!p.put) {
    fork(g, -106, -14, 0.04);
    knife(g, 107, -14, -0.04);
  }
  glass(g, 84, -98, p.drink);
  g.save();
  p.food(g);
  g.restore();
  // Head and shoulders, from above.
  g.save();
  g.shadowColor = "rgb(50 16 0 / 0.42)";
  g.shadowBlur = 16 * s;
  g.shadowOffsetY = 7 * s;
  path(g, "M-138 214C-140 168 -70 150 0 150C70 150 140 168 138 214C134 254 70 262 0 262C-70 262 -134 254 -138 214Z", p.top);
  g.restore();
  const arm = (d: string) => {
    path(g, d, undefined, "rgb(50 16 0 / 0.2)", 50);
    path(g, d, undefined, p.dark, 45);
    path(g, d, undefined, p.top, 40);
    if (p.stripe) {
      g.save();
      g.setLineDash([7, 10]);
      g.lineCap = "butt";
      path(g, d, undefined, p.stripe, 40);
      g.restore();
    }
  };
  const hand = (x: number, y: number, a: number, m: number) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(m, 1);
    blob(g, 2, 3, 19, 23, 0, "rgb(50 16 0 / 0.18)");
    path(g, "M-15 22C-19 4 -17 -8 -13 -12L-13 -28C-13 -33 -6 -33 -6 -28V-32C-6 -38 1 -38 1 -32V-30C1 -36 8 -36 8 -29V-22C9 -27 15 -26 15 -20V4C18 -2 25 2 21 9C17 18 14 22 12 26Z", p.skin, "rgb(120 56 26 / 0.45)", 1.6);
    path(g, "M-6 -26V-10M1 -28V-10M8 -24V-9", undefined, "rgb(120 56 26 / 0.35)", 1.4);
    g.restore();
  };
  hand(-112, 74, 0.34, -1);
  hand(112, 74, -0.34, 1);
  arm("M-104 206C-136 176 -132 130 -119 106");
  arm("M104 206C136 176 132 130 119 106");
  path(g, "M-137 104Q-119 92 -100 100M137 104Q119 92 100 100", undefined, p.dark, 5);
  if (p.stripe) for (let x = -110; x <= 110; x += 20) path(g, `M${x} ${160 + Math.abs(x) * 0.12}V${252 - Math.abs(x) * 0.1}`, undefined, p.stripe, 7);
  g.save();
  g.translate(0, 196);
  disc(g, 3, 9, 50, "rgb(20 0 0 / 0.25)");
  blob(g, -44, 4, 9, 12, 0, p.skin);
  blob(g, 44, 4, 9, 12, 0, p.skin);
  blob(g, 0, -4, 41, 45, 0, p.skin);
  blob(g, 0, -47, 7, 9, 0, p.skin);
  p.hair(g);
  g.restore();
  return c;
}

/** The cloth, with the bread in the middle. */
export function cloth(R: number, s: number) {
  const d = R + 22;
  const { c, g } = sheet(d * 2, d * 2, s);
  g.translate(d, d);
  const edge = (off: number) => {
    g.beginPath();
    for (let i = 0; i <= 240; i++) {
      const a = (i / 240) * Math.PI * 2;
      const q = R + off + Math.sin(a * 18) * 5 + Math.sin(a * 7 + 1) * 3;
      g.lineTo(Math.cos(a) * q, Math.sin(a) * q);
    }
    g.closePath();
  };
  edge(9);
  g.fillStyle = "#fffaf2";
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = "rgb(222 44 46 / 0.5)";
  for (let x = -d; x < d; x += 38) {
    g.fillRect(x, -d, 19, d * 2);
    g.fillRect(-d, x, d * 2, 19);
  }
  // Over the edge, where it hangs.
  const f = g.createRadialGradient(0, 0, R - 9, 0, 0, R + 16);
  f.addColorStop(0, "rgb(90 10 10 / 0)");
  f.addColorStop(0.12, "rgb(255 255 255 / 0.35)");
  f.addColorStop(0.3, "rgb(90 10 10 / 0.12)");
  f.addColorStop(1, "rgb(90 10 10 / 0.5)");
  g.fillStyle = f;
  g.fillRect(-d, -d, d * 2, d * 2);
  g.restore();
  // Bread, salt, and a jug.
  g.save();
  g.shadowColor = "rgb(60 10 10 / 0.35)";
  g.shadowBlur = 14 * s;
  g.shadowOffsetY = 6 * s;
  disc(g, 0, 0, 84, "#b47a42");
  g.restore();
  disc(g, 0, 0, 79, "#cf9759");
  for (let q = 14; q < 78; q += 9) {
    g.strokeStyle = "rgb(120 66 20 / 0.2)";
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(4, 0, q, q * 0.94, 0.3, 0, 7);
    g.stroke();
  }
  g.save();
  g.translate(-14, 8);
  g.rotate(-0.5);
  blob(g, 2, 5, 54, 33, 0, "rgb(60 20 0 / 0.3)");
  blob(g, 0, 0, 54, 32, 0, "#a85f1e");
  blob(g, -2, -3, 47, 25, 0, "#cf8531");
  for (let i = -2; i < 3; i++) {
    path(g, `M${i * 17 - 10} 17Q${i * 17} 0 ${i * 17 + 8} -18`, undefined, "#f4d9a4", 7);
    path(g, `M${i * 17 - 13} 17Q${i * 17 - 3} 0 ${i * 17 + 5} -18`, undefined, "#8a4a12", 1.8);
  }
  g.restore();
  disc(g, 46, -38, 14, "#fdfbf6");
  disc(g, 46, -38, 10, "#e3ded2");
  for (const [x, y] of [[43, -40], [49, -40], [46, -34]]) disc(g, x, y, 1.6, "#6b6459");
  return c;
}
