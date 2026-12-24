"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { dprFor, family, fontReady, mix, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { NOISE, useQuad, type Quad } from "./quad";
import s from "./denim.module.css";

/* ------------------------------------------------------------------ */
/* T12. Ten years on. One customer, one pair of jeans, five reviews over */
/* ten years. Drag the years and the cloth wears in: it fades, creases,  */
/* takes the shape of her keys, goes at the knee and gets mended. What    */
/* she said is worn into it too, pale on the new cloth and dark on the    */
/* old, where the letters kept the sun off.                             */
/* ------------------------------------------------------------------ */

const NOTES = [
  { at: 0, when: "The first day", say: ["They stand up on", "their own. I’m not", "sure I can sit", "down in them."] },
  { at: 1, when: "After a year", say: ["We’ve come to", "an arrangement.", "My knees bend", "now, and so do they."] },
  { at: 3, when: "After three years", say: ["My keys have", "left a mark. It’s", "my mark, so I’ve", "grown fond of it."] },
  { at: 6, when: "After six years", say: ["The knee went.", "You mended it for", "nothing, and I cried", "a bit in the shop."] },
  { at: 10, when: "After ten years", say: ["My daughter’s", "taken them. So one", "more pair, please,", "exactly the same."] },
];
/** How far gone the cloth is at each of those. */
const WEAR = [0, 0.17, 0.39, 0.82, 1];
const near = (y: number) => NOTES.reduce((a, n, i) => (Math.abs(n.at - y) < Math.abs(NOTES[a].at - y) ? i : a), 0);

const FS = `precision highp float;
uniform sampler2D words,cut,thread;uniform vec2 res;uniform float px,wear,show,dark,patch_;
${NOISE}
void main(){
  vec2 uv=gl_FragCoord.xy/res;
  vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/px;
  vec4 k=texture2D(cut,uv);           // seams, keys, mended square, pocket
  float seam=k.r,keys=k.g,mend=k.b*patch_,pocket=k.a;
  // Cloth is never flat. Seams pull it about.
  float pull=(noise(p*.05)-.5)*5.*wear*seam;
  vec2 c=p+vec2(noise(p*.011)*7.+pull,noise(p*.013+9.)*7.);
  float s=3.4;
  vec2 g=vec2(c.x/s,c.y/(s*.86));
  vec2 i=floor(g),f=fract(g)-.5;
  float over=step(.5,mod(i.x+i.y,4.)); // three up, one down: a right hand twill
  float slub=noise(vec2(i.x*7.7,c.y*.018))*.6+noise(vec2(i.x*3.1,c.y*.06))*.4;
  float warp=sqrt(max(0.,1.-f.x*f.x*3.1));
  float weft=sqrt(max(0.,1.-f.y*f.y*3.1));
  // Where it's rubbed. High places first: creases, edges, pocket, keys.
  float r1=1.-abs(2.*fbm(vec2(p.x*.0042+p.y*.0016,p.y*.013-p.x*.004))-1.);
  float r2=1.-abs(2.*fbm(vec2(p.x*.012,p.y*.0035)+40.)-1.);
  float crease=smoothstep(.76,1.,r1)*.5+smoothstep(.84,1.,r2)*.26;
  float broad=fbm(p*.0035+3.);
  float rub=wear*(.56+broad*.32)+crease*wear*.62*(1.-wear*.35)+seam*(noise(p*vec2(.16,.09))-.32)*wear*1.15+keys*smoothstep(.12,.42,wear)*.42*(1.-wear*.55);
  rub+=(slub-.5)*(.16+wear*.3)+(warp-.72)*.35*smoothstep(0.,.5,wear)+(hash(i)-.5)*.1;
  float w=texture2D(words,uv).a;
  float soft=smoothstep(.2,.7,w+(noise(p*.45)-.5)*.34+(hash(i+3.)-.5)*.22)*show;
  // Letters worn pale into dark cloth, or left dark on pale cloth.
  rub=mix(rub,dark>.5?rub*.04-.04:max(rub+.62,.92),soft);
  rub=clamp(rub,0.,1.15);
  vec3 raw=vec3(.045,.075,.17),mid=vec3(.15,.27,.47),pale=vec3(.62,.73,.82),bone=vec3(.9,.92,.9);
  vec3 dye=mix(raw,mid,smoothstep(0.,.42,rub));
  dye=mix(dye,pale,smoothstep(.36,.86,rub));
  dye=mix(dye,bone,smoothstep(.84,1.15,rub));
  vec3 up=dye*(.5+.62*warp)*(.9+slub*.2);
  vec3 dn=mix(vec3(.5,.52,.54),vec3(.92,.93,.9),wear*.8)*(.34+.5*weft)*(.55+.45*clamp(rub+.2,0.,1.));
  vec3 o=mix(dn,up,over);
  // The square she had put on, from another pair.
  vec2 pg=c/vec2(3.,3.);
  float pw=step(.5,mod(floor(pg.x)+floor(pg.y),2.));
  vec3 sq=mix(vec3(.13,.2,.33),vec3(.36,.44,.55),pw)*(.72+.3*noise(p*.6));
  o=mix(o,sq,smoothstep(.45,.6,mend));
  o*=1.-.55*smoothstep(.06,.45,mend)*(1.-smoothstep(.45,.62,mend));
  // Light from the top left, across the folds.
  float fold=fbm(p*vec2(.0036,.0024)+wear*.6)-fbm((p+vec2(9.,9.))*vec2(.0036,.0024)+wear*.6);
  o*=1.+fold*2.6*(.5+wear)+(crease-.2)*.12;
  float e=texture2D(cut,uv+vec2(-1.5,1.5)/res*px).r-texture2D(cut,uv+vec2(1.5,-1.5)/res*px).r;
  o*=1.+e*.75;
  o*=mix(1.,.93,pocket);
  // Thread over the top of everything.
  vec4 th=texture2D(thread,uv);
  vec4 ts=texture2D(thread,uv+vec2(-1.6,2.2)/res*px);
  o*=1.-ts.a*.5;
  vec3 tc=th.a>0.?th.rgb/th.a:vec3(0.);
  tc=mix(tc,tc*.6+vec3(.36,.33,.27),wear*.62)*(.82+.36*noise(p*vec2(.9,.9)));
  o=mix(o,tc,th.a);
  o*=1.-.34*pow(length((uv-.5)*vec2(1.05,1.)),2.4)*1.6;
  gl_FragColor=vec4(pow(o,vec3(.96)),1.);
}`;

