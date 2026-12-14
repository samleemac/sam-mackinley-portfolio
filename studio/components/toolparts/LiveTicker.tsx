"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */
import "@fontsource/young-serif/latin-400.css";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { scrollToEased } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import s from "./ticker.module.css";

const m = (n: string) => `/studio/media/${n}.webp`;

/* ------------------------------------------------------------------ */
/* F. Live order status. Order for collection and one card pins itself */
/* to the bottom of the site and updates in place: how many orders are */
/* ahead of you, then a bar that only moves when something really       */
/* happens (the oven timer is real, the queue isn't guessed), and a    */
/* ready-by time. No pile of notifications, no reopening the page to   */
/* check. When it's collected the card goes away, and you can stop     */
/* following it any time.                                               */
/* ------------------------------------------------------------------ */

// Demo minutes. The demo clock runs a minute a second.
const AHEAD = 2;
const EACH = 2;
const MAKE = 3;
const OVEN = 8;
const COOL = 1;
const T_MAKE = AHEAD * EACH;
const T_OVEN = T_MAKE + MAKE;
const T_COOL = T_OVEN + OVEN;
const T_READY = T_COOL + COOL;
const START = 10 * 60 + 20; // 10:20 in the demo

const hm = (min: number) => `${String(Math.floor(min / 60) % 24).padStart(2, "0")}:${String(Math.round(min) % 60).padStart(2, "0")}`;

type Stage = { key: string; name: string };
const STAGES: Stage[] = [
  { key: "queue", name: "Received" },
  { key: "make", name: "Being made" },
  { key: "oven", name: "In the oven" },
  { key: "ready", name: "Ready" },
];

function stageOf(min: number) {
  if (min < T_MAKE) return 0;
  if (min < T_OVEN) return 1;
  if (min < T_READY) return 2;
  return 3;
}

const ITEMS: [string, string, string][] = [
  ["Empanadillas de bonito", "Warmed through, two to a bag", "€5.80"],
  ["Pan de Cea", "Half loaf, sliced", "€2.40"],
  ["Tarta de Santiago", "A slice, with a cup of coffee", "€4.20"],
];

