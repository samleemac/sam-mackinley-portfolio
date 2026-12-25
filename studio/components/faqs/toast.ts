import { sheet } from "../canvas2d";
import { seeded } from "../transitions/motion";

// Bread, a unit being its width, standing up. Browned by however long it's had.

type G = CanvasRenderingContext2D;
export const TALL = 0.96;

export function crust(g: G, e = 0) {
  // The two lobes at the top are where it rose over the tin.
  g.beginPath();
  g.moveTo(0.06 + e, TALL - 0.05 - e);
  g.lineTo(0.06 + e, 0.42);
  g.bezierCurveTo(-0.03 + e, 0.36, -0.03 + e, 0.02 + e, 0.2, 0.02 + e);
  g.bezierCurveTo(0.34, 0.005 + e, 0.66, 0.005 + e, 0.8, 0.02 + e);
  g.bezierCurveTo(1.03 - e, 0.02 + e, 1.03 - e, 0.36, 0.94 - e, 0.42);
  g.lineTo(0.94 - e, TALL - 0.05 - e);
  g.quadraticCurveTo(0.94 - e, TALL - e, 0.89 - e, TALL - e);
  g.lineTo(0.11 + e, TALL - e);
  g.quadraticCurveTo(0.06 + e, TALL - e, 0.06 + e, TALL - 0.05 - e);
  g.closePath();
}

const DONE = [
  { crust: ["#c98a45", "#a8672b"], face: ["#fbe9c0", "#f0cf92"], blot: "214,160,84", ink: "rgba(104,52,14,.94)", halo: "rgba(170,96,34,.55)" },
  { crust: ["#a9642a", "#83461a"], face: ["#eab765", "#cf8d3c"], blot: "160,88,30", ink: "rgba(70,28,6,.95)", halo: "rgba(96,42,10,.6)" },
  { crust: ["#4a2714", "#2c150a"], face: ["#7a4420", "#4a2410"], blot: "30,12,4", ink: "#f6d9a2", halo: "rgba(240,190,110,.25)" },
];

export function lines(g: G, text: string, font: string, wide: number, tall: number) {
  const words = text.split(" ");
  for (let px = 300; px > 60; px -= 4) {
    g.font = `400 ${px}px ${font}`;
    const out: string[] = [];
    let line = "";
    let ok = true;
    for (const w of words) {
      if (g.measureText(w).width > wide) ok = false;
      const next = line ? `${line} ${w}` : w;
      if (g.measureText(next).width > wide && line) {
        out.push(line);
        line = w;
      } else line = next;
    }
    out.push(line);
    if (ok && out.length * px * 0.96 <= tall) return { px, out };
  }
  return { px: 60, out: [text] };
}

/** One slice: 0 light, 1 golden, 2 well done. No words yet means it's still bread. */
export function slice(done: number, text: string, font: string, u: number) {
  const D = done < 0 ? { ...DONE[0], face: ["#fff6df", "#f8e6c0"], crust: ["#d49a55", "#b67a38"], blot: "240,214,160" } : DONE[done];
  const r = seeded(done * 13 + text.length * 7 + 3);
  const { c, g } = sheet(1.06, TALL + 0.06, u);
  g.translate(0.03, 0.03);
  crust(g);
  const e = g.createLinearGradient(0, 0, 0, TALL);
  e.addColorStop(0, D.crust[0]);
  e.addColorStop(1, D.crust[1]);
  g.fillStyle = e;
  g.fill();
  g.save();
  crust(g, 0.034);
  g.clip();
  const f = g.createRadialGradient(0.5, 0.5, 0.1, 0.5, 0.5, 0.72);
  f.addColorStop(0, D.face[0]);
  f.addColorStop(1, D.face[1]);
  g.fillStyle = f;
  g.fillRect(-0.1, -0.1, 1.2, 1.2);
  // Uneven, the way the elements are.
  for (let i = 0; i < 26; i++) {
    const x = r();
    const y = r() * TALL;
    const s = 0.06 + r() * 0.16;
    const b = g.createRadialGradient(x, y, 0, x, y, s);
    b.addColorStop(0, `rgba(${D.blot},${0.1 + r() * 0.2})`);
    b.addColorStop(1, `rgba(${D.blot},0)`);
    g.fillStyle = b;
    g.fillRect(x - s, y - s, s * 2, s * 2);
  }
  // Holes, each with a lit lower lip.
  for (let i = 0; i < 700; i++) {
    const x = r();
    const y = r() * TALL;
    const s = 0.0018 + r() ** 5 * 0.013;
    g.fillStyle = `rgba(70,30,6,${0.12 + r() * 0.24})`;
    g.beginPath();
    g.ellipse(x, y, s * 1.35, s, r() * 3, 0, 7);
    g.fill();
    g.fillStyle = "rgba(255,240,205,.22)";
    g.beginPath();
    g.ellipse(x, y + s * 0.9, s * 1.2, s * 0.5, 0, 0, 7);
    g.fill();
  }
  if (text) {
    g.save();
    g.scale(0.001, 0.001);
    const { px, out } = lines(g, text, font, 740, 700);
    g.font = `400 ${px}px ${font}`;
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    const top = 512 - (out.length * px * 0.96) / 2 + px * 0.77;
    for (const pass of [0, 1]) {
      g.shadowColor = pass ? "transparent" : D.halo;
      g.shadowBlur = 0.034 * u;
      g.fillStyle = D.ink;
      out.forEach((l, i) => g.fillText(l, 500, top + i * px * 0.96));
    }
    g.restore();
    // It's bread, so the letters aren't perfect.
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = `rgba(${done === 2 ? "70,34,14" : "240,205,140"},${0.12 + r() * 0.36})`;
      const s = 0.001 + r() * 0.0032;
      g.fillRect(0.08 + r() * 0.84, 0.1 + r() * 0.8, s, s);
    }
  }
  const v = g.createLinearGradient(0, 0.02, 0, 0.1);
  v.addColorStop(0, "rgba(90,40,8,.4)");
  v.addColorStop(1, "rgba(90,40,8,0)");
  g.fillStyle = v;
  g.fillRect(0, 0, 1, 0.12);
  g.restore();
  g.lineWidth = 0.008;
  g.strokeStyle = "rgba(255,225,170,.45)";
  g.save();
  crust(g, 0.006);
  g.stroke();
  g.restore();
  return c;
}

