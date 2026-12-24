// A chair cut from one sheet of ply: the shapes, and just enough 3D to stand
// them up. Centimetres throughout; y is up, z comes towards you.

export type V2 = [number, number];
export type V3 = [number, number, number];
export type Quat = [number, number, number, number];
export type Pose = { p: V3; q: Quat };
export const THICK = 1.8;
export const SHEET = { w: 158, h: 94 };

/* ---------- Shapes ---------- */

/** Corners with a radius each, turned into a smooth outline. */
function rounded(pts: [number, number, number?][]): V2[] {
  const out: V2[] = [];
  const n = pts.length;
  pts.forEach(([x, y, r = 0], i) => {
    if (!r) {
      out.push([x, y]);
      return;
    }
    const [ax, ay] = pts[(i + n - 1) % n];
    const [bx, by] = pts[(i + 1) % n];
    const la = Math.hypot(ax - x, ay - y);
    const lb = Math.hypot(bx - x, by - y);
    const d = Math.min(r, la / 2.05, lb / 2.05);
    const p: V2 = [x + ((ax - x) / la) * d, y + ((ay - y) / la) * d];
    const q: V2 = [x + ((bx - x) / lb) * d, y + ((by - y) / lb) * d];
    for (let k = 0; k <= 7; k++) {
      const t = k / 7;
      out.push([p[0] * (1 - t) ** 2 + 2 * x * t * (1 - t) + q[0] * t * t, p[1] * (1 - t) ** 2 + 2 * y * t * (1 - t) + q[1] * t * t]);
    }
  });
  return out;
}

export type Part = { id: string; outline: V2[]; at: V2; turn: number };

const LEAN = Math.atan2(6.6, 38);
/** The five parts for a seat this high, and where each sits on the sheet. */
export function chairParts(SH: number): Part[] {
  const T = THICK + 0.25;
  const [lx, ly] = [Math.sin(LEAN), Math.cos(LEAN)];
  // A point up the back, `up` along it and `out` in front of it.
  const back = (up: number, out: number): V2 => [38 + lx * up - ly * out, SH + ly * up + lx * out];
  const side = rounded([
    [1, 0, 1.2],
    [6, 0, 1.2],
    [9.5, SH - 13, 9],
    [21, SH - 9.4, 14],
    [33, SH - 13, 9],
    [40.5, 0, 1.2],
    [46, 0, 1.2],
    [44, SH - 2, 12],
    [50, SH + 38.5, 2.2],
    [back(39, 0)[0], back(39, 0)[1], 1.6],
    back(34.5, 0),
    back(34.5, T),
    back(26, T),
    back(26, 0),
    [38, SH, 1],
    [32, SH],
    [32, SH + T],
    [25, SH + T],
    [25, SH],
    [14, SH],
    [14, SH + T],
    [7, SH + T],
    [7, SH],
    [0, SH, 2.4],
  ]);
  const seat = rounded([
    [-23, -19.5, 7],
    [0, -21.5, 30],
    [23, -19.5, 7],
    [21.5, 18, 5],
    [-21.5, 18, 5],
  ]);
  const rest = rounded([
    [-23, -7, 5],
    [23, -7, 5],
    [22.4, 6.5, 5],
    [0, 8.4, 30],
    [-22.4, 6.5, 5],
  ]);
  const rail = rounded([
    [-22, -2.6, 1.6],
    [22, -2.6, 1.6],
    [22, 2.6, 1.6],
    [-22, 2.6, 1.6],
  ]);
  const mid = (SH + 39) / 2;
  const centre = (o: V2[]): V2[] => o.map(([x, y]) => [x - 24, y - mid]);
  return [
    { id: "left", outline: centre(side), at: [-52, 0], turn: 0 },
    { id: "right", outline: centre(side), at: [-6, 0], turn: Math.PI },
    { id: "rail", outline: rail, at: [49, -38], turn: 0 },
    { id: "seat", outline: seat, at: [49, -8], turn: 0 },
    { id: "rest", outline: rest, at: [49, 27], turn: 0 },
  ];
}

/* ---------- Turning things ---------- */

