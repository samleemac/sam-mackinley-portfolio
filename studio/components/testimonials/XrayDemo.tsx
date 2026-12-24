"use client";

import { useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { dprFor, family, fontReady, mix, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { NOISE, useQuad, type Quad } from "./quad";
import { FILM, film } from "./xray";
import s from "./xray.module.css";

/* ------------------------------------------------------------------ */
/* T19. Hold it up to the light. A vet's patients can't leave a review,  */
/* so here's the evidence: pull an x-ray out of the rack, put it over    */
/* the light and see what they'd swallowed, with a word from whoever     */
/* drove them there. The film only shows where there's light behind it.  */
/* ------------------------------------------------------------------ */

const CASES = [
  { name: "Morcilla", kind: "dachshund", found: "One of the good spoons", said: "They rang me at midnight to say she was fine and had asked for her tea.", by: "Antía" },
  { name: "Señor", kind: "cat", found: "Fourteen hair ties", said: "I’d bought three packets since March. I owe my daughter an apology.", by: "Raquel" },
  { name: "Duque", kind: "goose", found: "The front door key", said: "They stayed open for us. We couldn’t have gone home anyway.", by: "Fermín" },
  { name: "Flash", kind: "tortoise", found: "Nothing at all", said: "They said he’s just slow. Then they wouldn’t take any money.", by: "Elvira" },
];
const N = CASES.length;

const FS = `precision highp float;
uniform sampler2D f0,f1,f2,f3;uniform vec2 res,box,half_,size;uniform float px,on,t;
uniform vec4 at0,at1,at2,at3;
${NOISE}
float round_(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec3 lay(vec3 under,vec2 p,vec4 at,sampler2D f,float light){
  float c=cos(at.z),s=sin(at.z);
  vec2 d=p-at.xy;d=vec2(c*d.x+s*d.y,-s*d.x+c*d.y);
  // Its shadow on whatever's behind.
  float sh=round_(d-vec2(5.,9.),size,8.);
  under*=1.-.4*smoothstep(16.,-6.,sh)*(1.-light*.8);
  float e=round_(d,size,9.);
  if(e>1.)return under;
  vec2 uv=d/size*.5+.5;uv.y=1.-uv.y;
  float k=texture2D(f,uv).r;
  k*=.95+.1*noise(d*1.4);
  // What gets through: next to nothing where it's black, nearly all where it's white.
  vec3 through=mix(vec3(.012,.02,.03),vec3(.86,.96,1.),pow(k,.86));
  vec3 lit=under*through;
  // With nothing behind it, it's a dark sheet with a sheen and a ghost of a picture.
  float sheen=smoothstep(.5,.0,abs(fract((d.x*.6+d.y)/900.+.35)-.5))*.02;
  vec3 dead=vec3(.052,.066,.084)+vec3(.1,.13,.16)*k*.62+sheen;
  vec3 o=lit+dead*(1.-light);
  o+=vec3(.2,.24,.27)*smoothstep(1.6,.2,abs(e+1.2))*(1.-light*.6)*.55;
  return mix(o,under,smoothstep(-.6,1.,e));
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/px;
  vec2 q=p-box;
  float e=round_(q,half_,10.);
  float far=max(0.,e);
  // A warm dark wall, with cold light spilling on to it.
  vec3 wall=vec3(.215,.115,.13)*(.86+.2*noise(p*.9)*.5+.1*fbm(p*.006));
  wall+=vec3(.5,.62,.68)*on*(exp(-far/90.)*.36+exp(-far/360.)*.16);
  float light=smoothstep(.8,-.8,e)*on;
  float tubes=.93+.07*cos(q.x/half_.x*9.42);
  float edge=smoothstep(0.,34.,-e);
  vec3 lamp=vec3(.93,.99,1.)*mix(.72,1.,edge)*tubes;
  vec3 o=mix(wall,mix(vec3(.5,.52,.52),lamp,on),smoothstep(.8,-.8,e));
  // Steel round the edge.
  float rim=round_(q,half_+13.,18.);
  float steel=smoothstep(.8,-.8,rim)*smoothstep(-.8,.8,e);
  o=mix(o,mix(vec3(.36,.37,.39),vec3(.74,.77,.79),clamp(.5-q.y/half_.y*.5+.18*noise(vec2(p.x*.02,p.y*2.)),0.,1.))+on*.1,steel);
  o=lay(o,p,at0,f0,light);
  o=lay(o,p,at1,f1,light);
  o=lay(o,p,at2,f2,light);
  o=lay(o,p,at3,f3,light);
  o+=(hash(gl_FragCoord.xy)-.5)*.012;
  gl_FragColor=vec4(o,1.);
}`;

export function XrayDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const quadRef = useRef<Quad | null>(null);
  const [up, setUp] = useState(-1);
  const [asked, setAsked] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    on: 0,
    t: 0,
    up: -1,
    size: [100, 66],
    box: { x: 0, y: 0, w: 10, h: 10 },
    slots: CASES.map(() => ({ x: 0, y: 0, a: 0 })),
    films: CASES.map(() => ({ x: { x: 0, v: 0 } as Spring, y: { x: 0, v: 0 } as Spring, a: { x: 0, v: 0 } as Spring })),
    pics: [] as HTMLCanvasElement[],
    drag: null as null | { i: number; dx: number; dy: number; moved: number; x0: number; y0: number },
    skip: false,
  });

  const home = (i: number) => {
    const c = st.current;
    return i === c.up ? { x: c.box.x, y: c.box.y, a: [-0.012, 0.009, -0.006, 0.012][i] } : c.slots[i];
  };

  const paint = () => {
    const c = st.current;
    const q = quadRef.current;
    if (!q || !c.w || c.pics.length < N) return;
    const { gl, u } = q;
    gl.uniform1f(u("px"), c.k);
    gl.uniform1f(u("on"), c.on);
    gl.uniform2f(u("box"), c.box.x, c.box.y);
    gl.uniform2f(u("half_"), c.box.w / 2, c.box.h / 2);
    gl.uniform2f(u("size"), c.size[0] / 2, c.size[1] / 2);
    c.films.forEach((f, i) => gl.uniform4f(u(`at${i}`), f.x.x, f.y.x, f.a.x, 0));
    q.draw();
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    c.t += dt;
    // Tubes never come on first time.
    const want = still() ? 1 : c.t < 0.25 ? 0 : c.t < 0.33 ? 0.7 : c.t < 0.5 ? 0.08 : c.t < 0.56 ? 0.85 : c.t < 0.7 ? 0.3 : 1;
    c.on += (want - c.on) * (1 - Math.exp(-dt * (want > c.on ? 34 : 22)));
    let busy = c.t < 1.1;
    c.films.forEach((f, i) => {
      if (c.drag?.i === i) {
        spring(f.a, 0, 90, 12, dt);
        busy = true;
        return;
      }
      const to = home(i);
      spring(f.x, to.x, 92, 15.5, dt);
      spring(f.y, to.y, 92, 15.5, dt);
      spring(f.a, to.a + clamp(f.x.v * 0.00006, -0.09, 0.09), 80, 10, dt);
      if (!settled(f.x, to.x, 0.06) || !settled(f.y, to.y, 0.06) || !settled(f.a, to.a, 0.0006)) busy = true;
    });
    paint();
    return busy;
  });

  const load = () => {
    const c = st.current;
    const f = frameRef.current;
    if (!f || !c.w) return;
    // Drawn once, sharp enough for the biggest it'll be shown.
    const scale = Math.min(1.7, Math.max(0.7, (c.size[0] * c.k) / FILM.w));
    c.pics = CASES.map((q, i) => film(i, `${q.name}  ${q.kind}`, family(f, "--ts-atkinson"), scale));
    c.pics.forEach((p, i) => quadRef.current?.put(`f${i}`, p));
    paint();
  };

  useQuad(canvasRef, FS, quadRef, () => {
    load();
    wake();
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const cv = canvasRef.current;
    const f = frameRef.current;
    if (!cv || !f) return;
    c.w = w;
    c.h = h;
    c.k = dprFor(w, h, 1.9e6);
    cv.width = Math.round(w * c.k);
    cv.height = Math.round(h * c.k);
    const tall = w < h;
    const low = !tall && h < 430;
    const W = tall ? Math.min(w - 52, h * 0.6) : Math.min(w * 0.55, h * (low ? 0.92 : 1.02));
    c.size = [W, W / 1.5];
    c.box = tall ? { x: w / 2, y: h * 0.085 + 44 + W / 3, w: W + 12, h: W / 1.5 + 12 } : { x: w * 0.955 - W / 2 - 10, y: h * (low ? 0.06 : 0.075) + W / 3 + 14, w: W + 16, h: W / 1.5 + 16 };
    // The rack: four of them along the bottom, just their top edges showing.
    const peek = tall ? Math.max(92, h * 0.15) : Math.max(68, h * 0.155);
    const step = (w * (tall ? 1 : 0.92)) / N;
    c.slots = CASES.map((_, i) => ({ x: tall ? step * i + W / 2 + 4 : w * 0.04 + step * i + W / 2, y: h - peek + W / 3 + [6, -3, 4, 0][i], a: [0.014, -0.02, 0.01, -0.012][i] }));
    f.style.setProperty("--peek", `${peek}px`);
    f.style.setProperty("--step", `${step}px`);
    f.style.setProperty("--fw", `${W}px`);
    f.style.setProperty("--boxl", `${c.box.x - c.box.w / 2}px`);
    f.style.setProperty("--boxt", `${c.box.y - c.box.h / 2}px`);
    f.style.setProperty("--boxb", `${c.box.y + c.box.h / 2}px`);
    c.films.forEach((q, i) => {
      const to = home(i);
      q.x = { x: to.x, v: 0 };
      q.y = { x: to.y, v: 0 };
      q.a = { x: to.a, v: 0 };
    });
    fontReady(f, "--ts-atkinson", "700").then(() => {
      if (!frameRef.current) return;
      load();
      wake();
    });
  });

  const show = (i: number) => {
    const c = st.current;
    c.up = i;
    setUp(i);
    setAsked(false);
    if (still()) {
      c.films.forEach((q, k) => {
        const to = home(k);
        q.x = { x: to.x, v: 0 };
        q.y = { x: to.y, v: 0 };
        q.a = { x: to.a, v: 0 };
      });
    }
    wake();
  };

  useReset(playKey, () => {
    const c = st.current;
    c.t = 0;
    c.on = 0;
    c.drag = null;
    show(-1);
  });

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(1500);
    const c = st.current;
    const box = (): [number, number] => [(c.box.x + c.size[0] * 0.04) / c.w, (c.box.y - c.size[1] * 0.12) / c.h];
    for (const [i, hold] of [[0, 3300], [2, 3300], [3, 2600]]) {
      await g.move(f.querySelector(`[data-film="${i}"]`), 850);
      g.down();
      await g.move(box(), 1150);
      g.up();
      await g.wait(hold);
    }
  });

  const point = (e: React.PointerEvent) => localPoint(frameRef.current!, e.clientX, e.clientY);
  const grab = (i: number, e: React.PointerEvent) => {
    const c = st.current;
    const p = point(e);
    c.skip = false;
    c.drag = { i, dx: c.films[i].x.x - p.x, dy: c.films[i].y.x - p.y, moved: 0, x0: p.x, y0: p.y };
    if (e.isTrusted) e.currentTarget.setPointerCapture(e.pointerId);
    wake();
  };
  const drop = () => {
    const c = st.current;
    const d = c.drag;
    if (!d) return;
    c.drag = null;
    c.skip = d.moved > 6;
    if (!c.skip) {
      wake();
      return;
    }
    const q = c.films[d.i];
    const near = Math.abs(q.x.x - c.box.x) < c.box.w * 0.62 && Math.abs(q.y.x - c.box.y) < c.box.h * 0.8;
    show(near ? d.i : c.up === d.i ? -1 : c.up);
  };
  const w = up >= 0 ? CASES[up] : null;

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.xr)}
      onPointerMove={(e) => {
        const c = st.current;
        const d = c.drag;
        if (!d) return;
        const p = point(e);
        const q = c.films[d.i];
        d.moved = Math.max(d.moved, Math.hypot(p.x - d.x0, p.y - d.y0));
        if (d.moved < 4) return;
        // Once it's out of the rack, hold it by the middle, not the top edge.
        const lift = clamp((d.y0 - p.y) / (c.h * 0.3));
        const x = p.x + mix(d.dx, 0, lift);
        const y = p.y + mix(d.dy, c.size[1] * 0.1, lift);
        q.a.v += (x - q.x.x) * 0.0016;
        q.x = { x, v: 0 };
        q.y = { x: y, v: 0 };
        wake();
      }}
      onPointerUp={drop}
      onPointerCancel={drop}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
      <p className={s.brand}>
        <b>Rabo</b> vets, day and night
      </p>
      <div key={up} className={s.words} aria-live="polite">
        {w ? (
          <>
            <h3>{w.found}.</h3>
            <blockquote>{w.said}</blockquote>
            <p>
              {w.by}, with {w.name}
            </p>
          </>
        ) : (
          <>
            <h3>They all went home fine.</h3>
            <p>Our patients can’t leave reviews. Hold one of these up to the light instead.</p>
          </>
        )}
      </div>
      {w && (
        <button
          type="button"
          className={s.lit}
          aria-label={`Put ${w.name}’s x-ray back`}
          onPointerDown={(e) => grab(up, e)}
          onClick={() => {
            if (st.current.skip) st.current.skip = false;
            else show(-1);
          }}
        />
      )}
      <div className={s.rack}>
        {CASES.map((q, i) => (
          <button
            key={q.name}
            type="button"
            data-film={i}
            aria-pressed={up === i}
            className={s.film}
            style={{ "--i": i } as CSSProperties}
            onPointerDown={(e) => up !== i && grab(i, e)}
            onClick={() => {
              if (st.current.skip) {
                st.current.skip = false;
                return;
              }
              show(up === i ? -1 : i);
            }}
          >
            <b>{q.name}</b>
            <span>{q.kind}</span>
          </button>
        ))}
      </div>
      <button type="button" className={s.go} onClick={() => setAsked(true)}>
        {asked ? "Demo only" : "Ring us now"}
      </button>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
