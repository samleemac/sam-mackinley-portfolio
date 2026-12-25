"use client";

import { useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import s from "./eye.module.css";

/* ------------------------------------------------------------------ */
/* Q9. Better with one, or two? The answer's an eye chart, out of focus.  */
/* Lenses click across it, each a bit kinder than the last, until you can */
/* read it down to the bottom line. The chart never moves: it's only what  */
/* you're looking through that does.                                       */
/* ------------------------------------------------------------------ */

const ASKED = [
  { q: "Does it hurt?", rows: ["NO", "ITS JUST", "LIGHTS", "AND LETTERS", "NOTHING TOUCHES YOU"], a: "No. It’s just lights and letters. Nothing touches you." },
  { q: "How long does it take?", rows: ["30", "MINUTES", "OR FORTY", "IF YOU LIKE", "A CHAT WITH IRIA"], a: "Thirty minutes, or forty if you like a chat with Iria." },
  { q: "How often should I come?", rows: ["2", "YEARS", "OR SOONER", "IF THIS ROW", "IS GIVING YOU TROUBLE"], a: "Every two years, or sooner if you can’t read the bottom row." },
  { q: "Do I have to buy glasses?", rows: ["NO", "TAKE YOUR", "NUMBERS", "ANYWHERE", "WE WONT SULK MUCH"], a: "No. Take your numbers anywhere. We won’t sulk much." },
  { q: "Can I drive home?", rows: ["YES", "UNLESS", "YOU HAD", "THE DROPS", "THEN BRING SOMEBODY"], a: "Yes, unless you’ve had the drops. Then bring somebody." },
];
/** How big each row is, and how much of the circle it can have, as a share of its width. */
const ROWS = [
  [0.25, 0.56],
  [0.12, 0.74],
  [0.105, 0.8],
  [0.078, 0.76],
  [0.055, 0.64],
];
/** How wrong each lens is. The last one's yours. */
const LENS = [1, 0.62, 0.3, 0];

function Chart({ n, live }: { n: number; live: boolean }) {
  return (
    <div className={s.chart} aria-hidden="true">
      {ASKED[n].rows.map((r, i) => {
        // Rokkitt's capitals are about two thirds of an em wide, and each has air after it.
        const size = Math.min(ROWS[i][0], ROWS[i][1] / (r.replace(/ /g, "").length * 0.72 + (r.split(" ").length - 1) * 0.5 + (r.length - 1) * 0.16));
        return (
          <p key={live ? r : i} style={{ "--s": size.toFixed(4) } as CSSProperties}>
            {r}
          </p>
        );
      })}
      <i />
    </div>
  );
}

export function EyeDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const underRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGGElement>(null);
  const [pick, setPick] = useState(-1);
  const [told, setTold] = useState(false);
  const [which, setWhich] = useState(0);
  const st = useRef({
    d: 400,
    /** The lens on its way across: 1 is out to the right, 0 is home. */
    p: { x: 0, v: 0 } as Spring,
    ring: { x: 0, v: 0 } as Spring,
    click: 0,
    /** What you're looking through, and what's arriving. */
    now: 1,
    next: 0,
    queue: [] as number[],
    wait: 0,
    moving: false,
  });

  const paint = () => {
    const c = st.current;
    const blur = (v: number) => `blur(${(v * c.d * 0.036).toFixed(2)}px)`;
    if (underRef.current) underRef.current.style.filter = c.now ? blur(c.now) : "none";
    if (lensRef.current) {
      lensRef.current.style.transform = `translate3d(${(c.p.x * 108).toFixed(3)}%, 0, 0)`;
      lensRef.current.style.visibility = c.moving ? "visible" : "hidden";
    }
    if (innerRef.current) {
      innerRef.current.style.transform = `translate3d(${(-c.p.x * 108).toFixed(3)}%, 0, 0)`;
      innerRef.current.style.filter = c.next ? blur(c.next) : "none";
    }
    if (ringRef.current) ringRef.current.style.transform = `rotate(${(c.ring.x * 24).toFixed(2)}deg)`;
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (c.moving) {
      spring(c.p, 0, 330, 33, dt);
      if (settled(c.p, 0, 0.003)) {
        c.now = c.next;
        c.moving = false;
        if (!c.queue.length) setTold(true);
      }
    } else if (c.queue.length) {
      c.wait -= dt;
      if (c.wait <= 0) {
        c.next = c.queue.shift()!;
        c.p = { x: 1, v: 0 };
        c.moving = true;
        c.click++;
        c.wait = 0.2;
      }
    }
    spring(c.ring, c.click, 300, 19, dt);
    paint();
    return c.moving || c.queue.length > 0 || !settled(c.ring, c.click);
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const up = w < h;
    const low = !up && h < 430;
    // On a phone it gets whatever the questions leave.
    c.d = up ? Math.min(w * 0.82, (h - 5 * Math.max(44, h * 0.052) - (h < 700 ? 118 : 172)) / 1.25) : Math.min(w * 0.47, h * (low ? 0.78 : 0.76));
    frameRef.current?.style.setProperty("--d", `${c.d.toFixed(1)}px`);
    paint();
  });

  const ask = (n: number) => {
    const c = st.current;
    setPick(n);
    setTold(false);
    setWhich(1);
    c.moving = false;
    if (n < 0 || still()) {
      c.queue = [];
      c.now = n < 0 ? 1 : 0;
      paint();
      if (n >= 0) setTold(true);
      return;
    }
    c.now = LENS[0];
    c.queue = LENS.slice(1);
    c.wait = 0.45;
    wake();
  };
  /** One's the last lens but one, two's the right one. You always say two. */
  const flip = (to: 0 | 1) => {
    const c = st.current;
    if (pick < 0) return;
    setWhich(to);
    if (still()) {
      c.now = to ? 0 : 0.42;
      paint();
      return;
    }
    c.queue = [to ? 0 : 0.42];
    c.wait = 0;
    wake();
  };
  useReset(playKey, () => ask(-1));
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(1000);
    const press = async (sel: string, hold: number) => {
      await g.move(f.querySelector(sel), 750);
      await g.click();
      await g.wait(hold);
    };
    await press('[data-ask="0"]', 4300);
    await press('[data-lens="0"]', 1300);
    await press('[data-lens="1"]', 1700);
    await press('[data-ask="3"]', 4600);
    await press('[data-ask="2"]', 4000);
  });

  const n = pick < 0 ? 0 : pick;
  return (
    <div ref={frameRef} className={cx(t.frame, s.ey)}>
      <p className={s.brand}>
        <b>Óptica Lúa</b> eyes, since 1974
      </p>
      <div className={s.rig}>
        <svg className={s.ring} viewBox="-100 -100 200 200" aria-hidden="true">
          <defs>
            <linearGradient id="ey-metal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#4c5156" />
              <stop offset=".5" stopColor="#1f2225" />
              <stop offset="1" stopColor="#0d0e10" />
            </linearGradient>
            <linearGradient id="ey-lip" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0a0b0c" />
              <stop offset="1" stopColor="#80878d" />
            </linearGradient>
          </defs>
          <circle r="99" fill="url(#ey-metal)" />
          <circle r="98.2" fill="none" stroke="#8b9298" strokeOpacity=".5" strokeWidth=".5" />
          <g ref={ringRef}>
            {Array.from({ length: 75 }, (_, i) => (
              <line key={i} y1={i % 5 ? -93.6 : -95} y2="-90.4" transform={`rotate(${i * 4.8})`} stroke="#fff" strokeOpacity={i % 5 ? 0.42 : 0.95} strokeWidth={i % 5 ? 0.4 : 0.7} />
            ))}
            {Array.from({ length: 15 }, (_, i) => (
              <text key={i} y="-83.8" transform={`rotate(${i * 24})`} textAnchor="middle" fill={i > 8 ? "#ff6a5e" : "#fff"}>
                {(i > 8 ? "−" : i ? "+" : "") + ((i > 8 ? 15 - i : i) * 0.5).toFixed(2)}
              </text>
            ))}
          </g>
          <path d="M0 -77.6L2.4 -73.4H-2.4Z" fill="#ffd84a" transform="translate(0 -23.5)" />
          <circle r="80" fill="url(#ey-lip)" />
        </svg>
        <div className={s.eye}>
          <div ref={underRef} className={s.view}>
            <Chart key={`u${n}`} n={n} live={pick >= 0} />
          </div>
          <div ref={lensRef} className={s.lens} style={{ visibility: "hidden" }}>
            <div ref={innerRef} className={s.view}>
              <Chart key={`l${n}`} n={n} live={pick >= 0} />
            </div>
          </div>
          <span className={s.shine} />
        </div>
      </div>
      <div className={s.pair} role="group" aria-label="Which lens is clearer?">
        <span>Better with</span>
        {(["one", "two"] as const).map((w, i) => (
          <button key={w} type="button" data-lens={i} aria-pressed={pick >= 0 && which === i} disabled={pick < 0} onClick={() => flip(i as 0 | 1)}>
            {w}
          </button>
        ))}
        <span>?</span>
      </div>
      <div className={s.side}>
        <h3>We’ll make this very clear.</h3>
        <ul>
          {ASKED.map((a, i) => (
            <li key={a.q}>
              <button type="button" data-ask={i} aria-expanded={pick === i && told} className={cx(pick === i && s.on)} onClick={() => ask(i)}>
                {a.q}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <p className={s.sr} aria-live="polite">
        {told && pick >= 0 ? ASKED[pick].a : ""}
      </p>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
