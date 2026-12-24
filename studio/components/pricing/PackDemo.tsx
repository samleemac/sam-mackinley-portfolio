"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { dog, DOGS, PACE, walker } from "./pack";
import s from "./pack.module.css";

/* ------------------------------------------------------------------ */
/* P5. Cheaper by the dog. The price goes down as the pack gets bigger,   */
/* and you can see why she'd have to stop at six. Every dog that joins      */
/* comes with its own legs, its own lead and its own opinion of whatever    */
/* you're waving about.                                                    */
/* ------------------------------------------------------------------ */

const EACH = [14, 12, 10.5, 9.5, 9, 8.5];
const N = DOGS.length;
const euro = (v: number) => `€${v % 1 ? v.toFixed(2) : v}`;
const WORDS = ["", "one", "two", "three", "four", "five", "six"];
const LINKS = 12;
type Rope = { p: Float32Array; o: Float32Array };
type One = { x: Spring; jump: Spring; wag: Spring; ear: Spring; rope: Rope; cx: number; cy: number };

export function PackDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [n, setN] = useState(1);
  const [asked, setAsked] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    u: 60,
    x: 0,
    y: 0,
    n: 1,
    time: 0,
    run: 0,
    ball: null as null | { x: number; y: number },
    pull: { x: 0, v: 0 } as Spring,
    hand: { x: 0.8, v: 0 } as Spring,
    pack: DOGS.map((): One => ({ x: { x: 20, v: 0 }, jump: { x: 0, v: 0 }, wag: { x: 0.3, v: 0 }, ear: { x: 0, v: 0 }, rope: { p: new Float32Array(LINKS * 2), o: new Float32Array(LINKS * 2) }, cx: 0, cy: 0 })),
    left: 17,
  });

  /** Where dog i ought to be, ahead of whoever's holding it. */
  const spot = (i: number) => {
    const c = st.current;
    if (i >= c.n) return 1.2 + (c.w - c.x) / c.u + DOGS[i].len;
    // On a phone there's less pavement to go round.
    const room = (c.w - c.x) / c.u;
    return DOGS[i].at * Math.min(1, room / 6.1);
  };

  const scene = (g: CanvasRenderingContext2D) => {
    const c = st.current;
    const { w, h, u, y } = c;
    const top = y - u * 0.34;
    // Trees going past, further ones slower.
    const pass = (every: number, speed: number, draw: (i: number) => void) => {
      const at = c.run * speed * u;
      const from = Math.floor(at / every) - 1;
      for (let i = from; i * every - at < w + every; i++) {
        g.save();
        g.translate(i * every - at, top);
        draw(i);
        g.restore();
      }
    };
    pass(u * 1.9, 0.16, (i) => {
      const r = u * (0.95 + 0.4 * Math.sin(i * 2.4));
      g.fillStyle = "#f58a2c";
      g.beginPath();
      g.arc(0, -r * 1.5, r, 0, 7);
      g.arc(r * 0.8, -r * 0.9, r * 0.8, 0, 7);
      g.fill();
      g.fillRect(-r * 0.08, -r, r * 0.16, r);
    });
    pass(u * 3.7, 0.4, (i) => {
      const r = u * (0.8 + 0.25 * Math.sin(i * 1.9 + 1));
      const tall = u * (2.5 + 0.5 * Math.sin(i * 3.1));
      g.fillStyle = "#b34a12";
      g.fillRect(-u * 0.07, -tall, u * 0.14, tall);
      g.fillStyle = "#e4661a";
      g.beginPath();
      g.arc(0, -tall, r, 0, 7);
      g.arc(r * 0.7, -tall + r * 0.45, r * 0.72, 0, 7);
      g.arc(-r * 0.72, -tall + r * 0.4, r * 0.66, 0, 7);
      g.fill();
      g.fillStyle = "rgb(255 190 110 / 0.35)";
      g.beginPath();
      g.arc(-r * 0.2, -tall - r * 0.3, r * 0.55, 0, 7);
      g.fill();
    });
    // Railings.
    g.fillStyle = "#14244f";
    g.fillRect(0, top - u * 0.86, w, u * 0.05);
    g.fillRect(0, top - u * 0.16, w, u * 0.05);
    pass(u * 0.3, 0.62, () => {
      g.fillRect(-u * 0.022, -u * 0.98, u * 0.044, u * 0.98);
      g.beginPath();
      g.arc(0, -u * 1.0, u * 0.045, 0, 7);
      g.fill();
    });
    // Pavement.
    g.fillStyle = "#ffe8c0";
    g.fillRect(0, top, w, h - top);
    g.fillStyle = "#e9bd80";
    g.fillRect(0, top, w, u * 0.05);
    g.strokeStyle = "rgb(178 110 40 / 0.4)";
    g.lineWidth = Math.max(1.4, u * 0.024);
    const mid = top + (h - top) * 0.44;
    g.beginPath();
    g.moveTo(0, mid);
    g.lineTo(w, mid);
    const every = u * 1.7;
    const at = (c.run * u) % every;
    // They fan out towards you, the way slabs do.
    const lean = (x: number, yy: number) => w / 2 + (x - w / 2) * (1 + ((yy - y) / u) * 0.16);
    for (let x = -every * 3; x < w + every * 3; x += every) {
      g.moveTo(lean(x - at, top), top);
      g.lineTo(lean(x - at, mid), mid);
      g.moveTo(lean(x - at + every / 2, mid), mid);
      g.lineTo(lean(x - at + every / 2, h), h);
    }
    g.stroke();
  };

  const paint = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.w) return;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    scene(g);
    g.save();
    g.translate(c.x, c.y);
    g.scale(c.u, c.u);
    const go = still() ? 0.8 : 1;
    const shade = (x: number, y: number, r: number) => {
      g.fillStyle = "rgb(120 60 0 / 0.24)";
      g.beginPath();
      g.ellipse(x, y, r, r * 0.13, 0, 0, 7);
      g.fill();
    };
    const hand: [number, number] = [c.hand.x, -2.05 + c.pull.x * 0.16];
    const leads = (i: number) => {
      const q = c.pack[i];
      g.strokeStyle = DOGS[i].collar;
      g.lineWidth = 0.055;
      g.lineJoin = g.lineCap = "round";
      g.beginPath();
      for (let k = 0; k < LINKS; k++) g.lineTo(q.rope.p[k * 2], q.rope.p[k * 2 + 1]);
      g.stroke();
    };
    const order = DOGS.map((_, i) => i).sort((a, b) => DOGS[a].lane - DOGS[b].lane);
    let done = false;
    const her = () => {
      shade(0.05, 0.2, 0.7);
      g.save();
      g.translate(0, 0.18);
      walker(g, c.time, clamp(c.pull.x), [hand[0], hand[1] - 0.18], go);
      g.restore();
      done = true;
    };
    for (const i of order) {
      const d = DOGS[i];
      if (!done && d.lane > 0.18) her();
      const q = c.pack[i];
      if (c.x + (q.x.x - d.len) * c.u > c.w + 40) continue;
      shade(q.x.x, d.lane, d.len * 0.5 + 0.3 - q.jump.x * 0.2);
      g.save();
      g.translate(q.x.x, d.lane);
      const b = c.ball;
      const [cx0, cy0] = dog(g, d, { time: c.time + i * 0.37, jump: Math.max(0, q.jump.x), look: b ? [(b.x - c.x) / c.u - q.x.x, (b.y - c.y) / c.u - d.lane] : null, wag: q.wag.x, ear: q.ear.x, go });
      g.restore();
      q.cx = q.x.x + cx0;
      q.cy = d.lane + cy0;
      leads(i);
    }
    // What all the fuss is about.
    if (c.ball) {
      const [x, y] = [(c.ball.x - c.x) / c.u, (c.ball.y - c.y) / c.u];
      g.save();
      g.translate(x, y);
      g.rotate(c.time * 2.6);
      g.fillStyle = "#d9f032";
      g.beginPath();
      g.arc(0, 0, 0.15, 0, 7);
      g.fill();
      g.strokeStyle = "#fffef0";
      g.lineWidth = 0.026;
      for (const m of [-1, 1]) {
        g.beginPath();
        g.arc(m * 0.17, 0, 0.13, m > 0 ? 2.1 : -1.05, m > 0 ? 4.2 : 1.05);
        g.stroke();
      }
      g.restore();
    }
    g.restore();
  };

  /** Leads: tight if it's pulling, not if it isn't. */
  const ropes = (dt: number) => {
    const c = st.current;
    c.pack.forEach((q, i) => {
      if (i >= c.n && q.x.x > 9) return;
      const { p, o } = q.rope;
      const a = [c.hand.x + 0.05, -1.87 + c.pull.x * 0.16];
      const far = Math.hypot(q.cx - a[0], q.cy - a[1]);
      const seg = Math.max(far * 1.004, Math.min(far * 1.1, far + 0.16)) / (LINKS - 1);
      for (let k = 1; k < LINKS - 1; k++) {
        const j = k * 2;
        const vx = (p[j] - o[j]) * 0.96;
        const vy = (p[j + 1] - o[j + 1]) * 0.96;
        o[j] = p[j];
        o[j + 1] = p[j + 1];
        p[j] += vx;
        p[j + 1] += vy + 16 * dt * dt;
      }
      for (let r = 0; r < 14; r++) {
        p[0] = a[0];
        p[1] = a[1];
        p[LINKS * 2 - 2] = q.cx;
        p[LINKS * 2 - 1] = q.cy;
        for (let k = 1; k < LINKS; k++) {
          const [m, n2] = [k * 2 - 2, k * 2];
          const dx = p[n2] - p[m];
          const dy = p[n2 + 1] - p[m + 1];
          const d = Math.hypot(dx, dy) || 1e-4;
          const f = ((d - seg) / d) * 0.5;
          p[m] += dx * f;
          p[m + 1] += dy * f;
          p[n2] -= dx * f;
          p[n2 + 1] -= dy * f;
        }
      }
    });
  };
  const slack = () => {
    const c = st.current;
    c.pack.forEach((q) => {
      for (let k = 0; k < LINKS; k++) {
        const f = k / (LINKS - 1);
        q.rope.p[k * 2] = c.hand.x + (q.cx - c.hand.x) * f;
        q.rope.p[k * 2 + 1] = -1.87 + (q.cy + 1.87) * f + Math.sin(f * Math.PI) * 0.1;
      }
      q.rope.o.set(q.rope.p);
    });
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    if (!full) c.left -= dt;
    const d = Math.min(dt, 1 / 30);
    c.time += d;
    c.run += d * PACE;
    let fun = 0;
    c.pack.forEach((q, i) => {
      const on = i < c.n;
      let to = spot(i) + (on ? Math.sin(c.time * (0.5 + i * 0.13) + i * 2) * 0.1 : 0);
      if (on && c.ball) {
        const off = clamp(((c.ball.x - c.x) / c.u - to) * 0.16, -0.32, 0.4);
        to += off;
        fun = Math.max(fun, off * 0.5);
      }
      const was = q.x.x;
      spring(q.x, to, on ? 9 : 5, on ? 5.4 : 4.4, d);
      if (!on) q.x.x = Math.max(q.x.x, was);
      spring(q.jump, 0, 120, 9, d);
      if (q.jump.x < 0) q.jump = { x: 0, v: 0 };
      spring(q.wag, c.ball ? 0.75 : 0.35, 30, 9, d);
      spring(q.ear, Math.sin(c.time * 9 + i) * 0.12 - q.jump.v * 0.12, 70, 6, d);
    });
    spring(c.pull, clamp((c.n - 1) / 5 + fun), 26, 6, d);
    spring(c.hand, 0.86 + c.pull.x * 0.06 + Math.sin(c.time * 5) * 0.02, 60, 9, d);
    paint();
    ropes(d);
    return c.left > 0;
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const up = w < h;
    const low = !up && h < 430;
    c.w = w;
    c.h = h;
    c.k = fit(canvasRef.current, w, h, 2.2e6);
    c.u = up ? Math.min(h * 0.09, w * 0.166) : Math.min(h * (low ? 0.158 : 0.15), w * 0.098);
    c.x = w * (up ? 0.15 : 0.27);
    c.y = h * (up ? 0.67 : low ? 0.76 : 0.79);
    c.pack.forEach((q, i) => {
      q.x = { x: spot(i), v: 0 };
    });
    paint();
    slack();
    paint();
    wake();
  });

  const set = (v: number) => {
    const c = st.current;
    const to = clamp(v, 1, N);
    if (to === c.n) return;
    if (to > c.n) {
      // In from the right, at a run. Everybody's thrilled.
      const q = c.pack[to - 1];
      q.x = { x: Math.max(spot(to - 1) + 2, (c.w - c.x) / c.u + DOGS[to - 1].len), v: 0 };
      if (!still())
        c.pack.forEach((o, i) => {
          if (i < c.n) o.jump.v = 2.2 + (i % 3) * 0.6;
        });
    }
    c.n = to;
    c.left = Math.max(c.left, 6);
    setN(to);
    setAsked(false);
    if (still()) {
      c.pack.forEach((q, i) => {
        q.x = { x: spot(i), v: 0 };
      });
      c.pull = { x: (to - 1) / 5, v: 0 };
      paint();
      slack();
      paint();
    } else wake();
  };

  useReset(playKey, () => {
    const c = st.current;
    c.n = 1;
    c.ball = null;
    c.left = 17;
    c.pull = { x: 0, v: 0 };
    setN(1);
    setAsked(false);
    c.pack.forEach((q, i) => {
      q.x = { x: spot(i), v: 0 };
      q.jump = { x: 0, v: 0 };
    });
    paint();
    slack();
    wake();
  });
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(1100);
    const more = f.querySelector("[data-more]");
    for (const hold of [1700, 1700]) {
      await g.move(more, 700);
      await g.click();
      await g.wait(hold);
    }
    await g.move([0.86, 0.5], 1000);
    await g.move([0.55, 0.42], 900);
    await g.wait(600);
    for (const hold of [1500, 1500, 1700]) {
      await g.move(more, 700);
      await g.click();
      await g.wait(hold);
    }
    await g.move(f.querySelector("[data-go]"), 800);
    await g.click();
  });

  const p = EACH[n - 1];
  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.pk)}
      onPointerMove={(e) => {
        const c = st.current;
        const f = frameRef.current;
        if (!f || still()) return;
        const q = localPoint(f, e.clientX, e.clientY);
        c.ball = (e.target as Element).closest("[data-ui]") ? null : { x: q.x, y: q.y };
        c.left = Math.max(c.left, 3);
        wake();
      }}
      onPointerLeave={() => {
        st.current.ball = null;
      }}
      onPointerDown={(e) => {
        const c = st.current;
        const f = frameRef.current;
        if (!f || still() || (e.target as Element).closest("[data-ui]")) return;
        const q = localPoint(f, e.clientX, e.clientY);
        c.ball = { x: q.x, y: q.y };
        // Up it goes. Up they go.
        c.pack.forEach((o, i) => {
          if (i < c.n && o.jump.x < 0.05) o.jump.v = 4.2 + (i % 3) * 0.9;
        });
        wake();
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
      <header className={s.head}>
        <p>Pepa walks dogs</p>
        <h3>Cheaper by the dog.</h3>
      </header>
      <div className={s.price} aria-live="polite">
        <p className={s.each}>
          <b key={n}>{euro(p)}</b>
          <span>{n > 1 ? "each" : "an hour"}</span>
        </p>
        <p className={s.sum}>
          {n > 1 && <b>{`${euro(p * n)} an hour for ${n === 2 ? "the pair of them" : `all ${WORDS[n]}`}. `}</b>}
          {DOGS[n - 1].say}
        </p>
      </div>
      <div className={s.acts} data-ui>
        <button type="button" data-more className={s.more} aria-disabled={n >= N} onClick={() => set(n + 1)}>
          {n >= N ? "She’s only got two arms" : "Add another dog"}
        </button>
        <button type="button" aria-disabled={n < 2} onClick={() => set(n - 1)}>
          Take one home
        </button>
        <button type="button" data-go className={s.go} onClick={() => setAsked(true)}>
          {asked ? "Demo only" : "Book a walk"}
        </button>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
