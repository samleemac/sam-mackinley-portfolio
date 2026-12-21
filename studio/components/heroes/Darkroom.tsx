"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */
import { useCallback, useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { reduce, useVisibleLoop } from "../remade/loop";
import { makeTray, type Tray } from "./tray";
import s from "./photoheroes.module.css";

/* ------------------------------------------------------------------ */
/* PH5. Darkroom. Under a red safelight a sheet of paper lies in the    */
/* developer tray. The liquid is simulated (tray.ts), and so is the     */
/* print: where you stir, fresh developer reaches the paper and that    */
/* part comes up first, shadows before highlights. When it's done it's  */
/* pegged on the line to dry and a fresh sheet drops in.                */
/* ------------------------------------------------------------------ */

const PRINTS = [
  { id: "lisbon-tower", city: "Lisbon", title: "Up on the roof" },
  { id: "canal", city: "England", title: "Mist on the canal" },
  { id: "boston", city: "Boston", title: "Brownstone morning" },
  { id: "sofia-sun", city: "Sofia", title: "Into the sun" },
  { id: "newyork", city: "New York", title: "Steam on Fifth" },
  { id: "field", city: "Galicia", title: "Late summer meadow" },
];
const at = (n: number) => PRINTS[n % PRINTS.length];
const big = (n: string) => `/studio/media/ph-${n}.webp`;
const small = (n: string) => `/studio/media/ph-${n}-s.webp`;

export function DarkroomHeroDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const trayRef = useRef<HTMLDivElement>(null);
  const liquidRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timeRef = useRef<HTMLElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const tray = useRef<Tray | null>(null);
  const st = useRef({ energy: 0, hold: false, last: null as null | { x: number; y: number }, t: 0, ready: false, fixing: false, phase: 0 });
  const timer = useRef(0);
  const [sheet, setSheet] = useState(0);
  const [run, setRun] = useState(0);
  const [line, setLine] = useState<number[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  const [fixed, setFixed] = useState(false);
  const cur = at(sheet);

  // The canvas follows the tray's own size.
  useEffect(() => {
    const canvas = canvasRef.current;
    const box = liquidRef.current;
    if (!canvas || !box) return;
    const made = makeTray(canvas);
    tray.current = made;
    if (!made) return;
    const fit = () => {
      if (!box.clientWidth) return;
      made.resize(box.clientWidth, box.clientHeight);
      if (reduce()) made.finishAll();
      made.draw();
      const p = made.paper();
      box.style.setProperty("--pw", `${p.w * 100}%`);
      box.style.setProperty("--ph", `${p.h * 100}%`);
    };
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    fit();
    return () => {
      ro.disconnect();
      window.clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      window.clearTimeout(timer.current);
      setSheet(0);
      setLine([]);
      setOpen(null);
      setFixed(false);
      setRun((r) => r + 1);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  // A new sheet goes in as soon as its negative has loaded.
  useEffect(() => {
    let live = true;
    const el = new Image();
    el.onload = () => {
      const tr = tray.current;
      if (!live || !tr) return;
      tr.setPhoto(el);
      if (reduce()) {
        tr.finishAll();
        tr.draw();
        return;
      }
      tr.drop();
      Object.assign(st.current, { t: 0, fixing: false, ready: true });
    };
    el.src = big(cur.id);
    return () => {
      live = false;
    };
  }, [cur.id, run]);

  const finish = useCallback(() => {
    st.current.fixing = true;
    st.current.ready = false;
    tray.current?.lift();
    setFixed(true);
    timer.current = window.setTimeout(() => {
      setLine((l) => [...l.slice(-3), sheet]);
      setSheet((n) => n + 1);
      setFixed(false);
    }, 1300);
  }, [sheet]);

  useVisibleLoop(frameRef, (dt) => {
    const tr = tray.current;
    if (!tr) return;
    const s0 = st.current;
    const k = dt / 16.7;
    if (s0.hold) s0.energy = Math.min(1, s0.energy + 0.05 * k);
    s0.energy *= Math.pow(0.95, k);
    s0.phase += dt / 210;
    const tilt = Math.sin(s0.phase) * s0.energy;
    const p = tr.step(dt, tilt);
    tr.draw();
    if (s0.ready && !s0.fixing) {
      if (s0.energy > 0.05) s0.t += dt;
      if (p >= 1) finish();
    }
    trayRef.current?.style.setProperty("--tilt", `${(tilt * 2.6).toFixed(2)}deg`);
    if (timeRef.current) timeRef.current.textContent = `0:${String(Math.floor(s0.t / 1000)).padStart(2, "0")}`;
    if (ringRef.current) ringRef.current.style.strokeDashoffset = (1 - (s0.fixing ? 1 : p)).toFixed(3);
  });

  const rock = (e: React.PointerEvent) => {
    const box = liquidRef.current?.getBoundingClientRect();
    if (!box?.width) return;
    const pt = { x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height };
    const s0 = st.current;
    if (s0.last) {
      const d = Math.min(0.2, Math.hypot(pt.x - s0.last.x, pt.y - s0.last.y));
      s0.energy = Math.min(1, s0.energy + d * 0.9);
      // Fill in the gaps of a fast stroke, so it leaves a wake and not dots.
      const n = Math.max(1, Math.ceil(d / 0.04));
      for (let i = 1; i <= n; i++) tray.current?.stir(s0.last.x + ((pt.x - s0.last.x) * i) / n, s0.last.y + ((pt.y - s0.last.y) * i) / n, 0.025 + (d / n) * 1.3);
    }
    s0.last = pt;
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1100);
    const spots: [number, number][] = [[0.63, 0.45], [0.81, 0.5], [0.66, 0.62], [0.8, 0.72], [0.63, 0.78], [0.82, 0.42]];
    for (let i = 0; i < 60 && g.alive() && !st.current.fixing; i++) await g.move(spots[i % spots.length], 330);
    await g.wait(2300);
    const peg = frameRef.current?.querySelector("[data-peg]");
    if (peg) {
      await g.move(peg, 900);
      await g.click();
      await g.wait(2400);
      await g.move(frameRef.current?.querySelector("[data-close]") ?? null, 700);
      await g.click();
    }
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.dr)}>
      <span className={s.drLamp} aria-hidden="true" />
      <header className={s.drBar}>
        <b>Plata</b>
        <span>hand-printed photography</span>
        <button type="button" className={s.drBook}>
          Book a shoot
        </button>
      </header>

      <div className={s.drLine} aria-label="Prints drying on the line">
        <span className={s.drString} aria-hidden="true" />
        {line.length === 0 && <small className={s.drEmpty}>Prints dry here</small>}
        {line.map((n, i) => (
          <button key={n} type="button" data-peg className={s.drPeg} style={{ ["--i" as string]: i }} onClick={() => setOpen(n)} aria-label={`Open the print: ${at(n).title}, ${at(n).city}`}>
            <i aria-hidden="true" />
            <img src={small(at(n).id)} alt="" />
          </button>
        ))}
      </div>

      <div className={s.drCopy}>
        <small>Film, printed by hand in Galicia</small>
        <h3>
          Watch it <em>come up.</em>
        </h3>
        <p>Stir the tray. Wherever you move the developer, the picture comes up first. Every print I sell is made like this, one at a time.</p>
        <div className={s.drCtas}>
          <button type="button" className={s.drBook}>
            Book a shoot
          </button>
          <span>Prints from €60</span>
        </div>
      </div>

      <div
        ref={trayRef}
        className={s.drTray}
        onPointerMove={rock}
        onPointerLeave={() => {
          st.current.last = null;
          st.current.hold = false;
        }}
        onPointerDown={(e) => {
          st.current.hold = true;
          rock(e);
          if (e.isTrusted) e.currentTarget.setPointerCapture?.(e.pointerId);
        }}
        onPointerUp={() => (st.current.hold = false)}
        onPointerCancel={() => (st.current.hold = false)}
        role="img"
        aria-label={`A print developing in the tray: ${cur.title}, ${cur.city}`}
      >
        <div ref={liquidRef} className={s.drLiquid}>
          <canvas ref={canvasRef} className={s.drCanvas} />
        </div>
        {fixed && (
          <span className={s.drLift} aria-hidden="true">
            <img src={small(cur.id)} alt="" />
          </span>
        )}
      </div>

      <div className={s.drTimer} aria-hidden="true">
        <svg viewBox="0 0 40 40">
          <circle cx="20" cy="20" r="17" pathLength={1} />
          <circle ref={ringRef} cx="20" cy="20" r="17" pathLength={1} />
        </svg>
        <span>
          <small>Developer</small>
          <b ref={timeRef}>0:00</b>
        </span>
      </div>
      {fixed && (
        <p className={s.drFix} role="status">
          Fixed. Hanging it up to dry.
        </p>
      )}

      {open !== null && (
        <div className={s.drOpen} onClick={() => setOpen(null)}>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={big(at(open).id)} alt={`${at(open).title}, ${at(open).city}`} />
            <figcaption>
              <small>{at(open).city}</small>
              <b>{at(open).title}</b>
              <span>Silver gelatin print, 30 × 40 cm, signed. €60.</span>
              <button type="button" className={s.drBook}>
                Buy this print
              </button>
            </figcaption>
            <button type="button" data-close className={s.drClose} aria-label="Close" onClick={() => setOpen(null)}>
              ×
            </button>
          </figure>
        </div>
      )}
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
