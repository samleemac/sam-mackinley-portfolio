"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { family, fontReady, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { clamp } from "../transitions/motion";
import k from "./kit.module.css";
import s from "./cracker.module.css";

/* ------------------------------------------------------------------ */
/* Christmas pricing. Three prices, each inside a cracker. Take an end and   */
/* pull. For anybody in a hurry there's a button that just says them.        */
/* ------------------------------------------------------------------ */

const PLANS = [
  { name: "Just us", price: "€38", per: "for two", in: ["Two courses and a pudding", "One bottle, two straws if you like"], joke: "What did the gravy say to the potato? Nothing. It just got on with it.", c: ["#d3203a", "#8e0f27", "#ff7d86"] },
  { name: "The family", price: "€95", per: "for six", in: ["Everything above, with a bird", "Something separate for the fussy one"], joke: "Why did the sprout cross the road? Nobody had asked it to dinner.", c: ["#0e7c74", "#06504d", "#6fd6c6"] },
  { name: "Everybody", price: "€170", per: "for twelve", in: ["Two birds, all the trimmings", "We lend you the chairs"], joke: "How many cousins does it take to lay a table? We’ll let you know.", c: ["#5a2c91", "#381562", "#b98af0"] },
];
type G = CanvasRenderingContext2D;
type Bit = { x: number; y: number; vx: number; vy: number; a: number; va: number; s: number; c: string; life: number; kind: 0 | 1 | 2 };

/** Where the paper gives way. */
const TEAR = [0.0, 0.05, -0.04, 0.06, -0.02, 0.05, -0.05, 0.02];

