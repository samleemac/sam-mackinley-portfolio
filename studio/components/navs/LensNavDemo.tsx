"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { dprFor, family, fontReady, loadImage, program, spring, still, texture, useFrameSize, useLoop, useReset, type Spring } from "./showpiece";
import s from "./lens.module.css";

/* ------------------------------------------------------------------ */
/* N21. Lens nav. The bar is glass and the droplet in it is a lens: a   */
/* shader bends the real page behind them, tiles, lettering and all.    */
/* The drop is on a spring, so it stretches when it hurries and wobbles */
/* when it lands. Then it swells until the whole screen is inside it,   */
/* and what you see through it is the next page.                        */
/* ------------------------------------------------------------------ */

type Tone = { lo: number[]; mid: number[]; hi: number[]; keep: number };
type Page = { id: string; line: string; facts: [string, string][]; tone: Tone };
const PAGES: Page[] = [
  { id: "Swim", line: "Fifty metres of cold, clean water. You stop noticing at the second turn.", facts: [["Lanes", "6:00 to 21:00"], ["A swim", "€6, or €4 before nine"]], tone: { lo: [2, 40, 66], mid: [28, 132, 170], hi: [226, 252, 255], keep: 0.55 } },
  { id: "Learn", line: "For adults who have always had an excuse. Six to a class, and nobody gets thrown in.", facts: [["Beginners", "Tuesdays, 19:00"], ["Eight lessons", "€90"]], tone: { lo: [0, 52, 44], mid: [30, 156, 120], hi: [240, 255, 214], keep: 0.1 } },
  { id: "Sauna", line: "Ninety degrees, then straight back in the pool. You will swear once.", facts: [["Mixed", "Every day from 10:00"], ["With a swim", "€11"]], tone: { lo: [74, 8, 12], mid: [226, 72, 34], hi: [255, 226, 178], keep: 0 } },
  { id: "Lates", line: "The lights go under the water and the speakers go off. Fridays, until midnight.", facts: [["Doors", "Fridays, 21:00"], ["Swim and a drink", "€14"]], tone: { lo: [6, 4, 38], mid: [50, 44, 176], hi: [180, 206, 255], keep: 0.05 } },
  { id: "Join", line: "One price opens every door. Leave whenever you like, we don’t ring to ask why.", facts: [["Everything", "€38 a month"], ["Bring a friend", "Free on Sundays"]], tone: { lo: [86, 16, 62], mid: [240, 108, 138], hi: [255, 240, 226], keep: 0 } },
];

