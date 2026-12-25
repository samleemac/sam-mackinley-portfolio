import { sheet } from "../canvas2d";
import { seeded } from "../transitions/motion";

// A tin of sardines from above. A unit is its width.

type G = CanvasRenderingContext2D;
export const DEEP = 0.62;
const R = 0.13;

const box = (g: G, e = 0) => {
  g.beginPath();
  g.roundRect(e, e, 1 - e * 2, DEEP - e * 2, R - e * 0.8);
};

/** One, without its head, the way they come. Lying along x, tail to the right. */
function sardine(g: G, len: number, r: () => number) {
  const T = 0.056;
  const body = () => {
    g.beginPath();
    g.moveTo(0.02, -T * 0.8);
    g.bezierCurveTo(len * 0.2, -T * 1.12, len * 0.6, -T * 0.9, len * 0.86, -T * 0.24);
    g.lineTo(len, -T * 0.78);
    g.quadraticCurveTo(len * 0.965, 0, len, T * 0.78);
    g.lineTo(len * 0.86, T * 0.24);
    g.bezierCurveTo(len * 0.6, T * 1.02, len * 0.2, T * 1.14, 0.02, T * 0.8);
    g.quadraticCurveTo(-0.012, 0, 0.02, -T * 0.8);
  };
  g.save();
  g.shadowColor = "rgba(70,35,0,.65)";
  g.shadowBlur = 9;
  g.shadowOffsetY = 5;
  body();
  g.fillStyle = "#8fa2ab";
  g.fill();
  g.restore();
  g.save();
  body();
  g.clip();
  const f = g.createLinearGradient(0, -T, 0, T);
  f.addColorStop(0, "#243f52");
  f.addColorStop(0.26, "#3f6478");
  f.addColorStop(0.42, "#a9c0c8");
  f.addColorStop(0.62, "#f1f3ea");
  f.addColorStop(0.84, "#d2c9a6");
  f.addColorStop(1, "#8f7c4c");
  g.fillStyle = f;
  g.fillRect(-0.05, -T * 1.3, len + 0.1, T * 2.6);
  // Scales, then the row of spots.
  g.lineWidth = 0.0014;
  for (let x = 0; x < len * 0.88; x += 0.012)
    for (let y = -T; y < T; y += 0.0105) {
      g.strokeStyle = y < -T * 0.1 ? "rgba(190,225,235,.2)" : "rgba(120,130,120,.17)";
      g.beginPath();
      g.arc(x + (Math.round(y / 0.0105) % 2) * 0.006, y, 0.007, -1.2, 1.2);
      g.stroke();
    }
  g.fillStyle = "rgba(20,40,55,.5)";
  for (let x = 0.06; x < len * 0.7; x += 0.052) {
    g.beginPath();
    g.arc(x + r() * 0.008, -T * 0.18, 0.0055 + r() * 0.002, 0, 7);
    g.fill();
  }
  g.fillStyle = "rgba(255,255,255,.75)";
  g.beginPath();
  g.ellipse(len * 0.34, T * 0.12, len * 0.26, T * 0.075, 0.01, 0, 7);
  g.fill();
  g.strokeStyle = "rgba(40,50,50,.4)";
  g.lineWidth = 0.002;
  for (const y of [-0.5, -0.25, 0, 0.25, 0.5]) {
    g.beginPath();
    g.moveTo(len * 0.88, y * T * 0.4);
    g.lineTo(len * 0.99, y * T * 1.3);
    g.stroke();
  }
  // The cut end.
  g.fillStyle = "rgba(190,120,100,.75)";
  g.beginPath();
  g.ellipse(0.014, 0, 0.011, T * 0.72, 0, 0, 7);
  g.fill();
  g.restore();
}

export function wrap(g: G, text: string, font: string, wide: number, tall: number, from: number, lead: number) {
  const words = text.split(" ");
  for (let px = from; px > 12; px -= 2) {
    g.font = `400 ${px}px ${font}`;
    const out: string[] = [];
    let line = "";
    for (const w of words) {
      const next = line ? `${line} ${w}` : w;
      if (line && g.measureText(next).width > wide) {
        out.push(line);
        line = w;
      } else line = next;
    }
    out.push(line);
    if (out.every((l) => g.measureText(l).width <= wide) && out.length * px * lead <= tall) return { px, out };
  }
  return { px: 12, out: [text] };
}

