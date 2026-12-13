"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import t from "./demos.module.css";
import s from "./lens.module.css";

const m = (n: string) => `/studio/media/${n}.webp`;
const reduce = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------ */
/* P9. Aperture. A camera's iris: eight metal blades swing in and close */
/* to a point, with a soft click of shadow, then swing open on the next */
/* page. Made for photographers and anyone whose work is pictures.     */
/* ------------------------------------------------------------------ */

const SHOTS = [
  { id: "home", label: "Home", pic: "trip-hero", h: "Light, kept." },
  { id: "weddings", label: "Weddings", pic: "trip-galicia", h: "Days you'll want back." },
  { id: "places", label: "Places", pic: "trip-kayak", h: "Where the light lands." },
  { id: "portraits", label: "Prints", pic: "trip-peaks", h: "Hang it where you'll see it." },
];
const BLADES = 8;

export function ApertureDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const linkRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [page, setPage] = useState(0);
  const [run, setRun] = useState(0);
  const busy = useRef(false);

  const go = (to: number) => {
    if (busy.current || to === page) return;
    if (reduce()) return setPage(to);
    busy.current = true;
    setRun((r) => r + 1);
    window.setTimeout(() => setPage(to), 620);
    window.setTimeout(() => {
      busy.current = false;
    }, 1300);
  };

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      busy.current = false;
      setPage(0);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(900);
    for (const i of [1, 2, 3]) {
      await g.move(linkRefs.current[i], 800);
      await g.click();
      await g.wait(1900);
    }
  });

  const sh = SHOTS[page];
  return (
    <div ref={frameRef} className={cx(t.frame, s.ap)}>
      <img key={page} className={s.apPic} src={m(sh.pic)} alt="" />
      <div key={`${page}-c`} className={s.apCopy}>
        <small>Faro · photography</small>
        <h3>{sh.h}</h3>
      </div>
      <header className={s.apBar}>
        <b>Faro</b>
        <nav>
          {SHOTS.map((x, i) => (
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
      {run > 0 && (
        <div key={run} className={s.iris} aria-hidden="true">
          {Array.from({ length: BLADES }, (_, i) => (
            <i key={i} style={{ ["--a" as string]: `${(360 / BLADES) * i}deg` }} />
          ))}
          <span className={s.irisRing} />
        </div>
      )}
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* P10. Zoom through. Click a project and the camera flies into it:    */
/* the page scales up around exactly where you clicked until you pass  */
/* through, and the next page settles in from behind. Back flies out.  */
/* It's the move in maps and photo apps that keeps people oriented.    */
/* ------------------------------------------------------------------ */

const WORK = [
  { name: "Casa do Río", kind: "House · 2025", pic: "cafe-house-b", text: "A 1920s granary turned into a home: one long room, the old stone left bare, and a kitchen in the middle of it." },
  { name: "Café Prado", kind: "Café · 2024", pic: "cafe-house-a", text: "A pharmacy from 1926 kept its tiled counter and gained a coffee machine. The shelves still hold jars." },
  { name: "Horno 4", kind: "Bakery · 2023", pic: "cafe-bakery", text: "A bakery you can see into from the street, with the oven at the front and the bread cooling in the window." },
];

export function ZoomThroughDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const backRef = useRef<HTMLButtonElement>(null);
  const indexRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [phase, setPhase] = useState<"idle" | "in" | "out">("idle");
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  const pointFrom = (el: Element | null) => {
    const f = frameRef.current?.getBoundingClientRect();
    const r = el?.getBoundingClientRect();
    if (!f || !r) return { x: 50, y: 50 };
    return { x: ((r.left + r.width / 2 - f.left) / f.width) * 100, y: ((r.top + r.height / 2 - f.top) / f.height) * 100 };
  };

  const go = (i: number) => {
    if (phase !== "idle") return;
    setOrigin(pointFrom(cardRefs.current[i]));
    if (reduce()) return setOpen(i);
    setPhase("in");
    window.setTimeout(() => setOpen(i), 420);
    window.setTimeout(() => setPhase("idle"), 1000);
  };
  const back = () => {
    if (phase !== "idle" || open === null) return;
    if (reduce()) return setOpen(null);
    setPhase("out");
    window.setTimeout(() => setOpen(null), 380);
    window.setTimeout(() => setPhase("idle"), 950);
  };

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setOpen(null);
      setPhase("idle");
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(900);
    await g.move(cardRefs.current[1], 900);
    await g.click();
    await g.wait(2000);
    await g.move(backRef.current, 800);
    await g.click();
    await g.wait(1300);
    await g.move(cardRefs.current[2], 800);
    await g.click();
    await g.wait(1600);
  });

  const w = open !== null ? WORK[open] : null;
  return (
    <div ref={frameRef} className={cx(t.frame, s.zt, phase === "in" && s.zIn, phase === "out" && s.zOut)} style={{ ["--ox" as string]: `${origin.x}%`, ["--oy" as string]: `${origin.y}%` }}>
      {!w && (
        <div ref={indexRef} className={s.ztIndex}>
          <header>
            <b>Norte</b>
            <span>Architecture and interiors</span>
          </header>
          <h3>Old buildings, new lives.</h3>
          <div className={s.ztGrid}>
            {WORK.map((x, i) => (
              <button
                key={x.name}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                type="button"
                onClick={() => go(i)}
              >
                <img src={m(x.pic)} alt="" />
                <b>{x.name}</b>
                <small>{x.kind}</small>
              </button>
            ))}
          </div>
        </div>
      )}
      {w && (
        <article className={s.ztPage}>
          <img src={m(w.pic)} alt="" />
          <div>
            <button ref={backRef} type="button" onClick={back}>
              ← All work
            </button>
            <small>{w.kind}</small>
            <h4>{w.name}</h4>
            <p>{w.text}</p>
          </div>
        </article>
      )}
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
