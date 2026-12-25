// Chourizo. A dachshund from the side, drawn from his numbers: how far through
// a stride he is, how far his front end's down a hole, where he's looking.
// A unit is the length of his body; he faces right, and the ground is at y = 0.

type G = CanvasRenderingContext2D;
export type Pose = {
  /** Stride, in turns, and how much he means it. */
  gait: number;
  run: number;
  /** Nose down into a hole, 0 to 1, and the paws going. */
  dig: number;
  paws: number;
  head: number;
  ear: number;
  tail: number;
  /** Sitting, 0 to 1. */
  sit: number;
  blink: boolean;
  tongue: number;
};

const COAT = "#a4491f";
const DARK = "#7b3214";
const LIGHT = "#d07b3c";
const TAN = "#eaa968";

const leg = (g: G, x: number, y: number, a: number, len: number, col: string, foot: number, thick = 0.1) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.strokeStyle = col;
  g.lineCap = "round";
  g.lineWidth = thick;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(0, len);
  g.stroke();
  g.translate(0, len);
  g.rotate(-a + foot);
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(0.028, 0.012, 0.074, 0.044, 0, 0, 7);
  g.fill();
  g.restore();
};

export function dachshund(g: G, p: Pose) {
  g.save();
  const bob = Math.abs(Math.sin(p.gait * Math.PI * 2)) * 0.045 * p.run;
  // He tips from the back feet: down for digging, up for sitting.
  g.translate(-0.4, 0);
  g.rotate(p.dig * 0.66 - p.sit * 0.27);
  g.translate(0.4, -bob + p.sit * 0.12);
  const HIP = -0.24;
  const s = Math.sin(p.gait * Math.PI * 2);
  const c = Math.cos(p.gait * Math.PI * 2);
  const back = (o: number) => (o * 0.75 * p.run) - p.dig * 0.5 + p.sit * 1.2;
  const front = (o: number, k: number) => o * 0.8 * p.run - p.dig * (0.75 + Math.sin(p.paws + k) * 0.75) + p.sit * 0.3;
  // The far side.
  leg(g, -0.36, HIP + 0.02, back(-s), 0.19 - p.sit * 0.09, DARK, -p.dig * 0.6 + p.sit * 0.27);
  leg(g, 0.36, HIP + 0.03, front(c, 0), 0.18 + p.sit * 0.09, DARK, p.dig * 0.5 + p.sit * 0.27);
  // Tail, which has opinions.
  g.save();
  g.translate(-0.49, -0.35);
  g.rotate(-0.75 + p.tail + p.dig * 0.1 + p.sit * 0.5);
  g.fillStyle = COAT;
  g.beginPath();
  g.moveTo(0.05, -0.05);
  g.bezierCurveTo(-0.12, -0.06, -0.26, -0.07, -0.4, -0.15 - p.tail * 0.12);
  g.bezierCurveTo(-0.26, -0.01, -0.14, 0.03, 0.05, 0.06);
  g.fill();
  g.restore();
  // Body: deep in the chest, tucked at the waist, rather a lot of it.
  const body = g.createLinearGradient(0, -0.48, 0, -0.14);
  body.addColorStop(0, LIGHT);
  body.addColorStop(0.3, COAT);
  body.addColorStop(1, DARK);
  g.fillStyle = body;
  g.beginPath();
  g.moveTo(-0.5, -0.34);
  g.bezierCurveTo(-0.52, -0.47, -0.36, -0.47, -0.2, -0.445);
  g.bezierCurveTo(0, -0.42, 0.15, -0.43, 0.3, -0.48);
  g.bezierCurveTo(0.46, -0.54, 0.56, -0.42, 0.53, -0.29);
  g.bezierCurveTo(0.5, -0.13, 0.32, -0.1, 0.2, -0.14);
  g.bezierCurveTo(0.02, -0.19, -0.12, -0.2, -0.26, -0.17);
  g.bezierCurveTo(-0.42, -0.13, -0.5, -0.2, -0.5, -0.34);
  g.fill();
  // Near haunch.
  g.fillStyle = COAT;
  g.beginPath();
  g.ellipse(-0.36, -0.28, 0.135, 0.15, 0.2, 0, 7);
  g.fill();
  leg(g, -0.37, HIP + 0.03, back(s), 0.19 - p.sit * 0.09, COAT, -p.dig * 0.6 + p.sit * 0.27, 0.105);
  g.strokeStyle = "rgba(70,24,8,.28)";
  g.lineWidth = 0.012;
  g.lineCap = "round";
  g.beginPath();
  g.arc(-0.35, -0.28, 0.135, -1.9, 0.2);
  g.stroke();
  g.fillStyle = TAN;
  g.beginPath();
  g.ellipse(0.44, -0.24, 0.06, 0.1, -0.35, 0, 7);
  g.fill();
  leg(g, 0.33, HIP + 0.04, front(-c, 2.6), 0.18 + p.sit * 0.09, COAT, p.dig * 0.5 + p.sit * 0.27, 0.105);

  // Neck and head.
  g.save();
  g.translate(0.43, -0.42);
  g.rotate(p.head + p.sit * 0.22 + p.dig * 0.42);
  g.fillStyle = COAT;
  g.beginPath();
  g.moveTo(-0.13, 0.1);
  g.bezierCurveTo(-0.08, -0.06, -0.02, -0.18, 0.05, -0.24);
  g.lineTo(0.2, -0.1);
  g.bezierCurveTo(0.14, 0, 0.12, 0.1, 0.09, 0.2);
  g.fill();
  g.translate(0.1, -0.22);
  if (p.tongue > 0.02) {
    g.fillStyle = "#f2718a";
    g.save();
    g.translate(0.2, 0.075);
    g.rotate(0.9);
    g.beginPath();
    g.roundRect(0, -0.028, 0.13 * p.tongue, 0.056, 0.028);
    g.fill();
    g.restore();
    // Jaw.
    g.fillStyle = TAN;
    g.beginPath();
    g.moveTo(0, 0.06);
    g.quadraticCurveTo(0.12, 0.13 + p.tongue * 0.03, 0.28, 0.08 + p.tongue * 0.03);
    g.lineTo(0.26, 0.04);
    g.lineTo(0, 0.02);
    g.fill();
  }
  const head = g.createLinearGradient(0, -0.13, 0, 0.1);
  head.addColorStop(0, LIGHT);
  head.addColorStop(0.5, COAT);
  g.fillStyle = head;
  g.beginPath();
  g.moveTo(-0.12, 0.02);
  g.bezierCurveTo(-0.14, -0.13, 0.0, -0.17, 0.09, -0.11);
  g.bezierCurveTo(0.16, -0.065, 0.28, -0.05, 0.37, -0.03);
  g.bezierCurveTo(0.42, -0.015, 0.415, 0.05, 0.36, 0.06);
  g.bezierCurveTo(0.24, 0.085, 0.12, 0.105, 0, 0.1);
  g.bezierCurveTo(-0.07, 0.1, -0.11, 0.07, -0.12, 0.02);
  g.fill();
  g.fillStyle = TAN;
  g.beginPath();
  g.moveTo(0.4, 0.02);
  g.bezierCurveTo(0.41, 0.05, 0.38, 0.058, 0.36, 0.06);
  g.bezierCurveTo(0.24, 0.085, 0.14, 0.1, 0.05, 0.1);
  g.bezierCurveTo(0.12, 0.04, 0.28, 0.03, 0.4, 0.02);
  g.fill();
  g.fillStyle = "#1d0f0a";
  g.beginPath();
  g.ellipse(0.392, -0.012, 0.034, 0.028, 0.2, 0, 7);
  g.fill();
  g.fillStyle = "rgba(255,255,255,.6)";
  g.beginPath();
  g.ellipse(0.386, -0.024, 0.01, 0.006, 0, 0, 7);
  g.fill();
  // Eye, and the eyebrow that does most of the talking.
  g.fillStyle = TAN;
  g.beginPath();
  g.ellipse(0.1, -0.088, 0.026, 0.014, 0.4, 0, 7);
  g.fill();
  if (p.blink) {
    g.strokeStyle = "#1d0f0a";
    g.lineWidth = 0.014;
    g.beginPath();
    g.arc(0.105, -0.05, 0.022, 0.3, 2.8);
    g.stroke();
  } else {
    g.fillStyle = "#1d0f0a";
    g.beginPath();
    g.ellipse(0.106, -0.044, 0.024, 0.027, 0, 0, 7);
    g.fill();
    g.fillStyle = "#fff";
    g.beginPath();
    g.arc(0.114, -0.054, 0.0085, 0, 7);
    g.fill();
  }
  // Ear, on a hinge.
  g.save();
  g.translate(-0.035, -0.085);
  g.rotate(p.ear);
  g.fillStyle = DARK;
  g.beginPath();
  g.moveTo(-0.045, -0.01);
  g.bezierCurveTo(-0.13, 0.08, -0.13, 0.25, -0.02, 0.265);
  g.bezierCurveTo(0.08, 0.27, 0.085, 0.1, 0.045, 0.0);
  g.bezierCurveTo(0.02, -0.04, -0.02, -0.04, -0.045, -0.01);
  g.fill();
  g.restore();
  g.restore();
  // Collar.
  g.save();
  g.translate(0.43, -0.42);
  g.rotate(p.head * 0.6 + p.sit * 0.22 + p.dig * 0.3);
  g.strokeStyle = "#ffd23c";
  g.lineWidth = 0.042;
  g.lineCap = "butt";
  g.beginPath();
  g.moveTo(-0.065, -0.05);
  g.quadraticCurveTo(0.05, 0.05, 0.14, 0.03);
  g.stroke();
  g.fillStyle = "#fff3c4";
  g.beginPath();
  g.arc(0.115, 0.085, 0.034, 0, 7);
  g.fill();
  g.restore();
  g.restore();
}

