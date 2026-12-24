// A footer you drill through. The ground is ordinary page, layer after
// layer; the core and the bit are one canvas that stays put while it goes by.

import { clamp, esc, q, reducedMotion, type Ctx, type FooterDemo, type Mode, type Wired } from "../engine";
import { at, css, density, fitCanvas, fitName, hex, loadFont, mix, rgb, rng, still, ticker, type RGB } from "./kit";
import { forget, hasGL, shade } from "./gl";

type G = CanvasRenderingContext2D;
type Layer = { name: string; tall: number; deep: [number, number]; earth: string; at: number; finds: [string, string][] };

// Height on the page, real depth in metres, and what turned up: one find
// facing you, one round the back.
const LAYERS: Layer[] = [
  { name: "Turf", tall: 0.62, deep: [0, 0.4], earth: "#4b3526", at: 0.66, finds: [["A tennis ball", "The dog was beside himself."], ["A worm", "Busy. We put him back."]] },
  { name: "Clay", tall: 0.72, deep: [0.4, 6], earth: "#b4653c", at: 0.5, finds: [["Clay pipe, about 1780", "Still smells of it."], ["Half a saucer", "Nobody's owned up."]] },
  { name: "Gravel", tall: 0.72, deep: [6, 19], earth: "#b39468", at: 0.5, finds: [["A wedding ring", "We asked around. It was Manolo's."], ["Horseshoe", "The horse got away."]] },
  { name: "Slate", tall: 0.78, deep: [19, 52], earth: "#525d6c", at: 0.5, finds: [["Trilobite", "460 million years late for lunch."], ["Fool's gold", "We checked twice."]] },
  { name: "Granite", tall: 0.78, deep: [52, 91], earth: "#a59d9b", at: 0.5, finds: [["Quartz", "Took out two drill bits."], ["Drill bit", "One of the two."]] },
];

