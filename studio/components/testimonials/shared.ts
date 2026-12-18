"use client";

import { useEffect, useState, type RefObject } from "react";

/** Scroll state of a scroller: how far through (0 to 1), where, and how tall its window is. */
export function useScroll(ref: RefObject<HTMLElement | null>) {
  const [st, setSt] = useState({ p: 0, top: 0, h: 600, w: 960 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const on = () => {
      const max = el.scrollHeight - el.clientHeight;
      setSt({ p: max > 0 ? el.scrollTop / max : 0, top: el.scrollTop, h: el.clientHeight || 600, w: el.clientWidth || 960 });
    };
    el.addEventListener("scroll", on, { passive: true });
    const ro = new ResizeObserver(on);
    ro.observe(el);
    const id = window.setTimeout(on, 0);
    return () => {
      el.removeEventListener("scroll", on);
      ro.disconnect();
      window.clearTimeout(id);
    };
  }, [ref]);
  return st;
}

/** Back to the top whenever the demo replays, and stop any eased scroll on the way out. */
export function useReset(playKey: number, scRef: RefObject<HTMLElement | null>, stop: RefObject<() => void>, also?: () => void) {
  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      stop.current();
      also?.();
      const sc = scRef.current;
      if (sc) {
        sc.scrollTop = 0;
        sc.dispatchEvent(new Event("scroll"));
      }
    }, 0);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on a new play
  }, [playKey]);
  useEffect(() => () => stop.current(), [stop]);
}

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
export const m = (n: string) => `/studio/media/${n}.webp`;
export const w = (n: string) => `/studio/work/${n}.jpg`;
