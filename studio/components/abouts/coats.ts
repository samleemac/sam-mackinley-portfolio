import { program } from "../navs/showpiece";
import { clamp, seeded } from "../transitions/motion";

// Five things hanging on pegs. Each is a drawing on a piece of cloth: a net of
// points that remember their speed, held at the loop and pulled down by their
// own weight, so they swing when you brush past.

export const COAT = { w: 300, h: 540 };
const NX = 11;
const NY = 17;
type G = CanvasRenderingContext2D;

/** The outline every coat starts from: neck, shoulders, arms down by its sides. */
function cut(g: G, o: { len: number; wide: number; arm: number; flare: number }) {
  const { len, wide, arm, flare } = o;
  const m = 150;
  const p = new Path2D();
  const sleeve = (s: number) => {
    const a = new Path2D();
    a.moveTo(m + s * (wide - 12), 78);
    a.bezierCurveTo(m + s * (wide + 26), 92, m + s * (wide + 38), 190, m + s * (wide + 26), arm);
    a.lineTo(m + s * (wide - 18), arm + 7);
    a.bezierCurveTo(m + s * (wide - 4), 260, m + s * (wide - 8), 180, m + s * (wide - 26), 130);
    a.closePath();
    return a;
  };
  p.moveTo(m - 30, 34);
  p.bezierCurveTo(m - 60, 46, m - wide + 8, 58, m - wide, 88);
  p.bezierCurveTo(m - wide + 12, 190, m - wide + 8 - flare * 0.4, 300, m - wide + 10 - flare, len);
  p.quadraticCurveTo(m, len + 16, m + wide - 10 + flare, len);
  p.bezierCurveTo(m + wide - 8 + flare * 0.4, 300, m + wide - 12, 190, m + wide, 88);
  p.bezierCurveTo(m + wide - 8, 58, m + 60, 46, m + 30, 34);
  p.quadraticCurveTo(m, 46, m - 30, 34);
  return { body: p, left: sleeve(-1), right: sleeve(1), g };
}

const line = (g: G, col: string, w: number, d: string) => {
  g.strokeStyle = col;
  g.lineWidth = w;
  g.stroke(new Path2D(d));
};
const dot = (g: G, col: string, x: number, y: number, r: number) => {
  g.fillStyle = col;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
};

function dress(g: G, o: Parameters<typeof cut>[1], base: string, shade: string, cloth: ((g: G) => void) | null) {
  const c = cut(g, o);
  g.lineCap = g.lineJoin = "round";
  // The loop it hangs by.
  line(g, shade, 5, "M141 40C141 14 159 14 159 40");
  for (const [p, dark] of [[c.left, 1], [c.right, 1], [c.body, 0]] as const) {
    g.save();
    g.fillStyle = base;
    g.fill(p);
    g.clip(p);
    cloth?.(g);
    if (dark) {
      g.fillStyle = "rgb(0 0 0 / 0.12)";
      g.fillRect(0, 0, 300, 540);
    } else {
      const f = g.createLinearGradient(40, 0, 262, 0);
      f.addColorStop(0, "rgb(0 0 0 / 0.2)");
      f.addColorStop(0.2, "rgb(255 255 255 / 0.05)");
      f.addColorStop(0.48, "rgb(0 0 0 / 0.02)");
      f.addColorStop(0.52, "rgb(0 0 0 / 0.16)");
      f.addColorStop(0.6, "rgb(255 255 255 / 0.05)");
      f.addColorStop(1, "rgb(0 0 0 / 0.24)");
      g.fillStyle = f;
      g.fillRect(0, 0, 300, 540);
    }
    g.restore();
    g.strokeStyle = shade;
    g.lineWidth = 2.2;
    g.stroke(p);
  }
}

