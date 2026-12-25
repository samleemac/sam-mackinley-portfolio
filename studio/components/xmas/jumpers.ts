import { sheet } from "../canvas2d";
import { clamp } from "../transitions/motion";

type G = CanvasRenderingContext2D;

/** Stitches across and rows down. */
export const COLS = 37;
export const ROWS = 34;

// Letters, five stitches high.
const ABC: Record<string, string[]> = {
  A: ["010", "101", "111", "101", "101"],
  B: ["110", "101", "110", "101", "110"],
  E: ["111", "100", "110", "100", "111"],
  H: ["101", "101", "111", "101", "101"],
  I: ["111", "010", "010", "010", "111"],
  J: ["001", "001", "001", "101", "010"],
  L: ["100", "100", "100", "100", "111"],
  M: ["10001", "11011", "10101", "10001", "10001"],
  O: ["111", "101", "101", "101", "111"],
  S: ["111", "100", "111", "001", "111"],
  T: ["111", "010", "010", "010", "010"],
  W: ["10001", "10001", "10101", "11011", "10001"],
  X: ["101", "101", "010", "101", "101"],
};

export type Person = {
  name: string;
  does: string;
  line: string;
  word: string;
  /** Wool: ground, first colour, second colour, collar. */
  wool: [string, string, string, string];
  motif: string[];
  skin: string;
  hair: string;
  cut: "bob" | "bald" | "bun" | "curls" | "side";
  specs?: boolean;
  beard?: boolean;
};

const TREE = ["00000100000", "00001110000", "00011111000", "00001110000", "00011111000", "00111111100", "00011111000", "00111111100", "01111111110", "00000200000", "00000200000"];
const DEER = ["20002000000", "02020000000", "00220000000", "01110000000", "01111000000", "00011111110", "00011111111", "00011111110", "00010000010", "00010000010", "00010000010"];
const PUD = ["00001010000", "00011211000", "00022222000", "00222222200", "02212221220", "01111111110", "01101110110", "01111011110", "00111111100", "00011111000", "00000000000"];
const FLAKE = ["00000100000", "00100100100", "00010101000", "00001110000", "01111211110", "00001110000", "00010101000", "00100100100", "00000100000", "00000000000", "00000000000"];
const ROBIN = ["00011100000", "00111110000", "00121112000", "02222111100", "00222211110", "00222211111", "00122111111", "00011111100", "00001010000", "00001010000", "00000000000"];

export const TEAM: Person[] = [
  { name: "Marta", does: "Wills", line: "Nobody likes doing it. Everybody likes having done it.", word: "WILLS", wool: ["#b3202f", "#fff3de", "#2f7d4f", "#7d1220"], motif: TREE, skin: "#f0c6a4", hair: "#3b2219", cut: "bob" },
  { name: "Brais", does: "Houses", line: "Reads all ninety pages, so you can carry on not doing.", word: "HOMES", wool: ["#1e5a47", "#ffe2a6", "#e0523d", "#123c30"], motif: DEER, skin: "#d99c72", hair: "#1f1512", cut: "bald", beard: true },
  { name: "Souto", does: "Started it", line: "Forty-one years. This is his real jumper.", word: "TEA", wool: ["#23407f", "#ffffff", "#f0b840", "#162a58"], motif: FLAKE, skin: "#f3cdb2", hair: "#dcdcdc", cut: "side", specs: true },
  { name: "Amara", does: "Work", line: "If they’ve sacked you, or you’d quite like to.", word: "JOBS", wool: ["#e2a32b", "#5b1d3e", "#ffffff", "#a86f0f"], motif: PUD, skin: "#8a5236", hair: "#20130f", cut: "curls" },
  { name: "Uxía", does: "Tax", line: "Finds it interesting. We’ve stopped asking.", word: "TAX", wool: ["#6d3f8e", "#ffd3dd", "#ff7a59", "#472560"], motif: ROBIN, skin: "#f5d3b8", hair: "#b8542a", cut: "bun", specs: true },
];

