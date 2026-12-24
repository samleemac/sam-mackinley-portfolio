import { clamp } from "../transitions/motion";

// Six dogs and somebody holding on to them. Everybody's going at the same speed,
// so the length of your legs decides how fast you have to move them. One unit's
// about a big dog's leg.

type G = CanvasRenderingContext2D;
type P = [number, number];
export const PACE = 1.75;

export type Dog = {
  name: string;
  say: string;
  len: number;
  leg: number;
  chest: number;
  waist: number;
  neck: number;
  head: number;
  nose: number;
  fat: number;
  coat: string;
  dark: string;
  sock: string;
  face: string;
  collar: string;
  ear: "long" | "flop" | "tip" | "bat" | "puff" | "big";
  tail: "whip" | "long" | "pom" | "flag" | "nub" | "curl";
  curly?: boolean;
  bib?: string;
  patch?: string;
  /** Where in the pack: ahead of the hand, and how near the camera. */
  at: number;
  lane: number;
};
export const DOGS: Dog[] = [
  { name: "Croqueta", say: "Croqueta. Short legs, so it feels like a long hour.", len: 1.02, leg: 0.27, chest: 0.36, waist: 0.29, neck: 0.24, head: 0.165, nose: 0.25, fat: 0.1, coat: "#4a2716", dark: "#2f170c", sock: "#c1702f", face: "#c1702f", collar: "#ffffff", ear: "long", tail: "whip", at: 1.55, lane: 0.42 },
  { name: "Duque", say: "Duque’s frightened of pigeons. Croqueta looks after him.", len: 1.0, leg: 0.98, chest: 0.52, waist: 0.3, neck: 0.52, head: 0.2, nose: 0.31, fat: 0.13, coat: "#7f8b9b", dark: "#5d6878", sock: "#6b7686", face: "#6b7686", collar: "#ffd23f", ear: "flop", tail: "long", at: 3.15, lane: 0 },
  { name: "Nube", say: "Nube. She was white when we set off.", len: 0.5, leg: 0.4, chest: 0.42, waist: 0.4, neck: 0.27, head: 0.2, nose: 0.14, fat: 0.13, coat: "#fffaf2", dark: "#dccfca", sock: "#fffaf2", face: "#fffaf2", collar: "#e8315b", ear: "puff", tail: "pom", curly: true, at: 2.95, lane: 0.5 },
  { name: "Chispa", say: "Chispa does the whole route twice.", len: 0.5, leg: 0.4, chest: 0.3, waist: 0.23, neck: 0.25, head: 0.155, nose: 0.18, fat: 0.075, coat: "#fffaf2", dark: "#d9cfc4", sock: "#fffaf2", face: "#b9652b", collar: "#2743d6", ear: "tip", tail: "flag", patch: "#b9652b", at: 4.55, lane: 0.36 },
  { name: "Lola", say: "Lola sits down halfway. We allow for it.", len: 0.55, leg: 0.28, chest: 0.48, waist: 0.38, neck: 0.12, head: 0.25, nose: 0.1, fat: 0.15, coat: "#6a4636", dark: "#472b20", sock: "#fff4e6", face: "#6a4636", collar: "#8fe6dc", ear: "bat", tail: "nub", bib: "#fff4e6", at: 3.95, lane: 0.72 },
  { name: "Rex", say: "And that’s Rex. Six is as many as anybody should hold.", len: 0.27, leg: 0.27, chest: 0.2, waist: 0.14, neck: 0.15, head: 0.13, nose: 0.1, fat: 0.045, coat: "#c17a35", dark: "#8f5420", sock: "#c17a35", face: "#e2ad6c", collar: "#8a3fc0", ear: "big", tail: "curl", at: 5.05, lane: 0.8 },
];

const stroke = (g: G, pts: P[], w: number, col: string) => {
  g.strokeStyle = col;
  g.lineWidth = w;
  g.beginPath();
  pts.forEach(([x, y]) => g.lineTo(x, y));
  g.stroke();
};
const blob = (g: G, x: number, y: number, rx: number, ry: number, col: string, a = 0) => {
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(x, y, rx, ry, a, 0, 7);
  g.fill();
};
/** Where a joint goes, for two bones between two places. `bend` picks the side. */
function knee(a: P, b: P, l1: number, l2: number, bend: number): P {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const d = clamp(Math.hypot(dx, dy), 1e-3, l1 + l2 - 1e-3);
  const m = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - m * m)) * bend;
  const [ux, uy] = [dx / d, dy / d];
  return [a[0] + ux * m - uy * h, a[1] + uy * m + ux * h];
}
/** One foot's trip: along the ground, then back round through the air. */
function step(p: number, s: number, up: number): P {
  const q = ((p % 1) + 1) % 1;
  if (q < 0.56) return [s * (0.5 - q / 0.56), 0];
  const f = (q - 0.56) / 0.44;
  const e = f * f * (3 - 2 * f);
  return [s * (e - 0.5), -Math.sin(f * Math.PI) * up];
}

