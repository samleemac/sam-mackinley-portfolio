"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { mix, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { clamp } from "../transitions/motion";
import { TEAM, chart, collar, head, jumper, knitted } from "./jumpers";
import k from "./kit.module.css";
import s from "./jumpers.module.css";

/* ------------------------------------------------------------------ */
/* Christmas about page. Five solicitors in terrible jumpers. Press one and */
/* the jumper's knitted again, a row at a time, with what they do on it.     */
/* ------------------------------------------------------------------ */

type Box = { x: number; y: number; s: number };

export function JumpersDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(-1);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    up: false,
    pick: -1,
    /** Portrait only: who's at the front. */
    front: 0,
    floor: 0,
    a: [] as HTMLCanvasElement[],
    b: [] as HTMLCanvasElement[],
    knit: TEAM.map(() => 0),
    glad: TEAM.map(() => 0),
    pos: TEAM.map(() => ({ x: { x: 0, v: 0 }, y: { x: 0, v: 0 }, s: { x: 1, v: 0 } })) as Record<"x" | "y" | "s", Spring>[],
    home: [] as Box[],
    look: { x: 0, y: 0 },
    lookTo: { x: 0, y: 0 },
    t: 0,
    left: 12,
  });

  /** On a phone the one you picked comes forward, and the rest shuffle along. */
  const seats = (): Box[] => {
    const c = st.current;
    if (!c.up) {
      const z = Math.min(c.w * 0.1, c.h * 0.2);
      const gap = Math.min(c.w * 0.184, z * 2.3);
      return TEAM.map((_, i) => ({ x: c.w * 0.5 + (i - 2) * gap, y: c.floor - z * 1.42 - (i === c.pick ? z * 0.16 : 0), s: z }));
    }
    const big = Math.min(c.w * 0.34, (c.floor - c.h * (c.h < 660 ? 0.2 : 0.17)) / 2.85);
    const small = Math.min(c.w * 0.088, c.h * 0.05);
    let j = 0;
    return TEAM.map((_, i) =>
      i === c.front
        ? { x: c.w * 0.5, y: c.floor - big * 1.5, s: big }
        : { x: c.w * (0.14 + 0.24 * j++), y: c.h - small * 1.5 - Math.max(6, c.h * 0.012), s: small },
    );
  };

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.a.length) return;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    // Whoever's picked stands at the front.
    const order = [0, 4, 1, 3, 2].filter((i) => i !== c.pick);
    if (c.pick >= 0) order.push(c.pick);
    for (const i of order) {
      const p = TEAM[i];
      const b = c.pos[i];
      const z = b.s.x;
      g.save();
      if (!c.up || i === c.front) {
        g.beginPath();
        g.rect(0, 0, c.w, c.floor);
        g.clip();
      } else {
        // In a frame, like the ones on the stairs.
        const r = z * 1.27;
        g.beginPath();
        g.roundRect(b.x.x - r, b.y.x - z * 1.52, r * 2, z * 3.02, z * 0.2);
        g.fillStyle = "#dfd0b4";
        g.fill();
        g.clip();
      }
      const bob = still() ? 0 : Math.sin(c.t * 1.5 + i * 1.7) * 0.012;
      g.translate(b.x.x, b.y.x);
      g.scale(z, z);
      const bl = still() ? 0 : Math.max(0, 1 - Math.abs(((c.t + i * 1.37) % 4.3) - 0.09) / 0.09);
      g.save();
      g.translate(0, bob - c.glad[i] * 0.02);
      g.rotate(c.glad[i] * Math.sin(i * 5) * 0.035);
      head(g, p, { x: clamp(c.look.x * 2.4 - (b.x.x / c.w - 0.5) * 2.4 + 0.0, -1, 1), y: c.look.y }, c.glad[i], bl);
      g.restore();
      jumper(g, c.a[i], c.b[i], c.knit[i]);
      collar(g, p);
      g.restore();
    }
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.home.length) return false;
    c.t += dt;
    c.left -= dt;
    let busy = false;
    for (let i = 0; i < 5; i++) {
      const to = i === c.pick ? 1 : 0;
      const kn = c.knit[i];
      c.knit[i] = to ? Math.min(1, kn + dt / 1.5) : Math.max(0, kn - dt / 0.55);
      if (c.knit[i] !== kn) busy = true;
      const gl = c.glad[i];
      c.glad[i] = mix(gl, to, 1 - Math.exp(-dt * 7));
      if (Math.abs(c.glad[i] - to) > 0.004) busy = true;
      for (const q of ["x", "y", "s"] as const) {
        if (!settled(c.pos[i][q], c.home[i][q], 0.05)) {
          spring(c.pos[i][q], c.home[i][q], 120, 17, dt);
          busy = true;
        }
      }
    }
    const e = 1 - Math.exp(-dt * 8);
    c.look.x += (c.lookTo.x - c.look.x) * e;
    c.look.y += (c.lookTo.y - c.look.y) * e;
    if (Math.abs(c.look.x - c.lookTo.x) > 0.003) busy = true;
    draw();
    return busy || (!still() && (!!full || c.left > 0));
  });

  const seat = (jump: boolean) => {
    const c = st.current;
    c.home = seats();
    for (const [i, b] of c.home.entries()) {
      if (jump) for (const q of ["x", "y", "s"] as const) c.pos[i][q] = { x: b[q], v: 0 };
      const el = rowRef.current?.children[i] as HTMLElement | undefined;
      if (el) {
        const r = b.s * (c.up ? 1.27 : 1.16);
        el.style.cssText = `left:${b.x - r}px;top:${b.y - b.s * 1.5}px;width:${r * 2}px;height:${b.s * 3}px`;
      }
    }
  };
  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    c.w = w;
    c.h = h;
    c.k = fit(canvasRef.current, w, h);
    c.up = w < h;
    const small = Math.min(w * 0.088, h * 0.05);
    c.floor = c.up ? h - small * 3.05 - Math.max(12, h * 0.024) - (h < 660 ? 84 : 98) : h * (h < 430 ? 0.8 : 0.83);
    frameRef.current?.style.setProperty("--floor", `${c.floor.toFixed(0)}px`);
    seat(true);
    const px = Math.max(...c.home.map((b) => b.s)) * c.k;
    c.a = TEAM.map((p) => knitted(p, chart(p, false), px));
    c.b = TEAM.map((p) => knitted(p, chart(p, true), px));
    draw();
    wake();
  });
  const pick = (i: number) => {
    const c = st.current;
    c.pick = c.pick === i ? -1 : i;
    if (c.pick >= 0) c.front = i;
    c.left = 12;
    seat(still());
    if (still()) {
      c.knit = c.knit.map((_, j) => (j === c.pick ? 1 : 0));
      c.glad = [...c.knit];
      draw();
    }
    setOn(c.pick);
    wake();
  };
  useReset(playKey, () => {
    const c = st.current;
    c.pick = -1;
    c.front = 0;
    c.knit.fill(0);
    c.glad.fill(0);
    c.left = 12;
    c.lookTo = { x: 0, y: 0 };
    setOn(-1);
    if (c.w) seat(true);
    if (still()) pick(0);
    draw();
    wake();
  });
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const c = st.current;
    await g.wait(900);
    for (const i of [1, 3, 2, 4]) {
      const b = c.home[i];
      await g.move([b.x / c.w, (b.y + b.s * 0.5) / c.h], 750);
      await g.click();
      await g.wait(2700);
    }
  });

  const p = TEAM[on];
  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.ju)}
      onPointerMove={(e) => {
        const c = st.current;
        const q = localPoint(frameRef.current!, e.clientX, e.clientY);
        c.lookTo = { x: q.x / c.w - 0.5, y: clamp((q.y / c.h - 0.5) * 2, -1, 1) };
        wake();
      }}
    >
      <div className={s.head}>
        <p>Abogados Souto</p>
        <h2>Eleven months of the year we wear suits.</h2>
      </div>
      <canvas ref={canvasRef} className={k.fill} aria-hidden="true" />
      <div ref={rowRef} className={s.row}>
        {TEAM.map((x, i) => (
          <button key={x.name} type="button" data-who={i} aria-label={`${x.name}, ${x.does}`} aria-pressed={on === i} onClick={() => pick(i)} />
        ))}
      </div>
      <div className={s.desk} aria-live="polite">
        {p ? (
          <p key={p.name} className={k.up}>
            <b>
              {p.name}. {p.does}.
            </b>{" "}
            {p.line}
          </p>
        ) : (
          <p>
            <b>Five solicitors, one knitting machine.</b> Press a jumper to see who does what.
          </p>
        )}
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
