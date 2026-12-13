"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import s from "./heroes.module.css";

/* Three heroes for three kinds of business. Each follows the same rules   */
/* the conversion research keeps finding: one benefit headline, one short  */
/* line under it, one main button, the proof (stars and a count) right     */
/* beside the button, and a picture of the real thing, not stock. Then     */
/* each gets one moment of play that's about the business itself.         */

const m = (n: string) => `/studio/media/${n}.webp`;
const reduce = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------ */
/* H1. Café. Warm, layered and calm: the room in an arch, a tray of    */
/* today's bakes floating in front that shifts with the pointer, a     */
/* stamp that turns slowly, and a ticker of what's out of the oven.    */
/* The button promises a time, "ready in 6 min", not just "order".     */
/* ------------------------------------------------------------------ */

const BAKES: [string, number, number][] = [
  ["Pistachio croissant", 27.6, 52.5],
  ["Black sesame bun", 49.4, 46.3],
  ["Matcha melon bun", 65.3, 56.9],
  ["Double choc cookie", 42.9, 68.1],
];

export function CafeHeroDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);
  const [ordered, setOrdered] = useState(false);
  const [k, setK] = useState(0);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setOrdered(false);
      setK((x) => x + 1);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  const tilt = (e: React.PointerEvent) => {
    const f = frameRef.current;
    if (!f) return;
    const r = f.getBoundingClientRect();
    f.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    f.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1800);
    await g.move([0.85, 0.3], 1100);
    await g.move([0.6, 0.75], 1100);
    await g.move([0.9, 0.65], 900);
    await g.move(ctaRef.current, 900);
    await g.wait(500);
    await g.click();
    await g.wait(1800);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.cf)} onPointerMove={tilt}>
      <div key={k} className={s.cfIn}>
        <header className={s.cfBar}>
          <b>Hoja</b>
          <span>Menu</span>
          <span>Visit</span>
          <span>Gift cards</span>
          <em>
            <i aria-hidden="true" /> Open now until 20:00
          </em>
        </header>
        <div className={s.cfCopy}>
          <small>Coffee · matcha · bakes</small>
          <h3>
            <span>
              <span>Slow matcha,</span>
            </span>
            <span>
              <em>fast mornings.</em>
            </span>
          </h3>
          <p>Whisked to order with bakes out of the oven at eight. Order ahead and skip the queue on your way in.</p>
          <div className={s.cfActs}>
            <button ref={ctaRef} type="button" className={cx(s.cfCta, ordered && s.done)} onClick={() => setOrdered(true)}>
              {ordered ? (
                <>
                  ✓ Ready at 10:42 <small>We&apos;ll text you</small>
                </>
              ) : (
                <>
                  Order ahead <small>ready in 6 min</small>
                </>
              )}
            </button>
            <span className={s.cfGhost}>See the menu</span>
          </div>
          <p className={s.cfProof}>
            <span className={s.stars}>★★★★★</span> <b>4.8</b> from 640 Google reviews
          </p>
        </div>
        <div className={s.cfArt}>
          <div className={s.cfArch}>
            <img src={m("cafe-house-a")} alt="" />
          </div>
          <div className={s.cfTray}>
            <img src={m("cafe-bakery")} alt="" />
          </div>
          <svg className={s.cfStamp} viewBox="0 0 100 100" aria-hidden="true">
            <defs>
              <path id="cf-ring" d="M50 50 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0" />
            </defs>
            <circle cx="50" cy="50" r="48" />
            <text>
              <textPath href="#cf-ring">fresh out of the oven · every morning · </textPath>
            </text>
            <text x="50" y="58" textAnchor="middle" className={s.cfStampBig}>
              8:00
            </text>
          </svg>
        </div>
        <div className={s.cfTicker} aria-hidden="true">
          <div>
            {[...BAKES, ...BAKES, ...BAKES].map(([n, x, y], i) => (
              <span key={i}>
                <i style={{ ["--x" as string]: `${x}%`, ["--y" as string]: `${y}%` }} />
                {n}
              </span>
            ))}
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* H2. Window cleaner. The whole hero is a dirty window. Move over it  */
/* and you wipe it clean with a squeegee, revealing the view behind;   */
/* a meter counts how clean it is. Next to the glass sits the thing    */
/* that sells: a price in two taps, with insurance and the stars right */
/* beside the button.                                                  */
/* ------------------------------------------------------------------ */