type Place = { x: number; y: number; w: number; h: number };

/** Seams, pocket, keys and the mend, drawn flat for the cloth to follow. */
function pattern(cut: HTMLCanvasElement, thread: HTMLCanvasElement, w: number, h: number, k: number, pocket: Place, mend: Place) {
  for (const c of [cut, thread]) {
    c.width = Math.round(w * k);
    c.height = Math.round(h * k);
  }
  const { x, y, w: W, h: H } = pocket;
  const shape = (g: CanvasRenderingContext2D, d: number) => {
    g.beginPath();
    g.moveTo(x + d, y + d);
    g.lineTo(x + W - d, y + d);
    g.lineTo(x + W - d - W * 0.035, y + H * 0.8 - d * 0.6);
    g.lineTo(x + W / 2, y + H - d * 1.1);
    g.lineTo(x + d + W * 0.035, y + H * 0.8 - d * 0.6);
    g.closePath();
  };
  const u = W / 340;
  // One flat canvas a channel, put together at the end.
  const layer = (paint: (g: CanvasRenderingContext2D) => void) => {
    const c = document.createElement("canvas");
    c.width = cut.width;
    c.height = cut.height;
    const g = c.getContext("2d", { willReadFrequently: true })!;
    g.scale(k, k);
    paint(g);
    return g.getImageData(0, 0, c.width, c.height).data;
  };
  const seams = layer((g) => {
    g.filter = `blur(${2.2 * k}px)`;
    g.lineWidth = 11 * u;
    g.strokeStyle = "#000";
    shape(g, 0);
    g.stroke();
    g.beginPath();
    g.moveTo(x - 6 * u, y + 34 * u);
    g.lineTo(x + W + 6 * u, y + 34 * u);
    g.stroke();
  });
  const keys = layer((g) => {
    g.filter = `blur(${4.5 * u * k}px)`;
    g.translate(x + W * 0.53, y + H * 0.35);
    g.lineWidth = 9 * u;
    g.beginPath();
    g.arc(0, 0, 25 * u, 0, 7);
    g.stroke();
    for (const [a, long] of [[0.42, 118], [-0.22, 132]]) {
      g.save();
      g.rotate(a);
      g.translate(0, 34 * u);
      g.beginPath();
      g.ellipse(0, 24 * u, 22 * u, 25 * u, 0, 0, 7);
      g.fill();
      g.fillRect(-7 * u, 40 * u, 14 * u, long * u - 40 * u);
      for (const n of [0, 1, 2]) g.fillRect(4 * u, (long - 12 - n * 17) * u, (14 - n * 3) * u, 9 * u);
      g.restore();
    }
  });
  const square = layer((g) => {
    g.translate(mend.x + mend.w / 2, mend.y + mend.h / 2);
    g.rotate(-0.07);
    g.filter = `blur(${7 * u * k}px)`;
    g.fillRect(-mend.w / 2, -mend.h / 2, mend.w, mend.h);
    g.filter = "none";
    g.fillRect(-mend.w / 2, -mend.h / 2, mend.w, mend.h);
  });
  const inside = layer((g) => {
    shape(g, 0);
    g.fill();
  });
  const cg = cut.getContext("2d")!;
  const im = cg.createImageData(cut.width, cut.height);
  // Kept opaque: a see-through pixel would lose its other channels on the way to the card.
  for (let i = 0; i < im.data.length; i += 4) {
    im.data[i] = seams[i + 3];
    im.data[i + 1] = keys[i + 3];
    im.data[i + 2] = square[i + 3];
    im.data[i + 3] = 255 - (inside[i + 3] >> 6);
  }
  cg.putImageData(im, 0, 0);

  const g = thread.getContext("2d")!;
  g.scale(k, k);
  const row = (d: number) => {
    g.lineCap = "round";
    g.setLineDash([8.5 * u, 5.5 * u]);
    g.lineWidth = 3.5 * u;
    g.strokeStyle = "#d8892c";
    shape(g, d);
    g.stroke();
  };
  row(8 * u);
  row(19 * u);
  // The bow on the pocket.
  for (const d of [0, 11 * u]) {
    g.beginPath();
    g.moveTo(x + 24 * u, y + H * 0.56 + d);
    g.quadraticCurveTo(x + W * 0.33, y + H * 0.4 + d, x + W / 2, y + H * 0.62 + d);
    g.quadraticCurveTo(x + W * 0.67, y + H * 0.4 + d, x + W - 24 * u, y + H * 0.56 + d);
    g.stroke();
  }
  // Bar tacks at the corners.
  g.setLineDash([]);
  for (const cx0 of [x + 8 * u, x + W - 8 * u]) {
    for (let n = 0; n < 9; n++) {
      g.beginPath();
      g.moveTo(cx0 - 7 * u, y + (10 + n * 3.4) * u);
      g.lineTo(cx0 + 7 * u, y + (11.5 + n * 3.4) * u);
      g.stroke();
    }
  }
}

