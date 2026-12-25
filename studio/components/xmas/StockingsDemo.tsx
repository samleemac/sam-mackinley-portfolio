"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { dprFor, program, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import k from "./kit.module.css";
import s from "./stockings.module.css";

/* ------------------------------------------------------------------ */
/* Christmas nav. A sock shop whose menu hangs off the mantelpiece. Brush  */
/* a stocking and it swings, with something poking out of the top to say    */
/* what's in there. The fire's a shader, and it lights the lot from below.  */
/* ------------------------------------------------------------------ */

type Page = { id: string; label: string; h: string; p: string; a: string; body: string; cuff: string; knit: string; peek: React.ReactNode };

const PAGES: Page[] = [
  {
    id: "socks", label: "Socks", h: "Warm feet by Thursday.", p: "Order by three and they’re on the van tonight. Forty-one kinds, and one of them’s yours.", a: "Find my size",
    body: "#c8202f", cuff: "#fff4e2", knit: "M0 10L5 4L10 10L15 4L20 10",
    peek: <g><path d="M30 26C30 4 58 2 58 20" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" /><path d="M30 26C30 4 58 2 58 20" fill="none" stroke="#d3202f" strokeWidth="9" strokeDasharray="6 7" /><path d="M30 24V70" stroke="#fff" strokeWidth="9" /><path d="M30 24V70" stroke="#d3202f" strokeWidth="9" strokeDasharray="6 7" /></g>,
  },
  {
    id: "gifts", label: "Gifts", h: "Three pairs, one box.", p: "For anybody you can’t think what to get. Everyone has feet, more or less, and most of them are cold.", a: "Build a box",
    body: "#15604a", cuff: "#ffd98a", knit: "M10 1L19 7L10 13L1 7Z",
    peek: <g><rect x="22" y="22" width="40" height="48" rx="3" fill="#ffc83d" /><path d="M42 22v48M22 38h40" stroke="#d3202f" strokeWidth="6" /><path d="M42 22C30 4 20 14 42 22C64 14 54 4 42 22" fill="#d3202f" /></g>,
  },
  {
    id: "wool", label: "Wool", h: "From sheep we’ve met.", p: "Two hundred of them, on one hill, eleven miles away. The black one’s called Conchita and she does the heels.", a: "Meet the flock",
    body: "#e9a12c", cuff: "#7c2331", knit: "M0 4h6v5h6v5h8",
    peek: <g><circle cx="42" cy="34" r="25" fill="#f1ece0" /><g fill="none" stroke="#c9bfa8" strokeWidth="2.6"><path d="M20 26c14-8 32-8 45 2M18 36c16-8 34-7 49 3M24 48c12-7 26-6 37 1M32 12c-6 14-6 30 2 45M48 11c7 14 7 30 0 46" /></g><path d="M14 8l44 40M70 6L26 50" stroke="#8a5a2e" strokeWidth="4" strokeLinecap="round" /></g>,
  },
  {
    id: "mending", label: "Mend", h: "Holes mended, for life.", p: "Post them back with a hole in and we’ll darn it, in a colour that shows, because it should.", a: "Send a sock home",
    body: "#2b4c86", cuff: "#f4b3b8", knit: "M3 7h4M5 5v4M13 7h4M15 5v4",
    peek: <g><path d="M20 66C8 40 20 10 42 10s34 30 22 56z" fill="#e8873a" /><path d="M42 12c-3-8 2-12 8-12-1 7-4 10-8 12z" fill="#3e8e41" /><g fill="#c96a22"><circle cx="34" cy="30" r="1.8" /><circle cx="48" cy="26" r="1.8" /><circle cx="42" cy="38" r="1.8" /><circle cx="54" cy="40" r="1.8" /><circle cx="28" cy="44" r="1.8" /></g></g>,
  },
  {
    id: "basket", label: "Basket", h: "Two pairs so far.", p: "€24, and that’s free delivery already. The green ones are the last in a 43, so no pressure.", a: "Check out",
    body: "#8c2f5f", cuff: "#fff4e2", knit: "M10 1v12M4 4l12 6M16 4L4 10",
    peek: <g><rect x="18" y="16" width="48" height="56" rx="3" fill="#fffaf0" transform="rotate(-7 42 44)" /><g stroke="#9a8f80" strokeWidth="3" transform="rotate(-7 42 44)"><path d="M26 28h32M26 38h24M26 48h32" /></g></g>,
  },
];