/* ---------- What's down there ---------- */

export const FINDS: ((g: G) => void)[] = [
  // A shower head, still going.
  (g) => {
    g.strokeStyle = "#8fa6b5";
    g.lineWidth = 0.13;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(-0.42, 0.34);
    g.lineTo(0.06, -0.16);
    g.stroke();
    g.save();
    g.translate(0.16, -0.24);
    g.rotate(0.8);
    g.fillStyle = "#c9dae4";
    g.beginPath();
    g.moveTo(-0.12, -0.02);
    g.lineTo(0.12, -0.02);
    g.lineTo(0.3, 0.16);
    g.lineTo(-0.3, 0.16);
    g.fill();
    g.fillStyle = "#6d8796";
    g.beginPath();
    g.roundRect(-0.32, 0.14, 0.64, 0.09, 0.045);
    g.fill();
    g.fillStyle = "#3ab6f0";
    for (const [x, y] of [[-0.22, 0.34], [0, 0.31], [0.21, 0.36], [-0.11, 0.47], [0.11, 0.49]]) {
      g.beginPath();
      g.moveTo(x, y - 0.07);
      g.quadraticCurveTo(x + 0.06, y + 0.02, x, y + 0.045);
      g.quadraticCurveTo(x - 0.06, y + 0.02, x, y - 0.07);
      g.fill();
    }
    g.restore();
  },
  // A stick with marshmallows on, one of them forgotten about.
  (g) => {
    g.rotate(-0.55);
    g.strokeStyle = "#8a5a2c";
    g.lineWidth = 0.055;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(-0.58, 0.02);
    g.quadraticCurveTo(0, -0.03, 0.56, 0);
    g.stroke();
    for (const [x, a, b] of [[-0.02, "#fffaf0", "#f0d9b4"], [0.22, "#fdeacb", "#d99a4e"], [0.45, "#6b4025", "#2b170d"]] as const) {
      const f = g.createLinearGradient(0, -0.13, 0, 0.13);
      f.addColorStop(0, a);
      f.addColorStop(1, b);
      g.fillStyle = f;
      g.beginPath();
      g.roundRect(x - 0.1, -0.13, 0.2, 0.26, 0.07);
      g.fill();
    }
  },
  // A welly.
  (g) => {
    g.rotate(0.12);
    g.fillStyle = "#f7c21e";
    g.beginPath();
    g.moveTo(-0.24, -0.46);
    g.lineTo(0.1, -0.46);
    g.lineTo(0.09, 0.02);
    g.bezierCurveTo(0.16, 0.14, 0.46, 0.1, 0.48, 0.32);
    g.lineTo(-0.27, 0.32);
    g.bezierCurveTo(-0.24, 0.1, -0.22, -0.16, -0.24, -0.46);
    g.fill();
    g.fillStyle = "#c98a08";
    g.fillRect(-0.29, 0.3, 0.79, 0.08);
    g.fillRect(-0.27, -0.49, 0.4, 0.085);
    g.fillStyle = "rgba(255,255,255,.55)";
    g.beginPath();
    g.roundRect(-0.16, -0.35, 0.055, 0.42, 0.027);
    g.fill();
  },
  // A phone that's been here since 2003, and still has two bars.
  (g) => {
    g.rotate(-0.2);
    g.fillStyle = "#22334a";
    g.fillRect(0.1, -0.62, 0.075, 0.2);
    g.fillStyle = "#38557c";
    g.beginPath();
    g.roundRect(-0.23, -0.47, 0.46, 0.92, 0.11);
    g.fill();
    g.fillStyle = "#b9d989";
    g.beginPath();
    g.roundRect(-0.165, -0.37, 0.33, 0.29, 0.03);
    g.fill();
    g.fillStyle = "#2f4417";
    for (let i = 0; i < 4; i++) {
      g.globalAlpha = i ? 0.22 : 1;
      g.fillRect(-0.115 + i * 0.063, -0.16 - i * 0.045, 0.04, 0.04 + i * 0.045);
    }
    g.globalAlpha = 1;
    g.fillStyle = "#dfe8f2";
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      g.roundRect(-0.155 + (i % 3) * 0.112, 0.0 + Math.floor(i / 3) * 0.13, 0.086, 0.08, 0.03);
      g.fill();
    }
  },
  // His.
  (g) => {
    g.rotate(-0.45);
    g.fillStyle = "#fff4dc";
    g.beginPath();
    g.roundRect(-0.36, -0.085, 0.72, 0.17, 0.06);
    for (const [x, y] of [[-0.38, -0.11], [-0.38, 0.11], [0.38, -0.11], [0.38, 0.11]]) {
      g.moveTo(x + 0.13, y);
      g.arc(x, y, 0.13, 0, 7);
    }
    g.fill();
    g.fillStyle = "rgba(170,120,60,.3)";
    g.beginPath();
    g.roundRect(-0.3, 0.02, 0.6, 0.05, 0.025);
    g.fill();
  },
];
