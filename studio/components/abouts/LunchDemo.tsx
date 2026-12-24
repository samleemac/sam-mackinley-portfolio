"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { cloth, place, SEAT } from "./lunch";
import s from "./lunch.module.css";

/* ------------------------------------------------------------------ */
/* A4. Six lunches. Accountants are hard to make look interesting, and   */
/* six headshots in a row won't do it. So everybody's at the table at two */
/* o'clock, seen from the light fitting. Give it a push and whoever ends  */
/* up in front of you is introduced by what they're eating.              */
/* ------------------------------------------------------------------ */

const TEAM = [
  { name: "Carmela", job: "VAT and tax returns", eats: "Tortilla, cut into six exactly equal pieces. She had your return done before breakfast." },
  { name: "Brais", job: "Payroll", eats: "Sardines, in order of size. He’s never paid anybody late, himself included." },
  { name: "Don Anxo", job: "Retired in 2015", eats: "Lentils. He started the firm in 1979, and these are the reason he still turns up." },
  { name: "Lúa", job: "New businesses", eats: "Whatever was in the fridge. She’s good at making something out of not much." },
  { name: "Iria", job: "Inspections", eats: "Peas, in rows of ten. If the taxman rings, this is who you want picking up." },
  { name: "Suso", job: "Front desk", eats: "He’s had his. That’s yours he’s looking at. He’ll also find you a slot by Thursday." },
];
const N = TEAM.length;
const STEP = (Math.PI * 2) / N;
/** In a plate's own units: how far out the table goes, how far out they sit, the bread. */
const R = 361;
const OUT = 250;
const FRUIT = 21;
const wrap = (i: number) => ((i % N) + N) % N;

