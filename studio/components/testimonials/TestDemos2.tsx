"use client";

/* eslint-disable @next/next/no-img-element -- demo pictures, sized by their boxes */

import { useEffect, useRef } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { scrollToEased } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { clamp, m, smooth, useReset, useScroll } from "./shared";
import s from "./test2.module.css";

/* ================================================================== */
/* 4. Postcards on the line                                            */
/* Guests' reviews as risograph postcards (made with ElevenLabs) pegged */
/* to a washing line. Scrolling pulls the line along: the cards swing  */
/* on their pegs with the speed you scroll at, and the one that reaches */
/* the middle turns over to show what the guest wrote on the back.     */
/* ================================================================== */

const CARDS = [
  {
    img: "pc-cove",
    text: "Woke up to the sound of the sea every morning. Rosa's directions to the hidden cove were better than any guidebook.",
    name: "Ellie & Sam",
    from: "Bristol",
    date: "June",
  },
  {
    img: "pc-breakfast",
    text: "Breakfast on the terrace was the best part of every day. Bread still warm, figs from the garden. We'll be back.",
    name: "The Novak family",
    from: "Prague",
    date: "August",
  },
  {
    img: "pc-lighthouse",
    text: "We walked out to the lighthouse for sunset on our last night. Simple rooms, kind people, a view we keep thinking about.",
    name: "Javier",
    from: "Madrid",
    date: "September",
  },
  {
    img: "pc-room",
    text: "Window open, curtains blowing, the sound of the waves. I slept better here than I have all year.",
    name: "Margaret",
    from: "Edinburgh",
    date: "October",
  },
];