export type Label = { a: string; b: string; ink: string; plate: string; art: (g: G) => void };
export const LABELS: Label[] = [
  {
    a: "#e8432e",
    b: "#ffd9a0",
    ink: "#8f1b12",
    plate: "#fff3da",
    // The sun, all of it.
    art: (g) => {
      for (let i = 0; i < 36; i += 2) {
        g.beginPath();
        g.moveTo(0.5, DEEP / 2);
        g.arc(0.5, DEEP / 2, 0.8, (i / 36) * Math.PI * 2, ((i + 1) / 36) * Math.PI * 2);
        g.fill();
      }
    },
  },
  {
    a: "#0f5fa8",
    b: "#8fd3f0",
    ink: "#0b3f76",
    plate: "#eefaff",
    // Waves, overlapping like roof tiles.
    art: (g) => {
      g.lineWidth = 0.009;
      for (let row = 0; row < 12; row++)
        for (let i = -1; i < 12; i++) {
          const x = (i + (row % 2) / 2) * 0.1;
          const y = row * 0.062;
          for (const r of [0.05, 0.032, 0.014]) {
            g.beginPath();
            g.arc(x + 0.05, y, r, 0, Math.PI);
            g.stroke();
          }
        }
    },
  },
  {
    a: "#167a55",
    b: "#f7d46a",
    ink: "#0c4a33",
    plate: "#fdf8e0",
    // Kitchen tiles.
    art: (g) => {
      for (let i = 0; i < 10; i++)
        for (let j = 0; j < 7; j++) {
          g.save();
          g.translate(0.05 + i * 0.1, 0.01 + j * 0.1);
          for (let q = 0; q < 4; q++) {
            g.rotate(Math.PI / 2);
            g.beginPath();
            g.moveTo(0, 0);
            g.quadraticCurveTo(0.035, 0.006, 0.047, 0.047);
            g.quadraticCurveTo(0.006, 0.035, 0, 0);
            g.fill();
          }
          g.beginPath();
          g.arc(0.05, 0.05, 0.013, 0, 7);
          g.fill();
          g.restore();
        }
    },
  },
  {
    a: "#2a1f5c",
    b: "#ff9fc0",
    ink: "#2a1f5c",
    plate: "#fff0f5",
    // Fish, all going the same way but one.
    art: (g) => {
      for (let i = 0; i < 9; i++)
        for (let j = 0; j < 8; j++) {
          g.save();
          g.translate(((i + (j % 2) / 2) / 8) * 1 + 0.02, 0.04 + j * 0.078);
          if (i === 7 && j === 5) g.scale(-1, 1);
          g.beginPath();
          g.moveTo(-0.045, 0);
          g.quadraticCurveTo(-0.01, -0.03, 0.026, 0);
          g.lineTo(0.046, -0.018);
          g.lineTo(0.046, 0.018);
          g.lineTo(0.026, 0);
          g.quadraticCurveTo(-0.01, 0.03, -0.045, 0);
          g.fill();
          g.restore();
        }
    },
  },
  {
    a: "#f0821e",
    b: "#5a1c3d",
    ink: "#5a1c3d",
    plate: "#fff2dc",
    // Stripes, for the post.
    art: (g) => {
      for (let i = -8; i < 20; i += 2) {
        g.beginPath();
        g.moveTo(i * 0.06, 0);
        g.lineTo((i + 1) * 0.06, 0);
        g.lineTo((i + 1) * 0.06 + 0.5, DEEP);
        g.lineTo(i * 0.06 + 0.5, DEEP);
        g.fill();
      }
    },
  },
];