const FIND: ((g: G, r: number) => void)[] = [
  (g, r) => {
    g.fillStyle = "#d9e34a";
    g.beginPath();
    g.arc(0, 0, r * 0.8, 0, 7);
    g.fill();
    g.strokeStyle = "#f7f8e2";
    g.lineWidth = r * 0.09;
    g.beginPath();
    g.arc(-r * 0.86, 0, r * 0.75, -0.9, 0.9);
    g.stroke();
    g.beginPath();
    g.arc(r * 0.86, 0, r * 0.75, Math.PI - 0.9, Math.PI + 0.9);
    g.stroke();
  },
  (g, r) => {
    g.lineCap = "round";
    g.strokeStyle = "#d98a86";
    g.lineWidth = r * 0.24;
    g.beginPath();
    g.moveTo(-r * 0.9, r * 0.3);
    g.bezierCurveTo(-r * 0.4, -r * 0.9, 0, r * 0.9, r * 0.35, -r * 0.1);
    g.quadraticCurveTo(r * 0.6, -r * 0.6, r * 0.9, -r * 0.3);
    g.stroke();
    g.strokeStyle = "#b96560";
    g.lineWidth = r * 0.26;
    g.beginPath();
    g.moveTo(r * 0.24, r * 0.13);
    g.lineTo(r * 0.36, -r * 0.12);
    g.stroke();
  },
  (g, r) => {
    g.rotate(-0.35);
    g.fillStyle = "#f2ede0";
    g.beginPath();
    g.moveTo(-r * 1.1, r * 0.02);
    g.lineTo(r * 0.45, -r * 0.06);
    g.lineTo(r * 0.42, -r * 0.62);
    g.quadraticCurveTo(r * 0.72, -r * 0.72, r * 0.98, -r * 0.58);
    g.quadraticCurveTo(r * 1.02, r * 0.2, r * 0.66, r * 0.24);
    g.quadraticCurveTo(r * 0.5, r * 0.22, r * 0.4, r * 0.1);
    g.lineTo(-r * 1.1, r * 0.13);
    g.fill();
    g.fillStyle = "#6d4a35";
    g.beginPath();
    g.ellipse(r * 0.71, -r * 0.62, r * 0.23, r * 0.08, 0.05, 0, 7);
    g.fill();
  },
  (g, r) => {
    g.beginPath();
    g.moveTo(-r * 0.9, r * 0.35);
    g.arc(0, r * 0.35, r * 0.9, Math.PI, 0);
    g.lineTo(r * 0.5, r * 0.18);
    g.lineTo(r * 0.24, r * 0.46);
    g.lineTo(-r * 0.12, r * 0.2);
    g.lineTo(-r * 0.46, r * 0.5);
    g.closePath();
    g.fillStyle = "#f3f5f4";
    g.fill();
    g.save();
    g.clip();
    g.strokeStyle = "#2f58b8";
    g.lineWidth = r * 0.07;
    for (const k of [0.8, 0.68]) {
      g.beginPath();
      g.arc(0, r * 0.35, r * k, 0, 7);
      g.stroke();
    }
    g.fillStyle = "#2f58b8";
    for (let i = 0; i < 7; i++) {
      g.beginPath();
      g.ellipse(Math.cos(3.3 + i * 0.42) * r * 0.42, r * 0.35 + Math.sin(3.3 + i * 0.42) * r * 0.42, r * 0.12, r * 0.05, i, 0, 7);
      g.fill();
    }
    g.restore();
  },
  (g, r) => {
    g.strokeStyle = "#8d6412";
    g.lineWidth = r * 0.24;
    g.beginPath();
    g.ellipse(0, r * 0.04, r * 0.6, r * 0.52, 0.2, 0, 7);
    g.stroke();
    g.strokeStyle = "#f3c74c";
    g.lineWidth = r * 0.17;
    g.beginPath();
    g.ellipse(0, 0, r * 0.6, r * 0.52, 0.2, 0, 7);
    g.stroke();
    g.strokeStyle = "#fff4bf";
    g.lineWidth = r * 0.05;
    g.beginPath();
    g.ellipse(0, -r * 0.02, r * 0.63, r * 0.55, 0.2, 3.5, 5);
    g.stroke();
  },
  (g, r) => {
    g.strokeStyle = "#4d4742";
    g.lineCap = "butt";
    g.lineWidth = r * 0.32;
    g.beginPath();
    g.arc(0, 0, r * 0.68, 2.2, 7.22);
    g.stroke();
    g.strokeStyle = "#2c2825";
    g.lineWidth = r * 0.06;
    g.beginPath();
    g.arc(0, 0, r * 0.68, 2.4, 7);
    g.stroke();
  },
  (g, r) => {
    g.fillStyle = "#2b323b";
    g.beginPath();
    g.ellipse(0, 0, r * 0.62, r * 0.94, 0, 0, 7);
    g.fill();
    g.fillStyle = "#8794a3";
    g.beginPath();
    g.ellipse(0, -r * 0.62, r * 0.54, r * 0.3, 0, Math.PI, 0);
    g.quadraticCurveTo(0, -r * 0.36, -r * 0.54, -r * 0.62);
    g.fill();
    for (let i = 0; i < 9; i++) {
      const y = -r * 0.42 + i * r * 0.125;
      const w = r * (0.55 - Math.max(0, i - 2) * 0.05);
      g.fillStyle = i % 2 ? "#7a8796" : "#93a1b0";
      g.beginPath();
      g.moveTo(-w, y + r * 0.08);
      g.quadraticCurveTo(0, y - r * 0.09, w, y + r * 0.08);
      g.lineTo(w * 0.94, y + r * 0.17);
      g.quadraticCurveTo(0, y, -w * 0.94, y + r * 0.17);
      g.fill();
    }
    g.fillStyle = "#a9b6c4";
    g.beginPath();
    g.ellipse(0, r * 0.12, r * 0.14, r * 0.6, 0, 0, 7);
    g.fill();
    g.fillStyle = "#1e242b";
    for (const x of [-0.26, 0.26]) {
      g.beginPath();
      g.ellipse(x * r, -r * 0.66, r * 0.09, r * 0.06, 0, 0, 7);
      g.fill();
    }
  },
  (g, r) => {
    for (const [x, y, s, a] of [[-0.4, 0.2, 0.52, 0.2], [0.26, -0.22, 0.66, -0.3], [0.42, 0.46, 0.36, 0.6]]) {
      g.save();
      g.translate(x * r, y * r);
      g.rotate(a);
      const k = s * r;
      g.fillStyle = "#e9c765";
      g.fillRect(-k / 2, -k / 2, k, k);
      g.fillStyle = "#b98a2c";
      g.beginPath();
      g.moveTo(k / 2, -k / 2);
      g.lineTo(k * 0.74, -k * 0.7);
      g.lineTo(k * 0.74, k * 0.3);
      g.lineTo(k / 2, k / 2);
      g.fill();
      g.fillStyle = "#fff0b2";
      g.beginPath();
      g.moveTo(-k / 2, -k / 2);
      g.lineTo(-k * 0.26, -k * 0.7);
      g.lineTo(k * 0.74, -k * 0.7);
      g.lineTo(k / 2, -k / 2);
      g.fill();
      g.restore();
    }
  },
  (g, r) => {
    for (const [x, h, w, a] of [[-0.42, 0.8, 0.26, -0.42], [0.02, 1.25, 0.36, 0.06], [0.42, 0.9, 0.28, 0.44], [0.18, 0.62, 0.2, 0.85]]) {
      g.save();
      g.translate(x * r * 0.7, r * 0.55);
      g.rotate(a);
      const H = h * r * 1.15;
      const W = w * r;
      g.fillStyle = "#f7f4fb";
      g.beginPath();
      g.moveTo(-W, 0);
      g.lineTo(-W, -H * 0.72);
      g.lineTo(0, -H);
      g.lineTo(0, 0);
      g.fill();
      g.fillStyle = "#c9bfdc";
      g.beginPath();
      g.moveTo(W, 0);
      g.lineTo(W, -H * 0.72);
      g.lineTo(0, -H);
      g.lineTo(0, 0);
      g.fill();
      g.restore();
    }
  },
  (g, r) => {
    g.rotate(0.5);
    g.fillStyle = "#6c7378";
    g.fillRect(-r * 0.34, -r * 0.8, r * 0.68, r * 0.9);
    g.fillStyle = "#3b4145";
    for (let i = 0; i < 4; i++) g.fillRect(-r * 0.34, -r * 0.72 + i * r * 0.22, r * 0.68, r * 0.07);
    g.fillStyle = "#c9ced1";
    g.beginPath();
    g.moveTo(-r * 0.5, r * 0.06);
    g.lineTo(r * 0.5, r * 0.06);
    g.lineTo(r * 0.36, r * 0.6);
    g.lineTo(r * 0.12, r * 0.4);
    g.lineTo(-r * 0.05, r * 0.78);
    g.lineTo(-r * 0.3, r * 0.44);
    g.fill();
  },
];

