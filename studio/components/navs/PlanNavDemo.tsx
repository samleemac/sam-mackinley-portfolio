"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { dprFor, family, fontReady, loadImage, mix, program, settled, smooth, spring, still, texture, useFrameSize, useLoop, useReset, type Spring } from "./showpiece";
import s from "./plan.module.css";

/* ------------------------------------------------------------------ */
/* N27. Floor plan nav. The menu is the leaflet you get at the desk: a  */
/* plan of the building. Press a room and you walk there, through the   */
/* right doorways, past whatever's on the way. The plan shows where you */
/* stand and which way you're facing, and colours in what you've seen.  */
/* The museum is five rooms of WebGL built from the plan's own numbers. */
/* ------------------------------------------------------------------ */

type Vec = [number, number, number];
/** Metres. x runs east, z runs south. `face` is where the best wall is. */
type Room = { id: string; box: [number, number, number, number]; paint: string; ink: string; line: string; stand: [number, number]; tall: [number, number]; face: number; vinyl: number; haze: number };
const ROOMS: Room[] = [
  { id: "Lobby", box: [6, 8, 14, 15], paint: "#7d2433", ink: "#fff", line: "Come in out of it. Coats on the left, umbrellas in the bucket.", stand: [10.1, 14.1], tall: [10.55, 14.3], face: 0, vinyl: 7.95, haze: 0 },
  { id: "Fog", box: [0, 7, 6, 15], paint: "#9fa6ad", ink: "#14171a", line: "Water that hasn’t decided. This room is kept slightly damp.", stand: [5.35, 11.6], tall: [5.5, 10.4], face: -90, vinyl: 12.9, haze: 1 },
  { id: "Wind", box: [0, 0, 9, 7], paint: "#2f6f66", ink: "#fff", line: "You can’t photograph it. You can photograph what it did.", stand: [4.5, 6.25], tall: [5.75, 6.4], face: 0, vinyl: 2.75, haze: 0 },
  { id: "Clear", box: [9, 0, 21, 8], paint: "#22449c", ink: "#fff", line: "The rarest one, where we live. Three days of it, in one room.", stand: [14.6, 7.1], tall: [16.3, 7.3], face: 0, vinyl: 12.6, haze: 0 },
  { id: "Glare", box: [14, 8, 21, 15], paint: "#e2a727", ink: "#14171a", line: "Everyone tells you not to point it at the sun.", stand: [14.75, 11.5], tall: [14.7, 12.5], face: 90, vinyl: 10.05, haze: -0.6 },
];
/** Doorways: which rooms, the middle of the gap, and the way the wall runs. */
const DOORS: { a: number; b: number; x: number; z: number; run: "x" | "z" }[] = [
  { a: 0, b: 3, x: 12.75, z: 8, run: "x" },
  { a: 0, b: 1, x: 6, z: 11.5, run: "z" },
  { a: 0, b: 4, x: 14, z: 11.5, run: "z" },
  { a: 1, b: 2, x: 2.6, z: 7, run: "x" },
  { a: 2, b: 3, x: 9, z: 3.6, run: "z" },
  { a: 3, b: 4, x: 18.6, z: 8, run: "x" },
];
type Side = "n" | "s" | "e" | "w";
const PICS: { room: number; side: Side; at: number; w: number; photo: string; name: string }[] = [
  { room: 0, side: "n", at: 10.55, w: 1.85, photo: "ph-field", name: "Dapple, 4 pm" },
  { room: 1, side: "w", at: 10.4, w: 2.15, photo: "ph-canal", name: "Canal, 7:10 am" },
  { room: 1, side: "s", at: 2.4, w: 1.6, photo: "ph-newyork", name: "Steam counts" },
  { room: 2, side: "n", at: 5.75, w: 2.15, photo: "ph-dunes", name: "After a gale" },
  { room: 2, side: "w", at: 3.5, w: 1.6, photo: "ph-boardwalk", name: "Reeds, leaning" },
  { room: 3, side: "n", at: 16.3, w: 2.15, photo: "ph-lisbon-tower", name: "Noon, no clouds" },
  { room: 3, side: "e", at: 4, w: 1.7, photo: "ph-sofia-hall", name: "Shadows at two" },
  { room: 4, side: "e", at: 12.5, w: 2.15, photo: "ph-sofia-sun", name: "Straight at it" },
  { room: 4, side: "s", at: 17.8, w: 1.6, photo: "ph-copenhagen-palace", name: "Too bright to sit" },
];
const TALL = 4.3;
const DOOR_W = 1.7;
const DOOR_H = 2.75;
const SKIN = 0.2;

