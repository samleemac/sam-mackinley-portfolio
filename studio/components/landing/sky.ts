// A real sky for the Unlit page: every star down to magnitude 6.5 (about the
// faintest an eye can manage), where it truly sits for a given place and time.
// The big number on that page is a count of these, so it has to be right.

const RAD = Math.PI / 180;
/** The made-up valley: 55 degrees north, 3 west. */
const LAT = 55 * RAD;
const LON = -3;
const DIR = "/studio/media/lp/stars";

const VERT = `
attribute vec3 at; attribute vec2 look;
uniform mat3 cam; uniform vec3 up; uniform vec2 mid; uniform vec2 size; uniform float zoom, lim, dot_, fade;
varying vec3 tint; varying float glow; varying float big;
void main(){
  vec3 v = cam * at;
  float alt = dot(up, at);
  float m = look.x;
  float on = smoothstep(lim + .05, lim - .25, m) * step(0., alt);
  vec2 p = 2. * zoom * v.xy / (1. + v.z) + mid;
  gl_Position = vec4(p.x / size.x * 2. - 1., 1. - p.y / size.y * 2., 0., 1.);
  if (on <= 0. || v.z < -.92) gl_Position = vec4(9., 9., 9., 1.);
  float b = pow(10., -.16 * (m - 2.));
  float r = clamp(1.7 * b, .95, 3.6);
  big = smoothstep(1.7, 3., r);
  gl_PointSize = dot_ * r * mix(2.6, 7., big);
  glow = on * fade * clamp(.42 + .62 * b, .56, 1.) * smoothstep(0., .07, alt);
  tint = mix(vec3(.72, .83, 1.), vec3(1., .8, .58), clamp((look.y + .1) / 1.6, 0., 1.));
  tint = mix(tint, vec3(1.), .35);
}`;
const FRAG = `
precision mediump float; varying vec3 tint; varying float glow; varying float big;
void main(){
  float d = length(gl_PointCoord - .5) * 2.;
  float core = smoothstep(mix(1., .36, big), mix(.15, .2, big), d);
  float halo = big * .3 * pow(max(0., 1. - d), 2.6);
  float a = glow * min(1., core + halo);
  gl_FragColor = vec4(tint * a, a);
}`;
const FULL = `attribute vec2 at; void main(){ gl_Position = vec4(at, 0., 1.); }`;
// The Milky Way: work back from each pixel to a place in the sky, and look it up.
const MILK = `
precision highp float; uniform mat3 back; uniform vec3 up; uniform vec2 mid; uniform float zoom, glow, tall; uniform sampler2D pic;
void main(){
  vec2 p = (vec2(gl_FragCoord.x, tall - gl_FragCoord.y) - mid) / (2. * zoom);
  float r2 = dot(p, p);
  vec3 v = back * vec3(2. * p / (1. + r2), (1. - r2) / (1. + r2));
  float alt = dot(up, v);
  float ra = atan(v.y, v.x) / 6.2831853;
  float t = texture2D(pic, vec2(fract(ra), .5 - asin(clamp(v.z, -1., 1.)) / 3.1415926)).r;
  float a = glow * t * smoothstep(0., .3, alt);
  gl_FragColor = vec4(vec3(.72, .78, .95) * a, a * .6);
}`;
const LINE_V = `attribute vec3 at; uniform mat3 cam; uniform vec3 up; uniform vec2 mid; uniform vec2 size; uniform float zoom; varying float a;
void main(){ vec3 v = cam * at; vec2 p = 2. * zoom * v.xy / (1. + v.z) + mid; a = smoothstep(0., .12, dot(up, at)); gl_Position = vec4(p.x / size.x * 2. - 1., 1. - p.y / size.y * 2., 0., 1.); }`;
const LINE_F = `precision mediump float; varying float a; uniform float glow; void main(){ float k = a * glow; gl_FragColor = vec4(vec3(1., .82, .66) * k, k); }`;

export type Look = {
  /** Universal time, in milliseconds. */
  time: number;
  /** Which way the camera points: how high, and how far round from north, in degrees. */
  high: number;
  round: number;
  /** Pixels, and where the middle of the view sits on the canvas. */
  zoom: number;
  x: number;
  y: number;
  /** The faintest star that shows. */
  lim: number;
  milk: number;
  lines: number;
  fade: number;
};

const unit = (ra: number, de: number): [number, number, number] => [Math.cos(de * RAD) * Math.cos(ra * RAD), Math.cos(de * RAD) * Math.sin(ra * RAD), Math.sin(de * RAD)];
/** Where the sky's got to: the right ascension due south, in radians. */
const turned = (time: number) => ((280.46061837 + 360.98564736629 * (time / 86400000 - 10957.5) + LON) % 360) * RAD;
const zenith = (time: number): [number, number, number] => {
  const s = turned(time);
  return [Math.cos(LAT) * Math.cos(s), Math.cos(LAT) * Math.sin(s), Math.sin(LAT)];
};
type V = [number, number, number];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a: V, i: number, b: V, j: number): V => [a[0] * i + b[0] * j, a[1] * i + b[1] * j, a[2] * i + b[2] * j];