export type Mood = { time: number; jump: number; look: P | null; wag: number; ear: number; go: number };

/** Draws one, stood on the ground at nought. Says where its collar's got to. */
export function dog(g: G, d: Dog, m: Mood): P {
  const s = d.leg * 1.02;
  const beat = (m.time * PACE * 0.56) / s;
  const air = -m.jump;
  const bob = Math.sin(beat * Math.PI * 4) * d.leg * 0.035 + air;
  const top = -(d.leg + d.chest * 0.62) + bob;
  const hip: P = [-d.len / 2, top + d.waist * 0.62];
  const sho: P = [d.len / 2, top + d.chest * 0.6];
  const tuck = clamp(m.jump * 1.6);
  const foot = (x: number, ph: number): P => {
    const [fx, fy] = step(beat + ph, s * m.go, d.leg * 0.26 * m.go);
    return [x + fx * (1 - tuck), fy + air + tuck * d.leg * -0.2];
  };
  const fore = (ph: number, col: string, sock: string) => {
    const f = foot(sho[0] + 0.02, ph);
    const l = (d.leg + d.chest * 0.02) * 0.56;
    const e = knee(sho, f, l, l, -1);
    stroke(g, [sho, e], d.fat * 1.5, col);
    stroke(g, [e, f], d.fat, col);
    stroke(g, [[e[0] * 0.35 + f[0] * 0.65, e[1] * 0.35 + f[1] * 0.65], f, [f[0] + d.fat * 0.62, f[1]]], d.fat, sock);
  };
  const hind = (ph: number, col: string, sock: string) => {
    const f = foot(hip[0] - 0.02, ph);
    const hock: P = [f[0] - d.leg * 0.17, f[1] - d.leg * 0.32];
    const l = d.leg * 0.5;
    const k = knee(hip, hock, l, l, -1);
    stroke(g, [hip, k], d.fat * 2.1, col);
    stroke(g, [k, hock], d.fat * 1.25, col);
    stroke(g, [hock, f, [f[0] + d.fat * 0.62, f[1]]], d.fat, sock);
  };
  g.lineCap = g.lineJoin = "round";
  // Its far side, in its own shade.
  hind(0.5, d.dark, d.dark);
  fore(0, d.dark, d.dark);

  // Tail.
  const w = Math.sin(m.time * (7 + 4 / (d.leg + 0.4))) * m.wag;
  const tb: P = [hip[0] - d.waist * 0.3, top + d.waist * 0.2];
  const tail = (l: number, a: number, curl: number, wd: number) => {
    g.strokeStyle = d.coat;
    let [x, y] = tb;
    for (let i = 0; i < 7; i++) {
      const b = a + (curl * i) / 6 + w * (0.25 + i * 0.09);
      const nx = x + Math.cos(b) * (l / 7);
      const ny = y + Math.sin(b) * (l / 7);
      g.lineWidth = wd * (1 - i * 0.1);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(nx, ny);
      g.stroke();
      [x, y] = [nx, ny];
    }
    return [x, y] as P;
  };
  if (d.tail === "whip") tail(0.52, -2.75, 0.8, 0.085);
  if (d.tail === "long") tail(0.86, 2.35, 1.0, 0.1);
  if (d.tail === "flag") tail(0.3, -2.0, 0.5, 0.075);
  if (d.tail === "nub") tail(0.1, -2.4, 0, 0.11);
  if (d.tail === "curl") tail(0.3, -2.5, 3.1, 0.045);
  if (d.tail === "pom") {
    const e = tail(0.28, -2.1, 0.3, 0.06);
    blob(g, e[0], e[1], 0.12, 0.12, d.coat);
    blob(g, e[0] + 0.03, e[1] + 0.04, 0.08, 0.07, d.dark);
    blob(g, e[0] - 0.01, e[1] - 0.01, 0.1, 0.1, d.coat);
  }

  // Which way it's looking: at whatever's most interesting.
  const nb: P = [sho[0] + d.chest * 0.12, top + d.chest * 0.2];
  let a = -0.95;
  let tilt = 0.06;
  if (m.look) {
    const t = Math.atan2(m.look[1] - nb[1] + d.neck, m.look[0] - nb[0] - d.neck);
    const back = Math.abs(t) > 1.9;
    tilt = back ? -0.5 : clamp(t, -0.85, 0.55);
    a = -0.95 + clamp(tilt * 0.45, -0.32, 0.26);
  }
  tilt += Math.sin(beat * Math.PI * 4 + 1) * 0.035;
  const hd: P = [nb[0] + Math.cos(a) * (d.neck + d.head * 0.5), nb[1] + Math.sin(a) * (d.neck + d.head * 0.5)];

  // Body.
  const B = new Path2D();
  const [L, R] = [-d.len / 2, d.len / 2];
  B.moveTo(L - d.waist * 0.42, top + d.waist * 0.42);
  B.bezierCurveTo(L - d.waist * 0.42, top - d.waist * 0.02, L + d.len * 0.16, top - 0.01, 0, top + d.waist * 0.06);
  B.bezierCurveTo(R - d.len * 0.2, top + 0.01, R, top - d.chest * 0.06, R + d.chest * 0.3, top + d.chest * 0.12);
  B.bezierCurveTo(R + d.chest * 0.62, top + d.chest * 0.42, R + d.chest * 0.4, top + d.chest * 1.02, R - d.len * 0.02, top + d.chest);
  B.bezierCurveTo(R - d.len * 0.3, top + d.chest, L + d.len * 0.42, top + d.waist * 0.86, L + d.len * 0.12, top + d.waist * 0.94);
  B.bezierCurveTo(L - d.waist * 0.3, top + d.waist * 1.04, L - d.waist * 0.46, top + d.waist * 0.8, L - d.waist * 0.42, top + d.waist * 0.42);
  g.fillStyle = d.coat;
  g.fill(B);
  g.save();
  g.clip(B);
  if (d.patch) {
    blob(g, L + d.len * 0.2, top + 0.02, d.len * 0.3, d.waist * 0.6, d.patch, 0.2);
  }
  g.fillStyle = d.dark;
  g.globalAlpha = 0.55;
  g.beginPath();
  g.ellipse(0, top + d.chest * 1.12, d.len * 0.85, d.chest * 0.42, 0.05, 0, 7);
  g.fill();
  g.globalAlpha = 1;
  if (d.bib) blob(g, R + d.chest * 0.44, top + d.chest * 0.66, d.chest * 0.24, d.chest * 0.44, d.bib, 0.24);
  g.globalAlpha = 0.18;
  blob(g, -d.len * 0.05, top + d.chest * 0.04, d.len * 0.6, d.chest * 0.13, "#ffffff");
  g.globalAlpha = 1;
  g.restore();
  // Neck.
  g.fillStyle = d.coat;
  stroke(g, [[nb[0] - d.chest * 0.06, nb[1] + d.chest * 0.1], hd], Math.max(d.head * 1.25, d.chest * 0.56), d.coat);
  if (d.curly) {
    // More cloud than dog.
    const puff = (x: number, y: number, r: number) => {
      blob(g, x + r * 0.14, y + r * 0.2, r, r, d.dark);
      blob(g, x, y, r * 0.97, r * 0.97, d.coat);
    };
    for (let i = 0; i < 9; i++) puff(L - 0.08 + (i / 8) * (d.len + 0.24), top + d.chest * (0.78 + 0.1 * Math.sin(i * 2.2)), 0.115);
    for (let i = 0; i < 7; i++) puff(L - 0.06 + (i / 6) * (d.len + 0.18), top + d.chest * (0.42 + 0.08 * Math.sin(i * 1.7)), 0.135);
    for (let i = 0; i < 6; i++) puff(L + (i / 5) * (d.len + 0.06), top + d.chest * 0.1, 0.12);
    puff(nb[0], nb[1] - 0.02, 0.13);
  }

  hind(0, d.coat, d.sock);
  fore(0.5, d.coat, d.sock);
  if (d.curly) for (const [x, y] of [[hip[0], hip[1]], [sho[0], sho[1]]]) blob(g, x, y + 0.02, 0.12, 0.13, d.coat);

  // Collar.
  const cp: P = [nb[0] + Math.cos(a) * d.neck * 0.42, nb[1] + Math.sin(a) * d.neck * 0.42];
  const cw = Math.max(d.head * 1.25, d.chest * 0.56) * 0.54;
  stroke(g, [[cp[0] + Math.sin(a) * cw, cp[1] - Math.cos(a) * cw], [cp[0] - Math.sin(a) * cw, cp[1] + Math.cos(a) * cw]], 0.05 + d.head * 0.12, d.collar);

  // Head.
  g.save();
  g.translate(hd[0], hd[1]);
  g.rotate(tilt);
  const h = d.head;
  const ear = (far: boolean) => {
    const c = far ? d.dark : d.ear === "tip" ? d.patch! : d.ear === "puff" ? d.coat : d.ear === "big" ? d.coat : d.dark;
    g.save();
    g.translate(far ? h * 0.12 : -h * 0.3, -h * 0.42);
    if (d.ear === "long" || d.ear === "flop") {
      const l = d.ear === "long" ? h * 2.1 : h * 1.35;
      g.rotate(0.45 + m.ear * 0.9);
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(-h * 0.2, -h * 0.12);
      g.bezierCurveTo(h * 0.5, -h * 0.1, h * 0.58, l * 0.7, h * 0.08, l);
      g.bezierCurveTo(-h * 0.48, l * 0.86, -h * 0.5, h * 0.4, -h * 0.2, -h * 0.12);
      g.fill();
    } else if (d.ear === "tip") {
      g.rotate(-0.1 + m.ear * 0.5);
      g.fillStyle = far ? "#8f4a1c" : c;
      g.beginPath();
      g.moveTo(-h * 0.34, h * 0.1);
      g.lineTo(-h * 0.02, -h * 0.86);
      g.quadraticCurveTo(h * 0.72, -h * 0.72, h * 0.62, -h * 0.02);
      g.lineTo(h * 0.36, h * 0.12);
      g.fill();
    } else if (d.ear === "bat" || d.ear === "big") {
      const z = d.ear === "big" ? 1.75 : 0.86;
      g.rotate((far ? 0.34 : -0.36) + m.ear * 0.3);
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(-h * 0.42 * z * 0.7, h * 0.14);
      g.quadraticCurveTo(-h * 0.5 * z, -h * z * 0.8, 0, -h * z);
      g.quadraticCurveTo(h * 0.5 * z, -h * z * 0.7, h * 0.4 * z * 0.7, h * 0.14);
      g.fill();
      if (!far) {
        g.fillStyle = "#e58f86";
        g.beginPath();
        g.moveTo(-h * 0.2 * z * 0.7, h * 0.06);
        g.quadraticCurveTo(-h * 0.28 * z, -h * z * 0.6, 0, -h * z * 0.76);
        g.quadraticCurveTo(h * 0.26 * z, -h * z * 0.5, h * 0.18 * z * 0.7, h * 0.06);
        g.fill();
      }
    } else {
      for (const [x, y, r] of [[0, h * 0.6, h * 0.5], [-h * 0.06, h * 0.16, h * 0.5], [h * 0.02, h * 1.0, h * 0.42]]) {
        blob(g, x + h * 0.06, y + h * 0.08 + m.ear * 0.05, r, r, "#cfc0bb");
        blob(g, x, y + m.ear * 0.05, r * 0.94, r * 0.94, far ? d.dark : "#f3e9e4");
      }
    }
    g.restore();
  };
  ear(true);
  const long = h * 0.6 + d.nose;
  const pug = d.ear === "bat";
  // Mouth open, because it's having a lovely time.
  const pant = 0.5 + 0.5 * Math.sin(m.time * 13);
  g.save();
  g.translate(h * 0.3, h * 0.36);
  g.rotate(0.26 + pant * 0.09);
  g.fillStyle = "#7c1d2b";
  g.beginPath();
  g.roundRect(0, -h * 0.2, long * 0.74, h * 0.5, h * 0.2);
  g.fill();
  g.fillStyle = "#ff8296";
  g.beginPath();
  g.roundRect(long * 0.22, -h * 0.04, long * 0.62, h * 0.3, h * 0.15);
  g.fill();
  stroke(g, [[h * 0.02, h * 0.24], [long * 0.62, h * 0.22]], h * 0.24, pug ? d.bib! : d.face);
  g.restore();
  g.fillStyle = d.coat;
  if (d.face !== d.coat && !pug && d.ear === "tip") g.fillStyle = d.face;
  g.beginPath();
  g.arc(0, 0, h, 0, 7);
  g.fill();
  if (d.curly) for (const [x, y, r] of [[-0.6, -0.6, 0.62], [0.1, -0.86, 0.66], [0.62, -0.5, 0.5]]) blob(g, x * h, y * h, r * h, r * h, d.coat);
  // Muzzle.
  g.fillStyle = pug ? d.bib! : d.face;
  g.beginPath();
  g.moveTo(h * 0.2, -h * (pug ? 0.3 : 0.42));
  g.quadraticCurveTo(long * 0.8, -h * 0.4, long, -h * 0.1);
  g.quadraticCurveTo(long * 1.06, h * 0.28, long * 0.82, h * (pug ? 0.66 : 0.42));
  g.quadraticCurveTo(h * 0.3, h * (pug ? 0.9 : 0.72), 0, h * 0.62);
  g.fill();
  if (d.ear === "tip") {
    g.fillStyle = "#fffaf2";
    g.beginPath();
    g.moveTo(h * 0.3, -h * 0.96);
    g.quadraticCurveTo(h * 0.62, -h * 0.3, long * 0.98, -h * 0.12);
    g.quadraticCurveTo(long * 1.04, h * 0.3, long * 0.8, h * 0.4);
    g.quadraticCurveTo(h * 0.5, h * 0.46, h * 0.44, 0);
    g.fill();
  }
  blob(g, long * 0.95, -h * 0.14, h * 0.2, h * 0.17, "#1a1012", 0.2);
  blob(g, long * 0.91, -h * 0.2, h * 0.06, h * 0.04, "#ffffff", 0.2);
  // Eye, and an eyebrow where there's one to have.
  const ex = h * (pug ? 0.5 : 0.36);
  blob(g, ex, -h * 0.26, h * 0.155, h * 0.17, "#1a1012");
  blob(g, ex + h * 0.05, -h * 0.32, h * 0.055, h * 0.055, "#ffffff");
  if (d.ear === "long") blob(g, h * 0.38, -h * 0.56, h * 0.13, h * 0.08, d.face, -0.3);
  ear(false);
  g.restore();
  return cp;
}

