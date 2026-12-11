"use client";

import { useCallback, useEffect, useRef } from "react";
import { scrollToEased } from "./motion";

// Shared wiring for the scroll-driven section demos: redraw on every scroll
// frame, a CTA that scrolls to the next section, and Replay (back to the top,
// then the same eased scroll the presenter does in the reference video).
export function useSectionScroll(
  render: (scroller: HTMLDivElement) => void,
  target: (scroller: HTMLDivElement) => number,
  duration: number,
  playKey: number,
) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const cancelRef = useRef<() => void>(() => {});
  const renderRef = useRef(render);
  const targetRef = useRef(target);

  useEffect(() => {
    renderRef.current = render;
    targetRef.current = target;
  });

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    let raf = 0;
    const draw = () => {
      raf = 0;
      renderRef.current(el);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const stop = () => cancelRef.current();
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("wheel", stop, { passive: true });
    el.addEventListener("touchstart", stop, { passive: true });
    const ro = new ResizeObserver(() => renderRef.current(el));
    ro.observe(el);
    renderRef.current(el);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("wheel", stop);
      el.removeEventListener("touchstart", stop);
      ro.disconnect();
      cancelRef.current();
    };
  }, []);

  const go = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    cancelRef.current();
    cancelRef.current = scrollToEased(el, targetRef.current(el), duration);
  }, [duration]);

  useEffect(() => {
    if (!playKey) return;
    const el = scrollerRef.current;
    if (!el) return;
    cancelRef.current();
    el.scrollTop = 0;
    renderRef.current(el);
    const timer = window.setTimeout(go, 450);
    cancelRef.current = () => window.clearTimeout(timer);
  }, [playKey, go]);

  return { scrollerRef, go };
}
