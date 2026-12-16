"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { process as studio } from "@/content";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { scrollToEased } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { clamp, m, useScrollP, w } from "./shared";
import s from "./how2.module.css";

/** Puts the scroller back at the top when the demo replays. */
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

/* ------------------------------------------------------------------ */
/* H1. The dial. The section starts as a dark panel inside the page,   */
/* opens out to fill the screen and pins. The whole trip sits inside   */
/* one big dial: as you scroll, a line fills round it and each step    */
/* comes up in the middle, the last one leaving as the next arrives.   */
/* ------------------------------------------------------------------ */

const DIAL = [
  { title: "Pick a morning", text: "Trips leave when the tide is right. Choose a date and you'll see which mornings work." },
  { title: "Get the kit list", text: "One short email: what to wear, what we bring and where to park." },
  { title: "Meet at the slipway", text: "Ten minutes of safety talk on the sand at 9:30, then into the boats." },
  { title: "Paddle the ría", text: "Two hours along the cliffs, with a stop in a cove you can't reach on foot." },
  { title: "Lunch on the beach", text: "Empanada and fruit from the bakery in the village. It's on us." },
  { title: "Photos by Sunday", text: "Your guide shoots the whole morning, and everyone gets the photos that week." },
];

export function DialDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const stop = useRef<() => void>(() => {});
  const p = useScrollP(scRef);
  useReset(playKey, scRef, stop);
  const N = DIAL.length;
  // The first part of the scroll opens the panel out; the rest turns the dial.
  const OPEN = 0.12;
  const open = clamp(p / OPEN);
  const q = clamp((p - OPEN) / (1 - OPEN));
  const at = Math.min(N - 1, Math.floor(q * N));

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scRef.current;
    if (!sc) return;
    const max = () => sc.scrollHeight - sc.clientHeight;
    await g.wait(900);
    await g.move([0.5, 0.6], 700);
    stop.current = scrollToEased(sc, max() * OPEN, 1200);
    await g.wait(1500);
    for (let i = 1; i < N; i++) {
      stop.current = scrollToEased(sc, max() * (OPEN + ((1 - OPEN) * (i + 0.4)) / N), 1100);
      await g.wait(1700);
    }
  });

  const R = 44; // dial radius in the dial's own units
  return (
    <div ref={frameRef} className={cx(t.frame, s.dl)}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <div style={{ height: `${100 + 20 + N * 45}cqh` }}>
          <div className={s.dlStage}>
            <div
              className={s.dlPanel}
              style={{
                inset: `${(1 - open) * 7}cqh ${(1 - open) * 6}cqw`,
                borderRadius: `${(1 - open) * 24}px`,
              }}
            >
              <header className={s.bar}>
                <b>Ría Trips</b>
                <nav>
                  <a>Trips</a>
                  <a>Prices</a>
                  <a>Book</a>
                </nav>
              </header>
              <svg className={s.dlDial} viewBox="-50 -50 100 100" aria-hidden="true">
                {Array.from({ length: 72 }, (_, i) => (
                  <line key={i} x1="0" y1={-R - 1.2} x2="0" y2={-R - (i % 12 === 0 ? 3.6 : 2.2)} transform={`rotate(${i * 5})`} className={i % 12 === 0 ? s.dlTickBig : s.dlTick} />
                ))}
                <circle r={R} className={s.dlTrack} />
                <circle r={R} className={s.dlFill} pathLength={1} strokeDasharray={`${Math.max(0.0001, q)} 1`} transform="rotate(-90)" />
                {DIAL.map((d, i) => {
                  const a = ((i / N) * 360 - 90) * (Math.PI / 180);
                  return <circle key={d.title} cx={Math.cos(a) * R} cy={Math.sin(a) * R} r="1.2" className={cx(s.dlDot, q * N >= i && s.on)} />;
                })}
              </svg>
              <div className={s.dlCenter} aria-live="polite">
                <span className={s.dlPill}>
                  {at + 1} / {N}
                </span>
                <h3 key={`t${at}`}>
                  {at + 1}. {DIAL[at].title}
                </h3>
                <p key={`p${at}`}>{DIAL[at].text}</p>
              </div>
              <p className={s.dlAside}>Every trip runs the same way, so the only thing you have to decide is the morning. Groups of eight, all kit included, from €45.</p>
            </div>
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* H2. Stacking cards. Sam's own process. Each step is a wide card in  */
/* its own colour with a real screenshot from that stage. As you       */
/* scroll, each card pins and the next slides up over it, so they pile */
/* up with the earlier steps still showing along the top.              */
/* ------------------------------------------------------------------ */

const STACK = studio.stages.map((st, i) => ({
  title: st.title,
  line: st.sam,
  get: st.get,
  color: ["#cddff0", "#d8c8ec", "#c9d8bf", "#f2d4c2"][i],
  img: [w("routes2change-inner.jpg"), w("wrangle.jpg"), w("ostara-inner.jpg"), w("ellevie.jpg")][i],
}));

export function PileDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const stop = useRef<() => void>(() => {});
  useReset(playKey, scRef, stop);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scRef.current;
    if (!sc) return;
    await g.wait(1000);
    await g.move([0.6, 0.6], 700);
    for (let i = 0; i < STACK.length; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      stop.current = scrollToEased(sc, el.offsetTop - sc.clientHeight * 0.2, 1200);
      await g.wait(1700);
    }
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.st)}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <header className={cx(s.bar, s.stBar)}>
          <b>Sam MacKinley</b>
          <nav>
            <a>Work</a>
            <a>Prices</a>
            <a>Start a brief</a>
          </nav>
        </header>
        <div className={s.stIntro}>
          <h3>Your site, live in four steps</h3>
          <a className={s.stCta}>
            Start your brief <i aria-hidden="true">→</i>
          </a>
        </div>
        <div className={s.stCards}>
          {STACK.map((c, i) => (
            <article
              key={c.title}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className={s.stCard}
              style={{ background: c.color, ["--i" as string]: i }}
            >
              <div className={s.stText}>
                <span className={s.stStep}>Step {i + 1}</span>
                <div>
                  <h4>{c.title}</h4>
                  <p>{c.line}</p>
                  <p className={s.stGet}>
                    <b>You get</b> {c.get}
                  </p>
                </div>
              </div>
              <div className={s.stShot}>
                <img src={c.img} alt="" />
              </div>
            </article>
          ))}
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* H3. Spotlight. A groundworks firm's steps as a column of wide cards. */
/* Only the card you're reading is in colour; the rest go grey and     */
/* fade back, so your eye stays on one step at a time. A switch at the */
/* top shows the same job from a builder's side.                       */
/* ------------------------------------------------------------------ */

