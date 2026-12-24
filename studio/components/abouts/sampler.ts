import { sheet } from "../canvas2d";
import { seeded } from "../transitions/motion";

// A life in cross-stitch. Each picture is worked out on squared paper first, then
// turned into a list of stitches in the order you'd really sew them: one colour
// at a time, along a row and back along the next.

export const W = 130;
export const H = 84;
/** Real pixels to a square on the finished cloth. */
export const CELL = 16;
const PW = 36;
const PH = 32;
/** Top row left to right, bottom row back again, the way a needle would go. */
export const SPOTS = [[0, 0], [1, 0], [2, 0], [2, 1], [1, 1], [0, 1]].map(([c, r]) => ({ x: 6 + c * 41, y: 7 + r * 38 }));
export const MID = { x: PW / 2, y: PH / 2 };

const THREAD = { c: "#fff3dc", r: "#ee3347", y: "#ffc531", g: "#52c98b", b: "#6fb7ff", p: "#ff9dbb", n: "#c98a4a", d: "#2f8f63", s: "#f2bd95", k: "#0d1430" };
type Ink = keyof typeof THREAD;
export const inkOf = (i: Ink) => THREAD[i];
export type Stitch = { x: number; y: number; c: Ink; out?: boolean };

const GLYPHS: Record<string, string> = {
  "0": "0110100110011001100110010110", "1": "0010011000100010001000100111", "2": "0110100100010010010010001111", "3": "1110000100010110000100011110", "4": "1001100110011111000100010001",
  "5": "1111100011100001000110010110", "6": "0110100010001110100110010110", "7": "1111000100100010010001000100", "8": "0110100110010110100110010110",
  P: "1110100110011110100010001000", I: "0111001000100010001000100111", L: "1000100010001000100010001111", A: "0110100110011111100110011001", R: "1110100110011110101010011001",
};

function paper() {
  const map = new Map<string, Ink>();
  const put = (x: number, y: number, c: Ink | "") => {
    const [a, b] = [Math.round(x), Math.round(y)];
    if (a < 0 || b < 0 || a >= PW || b >= PH) return;
    if (c) map.set(`${a},${b}`, c);
    else map.delete(`${a},${b}`);
  };
  const box = (x: number, y: number, w: number, h: number, c: Ink | "") => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  };
  const frame = (x: number, y: number, w: number, h: number, c: Ink) => {
    box(x, y, w, 1, c);
    box(x, y + h - 1, w, 1, c);
    box(x, y, 1, h, c);
    box(x + w - 1, y, 1, h, c);
  };
  const disc = (x: number, y: number, r: number, c: Ink | "") => {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) put(x + i, y + j, c);
  };
  const line = (x: number, y: number, x2: number, y2: number, c: Ink) => {
    const n = Math.max(Math.abs(x2 - x), Math.abs(y2 - y), 1);
    for (let i = 0; i <= n; i++) put(x + ((x2 - x) * i) / n, y + ((y2 - y) * i) / n, c);
  };
  /** A row at a time, from one width to another. */
  const taper = (mx: number, y: number, h: number, from: number, to: number, c: Ink) => {
    for (let j = 0; j < h; j++) {
      const w = Math.round(from + ((to - from) * j) / Math.max(1, h - 1));
      box(mx - w, y + j, w * 2 + 1, 1, c);
    }
  };
  const text = (x: number, y: number, s: string, c: Ink) => {
    [...s].forEach((ch, n) => [...(GLYPHS[ch] ?? "")].forEach((b, i) => b === "1" && put(x + n * 5 + (i % 4), y + Math.floor(i / 4), c)));
  };
  return { map, put, box, frame, disc, line, taper, text };
}
type Paper = ReturnType<typeof paper>;

