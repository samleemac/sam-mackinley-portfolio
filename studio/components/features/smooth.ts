"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Frame-rate independent easing toward a goal: each frame closes the same
 * share of the gap per second whether the screen runs at 60 or 120 Hz.
 * `rate` is how quickly (higher is snappier).
 */
export const damp = (from: number, to: number, rate: number, dt: number) =>
  from + (to - from) * (1 - Math.exp(-rate * dt));

/**
 * A small animation loop that only runs while something is still moving.
 * `step` gets the seconds since the last frame and returns true to keep
 * going. Call `kick()` whenever a goal changes.
 */
export function useLoop(step: (dt: number) => boolean) {
  const stepRef = useRef(step);
  const raf = useRef(0);
  const last = useRef(0);

  useEffect(() => {
    stepRef.current = step;
  });

  const frame = useRef<(now: number) => void>(() => {});
  useEffect(() => {
    frame.current = (now: number) => {
      const dt = Math.min(0.05, last.current ? (now - last.current) / 1000 : 1 / 60);
      last.current = now;
      if (stepRef.current(dt)) raf.current = requestAnimationFrame((t) => frame.current(t));
      else {
        raf.current = 0;
        last.current = 0;
      }
    };
    return () => cancelAnimationFrame(raf.current);
  }, []);

  return useCallback(() => {
    if (!raf.current) raf.current = requestAnimationFrame((t) => frame.current(t));
  }, []);
}

export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