const VS = `
attribute vec3 a; attribute vec2 b; attribute vec2 c; attribute vec3 d; attribute float e; attribute vec2 f;
uniform mat4 M; uniform vec3 eye;
varying vec2 uv; varying vec2 sz; varying vec3 col; varying float kind; varying vec2 spot; varying float far;
void main(){ uv=b; sz=c; col=d; kind=e; spot=f; far=length(a-eye); gl_Position = M*vec4(a,1.); }`;
const FS = `
precision highp float;
varying vec2 uv; varying vec2 sz; varying vec3 col; varying float kind; varying vec2 spot; varying float far;
uniform sampler2D T; uniform float haze; uniform vec3 fog;
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1)))*43758.5453); }
void main(){
  vec3 c = col; float al = 1.;
  vec2 q = min(uv, sz-uv);
  if(kind < .5){
    // Paint: darker into the corners, a pool of light on each picture.
    float corner = .66 + .34*smoothstep(0., 1.5, q.x);
    float low = .74 + .26*smoothstep(0., 1.1, uv.y);
    float high = .8 + .2*smoothstep(0., .9, sz.y-uv.y);
    float g = exp(-pow((uv.x-spot.x)/1.5,2.) - pow((uv.y-2.05)/1.65,2.)) * step(.01, spot.x);
    float g2 = exp(-pow((uv.x-spot.y)/1.7,2.) - pow((uv.y-2.)/1.5,2.)) * step(.01, spot.y);
    c = col*(.72*corner*low*high + .52*g + .2*g2) + vec3(1.,.86,.66)*(.06*g+.02*g2);
    c *= .985 + .03*hash(floor(uv*90.));
    if(uv.y < .2){ c = mix(col, vec3(.95), .84)*(.62+.38*smoothstep(0.,1.5,q.x))*(uv.y > .185 ? .8 : .9); }
  } else if(kind < 1.5){
    // Oak boards, waxed.
    float row = floor(uv.y/.16); float sh = hash(vec2(row,3.))*3.;
    float brd = floor((uv.x+sh)/1.9);
    float n = hash(vec2(row, brd));
    vec3 oak = mix(vec3(.50,.34,.21), vec3(.68,.49,.32), n);
    oak *= .93 + .07*sin((uv.x*3.+n*40.) + sin(uv.y*60.+n*9.)*1.4);
    vec2 jt = vec2(fract((uv.x+sh)/1.9)*1.9, fract(uv.y/.16)*.16);
    oak *= 1. - .4*step(jt.y, .006) - .4*step(jt.x, .008);
    float ao = smoothstep(-.2, 1.5, q.x)*smoothstep(-.2, 1.5, q.y);
    float sheen = exp(-min(q.x,q.y)/.9);
    c = oak*(.36+.62*ao) + col*sheen*.16;
  } else if(kind < 2.5){
    float sky = smoothstep(1.5, 1.42, abs(uv.x-sz.x*.5)/(sz.x*.5)*1.95)*smoothstep(1.5, 1.42, abs(uv.y-sz.y*.5)/(sz.y*.5)*1.95);
    float bar = step(.05, abs(fract(uv.x/1.1)-.5))*1.;
    c = mix(vec3(.80,.79,.77)*(.7+.3*smoothstep(0.,1.4,min(q.x,q.y))), vec3(1.)*(.82+.18*bar), sky);
  } else if(kind < 3.5){
    c = texture2D(T, vec2(uv.x/sz.x, 1.-uv.y/sz.y)).rgb*1.05;
    c *= .86 + .14*smoothstep(0., .09, min(q.x, sz.y-uv.y));
  } else if(kind < 4.5){
    c = col;
  } else if(kind < 5.5){
    vec4 x = texture2D(T, vec2(uv.x/sz.x, 1.-uv.y/sz.y)); c = x.rgb/max(.001,x.a); al = x.a;
  } else {
    vec2 r = (uv/sz-.5)*2.; al = .5*smoothstep(1., .1, length(r*vec2(1.,1.))); c = vec3(.05,.03,.02);
  }
  float h = haze > 0. ? haze*(1.-exp(-far*.085)) : 0.;
  c = mix(c, fog, h);
  if(haze < 0.) c = mix(c, c*1.18+vec3(.05,.035,0.), -haze);
  gl_FragColor = vec4(c*al, al);
}`;

const rgb = (hex: string): Vec => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Vec;