const home = (q: Paper) => {
  q.text(0, 1, "7", "y");
  q.box(21, 3, 3, 7, "n");
  for (const [x, y] of [[22, 1], [24, 0], [25, 1], [27, 0], [28, 1]]) q.put(x, y, "c");
  q.taper(14, 6, 9, 1, 11, "r");
  for (let i = 0; i < 9; i += 2) for (let x = -10 + i; x < 11; x += 4) if (Math.abs(x) < i + 2) q.put(14 + x, 7 + i, "p");
  q.box(5, 15, 19, 12, "c");
  q.box(12, 19, 5, 8, "g");
  q.put(15, 23, "y");
  for (const x of [7, 19]) {
    q.box(x, 18, 4, 4, "b");
    q.box(x, 22, 4, 1, "r");
  }
  q.line(24, 15, 34, 14, "c");
  q.box(34, 13, 1, 14, "n");
  q.box(26, 16, 3, 1, "p");
  q.box(26, 17, 3, 4, "p");
  q.box(25, 17, 5, 1, "p");
  q.box(31, 16, 2, 5, "y");
  for (let x = 0; x < 36; x++) {
    q.put(x, 27, "d");
    q.put(x, 28 + (x % 2), "g");
  }
  for (const [x, c] of [[2, "r"], [26, "y"], [30, "p"]] as const) {
    q.put(x, 26, "g");
    q.put(x, 25, c);
    q.put(x - 1, 24, c);
    q.put(x + 1, 24, c);
  }
};

const machine = (q: Paper) => {
  q.text(0, 1, "16", "y");
  q.box(17, 1, 5, 1, "c");
  q.box(18, 2, 3, 4, "b");
  q.box(17, 6, 5, 1, "c");
  q.box(6, 7, 22, 6, "r");
  q.box(6, 13, 6, 5, "r");
  q.box(22, 13, 6, 9, "r");
  q.put(6, 7, "");
  q.put(27, 7, "");
  q.disc(30, 11, 4, "y");
  q.disc(30, 11, 1, "n");
  // Gilding.
  q.line(13, 9, 21, 9, "y");
  for (let x = 13; x < 22; x += 2) q.put(x, 10, "y");
  q.put(24, 15, "y");
  q.put(25, 16, "y");
  q.put(24, 17, "y");
  q.box(8, 18, 2, 1, "c");
  q.box(9, 19, 1, 3, "c");
  q.box(4, 22, 26, 3, "r");
  q.box(4, 22, 26, 1, "y");
  // Four hundred of these a day.
  q.box(0, 20, 7, 2, "b");
  q.box(0, 22, 4, 5, "b");
  q.box(1, 23, 1, 3, "c");
  q.box(0, 25, 35, 2, "n");
  q.box(5, 27, 2, 4, "n");
  q.box(29, 27, 2, 4, "n");
};

const dress = (q: Paper) => {
  q.text(0, 1, "24", "y");
  q.line(18, 1, 18, 3, "y");
  q.line(18, 3, 13, 5, "y");
  q.line(18, 3, 23, 5, "y");
  q.taper(18, 5, 8, 5, 3, "c");
  q.box(16, 5, 5, 2, "");
  q.disc(12, 7, 2, "c");
  q.disc(24, 7, 2, "c");
  q.box(14, 12, 9, 2, "p");
  q.taper(18, 14, 14, 4, 14, "c");
  for (let x = 5; x < 32; x++) if (x % 4 < 2) q.put(x, 28, "c");
  for (let j = 0; j < 3; j++) for (let x = -12; x < 13; x += 4) if (Math.abs(x) < 6 + j * 4) q.put(18 + x + (j % 2) * 2, 17 + j * 4, "b");
  q.box(18, 14, 1, 7, "p");
  q.box(20, 14, 1, 5, "p");
  for (const [x, y, c] of [[31, 11, "r"], [33, 12, "p"], [32, 13, "y"], [30, 13, "p"], [34, 14, "r"]] as const) {
    q.put(x, y, c);
    q.put(x + 1, y, c);
  }
  q.line(32, 14, 32, 20, "g");
  q.line(30, 16, 32, 18, "g");
};

