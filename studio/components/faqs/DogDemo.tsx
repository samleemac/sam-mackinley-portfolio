"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { camp, hole } from "./camp";
import { dachshund, FINDS } from "./dog";
import s from "./dog.module.css";

/* ------------------------------------------------------------------ */
/* Q6. He'll dig it up. Answers are usually buried, and dachshunds were   */
/* made for that. Press a sign and he runs over, digs a proper hole, and   */
/* comes up with the thing you asked about. What he finds stays found.     */
/* ------------------------------------------------------------------ */

const ASKED = [
  { sign: "Showers", q: "Are there showers?", a: "Six, and they’re hot.", more: "They’re free and they don’t time you. Before eight you’ll have one to yourself." },
  { sign: "Fires", q: "Can we have a fire?", a: "In the pits, yes.", more: "Every pitch has one, and logs are €4 a basket. Not in the woods, however careful you are." },
  { sign: "Rain", q: "What if it rains?", a: "It will.", more: "There’s a barn with a stove and board games in it, and a row of wellies you can borrow." },
  { sign: "Signal", q: "Will I get a signal?", a: "By the gate. Two bars.", more: "The barn has wifi, if you really have to. Most people stop looking on the second day." },
  { sign: "Dogs", q: "Can I bring my dog?", a: "Chourizo insists.", more: "Dogs are free, and on a lead near the sheep. He’ll show yours where everything is." },
];
const N = ASKED.length;

type Slot = { d: number; x: number; dir: number; out: boolean; ix: number; iy: number; vx: number; vy: number; a: number; va: number; pile: number; shine: number };
type Clod = { x: number; y: number; vx: number; vy: number; r: number; slot: number; c: string };
const fresh = (): Slot[] => ASKED.map(() => ({ d: 0, x: 0, dir: 1, out: false, ix: 0, iy: 0, vx: 0, vy: 0, a: 0, va: 0, pile: 0, shine: 0 }));

