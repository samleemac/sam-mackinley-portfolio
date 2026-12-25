import { sheet } from "../canvas2d";
import { seeded } from "../transitions/motion";

// A guesthouse in a snow globe. Everything's measured from the middle of the
// glass, whose edge is at 1.

type G = CanvasRenderingContext2D;

/** Top of the snow it stands on. */
export const land = (x: number) => 0.36 + 0.05 * Math.cos(x * 2.4 + 0.5) + x * x * 0.12;

const pine = (g: G, x: number, y: number, h: number, dark: string) => {
  g.fillStyle = "#2a1a14";
  g.fillRect(x - h * 0.03, y - h * 0.12, h * 0.06, h * 0.14);
  for (let i = 0; i < 4; i++) {
    const ty = y - h * (0.08 + i * 0.21);
    const w = h * (0.27 - i * 0.05);
    g.fillStyle = dark;
    g.beginPath();
    g.moveTo(x - w, ty);
    g.quadraticCurveTo(x, ty + h * 0.06, x + w, ty);
    g.lineTo(x, ty - h * 0.33);
    g.fill();
    g.fillStyle = "rgba(240,248,255,.92)";
    g.beginPath();
    g.moveTo(x - w * 0.98, ty - h * 0.004);
    g.quadraticCurveTo(x - w * 0.5, ty - h * 0.05, x - w * 0.18, ty - h * 0.03);
    g.quadraticCurveTo(x, ty - h * 0.09, x + w * 0.2, ty - h * 0.14);
    g.lineTo(x, ty - h * 0.33);
    g.fill();
  }
};

