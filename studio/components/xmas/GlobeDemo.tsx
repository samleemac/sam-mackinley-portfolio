"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { family, fontReady, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { seeded } from "../transitions/motion";
import { bent, glass, land, stand, under } from "./globe";
import k from "./kit.module.css";
import s from "./globe.module.css";

/* ------------------------------------------------------------------ */
/* Christmas hero. A guesthouse in a snow globe. Pick it up and shake it:   */
/* the snow's four hundred flakes in moving water, so it swirls the way you  */
/* shook it and takes its time coming down. The lights go on when it does.   */
/* ------------------------------------------------------------------ */

const N = 460;

export function GlobeDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [shaken, setShaken] = useState(0);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    R: 200,
    x: 0,
    y: 0,
    font: "serif",
    dark: null as null | HTMLCanvasElement,
    lit: null as null | HTMLCanvasElement,
    glow: 0,
    glowTo: 0,
    px: { x: 0, v: 0 } as Spring,
    py: { x: 0, v: 0 } as Spring,
    held: null as null | { x: number; y: number; dx: number; dy: number },
    auto: 0,
    /** The water: how fast it's going round, and how upset it is. */
    spin: 0,
    stir: 0,
    left: 12,
    t: 0,
    f: null as null | { x: Float32Array; y: Float32Array; u: Float32Array; v: Float32Array; z: Float32Array; rest: Uint8Array },
  });

  const make = () => {
    const r = seeded(3);
    const f = { x: new Float32Array(N), y: new Float32Array(N), u: new Float32Array(N), v: new Float32Array(N), z: new Float32Array(N), rest: new Uint8Array(N) };
    for (let i = 0; i < N; i++) {
      const a = r() * 6.283;
      const q = Math.sqrt(r()) * 0.93;
      f.x[i] = Math.cos(a) * q;
      f.y[i] = Math.sin(a) * q;
      f.z[i] = r();
    }
    return f;
  };

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.dark || !c.lit || !c.f) return;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    g.translate(c.x + c.px.x, c.y + c.py.x);
    g.rotate(c.px.x / c.R * 0.28 + c.px.v / c.R * 0.012);
    g.scale(c.R, c.R);
    under(g);
    g.drawImage(c.dark, -1, -1, 2, 2);
    if (c.glow > 0.01) {
      g.globalAlpha = c.glow;
      g.drawImage(c.lit, -1, -1, 2, 2);
      g.globalAlpha = 1;
    }
    const f = c.f;
    for (const far of [true, false]) {
      g.fillStyle = far ? "rgba(225,236,255,.8)" : "#fff";
      g.beginPath();
      for (let i = 0; i < N; i++) {
        if (f.z[i] < 0.5 !== far) continue;
        const s0 = 0.0055 + f.z[i] * 0.0115;
        g.moveTo(f.x[i] + s0, f.y[i]);
        g.arc(f.x[i], f.y[i], s0, 0, 6.3);
      }
      g.fill();
    }
    glass(g);
    stand(g, "Casa Acibro", c.font);
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    const f = c.f;
    if (!c.w || !f) return false;
    c.t += dt;
    c.left -= dt;
    const vx = c.px.v;
    const vy = c.py.v;
    if (c.held) {
      spring(c.px, c.held.dx, 420, 26, dt);
      spring(c.py, c.held.dy, 420, 26, dt);
    } else if (c.auto > 0) {
      c.auto -= dt;
      const a = Math.min(1, c.auto * 3) * c.R * 0.24;
      spring(c.px, Math.sin(c.t * 19) * a, 700, 24, dt);
      spring(c.py, -Math.abs(Math.cos(c.t * 15)) * a * 0.7, 700, 24, dt);
    } else {
      spring(c.px, 0, 150, 12, dt);
      spring(c.py, 0, 260, 17, dt);
    }
    // Water keeps going when the glass stops.
    const ax = (c.px.v - vx) / c.R;
    const ay = (c.py.v - vy) / c.R;
    c.spin += -ax * 0.42;
    c.stir = Math.min(2.4, c.stir + Math.hypot(ax, ay) * 0.055);
    c.spin *= Math.exp(-dt * 0.5);
    c.stir *= Math.exp(-dt * 0.62);
    if (c.stir > 0.55 && !c.glowTo) {
      c.glowTo = 1;
      setShaken((n) => n + 1);
    }
    c.glow += (c.glowTo - c.glow) * (1 - Math.exp(-dt * 1.6));
    let moving = 0;
    for (let i = 0; i < N; i++) {
      if (f.rest[i]) {
        if (c.stir > 0.3 && Math.random() < c.stir * dt * 5) {
          f.rest[i] = 0;
          f.v[i] = -0.5 - Math.random() * c.stir * 0.8;
          f.u[i] = (Math.random() - 0.5) * c.stir;
        } else continue;
      }
      moving++;
      const x = f.x[i];
      const y = f.y[i];
      const b = c.stir * 0.85;
      // Big slow eddies on top of the turning. Water doesn't bunch up, so neither
      // does the snow: every eddy takes out what it brings in.
      const p = f.z[i] * 2.4 + (i % 9) * 0.32;
      const a1 = x * 3.1 + c.t * 1.1 + p;
      const b1 = y * 4.2 - c.t * 0.9 + p;
      const a2 = x * 6.3 - c.t * 1.7 - p;
      const b2 = y * 5.4 + c.t * 1.3 + p;
      const j = c.stir * 0.5;
      const wu = -y * c.spin - b * (Math.sin(a1) * Math.sin(b1) * 0.9 + Math.sin(a2) * Math.sin(b2) * 0.45) + (Math.random() - 0.5) * j;
      const wv = x * c.spin - b * (Math.cos(a1) * Math.cos(b1) * 0.7 + Math.cos(a2) * Math.cos(b2) * 0.52) - b * 0.2 + (Math.random() - 0.5) * j;
      const fall = 0.085 + f.z[i] * 0.1;
      const q = 1 - Math.exp(-dt * 4.2);
      f.u[i] += (wu + Math.sin(c.t * 1.1 + i) * 0.05 - f.u[i]) * q - ax * 0.05;
      f.v[i] += (wv + fall - f.v[i]) * q - ay * 0.05;
      f.x[i] += f.u[i] * dt;
      f.y[i] += f.v[i] * dt;
      const r = Math.hypot(f.x[i], f.y[i]);
      const rim = 0.97 - f.z[i] * 0.13;
      if (r > rim) {
        f.x[i] *= rim / r;
        f.y[i] *= rim / r;
        const nx = f.x[i] / rim;
        const ny = f.y[i] / rim;
        const d = f.u[i] * nx + f.v[i] * ny;
        if (d > 0) {
          f.u[i] -= d * 1.2 * nx;
          f.v[i] -= d * 1.2 * ny;
        }
      }
      const floor = land(f.x[i]) + 0.02 + f.z[i] * 0.4;
      if (f.y[i] > floor && f.v[i] > 0) {
        f.y[i] = floor;
        f.u[i] *= 0.4;
        if (c.stir < 0.5) f.rest[i] = 1;
      }
    }
    draw();
    return !!c.held || c.auto > 0 || !settled(c.px, 0, 0.1) || !settled(c.py, 0, 0.1) || (moving > 0 && !still() && (!!full || c.left > 0));
  });

  const settle = () => {
    const f = (st.current.f ??= make());
    for (let i = 0; i < N; i++) {
      // Most of it's down already. A few are still on their way.
      if (i % 7 === 0) continue;
      f.x[i] = (((i * 0.618) % 1) * 2 - 1) * 0.86;
      f.y[i] = Math.min(land(f.x[i]) + 0.02 + f.z[i] * 0.4, Math.sqrt(Math.max(0, 0.9 - f.x[i] * f.x[i])));
      f.u[i] = f.v[i] = 0;
      f.rest[i] = 1;
    }
  };
  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const el = frameRef.current;
    if (!el) return;
    c.w = w;
    c.h = h;
    c.k = fit(canvasRef.current, w, h);
    const up = w < h;
    const say = el.querySelector<HTMLElement>("[data-say]");
    const under = say ? say.offsetTop + say.offsetHeight : h * 0.5;
    c.R = up ? Math.max(60, Math.min(w * 0.375, (h - under - 12) / 2.62)) : Math.min(w * 0.215, h * 0.355);
    c.x = up ? w * 0.5 : w * 0.72;
    c.y = up ? h - c.R * 1.62 : h * 0.47;
    el.style.setProperty("--top", `${(c.y + c.R * 1.24).toFixed(0)}px`);
    c.font = family(el, "--xm-gloock");
    c.dark = bent(c.R * c.k, false);
    c.lit = bent(c.R * c.k, true);
    if (!c.f) {
      c.f = make();
      settle();
    }
    draw();
    fontReady(el, "--xm-gloock").then(() => frameRef.current && draw());
    wake();
  });
  useReset(playKey, () => {
    const c = st.current;
    c.glowTo = 0;
    c.stir = 0;
    c.spin = 0;
    c.left = 14;
    c.auto = 0;
    setShaken(0);
    settle();
    if (still()) c.glow = c.glowTo = 1;
    draw();
    wake();
  });
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const c = st.current;
    const at = (x: number, y: number): [number, number] => [(c.x + x * c.R) / c.w, (c.y + y * c.R) / c.h];
    await g.wait(700);
    await g.move(at(0.1, 0.3), 800);
    g.down();
    for (let i = 0; i < 7; i++) await g.move(at(i % 2 ? 0.52 : -0.36, 0.14 + (i % 3) * 0.1), 150);
    await g.move(at(0.1, 0.3), 160);
    g.up();
    await g.wait(6500);
  });

  const drop = () => {
    st.current.held = null;
    wake();
  };
  return (
    <div ref={frameRef} className={cx(t.frame, s.gl)}>
      <canvas
        ref={canvasRef}
        className={k.fill}
        aria-hidden="true"
        onPointerDown={(e) => {
          const c = st.current;
          const p = localPoint(frameRef.current!, e.clientX, e.clientY);
          if (Math.hypot(p.x - c.x, p.y - c.y) > c.R * 1.08 && !(Math.abs(p.x - c.x) < c.R * 0.9 && p.y > c.y && p.y < c.y + c.R * 1.35)) return;
          if (e.nativeEvent.isTrusted) e.currentTarget.setPointerCapture(e.pointerId);
          c.held = { x: p.x, y: p.y, dx: 0, dy: 0 };
          c.left = 16;
          wake();
        }}
        onPointerMove={(e) => {
          const c = st.current;
          if (!c.held) return;
          const p = localPoint(frameRef.current!, e.clientX, e.clientY);
          const m = c.R * 0.6;
          c.held.dx = Math.max(-m, Math.min(m, p.x - c.held.x));
          c.held.dy = Math.max(-m, Math.min(m * 0.12, p.y - c.held.y));
        }}
        onPointerUp={drop}
        onPointerCancel={drop}
      />
      <p className={s.brand}>
        <b>Casa Acibro</b> <span>six rooms and two fires</span>
      </p>
      <div className={s.say} data-say>
        <h2>We’ve kept some snow for you.</h2>
        <p>A stone house at a thousand metres, with the stove already lit. Open right through to Three Kings.</p>
        <div className={s.acts}>
          <span className={s.go}>See what’s free</span>
          <button
            type="button"
            onClick={() => {
              const c = st.current;
              c.left = 16;
              if (still()) {
                c.glow = c.glowTo = 1;
                draw();
                return setShaken(1);
              }
              c.auto = 1.1;
              wake();
            }}
          >
            Give it a shake
          </button>
        </div>
        <p className={s.note} aria-live="polite">
          {shaken ? <span className={k.up}>There, they’ve seen you coming. The lights are on.</span> : null}
        </p>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
