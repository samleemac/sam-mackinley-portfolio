"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "./CursorDemos";
import { useGhostScript } from "./pointer";
import s from "./moreclient3.module.css";

const m = (n: string) => `/studio/media/${n}.webp`;

/* ------------------------------------------------------------------ */
/* F10. Pricing plans. Three plans side by side with the middle one     */
/* lifted as the one most people pick, a monthly or yearly switch whose */
/* saving is shown in euros, prices that roll to their new number, and */
/* what's included in plain words. No small print surprises.           */
/* ------------------------------------------------------------------ */

const PLANS = [
  { name: "Drop in", note: "Come when you can", month: 14, year: 14, unit: "a class", items: ["Any class, any day", "Mat and blocks here", "Book up to 7 days ahead"] },
  { name: "8 a month", note: "Twice a week", month: 79, year: 66, unit: "a month", items: ["8 classes a month", "Unused classes roll over once", "Book 14 days ahead", "Bring a friend free, once"], pop: true },
  { name: "Unlimited", note: "As often as you like", month: 119, year: 99, unit: "a month", items: ["Every class, every day", "Workshops at half price", "Book 21 days ahead", "Freeze it for holidays"] },
];

function Roll({ value }: { value: number }) {
  return (
    <span className={s.roll} aria-label={`€${value}`}>
      {String(value)
        .split("")
        .map((d, i) => (
          <span key={i} className={s.rollCol} aria-hidden="true">
            <span style={{ transform: `translateY(${-Number(d) * 10}%)` }}>
              {"0123456789".split("").map((x) => (
                <i key={x}>{x}</i>
              ))}
            </span>
          </span>
        ))}
    </span>
  );
}

