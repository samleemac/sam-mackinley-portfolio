"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { scrollToEased } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { clamp, easeOut, useScrollP } from "./shared";
import s from "./yourpart.module.css";

/* ------------------------------------------------------------------ */
/* H7. Your part. "How it works" sections list what the business does.  */
/* What people really want to know is how much of it lands on them. So  */
/* six weeks go by in one scroll, a kitchen gets built, and two clocks  */
/* run: ours races, yours barely moves. At the end our weeks fold away  */
/* and only your minutes are left.                                      */
/* ------------------------------------------------------------------ */

/** Each time they need you: when (0 to 1 of the job), how long, and why. */
const YOU = [
  { at: 0.02, mins: 20, day: "Monday, week 1", title: "A video call", text: "Walk us round with your phone. Tell us what drives you mad about it." },
  { at: 0.19, mins: 25, day: "Monday, week 2", title: "Choose the doors", text: "We bring twelve. You'll know in five minutes; the other twenty are for the handles." },
  { at: 0.52, mins: 10, day: "Wednesday, week 4", title: "Say where the sockets go", text: "Stand where you'd make the coffee. That's where one goes." },
  { at: 0.95, mins: 30, day: "Friday, week 6", title: "Cook something", text: "We stay while you try everything. Then you get the keys back." },
];
const TOTAL = YOU.reduce((a, y) => a + y.mins, 0);
const HOURS = 214;
const DAYS = 30;
/** Where in the scroll the building stops and the folding away begins. */
const BUILD = 0.8;
const hm = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`);

/** Five pictures from one spot, made with Higgsfield: what they had, bare brick, plaster, units, done. */
const SHOTS = [
  { n: "kt-1", alt: "A tired brown fitted kitchen" },
  { n: "kt-2", alt: "The same room stripped back to brick, with new pipes and cables", a: 0.08, b: 0.16 },
  { n: "kt-3", alt: "The same room freshly plastered", a: 0.37, b: 0.48 },
  { n: "kt-4", alt: "Green units going in along the wall", a: 0.6, b: 0.72 },
  { n: "kt-5", alt: "The finished kitchen, lamps on, kettle on the hob", a: 0.76, b: 0.92 },
];
/** Where one unit ends and the next begins, across the picture. */
const UNITS = [0, 24.2, 41.8, 58.6, 74.8, 100];

function Kitchen({ p }: { p: number }) {
  return (
    <>
      {SHOTS.map(({ n, alt, a, b }, i) => {
        const k = a === undefined ? 1 : clamp((p - a) / (b - a));
        let style: CSSProperties = {};
        if (k < 1) {
          if (i === 3) {
            // A unit at a time, each one sliding up to the last.
            const u = k * 5;
            const at = Math.min(4, Math.floor(u));
            style = { clipPath: `inset(0 ${(100 - UNITS[at] - (UNITS[at + 1] - UNITS[at]) * easeOut((u - at) * 1.5)).toFixed(2)}% 0 0)` };
          } else {
            // Trowelled across, with a soft edge. The strip-out comes from the top down.
            const e = k * 116;
            const m = `linear-gradient(${i === 1 ? 172 : 96}deg, #000 ${(e - 16).toFixed(2)}%, transparent ${e.toFixed(2)}%)`;
            style = { maskImage: m, WebkitMaskImage: m };
          }
        }
        // eslint-disable-next-line @next/next/no-img-element -- demo photo, sized by its box
        return <img key={n} src={`/studio/media/${n}.webp`} alt={k > 0.5 && (SHOTS[i + 1]?.a ?? 9) > p ? alt : ""} style={{ ...style, visibility: k > 0 ? "visible" : "hidden" }} />;
      })}
    </>
  );
}

export function YourPartDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const stop = useRef<() => void>(() => {});
  const [booked, setBooked] = useState(false);
  const scroll = useScrollP(scRef);
  const p = clamp(scroll / BUILD);
  const fold = easeOut((scroll - BUILD - 0.02) / 0.13);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      stop.current();
      setBooked(false);
      const sc = scRef.current;
      if (sc) {
        sc.scrollTop = 0;
        sc.dispatchEvent(new Event("scroll"));
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);
  useEffect(() => () => stop.current(), []);

  // Each visit has a stretch of scroll of its own, so its card can be read.
  const WIDE = 0.07;
  const seen = YOU.filter((y) => p >= y.at);
  const mins = YOU.reduce((a, y) => a + Math.round(y.mins * clamp((p - y.at) / 0.03)), 0);
  const cur = seen.length ? seen[seen.length - 1] : null;
  const active = cur && p < cur.at + WIDE && fold < 0.02 ? cur : null;
  const day = Math.min(DAYS - 1, Math.floor(p * DAYS));
  const done = fold > 0.02;

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scRef.current;
    if (!sc) return;
    const to = async (v: number, ms: number) => {
      stop.current = scrollToEased(sc, (sc.scrollHeight - sc.clientHeight) * v, ms);
      await g.wait(ms + 60);
    };
    await g.wait(700);
    await g.move([0.86, 0.7], 500);
    await to(0.035 * BUILD, 500);
    await g.wait(1700);
    await to(0.21 * BUILD, 1900);
    await g.wait(1500);
    await to(0.54 * BUILD, 3200);
    await g.wait(1300);
    await to(0.98 * BUILD, 3800);
    await g.wait(1500);
    await to(1, 1500);
    await g.wait(1200);
    await g.move(frameRef.current?.querySelector("[data-call]") ?? null, 900);
    await g.click();
    await g.wait(1400);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.yp)}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <div className={s.track}>
          <div className={s.stage}>
            <div className={s.pic}>
              <Kitchen p={p} />
              <div className={cx(s.card, active && s.on)} aria-hidden={!active}>
                <small>{cur?.day}</small>
                <b>
                  {cur?.title}, {cur?.mins}&nbsp;min
                </b>
                <p>{cur?.text}</p>
              </div>
            </div>

            <div className={s.words}>
              <p className={s.brand}>Talla, fitted kitchens</p>
              <h3>{done ? "That's all we need from you." : "A new kitchen in six weeks. Here's your part."}</h3>
              <dl className={s.clocks}>
                <div>
                  <dt>You</dt>
                  <dd className={s.you}>{hm(mins)}</dd>
                </div>
                <div style={{ opacity: 1 - fold * 0.4 }}>
                  <dt>Us</dt>
                  <dd>{Math.round(HOURS * p)} h</dd>
                </div>
              </dl>
              <div className={cx(s.end, done && s.show)} inert={!done}>
                <button type="button" data-call onClick={() => setBooked(true)}>
                  {booked ? "✓ Booked. That's the first 20 minutes" : "Start with the 20-minute call"}
                </button>
              </div>
            </div>

            {/* Thirty working days. Ours fold flat; yours stay the size they are. */}
            <div className={s.weeks} style={{ ["--fold" as string]: fold.toFixed(3) }} role="img" aria-label={`Thirty working days. You're needed four times, ${hm(TOTAL)} in all.`}>
              {Array.from({ length: DAYS }, (_, d) => {
                const y = YOU.find((v) => Math.floor(v.at * DAYS) === d);
                return (
                  <i key={d} className={cx(y ? s.mine : s.ours, d <= day && scroll > 0 && s.past, !y && d % 5 === 4 && s.last)}>
                    {y && (
                      <span>
                        <b>{y.mins} min</b>
                        {y.title}
                      </span>
                    )}
                  </i>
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
