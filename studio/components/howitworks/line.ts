// The bean's whole journey, as one line you can ask for a place along.

export type Pt = { x: number; y: number };
export const R = 20;
export const DRUM = { x: 900, y: 520, r: 160 };
export const SCALE = { x: 420, y: 1230, arm: 210, drop: 110 };
export const BELT = 1700;
export const STAMP = 1420;
export const STEP = { x: 2050, y: 2100 };

class Line {
  p: Pt[] = [];
  s: number[] = [];
  marks: Record<string, number> = {};
  constructor(x: number, y: number) {
    this.push(x, y);
  }
  push(x: number, y: number) {
    const l = this.p[this.p.length - 1];
    this.s.push(l ? this.s[this.s.length - 1] + Math.hypot(x - l.x, y - l.y) : 0);
    this.p.push({ x, y });
  }
  to(x: number, y: number, n = 14) {
    const a = this.p[this.p.length - 1];
    for (let i = 1; i <= n; i++) this.push(a.x + ((x - a.x) * i) / n, a.y + ((y - a.y) * i) / n);
    return this;
  }
  /** Off an edge and down: sideways at a steady pace, downwards faster and faster. */
  drop(x: number, y: number, n = 14) {
    const a = this.p[this.p.length - 1];
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      this.push(a.x + (x - a.x) * t, a.y + (y - a.y) * t * t);
    }
    return this;
  }
  round(cx: number, cy: number, a0: number, a1: number, r0: number, r1: number, n = 150) {
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const a = a0 + (a1 - a0) * t;
      const r = r0 + (r1 - r0) * Math.min(1, t * 7);
      this.push(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    return this;
  }
  mark(name: string) {
    this.marks[name] = this.s[this.s.length - 1];
    return this;
  }
  get length() {
    return this.s[this.s.length - 1];
  }
  at(d: number): Pt & { a: number } {
    const v = Math.max(0, Math.min(this.length, d));
    let lo = 0;
    let hi = this.s.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (this.s[m] <= v) lo = m;
      else hi = m;
    }
    const [p, q] = [this.p[lo], this.p[hi]];
    const t = (v - this.s[lo]) / (this.s[hi] - this.s[lo] || 1);
    return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, a: Math.atan2(q.y - p.y, q.x - p.x) };
  }
}

const RAD = Math.PI / 180;
const inA = Math.atan2(452 - DRUM.y, 748 - DRUM.x);

export const bean = new Line(300, 232)
  .mark("start")
  .drop(300, 348)
  .to(748, 448, 20)
  .mark("drumIn")
  .round(DRUM.x, DRUM.y, inA, inA + (945 - 25) * RAD, Math.hypot(748 - DRUM.x, 452 - DRUM.y), 116)
  .mark("drumOut")
  .drop(960, 738)
  .to(628, 794, 18)
  .drop(596, 866)
  .to(986, 931, 18)
  .drop(1022, 1003)
  .to(630, 1068, 18)
  .mark("coolOut")
  .drop(626, 1278)
  .mark("land")
  .to(626, 1353)
  .mark("tip")
  .to(690, 1380, 8)
  .to(1012, 1452, 16)
  .drop(1090, 1640)
  .mark("bagged");

export const bag = new Line(1090, BELT - 105)
  .to(STAMP, BELT - 105, 20)
  .mark("stamp")
  .to(1690, BELT - 105, 16)
  .mark("edge")
  .to(1740, BELT - 84, 8)
  .to(1935, 1905, 18)
  .drop(STEP.x - 20, STEP.y - 105)
  .mark("home");

/** Scroll to distance: some parts of a journey deserve longer than others. */
export const TIMES: [number, "bean" | "bag", string][] = [
  [0.05, "bean", "start"],
  [0.155, "bean", "drumIn"],
  [0.33, "bean", "drumOut"],
  [0.485, "bean", "coolOut"],
  [0.515, "bean", "land"],
  [0.575, "bean", "tip"],
  [0.66, "bean", "bagged"],
  [0.745, "bag", "stamp"],
  [0.815, "bag", "stamp"],
  [0.87, "bag", "edge"],
  [0.95, "bag", "home"],
];

export function whereabouts(u: number) {
  let on: "bean" | "bag" = "bean";
  let d = 0;
  for (let i = 0; i < TIMES.length; i++) {
    const [t1, which, m] = TIMES[i];
    const end = (which === "bean" ? bean : bag).marks[m];
    const prev = TIMES[i - 1];
    const t0 = prev ? prev[0] : 0;
    const from = !prev || prev[1] !== which ? 0 : (which === "bean" ? bean : bag).marks[prev[2]];
    on = which;
    if (u <= t1) {
      d = from + (end - from) * Math.max(0, (u - t0) / (t1 - t0));
      break;
    }
    d = end;
  }
  return { on, d };
}
