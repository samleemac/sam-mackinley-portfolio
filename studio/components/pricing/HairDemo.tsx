"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { along, BANDS, hairs, locks, sway, TONES, type Hair, type Lock } from "./hair";
import s from "./hair.module.css";

/* ------------------------------------------------------------------ */
/* P1. By the centimetre. A hairdresser's price list usually starts by    */
/* asking whether you're a man. This one asks how long your hair is, and   */
/* the hair itself is how you answer: pull it down to your waist, or take  */
/* it up to your ears and watch the difference land on the floor.          */
/* ------------------------------------------------------------------ */

const CUTS = [
  { at: 1.72, to: "Ears", price: 22, time: "Half an hour", say: "In and out. You could park badly." },
  { at: 2.42, to: "Chin", price: 28, time: "40 minutes", say: "Time for a coffee, but not for a crisis." },
  { at: 3.3, to: "Shoulders", price: 34, time: "50 minutes", say: "What most people have, and hardly anybody wants." },
  { at: 4.55, to: "Shoulder blades", price: 42, time: "An hour and ten", say: "We’ll need the second towel." },
  { at: 5.95, to: "Waist", price: 50, time: "An hour and a half", say: "Bring a book. We’ll want to know everything." },
];
const FIRST = 2;
const TOP = CUTS[0].at - 0.05;
const END = CUTS[CUTS.length - 1].at + 0.1;
const near = (y: number) => CUTS.reduce((b, c, i) => (Math.abs(c.at - y) < Math.abs(CUTS[b].at - y) ? i : b), 0);
/** Dark to light, and none of them quite the same red. */
const COLOURS = [
  ["#3b0d08", "#8c2f12", "#e9873f"],
  ["#4a1109", "#a83c14", "#f7a157"],
  ["#5a160a", "#b94817", "#ffb870"],
  ["#430f0a", "#99350f", "#ee8f45"],
  ["#651c0c", "#c9541c", "#ffc684"],
  ["#36100c", "#7d2a13", "#d97433"],
];
type Bit = { x: number; y: number; vx: number; vy: number; a: number; va: number; l: number; b: number; tone: number };

