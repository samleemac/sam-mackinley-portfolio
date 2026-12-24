import type { P2 } from "./vine";

// A whale set in type. Every row of words runs from nose to tail between the
// line of its back and the line of its belly, so the rows crowd together and
// the letters shrink where it narrows, the way an engraver's lines do.

export type Letters = { ch: string[]; x: Float32Array; y: Float32Array; a: Float32Array; s: Float32Array; tone: Float32Array; of: Int16Array; n: number; runs: number };

/** The drawing is worked out in a box this size, then scaled. */
export const BOX = { w: 1040, h: 470 };

const BACK: P2[] = [[30, 196], [92, 150], [190, 112], [310, 88], [440, 80], [560, 92], [628, 96], [664, 88], [708, 124], [800, 152], [880, 170]];
const BELLY: P2[] = [[34, 232], [74, 276], [150, 316], [250, 342], [360, 350], [470, 338], [560, 312], [632, 284], [712, 246], [800, 212], [880, 192]];
const LOBES: [P2[], P2[]][] = [
  [[[872, 172], [905, 158], [946, 122], [1008, 66]], [[874, 184], [918, 182], [968, 152], [1016, 70]]],
  [[[874, 178], [916, 186], [966, 196], [1030, 262]], [[872, 192], [906, 206], [950, 236], [1024, 266]]],
];
const FIN: [P2[], P2[]] = [[[292, 300], [310, 356], [372, 420], [470, 458]], [[372, 306], [398, 352], [432, 404], [478, 452]]];
const MOUTH: P2[] = [[30, 218], [90, 214], [160, 226], [224, 254], [262, 262]];
export const EYE: P2 = [268, 236];

/** A smooth line through the points, 0 to 1. */
function along(p: P2[], t: number): P2 {
  const v = Math.min(p.length - 1.0001, Math.max(0, t * (p.length - 1)));
  const i = Math.floor(v);
  const f = v - i;
  const g = (k: number) => p[Math.min(p.length - 1, Math.max(0, k))];
  const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
  const q = (n: 0 | 1) => 0.5 * (2 * b[n] + (c[n] - a[n]) * f + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * f * f + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * f * f * f);
  return [q(0), q(1)];
}

/** How far below the mouth line a point is, or far away if it's not near the mouth. */
function lip(x: number, y: number) {
  if (x > MOUTH[MOUTH.length - 1][0]) return 99;
  for (let i = 0; i < 40; i++) {
    const m = along(MOUTH, i / 39);
    if (m[0] >= x) return y - m[1];
  }
  return 99;
}

export function setWhale(text: string, runOf: Int16Array, wide: (c: string) => number, scale: number, rows: number, small: number): Letters {
  const ch: string[] = [];
  const out: number[][] = [];
  let at = 0;
  let round = 0;
  const many = runOf[runOf.length - 1] + 1;
  const finEdge = [...Array.from({ length: 16 }, (_, i) => along(FIN[0], i / 15)), ...Array.from({ length: 16 }, (_, i) => along(FIN[1], 1 - i / 15))];
  const inFin = (x: number, y: number) => {
    let hit = false;
    for (let i = 0, j = finEdge.length - 1; i < finEdge.length; j = i++) {
      const [xi, yi] = finEdge[i];
      const [xj, yj] = finEdge[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  };

  const patch = (top: P2[], bot: P2[], n: number, tone: (f: number, t: number) => number, skip: (x: number, y: number, s: number) => boolean) => {
    for (let r = 0; r < n; r++) {
      const f = (r + 0.5) / n;
      const spot = (t: number) => {
        const a = along(top, t);
        const b = along(bot, t);
        return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, gap: Math.hypot(b[0] - a[0], b[1] - a[1]) / n };
      };
      let t = 0;
      while (t < 1) {
        const p = spot(t);
        const q = spot(Math.min(1, t + 0.004));
        const run = Math.hypot(q.x - p.x, q.y - p.y) / 0.004 || 1;
        // Where it's too narrow for every row, some stop and the rest spread out.
        let share = 1;
        while (p.gap * share * scale < small && share < n) share *= 2;
        if (r % share !== share >> 1) {
          t += 0.004;
          continue;
        }
        const s = p.gap * share * 1.16;
        const c = text[at];
        const w = wide(c) * s;
        const gone = skip(p.x, p.y, s);
        if (!gone && c !== " ") {
          ch.push(c);
          out.push([p.x * scale, p.y * scale, Math.atan2(q.y - p.y, q.x - p.x), s * scale, tone(f, t), runOf[at] + round * many]);
        }
        t += Math.max(w, s * 0.12) / run;
        if (gone) continue;
        if (++at >= text.length) {
          at = 0;
          round++;
        }
      }
    }
  };

  patch(
    BACK,
    BELLY,
    rows,
    (f, t) => {
      // Dark back, pale belly with the pleats showing, a little shade under it.
      const belly = f > 0.62 && t < 0.62 ? 0.42 + 0.16 * Math.sin(f * rows * 1.57) : 0;
      return belly || 1 - 0.42 * Math.max(0, f - 0.2) - (t > 0.9 ? 0.05 : 0);
    },
    (x, y, s) => inFin(x, y) || Math.hypot(x - EYE[0], (y - EYE[1]) * 1.3) < 11 || Math.abs(lip(x, y)) < Math.max(2.2, s * 0.42),
  );
  patch(FIN[0], FIN[1], Math.round(rows * 0.3), (f) => 0.62 + 0.4 * (1 - f), () => false);
  for (const [a, b] of LOBES) patch(a, b, Math.round(rows * 0.21), (f) => 0.95 - f * 0.25, () => false);

  const n = ch.length;
  const col = (k: number) => Float32Array.from(out, (o) => o[k]);
  return { ch, x: col(0), y: col(1), a: col(2), s: col(3), tone: col(4), of: Int16Array.from(out, (o) => o[5]), n, runs: (round + 1) * many };
}
