import { program } from "../navs/showpiece";
import { clamp, seeded } from "../transitions/motion";

// A heap of washing. Each thing's a net of weights that won't stretch, falls the
// way cloth falls, and lands on whatever got there first. One unit's about the
// width of a T-shirt.

export type Kind = { id: string; name: string; kg: number; w: number; h: number; stiff: number; say: string };
export const KINDS: Kind[] = [
  { id: "tee", name: "T-shirt", kg: 0.2, w: 1.05, h: 1.0, stiff: 0.02, say: "We’ll iron it if you ask nicely." },
  { id: "jeans", name: "Jeans", kg: 0.8, w: 0.86, h: 1.55, stiff: 0.1, say: "We go through the pockets. You’d be surprised." },
  { id: "towel", name: "Towel", kg: 0.6, w: 0.95, h: 1.4, stiff: 0.07, say: "It’ll come back softer than you left it." },
  { id: "jumper", name: "Jumper", kg: 0.5, w: 1.2, h: 1.05, stiff: 0.08, say: "Cold wash, dried flat. We know." },
  { id: "sheets", name: "Sheets", kg: 1.4, w: 1.75, h: 1.5, stiff: 0.03, say: "The fitted one too. Don’t ask how we fold it." },
  { id: "socks", name: "Socks", kg: 0.1, w: 0.62, h: 0.7, stiff: 0.05, say: "Two in, two out. We count them." },
];
export const DISH = 1.72;
const NX = 7;
const NY = 7;
const N = NX * NY;
type G = CanvasRenderingContext2D;

/* ---------- What it looks like laid out flat ---------- */

const TEX = 256;
function paint(id: string) {
  const c = document.createElement("canvas");
  c.width = c.height = TEX;
  const g = c.getContext("2d")!;
  const s = (d: string, fill?: string, line?: string, w = 3) => {
    const p = new Path2D(d);
    if (fill) {
      g.fillStyle = fill;
      g.fill(p);
    }
    if (line) {
      g.strokeStyle = line;
      g.lineWidth = w;
      g.stroke(p);
    }
    return p;
  };
  const within = (p: Path2D, draw: () => void) => {
    g.save();
    g.clip(p);
    draw();
    g.restore();
  };
  g.lineJoin = g.lineCap = "round";
  if (id === "tee") {
    const p = s("M84 8C104 34 152 34 172 8L226 26L252 92L208 112L206 250H50L48 112L4 92L30 26Z", "#fffaf0");
    within(p, () => {
      g.fillStyle = "#e23d3d";
      for (let y = 44; y < 256; y += 34) g.fillRect(0, y, 256, 15);
    });
    s("M84 8C104 34 152 34 172 8", undefined, "#e23d3d", 9);
    s("M48 112L50 60M208 112L206 60", undefined, "rgb(60 20 20 / 0.3)", 3);
  } else if (id === "jeans") {
    const p = s("M22 6H234L250 250H150L128 92L106 250H6Z", "#2f5fa8");
    within(p, () => {
      const r = seeded(3);
      for (let i = 0; i < 1500; i++) {
        g.fillStyle = r() < 0.5 ? "rgb(255 255 255 / 0.09)" : "rgb(10 20 60 / 0.12)";
        g.fillRect(r() * 256, r() * 256, 2, 8);
      }
      const f = g.createRadialGradient(56, 150, 4, 56, 150, 70);
      f.addColorStop(0, "rgb(220 236 255 / 0.42)");
      f.addColorStop(1, "rgb(220 236 255 / 0)");
      g.fillStyle = f;
      g.fillRect(0, 60, 256, 190);
      g.fillStyle = "#24497f";
      g.fillRect(0, 0, 256, 26);
    });
    s("M34 32C38 62 70 66 88 34M222 32C218 62 186 66 168 34M128 28V92", undefined, "#eab04a", 3.4);
    s("M16 236H102M154 236H242", undefined, "#eab04a", 3);
    s("M122 13a6 6 0 1 0 12 0a6 6 0 1 0-12 0", "#e9c06a");
  } else if (id === "towel") {
    s("M6 10H250V246H6Z", "#ffcf3d");
    const r = seeded(5);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = r() < 0.5 ? "rgb(255 255 255 / 0.2)" : "rgb(150 90 0 / 0.13)";
      g.fillRect(6 + r() * 242, 10 + r() * 234, 3, 3);
    }
    g.fillStyle = "#fffaf0";
    for (const y of [34, 54, 196, 216]) g.fillRect(6, y, 244, 10);
    for (let x = 10; x < 250; x += 9) s(`M${x} 8V0M${x} 248V256`, undefined, "#fffaf0", 3);
  } else if (id === "jumper") {
    const p = s("M88 14C106 34 150 34 168 14L214 32C238 90 250 160 252 224L206 232L196 120L196 250H60L60 120L50 232L4 224C6 160 18 90 42 32Z", "#7b3fa0");
    within(p, () => {
      for (let y = 0; y < 256; y += 11)
        for (let x = 0; x < 256; x += 11) {
          const band = y > 84 && y < 150;
          const dot = band && ((x / 11 + y / 11) % 4 < 1.5 || (y > 106 && y < 128 && (x / 11) % 3 < 1.5));
          s(`M${x} ${y}l5.5 7l5.5 -7`, undefined, dot ? "#ffd98a" : "rgb(255 255 255 / 0.17)", dot ? 5.4 : 3);
        }
      g.fillStyle = "rgb(40 0 70 / 0.28)";
      g.fillRect(0, 234, 256, 22);
    });
    s("M88 14C106 34 150 34 168 14", undefined, "#5a2a7c", 11);
  } else if (id === "sheets") {
    s("M2 2H254V254H2Z", "#bfe0ff");
    g.fillStyle = "#fffdf6";
    for (let y = 14; y < 256; y += 38) for (let x = (y / 38) % 2 < 1 ? 14 : 33; x < 256; x += 38) {
      for (let k = 0; k < 5; k++) {
        g.beginPath();
        g.arc(x + Math.cos(k * 1.257) * 6, y + Math.sin(k * 1.257) * 6, 4.6, 0, 7);
        g.fill();
      }
      g.fillStyle = "#ffb52e";
      g.beginPath();
      g.arc(x, y, 3.6, 0, 7);
      g.fill();
      g.fillStyle = "#fffdf6";
    }
    s("M2 18H254M2 238H254", undefined, "#7fb4e6", 3);
  } else {
    for (const [x, col, toe] of [[0, "#ff7a2f", "#fffaf0"], [128, "#12806f", "#ffd23f"]] as const) {
      const p = s(`M${x + 14} 6H${x + 78}V132C${x + 84} 160 ${x + 122} 180 ${x + 120} 214C${x + 118} 248 ${x + 70} 254 ${x + 44} 236C${x + 18} 218 ${x + 14} 180 ${x + 14} 150Z`, col);
      within(p, () => {
        g.fillStyle = toe;
        g.fillRect(x, 0, 128, 26);
        g.beginPath();
        g.arc(x + 112, 226, 32, 0, 7);
        g.arc(x + 24, 196, 26, 0, 7);
        g.fill();
        for (let y = 48; y < 130; y += 24) g.fillRect(x, y, 128, 9);
      });
    }
  }
  return c;
}

