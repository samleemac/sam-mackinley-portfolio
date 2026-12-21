"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { reduce } from "../remade/loop";
import s from "./pricing.module.css";

/* ------------------------------------------------------------------ */
/* F10. Pricing plans. "Most people pick this" is a guess about you;    */
/* this asks instead. Slide to how often you'd come and three cost      */
/* lines, worked out from the real prices, show which plan is cheapest, */
/* what a class costs you and where it stops being true. It will tell   */
/* you to buy the small one, which is why you believe it.               */
/* ------------------------------------------------------------------ */

const DROP = 14;
const MAX = 16;
const PLANS = [
  { name: "Drop in", month: 14, year: 14, unit: "a class", items: ["Any class, any day", "Book 7 days ahead"] },
  { name: "8 a month", month: 79, year: 66, unit: "a month", items: ["Unused classes roll over once", "Book 14 days ahead"] },
  { name: "Unlimited", month: 119, year: 99, unit: "a month", items: ["Workshops at half price", "Book 21 days ahead"] },
];

/** What n classes a month cost on each plan. Past 8, the pack adds drop-ins. */
const costs = (n: number, pack: number, all: number) => [DROP * n, pack + DROP * Math.max(0, n - 8), all];
const eur = (v: number) => (Number.isInteger(v) ? `€${v}` : `€${v.toFixed(2)}`);

const VW = 1000;
const VH = 250;
const TOP = 200;
const X = (n: number) => ((n - 1) / (MAX - 1)) * VW;
const Y = (c: number) => VH - (Math.min(c, TOP + 40) / TOP) * VH;