export class Sky {
  ready = false;
  names: { name: string; at: V }[] = [];
  private n = 0;
  private dirs = new Float32Array(0);
  private mags = new Float32Array(0);
  private gl: WebGLRenderingContext | null;
  private stars?: WebGLProgram;
  private milk?: WebGLProgram;
  private line?: WebGLProgram;
  private bufs: Record<string, WebGLBuffer | null> = {};
  private lineCount = 0;
  private milky = false;
  private dead = false;
  private basis: [V, V, V] = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];
  private look: Look | null = null;

  constructor(
    private canvas: HTMLCanvasElement,
    onReady: () => void,
  ) {
    this.gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: "low-power" });
    const gl = this.gl;
    if (gl) {
      this.stars = this.link(VERT, FRAG);
      this.milk = this.link(FULL, MILK);
      this.line = this.link(LINE_V, LINE_F);
      this.bufs.full = this.buffer(new Float32Array([-1, -1, 3, -1, -1, 3]));
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }
    const ok = () => {
      if (!this.dead) onReady();
    };
    fetch(`${DIR}/stars.bin`)
      .then((r) => r.arrayBuffer())
      .then((b) => {
        const d = new DataView(b);
        const n = b.byteLength / 6;
        const at = new Float32Array(n * 3);
        const lk = new Float32Array(n * 2);
        const mags = new Float32Array(n);
        for (let i = 0; i < n; i++) {
          at.set(unit((d.getUint16(i * 6, true) / 65535) * 360, (d.getInt16(i * 6 + 2, true) / 32767) * 90), i * 3);
          mags[i] = (d.getUint8(i * 6 + 4) / 255) * 8 - 1.5;
          lk[i * 2] = mags[i];
          lk[i * 2 + 1] = (d.getUint8(i * 6 + 5) / 255) * 2.4 - 0.4;
        }
        this.dirs = at;
        this.mags = mags;
        this.n = n;
        this.bufs.at = this.buffer(at);
        this.bufs.look = this.buffer(lk);
        this.ready = true;
        ok();
      })
      .catch(() => undefined);
    fetch(`${DIR}/lines.json`)
      .then((r) => r.json())
      .then((all: [string, number[][]][]) => {
        const out: number[] = [];
        for (const [name, runs] of all) {
          let mid: V = [0, 0, 0];
          for (const run of runs)
            for (let i = 0; i + 3 < run.length; i += 2) {
              const a = unit(run[i], run[i + 1]);
              const b = unit(run[i + 2], run[i + 3]);
              out.push(...a, ...b);
              mid = add(mid, 1, add(a, 1, b, 1), 1);
            }
          const k = Math.hypot(...mid) || 1;
          if (name) this.names.push({ name, at: [mid[0] / k, mid[1] / k, mid[2] / k] });
        }
        this.bufs.line = this.buffer(new Float32Array(out));
        this.lineCount = out.length / 3;
        ok();
      })
      .catch(() => undefined);
    const im = new Image();
    im.onload = () => {
      if (!gl || this.dead) return;
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, im);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      this.milky = true;
      ok();
    };
    im.src = `${DIR}/milkyway.webp`;
  }

  private buffer(data: Float32Array) {
    const gl = this.gl;
    if (!gl) return null;
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return b;
  }
  private link(v: string, f: string) {
    const gl = this.gl!;
    const p = gl.createProgram()!;
    for (const [kind, text] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ] as const) {
      const s = gl.createShader(kind)!;
      gl.shaderSource(s, text);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    return p;
  }

  /** How many stars are up at this time, down to this brightness. */
  count(time: number, lim: number) {
    const [x, y, z] = zenith(time);
    let c = 0;
    // They're in order, brightest first, so stop at the first one that's too faint.
    for (let i = 0; i < this.n && this.mags[i] <= lim; i++) if (this.dirs[i * 3] * x + this.dirs[i * 3 + 1] * y + this.dirs[i * 3 + 2] * z > 0) c++;
    return c;
  }

  private aim(l: Look) {
    const up = zenith(l.time);
    // North along the ground is the way to the pole star, flattened.
    const k = Math.cos(LAT);
    const north: V = [-(up[2] * up[0]) / k, -(up[2] * up[1]) / k, (1 - up[2] * up[2]) / k];
    const east = cross(north, up);
    const a = l.round * RAD;
    const h = l.high * RAD;
    const ahead = add(north, Math.cos(a), east, Math.sin(a));
    const right = add(east, Math.cos(a), north, -Math.sin(a));
    const fwd = add(ahead, Math.cos(h), up, Math.sin(h));
    const over = add(up, Math.cos(h), ahead, -Math.sin(h));
    this.basis = [right, [-over[0], -over[1], -over[2]], fwd];
    this.look = l;
    return up;
  }

  /** Where something in the sky falls on the page, or null if it's below the ground. */
  place(at: V): [number, number] | null {
    const l = this.look;
    if (!l) return null;
    const [r, d, f] = this.basis;
    const dot = (a: V) => a[0] * at[0] + a[1] * at[1] + a[2] * at[2];
    if (dot(zenith(l.time)) < 0.12) return null;
    const k = (2 * l.zoom) / (1 + dot(f));
    return [dot(r) * k + l.x, dot(d) * k + l.y];
  }

  draw(l: Look) {
    const up = this.aim(l);
    const gl = this.gl;
    const cv = this.canvas;
    const w = cv.clientWidth;
    const h = cv.clientHeight;
    if (!gl || !w) return;
    const d = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3.6e6 / (w * h)));
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) {
      cv.width = Math.round(w * d);
      cv.height = Math.round(h * d);
    }
    gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (l.fade <= 0) return;
    const [r, dn, f] = this.basis;
    const cam = new Float32Array([r[0], dn[0], f[0], r[1], dn[1], f[1], r[2], dn[2], f[2]]);
    const set = (p: WebGLProgram) => {
      gl.useProgram(p);
      const u = (n: string) => gl.getUniformLocation(p, n);
      gl.uniformMatrix3fv(u("cam"), false, cam);
      gl.uniform3f(u("up"), ...up);
      gl.uniform2f(u("mid"), l.x * d, l.y * d);
      gl.uniform2f(u("size"), cv.width, cv.height);
      gl.uniform1f(u("zoom"), l.zoom * d);
      return u;
    };
    const feed = (p: WebGLProgram, name: string, buf: WebGLBuffer | null, n: number) => {
      const a = gl.getAttribLocation(p, name);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, n, gl.FLOAT, false, 0, 0);
      return a;
    };
    if (this.milky && l.milk > 0.01) {
      const u = set(this.milk!);
      gl.uniformMatrix3fv(u("back"), false, new Float32Array([...r, ...dn, ...f]));
      gl.uniform1f(u("glow"), l.milk * l.fade);
      gl.uniform1f(u("tall"), cv.height);
      const a = feed(this.milk!, "at", this.bufs.full, 2);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disableVertexAttribArray(a);
    }
    if (this.lineCount && l.lines > 0.01) {
      const u = set(this.line!);
      gl.uniform1f(u("glow"), l.lines * l.fade);
      const a = feed(this.line!, "at", this.bufs.line, 3);
      gl.drawArrays(gl.LINES, 0, this.lineCount);
      gl.disableVertexAttribArray(a);
    }
    if (this.n) {
      const u = set(this.stars!);
      gl.uniform1f(u("lim"), l.lim);
      gl.uniform1f(u("dot_"), d);
      gl.uniform1f(u("fade"), l.fade);
      const a = feed(this.stars!, "at", this.bufs.at, 3);
      const b = feed(this.stars!, "look", this.bufs.look, 2);
      gl.drawArrays(gl.POINTS, 0, this.n);
      gl.disableVertexAttribArray(a);
      gl.disableVertexAttribArray(b);
    }
  }

  stop() {
    this.dead = true;
    // Hand the graphics memory back, once the canvas has really gone.
    window.setTimeout(() => {
      if (!this.canvas.isConnected) this.gl?.getExtension("WEBGL_lose_context")?.loseContext();
    }, 1000);
  }
}