/* ---------- The heap ---------- */

export type Item = { kind: number; p: Float32Array; o: Float32Array; links: Float32Array; landed: boolean; lost: boolean; still: number };
const PAIRS: [number, number, number][] = [];
for (let y = 0; y < NY; y++)
  for (let x = 0; x < NX; x++) {
    const i = y * NX + x;
    for (const [dx, dy, k] of [[1, 0, 0], [0, 1, 0], [1, 1, 1], [-1, 1, 1], [2, 0, 2], [0, 2, 2]]) if (x + dx >= 0 && x + dx < NX && y + dy < NY) PAIRS.push([i, (y + dy) * NX + x + dx, k]);
  }

export function drop(kind: number, x: number, y: number, a: number, seed: number): Item {
  const k = KINDS[kind];
  const r = seeded(seed);
  const p = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    const u = ((i % NX) / (NX - 1) - 0.5) * k.w;
    const v = (Math.floor(i / NX) / (NY - 1) - 0.5) * k.h;
    p[i * 2] = x + u * Math.cos(a) - v * Math.sin(a) + (r() - 0.5) * 0.03;
    p[i * 2 + 1] = y + u * Math.sin(a) + v * Math.cos(a) + (r() - 0.5) * 0.03;
  }
  const o = p.slice();
  for (let i = 0; i < N; i++) o[i * 2 + 1] -= 0.03;
  const [sx, sy] = [k.w / (NX - 1), k.h / (NY - 1)];
  const links = new Float32Array(PAIRS.map(([i, j]) => Math.hypot(((j % NX) - (i % NX)) * sx, (Math.floor(j / NX) - Math.floor(i / NX)) * sy)));
  return { kind, p, o, links, landed: false, lost: false, still: 0 };
}

