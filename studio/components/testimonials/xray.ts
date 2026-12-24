import { soft } from "./quad";

// X-rays of four animals and whatever they'd got inside them. White is what
// stops the rays: soft bodies are a faint cloud, bones brighter, metal solid.

export const FILM = { w: 960, h: 640 };
type G = CanvasRenderingContext2D;
type P = [number, number];

const ink = (g: G, a: number) => {
  g.strokeStyle = g.fillStyle = `rgb(255 255 255 / ${a})`;
};
const curve = (p: P[], t: number): P => {
  const v = Math.min(p.length - 1.0001, Math.max(0, t * (p.length - 1)));
  const i = Math.floor(v);
  const f = v - i;
  const k = (n: number) => p[Math.max(0, Math.min(p.length - 1, n))];
  const [a, b, c, d] = [k(i - 1), k(i), k(i + 1), k(i + 2)];
  const q = (n: 0 | 1) => 0.5 * (2 * b[n] + (c[n] - a[n]) * f + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * f * f + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * f * f * f);
  return [q(0), q(1)];
};
const trace = (g: G, p: P[], close = false) => {
  g.beginPath();
  const n = p.length * 10;
  for (let i = 0; i <= n; i++) {
    const [x, y] = curve(p, i / n);
    if (i) g.lineTo(x, y);
    else g.moveTo(x, y);
  }
  if (close) g.closePath();
};

/** A long bone: knuckles at the ends, and paler down the middle where the marrow is. */
function bone(g: G, a: P, b: P, w: number, k = 0.5) {
  const an = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const [nx, ny] = [-Math.sin(an) * w * 0.42, Math.cos(an) * w * 0.42];
  ink(g, k);
  g.lineCap = "round";
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(...a);
  g.lineTo(...b);
  g.stroke();
  for (const [x, y] of [a, b])
    for (const s of [-1, 1]) {
      g.beginPath();
      g.arc(x + nx * s, y + ny * s, w * 0.62, 0, 7);
      g.fill();
    }
  g.save();
  g.globalCompositeOperation = "destination-out";
  g.strokeStyle = "rgb(0 0 0 / 0.42)";
  g.lineWidth = w * 0.42;
  g.beginPath();
  g.moveTo(a[0] + (b[0] - a[0]) * 0.2, a[1] + (b[1] - a[1]) * 0.2);
  g.lineTo(a[0] + (b[0] - a[0]) * 0.8, a[1] + (b[1] - a[1]) * 0.8);
  g.stroke();
  g.restore();
}

/** Vertebrae along a line, each with a spike on its back. */
function spine(g: G, p: P[], n: number, from: number, to: number, spike = 1, k = 0.62) {
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const [x, y] = curve(p, t);
    const [x2, y2] = curve(p, Math.min(1, t + 0.01));
    const s = from + (to - from) * t;
    g.save();
    g.translate(x, y);
    g.rotate(Math.atan2(y2 - y, x2 - x));
    ink(g, k);
    g.beginPath();
    g.roundRect(-s * 0.4, -s * 0.36, s * 0.8, s * 0.72, s * 0.16);
    g.fill();
    ink(g, k * 0.55);
    g.beginPath();
    g.moveTo(-s * 0.2, -s * 0.3);
    g.lineTo(s * 0.34, -s * (0.55 + 0.75 * spike));
    g.lineTo(s * 0.3, -s * 0.3);
    g.fill();
    g.restore();
  }
}

/** Ribs off the spine, bowing down and back, far side fainter. */
function ribs(g: G, p: P[], t0: number, t1: number, n: number, long: number, way: number) {
  g.lineCap = "round";
  for (const far of [1, 0])
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      const [x, y] = curve(p, t0 + (t1 - t0) * u);
      const l = long * (0.62 + 0.42 * Math.sin((0.16 + u * 0.8) * Math.PI));
      const o = far * 13;
      ink(g, far ? 0.17 : 0.36);
      g.lineWidth = 6.4 - u * 1.8;
      g.beginPath();
      g.moveTo(x + o, y);
      g.bezierCurveTo(x + o + way * 26, y + l * 0.3, x + o + way * 42, y + l * 0.72, x + o + way * (6 - u * 6), y + l);
      g.stroke();
    }
}

