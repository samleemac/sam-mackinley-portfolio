import { seeded } from "../transitions/motion";

// A poster for a sardine cook-out, cut into three stencils the way a printer
// would: light ink first, and everything else made out of the overlaps.

export const ART = { w: 1000, h: 1250 };
const TAU = Math.PI * 2;

/** One sardine, nose at 0,0, tail off to the right; a lemon; a leaf. */
const D = {
  body: "M0 6C58-52 196-104 372-70C446-56 500-34 546-22C586-52 616-84 652-96C640-52 636-18 640 4C642 34 654 70 676 108C628 92 592 62 552 28C486 58 372 102 238 92C124 84 44 52 0 6Z",
  back: "M0 6C58-52 196-104 372-70C446-56 500-34 546-22C586-52 616-84 652-96C640-52 636-18 640 4L552 4C430-8 250-18 150-4C96 4 40 8 0 6Z",
  fins: "M268-88C300-140 352-150 398-140C380-116 372-94 372-72ZM214 88C236 128 280 146 322 146C304 122 300 104 304 90ZM430 74C446 100 470 112 496 114C486 94 488 78 494 58Z",
  lemon: "M-118 0C-112-22-98-30-86-40C-58-84 58-84 86-40C96-32 108-26 116-10C122 0 118 12 108 18C98 28 92 34 84 42C56 84-58 84-86 40C-98 30-112 22-118 0Z",
  leaf: "M0 0C30-46 96-62 150-40C124 10 60 34 0 0Z",
};
// Cut when they're first needed: there are no paths to be had on the server.
let cut: Record<keyof typeof D, Path2D> | null = null;
const shapes = () => (cut ??= { body: new Path2D(D.body), back: new Path2D(D.back), fins: new Path2D(D.fins), lemon: new Path2D(D.lemon), leaf: new Path2D(D.leaf) });
const FISH = [
  { x: 150, y: 512, r: -0.2, k: 1.06 },
  { x: 196, y: 700, r: -0.13, k: 0.98 },
  { x: 108, y: 866, r: -0.06, k: 0.9 },
];
const LEMONS = [
  { x: 744, y: 958, r: 0.5, k: 1.08 },
  { x: 890, y: 850, r: -0.6, k: 0.84 },
];

const wave = (g: CanvasRenderingContext2D | Path2D, y: number, step: number, deep: number, off: number) => {
  g.moveTo(-20, y);
  for (let x = off - step; x < ART.w + step; x += step) g.quadraticCurveTo(x + step / 2, y - deep, x + step, y);
  g.lineTo(ART.w + 20, ART.h + 20);
  g.lineTo(-20, ART.h + 20);
  g.closePath();
};

const at = (g: CanvasRenderingContext2D, q: { x: number; y: number; r: number; k: number }, draw: () => void) => {
  g.save();
  g.translate(q.x, q.y);
  g.rotate(q.r);
  g.scale(q.k, q.k);
  draw();
  g.restore();
};

/** Dots that swell from nothing: how one ink makes a tint. */
function tint(g: CanvasRenderingContext2D, clip: Path2D, box: number[], size: number, turn: number, amount: (x: number, y: number) => number) {
  g.save();
  g.clip(clip);
  const [x0, y0, x1, y1] = box;
  const mid = [(x0 + x1) / 2, (y0 + y1) / 2];
  const far = Math.hypot(x1 - x0, y1 - y0) / 2;
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  g.beginPath();
  for (let a = -far; a < far; a += size)
    for (let b = -far; b < far; b += size) {
      const x = mid[0] + a * c - b * s;
      const y = mid[1] + a * s + b * c;
      const r = Math.sqrt(Math.max(0, Math.min(1, amount(x, y)))) * size * 0.68;
      if (r < 0.7) continue;
      g.moveTo(x + r, y);
      g.arc(x, y, r, 0, TAU);
    }
  g.fill();
  g.restore();
}