const raincoat = (g: G) => {
  const Y = "#ffc91c";
  const D = "#c98a00";
  dress(g, { len: 452, wide: 92, arm: 330, flare: 26 }, Y, D, (q) => {
    // Rubbery shine.
    for (const [x, w] of [[84, 9], [100, 3], [212, 7]]) {
      q.fillStyle = "rgb(255 255 255 / 0.34)";
      q.fillRect(x, 60, w, 400);
    }
  });
  g.fillStyle = Y;
  g.strokeStyle = D;
  g.lineWidth = 2.2;
  const hood = new Path2D("M104 48C92 92 116 128 150 130C184 128 208 92 196 48C176 66 124 66 104 48Z");
  g.fill(hood);
  g.stroke(hood);
  line(g, "rgb(120 70 0 / 0.5)", 2, "M118 66C124 96 136 110 150 112C164 110 176 96 182 66");
  line(g, D, 2.4, "M150 130V462");
  line(g, D, 1.6, "M162 130V462");
  for (const y of [160, 218, 276, 334, 392]) {
    dot(g, "#fff3c4", 156, y, 6);
    dot(g, "#b57d00", 156, y, 2.6);
  }
  line(g, D, 3, "M84 296L122 288M216 296L190 288");
  line(g, "#e9e2d2", 3, "M138 118V172M166 118V160");
};

const tweed = (g: G) => {
  const B = "#8a6b46";
  const D = "#4d3820";
  dress(g, { len: 380, wide: 98, arm: 322, flare: 6 }, B, D, (q) => {
    // Herringbone.
    q.lineWidth = 1.7;
    for (let x = 0; x < 300; x += 9)
      for (let y = 30; y < 420; y += 5) {
        q.strokeStyle = (x / 9) % 2 ? "rgb(60 42 22 / 0.62)" : "rgb(226 200 152 / 0.42)";
        q.beginPath();
        q.moveTo(x, y);
        q.lineTo(x + 9, y + ((x / 9) % 2 ? 6 : -6));
        q.stroke();
      }
    q.strokeStyle = "rgb(178 58 36 / 0.5)";
    q.lineWidth = 1.4;
    for (let x = 18; x < 300; x += 54) q.strokeRect(x, -10, 27, 460);
    // Elbows that have leant on a lot of drawing boards.
    q.fillStyle = "#5b3a22";
    for (const x of [44, 256]) {
      q.beginPath();
      q.ellipse(x, 212, 15, 30, 0, 0, 7);
      q.fill();
    }
  });
  g.fillStyle = "#e9e4d8";
  g.fill(new Path2D("M126 42L150 168L174 42Q150 54 126 42Z"));
  g.fillStyle = B;
  g.strokeStyle = D;
  g.lineWidth = 2;
  for (const d of ["M121 38L94 92L112 100L104 112L150 204L128 44Z", "M179 38L206 92L188 100L196 112L150 204L172 44Z"]) {
    g.fill(new Path2D(d));
    g.stroke(new Path2D(d));
  }
  line(g, D, 2, "M150 204V390");
  dot(g, "#3a2714", 157, 224, 6);
  dot(g, "#3a2714", 157, 272, 6);
  line(g, D, 3, "M188 150H222");
  for (const [x, c] of [[195, "#1d4fc0"], [203, "#c42525"], [211, "#e8b51d"]] as const) {
    g.fillStyle = c;
    g.fillRect(x, 126, 5, 25);
  }
  g.strokeRect(76, 288, 48, 14);
  g.strokeRect(178, 288, 48, 14);
};

const chore = (g: G) => {
  const N = "#2b55b8";
  const D = "#16306f";
  dress(g, { len: 356, wide: 96, arm: 306, flare: 4 }, N, D, (q) => {
    const r = seeded(4);
    q.fillStyle = "rgb(255 255 255 / 0.05)";
    for (let i = 0; i < 900; i++) q.fillRect(r() * 300, r() * 420, 2, 1);
  });
  g.fillStyle = N;
  g.strokeStyle = D;
  g.lineWidth = 2.2;
  const collar = new Path2D("M118 38L98 84L148 92L150 60L152 92L202 84L182 38Q150 54 118 38Z");
  g.fill(collar);
  g.stroke(collar);
  line(g, D, 2.4, "M150 92V366");
  for (const y of [118, 172, 226, 280, 334]) dot(g, "#e9d9b0", 157, y, 5.4);
  for (const [x, y, w, h] of [[76, 236, 56, 68], [172, 236, 56, 68], [174, 126, 44, 46]]) {
    g.fillStyle = "rgb(255 255 255 / 0.07)";
    g.fillRect(x, y, w, h);
    g.setLineDash([5, 3]);
    g.strokeStyle = "#9db6ee";
    g.lineWidth = 1.6;
    g.strokeRect(x + 3, y + 3, w - 6, h - 6);
    g.setLineDash([]);
    g.strokeStyle = D;
    g.lineWidth = 2;
    g.strokeRect(x, y, w, h);
  }
  // A folding rule, and the evidence.
  g.fillStyle = "#f0c53a";
  g.fillRect(96, 206, 11, 38);
  line(g, "#4a3a08", 1, "M96 212H101M96 218H104M96 224H101M96 230H104");
  const r = seeded(11);
  for (let i = 0; i < 26; i++) dot(g, ["#ffffff", "#f4e9d8", "#d9583c"][Math.floor(r() * 3)], 80 + r() * 130, 170 + r() * 170, 1.4 + r() * 4.4);
};

