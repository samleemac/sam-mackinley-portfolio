"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import s from "./basket.module.css";

/* ------------------------------------------------------------------ */
/* N12. Basket nav. Done the way the best shop add-ons do it: the      */
/* moment something is added, its own photo lifts off the page and    */
/* arcs into the basket in the nav, the basket gives a nudge, the     */
/* count and the total tick up, the button says Added, and a small    */
/* note offers the basket without taking over the page. The basket    */
/* grows to show the total and opens a mini basket with the pick-up   */
/* time, so ordering ahead is two taps from anywhere.                 */
/* ------------------------------------------------------------------ */

// Crops of one photo of the bakery's tray: where each bake sits.
const BAKES = [
  { id: "cro", name: "Pistachio croissant", price: 3.2, x: 27.6, y: 52.5 },
  { id: "bun", name: "Black sesame bun", price: 2.8, x: 49.4, y: 46.3 },
  { id: "mel", name: "Matcha melon bun", price: 3, x: 65.3, y: 56.9 },
  { id: "coo", name: "Double choc cookie", price: 2.5, x: 42.9, y: 68.1 },
];
const euro = (n: number) => `€${n.toFixed(2)}`;

function Bake({ b, className }: { b: (typeof BAKES)[number]; className?: string }) {
  return <i className={cx(s.bake, className)} style={{ ["--x" as string]: `${b.x}%`, ["--y" as string]: `${b.y}%` }} aria-hidden="true" />;
}

