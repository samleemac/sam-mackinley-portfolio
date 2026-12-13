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

/* ------------------------------------------------------------------ */
/* H4. Groundworks. Trades win when people can see three things fast:  */
/* do you cover me, have you done this before, and what next. So the   */
/* hero asks for a town and answers at once with jobs done nearby and  */
/* the next free site visit, while the numbers count up beside a real  */
/* photo of the work.                                                  */
/* ------------------------------------------------------------------ */

const TOWNS: Record<string, { jobs: number; km: number }> = {
  betanzos: { jobs: 14, km: 6 },
  "a coruña": { jobs: 41, km: 0 },
  coruna: { jobs: 41, km: 0 },
  lugo: { jobs: 22, km: 9 },
  ferrol: { jobs: 18, km: 4 },
  santiago: { jobs: 9, km: 12 },
};

function useCount(to: number, run: number, ms = 1400) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (reduce()) {
      const id = window.setTimeout(() => setV(to), 0);
      return () => window.clearTimeout(id);
    }
    let raf = 0;
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / ms);
      setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, run, ms]);
  return v;
}

export function GroundHeroDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const inRef = useRef<HTMLInputElement>(null);
  const goRef = useRef<HTMLButtonElement>(null);
  const [town, setTown] = useState("");
  const [res, setRes] = useState<null | { name: string; jobs: number; km: number } | "far">(null);
  const [run, setRun] = useState(0);
  const jobs = useCount(420, run);
  const years = useCount(12, run, 1000);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setTown("");
      setRes(null);
      setRun((r) => r + 1);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  const check = (v = town) => {
    const k = v.trim().toLowerCase();
    if (!k) return;
    const hit = TOWNS[k] ?? Object.entries(TOWNS).find(([n]) => n.startsWith(k))?.[1];
    setRes(hit ? { name: v.trim().replace(/^./, (c) => c.toUpperCase()), ...hit } : "far");
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1800);
    await g.move(inRef.current, 900);
    await g.click();
    const w = "Betanzos";
    for (let i = 1; i <= w.length; i++) {
      setTown(w.slice(0, i));
      await g.wait(90);
    }
    await g.move(goRef.current, 600);
    await g.click();
    check(w);
    await g.wait(2400);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.gw)}>
      <img className={s.gwPic} src={m("dig-mini")} alt="" />
      <span className={s.gwSlash} aria-hidden="true" />
      <header className={s.gwBar}>
        <b>Terra</b>
        <span>Drainage</span>
        <span>Driveways</span>
        <span>Foundations</span>
        <em>981 000 214</em>
      </header>
      <div className={s.gwCopy}>
        <small>Groundworks · A Coruña and Lugo</small>
        <h3>
          Dug right,
          <br />
          <span>first time.</span>
        </h3>
        <p>Drains, driveways and foundations with fixed prices before we start and a tidy site when we leave.</p>
        <form
          className={s.gwCheck}
          onSubmit={(e) => {
            e.preventDefault();
            check();
          }}
        >
          <label>
            <small>Do we cover you?</small>
            <input ref={inRef} value={town} placeholder="Your town" aria-label="Your town" onChange={(e) => {
              setTown(e.target.value);
              setRes(null);
            }} />
          </label>
          <button ref={goRef} type="submit">
            Check
          </button>
        </form>
        <p key={JSON.stringify(res)} className={cx(s.gwRes, res && s.on)} role="status">
          {res === "far" ? (
            <>A bit far for us, but call and we&apos;ll recommend someone good.</>
          ) : res ? (
            <>
              <b>✓ Yes, we cover {res.name}.</b> {res.jobs} jobs done {res.km ? `within ${res.km} km` : "in town"}. Free site visit this Thursday.
            </>
          ) : (
            <>Free site visit, usually within the week.</>
          )}
        </p>
      </div>
      <div className={s.gwStats}>
        <span>
          <b>{jobs}</b>jobs done
        </span>
        <span>
          <b>{years}</b>years
        </span>
        <span>
          <b>4.9</b>
          <i className={s.stars}>★★★★★</i>
        </span>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* H5. Stay. For a guesthouse the hero is the booking: dates and       */