/** What colour a stitch is, before and after. */
export function chart(p: Person, word: boolean): Uint8Array {
  const m = new Uint8Array(COLS * ROWS);
  const mid = (COLS - 1) / 2;
  const put = (x: number, y: number, v: number) => {
    if (x >= 0 && x < COLS && y >= 0 && y < ROWS) m[y * COLS + x] = v;
  };
  for (let x = 0; x < COLS; x++) {
    const z = Math.abs(((x + 30) % 6) - 3);
    // Yoke and hem, the same on everybody's.
    put(x, 5 + z, 1);
    put(x, 7 + z, 2);
    if (x % 3 === 0) put(x, 3, 1);
    put(x, 28 - z, 1);
    if (x % 2) put(x, 30, 2);
    put(x, 31, 1);
  }
  if (word) {
    const w = [...p.word].reduce((n, c) => n + ABC[c][0].length + 1, -1);
    let x0 = Math.round(mid - (w - 1) / 2);
    const tall = 2;
    for (const c of p.word) {
      const a = ABC[c];
      a.forEach((row, y) => [...row].forEach((v, x) => v === "1" && [0, 1].forEach((d) => put(x0 + x, 13 + y * tall + d, 1))));
      x0 += a[0].length + 1;
    }
  } else {
    const a = p.motif;
    a.forEach((row, y) => [...row].forEach((v, x) => +v && put(mid - 5 + x, 13 + y, +v)));
    for (const s of [-1, 1]) for (let y = 13; y < 24; y += 3) put(mid + s * (8 + ((y / 3) % 2)), y, 1);
  }
  return m;
}

const BODY = "M-.44 -.02C-.7 .03 -.92 .1 -1.02 .3C-1.12 .56 -1.2 1.0 -1.24 1.6L1.24 1.6C1.2 1.0 1.12 .56 1.02 .3C.92 .1 .7 .03 .44 -.02C.3 .16 -.3 .16 -.44 -.02Z";

/** A whole jumper, a stitch at a time. `px` is how big one unit is. */
export function knitted(p: Person, m: Uint8Array, px: number) {
  const { c, g } = sheet(Math.ceil(px * 2.6), Math.ceil(px * 1.8));
  g.scale(px, px);
  g.translate(1.3, 0.15);
  g.clip(new Path2D(BODY));
  g.fillStyle = p.wool[0];
  g.fillRect(-1.3, -0.1, 2.6, 1.75);
  const cw = 2.5 / COLS;
  const rh = 1.62 / ROWS;
  // Two leaning strokes to a stitch, which is all a stitch is.
  for (let v = 0; v < 3; v++) {
    const path = new Path2D();
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++) {
        if (m[y * COLS + x] !== v) continue;
        const X = -1.25 + x * cw;
        const Y = -0.06 + y * rh;
        path.moveTo(X + cw * 0.12, Y);
        path.lineTo(X + cw * 0.46, Y + rh * 1.05);
        path.moveTo(X + cw * 0.88, Y);
        path.lineTo(X + cw * 0.54, Y + rh * 1.05);
      }
    g.lineCap = "round";
    g.strokeStyle = v ? p.wool[v] : "rgba(255,255,255,.13)";
    g.lineWidth = cw * (v ? 0.4 : 0.26);
    g.stroke(path);
    if (v && cw * px > 4) {
      g.strokeStyle = "rgba(40,0,10,.13)";
      g.lineWidth = cw * 0.1;
      g.stroke(path);
    }
  }
  // Folds: arms in front of a body, and the light from the left.
  g.strokeStyle = "rgba(20,0,10,.3)";
  g.lineWidth = 0.028;
  g.beginPath();
  for (const s of [-1, 1]) {
    g.moveTo(s * 0.8, 0.62);
    g.quadraticCurveTo(s * 0.86, 1.1, s * 0.84, 1.6);
  }
  g.stroke();
  const f = g.createLinearGradient(-1.2, 0, 1.2, 0);
  f.addColorStop(0, "rgba(255,255,255,.12)");
  f.addColorStop(0.5, "rgba(0,0,0,0)");
  f.addColorStop(1, "rgba(20,0,20,.3)");
  g.fillStyle = f;
  g.fillRect(-1.3, -0.1, 2.6, 1.75);
  return c;
}

