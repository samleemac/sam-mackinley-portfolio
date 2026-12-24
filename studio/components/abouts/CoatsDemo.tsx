"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { brush, COAT, hang, swing, wardrobe, type Cloth } from "./coats";
import s from "./coats.module.css";

/* ------------------------------------------------------------------ */
/* A3. Who's in. You learn who works somewhere from the pegs by the door */
/* before you've met any of them. If the coat's there, so are they. Take */
/* one down to find out whose it is and what to ask them. One peg's       */
/* empty, which is a nicer way to say you're hiring.                     */
/* ------------------------------------------------------------------ */

const TEAM = [
  { name: "Rita", job: "Roofs", coat: "Owns the only umbrella in the office too. She’ll stand in your loft in a storm and come down smiling, because now she knows.", ask: "Ask her why it leaks" },
  { name: "Senén", job: "Retired, twice", coat: "Seventy-four. Comes in on Tuesdays to tell us we’ve drawn the stairs wrong. He’s been right every time.", ask: "Ask him about stairs" },
  { name: "Bruno", job: "On site", coat: "The paint’s from your neighbour’s kitchen. He’s the one who rings at eight to say what’s happening that day.", ask: "Ask him when it’ll be done" },
  { name: "Olga", job: "Money", coat: "That scarf’s the only extravagant thing about her. You’ll get a price, and then you’ll get a bill, and they’ll match.", ask: "Ask her what it costs" },
  { name: "Trufa", job: "Site visits", coat: "Four years old, part spaniel. Finds the one patch of wet cement every single time.", ask: "Don’t ask her anything" },
];
const FREE = TEAM.length;

