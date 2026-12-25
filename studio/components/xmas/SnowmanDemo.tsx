"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { mix, still, useFrameSize, useLoop, useReset } from "../navs/showpiece";
import { clamp, seeded } from "../transitions/motion";
import k from "./kit.module.css";
import s from "./snowman.module.css";

/* ------------------------------------------------------------------ */
/* Christmas how it works. Three steps, three snowballs, one snowman. Then  */
/* they're boiler fitters, so somebody puts the heating on.                  */
/* ------------------------------------------------------------------ */

const STEPS = [
  { h: "We come and look", p: "Half an hour, free, and we take our boots off." },
  { h: "You get one price", p: "Written down by the next day. It doesn’t move." },
  { h: "We put it in", p: "One day, usually. You’ll be warm by teatime." },
];
type G = CanvasRenderingContext2D;
const ease = (x: number) => x * x * (3 - 2 * x);

/** Bits the snow picked up on the way, so you can see it's rolling. */
const BITS = [0, 1, 2].map((n) => {
  const r = seeded(n + 11);
  return Array.from({ length: 26 }, () => ({ a: r() * 6.283, d: Math.sqrt(r()) * 0.9, s: 0.02 + r() * 0.05, leaf: r() < 0.22 }));
});
const SNOW = (() => {
  const r = seeded(4);
  return Array.from({ length: 90 }, () => ({ x: r(), y: r(), z: 0.35 + r() * 0.65, p: r() * 6.3 }));
})();

function ball(g: G, x: number, y: number, r: number, turn: number, n: number, sx = 1, sy = 1) {
  g.save();
  g.translate(x, y);
  g.scale(sx, sy);
  const f = g.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.1, 0, 0, r * 1.02);
  f.addColorStop(0, "#ffffff");
  f.addColorStop(0.5, "#f1f6fc");
  f.addColorStop(0.82, "#c6d9ee");
  f.addColorStop(1, "#9fbbdc");
  g.fillStyle = f;
  g.beginPath();
  g.arc(0, 0, r, 0, 7);
  g.fill();
  for (const b of BITS[n]) {
    const a = b.a + turn;
    const bx = Math.cos(a) * b.d * r;
    const by = Math.sin(a) * b.d * r;
    g.fillStyle = b.leaf ? "#a8763f" : "rgba(130,165,205,.42)";
    g.beginPath();
    g.ellipse(bx, by, b.s * r * (b.leaf ? 0.9 : 1.3), b.s * r * (b.leaf ? 0.4 : 0.8), a, 0, 7);
    g.fill();
  }
  g.restore();
}