const VS = "attribute vec2 p;varying vec2 q;void main(){q=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
const FS = `
precision highp float;
varying vec2 q;uniform float t,a;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float v=0.,k=.5;for(int i=0;i<5;i++){v+=k*n(p);p=p*2.02+vec2(9.,3.);k*=.5;}return v;}
void main(){
  vec2 p=vec2((q.x-.5)*a,q.y);
  float w=fb(vec2(p.x*2.6,p.y*1.7-t*1.5));
  float w2=fb(vec2(p.x*6.+w*2.,p.y*3.6-t*2.7)+7.);
  float x=p.x+(w-.5)*.42*p.y;
  // Three tongues, each with a mind of its own.
  float f=0.;
  for(int i=0;i<3;i++){float c=(float(i)-1.)*.3;float hh=.74+.2*sin(t*1.7+float(i)*2.1)-abs(c)*.5;
    float d=1.-smoothstep(0.,.27*(1.-p.y/hh*.82),abs(x-c));f=max(f,d*(1.-smoothstep(hh*.35,hh*1.12,p.y+(w2-.5)*.5)));}
  f*=.62+w2*.8;
  float heat=smoothstep(.12,1.05,f);
  vec3 col=mix(vec3(.55,.05,.0),vec3(1.,.36,.03),smoothstep(0.,.4,heat));
  col=mix(col,vec3(1.,.78,.22),smoothstep(.35,.72,heat));
  col=mix(col,vec3(1.,.97,.8),smoothstep(.76,1.,heat));
  float al=smoothstep(.02,.32,heat);
  // Sparks.
  for(int i=0;i<9;i++){float s=float(i)*7.3;float l=fract(t*(.24+.1*h(vec2(s,1.)))+h(vec2(s,2.)));
    vec2 o=vec2((h(vec2(s,floor(t*.3+s)))-.5)*.8+sin(t*2.+s+l*6.)*.05,l*1.05);
    float e=smoothstep(.0085,.0,length((p-o)*vec2(1.,.8)))*(1.-l);col=mix(col,vec3(1.,.8,.4),e);al=max(al,e);}
  gl_FragColor=vec4(col*al,al);
}`;

function Fire({ frameRef, full }: { frameRef: React.RefObject<HTMLElement | null>; full?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const gl = useRef<null | { gl: WebGLRenderingContext; u: (n: string) => WebGLUniformLocation | null }>(null);
  const st = useRef({ t: 3, left: 14 });
  const draw = () => {
    const G = gl.current;
    const c = ref.current;
    if (!G || !c) return;
    G.gl.viewport(0, 0, c.width, c.height);
    G.gl.uniform1f(G.u("t"), st.current.t);
    G.gl.uniform1f(G.u("a"), c.width / Math.max(1, c.height));
    G.gl.clear(G.gl.COLOR_BUFFER_BIT);
    G.gl.drawArrays(G.gl.TRIANGLE_STRIP, 0, 4);
  };
  const wake = useLoop(frameRef, (dt) => {
    st.current.t += dt;
    st.current.left -= dt;
    draw();
    return !still() && (!!full || st.current.left > 0);
  });
  useEffect(() => {
    const c = ref.current;
    const g = c?.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!c || !g) return;
    try {
      const { p, u } = program(g, VS, FS);
      g.useProgram(p);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
      g.enableVertexAttribArray(0);
      g.bindAttribLocation(p, 0, "p");
      g.vertexAttribPointer(g.getAttribLocation(p, "p"), 2, g.FLOAT, false, 0, 0);
      gl.current = { gl: g, u };
    } catch {
      return;
    }
    const ro = new ResizeObserver(() => {
      const r = dprFor(c.offsetWidth, c.offsetHeight, 5e5);
      c.width = Math.max(1, Math.round(c.offsetWidth * r));
      c.height = Math.max(1, Math.round(c.offsetHeight * r));
      draw();
      wake();
    });
    ro.observe(c);
    return () => {
      ro.disconnect();
      gl.current = null;
    };
  }, [wake]);
  return <canvas ref={ref} className={s.flame} aria-hidden="true" />;
}