export function DogDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pick, setPick] = useState(-1);
  const [told, setTold] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    L: 150,
    gy: 300,
    land: null as null | HTMLCanvasElement,
    slots: fresh(),
    clods: [] as Clod[],
    t: 0,
    left: 9,
    /** Where he is, across the frame, and how fast. */
    x: 0,
    v: 0,
    to: 0,
    face: { x: -1, v: 0 } as Spring,
    faceTo: -1,
    gait: 0,
    run: { x: 0, v: 0 } as Spring,
    dig: { x: 0, v: 0 } as Spring,
    sit: { x: 1, v: 0 } as Spring,
    head: { x: 0, v: 0 } as Spring,
    paws: 0,
    phase: "sit" as "sit" | "run" | "dig" | "up",
    wait: 0,
    n: -1,
    wag: 0,
  });

  const slotX = (i: number) => st.current.w * (0.13 + i * 0.185);
  /** Where a find ends up: the far side of the hole from him, but never off the edge. */
  const restX = (i: number) => {
    const c = st.current;
    return Math.max(c.L * 0.24, Math.min(c.w - c.L * 0.24, slotX(i) + c.slots[i].dir * c.L * 0.45));
  };
  const digX = (i: number) => slotX(i) - st.current.slots[i].dir * st.current.L * (i % (N - 1) ? 0.04 : 0.17);

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.w || !c.land) return;
    const { L, gy } = c;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(c.land, 0, 0);
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    const S = L * 0.42;
    c.slots.forEach((o, i) => {
      // Still down there: you can just about make it out.
      if (!o.out) {
        g.save();
        g.translate(slotX(i), gy + L * 0.52);
        g.scale(S, S);
        g.rotate(i * 1.3 + 0.4);
        g.globalAlpha = 0.42;
        FINDS[i](g);
        g.restore();
      }
      hole(g, o.x, gy + L * 0.02, L, o.d, o.dir);
      if (!o.out && o.d > 0.5) {
        g.save();
        g.translate(slotX(i), gy + L * 0.52);
        g.scale(S, S);
        g.rotate(i * 1.3 + 0.4);
        g.globalAlpha = Math.min(1, (o.d - 0.5) * 2.4);
        FINDS[i](g);
        g.restore();
      }
      if (o.pile > 0.01) {
        const px = o.x - o.dir * L * 1.02;
        const R = L * 0.3 * Math.sqrt(o.pile);
        g.fillStyle = "#7c4a25";
        g.beginPath();
        g.moveTo(px - R * 1.35, gy + L * 0.03);
        g.bezierCurveTo(px - R * 0.8, gy - R * 0.1, px - R * 0.5, gy - R * 0.72, px, gy - R * 0.74);
        g.bezierCurveTo(px + R * 0.55, gy - R * 0.7, px + R * 0.8, gy - R * 0.12, px + R * 1.35, gy + L * 0.03);
        g.fill();
        g.fillStyle = "#99623a";
        for (let q = 0; q < 9; q++) {
          g.beginPath();
          g.arc(px + Math.sin(q * 2.4 + i) * R * 0.72, gy - R * (0.12 + ((q * 37) % 50) / 100) * (1 - Math.abs(Math.sin(q * 2.4 + i)) * 0.7), R * 0.08, 0, 7);
          g.fill();
        }
      }
    });
    c.slots.forEach((o, i) => {
      if (!o.out) return;
      if (o.shine > 0) {
        g.save();
        g.translate(o.ix, o.iy);
        g.strokeStyle = "#fff8d0";
        g.lineCap = "round";
        g.lineWidth = L * 0.022;
        g.globalAlpha = Math.min(1, o.shine * 2);
        for (let q = 0; q < 9; q++) {
          const a = (q / 9) * Math.PI * 2 - 0.3;
          const r0 = S * (0.72 + (1 - o.shine) * 0.35);
          g.beginPath();
          g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
          g.lineTo(Math.cos(a) * (r0 + S * 0.24), Math.sin(a) * (r0 + S * 0.24));
          g.stroke();
        }
        g.restore();
      }
      g.save();
      g.translate(o.ix, o.iy);
      g.rotate(o.a);
      g.scale(S, S);
      FINDS[i](g);
      g.restore();
    });
    // Him.
    const sh = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    sh.addColorStop(0, "rgba(20,50,10,.4)");
    sh.addColorStop(1, "rgba(20,50,10,0)");
    g.save();
    g.translate(c.x, gy + L * 0.012);
    g.scale(L * 0.62, L * 0.06);
    g.fillStyle = sh;
    g.globalAlpha = 1 - c.dig.x * 0.7;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
    g.save();
    g.translate(c.x, gy);
    const f = Math.abs(c.face.x) < 0.12 ? 0.12 * Math.sign(c.face.x || 1) : c.face.x;
    g.scale(L * f, L);
    const pant = c.phase === "sit" ? 0.7 + Math.sin(c.t * 9) * 0.3 : 0;
    dachshund(g, {
      gait: c.gait,
      run: Math.max(0, c.run.x),
      dig: Math.max(0, c.dig.x),
      paws: c.paws,
      head: c.head.x + (c.phase === "sit" ? Math.sin(c.t * 0.8) * 0.05 : 0) + Math.sin(c.gait * 12.6) * 0.05 * c.run.x,
      ear: -c.run.x * (0.5 + Math.sin(c.gait * 12.6) * 0.28) - c.dig.x * 0.5 + Math.sin(c.paws * 0.5) * 0.2 * c.dig.x,
      tail: Math.sin(c.wag) * (c.phase === "sit" ? 0.26 : 0.34) + c.run.x * 0.35,
      sit: Math.max(0, c.sit.x),
      blink: (c.t + 1) % 3.7 < 0.12,
      tongue: pant * Math.min(1, Math.max(0, c.sit.x)),
    });
    g.restore();
    for (const p of c.clods) {
      g.fillStyle = p.c;
      g.beginPath();
      g.arc(p.x, p.y, p.r, 0, 7);
      g.fill();
    }
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    const { L, gy } = c;
    c.t += dt;
    c.left -= dt;
    const o = c.n >= 0 ? c.slots[c.n] : null;
    if (c.phase === "run") {
      const gap = c.to - c.x;
      const want = Math.sign(gap) * Math.min(L * 6.4, Math.abs(gap) * 7 + L * 0.35);
      c.v += (want - c.v) * (1 - Math.exp(-dt * 9));
      const go = Math.sign(gap) * Math.min(Math.abs(gap), Math.abs(c.v * dt));
      c.x += go;
      if (Math.abs(gap) > L * 0.05) c.faceTo = Math.sign(gap);
      if (Math.abs(c.to - c.x) < L * 0.015 && o) {
        c.v = 0;
        c.faceTo = o.dir;
        c.phase = o.out ? "sit" : "dig";
        c.wait = 0.16;
        if (o.out) setTold(true);
      }
    } else if (c.phase === "dig" && o) {
      c.wait -= dt;
      if (c.wait < 0) {
        c.paws += dt * 26;
        o.d = Math.min(1, o.d + dt * 0.78);
        const px = o.x - o.dir * L * 0.02;
        const py = gy + L * (0.05 + 0.4 * o.d);
        for (let i = 0; i < 2; i++)
          if (Math.random() < dt * 50)
            c.clods.push({ x: px + (Math.random() - 0.5) * L * 0.16, y: py, vx: -o.dir * L * (1.6 + Math.random() * 1.7), vy: -L * (2.9 + Math.random() * 1.7), r: L * (0.012 + Math.random() ** 2 * 0.034), slot: c.n, c: ["#7c4a25", "#99623a", "#5d3417"][(Math.random() * 3) | 0] });
        if (o.d >= 1) {
          // Got it.
          o.out = true;
          o.ix = slotX(c.n);
          o.iy = gy + L * 0.5;
          o.vx = (restX(c.n) - o.ix) / 0.72;
          o.vy = -L * 5.4;
          o.va = o.dir * 9;
          o.a = 0.4;
          o.shine = 1;
          c.phase = "up";
          c.wait = 0.5;
          setTold(true);
        }
      }
    } else if (c.phase === "up") {
      c.wait -= dt;
      if (c.wait < 0) c.phase = "sit";
    }
    for (const p of c.slots) {
      if (!p.out) continue;
      p.shine = Math.max(0, p.shine - dt * 1.3);
      const rest = gy - L * 0.15;
      if (p.iy >= rest && p.vy === 0) {
        p.a *= Math.exp(-dt * 12);
        continue;
      }
      p.vy += L * 13 * dt;
      p.ix += p.vx * dt;
      p.iy += p.vy * dt;
      p.a += p.va * dt;
      if (p.iy > rest && p.vy > 0) {
        p.iy = rest;
        p.a = Math.atan2(Math.sin(p.a), Math.cos(p.a));
        if (p.vy < L * 1.6) {
          p.vy = 0;
          p.vx = 0;
          p.va = 0;
        } else {
          p.vy *= -0.34;
          p.vx *= 0.3;
          p.va = -p.a * 5;
        }
      }
    }
    c.clods = c.clods.filter((p) => {
      p.vy += L * 12 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y < gy || p.vy < 0) return true;
      const q = c.slots[p.slot];
      q.pile = Math.min(1, q.pile + 0.024);
      return false;
    });
    const running = c.phase === "run" ? Math.min(1, Math.abs(c.v) / (L * 3)) : 0;
    c.gait += (Math.abs(c.v) / (L * 1.5)) * dt;
    c.wag += dt * (c.phase === "sit" ? 9 : c.phase === "dig" ? 26 : 16);
    spring(c.run, running, 220, 26, dt);
    spring(c.dig, c.phase === "dig" && o ? 0.25 + o.d * 0.75 : 0, 120, 17, dt);
    spring(c.sit, c.phase === "sit" ? 1 : 0, 130, 15, dt);
    spring(c.head, c.phase === "sit" && c.n >= 0 ? 0.12 : c.phase === "up" ? -0.5 : 0, 110, 13, dt);
    spring(c.face, c.faceTo, 260, 24, dt);
    draw();
    const busy = c.phase !== "sit" || c.clods.length > 0 || c.slots.some((p) => p.out && (p.vy !== 0 || p.shine > 0 || Math.abs(p.a) > 0.01));
    return busy || (!still() && (full || c.left > 0)) || !settled(c.sit, 1) || !settled(c.dig, 0) || !settled(c.face, c.faceTo);
  });

  /** Which side of a sign he digs from, and where he stands to do it. */
  const plan = (n: number) => {
    const c = st.current;
    const o = c.slots[n];
    if (!o.d) {
      o.dir = n === 0 ? -1 : n === N - 1 ? 1 : slotX(n) >= c.x ? 1 : -1;
      o.x = digX(n);
    }
    c.to = o.x - o.dir * c.L * 0.5;
  };
  /** As if it had all happened: for a resize, or for anyone who'd rather not watch. */
  const finish = () => {
    const c = st.current;
    c.slots.forEach((o, i) => {
      if (!o.out) return;
      o.x = digX(i);
      o.ix = restX(i);
      o.iy = c.gy - c.L * 0.15;
      o.vx = o.vy = o.va = o.a = o.shine = 0;
    });
  };

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const f = frameRef.current;
    if (!f) return;
    const was = c.w;
    c.w = w;
    c.h = h;
    c.k = fit(canvasRef.current, w, h);
    const up = w < h;
    const low = !up && h < 430;
    c.L = up ? Math.min(w * 0.27, h * 0.15) : Math.min(w * 0.168, h * (low ? 0.3 : 0.29));
    c.gy = h * (up ? 0.655 : low ? 0.575 : 0.635);
    c.land = camp(w, h, c.gy, c.L, c.k);
    f.style.setProperty("--ground", `${c.gy.toFixed(1)}px`);
    f.style.setProperty("--dog", `${c.L.toFixed(1)}px`);
    c.x = was ? (c.x / was) * w : w * 0.62;
    if (c.n >= 0) {
      plan(c.n);
      if (c.phase === "sit") c.x = c.to;
    }
    finish();
    draw();
    wake();
  });

  const ask = (n: number) => {
    const c = st.current;
    c.left = 9;
    setTold(false);
    setPick(n);
    if (n < 0) {
      c.slots = fresh();
      c.clods = [];
      c.n = -1;
      c.phase = "sit";
      c.x = c.w * 0.62;
      c.v = 0;
      c.faceTo = -1;
      c.dig = { x: 0, v: 0 };
      draw();
      wake();
      return;
    }
    c.n = n;
    plan(n);
    if (still()) {
      const o = c.slots[n];
      o.d = 1;
      o.out = true;
      o.pile = 1;
      finish();
      c.x = c.to;
      c.phase = "sit";
      c.sit = { x: 1, v: 0 };
      c.faceTo = o.dir;
      c.face = { x: o.dir, v: 0 };
      setTold(true);
      draw();
      return;
    }
    c.phase = "run";
    wake();
  };
  useReset(playKey, () => ask(-1));
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(1300);
    for (const [n, hold] of [[1, 5400], [3, 5600], [2, 5000], [4, 4600]]) {
      await g.move(f.querySelector(`[data-ask="${n}"]`), 800);
      await g.click();
      await g.wait(hold);
    }
  });

  const now = pick >= 0 ? ASKED[pick] : null;
  return (
    <div ref={frameRef} className={cx(t.frame, s.dg)}>
      <canvas ref={canvasRef} aria-hidden="true" />
      <p className={s.brand}>
        <b>Camping Tobeira</b> tents, trees, one dachshund
      </p>
      <div className={s.say} aria-live="polite">
        <h3 key={now ? `${pick}${told}` : "x"} className={cx(now && !told && s.asked)}>
          {!now ? "The answers are buried here somewhere." : told ? now.a : now.q}
        </h3>
        {now && told ? <p>{now.more}</p> : !now ? <p>Pick a sign and Chourizo will go and look.</p> : null}
      </div>
      <ul className={s.signs}>
        {ASKED.map((a, i) => (
          <li key={a.sign} style={{ left: `${13 + i * 18.5}%` }}>
            <button type="button" data-ask={i} aria-label={a.q} aria-expanded={pick === i && told} className={cx(pick === i && s.on)} onClick={() => ask(i)}>
              {a.sign}
            </button>
          </li>
        ))}
      </ul>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