const VS = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;
const FS = `
precision highp float;
uniform vec2 R; uniform float K; uniform vec2 PS; uniform float T; uniform float calm;
uniform sampler2D P; uniform sampler2D TA; uniform sampler2D TB;
uniform vec3 loA; uniform vec3 miA; uniform vec3 hiA; uniform float kA;
uniform vec3 loB; uniform vec3 miB; uniform vec3 hiB; uniform float kB;
uniform vec4 bar; uniform vec4 drop; uniform vec2 wob; uniform vec3 wipe; uniform vec4 rip[3];

vec2 sway(vec2 p){
  vec2 w = vec2(sin(p.y*.019+T*1.3)+.6*sin(p.y*.047-T*1.9+p.x*.011), cos(p.x*.016+T*1.1)+.6*sin(p.x*.039+T*1.6-p.y*.013)) * calm;
  // Rings left by the drop landing.
  for(int i=0;i<3;i++){
    vec2 d = p - rip[i].xy; float r = length(d)+.001; float front = rip[i].z*430.;
    float band = exp(-pow((r-front)/70.,2.));
    w += d/r * sin((r-front)*.075) * band * rip[i].w * 13.;
  }
  return w;
}
vec3 look(vec2 p, sampler2D tx, vec3 lo, vec3 mi, vec3 hi, float keep){
  vec2 w = sway(p);
  float k = max(R.x/PS.x, R.y/PS.y);
  vec2 uv = ((p + w*2.4 - R*.5)/k)/PS + .5;
  vec3 c = texture2D(P, uv).rgb;
  float l = clamp(dot(c, vec3(.3,.55,.15))*1.22-.07, 0., 1.);
  vec3 g = l < .5 ? mix(lo, mi, l*2.) : mix(mi, hi, l*2.-1.);
  c = mix(g, c*1.08, keep);
  // It gets deeper lower down, which is also what keeps the words readable.
  c = mix(c, lo*.9, .42*smoothstep(.42, .74, p.y/R.y));
  float a = texture2D(tx, (p + w*4.)/R).a;
  // Paint on tiles: it takes the light the wall takes, grout and all.
  vec3 paint = mix(hi, vec3(1.), .75) * (.7 + .5*l);
  return mix(c, paint, a*.95);
}
vec3 scene(vec2 p){
  float d = length(p - wipe.xy) - wipe.z;
  if(wipe.z <= 0.) return look(p, TA, loA, miA, hiA, kA);
  vec2 n = normalize(p - wipe.xy + .001);
  float rim = smoothstep(-90., 0., d) * step(d, 0.);
  vec2 q = p - n * rim*rim * 120.;
  vec3 c = d < 0. ? look(q, TB, loB, miB, hiB, kB) : look(p + n*exp(-d/26.)*16., TA, loA, miA, hiA, kA);
  c += vec3(1.)*pow(rim, 7.)*.5;
  return c * (1. - .35*exp(-max(d,0.)/18.)*step(0., d));
}
float box(vec2 p, vec2 h, float r){ vec2 q = abs(p)-h+r; return min(max(q.x,q.y),0.)+length(max(q,0.))-r; }
float blob(vec2 p){
  vec2 e = p - drop.xy; float an = atan(e.y/drop.w, e.x/drop.z);
  float w = 1. + wob.x*cos(an*2.) + wob.y*cos(an*3.+T*2.);
  vec2 h = drop.zw*w; float m = min(h.x,h.y);
  return box(e, h, m);
}
float glass(vec2 p){
  float a = box(p-bar.xy, bar.zw, bar.w); float b = blob(p);
  float k = 20.; float h = clamp(.5+.5*(b-a)/k, 0., 1.);
  return mix(b, a, h) - k*h*(1.-h);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, R.y*K - gl_FragCoord.y)/K;
  float d = glass(p);
  if(d > 40.){ gl_FragColor = vec4(scene(p), 1.); return; }
  vec2 e = vec2(1.5, 0.);
  vec2 n = normalize(vec2(glass(p+e.xy)-glass(p-e.xy), glass(p+e.yx)-glass(p-e.yx)) + 1e-5);
  if(d > 0.){
    vec3 c = scene(p);
    c *= 1. - .34*exp(-d/11.)*(.6+.4*n.y);
    gl_FragColor = vec4(c, 1.); return;
  }
  float b = blob(p);
  float inDrop = smoothstep(1.5, -1.5, b);
  float edge = 1. - clamp(-d/24., 0., 1.);
  float bend = edge*edge*46.;
  // In the drop: big in the middle, wrapped hard round the rim.
  float rb = 1. - clamp(-b/(drop.w*.95), 0., 1.);
  vec2 nb = normalize(vec2(blob(p+e.xy)-blob(p-e.xy), blob(p+e.yx)-blob(p-e.yx)) + 1e-5);
  vec2 q = p - n*bend*(1.-inDrop);
  vec2 lens = drop.xy + (p-drop.xy)*.55 - nb*pow(rb, 3.)*drop.w*1.25;
  q = mix(q, lens, inDrop);
  vec2 split = mix(n*edge*edge*5., nb*pow(rb,2.)*7., inDrop);
  vec3 c = vec3(scene(q - split).r, scene(q).g, scene(q + split).b);
  vec3 deep = mix(c*.4, loA*.62, .55);
  vec3 lit = mix(c*1.35, vec3(1.), .5 - .34*pow(rb,2.));
  c = mix(deep, lit, inDrop);
  float glint = pow(edge, 5.)*pow(max(0., dot(n, normalize(vec2(-.45,-1.)))), 1.5) + .45*pow(edge, 6.)*pow(max(0., dot(n, normalize(vec2(.5,1.)))), 2.);
  c += glint*.85;
  float ring = smoothstep(2.4, .4, abs(b+1.))*(.35+.65*max(0., -nb.y))*step(b, 3.);
  c += ring*.5;
  // A bright caustic pooled at the bottom of the drop.
  c += inDrop*exp(-pow(length((p-drop.xy-vec2(0.,drop.w*.62))/vec2(drop.z*.6, drop.w*.2)),2.))*.28;
  gl_FragColor = vec4(c, 1.);
}`;