/** The toaster without its lever or its dial, which move. A unit is its width. */
export function toaster(u: number) {
  const { c, g } = sheet(1.3, 0.72, u);
  g.translate(0.15, 0.06);
  const body = () => {
    g.beginPath();
    g.moveTo(0.02, 0.52);
    g.bezierCurveTo(-0.01, 0.34, 0.0, 0.1, 0.12, 0.055);
    g.bezierCurveTo(0.2, 0.03, 0.8, 0.03, 0.88, 0.055);
    g.bezierCurveTo(1.0, 0.1, 1.01, 0.34, 0.98, 0.52);
    g.closePath();
  };
  // Shadow on the worktop.
  const sh = g.createRadialGradient(0.5, 0.6, 0.05, 0.5, 0.6, 0.62);
  sh.addColorStop(0, "rgba(60,20,0,.5)");
  sh.addColorStop(1, "rgba(60,20,0,0)");
  g.save();
  g.translate(0, 0.5);
  g.scale(1, 0.13);
  g.translate(0, 0.25);
  g.fillStyle = sh;
  g.fillRect(-0.15, 0, 1.3, 1.4);
  g.restore();
  g.fillStyle = "#23160f";
  for (const x of [0.1, 0.8]) g.fillRect(x, 0.55, 0.1, 0.045);
  // Enamel.
  g.save();
  body();
  g.clip();
  const f = g.createLinearGradient(0, 0.03, 0, 0.54);
  f.addColorStop(0, "#ff7a5c");
  f.addColorStop(0.16, "#ea3f2b");
  f.addColorStop(0.7, "#cf2a1d");
  f.addColorStop(1, "#8f140f");
  g.fillStyle = f;
  g.fillRect(-0.1, 0, 1.2, 0.7);
  const side = g.createLinearGradient(0, 0, 1, 0);
  side.addColorStop(0, "rgba(60,0,0,.5)");
  side.addColorStop(0.1, "rgba(60,0,0,0)");
  side.addColorStop(0.9, "rgba(60,0,0,0)");
  side.addColorStop(1, "rgba(60,0,0,.5)");
  g.fillStyle = side;
  g.fillRect(-0.1, 0, 1.2, 0.7);
  // The window, reflected, and a softer one from the other side.
  g.fillStyle = "rgba(255,255,255,.5)";
  for (const [x, w] of [[0.115, 0.05], [0.178, 0.05]]) {
    g.beginPath();
    g.moveTo(x, 0.15);
    g.quadraticCurveTo(x + w / 2, 0.135, x + w, 0.13);
    g.lineTo(x + w - 0.008, 0.31);
    g.quadraticCurveTo(x + w / 2, 0.318, x - 0.012, 0.33);
    g.fill();
  }
  const gl = g.createLinearGradient(0.6, 0, 0.98, 0);
  gl.addColorStop(0, "rgba(255,190,160,0)");
  gl.addColorStop(0.7, "rgba(255,190,160,.3)");
  gl.addColorStop(1, "rgba(255,190,160,0)");
  g.fillStyle = gl;
  g.fillRect(0.6, 0.1, 0.38, 0.34);
  g.restore();
  // Chrome round the bottom: sky, horizon, worktop.
  const ch = g.createLinearGradient(0, 0.45, 0, 0.565);
  for (const [o, col] of [[0, "#ffffff"], [0.3, "#cfe5e2"], [0.46, "#5e6f70"], [0.52, "#2f3a3c"], [0.6, "#d9b48a"], [0.86, "#fff3df"], [1, "#8a7a6a"]] as const) ch.addColorStop(o, col);
  g.fillStyle = ch;
  g.beginPath();
  g.roundRect(-0.012, 0.45, 1.024, 0.115, 0.03);
  g.fill();
  // And round the slot.
  const lip = g.createLinearGradient(0, 0.02, 0, 0.075);
  lip.addColorStop(0, "#fff");
  lip.addColorStop(0.5, "#a9bab9");
  lip.addColorStop(1, "#eef5f4");
  g.fillStyle = lip;
  g.beginPath();
  g.roundRect(0.1, 0.018, 0.8, 0.056, 0.028);
  g.fill();
  return c;
}
