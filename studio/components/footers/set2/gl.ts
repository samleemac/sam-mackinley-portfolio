// One WebGL context for every footer that needs one. Browsers only allow a
// handful per page and the gallery shows dozens of demos, so shaders draw on
// a single hidden canvas and the result is copied into the footer's own.

type Value = number | number[] | Float32Array;
type Source = HTMLCanvasElement | ImageData | { w: number; h: number; data: Uint8Array | Float32Array };
export type Mesh = { pos: Float32Array; norm: Float32Array; uv: Float32Array; index: Uint16Array };

let canvas: HTMLCanvasElement | null = null;
let gl: WebGL2RenderingContext | null = null;
let tried = false;
type Prog = { p: WebGLProgram; loc: Map<string, WebGLUniformLocation | null> };
const programs = new Map<string, Prog | null>();
const textures = new WeakMap<object, WebGLTexture>();
let quad: WebGLVertexArrayObject | null = null;
let meshVao: WebGLVertexArrayObject | null = null;
let meshBufs: WebGLBuffer[] = [];

function context() {
  if (gl && !gl.isContextLost()) return gl;
  if (tried && !gl) return null;
  tried = true;
  canvas = document.createElement("canvas");
  gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "low-power" });
  programs.clear();
  quad = null;
  meshVao = null;
  return gl;
}

export const hasGL = () => !!context();

const FULL = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;

function program(key: string, vert: string, frag: string) {
  const g = gl as WebGL2RenderingContext;
  const hit = programs.get(key);
  if (hit !== undefined) return hit;
  const make = (type: number, src: string) => {
    const s = g.createShader(type) as WebGLShader;
    g.shaderSource(s, src);
    g.compileShader(s);
    if (!g.getShaderParameter(s, g.COMPILE_STATUS)) console.error(key, g.getShaderInfoLog(s));
    return s;
  };
  const p = g.createProgram() as WebGLProgram;
  g.attachShader(p, make(g.VERTEX_SHADER, vert));
  g.attachShader(p, make(g.FRAGMENT_SHADER, `#version 300 es\nprecision highp float;\n${frag}`));
  ["p", "n", "t"].forEach((a, i) => g.bindAttribLocation(p, i, a));
  g.linkProgram(p);
  const out = g.getProgramParameter(p, g.LINK_STATUS) ? { p, loc: new Map() } : null;
  programs.set(key, out);
  return out;
}

/** Textures are kept per source; pass fresh to send the pixels again. */
function bind(unit: number, src: Source, fresh: boolean) {
  const g = gl as WebGL2RenderingContext;
  let t = textures.get(src);
  g.activeTexture(g.TEXTURE0 + unit);
  const isNew = !t || !g.isTexture(t);
  if (isNew) {
    t = g.createTexture() as WebGLTexture;
    textures.set(src, t);
  }
  g.bindTexture(g.TEXTURE_2D, t as WebGLTexture);
  if (isNew || fresh) {
    g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, "data" in src ? 0 : 1);
    g.pixelStorei(g.UNPACK_ALIGNMENT, 1);
    if (src instanceof HTMLCanvasElement || src instanceof ImageData) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
    else if (src.data instanceof Float32Array) g.texImage2D(g.TEXTURE_2D, 0, g.R16F, src.w, src.h, 0, g.RED, g.FLOAT, src.data);
    else g.texImage2D(g.TEXTURE_2D, 0, g.R8, src.w, src.h, 0, g.RED, g.UNSIGNED_BYTE, src.data);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
  }
}

export function forget(...sources: object[]) {
  for (const s of sources) {
    const t = textures.get(s);
    if (t && gl) gl.deleteTexture(t);
    textures.delete(s);
  }
}

export type Shade = {
  key: string;
  frag: string;
  vert?: string;
  mesh?: Mesh;
  u?: Record<string, Value>;
  tex?: Record<string, Source>;
  /** Names of textures whose pixels changed since the last call. */
  fresh?: string[];
};

/** Runs a shader and copies the picture into a 2D canvas. False if it can't. */
export function shade(to: HTMLCanvasElement, passes: Shade[]) {
  const g = context();
  const ctx = to.getContext("2d");
  if (!g || !canvas || !ctx) return false;
  const w = to.width;
  const h = to.height;
  if (canvas.width < w) canvas.width = w;
  if (canvas.height < h) canvas.height = h;
  g.viewport(0, 0, w, h);
  g.disable(g.SCISSOR_TEST);
  g.clearColor(0, 0, 0, 0);
  g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
  g.enable(g.BLEND);
  g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  for (const s of passes) {
    const prog = program(s.key, s.vert ? `#version 300 es\n${s.vert}` : FULL, s.frag);
    if (!prog) return false;
    g.useProgram(prog.p);
    const loc = (n: string) => {
      if (!prog.loc.has(n)) prog.loc.set(n, g.getUniformLocation(prog.p, n));
      return prog.loc.get(n) ?? null;
    };
    g.uniform2f(loc("res"), w, h);
    for (const [n, v] of Object.entries(s.u ?? {})) {
      const l = loc(n);
      if (!l) continue;
      if (typeof v === "number") g.uniform1f(l, v);
      else if (v.length === 2) g.uniform2fv(l, v);
      else if (v.length === 3) g.uniform3fv(l, v);
      else if (v.length === 4) g.uniform4fv(l, v);
      else if (v.length === 16) g.uniformMatrix4fv(l, false, v);
      else g.uniform4fv(l, v);
    }
    Object.entries(s.tex ?? {}).forEach(([n, src], i) => {
      bind(i, src, s.fresh?.includes(n) ?? false);
      g.uniform1i(loc(n), i);
    });
    if (s.mesh) {
      if (!meshVao) {
        meshVao = g.createVertexArray();
        g.bindVertexArray(meshVao);
        meshBufs = [0, 1, 2, 3].map(() => g.createBuffer() as WebGLBuffer);
        [3, 3, 2].forEach((size, i) => {
          g.bindBuffer(g.ARRAY_BUFFER, meshBufs[i]);
          g.enableVertexAttribArray(i);
          g.vertexAttribPointer(i, size, g.FLOAT, false, 0, 0);
        });
        g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, meshBufs[3]);
      }
      g.bindVertexArray(meshVao);
      [s.mesh.pos, s.mesh.norm, s.mesh.uv].forEach((d, i) => {
        g.bindBuffer(g.ARRAY_BUFFER, meshBufs[i]);
        g.bufferData(g.ARRAY_BUFFER, d, g.DYNAMIC_DRAW);
      });
      g.bufferData(g.ELEMENT_ARRAY_BUFFER, s.mesh.index, g.DYNAMIC_DRAW);
      g.enable(g.DEPTH_TEST);
      g.drawElements(g.TRIANGLES, s.mesh.index.length, g.UNSIGNED_SHORT, 0);
      g.disable(g.DEPTH_TEST);
    } else {
      if (!quad) {
        quad = g.createVertexArray();
        g.bindVertexArray(quad);
        g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
        g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
        g.enableVertexAttribArray(0);
        g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
      }
      g.bindVertexArray(quad);
      g.drawArrays(g.TRIANGLES, 0, 3);
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "copy";
  ctx.drawImage(canvas, 0, canvas.height - h, w, h, 0, 0, w, h);
  ctx.globalCompositeOperation = "source-over";
  return true;
}