function Stocking({ p, on, over }: { p: Page; on: boolean; over: boolean }) {
  const id = useId().replace(/[^a-z0-9]/gi, "");
  const leg = "M14 34H70V104C70 118 78 124 94 131C110 138 112 162 92 166C72 170 46 164 30 154C16 146 14 134 14 120Z";
  return (
    <svg viewBox="-6 -44 122 216" aria-hidden="true">
      <defs>
        <pattern id={`${id}k`} width="7" height="6" patternUnits="userSpaceOnUse">
          <path d="M0 0L3.5 4L7 0" fill="none" stroke="#000" strokeOpacity=".16" strokeWidth="1.5" />
          <path d="M0 2.4L3.5 6.4L7 2.4" fill="none" stroke="#fff" strokeOpacity=".1" strokeWidth="1" />
        </pattern>
        <pattern id={`${id}m`} width="20" height="14" patternUnits="userSpaceOnUse">
          <path d={p.knit} fill="none" stroke={p.cuff} strokeWidth="2.6" />
        </pattern>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1a0508" stopOpacity=".42" />
          <stop offset=".5" stopColor="#1a0508" stopOpacity="0" />
          <stop offset="1" stopColor="#ffb45a" stopOpacity=".5" />
        </linearGradient>
        <clipPath id={`${id}c`}>
          <path d="M-20 -60H120V22H-20Z" />
        </clipPath>
      </defs>
      <path d="M58 14C64 -4 76 -6 74 -20" fill="none" stroke={p.cuff} strokeWidth="4" />
      <g clipPath={`url(#${id}c)`}>
        <g className={cx(s.peek, (on || over) && s.out)}>{p.peek}</g>
      </g>
      <path d={leg} fill={p.body} />
      <path d="M14 58H70V88H14Z" fill={`url(#${id}m)`} />
      <path d="M76 126C96 130 112 138 108 154C104 168 84 168 74 165Z" fill={p.cuff} opacity=".94" />
      <path d="M14 116C28 118 34 132 30 154C16 146 14 134 14 116Z" fill={p.cuff} opacity=".94" />
      <path d={leg} fill={`url(#${id}k)`} />
      <path d={leg} fill={`url(#${id}g)`} />
      <rect x="7" y="10" width="70" height="31" rx="9" fill={p.cuff} />
      <rect x="7" y="10" width="70" height="31" rx="9" fill={`url(#${id}k)`} />
      <rect x="7" y="10" width="70" height="31" rx="9" fill={`url(#${id}g)`} opacity=".6" />
    </svg>
  );
}