/** How high the dish is, out from its middle. Rims curl up. */
export const dish = (x: number) => -0.3 * clamp((Math.abs(x) - 1.05) / 0.67) ** 2;
const FAT = 0.145;
const SELF = 0.085;

/** A tick. `sink` is how far the dish has gone down. Says how much is still moving. */
export function tumble(items: Item[], sink: number, grab: null | { item: Item; i: number; x: number; y: number }, dt: number, floor: number) {
  const h = dt / 2;
  let most = 0;
  for (let s = 0; s < 2; s++) {
    for (const q of items) {
      const drag = Math.exp(-h * (q.landed ? 4.2 : 1));
      for (let i = 0; i < N * 2; i += 2) {
        const vx = clamp((q.p[i] - q.o[i]) * drag, -0.2, 0.2);
        const vy = clamp((q.p[i + 1] - q.o[i + 1]) * drag, -0.2, 0.2);
        q.o[i] = q.p[i];
        q.o[i + 1] = q.p[i + 1];
        q.p[i] += vx;
        q.p[i + 1] += vy + 15 * h * h;
        most = Math.max(most, (Math.abs(vx) + Math.abs(vy)) / h);
      }
    }
    for (let n = 0; n < 4; n++) {
      for (const q of items) {
        const stiff = KINDS[q.kind].stiff;
        PAIRS.forEach(([a, b, t], k) => {
          const i = a * 2;
          const j = b * 2;
          const dx = q.p[j] - q.p[i];
          const dy = q.p[j + 1] - q.p[i + 1];
          const d = Math.hypot(dx, dy) || 1e-5;
          const l = q.links[k];
          // It won't stretch. It'll fold as much as you like.
          const w = d > l ? (t ? 0.4 : 0.5) : t === 2 ? stiff : t ? 0.04 : 0.12;
          const m = ((d - l) / d) * w;
          q.p[i] += dx * m;
          q.p[i + 1] += dy * m;
          q.p[j] -= dx * m;
          q.p[j + 1] -= dy * m;
        });
      }
      if (n % 2) {
        // Who's touching whom.
        const grid = new Map<number, [Item, number][]>();
        const key = (x: number, y: number) => (Math.floor(x / FAT) + 400) * 1000 + Math.floor(y / FAT) + 400;
        for (const q of items) {
          for (let a = 0; a < N; a++) {
            const x = q.p[a * 2];
            const y = q.p[a * 2 + 1];
            const c = key(x, y);
            for (const k of [c, c - 1, c - 1000, c - 1001, c - 999, c + 1, c + 1000, c + 1001, c + 999])
              for (const [o, b] of grid.get(k) ?? []) {
                const own = o === q;
                if (own && Math.abs((a % NX) - (b % NX)) < 2 && Math.abs(Math.floor(a / NX) - Math.floor(b / NX)) < 2) continue;
                const dx = q.p[a * 2] - o.p[b * 2];
                const dy = q.p[a * 2 + 1] - o.p[b * 2 + 1];
                const d = Math.hypot(dx, dy) || 1e-5;
                const r = own ? SELF : FAT;
                if (d >= r) continue;
                const m = ((r - d) / d) * 0.42;
                q.p[a * 2] += dx * m;
                q.p[a * 2 + 1] += dy * m;
                o.p[b * 2] -= dx * m;
                o.p[b * 2 + 1] -= dy * m;
                if (!own) {
                  if (o.landed) q.landed = true;
                  // Cotton on cotton doesn't slide much.
                  const rx = (q.p[a * 2] - q.o[a * 2] - (o.p[b * 2] - o.o[b * 2])) * 0.16;
                  q.p[a * 2] -= rx;
                  o.p[b * 2] += rx;
                }
              }
            const list = grid.get(c);
            if (list) list.push([q, a]);
            else grid.set(c, [[q, a]]);
          }
        }
      }
      for (const q of items)
        for (let i = 0; i < N * 2; i += 2) {
          const x = q.p[i];
          if (Math.abs(x) > DISH) continue;
          const y = dish(x) + sink - 0.05;
          if (q.p[i + 1] > y && q.p[i + 1] < y + 0.5) {
            const sl = (dish(x + 0.02) - dish(x - 0.02)) / 0.04;
            q.p[i] += sl * (q.p[i + 1] - y) * 0.5;
            q.p[i + 1] = y;
            q.o[i] += (q.p[i] - q.o[i]) * 0.5;
            q.landed = true;
          }
        }
      if (grab) {
        const q = grab.item;
        q.p[grab.i * 2] += (grab.x - q.p[grab.i * 2]) * 0.6;
        q.p[grab.i * 2 + 1] += (grab.y - q.p[grab.i * 2 + 1]) * 0.6;
      }
    }
  }
  for (const q of items) {
    let my = 0;
    let mx = 0;
    for (let i = 0; i < N * 2; i += 2) {
      mx += q.p[i] / N;
      my += q.p[i + 1] / N;
    }
    if (Math.abs(mx) > DISH + 0.1 || my > sink + 0.35) q.landed = false;
    if (my > floor) q.lost = true;
  }
  return most;
}

