// A made-to-measure bookcase, designed and drawn from two numbers. plan()
// decides how many bays and shelves it needs and what it costs; draw() is a
// small perspective camera, so the insides of the boxes turn as you move.

export type Plan = { bays: number; rows: number; bay: number; gap: number; price: number; boards: number };
export const DEPTH = 30;
/** Oak board, 22 mm: past this span a full shelf of books starts to sag. */
const SPAN = 78;

export function plan(w: number, h: number): Plan {
  const bays = Math.max(1, Math.ceil(w / SPAN));
  const rows = Math.max(1, Math.round(h / 37));
  const area = ((rows + 1) * w * DEPTH + (bays + 1) * h * DEPTH + w * h * 0.45) / 10000;
  const price = Math.round((95 + area * 96 + bays * rows * 7) / 5) * 5;
  return { bays, rows, bay: w / bays, gap: h / rows, price, boards: rows + 1 + bays + 1 };
}

const PAPERS = ["#c8472f", "#1f5f5b", "#e8b13d", "#efe6d2", "#2d3f73", "#d98a9b", "#7d9a63", "#20232b", "#e9e3da", "#b7642e"];
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};

type Cam = { cx: number; floor: number; k: number; vx: number; vy: number };

export function drawShelf(c: CanvasRenderingContext2D, cam: Cam, w: number, h: number, glow: number) {
  const p = plan(w, h);
  const D = 330;
  // World centimetres: x from the middle, y up from the floor, z into the wall.
  const P = (x: number, y: number, z: number): [number, number] => {
    const s = D / (D + z);
    return [cam.cx + (cam.vx + (x - cam.vx) * s) * cam.k, cam.floor - (cam.vy + (y - cam.vy) * s) * cam.k];
  };
  const quad = (pts: [number, number][], fill: string | CanvasGradient) => {
    c.fillStyle = fill;
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.fill();
  };
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, front: string, dark: string, light: string) => {
    if (cam.vx < x0) quad([P(x0, y0, z0), P(x0, y1, z0), P(x0, y1, z1), P(x0, y0, z1)], dark);
    if (cam.vx > x1) quad([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], dark);
    if (cam.vy > y1) quad([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], light);
    if (cam.vy < y0) quad([P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1)], dark);
    quad([P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0)], front);
  };
  const L = -w / 2;
  const T = 2.4;

  // The shadow it throws on the wall.
  c.save();
  c.filter = "blur(18px)";
  quad([P(L + 8, 0, 30), P(L + w + 16, 0, 30), P(L + w + 16, h - 6, 30), P(L + 8, h - 6, 30)], "rgba(20,30,40,.32)");
  c.restore();

  for (let r = 0; r < p.rows; r++) {
    for (let b = 0; b < p.bays; b++) {
      const x0 = L + b * p.bay + T / 2;
      const x1 = L + (b + 1) * p.bay - T / 2;
      const y0 = r * p.gap + T / 2;
      const y1 = (r + 1) * p.gap - T / 2;
      const id = r * 7 + b * 31 + 3;
      const lamp = id % 11 === 3 && r > 0;
      // Inside of the box: back, sides, floor, ceiling.
      const [, ty] = P(0, y1, DEPTH);
      const [, by] = P(0, y0, DEPTH);
      const back = c.createLinearGradient(0, ty, 0, by);
      back.addColorStop(0, lamp ? "#d59a52" : "#8d633a");
      back.addColorStop(1, lamp ? "#e9b26a" : "#b48554");
      quad([P(x0, y0, DEPTH), P(x1, y0, DEPTH), P(x1, y1, DEPTH), P(x0, y1, DEPTH)], back);
      if (cam.vx > x0) quad([P(x0, y0, 0), P(x0, y1, 0), P(x0, y1, DEPTH), P(x0, y0, DEPTH)], "#a87547");
      if (cam.vx < x1) quad([P(x1, y0, 0), P(x1, y1, 0), P(x1, y1, DEPTH), P(x1, y0, DEPTH)], "#93643b");
      if (cam.vy > y0) quad([P(x0, y0, 0), P(x1, y0, 0), P(x1, y0, DEPTH), P(x0, y0, DEPTH)], "#d6a873");
      if (cam.vy < y1) quad([P(x0, y1, 0), P(x1, y1, 0), P(x1, y1, DEPTH), P(x0, y1, DEPTH)], "#76502e");

      // What lives in it. Seeded by the box, so it stays put as the sizes change.
      const room = x1 - x0;
      const tall = y1 - y0;
      const kind = lamp ? 5 : [0, 1, 2, 3, 4, 0, 1, 2, 3, 0][Math.floor(rnd(id) * 10)];
      let x = x0 + 1;
      const books = (upto: number) => {
        const row: (() => void)[] = [];
        const far: number[] = [];
        for (let i = 0; x < upto - 5; i++) {
          const n = id * 13 + i;
          const bw = 2 + rnd(n) * 3.4;
          const bh = Math.min(tall - 2, 17 + rnd(n + 0.5) * 12);
          const z = 5 + rnd(n + 0.7) * 5;
          const col = PAPERS[Math.floor(rnd(n + 0.2) * PAPERS.length)];
          const at = x;
          far.push(Math.abs(at + bw / 2 - cam.vx));
          row.push(() => {
            box(at, at + bw, y0, y0 + bh, z, z + 17, col, col, "#f4eee2");
            // The cover you can see down the side is the same cloth in shadow.
            const side = cam.vx < at ? at : cam.vx > at + bw ? at + bw : null;
            if (side !== null) quad([P(side, y0, z), P(side, y0 + bh, z), P(side, y0 + bh, z + 17), P(side, y0, z + 17)], "rgba(24,18,14,.42)");
            const [ax, ay] = P(at + bw * 0.25, y0 + bh * 0.8, z);
            const [bx, by2] = P(at + bw * 0.75, y0 + bh * 0.68, z);
            c.fillStyle = "rgba(255,255,255,.45)";
            c.fillRect(ax, ay, bx - ax, by2 - ay);
          });
          x += bw + 0.25;
        }
        // Farthest from the eye first, so each one hides the next one's side.
        row.map((_, i) => i).sort((a, b) => far[b] - far[a]).forEach((i) => row[i]());
      };
      if (kind === 0) books(x1 - 2);
      else if (kind === 1) books(x0 + room * 0.62);
      else if (kind === 2) {
        books(x0 + room * 0.45);
        const mid = x0 + room * 0.74;
        const [px, py] = P(mid, y0, 12);
        const k = cam.k * 0.96;
        c.fillStyle = "#f3efe6";
        c.beginPath();
        c.moveTo(px - 5 * k, py - 11 * k);
        c.lineTo(px + 5 * k, py - 11 * k);
        c.lineTo(px + 3.8 * k, py);
        c.lineTo(px - 3.8 * k, py);
        c.fill();
        for (let i = 0; i < 9; i++) {
          const a = -Math.PI / 2 + (i - 4) * 0.33;
          const len = Math.min(tall - 14, 13 + rnd(id + i) * 6) * k;
          c.fillStyle = i % 2 ? "#3f7a4d" : "#2d5f3c";
          c.beginPath();
          c.ellipse(px + Math.cos(a) * len * 0.55, py - 11 * k + Math.sin(a) * len * 0.55, len * 0.5, 2.2 * k, a, 0, 7);
          c.fill();
        }
      } else if (kind === 3) {
        for (let i = 0; i < 3; i++) box(x0 + 4, x0 + Math.min(room - 6, 27) - i * 2, y0 + i * 4, y0 + i * 4 + 3.7, 4 + i, 24, PAPERS[Math.floor(rnd(id + i * 3) * 10)], "#5c4a3a", "#efe6d2");
        const [px, py] = P(x0 + room * 0.78, y0, 12);
        const k = cam.k;
        c.fillStyle = PAPERS[Math.floor(rnd(id + 9) * 6)];
        c.beginPath();
        c.moveTo(px - 2 * k, py - 19 * k);
        c.bezierCurveTo(px - 2 * k, py - 13 * k, px - 7 * k, py - 11 * k, px - 5 * k, py);
        c.lineTo(px + 5 * k, py);
        c.bezierCurveTo(px + 7 * k, py - 11 * k, px + 2 * k, py - 13 * k, px + 2 * k, py - 19 * k);
        c.fill();
      } else if (kind === 4) box(x0 + 3, x1 - 3, y0, y0 + Math.min(tall - 4, 22), 3, 26, "#d9cdb8", "#a3957d", "#efe6d2");
      else {
        const [px, py] = P(x0 + room / 2, y0, 14);
        const k = cam.k;
        const g = c.createRadialGradient(px, py - 13 * k, 0, px, py - 13 * k, 34 * k);
        g.addColorStop(0, `rgba(255,226,160,${0.75 * glow})`);
        g.addColorStop(1, "rgba(255,200,120,0)");
        c.fillStyle = g;
        c.save();
        c.beginPath();
        const [ax, ay] = P(x0, y1, 0);
        const [bx, by2] = P(x1, y0, 0);
        c.rect(ax, ay, bx - ax, by2 - ay);
        c.clip();
        c.fillRect(px - 60 * k, py - 60 * k, 120 * k, 120 * k);
        c.restore();
        c.fillStyle = "#2a2622";
        c.fillRect(px - 0.7 * k, py - 9 * k, 1.4 * k, 9 * k);
        c.fillRect(px - 5 * k, py - 1.2 * k, 10 * k, 1.2 * k);
        c.fillStyle = "#fff0c9";
        c.beginPath();
        c.arc(px, py - 14 * k, 6.4 * k, 0, 7);
        c.fill();
      }
    }
  }
  // Board edges, nearest to you.
  const edge = (x0: number, x1: number, y0: number, y1: number, col: string) => quad([P(x0, y0, 0), P(x1, y0, 0), P(x1, y1, 0), P(x0, y1, 0)], col);
  for (let r = 0; r <= p.rows; r++) edge(L - T / 2, L + w + T / 2, r * p.gap - T / 2, r * p.gap + T / 2, "#dfb27c");
  for (let b = 0; b <= p.bays; b++) edge(L + b * p.bay - T / 2, L + b * p.bay + T / 2, 0, h, "#d2a26a");
  if (cam.vy > h) quad([P(L, h, 0), P(L + w, h, 0), P(L + w, h, DEPTH), P(L, h, DEPTH)], "#e9c492");
  const out = L + w + T / 2;
  if (cam.vx > out) quad([P(out, 0, 0), P(out, h, 0), P(out, h, DEPTH), P(out, 0, DEPTH)], "#9a6a3f");

  // The cat, who came with the house and shows you the scale.
  const seat = P(L + Math.min(w - 16, w * 0.24 + 8), h + T / 2, 12);
  const k = cam.k;
  c.save();
  c.translate(seat[0], seat[1]);
  c.scale(k, k);
  c.fillStyle = "#23262c";
  c.beginPath();
  c.moveTo(-9, 0);
  c.bezierCurveTo(-12, -14, -5, -20, -3, -24);
  c.lineTo(-4.5, -32);
  c.lineTo(-0.5, -29.4);
  c.lineTo(3.2, -29.4);
  c.lineTo(7, -32);
  c.lineTo(6.4, -24);
  c.bezierCurveTo(7, -18, 9, -10, 8, 0);
  c.closePath();
  c.fill();
  c.lineWidth = 3;
  c.lineCap = "round";
  c.strokeStyle = "#23262c";
  c.beginPath();
  c.moveTo(-8, -1.5);
  c.bezierCurveTo(-18, -2, -19, 5, -15, 13 + Math.sin(glow * 9) * 1.4);
  c.stroke();
  c.fillStyle = "#f0c14a";
  c.fillRect(-0.6, -26.4, 1.5, 1.5);
  c.fillRect(3.4, -26.4, 1.5, 1.5);
  c.restore();
}
