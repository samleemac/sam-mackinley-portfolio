"use client";

import { useEffect, useRef, type RefObject } from "react";

/** Tells you how far through its scroll an element is, 0 to 1, without a render each time. */
export function useScrollWatch(ref: RefObject<HTMLElement | null>, onScroll: (p: number) => void) {
  const cb = useRef(onScroll);
  useEffect(() => {
    cb.current = onScroll;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const on = () => {
      const max = el.scrollHeight - el.clientHeight;
      cb.current(max > 0 ? el.scrollTop / max : 0);
    };
    el.addEventListener("scroll", on, { passive: true });
    const id = window.setTimeout(on, 0);
    return () => {
      el.removeEventListener("scroll", on);
      window.clearTimeout(id);
    };
  }, [ref]);
}
