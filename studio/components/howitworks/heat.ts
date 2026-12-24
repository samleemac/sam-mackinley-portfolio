// A slice through a house, as a thermal camera would see it if walls were
// glass. Heat really does move: every cell trades with its neighbours, slowly
// through stone and hardly at all through insulation, and the air outside
// carries off whatever gets through.

export const LOFT = 0;
export const GAPS = 1;
export const WALLS = 2;
export const PUMP = 3;

const enum K {
  Out,
  Room,
  Wall,
  Glass,
  Tile,
  Loft,
  Floor,
  Ground,
  Rad,
  Body,
  Flue,
  Attic,
  Door,
  Box,
}

export type Plan = {
  cols: number;
  rows: number;
  /** Left and right of the outside walls, the ground, and the floors above it. */
  l: number;
  r: number;
  g: number;
  up: number;
  top: number;
  ridge: number;
  wall: number;
};

export function planFor(cols: number, rows: number, tall: boolean): Plan {
  const mid = Math.round(tall ? cols * 0.5 : cols * 0.7);
  const g = Math.round(rows * (tall ? 0.515 : 0.86));
  return { cols, rows, l: mid - 31, r: mid + 31, g, up: g - 22, top: g - 42, ridge: g - 66, wall: 4 };
}

/** What it costs to stay at twenty degrees, from the area and U-value of each part. An example house, 140 square metres. */
export function costOf(done: number[], outside: number) {
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const perDegree = 80 * mix(2, 0.18, done[LOFT]) + 18 * mix(5, 1.3, done[GAPS]) + mix(60, 20, done[GAPS]) + 150 * mix(1.9, 0.32, done[WALLS]);
  const kw = (perDegree * Math.max(0, 20 - outside)) / 1000;
  const boiler = (kw / 0.85) * 0.11;
  const pump = (kw / 3.4) * 0.18;
  return { kw, night: 10 * mix(boiler, pump, done[PUMP]) };
}

