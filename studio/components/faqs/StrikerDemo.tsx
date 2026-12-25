"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { family, fontReady, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { bell, fairground, levelY, mallet, puck, tower, type Tower } from "./fair";
import s from "./striker.module.css";

/* ------------------------------------------------------------------ */
/* Q13. How much of a yes? Hardly any answer is a plain yes or no, so it's  */
/* a strength tester: down comes the hammer, up goes the puck, and it stops */
/* at how much of a yes it really was. A proper one rings the bell.        */
/* ------------------------------------------------------------------ */

const MARKS = [
  { v: 0.08, s: "NO" },
  { v: 0.28, s: "NOT REALLY" },
  { v: 0.5, s: "PROBABLY" },
  { v: 0.71, s: "YES" },
  { v: 0.91, s: "OH YES" },
];
const ASKED = [
  { q: "Will it fit in my garden?", v: 0.5, say: "Probably.", a: "It needs six metres by four, and a gate you could get a piano through." },
  { q: "Do you do birthdays?", v: 1, say: "Oh yes!", a: "Any age. The loudest one we’ve ever done was an eightieth." },
  { q: "Can we keep it overnight?", v: 0.27, say: "Not really.", a: "It’s got a wedding in the morning. It’s always got a wedding in the morning." },
  { q: "Does it plug in at home?", v: 0.72, say: "Yes.", a: "One normal socket. Two if you want the candyfloss as well, and you do." },
  { q: "Is it rigged?", v: 0.09, say: "No.", a: "Everybody hits the edge. Hit the middle of the pad and you’ll ring it." },
];

/** Where he holds the hammer while he waits. */
const REST = 1.15;

type Bit = { x: number; y: number; vx: number; vy: number; a: number; va: number; c: string; t: number };