const camel = (g: G) => {
  const C = "#d59b57";
  const D = "#7f5321";
  dress(g, { len: 508, wide: 96, arm: 344, flare: 20 }, C, D, null);
  g.fillStyle = C;
  g.strokeStyle = D;
  g.lineWidth = 2.2;
  for (const d of ["M118 38L80 104L104 116L98 130L136 232L132 50Z", "M182 38L220 104L196 116L202 130L136 232L166 46Z"]) {
    g.fill(new Path2D(d));
    g.stroke(new Path2D(d));
  }
  line(g, D, 2.2, "M136 232V516");
  for (const y of [252, 312, 372]) for (const x of [150, 206]) dot(g, "#4e2f10", x, y, 7);
  line(g, D, 3, "M78 316L122 306M182 402H226");
  // Scarf, stuffed down one arm and escaping.
  g.save();
  const scarf = new Path2D("M110 34C124 60 176 60 190 34L204 58C196 84 176 92 166 94L184 262L146 268L138 92C120 88 102 76 96 58Z");
  g.fillStyle = "#c8102e";
  g.fill(scarf);
  g.clip(scarf);
  g.fillStyle = "#fff4ec";
  for (const y of [112, 134, 196, 218, 246]) g.fillRect(90, y, 120, y % 4 ? 9 : 5);
  g.restore();
  line(g, "#8a0a1f", 2, "M110 34C124 60 176 60 190 34L204 58C196 84 176 92 166 94L184 262L146 268L138 92C120 88 102 76 96 58Z");
  for (let i = 0; i < 8; i++) line(g, "#c8102e", 3, `M${148 + i * 5} ${267 - i * 0.7}v18`);
};

const lead = (g: G) => {
  // A lead, a harness and a very small coat with a reflective stripe.
  line(g, "#8d1f3c", 11, "M150 24C132 30 126 60 132 100C140 150 128 190 134 236");
  line(g, "#8d1f3c", 11, "M150 24C170 32 176 70 168 116C160 160 172 200 164 238");
  line(g, "#d2607c", 2, "M150 24C132 30 126 60 132 100C140 150 128 190 134 236");
  g.fillStyle = "#d8dade";
  g.fill(new Path2D("M126 232h16v22h-16zM156 234h16v20h-16z"));
  const coat = new Path2D("M92 262C120 246 180 246 208 262C222 300 226 352 214 392C180 404 120 404 86 392C74 352 78 300 92 262Z");
  g.fillStyle = "#e9512c";
  g.fill(coat);
  g.save();
  g.clip(coat);
  g.fillStyle = "#dfe8ea";
  g.fillRect(60, 316, 180, 17);
  g.fillStyle = "rgb(0 0 0 / 0.13)";
  g.fillRect(154, 240, 90, 180);
  for (let x = -20; x < 260; x += 24) {
    line(g, "rgb(120 24 0 / 0.38)", 1.6, `M${x + 60} 240l90 170`);
    line(g, "rgb(120 24 0 / 0.38)", 1.6, `M${x + 90} 240l-90 170`);
  }
  g.restore();
  g.strokeStyle = "#8c2a10";
  g.lineWidth = 3;
  g.stroke(coat);
  line(g, "#33363c", 9, "M88 372C70 384 70 404 92 412M212 372C230 384 230 404 208 412");
  g.fillStyle = "#f4c531";
  g.beginPath();
  g.arc(150, 292, 15, 0, 7);
  g.fill();
  g.fillStyle = "#5c3a00";
  g.font = "700 17px sans-serif";
  g.textAlign = "center";
  g.fillText("T", 150, 298);
  g.textAlign = "start";
};