export function WindowHeroDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bookRef = useRef<HTMLButtonElement>(null);
  const plusRef = useRef<HTMLButtonElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const squeegee = useRef<HTMLSpanElement>(null);
  const [clean, setClean] = useState(0);
  const [wins, setWins] = useState(8);
  const [booked, setBooked] = useState(false);
  const ready = useRef(false);

  const price = 18 + wins * 2.5;

  /** Paint the grime: the dirty photo, a dull film, and drips. */
  const dirty = () => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    ready.current = false;
    const w = (cv.width = 1400);
    const h = (cv.height = 827);
    const img = new Image();
    img.onload = () => {
      ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(img, 0, 0, w, h);
      ctx.fillStyle = "rgba(190, 176, 150, 0.38)";
      ctx.fillRect(0, 0, w, h);
      // Dried drips and water marks, the same every time.
      let seed = 7;
      const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
      for (let i = 0; i < 90; i++) {
        const x = rnd() * w;
        const y = rnd() * h;
        const r = 8 + rnd() * 34;
        const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, "rgba(120,108,88,0)");
        gr.addColorStop(0.8, "rgba(120,108,88,0.22)");
        gr.addColorStop(1, "rgba(120,108,88,0)");
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = "rgba(110,98,80,0.18)";
      for (let i = 0; i < 40; i++) {
        const x = rnd() * w;
        const y = rnd() * h * 0.7;
        ctx.lineWidth = 1 + rnd() * 3;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(x + 4, y + 40, x - 3, y + 90, x + 2, y + 120 + rnd() * 120);
        ctx.stroke();
      }
      ready.current = true;
    };
    img.src = m("clearline-dirty");
  };

  useEffect(() => {
    dirty();
  }, []);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      dirty();
      setClean(0);
      setBooked(false);
      setWins(8);
      last.current = null;
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  /** How much of the glass is clear, sampled coarsely. */
  const measure = () => {
    const cv = canvasRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
    let clear = 0;
    let n = 0;
    for (let i = 3; i < d.length; i += 4 * 97) {
      n++;
      if (d[i] < 40) clear++;
    }
    setClean(Math.round((clear / n) * 100));
  };
  const measureT = useRef(0);

  const wipe = (e: React.PointerEvent) => {
    const cv = canvasRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx || !ready.current) return;
    const r = cv.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * cv.width;
    const y = ((e.clientY - r.top) / r.height) * cv.height;
    if (squeegee.current) {
      squeegee.current.style.transform = `translate(${((e.clientX - r.left) / r.width) * 100}cqw, ${((e.clientY - r.top) / r.height) * 100}cqh)`;
      squeegee.current.style.opacity = "1";
    }
    const p = last.current ?? { x, y };
    last.current = { x, y };
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "#000";
    // A squeegee is a wide, straight blade dragged along: sweep a rounded bar.
    const steps = Math.max(1, Math.ceil(Math.hypot(x - p.x, y - p.y) / 10));
    for (let i = 0; i <= steps; i++) {
      const cx2 = p.x + ((x - p.x) * i) / steps;
      const cy2 = p.y + ((y - p.y) * i) / steps;
      ctx.beginPath();
      ctx.roundRect(cx2 - 90, cy2 - 16, 180, 32, 16);
      ctx.fill();
    }
    window.clearTimeout(measureT.current);
    measureT.current = window.setTimeout(measure, 80);
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(900);
    // An S-shaped pass, the way window cleaners work the glass.
    const pts: [number, number][] = [
      [0.12, 0.22],
      [0.58, 0.2],
      [0.58, 0.34],
      [0.12, 0.36],
      [0.12, 0.5],
      [0.58, 0.52],
      [0.58, 0.66],
      [0.12, 0.68],
      [0.14, 0.82],
      [0.58, 0.84],
    ];
    for (const p of pts) await g.move(p, 520);
    await g.wait(500);
    await g.move(plusRef.current, 900);
    await g.click();
    await g.wait(300);
    await g.click();
    await g.wait(600);
    await g.move(bookRef.current, 700);
    await g.click();
    await g.wait(1600);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.wn)}>
      <img className={s.wnView} src={m("clearline-view")} alt="" />
      <canvas
        ref={canvasRef}
        className={s.wnGlass}
        onPointerMove={wipe}
        onPointerLeave={() => {
          last.current = null;
          if (squeegee.current) squeegee.current.style.opacity = "0";
        }}
      />
      <span ref={squeegee} className={s.wnSqueegee} aria-hidden="true">
        <i />
      </span>
      <span className={s.wnFrame} aria-hidden="true" />
      <header className={s.wnBar}>
        <b>Brightside</b>
        <span>Windows · Gutters · Conservatories</span>
        <em>981 000 450</em>
      </header>
      <div className={s.wnCopy}>
        <h3>See the view again.</h3>
        <p>Window cleaning across A Coruña with pure-water poles: no ladders on your flowers, no streaks on the glass.</p>
        <p className={cx(s.wnMeter, clean > 55 && s.on)}>
          <i style={{ ["--c" as string]: `${clean}%` }} />
          {clean > 55 ? "Gleaming. That's every visit." : `Move over the glass to wipe it · ${clean}% clean`}
        </p>
      </div>
      <aside className={s.wnQuote}>
        <p className={s.wnQh}>Your price in two taps</p>
        <div className={s.wnRow}>
          <span>Windows</span>
          <span className={s.wnStep}>
            <button type="button" aria-label="Fewer windows" onClick={() => setWins((w) => Math.max(2, w - 1))}>
              −
            </button>
            <b>{wins}</b>
            <button ref={plusRef} type="button" aria-label="More windows" onClick={() => setWins((w) => Math.min(30, w + 1))}>
              +
            </button>
          </span>
        </div>
        <p className={s.wnPrice}>
          <small>Every 4 weeks</small>
          <b key={wins}>€{price.toFixed(0)}</b>
          <small>a visit, inside and out +€{Math.round(price * 0.6)}</small>
        </p>
        <button ref={bookRef} type="button" className={cx(s.wnBook, booked && s.done)} onClick={() => setBooked(true)}>
          {booked ? "✓ First visit: Thu 18 Dec" : "Book a first clean"}
        </button>
        <p className={s.wnTrust}>
          <span className={s.stars}>★★★★★</span> 4.9 · 310 reviews
          <br />
          Fully insured · Same team every visit
        </p>
      </aside>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* H3. Trips. Cinematic, like the travel stories people tap through on */
