"use client";

import { useEffect, useRef, useState } from "react";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { still } from "../navs/showpiece";

/* ------------------------------------------------------------------ */
/* What every card on /card-interactions shares: which one's awake. A mouse */
/* wakes it by arriving, a keyboard by landing on it, a finger by tapping.    */
/* The effect itself is only ever a class, so it all lives in the CSS.        */
/* ------------------------------------------------------------------ */

type Options = {
  /** The order the replay visits them in, and how long it stays. */
  tour: number[];
  hold?: number;
  /** One's always awake, starting with this one. For previews that need something to show. */
  stay?: number;
};

export function useDeck(playKey: number, full: boolean | undefined, { tour, hold = 1500, stay = -1 }: Options) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const [on, setOn] = useState(stay);
  const touched = useRef(false);

  // Nothing hovers on a phone, so the first card shows how it's done.
  useEffect(() => {
    if (!full || playKey || stay >= 0 || !window.matchMedia("(hover: none)").matches) return;
    const id = window.setTimeout(() => {
      if (!touched.current) setOn(tour[0]);
    }, still() ? 0 : 900);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [full, playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    touched.current = false;
    setOn(stay);
    await g.wait(500);
    for (const i of tour) {
      const c = f.querySelector(`[data-card="${i}"]`);
      await g.move(c, 700);
      // Nobody holds a mouse dead still.
      const a = f.getBoundingClientRect();
      const b = c?.getBoundingClientRect();
      if (b) await g.move([(b.left + b.width * 0.62 - a.left) / a.width, (b.top + b.height * 0.6 - a.top) / a.height], hold * 0.5);
      await g.wait(hold * 0.6);
    }
    await g.move([0.5, 0.04], 700);
    g.leave();
    setOn(stay);
  });

  const at = (e: React.PointerEvent<HTMLElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--px", `${(((e.clientX - b.left) / b.width) * 100).toFixed(1)}%`);
    e.currentTarget.style.setProperty("--py", `${(((e.clientY - b.top) / b.height) * 100).toFixed(1)}%`);
  };
  /** Everything a card needs to be a card. */
  const card = (i: number) => ({
    type: "button" as const,
    "data-card": i,
    "data-on": on === i ? "" : undefined,
    onPointerEnter: (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType !== "mouse") return;
      at(e);
      setOn(i);
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType === "mouse") at(e);
    },
    onPointerLeave: (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType === "mouse" && stay < 0) setOn((n) => (n === i ? -1 : n));
    },
    onPointerUp: (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType === "mouse") return;
      touched.current = true;
      at(e);
      setOn((n) => (n === i && stay < 0 ? -1 : i));
    },
    onFocus: (e: React.FocusEvent<HTMLElement>) => {
      if (e.currentTarget.matches(":focus-visible")) setOn(i);
    },
    onBlur: () => {
      if (stay < 0) setOn((n) => (n === i && !touched.current ? -1 : n));
    },
  });
  return { frameRef, on, card, ghost: <Ghost ghostRef={ghostRef} /> };
}

/** A number that climbs to where it's going when its card wakes up. */
export function Climb({ on, from, to, dp = 0 }: { on: boolean; from: number; to: number; dp?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!on || still()) {
      el.textContent = (on ? to : from).toFixed(dp);
      return;
    }
    let raf = 0;
    const t0 = performance.now() + 150;
    const step = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 1100));
      el.textContent = (from + (to - from) * (1 - (1 - p) ** 3)).toFixed(dp);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [on, from, to, dp]);
  return <span ref={ref}>{from.toFixed(dp)}</span>;
}

export const photo = (name: string) => `/studio/media/${name}.webp`;