/** Whoever's holding on. `pull` is how much holding on there is to do. */
export function walker(g: G, time: number, pull: number, hand: P, go: number) {
  const s = 0.98;
  const beat = (time * PACE * 0.56) / s;
  const lean = -0.04 - pull * 0.24;
  const bob = -Math.abs(Math.sin(beat * Math.PI * 2)) * 0.05;
  const hip: P = [-pull * 0.1, -1.56 + bob + pull * 0.09];
  const leg = (ph: number, col: string, boot: string, sole: string) => {
    const [fx, fy] = step(beat + ph, s * go, 0.24 * go);
    const f: P = [fx + pull * 0.26, fy - 0.13];
    const k = knee(hip, f, 0.76, 0.74, -1);
    stroke(g, [hip, k], 0.32, col);
    stroke(g, [k, f], 0.23, col);
    g.save();
    g.translate(f[0], f[1]);
    g.rotate(clamp(fy * -1.4, 0, 0.5) + pull * -0.12);
    g.fillStyle = boot;
    g.beginPath();
    g.moveTo(-0.15, -0.36);
    g.lineTo(0.14, -0.36);
    g.lineTo(0.15, -0.09);
    g.quadraticCurveTo(0.4, -0.06, 0.41, 0.09);
    g.lineTo(-0.16, 0.09);
    g.closePath();
    g.fill();
    g.fillStyle = sole;
    g.fillRect(-0.17, 0.07, 0.6, 0.06);
    g.restore();
  };
  g.lineCap = g.lineJoin = "round";
  leg(0.5, "#0c1836", "#d9a51c", "#6a4a00");
  g.save();
  g.translate(hip[0], hip[1]);
  g.rotate(lean);
  const sw = Math.sin(beat * Math.PI * 2) * 0.09 * go;
  // The arm that isn't being pulled off, and what it's carrying.
  g.save();
  g.translate(-0.08, -1.06);
  g.rotate(0.32 + sw * 3.6);
  stroke(g, [[0, 0], [-0.05, 0.44], [0.08, 0.82]], 0.21, "#1a2f9e");
  blob(g, 0.1, 0.92, 0.1, 0.1, "#b97a52");
  g.fillStyle = "#c9b6f2";
  g.beginPath();
  g.moveTo(0.1, 0.98);
  g.quadraticCurveTo(-0.08, 1.3, 0.1, 1.34);
  g.quadraticCurveTo(0.28, 1.3, 0.1, 0.98);
  g.fill();
  g.restore();
  g.restore();
  leg(0, "#14244f", "#ffcf3d", "#6a4a00");
  g.save();
  g.translate(hip[0], hip[1]);
  g.rotate(lean);
  // Coat.
  const C = new Path2D();
  C.moveTo(-0.2, -1.24);
  C.bezierCurveTo(-0.44, -1.1, -0.42, -0.4, -0.52 - sw * 0.5, 0.42);
  C.quadraticCurveTo(-0.1, 0.56 + sw * 0.4, 0.4 + sw, 0.42);
  C.bezierCurveTo(0.38, -0.2, 0.4, -0.9, 0.2, -1.24);
  C.closePath();
  g.fillStyle = "#2743d6";
  g.fill(C);
  g.save();
  g.clip(C);
  g.fillStyle = "rgb(8 16 70 / 0.34)";
  g.beginPath();
  g.moveTo(-0.7, -1.3);
  g.lineTo(-0.2, -1.3);
  g.quadraticCurveTo(-0.22, -0.3, -0.24, 0.7);
  g.lineTo(-0.8, 0.7);
  g.fill();
  g.fillStyle = "#1a2f9e";
  g.fillRect(-0.02, -0.34, 0.24, 0.04);
  g.restore();
  for (const y of [-0.86, -0.5, -0.14]) blob(g, 0.27, y, 0.032, 0.032, "#ffcf3d");
  // Head, hat, and a scarf that's trying to go home.
  stroke(g, [[0.02, -1.2], [0.04, -1.42]], 0.2, "#c98a5f");
  blob(g, 0.07, -1.6, 0.235, 0.265, "#d59a6d");
  g.fillStyle = "#d59a6d";
  g.beginPath();
  g.moveTo(0.27, -1.68);
  g.quadraticCurveTo(0.42, -1.56, 0.36, -1.52);
  g.lineTo(0.25, -1.5);
  g.fill();
  blob(g, 0.2, -1.64, 0.026, 0.034, "#1a1012");
  g.strokeStyle = "#7c1d2b";
  g.lineWidth = 0.026;
  g.beginPath();
  if (pull > 0.72) g.ellipse(0.23, -1.45, 0.035, 0.045, 0, 0, 7);
  else g.arc(0.2, -1.5, 0.07, 0.3, 1.8);
  g.stroke();
  g.fillStyle = "#3b1d14";
  g.beginPath();
  g.moveTo(0.05, -1.82);
  g.bezierCurveTo(-0.32, -1.86, -0.34, -1.4, -0.2, -1.28);
  g.bezierCurveTo(-0.06, -1.3, 0.02, -1.48, 0.02, -1.66);
  g.fill();
  g.fillStyle = "#ff5d8f";
  g.beginPath();
  g.moveTo(-0.24, -1.66);
  g.bezierCurveTo(-0.28, -2.06, 0.32, -2.1, 0.33, -1.74);
  g.closePath();
  g.fill();
  stroke(g, [[-0.22, -1.68], [0.31, -1.76]], 0.12, "#e23d74");
  blob(g, 0.0, -2.03, 0.1, 0.1, "#ffd9e6");
  stroke(g, [[-0.17, -1.25], [0.22, -1.27]], 0.19, "#ffcf3d");
  let [x, y] = [-0.18, -1.24];
  for (let i = 0; i < 6; i++) {
    const nx = x - 0.13;
    const ny = y + Math.sin(time * 7 - i * 0.9) * 0.05 + 0.025;
    stroke(g, [[x, y], [nx, ny]], 0.17 - i * 0.004, i % 2 ? "#ffcf3d" : "#fff3cf");
    [x, y] = [nx, ny];
  }
  // And the arm that is.
  const c = Math.cos(-lean);
  const n = Math.sin(-lean);
  const [hx, hy] = [hand[0] - hip[0], hand[1] - hip[1]];
  const to: P = [hx * c - hy * n, hx * n + hy * c];
  const sh: P = [0.06, -1.06];
  const el = knee(sh, to, 0.5, 0.48, 1);
  stroke(g, [sh, el, to], 0.21, "#3553ee");
  blob(g, to[0] + 0.05, to[1], 0.11, 0.1, "#d59a6d");
  g.restore();
}