/** The lid, printed. */
export function lid(n: number, question: string, font: string, plain: string, u: number) {
  const L = LABELS[n];
  const { c, g } = sheet(1, DEEP, u);
  g.save();
  box(g, 0.026);
  g.clip();
  g.fillStyle = L.a;
  g.fillRect(0, 0, 1, 1);
  g.fillStyle = L.b;
  g.strokeStyle = L.b;
  L.art(g);
  g.restore();
  g.lineWidth = 0.009;
  g.strokeStyle = L.plate;
  box(g, 0.056);
  g.stroke();
  // The plate, with its ends scooped.
  const plate = (e: number) => {
    const [x0, y0, x1, y1, r] = [0.13 + e, 0.125 + e, 0.87 - e, DEEP - 0.125 - e, 0.055];
    g.beginPath();
    g.moveTo(x0 + r, y0);
    g.lineTo(x1 - r, y0);
    g.arc(x1, y0, r, Math.PI, Math.PI / 2, true);
    g.lineTo(x1, y1 - r);
    g.arc(x1, y1, r, -Math.PI / 2, Math.PI, true);
    g.lineTo(x0 + r, y1);
    g.arc(x0, y1, r, 0, -Math.PI / 2, true);
    g.lineTo(x0, y0 + r);
    g.arc(x0, y0, r, Math.PI / 2, 0, true);
    g.closePath();
  };
  g.save();
  g.shadowColor = "rgba(0,0,0,.25)";
  g.shadowBlur = 0.02 * u;
  plate(0);
  g.fillStyle = L.plate;
  g.fill();
  g.restore();
  g.strokeStyle = L.ink;
  g.lineWidth = 0.004;
  plate(0.016);
  g.stroke();
  g.save();
  g.scale(0.001, 0.001);
  g.fillStyle = L.ink;
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  const { px, out } = wrap(g, question, font, 600, 205, 104, 1.08);
  g.font = `400 ${px}px ${font}`;
  const mid = (DEEP * 1000) / 2;
  out.forEach((l, i) => g.fillText(l, 500, mid + (i - (out.length - 1) / 2) * px * 1.08 + px * 0.33));
  g.font = `700 24px ${plain}`;
  g.letterSpacing = "7px";
  g.fillText("MARUSÍA", 503, 184);
  g.font = `600 19px ${plain}`;
  g.letterSpacing = "2px";
  g.fillText("SARDINES IN OLIVE OIL", 501, DEEP * 1000 - 164);
  g.letterSpacing = "0px";
  g.restore();
  // Pressed tin catches the light.
  g.save();
  box(g, 0.026);
  g.clip();
  const f = g.createLinearGradient(0, 0, 1, DEEP);
  for (const [o, a] of [[0, 0.34], [0.2, 0.05], [0.42, 0], [0.5, 0.26], [0.56, 0.03], [1, 0.14]] as const) f.addColorStop(o, `rgba(255,255,255,${a})`);
  g.fillStyle = f;
  g.fillRect(0, 0, 1, 1);
  g.restore();
  return c;
}

/** Tin, oil, fish, and the slip of paper that was on top of them. */
export function inside(n: number, answer: string, font: string, u: number) {
  const pad = 0.12;
  const { c, g } = sheet(1 + pad * 2, DEEP + pad * 2, u);
  const r = seeded(n * 17 + 4);
  g.translate(pad, pad);
  g.save();
  g.shadowColor = "rgba(110,60,0,.5)";
  g.shadowBlur = 0.055 * u;
  g.shadowOffsetY = 0.034 * u;
  g.fillStyle = "#a9812c";
  g.beginPath();
  g.roundRect(-0.018, -0.018, 1.036, DEEP + 0.036, R + 0.018);
  g.fill();
  g.restore();
  const rim = g.createLinearGradient(0, 0, 1, DEEP);
  for (const [o, col] of [[0, "#fff3c4"], [0.18, "#d6a53e"], [0.4, "#fff0b8"], [0.55, "#b98524"], [0.8, "#f7dc8a"], [1, "#a8751c"]] as const) rim.addColorStop(o, col);
  g.fillStyle = rim;
  g.beginPath();
  g.roundRect(-0.018, -0.018, 1.036, DEEP + 0.036, R + 0.018);
  g.fill();
  g.strokeStyle = "rgba(110,65,0,.4)";
  g.lineWidth = 0.004;
  box(g, 0.008);
  g.stroke();
  g.save();
  box(g, 0.026);
  g.clip();
  const oil = g.createLinearGradient(0, 0, 0, DEEP);
  oil.addColorStop(0, "#a86f0e");
  oil.addColorStop(0.3, "#e0a624");
  oil.addColorStop(1, "#c98a16");
  g.fillStyle = oil;
  g.fillRect(0, 0, 1, 1);
  for (let i = 0; i < 6; i++) {
    g.save();
    g.translate(0.5, 0.062 + i * 0.1);
    if (i % 2) g.rotate(Math.PI);
    g.rotate((r() - 0.5) * 0.03);
    g.translate(-0.45 + (r() - 0.5) * 0.02, 0);
    sardine(g, 0.9, r);
    g.restore();
  }
  // Oil over the lot, with bubbles in.
  g.fillStyle = "rgba(240,175,30,.17)";
  g.fillRect(0, 0, 1, 1);
  for (let i = 0; i < 30; i++) {
    const x = r();
    const y = r() * DEEP;
    const s = 0.003 + r() * 0.008;
    g.strokeStyle = "rgba(255,245,190,.7)";
    g.lineWidth = 0.0018;
    g.beginPath();
    g.arc(x, y, s, 0, 7);
    g.stroke();
    g.fillStyle = "rgba(255,255,255,.7)";
    g.beginPath();
    g.arc(x - s * 0.35, y - s * 0.35, s * 0.24, 0, 7);
    g.fill();
  }
  // The slip.
  g.save();
  g.translate(0.52, DEEP / 2);
  g.rotate(-0.028);
  const paper = () => {
    g.beginPath();
    g.moveTo(-0.35, -0.135);
    g.quadraticCurveTo(0, -0.145, 0.345, -0.132);
    g.quadraticCurveTo(0.352, 0, 0.343, 0.138);
    g.quadraticCurveTo(0, 0.13, -0.346, 0.14);
    g.quadraticCurveTo(-0.355, 0, -0.35, -0.135);
  };
  g.save();
  g.shadowColor = "rgba(70,35,0,.6)";
  g.shadowBlur = 0.018 * u;
  g.shadowOffsetY = 0.009 * u;
  paper();
  g.fillStyle = "#fff6df";
  g.fill();
  g.restore();
  g.save();
  paper();
  g.clip();
  // Greaseproof, up to a point.
  for (const [x, y, s] of [[-0.3, 0.1, 0.12], [0.31, -0.09, 0.1], [0.2, 0.15, 0.09], [-0.12, -0.15, 0.08]]) {
    const f = g.createRadialGradient(x, y, 0, x, y, s);
    f.addColorStop(0, "rgba(226,160,40,.5)");
    f.addColorStop(0.75, "rgba(226,160,40,.3)");
    f.addColorStop(1, "rgba(226,160,40,0)");
    g.fillStyle = f;
    g.fillRect(x - s, y - s, s * 2, s * 2);
  }
  g.scale(0.001, 0.001);
  g.fillStyle = LABELS[n].ink;
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  const { px, out } = wrap(g, answer, font, 600, 205, 150, 1.02);
  g.font = `400 ${px}px ${font}`;
  out.forEach((l, i) => g.fillText(l, 0, (i - (out.length - 1) / 2) * px * 1.02 + px * 0.33));
  g.restore();
  g.restore();
  // The near wall's shadow on everything.
  g.strokeStyle = "rgba(80,40,0,.55)";
  g.lineWidth = 0.05;
  g.shadowColor = "rgba(70,35,0,.8)";
  g.shadowBlur = 0.03 * u;
  g.beginPath();
  g.roundRect(0, 0, 1, DEEP, R);
  g.globalAlpha = 0.6;
  g.stroke();
  g.restore();
  return { c, pad };
}

