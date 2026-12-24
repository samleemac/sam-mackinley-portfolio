"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { clamp, seeded } from "../transitions/motion";
import { family, fontReady, mix, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { useQuad, type Quad } from "../testimonials/quad";
import { FOIL, kitchen, PIECES, snap, type Look } from "./choc";
import s from "./choc.module.css";

/* ------------------------------------------------------------------ */
/* P3. Why's it six euros? If you charge more than the shop next door,    */
/* people want to know what for. So the bar's the bill: twenty-four        */
/* squares at 25 cents, and every bit you snap off tells you whose it is.  */
/* ------------------------------------------------------------------ */

const PARTS = [
  { price: "€1.75", who: "The people who grew it", say: "About twice what the market pays, and they get it before the boat leaves." },
  { price: "€1.25", who: "The two of us", say: "Plus Nuria on Saturdays. Nuria does most of it." },
  { price: "€1.00", who: "The shop you bought it in", say: "They have to pay for the door with the bell on it." },
  { price: "75c", who: "Milk, sugar and mistakes", say: "Mostly milk. We don’t talk about the batch with the rosemary." },
  { price: "50c", who: "Tax", say: "He’s never even tried it." },
  { price: "50c", who: "Rent and the lights", say: "There’s one oven, and it’s always on." },
  { price: "25c", who: "What’s left over", say: "That one’s ours. We usually eat it." },
];
const N = PIECES.length;
type Crumb = { x: number; y: number; vx: number; vy: number; r: number; z: number; vz: number; a: number };

export function ChocDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const foilRef = useRef<HTMLCanvasElement>(null);
  const barRef = useRef<HTMLCanvasElement>(null);
  const topRef = useRef<HTMLCanvasElement>(null);
  const quadRef = useRef<Quad | null>(null);
  const [off, setOff] = useState<number[]>([]);
  const [asked, setAsked] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    fk: 1,
    up: null as null | boolean,
    cell: 60,
    x: 0,
    y: 0,
    off: [] as number[],
    gl: null as ReturnType<typeof kitchen>,
    bar: null as null | ReturnType<typeof snap>,
    out: Array.from({ length: N }, () => ({ x: 0, v: 0 }) as Spring),
    near: Array.from({ length: N }, () => ({ x: 0, v: 0 }) as Spring),
    aim: [0, 0],
    tilt: [0, 0],
    crumbs: [] as Crumb[],
    left: 12,
  });

  const last = (l: number[]) => (l.length ? l[l.length - 1] : -1);
  /** Where a piece is just now, given how far off it's come. */
  const look = (i: number): Look => {
    const c = st.current;
    const b = c.bar!;
    const p = b.pieces[i];
    const r = seeded(i * 13 + 5);
    const [dx, dy] = [p.mid[0] - b.cols / 2, p.mid[1] - b.rows / 2];
    const l = Math.hypot(dx, dy) || 1;
    const o = c.out[i].x;
    const n = c.near[i].x;
    // The middle one hasn't got an outside to go to, so it comes up instead.
    const far = l < 0.9 ? 0.05 : 0.34;
    return {
      x: c.x + (dx + (dx / l) * far * o) * c.cell,
      y: c.y + (dy + (dy / l) * far * o) * c.cell - n * c.cell * 0.16,
      rot: (r() - 0.5) * 0.36 * o,
      size: 1 + 0.07 * n + (l < 0.9 ? 0.06 * o : 0),
      tilt: [c.tilt[0] + (r() - 0.5) * 0.14 * o + n * 0.05, c.tilt[1] + (r() - 0.5) * 0.14 * o + n * 0.09],
      lift: 0.24 * o + 0.8 * n,
      glow: n,
      open: o,
    };
  };

  const paint = () => {
    const c = st.current;
    if (!c.gl || !c.bar || !c.w) return;
    c.gl.clear();
    const all = c.bar.pieces.map((_, i) => look(i));
    const order = all.map((_, i) => i).sort((a, b) => all[a].lift - all[b].lift);
    // Everything still on the bar throws one shadow. Anything off it throws its own.
    order.forEach((i) => all[i].lift < 0.3 && c.gl!.one(i, all[i], c.cell, c.k, true));
    order.forEach((i) => {
      if (all[i].lift >= 0.3) c.gl!.one(i, all[i], c.cell, c.k, true);
      c.gl!.one(i, all[i], c.cell, c.k, false);
    });
    const g = topRef.current?.getContext("2d");
    if (!g) return;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    c.crumbs.forEach((q) => {
      g.fillStyle = "rgb(70 24 10 / 0.3)";
      g.beginPath();
      g.ellipse(q.x + 1.5 + q.z * 0.3, q.y + 2 + q.z * 0.4, q.r, q.r * 0.8, q.a, 0, 7);
      g.fill();
      g.fillStyle = q.r > 2.6 ? "#5b2a12" : "#6f3a1c";
      g.beginPath();
      for (let i = 0; i < 6; i++) g.lineTo(q.x + Math.cos(q.a + i * 1.05) * q.r * (i % 2 ? 1.1 : 0.75), q.y - q.z + Math.sin(q.a + i * 1.05) * q.r * (i % 3 ? 1 : 0.7));
      g.fill();
    });
  };
  const wrapper = () => {
    const c = st.current;
    const q = quadRef.current;
    if (!q || !c.bar) return;
    const { gl, u } = q;
    gl.uniform1f(u("k"), c.fk);
    gl.uniform2f(u("mid"), c.x + c.cell * 0.04, c.y + c.cell * 0.05);
    gl.uniform2f(u("half_"), (c.bar.cols / 2) * c.cell * 1.25, (c.bar.rows / 2) * c.cell * 1.28);
    q.draw();
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w || !c.gl) return false;
    if (!full) c.left -= dt;
    let busy = false;
    const now = last(c.off);
    for (let i = 0; i < N; i++) {
      const o = c.off.includes(i) ? 1 : 0;
      const n = now === i ? 1 : 0;
      spring(c.out[i], o, 190, 15, dt);
      spring(c.near[i], n, 90, 13, dt);
      if (!settled(c.out[i], o, 0.002) || !settled(c.near[i], n, 0.002)) busy = true;
    }
    c.tilt = c.tilt.map((v, i) => mix(v, c.aim[i], 1 - Math.exp(-dt * 6)));
    if (Math.hypot(c.tilt[0] - c.aim[0], c.tilt[1] - c.aim[1]) > 0.002) busy = true;
    c.crumbs.forEach((q) => {
      if (q.z <= 0 && q.vz === 0) return;
      busy = true;
      q.vz -= 900 * dt;
      q.z += q.vz * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.a += q.vx * dt * 0.05;
      if (q.z <= 0) {
        q.z = 0;
        q.vz = q.vz < -90 ? -q.vz * 0.3 : 0;
        q.vx *= 0.5;
        q.vy *= 0.5;
      }
    });
    paint();
    return busy;
  });

  useQuad(foilRef, FOIL, quadRef, wrapper);
  useEffect(() => {
    const cv = barRef.current;
    const f = frameRef.current;
    if (!cv || !f) return;
    const c = st.current;
    const build = () => {
      c.gl = kitchen(cv, family(f, "--pr-shrikhand"));
      if (c.bar) c.gl?.cut(c.bar.pieces);
      paint();
      wake();
    };
    build();
    fontReady(f, "--pr-shrikhand", "400").then(() => {
      c.gl?.letter(family(f, "--pr-shrikhand"));
      paint();
    });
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
    const up = w < h;
    c.w = w;
    c.h = h;
    c.k = fit(barRef.current, w, h, 2.2e6);
    fit(topRef.current, w, h, 2.2e6);
    c.fk = fit(foilRef.current, w, h, 1.6e6);
    if (c.up !== up) {
      c.up = up;
      c.bar = snap(up);
      c.gl?.cut(c.bar.pieces);
    }
    c.cell = up ? Math.min((w * 0.66) / 4, (h * 0.45) / 6) : Math.min((w * 0.45) / 6, (h * 0.7) / 4);
    c.x = w * (up ? 0.5 : 0.675);
    c.y = h * (up ? 0.385 : 0.5);
    c.crumbs = [];
    const f = frameRef.current;
    if (f) {
      f.style.setProperty("--bx", `${c.x}px`);
      f.style.setProperty("--by", `${c.y}px`);
      f.style.setProperty("--bw", `${c.cell * (up ? 4 : 6)}px`);
      f.style.setProperty("--bh", `${c.cell * (up ? 6 : 4)}px`);
    }
    wrapper();
    paint();
    wake();
  });

  const set = (l: number[]) => {
    const c = st.current;
    const fresh = l.length > c.off.length ? last(l) : -1;
    c.off = l;
    setOff(l);
    setAsked(false);
    if (!l.length) c.crumbs = [];
    if (still()) {
      for (let i = 0; i < N; i++) {
        c.out[i] = { x: l.includes(i) ? 1 : 0, v: 0 };
        c.near[i] = { x: last(l) === i ? 1 : 0, v: 0 };
      }
      paint();
      return;
    }
    if (fresh >= 0 && c.bar) {
      c.out[fresh].v = 5;
      // It never breaks clean.
      const p = c.bar.pieces[fresh];
      for (let i = 0; i < 9 + p.cells.length * 2; i++) {
        const [cx0, cy0] = p.cells[Math.floor(Math.random() * p.cells.length)];
        const a = Math.random() * 6.28;
        c.crumbs.push({
          x: c.x + (cx0 + 0.5 + Math.cos(a) * 0.55 - c.bar.cols / 2) * c.cell,
          y: c.y + (cy0 + 0.5 + Math.sin(a) * 0.55 - c.bar.rows / 2) * c.cell,
          vx: Math.cos(a) * (30 + Math.random() * 110),
          vy: Math.sin(a) * (30 + Math.random() * 110),
          z: 4,
          vz: 80 + Math.random() * 190,
          r: c.cell * (0.012 + Math.random() ** 2 * 0.05),
          a,
        });
      }
    }
    wake();
  };
  const next = () => {
    const l = st.current.off;
    if (l.length >= N) return set([]);
    for (let i = 0; i < N; i++) if (!l.includes(i)) return set([...l, i]);
  };
  /** Which piece is under a point, wherever it's got to. */
  const under = (x: number, y: number) => {
    const c = st.current;
    if (!c.bar) return -1;
    let best = -1;
    let top = -1;
    c.bar.pieces.forEach((p, i) => {
      const q = look(i);
      const [dx, dy] = [(x - q.x) / (c.cell * q.size), (y - q.y) / (c.cell * q.size)];
      const cs = Math.cos(-q.rot);
      const sn = Math.sin(-q.rot);
      const [ax, ay] = [dx * cs - dy * sn + p.mid[0], dx * sn + dy * cs + p.mid[1]];
      if (c.bar!.at(Math.floor(ax), Math.floor(ay)) === i && q.lift > top) {
        best = i;
        top = q.lift;
      }
    });
    return best;
  };

  useReset(playKey, () => {
    st.current.aim = [0, 0];
    st.current.left = 12;
    set([]);
  });
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1300);
    const on = (i: number): [number, number] => {
      const q = look(i);
      const c = st.current;
      const p = c.bar!.pieces[i];
      const [x, y] = p.cells[Math.floor(p.cells.length / 2)];
      return [(q.x + (x + 0.5 - p.mid[0]) * c.cell) / c.w, (q.y + (y + 0.5 - p.mid[1]) * c.cell) / c.h];
    };
    for (const [i, hold] of [[0, 2700], [1, 2500], [4, 2000], [3, 1900], [6, 2300]]) {
      await g.move(on(i), 850);
      g.down();
      g.up();
      await g.wait(hold);
    }
    await g.move(frameRef.current?.querySelector("[data-go]") ?? null, 900);
    await g.click();
  });

  const p = off.length ? PARTS[last(off)] : null;
  const all = off.length >= N;
  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.ch)}
      onPointerDown={(e) => {
        if ((e.target as Element).closest("button")) return;
        const q = localPoint(frameRef.current!, e.clientX, e.clientY);
        const i = under(q.x, q.y);
        if (i < 0) return;
        const l = st.current.off;
        // Press one that's already off and you just get to read it again.
        set([...l.filter((v) => v !== i), i]);
      }}
      onPointerMove={(e) => {
        const c = st.current;
        const f = frameRef.current;
        if (!f || still()) return;
        const q = localPoint(f, e.clientX, e.clientY);
        c.aim = [clamp((q.x - c.x) / c.w, -0.6, 0.6) * 0.34, clamp((q.y - c.y) / c.h, -0.6, 0.6) * 0.34];
        f.style.cursor = under(q.x, q.y) >= 0 ? "pointer" : "";
        wake();
      }}
    >
      <div className={s.paper} aria-hidden="true">
        <p>
          Dous <span>70%</span>
        </p>
      </div>
      <canvas ref={foilRef} aria-hidden="true" />
      <canvas ref={barRef} aria-hidden="true" />
      <canvas ref={topRef} aria-hidden="true" />
      <div className={s.words} aria-live="polite">
        {p ? (
          <div key={last(off)}>
            <p className={s.price}>{p.price}</p>
            <h3>{p.who}</h3>
            <p className={s.say}>{p.say}</p>
          </div>
        ) : (
          <div>
            <h3 className={s.big}>Why’s it six euros?</h3>
            <p className={s.say}>Twenty-four squares, 25 cents each. Snap a bit off and we’ll tell you whose it is.</p>
          </div>
        )}
      </div>
      <div className={s.acts}>
        <button type="button" className={s.go} data-go onClick={() => setAsked(true)}>
          {asked ? "Demo only" : "Buy a bar, €6"}
        </button>
        <button type="button" onClick={next}>
          {all ? "Put it back together" : off.length ? "Snap another bit" : "Snap a bit off"}
        </button>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
