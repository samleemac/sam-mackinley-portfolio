"use client";

import { useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { dprFor, loadImage, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { NOISE, useQuad, type Quad } from "./quad";
import s from "./same.module.css";

/* ------------------------------------------------------------------ */
/* T11. Same words. Five guests, one hut, and not one word different     */
/* between the one-star review and the five. Slide the stars and the     */
/* weather comes round to that person's way of seeing it. It tells the   */
/* right people to book and, just as usefully, the wrong ones not to.    */
/* ------------------------------------------------------------------ */

/** Each pair of halves is one line on a wide screen and two on a phone. */
const SAID = [
  [["No signal, no", "hot water,"], ["and nobody", "for miles."]],
  [["The dog got", "in the bed"], ["and stayed", "there."]],
  [["There was nothing", "to do,"], ["so we did", "nothing."]],
];
const GUESTS = [
  { name: "Dean", what: "gone by ten the same night", cta: "Find me a hotel" },
  { name: "Colette", what: "would have liked a kettle", cta: "Find me a hotel" },
  { name: "Rolf", what: "still can’t decide", cta: "Ask us something" },
  { name: "Inma", what: "brought her own kettle", cta: "Book a night" },
  { name: "Marga", what: "on her fourth visit", cta: "Book a night" },
];
const STAR = "M20 2.6L25.4 13.8L37.7 15.4L28.7 23.9L30.9 36.1L20 30.2L9.1 36.1L11.3 23.9L2.3 15.4L14.6 13.8Z";
/** The photo's own shape. */
const SHAPE = 1.5;

const FS = `precision highp float;
uniform sampler2D photo;uniform vec2 res,fit,pan;uniform float good,t,on;
${NOISE}
float rain(vec2 p,float cols,float fall,float seed){
  p.x+=p.y*.12;
  float x=p.x*cols,i=floor(x);
  float o=hash(vec2(i,seed));
  float y=p.y*(1.5+o)+t*fall*(.8+.5*o)+o*31.;
  float j=floor(y),n=hash(vec2(i+seed,j));
  float l=smoothstep(.0,.25,fract(y))*smoothstep(.62,.25,fract(y));
  return step(.6,n)*l*smoothstep(.5,.05,abs(fract(x)-.5)*2.4);
}
void main(){
  vec2 p=gl_FragCoord.xy/res;
  float wide=res.x/res.y;
  vec2 q=vec2(p.x*wide,p.y);
  vec2 uv=(p-.5)*fit+.5+pan;
  // The sun doesn't come on like a light. The cloud's edge goes over the field.
  float edge=fbm(vec2(q.x*1.6-t*.02,q.y*2.2));
  float g=smoothstep(-.22,.3,good*1.75-(1.-p.x)*.62-edge*.9+.12)*smoothstep(0.,.14,good);
  // Air moving in the grass.
  uv.x+=sin(uv.y*60.+t*1.4+uv.x*20.)*.0007*smoothstep(.45,.1,uv.y);
  vec3 c=texture2D(photo,uv).rgb;
  float l=dot(c,vec3(.3,.59,.11));
  vec3 bad=mix(vec3(l),c,.22);
  bad=pow(bad,vec3(1.1))*vec3(.56,.64,.7);
  float mist=fbm(vec2(q.x*1.5+t*.05,q.y*3.));
  bad=mix(bad,vec3(.5,.55,.58),clamp((.2+.75*mist)*smoothstep(.28,.95,p.y+mist*.2),0.,.86));
  float r=rain(q,90.,3.4,1.)*.2+rain(q,48.,4.3,7.)*.24+rain(q,20.,5.6,13.)*.2;
  bad+=r*vec3(.7,.76,.8)*(1.-smoothstep(.15,.5,good));
  vec3 gold=c*vec3(1.2,1.03,.74);
  gold=mix(gold,gold*gold*(3.-2.*gold),.45);
  vec2 sun=vec2(wide*.93,1.02);
  vec2 d=q-sun;
  float a=atan(d.y,d.x),far=length(d);
  float rays=smoothstep(.35,.9,noise(vec2(a*9.,t*.12))*.6+noise(vec2(a*23.,3.-t*.09))*.5);
  gold+=vec3(1.,.66,.26)*(exp(-far*1.9)*.85+rays*exp(-far*1.15)*.36);
  // Whatever's floating about in the light.
  vec2 m=q*13.+vec2(t*.12,sin(t*.3+q.x*4.)*.3-t*.05);
  vec2 mi=floor(m),mf=fract(m)-.5;
  float mh=hash(mi);
  float dot_=smoothstep(.055*mh,.0,length(mf-vec2(hash(mi+3.)-.5,hash(mi+9.)-.5)*.7))*step(.72,mh);
  gold+=vec3(1.,.85,.5)*dot_*exp(-far*.7)*.9;
  vec3 o=mix(bad,gold,g);
  // Room for the words.
  o*=mix(1.,.24,smoothstep(.62,.0,p.y))*mix(1.,.62,smoothstep(.8,1.,p.y));
  gl_FragColor=vec4(o*on,1.);
}`;

export function SameDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const quadRef = useRef<Quad | null>(null);
  const saidRef = useRef<HTMLQuoteElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const [stars, setStars] = useState(1);
  const [which, setWhich] = useState(0);
  const [done, setDone] = useState(false);
  const st = useRef({ w: 0, h: 0, t: 0, to: 1, good: { x: 1, v: 0 } as Spring, seen: false, left: 14, photo: null as HTMLImageElement | null });

  const paint = () => {
    const c = st.current;
    const q = quadRef.current;
    const v = c.good.x;
    // Said flatly, or said with feeling. Same words.
    saidRef.current?.style.setProperty("--wt", String(Math.round(260 + clamp((v - 1) / 4, 0, 1.06) * 600)));
    if (fillRef.current) fillRef.current.style.clipPath = `inset(0 ${(100 - clamp(v / 5) * 100).toFixed(2)}% 0 0)`;
    if (!q || !c.w) return;
    const wide = c.w / c.h;
    const k = 0.94;
    q.gl.uniform2f(q.u("fit"), (wide > SHAPE ? 1 : wide / SHAPE) * k, (wide > SHAPE ? SHAPE / wide : 1) * k);
    q.gl.uniform2f(q.u("pan"), wide < 1 ? 0.05 : 0, wide > SHAPE ? 0.01 : 0);
    q.gl.uniform1f(q.u("good"), clamp((v - 1) / 4));
    q.gl.uniform1f(q.u("t"), c.t);
    q.gl.uniform1f(q.u("on"), c.seen ? 1 : 0);
    q.draw();
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    c.t += dt;
    c.left -= dt;
    spring(c.good, c.to, 46, 11, dt);
    paint();
    // It rains for as long as you're looking, but a small card settles down.
    return !settled(c.good, c.to, 0.002) || (!still() && (full || c.left > 0));
  });

  useQuad(canvasRef, FS, quadRef, (q) => {
    const c = st.current;
    const go = (im: HTMLImageElement) => {
      c.photo = im;
      q.put("photo", im);
      c.seen = true;
      paint();
      wake();
    };
    if (c.photo) go(c.photo);
    else loadImage("st-barn").then(go, () => undefined);
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    c.w = w;
    c.h = h;
    const k = dprFor(w, h, 1.5e6);
    const cv = canvasRef.current;
    if (cv) {
      cv.width = Math.round(w * k);
      cv.height = Math.round(h * k);
    }
    paint();
    wake();
  });

  const rate = (v: number) => {
    const c = st.current;
    c.to = clamp(v, 1, 5);
    c.left = 14;
    if (still()) c.good = { x: c.to, v: 0 };
    setStars(Math.round(c.to));
    setDone(false);
    wake();
  };

  useReset(playKey, () => {
    st.current.good = { x: 1, v: 0 };
    rate(1);
    setWhich(0);
  });

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    const row = f?.querySelector<HTMLElement>("[data-row]");
    if (!f || !row) return;
    await g.wait(1900);
    const at = (v: number): [number, number] => {
      const R = f.getBoundingClientRect();
      const r = row.getBoundingClientRect();
      return [(r.left - R.left + (r.width * (v - 0.5)) / 5) / R.width, (r.top - R.top + r.height / 2) / R.height];
    };
    await g.move(at(1), 700);
    await g.wait(300);
    // A made-up pointer can't drag a real slider, so it's set as it passes.
    for (const [v, ms, hold] of [[2, 420, 350], [3, 420, 500], [4, 420, 350], [5, 420, 2300]]) {
      await g.move(at(v), ms);
      rate(v);
      await g.wait(hold);
    }
    await g.move(f.querySelector("[data-next]"), 700);
    await g.click();
    await g.wait(1500);
    await g.move(at(1), 900);
    rate(1);
    await g.wait(2200);
    await g.move(at(5), 800);
    rate(5);
  });

  const who = GUESTS[stars - 1];
  return (
    <div ref={frameRef} className={cx(t.frame, s.sm)}>
      <canvas ref={canvasRef} aria-hidden="true" />
      <header className={s.head}>
        <b>Casa Nada</b>
        <p>Five guests left the same review. Pick which one you are.</p>
      </header>

      <div className={s.foot}>
        <blockquote ref={saidRef} key={which} className={s.said} style={{ "--wt": 260 } as CSSProperties}>
          <p>
            {SAID[which].map((line, i) => (
              <span key={i} className={s.line}>
                {line.map((half, k) => (
                  <span key={k}>{half} </span>
                ))}
              </span>
            ))}
          </p>
        </blockquote>
        <div className={s.bar}>
          <label className={s.stars} data-row>
            <svg viewBox="0 0 200 40" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <path key={i} d={STAR} transform={`translate(${i * 40} 0)`} />
              ))}
            </svg>
            <span ref={fillRef} className={s.fill} aria-hidden="true">
              <svg viewBox="0 0 200 40">
                {[0, 1, 2, 3, 4].map((i) => (
                  <path key={i} d={STAR} transform={`translate(${i * 40} 0)`} />
                ))}
              </svg>
            </span>
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={stars}
              aria-label="Stars"
              aria-valuetext={`${stars} out of 5, ${who.name}`}
              onChange={(e) => rate(+e.target.value)}
            />
          </label>
          <p key={stars} className={s.who} aria-live="polite">
            <b>{who.name}</b> {who.what}
          </p>
          <div className={s.acts}>
            <button type="button" data-next onClick={() => setWhich((v) => (v + 1) % SAID.length)}>
              Another one
            </button>
            <button type="button" className={s.go} onClick={() => setDone(true)}>
              {done ? "Demo only" : who.cta}
            </button>
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