/** Five rooms out of the numbers above: walls with holes, linings, floors, benches, frames. */
function build() {
  const v: number[] = [];
  const quad = (o: Vec, u: Vec, w: Vec, L: number, H: number, col: Vec, kind: number, spots: [number, number] = [0, 0], u0 = 0, v0 = 0, full: [number, number] = [L, H]) => {
    const p = (a: number, b: number) => v.push(o[0] + u[0] * a * L + w[0] * b * H, o[1] + u[1] * a * L + w[1] * b * H, o[2] + u[2] * a * L + w[2] * b * H, u0 + a * L, v0 + b * H, full[0], full[1], col[0], col[1], col[2], kind, spots[0], spots[1]);
    p(0, 0);
    p(1, 0);
    p(1, 1);
    p(0, 0);
    p(1, 1);
    p(0, 1);
  };
  const up: Vec = [0, 1, 0];
  const white: Vec = [0.9, 0.89, 0.86];
  const block = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, col: Vec) => {
    const dim = (k: number): Vec => [col[0] * k, col[1] * k, col[2] * k];
    quad([x0, y1, z0], [1, 0, 0], [0, 0, 1], x1 - x0, z1 - z0, dim(1), 4);
    quad([x0, y0, z1], [1, 0, 0], up, x1 - x0, y1 - y0, dim(0.78), 4);
    quad([x0, y0, z0], [1, 0, 0], up, x1 - x0, y1 - y0, dim(0.7), 4);
    quad([x0, y0, z0], [0, 0, 1], up, z1 - z0, y1 - y0, dim(0.6), 4);
    quad([x1, y0, z0], [0, 0, 1], up, z1 - z0, y1 - y0, dim(0.66), 4);
  };
  const cards: { from: number; pic: number; kind: "photo" | "label" | "vinyl" }[] = [];
  ROOMS.forEach((r, ri) => {
    const [x0, z0, x1, z1] = [r.box[0] + SKIN, r.box[1] + SKIN, r.box[2] - SKIN, r.box[3] - SKIN];
    const col = rgb(r.paint);
    quad([x0, 0, z0], [1, 0, 0], [0, 0, 1], x1 - x0, z1 - z0, col, 1);
    quad([x0, TALL, z0], [1, 0, 0], [0, 0, 1], x1 - x0, z1 - z0, col, 2);
    for (const side of ["n", "s", "e", "w"] as Side[]) {
      const alongX = side === "n" || side === "s";
      const L = alongX ? x1 - x0 : z1 - z0;
      const o: Vec = side === "n" ? [x0, 0, z0] : side === "s" ? [x0, 0, z1] : side === "w" ? [x0, 0, z0] : [x1, 0, z0];
      const u: Vec = alongX ? [1, 0, 0] : [0, 0, 1];
      const start = alongX ? x0 : z0;
      const wall = alongX ? (side === "n" ? r.box[1] : r.box[3]) : side === "w" ? r.box[0] : r.box[2];
      const holes = DOORS.filter((d) => (d.a === ri || d.b === ri) && (alongX ? d.run === "x" && d.z === wall : d.run === "z" && d.x === wall)).map((d) => (alongX ? d.x : d.z) - start);
      const pics = PICS.filter((p) => p.room === ri && p.side === side).map((p) => p.at - start);
      const hero = (r.face === 0 && side === "n") || (r.face === 90 && side === "e") || (r.face === -90 && side === "w");
      const spots: [number, number] = [pics[0] ?? 0, hero ? r.vinyl - start : 0];
      const at = (a: number): Vec => [o[0] + u[0] * a, 0, o[2] + u[2] * a];
      let c = 0;
      for (const h of [...holes].sort((a, b) => a - b)) {
        const l = h - DOOR_W / 2;
        quad(at(c), u, up, l - c, TALL, col, 0, spots, c, 0, [L, TALL]);
        quad([at(l)[0], DOOR_H, at(l)[2]], u, up, DOOR_W, TALL - DOOR_H, col, 0, spots, l, DOOR_H, [L, TALL]);
        // White lining, standing a little proud of the wall.
        const out: Vec = side === "n" ? [0, 0, 0.03] : side === "s" ? [0, 0, -0.03] : side === "w" ? [0.03, 0, 0] : [-0.03, 0, 0];
        const lift = (p: Vec, y = 0): Vec => [p[0] + out[0], y, p[2] + out[2]];
        quad(lift(at(l - 0.13)), u, up, 0.13, DOOR_H + 0.13, white, 4);
        quad(lift(at(h + DOOR_W / 2)), u, up, 0.13, DOOR_H + 0.13, white, 4);
        quad(lift(at(l), DOOR_H), u, up, DOOR_W, 0.13, white, 4);
        c = h + DOOR_W / 2;
      }
      quad(at(c), u, up, L - c, TALL, col, 0, spots, c, 0, [L, TALL]);
    }
    // Somewhere to sit, along the view.
    const cxr = (r.box[0] + r.box[2]) / 2;
    const czr = (r.box[1] + r.box[3]) / 2;
    const flip = r.face !== 0;
    const bx = r.face === 0 ? r.tall[0] : cxr + (r.face > 0 ? 0.6 : -0.4);
    const bz = r.face === 0 ? czr - 0.6 : r.tall[1];
    const [hw, hd] = flip ? [0.24, 0.85] : [0.85, 0.24];
    quad([bx - hw * 1.5 - 0.1, 0.004, bz - hd * 1.5 - 0.1], [1, 0, 0], [0, 0, 1], hw * 3 + 0.2, hd * 3 + 0.2, white, 6);
    const oak: Vec = [0.2, 0.15, 0.12];
    block(bx - hw, 0.36, bz - hd, bx + hw, 0.45, bz + hd, oak);
    if (flip) {
      block(bx - hw + 0.05, 0, bz - hd + 0.08, bx + hw - 0.05, 0.36, bz - hd + 0.14, oak);
      block(bx - hw + 0.05, 0, bz + hd - 0.14, bx + hw - 0.05, 0.36, bz + hd - 0.08, oak);
    } else {
      block(bx - hw + 0.08, 0, bz - hd + 0.05, bx - hw + 0.14, 0.36, bz + hd - 0.05, oak);
      block(bx + hw - 0.14, 0, bz - hd + 0.05, bx + hw - 0.08, 0.36, bz + hd - 0.05, oak);
    }
  });
  // The thickness of the wall, seen as you pass through it.
  for (const d of DOORS) {
    const h = DOOR_W / 2;
    const k: Vec = [0.8, 0.79, 0.76];
    const dark: Vec = [0.62, 0.61, 0.59];
    if (d.run === "x") {
      quad([d.x - h, 0, d.z - SKIN], [0, 0, 1], up, SKIN * 2, DOOR_H, k, 4);
      quad([d.x + h, 0, d.z - SKIN], [0, 0, 1], up, SKIN * 2, DOOR_H, k, 4);
      quad([d.x - h, DOOR_H, d.z - SKIN], [1, 0, 0], [0, 0, 1], DOOR_W, SKIN * 2, dark, 4);
      quad([d.x - h, 0, d.z - SKIN], [1, 0, 0], [0, 0, 1], DOOR_W, SKIN * 2, [0.3, 0.2, 0.13], 4);
    } else {
      quad([d.x - SKIN, 0, d.z - h], [1, 0, 0], up, SKIN * 2, DOOR_H, k, 4);
      quad([d.x - SKIN, 0, d.z + h], [1, 0, 0], up, SKIN * 2, DOOR_H, k, 4);
      quad([d.x - SKIN, DOOR_H, d.z - h], [1, 0, 0], [0, 0, 1], SKIN * 2, DOOR_W, dark, 4);
      quad([d.x - SKIN, 0, d.z - h], [1, 0, 0], [0, 0, 1], SKIN * 2, DOOR_W, [0.3, 0.2, 0.13], 4);
    }
  }
  const hang = (ri: number, side: Side, at: number, y: number, w: number, h: number, off: number, col: Vec, kind: number) => {
    const b = ROOMS[ri].box;
    const e = SKIN + off;
    // Left to right as you face it, so nothing's back to front.
    if (side === "n") quad([at - w / 2, y, b[1] + e], [1, 0, 0], up, w, h, col, kind);
    else if (side === "s") quad([at + w / 2, y, b[3] - e], [-1, 0, 0], up, w, h, col, kind);
    else if (side === "w") quad([b[0] + e, y, at + w / 2], [0, 0, -1], up, w, h, col, kind);
    else quad([b[2] - e, y, at - w / 2], [0, 0, 1], up, w, h, col, kind);
  };
  PICS.forEach((p) => {
    const h = (p.w * 4) / 3;
    const y = 2.02 - h / 2;
    hang(p.room, p.side, p.at, y - 0.09, p.w + 0.18, h + 0.18, 0.025, [0.09, 0.08, 0.08], 4);
    hang(p.room, p.side, p.at, y - 0.045, p.w + 0.09, h + 0.09, 0.045, [0.93, 0.92, 0.89], 4);
  });
  const solid = v.length / 13;
  PICS.forEach((p, i) => {
    const h = (p.w * 4) / 3;
    cards.push({ from: v.length / 13, pic: i, kind: "photo" });
    hang(p.room, p.side, p.at, 2.02 - h / 2, p.w, h, 0.05, [1, 1, 1], 3);
  });
  PICS.forEach((p, i) => {
    cards.push({ from: v.length / 13, pic: i, kind: "label" });
    const k = p.side === "s" || p.side === "w" ? -1 : 1;
    hang(p.room, p.side, p.at + k * (p.w / 2 + 0.42), 0.95, 0.46, 0.2, 0.03, [1, 1, 1], 5);
  });
  ROOMS.forEach((r, i) => {
    cards.push({ from: v.length / 13, pic: i, kind: "vinyl" });
    hang(i, r.face === 0 ? "n" : r.face > 0 ? "e" : "w", r.vinyl, 0.9, 2.9, 2.175, 0.012, [1, 1, 1], 5);
  });
  return { data: new Float32Array(v), solid, cards };
}