export function SnowmanDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState(1);
  const [hot, setHot] = useState(false);
  const st = useRef({ w: 0, h: 0, k: 1, x: 0, y: 0, R: 60, to: 1, c: [0, 0, 0], on: 0, melt: 0, hot: false, hop: 0, t: 0, left: 14 });

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.w) return;
    const { w, h, R, x, y } = c;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    const warm = ease(clamp(c.melt * 3));
    const sky = g.createLinearGradient(0, 0, 0, y);
    sky.addColorStop(0, "#8fc3e8");
    sky.addColorStop(1, "#e3f1f8");
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    // Hills, trees, and the house it's all in aid of.
    g.fillStyle = "#cfe3f0";
    g.beginPath();
    g.moveTo(0, y);
    for (let i = 0; i <= 30; i++) g.lineTo((i / 30) * w, y - R * (0.75 + Math.sin(i * 0.42 + 1) * 0.42 + Math.sin(i * 0.17) * 0.4));
    g.lineTo(w, y);
    g.fill();
    for (let i = 0; i < 15; i++) {
      const tx = ((i * 0.618 + 0.07) % 1) * w;
      const th = R * (0.8 + ((i * 7) % 5) * 0.13);
      g.fillStyle = i % 2 ? "#6f9db1" : "#82adbd";
      for (let j = 0; j < 3; j++) {
        g.beginPath();
        g.moveTo(tx - th * (0.26 - j * 0.06), y - R * 0.05 - j * th * 0.26);
        g.lineTo(tx, y - R * 0.05 - j * th * 0.26 - th * 0.46);
        g.lineTo(tx + th * (0.26 - j * 0.06), y - R * 0.05 - j * th * 0.26);
        g.fill();
      }
    }
    const hx = x + R * 1.5;
    const hw = R * 2.3;
    const hh = R * 1.35;
    g.fillStyle = "#d95a3a";
    g.fillRect(hx, y - hh, hw, hh);
    g.fillStyle = "rgba(90,20,20,.13)";
    for (let j = 0; j < 9; j++) g.fillRect(hx, y - hh + (j * hh) / 9, hw, R * 0.016);
    g.fillStyle = "#8e3423";
    g.fillRect(hx + hw * 0.2, y - hh - R * 1.02, R * 0.3, R * 0.7);
    if (warm) {
      for (let j = 0; j < 7; j++) {
        const q = (c.t * 0.22 + j / 7) % 1;
        g.fillStyle = `rgba(255,255,255,${0.75 * warm * (1 - q)})`;
        g.beginPath();
        g.arc(hx + hw * 0.2 + R * 0.15 + Math.sin(q * 5 + j) * R * 0.14 + q * R * 0.5, y - hh - R * (1.05 + q * 1.5), R * (0.1 + q * 0.3), 0, 7);
        g.fill();
      }
    }
    g.fillStyle = "#fff";
    g.beginPath();
    g.moveTo(hx - R * 0.24, y - hh + R * 0.06);
    g.quadraticCurveTo(hx + hw * 0.22, y - hh - R * 0.86, hx + hw * 0.5, y - hh - R * 0.9);
    g.quadraticCurveTo(hx + hw * 0.78, y - hh - R * 0.86, hx + hw + R * 0.24, y - hh + R * 0.06);
    g.quadraticCurveTo(hx + hw * 0.8, y - hh - R * 0.04, hx + hw * 0.62, y - hh + R * 0.09);
    g.quadraticCurveTo(hx + hw * 0.42, y - hh - R * 0.02, hx + hw * 0.24, y - hh + R * 0.08);
    g.quadraticCurveTo(hx + hw * 0.1, y - hh, hx - R * 0.24, y - hh + R * 0.06);
    g.fill();
    for (const q of [0.12, 0.6]) {
      const wx = hx + hw * q;
      const wy = y - hh * 0.76;
      if (warm) {
        const f = g.createRadialGradient(wx + R * 0.32, wy + R * 0.25, 0, wx + R * 0.32, wy + R * 0.25, R * 1.1);
        f.addColorStop(0, `rgba(255,196,80,${0.75 * warm})`);
        f.addColorStop(1, "rgba(255,170,60,0)");
        g.fillStyle = f;
        g.fillRect(wx - R, wy - R, R * 2.7, R * 2.6);
      }
      g.fillStyle = "#fff6e6";
      g.fillRect(wx - R * 0.05, wy - R * 0.05, R * 0.74, R * 0.6);
      g.fillStyle = warm > 0.02 ? `rgb(${(mix(74, 255, warm)) | 0},${(mix(96, 200, warm)) | 0},${(mix(120, 84, warm)) | 0})` : "#4a6078";
      g.fillRect(wx, wy, R * 0.64, R * 0.5);
      g.fillStyle = "#fff6e6";
      g.fillRect(wx + R * 0.29, wy, R * 0.05, R * 0.5);
      g.beginPath();
      g.roundRect(wx - R * 0.09, wy + R * 0.5, R * 0.82, R * 0.13, R * 0.06);
      g.fill();
    }
    // The garden.
    const gr = g.createLinearGradient(0, y - R * 0.3, 0, h);
    gr.addColorStop(0, "#ffffff");
    gr.addColorStop(1, "#d4e4f2");
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(0, h);
    for (let i = 0; i <= 40; i++) g.lineTo((i / 40) * w, y - R * 0.12 - Math.sin(i * 0.2 + 0.6) * R * 0.07);
    g.lineTo(w, h);
    g.fill();

    // Where each ball's been, and where it ends up.
    const m = c.melt;
    const slump = 1 - ease(clamp(m * 1.12)) * 0.97;
    const wide = 1 + Math.sin(clamp(m * 1.1) * 1.9) * 0.32;
    const rr = [R, R * 0.72, R * 0.52];
    const base = y + R * 0.36;
    const stack = [base - rr[0] * 0.94, 0, 0];
    stack[1] = stack[0] - (rr[0] * 0.8 + rr[1] * 0.68);
    stack[2] = stack[1] - (rr[1] * 0.76 + rr[2] * 0.72);
    const from = w + R * 1.6;
    if (m > 0.01) {
      const q = ease(clamp(m * 1.05));
      const p = g.createLinearGradient(0, base - R * 0.3, 0, base + R * 0.3);
      p.addColorStop(0, "#b8d8ee");
      p.addColorStop(1, "#8fbfe0");
      g.fillStyle = p;
      g.beginPath();
      for (let a = 0; a <= 40; a++) {
        const an = (a / 40) * 6.2832;
        const e = 1 + Math.sin(an * 3 + 1) * 0.07 + Math.sin(an * 5) * 0.05;
        g.lineTo(x + Math.cos(an) * R * 1.75 * q * e, base - R * 0.02 + Math.sin(an) * R * 0.3 * q * e);
      }
      g.fill();
      g.strokeStyle = "rgba(255,255,255,.75)";
      g.lineWidth = R * 0.03;
      g.lineCap = "round";
      g.beginPath();
      g.ellipse(x - R * 0.2, base - R * 0.03, R * 1.1 * q, R * 0.15 * q, 0, 3.6, 4.8);
      g.stroke();
    }
    for (let i = 0; i < 3; i++) {
      const q = c.c[i];
      if (q <= 0) continue;
      const roll = clamp(q / 0.72);
      const bx = mix(from, x + (i ? R * 1.25 * (1 - ease(clamp((q - 0.72) / 0.28))) : 0), 1 - (1 - roll) * (1 - roll));
      const grow = mix(0.45, 1, roll);
      const r = rr[i] * grow;
      const up = ease(clamp((q - 0.72) / 0.28));
      const gy = base - r * 0.94;
      const by = i ? mix(gy, stack[i], up) - Math.sin(up * Math.PI) * R * 0.8 : gy;
      if (m <= 0) {
        g.strokeStyle = "rgba(150,185,215,.4)";
        g.lineWidth = r * 0.5;
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(from, base);
        g.lineTo(Math.min(from, bx + r * 0.5), base);
        if (q < 0.98 || !i) g.stroke();
      }
      g.fillStyle = `rgba(80,125,170,${0.3 * (1 - m)})`;
      g.beginPath();
      if (!i || up < 0.5) g.ellipse(bx, base - r * 0.02, r * 1.0, r * 0.15, 0, 0, 7);
      g.fill();
      const sq = i === c.to - 1 ? 1 - c.hop * 0.1 : 1;
      const yy = base - (base - by) * slump * (i === 0 ? sq : 1);
      if (m < 0.99) ball(g, bx, yy, r, -((from - bx) / r) * 0.5 * -1 + i, i, wide * (2 - sq), slump * sq);
    }
    // Hat, carrot, coal and the good scarf.
    const on = c.on;
    if (on > 0) {
      const q = (a: number) => ease(clamp((on - a) / 0.3));
      const top = (yy: number) => base - (base - yy) * slump;
      const gone = ease(clamp((m - 0.45) / 0.4));
      const hy = top(stack[2]);
      const r = rr[2];
      g.save();
      g.lineCap = "round";
      // Arms.
      const am = q(0);
      for (const d of [-1, 1]) {
        g.save();
        g.translate(mix(x + d * rr[1] * 0.86, x + d * R * 1.15, gone), mix(top(stack[1]) - r * 0.1, base + R * 0.05, gone));
        g.rotate(d * mix(-0.55 - (c.to === 3 && !m ? Math.sin(c.t * 5) * 0.12 * (d > 0 ? 1 : 0) : 0), 0.06, gone));
        g.scale(d * am, am);
        g.strokeStyle = "#5f3c23";
        g.lineWidth = R * 0.065;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(R * 0.8, 0);
        g.moveTo(R * 0.56, 0);
        g.lineTo(R * 0.74, -R * 0.2);
        g.moveTo(R * 0.6, 0);
        g.lineTo(R * 0.8, R * 0.15);
        g.stroke();
        g.restore();
      }
      g.fillStyle = "#26303c";
      const coal = q(0.12) * (1 - gone);
      if (coal > 0)
        for (const [a, b, z] of [[-0.36, -0.2, 0.11], [0.2, -0.2, 0.11], [-0.42, 0.32, 0.055], [-0.26, 0.42, 0.055], [-0.07, 0.46, 0.055], [0.12, 0.42, 0.055], [0.27, 0.32, 0.055]]) {
          g.beginPath();
          g.arc(x + a * r, hy + b * r * slump, z * r * coal, 0, 7);
          g.fill();
        }
      for (let j = 0; j < 3; j++) {
        const f = ease(clamp((m - 0.3) / 0.5));
        g.beginPath();
        g.arc(mix(x, x + (j - 1) * R * 0.3 - R * 0.1, f), mix(top(stack[1] + (j - 0.9) * rr[1] * 0.42), base + R * 0.1, f), R * 0.06 * q(0.12), 0, 7);
        g.fill();
      }
      // Scarf.
      const sc = q(0.3);
      if (sc > 0) {
        const sy = mix(top(stack[2] + r * 0.88), base - R * 0.02, gone);
        const sw = mix(r * 0.98, R * 0.85, gone);
        g.strokeStyle = "#e4572e";
        g.lineWidth = r * 0.34 * sc * mix(1, 0.7, gone);
        g.beginPath();
        g.moveTo(x - sw, sy - r * 0.08);
        g.quadraticCurveTo(x, sy + r * 0.3 * (1 - gone), x + sw, sy - r * 0.08);
        g.stroke();
        g.beginPath();
        g.moveTo(x + sw * 0.55, sy + r * 0.06);
        g.lineTo(x + sw * (0.72 + gone * 0.7), sy + r * mix(1.05, 0.3, gone) * sc);
        g.stroke();
        g.strokeStyle = "#ffd77a";
        g.lineWidth = r * 0.07;
        for (const e of [0.35, 0.72]) {
          g.beginPath();
          const ex = x + sw * (0.55 + 0.17 * e + gone * 0.7 * e);
          const ey = sy + r * mix(0.06 + e * 0.99, 0.06 + e * 0.24, gone);
          g.moveTo(ex - r * 0.15, ey + r * 0.02);
          g.lineTo(ex + r * 0.15, ey - r * 0.02);
          g.stroke();
        }
      }
      // Carrot.
      const ca = q(0.42);
      const cf = ease(clamp((m - 0.38) / 0.3));
      g.save();
      g.translate(mix(x - r * 0.05, x - R * 0.72, cf), mix(hy + r * 0.05 * slump, base + R * 0.1, cf * cf));
      g.rotate(mix(0.12, 0.3, cf));
      g.scale(ca, ca);
      g.fillStyle = "#ff8a1f";
      g.beginPath();
      g.moveTo(0, -r * 0.15);
      g.quadraticCurveTo(-r * 0.7, -r * 0.05, -r * 1.02, r * 0.14);
      g.quadraticCurveTo(-r * 0.5, r * 0.18, 0, r * 0.15);
      g.quadraticCurveTo(r * 0.12, 0, 0, -r * 0.15);
      g.fill();
      g.strokeStyle = "rgba(160,60,0,.5)";
      g.lineWidth = r * 0.03;
      g.beginPath();
      for (const e of [0.25, 0.5, 0.7]) {
        g.moveTo(-r * e, -r * 0.08 + e * r * 0.1);
        g.lineTo(-r * e - r * 0.02, r * 0.05 + e * r * 0.05);
      }
      g.stroke();
      g.restore();
      // Hat, last on and last off.
      const hq = clamp((on - 0.6) / 0.4);
      if (hq > 0) {
        const fall = hq < 0.7 ? (1 - (hq / 0.7) ** 2) * -R * 2.6 : -Math.sin(((hq - 0.7) / 0.3) * Math.PI) * R * 0.1;
        g.translate(x + r * 0.08, Math.min(hy - r * 0.72 * slump, base - R * 0.1) + fall);
        g.rotate(mix(0.1, -0.16, gone));
        g.fillStyle = "#223040";
        g.beginPath();
        g.ellipse(0, 0, r * 1.02, r * 0.17, 0, 0, 7);
        g.fill();
        g.beginPath();
        g.moveTo(-r * 0.62, 0);
        g.lineTo(-r * 0.68, -r * 0.98);
        g.quadraticCurveTo(0, -r * 1.12, r * 0.68, -r * 0.98);
        g.lineTo(r * 0.62, 0);
        g.quadraticCurveTo(0, r * 0.16, -r * 0.62, 0);
        g.fill();
        g.fillStyle = "#e4572e";
        g.beginPath();
        g.moveTo(-r * 0.63, -r * 0.05);
        g.lineTo(-r * 0.645, -r * 0.32);
        g.quadraticCurveTo(0, -r * 0.18, r * 0.645, -r * 0.32);
        g.lineTo(r * 0.63, -r * 0.05);
        g.quadraticCurveTo(0, r * 0.12, -r * 0.63, -r * 0.05);
        g.fill();
      }
      g.restore();
    }
    g.fillStyle = "#fff";
    for (const f of SNOW) {
      if (still() || warm > 0.98) break;
      const fy = (f.y + c.t * 0.05 * (0.5 + f.z)) % 1;
      const fx = (f.x + Math.sin(c.t * 0.5 + f.p) * 0.012 + 1) % 1;
      g.globalAlpha = f.z * (1 - warm);
      g.beginPath();
      g.arc(fx * w, fy * h, R * 0.035 * f.z + 0.8, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    c.t += dt;
    c.left -= dt;
    let busy = false;
    if (c.hot ? c.melt < 1 : c.melt > 0) {
      c.melt = clamp(c.melt + (c.hot ? dt / 4.2 : -dt / 0.9));
      busy = true;
    }
    // One at a time: nobody can stand on a snowball that isn't there.
    if (c.melt <= 0 || c.hot) {
      const off = c.to < 3 && c.on > 0;
      if (off) {
        c.on = Math.max(0, c.on - dt * 2.4);
        busy = true;
      }
      for (let i = 2; i >= 0 && !off; i--)
        if (c.c[i] > 0 && c.to <= i) {
          c.c[i] = Math.max(0, c.c[i] - dt * 1.7);
          busy = true;
          break;
        }
      for (let i = 0; i < c.to; i++)
        if (c.c[i] < 1) {
          c.c[i] = Math.min(1, c.c[i] + dt / 1.05);
          if (c.c[i] >= 1) c.hop = 1;
          busy = true;
          break;
        }
      if (c.to === 3 && c.c[2] >= 1 && c.on < 1) {
        c.on = Math.min(1, c.on + dt / 1.5);
        busy = true;
      }
    }
    if (c.hop > 0.01) {
      c.hop *= Math.exp(-dt * 9);
      busy = true;
    }
    draw();
    return busy || (!still() && (!!full || c.left > 0));
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    c.w = w;
    c.h = h;
    c.k = fit(canvasRef.current, w, h);
    const up = w < h;
    if (up) {
      // As tall as he can be without wearing the button for a hat.
      const act = frameRef.current?.querySelector<HTMLElement>("[data-act]");
      const under = act ? act.offsetTop + act.offsetHeight + (act.offsetParent as HTMLElement).offsetTop : h * 0.5;
      c.R = Math.max(18, Math.min(w * 0.19, (h - under - 6) / 6.05));
      c.x = w * 0.36;
      c.y = h - c.R * 1.25;
    } else {
      c.R = Math.min(w * 0.088, h * 0.17);
      c.x = w * 0.63;
      c.y = h - c.R * 1.02;
    }
    draw();
    wake();
  });
  const go = (n: number, heat = false) => {
    const c = st.current;
    c.to = n;
    c.hot = heat;
    c.left = 14;
    if (still()) {
      c.c = c.c.map((_, i) => (i < n ? 1 : 0));
      c.on = n === 3 ? 1 : 0;
      c.melt = heat ? 1 : 0;
      draw();
    }
    setStep(n);
    setHot(heat);
    wake();
  };
  useReset(playKey, () => {
    const c = st.current;
    c.c = [0, 0, 0];
    c.on = c.melt = c.hop = 0;
    go(still() ? 3 : 1);
  });
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current!;
    const over = (q: string): [number, number] => {
      const a = f.getBoundingClientRect();
      const b = f.querySelector(q)!.getBoundingClientRect();
      return [(b.left + Math.min(b.width * 0.5, b.height * 2) - a.left) / a.width, (b.top + b.height / 2 - a.top) / a.height];
    };
    await g.wait(1500);
    await g.move(over('[data-step="2"]'), 700);
    await g.click();
    await g.wait(1700);
    await g.move(over('[data-step="3"]'), 500);
    await g.click();
    await g.wait(3900);
    await g.move(over("[data-heat]"), 700);
    await g.click();
    await g.wait(5200);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.sm)}>
      <canvas ref={canvasRef} className={k.fill} aria-hidden="true" />
      <div className={s.say}>
        <p className={s.brand}>Calor Quente</p>
        <h2>Three steps to a warm house.</h2>
        <ol>
          {STEPS.map((x, i) => (
            <li key={x.h}>
              <button type="button" data-step={i + 1} aria-pressed={step === i + 1} className={step === i + 1 ? s.on : undefined} onClick={() => go(i + 1)}>
                <i>{i + 1}</i>
                <span>
                  <b>{x.h}</b>
                  <small>{x.p}</small>
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div className={s.act} data-act>
          <button type="button" data-heat onClick={() => (hot ? go(3) : go(3, true))}>
            {hot ? "Turn it off again" : "Put the heating on"}
          </button>
          <p aria-live="polite">{hot ? <span className={k.up}>Lovely and warm. Sorry about him.</span> : null}</p>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