export function makeHouse(p: Plan) {
  const { cols, rows } = p;
  const n = cols * rows;
  const kind = new Uint8Array(n);
  let T = new Float32Array(n);
  let U = new Float32Array(n);
  const k = new Float32Array(n);
  const at = (x: number, y: number) => y * cols + x;
  const fill = (x0: number, y0: number, x1: number, y1: number, v: K) => {
    for (let y = Math.max(0, y0); y < Math.min(rows, y1); y++) for (let x = Math.max(0, x0); x < Math.min(cols, x1); x++) kind[at(x, y)] = v;
  };
  const w = p.wall;
  fill(0, p.g, cols, rows, K.Ground);
  // Roof first, then everything under it.
  const mid = (p.l + p.r) / 2;
  const half = (p.r - p.l) / 2 + 4;
  for (let y = p.ridge; y < p.top; y++) {
    const t = (y - p.ridge) / (p.top - p.ridge);
    const x0 = Math.round(mid - half * t);
    const x1 = Math.round(mid + half * t);
    fill(x0, y, x1, y + 1, K.Tile);
    if (x1 - x0 > 8) fill(x0 + 4, y, x1 - 4, y + 1, K.Attic);
  }
  fill(p.l, p.top, p.r, p.g, K.Wall);
  fill(p.l + w, p.top + 2, p.r - w, p.g - 2, K.Room);
  fill(p.l + w, p.top, p.r - w, p.top + 2, K.Floor);
  fill(p.l + w, p.up - 1, p.r - w, p.up + 1, K.Floor);
  fill(p.l + w, p.g - 2, p.r - w, p.g, K.Floor);
  fill(p.l + 6, p.top - 4, p.r - 6, p.top, K.Loft);
  // Windows, one to a room, and the front door.
  fill(p.l, p.top + 6, p.l + w, p.top + 15, K.Glass);
  fill(p.r - w, p.top + 6, p.r, p.top + 15, K.Glass);
  fill(p.l, p.up + 6, p.l + w, p.up + 15, K.Glass);
  fill(p.r - w, p.up + 5, p.r, p.g - 2, K.Door);
  // A stone wall down the middle, with a way through at the bottom.
  fill(mid - 1, p.top + 2, mid + 1, p.up - 1, K.Floor);
  // Radiators under the windows, and the boiler with its flue.
  fill(p.l + w + 1, p.up - 6, p.l + w + 3, p.up - 1, K.Rad);
  fill(p.r - w - 3, p.up - 6, p.r - w - 1, p.up - 1, K.Rad);
  fill(p.l + w + 1, p.g - 7, p.l + w + 3, p.g - 2, K.Rad);
  fill(mid + 15, p.top - 16, mid + 18, p.top - 4, K.Flue);
  for (let y = p.ridge + 2; y < p.top - 8; y++) for (let x = mid + 14; x < mid + 19; x++) if (kind[at(x, y)] === K.Out || kind[at(x, y)] === K.Tile) kind[at(x, y)] = K.Flue;
  fill(p.r + 4, p.g - 8, p.r + 13, p.g, K.Box);
  // Somebody asleep upstairs, and a cat by the radiator.
  fill(p.l + w + 8, p.up - 5, p.l + w + 20, p.up - 3, K.Body);
  fill(p.l + w + 6, p.up - 6, p.l + w + 9, p.up - 3, K.Body);
  fill(p.l + w + 6, p.g - 5, p.l + w + 10, p.g - 2, K.Body);
  fill(p.l + w + 10, p.g - 6, p.l + w + 12, p.g - 4, K.Body);

  const pumpBox = (done: number[]) => done[PUMP] > 0.5;
  let clock = 0;
  const now = { done: [0, 0, 0, 0], out: 4, door: 0 };

  const conduct = () => {
    const { done, door } = now;
    const mix = (a: number, b: number, t: number) => a + (b - a) * t;
    const by: number[] = [];
    by[K.Out] = by[K.Room] = by[K.Attic] = by[K.Body] = by[K.Flue] = 0.23;
    by[K.Wall] = mix(0.075, 0.0045, done[WALLS]);
    by[K.Glass] = mix(0.15, 0.012, done[GAPS]);
    by[K.Tile] = 0.12;
    by[K.Loft] = mix(0.23, 0.0035, done[LOFT]);
    by[K.Floor] = 0.1;
    by[K.Ground] = 0.02;
    by[K.Rad] = 0.23;
    by[K.Door] = mix(mix(0.1, 0.012, done[GAPS]), 0.23, door);
    by[K.Box] = pumpBox(done) ? 0.2 : 0.23;
    for (let i = 0; i < n; i++) k[i] = by[kind[i]];
  };

  const step = () => {
    const { done, out, door } = now;
    clock += 1;
    const need = costOf(done, out).kw / 9.6;
    const rad = 21 + 38 * Math.min(1.15, need);
    const flue = done[PUMP] > 0.5 ? out : out + 34 * Math.min(1.1, need + 0.08);
    for (let y = 1; y < rows - 1; y++) {
      const gust = Math.sin(y * 0.085 + clock * 0.011) * 0.34 + Math.sin(y * 0.21 - clock * 0.017) * 0.2 + 0.12;
      for (let x = 1; x < cols - 1; x++) {
        const i = y * cols + x;
        const v = kind[i];
        const t = T[i];
        const a = k[i];
        let d = 0;
        for (const j of [i - 1, i + 1, i - cols, i + cols]) d += Math.min(a, k[j]) * (T[j] - t);
        let q = t + d;
        if (v === K.Out || (v === K.Box && done[PUMP] <= 0.5)) {
          // Warm air goes up, sways, and gives in to the cold.
          const s = gust > 0 ? i - 1 : i + 1;
          const g = Math.abs(gust);
          q += (T[i + cols] - q) * 0.36 + (T[s] - q) * g * 0.42;
          q += (out - q) * 0.014;
        } else if (v === K.Room) {
          q += (T[i + cols] - q) * 0.03 + (20 - q) * 0.006 * (1 - door * 0.92);
          if (door > 0.5 && y > p.up + 2) q += (T[i + 1] - q) * (y > p.g - 13 ? 0.2 : 0);
        } else if (v === K.Door && door > 0.5) q += (T[i + 1] - q) * 0.4;
        else if (v === K.Attic) {
          // A loft with its insulation on the floor is meant to be draughty.
          q += (T[i + cols] - q) * 0.02 + (out - q) * 0.007 * done[LOFT];
        } else if (v === K.Loft) q += (T[i + cols] - q) * 0.02 * (1 - done[LOFT]);
        else if (v === K.Rad) q += (rad - q) * 0.3;
        else if (v === K.Body) q += (31.5 - q) * 0.4;
        else if (v === K.Flue) q += (flue - q) * 0.2;
        else if (v === K.Ground) q += (8 - q) * 0.0009;
        else if (v === K.Box) q += (out - 5 - q) * 0.2;
        U[i] = q;
      }
    }
    for (let x = 0; x < cols; x++) {
      U[x] = U[cols + x];
      U[(rows - 1) * cols + x] = 8;
    }
    for (let y = 0; y < rows; y++) {
      U[y * cols] = U[y * cols + 1];
      U[y * cols + cols - 1] = U[y * cols + cols - 2];
    }
    [T, U] = [U, T];
  };

  for (let i = 0; i < n; i++) T[i] = kind[i] === K.Ground ? 8 : kind[i] === K.Out ? 4 : 17;
  conduct();

  return {
    plan: p,
    set(done: number[], out: number, door: number) {
      now.done = [...done];
      now.out = out;
      now.door = door;
      conduct();
    },
    run(times: number) {
      for (let i = 0; i < times; i++) step();
    },
    read: (x: number, y: number) => T[Math.max(0, Math.min(rows - 1, Math.round(y))) * cols + Math.max(0, Math.min(cols - 1, Math.round(x)))],
    paint(im: ImageData) {
      const d = im.data;
      for (let i = 0; i < n; i++) {
        const v = Math.max(0, Math.min(1, (T[i] + 3) / 37)) * 255;
        const o = Math.round(v) * 3;
        d[i * 4] = PALETTE[o];
        d[i * 4 + 1] = PALETTE[o + 1];
        d[i * 4 + 2] = PALETTE[o + 2];
        d[i * 4 + 3] = 255;
      }
    },
  };
}
export type House = ReturnType<typeof makeHouse>;

/** Cold to hot: sea, slate, rust, amber, white. */
const STOPS = [
  [0, 6, 22, 44],
  [0.16, 10, 44, 78],
  [0.3, 26, 84, 116],
  [0.42, 104, 104, 108],
  [0.52, 176, 86, 56],
  [0.63, 232, 116, 38],
  [0.76, 250, 178, 60],
  [0.9, 255, 232, 158],
  [1, 255, 255, 246],
];
const PALETTE = (() => {
  const out = new Uint8Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    const v = i / 255;
    let j = 0;
    while (j < STOPS.length - 2 && v > STOPS[j + 1][0]) j++;
    const [a, b] = [STOPS[j], STOPS[j + 1]];
    const t = (v - a[0]) / (b[0] - a[0]);
    for (let c = 0; c < 3; c++) out[i * 3 + c] = a[c + 1] + (b[c + 1] - a[c + 1]) * t;
  }
  return out;
})();
export const paletteCss = `linear-gradient(90deg, ${STOPS.map(([v, r, g, b]) => `rgb(${r} ${g} ${b}) ${v * 100}%`).join(", ")})`;