export function CoatsDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pick, setPick] = useState(-1);
  const [asked, setAsked] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    /** Screen pixels to one of a coat's own. */
    z: 1,
    pick: -1,
    gl: null as ReturnType<typeof wardrobe>,
    cloth: [] as Cloth[],
    pegs: [] as { x: number; y: number }[],
    show: { x: 0, y: 0, z: 1.4 },
    x: TEAM.map(() => ({ x: 0, v: 0 }) as Spring),
    y: TEAM.map(() => ({ x: 0, v: 0 }) as Spring),
    near: TEAM.map(() => ({ x: 0, v: 0 }) as Spring),
    calm: 0,
    last: null as null | { x: number; y: number },
  });

  const paint = () => {
    const c = st.current;
    if (!c.gl || !c.cloth.length) return;
    c.gl.clear();
    const dim = Math.max(...c.near.map((n) => n.x));
    // Whoever's off the peg is in front.
    const order = c.cloth.map((_, i) => i).sort((a, b) => c.near[a].x - c.near[b].x);
    for (const i of order) c.gl.one(i, c.cloth[i], c.z * c.k, 1 + c.near[i].x * (c.show.z - 1), (dim - c.near[i].x) * 0.42);
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.cloth.length) return false;
    let busy = false;
    let most = 0;
    c.cloth.forEach((q, i) => {
      const on = c.pick === i;
      const to = on ? c.show : c.pegs[i];
      const was = [c.x[i].x, c.y[i].x];
      spring(c.x[i], to.x, 58, 13, dt);
      spring(c.y[i], to.y, 58, 13, dt);
      spring(c.near[i], on ? 1 : 0, 58, 13, dt);
      q.ax = c.x[i].x;
      q.ay = c.y[i].x;
      if (!settled(c.x[i], to.x, 0.1) || !settled(c.near[i], on ? 1 : 0, 0.002)) busy = true;
      // Most of the cloth goes with it. The rest catches up.
      const dx = c.x[i].x - was[0];
      const dy = c.y[i].x - was[1];
      if (dx || dy)
        for (let k = 0; k < q.p.length; k += 3) {
          q.p[k] += dx * 0.72;
          q.o[k] += dx * 0.72;
          q.p[k + 1] += dy * 0.9;
          q.o[k + 1] += dy * 0.9;
        }
      most = Math.max(most, swing(q, Math.min(dt, 1 / 40)));
    });
    c.calm = most < 26 && !busy ? c.calm + dt : 0;
    paint();
    return c.calm < 0.5;
  });

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const c = st.current;
    const build = () => {
      c.gl = wardrobe(cv);
      paint();
      wake();
    };
    build();
    const lost = (e: Event) => {
      e.preventDefault();
      c.gl = null;
    };
    cv.addEventListener("webglcontextlost", lost);
    cv.addEventListener("webglcontextrestored", build);
    return () => {
      cv.removeEventListener("webglcontextlost", lost);
      cv.removeEventListener("webglcontextrestored", build);
      c.gl = null;
    };
    // Built once: everything it calls reads the ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    c.w = w;
    c.h = h;
    c.k = fit(canvasRef.current, w, h, 2.4e6);
    const up = w < h;
    const low = !up && h < 430;
    // Two rails on a phone, one on anything wider.
    const rails = up ? [0.17, 0.535] : [low ? 0.2 : 0.235];
    c.z = up ? Math.min((h * 0.3) / COAT.h, (w * 0.38) / COAT.w) : Math.min((h * (low ? 0.76 : 0.72)) / COAT.h, (w * 0.2) / COAT.w);
    const pegs = Array.from({ length: FREE + 1 }, (_, i) => (up ? { x: w * [0.19, 0.5, 0.81][i % 3], y: h * rails[Math.floor(i / 3)] } : { x: w * (0.105 + i * 0.158), y: h * rails[0] }));
    c.pegs = pegs.map((p) => ({ x: p.x / c.z, y: p.y / c.z }));
    c.show = up ? { x: (w * 0.5) / c.z, y: (h * 0.06) / c.z, z: Math.min(2, (h * 0.6) / (COAT.h * c.z)) } : { x: (w * (low ? 0.24 : 0.25)) / c.z, y: (h * 0.02) / c.z, z: Math.min(1.5, (h * 1.02) / (COAT.h * c.z)) };
    const f = frameRef.current;
    if (f) {
      f.style.setProperty("--z", `${c.z}px`);
      pegs.forEach((p, i) => {
        f.style.setProperty(`--x${i}`, `${p.x}px`);
        f.style.setProperty(`--y${i}`, `${p.y}px`);
      });
    }
    c.cloth = TEAM.map((_, i) => {
      const at = i === c.pick ? c.show : c.pegs[i];
      c.x[i] = { x: at.x, v: 0 };
      c.y[i] = { x: at.y, v: 0 };
      return hang(at.x, at.y, [1.4, 2.4, 1.8, 2.2, 1.1][i]);
    });
    for (let n = 0; n < 60; n++) c.cloth.forEach((q) => swing(q, 1 / 60));
    paint();
    wake();
  });

  const take = (i: number) => {
    const c = st.current;
    c.pick = i;
    c.calm = 0;
    setPick(i);
    setAsked(false);
    if (still()) {
      TEAM.forEach((_, k) => {
        const at = k === i ? c.show : c.pegs[k];
        c.x[k] = { x: at.x, v: 0 };
        c.y[k] = { x: at.y, v: 0 };
        c.near[k] = { x: k === i ? 1 : 0, v: 0 };
        c.cloth[k] = hang(at.x, at.y, 2);
        for (let n = 0; n < 60; n++) swing(c.cloth[k], 1 / 60);
      });
      paint();
    } else wake();
  };

  useReset(playKey, () => take(-1));
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(900);
    const c = st.current;
    const up = c.w < c.h;
    // Past the lot of them first, close enough to set them going.
    await g.move([0.03, up ? 0.36 : 0.62], 500);
    await g.move([0.96, up ? 0.38 : 0.6], 1500);
    await g.wait(700);
    for (const [i, hold] of [[0, 3200], [3, 3200], [5, 2400]]) {
      await g.move(f.querySelector(`[data-peg="${i}"]`), 800);
      await g.click();
      await g.wait(hold);
      await g.move(f.querySelector("[data-back]"), 600);
      await g.click();
      await g.wait(700);
    }
  });

  /** Back on its peg, and the keyboard goes back with it. */
  const back = () => {
    const peg = frameRef.current?.querySelector<HTMLElement>(`[data-peg="${pick}"]`);
    take(-1);
    if (!playKey) requestAnimationFrame(() => peg?.focus({ preventScroll: true }));
  };

  const w = pick >= 0 && pick < FREE ? TEAM[pick] : null;
  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.ct, pick >= 0 && s.out)}
      onPointerMove={(e) => {
        const c = st.current;
        const f = frameRef.current;
        if (!f || still()) return;
        const p = localPoint(f, e.clientX, e.clientY);
        const l = c.last ?? p;
        c.last = p;
        const dx = (p.x - l.x) / c.z;
        const dy = (p.y - l.y) / c.z;
        if (Math.abs(dx) + Math.abs(dy) < 0.5 || Math.abs(dx) > 160) return;
        c.cloth.forEach((q, i) => {
          const size = 1 + c.near[i].x * (c.show.z - 1);
          brush(q, q.ax + (p.x / c.z - q.ax) / size, q.ay + (p.y / c.z - q.ay) / size, dx / size, dy / size, 105);
        });
        c.calm = 0;
        wake();
      }}
    >
      <header className={s.head}>
        <p className={s.brand}>
          <b>Estudio Lousa</b> architects
        </p>
        <h3>If the coat’s here, so are they.</h3>
      </header>
      <svg className={s.boots} viewBox="0 0 150 120" aria-hidden="true">
        <path d="M12 8h40l3 66c4 9 24 12 29 24v13H14z" fill="#1d7a4c" />
        <path d="M14 101h70v11H14zM12 8h40l1 13H12z" fill="#0f4f30" />
        <path d="M70 12h38l4 62c5 9 24 12 28 24v13H72z" fill="#25935c" />
        <path d="M72 101h68v11H72zM70 12h38l1 13H70z" fill="#0f4f30" />
        <path d="M22 28v58M80 32v54" stroke="#fff" strokeOpacity=".3" strokeWidth="5" strokeLinecap="round" />
      </svg>
      <svg className={s.bowl} viewBox="0 0 150 70" aria-hidden="true">
        <path d="M22 12h106l18 52H4z" fill="#fbfaf4" />
        <ellipse cx="75" cy="13" rx="53" ry="9" fill="#d9d5c6" />
        <ellipse cx="75" cy="15" rx="44" ry="6" fill="#5aa9d2" />
        <text x="75" y="51" textAnchor="middle" fontSize="23" fontWeight="800" fill="#d5583a">
          TRUFA
        </text>
      </svg>
      <div className={s.rail} />
      <div className={cx(s.rail, s.second)} />
      {Array.from({ length: FREE + 1 }, (_, i) => (
        <i key={i} className={s.peg} style={{ "--x": `var(--x${i})`, "--y": `var(--y${i})` } as CSSProperties} />
      ))}
      <canvas ref={canvasRef} aria-hidden="true" />
      {Array.from({ length: FREE + 1 }, (_, i) => (
        <button
          key={i}
          type="button"
          data-peg={i}
          aria-expanded={pick === i}
          tabIndex={pick >= 0 ? -1 : 0}
          className={cx(s.spot, i === FREE && s.free)}
          style={{ "--x": `var(--x${i})`, "--y": `var(--y${i})` } as CSSProperties}
          onClick={() => take(i)}
        >
          <span>{i === FREE ? "This one’s free" : TEAM[i].name}</span>
        </button>
      ))}
      {pick >= 0 && (
        <div key={pick} className={cx(s.card, !w && s.hire)} role="group" aria-live="polite">
          <h4>{w ? w.name : "You?"}</h4>
          <p className={s.job}>{w ? w.job : "Somebody who can draw a staircase"}</p>
          <p>{w ? w.coat : "We’ve had this peg spare since October. Four days a week, Fridays are yours, and Senén will check your stairs."}</p>
          <div>
            <button type="button" className={s.go} onClick={() => setAsked(true)}>
              {asked ? "Demo only" : w ? w.ask : "Hang your coat up"}
            </button>
            <button type="button" data-back autoFocus={!playKey} onClick={back}>
              {w ? "Put it back" : "Just looking"}
            </button>
          </div>
        </div>
      )}
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