function scene(S: number, lit: boolean) {
  const { c, g } = sheet(S, S);
  g.scale(S / 2, S / 2);
  g.translate(1, 1);
  const r = seeded(6);
  const sky = g.createLinearGradient(0, -1, 0, 0.45);
  sky.addColorStop(0, "#0c1a46");
  sky.addColorStop(0.55, "#2d4a86");
  sky.addColorStop(1, "#9db4d6");
  g.fillStyle = sky;
  g.fillRect(-1, -1, 2, 2);
  for (let i = 0; i < 80; i++) {
    g.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.6})`;
    g.beginPath();
    g.arc(r() * 2 - 1, -1 + r() * 0.95, 0.002 + r() * 0.005, 0, 7);
    g.fill();
  }
  g.fillStyle = "#fff6d8";
  g.beginPath();
  g.arc(-0.42, -0.5, 0.115, 0, 7);
  g.fill();
  g.fillStyle = "rgba(255,246,216,.16)";
  g.beginPath();
  g.arc(-0.42, -0.5, 0.2, 0, 7);
  g.fill();
  // The Ancares, more or less.
  for (const [base, amp, col, f] of [[0.06, 0.34, "#6f8cbc", 3.1], [0.2, 0.24, "#4e6da2", 4.7]] as const) {
    const top = (x: number) => base - amp * Math.abs(Math.sin(x * f + base * 9)) * (0.7 + 0.3 * Math.sin(x * 9));
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(-1, 1);
    for (let x = -1; x <= 1.01; x += 0.02) g.lineTo(x, top(x));
    g.lineTo(1, 1);
    g.fill();
    g.fillStyle = "rgba(245,250,255,.85)";
    g.beginPath();
    for (let x = -1; x <= 1.01; x += 0.02) g[x === -1 ? "moveTo" : "lineTo"](x, top(x) - 0.002);
    for (let x = 1; x >= -1.01; x -= 0.02) g.lineTo(x, top(x) + 0.05 * Math.abs(Math.sin(x * f + base * 9)) + 0.02 * Math.sin(x * 47));
    g.fill();
  }
  for (const [x, h] of [[-0.86, 0.36], [-0.68, 0.46], [0.6, 0.44], [0.78, 0.36], [0.92, 0.42]]) pine(g, x, land(x) + 0.02, h, "#1d4a47");
  const snow = g.createLinearGradient(0, 0.3, 0, 1);
  snow.addColorStop(0, "#ffffff");
  snow.addColorStop(0.4, "#dfeaf8");
  snow.addColorStop(1, "#8fa8cf");
  g.fillStyle = snow;
  g.beginPath();
  g.moveTo(-1, 1);
  for (let x = -1; x <= 1.01; x += 0.02) g.lineTo(x, land(x));
  g.lineTo(1, 1);
  g.fill();
  // The house.
  g.save();
  g.translate(-0.02, land(0) + 0.03);
  const wall = g.createLinearGradient(-0.35, 0, 0.35, 0);
  wall.addColorStop(0, "#c9b79a");
  wall.addColorStop(1, "#8d7c68");
  g.fillStyle = wall;
  g.fillRect(-0.34, -0.3, 0.68, 0.31);
  // Stone, laid by somebody patient.
  for (let y = 0; y < 7; y++)
    for (let i = 0; i < 12; i++) {
      g.fillStyle = `rgba(${r() < 0.5 ? "70,55,40" : "245,232,205"},${0.06 + r() * 0.16})`;
      g.beginPath();
      g.roundRect(-0.34 + i * 0.058 - (y % 2) * 0.026, -0.298 + y * 0.044, 0.052, 0.038, 0.008);
      g.fill();
    }
  g.fillStyle = "#4a3d38";
  g.fillRect(0.14, -0.62, 0.09, 0.2);
  g.fillStyle = "#fff";
  g.beginPath();
  g.roundRect(0.125, -0.645, 0.12, 0.035, 0.016);
  g.fill();
  g.fillStyle = "#3c2f34";
  g.beginPath();
  g.moveTo(-0.42, -0.27);
  g.lineTo(-0.26, -0.52);
  g.lineTo(0.27, -0.52);
  g.lineTo(0.42, -0.27);
  g.fill();
  g.fillStyle = "#f6faff";
  g.beginPath();
  g.moveTo(-0.44, -0.275);
  g.lineTo(-0.272, -0.545);
  g.quadraticCurveTo(0, -0.568, 0.282, -0.545);
  g.lineTo(0.44, -0.275);
  g.quadraticCurveTo(0.38, -0.315, 0.32, -0.29);
  g.quadraticCurveTo(0.22, -0.35, 0.1, -0.3);
  g.quadraticCurveTo(-0.03, -0.35, -0.16, -0.295);
  g.quadraticCurveTo(-0.3, -0.34, -0.44, -0.275);
  g.fill();
  const light = lit ? "#ffcf6a" : "#33415f";
  for (const x of [-0.25, -0.095, 0.165]) {
    if (lit) {
      const f = g.createRadialGradient(x + 0.042, -0.18, 0, x + 0.042, -0.18, 0.17);
      f.addColorStop(0, "rgba(255,196,90,.7)");
      f.addColorStop(1, "rgba(255,180,70,0)");
      g.fillStyle = f;
      g.fillRect(x - 0.14, -0.36, 0.36, 0.36);
    }
    g.fillStyle = "#f3ead8";
    g.fillRect(x - 0.01, -0.24, 0.105, 0.125);
    g.fillStyle = light;
    g.fillRect(x, -0.23, 0.085, 0.105);
    g.fillStyle = "#f3ead8";
    g.fillRect(x + 0.037, -0.23, 0.01, 0.105);
    g.fillRect(x, -0.183, 0.085, 0.01);
  }
  g.fillStyle = "#8f1f2c";
  g.beginPath();
  g.roundRect(0.035, -0.19, 0.09, 0.2, [0.045, 0.045, 0, 0]);
  g.fill();
  g.strokeStyle = "#2f7a4a";
  g.lineWidth = 0.014;
  g.beginPath();
  g.arc(0.08, -0.12, 0.022, 0, 7);
  g.stroke();
  if (lit) {
    // Light, lying on the snow.
    g.fillStyle = "rgba(255,200,100,.28)";
    for (const x of [-0.21, -0.055, 0.205]) {
      g.beginPath();
      g.moveTo(x - 0.045, 0.02);
      g.lineTo(x + 0.045, 0.02);
      g.lineTo(x + 0.1, 0.2);
      g.lineTo(x - 0.12, 0.2);
      g.fill();
    }
  }
  g.restore();
  for (const [x, h] of [[-0.56, 0.6], [0.52, 0.52]]) pine(g, x, land(x) + 0.12, h, "#174038");
  return c;
}

/** The scene through a ball of water: big in the middle, squashed at the edge. */
export function bent(R: number, lit: boolean) {
  const S = Math.min(760, Math.round(R * 2));
  const src = scene(S, lit).getContext("2d")!.getImageData(0, 0, S, S).data;
  const { c, g } = sheet(S, S);
  const im = g.createImageData(S, S);
  const D = new Uint32Array(im.data.buffer);
  const from = new Uint32Array(src.buffer);
  const h = S / 2;
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const u = (x + 0.5) / h - 1;
      const v = (y + 0.5) / h - 1;
      const r2 = u * u + v * v;
      if (r2 > 1) continue;
      const m = 0.8 + 0.2 * r2 * r2;
      D[y * S + x] = from[Math.min(S - 1, ((v * m + 1) * h) | 0) * S + Math.min(S - 1, ((u * m + 1) * h) | 0)];
    }
  g.putImageData(im, 0, 0);
  // Round it off.
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "destination-in";
  g.beginPath();
  g.arc(h, h, h - 0.8, 0, 7);
  g.fill();
  return c;
}

/** Everything in front of the snow. */
export function glass(g: G) {
  const f = g.createRadialGradient(-0.14, -0.18, 0.55, 0, 0, 1);
  f.addColorStop(0, "rgba(255,255,255,0)");
  f.addColorStop(0.72, "rgba(180,210,255,.1)");
  f.addColorStop(0.93, "rgba(20,20,70,.42)");
  f.addColorStop(1, "rgba(225,235,255,.75)");
  g.fillStyle = f;
  g.beginPath();
  g.arc(0, 0, 1, 0, 7);
  g.fill();
  // Two windows' worth of daylight.
  g.save();
  g.beginPath();
  g.arc(0, 0, 0.97, 0, 7);
  g.clip();
  const w = g.createLinearGradient(-0.75, -0.8, -0.3, -0.2);
  w.addColorStop(0, "rgba(255,255,255,.88)");
  w.addColorStop(1, "rgba(255,255,255,.08)");
  g.fillStyle = w;
  g.beginPath();
  g.moveTo(-0.76, -0.34);
  g.quadraticCurveTo(-0.72, -0.66, -0.42, -0.8);
  g.lineTo(-0.34, -0.66);
  g.quadraticCurveTo(-0.58, -0.54, -0.63, -0.28);
  g.fill();
  g.beginPath();
  g.moveTo(-0.36, -0.825);
  g.quadraticCurveTo(-0.22, -0.88, -0.1, -0.89);
  g.lineTo(-0.09, -0.75);
  g.quadraticCurveTo(-0.18, -0.745, -0.285, -0.69);
  g.fill();
  g.strokeStyle = "rgba(255,255,255,.35)";
  g.lineWidth = 0.035;
  g.lineCap = "round";
  g.beginPath();
  g.arc(0, 0, 0.87, 0.5, 1.25);
  g.stroke();
  g.restore();
}

export function under(g: G) {
  const sh = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  sh.addColorStop(0, "rgba(20,0,8,.62)");
  sh.addColorStop(1, "rgba(20,0,8,0)");
  g.save();
  g.translate(0.05, 1.34);
  g.scale(1.25, 0.16);
  g.fillStyle = sh;
  g.fillRect(-1, -1, 2, 2);
  g.restore();
}

/** The wood goes on last: the glass sits down inside it. */
export function stand(g: G, name: string, font: string) {
  const wood = g.createLinearGradient(-0.85, 0, 0.85, 0);
  for (const [o, c] of [[0, "#2b120c"], [0.2, "#7a3d22"], [0.38, "#a35a33"], [0.7, "#5d2a18"], [1, "#260e09"]] as const) wood.addColorStop(o, c);
  g.fillStyle = wood;
  g.beginPath();
  g.moveTo(-0.67, 0.77);
  g.quadraticCurveTo(0, 0.94, 0.67, 0.77);
  g.quadraticCurveTo(0.7, 1.0, 0.8, 1.14);
  g.lineTo(-0.8, 1.14);
  g.quadraticCurveTo(-0.7, 1.0, -0.67, 0.77);
  g.fill();
  g.strokeStyle = "rgba(255,205,150,.5)";
  g.lineWidth = 0.014;
  g.beginPath();
  g.moveTo(-0.665, 0.777);
  g.quadraticCurveTo(0, 0.947, 0.665, 0.777);
  g.stroke();
  g.fillStyle = wood;
  g.beginPath();
  g.roundRect(-0.86, 1.12, 1.72, 0.2, 0.045);
  g.fill();
  g.fillStyle = "rgba(255,210,160,.25)";
  g.fillRect(-0.82, 1.125, 1.64, 0.012);
  const br = g.createLinearGradient(-0.4, 0.9, 0.4, 1.1);
  for (const [o, c] of [[0, "#8a6420"], [0.3, "#ffe7a3"], [0.55, "#cf9c3a"], [1, "#8a6420"]] as const) br.addColorStop(o, c);
  g.fillStyle = br;
  g.beginPath();
  g.roundRect(-0.36, 0.925, 0.72, 0.15, 0.03);
  g.fill();
  g.save();
  g.scale(0.001, 0.001);
  g.fillStyle = "#4b2f08";
  g.font = `400 92px ${font}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(name, 0, 1004);
  g.restore();
}