export function BasketNavDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const bagRef = useRef<HTMLButtonElement>(null);
  const addRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const picRefs = useRef<Array<HTMLElement | null>>([]);
  const checkRef = useRef<HTMLSpanElement>(null);
  const iconRef = useRef<SVGSVGElement>(null);
  const [qty, setQty] = useState<Record<string, number>>({});
  const [added, setAdded] = useState<string | null>(null);
  const [note, setNote] = useState<{ name: string; k: number } | null>(null);
  const [open, setOpen] = useState(false);
  const timers = useRef<number[]>([]);

  const count = Object.values(qty).reduce((a, b) => a + b, 0);
  const total = BAKES.reduce((a, b) => a + (qty[b.id] ?? 0) * b.price, 0);

  useEffect(() => () => timers.current.forEach((x) => window.clearTimeout(x)), []);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setQty({});
      setAdded(null);
      setNote(null);
      setOpen(false);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  /** Lift the bake's photo off the card and arc it into the basket. */
  const fly = (i: number, done: () => void) => {
    const frame = frameRef.current;
    const pic = picRefs.current[i];
    const bag = bagRef.current;
    if (!frame || !pic || !bag || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
    const f = frame.getBoundingClientRect();
    const k = frame.offsetWidth / (f.width || 1);
    const a = pic.getBoundingClientRect();
    const b = bag.getBoundingClientRect();
    const size = a.width * k;
    const x0 = (a.left - f.left) * k;
    const y0 = (a.top - f.top) * k;
    const x1 = (b.left + b.width / 2 - f.left) * k - size / 2;
    const y1 = (b.top + b.height / 2 - f.top) * k - size / 2;
    // Two wrappers, two curves: steady across, ease-in down, so the path arcs.
    const outer = document.createElement("span");
    const inner = document.createElement("i");
    outer.className = s.flyX;
    inner.className = cx(s.bake, s.flyY);
    inner.style.setProperty("--x", `${BAKES[i].x}%`);
    inner.style.setProperty("--y", `${BAKES[i].y}%`);
    Object.assign(outer.style, { left: `${x0}px`, top: `${y0}px`, width: `${size}px`, height: `${size}px` });
    outer.appendChild(inner);
    frame.appendChild(outer);
    const ms = 720;
    outer.animate([{ transform: "translateX(0)" }, { transform: `translateX(${x1 - x0}px)` }], { duration: ms, easing: "cubic-bezier(0.3, 0, 0.6, 1)", fill: "forwards" });
    const lift = Math.min(y1 - y0, 0) - size * 0.6;
    inner.animate(
      [
        { transform: "translateY(0) scale(1)", borderRadius: "14%" },
        { transform: `translateY(${lift}px) scale(0.75)`, borderRadius: "50%", offset: 0.35 },
        { transform: `translateY(${y1 - y0}px) scale(0.16)`, borderRadius: "50%", opacity: 0.9 },
      ],
      { duration: ms, easing: "cubic-bezier(0.45, 0, 0.55, 1)", fill: "forwards" },
    ).onfinish = () => {
      outer.remove();
      done();
    };
  };

  const add = (i: number) => {
    const b = BAKES[i];
    setAdded(b.id);
    fly(i, () => {
      setQty((q) => ({ ...q, [b.id]: (q[b.id] ?? 0) + 1 }));
      iconRef.current?.animate(
        [{ transform: "none" }, { transform: "scale(1.3) rotate(-10deg)", offset: 0.3 }, { transform: "scale(0.95) rotate(6deg)", offset: 0.6 }, { transform: "none" }],
        { duration: 500, easing: "cubic-bezier(0.3, 1.6, 0.5, 1)" },
      );
      setNote({ name: b.name, k: Date.now() });
    });
    later(() => setAdded((x) => (x === b.id ? null : x)), 1500);
    later(() => setNote((n) => (n && n.name === b.name ? null : n)), 3200);
  };

  const step = (id: string, d: number) => setQty((q) => ({ ...q, [id]: Math.max(0, (q[id] ?? 0) + d) }));

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(900);
    await g.move(addRefs.current[0], 900);
    await g.click();
    await g.wait(1300);
    await g.move(addRefs.current[2], 800);
    await g.click();
    await g.wait(1200);
    await g.click();
    await g.wait(1300);
    await g.move(bagRef.current, 900);
    await g.click();
    await g.wait(1500);
    await g.move(checkRef.current, 800);
    await g.wait(1000);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.bk)}>
      <nav className={s.nav}>
        <b className={s.logo}>Miga</b>
        <span className={s.links}>
          <span className={s.on}>Order ahead</span>
          <span>Our bakes</span>
          <span>Visit</span>
        </span>
        <span className={s.pick}>
          <i aria-hidden="true" /> Pick up today from 08:00
        </span>
        <button
          ref={bagRef}
          type="button"
          className={cx(s.bag, count > 0 && s.full)}
          aria-expanded={open}
          aria-label={`Basket, ${count} items, ${euro(total)}`}
          onClick={() => setOpen((o) => !o)}
        >
          <svg ref={iconRef} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z" />
            <path d="M9 10V7a3 3 0 0 1 6 0v3" />
          </svg>
          <span className={s.total}>{euro(total)}</span>
          {count > 0 && (
            <em key={count} className={s.count}>
              {count}
            </em>
          )}
        </button>

        <div className={cx(s.mini, open && s.miniOn)} aria-hidden={!open}>
          <p className={s.miniHead}>
            Your basket <small>{count} items</small>
          </p>
          {count === 0 && <p className={s.empty}>Nothing yet. Add a bake to order ahead.</p>}
          {BAKES.filter((b) => qty[b.id]).map((b) => (
            <div key={b.id} className={s.line}>
              <Bake b={b} />
              <span>
                <b>{b.name}</b>
                <small>{euro(b.price)}</small>
              </span>
              <span className={s.stepper}>
                <button type="button" aria-label={`One less ${b.name}`} onClick={() => step(b.id, -1)}>
                  −
                </button>
                {qty[b.id]}
                <button type="button" aria-label={`One more ${b.name}`} onClick={() => step(b.id, 1)}>
                  +
                </button>
              </span>
            </div>
          ))}
          <p className={s.slot}>
            Ready at <b>10:30</b> <span>Change</span>
          </p>
          <span ref={checkRef} className={s.checkout}>
            Pay {euro(total)} and pick up
          </span>
        </div>
      </nav>

      {note && (
        <p key={note.k} className={s.note} role="status">
          <b>✓</b> {note.name} added <span onClick={() => setOpen(true)}>View basket</span>
        </p>
      )}

      <section className={s.page}>
        <header>
          <small>Order ahead</small>
          <h3>Saturday bakes</h3>
          <p>Out of the oven at eight. Order now and skip the queue.</p>
        </header>
        <div className={s.grid}>
          {BAKES.map((b, i) => (
            <article key={b.id} className={s.card}>
              <span
                className={s.picBox}
                ref={(el) => {
                  picRefs.current[i] = el;
                }}
              >
                <Bake b={b} />
              </span>
              <b>{b.name}</b>
              <span className={s.row}>
                <small>{euro(b.price)}</small>
                <button
                  ref={(el) => {
                    addRefs.current[i] = el;
                  }}
                  type="button"
                  className={cx(s.add, added === b.id && s.added)}
                  onClick={() => add(i)}
                >
                  {added === b.id ? "Added ✓" : "Add"}
                </button>
              </span>
            </article>
          ))}
        </div>
      </section>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
