"use client";

import { useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { dprFor, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { NOISE, useQuad, type Quad } from "./quad";
import s from "./cast.module.css";

/* ------------------------------------------------------------------ */
/* T16. Signed on the way out. A physio's reviews are written where      */
/* people really write things: all over a plaster cast, in their own     */
/* hands and at their own angles. Press a scribble and the leg swings    */
/* round until you can read it. There's a pen if you'd like to join in.  */
/* ------------------------------------------------------------------ */

type Sign = { name: string; broke: string; said: string; by?: string; font: string; ink: string; x: number; y: number; w: number; a: number; size: number; lead?: number };
const BLUE = "#1c3fb0";
const BLACK = "#22222b";
const RED = "#c41f3a";
const GREEN = "#0b7a3c";
const SIGNS: Sign[] = [
  { name: "Brais", broke: "Left shin, on his daughter’s skateboard", said: "Eight weeks in one of these, eight more with Nuria. Yesterday I ran for a bus AND CAUGHT IT", font: "--ts-gochi", ink: BLUE, x: 208, y: 350, w: 352, a: -4, size: 34, lead: 0.96 },
  { name: "Marisa", broke: "Ankle, stepping off a kerb", said: "She said it would hurt. It did. She was right about the rest as well.", font: "--ts-apple", ink: BLACK, x: 232, y: 530, w: 350, a: 4, size: 21, lead: 1.42 },
  { name: "Dores", broke: "Knee, in week three of being engaged", said: "I walked down the aisle. Slowly, but everyone does", font: "--tx-hand", ink: RED, x: 548, y: 372, w: 232, a: 7, size: 41, lead: 0.92 },
  { name: "Leo", broke: "Shin, off a garage roof", said: "I can do 14 keepy uppies again. My record is 15", font: "--ts-reenie", ink: GREEN, x: 545, y: 522, w: 318, a: -4, size: 45, lead: 0.76 },
  { name: "Xurxo", broke: "Ankle, dancing", said: "Nuria counts VERY slowly when it’s the last ten", font: "--ts-grace", ink: BLACK, x: 745, y: 452, w: 215, a: -86, size: 37, lead: 0.92 },
  { name: "Suso", broke: "Two toes, on a church", said: "Did all my exercises. (Most.)", font: "--ts-gochi", ink: RED, x: 930, y: 512, w: 220, a: -28, size: 39, lead: 0.94 },
  { name: "Lina", broke: "Heel, off a ladder", said: "Back on the ladder by the olives. Holding on, this time", font: "--tx-hand", ink: BLUE, x: 985, y: 292, w: 180, a: 9, size: 36, lead: 0.9 },
];
/** What's on screen when nobody's being read. */
const HOME = { wide: { x: 606, y: 304, w: 1300, h: 800 }, tall: { x: 662, y: 284, w: 1180, h: 716 } };

const FS = `precision highp float;
uniform vec2 res,at,sun;uniform float zoom,turn,wig;
${NOISE}
float leg(vec2 w,out float s){
  vec2 a=vec2(-500.,398.),b=vec2(908.,464.),d=b-a;
  float k=clamp(dot(w-a,d)/dot(d,d),0.,1.);
  float x=a.x+d.x*k;
  float r=mix(214.,126.,k)+20.*exp(-pow((x-270.)/210.,2.));
  s=k*length(d);
  return length(w-a-d*k)-r;
}
float foot(vec2 w,out float s){
  vec2 a=vec2(944.,474.),b=vec2(1016.,126.),d=b-a;
  float k=clamp(dot(w-a,d)/dot(d,d),0.,1.);
  s=k*length(d);
  return length(w-a-d*k)-mix(140.,113.,k);
}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float shape(vec2 w){float s;return smin(leg(w,s),foot(w,s),64.);}
// How far the plaster stands up off the table.
float up(vec2 w){
  float s,q;
  float a=leg(w,s),b=foot(w,q);
  float d=smin(a,b,64.);
  float r=138.;
  float v=clamp(-d/r,0.,1.);
  float z=r*sqrt(v*(2.-v));
  // Bandage, wound on, each turn over the last.
  float across=dot(w,normalize(vec2(.02,1.)));
  float leg_=(s+across*.32+noise(w*.02)*22.)/74.;
  float foot_=(q-dot(w,vec2(.34,.05))+noise(w*.02+5.)*20.)/66.;
  float m=smoothstep(-26.,26.,a-b);
  float l=mix(fract(leg_),fract(foot_),m);
  z+=(l*3.4-smoothstep(.93,1.,l)*3.4)*smoothstep(0.,.3,v);
  z+=(noise(w*.09)-.5)*4.2+(noise(w*.021)-.5)*9.;
  z+=(sin(w.x*1.5+w.y*.24)*sin(w.y*1.5-w.x*.2))*.34*smoothstep(.35,.7,noise(w*.03+2.));
  return z;
}
vec4 toe(vec2 w,vec2 a,vec2 b,float r,float sway,vec3 skin){
  b.x+=sin(sway)*9.*wig;b.y+=cos(sway*1.3)*8.*wig;
  vec2 d=b-a;float k=clamp(dot(w-a,d)/dot(d,d),0.,1.);
  vec2 q=w-a-d*k;float e=length(q)-r*mix(.93,1.,k);
  if(e>1.5)return vec4(0.);
  float z=sqrt(max(0.,1.-pow(length(q)/r,2.)));
  vec3 n=vec3(q/r,z);
  float li=clamp(dot(n,normalize(vec3(sun.x,sun.y,1.1))),0.,1.);
  vec3 c=skin*(.44+.72*li);
  c+=vec3(.2,.03,.0)*(1.-z)*.35;
  // The nail, painted.
  vec2 nq=(w-b-vec2(-r*.05,-r*.32))/vec2(r*.5,r*.52);
  float nd=length(nq*vec2(1.,1.+.12*nq.y));
  vec3 pol=vec3(.95,.2,.36)*(.6+.55*li)+pow(li,24.)*.5;
  c=mix(c,skin*.62,smoothstep(1.16,1.04,nd));
  c=mix(c,pol,smoothstep(1.02,.94,nd));
  // Dark where it comes out of the plaster.
  c*=mix(.42,1.,smoothstep(.05,.62,k));
  return vec4(c,smoothstep(1.5,-1.,e));
}
void main(){
  vec2 p=gl_FragCoord.xy-res*.5;p.y=-p.y;
  float c=cos(turn),s=sin(turn);
  vec2 w=at+vec2(c*p.x+s*p.y,-s*p.x+c*p.y)/zoom;
  vec3 green=vec3(.035,.35,.27);
  // The couch it's resting on, and its shadow.
  vec2 dn=vec2(-sun.x,-sun.y)*46.;
  float sh=shape(w-dn);
  vec3 o=green*(1.+.05*(noise(w*.7)-.5));
  o*=mix(.42,1.,smoothstep(-70.,70.,sh));
  vec3 skin=vec3(.78,.5,.34);
  vec4 q=toe(w,vec2(1120.,130.),vec2(1138.,28.),23.,wig*3.+4.,skin);o=mix(o,q.rgb,q.a);
  q=toe(w,vec2(1092.,120.),vec2(1106.,-4.),26.,wig*3.+3.,skin);o=mix(o,q.rgb,q.a);
  q=toe(w,vec2(1055.,115.),vec2(1064.,-24.),29.,wig*3.+2.,skin);o=mix(o,q.rgb,q.a);
  q=toe(w,vec2(1014.,110.),vec2(1016.,-34.),31.,wig*3.+1.,skin);o=mix(o,q.rgb,q.a);
  q=toe(w,vec2(956.,110.),vec2(946.,-24.),46.,wig*3.,skin);o=mix(o,q.rgb,q.a);
  float d=shape(w);
  if(d<2.){
    float e=.9;
    float z=up(w);
    vec3 n=normalize(vec3(-(up(w+vec2(e,0.))-z)/e,-(up(w+vec2(0.,e))-z)/e,1.));
    vec3 l=normalize(vec3(sun,1.15));
    float li=clamp(dot(n,l),0.,1.);
    float rim=smoothstep(26.,0.,-d);
    vec3 gyp=mix(vec3(.5,.62,.6),vec3(1.,.985,.95),smoothstep(.05,.86,li));
    gyp+=green*rim*.32*(1.-li);
    gyp*=.97+.05*noise(w*.5);
    o=mix(gyp,o,smoothstep(-1.2,1.2,d*zoom));
  }
  gl_FragColor=vec4(o,1.);
}`;

/** Doodles, so it isn't all writing. */
const DOODLES = [
  { d: "M0 22C0-8 44-8 44 22C44 52 0 52 0 22M14 16V18M30 16V18M12 28Q22 40 33 27", x: 396, y: 282, ink: BLACK },
  { d: "M20 34C-10 12 4-8 20 8C36-8 50 12 20 34", x: 652, y: 350, ink: RED },
  { d: "M14 0V44M30 0V44M0 14H44M0 30H44M3 3L11 11M11 3L3 11M18 22A4 4 0 1 0 26 22A4 4 0 1 0 18 22M33 33L41 41M41 33L33 41", x: 742, y: 330, ink: BLUE },
  { d: "M0 30V8Q0 2 6 2H60Q68 2 70 12L73 30ZM0 16H71M14 3V16M30 3V16M46 3V16M10 30A6 6 0 1 0 22 30M50 30A6 6 0 1 0 62 30M-10 10H-22M-10 20H-28", x: 342, y: 441, ink: BLUE },
];

export function CastDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const quadRef = useRef<Quad | null>(null);
  const [who, setWho] = useState(-1);
  const [pen, setPen] = useState(false);
  const [lines, setLines] = useState<string[]>([]);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    pick: -1,
    wig: { x: 0, v: 0 } as Spring,
    cam: [0, 0, 0, 0].map(() => ({ x: 0, v: 0 }) as Spring),
    to: [0, 0, 0, 0],
    sun: [-0.62, -0.78],
    aim: [-0.62, -0.78],
    line: null as null | [number, number][],
    heights: [] as number[],
  });

  const paint = () => {
    const c = st.current;
    const [x, y, z, a] = c.cam.map((q) => q.x);
    const zoom = Math.exp(z);
    if (worldRef.current) worldRef.current.style.transform = `translate(${c.w / 2}px, ${c.h / 2}px) scale(${zoom}) rotate(${a}rad) translate(${-x}px, ${-y}px)`;
    const q = quadRef.current;
    if (!q || !c.w) return;
    q.gl.uniform2f(q.u("at"), x, y);
    q.gl.uniform2f(q.u("sun"), c.sun[0] * Math.cos(a) + c.sun[1] * Math.sin(a), -c.sun[0] * Math.sin(a) + c.sun[1] * Math.cos(a));
    q.gl.uniform1f(q.u("zoom"), zoom * c.k);
    q.gl.uniform1f(q.u("turn"), a);
    q.gl.uniform1f(q.u("wig"), c.wig.x);
    q.draw();
  };

  /** Where to stand for whoever's picked, or for the whole leg. */
  const stand = () => {
    const c = st.current;
    const up = c.w < c.h;
    const low = !up && c.h < 430;
    if (c.pick < 0) {
      const v = up ? HOME.tall : HOME.wide;
      const a = up ? Math.PI / 2 : 0;
      const [across, down] = up ? [v.h, v.w] : [v.w, v.h];
      const z = Math.log(up ? Math.min(c.w / across, (c.h * 0.8) / down) : Math.max(c.w / across, c.h / down) * (low ? 0.86 : 1));
      return [v.x, v.y + (low ? 60 : 0), z, a];
    }
    const q = SIGNS[c.pick];
    const h = c.heights[c.pick] || 150;
    const z = Math.min((c.w * (up ? 0.84 : 0.56)) / q.w, (c.h * (up ? 0.42 : low ? 0.6 : 0.5)) / h);
    return [q.x, q.y, Math.log(z), (-q.a * Math.PI) / 180];
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    let busy = false;
    c.cam.forEach((q, i) => {
      spring(q, c.to[i], 44, 11.4, dt);
      const near = i < 2 ? 0.05 : 0.0006;
      if (!settled(q, c.to[i], near)) busy = true;
      else c.cam[i] = { x: c.to[i], v: 0 };
    });
    spring(c.wig, 0, 90, 3.4, dt);
    if (!settled(c.wig, 0, 0.01)) busy = true;
    c.sun = c.sun.map((v, i) => v + (c.aim[i] - v) * (1 - Math.exp(-dt * 6)));
    if (Math.hypot(c.sun[0] - c.aim[0], c.sun[1] - c.aim[1]) > 0.005) busy = true;
    paint();
    return busy;
  });
  useQuad(canvasRef, FS, quadRef, () => {
    paint();
    wake();
  });

  const settle = () => {
    const c = st.current;
    c.to = stand();
    c.cam = c.to.map((x) => ({ x, v: 0 }));
    paint();
  };

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const cv = canvasRef.current;
    if (!cv) return;
    c.w = w;
    c.h = h;
    c.k = dprFor(w, h, 1.7e6);
    cv.width = Math.round(w * c.k);
    cv.height = Math.round(h * c.k);
    c.heights = Array.from(worldRef.current?.querySelectorAll<HTMLElement>("[data-sign]") ?? [], (e) => e.offsetHeight);
    settle();
    wake();
  });

  const read = (i: number) => {
    const c = st.current;
    c.heights = Array.from(worldRef.current?.querySelectorAll<HTMLElement>("[data-sign]") ?? [], (e) => e.offsetHeight);
    c.pick = i;
    setWho(i);
    if (i >= 0) setPen(false);
    c.to = stand();
    // Always the short way round.
    const turn = c.to[3] - c.cam[3].x;
    c.to[3] -= Math.round(turn / (Math.PI * 2)) * Math.PI * 2;
    if (still()) settle();
    else {
      c.wig.v += 7;
      wake();
    }
  };

  useReset(playKey, () => {
    st.current.pick = -1;
    setWho(-1);
    setPen(false);
    setLines([]);
    settle();
    st.current.wig.v = 8;
    wake();
  });

  /** From the screen to the plaster. */
  const onLeg = (x: number, y: number): [number, number] => {
    const c = st.current;
    const [cx0, cy0, z, a] = c.cam.map((q) => q.x);
    const k = Math.exp(z);
    const dx = (x - c.w / 2) / k;
    const dy = (y - c.h / 2) / k;
    return [cx0 + Math.cos(a) * dx + Math.sin(a) * dy, cy0 - Math.sin(a) * dx + Math.cos(a) * dy];
  };
  const path = (p: [number, number][]) => p.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(1300);
    for (const [i, hold] of [[0, 3000], [4, 2900], [6, 2700]]) {
      await g.move(f.querySelector(`[data-sign="${i}"]`), 800);
      await g.click();
      await g.wait(hold);
      await g.move(f.querySelector("[data-back]"), 700);
      await g.click();
      await g.wait(1100);
    }
  });

  const w = who >= 0 ? SIGNS[who] : null;
  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.ca, w && s.near, pen && s.pen)}
      onPointerDown={(e) => {
        const f = frameRef.current;
        if (!f || !pen || (e.target as Element).closest("[data-ui]")) return;
        const p = localPoint(f, e.clientX, e.clientY);
        st.current.line = [onLeg(p.x, p.y)];
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const f = frameRef.current;
        const c = st.current;
        if (!f) return;
        const p = localPoint(f, e.clientX, e.clientY);
        if (c.line) {
          c.line.push(onLeg(p.x, p.y));
          lineRef.current?.setAttribute("d", path(c.line));
          return;
        }
        if (still() || e.pointerType === "touch") return;
        // The lamp leans the way you do.
        c.aim = [(p.x / c.w - 0.5) * 1.7, (p.y / c.h) * 0.9 - 1.15];
        wake();
      }}
      onPointerUp={() => {
        const c = st.current;
        if (!c.line) return;
        const d = c.line.length > 1 ? path(c.line) : `${path(c.line)}l0.1 0`;
        c.line = null;
        setLines((v) => [...v, d]);
        lineRef.current?.setAttribute("d", "");
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
      <div ref={worldRef} className={s.world}>
        <svg className={s.ink} viewBox="0 0 1300 760" aria-hidden="true">
          {DOODLES.map((q) => (
            <path key={q.d} d={q.d} transform={`translate(${q.x} ${q.y})`} stroke={q.ink} />
          ))}
          {lines.map((d, i) => (
            <path key={i} d={d} stroke={RED} strokeWidth="4.5" />
          ))}
          <path ref={lineRef} stroke={RED} strokeWidth="4.5" />
        </svg>
        {SIGNS.map((q, i) => (
          <button
            key={q.name}
            type="button"
            data-sign={i}
            disabled={pen}
            // Out of sight, out of the tab order.
            tabIndex={who >= 0 && who !== i ? -1 : 0}
            aria-pressed={who === i}
            className={s.sign}
            style={{ left: q.x, top: q.y, width: q.w, color: q.ink, fontFamily: `var(${q.font}), cursive`, fontSize: q.size, lineHeight: q.lead, "--a": `${q.a}deg` } as CSSProperties}
            onClick={() => read(who === i ? -1 : i)}
          >
            {q.said} <b>{q.name}</b>
          </button>
        ))}
      </div>

      <header className={s.head} data-ui>
        <p className={s.brand}>
          <b>Buena Pata</b> physio, for after the plaster
        </p>
        <h3>They all signed it on the way out.</h3>
      </header>
      <div className={s.foot} data-ui>
        <p className={s.who} aria-live="polite">
          {w ? (
            <span key={who}>
              <b>{w.name}</b>
              {w.broke}
            </span>
          ) : pen ? (
            <span key="pen">
              <b>Go on, then</b>
              It’s only plaster. Draw anywhere.
            </span>
          ) : (
            <span key="all">
              <b>{SIGNS.length} people, one leg</b>
              Press a scribble to read it.
            </span>
          )}
        </p>
        <div className={s.acts}>
          {w ? (
            <>
              <button type="button" data-back onClick={() => read(-1)}>
                Whole leg
              </button>
              <button type="button" className={s.go} onClick={() => read((who + 1) % SIGNS.length)}>
                Next one
              </button>
            </>
          ) : (
            <>
              {lines.length > 0 && (
                <button type="button" onClick={() => setLines([])}>
                  Rub mine out
                </button>
              )}
              <button type="button" className={s.go} aria-pressed={pen} onClick={() => setPen((v) => !v)}>
                {pen ? "Cap back on" : "Sign it yourself"}
              </button>
            </>
          )}
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