/* ---------- walking ---------- */

const inRoom = (x: number, z: number) => {
  const i = ROOMS.findIndex((r) => x >= r.box[0] && x <= r.box[2] && z >= r.box[1] && z <= r.box[3]);
  return i < 0 ? 0 : i;
};

/** The fewest doorways between two rooms. */
function route(from: number, to: number) {
  const back = new Map<number, { door: number; prev: number } | null>([[from, null]]);
  const q = [from];
  while (q.length) {
    const r = q.shift() as number;
    if (r === to) break;
    DOORS.forEach((d, i) => {
      const n = d.a === r ? d.b : d.b === r ? d.a : -1;
      if (n >= 0 && !back.has(n)) {
        back.set(n, { door: i, prev: r });
        q.push(n);
      }
    });
  }
  const out: number[] = [];
  for (let r = to, b = back.get(r); b; r = b.prev, b = back.get(r)) out.unshift(b.door);
  return out;
}

function pathTo(x: number, z: number, room: number, to: number, end: [number, number]) {
  const pts: [number, number][] = [[x, z]];
  let r = room;
  for (const di of route(room, to)) {
    const d = DOORS[di];
    const n = d.a === r ? d.b : d.a;
    const nb = ROOMS[n].box;
    // Square up to each doorway, then clear it before turning.
    const s = d.run === "x" ? ((nb[1] + nb[3]) / 2 > d.z ? 1 : -1) : (nb[0] + nb[2]) / 2 > d.x ? 1 : -1;
    for (const k of [-0.9, 0.9]) pts.push(d.run === "x" ? [d.x, d.z + s * k] : [d.x + s * k, d.z]);
    r = n;
  }
  pts.push(end);
  const line: [number, number, number][] = [[x, z, 0]];
  let len = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 1; j <= 16; j++) {
      const u = j / 16;
      const f = (k: 0 | 1) => {
        const m1 = (p2[k] - p0[k]) * 0.38;
        const m2 = (p3[k] - p1[k]) * 0.38;
        const a = 2 * p1[k] - 2 * p2[k] + m1 + m2;
        const b = -3 * p1[k] + 3 * p2[k] - 2 * m1 - m2;
        return ((a * u + b) * u + m1) * u + p1[k];
      };
      const nx = f(0);
      const nz = f(1);
      const l = line[line.length - 1];
      len += Math.hypot(nx - l[0], nz - l[1]);
      line.push([nx, nz, len]);
    }
  }
  return { line, len };
}