const doll = (q: Paper, x: number, hair: Ink, top: Ink, skirt: boolean) => {
  q.disc(x, 9, 3, "s");
  q.box(x - 3, 5, 7, 2, hair);
  q.box(x - 4, 6, 1, skirt ? 6 : 2, hair);
  q.box(x + 4, 6, 1, skirt ? 6 : 2, hair);
  q.put(x - 1, 9, "k");
  q.put(x + 1, 9, "k");
  q.put(x, 11, "r");
  q.box(x - 3, 13, 7, 7, top);
  q.box(x - 5, 14, 2, 6, top);
  q.box(x + 4, 14, 2, 6, top);
  if (skirt) {
    q.taper(x, 20, 7, 3, 6, "y");
    q.box(x - 2, 27, 1, 2, "s");
    q.box(x + 2, 27, 1, 2, "s");
  } else {
    q.box(x - 3, 20, 3, 9, "c");
    q.box(x + 1, 20, 3, 9, "c");
    q.box(x, 13, 1, 5, "y");
  }
  q.box(x - 3, 29, 2, 1, "r");
  q.box(x + 2, 29, 2, 1, "r");
};
const pair = (q: Paper) => {
  q.text(0, 1, "31", "y");
  doll(q, 15, "n", "r", true);
};
const partner = (q: Paper) => {
  doll(q, 28, "k", "b", false);
  q.box(28 - 3, 5, 7, 2, "g");
  q.box(28 - 5, 7, 11, 1, "g");
  q.box(21, 19, 2, 1, "s");
};

const shop = (q: Paper) => {
  q.text(0, 1, "40", "y");
  q.box(3, 10, 30, 9, "g");
  q.text(6, 11, "PILAR", "c");
  for (let x = 2; x < 34; x++) {
    const c = Math.floor((x - 2) / 4) % 2 ? "c" : "r";
    q.box(x, 19, 1, 3, c);
    if ((x - 2) % 4 === 1 || (x - 2) % 4 === 2) q.put(x, 22, c);
  }
  q.box(3, 23, 1, 7, "g");
  q.box(32, 23, 1, 7, "g");
  q.box(22, 23, 1, 7, "g");
  q.box(3, 29, 20, 1, "g");
  q.box(24, 23, 7, 7, "n");
  q.box(26, 24, 3, 3, "b");
  q.put(29, 28, "y");
  // The dummy in the window, and a hat.
  q.taper(9, 23, 3, 2, 1, "p");
  q.taper(9, 26, 2, 2, 3, "p");
  q.put(9, 28, "n");
  q.box(14, 26, 6, 1, "y");
  q.box(15, 24, 4, 2, "y");
  q.box(15, 25, 4, 1, "r");
  q.box(0, 30, 36, 1, "c");
};

const trousers = (q: Paper) => {
  q.text(0, 1, "58", "y");
  q.box(12, 2, 14, 2, "n");
  q.box(18, 2, 2, 2, "y");
  q.box(12, 4, 14, 5, "b");
  for (let y = 9; y < 31; y++) {
    const o = Math.floor((y - 9) / 7);
    q.box(11 - Math.min(o, 2), y, 8, 1, "b");
    if (y < 27) q.box(19 + Math.min(o, 2), y, 8, 1, "b");
  }
  q.box(18, 9, 2, 1, "b");
  q.line(14, 5, 12, 8, "c");
  q.line(23, 5, 25, 8, "c");
  // This much off that leg.
  for (let x = 8; x < 18; x += 2) q.put(x, 27, "c");
  q.line(6, 25, 10, 25, "r");
  q.put(5, 25, "y");
  // And one of these, because she can't help it.
  for (const [y, a, b] of [[14, 30, 1], [14, 33, 1], [15, 29, 6], [16, 29, 6], [17, 30, 4], [18, 31, 2]]) q.box(a, y, b, 1, "r");
  q.put(31, 14, "r");
  q.put(34, 14, "r");
};

/** Squared paper to a list of stitches, colour by colour, there and back. */
function sew(draws: ((q: Paper) => void)[], at: { x: number; y: number }): Stitch[] {
  const out: Stitch[] = [];
  for (const d of draws) {
    const q = paper();
    d(q);
    const by = new Map<Ink, [number, number][]>();
    for (const [k, c] of q.map) {
      const [x, y] = k.split(",").map(Number);
      by.set(c, [...(by.get(c) ?? []), [x, y]]);
    }
    for (const [c, list] of by) {
      list.sort((a, b) => a[1] - b[1] || (a[1] % 2 ? b[0] - a[0] : a[0] - b[0]));
      for (const [x, y] of list) out.push({ x: at.x + x, y: at.y + y, c });
    }
  }
  return out;
}