const words = (g: CanvasRenderingContext2D, font: string, dx: number, dy: number, stroke = false) => {
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  const put = (t: string, size: number, x: number, y: number, fit?: number) => {
    g.font = `400 ${size}px ${font}`;
    const k = fit ? fit / g.measureText(t).width : 1;
    g.save();
    g.translate(x + dx, y + dy);
    g.scale(k, 1);
    if (stroke) g.strokeText(t, 0, 0);
    else g.fillText(t, 0, 0);
    g.restore();
  };
  put("Sardiñada", 176, 62, 232, 872);
};

/** The three stencils, each drawn in solid black. */
const STENCILS: ((g: CanvasRenderingContext2D, font: string) => void)[] = [
  (g) => {
    g.beginPath();
    g.arc(560, 560, 372, 0, TAU);
    g.fill();
    LEMONS.forEach((q) => at(g, q, () => g.fill(shapes().lemon)));
    at(g, { x: 836, y: 1000, r: 0.15, k: 1 }, () => g.fill(shapes().leaf));
    at(g, { x: 640, y: 884, r: -2.6, k: 0.86 }, () => g.fill(shapes().leaf));
  },
  (g, font) => {
    words(g, font, 0, 0);
    // The low sun, in bands.
    g.save();
    g.beginPath();
    g.arc(560, 560, 372, 0, TAU);
    g.clip();
    for (let i = 0; i < 7; i++) g.fillRect(150, 604 + i * 50, 820, 8 + i * 6.4);
    g.restore();
    const sea = new Path2D();
    wave(sea, 992, 125, 46, 0);
    // Lemons keep the pink off them.
    g.fill(sea);
    g.globalCompositeOperation = "destination-out";
    LEMONS.forEach((q) => at(g, q, () => g.fill(shapes().lemon)));
    FISH.forEach((q) => at(g, { ...q, k: q.k * 1.0 }, () => g.fill(shapes().body)));
    g.globalCompositeOperation = "source-over";
    FISH.forEach((q) =>
      at(g, q, () => {
        g.fill(shapes().fins);
        tint(g, shapes().body, [0, 0, 640, 100], 15, 0.5, (x, y) => (y - 6) / 110);
        // A blush on the gill.
        g.beginPath();
        g.ellipse(112, 14, 20, 40, 0.2, 0, TAU);
        g.fill();
      }),
    );
    // A shadow under each lemon, which the yellow turns orange.
    LEMONS.forEach((q) => at(g, q, () => tint(g, shapes().lemon, [-120, -80, 120, 80], 13, 0.3, (x, y) => (x * 0.35 + y) / 110)));
  },
  (g, font) => {
    words(g, font, 9, 10);
    g.globalCompositeOperation = "destination-out";
    words(g, font, 0, 0);
    g.globalCompositeOperation = "source-over";
    FISH.forEach((q) =>
      at(g, q, () => {
        g.fill(shapes().back);
        g.lineWidth = 8;
        g.lineJoin = "round";
        g.stroke(shapes().body);
        g.stroke(shapes().fins);
        g.globalCompositeOperation = "destination-out";
        // Scales, gill and eye are left out of the stencil, so the paper shows.
        g.lineWidth = 4.6;
        g.beginPath();
        for (let x = 176; x < 520; x += 34)
          for (let k = 0; k < 2; k++) {
            const y = -46 + k * 30 + (x - 176) * 0.05;
            g.moveTo(x + k * 17, y - 13);
            g.quadraticCurveTo(x + 15 + k * 17, y, x + k * 17, y + 13);
          }
        g.stroke();
        g.lineWidth = 7;
        g.beginPath();
        g.moveTo(126, -58);
        g.quadraticCurveTo(162, 0, 126, 50);
        g.stroke();
        g.beginPath();
        g.arc(66, -14, 17, 0, TAU);
        g.fill();
        g.globalCompositeOperation = "source-over";
        g.beginPath();
        g.arc(64, -14, 8.5, 0, TAU);
        for (let x = 190; x < 500; x += 44) {
          g.moveTo(x + 7, 22);
          g.arc(x, 22 - (x - 190) * 0.03, 7, 0, TAU);
        }
        g.fill();
        g.lineWidth = 6;
        g.beginPath();
        g.moveTo(126, 50);
        g.quadraticCurveTo(142, 28, 142, 8);
        g.stroke();
      }),
    );
    g.lineWidth = 7;
    LEMONS.forEach((q) => at(g, q, () => g.stroke(shapes().lemon)));
    at(g, { x: 836, y: 1000, r: 0.15, k: 1 }, () => g.fill(shapes().leaf));
    at(g, { x: 640, y: 884, r: -2.6, k: 0.86 }, () => g.fill(shapes().leaf));
    const sea = new Path2D();
    wave(sea, 1084, 125, 46, 62);
    g.fill(sea);
    g.globalCompositeOperation = "destination-out";
    g.textAlign = "left";
    g.font = `400 54px ${font}`;
    g.fillText("23 June, at the harbour", 62, 1144);
    g.fillText("Bring bread", 62, 1210);
    g.globalCompositeOperation = "source-over";
  },
];