/* their phones: each trip fills the screen with a slow push-in, its   */
/* name rises in big type, and progress bars at the top show what's    */
/* next. Tap a trip to jump, hold the pointer over it to pause. The     */
/* next departure and the spots left sit right by the Book button.     */
/* ------------------------------------------------------------------ */

const TRIPS = [
  { pic: "trip-hero", big: ["Walk the", "forest."], name: "Fragas do Eume", info: "Forest walk · 4 h · €45", dep: "Sat 20 Dec, 09:00", left: 4 },
  { pic: "trip-kayak", big: ["Paddle the", "ría."], name: "Ría by kayak", info: "Paddle · 3 h · €55", dep: "Sun 21 Dec, 10:30", left: 2 },
  { pic: "trip-peaks", big: ["Stand on", "the edge."], name: "Serra da Capelada", info: "Ridge hike · 6 h · €60", dep: "Sat 27 Dec, 08:30", left: 6 },
  { pic: "trip-galicia", big: ["Wander the", "valleys."], name: "Green valleys", info: "Easy walk · 2 h · €30", dep: "Sun 28 Dec, 11:00", left: 9 },
];
const SLIDE_MS = 5200;

export function TripsHeroDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const bookRef = useRef<HTMLButtonElement>(null);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [booked, setBooked] = useState(-1);
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (paused || reduce()) return;
    const id = window.setTimeout(() => setI((x) => (x + 1) % TRIPS.length), SLIDE_MS);
    return () => window.clearTimeout(id);
  }, [i, paused, round]);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setI(0);
      setPaused(false);
      setBooked(-1);
      setRound((r) => r + 1);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(3200);
    await g.move(thumbRefs.current[1], 1000);
    await g.click();
    await g.wait(2600);
    await g.move(bookRef.current, 900);
    await g.click();
    await g.wait(1800);
  });

  const tr = TRIPS[i];

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.tp, paused && s.paused)}
      onPointerEnter={(e) => e.isTrusted && setPaused(true)}
      onPointerLeave={(e) => e.isTrusted && setPaused(false)}
    >
      {TRIPS.map((x, k) => (
        <img key={k === i ? `${x.pic}-on-${round}` : `${x.pic}-off`} src={m(x.pic)} alt="" className={cx(s.tpPic, k === i && s.on)} />
      ))}
      <span className={s.tpShade} aria-hidden="true" />
      <div className={s.tpBars} aria-hidden="true">
        {TRIPS.map((x, k) => (
          <i key={x.pic} className={cx(k < i && s.past, k === i && s.now)}>
            <b key={k === i ? `${i}-${round}` : k} style={{ animationDuration: `${SLIDE_MS}ms` }} />
          </i>
        ))}
      </div>
      <header className={s.tpBar}>
        <b>Sendero</b>
        <span>Trips</span>
        <span>Private groups</span>
        <span>Gift a trip</span>
        <em>
          <span className={s.stars}>★★★★★</span> 4.9 · 212 reviews
        </em>
      </header>
      <div key={`${i}-${round}`} className={s.tpCopy}>
        <small>{tr.info}</small>
        <h3>
          {tr.big.map((l, k) => (
            <span key={l} style={{ ["--d" as string]: `${k * 110}ms` }}>
              <span>{l}</span>
            </span>
          ))}
        </h3>
        <p className={s.tpNext}>
          Next departure <b>{tr.dep}</b> ·{" "}
          <em className={cx(tr.left <= 3 && s.low)}>
            {tr.left <= 3 ? `only ${tr.left} spots left` : `${tr.left} spots left`}
          </em>
        </p>
        <button ref={bookRef} type="button" className={cx(s.tpBook, booked === i && s.done)} onClick={() => setBooked(i)}>
          {booked === i ? `✓ Held for 15 min: ${tr.name}` : `Book ${tr.name}`}
        </button>
      </div>
      <div className={s.tpThumbs}>
        {TRIPS.map((x, k) => (
          <button
            key={x.pic}
            ref={(el) => {
              thumbRefs.current[k] = el;
            }}
            type="button"
            className={cx(k === i && s.on)}
            onClick={() => setI(k)}
          >
            <img src={m(x.pic)} alt="" />
            <span>{x.name}</span>
          </button>
        ))}
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