export const axis = (x: number, y: number, z: number, a: number): Quat => {
  const s = Math.sin(a / 2);
  return [x * s, y * s, z * s, Math.cos(a / 2)];
};
export const mulQ = (a: Quat, b: Quat): Quat => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
export function blend(a: Pose, b: Pose, t: number, hop = 0): Pose {
  let d = a.q[0] * b.q[0] + a.q[1] * b.q[1] + a.q[2] * b.q[2] + a.q[3] * b.q[3];
  const flip = d < 0 ? -1 : 1;
  d = Math.min(1, Math.abs(d));
  const th = Math.acos(d);
  const s = Math.sin(th);
  const [k1, k2] = s < 0.001 ? [1 - t, t] : [Math.sin((1 - t) * th) / s, Math.sin(t * th) / s];
  const q = a.q.map((v, i) => v * k1 + b.q[i] * k2 * flip) as Quat;
  const p = a.p.map((v, i) => v + (b.p[i] - v) * t) as V3;
  p[1] += hop * Math.sin(Math.PI * Math.min(1, Math.max(0, t)));
  return { p, q };
}
export function toMatrix({ p, q: [x, y, z, w] }: Pose) {
  return new Float32Array([
    1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 0,
    2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 0,
    2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y), 0,
    p[0], p[1], p[2], 1,
  ]);
}
export function mulM(a: Float32Array, b: Float32Array) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
}

const UP = axis(0, 1, 0, -Math.PI / 2);
const FLAT = axis(1, 0, 0, -Math.PI / 2);
/** Where every part goes once it's a chair, and how it gets there. */
export function chairPoses(SH: number) {
  const mid = (SH + 39) / 2;
  // Depth runs from the front (0) to the back, so the front faces you.
  const z = (d: number) => 24 - d;
  const upright = (x: number): Pose => ({ p: [x, mid, 0], q: mulQ(axis(0, 1, 0, Math.PI / 2), [0, 0, 0, 1]) });
  const [lx, ly] = [Math.sin(LEAN), Math.cos(LEAN)];
  const u = 30.2;
  const o = THICK / 2;
  const list: { a: Pose; away: V3 }[] = [
    { a: upright(-16), away: [-26, 0, 0] },
    { a: upright(16), away: [26, 0, 0] },
    { a: { p: [0, SH - 4.4, z(20)], q: [0, 0, 0, 1] }, away: [64, 0, 0] },
    { a: { p: [0, SH + THICK / 2, z(18)], q: axis(1, 0, 0, Math.PI / 2) }, away: [0, 34, 0] },
    { a: { p: [0, SH + ly * u + lx * o, z(38 + lx * u - ly * o)], q: axis(1, 0, 0, -LEAN) }, away: [0, 12, 40] },
  ];
  return list.map(({ a, away }, i) => ({
    built: a,
    near: { p: [a.p[0] + away[0], a.p[1] + away[1], a.p[2] + away[2]] as V3, q: a.q },
    sheet: (part: Part): Pose => ({ p: [part.at[0], THICK / 2, -part.at[1]], q: mulQ(axis(0, 1, 0, part.turn), FLAT) }),
    // Flat in a pile, the big ones at the bottom.
    pile: { p: [[0, 0, 0, 0, 0][i], THICK * ([0, 1, 4, 2, 3][i] + 0.5) + 0.2, [40, 40, 54, 36, 23][i]] as V3, q: mulQ(UP, i < 2 ? mulQ(axis(0, 1, 0, 0), FLAT) : mulQ(axis(0, 1, 0, i === 4 ? Math.PI / 2 : Math.PI / 2), FLAT)) },
  }));
}

/* ---------- Meshes ---------- */

const area = (o: V2[]) => o.reduce((v, [x, y], i) => v + x * o[(i + 1) % o.length][1] - o[(i + 1) % o.length][0] * y, 0) / 2;

function triangles(o: V2[]) {
  const idx = o.map((_, i) => i);
  const out: number[] = [];
  const cross = (a: V2, b: V2, c: V2) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  let guard = 0;
  while (idx.length > 3 && guard++ < 6000) {
    let cut = false;
    for (let i = 0; i < idx.length; i++) {
      const [i0, i1, i2] = [idx[(i + idx.length - 1) % idx.length], idx[i], idx[(i + 1) % idx.length]];
      const [a, b, c] = [o[i0], o[i1], o[i2]];
      if (cross(a, b, c) <= 1e-9) continue;
      if (idx.some((k) => k !== i0 && k !== i1 && k !== i2 && cross(a, b, o[k]) >= 0 && cross(b, c, o[k]) >= 0 && cross(c, a, o[k]) >= 0)) continue;
      out.push(i0, i1, i2);
      idx.splice(i, 1);
      cut = true;
      break;
    }
    if (!cut) idx.splice(0, 1);
  }
  out.push(...idx.slice(0, 3));
  return out;
}