type Kit = { gl: WebGLRenderingContext; u: (n: string) => WebGLUniformLocation | null; ta: WebGLTexture | null; tb: WebGLTexture | null; ps: [number, number] };

export function LensNavDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const links = useRef<Array<HTMLAnchorElement | null>>([]);
  const copies = useRef<Array<HTMLElement | null>>([]);
  const kit = useRef<Kit | null>(null);
  const [page, setPage] = useState(0);
  const [flat, setFlat] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    bar: [0, 0, 0, 0],
    slots: [] as { x: number; w: number }[],
    drop: { x: 0, v: 0 } as Spring,
    wide: { x: 40, v: 0 } as Spring,
    squash: { x: 0, v: 0 } as Spring,
    swell: { x: 1, v: 0 } as Spring,
    shown: 0,
    next: -1,
    queued: -1,
    aim: 0,
    peek: -1,
    drag: null as number | null,
    moved: 0,
    wipe: { x: 0, y: 0, r: 0, v: 0 },
    rip: [0, 1, 2].map(() => ({ x: 0, y: 0, age: 9, amp: 0 })),
    ripN: 0,
    calm: 1,
    t: 0,
    ready: false,
  });

  const ring = (x: number, y: number, amp: number) => {
    const c = st.current;
    c.rip[c.ripN++ % 3] = { x, y, age: 0, amp };
    c.calm = 1;
  };

  /** The page's name, painted big enough to need walking along. */
  const paint = (i: number) => {
    const c = st.current;
    const f = frameRef.current;
    if (!f || !c.w) return null;
    const cv = document.createElement("canvas");
    const k = Math.min(1.5, c.k);
    cv.width = Math.round(c.w * k);
    cv.height = Math.round(c.h * k);
    const g = cv.getContext("2d");
    if (!g) return null;
    g.scale(k, k);
    const word = PAGES[i].id.toUpperCase();
    const fam = family(f, "--nv-krona");
    const pad = Math.max(16, c.w * 0.04);
    g.font = `100px ${fam}`;
    const tall = c.w < c.h;
    const full = g.measureText(word).width * 0.95;
    const size = Math.min(((c.w - pad * 2) / full) * 100, tall ? 999 : c.h * 0.56);
    g.font = `${size}px ${fam}`;
    g.letterSpacing = `${(-size * 0.05).toFixed(1)}px`;
    g.textBaseline = "alphabetic";
    const m = g.measureText(word);
    // On a phone the letters are drawn long, like the ones on a road.
    const long = tall ? Math.min(3.2, (c.h * (c.h > 700 ? 0.33 : 0.25)) / (size * 0.76)) : 1;
    g.translate(pad - m.actualBoundingBoxLeft * -0.2 - size * 0.02, c.h * (tall ? 0.115 : 0.15) + size * 0.76 * long);
    g.scale(1, long);
    g.fillText(word, 0, 0);
    return cv;
  };
  const load = (slot: "ta" | "tb", i: number) => {
    const g = kit.current;
    const cv = paint(i);
    if (!g || !cv) return;
    g.gl.activeTexture(slot === "ta" ? g.gl.TEXTURE1 : g.gl.TEXTURE2);
    g.gl.bindTexture(g.gl.TEXTURE_2D, g[slot]);
    g.gl.texImage2D(g.gl.TEXTURE_2D, 0, g.gl.RGBA, g.gl.RGBA, g.gl.UNSIGNED_BYTE, cv);
  };

  const showCopies = () => {
    const c = st.current;
    copies.current.forEach((el, i) => {
      if (!el) return;
      const on = i === c.shown || i === c.next;
      el.style.visibility = on ? "visible" : "hidden";
      const at = `${c.wipe.x.toFixed(1)}px ${c.wipe.y.toFixed(1)}px`;
      const r = c.wipe.r;
      // The words are wiped by the same circle the shader draws.
      el.style.clipPath = i === c.next ? `circle(${Math.max(0, r - 6).toFixed(1)}px at ${at})` : "none";
      const hole = i === c.shown && c.next >= 0 ? `radial-gradient(circle at ${at}, transparent ${r.toFixed(1)}px, #000 ${(r + 1).toFixed(1)}px)` : "none";
      el.style.maskImage = hole;
      el.style.setProperty("-webkit-mask-image", hole);
    });
  };

  const draw = () => {
    const c = st.current;
    const g = kit.current;
    // Ink on the word the drop is over, white on the rest.
    links.current.forEach((a, i) => {
      const sl = c.slots[i];
      if (!a || !sl) return;
      const over = clamp(1.15 - Math.abs(c.drop.x - sl.x) / (sl.w * 0.42));
      const v = Math.round(255 - 247 * over);
      a.style.color = `rgb(${v} ${Math.round(255 - 225 * over)} ${Math.round(255 - 213 * over)})`;
    });
    if (barRef.current) {
      barRef.current.style.setProperty("--x", `${c.drop.x.toFixed(1)}px`);
      barRef.current.style.setProperty("--w", `${(c.wide.x * 2).toFixed(1)}px`);
    }
    if (!g || !c.ready) return;
    const { gl, u } = g;
    const A = PAGES[c.shown].tone;
    const B = PAGES[Math.max(0, c.next)].tone;
    const v3 = (n: string, v: number[]) => gl.uniform3f(u(n), v[0] / 255, v[1] / 255, v[2] / 255);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform2f(u("R"), c.w, c.h);
    gl.uniform1f(u("K"), gl.drawingBufferWidth / c.w);
    gl.uniform2f(u("PS"), g.ps[0], g.ps[1]);
    gl.uniform1f(u("T"), c.t);
    gl.uniform1f(u("calm"), c.calm);
    v3("loA", A.lo);
    v3("miA", A.mid);
    v3("hiA", A.hi);
    gl.uniform1f(u("kA"), A.keep);
    v3("loB", B.lo);
    v3("miB", B.mid);
    v3("hiB", B.hi);
    gl.uniform1f(u("kB"), B.keep);
    gl.uniform4f(u("bar"), c.bar[0], c.bar[1], c.bar[2], c.bar[3]);
    const fast = clamp(Math.abs(c.drop.v) / 2600);
    const ry = c.bar[3] * 1.22 * c.swell.x * (1 - fast * 0.28 - c.squash.x * 0.12);
    gl.uniform4f(u("drop"), c.drop.x, c.bar[1], Math.max(ry, c.wide.x * c.swell.x) * (1 + fast * 0.55 + c.squash.x * 0.12), ry);
    gl.uniform2f(u("wob"), clamp(c.squash.x * 0.09, -0.12, 0.12), clamp(c.squash.v * 0.004, -0.05, 0.05));
    gl.uniform3f(u("wipe"), c.wipe.x, c.wipe.y, c.next >= 0 ? c.wipe.r : 0);
    c.rip.forEach((r, i) => gl.uniform4f(u(`rip[${i}]`), r.x, r.y, r.age, r.amp * Math.exp(-r.age * 1.7)));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const start = (i: number) => {
    const c = st.current;
    c.next = i;
    load("tb", i);
    c.wipe = { x: c.drop.x, y: c.bar[1], r: 1, v: 120 };
    c.swell.v += 5;
    ring(c.drop.x, c.bar[1], 1);
    setPage(i);
  };
  const finish = () => {
    const c = st.current;
    const g = kit.current;
    if (c.next < 0) return;
    c.shown = c.next;
    c.next = -1;
    c.wipe.r = 0;
    if (g) {
      [g.ta, g.tb] = [g.tb, g.ta];
      g.gl.activeTexture(g.gl.TEXTURE1);
      g.gl.bindTexture(g.gl.TEXTURE_2D, g.ta);
      g.gl.activeTexture(g.gl.TEXTURE2);
      g.gl.bindTexture(g.gl.TEXTURE_2D, g.tb);
    }
    showCopies();
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w || !c.slots.length) return false;
    c.t += dt * (0.25 + 0.75 * c.calm);
    const home = c.queued >= 0 ? c.queued : c.next >= 0 ? c.next : c.aim;
    const sl = c.slots[c.peek >= 0 && c.drag === null ? c.peek : home];
    // Pointing at a link only leans the drop that way. Choosing sends it.
    const to = c.drag ?? (c.peek >= 0 && c.peek !== home ? c.slots[home].x + (sl.x - c.slots[home].x) * 0.3 : c.slots[home].x);
    spring(c.drop, to, c.drag === null ? 150 : 420, c.drag === null ? 17 : 34, dt);
    spring(c.wide, c.slots[home].w * 0.5, 120, 16, dt);
    const hit = clamp(Math.abs(c.drop.v) / 1500);
    spring(c.squash, -hit * 0.8, 210, 7.5, dt);
    spring(c.swell, 1, 130, 9, dt);
    let near = Math.abs(c.drop.x - to) < 14 && Math.abs(c.drop.v) < 420;
    if (c.queued >= 0 && near && c.drag === null) {
      if (c.next >= 0) near = false;
      else if (c.queued === c.shown) c.queued = -1;
      else {
        const go = c.queued;
        c.queued = -1;
        start(go);
      }
    }
    if (c.next >= 0) {
      const far = Math.hypot(Math.max(c.wipe.x, c.w - c.wipe.x), Math.max(c.wipe.y, c.h - c.wipe.y)) + 100;
      // Slow to leave the drop, then it runs. Quicker still if you've already chosen again.
      c.wipe.v += (c.queued >= 0 ? 9000 : 2300) * dt;
      c.wipe.r += c.wipe.v * dt;
      if (c.wipe.r > far) finish();
    }
    c.rip.forEach((r) => (r.age += dt));
    // The water goes on moving for a while, then lies flat and the loop sleeps.
    const busy = c.next >= 0 || c.queued >= 0 || c.drag !== null || Math.abs(c.drop.v) > 4 || Math.abs(c.squash.v) > 0.02;
    c.calm = busy ? 1 : c.calm * Math.exp(-dt * 0.22);
    if (c.next >= 0) showCopies();
    draw();
    return busy || c.calm > 0.06;
  });

  const go = (i: number) => {
    const c = st.current;
    c.peek = -1;
    if (still()) {
      c.aim = i;
      c.drop = { x: c.slots[i]?.x ?? 0, v: 0 };
      c.shown = i;
      c.calm = 0.4;
      load("ta", i);
      setPage(i);
      showCopies();
      draw();
      return;
    }
    c.aim = i;
    c.queued = i;
    if (i === c.shown && c.next < 0) {
      c.queued = -1;
      c.swell.v += 3;
      ring(c.slots[i].x, c.bar[1], 0.5);
    }
    wake();
  };

  const measure = () => {
    const c = st.current;
    const bar = barRef.current;
    const cv = canvasRef.current;
    if (!bar || !cv || !c.w) return;
    c.bar = [bar.offsetLeft + bar.offsetWidth / 2, bar.offsetTop + bar.offsetHeight / 2, bar.offsetWidth / 2, bar.offsetHeight / 2];
    c.slots = links.current.map((a) => (a ? { x: bar.offsetLeft + a.offsetLeft + a.offsetWidth / 2, w: a.offsetWidth } : { x: 0, w: 0 }));
    c.drop = { x: c.slots[c.aim].x, v: 0 };
    c.wide = { x: c.slots[c.aim].w * 0.5, v: 0 };
    c.k = dprFor(c.w, c.h, 2.2e6);
    cv.width = Math.round(c.w * c.k);
    cv.height = Math.round(c.h * c.k);
    load("ta", c.shown);
    if (c.next >= 0) load("tb", c.next);
    showCopies();
    draw();
    if (!still()) wake();
  };

  useFrameSize(frameRef, (w, h) => {
    st.current.w = w;
    st.current.h = h;
    measure();
  });

  const again = useRef(measure);
  useEffect(() => {
    again.current = measure;
  });

  useEffect(() => {
    const cv = canvasRef.current;
    const f = frameRef.current;
    if (!cv || !f) return;
    let off = false;
    const gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) {
      const id = window.setTimeout(() => setFlat(true), 0);
      return () => window.clearTimeout(id);
    }
    const { p, u } = program(gl, VS, FS);
    gl.useProgram(p);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(p, "a");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    Promise.all([loadImage("pool"), fontReady(f, "--nv-krona")])
      .then(([im]) => {
        if (off) return;
        gl.activeTexture(gl.TEXTURE0);
        texture(gl, im);
        gl.activeTexture(gl.TEXTURE1);
        const ta = texture(gl, null);
        gl.activeTexture(gl.TEXTURE2);
        const tb = texture(gl, null);
        gl.uniform1i(u("P"), 0);
        gl.uniform1i(u("TA"), 1);
        gl.uniform1i(u("TB"), 2);
        kit.current = { gl, u, ta, tb, ps: [im.naturalWidth, im.naturalHeight] };
        st.current.ready = true;
        again.current();
      })
      .catch(() => !off && setFlat(true));
    return () => {
      off = true;
      kit.current = null;
    };
  }, []);

  useReset(playKey, () => {
    const c = st.current;
    c.next = c.queued = c.peek = -1;
    c.shown = c.aim = 0;
    c.drag = null;
    setPage(0);
    measure();
  });

  const nearest = (x: number) => {
    const c = st.current;
    let best = 0;
    c.slots.forEach((sl, i) => {
      if (Math.abs(sl.x - x) < Math.abs(c.slots[best].x - x)) best = i;
    });
    return best;
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(700);
    await g.move(links.current[2], 1000);
    await g.click();
    await g.wait(2500);
    await g.move(links.current[3], 500);
    await g.click();
    await g.wait(2300);
    // Then by hand: hold the drop and pull it along.
    g.down();
    await g.move(links.current[1], 1100);
    await g.move(links.current[4], 1300);
    g.up();
    await g.wait(2600);
  });

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.ln, flat && s.flat)}
      onPointerMove={(e) => {
        const c = st.current;
        const f = frameRef.current;
        if (!f || c.drag === null) return;
        const x = clamp(localPoint(f, e.clientX, e.clientY).x, c.slots[0].x, c.slots[c.slots.length - 1].x);
        c.moved += Math.abs(x - c.drag);
        c.drag = x;
        c.aim = nearest(x);
        wake();
      }}
      onPointerUp={() => {
        const c = st.current;
        if (c.drag === null) return;
        const x = c.drag;
        c.drag = null;
        if (c.moved > 8) go(nearest(x));
      }}
      onPointerLeave={() => {
        const c = st.current;
        if (c.drag !== null) {
          const x = c.drag;
          c.drag = null;
          go(nearest(x));
        }
      }}
    >
      <canvas ref={canvasRef} className={s.water} aria-hidden="true" />
      <b className={s.logo}>The Basin</b>
      <p className={s.temp}>Water today, 17&deg;</p>
      {PAGES.map((p, i) => (
        <section
          key={p.id}
          ref={(el) => {
            copies.current[i] = el;
          }}
          className={s.copy}
          aria-label={p.id}
          aria-hidden={page !== i}
        >
          <h3>{p.id}</h3>
          <p>{p.line}</p>
          <dl>
            {p.facts.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
      <nav
        ref={barRef}
        className={s.bar}
        aria-label="The Basin"
        onPointerDown={(e) => {
          const c = st.current;
          const f = frameRef.current;
          if (!f || still()) return;
          c.drag = c.drop.x;
          c.moved = 0;
          const x = localPoint(f, e.clientX, e.clientY).x;
          // Grab the drop itself to pull it. Anywhere else is a plain press.
          if (Math.abs(x - c.drop.x) > c.wide.x + 16) c.drag = null;
        }}
        onPointerLeave={() => {
          st.current.peek = -1;
          wake();
        }}
      >
        {PAGES.map((p, i) => (
          <a
            key={p.id}
            ref={(el) => {
              links.current[i] = el;
            }}
            href={`#${p.id.toLowerCase()}`}
            draggable={false}
            aria-current={page === i ? "page" : undefined}
            onPointerEnter={() => {
              st.current.peek = i;
              wake();
            }}
            onFocus={() => {
              st.current.peek = i;
              wake();
            }}
            onClick={(e) => {
              e.preventDefault();
              if (st.current.moved > 8) st.current.moved = 0;
              else go(i);
            }}
          >
            {p.id}
          </a>
        ))}
      </nav>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