type Kit = { gl: WebGLRenderingContext; u: (n: string) => WebGLUniformLocation | null; solid: number; cards: ReturnType<typeof build>["cards"]; tx: Record<string, WebGLTexture | null> };

export function PlanNavDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const planRef = useRef<HTMLElement>(null);
  const meRef = useRef<SVGGElement>(null);
  const rooms = useRef<Array<Element | null>>([]);
  const kit = useRef<Kit | null>(null);
  const [room, setRoom] = useState(0);
  const [here, setHere] = useState(0);
  const [seen, setSeen] = useState<number[]>([0]);
  const [flat, setFlat] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    vh: 1,
    tall: false,
    room: 0,
    here: 0,
    x: 0,
    z: 0,
    yaw: { x: 0, v: 0 } as Spring,
    walk: null as null | { line: [number, number, number][]; len: number; d: number; v: number },
    look: { x: 0, v: 0 } as Spring,
    lookTo: 0,
    drag: null as null | { x: number; from: number },
    haze: { x: 0, v: 0 } as Spring,
    step: 0,
    bob: 0,
    lens: { x: 0, y: 0 },
    ready: false,
  });

  const spot = (i: number) => (st.current.tall ? ROOMS[i].tall : ROOMS[i].stand);

  const draw = () => {
    const c = st.current;
    const k = kit.current;
    meRef.current?.setAttribute("transform", `translate(${c.x.toFixed(2)} ${c.z.toFixed(2)}) rotate(${(c.yaw.x + c.look.x).toFixed(1)})`);
    if (!k || !c.ready || !c.w) return;
    const { gl, u } = k;
    const asp = c.w / c.vh;
    // Wide enough for the big picture and a bit of its wall, whatever the shape.
    const f = c.tall ? Math.min(2, 1.95 * asp) : 1 / Math.tan((47 * Math.PI) / 360);
    const n = 0.12;
    const r = 40;
    const y = 1.62 + Math.sin(c.step * 4.6) * 0.022 * c.bob;
    const roll = Math.sin(c.step * 2.3) * 0.0035 * c.bob;
    const a = ((c.yaw.x + c.look.x) * Math.PI) / 180 + roll;
    const co = Math.cos(a);
    const si = Math.sin(a);
    // Right, up, forward for a head that only turns. The lens is shifted so the
    // picture stays clear of the plan.
    const R: Vec = [co, 0, si];
    const F: Vec = [si, 0, -co];
    const px = c.x;
    const pz = c.z;
    const tx = -(R[0] * px + R[2] * pz);
    const tz = -(F[0] * px + F[2] * pz);
    const A = f / asp;
    const zz = (r + n) / (r - n);
    const zt = (-2 * r * n) / (r - n);
    const m = new Float32Array([
      A * R[0] + c.lens.x * F[0], c.lens.y * F[0], zz * F[0], F[0],
      0, f, 0, 0,
      A * R[2] + c.lens.x * F[2], c.lens.y * F[2], zz * F[2], F[2],
      A * tx + c.lens.x * tz, -f * y + c.lens.y * tz, zz * tz + zt, tz,
    ]);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(0.1, 0.09, 0.09, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(u("M"), false, m);
    gl.uniform3f(u("eye"), px, y, pz);
    gl.uniform1f(u("haze"), c.haze.x);
    gl.uniform3f(u("fog"), 0.79, 0.81, 0.83);
    gl.disable(gl.BLEND);
    gl.bindTexture(gl.TEXTURE_2D, k.tx.none);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.TRIANGLES, 0, k.solid);
    for (const q of k.cards) {
      if (q.kind === "vinyl" && c.tall) continue;
      gl.bindTexture(gl.TEXTURE_2D, k.tx[`${q.kind}${q.pic}`]);
      gl.drawArrays(gl.TRIANGLES, q.from, 6);
    }
  };

  const arrive = (i: number) => {
    const c = st.current;
    if (c.here === i) return;
    c.here = i;
    setHere(i);
    setSeen((v) => (v.includes(i) ? v : [...v, i]));
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    let want = ROOMS[c.room].face;
    let busy = false;
    const w = c.walk;
    if (w) {
      busy = true;
      const left = w.len - w.d;
      // Set off, stroll, then slow down in time to stop on the spot.
      const top = Math.min(7, 3 + w.len * 0.3);
      const cap = Math.min(top, Math.sqrt(Math.max(0, left) * 2 * 3.4) + 0.05);
      w.v = Math.min(cap, w.v + dt * 8);
      w.d = Math.min(w.len, w.d + w.v * dt);
      const at = (d: number) => {
        const i = Math.max(1, w.line.findIndex((p) => p[2] >= d));
        const p = w.line[i === 0 ? w.line.length - 1 : i];
        const q = w.line[i - 1] ?? p;
        const k = p[2] === q[2] ? 1 : clamp((d - q[2]) / (p[2] - q[2]));
        return [mix(q[0], p[0], k), mix(q[1], p[1], k)];
      };
      [c.x, c.z] = at(w.d);
      c.step += w.v * dt * 0.75;
      c.bob = clamp(w.v / 3);
      // Eyes go where the feet are about to, then to the picture.
      const eye = 1.9;
      if (left > eye) {
        const [ax, az] = at(Math.min(w.len, w.d + eye));
        const dir = (Math.atan2(ax - c.x, -(az - c.z)) * 180) / Math.PI;
        const k = 1 - smooth(eye, eye + 1.4, left);
        let d = ((want - dir + 540) % 360) - 180;
        d *= k;
        want = dir + d;
      }
      arrive(inRoom(c.x, c.z));
      if (left < 0.004) c.walk = null;
    } else c.bob = 0;
    // Always turn the short way.
    const to = c.yaw.x + (((want - c.yaw.x + 540) % 360) + 360) % 360 - 180;
    spring(c.yaw, to, w ? 26 : 20, w ? 10 : 8.8, dt);
    spring(c.look, c.lookTo, 40, 12, dt);
    const hz = ROOMS[c.here].haze;
    spring(c.haze, hz, 5, 4.6, dt);
    if (!settled(c.yaw, to, 0.02) || !settled(c.look, c.lookTo, 0.02) || !settled(c.haze, hz, 0.004)) busy = true;
    draw();
    return busy || !!c.drag;
  });

  const land = (i: number) => {
    const c = st.current;
    [c.x, c.z] = spot(i);
    c.yaw = { x: ROOMS[i].face, v: 0 };
    c.look = { x: 0, v: 0 };
    c.lookTo = 0;
    c.haze = { x: ROOMS[i].haze, v: 0 };
    c.walk = null;
    draw();
  };

  const go = (i: number) => {
    const c = st.current;
    c.room = i;
    c.lookTo = 0;
    setRoom(i);
    if (still() || !c.ready) {
      arrive(i);
      land(i);
      return;
    }
    const { line, len } = pathTo(c.x, c.z, inRoom(c.x, c.z), i, spot(i));
    c.walk = { line, len, d: 0, v: c.walk?.v ?? 0 };
    wake();
  };

  const signs = () => {
    const k = kit.current;
    const f = frameRef.current;
    if (!k || !f) return;
    const fam = family(f, "--nv-jost");
    const make = (w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) => {
      const cv = document.createElement("canvas");
      cv.width = w;
      cv.height = h;
      const g = cv.getContext("2d");
      if (g) paint(g);
      k.gl.pixelStorei(k.gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);
      const tx = texture(k.gl, cv);
      k.gl.pixelStorei(k.gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
      return tx;
    };
    ROOMS.forEach((r, i) => {
      k.tx[`vinyl${i}`] = make(1024, 768, (g) => {
        g.fillStyle = r.ink;
        g.font = `600 280px ${fam}`;
        g.letterSpacing = "-12px";
        g.fillText(r.id, 0, 300);
        g.letterSpacing = "0px";
        g.font = `500 50px ${fam}`;
        let line = "";
        let y = 420;
        for (const word of [...r.line.split(" "), ""]) {
          const next = line ? `${line} ${word}` : word;
          if (!word || g.measureText(next).width > 880) {
            g.fillText(line, 8, y);
            y += 64;
            line = word;
          } else line = next;
        }
      });
    });
    PICS.forEach((p, i) => {
      k.tx[`label${i}`] = make(368, 160, (g) => {
        g.fillStyle = "#fbfaf7";
        g.fillRect(0, 0, 368, 160);
        g.fillStyle = "#14171a";
        g.font = `600 42px ${fam}`;
        g.fillText(p.name, 22, 66);
        g.font = `400 32px ${fam}`;
        g.fillText("Please don’t touch", 22, 118);
      });
    });
  };

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const cv = canvasRef.current;
    if (!cv || !w) return;
    c.w = w;
    c.h = h;
    c.tall = w < h;
    // Upright, the plan takes the bottom of the screen and the view stops where it starts.
    c.vh = c.tall ? h - (planRef.current?.offsetHeight ?? 0) + 1 : h;
    c.lens = { x: 0, y: c.tall ? 0.04 : 0.1 };
    cv.style.height = `${c.vh}px`;
    const k = dprFor(w, c.vh, 2.4e6);
    cv.width = Math.round(w * k);
    cv.height = Math.round(c.vh * k);
    if (c.walk) draw();
    else land(c.room);
  });

  const again = useRef({ signs, land });
  useEffect(() => {
    again.current = { signs, land };
  });
  useEffect(() => {
    const cv = canvasRef.current;
    const f = frameRef.current;
    if (!cv || !f) return;
    let on = true;
    const gl = cv.getContext("webgl", { antialias: true, alpha: false });
    if (!gl) {
      const id = window.setTimeout(() => setFlat(true), 0);
      return () => window.clearTimeout(id);
    }
    const { p, u } = program(gl, VS, FS);
    gl.useProgram(p);
    const g = build();
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, g.data, gl.STATIC_DRAW);
    let off = 0;
    for (const [name, n] of [["a", 3], ["b", 2], ["c", 2], ["d", 3], ["e", 1], ["f", 2]] as const) {
      const at = gl.getAttribLocation(p, name);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, n, gl.FLOAT, false, 52, off);
      off += n * 4;
    }
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    kit.current = { gl, u, solid: g.solid, cards: g.cards, tx: { none: texture(gl, null) } };
    Promise.all([Promise.all(PICS.map((q) => loadImage(q.photo))), fontReady(f, "--nv-jost", "600"), fontReady(f, "--nv-jost", "500")])
      .then(([ims]) => {
        const k = kit.current;
        if (!on || !k) return;
        ims.forEach((im, i) => {
          // Drawn to a power of two first, so distant pictures don't shimmer.
          const c2 = document.createElement("canvas");
          c2.width = 1024;
          c2.height = 1024;
          c2.getContext("2d")?.drawImage(im, 0, 0, 1024, 1024);
          k.tx[`photo${i}`] = texture(gl, c2, true);
          gl.generateMipmap(gl.TEXTURE_2D);
        });
        again.current.signs();
        st.current.ready = true;
        again.current.land(st.current.room);
      })
      .catch(() => on && setFlat(true));
    return () => {
      on = false;
      kit.current = null;
    };
  }, []);

  useReset(playKey, () => {
    const c = st.current;
    c.room = c.here = 0;
    c.drag = null;
    setRoom(0);
    setHere(0);
    setSeen([0]);
    land(0);
  });

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(900);
    await g.move(rooms.current[3], 900);
    await g.click();
    await g.wait(2900);
    await g.move(rooms.current[1], 700);
    await g.click();
    await g.wait(3700);
    await g.move(rooms.current[4], 700);
    await g.click();
    await g.wait(3000);
  });

  const r = ROOMS[room];
  const hero = PICS.find((p) => p.room === room);

  return (
    <div ref={frameRef} className={cx(t.frame, s.pl, flat && s.flat)} style={{ background: r.paint }}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        onPointerDown={(e) => {
          const f = frameRef.current;
          if (!f || still()) return;
          st.current.drag = { x: localPoint(f, e.clientX, e.clientY).x, from: st.current.lookTo };
          if (e.isTrusted) e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const c = st.current;
          const f = frameRef.current;
          if (!c.drag || !f) return;
          c.lookTo = clamp(c.drag.from - ((localPoint(f, e.clientX, e.clientY).x - c.drag.x) / c.w) * (c.tall ? 60 : 95), -115, 115);
          wake();
        }}
        onPointerUp={() => (st.current.drag = null)}
        onPointerCancel={() => (st.current.drag = null)}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- only without WebGL */}
      {flat && hero && <img className={s.still} src={`/studio/media/${hero.photo}.webp`} alt="" />}
      <p className={s.name}>The Museum of Weather</p>

      <aside ref={planRef} className={s.plan}>
        <section aria-live="polite" className={s.told}>
          <h3>{r.id}</h3>
          <p>{r.line}</p>
        </section>
        <nav aria-label="Rooms">
          <svg viewBox="-0.35 -0.35 21.7 15.7">
            {ROOMS.map((q, i) => (
              <a
                key={q.id}
                ref={(el) => {
                  rooms.current[i] = el;
                }}
                href={`#${q.id.toLowerCase()}`}
                className={cx(seen.includes(i) && s.seen, here === i && s.here)}
                style={{ ["--paint" as string]: q.paint, ["--ink" as string]: q.ink }}
                aria-current={room === i ? "page" : undefined}
                aria-label={`${q.id}${seen.includes(i) ? ", seen" : ""}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(i);
                }}
              >
                <rect x={q.box[0]} y={q.box[1]} width={q.box[2] - q.box[0]} height={q.box[3] - q.box[1]} />
                {/* Set large and scaled down: browsers space tiny type badly. */}
                <text transform={`translate(${(q.box[0] + q.box[2]) / 2} ${i === 3 ? 3.1 : i === 2 ? 2.4 : q.box[1] + 2.3}) scale(0.05)`}>
                  {q.id}
                </text>
              </a>
            ))}
            {DOORS.map((d) => (
              <path key={`${d.a}${d.b}`} className={s.gap} d={d.run === "x" ? `M${d.x - 0.85} ${d.z}h1.7` : `M${d.x} ${d.z - 0.85}v1.7`} />
            ))}
            <path className={s.gap} d="M9.2 15h1.7" />
            <g ref={meRef} className={s.me}>
              <path d="M0 0L-1.7 -3.1A3.6 3.6 0 0 1 1.7 -3.1Z" />
              <circle r="0.62" />
            </g>
          </svg>
        </nav>
        <p className={s.count}>{seen.length === ROOMS.length ? "That’s all of it. The shop is shut." : `${seen.length} of ${ROOMS.length} rooms seen`}</p>
      </aside>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
