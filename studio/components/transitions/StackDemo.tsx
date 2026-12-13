"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import t from "./demos.module.css";
import s from "./stack.module.css";

/* ------------------------------------------------------------------ */
/* P6. Swipe back. The page move every phone owner already knows: the  */
/* next page slides in from the right while the last one drifts a third */
/* of the way left and dims under it. Drag the page right, from        */
/* anywhere, and it follows your finger, the old page sliding back     */
/* into view; let go past a third, or with a flick, and it goes back,  */
/* otherwise it springs home. A back button named after the page it    */
/* returns to does the same for mice and keyboards.                    */
/* ------------------------------------------------------------------ */

const TRIPS = [
  { name: "Fragas do Eume", note: "Forest walk · 4 h · €45", pic: "trip-hero", text: "One of Europe's last Atlantic forests. We follow the river under the oaks to a monastery on the cliff, then picnic by the water." },
  { name: "Ría by kayak", note: "Paddle · 3 h · €55", pic: "trip-kayak", text: "Flat water, a guide in the lead and a beach stop only reachable by boat. No experience needed; wetsuits provided." },
  { name: "Serra da Capelada", note: "Ridge hike · 6 h · €60", pic: "trip-peaks", text: "The highest sea cliffs in mainland Europe, wild horses on the tops and lunch where the land runs out." },
  { name: "Green valleys", note: "Easy walk · 2 h · €30", pic: "trip-galicia", text: "Hay meadows, stone granaries and a café at the end. A gentle one for families and slow walkers." },
];

const PUSH = 520;
const CURVE = "cubic-bezier(0.32, 0.72, 0, 1)"; // close to the curve phones use for this move
const PARALLAX = 30; // the page underneath moves 30% of the way, like on a phone
const m = (n: string) => `/studio/media/${n}.webp`;

export function StackDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLElement>(null);
  const shadeRef = useRef<HTMLSpanElement>(null);
  const rowRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const backRef = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ x0: number; y0: number; w: number; last: { x: number; t: number }[]; on: boolean | null } | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const shown = useRef<number | null>(null);

  /** 0 = the new page fully in, 1 = fully out to the right. */
  const place = (k: number, ms = 0) => {
    const page = pageRef.current;
    const list = listRef.current;
    const shade = shadeRef.current;
    const tr = ms ? `transform ${ms}ms ${CURVE}, opacity ${ms}ms ${CURVE}` : "none";
    if (page) {
      page.style.transition = tr;
      page.style.transform = `translate3d(${k * 100}%, 0, 0)`;
    }
    if (list) {
      list.style.transition = tr;
      list.style.transform = `translate3d(${-(1 - k) * PARALLAX}%, 0, 0)`;
    }
    if (shade) {
      shade.style.transition = tr;
      shade.style.opacity = String((1 - k) * 0.22);
    }
  };

  const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const push = (i: number) => {
    if (shown.current !== null) return;
    shown.current = i;
    setOpen(i);
  };

  const pop = (from = 0) => {
    if (shown.current === null) return;
    const ms = reduce() ? 0 : Math.max(180, PUSH * (1 - from));
    place(1, ms);
    window.setTimeout(() => {
      shown.current = null;
      setOpen(null);
      place(1);
    }, ms);
  };

  // A new page starts off to the right, then slides in on the next frame.
  useEffect(() => {
    if (open === null) return;
    place(1);
    const id = requestAnimationFrame(() => requestAnimationFrame(() => place(0, reduce() ? 0 : PUSH)));
    return () => cancelAnimationFrame(id);
  }, [open]);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      shown.current = null;
      drag.current = null;
      setOpen(null);
      place(1);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(700);
    await g.move(rowRefs.current[0], 900);
    await g.click();
    await g.wait(1300);
    // A short drag springs home...
    await g.move([0.22, 0.6], 700);
    g.down();
    await g.move([0.42, 0.62], 650);
    g.up();
    await g.wait(900);
    // ...a long one goes back.
    await g.move([0.2, 0.6], 500);
    g.down();
    await g.move([0.7, 0.62], 750);
    g.up();
    await g.wait(1200);
    await g.move(rowRefs.current[2], 800);
    await g.click();
    await g.wait(1600);
    await g.move(backRef.current, 800);
    await g.click();
    await g.wait(900);
  });

  const onDown = (e: React.PointerEvent) => {
    if (shown.current === null || (e.target as HTMLElement).closest("button")) return;
    const r = frameRef.current?.getBoundingClientRect();
    if (!r) return;
    drag.current = { x0: e.clientX, y0: e.clientY, w: r.width, last: [{ x: e.clientX, t: e.timeStamp }], on: null };
    if (e.isTrusted) (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x0;
    const dy = e.clientY - d.y0;
    // Decide once: sideways means back, up and down means scrolling.
    if (d.on === null && Math.hypot(dx, dy) > 6) d.on = Math.abs(dx) > Math.abs(dy) && dx > 0;
    if (!d.on) return;
    d.last.push({ x: e.clientX, t: e.timeStamp });
    if (d.last.length > 5) d.last.shift();
    place(Math.min(1, Math.max(0, dx / d.w)));
  };
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d || !d.on) return;
    const k = Math.min(1, Math.max(0, (e.clientX - d.x0) / d.w));
    const a = d.last[0];
    const b = d.last[d.last.length - 1];
    const v = b.t > a.t ? (b.x - a.x) / (b.t - a.t) / d.w : 0; // widths per ms
    if (k > 0.33 || v > 0.0012) pop(k);
    else place(0, reduce() ? 0 : 380);
  };

  const trip = open !== null ? TRIPS[open] : null;

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.st)}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <div ref={listRef} className={s.list} aria-hidden={trip ? true : undefined}>
        <header className={s.bar}>
          <span>Sendero</span>
          <span className={s.barR}>Bookings</span>
        </header>
        <h3 className={s.large}>Trips</h3>
        <p className={s.sub}>Small groups, local guides, all from A Coruña.</p>
        <div className={s.rows}>
          {TRIPS.map((x, i) => (
            <button
              key={x.name}
              ref={(el) => {
                rowRefs.current[i] = el;
              }}
              type="button"
              className={s.row}
              tabIndex={trip ? -1 : 0}
              onClick={() => push(i)}
            >
              <img src={m(x.pic)} alt="" />
              <span>
                <b>{x.name}</b>
                <small>{x.note}</small>
              </span>
              <i aria-hidden="true">›</i>
            </button>
          ))}
        </div>
        <span ref={shadeRef} className={s.shade} aria-hidden="true" />
      </div>

      {trip && (
        <article ref={pageRef} className={s.page} style={{ transform: "translate3d(100%,0,0)" }}>
          <header className={s.bar}>
            <button ref={backRef} type="button" className={s.back} onClick={() => pop()}>
              <span aria-hidden="true">‹</span> Trips
            </button>
            <span className={s.barR}>Share</span>
          </header>
          <img className={s.hero} src={m(trip.pic)} alt="" draggable={false} />
          <div className={s.body}>
            <small>{trip.note}</small>
            <h4>{trip.name}</h4>
            <p>{trip.text}</p>
            <span className={s.book}>Book this trip</span>
            <p className={s.tip}>Drag the page to the right to go back</p>
          </div>
        </article>
      )}
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