/* guests right on the photo, the price for those nights worked out as  */
/* you choose, rooms left shown honestly, and a calendar where the      */
/* booked nights are struck through. Booking direct, not via an app.   */
/* ------------------------------------------------------------------ */

const BOOKED = [3, 4, 9, 10, 11, 17, 24, 25];

export function StayHeroDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const dateRef = useRef<HTMLButtonElement>(null);
  const dayRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const plusRef = useRef<HTMLButtonElement>(null);
  const goRef = useRef<HTMLButtonElement>(null);
  const [cal, setCal] = useState(false);
  const [from, setFrom] = useState(12);
  const [to, setTo] = useState(14);
  const [pick, setPick] = useState<"from" | "to">("from");
  const [guests, setGuests] = useState(2);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setCal(false);
      setFrom(12);
      setTo(14);
      setGuests(2);
      setHeld(false);
      setPick("from");
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  const day = (d: number) => {
    if (BOOKED.includes(d)) return;
    setHeld(false);
    if (pick === "from" || d <= from) {
      setFrom(d);
      setTo(d + 1);
      setPick("to");
    } else {
      // Stop the stay at the first booked night in the way.
      const block = BOOKED.find((b) => b > from && b < d);
      setTo(block ?? d);
      setPick("from");
      setCal(false);
    }
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1600);
    await g.move(dateRef.current, 900);
    await g.click();
    await g.wait(600);
    await g.move(dayRefs.current[19], 800);
    await g.click();
    await g.wait(500);
    await g.move(dayRefs.current[22], 600);
    await g.click();
    await g.wait(600);
    await g.move(plusRef.current, 700);
    await g.click();
    await g.wait(500);
    await g.move(goRef.current, 700);
    await g.click();
    await g.wait(1800);
  });

  const nights = Math.max(1, to - from);
  const rate = 140 + (guests > 2 ? 30 : 0);
  const left = Math.max(1, 3 - ((from + to) % 3));

  return (
    <div ref={frameRef} className={cx(t.frame, s.st)}>
      <img className={s.stPic} src={m("trip-galicia")} alt="" />
      <span className={s.stShade} aria-hidden="true" />
      <header className={s.stBar}>
        <b>Casa Lume</b>
        <span>Rooms</span>
        <span>Breakfast</span>
        <span>Walks</span>
        <em>
          <span className={s.stars}>★★★★★</span> 4.9 · 186 stays
        </em>
      </header>
      <div className={s.stCopy}>
        <small>A farmhouse stay in Galicia</small>
        <h3>Wake up to the valley.</h3>
        <p>Four rooms in a 1920s stone farmhouse. Breakfast from the garden, the river two fields away.</p>
      </div>
      <div className={s.stBook}>
        <button ref={dateRef} type="button" className={s.stField} onClick={() => setCal((c) => !c)}>
          <small>Dates</small>
          <b>
            {from} – {to} Jan
          </b>
        </button>
        <span className={s.stField}>
          <small>Guests</small>
          <span className={s.stStep}>
            <button type="button" aria-label="Fewer guests" onClick={() => setGuests((x) => Math.max(1, x - 1))}>
              −
            </button>
            <b>{guests}</b>
            <button ref={plusRef} type="button" aria-label="More guests" onClick={() => setGuests((x) => Math.min(4, x + 1))}>
              +
            </button>
          </span>
        </span>
        <span className={s.stField}>
          <small>
            {nights} night{nights > 1 ? "s" : ""}, breakfast in
          </small>
          <b key={`${nights}-${rate}`} className={s.stTotal}>
            €{nights * rate}
          </b>
        </span>
        <button ref={goRef} type="button" className={cx(s.stGo, held && s.done)} onClick={() => setHeld(true)}>
          {held ? "✓ Held for 15 min" : "Book direct"}
        </button>
        <p className={s.stNote}>
          {left === 1 ? "Last room for these dates" : `${left} rooms left for these dates`} · 10% less than on booking apps
        </p>
        {cal && (
          <div className={s.stCal}>
            <p>
              January 2027 <small>{pick === "from" ? "Pick your first night" : "Now your last morning"}</small>
            </p>
            <div className={s.stDays}>
              {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                <i key={i}>{d}</i>
              ))}
              {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                <button
                  key={d}
                  ref={(el) => {
                    dayRefs.current[d] = el;
                  }}
                  type="button"
                  disabled={BOOKED.includes(d)}
                  className={cx(d >= from && d <= to && s.on, (d === from || d === to) && s.stEnd)}
                  style={d === 1 ? { gridColumnStart: 5 } : undefined}
                  onClick={() => day(d)}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* H6. Tonight. For a restaurant the question is "can we eat there     */
/* tonight?", so the hero answers it: how many of you, then the times  */
/* still free tonight with the full ones struck through, and a button  */
/* that says exactly what you're booking. Tonight's special sits by it. */
/* ------------------------------------------------------------------ */

const SLOTS = [
  { t: "19:30", free: [2, 3, 4] },
  { t: "20:00", free: [2] },
  { t: "20:30", free: [2, 3, 4, 5] },
  { t: "21:00", free: [] as number[] },
  { t: "21:30", free: [2, 3, 4, 5] },
  { t: "22:15", free: [2, 3] },
];

export function TonightHeroDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const sizeRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const slotRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const bookRef = useRef<HTMLButtonElement>(null);
  const [size, setSize] = useState(2);
  const [slot, setSlot] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setSize(2);
      setSlot(null);
      setDone(false);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1500);
    await g.move(sizeRefs.current[2], 900);
    await g.click();
    await g.wait(700);
    await g.move(slotRefs.current[2], 800);
    await g.click();
    await g.wait(600);
    await g.move(bookRef.current, 700);
    await g.click();
    await g.wait(1800);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.tn)}>
      <img className={s.tnPic} src={m("cafe-house-b")} alt="" />
      <span className={s.tnShade} aria-hidden="true" />
      <header className={s.tnBar}>
        <b>Lúa</b>
        <span>Menu</span>
        <span>Wine</span>
        <span>Private dining</span>
        <em>
          <span className={s.stars}>★★★★★</span> 4.8 · 1,020 reviews
        </em>
      </header>
      <div className={s.tnCopy}>
        <small>Bistro · Santiago · open till late</small>
        <h3>
          Dinner
          <br />
          <em>tonight?</em>
        </h3>
      </div>
      <div className={s.tnBook}>
        <p className={s.tnLab}>How many of you?</p>
        <div className={s.tnSizes}>
          {[1, 2, 3, 4, 5].map((n, i) => (
            <button
              key={n}
              ref={(el) => {
                sizeRefs.current[i] = el;
              }}
              type="button"
              className={cx(size === n && s.on)}
              onClick={() => {
                setSize(n);
                setDone(false);
                if (slot && !SLOTS.find((x) => x.t === slot)?.free.includes(n)) setSlot(null);
              }}
            >
              {n === 5 ? "5+" : n}
            </button>
          ))}
        </div>
        <p className={s.tnLab}>Free tonight</p>
        <div className={s.tnSlots}>
          {SLOTS.map((x, i) => {
            const ok = x.free.includes(Math.min(size, 5)) || (size === 1 && x.free.length > 0);
            return (
              <button
                key={x.t}
                ref={(el) => {
                  slotRefs.current[i] = el;
                }}
                type="button"
                disabled={!ok}
                className={cx(slot === x.t && s.on)}
                onClick={() => {
                  setSlot(x.t);
                  setDone(false);
                }}
              >
                {x.t}
              </button>
            );
          })}
        </div>
        <button ref={bookRef} type="button" className={cx(s.tnGo, done && s.done)} disabled={!slot} onClick={() => setDone(true)}>
          {done ? `✓ Table for ${size} at ${slot}. See you!` : slot ? `Book a table for ${size} at ${slot}` : "Pick a time"}
        </button>
      </div>
      <aside className={s.tnSpecial}>
        <img src={m("cafe-bakery")} alt="" />
        <span>
          <small>Tonight&apos;s special</small>
          <b>Hake, clams and green sauce</b>
        </span>
      </aside>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* H7. Film strip. A photographer's work should be the hero, big. The  */