function paw(g: G, x: number, y: number, way: number, k = 0.45) {
  ink(g, k);
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.roundRect(x + way * (2 + i * 11) - 5, y - 4 + i * 1.6, 10, 7, 3);
    g.fill();
  }
}

/** Dogs and cats are the same animal with the numbers changed. */
type Beast = {
  back: P[];
  belly: P[];
  tail: P[];
  neck: P[];
  head: P;
  skull: number;
  snout: number;
  jaw: number;
  fore: [P, P, P, P];
  hind: [P, P, P, P];
  rib: [number, number, number, number];
  way: number;
  thick: number;
};

function beast(g: G, b: Beast) {
  const [hx, hy] = b.head;
  // Fur and what's under it, hardly there.
  soft(g, 15, (q) => {
    ink(q, 0.2);
    trace(q, [...b.back, ...b.belly], true);
    q.fill();
    q.lineCap = q.lineJoin = "round";
    q.lineWidth = b.thick * 2.5;
    ink(q, 0.13);
    for (const l of [b.fore, b.hind]) {
      trace(q, l);
      q.stroke();
    }
    q.lineWidth = b.thick * 1.3;
    trace(q, b.tail);
    q.stroke();
    q.lineWidth = b.skull * 1.75;
    ink(q, 0.16);
    trace(q, b.neck);
    q.stroke();
    q.beginPath();
    q.ellipse(hx, hy, b.skull * 1.42, b.skull * 1.3, 0, 0, 7);
    q.fill();
    q.lineWidth = b.skull * 0.92;
    q.beginPath();
    q.moveTo(hx, hy + b.skull * 0.3);
    q.lineTo(hx + b.way * -1 * (b.skull + b.snout * 0.82), hy + b.skull * 0.58);
    q.stroke();
  });
  // Liver and lights.
  soft(g, 20, (q) => {
    const [cx, cy] = curve(b.belly, 0.42);
    ink(q, 0.13);
    q.beginPath();
    q.ellipse(cx, cy - 58, 92, 40, 0.1, 0, 7);
    q.fill();
  });
  soft(g, 1.1, (q) => {
    const w = b.thick * 0.36;
    // Far legs, then near ones.
    for (const [o, k] of [[22, 0.24], [0, 0.55]]) {
      for (const l of [b.fore, b.hind]) {
        const m = l.map(([x, y]): P => [x + o, y - o * 0.18]);
        bone(q, m[0], m[1], w * 1.2, k);
        bone(q, m[1], m[2], w * 0.82, k);
        bone(q, [m[1][0] + 6, m[1][1]], [m[2][0] + 5, m[2][1]], w * 0.42, k * 0.8);
        bone(q, m[2], m[3], w * 0.7, k);
        paw(q, m[3][0], m[3][1] + 5, -b.way, k);
      }
    }
    ribs(q, b.back, b.rib[0], b.rib[1], b.rib[2], b.rib[3], b.way);
    // Shoulder blade and hips.
    ink(q, 0.3);
    q.beginPath();
    q.moveTo(b.fore[0][0], b.fore[0][1]);
    q.lineTo(b.fore[0][0] + b.way * 46, b.fore[0][1] - 84);
    q.lineTo(b.fore[0][0] + b.way * 82, b.fore[0][1] - 62);
    q.closePath();
    q.fill();
    ink(q, 0.44);
    q.beginPath();
    q.ellipse(b.hind[0][0] - b.way * 12, b.hind[0][1] - 24, 50, 17, b.way * 0.62, 0, 7);
    q.fill();
    spine(q, b.neck, 7, 25, 22, 0.35);
    spine(q, b.back, 21, 24, 25, 0.9);
    spine(q, b.tail, 17, 16, 5, 0, 0.5);

    // Skull.
    const s = b.skull;
    const d = -b.way;
    ink(q, 0.36);
    q.beginPath();
    q.ellipse(hx, hy, s, s * 0.86, 0, 0, 7);
    q.fill();
    q.beginPath();
    q.moveTo(hx + d * s * 0.5, hy - s * 0.66);
    q.quadraticCurveTo(hx + d * (s + b.snout * 0.3), hy - s * 0.24, hx + d * (s + b.snout), hy + s * 0.16);
    q.lineTo(hx + d * (s + b.snout), hy + s * 0.44);
    q.lineTo(hx + d * s * 0.2, hy + s * 0.68);
    q.closePath();
    q.fill();
    ink(q, 0.6);
    q.lineWidth = 4;
    q.beginPath();
    q.ellipse(hx, hy, s * 0.97, s * 0.83, 0, 0, 7);
    q.stroke();
    q.lineWidth = 11;
    q.lineCap = "round";
    ink(q, 0.5);
    q.beginPath();
    q.moveTo(hx + d * s * 0.16, hy + s * 0.62);
    q.quadraticCurveTo(hx + d * s * 0.42, hy + s * (0.92 + b.jaw), hx + d * (s + b.snout * 0.92), hy + s * (0.62 + b.jaw));
    q.stroke();
    for (let i = 0; i < 6; i++) {
      const x = hx + d * (s * 0.95 + b.snout * (i / 6.4));
      const big = i === 5 ? 1.9 : 1;
      ink(q, 0.85);
      q.beginPath();
      q.moveTo(x - 4, hy + s * 0.44);
      q.lineTo(x + 4, hy + s * 0.44);
      q.lineTo(x, hy + s * 0.44 + 8 * big);
      q.fill();
    }
    q.save();
    q.globalCompositeOperation = "destination-out";
    q.fillStyle = "rgb(0 0 0 / 0.72)";
    q.beginPath();
    q.ellipse(hx + d * s * 0.72, hy - s * 0.04, s * 0.27, s * 0.3, 0, 0, 7);
    q.fill();
    q.restore();
  });
}