/** Glides towards a number, so switching to yearly moves the lines. */
function useGlide(to: number) {
  const [v, setV] = useState(to);
  const now = useRef(to);
  useEffect(() => {
    let raf = 0;
    const from = now.current;
    const t0 = performance.now();
    const ms = reduce() ? 1 : 550;
    const step = (time: number) => {
      const k = Math.min(1, Math.max(0, (time - t0) / ms));
      now.current = from + (to - from) * (1 - Math.pow(1 - k, 3));
      setV(now.current);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return v;
}

export function PricingDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const yearRef = useRef<HTMLButtonElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const rangeId = useId();
  const [n, setN] = useState(4);
  const [yearly, setYearly] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const pack = yearly ? 66 : 79;
  const all = yearly ? 99 : 119;
  const gPack = useGlide(pack);
  const gAll = useGlide(all);
  const gn = useGlide(n);

  const now = costs(n, pack, all);
  const best = now.indexOf(Math.min(...now));
  // Where the answer changes, found by checking every number of classes.
  const bestAt = (k: number) => {
    const c = costs(k, pack, all);
    return c.indexOf(Math.min(...c));
  };
  let until = n;
  while (until < MAX && bestAt(until + 1) === best) until++;
  const next = until < MAX ? PLANS[bestAt(until + 1)].name : null;
  const rest = now.filter((_, i) => i !== best);
  const saves = Math.min(...rest) - now[best];

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setN(4);
      setYearly(false);
      setPicked(null);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const box = chartRef.current;
    const f = frameRef.current;
    if (!box || !f) return;
    const at = (k: number): [number, number] => {
      const a = box.getBoundingClientRect();
      const b = f.getBoundingClientRect();
      return [(a.left - b.left + (a.width * (k - 1)) / (MAX - 1)) / b.width, (a.bottom - b.top) / b.height];
    };
    await g.wait(1200);
    await g.move(at(4), 800);
    for (const [from, to] of [[4, 7], [7, 12]]) {
      const steps = to - from;
      for (let i = 1; i <= steps; i++) {
        await g.move(at(from + i), 170);
        setN(from + i);
      }
      await g.wait(1500);
    }
    await g.move(yearRef.current, 900);
    await g.click();
    await g.wait(1500);
    await g.move(f.querySelector("[data-best]"), 900);
    await g.click();
    await g.wait(1600);
  });

  const line = (i: number) =>
    Array.from({ length: MAX }, (_, k) => {
      const c = costs(k + 1, gPack, gAll)[i];
      return `${k ? "L" : "M"}${X(k + 1).toFixed(1)} ${Y(c).toFixed(1)}`;
    }).join(" ");
  const bestCost = costs(gn, gPack, gAll)[best];

  return (
    <div ref={frameRef} className={cx(t.frame, s.pr)}>
      <div className={s.page}>
      <header className={s.head}>
        <h3>
          <label htmlFor={rangeId}>How often will you come?</label>
        </h3>
        <div className={s.switch} role="radiogroup" aria-label="Billing">
          <button type="button" role="radio" aria-checked={!yearly} onClick={() => setYearly(false)}>
            Monthly
          </button>
          <button ref={yearRef} type="button" role="radio" aria-checked={yearly} onClick={() => setYearly(true)}>
            Yearly <em>2 months free</em>
          </button>
        </div>
      </header>

      <div className={s.top}>
        <div className={s.answer} aria-live="polite">
          <p className={s.times}>
            <b>{n}</b> {n === 1 ? "class" : "classes"} a month
          </p>
          <p className={s.say}>
            {PLANS[best].name} is cheapest: <strong>{eur(now[best])} a month</strong>, or {eur(now[best] / n)} a class.
          </p>
          <p className={s.why}>
            {saves > 0 ? `It saves you ${eur(saves)} on the next best. ` : ""}
            {next ? `From ${until + 1} classes, ${next} costs less.` : "Come as often as you like, it stays the same."}
          </p>
        </div>
        <div ref={chartRef} className={s.chart}>
          <svg viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="none" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <path key={i} d={line(i)} className={cx(s.line, i === best && s.on)} vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
          {/* Where each line can be named without the others in the way. */}
          <span className={cx(s.tag, best === 0 && s.on)} style={{ left: `${X(11.6) / 10}%`, top: `${(Y(DROP * 11.6) / VH) * 100}%` }} data-side="left">
            Drop in
          </span>
          <span className={cx(s.tag, best === 1 && s.on)} style={{ left: 0, top: `${(Y(gPack) / VH) * 100}%` }}>
            8 a month
          </span>
          <span className={cx(s.tag, best === 2 && s.on)} style={{ left: 0, top: `${(Y(gAll) / VH) * 100}%` }}>
            Unlimited
          </span>
          <i className={s.stem} style={{ left: `${X(gn) / 10}%`, top: `${(Y(bestCost) / VH) * 100}%` }} aria-hidden="true" />
          <i className={s.dot} style={{ left: `${X(gn) / 10}%`, top: `${(Y(bestCost) / VH) * 100}%` }} aria-hidden="true" />
          <input
            id={rangeId}
            type="range"
            min={1}
            max={MAX}
            step={1}
            value={n}
            aria-valuetext={`${n} classes a month. ${PLANS[best].name} is cheapest at ${eur(now[best])}`}
            onChange={(e) => setN(Number(e.target.value))}
          />
          <div className={s.scale} aria-hidden="true">
            {[1, 4, 8, 12, 16].map((k) => (
              <span key={k} style={{ left: `${X(k) / 10}%` }}>
                {k}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className={s.cards}>
        {PLANS.map((p, i) => (
          <article key={p.name} className={cx(s.card, i === best && s.best)}>
            <b>{p.name}</b>
            <p className={s.price}>
              €{yearly ? p.year : p.month} <span>{p.unit}</span>
            </p>
            <p className={s.you}>{`${eur(now[i])} for ${n === 1 ? "one class" : `your ${n}`}`}{i === best ? ", your cheapest" : ""}</p>
            <ul>
              {p.items.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <button type="button" data-best={i === best ? "" : undefined} onClick={() => setPicked(i)}>
              {picked === i ? "✓ Chosen" : i === best ? "Start with this" : "Choose"}
            </button>
          </article>
        ))}
      </div>
      <p className={s.note}>No joining fee. Change plan or cancel any time. Prices include VAT.</p>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