/** The old one down to the needles and the new one below. `row` is how far up they've got. */
export function jumper(g: G, was: HTMLCanvasElement, now: HTMLCanvasElement, row: number) {
  const cut = 0.09 + (1 - row) * 1.62;
  const part = (c: HTMLCanvasElement, y0: number, y1: number) => {
    const k = c.height / 1.8;
    if (y1 - y0 > 0.004) g.drawImage(c, 0, y0 * k, c.width, (y1 - y0) * k, -1.3, y0 - 0.15, 2.6, y1 - y0);
  };
  if (row <= 0) return part(was, 0, 1.8);
  if (row >= 1) return part(now, 0, 1.8);
  part(was, 0, cut);
  part(now, cut, 1.8);
  const Y = cut - 0.15;
  g.lineCap = "round";
  g.lineWidth = 0.035;
  for (const s of [-1, 1]) {
    g.strokeStyle = "#e9d7b4";
    g.beginPath();
    g.moveTo(s * 1.34, Y - 0.16);
    g.lineTo(s * 0.1, Y + 0.02);
    g.stroke();
    g.fillStyle = "#c8453a";
    g.beginPath();
    g.arc(s * 1.36, Y - 0.165, 0.05, 0, 7);
    g.fill();
  }
}

/** Head and shoulders, for a jumper whose neck's at nought. `up` is how pleased they are. */
export function head(g: G, p: Person, look: { x: number; y: number }, up: number, blink: number) {
  const shade = "rgba(90,30,20,.16)";
  g.lineCap = "round";
  if (p.cut === "bob") {
    g.fillStyle = p.hair;
    g.beginPath();
    g.roundRect(-0.5, -1.13, 1.0, 1.08, [0.5, 0.5, 0.16, 0.16]);
    g.fill();
  }
  if (p.cut === "curls") {
    g.fillStyle = p.hair;
    for (let i = 0; i < 13; i++) {
      const a = Math.PI * (0.92 + (i / 12) * 1.16);
      g.beginPath();
      g.arc(Math.cos(a) * 0.46, -0.66 + Math.sin(a) * 0.46, 0.17, 0, 7);
      g.fill();
    }
  }
  if (p.cut === "bun") {
    g.fillStyle = p.hair;
    g.beginPath();
    g.arc(0.02, -1.2, 0.19, 0, 7);
    g.fill();
  }
  if (p.cut === "bun" || p.cut === "side") {
    g.fillStyle = p.hair;
    g.beginPath();
    g.ellipse(0, -0.74, 0.425, 0.4, 0, 0, 7);
    g.fill();
  }
  // Neck, ears, face.
  g.fillStyle = p.skin;
  g.beginPath();
  g.roundRect(-0.17, -0.36, 0.34, 0.5, 0.1);
  g.fill();
  g.fillStyle = shade;
  g.beginPath();
  g.ellipse(0, -0.2, 0.18, 0.13, 0, 0, 7);
  g.fill();
  g.fillStyle = p.skin;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.ellipse(s * 0.385, -0.6, 0.075, 0.105, 0, 0, 7);
    g.fill();
  }
  g.beginPath();
  g.moveTo(-0.385, -0.76);
  g.bezierCurveTo(-0.38, -1.12, 0.38, -1.12, 0.385, -0.76);
  g.bezierCurveTo(0.4, -0.38, 0.24, -0.18, 0, -0.18);
  g.bezierCurveTo(-0.24, -0.18, -0.4, -0.38, -0.385, -0.76);
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = shade;
  g.fillRect(0.16, -1.1, 0.3, 1);
  if (p.beard) {
    g.fillStyle = p.hair;
    g.beginPath();
    g.moveTo(-0.42, -0.62);
    g.quadraticCurveTo(-0.28, -0.5, -0.2, -0.475);
    g.quadraticCurveTo(0, -0.53, 0.2, -0.475);
    g.quadraticCurveTo(0.28, -0.5, 0.42, -0.62);
    g.lineTo(0.42, -0.1);
    g.lineTo(-0.42, -0.1);
    g.fill();
  }
  g.fillStyle = p.hair;
  g.beginPath();
  if (p.cut === "bob") {
    g.moveTo(-0.42, -0.7);
    g.quadraticCurveTo(-0.36, -0.9, 0.1, -0.93);
    g.quadraticCurveTo(0.34, -0.9, 0.42, -0.7);
    g.lineTo(0.42, -1.2);
    g.lineTo(-0.42, -1.2);
  } else if (p.cut === "bun") {
    g.moveTo(-0.42, -0.74);
    g.quadraticCurveTo(-0.24, -0.95, 0, -0.97);
    g.quadraticCurveTo(0.24, -0.95, 0.42, -0.74);
    g.lineTo(0.42, -1.2);
    g.lineTo(-0.42, -1.2);
  } else if (p.cut === "side") {
    g.moveTo(-0.42, -0.62);
    g.quadraticCurveTo(-0.33, -0.82, -0.22, -0.9);
    g.quadraticCurveTo(0.1, -0.86, 0.32, -0.93);
    g.quadraticCurveTo(0.36, -0.8, 0.42, -0.62);
    g.lineTo(0.42, -1.2);
    g.lineTo(-0.42, -1.2);
  } else if (p.cut === "curls") {
    g.ellipse(0, -1.06, 0.44, 0.17, 0, 0, 7);
  }
  g.fill();
  g.restore();
  g.fillStyle = "rgba(225,80,70,.2)";
  for (const s of [-1, 1]) {
    g.beginPath();
    g.arc(s * 0.23, -0.5, 0.085, 0, 7);
    g.fill();
  }
  const lx = look.x * 0.028;
  const ly = look.y * 0.02;
  for (const s of [-1, 1]) {
    g.fillStyle = "#fff";
    g.beginPath();
    g.ellipse(s * 0.15, -0.66, 0.068, 0.062 * (1 - blink) + 0.004, 0, 0, 7);
    g.fill();
    if (blink < 0.6) {
      g.fillStyle = "#23150f";
      g.beginPath();
      g.arc(s * 0.15 + lx, -0.66 + ly, 0.037, 0, 7);
      g.fill();
    }
    g.strokeStyle = p.cut === "side" ? "#a9a9a9" : p.hair;
    g.lineWidth = 0.035;
    g.beginPath();
    g.moveTo(s * 0.225, -0.775 - up * 0.045);
    g.quadraticCurveTo(s * 0.15, -0.805 - up * 0.07, s * 0.08, -0.78 - up * 0.045);
    g.stroke();
  }
  if (p.specs) {
    g.strokeStyle = "#2a2230";
    g.lineWidth = 0.022;
    g.beginPath();
    for (const s of [-1, 1]) {
      g.moveTo(s * 0.15 + 0.115, -0.655);
      g.arc(s * 0.15, -0.655, 0.115, 0, 7);
      g.moveTo(s * 0.265, -0.665);
      g.lineTo(s * 0.385, -0.68);
    }
    g.moveTo(-0.035, -0.665);
    g.quadraticCurveTo(0, -0.69, 0.035, -0.665);
    g.stroke();
  }
  g.strokeStyle = shade.replace(".16", ".45");
  g.lineWidth = 0.026;
  g.beginPath();
  g.moveTo(0.01, -0.62);
  g.quadraticCurveTo(0.07, -0.51, -0.01, -0.505);
  g.stroke();
  // Dead straight until you ask.
  const m = clamp(up);
  g.strokeStyle = p.beard ? "#e9a58f" : "#8f3a34";
  g.lineWidth = 0.032;
  g.beginPath();
  g.moveTo(-0.1 - m * 0.02, -0.385 - m * 0.02);
  g.quadraticCurveTo(0, -0.385 + m * 0.085, 0.1 + m * 0.02, -0.385 - m * 0.02);
  g.stroke();
}

export function collar(g: G, p: Person) {
  g.strokeStyle = p.wool[3];
  g.lineCap = "butt";
  g.lineWidth = 0.135;
  g.beginPath();
  g.moveTo(-0.4, -0.045);
  g.bezierCurveTo(-0.26, 0.13, 0.26, 0.13, 0.4, -0.045);
  g.stroke();
  g.strokeStyle = "rgba(255,255,255,.2)";
  g.lineWidth = 0.012;
  g.beginPath();
  for (let i = -8; i <= 8; i++) {
    const x = i * 0.045;
    const y = 0.088 - x * x * 0.8;
    g.moveTo(x, y - 0.06);
    g.lineTo(x * 1.05, y + 0.055);
  }
  g.stroke();
}
