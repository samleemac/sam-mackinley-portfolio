"use client";

import { useId, useMemo, useRef } from "react";
import { cx } from "@/lib/cx";
import { clamp, seeded } from "./motion";
import { useSectionScroll } from "./useSectionScroll";
import s from "./demos.module.css";

export type DemoProps = {
  // 0 = resting at the start. Any new value resets the demo and plays it.
  playKey: number;
  // Full size: the visitor can scroll the mini site themselves.
  full?: boolean;
};

/* ------------------------------------------------------------------ */
/* S1. Arch reveal: the next section rises with a bell-shaped top edge */
/* that widens and flattens as it reaches the top.                     */
/* ------------------------------------------------------------------ */

function Forest() {
  const trees = useMemo(() => {
    const rnd = seeded(7);
    const colours = ["#c2410c", "#ea580c", "#d97706", "#b45309", "#9a3412", "#f59e0b", "#7c2d12", "#a16207"];
    const rows: { x: number; y: number; w: number; h: number; c: string }[] = [];
    for (let row = 0; row < 5; row++) {
      const y = 330 + row * 34;
      const size = 26 + row * 9;
      for (let x = -20; x < 1020; x += size * (0.45 + rnd() * 0.35)) {
        rows.push({
          x,
          y: y + rnd() * 18,
          w: size * (0.8 + rnd() * 0.5),
          h: size * (1.5 + rnd() * 0.9),
          c: colours[Math.floor(rnd() * colours.length)],
        });
      }
    }
    return rows;
  }, []);
  return (
    <svg className={s.s1svg} viewBox="0 0 1000 625" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="s1sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7d93b5" />
          <stop offset="0.55" stopColor="#e9b47a" />
          <stop offset="1" stopColor="#f4c27d" />
        </linearGradient>
      </defs>
      <rect width="1000" height="625" fill="url(#s1sky)" />
      <path d="M0 300 L120 230 L230 270 L360 200 L470 255 L600 190 L720 250 L840 215 L1000 265 V625 H0Z" fill="#7a6a86" opacity=".75" />
      <path d="M0 330 L150 280 L300 320 L420 285 L560 330 L700 290 L860 325 L1000 300 V625 H0Z" fill="#8d5a3c" opacity=".85" />
      {trees.map((t, i) => (
        <path key={i} d={`M${t.x} ${t.y - t.h} L${t.x + t.w / 2} ${t.y} L${t.x - t.w / 2} ${t.y}Z`} fill={t.c} />
      ))}
      <rect y="520" width="1000" height="105" fill="#3b1f12" />
      <rect x="610" y="430" width="150" height="95" fill="#5b3420" />
      <path d="M595 432 L685 380 L775 432Z" fill="#2b160c" />
      <rect x="650" y="470" width="30" height="55" fill="#f6c46b" />
      <rect x="700" y="455" width="38" height="26" fill="#f6c46b" />
    </svg>
  );
}