/** A cracker, one unit from the middle to either end. */
function cracker(g: G, i: number, gap: number, pull: number, font: string, name: string) {
  const [c, dark, light] = PLANS[i].c;
  const r = 0.225;
  const neck = 0.075 - pull * 0.03;
  const half = (side: number) => {
    g.save();
    g.translate(side * gap, 0);
    // The torn edge.
    const clip = new Path2D();
    clip.moveTo(side * 1.2, -0.5);
    for (let j = 0; j < 8; j++) clip.lineTo(gap > 0.001 ? TEAR[j] * 0.8 : -side * 0.004, -0.4 + j * 0.115);
    clip.lineTo(side * 1.2, 0.5);
    clip.closePath();
    g.clip(clip);
    if (gap > 0.001) {
      // Card inside.
      g.fillStyle = "#e6d3ad";
      g.beginPath();
      g.ellipse(side * 0.045, 0, 0.05, r * 0.97, 0, 0, 7);
      g.fill();
    }
    const p = new Path2D();
    const b = 0.52 + pull * 0.02;
    p.moveTo(0, -r);
    p.lineTo(side * b, -r);
    p.quadraticCurveTo(side * (b + 0.06), -r, side * (b + 0.1), -neck);
    p.quadraticCurveTo(side * (b + 0.16), -r * 0.95, side * (0.985 + pull * 0.02), -r * 1.06);
    for (let j = 0; j < 7; j++) {
      p.lineTo(side * (0.94 + pull * 0.02), -r * 1.06 + (j + 0.5) * r * 0.303);
      p.lineTo(side * (0.985 + pull * 0.02), -r * 1.06 + (j + 1) * r * 0.303);
    }
    p.quadraticCurveTo(side * (b + 0.16), r * 0.95, side * (b + 0.1), neck);
    p.quadraticCurveTo(side * (b + 0.06), r, side * b, r);
    p.lineTo(0, r);
    p.closePath();
    g.fillStyle = c;
    g.fill(p);
    g.save();
    g.clip(p);
    // Printed foil: stripes, spots or stars.
    g.fillStyle = light;
    g.globalAlpha = 0.5;
    if (i === 0) for (let x = -1.3; x < 1.3; x += 0.13) {
      g.beginPath();
      g.moveTo(x, -0.3);
      g.lineTo(x + 0.05, -0.3);
      g.lineTo(x + 0.22, 0.3);
      g.lineTo(x + 0.17, 0.3);
      g.fill();
    }
    else for (let x = -11; x < 12; x++) for (let y = -3; y < 4; y++) {
      g.beginPath();
      const X = x * 0.1 + (y & 1) * 0.05;
      const Y = y * 0.085;
      if (i === 1) g.arc(X, Y, 0.02, 0, 7);
      else for (let q = 0; q < 8; q++) g.lineTo(X + Math.cos(q * 0.785) * (q % 2 ? 0.01 : 0.032), Y + Math.sin(q * 0.785) * (q % 2 ? 0.01 : 0.032));
      g.fill();
    }
    g.globalAlpha = 1;
    // Round, and shiny.
    const sh = g.createLinearGradient(0, -r, 0, r);
    sh.addColorStop(0, "rgba(255,255,255,.05)");
    sh.addColorStop(0.2, "rgba(255,255,255,.62)");
    sh.addColorStop(0.32, "rgba(255,255,255,.1)");
    sh.addColorStop(0.6, "rgba(0,0,0,.06)");
    sh.addColorStop(0.88, "rgba(0,0,0,.42)");
    sh.addColorStop(1, "rgba(0,0,0,.2)");
    g.fillStyle = sh;
    g.fillRect(-1.2, -0.3, 2.4, 0.6);
    // Pleats, from the pinch out.
    g.lineWidth = 0.008;
    for (let j = -4; j < 5; j++) {
      g.strokeStyle = j % 2 ? "rgba(255,255,255,.4)" : dark;
      g.beginPath();
      g.moveTo(side * (b + 0.1), j * neck * 0.22);
      g.quadraticCurveTo(side * (b + 0.2), j * r * 0.2, side * 1.02, j * r * 0.26);
      g.moveTo(side * (b + 0.1), j * neck * 0.22);
      g.quadraticCurveTo(side * (b + 0.05), j * r * 0.2, side * (b - 0.02), j * r * 0.23);
      g.stroke();
    }
    g.fillStyle = "#f6c945";
    g.fillRect(side * (b - 0.075) - 0.02, -r, 0.04, r * 2);
    g.fillStyle = sh;
    g.fillRect(side * (b - 0.075) - 0.02, -r, 0.04, r * 2);
    g.restore();
    // Ribbon round the pinch.
    g.fillStyle = "#f6c945";
    g.beginPath();
    g.roundRect(side * (b + 0.1) - 0.022, -neck * 1.25, 0.044, neck * 2.5, 0.02);
    g.fill();
    // Label, half on each side of the bang.
    g.fillStyle = "#fff8e6";
    g.beginPath();
    g.roundRect(-0.36, -0.12, 0.72, 0.24, 0.05);
    g.fill();
    g.strokeStyle = "#f6c945";
    g.lineWidth = 0.012;
    g.beginPath();
    g.roundRect(-0.34, -0.1, 0.68, 0.2, 0.04);
    g.stroke();
    g.save();
    g.scale(0.001, 0.001);
    g.fillStyle = dark;
    g.font = `400 112px ${font}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(name, 0, 6);
    g.restore();
    g.restore();
  };
  half(-1);
  half(1);
}

export function CrackerDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(-1);
  const [all, setAll] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    L: 200,
    at: [] as { x: number; y: number }[],
    font: "sans-serif",
    gap: PLANS.map(() => ({ x: 0, v: 0 })) as Spring[],
    pull: PLANS.map(() => 0),
    done: PLANS.map(() => false),
    auto: PLANS.map(() => 0),
    held: null as null | { i: number; x: number; d: number; moved: boolean },
    bits: [] as Bit[],
    flash: 0,
    fx: 0,
    fy: 0,
    last: -1,
    t: 0,
  });

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.at.length) return;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    for (const [i, p] of c.at.entries()) {
      const pl = c.pull[i];
      const j = pl > 0.4 ? (pl - 0.4) * 3 : 0;
      const gap = c.gap[i].x;
      g.save();
      g.translate(p.x + Math.sin(c.t * 90) * j, p.y + Math.cos(c.t * 77) * j);
      g.rotate([-0.035, 0.03, -0.025][i]);
      g.scale(c.L * (1 - Math.max(0, gap) * 0.62), c.L * (1 - Math.max(0, gap) * 0.62));
      g.fillStyle = "rgba(120,60,0,.24)";
      for (const d of [-1, 1]) {
        g.beginPath();
        g.ellipse(d * (0.5 + gap), 0.27, 0.52, 0.045, 0, 0, 7);
        g.fill();
      }
      cracker(g, i, gap, pl, c.font, PLANS[i].name);
      if (c.done[i] && gap > 0.12) {
        // The price stays behind, so you can still compare them.
        const q = clamp((gap - 0.12) * 5);
        g.scale(0.001 * q, 0.001 * q);
        g.fillStyle = "#3a1230";
        g.font = `400 235px ${c.font}`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(PLANS[i].price, 0, 12);
      }
      g.restore();
    }
    if (c.flash > 0) {
      const f = c.flash;
      const R = c.L * (0.45 + (1 - f) * 0.55);
      g.save();
      g.translate(c.fx, c.fy);
      g.globalAlpha = Math.min(1, f * 1.6);
      for (const [z, col] of [[1, "#fff"], [0.7, "#ffe45c"], [0.42, "#fff"]] as const) {
        g.fillStyle = col;
        g.beginPath();
        for (let a = 0; a < 26; a++) {
          const q = R * z * (a % 2 ? 0.52 : 0.85 + ((a * 7) % 5) * 0.07);
          g.lineTo(Math.cos(a * 0.2417) * q, Math.sin(a * 0.2417) * q * 0.8);
        }
        g.fill();
      }
      g.restore();
    }
    for (const b of c.bits) {
      g.globalAlpha = b.kind === 2 ? b.life * 0.5 : Math.min(1, b.life * 2);
      g.fillStyle = b.c;
      g.save();
      g.translate(b.x, b.y);
      g.rotate(b.a);
      g.beginPath();
      if (b.kind === 2) g.arc(0, 0, b.s * (2 - b.life), 0, 7);
      else if (b.kind === 1) for (let q = 0; q < 10; q++) g.lineTo(Math.cos(q * 0.628) * b.s * (q % 2 ? 0.45 : 1), Math.sin(q * 0.628) * b.s * (q % 2 ? 0.45 : 1));
      else g.rect(-b.s, -b.s * 0.4 * Math.cos(b.a * 2), b.s * 2, b.s * 0.8 * Math.cos(b.a * 2));
      g.fill();
      g.restore();
    }
    g.globalAlpha = 1;
  };

  const bang = (i: number) => {
    const c = st.current;
    const p = c.at[i];
    c.done[i] = true;
    c.pull[i] = 0;
    c.auto[i] = 0;
    c.last = i;
    if (still()) c.gap[i].x = 0.62;
    else {
      c.gap[i].v = 7;
      c.flash = 1;
      c.fx = p.x;
      c.fy = p.y;
      const r = Math.random;
      for (let j = 0; j < 70; j++) {
        const a = r() * 6.283;
        const v = c.L * (0.6 + r() * 2.6);
        const kind = j < 12 ? 2 : j % 4 === 0 ? 1 : 0;
        c.bits.push({
          x: p.x + Math.cos(a) * c.L * 0.1,
          y: p.y,
          vx: Math.cos(a) * v * (kind === 2 ? 0.4 : 1),
          vy: Math.sin(a) * v * 0.8 * (kind === 2 ? 0.4 : 1) - (kind === 2 ? 0 : c.L * 0.8),
          a: r() * 6,
          va: (r() - 0.5) * 14,
          s: kind === 2 ? c.L * (0.05 + r() * 0.08) : c.L * (0.018 + r() * 0.025),
          c: kind === 2 ? "#fff" : [...PLANS[i].c, "#fff", "#e8a800"][(r() * 5) | 0],
          life: 1,
          kind,
        });
      }
    }
    setOn(i);
    draw();
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    c.t += dt;
    let busy = false;
    for (let i = 0; i < 3; i++) {
      if (c.auto[i] > 0 && !c.done[i]) {
        c.auto[i] += dt;
        c.pull[i] = clamp(c.auto[i] / 0.5);
        if (c.auto[i] > 0.62) bang(i);
        busy = true;
      } else if (c.held?.i !== i && c.pull[i] > 0) {
        c.pull[i] = Math.max(0, c.pull[i] - dt * 6);
        busy = true;
      } else if (c.held?.i === i) busy = true;
      const to = c.done[i] ? 0.62 : 0;
      if (!settled(c.gap[i], to, 0.002)) {
        spring(c.gap[i], to, 150, 17, dt);
        busy = true;
      }
    }
    if (c.flash > 0) {
      c.flash = Math.max(0, c.flash - dt * 5);
      busy = true;
    }
    for (const b of c.bits) {
      const e = Math.exp(-dt * (b.kind === 2 ? 3.5 : 1.9));
      b.vx *= e;
      b.vy = b.vy * e + (b.kind === 2 ? -c.L * 0.1 : c.L * 2.1) * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.a += b.va * dt;
      b.life -= dt * (b.kind === 2 ? 1.1 : 0.42);
      busy = true;
    }
    c.bits = c.bits.filter((b) => b.life > 0 && b.y < c.h + 20);
    draw();
    return busy;
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const el = frameRef.current;
    if (!el) return;
    c.w = w;
    c.h = h;
    c.k = fit(canvasRef.current, w, h);
    const up = w < h;
    if (up) {
      const top = h < 660 ? 0.15 : 0.17;
      const step = Math.min(h * 0.125, w * 0.27);
      c.L = Math.min(w * 0.4, step / 0.56);
      c.at = PLANS.map((_, i) => ({ x: w * 0.5, y: h * top + step * (i + 0.5) }));
      el.style.setProperty("--slip", `${(h * top + step * 3 + 8).toFixed(0)}px`);
    } else {
      const small = h < 430;
      const y0 = h * (small ? 0.2 : 0.31);
      const step = (h * (small ? 0.96 : 0.93) - y0) / 3;
      c.L = Math.min(w * 0.225, step / 0.58);
      c.at = PLANS.map((_, i) => ({ x: w * 0.045 + c.L * 1.04 + (i % 2) * w * 0.012, y: y0 + step * (i + 0.5) }));
    }
    for (const [i, b] of [...(rowRef.current?.children ?? [])].entries()) {
      const p = c.at[i];
      b.setAttribute("style", `left:${p.x - c.L}px;top:${p.y - c.L * 0.27}px;width:${c.L * 2}px;height:${c.L * 0.54}px`);
    }
    c.font = family(el, "--xm-pay");
    draw();
    fontReady(el, "--xm-pay").then(() => frameRef.current && draw());
  });
  const go = (i: number) => {
    const c = st.current;
    setAll(false);
    if (c.done[i]) {
      c.last = i;
      return setOn(i);
    }
    if (still()) return bang(i);
    if (!c.auto[i]) c.auto[i] = 0.001;
    wake();
  };
  useReset(playKey, () => {
    const c = st.current;
    c.done.fill(false);
    c.pull.fill(0);
    c.auto.fill(0);
    c.gap = c.gap.map(() => ({ x: 0, v: 0 }));
    c.bits = [];
    c.flash = 0;
    c.held = null;
    setOn(-1);
    setAll(false);
    if (still() && c.at.length) bang(1);
    draw();
  });
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const c = st.current;
    await g.wait(700);
    for (const i of [1, 0, 2]) {
      const p = c.at[i];
      const at = (d: number): [number, number] => [(p.x + c.L * d) / c.w, p.y / c.h];
      await g.move(at(0.78), 800);
      g.down();
      await g.move(at(1.16), 620);
      g.up();
      await g.wait(2700);
    }
  });

  const end = () => {
    const c = st.current;
    if (c.held) c.held = null;
    wake();
  };
  const p = PLANS[on];
  return (
    <div ref={frameRef} className={cx(t.frame, s.cr)}>
      <div className={s.head}>
        <p>Cea Boa</p>
        <h2>Pull one. The price is inside.</h2>
      </div>
      <canvas ref={canvasRef} className={k.fill} aria-hidden="true" />
      <div ref={rowRef} className={s.row}>
        {PLANS.map((x, i) => (
          <button
            key={x.name}
            type="button"
            data-pull={i}
            aria-label={on === i || all ? `${x.name}, ${x.price} ${x.per}` : `Pull the cracker for ${x.name}`}
            onPointerDown={(e) => {
              const c = st.current;
              if (c.done[i] || c.auto[i]) return;
              if (e.nativeEvent.isTrusted) e.currentTarget.setPointerCapture(e.pointerId);
              c.held = { i, x: localPoint(frameRef.current!, e.clientX, e.clientY).x, d: 0, moved: false };
            }}
            onPointerMove={(e) => {
              const c = st.current;
              if (c.held?.i !== i) return;
              c.held.d = Math.abs(localPoint(frameRef.current!, e.clientX, e.clientY).x - c.held.x);
              if (c.held.d > 6) c.held.moved = true;
              c.pull[i] = clamp(c.held.d / (c.L * 0.3));
              if (c.pull[i] >= 1) {
                c.held = null;
                setAll(false);
                bang(i);
              }
              wake();
            }}
            onPointerUp={end}
            onPointerCancel={end}
            onClick={() => go(i)}
          />
        ))}
      </div>
      <div className={s.slot} aria-live="polite">
        {all ? (
          <div key="all" className={cx(s.slip, s.list)}>
            {PLANS.map((x) => (
              <p key={x.name}>
                <b>{x.name}</b>
                <span>{x.per}</span>
                <strong>{x.price}</strong>
              </p>
            ))}
            <em>No joke with this one. You were in a hurry.</em>
          </div>
        ) : p ? (
          <div key={p.name} className={s.slip} style={{ "--c": p.c[0] } as React.CSSProperties}>
            <svg className={s.crown} viewBox="0 0 200 74" aria-hidden="true">
              <path d="M4 70 14 12 39 44 57 6 79 42 100 2 121 42 143 6 161 44 186 12 196 70Q100 58 4 70Z" />
              <path d="M39 44 47 63M79 42 84 61M121 42 116 61M161 44 153 63" />
            </svg>
            <h3>{p.name}</h3>
            <p className={s.price}>
              {p.price} <small>{p.per}</small>
            </p>
            <ul>
              {p.in.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <em>{p.joke}</em>
          </div>
        ) : (
          <div key="none" className={s.idle}>
            <p>Christmas dinner, cooked by us and driven to your door by eleven. You do the arguing.</p>
          </div>
        )}
      </div>
      <button
        type="button"
        className={s.all}
        onClick={() => {
          const c = st.current;
          for (let i = 0; i < 3; i++) {
            c.done[i] = true;
            if (still()) c.gap[i].x = 0.62;
          }
          setAll(true);
          draw();
          wake();
        }}
      >
        Or just show me the prices
      </button>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
