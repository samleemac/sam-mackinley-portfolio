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

/* ------------------------------------------------------------------ */
/* A drawn pointer that really uses the page: as it moves it sends     */
/* pointer events to whatever is under it, and it can click. So a demo */
/* reacts to the replay with the same handlers a visitor's mouse uses. */
/* (State-driven hovers only: CSS :hover can't be faked.)              */
/* ------------------------------------------------------------------ */

export type GhostApi = {
  /** Glide to an element's centre (or a fraction of the frame). */
  move: (target: Element | null | [number, number], ms?: number) => Promise<void>;
  click: () => Promise<void>;
  /** Press and release, for drags: press, move, then release. */
  down: () => void;
  up: () => void;
  wait: (ms: number) => Promise<void>;
  /** Take the pointer off whatever it's over. */
  leave: () => void;
  alive: () => boolean;
};

class GhostStop extends Error {}

const glide = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function useGhostScript(
  frameRef: React.RefObject<HTMLElement | null>,
  ghostRef: React.RefObject<HTMLElement | null>,
  playKey: number,
  script: (g: GhostApi) => Promise<void>,
) {
  const scriptRef = useRef(script);
  useEffect(() => {
    scriptRef.current = script;
  });

  useEffect(() => {
    const frame = frameRef.current;
    const ghost = ghostRef.current;
    if (!playKey || !frame || !ghost) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let live = true;
    let raf = 0;
    let over: Element | null = null;
    const pos = { x: frame.offsetWidth * 0.8, y: frame.offsetHeight * 0.85 };

    const toClient = () => {
      const box = frame.getBoundingClientRect();
      const k = box.width / (frame.offsetWidth || 1);
      return { cx: box.left + pos.x * k, cy: box.top + pos.y * k };
    };
    const send = (type: string, target: Element, related: Element | null) => {
      const { cx, cy } = toClient();
      const init = { bubbles: true, cancelable: true, clientX: cx, clientY: cy, relatedTarget: related, pointerType: "mouse" };
      target.dispatchEvent(type.startsWith("pointer") ? new PointerEvent(type, init) : new MouseEvent(type, init));
    };
    const hitTest = () => {
      const { cx, cy } = toClient();
      const hit = document.elementFromPoint(cx, cy);
      const el = hit && frame.contains(hit) ? hit : null;
      if (el !== over) {
        if (over) send("pointerout", over, el);
        if (el) send("pointerover", el, over);
        over = el;
      }
      if (el) send("pointermove", el, null);
    };
    const place = () => {
      ghost.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`;
    };

    const check = () => {
      if (!live) throw new GhostStop();
    };
    const api: GhostApi = {
      alive: () => live,
      wait: (ms) =>
        new Promise((resolve, reject) => window.setTimeout(() => (live ? resolve() : reject(new GhostStop())), ms)),
      move: (target, ms) =>
        new Promise((resolve, reject) => {
          if (!live) return reject(new GhostStop());
          let tx: number;
          let ty: number;
          if (Array.isArray(target)) {
            tx = target[0] * frame.offsetWidth;
            ty = target[1] * frame.offsetHeight;
          } else if (target) {
            const box = frame.getBoundingClientRect();
            const k = frame.offsetWidth / (box.width || 1);
            const r = target.getBoundingClientRect();
            tx = (r.left + r.width / 2 - box.left) * k;
            ty = (r.top + r.height / 2 - box.top) * k;
          } else return resolve();
          const fx = pos.x;
          const fy = pos.y;
          const dur = ms ?? Math.max(320, Math.hypot(tx - fx, ty - fy) * 1.1);
          const start = performance.now();
          const step = (now: number) => {
            if (!live) return reject(new GhostStop());
            const v = glide(Math.min(1, (now - start) / dur));
            pos.x = fx + (tx - fx) * v;
            pos.y = fy + (ty - fy) * v;
            place();
            hitTest();
            if (v < 1) raf = requestAnimationFrame(step);
            else resolve();
          };
          raf = requestAnimationFrame(step);
        }),
      click: async () => {
        check();
        ghost.animate([{ scale: "1" }, { scale: "0.82" }, { scale: "1" }], { duration: 220 });
        hitTest();
        if (over) {
          send("pointerdown", over, null);
          send("pointerup", over, null);
          send("click", over, null);
        }
        await api.wait(120);
      },
      down: () => {
        check();
        ghost.animate([{ scale: "1" }, { scale: "0.85" }], { duration: 160, fill: "forwards" });
        hitTest();
        if (over) send("pointerdown", over, null);
      },
      up: () => {
        check();
        ghost.animate([{ scale: "0.85" }, { scale: "1" }], { duration: 160, fill: "forwards" });
        hitTest();
        if (over) send("pointerup", over, null);
      },
      leave: () => {
        if (over) send("pointerout", over, null);
        over = null;
      },
    };

    const stop = () => {
      if (!live) return;
      live = false;
      cancelAnimationFrame(raf);
      ghost.style.opacity = "0";
      frame.removeEventListener("pointermove", onReal);
    };
    const onReal = (e: PointerEvent) => {
      if (e.isTrusted) stop();
    };
    frame.addEventListener("pointermove", onReal);
    place();
    ghost.style.opacity = "1";
    scriptRef
      .current(api)
      .then(() => {
        if (!live) return;
        window.setTimeout(() => {
          if (live) ghost.style.opacity = "0";
        }, 600);
      })
      .catch(() => {});
    return stop;
  }, [frameRef, ghostRef, playKey]);
}