export function StrikerDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const [pick, setPick] = useState(-1);
  const [told, setTold] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    t: { x: 0, y: 0, T: 0, U: 0 } as Tower,
    back: null as null | HTMLCanvasElement,
    front: null as null | HTMLCanvasElement,
    font: "sans-serif",
    n: -1,
    phase: "rest" as "rest" | "lift" | "fall" | "up" | "hold",
    ham: { x: REST, v: 0 } as Spring,
    squash: { x: 0, v: 0 } as Spring,
    v: 0,
    vv: 0,
    wait: 0,
    swing: { x: 0, v: 0 } as Spring,
    lit: 0,
    glow: 0,
    shake: 0,
    clock: 0,
    bits: [] as Bit[],
  });

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.back || !c.front) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(c.back, 0, 0);
    const j = c.shake * 5;
    const ox = Math.sin(c.clock * 90) * j;
    g.setTransform(c.k, 0, 0, c.k, ox * c.k, 0);
    bell(g, c.t, c.swing.x, c.lit);
    g.drawImage(c.front, 0, 0, c.front.width / c.k, c.front.height / c.k);
    // Bulbs up both sides, lit as far as it's got.
    const { x, U } = c.t;
    const N = 15;
    for (let i = 0; i < N; i++) {
      const q = i / (N - 1);
      const y = levelY(c.t, q);
      const on = c.phase === "rest" ? (Math.floor(c.clock * 7) + i) % 5 === 0 : q <= Math.max(c.v, 0) + 0.02 ? 1 : 0;
      for (const sd of [-1, 1]) {
        const bx = x + sd * U * 0.475;
        if (on) {
          const f = g.createRadialGradient(bx, y, 0, bx, y, U * 0.2);
          f.addColorStop(0, "rgba(255,225,140,.85)");
          f.addColorStop(1, "rgba(255,190,80,0)");
          g.fillStyle = f;
          g.fillRect(bx - U * 0.2, y - U * 0.2, U * 0.4, U * 0.4);
        }
        g.fillStyle = on ? "#fff6d0" : "#7d2233";
        g.beginPath();
        g.arc(bx, y, U * 0.032, 0, 7);
        g.fill();
      }
    }
    puck(g, c.t, Math.max(0, c.v));
    mallet(g, c.t, c.ham.x, Math.max(0, c.squash.x));
    for (const p of c.bits) {
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.a);
      g.scale(1, Math.sin(p.a * 2.3));
      g.fillStyle = p.c;
      g.fillRect(-4.5, -3, 9, 6);
      g.restore();
    }
    if (boardRef.current) boardRef.current.style.setProperty("--at", `${levelY(c.t, c.n >= 0 ? ASKED[c.n].v * 0.93 : 0.5).toFixed(1)}px`);
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    c.clock += dt;
    const goal = c.n >= 0 ? ASKED[c.n].v : 0;
    const G = 5.2;
    if (c.phase === "lift") {
      spring(c.ham, 1.95, 150, 17, dt);
      // The last one drops back while he winds up.
      c.vv -= G * dt;
      c.v = Math.max(0, c.v + c.vv * dt);
      if (c.v === 0) c.vv = 0;
      c.wait -= dt;
      if (c.wait <= 0 && c.ham.x > 1.8) {
        c.phase = "fall";
        c.ham.v = 0;
      }
    } else if (c.phase === "fall") {
      c.ham.v -= 95 * dt;
      c.ham.x += c.ham.v * dt;
      if (c.ham.x <= 0) {
        c.ham = { x: 0, v: 3.2 };
        c.squash = { x: 1, v: 0 };
        c.shake = 1;
        c.phase = "up";
        c.v = 0;
        // Thrown just hard enough to get there.
        c.vv = Math.sqrt(2 * G * Math.min(goal, 1)) * (goal >= 1 ? 1.12 : 1);
      }
    } else if (c.phase === "up") {
      spring(c.ham, REST, 46, 9, dt);
      c.vv -= G * dt;
      c.v += c.vv * dt;
      if (goal >= 1 && c.v >= 1) {
        c.v = 1;
        c.vv = 0;
        c.phase = "hold";
        c.swing.v = 11;
        c.lit = 1;
        c.shake = 0.8;
        const y = levelY(c.t, 1);
        for (let i = 0; i < 90; i++) {
          const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.7;
          const sp = c.h * (0.35 + Math.random() * 0.8);
          c.bits.push({ x: c.t.x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.7, a: Math.random() * 6, va: Math.random() * 14 - 7, c: ["#ffd84a", "#ff5d6c", "#4fd0c4", "#fff4d8", "#ff9a3d"][i % 5], t: 0 });
        }
        setTold(true);
      } else if (c.vv <= 0) {
        // And there it stays. It's a kinder machine than most.
        c.v = goal;
        c.vv = 0;
        c.phase = "hold";
        setTold(true);
      }
    } else spring(c.ham, REST, 46, 9, dt);
    spring(c.squash, 0, 300, 18, dt);
    spring(c.swing, 0, 95, 1.9, dt);
    c.lit = Math.max(goal >= 1 && c.phase === "hold" ? 0.45 : 0, c.lit - dt * 0.6);
    c.shake = Math.max(0, c.shake - dt * 3.2);
    c.bits = c.bits.filter((p) => {
      p.t += dt;
      p.vy += c.h * 0.95 * dt;
      p.vx *= Math.exp(-dt * 1.3);
      p.vy *= Math.exp(-dt * 1.6);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.a += p.va * dt;
      return p.y < c.h + 10;
    });
    draw();
    return (c.phase !== "hold" && c.phase !== "rest") || (c.phase === "rest" && !still() && c.clock < 14) || c.bits.length > 0 || c.shake > 0 || !settled(c.swing, 0, 0.004) || !settled(c.ham, REST, 0.003);
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const f = frameRef.current;
    if (!f) return;
    c.w = w;
    c.h = h;
    c.k = fit(canvasRef.current, w, h);
    const up = w < h;
    const small = up && h < 660;
    const gy = up ? h - 5 * Math.max(44, h * 0.052) - 34 : h * 0.93;
    const top = up ? (small ? 66 : 128) : h * 0.035;
    const T = gy - top;
    c.t = { x: up ? w * 0.27 : w * 0.565, y: gy, T, U: up ? Math.min(w * 0.27, T * 0.27) : Math.min(w * 0.125, T * 0.24) };
    f.style.setProperty("--tx", `${(c.t.x + c.t.U * 0.72).toFixed(1)}px`);
    f.style.setProperty("--gy", `${gy.toFixed(1)}px`);
    c.font = family(f, "--fq-bungee");
    c.back = fairground(w, h, gy, c.k);
    const make = () => {
      c.front = tower(c.t, w, h, c.k, c.font, MARKS);
      draw();
    };
    make();
    fontReady(f, "--fq-bungee").then(() => frameRef.current && make());
    wake();
  });

  const ask = (n: number) => {
    const c = st.current;
    c.n = n;
    setPick(n);
    setTold(false);
    if (n < 0) {
      c.phase = "rest";
      c.v = 0;
      c.vv = 0;
      c.clock = 0;
      c.bits = [];
      c.lit = 0;
      wake();
      return;
    }
    if (still()) {
      c.phase = "hold";
      c.v = ASKED[n].v;
      c.lit = c.v >= 1 ? 0.6 : 0;
      c.ham = { x: REST, v: 0 };
      setTold(true);
      draw();
      return;
    }
    c.phase = "lift";
    c.wait = 0.3;
    c.vv = 0;
    wake();
  };
  useReset(playKey, () => ask(-1));
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(1200);
    for (const [n, hold] of [[0, 3600], [2, 3600], [1, 4600], [4, 3000]]) {
      await g.move(f.querySelector(`[data-ask="${n}"]`), 750);
      await g.click();
      await g.wait(hold);
    }
  });

  const now = pick >= 0 ? ASKED[pick] : null;
  return (
    <div ref={frameRef} className={cx(t.frame, s.st)}>
      <canvas ref={canvasRef} aria-hidden="true" />
      <p className={s.brand}>
        <b>Feria Portátil</b> the fun of the fair, delivered
      </p>
      <div className={s.side}>
        <h3>How much of a yes is it?</h3>
        <ul>
          {ASKED.map((a, i) => (
            <li key={a.q}>
              <button type="button" data-ask={i} aria-expanded={pick === i && told} className={cx(pick === i && s.on)} onClick={() => ask(i)}>
                {a.q}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div ref={boardRef} className={s.board} aria-live="polite">
        {now && told ? (
          <div key={pick} className={cx(now.v < 0.4 ? s.low : now.v > 0.8 && s.high)}>
            <b>{now.say}</b>
            <p>{now.a}</p>
          </div>
        ) : null}
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