const DRAW = [raincoat, tweed, chore, camel, lead];

export type Cloth = { p: Float32Array; o: Float32Array; ax: number; ay: number; heavy: number };
const N = NX * NY;

/** Where each point sits when nobody's touched it: pleats deepen towards the hem. */
function restAt(i: number): [number, number, number] {
  const u = (i % NX) / (NX - 1);
  const v = Math.floor(i / NX) / (NY - 1);
  return [(u - 0.5) * COAT.w, v * COAT.h, Math.sin(u * 15 + 0.8) * 13 * v + Math.sin(u * 7) * 9 * v];
}
const REST = Array.from({ length: N }, (_, i) => restAt(i));

export function hang(ax: number, ay: number, heavy: number): Cloth {
  const p = new Float32Array(N * 3);
  REST.forEach(([x, y, z], i) => p.set([ax + x, ay + y, z], i * 3));
  return { p, o: p.slice(), ax, ay, heavy };
}

const LINKS: [number, number, number][] = [];
for (let y = 0; y < NY; y++)
  for (let x = 0; x < NX; x++) {
    const i = y * NX + x;
    for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) {
      if (x + dx < 0 || x + dx >= NX || y + dy >= NY) continue;
      const j = (y + dy) * NX + x + dx;
      const [a, b] = [REST[i], REST[j]];
      LINKS.push([i, j, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])]);
    }
  }

/** A tick. Says how much it's still moving. */
export function swing(c: Cloth, dt: number) {
  const h = dt / 2;
  let most = 0;
  for (let s = 0; s < 2; s++) {
    const drag = Math.exp(-h * c.heavy);
    for (let i = 0; i < N; i++) {
      const k = i * 3;
      for (let q = 0; q < 3; q++) {
        const v = (c.p[k + q] - c.o[k + q]) * drag;
        c.o[k + q] = c.p[k + q];
        c.p[k + q] += v + (q === 1 ? 1500 * h * h : 0);
        most = Math.max(most, Math.abs(v) / h);
      }
    }
    for (let n = 0; n < 5; n++) {
      for (const [a, b, l] of LINKS) {
        const i = a * 3;
        const j = b * 3;
        const dx = c.p[j] - c.p[i];
        const dy = c.p[j + 1] - c.p[i + 1];
        const dz = c.p[j + 2] - c.p[i + 2];
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
        const m = ((d - l) / d) * 0.5;
        c.p[i] += dx * m;
        c.p[i + 1] += dy * m;
        c.p[i + 2] += dz * m;
        c.p[j] -= dx * m;
        c.p[j + 1] -= dy * m;
        c.p[j + 2] -= dz * m;
      }
    }
    // It has shoulders, so it keeps its shape at the top and lets go of it further down.
    for (let i = 0; i < N; i++) {
      const v = Math.floor(i / NX) / (NY - 1);
      const [x, y, z] = REST[i];
      const mid = i % NX === 5 && v < 0.08;
      const hold = mid ? 1 : 0.2 * Math.exp(-v * 5) + 0.008;
      const k = i * 3;
      c.p[k] += (c.ax + x - c.p[k]) * hold;
      c.p[k + 1] += (c.ay + y - c.p[k + 1]) * hold;
      c.p[k + 2] += (z - c.p[k + 2]) * hold;
    }
  }
  return most;
}

/** Somebody's shoulder going past. */
export function brush(c: Cloth, x: number, y: number, dx: number, dy: number, r: number) {
  for (let i = 0; i < N; i++) {
    const k = i * 3;
    const d = Math.hypot(c.p[k] - x, c.p[k + 1] - y);
    if (d > r) continue;
    const f = (1 - d / r) ** 2;
    c.o[k] -= dx * f * 0.32;
    c.o[k + 1] -= dy * f * 0.12;
    c.o[k + 2] += (Math.abs(dx) + Math.abs(dy)) * f * 0.3;
  }
}