export function LunchDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [who, setWho] = useState(-1);
  const [asked, setAsked] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    z: 1,
    cx: 0,
    cy: 0,
    a: { x: 0.36, v: 0 } as Spring,
    to: null as null | number,
    drag: null as null | { a: number; at: number },
    moved: 0,
    who: -1,
    cloth: null as HTMLCanvasElement | null,
    seats: [] as HTMLCanvasElement[],
    fruit: { x: 150, y: 60, vx: 0, vy: 0, a: 0.4 },
    left: 14,
  });

  const paint = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.cloth) return;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    g.translate(c.cx, c.cy);
    g.scale(c.z, c.z);
    // The table's shadow stays where the light puts it.
    const f = g.createRadialGradient(26, 40, R * 0.86, 26, 40, R + 46);
    f.addColorStop(0, "rgb(120 50 0 / 0.5)");
    f.addColorStop(1, "rgb(120 50 0 / 0)");
    g.fillStyle = f;
    g.beginPath();
    g.arc(26, 40, R + 46, 0, 7);
    g.fill();
    g.save();
    g.rotate(c.a.x);
    g.drawImage(c.cloth, -R - 22, -R - 22, (R + 22) * 2, (R + 22) * 2);
    g.restore();
    const at = (i: number) => c.a.x + i * STEP + Math.PI / 2;
    // Whoever's nearest you leans in, so they go on last.
    const near = (i: number) => (1 + Math.cos(c.a.x + i * STEP)) / 2;
    const order = TEAM.map((_, i) => i).sort((p, q) => near(p) - near(q));
    for (const i of order) {
      const [x, y] = [Math.cos(at(i)) * OUT, Math.sin(at(i)) * OUT];
      const q = g.createRadialGradient(x + 7, y + 11, 74, x + 7, y + 11, 108);
      q.addColorStop(0, "rgb(80 14 10 / 0.46)");
      q.addColorStop(1, "rgb(80 14 10 / 0)");
      g.fillStyle = q;
      g.beginPath();
      g.arc(x + 7, y + 11, 108, 0, 7);
      g.fill();
    }
    const o = c.fruit;
    g.fillStyle = "rgb(80 14 10 / 0.36)";
    g.beginPath();
    g.ellipse(o.x + 6, o.y + 9, FRUIT, FRUIT * 0.92, 0.7, 0, 7);
    g.fill();
    for (const i of order) {
      const lean = 1 + 0.1 * near(i) ** 6;
      g.save();
      g.rotate(c.a.x + i * STEP);
      g.translate(0, OUT);
      g.scale(lean, lean);
      g.drawImage(c.seats[i], -SEAT.x, -SEAT.y, SEAT.w, SEAT.h);
      g.restore();
      // Light on the china, always from the same window.
      const [x, y] = [Math.cos(at(i)) * OUT, Math.sin(at(i)) * OUT];
      g.strokeStyle = "rgb(255 255 255 / 0.72)";
      g.lineWidth = 5;
      g.lineCap = "round";
      g.beginPath();
      g.arc(x, y, 79 * lean, 3.6, 4.5);
      g.stroke();
    }
    const sk = g.createRadialGradient(o.x - 7, o.y - 8, 2, o.x, o.y, FRUIT);
    sk.addColorStop(0, "#ffc061");
    sk.addColorStop(0.5, "#fb8b13");
    sk.addColorStop(1, "#cf5c04");
    g.fillStyle = sk;
    g.beginPath();
    g.arc(o.x, o.y, FRUIT, 0, 7);
    g.fill();
    g.save();
    g.translate(o.x + Math.cos(o.a) * 7, o.y + Math.sin(o.a) * 7);
    g.rotate(o.a);
    g.fillStyle = "#3f7d2b";
    g.beginPath();
    g.ellipse(9, 0, 13, 6, 0.3, 0, 7);
    g.fill();
    g.fillStyle = "#27541a";
    g.beginPath();
    g.arc(0, 0, 3, 0, 7);
    g.fill();
    g.restore();
  };

  const front = (i: number) => {
    const c = st.current;
    if (c.who === i) return;
    c.who = i;
    setWho(i);
    setAsked(false);
  };
  /** Whoever's at the bottom of the screen for a given turn of the table. */
  const facing = (a: number) => wrap(-Math.round(a / STEP));

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.cloth) return false;
    if (!full) c.left -= dt;
    const was = c.a.x;
    if (!c.drag) {
      if (c.to === null) {
        c.a.x += c.a.v * dt;
        c.a.v *= Math.exp(-dt * 1.15);
        // Slowing down. Whoever it's nearly got to can have it.
        if (Math.abs(c.a.v) < 1.05) c.to = Math.round((c.a.x + c.a.v * 0.35) / STEP) * STEP;
      } else spring(c.a, c.to, 34, 8.4, dt);
    }
    const spin = c.drag ? c.a.v : (c.a.x - was) / Math.max(dt, 0.001);
    if (c.who >= 0 || c.drag) front(facing(c.to ?? c.a.x));

    // The clementine would rather stay where it is.
    const o = c.fruit;
    const grip = 1 - Math.exp(-dt * 2.1);
    o.vx += (-spin * o.y - o.vx) * grip;
    o.vy += (spin * o.x - o.vy) * grip;
    o.x += o.vx * dt;
    o.y += o.vy * dt;
    const hit = (x: number, y: number, r: number, vx: number, vy: number) => {
      const dx = o.x - x;
      const dy = o.y - y;
      const d = Math.hypot(dx, dy) || 1;
      if (d > r + FRUIT) return;
      const [nx, ny] = [dx / d, dy / d];
      o.x = x + nx * (r + FRUIT);
      o.y = y + ny * (r + FRUIT);
      const along = (o.vx - vx) * nx + (o.vy - vy) * ny;
      if (along < 0) {
        o.vx -= along * 1.45 * nx;
        o.vy -= along * 1.45 * ny;
      }
    };
    hit(0, 0, 84, 0, 0);
    TEAM.forEach((_, i) => {
      const b = c.a.x + i * STEP + Math.PI / 2;
      const [x, y] = [Math.cos(b) * OUT, Math.sin(b) * OUT];
      hit(x, y, 94, -spin * y, spin * x);
    });
    const far = Math.hypot(o.x, o.y);
    if (far > 232) {
      const [nx, ny] = [o.x / far, o.y / far];
      o.x = nx * 232;
      o.y = ny * 232;
      const along = Math.max(0, o.vx * nx + o.vy * ny);
      o.vx -= along * 1.3 * nx;
      o.vy -= along * 1.3 * ny;
    }
    o.a += (Math.hypot(o.vx, o.vy) / FRUIT) * dt * 0.5;
    paint();
    if (c.drag) return true;
    return c.left > -3 && (c.to === null || !settled(c.a, c.to, 0.0006) || Math.hypot(o.vx, o.vy) > 1.5);
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    c.w = w;
    c.h = h;
    c.k = fit(canvasRef.current, w, h, 2.4e6);
    const up = w < h;
    const r = up ? Math.min(w * 0.6, h * 0.305) : Math.min(h * 0.53, w * 0.31);
    c.z = r / R;
    c.cx = w * (up ? 0.5 : 0.765);
    c.cy = h * (up ? 0.215 : 0.3);
    const q = Math.min(2.4, c.z * c.k * 1.1);
    c.cloth = cloth(R, q);
    c.seats = TEAM.map((_, i) => place(i, q));
    paint();
    wake();
  });

  const go = (d: number) => {
    const c = st.current;
    c.left = 14;
    const from = c.to ?? c.a.x;
    c.to = (c.who < 0 ? Math.round(from / STEP) : Math.round(from / STEP) - d) * STEP;
    front(facing(c.to));
    if (still()) {
      c.a = { x: c.to, v: 0 };
      paint();
    } else wake();
  };
  const angle = (x: number, y: number) => Math.atan2(y - st.current.cy, x - st.current.cx);

  useReset(playKey, () => {
    const c = st.current;
    c.a = { x: 0.36, v: 0 };
    c.to = 0.36;
    c.drag = null;
    c.who = -1;
    c.left = 14;
    Object.assign(c.fruit, { x: 150, y: 60, vx: 0, vy: 0 });
    setWho(-1);
    setAsked(false);
    paint();
    wake();
  });
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(1500);
    const c = st.current;
    const at = (a: number, r: number): [number, number] => [(c.cx + Math.cos(a) * r * R * c.z) / c.w, (c.cy + Math.sin(a) * r * R * c.z) / c.h];
    const push = async (from: number, by: number, ms: number, hold: number) => {
      await g.move(at(from, 0.42), 700);
      g.down();
      await g.move(at(from + by, 0.42), ms);
      g.up();
      await g.wait(hold);
    };
    await push(0.2, 1.1, 420, 4700);
    await push(1.4, -0.95, 460, 4600);
    await g.move(f.querySelector("[data-next]"), 800);
    await g.click();
    await g.wait(2800);
    await g.click();
  });

  const p = who >= 0 ? TEAM[who] : null;
  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.ln)}
      onPointerDown={(e) => {
        const c = st.current;
        if ((e.target as Element).closest("button")) return;
        const q = localPoint(frameRef.current!, e.clientX, e.clientY);
        if (Math.hypot(q.x - c.cx, q.y - c.cy) > (R + 150) * c.z) return;
        c.drag = { a: angle(q.x, q.y), at: performance.now() };
        c.moved = 0;
        c.a.v = 0;
        c.to = null;
        c.left = 14;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // The replay's pointer isn't a real one.
        }
        wake();
      }}
      onPointerMove={(e) => {
        const c = st.current;
        if (!c.drag) return;
        const q = localPoint(frameRef.current!, e.clientX, e.clientY);
        const a = angle(q.x, q.y);
        let d = a - c.drag.a;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        const now = performance.now();
        const dt = Math.max(0.004, (now - c.drag.at) / 1000);
        c.a.x += d;
        c.moved += Math.abs(d);
        c.a.v = c.a.v * 0.6 + Math.max(-11, Math.min(11, d / dt)) * 0.4;
        c.drag = { a, at: now };
        if (still()) paint();
      }}
      onPointerUp={(e) => {
        const c = st.current;
        if (!c.drag) return;
        const { a, at } = c.drag;
        c.drag = null;
        if (performance.now() - at > 90) c.a.v = 0;
        if (c.moved < 0.04) {
          // A press, not a push: bring that one round.
          const i = wrap(Math.round((a - Math.PI / 2 - c.a.x) / STEP));
          let d = -(c.a.x + i * STEP);
          d = Math.atan2(Math.sin(d), Math.cos(d));
          c.to = c.a.x + d;
          c.a.v = 0;
          front(i);
        } else if (c.who < 0) front(facing(c.a.x));
        if (still()) {
          const to = c.to ?? Math.round(c.a.x / STEP) * STEP;
          c.to = to;
          c.a = { x: to, v: 0 };
          front(facing(to));
          paint();
        } else wake();
        e.preventDefault();
      }}
      onPointerCancel={() => {
        st.current.drag = null;
        wake();
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
      <p className={s.brand}>Vales e Fillas, accountants</p>
      <div className={s.words} aria-live="polite">
        {p ? (
          <div key={who}>
            <h3 className={s.name}>{p.name}</h3>
            <p className={s.job}>{p.job}</p>
            <p className={s.eats}>{p.eats}</p>
          </div>
        ) : (
          <div>
            <h3>You can tell an accountant by their lunch.</h3>
            <p className={s.eats}>We stop at two, all of us, every day. Give the table a push.</p>
          </div>
        )}
      </div>
      <div className={s.acts}>
        <button type="button" aria-label="Round to the last person" onClick={() => go(-1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M14 5l-7 7 7 7" />
          </svg>
        </button>
        <button type="button" data-next aria-label="Round to the next person" onClick={() => go(1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M10 5l7 7-7 7" />
          </svg>
        </button>
        <button type="button" className={s.go} onClick={() => setAsked(true)}>
          {asked ? "Demo only" : p ? `Talk to ${p.name.split(" ").pop()}` : "Come for coffee"}
        </button>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
