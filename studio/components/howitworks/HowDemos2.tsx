"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { scrollToEased } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { clamp, easeOut, m, stepTop, useScrollP } from "./shared";
import s from "./how.module.css";

function useReset(playKey: number, scRef: React.RefObject<HTMLDivElement | null>, stop: React.RefObject<() => void>) {
  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      stop.current();
      const sc = scRef.current;
      if (sc) {
        sc.scrollTop = 0;
        sc.dispatchEvent(new Event("scroll"));
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey, scRef, stop]);
  useEffect(() => () => stop.current(), [stop]);
}

// Where a paragraph counts as being read: lower down on a phone, where the
// photo sits on top.
const readAt = (sc: HTMLElement) => (sc.clientWidth < sc.clientHeight ? 0.74 : 0.45);

/* ------------------------------------------------------------------ */
/* H4. Sticky list. A photographer explains a shoot in five short      */
/* paragraphs. Scroll through them and the photo on the right changes  */
/* to match, while the numbers down the side show which one you're     */
/* reading, with a line that fills as you go.                          */
/* ------------------------------------------------------------------ */

const STICKY = [
  { title: "A call first", text: "Twenty minutes on the phone. Who's in the photos, what they're for, and which times of day you can do. No forms.", img: m("ph-lisbon-tower"), cap: "Lisbon, 7:40 in the morning" },
  { title: "Where we'll shoot", text: "I'll send three places that suit the light at your time, with a photo of each, so you can picture yourself there.", img: m("ph-boardwalk"), cap: "A boardwalk on the coast" },
  { title: "The day itself", text: "An hour, walking more than posing. I'll tell you what to do with your hands, because nobody knows.", img: m("ph-madrid"), cap: "Madrid rooftops" },
  { title: "The edit", text: "I pick the best forty and colour them by hand. You'll see a few the next evening, so you're not waiting blind.", img: m("ph-sofia-sun"), cap: "Sofia, late afternoon" },
  { title: "Your gallery", text: "A private link within two weeks. Download the full size, order prints, and share it with whoever you like.", img: m("ph-copenhagen-palace"), cap: "Copenhagen" },
];

export function StickyListDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const paraRefs = useRef<(HTMLElement | null)[]>([]);
  const stop = useRef<() => void>(() => {});
  const p = useScrollP(scRef);
  const [active, setActive] = useState(0);
  useReset(playKey, scRef, stop);

  // The paragraph whose middle is nearest the reading line wins.
  useEffect(() => {
    const sc = scRef.current;
    if (!sc) return;
    const on = () => {
      const line = sc.scrollTop + sc.clientHeight * readAt(sc);
      let best = 0;
      let dist = Infinity;
      paraRefs.current.forEach((el, i) => {
        if (!el) return;
        const d = Math.abs(el.offsetTop + el.offsetHeight / 2 - line);
        if (d < dist) {
          dist = d;
          best = i;
        }
      });
      setActive(best);
    };
    sc.addEventListener("scroll", on, { passive: true });
    return () => sc.removeEventListener("scroll", on);
  }, []);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scRef.current;
    if (!sc) return;
    await g.wait(1000);
    await g.move([0.3, 0.55], 800);
    for (let i = 1; i < STICKY.length; i++) {
      const el = paraRefs.current[i];
      if (!el) continue;
      stop.current = scrollToEased(sc, el.offsetTop + el.offsetHeight / 2 - sc.clientHeight * readAt(sc), 1200);
      await g.wait(1900);
    }
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.sl)}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <header className={cx(s.bar, s.slBar)}>
          <b>Lume</b>
          <nav>
            <a>Portfolio</a>
            <a>Prices</a>
            <a>Book</a>
          </nav>
        </header>
        <div className={s.slGrid}>
          <nav className={s.slRail} aria-label="Steps">
            <span className={s.slLine} aria-hidden="true">
              <i style={{ transform: `scaleY(${p.toFixed(3)})` }} />
            </span>
            {STICKY.map((st, i) => (
              <button
                key={st.title}
                type="button"
                className={cx(i === active && s.on, i < active && s.past)}
                aria-current={i === active ? "step" : undefined}
                onClick={() => {
                  const el = paraRefs.current[i];
                  const sc = scRef.current;
                  if (el && sc) {
                    stop.current();
                    stop.current = scrollToEased(sc, el.offsetTop + el.offsetHeight / 2 - sc.clientHeight * readAt(sc), 700);
                  }
                }}
              >
                {i + 1}
              </button>
            ))}
          </nav>
          <div className={s.slText}>
            <header>
              <h3>How a shoot works</h3>
            </header>
            {STICKY.map((st, i) => (
              <section
                key={st.title}
                ref={(el) => {
                  paraRefs.current[i] = el;
                }}
                className={cx(s.slPara, i === active && s.on)}
              >
                <h4>{st.title}</h4>
                <p>{st.text}</p>
              </section>
            ))}
            <a className={s.slCta}>Check my dates →</a>
          </div>
          <figure className={s.slPhoto}>
            {STICKY.map((st, i) => (
              <img key={st.title} src={st.img} alt="" className={cx(i === active && s.on)} />
            ))}
            <span className={s.slTicks} aria-hidden="true">
              {STICKY.map((st, i) => (
                <i key={st.title} className={cx(i <= active && s.on)} />
              ))}
            </span>
            <figcaption key={active}>{STICKY[active].cap}</figcaption>
          </figure>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* H5. Tilted cards. A guesthouse stay as a row of cards. Scroll down  */
