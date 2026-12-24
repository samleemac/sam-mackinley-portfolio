"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { clamp, seeded } from "../transitions/motion";
import { settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { NOISE, useQuad, type Quad } from "../testimonials/quad";
import s from "./rings.module.css";

/* ------------------------------------------------------------------ */
/* A2. A ring a year. The founder planted an oak the week he opened, and */
/* when a storm brought it down they kept a slice. So the firm's history */
/* is there to be touched: thin rings for the bad years, a scorch where   */
/* the shed burned, a fat one for the summer it never stopped raining.   */
/* ------------------------------------------------------------------ */

const FROM = 1931;
const TO = 2023;
const YEARS = TO - FROM + 1;
const EVENTS: Record<number, string> = {
  1931: "Eladio Souto opens the sawmill and plants an oak outside it the same week. He tells everyone it’s advertising.",
  1944: "No rain to speak of. You can see it: the tree hardly bothered. Nor did the customers.",
  1953: "The drying shed burns down. It scorched this side of the tree and took the roof off. Both grew back.",
  1968: "The electric saw arrives. Eladio’s son Manuel calls it cheating, and never uses anything else again.",
  1987: "The fattest ring in it. It rained all summer, and we made nothing but doors that shut.",
  1994: "Manuel’s granddaughter Marta asks for a summer job. She runs the place now.",
  2009: "A thin one for everybody. Coffins and kitchens, and not many kitchens.",
  2023: "A storm brings it down on a Sunday, on nobody. This slice is on our wall. The rest is a table for forty.",
};
const MARKS = Object.keys(EVENTS).map(Number);
/** The rest of the time, which is most of the time. */
const QUIET = ["Doors, mostly.", "A good year. Nobody wrote anything down.", "Stairs. A great many stairs.", "Windows for the school.", "Nothing to report. Somebody’s birthday.", "A boat, for some reason."];

/** How much it grew each year, added up, so the last one ends at 1. */
const GREW = (() => {
  const rnd = seeded(8);
  const w = Array.from({ length: YEARS }, (_, i) => {
    const y = FROM + i;
    // Young trees race; old ones take their time.
    let v = (1.5 - (i / YEARS) * 0.85) * (0.72 + rnd() * 0.56);
    if (y >= 1943 && y <= 1946) v *= 0.36;
    if (y === 1953 || y === 1954) v *= 0.6;
    if (y >= 1986 && y <= 1988) v *= y === 1987 ? 2.9 : 1.4;
    if (y >= 2008 && y <= 2011) v *= 0.42;
    return v;
  });
  const all = w.reduce((a, b) => a + b, 0);
  let at = 0;
  return w.map((v) => (at += v / all));
})();
const start = (i: number) => (i > 0 ? GREW[i - 1] : 0);

const FS = `precision highp float;
uniform sampler2D rings;uniform vec2 res,mid,sun;uniform float rad,sel,on,grown,fire,scale;
${NOISE}
void main(){
  vec2 p=(vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)-mid)/rad;
  vec3 moss=vec3(.105,.2,.145)*(1.+.05*(hash(gl_FragCoord.xy)-.5));
  // Its shadow, down and to the right.
  float sh=length(p-vec2(.03,.05));
  vec3 o=moss*mix(.42,1.,smoothstep(grown*.9,grown*1.2+.06,sh));
  float a=atan(p.y,p.x),r0=length(p);
  vec2 dir=vec2(cos(a),sin(a));
  // Nothing that grows is round, and the middle's never in the middle.
  float wob=(fbm(dir*1.15+3.)-.47)*.24+(noise(dir*3.2+r0*.8)-.5)*.035+dir.x*.055*(1.-r0);
  float r=r0*(1.+wob);
  // The scorch, and how the tree closed over it.
  float th=a-(-2.45);th=mod(th+3.14159,6.28318)-3.14159;
  float scar=exp(-th*th*9.);
  r+=scar*.05*smoothstep(fire-.01,fire+.012,r)*exp(-max(0.,r-fire)*7.);
  float edge=grown;
  float bark=.046+.02*fbm(dir*9.+2.);
  if(r<edge+bark){
    float q=clamp(r,0.,.999);
    vec4 k=texture2D(rings,vec2(q,.5));
    float f=k.r,yr=floor(k.g*255.+.5),tone=k.b;
    float thick=k.a;
    // Early wood pale and open, late wood dense and dark: that's the line.
    float late=smoothstep(.42,.96,f)*smoothstep(1.02,.97,f);
    float heart=smoothstep(.8,.62,r+.05*noise(dir*4.));
    vec3 pale=mix(vec3(.87,.7,.47),vec3(.74,.5,.29),heart);
    vec3 dark=mix(vec3(.62,.41,.22),vec3(.42,.23,.12),heart);
    vec3 c=mix(pale,dark,late*(.55+.35*tone));
    c*=.9+.16*tone;
    // Rays, running out from the middle, and pores in the early wood.
    float ray=noise(vec2(a*150.,r*5.));
    c*=1.+.1*smoothstep(.72,.95,ray)-.06*smoothstep(.3,.1,noise(vec2(a*70.,r*3.)));
    float pore=step(.72,hash(floor(vec2(a*r*rad/scale*.42,r*rad/scale*.42))))*(1.-smoothstep(.02,.4,f));
    c*=1.-.2*pore;
    c*=.95+.1*fbm(p*7.);
    // Saw marks, in shallow arcs.
    vec2 sw=p-vec2(-3.4,1.2);
    float arc=sin(length(sw)*230.+noise(p*3.)*3.);
    c*=1.+arc*.022;
    // Char.
    float ch=scar*smoothstep(.022+.02*noise(dir*16.),.0,abs(r-fire-.012));
    c=mix(c,vec3(.06,.04,.035),clamp(ch*1.6,0.,1.));
    // It dried out on the wall, so it split.
    for(int i=0;i<5;i++){
      float fi=float(i);
      float ca=fi*1.31+.7+noise(vec2(r*7.,fi*4.))*.09;
      float d=a-ca;d=mod(d+3.14159,6.28318)-3.14159;
      float from=.02+.18*hash(vec2(fi,2.)),len=from+.3+.65*hash(vec2(fi,7.));
      float w=(.0022+.009*hash(vec2(fi,5.)))*smoothstep(from,from+.2,r)*smoothstep(len,len-.3,r);
      float crack=smoothstep(w,w*.35,abs(d)*r);
      c=mix(c,vec3(.13,.07,.04),crack*.94*step(.0008,w));
    }
    // Everything after the year you're on hasn't happened yet.
    float later=smoothstep(sel+.96,sel+1.,yr+f)*on;
    c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(.52,.55,.5),later*.72);
    // The year itself, let in as brass.
    float mine=on*step(abs(yr-sel),.5);
    float dl=dot(normalize(vec3(dir*(f-.5)*1.5,1.)),normalize(vec3(sun,.9)));
    vec3 brass=mix(vec3(.62,.38,.08),vec3(1.,.86,.46),clamp(dl*1.1-.12+.14*noise(vec2(a*40.,3.)),0.,1.));
    c=mix(c,brass,mine);
    // Close to the light, warmer.
    c*=.8+.34*smoothstep(1.7,.0,length(p-sun*.9));
    // Bark.
    float b=smoothstep(edge-.004,edge+.004,r);
    float plates=fbm(vec2(a*26.,r*20.))*.7+fbm(vec2(a*70.,r*60.))*.4;
    vec3 bk=mix(vec3(.11,.075,.06),vec3(.36,.27,.21),plates*plates*1.5);
    bk*=mix(1.,.5,smoothstep(edge+bark*.4,edge+bark,r));
    bk=mix(bk,vec3(.36,.42,.22),smoothstep(.62,.8,noise(dir*7.+r*9.))*.5);
    c=mix(c,bk,b);
    o=mix(c,o,smoothstep(edge+bark-.005,edge+bark,r));
  }
  gl_FragColor=vec4(o,1.);
}`;

/** A strip that says, for any distance from the middle, which year that is and how far through it. */
function strip() {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 1;
  const g = c.getContext("2d")!;
  const im = g.createImageData(2048, 1);
  const rnd = seeded(3);
  const tone = GREW.map(() => rnd());
  let i = 0;
  for (let x = 0; x < 2048; x++) {
    const r = (x + 0.5) / 2048;
    while (i < YEARS - 1 && r > GREW[i]) i++;
    im.data[x * 4] = Math.round(clamp((r - start(i)) / (GREW[i] - start(i))) * 255);
    im.data[x * 4 + 1] = i;
    im.data[x * 4 + 2] = Math.round(tone[i] * 255);
    im.data[x * 4 + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  return c;
}

export function RingsDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const quadRef = useRef<Quad | null>(null);
  const yearRef = useRef<HTMLParagraphElement>(null);
  const [year, setYear] = useState(0);
  const [asked, setAsked] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    mx: 0,
    my: 0,
    r: 100,
    to: 0,
    sel: { x: YEARS - 1, v: 0 } as Spring,
    on: { x: 0, v: 0 } as Spring,
    grown: 1,
    sun: [-0.5, -0.6],
    aim: [-0.5, -0.6],
    down: false,
  });

  const paint = () => {
    const c = st.current;
    const q = quadRef.current;
    if (yearRef.current) {
      const to = c.to ? c.to - FROM : YEARS - 1;
      const g = c.grown < 1 ? GREW.findIndex((v) => v >= c.grown) : Math.abs(c.sel.x - to) < 2 ? to : Math.round(c.sel.x);
      yearRef.current.textContent = String(FROM + clamp(g, 0, YEARS - 1));
    }
    if (!q || !c.w) return;
    const { gl, u } = q;
    gl.uniform2f(u("mid"), c.mx * c.k, c.my * c.k);
    gl.uniform2f(u("sun"), c.sun[0], c.sun[1]);
    gl.uniform1f(u("rad"), c.r * c.k);
    gl.uniform1f(u("scale"), c.k);
    gl.uniform1f(u("sel"), Math.round(c.sel.x));
    gl.uniform1f(u("on"), clamp(c.on.x));
    gl.uniform1f(u("grown"), c.grown);
    gl.uniform1f(u("fire"), start(1953 - FROM));
    q.draw();
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    if (c.grown < 1) c.grown = Math.min(1, c.grown + dt * (0.16 + c.grown * 0.42));
    spring(c.sel, c.to ? c.to - FROM : YEARS - 1, 120, 21, dt);
    spring(c.on, c.to ? 1 : 0, 60, 14, dt);
    c.sun = c.sun.map((v, i) => v + (c.aim[i] - v) * (1 - Math.exp(-dt * 6)));
    paint();
    return c.grown < 1 || !settled(c.sel, c.to ? c.to - FROM : YEARS - 1, 0.02) || !settled(c.on, c.to ? 1 : 0, 0.003) || Math.hypot(c.sun[0] - c.aim[0], c.sun[1] - c.aim[1]) > 0.006;
  });
  useQuad(canvasRef, FS, quadRef, (q) => {
    q.put("rings", strip());
    paint();
    wake();
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    c.w = w;
    c.h = h;
    c.k = fit(canvasRef.current, w, h, 1.5e6);
    const up = w < h;
    c.r = up ? Math.min(w * 0.56, h * 0.33) : Math.min(h * 0.66, w * 0.42);
    c.mx = up ? w * 0.5 : w * 0.745;
    c.my = up ? h * 0.285 : h * 0.5;
    paint();
    wake();
  });

  const pick = (y: number) => {
    const c = st.current;
    c.to = y;
    c.grown = 1;
    setYear(y);
    setAsked(false);
    if (still()) {
      c.sel = { x: y ? y - FROM : YEARS - 1, v: 0 };
      c.on = { x: y ? 1 : 0, v: 0 };
      paint();
    } else wake();
  };

  /** Which year's under the pointer, near enough: it leans towards the ones with a story. */
  const touch = (x: number, y: number) => {
    const c = st.current;
    const r = Math.hypot(x - c.mx, y - c.my) / c.r;
    if (r > 1.08) return;
    const i = clamp(GREW.findIndex((v) => v >= Math.min(0.999, r * 1.0)), 0, YEARS - 1);
    const raw = FROM + i;
    const near = MARKS.find((m) => Math.abs(m - raw) <= 1);
    pick(near ?? raw);
  };

  useReset(playKey, () => {
    const c = st.current;
    pick(0);
    c.on = { x: 0, v: 0 };
    c.sel = { x: YEARS - 1, v: 0 };
    if (!still()) c.grown = 0.004;
    wake();
  });

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(4300);
    const c = st.current;
    for (const [y, a, hold] of [[1953, -2.5, 2600], [1987, -2.9, 2500], [1994, 2.6, 1900], [2009, 2.75, 2300]]) {
      const r = ((start(y - FROM) + GREW[y - FROM]) / 2) * c.r;
      await g.move([(c.mx + Math.cos(a) * r) / c.w, (c.my + Math.sin(a) * r) / c.h], 1500);
      await g.wait(hold);
    }
    await g.move(f.querySelector("[data-next]"), 900);
    await g.click();
  });

  const story = year ? (EVENTS[year] ?? QUIET[(year * 7) % QUIET.length]) : "";
  const next = MARKS.find((m) => m > year);
  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.rg)}
      onPointerDown={(e) => {
        if ((e.target as Element).closest("[data-ui]")) return;
        const p = localPoint(frameRef.current!, e.clientX, e.clientY);
        touch(p.x, p.y);
      }}
      onPointerMove={(e) => {
        const c = st.current;
        const f = frameRef.current;
        if (!f || (e.target as Element).closest("[data-ui]")) return;
        const p = localPoint(f, e.clientX, e.clientY);
        c.aim = [(p.x - c.mx) / c.r, (p.y - c.my) / c.r].map((v) => clamp(v, -1, 1));
        if (c.grown >= 1) touch(p.x, p.y);
        if (!still()) wake();
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
      <p className={s.brand}>
        <b>Souto</b> sawmill and joinery
      </p>
      <div className={cx(s.words, year > 0 && s.open)} data-ui>
        <p ref={yearRef} className={s.year} aria-hidden="true">
          {TO}
        </p>
        {year ? (
          <p key={story} className={s.story} aria-live="polite">
            {story}
          </p>
        ) : (
          <>
            <h3>We planted this the week we opened.</h3>
            <p className={s.story}>A storm had it down in 2023, so now we can show you everything. Touch a ring.</p>
          </>
        )}
      </div>
      <div className={s.acts} data-ui>
        <label>
          <span>{FROM}</span>
          <input
            type="range"
            min={FROM}
            max={TO}
            value={year || TO}
            aria-label="Year"
            aria-valuetext={year ? `${year}. ${story}` : "All of it"}
            onChange={(e) => pick(+e.target.value)}
          />
          <span>{TO}</span>
        </label>
        <div>
          <button type="button" data-next onClick={() => pick(next ?? 0)}>
            {!year ? "From the start" : next ? "What happened next" : "All of it"}
          </button>
          <button type="button" className={s.go} onClick={() => setAsked(true)}>
            {asked ? "Demo only" : "Visit the saws"}
          </button>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
