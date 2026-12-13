"use client";

/* eslint-disable @next/next/no-img-element -- the same photo twice, sized by its box */
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "./CursorDemos";
import { localPoint, useScriptedPointer, type PathPoint } from "./pointer";
import s from "./beforeafter.module.css";

/* Before and after. Research: for trades, cleaners, salons and anyone */
/* who changes how something looks, a before-and-after is the proof    */
/* people trust most, and a slider they can drag themselves beats two  */
/* photos side by side. This one is a window: grime on one side, the   */
/* view on the other, with a handle that answers mouse, touch and keys. */

const PATH: PathPoint[] = [
  { x: 0.5, y: 0.56 },
  { x: 0.5, y: 0.56, hold: 300 },
  { x: 0.84, y: 0.56, hold: 500 },
  { x: 0.14, y: 0.56, hold: 600 },
  { x: 0.62, y: 0.56, hold: 400 },
];

export function BeforeAfterDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const dragging = useRef(false);
  // Once a real person has touched it, the replay never moves it again.
  const owned = useRef(false);
  const [x, setX] = useState(0.5);
  const [moved, setMoved] = useState(false);

  const setFrom = (clientX: number, clientY: number) => {
    const f = frameRef.current;
    if (!f) return;
    const p = localPoint(f, clientX, clientY);
    owned.current = true;
    setX(Math.min(0.98, Math.max(0.02, p.x / f.offsetWidth)));
    setMoved(true);
  };

  // Phones: some browsers (Safari on iPhone above all) hand a sideways
  // swipe to the page instead of the slider. Plain touch listeners that
  // claim sideways moves make dragging work everywhere; up-and-down
  // swipes still scroll the page.
  useEffect(() => {
    const f = frameRef.current;
    if (!f) return;
    let start: { x: number; y: number } | null = null;
    let sideways: boolean | null = null;
    const onStart = (e: TouchEvent) => {
      const t0 = e.touches[0];
      start = { x: t0.clientX, y: t0.clientY };
      sideways = null;
    };
    const onMove = (e: TouchEvent) => {
      if (!start) return;
      const t0 = e.touches[0];
      if (sideways === null) {
        const dx = Math.abs(t0.clientX - start.x);
        const dy = Math.abs(t0.clientY - start.y);
        if (dx < 4 && dy < 4) return;
        sideways = dx >= dy;
      }
      if (!sideways) return;
      e.preventDefault();
      setFrom(t0.clientX, t0.clientY);
    };
    const onEnd = (e: TouchEvent) => {
      // A tap moves the line to where you tapped.
      if (start && sideways === null && e.changedTouches[0]) setFrom(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
      start = null;
    };
    f.addEventListener("touchstart", onStart, { passive: true });
    f.addEventListener("touchmove", onMove, { passive: false });
    f.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      f.removeEventListener("touchstart", onStart);
      f.removeEventListener("touchmove", onMove);
      f.removeEventListener("touchend", onEnd);
    };
  });

  // Replay resets ownership, so the demo can play again on request.
  useEffect(() => {
    owned.current = false;
  }, [playKey]);

  useScriptedPointer(frameRef, ghostRef, PATH, 520, playKey, (px) => {
    const f = frameRef.current;
    if (f && !owned.current) setX(px / f.offsetWidth);
  });

  const img = "/studio/404/valley.webp";
  const pct = `${(x * 100).toFixed(2)}%`;

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.ba)}
      style={{ ["--x" as string]: pct }}
      onPointerDown={(e) => {
        if (e.pointerType === "touch") return; // touch is handled above
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        setFrom(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (e.pointerType === "touch") return;
        if (dragging.current || e.pointerType === "mouse") setFrom(e.clientX, e.clientY);
      }}
      onPointerUp={() => {
        dragging.current = false;
      }}
      onPointerCancel={() => {
        dragging.current = false;
      }}
    >
      <div className={s.view}>
        <img src={img} alt="A mountain valley seen through a clean window" className={s.after} draggable={false} />
        <div className={s.before} aria-hidden="true">
          <img src={img} alt="" draggable={false} />
          <i className={s.grime} />
          <i className={s.spots} />
          <i className={s.streaks} />
        </div>
        <span className={cx(s.tag, s.tagL)}>Before</span>
        <span className={cx(s.tag, s.tagR)}>After</span>
        <div
          className={s.handle}
          role="slider"
          tabIndex={0}
          aria-label="Before and after"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(x * 100)}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 0.1 : 0.03;
            if (e.key === "ArrowLeft") setX((v) => Math.max(0.02, v - step));
            else if (e.key === "ArrowRight") setX((v) => Math.min(0.98, v + step));
            else return;
            e.preventDefault();
            owned.current = true;
            setMoved(true);
          }}
        >
          <span aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" />
            </svg>
          </span>
        </div>
      </div>

      <div className={s.card}>
        <small>Clearline, window cleaning</small>
        <b>{moved ? "Pure-water clean, no streaks." : "Drag to see the difference."}</b>
        <span className={s.cta}>Get a quote</span>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