export function PostcardsDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const stop = useRef<() => void>(() => {});
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const { p, w: W, h: H } = useScroll(scRef);
  useReset(playKey, scRef, stop);

  // Each card is a little pendulum. Scroll speed pushes it, then it settles.
  useEffect(() => {
    const sc = scRef.current;
    if (!sc) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const ang = CARDS.map(() => 0);
    const vel = CARDS.map(() => 0);
    let last = sc.scrollTop;
    let lastT = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - lastT) / 1000);
      lastT = now;
      const dy = sc.scrollTop - last;
      last = sc.scrollTop;
      for (let i = 0; i < CARDS.length; i++) {
        const push = dy * (0.9 + (i % 2) * 0.35);
        vel[i] += (-60 * ang[i] - 5.5 * vel[i]) * dt + push * 0.9;
        ang[i] += vel[i] * dt;
        ang[i] = Math.max(-16, Math.min(16, ang[i]));
        const el = cardRefs.current[i];
        if (el) el.style.setProperty("--swing", `${ang[i].toFixed(2)}deg`);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scRef.current;
    if (!sc) return;
    await g.wait(1200);
    await g.move([0.5, 0.62], 700);
    const max = sc.scrollHeight - sc.clientHeight;
    for (let i = 1; i < CARDS.length; i++) {
      stop.current = scrollToEased(sc, (max * i) / (CARDS.length - 1), 1800);
      await g.wait(3300);
    }
  });

  // The line is pulled along so that each card passes the middle in turn.
    // As big as fits between the line and the button underneath.
  const cardW = Math.min(W * (W < 700 ? 0.78 : 0.44), W < 700 ? 9999 : H * 0.72, 640);
  // On a phone the next card peeks in at the side, so it still reads as a line.
  const step = cardW * (W < 700 ? 1.04 : 1.1);
  const first = W / 2 - cardW / 2;
  const shift = -p * step * (CARDS.length - 1);
  const center = W / 2;

  return (
    <div ref={frameRef} className={cx(t.frame, s.pc)}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <div className={s.pcTrack}>
          <div className={s.pcStage}>
            <header className={s.pcHead}>
              <b>Casa Mareira</b>
              <span>Guesthouse on the Costa da Morte</span>
            </header>
            <h3 className={s.pcTitle}>Letters from our guests</h3>
            <p className={s.pcIntro}>Rosa has run Casa Mareira since 2009. These came back to her in the post.</p>

            <svg className={s.pcLine} viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
              <path d="M-2 2 Q 50 9 102 2" />
            </svg>

            <div className={s.pcRow} style={{ transform: `translateX(${shift}px)` }}>
              {CARDS.map((c, i) => {
                const left = first + i * step;
                const mid = left + shift + cardW / 2;
                const flipped = Math.abs(mid - center) < cardW * 0.35;
                // Follow the sag of the line.
                const nx = clamp((left + shift + cardW / 2) / Math.max(1, W));
                const sag = 4 * nx * (1 - nx);
                return (
                  <div
                    key={c.img}
                    ref={(el) => {
                      cardRefs.current[i] = el;
                    }}
                    className={cx(s.pcCard, flipped && s.flip)}
                    style={{
                      left,
                      width: cardW,
                      top: `calc(var(--line-y) + ${sag * 7}cqh)`,
                      ["--tilt" as string]: `${i % 2 ? 2.5 : -2}deg`,
                    }}
                  >
                    <span className={s.peg} aria-hidden="true" />
                    <div className={s.pcInner}>
                      <div className={s.pcFront}>
                        <img src={m(c.img)} alt="" />
                      </div>
                      <div className={s.pcBack} aria-hidden={!flipped}>
                        <p className={s.pcText}>{c.text}</p>
                        <p className={s.pcSign}>
                          {c.name}, {c.from}
                        </p>
                        <span className={s.pcStamp}>
                          <img src={m(c.img)} alt="" />
                        </span>
                        <span className={s.pcMark}>
                          Casa Mareira
                          <br />
                          {c.date}
                        </span>
                        <span className={s.pcLines} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <a className={s.pcCta}>Book a room by the sea</a>
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ================================================================== */
/* 5. Before and after, in their words                                 */
/* A garden as it was and as it is now (made with ElevenLabs: the after */
/* first, then the same photo edited back to how it started). Scrolling */
/* wipes from before to after, and the customer's words light up in   */
/* step with it, so you read the review as the work appears.          */
/* ================================================================== */

const JOBS = [
  {
    before: "ba-garden-before",
    after: "ba-garden-after",
    text: "We'd given up on the back garden. Six weeks later it's where we have breakfast, and the neighbours keep asking who did it.",
    name: "Carmen and Luis",
    job: "Back garden · six weeks",
    did: "Cleared, levelled, a stone path, new borders and two raised beds",
    focus: "42% 50%",
  },
  {
    before: "ba-yard-before",
    after: "ba-yard-after",
    text: "They saved the old granary, laid the stone by hand and left the place cleaner than they found it every single day.",
    name: "Xosé Rivas",
    job: "Farmhouse courtyard · ten weeks",
    did: "Granite setts laid by hand, the granary restored, new oak gates",
    focus: "34% 50%",
  },
];

export function BeforeAfterDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const stop = useRef<() => void>(() => {});
  const { p } = useScroll(scRef);
  useReset(playKey, scRef, stop);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scRef.current;
    if (!sc) return;
    await g.wait(1200);
    await g.move([0.5, 0.55], 700);
    const max = sc.scrollHeight - sc.clientHeight;
    stop.current = scrollToEased(sc, max * 0.5, 4200);
    await g.wait(5000);
    stop.current = scrollToEased(sc, max, 4200);
    await g.wait(5200);
  });

  const f = p * JOBS.length;
  const at = Math.min(JOBS.length - 1, Math.floor(f));

  // Dragging the handle moves the page to the matching point, so the wipe and
  // the words stay in step whether you scroll or drag.
  const dragTo = (i: number, e: React.PointerEvent<HTMLElement>) => {
    const sc = scRef.current;
    const box = e.currentTarget.parentElement?.getBoundingClientRect();
    if (!sc || !box) return;
    const want = clamp((e.clientX - box.left) / box.width);
    let lo = 0;
    let hi = 1;
    for (let k = 0; k < 20; k++) {
      const mid = (lo + hi) / 2;
      if (smooth(mid) < want) lo = mid;
      else hi = mid;
    }
    const u = 0.08 + 0.7 * lo;
    stop.current();
    sc.scrollTop = ((i + u) / JOBS.length) * (sc.scrollHeight - sc.clientHeight);
  };

  return (
    <div ref={frameRef} className={cx(t.frame, s.ba)}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <div className={s.baTrack}>
          <div className={s.baStage}>
            {JOBS.map((j, i) => {
              const u = f - i;
              // The next job rises over the last one.
              const rise = i === 0 ? 0 : smooth((u + 0.12) / 0.2);
              if (i > 0 && rise <= 0) return null;
              const wipe = smooth((u - 0.08) / 0.7);
              const words = j.text.split(" ");
              return (
                <section
                  key={j.name}
                  className={s.baJob}
                  style={i > 0 ? { clipPath: `inset(${(1 - rise) * 100}% 0 0 0)` } : undefined}
                  aria-hidden={i !== at || undefined}
                >
                  <img className={s.baImg} style={{ objectPosition: j.focus }} src={m(j.after)} alt={i === at ? `${j.job}, after` : ""} />
                  <div className={s.baBefore} style={{ clipPath: `inset(0 0 0 ${wipe * 100}%)` }}>
                    <img className={s.baImg} style={{ objectPosition: j.focus }} src={m(j.before)} alt={i === at ? `${j.job}, before` : ""} />
                  </div>
                  <span
                    className={s.baHandle}
                    style={{ left: `${wipe * 100}%` }}
                    aria-hidden="true"
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      dragTo(i, e);
                    }}
                    onPointerMove={(e) => {
                      if (e.currentTarget.hasPointerCapture(e.pointerId)) dragTo(i, e);
                    }}
                  >
                    <i />
                  </span>
                  <span className={s.baTag} style={{ left: 16, opacity: wipe > 0.12 ? 1 : 0 }}>
                    After
                  </span>
                  <span className={s.baTag} style={{ right: 16, opacity: wipe < 0.88 ? 1 : 0 }}>
                    Before
                  </span>
                  <figure className={s.baQuote}>
                    <blockquote>
                      {words.map((wd, k) => (
                        <span key={k} className={cx(wipe * 1.08 > (k + 1) / words.length && s.lit)}>
                          {wd}{" "}
                        </span>
                      ))}
                    </blockquote>
                    <figcaption>
                      <b>{j.name}</b>
                      <span>{j.job}</span>
                    </figcaption>
                    <p className={s.baDid}>{j.did}</p>
                  </figure>
                </section>
              );
            })}
            <header className={s.baHead}>
              <b>Pedra &amp; Horta</b>
              <span>Gardens and stonework</span>
              <a className={s.baCta}>Ask for a garden visit</a>
            </header>
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