type Who = "home" | "trade";
const SPOT: { title: Record<Who, string>; text: Record<Who, string>; tint: string; visual: "visit" | "quote" | "dig" | "tidy" | "call" }[] = [
  {
    title: { home: "We come and look", trade: "Send us the drawings" },
    text: { home: "A free visit. We measure, take photos and ask about drains, access and the neighbours.", trade: "Plans or a sketch is fine. We'll ask about levels and services before we price." },
    tint: "#f6dccb",
    visual: "visit",
  },
  {
    title: { home: "You get one price", trade: "A fixed price in 48 hours" },
    text: { home: "In writing, within two days. If it changes, it's because you asked for something different.", trade: "Itemised, so you can drop it straight into your own quote." },
    tint: "#e8e0cf",
    visual: "quote",
  },
  {
    title: { home: "Dig day", trade: "We dig to your programme" },
    text: { home: "The digger arrives at eight, and we'll have told the neighbours the week before.", trade: "Booked around your other trades, with a photo update at the end of each day." },
    tint: "#d8e6cf",
    visual: "dig",
  },
  {
    title: { home: "We leave it tidy", trade: "Ready for the next trade" },
    text: { home: "Spoil gone, paths swept and lawn edges cut back. You'd hardly know we'd been.", trade: "Levels checked and signed off, so the next crew can start the morning after." },
    tint: "#d9e5ee",
    visual: "tidy",
  },
  {
    title: { home: "A call a month on", trade: "One invoice, at the end" },
    text: { home: "To check everything has settled. If it hasn't, we come back.", trade: "No stage payments to chase. Thirty days, and we'll still pick up the phone." },
    tint: "#f0dbde",
    visual: "call",
  },
];

