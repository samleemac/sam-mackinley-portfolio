"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { process as studio } from "@/content";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { scrollToEased } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { clamp, easeOut, m, stepTop, useScrollP, w } from "./shared";
import s from "./how.module.css";

/* ------------------------------------------------------------------ */
/* H1. The dial. A kayak trip from booking to photos, told round a     */
/* clock face. The hand ticks on to each stop with a little overshoot, */
/* the photo in the middle changes, and the words beside it follow.    */
/* Click a stop, press Next, drag the hand round, or use the arrow     */
/* keys. It only ever goes forwards, like a clock.                     */
/* ------------------------------------------------------------------ */

const DIAL = [
  {
    title: "Pick a morning",
    text: "Trips leave when the tide is right. Choose a date and you'll see which mornings work.",
    when: "Any time",
    img: m("trip-galicia"),
  },
  {
    title: "Get the kit list",
    text: "One short email: what to wear, what we bring, and where to park the car.",
    when: "The day you book",
    img: m("ph-dunes"),
  },
  {
    title: "Meet at the slipway",
    text: "Ten minutes of safety talk on the sand, then you're in the boats.",
    when: "9:30",
    img: m("ph-boardwalk"),
  },
  {
    title: "Paddle the ría",
    text: "Two hours along the cliffs, with a stop in a cove you can't reach on foot.",
    when: "9:45",
    img: m("trip-kayak"),
  },
  {
    title: "Lunch on the beach",
    text: "Empanada and fruit from the bakery in the village. It's on us.",
    when: "12:00",
    img: m("cafe-bakery"),
  },
  {
    title: "Photos by Sunday",
    text: "Your guide shoots the whole morning. Everyone gets the photos the same week.",
    when: "That week",
    img: m("trip-hero"),
  },
];

export function DialDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const dialRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const stopRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [at, setAt] = useState(0);
  const [turn, setTurn] = useState(0); // the hand's total angle, so it always goes round
  const drag = useRef(false);
  const N = DIAL.length;
  const STEP = 360 / N;

  const atRef = useRef(0);
  const go = (j: number, forwards = true) => {
    const i = atRef.current;
    const k = ((j % N) + N) % N;
    let d = ((k - i + N) % N) * STEP;
    // Dragging takes the nearest way round; everything else goes forwards.
    if (!forwards && d > 180) d -= 360;
    atRef.current = k;
    setAt(k);
    setTurn((tn) => tn + d);
  };

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      atRef.current = 0;
      setAt(0);
      setTurn(0);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  // Full size: the wheel and the arrow keys move the hand too.
  useEffect(() => {
    const f = frameRef.current;
    if (!f || !full) return;
    let acc = 0;
    let lock = 0;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (performance.now() < lock) return;
      acc += e.deltaY;
      if (Math.abs(acc) > 60) {
        if (acc > 0) go(atRef.current + 1);
        acc = 0;
        lock = performance.now() + 650;
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown")
        go(atRef.current + 1);
    };
    f.addEventListener("wheel", onWheel, { passive: false });
    f.addEventListener("keydown", onKey);
    return () => {
      f.removeEventListener("wheel", onWheel);
      f.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [full]);

  const angleAt = (e: React.PointerEvent) => {
    const f = frameRef.current;
    const d = dialRef.current;
    if (!f || !d) return null;
    const p = localPoint(f, e.clientX, e.clientY);
    const r = d.getBoundingClientRect();
    const c = localPoint(f, r.left + r.width / 2, r.top + r.height / 2);
    const a = (Math.atan2(p.x - c.x, -(p.y - c.y)) * 180) / Math.PI;
    return (a + 360) % 360;
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    if (e.isTrusted && e.buttons === 0) {
      drag.current = false;
      return;
    }
    const a = angleAt(e);
    if (a === null) return;
    const j = Math.round(a / STEP) % N;
    if (j !== at) go(j, false);
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1200);
    for (let k = 0; k < 3; k++) {
      await g.move(nextRef.current, 700);
      await g.click();
      await g.wait(1500);
    }
    await g.move(stopRefs.current[5], 900);
    await g.click();
    await g.wait(1700);
    await g.move(stopRefs.current[1], 900);
    await g.click();
    await g.wait(1600);
  });

  const cur = DIAL[at];
  return (
    <div ref={frameRef} className={cx(t.frame, s.dlFrame)} tabIndex={-1}>
      <div className={s.dl}>
        <header className={s.bar}>
          <b>Ría Trips</b>
          <nav>
            <a>Trips</a>
            <a>Prices</a>
            <a>Book</a>
          </nav>
        </header>
        <div
          ref={dialRef}
          className={s.dlDial}
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest("button")) return;
            drag.current = true;
            onMove(e);
          }}
          onPointerMove={onMove}
          onPointerUp={() => (drag.current = false)}
          onPointerLeave={() => (drag.current = false)}
        >
          <svg viewBox="0 0 200 200" aria-hidden="true">
            <circle cx="100" cy="100" r="96" className={s.dlFace} />
            {Array.from({ length: 60 }, (_, i) => (
              <line
                key={i}
                x1="100"
                y1={i % 10 === 0 ? 8 : 10}
                x2="100"
                y2={i % 10 === 0 ? 17 : 13}
                transform={`rotate(${i * 6} 100 100)`}
                className={i % 10 === 0 ? s.dlTickBig : s.dlTick}
              />
            ))}
            <circle cx="100" cy="100" r="80" className={s.dlTrack} />
            <circle
              cx="100"
              cy="100"
              r="80"
              className={s.dlDone}
              pathLength={N}
              strokeDasharray={`${at === 0 ? 0.001 : at} ${N}`}
              transform="rotate(-90 100 100)"
            />
          </svg>
          <div className={s.dlPhoto}>
            {DIAL.map((d, i) => (
              <img
                key={d.title}
                src={d.img}
                alt=""
                className={cx(i === at && s.on)}
              />
            ))}
          </div>
          <span
            className={s.dlHand}
            style={{ transform: `rotate(${turn}deg)` }}
            aria-hidden="true"
          >
            <i />
          </span>
          {DIAL.map((d, i) => {
            const a = ((i * STEP - 90) * Math.PI) / 180;
            return (
              <button
                key={d.title}
                ref={(el) => {
                  stopRefs.current[i] = el;
                }}
                type="button"
                className={cx(s.dlStop, i === at && s.on, i < at && s.past)}
                style={{
                  left: `${50 + Math.cos(a) * 40}%`,
                  top: `${50 + Math.sin(a) * 40}%`,
                }}
                aria-label={`Stop ${i + 1}: ${d.title}`}
                aria-current={i === at ? "step" : undefined}
                onClick={() => go(i)}
              >
                {i + 1}
              </button>
            );
          })}
        </div>

        <section className={s.dlText} aria-live="polite">
          <h3 key={`h${at}`}>{cur.title}</h3>
          <p key={`p${at}`} className={s.dlBody}>
            {cur.text}
          </p>
          <p className={s.dlWhen}>
            <span>{cur.when}</span> Step {at + 1} of {N}
          </p>
          <div className={s.dlBtns}>
            {at < N - 1 ? (
              <button
                ref={nextRef}
                type="button"
                className={s.dlNext}
                onClick={() => go(at + 1)}
              >
                Next stop →
              </button>
            ) : (
              <button
                ref={nextRef}
                type="button"
                className={s.dlNext}
                onClick={() => go(0)}
              >
                Book a morning · €45
              </button>
            )}
            <span>Drag the hand, or tap a number</span>
          </div>
        </section>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* H2. The pile. Sam's own process, a card per stage. Scroll and each  */