const VS = `attribute vec3 p;attribute vec3 n;attribute vec2 uv;uniform vec2 res,pivot,shift;uniform float size;varying vec2 t;varying vec3 m;
void main(){t=uv;m=n;vec2 q=(pivot+(p.xy-pivot)*(size+p.z*.0005)+shift)/res*2.-1.;gl_Position=vec4(q.x,-q.y,0.,1.);}`;
const FS = `precision mediump float;uniform sampler2D tx;uniform float dim,shade;varying vec2 t;varying vec3 m;
void main(){vec4 c=texture2D(tx,t);
  if(shade>0.){gl_FragColor=vec4(vec3(.02,.08,.14)*c.a*shade,c.a*shade);return;}
  vec3 n=normalize(m);float l=dot(n,normalize(vec3(-.55,-.42,.74)));
  vec3 o=c.rgb*(.42+.8*clamp(l,0.,1.));o+=c.a*.09*pow(clamp(l,0.,1.),9.);
  gl_FragColor=vec4(mix(o,vec3(.3,.44,.54)*c.a,dim),c.a);}`;

/** The bit that puts them on the screen. */
export function wardrobe(cv: HTMLCanvasElement) {
  const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) return null;
  const { p, u } = program(gl, VS, FS);
  gl.useProgram(p);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  const data = new Float32Array(N * 8);
  for (let i = 0; i < N; i++) {
    data[i * 8 + 6] = (i % NX) / (NX - 1);
    data[i * 8 + 7] = Math.floor(i / NX) / (NY - 1);
  }
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
  ([["p", 3, 0], ["n", 3, 12], ["uv", 2, 24]] as const).forEach(([name, size, off]) => {
    const l = gl.getAttribLocation(p, name);
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, size, gl.FLOAT, false, 32, off);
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
  const tex = DRAW.map((draw) => {
    const c = document.createElement("canvas");
    c.width = COAT.w * 2;
    c.height = COAT.h * 2;
    const g = c.getContext("2d")!;
    g.scale(2, 2);
    draw(g);
    const x = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, x);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return x;
  });
  const clear = () => {
    gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  };
  /** `k` is screen pixels to a coat's own unit; `size` how much nearer than the wall it's come. */
  const one = (i: number, c: Cloth, k: number, size: number, dim: number) => {
    const q = c.p;
    for (let v = 0; v < N; v++) {
      const x = v % NX;
      const y = Math.floor(v / NX);
      const l = (x ? v - 1 : v) * 3;
      const r = (x < NX - 1 ? v + 1 : v) * 3;
      const a = (y ? v - NX : v) * 3;
      const b = (y < NY - 1 ? v + NX : v) * 3;
      const [ux, uy, uz] = [q[r] - q[l], q[r + 1] - q[l + 1], q[r + 2] - q[l + 2]];
      const [wx, wy, wz] = [q[b] - q[a], q[b + 1] - q[a + 1], q[b + 2] - q[a + 2]];
      const o = v * 8;
      data[o] = q[v * 3] * k;
      data[o + 1] = q[v * 3 + 1] * k;
      data[o + 2] = q[v * 3 + 2] * k;
      data[o + 3] = uy * wz - uz * wy;
      data[o + 4] = uz * wx - ux * wz;
      data[o + 5] = ux * wy - uy * wx;
    }
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
    gl.bindTexture(gl.TEXTURE_2D, tex[i]);
    gl.uniform2f(u("res"), cv.width, cv.height);
    gl.uniform2f(u("pivot"), c.ax * k, c.ay * k);
    gl.uniform1f(u("size"), size);
    gl.uniform1f(u("dim"), clamp(dim));
    const off = (9 + (size - 1) * 90) * k;
    for (const [sx, sy, sh] of [[off * 1.2, off * 1.5, 0.13], [off * 0.7, off * 0.9, 0.17], [0, 0, 0]]) {
      gl.uniform2f(u("shift"), sx, sy);
      gl.uniform1f(u("shade"), sh);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    }
  };
  return { clear, one };
}