export function SpotlightDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const tradeRef = useRef<HTMLButtonElement>(null);
  const stop = useRef<() => void>(() => {});
  const [who, setWho] = useState<Who>("home");
  const [active, setActive] = useState(0);
  useReset(playKey, scRef, stop);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => setWho("home"), 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  // The card nearest the middle of the screen is the one in colour.
  useEffect(() => {
    const sc = scRef.current;
    if (!sc) return;
    const on = () => {
      const mid = sc.scrollTop + sc.clientHeight * 0.52;
      let best = 0;
      let dist = Infinity;
      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const d = Math.abs(el.offsetTop + el.offsetHeight / 2 - mid);
        if (d < dist) {
          dist = d;
          best = i;
        }
      });
      setActive(best);
    };
    sc.addEventListener("scroll", on, { passive: true });
    const id = window.setTimeout(on, 0);
    return () => {
      sc.removeEventListener("scroll", on);
      window.clearTimeout(id);
    };
  }, []);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scRef.current;
    if (!sc) return;
    await g.wait(900);
    await g.move([0.4, 0.6], 700);
    for (let i = 0; i < SPOT.length; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      stop.current = scrollToEased(sc, el.offsetTop + el.offsetHeight / 2 - sc.clientHeight * 0.52, 1100);
      await g.wait(1600);
    }
    stop.current = scrollToEased(sc, 0, 1200);
    await g.wait(1400);
    await g.move(tradeRef.current, 700);
    await g.click();
    await g.wait(1600);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.sp)}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <header className={cx(s.bar, s.spBar)}>
          <b>Terra Groundworks</b>
          <nav>
            <a>Services</a>
            <a>Book a site visit</a>
          </nav>
        </header>
        <div className={s.spIntro}>
          <h3>How a job works with Terra</h3>
          <div className={s.spSwitch} role="radiogroup" aria-label="Show the steps for">
            <button type="button" role="radio" aria-checked={who === "home"} className={cx(who === "home" && s.on)} onClick={() => setWho("home")}>
              Homeowner
            </button>
            <button ref={tradeRef} type="button" role="radio" aria-checked={who === "trade"} className={cx(who === "trade" && s.on)} onClick={() => setWho("trade")}>
              Builder
            </button>
          </div>
        </div>
        <ol className={s.spList}>
          {SPOT.map((st, i) => (
            <li
              key={st.visual}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className={cx(s.spCard, i === active && s.on)}
              style={{ ["--tint" as string]: st.tint }}
              aria-current={i === active ? "step" : undefined}
            >
              <div className={s.spText}>
                <h4 key={`${who}${i}`}>
                  {i + 1}. {st.title[who]}
                </h4>
                <p>{st.text[who]}</p>
              </div>
              <div className={s.spVisual}>
                {st.visual === "visit" && (
                  <>
                    <img src={m("dig-mini")} alt="" />
                    <span className={s.spChip}>Site visit · Tuesday 10:00</span>
                  </>
                )}
                {st.visual === "quote" && (
                  <div className={s.spQuote}>
                    <small>Quote · garden drainage</small>
                    <p>
                      <span>Dig and lay 18 m of land drain</span>
                      <b>€1,640</b>
                    </p>
                    <p>
                      <span>Gravel, membrane and soakaway</span>
                      <b>€620</b>
                    </p>
                    <p>
                      <span>Skip and making good</span>
                      <b>€220</b>
                    </p>
                    <p className={s.spTotal}>
                      <span>Fixed price</span>
                      <b>€2,480</b>
                    </p>
                  </div>
                )}
                {st.visual === "dig" && <img src={m("dig-trench")} alt="" />}
                {st.visual === "tidy" && <img src={m("ph-field")} alt="" />}
                {st.visual === "call" && (
                  <div className={s.spCall}>
                    <span className={s.spAvatar} aria-hidden="true">
                      T
                    </span>
                    <b>Terra Groundworks</b>
                    <small>Calling about the drainage job</small>
                    <span className={s.spCallBtns} aria-hidden="true">
                      <i />
                      <i />
                    </span>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
        <p className={s.spEnd}>
          <a className={s.spCta}>Book a free site visit</a>
        </p>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