export function HairDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const cutRef = useRef<HTMLDivElement>(null);
  const [cut, setCut] = useState(FIRST);
  const [asked, setAsked] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    /** Half a head, in screen pixels, and where the crown is. */
    q: 60,
    x: 0,
    y: 0,
    cut: FIRST,
    to: CUTS[FIRST].at,
    len: { x: CUTS[FIRST].at, v: 0 } as Spring,
    snip: 0,
    wind: 0,
    locks: [] as Lock[],
    hairs: [] as Hair[],
    ink: [] as CanvasGradient[],
    bits: [] as Bit[],
    last: null as null | { x: number; y: number },
    time: 0,
    calm: 0,
    left: 15,
  });

  /** Neck, shoulders and the cape. */
  const body = (g: CanvasRenderingContext2D) => {
    const c = st.current;
    const foot = (c.h - c.y) / c.q + 0.3;
    g.fillStyle = "#e9a884";
    g.beginPath();
    g.moveTo(-0.52, 1.5);
    g.bezierCurveTo(-0.5, 2.4, -0.56, 2.7, -1.1, 3.05);
    g.lineTo(1.1, 3.05);
    g.bezierCurveTo(0.56, 2.7, 0.5, 2.4, 0.52, 1.5);
    g.fill();
    const nk = g.createLinearGradient(0, 1.6, 0, 2.6);
    nk.addColorStop(0, "rgb(90 20 30 / 0.6)");
    nk.addColorStop(1, "rgb(90 20 30 / 0)");
    g.fillStyle = nk;
    g.fill();
    // Ears, for when there's nothing over them.
    g.fillStyle = "#e09a76";
    for (const m of [-1, 1]) {
      g.beginPath();
      g.ellipse(m * 1.02, 1.62, 0.13, 0.27, m * 0.14, 0, 7);
      g.fill();
    }
    const cape = new Path2D();
    cape.moveTo(-0.66, 2.62);
    cape.bezierCurveTo(-1.1, 2.98, -2.1, 3.02, -2.42, 3.7);
    cape.bezierCurveTo(-2.75, 4.6, -3.1, 6, -3.3, foot);
    cape.lineTo(3.3, foot);
    cape.bezierCurveTo(3.1, 6, 2.75, 4.6, 2.42, 3.7);
    cape.bezierCurveTo(2.1, 3.02, 1.1, 2.98, 0.66, 2.62);
    cape.quadraticCurveTo(0, 2.86, -0.66, 2.62);
    g.fillStyle = "#fffaf0";
    g.fill(cape);
    g.save();
    g.clip(cape);
    g.lineWidth = 0.15;
    g.strokeStyle = "#ffd23f";
    for (let i = -11; i <= 11; i++) {
      g.beginPath();
      g.moveTo(i * 0.075, 2.5);
      g.bezierCurveTo(i * 0.2, 3.4, i * 0.26, 4.6, i * 0.3, foot);
      g.stroke();
    }
    // Folds.
    for (const [a, b] of [[-0.9, -1.7], [0.95, 1.8], [-1.6, -2.7], [1.7, 2.75], [0.1, 0.2]]) {
      const f = g.createLinearGradient(b - 0.34, 0, b + 0.3, 0);
      f.addColorStop(0, "rgb(74 30 110 / 0)");
      f.addColorStop(0.6, "rgb(74 30 110 / 0.17)");
      f.addColorStop(1, "rgb(74 30 110 / 0)");
      g.fillStyle = f;
      g.beginPath();
      g.moveTo(a - 0.05, 3);
      g.lineTo(b - 0.36, foot);
      g.lineTo(b + 0.34, foot);
      g.lineTo(a + 0.08, 3);
      g.fill();
    }
    g.restore();
    g.fillStyle = "#2a1145";
    g.beginPath();
    g.moveTo(-0.68, 2.6);
    g.quadraticCurveTo(0, 2.86, 0.68, 2.6);
    g.lineTo(0.66, 2.76);
    g.quadraticCurveTo(0, 3.02, -0.66, 2.76);
    g.fill();
  };

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.w || !c.locks.length) return;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    g.save();
    g.translate(c.x, c.y);
    g.scale(c.q, c.q);
    body(g);
    // Its shadow on the cape, then the hair underneath the hair.
    const P = { x: 0, y: 0 };
    const mass = (dx: number, dy: number, col: string) => {
      const edge = (q: Hair, up: boolean) => {
        for (let i = 0; i <= 20; i++) {
          const v = up ? 2 - i * 0.1 : i * 0.1;
          along(c.locks, q, v, P);
          g.lineTo(P.x + dx, P.y + dy);
        }
      };
      const one = { a: 0, f: 0.15, tone: 0, band: 0, long: 1, ph: 0, amp: 0, side: 0 };
      g.fillStyle = col;
      g.beginPath();
      edge(one, false);
      for (let a = 0; a < c.locks.length - 1; a++) {
        along(c.locks, { ...one, a, f: 0.5 }, 2, P);
        g.lineTo(P.x + dx, P.y + dy);
      }
      edge({ ...one, a: c.locks.length - 2, f: 0.85 }, true);
      g.fill();
    };
    mass(0.13, 0.11, "rgb(74 30 90 / 0.14)");
    mass(0.07, 0.06, "rgb(74 30 90 / 0.2)");
    mass(0, 0, "#3a0c08");
    // Then all of it, a colour at a time.
    const paths = c.ink.map(() => new Path2D());
    for (const q of c.hairs) {
      const p = paths[q.tone * BANDS + q.band];
      along(c.locks, q, 0, P);
      p.moveTo(P.x, P.y);
      for (let i = 1; i <= 26; i++) {
        along(c.locks, q, i < 10 ? i / 9 : 1 + ((i - 9) / 17) * 1, P);
        p.lineTo(P.x, P.y);
      }
    }
    g.lineJoin = g.lineCap = "round";
    c.ink.forEach((ink, i) => {
      g.strokeStyle = ink;
      g.lineWidth = [0.05, 0.03, 0.022, 0.036, 0.016, 0.055][Math.floor(i / BANDS)];
      g.stroke(paths[i]);
    });
    g.restore();
    // What's come off.
    g.lineCap = "round";
    for (const b of c.bits) {
      g.strokeStyle = COLOURS[b.tone][1];
      g.lineWidth = Math.max(1.2, c.q * 0.026);
      const [dx, dy] = [Math.cos(b.a) * b.l, Math.sin(b.a) * b.l];
      g.beginPath();
      g.moveTo(b.x - dx, b.y - dy);
      g.quadraticCurveTo(b.x + Math.cos(b.a + 1.57) * b.b, b.y + Math.sin(b.a + 1.57) * b.b, b.x + dx, b.y + dy);
      g.stroke();
    }
    const y = c.y + c.len.x * c.q;
    if (lineRef.current) lineRef.current.style.transform = `translateY(${y}px)`;
    if (cutRef.current) cutRef.current.style.setProperty("--open", `${10 + 13 * Math.abs(Math.sin(c.snip))}deg`);
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w || !c.locks.length) return false;
    if (!full) c.left -= dt;
    c.time += dt;
    const was = c.len.x;
    spring(c.len, c.to, 90, 17, dt);
    const d = c.len.x - was;
    c.snip += Math.abs(d) * 16;
    if (d < -0.004 && c.len.x - c.to > 0.02) {
      // Shorter. The rest of it has to go somewhere.
      const n = Math.min(16, Math.ceil(-d * 60));
      for (let i = 0; i < n && c.bits.length < 420; i++) {
        const u = Math.random() * 2 - 1;
        c.bits.push({ x: c.x + u * 1.15 * c.q, y: c.y + (c.len.x + Math.random() * 0.2) * c.q, vx: u * 30 + (Math.random() - 0.5) * 60, vy: 30 + Math.random() * 60, a: 1.57 + (Math.random() - 0.5) * 0.5, va: (Math.random() - 0.5) * 9, l: c.q * (0.07 + Math.random() * 0.17), b: c.q * (Math.random() - 0.5) * 0.17, tone: Math.floor(Math.random() * TONES) });
      }
    }
    const floor = c.h - 3;
    c.bits.forEach((b) => {
      if (b.y >= floor) return;
      b.vy += 620 * dt;
      b.vy *= Math.exp(-dt * 1.7);
      b.vx *= Math.exp(-dt * 1.4);
      b.vx += Math.sin(c.time * 7 + b.l * 9) * 60 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.a += b.va * dt;
      if (b.y >= floor) {
        // Lands flat, and stays there till somebody sweeps up.
        b.y = floor - Math.random() * c.q * 0.1;
        b.a = (Math.random() - 0.5) * 0.7;
        b.vy = 0;
        b.y = Math.max(b.y, floor - 8) + 8;
      }
    });
    c.wind *= Math.exp(-dt * 5);
    const air = (c.left > 0 ? Math.sin(c.time * 1.3) * 0.6 + Math.sin(c.time * 2.9) * 0.25 : 0) + c.wind;
    const most = sway(c.locks, c.len.x, air, Math.min(dt, 1 / 40));
    c.calm = most < 0.02 && settled(c.len, c.to, 0.001) ? c.calm + dt : 0;
    draw();
    return c.left > 0 || c.calm < 0.4 || c.bits.some((b) => b.y < floor);
  });

  useEffect(() => {
    const c = st.current;
    c.locks = locks();
    c.hairs = hairs(620);
    for (let i = 0; i < 160; i++) sway(c.locks, c.len.x, 0, 1 / 60);
    draw();
    wake();
    // Built once: everything it calls reads the ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    c.w = w;
    c.h = h;
    c.k = fit(canvasRef.current, w, h, 2.4e6);
    const up = w < h;
    c.q = up ? Math.min(h * 0.085, w * 0.158) : Math.min(h * 0.144, w * 0.092);
    c.x = w * (up ? 0.37 : 0.57);
    c.y = h * (up ? 0.17 : 0.055);
    c.bits = [];
    const g = canvasRef.current?.getContext("2d");
    if (g) {
      // One light, high up behind her: a ring of it round the crown, and another lower down.
      c.ink = COLOURS.flatMap(([dark, mid, lit]) =>
        Array.from({ length: BANDS }, (_, b) => {
          const o = b * b * 0.022;
          const f = g.createLinearGradient(0, 0, 0, 6.2);
          const at = (y: number, col: string) => f.addColorStop(clamp((y + o) / 6.2), col);
          at(0, dark);
          at(0.3, mid);
          at(0.62, lit);
          at(0.82, lit);
          at(1.2, mid);
          at(1.75, dark);
          at(2.5, mid);
          at(3.3, lit);
          at(3.9, mid);
          at(5.2, mid);
          at(6, dark);
          return f;
        }),
      );
    }
    const f = frameRef.current;
    if (f) {
      f.style.setProperty("--hx", `${c.x}px`);
      f.style.setProperty("--hy", `${c.y}px`);
      f.style.setProperty("--hq", `${c.q}px`);
    }
    draw();
    wake();
  });

  const pull = (y: number) => {
    const c = st.current;
    c.to = clamp(y, TOP, END);
    c.left = Math.max(c.left, 5);
    c.calm = 0;
    const n = near(c.to);
    if (n !== c.cut) {
      c.cut = n;
      setCut(n);
      setAsked(false);
    }
    if (still()) {
      c.len = { x: c.to, v: 0 };
      for (let i = 0; i < 160; i++) sway(c.locks, c.to, 0, 1 / 60);
      draw();
    } else wake();
  };

  useReset(playKey, () => {
    const c = st.current;
    c.bits = [];
    c.left = 15;
    c.len = { x: CUTS[FIRST].at, v: 0 };
    c.last = null;
    pull(CUTS[FIRST].at);
  });
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(900);
    const c = st.current;
    const at = (y: number, x = 0.2): [number, number] => [(c.x + x * c.q) / c.w, (c.y + y * c.q) / c.h];
    await g.move(at(CUTS[2].at), 800);
    await g.move(at(CUTS[4].at, -0.3), 1700);
    await g.wait(1700);
    await g.move(at(CUTS[3].at, 0.9), 900);
    await g.move(at(CUTS[0].at, 0.5), 1500);
    await g.wait(2300);
    await g.move(at(CUTS[1].at, -0.8), 900);
    await g.wait(1700);
    await g.move(frameRef.current?.querySelector("[data-go]") ?? null, 900);
    await g.click();
  });

  const p = CUTS[cut];
  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.hr)}
      onPointerDown={(e) => {
        if ((e.target as Element).closest("[data-ui]")) return;
        const c = st.current;
        pull((localPoint(frameRef.current!, e.clientX, e.clientY).y - c.y) / c.q);
      }}
      onPointerMove={(e) => {
        const c = st.current;
        const f = frameRef.current;
        if (!f || (e.target as Element).closest("[data-ui]")) return;
        const q = localPoint(f, e.clientX, e.clientY);
        const l = c.last ?? q;
        c.last = q;
        if (!still()) c.wind = clamp(c.wind + ((q.x - l.x) / c.q) * 26, -46, 46);
        if (Math.abs(q.x - c.x) > c.q * 3.3) return;
        pull((q.y - c.y) / c.q);
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
      <div ref={lineRef} className={s.line} aria-hidden="true">
        <div ref={cutRef} className={s.shears}>
          <svg viewBox="-46 -34 92 68">
            {[1, -1].map((m) => (
              <g key={m} className={m > 0 ? s.blade : s.other}>
                <path d={`M-44 0 L4 ${-5 * m} L6 ${3 * m} Z`} fill="#f4f6fa" stroke="#2a1145" strokeWidth="2" strokeLinejoin="round" />
                <path d={`M4 ${-1 * m} L20 ${8 * m}`} stroke="#2a1145" strokeWidth="6" strokeLinecap="round" />
                <circle cx="29" cy={15 * m} r="9.5" fill="none" stroke="#2a1145" strokeWidth="5.5" />
              </g>
            ))}
            <circle r="2.6" fill="#2a1145" />
          </svg>
        </div>
      </div>
      <header className={s.head}>
        <p>Peluquería Rosalía</p>
        <h3>We charge by the centimetre, not by who’s underneath.</h3>
      </header>
      <div className={s.cuts} data-ui>
        {CUTS.map((c, i) => (
          <button key={c.to} type="button" aria-pressed={i === cut} style={{ "--at": c.at } as CSSProperties} onClick={() => pull(c.at)}>
            <span>{c.to}</span> <b>€{c.price}</b>
          </button>
        ))}
      </div>
      <div className={s.bill} data-ui>
        <p className={s.price} aria-live="polite">
          <span key={cut}>€{p.price}</span>
          <small>
            <b>{p.time}</b>
            <span>Wash, cut and dry</span>
          </small>
        </p>
        <p className={s.say}>{p.say}</p>
        <button type="button" data-go onClick={() => setAsked(true)}>
          {asked ? "Demo only" : "Book a chair"}
        </button>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