/* card drops onto the pile in its own colour with a screenshot of     */
/* real work from that stage, so by the end you're holding the whole   */
/* project. The cards underneath stay visible at the edges.            */
/* ------------------------------------------------------------------ */

const PILE = [
  ...studio.stages.map((st, i) => ({
    title: st.title,
    line: st.sam,
    get: st.get,
    when: ["Week 1", "Weeks 1 to 2", "Weeks 2 to 3", "Week 4"][i],
    color: ["#e4d3c2", "#cfdadc", "#e3d0d3", "#d6d6bc"][i],
    img: [
      w("routes2change-inner.jpg"),
      w("wrangle.jpg"),
      w("ostara-inner.jpg"),
      w("ellevie.jpg"),
    ][i],
  })),
  {
    title: "Grow",
    line: "On Partner, 10 to 25 hours a month keep it growing.",
    get: "New pages, fixes and search work, without a new quote each time.",
    when: "Every month",
    color: "#f2ece4",
    img: w("yoyogi.jpg"),
  },
];
const TILT = [-3.5, 2.5, -1.5, 3, -2];

export function PileDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const stop = useRef<() => void>(() => {});
  const p = useScrollP(scRef);
  const N = PILE.length;
  const tt = p * N;
  const active = Math.min(N - 1, Math.floor(clamp(tt, 0, N - 0.001)));

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      stop.current();
      if (scRef.current) {
        scRef.current.scrollTop = 0;
        scRef.current.dispatchEvent(new Event("scroll"));
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);
  useEffect(() => () => stop.current(), []);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scRef.current;
    if (!sc) return;
    await g.wait(1000);
    await g.move([0.7, 0.55], 800);
    for (let i = 1; i < N; i++) {
      stop.current = scrollToEased(sc, stepTop(sc, i, N), 1100);
      await g.wait(1800);
    }
    stop.current = scrollToEased(sc, sc.scrollHeight, 900);
    await g.wait(1600);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.pl)}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <div className={s.plTrack} style={{ height: `${100 + N * 55}cqh` }}>
          <div className={s.plStage}>
            <header className={s.bar}>
              <b>Sam MacKinley</b>
              <nav>
                <a>Work</a>
                <a>Process</a>
                <a>Prices</a>
              </nav>
            </header>
            <div className={s.plSide}>
              <h3>How your site gets made</h3>
              <ol>
                {PILE.map((c, i) => (
                  <li
                    key={c.title}
                    className={cx(i === active && s.on, i < active && s.past)}
                    style={{ ["--c" as string]: c.color }}
                  >
                    <i aria-hidden="true" />
                    <b>{c.title}</b>
                    <span>{c.when}</span>
                  </li>
                ))}
              </ol>
              <p>Scroll, and each stage lands on the pile.</p>
            </div>
            <div className={s.plPile}>
              {PILE.map((c, i) => {
                const e = easeOut(clamp((tt - i) * 2.5 + 1));
                const buried = clamp(tt - i - 0.6, 0, 4);
                return (
                  <article
                    key={c.title}
                    className={s.plCard}
                    style={{
                      background: c.color,
                      zIndex: i + 1,
                      opacity: e > 0.01 ? 1 : 0,
                      transform: `translate(${i * 0.9 - buried * 0.5}cqw, ${(1 - e) * 110 - i * 1.8 - buried * 1.2}cqh) rotate(${TILT[i] * (0.4 + 0.6 * e) + (1 - e) * 14}deg) scale(${1 - buried * 0.025})`,
                      filter: `brightness(${1 - buried * 0.05})`,
                    }}
                  >
                    <header>
                      <b>{c.title}</b>
                      <span>{c.when}</span>
                    </header>
                    <img src={c.img} alt="" />
                    <p>{c.line}</p>
                    <p className={s.plGet}>
                      <em>You get</em> {c.get}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* H3. Spotlight. A groundworks job in five steps on a dark stage.     */
/* Only the step you're on is lit; the ones you've passed fade right   */
/* out and the next one waits in the dark. The photo beside it is lit  */
/* by the same light.                                                  */
/* ------------------------------------------------------------------ */

const SPOT = [
  {
    title: "We come and look",
    text: "A free visit. We measure, take photos and ask about drains, access and the neighbours.",
    img: m("dig-mini"),
  },
  {
    title: "You get one price",
    text: "In writing, within two days. If it changes, it's because you asked for something different.",
    img: null,
  },
  {
    title: "Dig day",
    text: "The digger arrives at eight. We'll have told the neighbours the week before.",
    img: m("dig-trench"),
  },
  {
    title: "We leave it tidy",
    text: "Spoil gone, paths swept and lawn edges cut back. You'd hardly know we'd been.",
    img: m("ph-field"),
  },
  {
    title: "A call a month on",
    text: "To check everything has settled. If it hasn't, we come back.",
    img: null,
  },
];

export function SpotlightDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const stop = useRef<() => void>(() => {});
  const p = useScrollP(scRef);
  const N = SPOT.length;
  const af = p * (N - 1);
  const active = Math.round(af);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      stop.current();
      if (scRef.current) {
        scRef.current.scrollTop = 0;
        scRef.current.dispatchEvent(new Event("scroll"));
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);
  useEffect(() => () => stop.current(), []);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scRef.current;
    if (!sc) return;
    await g.wait(1200);
    await g.move([0.3, 0.5], 800);
    for (let i = 1; i < N; i++) {
      stop.current = scrollToEased(
        sc,
        ((sc.scrollHeight - sc.clientHeight) * i) / (N - 1),
        1300,
      );
      await g.wait(2000);
    }
  });

  const cur = SPOT[active];
  return (
    <div ref={frameRef} className={cx(t.frame, s.sp)}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <div style={{ height: `${100 + (N - 1) * 45}cqh` }}>
          <div className={s.spStage}>
            <header className={s.bar}>
              <b>Terra Groundworks</b>
              <nav>
                <a>Services</a>
                <a>Book a site visit</a>
              </nav>
            </header>
            <ol
              className={s.spList}
              style={{ ["--af" as string]: af.toFixed(3) }}
            >
              {SPOT.map((st, i) => {
                const d = i - af;
                const lit = clamp(1 - Math.abs(d) * 1.4);
                const op = d < 0 ? clamp(1 + d * 2.4) : 0.16 + lit * 0.84;
                return (
                  <li
                    key={st.title}
                    style={{
                      opacity: op,
                      transform: `scale(${0.86 + lit * 0.14})`,
                      filter: `blur(${(1 - lit) * 1.2}px)`,
                    }}
                    aria-current={i === active ? "step" : undefined}
                  >
                    <span>{i + 1}</span>
                    <b>{st.title}</b>
                    <p style={{ opacity: lit }}>{st.text}</p>
                  </li>
                );
              })}
            </ol>
            <figure className={s.spPhoto}>
              {SPOT.map((st, i) =>
                st.img ? (
                  <img
                    key={st.title}
                    src={st.img}
                    alt=""
                    className={cx(i === active && s.on)}
                  />
                ) : (
                  <div
                    key={st.title}
                    className={cx(s.spCard, i === active && s.on)}
                  >
                    {i === 1 ? (
                      <>
                        <small>Quote · garden drainage</small>
                        <b>€2,480</b>
                        <span>
                          Fixed. Includes skip, gravel and making good.
                        </span>
                      </>
                    ) : (
                      <>
                        <small>A call from Terra</small>
                        <b>“Just checking it’s all settled”</b>
                        <span>One month after the job</span>
                      </>
                    )}
                  </div>
                ),
              )}
              <figcaption>{cur.title}</figcaption>
            </figure>
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