/* and the row moves sideways; each card swings and tilts as it comes  */
/* in, settles straight in the middle, then leans away as it leaves.   */
/* ------------------------------------------------------------------ */

const TILTS = [
  { title: "Book direct", text: "Best price here, and you can change dates for free up to a week before.", img: m("cafe-house-a") },
  { title: "Your door code", text: "It arrives by text the morning you travel. No keys, no waiting for anyone.", img: m("cafe-house-b") },
  { title: "Arrive after four", text: "Your room's ready, the kettle's full and the heating's on if it's cold.", img: m("ph-field") },
  { title: "Breakfast till eleven", text: "Bread from the village bakery, eggs from next door, coffee as strong as you like.", img: m("cafe-bakery") },
  { title: "Out to the coast", text: "Twenty minutes to the beach. We'll lend you towels and tell you where to park.", img: m("ph-boardwalk") },
  { title: "Leave a note", text: "Check out by eleven and write in the book on the way out. Everyone does.", img: m("trip-galicia") },
];

export function TiltCardsDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const stop = useRef<() => void>(() => {});
  const p = useScrollP(scRef);
  useReset(playKey, scRef, stop);
  const N = TILTS.length;
  // The row slides so card f is centred; spacing lives in the CSS.
  const f = p * (N - 1);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scRef.current;
    if (!sc) return;
    await g.wait(1000);
    await g.move([0.5, 0.6], 800);
    for (let i = 1; i < N; i++) {
      stop.current = scrollToEased(sc, ((sc.scrollHeight - sc.clientHeight) * i) / (N - 1), 1100);
      await g.wait(1600);
    }
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.tc)}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <div style={{ height: `${100 + (N - 1) * 40}cqh` }}>
          <div className={s.tcStage}>
            <header className={s.bar}>
              <b>Casa da Fonte</b>
              <nav>
                <a>Rooms</a>
                <a>Book direct</a>
              </nav>
            </header>
            <h3 className={s.tcHead}>Your stay, start to finish</h3>
            <div className={s.tcRow}>
              {TILTS.map((c, i) => {
                const d = i - f; // cards from the middle
                const ad = Math.abs(d);
                const settle = easeOut(clamp(1 - ad));
                const rot = d * 9 + (d > 0 ? Math.min(d, 1.5) * 8 : 0) * (1 - settle);
                return (
                  <article
                    key={c.title}
                    className={cx(s.tcCard, ad < 0.5 && s.on)}
                    style={{
                      ["--d" as string]: d.toFixed(3),
                      transform: `translateY(${ad * ad * 4 + (1 - settle) * 3}cqh) rotate(${rot}deg) scale(${0.86 + settle * 0.14})`,
                      zIndex: 10 - Math.round(ad),
                    }}
                  >
                    <span className={s.tcNum}>{i + 1}</span>
                    <img src={c.img} alt="" />
                    <h4>{c.title}</h4>
                    <p>{c.text}</p>
                  </article>
                );
              })}
            </div>
            <div className={s.tcDots} aria-hidden="true">
              {TILTS.map((c, i) => (
                <i key={c.title} className={cx(Math.round(f) === i && s.on)} />
              ))}
            </div>
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* H6. Every message you'll get. Instead of describing the process, a  */
/* window cleaner shows it: the actual texts a customer receives, from */
/* booking to paying, arriving on a phone as you scroll. The van moves */
/* on the map, the before-and-after wipes across, and the steps beside */
/* the phone keep count. It answers "what happens next?" with proof.   */
/* ------------------------------------------------------------------ */