const FRAG = `
in vec2 uv; out vec4 o; uniform vec2 res; uniform sampler2D tex; uniform float turn, top, bottom, len, cx, R, H;
void main(){
  float W=res.x/res.y*H; vec2 p=vec2(uv.x*W,(1.-uv.y)*H);
  float x=(p.x-cx)/R; float y=p.y;
  if(abs(x)>1.) discard;
  float bow=sqrt(1.-x*x);
  // Seen a touch from above, so rings curve and the ends are round.
  float cy=y-bow*R*.10+R*.05;
  if(cy<top||cy>bottom) discard;
  float a=asin(x); float u=fract(a/6.28318+turn);
  float v=(cy-top)/len;
  vec3 c=texture(tex,vec2(u,1.-v)).rgb;
  float e=1.2/len; float h=dot(texture(tex,vec2(u,1.-v-e)).rgb-texture(tex,vec2(u,1.-v+e)).rgb,vec3(.5));
  float hx=dot(texture(tex,vec2(fract(u+e*.5),1.-v)).rgb-texture(tex,vec2(fract(u-e*.5),1.-v)).rgb,vec3(.5));
  float lit=max(0.,dot(normalize(vec3(x-hx*.7,h*.8,bow+.12)),normalize(vec3(-.55,.38,.74))));
  c*=.26+1.02*lit;
  c+=vec3(1.)*(pow(max(0.,1.-abs(x+.46)*3.2),3.)*.10+pow(lit,22.)*.12);
  c*=smoothstep(1.02,.86,abs(x))*.45+.55;
  o=vec4(clamp(c,0.,1.),1.);
}`;

type Chip = { x: number; y: number; vx: number; vy: number; s: number; c: string; wet: boolean };