const blank = (k: number) => {
  const cv = document.createElement("canvas");
  cv.width = Math.round(ART.w * k);
  cv.height = Math.round(ART.h * k);
  return cv;
};

export type Stencils = { masks: HTMLCanvasElement[]; sketch: HTMLCanvasElement; k: number };

export function cutStencils(font: string, k: number): Stencils {
  const rnd = seeded(11);
  const masks = STENCILS.map((draw) => {
    const cv = blank(k);
    const g = cv.getContext("2d");
    if (!g) return cv;
    g.setTransform(k, 0, 0, k, 0, 0);
    draw(g, font);
    // Nothing prints perfectly: pinholes, and patches where the ink went on thin.
    g.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 900; i++) {
      g.globalAlpha = 0.25 + rnd() * 0.6;
      g.beginPath();
      g.arc(rnd() * ART.w, rnd() * ART.h, 0.6 + rnd() * rnd() * 2.6, 0, TAU);
      g.fill();
    }
    for (let i = 0; i < 60; i++) {
      g.globalAlpha = 0.05;
      g.beginPath();
      g.ellipse(rnd() * ART.w, rnd() * ART.h, 60 + rnd() * 180, 6 + rnd() * 30, rnd() * 0.3, 0, TAU);
      g.fill();
    }
    return cv;
  });
  const sketch = blank(k);
  const g = sketch.getContext("2d");
  if (g) {
    g.setTransform(k, 0, 0, k, 0, 0);
    g.lineJoin = g.lineCap = "round";
    for (const [o, a, w] of [[0, 0.62, 3.4], [2.4, 0.32, 2], [-2, 0.26, 1.6]]) {
      g.save();
      g.translate(o, -o * 0.7);
      g.rotate(o * 0.0007);
      g.strokeStyle = `rgba(58, 62, 70, ${a})`;
      g.lineWidth = w;
      words(g, font, 0, 0, true);
      g.beginPath();
      g.arc(560, 560, 372, 0.1, TAU + 0.16);
      g.stroke();
      FISH.forEach((q) => at(g, q, () => (g.stroke(shapes().body), g.stroke(shapes().fins))));
      LEMONS.forEach((q) => at(g, q, () => g.stroke(shapes().lemon)));
      const sea = new Path2D();
      wave(sea, 992, 125, 46, 0);
      g.stroke(sea);
      g.restore();
    }
  }
  return { masks, sketch, k };
}

/** A stencil filled with one ink. */
export function inked(mask: HTMLCanvasElement, colour: string) {
  const cv = document.createElement("canvas");
  cv.width = mask.width;
  cv.height = mask.height;
  const g = cv.getContext("2d");
  if (g) {
    g.drawImage(mask, 0, 0);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = colour;
    g.fillRect(0, 0, cv.width, cv.height);
  }
  return cv;
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** What you get where inks land on each other. */
export const overlap = (inks: string[]) => `rgb(${inks.map(rgb).reduce((a, b) => a.map((v, i) => (v * b[i]) / 255)).map(Math.round).join(" ")})`;
export const isDark = (hex: string) => {
  const [r, g, b] = rgb(hex);
  return r * 0.3 + g * 0.59 + b * 0.11 < 128;
};
