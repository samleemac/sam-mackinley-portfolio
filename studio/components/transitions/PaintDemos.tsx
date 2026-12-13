"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import t from "./demos.module.css";
import s from "./paint.module.css";

const m = (n: string) => `/studio/media/${n}.webp`;
const reduce = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------ */
/* P11. Brush stroke. A loaded brush sweeps back and forth across the  */
/* screen in three fat, rough strokes, painting it over; the next page */
/* is underneath when the paint is wiped away the same way it went on. */
/* Made for anyone who works with their hands.                         */
/* ------------------------------------------------------------------ */

const ROOMS = [
  { id: "classes", label: "Classes", pic: "cafe-house-a", h: "Paint on Thursdays.", tone: "#d94f30" },
  { id: "shop", label: "Shop", pic: "cafe-bakery", h: "Brushes, paper, pigment.", tone: "#2c5fa8" },
  { id: "visit", label: "Visit", pic: "cafe-house-b", h: "Come in, it's warm.", tone: "#2f7d55" },
];
const STROKE = "M -60 110 C 300 60, 700 150, 1060 90 L 1060 260 C 700 330, 300 220, -60 290 L -60 450 C 300 400, 700 500, 1060 430 L 1060 640 C 700 690, 300 600, -60 660";

export function BrushDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const linkRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [page, setPage] = useState(0);
  const [run, setRun] = useState<{ k: number; tone: string } | null>(null);
  const n = useRef(0);

  const go = (to: number) => {
    if (run || to === page) return;
    if (reduce()) return setPage(to);
    n.current += 1;
    const k = n.current;
    setRun({ k, tone: ROOMS[to].tone });
    window.setTimeout(() => setPage(to), 720);
    window.setTimeout(() => setRun((r) => (r?.k === k ? null : r)), 1550);
  };

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setRun(null);
      setPage(0);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(900);
    for (const i of [1, 2, 0]) {
      await g.move(linkRefs.current[i], 800);
      await g.click();
      await g.wait(2100);
    }
  });

  const r = ROOMS[page];
  return (
    <div ref={frameRef} className={cx(t.frame, s.br)} style={{ ["--tone" as string]: r.tone }}>
      <div key={page} className={s.brPage}>
        <img src={m(r.pic)} alt="" />
        <div>
          <small>Tinta · painting studio</small>
          <h3>{r.h}</h3>
          <span>See what&apos;s on →</span>
        </div>
      </div>
      <header className={s.brBar}>
        <b>Tinta</b>
        <nav>
          {ROOMS.map((x, i) => (
            <button
              key={x.id}
              ref={(el) => {
                linkRefs.current[i] = el;
              }}
              type="button"
              aria-current={page === i ? "page" : undefined}
              onClick={() => go(i)}
            >
              {x.label}
            </button>
          ))}
        </nav>
      </header>
      {run && (
        <svg key={run.k} className={s.paint} viewBox="0 0 1000 750" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <filter id={`rough-${run.k}`} x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence type="fractalNoise" baseFrequency="0.035 0.6" numOctaves="2" seed={run.k} />
              <feDisplacementMap in="SourceGraphic" scale="38" />
            </filter>
          </defs>
          <path d={STROKE} pathLength={1} className={s.stroke} stroke={run.tone} filter={`url(#rough-${run.k})`} />
        </svg>
      )}
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* P12. Lift doors. Each page is a floor. Pick one and the brushed     */
/* steel doors slide shut from both sides, the floor number above      */
/* ticks over with a little arrow, a soft chime, and the doors part on */
/* the new floor. A hotel with a rooftop bar was made for this.        */
/* ------------------------------------------------------------------ */

const FLOORS = [
  { n: 0, label: "Lobby", pic: "cafe-house-a", h: "Check in, slow down." },
  { n: 2, label: "Rooms", pic: "cafe-house-b", h: "Twelve rooms, high ceilings." },
  { n: 5, label: "Rooftop", pic: "trip-galicia", h: "Drinks above the old town." },
];

export function DoorsDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [at, setAt] = useState(0);
  const [moving, setMoving] = useState<{ to: number; k: number } | null>(null);
  const [shown, setShown] = useState(0);
  const n = useRef(0);

  const go = (to: number) => {
    if (moving || to === at) return;
    if (reduce()) {
      setAt(to);
      setShown(FLOORS[to].n);
      return;
    }
    n.current += 1;
    const k = n.current;
    setMoving({ to, k });
    const from = FLOORS[at].n;
    const dest = FLOORS[to].n;
    const steps = Math.abs(dest - from);
    // The number ticks floor by floor while the doors are shut.
    for (let i = 1; i <= steps; i++) window.setTimeout(() => setShown(from + Math.sign(dest - from) * i), 550 + (i * 600) / steps);
    window.setTimeout(() => setAt(to), 700);
    window.setTimeout(() => setMoving((mv) => (mv?.k === k ? null : mv)), 1900);
  };

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setMoving(null);
      setAt(0);
      setShown(0);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(900);
    for (const i of [2, 1, 0]) {
      await g.move(btnRefs.current[i], 800);
      await g.click();
      await g.wait(2500);
    }
  });

  const f = FLOORS[at];
  const dir = moving ? Math.sign(FLOORS[moving.to].n - FLOORS[at].n || FLOORS[moving.to].n - shown) : 0;
  return (
    <div ref={frameRef} className={cx(t.frame, s.dr, moving && s.drMove)}>
      <div className={s.drCab}>
        <div key={at} className={s.drPage}>
          <img src={m(f.pic)} alt="" />
          <div>
            <small>Hotel Faro · {f.label}</small>
            <h3>{f.h}</h3>
          </div>
        </div>
        <span key={moving?.k ?? "x"} className={s.doorL} aria-hidden="true" />
        <span key={`r${moving?.k ?? "x"}`} className={s.doorR} aria-hidden="true" />
      </div>
      <div className={s.drPanel}>
        <span className={s.drNum} aria-live="polite">
          <i aria-hidden="true">{dir > 0 ? "▲" : dir < 0 ? "▼" : "•"}</i>
          {shown === 0 ? "L" : shown}
        </span>
        {FLOORS.map((x, i) => (
          <button
            key={x.label}
            ref={(el) => {
              btnRefs.current[i] = el;
            }}
            type="button"
            className={cx(at === i && !moving && s.on, moving?.to === i && s.lit)}
            onClick={() => go(i)}
          >
            <b>{x.n === 0 ? "L" : x.n}</b>
            {x.label}
          </button>
        ))}
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