function dachshund(g: G) {
  beast(g, {
    way: 1, thick: 36, skull: 46, snout: 74, jaw: 0.08, head: [170, 214],
    neck: [[204, 236], [236, 268], [276, 288]],
    back: [[276, 284], [420, 276], [580, 286], [742, 300]],
    belly: [[784, 372], [640, 424], [480, 446], [330, 440], [246, 374]],
    tail: [[752, 300], [820, 268], [880, 214], [916, 158]],
    fore: [[306, 392], [330, 440], [312, 486], [302, 508]],
    hind: [[734, 348], [702, 424], [742, 474], [728, 508]],
    rib: [0.05, 0.6, 13, 142],
  });
  // One of the good spoons.
  soft(g, 0.9, (q) => {
    q.save();
    q.translate(388, 392);
    q.rotate(-0.05);
    ink(q, 1);
    q.beginPath();
    q.ellipse(0, 0, 42, 25, 0, 0, 7);
    q.fill();
    q.beginPath();
    q.moveTo(36, -9);
    q.bezierCurveTo(70, -5, 110, -4, 238, -8);
    q.bezierCurveTo(268, -10, 270, 12, 238, 10);
    q.bezierCurveTo(110, 5, 70, 6, 36, 9);
    q.fill();
    q.globalCompositeOperation = "destination-out";
    q.fillStyle = "rgb(0 0 0 / 0.16)";
    q.beginPath();
    q.ellipse(-3, 2, 30, 16, 0, 0, 7);
    q.fill();
    q.restore();
  });
}

function cat(g: G) {
  beast(g, {
    way: -1, thick: 34, skull: 52, snout: 20, jaw: 0.02, head: [748, 190],
    neck: [[712, 226], [676, 252], [632, 262]],
    back: [[632, 258], [540, 226], [420, 220], [306, 262]],
    belly: [[262, 350], [360, 420], [480, 432], [600, 414], [682, 340]],
    tail: [[298, 268], [214, 262], [160, 190], [196, 96]],
    fore: [[620, 366], [596, 440], [614, 520], [626, 560]],
    hind: [[318, 336], [366, 424], [312, 506], [338, 560]],
    rib: [0.06, 0.62, 12, 150],
  });
  // Ears, so nobody's in any doubt.
  soft(g, 7, (q) => {
    ink(q, 0.3);
    for (const x of [716, 768]) {
      q.beginPath();
      q.moveTo(x - 24, 156);
      q.lineTo(x + 2, 88);
      q.lineTo(x + 28, 152);
      q.fill();
    }
  });
  // Fourteen of them.
  soft(g, 0.9, (q) => {
    const at: [number, number, number, number][] = [
      [452, 352, 25, 0.2], [488, 340, 23, 1.1], [474, 372, 26, 2.1], [514, 362, 24, 0.7], [440, 378, 21, 1.6], [500, 388, 25, 2.7], [534, 342, 20, 0.1],
      [462, 332, 19, 2.3], [528, 384, 22, 1.3], [422, 356, 20, 0.5], [482, 356, 28, 0.9], [548, 366, 19, 2.9], [446, 400, 20, 2.2], [512, 330, 22, 1.9],
    ];
    for (const [x, y, r, a] of at) {
      ink(q, 0.72);
      q.lineWidth = 5;
      q.beginPath();
      q.ellipse(x, y, r, r * 0.66, a, 0, 7);
      q.stroke();
      ink(q, 1);
      q.save();
      q.translate(x + Math.cos(a) * r, y + Math.sin(a) * r);
      q.rotate(a + 1.57);
      q.fillRect(-6, -3.4, 12, 6.8);
      q.restore();
    }
  });
}