/** The nearest bit of the nearest thing. */
export function reach(items: Item[], x: number, y: number) {
  let best: null | { item: Item; i: number } = null;
  let far = 0.2;
  for (const q of items)
    for (let i = 0; i < N; i++) {
      const d = Math.hypot(q.p[i * 2] - x, q.p[i * 2 + 1] - y);
      if (d <= far) {
        far = d;
        best = { item: q, i };
      }
    }
  return best;
}

const VS = `attribute vec2 p;attribute vec2 t;attribute vec3 n;uniform vec2 res,at,off;uniform float k;varying vec2 uv;varying vec3 m;
void main(){uv=t;m=n;vec2 q=(p*k+at+off)/res*2.-1.;gl_Position=vec4(q.x,-q.y,0.,1.);}`;
const FS = `precision mediump float;uniform sampler2D tx;uniform float shade;varying vec2 uv;varying vec3 m;
void main(){vec4 c=texture2D(tx,uv);if(c.a<.02)discard;
  if(shade>0.){gl_FragColor=vec4(vec3(0.,.12,.12)*shade*c.a,shade*c.a);return;}
  vec3 n=normalize(vec3(m.xy,max(.18,abs(m.z))));float l=dot(n,normalize(vec3(-.5,-.62,.6)));
  vec3 o=c.rgb*(.36+.86*clamp(l,0.,1.));
  // Inside out, it's paler.
  o=mix(o,o*.72+vec3(.12)*c.a,step(m.z,0.)*.75);
  gl_FragColor=vec4(o,c.a);}`;

export function basket(cv: HTMLCanvasElement) {
  const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) return null;
  const { p, u } = program(gl, VS, FS);
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  const data = new Float32Array(N * 7);
  for (let i = 0; i < N; i++) {
    data[i * 7 + 2] = (i % NX) / (NX - 1);
    data[i * 7 + 3] = Math.floor(i / NX) / (NY - 1);
  }
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
  ([["p", 2, 0], ["t", 2, 8], ["n", 3, 16]] as const).forEach(([name, size, off]) => {
    const l = gl.getAttribLocation(p, name);
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, size, gl.FLOAT, false, 28, off);
  });
  const idx: number[] = [];
  for (let y = 0; y < NY - 1; y++)
    for (let x = 0; x < NX - 1; x++) {
      const a = y * NX + x;
      idx.push(a, a + 1, a + NX, a + 1, a + NX + 1, a + NX);
    }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);
  const tex = KINDS.map((k) => {
    const x = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, x);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paint(k.id));
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return x;
  });
  return (items: Item[], x: number, y: number, k: number) => {
    gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u("res"), cv.width, cv.height);
    gl.uniform2f(u("at"), x, y);
    gl.uniform1f(u("k"), k);
    for (const q of items) {
      const kd = KINDS[q.kind];
      const [sx, sy] = [kd.w / (NX - 1), kd.h / (NY - 1)];
      for (let i = 0; i < N; i++) {
        const cx = i % NX;
        const cy = Math.floor(i / NX);
        const l = (cx ? i - 1 : i) * 2;
        const r = (cx < NX - 1 ? i + 1 : i) * 2;
        const a = (cy ? i - NX : i) * 2;
        const b = (cy < NY - 1 ? i + NX : i) * 2;
        const du = [q.p[r] - q.p[l], q.p[r + 1] - q.p[l + 1]];
        const dv = [q.p[b] - q.p[a], q.p[b + 1] - q.p[a + 1]];
        const fu = clamp(Math.hypot(du[0], du[1]) / (sx * ((r - l) / 2)));
        const fv = clamp(Math.hypot(dv[0], dv[1]) / (sy * ((b - a) / 2 / NX)));
        // If it's shorter than it should be, the rest of it's folded towards you or away.
        const su = Math.sqrt(1 - fu * fu) * (cx % 2 ? 1 : -1);
        const sv = Math.sqrt(1 - fv * fv) * (cy % 2 ? 1 : -1);
        const z = (du[0] * dv[1] - du[1] * dv[0]) / (4 * sx * sy);
        const o = i * 7;
        data[o] = q.p[i * 2];
        data[o + 1] = q.p[i * 2 + 1];
        data[o + 4] = su * 0.85 + sv * 0.25;
        data[o + 5] = sv * 0.85 - su * 0.25;
        data[o + 6] = z > 0 ? 0.35 + Math.min(1, z) * 0.65 : -0.35 + Math.max(-1, z) * 0.65;
      }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
      gl.bindTexture(gl.TEXTURE_2D, tex[q.kind]);
      for (const [ox, oy, sh] of [[0.05, 0.09, 0.13], [0.025, 0.045, 0.17], [0, 0, 0]]) {
        gl.uniform2f(u("off"), ox * k, oy * k);
        gl.uniform1f(u("shade"), sh);
        gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      }
    }
  };
}