function wire(root: HTMLElement, vp: HTMLElement, c: Ctx, mode: Mode): Partial<Wired> {
  still(root);
  const foot = q(root, ".foot");
  const rig = q(root, ".rig");
  const cv = root.querySelector(".rig canvas") as HTMLCanvasElement;
  const layers = [...root.querySelectorAll<HTMLElement>(".layer")];
  const finds = [...root.querySelectorAll<HTMLElement>(".find")];
  const water = q(root, ".water");
  const gauge = q(root, ".gauge");
  const metres = q(root, ".gauge b");
  const word = q(root, ".word");
  const wordBox = q(root, ".wordbox");
  const mark = q(root, ".mark");
  const calm = reducedMotion();
  const tint = layers.map((l) => {
    const v = getComputedStyle(l).getPropertyValue("--c").trim();
    return hex(getComputedStyle(root).getPropertyValue(v.replace(/var\((.*)\)/, "$1")).trim() || v);
  });
  const blue = rgb(root, "--water");
  const tex = document.createElement("canvas");
  let W = 1;
  let H = 1;
  let k = 1;
  let R = 100;
  let cx = 100;
  let len = 1000;
  let turn = 0;
  let spin = 0;
  let bit = 0;
  let last = vp.scrollTop;
  let whirr = 0;
  let speed = 0;
  let struck = false;
  let gush = 0;
  let fresh = true;
  let chips: Chip[] = [];
  let hold: { x: number; t: number } | null = null;
  let tops: number[] = [];
  const said = finds.map(() => -1);

  /** The unrolled skin of the core, painted once per size. */
  const paint = () => {
    const round = 2 * Math.PI * R;
    const TW = Math.round(clamp(round * (mode === "preview" ? 0.8 : 1.4), 380, 1100));
    const s = TW / round;
    tex.width = TW;
    tex.height = Math.min(4000, Math.round(len * s));
    const sy = tex.height / len;
    const g = tex.getContext("2d") as G;
    const r = rng(77);
    g.setTransform(s, 0, 0, sy, 0, 0);
    // Anything near the seam is drawn twice so it wraps.
    const both = (x: number, y: number, fn: () => void) => {
      for (const o of [-round, 0, round]) {
        if (x + o < -R || x + o > round + R) continue;
        g.save();
        g.translate(x + o, y);
        fn();
        g.restore();
      }
    };
    const blob = (x: number, y: number, a: number, b: number, t: number, col: string) => both(x, y, () => {
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(0, 0, a, b, t, 0, 7);
      g.fill();
    });
    const edge = (y: number, amp: number) => (x: number) => y + Math.sin((x / round) * Math.PI * 4 + y) * amp + Math.sin((x / round) * Math.PI * 14 + y * 2) * amp * 0.35;
    LAYERS.forEach((l, i) => {
      const y0 = tops[i];
      const y1 = i < LAYERS.length - 1 ? tops[i + 1] : len;
      const h = y1 - y0;
      const base = mix(hex(l.earth), tint[i], 0.16);
      const top = edge(y0, i ? 7 : 0);
      g.save();
      g.beginPath();
      g.moveTo(-1, y1 + 24);
      for (let x = -1; x <= round + 4; x += 6) g.lineTo(x, top(x));
      g.lineTo(round + 4, y1 + 24);
      g.clip();
      g.fillStyle = css(base);
      g.fillRect(0, y0 - 20, round, h + 50);
      const dark = (a: number) => css(mix(base, [0, 0, 0], 0.55), a);
      const pale = (a: number) => css(mix(base, [1, 1, 1], 0.6), a);
      if (i === 0) {
        for (let n = 0; n < h * 1.6; n++) blob(r() * round, y0 + r() * h, 1 + r() * 4, 1 + r() * 2.6, r() * 3, r() > 0.45 ? dark(0.2 + r() * 0.4) : pale(r() * 0.25));
        g.strokeStyle = pale(0.45);
        for (let n = 0; n < 46; n++) {
          g.lineWidth = 0.6 + r() * 1.3;
          const x = r() * round;
          g.beginPath();
          g.moveTo(x, y0);
          g.bezierCurveTo(x + r() * 20 - 10, y0 + h * 0.2, x + r() * 40 - 20, y0 + h * 0.3, x + r() * 60 - 30, y0 + h * (0.3 + r() * 0.5));
          g.stroke();
        }
        for (let n = 0; n < round * 0.9; n++) {
          g.strokeStyle = css(mix(tint[0], r() > 0.5 ? [0.1, 0.25, 0.05] : [0.8, 0.95, 0.5], r() * 0.45));
          g.lineWidth = 1.6;
          const x = r() * round;
          g.beginPath();
          g.moveTo(x, y0 + 20 + r() * 14);
          g.lineTo(x + r() * 8 - 4, y0);
          g.stroke();
        }
      } else if (i === 1) {
        for (let n = 0; n < 60; n++) {
          g.strokeStyle = r() > 0.5 ? dark(0.05 + r() * 0.13) : pale(0.05 + r() * 0.16);
          g.lineWidth = 2 + r() * 12;
          const y = y0 + r() * h;
          g.beginPath();
          for (let x = 0; x <= round; x += 12) g.lineTo(x, y + Math.sin((x / round) * 6.283 * 2 + n) * 5);
          g.stroke();
        }
        for (let n = 0; n < 220; n++) blob(r() * round, y0 + r() * h, 0.6 + r() * 2.2, 0.6 + r() * 1.4, 0, dark(0.3));
      } else if (i === 2) {
        g.fillStyle = dark(0.45);
        g.fillRect(0, y0, round, h + 30);
        for (let n = 0; n < (round * h) / 95; n++) {
          const a = 3 + r() ** 2 * 17;
          const tone = mix(mix(base, [0.95, 0.9, 0.8], r() * 0.65), [0.4, 0.42, 0.48], r() * 0.45);
          const x = r() * round;
          const y = y0 + r() * h;
          const t = r() * 3;
          blob(x + 1, y + 2, a, a * 0.72, t, dark(0.7));
          blob(x, y, a, a * 0.7, t, css(tone));
          blob(x - a * 0.2, y - a * 0.22, a * 0.5, a * 0.24, t, "rgb(255 255 255 / .16)");
        }
      } else if (i === 3) {
        for (let y = -90; y < h + 90; y += 1.4 + r() * 5) {
          g.strokeStyle = r() > 0.42 ? dark(0.14 + r() * 0.42) : pale(0.06 + r() * 0.3);
          g.lineWidth = 0.5 + r() * 2.2;
          g.beginPath();
          for (let x = 0; x <= round + 6; x += 8) g.lineTo(x, y0 + y + Math.sin((x / round) * 6.283) * 46 + Math.sin(x * 0.09 + y) * 0.8);
          g.stroke();
        }
      } else {
        const tones: RGB[] = [[0.93, 0.9, 0.88], [0.2, 0.19, 0.21], [0.86, 0.66, 0.6], [0.6, 0.58, 0.59]];
        for (let n = 0; n < (round * h) / 13; n++) {
          const a = 1 + r() * 3.4;
          g.fillStyle = css(tones[Math.floor(r() ** 1.3 * 4)], 0.5 + r() * 0.5);
          const x = r() * round;
          const y = y0 + r() * (h + 20);
          g.beginPath();
          for (let m = 0; m < 5; m++) g.lineTo(x + Math.cos(m * 1.26 + n) * a * (0.6 + r() * 0.6), y + Math.sin(m * 1.26 + n) * a * (0.6 + r() * 0.6));
          g.fill();
        }
        g.strokeStyle = "rgb(250 246 252 / .85)";
        g.lineWidth = 9;
        g.beginPath();
        for (let x = 0; x <= round; x += 8) g.lineTo(x, y0 + h * 0.78 + Math.sin((x / round) * 6.283) * h * 0.1 + Math.sin(x * 0.05) * 3);
        g.stroke();
      }
      g.restore();
      // Where the core snapped coming up.
      if (i) {
        for (const f of [0.18, 0.86]) {
          const y = edge(y0 + h * f, 3);
          g.lineWidth = 3.2;
          g.strokeStyle = "rgb(0 0 0 / .62)";
          g.beginPath();
          for (let x = 0; x <= round; x += 5) g.lineTo(x, y(x) + (r() - 0.5) * 1.6);
          g.stroke();
          g.lineWidth = 1;
          g.strokeStyle = "rgb(255 255 255 / .3)";
          g.beginPath();
          for (let x = 0; x <= round; x += 5) g.lineTo(x, y(x) + 2.6);
          g.stroke();
        }
      }
      // Finds: one at the front, one half a turn away, each in its own hole.
      const y = y0 + (layers[i].offsetHeight || h) * l.at;
      [0, 1].forEach((n) => {
        const size = R * 0.44;
        both(round * (n ? 0.5 : 0) + round * 0.0, y, () => {
          g.fillStyle = "rgb(0 0 0 / .34)";
          g.filter = `blur(${size * 0.1 * s}px)`;
          g.beginPath();
          g.ellipse(size * 0.05, size * 0.1, size * 1.12, size * 1.08, 0, 0, 7);
          g.fill();
          g.filter = "none";
          FIND[i * 2 + n](g, size);
        });
      });
    });
    fresh = true;
  };

  const depth = (y: number) => {
    for (let i = 0; i < LAYERS.length; i++) {
      const a = tops[i];
      const b = i < LAYERS.length - 1 ? tops[i + 1] : water.offsetTop;
      if (y < b) return LAYERS[i].deep[0] + (LAYERS[i].deep[1] - LAYERS[i].deep[0]) * clamp((y - a) / (b - a));
    }
    return 91;
  };

  const pose = () => {
    const y = vp.scrollTop - c.top(foot);
    const left = clamp((c.max() - vp.scrollTop) / (H * 0.7));
    // It comes to rest just into the water, near the top of the last panel.
    const rest = water.offsetTop + Math.min(64, H * 0.09) - (foot.offsetHeight - H);
    const screen = left < 1 ? rest + (H * 0.62 - rest) * left : H * 0.62;
    bit = clamp(y + screen, -400, len);
    return { y, screen: bit - y };
  };

  const steel = (g: G, y: number) => {
    const w = R * 1.1;
    const h = R * 0.62;
    const lens = g.createLinearGradient(cx - w, 0, cx + w, 0);
    ["#33383d", "#8f989f", "#eef1f2", "#9aa3a9", "#565e64", "#24282c"].forEach((s, i) => lens.addColorStop([0, 0.16, 0.3, 0.5, 0.78, 1][i], s));
    g.fillStyle = lens;
    g.beginPath();
    g.moveTo(cx - w, y - h);
    g.ellipse(cx, y - h, w, w * 0.1, 0, Math.PI, 0, true);
    g.lineTo(cx + w, y);
    g.ellipse(cx, y, w, w * 0.1, 0, 0, Math.PI);
    g.fill();
    g.strokeStyle = "rgb(0 0 0 / .4)";
    g.lineWidth = 2;
    for (const f of [0.74, 0.2]) {
      g.beginPath();
      g.ellipse(cx, y - h * f, w, w * 0.1, 0, 0, Math.PI);
      g.stroke();
    }
    // Teeth go round with the bit.
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + whirr;
      if (Math.cos(a) < 0) continue;
      const x = cx + Math.sin(a) * w;
      const f = Math.cos(a);
      const t = w * 0.16 * (0.25 + 0.75 * f);
      g.fillStyle = css(mix([0.22, 0.24, 0.26], [0.93, 0.8, 0.42], 0.35 + f * 0.65));
      g.beginPath();
      g.moveTo(x - t / 2, y + f * w * 0.1 - 2);
      g.lineTo(x + t / 2, y + f * w * 0.1 - 2);
      g.lineTo(x + t * 0.3, y + f * w * 0.1 + w * 0.13);
      g.lineTo(x - t * 0.42, y + f * w * 0.1 + w * 0.1);
      g.fill();
    }
    g.strokeStyle = "rgb(255 255 255 / .5)";
    g.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + whirr;
      if (Math.cos(a) < 0.1) continue;
      g.globalAlpha = Math.cos(a) * 0.5;
      g.beginPath();
      g.moveTo(cx + Math.sin(a) * w, y - h * 0.66);
      g.lineTo(cx + Math.sin(a + 0.4) * w, y - h * 0.24);
      g.stroke();
    }
    g.globalAlpha = 1;
  };

  const loop = ticker(root, rig, mode, (dt) => {
    const v = (vp.scrollTop - last) / Math.max(dt, 0.008);
    last = vp.scrollTop;
    speed += (v - speed) * Math.min(1, dt * 9);
    const { y, screen } = pose();
    const g = cv.getContext("2d") as G;
    if (!hold) {
      turn += spin * dt;
      spin *= Math.exp(-dt * 1.8);
      // Settle with something interesting facing front.
      const near = Math.round(turn * 2) / 2;
      if (Math.abs(spin) < 0.25) turn += (near - turn) * Math.min(1, dt * 3.2);
    }
    const shake = calm ? 0 : clamp(Math.abs(speed) / 900, 0, 1) * 1.6;
    const jx = (Math.random() - 0.5) * shake;
    whirr += dt * clamp(speed / 60, -26, 26) + dt * (struck ? 0 : 0.25);
    const drawn = bit > 0;
    let ok = false;
    if (drawn && hasGL()) {
      ok = shade(cv, [{ key: "core", frag: FRAG, tex: { tex }, fresh: fresh ? ["tex"] : [], u: { turn, top: -y, bottom: screen - R * 0.3, len, cx: cx + jx, R, H } }]);
      fresh = false;
    }
    g.setTransform(k, 0, 0, k, 0, 0);
    if (!ok) g.clearRect(0, 0, W, H);
    if (!ok && drawn) g.drawImage(tex, 0, 0, tex.width / 2, tex.height, cx - R, -y, R * 2, len);
    if (drawn) {
      g.save();
      g.translate(jx, 0);
      steel(g, screen + Math.abs(jx));
      g.restore();
    }
    const i = tops.filter((q1) => bit > q1).length - 1;
    const inWater = bit > water.offsetTop + 4;
    if (!calm && drawn && !inWater && Math.abs(speed) > 60 && chips.length < 70) {
      const base = mix(hex(LAYERS[Math.max(0, i)].earth), [0, 0, 0], Math.random() * 0.4);
      const side = Math.random() > 0.5 ? 1 : -1;
      chips.push({ x: cx + side * R * 1.1, y: screen, vx: side * (30 + Math.random() * 150), vy: -80 - Math.random() * 220, s: 2 + Math.random() * R * 0.07, c: css(base), wet: false });
    }
    if (inWater && !struck) {
      struck = true;
      gush = 1.9;
      root.classList.add("struck");
    } else if (bit < water.offsetTop - H * 0.25 && struck) {
      struck = false;
      root.classList.remove("struck");
    }
    if (gush > 0 && !calm) {
      gush -= dt;
      for (let n = 0; n < 7; n++) {
        const side = Math.random() > 0.5 ? 1 : -1;
        const p = clamp(gush / 1.4);
        chips.push({ x: cx + side * R * (0.95 + Math.random() * 0.3), y: screen + 4, vx: side * (20 + Math.random() * R * 1.2), vy: -(260 + Math.random() * H * 1.15) * (0.4 + 0.6 * p), s: 2 + Math.random() * R * 0.09, c: css(mix(blue, [1, 1, 1], 0.25 + Math.random() * 0.55), 0.9), wet: true });
      }
    }
    // Whatever goes up comes back down into the water, never over the words.
    const surface = water.offsetTop - y + 16;
    chips = chips.filter((p) => p.y < H + 20 && (p.vy < 0 || p.y < surface));
    for (const p of chips) {
      p.vy += 1100 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      g.fillStyle = p.c;
      g.beginPath();
      if (p.wet) g.ellipse(p.x, p.y, p.s * 0.75, p.s * (1 + Math.min(1.6, Math.abs(p.vy) / 420)), Math.atan2(p.vy, p.vx) - Math.PI / 2, 0, 7);
      else g.rect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s * 0.8);
      g.fill();
    }
    gauge.style.transform = `translateY(${(screen - R * 0.3).toFixed(1)}px)`;
    gauge.style.opacity = drawn ? "1" : "0";
    const m = depth(bit);
    const text = m < 10 ? m.toFixed(1) : m.toFixed(0);
    if (metres.textContent !== text) metres.textContent = text;
    const face = Math.cos(turn * Math.PI * 2) >= 0 ? 0 : 1;
    finds.forEach((el, n) => {
      const on = calm || bit > tops[n] + layers[n].offsetHeight * LAYERS[n].at + gauge.offsetHeight * 0.75 + 34;
      el.classList.toggle("on", on);
      if (said[n] !== face) {
        said[n] = face;
        const [a, b] = LAYERS[n].finds[face];
        el.innerHTML = `<b>${a}</b><span>${b}</span>`;
      }
    });
    return Math.abs(speed) > 1 || Math.abs(spin) > 0.004 || !!hold || chips.length > 0 || gush > 0 || !struck || Math.abs(turn * 2 - Math.round(turn * 2)) > 0.002;
  });

  const grip = q(root, ".grip");
  grip.addEventListener("pointerdown", (e) => {
    hold = { x: at(rig, e).x, t: performance.now() };
    spin = 0;
    grip.setPointerCapture(e.pointerId);
    loop.wake();
  });
  grip.addEventListener("pointermove", (e) => {
    if (!hold) return;
    const x = at(rig, e).x;
    const d = -(x - hold.x) / (R * Math.PI * 2) * 1.5;
    const t = performance.now();
    turn += d;
    spin = spin * 0.6 + (d / Math.max(0.008, (t - hold.t) / 1000)) * 0.4;
    hold = { x, t };
    loop.wake();
  });
  const up = () => {
    if (!hold) return;
    if (performance.now() - hold.t > 100) spin = 0;
    hold = null;
    loop.wake();
  };
  grip.addEventListener("pointerup", up);
  grip.addEventListener("pointercancel", up);
  grip.addEventListener("click", (e) => {
    // Keyboard: half a turn, to whatever's round the back.
    if (e.detail === 0) {
      spin = calm ? 0 : 1.05;
      if (calm) turn += 0.5;
      loop.wake();
    }
  });

  const size = () => {
    W = rig.clientWidth;
    H = rig.clientHeight;
    k = density(mode, 2);
    fitCanvas(cv, k, rig);
    R = mark.offsetWidth / 2;
    cx = mark.offsetLeft + R;
    tops = layers.map((l) => l.offsetTop);
    len = water.offsetTop + Math.min(64, H * 0.09);
    fitName(word, wordBox, word.dataset.name ?? "", H * 0.3, H * (W < 720 ? 0.34 : 0.3), 0.82);
    paint();
    loop.wake();
  };
  let was = "";
  void loadFont(getComputedStyle(word).fontFamily, word.dataset.name ?? "", "700").then(() => root.isConnected && size());
  return {
    start: () => Math.max(0, c.top(foot) - c.H() * 0.5),
    fit() {
      const now = `${rig.clientWidth}x${rig.clientHeight}x${foot.offsetHeight}`;
      if (now === was) return;
      was = now;
      size();
    },
    update() {
      loop.poke();
      loop.wake();
    },
    auto(t) {
      if (t > 900 && t < 960) spin = 1.05;
    },
    stop() {
      loop.stop();
      forget(tex);
    },
  };
}