export function PricingDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const yearRef = useRef<HTMLButtonElement>(null);
  const pickRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [yearly, setYearly] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setYearly(false);
      setPicked(null);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1000);
    await g.move(yearRef.current, 900);
    await g.click();
    await g.wait(1600);
    await g.move(pickRefs.current[1], 900);
    await g.click();
    await g.wait(1800);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.pr)}>
      <header className={s.prHead}>
        <div>
          <small>Raíz · prices</small>
          <h3>Simple prices, no joining fee.</h3>
        </div>
        <div className={s.prSwitch} role="radiogroup" aria-label="Billing">
          <i className={cx(s.prPill, yearly && s.right)} aria-hidden="true" />
          <button type="button" role="radio" aria-checked={!yearly} onClick={() => setYearly(false)}>
            Monthly
          </button>
          <button ref={yearRef} type="button" role="radio" aria-checked={yearly} onClick={() => setYearly(true)}>
            Yearly <em>2 months free</em>
          </button>
        </div>
      </header>
      <div className={s.prCards}>
        {PLANS.map((p, i) => {
          const price = yearly ? p.year : p.month;
          const save = (p.month - p.year) * 12;
          return (
            <article key={p.name} className={cx(s.prCard, p.pop && s.pop, picked === i && s.picked)}>
              {p.pop && <span className={s.prTag}>Most people pick this</span>}
              <b>{p.name}</b>
              <small>{p.note}</small>
              <p className={s.prPrice}>
                €<Roll value={price} />
                <span>{p.unit}</span>
              </p>
              <p className={cx(s.prSave, yearly && save > 0 && s.on)}>{save > 0 ? `You save €${save} a year` : "Pay as you go"}</p>
              <ul>
                {p.items.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <button
                ref={(el) => {
                  pickRefs.current[i] = el;
                }}
                type="button"
                onClick={() => setPicked(i)}
              >
                {picked === i ? "✓ Great choice" : p.pop ? "Start this plan" : "Choose"}
              </button>
            </article>
          );
        })}
      </div>
      <p className={s.prFoot}>Cancel any time · First class free if you&apos;re new · Prices include VAT</p>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* F11. Project gallery. People want to see work like theirs, so the   */
/* photos filter by kind of job and the grid rearranges smoothly       */
/* instead of jumping. Open one and it grows into a big view with the  */
/* story, the place and the time it took, and arrows to the next.      */
/* ------------------------------------------------------------------ */

const WORK = [
  { pic: "dig-mini", kind: "Drainage", title: "Back garden drain", place: "Betanzos", took: "2 days" },
  { pic: "cafe-house-a", kind: "Interiors", title: "Café counter and floor", place: "A Coruña", took: "3 weeks" },
  { pic: "dig-trench", kind: "Drainage", title: "Driveway soakaway", place: "Ferrol", took: "3 days" },
  { pic: "cafe-house-b", kind: "Interiors", title: "Upstairs dining room", place: "A Coruña", took: "4 weeks" },
  { pic: "trip-galicia", kind: "Outdoor", title: "Terrace and steps", place: "Lugo", took: "1 week" },
  { pic: "clearline-view", kind: "Outdoor", title: "Garden room glazing", place: "Sada", took: "5 days" },
];
const KINDS = ["All", "Drainage", "Interiors", "Outdoor"];

export function ProjectsDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const chipRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const tileRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const nextRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [kind, setKind] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const before = useRef<Map<string, DOMRect>>(new Map());

  /** Remember where every tile is, so the next layout can glide from there. */
  const snap = () => {
    before.current = new Map(Object.entries(tileRefs.current).flatMap(([k, el]) => (el ? [[k, el.getBoundingClientRect()]] : [])));
  };
  const filter = (k: string) => {
    snap();
    setKind(k);
  };

  useEffect(() => {
    const prev = before.current;
    if (!prev.size || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    Object.entries(tileRefs.current).forEach(([k, el]) => {
      if (!el) return;
      const a = prev.get(k);
      const b = el.getBoundingClientRect();
      if (!a) {
        el.animate([{ opacity: 0, transform: "scale(0.9)" }, { opacity: 1, transform: "none" }], { duration: 400, easing: "ease-out" });
        return;
      }
      const dx = a.left - b.left;
      const dy = a.top - b.top;
      const sx = a.width / (b.width || 1);
      const sy = a.height / (b.height || 1);
      if (Math.abs(dx) + Math.abs(dy) < 1 && Math.abs(1 - sx) < 0.01) return;
      el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` }, { transform: "none" }], { duration: 550, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
    });
    before.current = new Map();
  }, [kind]);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setKind("All");
      setOpen(null);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(900);
    await g.move(chipRefs.current[1], 900);
    await g.click();
    await g.wait(1300);
    await g.move(chipRefs.current[0], 700);
    await g.click();
    await g.wait(1000);
    await g.move(tileRefs.current["cafe-house-b"], 800);
    await g.click();
    await g.wait(1500);
    await g.move(nextRef.current, 700);
    await g.click();
    await g.wait(1400);
    await g.move(closeRef.current, 700);
    await g.click();
    await g.wait(800);
  });

  const list = WORK.filter((w) => kind === "All" || w.kind === kind);
  const w = open !== null ? WORK[open] : null;
  return (
    <div ref={frameRef} className={cx(t.frame, s.pj)}>
      <header className={s.pjHead}>
        <div>
          <small>Terra · our work</small>
          <h3>Jobs like yours.</h3>
        </div>
        <div className={s.pjChips}>
          {KINDS.map((k, i) => (
            <button
              key={k}
              ref={(el) => {
                chipRefs.current[i] = el;
              }}
              type="button"
              className={cx(kind === k && s.on)}
              onClick={() => filter(k)}
            >
              {k}
              <small>{k === "All" ? WORK.length : WORK.filter((x) => x.kind === k).length}</small>
            </button>
          ))}
        </div>
      </header>
      <div className={cx(s.pjGrid, s[`n${list.length}`])}>
        {list.map((x) => (
          <button
            key={x.pic}
            ref={(el) => {
              tileRefs.current[x.pic] = el;
            }}
            type="button"
            className={s.pjTile}
            onClick={() => setOpen(WORK.indexOf(x))}
          >
            <img src={m(x.pic)} alt="" />
            <span>
              <b>{x.title}</b>
              <small>
                {x.place} · {x.took}
              </small>
            </span>
          </button>
        ))}
      </div>
      {w && open !== null && (
        <div className={s.pjBox} role="dialog" aria-label={w.title}>
          <img key={w.pic} src={m(w.pic)} alt="" />
          <div className={s.pjInfo}>
            <small>{w.kind}</small>
            <b>{w.title}</b>
            <span>
              {w.place} · took {w.took}
            </span>
            <span className={s.pjAsk}>Get a price for one like this</span>
          </div>
          <button ref={closeRef} type="button" className={s.pjClose} aria-label="Close" onClick={() => setOpen(null)}>
            ×
          </button>
          <button type="button" className={cx(s.pjNav, s.prev)} aria-label="Previous" onClick={() => setOpen((open + WORK.length - 1) % WORK.length)}>
            ←
          </button>
          <button ref={nextRef} type="button" className={cx(s.pjNav, s.next)} aria-label="Next" onClick={() => setOpen((open + 1) % WORK.length)}>
            →
          </button>
        </div>
      )}
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