export function LiveTickerDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const orderRef = useRef<HTMLButtonElement>(null);
  const gotRef = useRef<HTMLButtonElement>(null);
  const stop = useRef<() => void>(() => {});
  const [ordered, setOrdered] = useState(false);
  const [min, setMin] = useState(0);
  const [quiet, setQuiet] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      stop.current();
      if (scRef.current) scRef.current.scrollTop = 0;
      setOrdered(false);
      setMin(0);
      setQuiet(false);
      setDone(false);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  // The demo clock: a minute a second, from the moment of the order.
  useEffect(() => {
    if (!ordered || done) return;
    const t0 = performance.now();
    const id = window.setInterval(() => {
      setMin(Math.min(T_READY + 30, (performance.now() - t0) / 1000));
    }, 250);
    return () => window.clearInterval(id);
  }, [ordered, done]);
  useEffect(() => () => stop.current(), []);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(900);
    await g.move(orderRef.current, 900);
    await g.click();
    await g.wait(1600);
    const sc = scRef.current;
    if (sc) stop.current = scrollToEased(sc, sc.clientHeight * 0.7, 1500);
    await g.move([0.55, 0.45], 1400);
    for (let i = 0; i < 40 && g.alive(); i++) {
      await g.wait(400);
      if (gotRef.current) break;
    }
    await g.wait(900);
    await g.move(gotRef.current, 900);
    await g.click();
    await g.wait(1500);
  });

  const st = stageOf(min);
  const ahead = Math.max(0, AHEAD - Math.floor(min / EACH));
  const readyAt = START + T_READY;
  // Honest progress: the bar shows only what's known. The queue has no bar,
  // just the count; making and the oven have real durations.
  let bar = 0;
  let line = "";
  if (st === 0) line = ahead === 1 ? "1 order ahead of you" : `${ahead} orders ahead of you`;
  else if (st === 1) {
    bar = (min - T_MAKE) / MAKE;
    line = "Lola is filling your empanadillas";
  } else if (st === 2) {
    if (min < T_COOL) {
      bar = (min - T_OVEN) / OVEN;
      const left = Math.max(1, Math.ceil(T_COOL - min));
      line = `Out of the oven in ${left} min`;
    } else {
      bar = 1;
      line = "Cooling for a minute so you don't burn your mouth";
    }
  } else line = "Ready at the counter · say order 27";

  return (
    <div ref={frameRef} className={cx(t.frame, s.lt)}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <header className={s.top}>
          <b>Forno Lúa</b>
          <span>Bread</span>
          <span>Cakes</span>
          <span>Visit</span>
          <i>{hm(START + (ordered ? min : 0))}</i>
        </header>
        <section className={s.hero}>
          <img src={m("cafe-bakery")} alt="" />
          <div>
            <small>Order now, collect warm</small>
            <h3>Skip the queue at the counter.</h3>
            <div className={s.basket}>
              {ITEMS.slice(0, 2).map(([a, b, p]) => (
                <p key={a}>
                  <span>
                    <b>{a}</b>
                    {b}
                  </span>
                  <em>{p}</em>
                </p>
              ))}
              <button
                ref={orderRef}
                type="button"
                className={cx(s.order, ordered && s.sent)}
                onClick={() => {
                  if (!ordered) {
                    setOrdered(true);
                    setMin(0);
                  }
                }}
              >
                {ordered ? "✓ Ordered, we'll keep you posted below" : "Order for collection · €8.20"}
              </button>
            </div>
          </div>
        </section>
        <section className={s.more}>
          <h4>Also out of the oven this morning</h4>
          <div>
            {ITEMS.map(([a, b, p]) => (
              <p key={a}>
                <b>{a}</b>
                <span>{b}</span>
                <em>{p}</em>
              </p>
            ))}
          </div>
          <p className={s.small}>Rúa da Fonte 9 · open 7:30 to 14:30, Tuesday to Sunday</p>
        </section>
      </div>

      {/* The one live card. It updates in place and leaves when it's done. */}
      <aside className={cx(s.card, ordered && !done && s.on, st === 3 && s.ready, quiet && s.quiet)} aria-live="polite" aria-label="Your order">
        {quiet ? (
          <button type="button" className={s.dot} onClick={() => setQuiet(false)}>
            <i aria-hidden="true" />
            {st === 3 ? "Ready" : `Ready about ${hm(readyAt)}`}
          </button>
        ) : (
          <>
            <div className={s.head}>
              <span>
                <small>Order 27 · collect at the counter · the demo runs a minute a second</small>
                <b>{st === 3 ? "It's ready, come on in" : `Ready about ${hm(readyAt)}`}</b>
              </span>
              <button type="button" className={s.hush} onClick={() => setQuiet(true)}>
                Stop following
              </button>
            </div>
            <ol className={s.steps}>
              {STAGES.map((x, i) => (
                <li key={x.key} className={cx(i < st && s.past, i === st && s.now)}>
                  <i aria-hidden="true" />
                  {x.name}
                </li>
              ))}
            </ol>
            <div className={s.line}>
              {st > 0 && st < 3 && (
                <span className={s.bar} aria-hidden="true">
                  <i style={{ transform: `scaleX(${bar.toFixed(3)})` }} />
                </span>
              )}
              {st === 0 && (
                <span className={s.queue} aria-hidden="true">
                  {Array.from({ length: AHEAD + 1 }, (_, i) => (
                    <i key={i} className={cx(i < AHEAD - ahead && s.gone, i === AHEAD && s.you)} />
                  ))}
                </span>
              )}
              <p>{line}</p>
              {st === 3 && (
                <button ref={gotRef} type="button" className={s.got} onClick={() => setDone(true)}>
                  I&apos;ve got it
                </button>
              )}
            </div>
          </>
        )}
      </aside>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
