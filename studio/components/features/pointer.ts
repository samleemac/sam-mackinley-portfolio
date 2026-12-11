"use client";

import { useEffect, useRef } from "react";

/**
 * Pointer position inside a demo frame, in the frame's own pixels. Cards show
 * each demo scaled down, so the screen position is divided back out.
 */
export function localPoint(frame: HTMLElement, clientX: number, clientY: number) {
  const box = frame.getBoundingClientRect();
  const k = frame.offsetWidth / (box.width || 1);
  return { x: (clientX - box.left) * k, y: (clientY - box.top) * k };
}

export type PathPoint = { x: number; y: number; hold?: number };

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Replay for cursor demos: a drawn pointer travels a set path (fractions of
 * the frame) so the effect can be seen without a mouse. Moving a real
 * pointer over the demo takes over at once.
 */
export function useScriptedPointer(
  frameRef: React.RefObject<HTMLElement | null>,
  ghostRef: React.RefObject<HTMLElement | null>,
  path: PathPoint[],
  speed: number,
  playKey: number,
  onPoint: (x: number, y: number) => void,
  onEnd?: () => void,
) {
  const point = useRef(onPoint);
  const end = useRef(onEnd);
  useEffect(() => {
    point.current = onPoint;
    end.current = onEnd;
  });

  useEffect(() => {
    const frame = frameRef.current;
    const ghost = ghostRef.current;
    if (!playKey || !frame || !ghost) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let stopped = false;
    const W = frame.offsetWidth;
    const H = frame.offsetHeight;
    // Each leg takes time in proportion to its length, then holds.
    const legs = path.slice(1).map((to, i) => {
      const from = path[i];
      const len = Math.hypot((to.x - from.x) * W, (to.y - from.y) * H);
      return { from, to, move: Math.max(260, (len / speed) * 1000), hold: to.hold ?? 0 };
    });
    const start = performance.now() + 250;
    ghost.style.opacity = "1";

    const stop = () => {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(raf);
      ghost.style.opacity = "0";
      frame.removeEventListener("pointermove", stop);
    };

    const tick = (now: number) => {
      let t = now - start;
      let x = path[0].x;
      let y = path[0].y;
      let done = true;
      for (const leg of legs) {
        if (t < leg.move) {
          const e = ease(Math.max(0, t) / leg.move);
          x = leg.from.x + (leg.to.x - leg.from.x) * e;
          y = leg.from.y + (leg.to.y - leg.from.y) * e;
          done = false;
          break;
        }
        t -= leg.move;
        x = leg.to.x;
        y = leg.to.y;
        if (t < leg.hold) {
          done = false;
          break;
        }
        t -= leg.hold;
      }
      const px = x * W;
      const py = y * H;
      ghost.style.transform = `translate3d(${px}px, ${py}px, 0)`;
      point.current(px, py);
      if (done) {
        stop();
        end.current?.();
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    frame.addEventListener("pointermove", stop);
    return stop;
  }, [frameRef, ghostRef, path, speed, playKey]);
}