export function StockingsDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const [at, setAt] = useState(0);
  const [over, setOver] = useState(-1);
  const els = useRef<(HTMLSpanElement | null)[]>([]);
  const sw = useRef<Spring[]>(PAGES.map(() => ({ x: 0, v: 0 })));
  const last = useRef<number | null>(null);

  const wake = useLoop(frameRef, (dt) => {
    let busy = false;
    sw.current.forEach((p, i) => {
      spring(p, 0, 42, 1.9, dt);
      const el = els.current[i];
      if (el) el.style.transform = `rotate(${(p.x * 57.3).toFixed(2)}deg)`;
      if (!settled(p, 0, 0.002)) busy = true;
    });
    return busy;
  });
  const push = (i: number, v: number) => {
    if (still()) return;
    sw.current[i].v += v;
    // The ones either side feel the draught.
    if (sw.current[i - 1]) sw.current[i - 1].v += v * 0.22;
    if (sw.current[i + 1]) sw.current[i + 1].v += v * 0.22;
    wake();
  };
  useFrameSize(frameRef, () => wake());
  useReset(playKey, () => {
    setAt(0);
    setOver(-1);
    PAGES.forEach((_, i) => push(i, (i % 2 ? 1 : -1) * 0.8));
  });
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(900);
    await g.move(f.querySelector('[data-nav="1"]'), 800);
    await g.wait(500);
    await g.move(f.querySelector('[data-nav="2"]'), 420);
    await g.click();
    await g.wait(2200);
    await g.move(f.querySelector('[data-nav="3"]'), 420);
    await g.click();
    await g.wait(2200);
    await g.move(f.querySelector('[data-nav="4"]'), 420);
    await g.click();
    await g.wait(1800);
  });

  const p = PAGES[at];
  return (
    <div ref={frameRef} className={cx(t.frame, s.sk)}>
      <div className={s.hearth} aria-hidden="true">
        <div className={s.brick}>
          <span className={s.glow} />
          <Fire frameRef={frameRef} full={full} />
          <svg className={s.logs} viewBox="0 0 200 60" preserveAspectRatio="xMidYMax meet">
            <path d="M18 54h164v6H18zM40 34v24M160 34v24" stroke="#120b0a" strokeWidth="5" fill="none" />
            <g strokeLinecap="round">
              <path d="M36 46L150 34" stroke="#3a1c10" strokeWidth="17" />
              <path d="M50 32L168 46" stroke="#4d2613" strokeWidth="16" />
              <path d="M70 26L132 28" stroke="#33180d" strokeWidth="14" />
              <path d="M44 50L146 40M60 38L160 50" stroke="#ff7a22" strokeWidth="2.4" strokeDasharray="12 9 4 14" opacity=".9" />
            </g>
          </svg>
        </div>
      </div>
      <header className={s.bar}>
        <span className={s.shelf} aria-hidden="true" />
        <b className={s.logo}>Calcetín</b>
        <svg className={s.candles} viewBox="0 0 120 70" aria-hidden="true">
          <g fill="#fff4e2">
            <rect x="12" y="30" width="13" height="40" rx="2" />
            <rect x="34" y="18" width="13" height="52" rx="2" />
          </g>
          <g className={s.wick} fill="#ffc64a">
            <path d="M18.5 29c-6-7 0-12 0-17 5 5 6 11 0 17zM40.5 17c-6-7 0-12 0-17 5 5 6 11 0 17z" />
          </g>
          <path d="M58 70c0-14 8-20 18-20 3-12 22-12 24 0 10 0 18 8 18 20z" fill="#1d5a3c" />
          <g fill="#d3202f">
            <circle cx="76" cy="60" r="4.5" />
            <circle cx="86" cy="56" r="4.5" />
            <circle cx="84" cy="66" r="4.5" />
          </g>
        </svg>
        <nav aria-label="Main">
          {PAGES.map((q, i) => (
            <button
              key={q.id}
              type="button"
              data-nav={i}
              aria-current={at === i ? "page" : undefined}
              className={cx(at === i && s.here)}
              style={{ "--c": q.cuff } as CSSProperties}
              onPointerEnter={(e) => {
                setOver(i);
                const x = e.clientX;
                const v = last.current === null ? (i % 2 ? 1.6 : -1.6) : Math.sign(x - last.current) * -1.9 || 1.6;
                push(i, v);
              }}
              onPointerLeave={(e) => {
                setOver(-1);
                last.current = e.clientX;
              }}
              onFocus={() => setOver(i)}
              onBlur={() => setOver(-1)}
              onClick={() => {
                setAt(i);
                push(i, 2.6);
              }}
            >
              <span className={s.nail} aria-hidden="true" />
              <span ref={(el) => { els.current[i] = el; }} className={s.swing}>
                <Stocking p={q} on={at === i} over={over === i} />
                <span className={s.name} style={{ color: ["#fff4e2", "#ffd98a"].includes(q.cuff) ? "#5e1420" : q.cuff === "#f4b3b8" ? "#1f3560" : "#ffe9bf" }}>
                  {q.label}
                </span>
              </span>
            </button>
          ))}
        </nav>
      </header>
      <div className={s.page} aria-live="polite">
        <div key={p.id} className={k.up}>
          <h3>{p.h}</h3>
          <p>{p.p}</p>
          <span className={s.go}>{p.a}</span>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