function goose(g: G) {
  const neck: P[] = [[250, 128], [306, 118], [342, 166], [334, 244], [300, 318], [330, 384], [408, 400]];
  const back: P[] = [[408, 392], [520, 356], [640, 368], [748, 412]];
  soft(g, 16, (q) => {
    ink(q, 0.22);
    trace(q, [[392, 372], [520, 324], [660, 344], [842, 400], [760, 456], [640, 504], [500, 520], [386, 470], [372, 410]], true);
    q.fill();
    q.lineCap = "round";
    q.lineWidth = 58;
    ink(q, 0.16);
    trace(q, neck);
    q.stroke();
    q.beginPath();
    q.ellipse(236, 126, 48, 38, 0, 0, 7);
    q.fill();
  });
  soft(g, 1.1, (q) => {
    spine(q, neck, 17, 16, 20, 0.12, 0.56);
    spine(q, back, 12, 20, 14, 0.3);
    ribs(q, back, 0.05, 0.62, 8, 122, 1);
    // Keel, wing, wishbone.
    ink(q, 0.34);
    q.beginPath();
    q.moveTo(404, 470);
    q.quadraticCurveTo(490, 556, 640, 494);
    q.quadraticCurveTo(520, 500, 404, 470);
    q.fill();
    bone(q, [430, 414], [560, 440], 12, 0.5);
    bone(q, [560, 440], [690, 402], 9, 0.5);
    bone(q, [562, 448], [688, 412], 6, 0.42);
    bone(q, [692, 404], [786, 424], 7, 0.46);
    ink(q, 0.18);
    q.lineWidth = 3;
    for (let i = 0; i < 9; i++) {
      q.beginPath();
      q.moveTo(604 + i * 20, 428 + Math.abs(i - 4) * -1.5);
      q.lineTo(700 + i * 19, 474 - i * 5);
      q.stroke();
    }
    // Legs, and feet like paddles.
    for (const [o, k] of [[34, 0.24], [0, 0.52]]) {
      bone(q, [560 + o, 470], [600 + o, 520], 12, k);
      bone(q, [600 + o, 520], [572 + o, 584], 9, k);
      ink(q, k * 0.9);
      q.lineWidth = 6;
      for (const [x, y] of [[504, 602], [520, 610], [540, 613]]) {
        q.beginPath();
        q.moveTo(572 + o, 586);
        q.lineTo(x + o, y);
        q.stroke();
      }
    }
    ink(q, 0.44);
    q.beginPath();
    q.ellipse(240, 122, 34, 27, 0, 0, 7);
    q.fill();
    ink(q, 0.62);
    q.lineWidth = 4;
    q.stroke();
    q.beginPath();
    q.moveTo(212, 106);
    q.quadraticCurveTo(160, 118, 118, 140);
    q.lineTo(122, 148);
    q.quadraticCurveTo(172, 142, 214, 140);
    q.fill();
    q.beginPath();
    q.moveTo(218, 146);
    q.quadraticCurveTo(170, 152, 126, 156);
    q.lineTo(130, 162);
    q.quadraticCurveTo(180, 164, 226, 152);
    q.fill();
    q.save();
    q.globalCompositeOperation = "destination-out";
    q.fillStyle = "rgb(0 0 0 / 0.7)";
    q.beginPath();
    q.arc(232, 118, 9, 0, 7);
    q.fill();
    q.restore();
  });
  // The front door key, sideways on, halfway down.
  soft(g, 0.8, (q) => {
    q.save();
    q.translate(337, 206);
    q.rotate(1.66);
    ink(q, 1);
    q.beginPath();
    q.ellipse(-46, 0, 23, 21, 0, 0, 7);
    q.fill();
    q.fillRect(-26, -5.5, 96, 11);
    for (const [x, h] of [[34, 13], [48, 18], [62, 11]]) q.fillRect(x, 4, 8, h);
    q.globalCompositeOperation = "destination-out";
    q.fillStyle = "#000";
    q.beginPath();
    q.arc(-52, 0, 8, 0, 7);
    q.fill();
    q.restore();
  });
}