/** A board: position, normal, where it was on the sheet, and how far through its edge. Nine numbers a corner. */
export function board(outline: V2[], thick: number, at: V2 = [0, 0], turn = 0) {
  const o = area(outline) < 0 ? [...outline].reverse() : outline;
  const v: number[] = [];
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const uv = ([x, y]: V2) => [at[0] + x * c - y * s, at[1] + x * s + y * c];
  const h = thick / 2;
  const tri = triangles(o);
  for (let i = 0; i < tri.length; i += 3) {
    for (const k of [tri[i], tri[i + 1], tri[i + 2]]) v.push(...o[k], h, 0, 0, 1, ...uv(o[k]), -1);
    for (const k of [tri[i], tri[i + 2], tri[i + 1]]) v.push(...o[k], -h, 0, 0, -1, ...uv(o[k]), -1);
  }
  let run = 0;
  o.forEach((a, i) => {
    const b = o[(i + 1) % o.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const n: V3 = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0];
    const q = (p: V2, z: number, r: number) => v.push(...p, z, ...n, r, 0, (z + h) / thick);
    q(a, -h, run);
    q(b, -h, run + l);
    q(b, h, run + l);
    q(a, -h, run);
    q(b, h, run + l);
    q(a, h, run);
    run += l;
  });
  return new Float32Array(v);
}

export const VS = `attribute vec3 pos;attribute vec3 nor;attribute vec3 tex;uniform mat4 vp;uniform mat4 m;uniform vec3 sun;uniform float flat_;varying vec3 n;varying vec3 t;varying vec3 w;
void main(){vec4 p=m*vec4(pos,1.);if(flat_>.5){p.xz-=sun.xz/sun.y*p.y;p.y=0.;}w=p.xyz;n=mat3(m)*nor;t=tex;gl_Position=vp*p;}`;
export const FS = `precision highp float;varying vec3 n;varying vec3 t;varying vec3 w;uniform float mode;uniform vec3 eye;uniform vec3 tone;uniform float dark;uniform sampler2D map;uniform float level;uniform float fine;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 birch(vec2 p){
float warp=no(p*vec2(.03,.05))*9.;
float g=no(vec2(p.x*.035+3.,p.y*.42+warp))*.55+no(vec2(p.x*.09,p.y*1.5+warp*2.))*.3+no(vec2(p.x*.5,p.y*7.))*.15;
vec3 c=mix(vec3(.88,.70,.46),vec3(.97,.85,.64),smoothstep(.22,.78,g));
float line=smoothstep(.47,.5,g)*smoothstep(.53,.5,g);
return c-line*vec3(.06,.07,.07);}
void main(){
if(mode>1.5){gl_FragColor=vec4(0.03,0.09,0.14,1.)*dark;return;}
vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;vec3 L=normalize(vec3(-.42,.82,.5));vec3 V=normalize(eye-w);
vec3 c;
if(mode>.5&&mode<1.5){c=tone;}
else if(t.z<0.){c=birch(t.xy);}
else{float k=floor(t.z*9.);c=mix(vec3(.90,.74,.50),vec3(.58,.38,.21),mix(.42,mod(k,2.),fine))*(.92+.16*no(vec2(t.x*1.4,k*7.)));}
float a=1.;
if(level>=0.){vec4 s=texture2D(map,vec2(t.x/158.+.5,.5-t.y/94.));if(s.r>.5)discard;c=mix(c*(level<.5?.55:1.),vec3(.16,.09,.04),level>.5?s.g:0.);if(level<.99)c=mix(vec3(.58,.38,.21),vec3(.90,.74,.50),mod(floor(level*9.),2.))*.8;}
float d=max(0.,dot(N,L));float sky=.5+.5*N.y;
vec3 light=vec3(1.05,.98,.88)*d*.72+mix(vec3(.62,.58,.58),vec3(.66,.70,.76),sky)*.66;
float sp=pow(max(0.,dot(reflect(-L,N),V)),24.)*.10;
gl_FragColor=vec4(c*light+sp,a);}`;