/* ---------- Which nights are darkest ---------- */

/** How far north the sun is on a given day, in degrees. */
function sunNorth(time: number) {
  const n = time / 86400000 - 10957.5;
  const g = (357.528 + 0.9856003 * n) * RAD;
  const l = (280.46 + 0.9856474 * n + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  return Math.asin(Math.sin(23.439 * RAD) * Math.sin(l)) / RAD;
}
/** Hours that night with the sun more than 18 degrees down, which is when the last of its light goes. */
export function darkHours(time: number) {
  const d = sunNorth(time) * RAD;
  const c = (Math.sin(-18 * RAD) - Math.sin(LAT) * Math.sin(d)) / (Math.cos(LAT) * Math.cos(d));
  return c <= -1 ? 0 : c >= 1 ? 24 : 24 - (2 * Math.acos(c)) / RAD / 15;
}
/** The new moons after a given time (Meeus, main terms: good to a few minutes, and we only need the date). */
export function newMoons(from: number, many: number, keep: (t: number) => boolean) {
  const out: number[] = [];
  let k = Math.floor((from / 86400000 - 10962.76) / 29.530588861);
  while (out.length < many) {
    const T = k / 1236.85;
    const M = (2.5534 + 29.1053567 * k) * RAD;
    const N = (201.5643 + 385.81693528 * k + 0.0107582 * T * T) * RAD;
    const F = (160.7108 + 390.67050284 * k) * RAD;
    const j =
      2451550.09766 + 29.530588861 * k + 0.00015437 * T * T - 0.4072 * Math.sin(N) + 0.17241 * Math.sin(M) + 0.01608 * Math.sin(2 * N) + 0.01039 * Math.sin(2 * F) + 0.00739 * Math.sin(N - M) - 0.00514 * Math.sin(N + M);
    const t = (j - 2440587.5) * 86400000;
    if (t > from && keep(t)) out.push(t);
    k++;
  }
  return out;
}