/** The running stitches that hold the mend on, as far as they've got. */
function sew(g: CanvasRenderingContext2D, k: number, mend: Place, upTo: number) {
  g.save();
  g.setTransform(k, 0, 0, k, 0, 0);
  g.translate(mend.x + mend.w / 2, mend.y + mend.h / 2);
  g.rotate(-0.07);
  g.lineCap = "round";
  g.strokeStyle = "#f3efe2";
  g.lineWidth = Math.max(1.7, mend.w * 0.0135);
  const rows = 9;
  const a = mend.w * 0.045;
  for (let r = 0; r < rows; r++) {
    const part = clamp(upTo * rows - r);
    if (!part) break;
    const y = ((r + 0.5) / rows - 0.5) * mend.h * 0.94;
    g.setLineDash([a, a * 0.85]);
    g.lineDashOffset = r % 2 ? a * 0.92 : 0;
    g.beginPath();
    const x0 = -mend.w * 0.53 * (r % 2 ? -1 : 1);
    g.moveTo(x0, y);
    g.lineTo(x0 - x0 * 2 * part, y);
    g.stroke();
  }
  g.restore();
}

export function DenimDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const quadRef = useRef<Quad | null>(null);
  const railRef = useRef<HTMLSpanElement>(null);
  const [years, setYears] = useState(0);
  const [asked, setAsked] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    to: 0,
    y: { x: 0, v: 0 } as Spring,
    note: 0,
    show: 1,
    sewn: -1,
    mend: { x: 0, y: 0, w: 10, h: 10 },
    words: null as HTMLCanvasElement | null,
    cut: null as HTMLCanvasElement | null,
    thread: null as HTMLCanvasElement | null,
    base: null as HTMLCanvasElement | null,
  });

  /** What she said, drawn where it'll be worn in. */
  const letters = () => {
    const c = st.current;
    const f = frameRef.current;
    if (!f || !c.w) return;
    c.words ??= document.createElement("canvas");
    const cv = c.words;
    cv.width = Math.round(c.w * c.k);
    cv.height = Math.round(c.h * c.k);
    const g = cv.getContext("2d")!;
    g.scale(c.k, c.k);
    const up = c.w < c.h;
    const box = up ? { x: 20, y: c.h * 0.115, w: c.w - 40, h: c.h * 0.33 } : { x: c.w * 0.045, y: c.h * (c.h < 430 ? 0.13 : 0.16), w: c.w * 0.54, h: c.h * (c.h < 430 ? 0.5 : 0.56) };
    const say = NOTES[c.note].say;
    g.font = `800 100px ${family(f, "--ts-rokkitt")}`;
    const wide = Math.max(...say.map((l) => g.measureText(l).width));
    const size = Math.min((box.w / wide) * 100, box.h / say.length / 0.92);
    g.font = `800 ${size}px ${family(f, "--ts-rokkitt")}`;
    say.forEach((l, i) => g.fillText(l, box.x, box.y + size * (0.78 + i * 0.92)));
    quadRef.current?.put("words", cv);
  };

  const threads = (upTo: number) => {
    const c = st.current;
    if (!c.base || !c.thread || c.sewn === upTo) return;
    c.sewn = upTo;
    c.thread.width = c.base.width;
    c.thread.height = c.base.height;
    const g = c.thread.getContext("2d")!;
    g.drawImage(c.base, 0, 0);
    if (upTo > 0) sew(g, c.k, c.mend, upTo);
    quadRef.current?.put("thread", c.thread);
  };

  const paint = () => {
    const c = st.current;
    const q = quadRef.current;
    railRef.current?.style.setProperty("--at", `${(clamp(c.y.x / 10) * 100).toFixed(2)}%`);
    if (!q || !c.w || !c.words || !c.base) return;
    const y = clamp(c.y.x, 0, 10);
    const i = Math.max(0, NOTES.findIndex((n) => n.at >= y) - 1);
    const wear = mix(WEAR[i], WEAR[i + 1], (y - NOTES[i].at) / (NOTES[i + 1].at - NOTES[i].at));
    threads(Math.round(clamp((y - 4.7) / 1.1) * 54) / 54);
    q.gl.uniform1f(q.u("px"), c.k);
    q.gl.uniform1f(q.u("wear"), wear);
    q.gl.uniform1f(q.u("show"), c.show);
    q.gl.uniform1f(q.u("dark"), NOTES[c.note].at >= 6 ? 1 : 0);
    q.gl.uniform1f(q.u("patch_"), clamp((y - 4.2) / 0.5));
    q.draw();
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    spring(c.y, c.to, 60, 14, dt);
    const n = near(c.to);
    // The old words go before the new ones come.
    if (n !== c.note) {
      c.show = Math.max(0, c.show - dt * 5);
      if (!c.show) {
        c.note = n;
        letters();
      }
    } else c.show = Math.min(1, c.show + dt * 2.2);
    paint();
    return !settled(c.y, c.to, 0.004) || c.show < 1 || n !== c.note;
  });

  const lay = () => {
    const c = st.current;
    if (!c.w) return;
    const up = c.w < c.h;
    const low = c.h < 430;
    const W = up ? Math.min(c.w * 0.46, c.h * (c.h < 680 ? 0.2 : 0.26)) : Math.min(c.w * 0.245, c.h * 0.44);
    const pocket = up ? { x: c.w - W - 22, y: c.h * 0.5, w: W, h: W * 1.16 } : { x: c.w * 0.94 - W, y: c.h * (low ? 0.2 : 0.17), w: W, h: W * 1.16 };
    const M = W * (up ? 0.72 : 0.62);
    c.mend = up ? { x: 24, y: c.h * 0.54, w: M, h: M * 0.94 } : { x: pocket.x - M * (low ? 1.3 : 0.62), y: c.h * (low ? 0.36 : 0.62), w: M, h: M * (low ? 0.8 : 0.8) };
    c.cut ??= document.createElement("canvas");
    c.base ??= document.createElement("canvas");
    c.thread ??= document.createElement("canvas");
    pattern(c.cut, c.base, c.w, c.h, c.k, pocket, c.mend);
    c.sewn = -1;
    quadRef.current?.put("cut", c.cut);
    letters();
    paint();
  };

  useQuad(canvasRef, FS, quadRef, () => {
    lay();
    wake();
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    c.w = w;
    c.h = h;
    c.k = dprFor(w, h, 2.4e6);
    const cv = canvasRef.current;
    const f = frameRef.current;
    if (!cv || !f) return;
    cv.width = Math.round(w * c.k);
    cv.height = Math.round(h * c.k);
    lay();
    fontReady(f, "--ts-rokkitt", "800").then(() => {
      if (!frameRef.current) return;
      letters();
      paint();
    });
  });

  const go = (y: number) => {
    const c = st.current;
    c.to = clamp(y, 0, 10);
    setYears(c.to);
    setAsked(false);
    if (still()) {
      c.y = { x: c.to, v: 0 };
      c.note = near(c.to);
      c.show = 1;
      letters();
      paint();
    } else wake();
  };

  useReset(playKey, () => {
    st.current.y = { x: 0, v: 0 };
    go(0);
  });

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    const rail = f?.querySelector<HTMLElement>("[data-rail]");
    if (!f || !rail) return;
    await g.wait(1500);
    const at = (y: number): [number, number] => {
      const R = f.getBoundingClientRect();
      const r = rail.getBoundingClientRect();
      return [(r.left - R.left + (r.width * y) / 10) / R.width, (r.top - R.top + r.height / 2) / R.height];
    };
    await g.move(at(0), 800);
    for (const [y, ms, hold] of [[1, 500, 1700], [3, 800, 1900], [6, 1100, 2700], [10, 1300, 1400]]) {
      go(y);
      await g.move(at(y), ms);
      await g.wait(hold);
    }
  });

  const note = NOTES[near(years)];
  return (
    <div ref={frameRef} className={cx(t.frame, s.dn)}>
      <canvas ref={canvasRef} aria-hidden="true" />
      <header className={s.head}>
        <b>Dobladillo</b>
        <span>One customer, one pair</span>
      </header>
      <blockquote className={s.said} aria-live="polite">
        {note.say.join(" ")}
      </blockquote>
      <div className={s.foot}>
        <p className={s.who}>
          <b>Iria</b>
          <span key={note.when}>{note.when}</span>
        </p>
        <div className={s.scale}>
          <span ref={railRef} className={s.rail} data-rail>
            <i />
            <input
              type="range"
              min={0}
              max={10}
              step={0.5}
              value={years}
              aria-label="Years worn"
              aria-valuetext={note.when}
              onChange={(e) => go(+e.target.value)}
            />
          </span>
          <span className={s.marks}>
            {NOTES.map((n) => (
              <button key={n.at} type="button" aria-label={n.when} aria-pressed={n === note} style={{ left: `${n.at * 10}%` }} onClick={() => go(n.at)}>
                {n.at === 0 ? "New" : n.at === 10 ? "10 yrs" : n.at}
              </button>
            ))}
          </span>
        </div>
        <button type="button" className={s.go} onClick={() => setAsked(true)}>
          {asked ? "Demo only" : "Start your pair"}
        </button>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