function tortoise(g: G) {
  const dome: P[] = [[232, 424], [262, 296], [366, 204], [500, 178], [634, 206], [736, 300], [762, 424]];
  soft(g, 14, (q) => {
    ink(q, 0.3);
    trace(q, [...dome, [500, 470]], true);
    q.fill();
    ink(q, 0.18);
    for (const [x, y, w, h, a] of [[178, 372, 82, 46, -0.35], [318, 492, 50, 66, 0.2], [676, 494, 54, 62, -0.2], [802, 446, 44, 20, 0.2]]) {
      q.beginPath();
      q.ellipse(x, y, w, h, a, 0, 7);
      q.fill();
    }
  });
  soft(g, 1.1, (q) => {
    // The shell, edge on, and the plates it's made of.
    q.lineCap = q.lineJoin = "round";
    ink(q, 0.62);
    q.lineWidth = 15;
    trace(q, dome);
    q.stroke();
    q.lineWidth = 12;
    ink(q, 0.46);
    trace(q, [[232, 430], [360, 466], [500, 474], [640, 466], [762, 430]]);
    q.stroke();
    ink(q, 0.2);
    q.lineWidth = 5;
    for (const [x, t] of [[340, 0.24], [430, 0.4], [540, 0.58], [640, 0.74]]) {
      const [a, b] = curve(dome, t);
      q.beginPath();
      q.moveTo(a, b);
      q.quadraticCurveTo(x + (x - 500) * 0.14, 340, x, 462);
      q.stroke();
    }
    trace(q, [[262, 366], [380, 330], [500, 322], [620, 332], [740, 368]]);
    q.stroke();
    spine(q, [[330, 268], [420, 216], [500, 204], [580, 216], [690, 290]], 11, 22, 20, 0.1, 0.5);
    spine(q, [[330, 268], [286, 330], [250, 368], [214, 368]], 8, 17, 15, 0.1, 0.56);
    spine(q, [[690, 290], [752, 390], [830, 452]], 9, 14, 6, 0, 0.42);
    // Folded legs, in no hurry.
    for (const [a, b, c, d] of [[[352, 372], [300, 440], [336, 510], [312, 546]], [[640, 372], [706, 440], [664, 506], [690, 546]]] as [P, P, P, P][]) {
      bone(q, a, b, 17, 0.5);
      bone(q, b, c, 13, 0.5);
      bone(q, c, d, 10, 0.46);
      paw(q, d[0] - 12, d[1] + 8, 1, 0.5);
    }
    ink(q, 0.42);
    q.beginPath();
    q.ellipse(166, 358, 48, 32, -0.12, 0, 7);
    q.fill();
    ink(q, 0.62);
    q.lineWidth = 4;
    q.stroke();
    ink(q, 0.55);
    q.lineWidth = 7;
    q.beginPath();
    q.moveTo(194, 384);
    q.quadraticCurveTo(150, 400, 122, 376);
    q.stroke();
    q.save();
    q.globalCompositeOperation = "destination-out";
    q.fillStyle = "rgb(0 0 0 / 0.7)";
    q.beginPath();
    q.arc(148, 352, 10, 0, 7);
    q.fill();
    q.restore();
  });
}

const DRAW = [dachshund, cat, goose, tortoise];

/** One film: how much light gets through, as a grey picture. */
export function film(i: number, name: string, font: string, scale: number) {
  const c = document.createElement("canvas");
  c.width = Math.round(FILM.w * scale);
  c.height = Math.round(FILM.h * scale);
  const g = c.getContext("2d")!;
  g.fillStyle = "#050505";
  g.fillRect(0, 0, c.width, c.height);
  g.setTransform(scale, 0, 0, scale, 0, 0);
  DRAW[i](g);
  // What's always written on the corner of them.
  ink(g, 0.85);
  g.font = `700 19px ${font}`;
  g.fillText(name.toUpperCase(), 26, 612);
  g.font = `700 40px ${font}`;
  g.fillText("L", 902, 616);
  return c;
}