/* photos sit on a strip you drag sideways with a flick that coasts to */
/* a stop; the one in the middle comes forward and its story shows.    */
/* The booking button and the next free date never move.              */
/* ------------------------------------------------------------------ */

const SHOTS = [
  { pic: "trip-hero", cap: "Forest, first light", where: "Fragas do Eume" },
  { pic: "trip-kayak", cap: "The cove at noon", where: "Costa da Morte" },
  { pic: "trip-galicia", cap: "After the rain", where: "Terra Chá" },
  { pic: "trip-peaks", cap: "Last walk of the day", where: "Serra da Capelada" },
  { pic: "cafe-house-b", cap: "A quiet room", where: "Santiago" },
  { pic: "clearline-view", cap: "Big sky, small house", where: "On assignment" },
];

export function StripHeroDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const pos = useRef(0);
  const vel = useRef(0);
  const drag = useRef<{ x: number; p: number; t: number } | null>(null);
  const raf = useRef(0);
  const [mid, setMid] = useState(0);

  /** Place the strip: pos is in "photos", 0 = the first one centred. */
  const place = () => {
    const tr = trackRef.current;
    if (!tr) return;
    const max = SHOTS.length - 1;
    const p = Math.max(-0.4, Math.min(max + 0.4, pos.current));
    tr.style.setProperty("--pos", p.toFixed(4));
    Array.from(tr.children).forEach((el, i) => {
      const d = Math.min(1, Math.abs(i - p));
      (el as HTMLElement).style.setProperty("--d", d.toFixed(3));
    });
    const k = Math.round(Math.max(0, Math.min(max, p)));
    setMid((x) => (x === k ? x : k));
  };

  const coast = () => {
    cancelAnimationFrame(raf.current);
    const step = () => {
      if (drag.current) return;
      const target = Math.round(Math.max(0, Math.min(SHOTS.length - 1, pos.current + vel.current * 8)));
      vel.current *= 0.85;
      pos.current += (target - pos.current) * 0.12;
      place();
      if (Math.abs(target - pos.current) > 0.002 || Math.abs(vel.current) > 0.001) raf.current = requestAnimationFrame(step);
      else {
        pos.current = target;
        place();
      }
    };
    raf.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    place();
    return () => cancelAnimationFrame(raf.current);
  }, []);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      pos.current = 0;
      vel.current = 0;
      place();
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  const w = () => (frameRef.current?.getBoundingClientRect().width ?? 1000) * 0.34;
  const onDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    cancelAnimationFrame(raf.current);
    drag.current = { x: e.clientX, p: pos.current, t: e.timeStamp };
    vel.current = 0;
    if (e.isTrusted) (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const np = d.p - (e.clientX - d.x) / w();
    const dt = Math.max(1, e.timeStamp - d.t);
    vel.current = ((np - pos.current) / dt) * 16;
    d.t = e.timeStamp;
    pos.current = np;
    place();
  };
  const onUp = () => {
    if (!drag.current) return;
    drag.current = null;
    coast();
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1300);
    await g.move([0.7, 0.52], 700);
    g.down();
    await g.move([0.35, 0.53], 700);
    g.up();
    await g.wait(1800);
    await g.move([0.72, 0.5], 700);
    g.down();
    await g.move([0.5, 0.5], 450);
    g.up();
    await g.wait(1800);
  });

  const sh = SHOTS[mid];
  return (
    <div ref={frameRef} className={cx(t.frame, s.fs)} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
      <header className={s.fsBar}>
        <b>Faro</b>
        <span>Weddings</span>
        <span>Places</span>
        <span>Prints</span>
        <em>Next free date: Sat 10 Jan</em>
      </header>
      <div ref={trackRef} className={s.fsTrack} style={{ ["--n" as string]: SHOTS.length }}>
        {SHOTS.map((x, i) => (
          <figure key={x.pic} className={s.fsShot} style={{ ["--i" as string]: i }}>
            <img src={m(x.pic)} alt="" draggable={false} />
          </figure>
        ))}
      </div>
      <div key={mid} className={s.fsCap}>
        <small>
          {String(mid + 1).padStart(2, "0")} / {String(SHOTS.length).padStart(2, "0")} · {sh.where}
        </small>
        <b>{sh.cap}</b>
      </div>
      <div className={s.fsFoot}>
        <h3>Photographs that feel like being there.</h3>
        <button type="button" className={s.fsGo}>
          Book a shoot
        </button>
        <span className={s.fsHint}>← Drag the photos →</span>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