/** Everything she sewed, chapter by chapter, and the one thing she took out again. */
export function plan() {
  const parts = [[home], [machine], [dress], [pair, partner], [shop], [trousers]].map((d, i) => sew(d, SPOTS[i]));
  const his = sew([partner], SPOTS[3]);
  const gone = his.map((q) => ({ ...q, out: true })).reverse();
  // The edge goes on last: a wave, all the way round.
  const edge: Stitch[] = [];
  const round: [number, number][] = [];
  for (let x = 1; x < W - 1; x++) round.push([x, 0]);
  for (let y = 0; y < H; y++) round.push([W - 1, y]);
  for (let x = W - 2; x > 0; x--) round.push([x, H - 1]);
  for (let y = H - 1; y >= 0; y--) round.push([0, y]);
  round.forEach(([x, y], i) => {
    const wave = [0, 1, 2, 1][i % 4];
    const [dx, dy] = y === 0 && x > 0 && x < W - 1 ? [0, 1] : y === H - 1 && x > 0 && x < W - 1 ? [0, -1] : x === 0 ? [1, 0] : [-1, 0];
    edge.push({ x: x + dx * wave, y: y + dy * wave, c: "g" });
    if (i % 4 === 0) edge.push({ x: x + dx * 2, y: y + dy * 2, c: i % 8 ? "r" : "y" });
  });
  return { parts, gone, edge };
}

/** One stitch of each colour, a few ways, because nobody's perfectly even. */
export function stitches() {
  const r = seeded(6);
  const out = {} as Record<Ink, HTMLCanvasElement[]>;
  for (const k of Object.keys(THREAD) as Ink[]) {
    out[k] = Array.from({ length: 4 }, () => {
      const { c, g } = sheet(CELL + 4, CELL + 4);
      g.translate(2, 2);
      g.lineCap = "round";
      const j = () => (r() - 0.5) * 1.1;
      const strand = (x: number, y: number, x2: number, y2: number) => {
        const m = [(x + x2) / 2 + j(), (y + y2) / 2 + j()];
        const pull = (dx: number, dy: number, w: number, col: string, a = 1) => {
          g.globalAlpha = a;
          g.strokeStyle = col;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(x + dx, y + dy);
          g.quadraticCurveTo(m[0] + dx, m[1] + dy, x2 + dx, y2 + dy);
          g.stroke();
          g.globalAlpha = 1;
        };
        pull(0.7, 1.2, 6.6, "#050a22", 0.5);
        pull(0, 0, 6, THREAD[k]);
        pull(1, 1, 3, "#000", 0.15);
        pull(-1.1, -1.1, 1.5, "#fff", 0.42);
        pull(0.3, 0.3, 0.7, "#000", 0.2);
      };
      const e = 2.2;
      strand(e, CELL - e, CELL - e, e);
      strand(e, e, CELL - e, CELL - e);
      return c;
    });
  }
  return out;
}

/** A bit of navy aida, four squares by four: little woven blocks with a hole at each corner. */
export function aida() {
  const n = CELL * 4;
  const { c, g } = sheet(n, n);
  const r = seeded(12);
  g.fillStyle = "#1c2a5c";
  g.fillRect(0, 0, n, n);
  const m = CELL / 4;
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const over = (x + y) % 2;
      g.fillStyle = over ? `rgb(255 255 255 / ${0.055 + r() * 0.05})` : `rgb(0 0 20 / ${0.09 + r() * 0.07})`;
      g.fillRect(x * m + 0.3, y * m + (over ? 0.8 : 0.3), m - 0.6, m - (over ? 1.6 : 0.6));
    }
  for (let y = 0; y <= 4; y++)
    for (let x = 0; x <= 4; x++) {
      g.fillStyle = "rgb(3 6 24 / 0.72)";
      g.beginPath();
      g.arc(x * CELL, y * CELL, 1.75, 0, 7);
      g.fill();
    }
  return c;
}