/** The rolled-up lid at `x`, on its key, and how many turns it's had. */
export function roll(g: G, x: number, p: number, turns: number) {
  const r = 0.017 + 0.043 * Math.sqrt(p);
  g.save();
  // Its shadow, falling into the tin.
  const s = g.createLinearGradient(x, 0, x + r * 3.2, 0);
  s.addColorStop(0, "rgba(60,30,0,.6)");
  s.addColorStop(1, "rgba(60,30,0,0)");
  g.fillStyle = s;
  g.fillRect(x, 0.03, r * 3.2, DEEP - 0.06);
  // The key, loop end first.
  const cs = Math.cos(turns * Math.PI * 2);
  g.strokeStyle = "#6b7680";
  g.lineWidth = 0.022;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(x, DEEP - 0.02);
  g.lineTo(x, DEEP + 0.075);
  g.stroke();
  const w = 0.012 + 0.05 * Math.abs(cs);
  for (const [lw, col] of [[0.024, "#5d6871"], [0.013, "#c8d1d8"]] as const) {
    g.lineWidth = lw;
    g.strokeStyle = col;
    g.beginPath();
    g.ellipse(x, DEEP + 0.118, w, 0.046, 0, 0, 7);
    g.stroke();
  }
  const f = g.createLinearGradient(x - r, 0, x + r, 0);
  for (const [o, col] of [[0, "#7a5712"], [0.18, "#e8c25c"], [0.36, "#fff6d0"], [0.52, "#d9ab3e"], [0.8, "#94691a"], [1, "#d8b055"]] as const) f.addColorStop(o, col);
  g.fillStyle = f;
  g.beginPath();
  g.roundRect(x - r, 0.012, r * 2, DEEP - 0.024, r * 0.5);
  g.fill();
  // Where each turn starts.
  g.strokeStyle = "rgba(90,55,5,.5)";
  g.lineWidth = 0.003;
  const q = x + Math.sin(turns * Math.PI * 2) * r * 0.8;
  if (cs > 0) {
    g.beginPath();
    g.moveTo(q, 0.02);
    g.lineTo(q, DEEP - 0.02);
    g.stroke();
  }
  g.restore();
}
