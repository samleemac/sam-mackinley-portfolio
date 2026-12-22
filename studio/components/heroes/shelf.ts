// A made-to-measure bookcase, designed and drawn from two numbers. plan()
// decides how many bays and shelves it needs and what it costs; draw() is a
// small perspective camera, so the insides of the boxes turn as you move. The
// oak, the room and everything on the shelves are pictures made with Higgsfield.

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

/** Where each photographed thing sits on the sheet: x, y, width, height. */
const SHEET: Record<string, [number, number, number, number]> = { b0: [4, 4, 178, 211], b2: [451, 4, 143, 214], b3: [600, 4, 201, 204], b4: [807, 4, 262, 211], b5: [4, 224, 161, 211], b7: [371, 224, 218, 210], pothos: [595, 224, 257, 202], jar: [858, 224, 126, 168], lamp: [990, 224, 98, 209], stack: [4, 441, 204, 129], basket: [214, 441, 217, 153], bottle: [437, 441, 99, 196], fern: [542, 441, 210, 212], pale: [758, 441, 232, 136], cat: [4, 659, 164, 394] };
const ROWS = ["b0", "b2", "b3", "b4", "b5", "b7"];
/** Centimetres per pixel on the sheet: the books are 28 cm tall. */
const CM = 0.133;
/** Where the floor meets the skirting in the photo of the room. */
const SKIRT = 0.846;

export type Art = { oak: HTMLImageElement; things: HTMLImageElement; room: HTMLImageElement };
let art: Promise<Art> | null = null;
export function loadArt(): Promise<Art> {
  const one = (n: string) =>
    new Promise<HTMLImageElement>((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = no;
      i.src = `/studio/media/${n}.webp`;
    });
  art ??= Promise.all([one("sh-oak"), one("sh-things"), one("sh-room")]).then(([oak, things, room]) => ({ oak, things, room }));
  return art;
}

/** The room, with its skirting board stood exactly on the floor line. */
export function drawRoom(c: CanvasRenderingContext2D, { room }: Art, W: number, H: number, floor: number) {
  const iw = room.naturalWidth;
  const ih = room.naturalHeight;
  const k = Math.max(W / iw, floor / (SKIRT * ih));
  const x = Math.min(0, Math.max(W - iw * k, W * (W < H ? 0.62 : 0.74) - iw * k * 0.68));
  c.drawImage(room, 0, 0, iw, SKIRT * ih, x, floor - SKIRT * ih * k, iw * k, SKIRT * ih * k);
  c.drawImage(room, 0, SKIRT * ih, iw, ih * (1 - SKIRT), x, floor, iw * k, Math.max(H - floor, ih * (1 - SKIRT) * k));
  // Dimmer behind the words, so they read.
  const g = W < H ? c.createLinearGradient(0, 0, 0, H * 0.5) : c.createLinearGradient(0, 0, W * 0.5, 0);
  g.addColorStop(0, "rgba(20,24,19,.62)");
  g.addColorStop(W < H ? 0.6 : 0.65, "rgba(20,24,19,.4)");
  g.addColorStop(1, "rgba(20,24,19,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, W, floor);
}

const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};

type Cam = { cx: number; floor: number; k: number; vx: number; vy: number };