const MSG_STEPS = ["You book", "The night before", "On the way", "All done", "You pay"];

export function MessagesDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const stop = useRef<() => void>(() => {});
  const p = useScrollP(scRef);
  useReset(playKey, scRef, stop);
  const N = MSG_STEPS.length;
  const tt = p * N; // 0..5
  const step = Math.min(N - 1, Math.floor(tt));
  const local = tt - step; // progress inside this step

  // Each step: the business types, then its message lands.
  const seen = (k: number, at = 0.3) => tt >= k + at;
  const typing = local > 0.05 && local < 0.3 && step < N;
  const eta = Math.max(1, Math.round(12 - clamp((tt - 2.3) / 0.6) * 10));
  const wipe = clamp((tt - 3.35) / 0.5);
  const paid = tt > 4.75;

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scRef.current;
    if (!sc) return;
    await g.wait(900);
    await g.move([0.28, 0.55], 800);
    for (let i = 1; i <= N; i++) {
      stop.current = scrollToEased(sc, Math.min(sc.scrollHeight, stepTop(sc, i - 0.5 + 0.35, N)), 1300);
      await g.wait(2000);
    }
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.ms)}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <div style={{ height: `${100 + N * 50}cqh` }}>
          <div className={s.msStage}>
            <header className={s.bar}>
              <b>Brightside</b>
              <nav>
                <a>Prices</a>
                <a>Get a quote</a>
              </nav>
            </header>
            <section className={s.msSide}>
              <h3>Here&apos;s every message you&apos;ll get.</h3>
              <ol>
                {MSG_STEPS.map((x, i) => (
                  <li key={x} className={cx(i === step && s.on, i < step && s.past)}>
                    <i aria-hidden="true">
                      {i < step ? (
                        <svg viewBox="0 0 16 16">
                          <path d="M3.5 8.5l3 3 6-7" />
                        </svg>
                      ) : (
                        i + 1
                      )}
                    </i>
                    {x}
                  </li>
                ))}
              </ol>
              <p>Front and back from €35. Nothing to chase: we tell you before we come and when we&apos;ve gone.</p>
            </section>

            <div className={s.msPhone} aria-label="Messages from Brightside Windows">
              <header>
                <i aria-hidden="true">B</i>
                <span>
                  <b>Brightside</b>
                  <small>Window cleaning</small>
                </span>
              </header>
              <div className={s.msThread}>
                <div className={s.msInner}>
                  <p className={cx(s.msMe, s.in)}>Hi, can you do the front and back on Friday?</p>
                  {seen(0) && <p className={s.msThem}>Booked ✓ Friday, 9 to 11. €35, and you pay once it&apos;s done.</p>}
                  {seen(1) && <p className={s.msThem}>Reminder: we&apos;re with you tomorrow, 9 to 11. Can you leave the side gate open? Reply YES.</p>}
                  {seen(1, 0.6) && <p className={s.msMe}>YES</p>}
                  {seen(2) && (
                    <div className={s.msThem}>
                      Leaving the last job now.
                      <span className={s.msMap} aria-label={`About ${eta} minutes away`}>
                        <i className={s.msRoad} />
                        <i className={s.msVan} style={{ left: `${8 + clamp((tt - 2.3) / 0.6) * 72}%` }} />
                        <i className={s.msHome} />
                        <b>{eta} min away</b>
                      </span>
                    </div>
                  )}
                  {seen(3) && (
                    <div className={s.msThem}>
                      All done. Here&apos;s the back window:
                      <span className={s.msPhoto}>
                        <img src={m("clearline-dirty")} alt="Before" />
                        <img src={m("clearline-view")} alt="After" style={{ clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)` }} />
                        <i style={{ left: `${wipe * 100}%` }} aria-hidden="true" />
                      </span>
                    </div>
                  )}
                  {seen(4) && (
                    <div className={cx(s.msThem, s.msBill)}>
                      <span>
                        <small>Front and back</small>
                        <b>€35</b>
                      </span>
                      <button type="button" className={cx(paid && s.on)}>
                        {paid ? "Paid ✓ Thank you" : "Pay by card"}
                      </button>
                    </div>
                  )}
                  {paid && <p className={s.msThem}>See you in eight weeks. We&apos;ll text the day before, like this time.</p>}
                  {typing && (
                    <p className={s.msTyping} aria-label="Typing">
                      <i />
                      <i />
                      <i />
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