/* ---------- The scale ---------- */

export const MAX = 8;
const TURN = Math.PI * 1.56;
export const angleOf = (kg: number) => -Math.PI / 2 - TURN / 2 + (kg / MAX) * TURN;

/** Everything about it that doesn't move. Drawn round the middle of the dial, in the same units. */
export function machine(g: G, font: string, each: number) {
  const s = (d: string, fill: string | CanvasGradient) => {
    g.fillStyle = fill;
    g.fill(new Path2D(d));
  };
  g.fillStyle = "rgb(0 60 56 / 0.3)";
  g.beginPath();
  g.ellipse(0.1, 1.17, 1.5, 0.11, 0, 0, 7);
  g.fill();
  const f = g.createLinearGradient(-1.25, 0, 1.25, 0);
  f.addColorStop(0, "#c62f14");
  f.addColorStop(0.16, "#ff6a44");
  f.addColorStop(0.3, "#ff5630");
  f.addColorStop(0.8, "#ee4420");
  f.addColorStop(1, "#ac250d");
  s("M-0.62 -1.12H0.62C1.02 -1.12 1.16 -0.9 1.2 -0.55L1.34 0.98C1.36 1.12 1.28 1.18 1.18 1.18H-1.18C-1.28 1.18 -1.36 1.12 -1.34 0.98L-1.2 -0.55C-1.16 -0.9 -1.02 -1.12 -0.62 -1.12Z", f);
  s("M-0.56 -1.07H0.5C0.7 -1.06 0.82 -1.02 0.9 -0.95C0.4 -1.02 -0.4 -1.02 -0.92 -0.93C-0.84 -1.02 -0.74 -1.07 -0.56 -1.07Z", "rgb(255 255 255 / 0.4)");
  s("M-1.12 1.18H-0.84V1.24H-1.12ZM0.84 1.18H1.12V1.24H0.84Z", "#0b2b2a");
  // Chrome, glass, card.
  const ring = g.createLinearGradient(-0.9, -0.9, 0.9, 0.9);
  ring.addColorStop(0, "#ffffff");
  ring.addColorStop(0.35, "#a9b8ba");
  ring.addColorStop(0.55, "#f4fafa");
  ring.addColorStop(1, "#6d7f82");
  const disc = (r: number, fill: string | CanvasGradient) => {
    g.fillStyle = fill;
    g.beginPath();
    g.arc(0, 0, r, 0, 7);
    g.fill();
  };
  disc(1.0, "rgb(90 10 0 / 0.35)");
  disc(0.97, ring);
  disc(0.89, "#fffaf0");
  g.textAlign = "center";
  g.textBaseline = "middle";
  for (let i = 0; i <= MAX * 10; i++) {
    const a = angleOf(i / 10);
    const big = i % 10 === 0;
    const mid = i % 5 === 0;
    g.strokeStyle = big ? "#0b2b2a" : "rgb(11 43 42 / 0.55)";
    g.lineWidth = big ? 0.022 : 0.01;
    const r = big ? 0.72 : mid ? 0.77 : 0.8;
    g.beginPath();
    g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    g.lineTo(Math.cos(a) * 0.85, Math.sin(a) * 0.85);
    g.stroke();
    if (big) {
      g.fillStyle = "#e23d1c";
      g.save();
      g.translate(Math.cos(a) * 0.575, Math.sin(a) * 0.575);
      g.scale(0.01, 0.01);
      g.font = `400 14.5px ${font}`;
      g.fillText(`€${(i / 10) * each}`, 0, 1);
      g.restore();
    }
  }
}
