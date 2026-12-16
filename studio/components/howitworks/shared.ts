"use client";

import { useEffect, useState, type RefObject } from "react";

/** How far through its scroll an element is, 0 to 1. */
export function useScrollP(ref: RefObject<HTMLElement | null>) {
  const [p, setP] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const on = () => {
      const max = el.scrollHeight - el.clientHeight;
      setP(max > 0 ? el.scrollTop / max : 0);
    };
    el.addEventListener("scroll", on, { passive: true });
    const id = window.setTimeout(on, 0);
    return () => {
      el.removeEventListener("scroll", on);
      window.clearTimeout(id);
    };
  }, [ref]);
  return p;
}

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const easeOut = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
export const m = (n: string) => `/studio/media/${n}.webp`;
export const w = (n: string) => `/studio/work/${n}`;

/** Scroll position that puts step i of n in view, for the replay. */
export const stepTop = (el: HTMLElement, i: number, n: number) =>
  ((el.scrollHeight - el.clientHeight) * (i + 0.5)) / n;