export function drawShelf(c: CanvasRenderingContext2D, a: Art, cam: Cam, w: number, h: number) {
  const p = plan(w, h);
  const D = 330;
  const T = 2.4;
  const L = -w / 2;
  const oak = c.createPattern(a.oak, "repeat");
  // World centimetres: x from the middle, y up from the floor, z into the wall.
  const P = (x: number, y: number, z: number): [number, number] => {
    const s = D / (D + z);
    return [cam.cx + (cam.vx + (x - cam.vx) * s) * cam.k, cam.floor - (cam.vy + (y - cam.vy) * s) * cam.k];
  };
  const path = (pts: [number, number][]) => {
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
  };
  /** One face of a board: real grain, running the right way, then its shade. */
  const board = (pts: [number, number][], up: boolean, seed: number, shade: string | CanvasGradient) => {
    path(pts);
    if (oak) {
      const s = (cam.k * 110) / a.oak.naturalWidth;
      oak.setTransform(new DOMMatrix().translate(pts[0][0], pts[0][1]).rotate(up ? 90 : 0).scale(s).translate(-rnd(seed) * 700, -rnd(seed + 0.5) * 300));
      c.fillStyle = oak;
      c.fill();
    }
    c.fillStyle = shade;
    c.fill();
  };
  /** A photographed thing stood on a shelf, with the dark where it touches. */
  const put = (name: string, x: number, y: number, z: number, most: number): number => {
    const [sx, sy, sw, sh] = SHEET[name];
    const fit = Math.min(1, most / (sh * CM));
    const s = (D / (D + z)) * cam.k * CM * fit;
    const [px, py] = P(x, y, z);
    c.fillStyle = "rgba(38,20,8,.38)";
    c.beginPath();
    c.ellipse(px + sw * s * 0.54, py, sw * s * (name === "pothos" ? 0.26 : 0.5), cam.k * 1.1, 0, 0, 7);
    c.fill();
    c.drawImage(a.things, sx, sy, sw, sh, px, py - sh * s + cam.k * 0.3, sw * s, sh * s);
    return sw * CM * fit;
  };

  // What it throws on the wall and the floor. The sun's on the left.
  c.save();
  c.filter = `blur(${Math.round(cam.k * 6)}px)`;
  c.fillStyle = "rgba(16,16,10,.5)";
  path([P(L + 6, 0, 30), P(L + w + 17, 0, 30), P(L + w + 17, h - 10, 30), P(L + 6, h - 10, 30)]);
  c.fill();
  c.fillStyle = "rgba(20,10,4,.6)";
  c.fillRect(P(L, 0, 0)[0], cam.floor - cam.k * 2, (w + 8) * cam.k, cam.k * 6);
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
      back.addColorStop(0, lamp ? "rgba(70,34,8,.42)" : "rgba(40,20,6,.72)");
      back.addColorStop(1, lamp ? "rgba(70,34,8,.12)" : "rgba(40,20,6,.4)");
      board([P(x0, y1, DEPTH), P(x1, y1, DEPTH), P(x1, y0, DEPTH), P(x0, y0, DEPTH)], false, id, back);
      if (cam.vx > x0) board([P(x0, y1, 0), P(x0, y1, DEPTH), P(x0, y0, DEPTH), P(x0, y0, 0)], true, id + 1, "rgba(40,20,6,.46)");
      if (cam.vx < x1) board([P(x1, y1, DEPTH), P(x1, y1, 0), P(x1, y0, 0), P(x1, y0, DEPTH)], true, id + 2, "rgba(40,20,6,.2)");
      if (cam.vy > y0) board([P(x0, y0, DEPTH), P(x1, y0, DEPTH), P(x1, y0, 0), P(x0, y0, 0)], false, id + 3, "rgba(60,30,8,.14)");
      if (cam.vy < y1) board([P(x0, y1, 0), P(x1, y1, 0), P(x1, y1, DEPTH), P(x0, y1, DEPTH)], false, id + 4, "rgba(30,14,4,.62)");

      // What lives in it. Seeded by the box, so it stays put as the sizes change.
      const room = x1 - x0 - 1;
      const tall = y1 - y0 - 1.5;
      const wide = (n: string) => SHEET[n][2] * CM * Math.min(1, tall / (SHEET[n][3] * CM));
      const books = (from: number, upto: number) => {
        let x = from;
        for (let i = 0; i < 5; i++) {
          const start = (r * 2 + b * 3 + i * 4 + Math.floor(rnd(id) * 2)) % ROWS.length;
          const next = ROWS.map((_, j) => ROWS[(start + j) % ROWS.length]).find((n) => x + wide(n) <= upto);
          if (!next) break;
          x += put(next, x, y0, 7 + (i % 2), tall) + 0.2;
        }
      };
      const at = x0 + 0.8;
      const right = (n: string) => x1 - 1.5 - wide(n);
      // Steps that never put the same arrangement next to itself.
      const kind = lamp ? 6 : [0, 2, 3, 0, 4, 1, 0, 5, 7, 0, 8][(r * 4 + b * 3 + 1) % 11];
      if (kind === 0) books(at, x1 - 0.5);
      else if (kind === 1) {
        books(at, right("fern") + 3);
        put("fern", right("fern"), y0, 5, tall);
      } else if (kind === 2) {
        books(at, right("pothos") + 6);
        put("pothos", right("pothos") + 1, y0, 4, Math.min(tall, 26));
      } else if (kind === 3) {
        put("stack", at + 3, y0, 6, tall);
        if (room > 46) put("jar", right("jar") - 3, y0, 8, Math.min(tall, 21));
      } else if (kind === 4) {
        put("basket", at + 2, y0, 5, tall);
        if (room > 48) put("bottle", right("bottle") - 4, y0, 8, Math.min(tall, 24));
      } else if (kind === 5) {
        put("pale", at + 2, y0, 6, tall);
        books(at + 32, x1 - 0.5);
      } else if (kind === 7) {
        put("jar", at + 3, y0, 8, Math.min(tall, 20));
        books(at + 22, x1 - 0.5);
      } else if (kind === 8) {
        books(at, x0 + room * 0.6);
        put("bottle", right("bottle") - 4, y0, 7, Math.min(tall, 23));
      } else {
        const x = x0 + room * 0.58;
        if (room > 50) put("pale", at + 1.5, y0, 7, tall);
        put("lamp", x, y0, 9, Math.min(tall, 26));
        const s = SHEET.lamp;
        const m = Math.min(1, Math.min(tall, 26) / (s[3] * CM)) * CM;
        const [gx, gy] = P(x + (s[2] * m) / 2, y0 + s[3] * m * 0.78, 9);
        const g = c.createRadialGradient(gx, gy, 0, gx, gy, cam.k * 40);
        g.addColorStop(0, "rgba(255,214,140,.85)");
        g.addColorStop(0.2, "rgba(255,190,100,.42)");
        g.addColorStop(1, "rgba(255,170,80,0)");
        c.save();
        c.beginPath();
        const [ax, ay] = P(x0, y1, 0);
        const [bx, by2] = P(x1, y0, 0);
        c.rect(ax, ay, bx - ax, by2 - ay);
        c.clip();
        c.globalCompositeOperation = "screen";
        c.fillStyle = g;
        c.fillRect(ax, ay, bx - ax, by2 - ay);
        c.restore();
      }
      // The shelf above keeps the top of the box dark.
      const [tx0, ty0] = P(x0, y1, 0);
      const [tx1] = P(x1, y1, 0);
      const lid = c.createLinearGradient(0, ty0, 0, ty0 + cam.k * 9);
      lid.addColorStop(0, "rgba(24,10,2,.42)");
      lid.addColorStop(1, "rgba(24,10,2,0)");
      c.fillStyle = lid;
      c.fillRect(tx0, ty0, tx1 - tx0, cam.k * 9);
    }
  }
  // Board edges, nearest to you.
  const edge = (x0: number, x1: number, y0: number, y1: number, up: boolean, seed: number, shade: string) => board([P(x0, y1, 0), P(x1, y1, 0), P(x1, y0, 0), P(x0, y0, 0)], up, seed, shade);
  for (let b = 0; b <= p.bays; b++) edge(L + b * p.bay - T / 2, L + b * p.bay + T / 2, 0, h, true, b + 50, "rgba(255,236,200,.1)");
  for (let r = 0; r <= p.rows; r++) {
    edge(L - T / 2, L + w + T / 2, r * p.gap - T / 2, r * p.gap + T / 2, false, r + 80, "rgba(255,240,210,.2)");
    const [ex, ey] = P(L - T / 2, r * p.gap - T / 2, 0);
    c.fillStyle = "rgba(30,14,4,.5)";
    c.fillRect(ex, ey - 1, (w + T) * cam.k, 1);
  }
  if (cam.vy > h) board([P(L, h, DEPTH), P(L + w, h, DEPTH), P(L + w, h, 0), P(L, h, 0)], false, 99, "rgba(255,240,210,.12)");
  const out = L + w + T / 2;
  if (cam.vx > out) board([P(out, h, 0), P(out, h, DEPTH), P(out, 0, DEPTH), P(out, 0, 0)], true, 98, "rgba(40,20,6,.4)");

  // The cat, who came with the house and shows you the scale. Its paws are
  // three quarters of the way down the picture; the tail hangs over the edge.
  const [sx, sy, sw, sh] = SHEET.cat;
  const s = (cam.k * 37) / (sh * 0.75);
  const [px, py] = P(L + Math.min(w - 22, w * 0.24), h + T / 2, 0);
  c.fillStyle = "rgba(20,10,4,.4)";
  c.beginPath();
  c.ellipse(px + sw * s * 0.6, py, sw * s * 0.46, cam.k * 1.2, 0, 0, 7);
  c.fill();
  c.drawImage(a.things, sx, sy, sw, sh, px, py - sh * 0.75 * s + cam.k * 0.8, sw * s, sh * s);
}