export function ArchDemo({ playKey, full }: DemoProps) {
  const photoRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const linesRef = useRef<Array<HTMLSpanElement | null>>([]);

  const { scrollerRef, go } = useSectionScroll(
    (el) => {
      const paper = paperRef.current;
      const path = pathRef.current;
      if (!paper || !path) return;
      const H = el.clientHeight || 1;
      const top = paper.offsetTop - el.scrollTop;
      const p = clamp(1 - top / H);
      // Parallax: the photo scrolls at half speed.
      if (photoRef.current) photoRef.current.style.transform = `translate3d(0, ${el.scrollTop * 0.5}px, 0)`;
      // Bump height (as a fraction of the screen) rises then falls; its
      // width grows from about half the page to the full width.
      const amp = 0.2 * Math.sin(Math.PI * (0.25 + 0.75 * p));
      const sigma = 0.16 + 0.5 * p;
      let d = "M0 300";
      for (let i = 0; i <= 50; i++) {
        const x = i / 50;
        const g = Math.exp(-((x - 0.5) ** 2) / (2 * sigma * sigma));
        d += ` L${(x * 1000).toFixed(1)} ${(300 - amp * 1000 * g).toFixed(1)}`;
      }
      path.setAttribute("d", `${d} L1000 300 L1000 302 L0 302Z`);
      linesRef.current.forEach((line, i) => {
        if (line) line.style.opacity = String(0.12 + 0.88 * clamp((p - 0.42 - i * 0.12) / 0.16));
      });
    },
    (el) => paperRef.current?.offsetTop ?? el.clientHeight,
    1100,
    playKey,
  );

  const lines = [
    "We built four cabins by hand,",
    "a short walk into the beech woods.",
    "Wood stoves, deep baths, no Wi-Fi",
    "unless you ask for it.",
  ];

  return (
    <div className={cx(s.frame, s.s1)}>
      <div ref={scrollerRef} className={cx(s.scroller, full && s.free)}>
        <section className={s.s1hero}>
          <div ref={photoRef} className={s.s1photo}>
            <Forest />
          </div>
          <nav className={s.s1nav}>
            <b>Hollow Pine</b>
            <span>Cabins · Story · Book</span>
          </nav>
          <div className={s.s1heroText}>
            <h3>Cabins in the beech woods</h3>
            <button type="button" className={s.s1cta} onClick={go}>
              Our story ↓
            </button>
          </div>
        </section>
        <section ref={paperRef} className={s.s1paper}>
          <svg className={s.s1arch} viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
            <path ref={pathRef} fill="#f4f4f4" />
          </svg>
          <div className={s.s1grid}>
            <p className={s.s1lines}>
              {lines.map((line, i) => (
                <span
                  key={line}
                  ref={(node) => {
                    linesRef.current[i] = node;
                  }}
                >
                  {line}
                </span>
              ))}
            </p>
          </div>
          <p className={s.s1small}>Open all year · From €140 a night</p>
        </section>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* S2. Tilted card stack: a rounded panel slides over a pinned dark    */
/* section, rotated and tipped back, straightening as it lands.        */
/* ------------------------------------------------------------------ */

type CrestKind = "tree" | "castle" | "waves" | "checks" | "redchecks";

function Crest({ kind }: { kind: CrestKind }) {
  const pid = useId().replace(/:/g, "");
  const shield = "M8 6 H92 V46 C92 74 72 90 50 98 C28 90 8 74 8 46Z";
  return (
    <svg viewBox="0 0 100 104" aria-hidden="true">
      <defs>
        <pattern id={`${pid}y`} width="20" height="20" patternUnits="userSpaceOnUse">
          <rect width="20" height="20" fill="#f2b705" />
          <rect width="10" height="10" fill="#6b4b2a" />
          <rect x="10" y="10" width="10" height="10" fill="#6b4b2a" />
        </pattern>
        <pattern id={`${pid}r`} width="16" height="16" patternUnits="userSpaceOnUse">
          <rect width="16" height="16" fill="#e2231a" />
          <rect width="8" height="8" fill="#1c1c1c" />
          <rect x="8" y="8" width="8" height="8" fill="#1c1c1c" />
        </pattern>
      </defs>
      {kind === "tree" && (
        <>
          <path d={shield} fill="#f6b7e8" />
          <circle cx="50" cy="34" r="16" fill="#6b4b2a" />
          <rect x="46" y="44" width="8" height="22" fill="#6b4b2a" />
          <path d="M22 66 H78 L70 80 H30Z" fill="#6b4b2a" />
        </>
      )}
      {kind === "castle" && (
        <>
          <path d={shield} fill="#ffcf1f" />
          <path d="M8 6 H36 V98 C28 92 8 74 8 46Z M64 6 H92 V46 C92 74 72 90 64 95Z" fill="#e8331c" />
          <path d="M34 30 h8 v-8 h6 v8 h4 v-8 h6 v8 h8 v40 h-32Z" fill="#e8331c" />
          <rect x="45" y="52" width="10" height="18" fill="#ffcf1f" />
        </>
      )}
      {kind === "waves" && (
        <>
          <path d={shield} fill="#8fd8f8" />
          <path d="M30 52 L50 22 L58 52Z" fill="#1d4ed8" />
          <path d="M18 62 q8 -8 16 0 t16 0 t16 0 t16 0 v8 q-8 -8 -16 0 t-16 0 t-16 0 t-16 0Z" fill="#1d4ed8" />
          <path d="M22 76 q7 -7 14 0 t14 0 t14 0 t14 0 v7 q-7 -7 -14 0 t-14 0 t-14 0 t-14 0Z" fill="#1d4ed8" />
        </>
      )}
      {kind === "checks" && <path d={shield} fill={`url(#${pid}y)`} />}
      {kind === "redchecks" && <path d={shield} fill={`url(#${pid}r)`} />}
    </svg>
  );
}

const CRESTS: { kind: CrestKind; label: string; x: number; y: number; r: number; speed: number }[] = [
  { kind: "checks", label: "Strategy", x: 8, y: 30, r: -14, speed: 1.4 },
  { kind: "tree", label: "Campaign", x: 30, y: 8, r: -6, speed: 0.6 },
  { kind: "castle", label: "Party", x: 54, y: 6, r: 12, speed: 0.9 },
  { kind: "waves", label: "Puzzle", x: 78, y: 26, r: 18, speed: 1.2 },
  { kind: "redchecks", label: "Late", x: 2, y: 68, r: 10, speed: 1.8 },
];

export function TiltStackDemo({ playKey, full }: DemoProps) {
  const panelRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const statRef = useRef<HTMLElement>(null);
  const crestRefs = useRef<Array<HTMLDivElement | null>>([]);

  const { scrollerRef, go } = useSectionScroll(
    (el) => {
      const panel = panelRef.current;
      const card = cardRef.current;
      if (!panel || !card) return;
      const H = el.clientHeight || 1;
      // 1 while the panel waits below, 0 once it has landed.
      const pos = clamp((panel.offsetTop - el.scrollTop) / H);
      card.style.transform = `perspective(140cqh) rotateX(${(9 * pos).toFixed(2)}deg) rotate(${(6.5 * pos).toFixed(2)}deg) scale(${(1 - 0.07 * pos).toFixed(3)})`;
      if (statRef.current) statRef.current.textContent = String(24 + Math.round(6 * (1 - pos)));
      crestRefs.current.forEach((c, i) => {
        if (c) c.style.transform = `translate3d(0, ${(pos * CRESTS[i].speed * 9).toFixed(2)}cqh, 0) rotate(${CRESTS[i].r}deg)`;
      });
    },
    () => panelRef.current?.offsetTop ?? 0,
    1700,
    playKey,
  );

  return (
    <div className={cx(s.frame, s.s2)}>
      <div ref={scrollerRef} className={cx(s.scroller, full && s.free)}>
        <div className={s.s2track}>
          <section className={s.s2dark}>
            <nav className={s.s2nav}>
              <b>Quest &amp; Cup</b>
              <span>Board game café · Leeds</span>
            </nav>
            <h3 className={s.s2title}>Every game night lands somewhere.</h3>
            <p className={s.s2intro}>
              Pick a table, pick a box, and we&rsquo;ll teach you the rules over a flat white.
            </p>
            <dl className={s.s2stats}>
              <div>
                <dt>Tables</dt>
                <dd>32</dd>
              </div>
              <div>
                <dt>Clubs</dt>
                <dd ref={statRef}>24</dd>
              </div>
              <div>
                <dt>Games</dt>
                <dd>480</dd>
              </div>
              <div>
                <dt>Regulars</dt>
                <dd>240</dd>
              </div>
            </dl>
            <div className={s.s2blob} aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
              <i />
            </div>
            <button type="button" className={s.s2cta} onClick={go}>
              Join a club ↓
            </button>
          </section>
          <section ref={panelRef} className={s.s2panel}>
            <div ref={cardRef} className={s.s2card}>
              <div className={s.s2cardBar}>
                <span>About clubs</span>
                <span>Chapter 07</span>
              </div>
              <div className={s.s2crests}>
                {CRESTS.map((c, i) => (
                  <div
                    key={c.kind}
                    ref={(node) => {
                      crestRefs.current[i] = node;
                    }}
                    className={s.s2crest}
                    style={{ left: `${c.x}%`, top: `${c.y}%` }}
                  >
                    <Crest kind={c.kind} />
                    <small>{c.label} club</small>
                  </div>
                ))}
              </div>
              <p className={s.s2kicker}>Join a club. Or start one.</p>
              <h3 className={s.s2big}>
                Pick your club.
                <br />
                It shapes your week.
              </h3>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* S3. Pixel dissolve: a band of square tiles (black, white, green,    */
/* blue) eats the edge between a black and a white section.            */
/* ------------------------------------------------------------------ */

const COLS = 20;
const ROWS = 5;
const PIXEL = { dark: "#050a04", white: "#ffffff", green: "#8fe57d", blue: "#002dc9" };

export function PixelDemo({ playKey, full }: DemoProps) {
  const whiteRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cells = useMemo(() => {
    const rnd = seeded(42);
    return Array.from({ length: COLS * ROWS }, () => ({ u: rnd(), accent: rnd(), phase: rnd() * 6.28 }));
  }, []);

  const { scrollerRef, go } = useSectionScroll(
    (el) => {
      const white = whiteRef.current;
      const canvas = canvasRef.current;
      if (!white || !canvas) return;
      const W = el.clientWidth;
      const H = el.clientHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const edge = white.offsetTop - el.scrollTop;
      const tile = W / COLS;
      const bandH = tile * ROWS;
      if (edge > H + bandH) return;
      // Once the white section reaches the top, the band stays there and
      // thins out tile by tile.
      const pinned = edge < bandH;
      const bottom = pinned ? bandH : edge;
      const dissolve = pinned ? clamp((bandH - edge) / (bandH + H * 0.5)) : 0;
      if (dissolve >= 1) return;
      const wobble = el.scrollTop * 0.012;
      for (let k = 0; k < ROWS; k++) {
        const y = Math.round(bottom - (k + 1) * tile);
        const y2 = Math.round(bottom - k * tile);
        for (let c = 0; c < COLS; c++) {
          const cell = cells[k * COLS + c];
          const u = cell.u + 0.07 * Math.sin(wobble + cell.phase);
          const w = (1 - k / (ROWS - 1)) * 0.9 + 0.05 + (u - 0.5) * 0.75 + dissolve * 1.4;
          let fill: string | null;
          if (w > 0.56) fill = pinned && y >= edge ? null : PIXEL.white;
          else if (w < 0.4) fill = pinned ? PIXEL.dark : null;
          else fill = cell.accent < 0.6 ? PIXEL.green : PIXEL.blue;
          if (!fill) continue;
          const x = Math.round(c * tile);
          ctx.fillStyle = fill;
          ctx.fillRect(x, y, Math.round((c + 1) * tile) - x, y2 - y);
        }
      }
    },
    (el) => (whiteRef.current?.offsetTop ?? 0) + el.clientHeight * 0.5,
    1600,
    playKey,
  );

  return (
    <div className={cx(s.frame, s.s3)}>
      <div ref={scrollerRef} className={cx(s.scroller, full && s.free)}>
        <section className={s.s3dark}>
          <nav className={s.s3nav}>
            <b>Northline Physio</b>
            <span>Treatments · Team · Book</span>
          </nav>
          <p className={s.s3copy}>
            Built for busy people with sore backs: book online in under a minute, see a
            physio the same week, and leave with a plan you can actually follow.
          </p>
          <h3 className={s.s3title}>Back on your feet, sooner.</h3>
          <button type="button" className={s.s3cta} onClick={go}>
            See treatments ↓
          </button>
        </section>
        <section ref={whiteRef} className={s.s3white}>
          <div className={s.s3row}>
            <span>Our treatments</span>
            <h3>
              Sports
              <br />
              massage
            </h3>
            <span>#1</span>
          </div>
          <p className={s.s3body}>
            Forty-five minutes, a proper assessment first, and stretches to take home.
            From £48.
          </p>
        </section>
      </div>
      <canvas ref={canvasRef} className={s.s3canvas} aria-hidden="true" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* S4. Glow dome: a black section rises with a tall dome-shaped edge   */
/* wrapped in a blurred orange-to-red glow.                            */
/* The blurred layers are drawn once, at the dome's full height, and   */
/* the scroll only scales that drawing (a GPU transform). Redrawing six */
/* big blur filters every frame was what made it lag.                  */
/* ------------------------------------------------------------------ */

const GLOW = [
  { c: "#fec49b", o: 0.3, b: 0.045 },
  { c: "#ff7a05", o: 0.22, b: 0.035 },
  { c: "#fb5100", o: 0.17, b: 0.03 },
  { c: "#d81c00", o: 0.12, b: 0.025 },
  { c: "#7d1200", o: 0.06, b: 0.02 },
  { c: "#000000", o: 0, b: 0.01 },
];

const ROUND_TOP = Math.sqrt(1.0625);

export function GlowDemo({ playKey, full }: DemoProps) {
  const fid = useId().replace(/:/g, "");
  const blackRef = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRefs = useRef<Array<SVGPathElement | null>>([]);
  const blurRefs = useRef<Array<SVGFEGaussianBlurElement | null>>([]);
  const wrapRef = useRef<HTMLDivElement>(null);
  const drawnFor = useRef("");

  const { scrollerRef, go } = useSectionScroll(
    (el) => {
      const black = blackRef.current;
      const svg = svgRef.current;
      const wrap = wrapRef.current;
      if (!black || !svg || !wrap) return;
      const W = el.clientWidth || 1;
      const H = el.clientHeight || 1;
      const S = H * 1.8;
      const MAX = H * 1.25;
      const p = 1 - (black.offsetTop - el.scrollTop) / H;
      // The dome grows quickly from ~0.45 to ~1.25 screens tall as it enters.
      const dome = H * Math.min(1.25, 0.45 + 5 * Math.max(0, p));
      wrap.style.transform = `scaleY(${(dome / MAX).toFixed(4)})`;
      const size = `${W}x${H}`;
      if (drawnFor.current === size) return;
      drawnFor.current = size;
      svg.setAttribute("viewBox", `0 0 ${W} ${S}`);
      const pts: string[] = [];
      for (let i = 0; i <= 60; i++) {
        const x = i / 60;
        // Straight flanks and a rounded top (a hyperbola), like the video.
        const u = x * 2 - 1;
        const shape = (ROUND_TOP - Math.sqrt(u * u + 0.0625)) / (ROUND_TOP - 0.25);
        pts.push(`${(x * W).toFixed(1)} ${(S - MAX * shape).toFixed(1)}`);
      }
      GLOW.forEach((layer, i) => {
        const off = layer.o * H;
        const path = pathRefs.current[i];
        if (path) {
          const shifted = pts.map((pt) => {
            const [x, y] = pt.split(" ");
            return `${x} ${(Number(y) - off).toFixed(1)}`;
          });
          path.setAttribute("d", `M-${W * 0.2} ${S - off} L${shifted.join(" L")} L${W * 1.2} ${S - off} L${W * 1.2} ${S + H} L-${W * 0.2} ${S + H}Z`);
        }
        blurRefs.current[i]?.setAttribute("stdDeviation", String(layer.b * H));
      });
    },
    () => blackRef.current?.offsetTop ?? 0,
    1700,
    playKey,
  );

  return (
    <div className={cx(s.frame, s.s4)}>
      <div ref={scrollerRef} className={cx(s.scroller, full && s.free)}>
        <section className={s.s4white}>
          <nav className={s.s4nav}>
            <b>Ember &amp; Oak</b>
            <span>Wood-fired kitchen · Bristol</span>
          </nav>
          <h3 className={s.s4title}>
            Everything we cook
            <br />
            passes through the fire.
          </h3>
          <button type="button" className={s.s4cta} onClick={go}>
            Tonight&rsquo;s menu ↓
          </button>
        </section>
        <section ref={blackRef} className={s.s4black}>
          <div ref={wrapRef} className={s.s4glowWrap} aria-hidden="true">
          <svg ref={svgRef} className={s.s4glow} preserveAspectRatio="none" aria-hidden="true">
            <defs>
              {GLOW.map((layer, i) => (
                <filter key={layer.c} id={`${fid}g${i}`} x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur
                    ref={(node) => {
                      blurRefs.current[i] = node;
                    }}
                    stdDeviation="10"
                  />
                </filter>
              ))}
            </defs>
            {GLOW.map((layer, i) => (
              <path
                key={layer.c}
                ref={(node) => {
                  pathRefs.current[i] = node;
                }}
                fill={layer.c}
                filter={`url(#${fid}g${i})`}
              />
            ))}
          </svg>
          </div>
          <div className={s.s4menu}>
            <p>Tonight, from 6pm</p>
            <ul>
              <li>
                <span>Flatbread, whipped feta, burnt honey</span>
                <b>£7</b>
              </li>
              <li>
                <span>Ember-roast leeks, hazelnut</span>
                <b>£9</b>
              </li>
              <li>
                <span>Hake over oak, brown butter</span>
                <b>£19</b>
              </li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