const RIG = '<svg class="derrick" viewBox="0 0 120 260" aria-hidden="true"><path d="M60 4L22 258M60 4l38 254M34 178h52M43 118h34M50 68h20M34 178l43-60M86 178l-43-60M43 118l27-50M77 118L50 68M28 218h64M34 178l58 40M86 178l-58 40" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><circle cx="60" cy="8" r="7" fill="currentColor"/><path d="M60 8v250" stroke="currentColor" stroke-width="3"/><path d="M10 252h100v8H10z" fill="currentColor"/></svg>';

export const core: FooterDemo = {
  id: "core",
  title: "Core sample",
  brand: "Pozo Fondo",
  who: "a firm that drills wells",
  tags: ["Scroll to drill", "Spin the core", "Ten finds"],
  desc: "Scrolling drills. The bit chews down through turf, clay, gravel, slate and granite, with a depth counter beside it and something stuck in every layer. Spin the core to see what's round the back. At ninety-one metres it hits water, and there are the name, the number and the button.",
  hint: "Scroll to drill. Drag the core to spin it.",
  pals: [
    { n: "Survey map", v: { "--sky": "#f7f6f2", "--l0": "#a9d68c", "--l1": "#f6b48e", "--l2": "#ffe58a", "--l3": "#b7a6dc", "--l4": "#f48fa0", "--water": "#4cc3ee", "--ink": "#211a35", "--btn": "#211a35", "--on": "#ffffff" } },
    { n: "Field", v: { "--sky": "#e9f1ee", "--l0": "#4f9b4a", "--l1": "#d9703d", "--l2": "#e6bd74", "--l3": "#8fa3b4", "--l4": "#c9c2bd", "--water": "#2fb1c9", "--ink": "#10201a", "--btn": "#10201a", "--on": "#eafcff" } },
    { n: "Blueprint", v: { "--sky": "#f0f4ff", "--l0": "#3a68e0", "--l1": "#3059cb", "--l2": "#2850bd", "--l3": "#1f43a6", "--l4": "#18378f", "--water": "#7fe0ff", "--ink": "#ffffff", "--btn": "#0c1d52", "--on": "#ffffff", "--wink": "#0c1d52" } },
  ],
  sw: (p) => [p["--l0"], p["--l2"], p["--water"]],
  build: (n, s) => `<div class="core">
<section class="pre"><h3>There's water under most things. The trick is how far.</h3><p>${esc(n)} has been making holes in other people's fields since 1974.</p>${RIG}</section>
<footer class="foot">
 <div class="rig"><canvas aria-hidden="true"></canvas><i class="mark"></i><button class="grip" type="button" aria-label="Turn the core round"></button><p class="gauge" aria-hidden="true"><b>0</b><span>m</span></p></div>
 ${LAYERS.map((l, i) => `<section class="layer l${i}" style="--c:var(--l${i});--t:${l.tall};--at:${l.at}"><h4>${l.name}</h4><p class="find"><b>${l.finds[0][0]}</b><span>${l.finds[0][1]}</span></p></section>`).join("")}
 <section class="water"><svg class="wave" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40V22c50-24 100-24 150 0s100 24 150 0 100-24 150 0 100 24 150 0 100-24 150 0 100 24 150 0 100-24 150 0 100 24 150 0v18z"/></svg>
  <div class="hit"><h4>Water, at ninety-one metres.</h4><p>Yours might be nearer. We'll come and tell you what we think for nothing.</p><a class="btn" href="#" data-demo>Ask about your field</a></div>
  <div class="base"><p>Mon to Fri, 8 till 5</p><p><a href="#">600 555 091</a></p><p><a href="#">hola@${s}.es</a></p><p><a href="#">Prices</a><a href="#">Permits</a></p></div>
  <div class="wordbox"><div class="word" data-name="${esc(n)}">${esc(n)}</div></div>
 </section>
</footer></div>`,
  css: `
.core{--cw:20cqw;--cx:39cqw;background:var(--sky);color:var(--ink);font-family:var(--fx-plexmono),"IBM Plex Mono",monospace;letter-spacing:-.03em;
 & a:focus-visible,& button:focus-visible{outline:3px solid currentColor;outline-offset:3px}
 & .pre{position:relative;min-height:calc(var(--h)*.86);padding:max(26px,3.4cqw) max(18px,3cqw);background:var(--sky);color:#1c1a2b;overflow:hidden}
 & .pre h3{max-width:17ch;font:700 clamp(52px,9.6cqw,158px)/.84 var(--fx-saira),"Saira Extra Condensed",sans-serif;letter-spacing:-.025em}
 & .pre p{position:absolute;right:max(18px,3cqw);bottom:max(26px,3cqw);max-width:30ch;font-size:clamp(16px,1.3cqw,19px);line-height:1.45}
 & .derrick{position:absolute;left:var(--cx);bottom:0;height:34%;translate:-50% 0;color:#1c1a2b}
 & .foot{position:relative}
 & .rig{position:sticky;top:0;height:var(--h);margin-bottom:calc(var(--h)*-1);z-index:3;pointer-events:none;overflow:hidden}
 & canvas{position:absolute;inset:0;width:100%;height:100%}
 & .mark{position:absolute;top:0;left:var(--cx);width:var(--cw);height:1px;margin-left:calc(var(--cw)*-.5)}
 & .grip{position:absolute;top:0;left:calc(var(--cx) - var(--cw)*.5);width:var(--cw);height:60%;border:0;padding:0;background:none;pointer-events:auto;touch-action:pan-y;cursor:ew-resize;-webkit-tap-highlight-color:transparent}
 & .gauge{position:absolute;top:0;left:calc(var(--cx) + var(--cw)*.5 + max(14px,2cqw));display:flex;align-items:baseline;gap:.08em;translate:0 -50%;font:700 clamp(64px,9cqw,150px)/.8 var(--fx-saira),"Saira Extra Condensed",sans-serif;letter-spacing:-.03em;font-variant-numeric:tabular-nums;will-change:transform}
 &.struck .gauge{color:var(--wink,var(--ink))}
 & .gauge span{font-size:.45em;letter-spacing:0}
 & .layer{position:relative;height:max(calc(340px*var(--t)*1.3),calc(var(--h)*var(--t)));background:var(--c)}
 & .layer::before{content:"";position:absolute;left:0;right:0;top:-13px;height:14px;background:var(--c);clip-path:polygon(0 60%,6% 20%,13% 70%,22% 10%,31% 55%,38% 30%,47% 80%,55% 15%,64% 50%,72% 0,81% 60%,90% 25%,100% 70%,100% 100%,0 100%)}
 & .layer h4{position:absolute;left:max(16px,2.6cqw);bottom:.02em;font:700 clamp(92px,17cqw,290px)/.78 var(--fx-saira),"Saira Extra Condensed",sans-serif;letter-spacing:-.035em;color:color-mix(in srgb,var(--c),var(--ink) 17%)}
 & .l0 h4,& .l1 h4{bottom:.05em}
 & .find{position:absolute;top:calc(var(--at)*100%);left:calc(var(--cx) + var(--cw)*.5 + max(14px,2cqw));right:16px;display:grid;gap:4px;translate:0 -50%;padding-left:calc(max(34px,5cqw) + 12px);font-size:clamp(15px,1.25cqw,18px);line-height:1.35}
 & .find::before{content:"";position:absolute;left:calc(max(14px,2cqw)*-1 - var(--cw)*.2);top:50%;width:calc(max(34px,5cqw) + max(14px,2cqw) + var(--cw)*.2);height:2px;background:currentColor;transform-origin:0 0;transform:scaleX(0);transition:transform .5s cubic-bezier(.2,.9,.2,1)}
 & .find b{font:700 clamp(26px,2.9cqw,46px)/.95 var(--fx-saira),"Saira Extra Condensed",sans-serif;letter-spacing:-.015em}
 & .find>*{clip-path:inset(0 100% 0 0);transition:clip-path .45s cubic-bezier(.3,.8,.3,1)}
 & .find.on::before{transform:none}
 & .find.on>*{clip-path:inset(0 -4% -10% 0);transition-delay:.18s}
 & .water{position:relative;display:grid;grid-template-columns:1fr auto;grid-template-rows:1fr auto;align-items:end;gap:max(14px,1.6cqw) 4cqw;height:max(560px,calc(var(--h)*.82));padding:0 max(16px,2.6cqw) 0;background:linear-gradient(var(--water),color-mix(in srgb,var(--water),#003a78 26%));color:var(--wink,var(--ink));overflow:clip;overflow-clip-margin:40px}
 & .hit,& .base,& .wordbox{position:relative;z-index:4}
 & .wave{position:absolute;left:-10%;top:-20px;width:120%;height:22px;fill:var(--water);animation:core-wave 5s ease-in-out infinite alternate}
 & .hit{grid-column:1/-1;align-self:center;display:grid;grid-template-columns:1.5fr 1fr auto;align-items:end;gap:14px 3.4cqw;margin-top:max(84px,9.4cqw)}
 & .hit h4{font:700 clamp(46px,6.2cqw,100px)/.84 var(--fx-saira),"Saira Extra Condensed",sans-serif;letter-spacing:-.025em}
 & .hit p{font-size:clamp(15px,1.2cqw,18px);line-height:1.4}
 & .btn{display:grid;place-items:center;min-height:60px;padding:0 1.1em;background:var(--btn);color:var(--on);font:700 clamp(24px,2.1cqw,33px)/1 var(--fx-saira),"Saira Extra Condensed",sans-serif;letter-spacing:0}
 & .base{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0 26px;padding-top:8px;border-top:2px solid currentColor;font-size:clamp(15px,1.15cqw,17px)}
 & .base a{display:inline-block;padding:9px 0}
 & .base a+a{margin-left:20px}
 & .wordbox{grid-column:1/-1;height:auto;overflow:hidden;padding-top:.5cqw}
 & .word{font:700 200px/.82 var(--fx-saira),"Saira Extra Condensed",sans-serif;letter-spacing:-.035em;margin:0 0 -.06em -.03em;color:color-mix(in srgb,var(--water),#fff 78%)}
 @container (max-width:720px){
  &{--cw:104px;--cx:70px}
  & .pre h3{font-size:62px}
  & .pre{min-height:max(470px,calc(var(--h)*.9))}
  & .pre p{left:148px;right:18px;bottom:22px}
  & .derrick{height:170px}
  & .layer h4{left:auto;right:12px;font-size:112px}
  & .find{right:14px;padding-left:38px}
  & .find::before{width:46px;left:-22px}
  & .find b{font-size:29px}
  & .gauge{font-size:84px}
  & .water{height:auto;min-height:max(560px,calc(var(--h)*.88))}
  & .hit{grid-template-columns:1fr;gap:12px;margin-top:96px;align-self:end}
  & .hit h4{font-size:52px}
  & .base{display:grid;grid-template-columns:auto auto;gap:0 12px}
  & .base p:nth-child(even){text-align:right}
  & .base a{display:inline-flex;align-items:center;min-height:44px;padding-top:0;padding-bottom:0}
  & .base p:last-child a+a{display:none}
 }
}
@keyframes core-wave{from{transform:translateX(-4%)}to{transform:translateX(4%)}}
@media (prefers-reduced-motion:reduce){.core .wave{animation:none}}
`,
  wire,
};
