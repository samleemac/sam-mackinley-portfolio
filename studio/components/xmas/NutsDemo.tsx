"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { clamp } from "../transitions/motion";
import k from "./kit.module.css";
import s from "./nuts.module.css";

/* ------------------------------------------------------------------ */
/* Christmas FAQs. A nutcracker for the hard ones. Every question's a       */
/* walnut: it goes in, he shuts his mouth, and the answer was in the shell.  */
/* ------------------------------------------------------------------ */

const ASKED = [
  { q: "Where do I park?", a: "The football pitch. It’s free, it’s signed, and yes, they know." },
  { q: "Can the dog come?", a: "On a lead, away from the sausages. We learned that one in 2019." },
  { q: "What if it rains?", a: "It’s Galicia. The stalls have roofs and the wine’s hot." },
  { q: "Do you take cards?", a: "Most stalls do. The churro man doesn’t, and you’ll want the churro man." },
  { q: "What time’s Santa?", a: "Five o’clock, by the fountain. He leaves at six. He’s got a lot on." },
];
type G = CanvasRenderingContext2D;
type Chip = { x: number; y: number; vx: number; vy: number; a: number; va: number; s: number; big: boolean; side: number };

/** A walnut, one unit in every direction. `open` parts the shell. */
export function walnut(g: G, half = 0) {
  const p = new Path2D("M0 -1.02C.5 -.98 .92 -.52 .9 .04C.88 .6 .46 .98 0 .94C-.46 .98 -.88 .6 -.9 .04C-.92 -.52 -.5 -.98 0 -1.02Z");
  g.save();
  if (half) {
    g.beginPath();
    g.rect(half > 0 ? 0 : -2, -2, 2, 4);
    g.clip();
  }
  const f = g.createRadialGradient(-0.3, -0.4, 0.1, 0, 0, 1.15);
  f.addColorStop(0, "#e2ae72");
  f.addColorStop(0.6, "#b87a42");
  f.addColorStop(1, "#7a4720");
  g.fillStyle = f;
  g.fill(p);
  g.clip(p);
  g.strokeStyle = "rgba(90,48,18,.6)";
  g.lineCap = "round";
  g.lineWidth = 0.07;
  g.beginPath();
  for (const d of [-1, 1]) {
    g.moveTo(d * 0.3, -0.8);
    g.bezierCurveTo(d * 0.62, -0.4, d * 0.2, -0.1, d * 0.5, 0.3);
    g.moveTo(d * 0.68, -0.34);
    g.quadraticCurveTo(d * 0.5, 0.05, d * 0.78, 0.36);
    g.moveTo(d * 0.24, 0.24);
    g.quadraticCurveTo(d * 0.4, 0.6, d * 0.26, 0.86);
  }
  g.stroke();
  g.lineWidth = 0.1;
  g.strokeStyle = "#7a4720";
  g.beginPath();
  g.moveTo(0, -1.02);
  g.lineTo(0, 0.95);
  g.stroke();
  g.restore();
}

export function NutsDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const slipRef = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(-1);
  const [out, setOut] = useState(false);
  const [had, setHad] = useState<number[]>([]);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    R: 100,
    x: 0,
    y: 0,
    jaw: { x: 0, v: 0 } as Spring,
    jawTo: 0,
    nod: { x: 0, v: 0 } as Spring,
    /** Which nut's on its way, from where, and how far it's got. */
    nut: null as null | { i: number; x: number; y: number; r: number; t: number },
    phase: 0,
    slip: { x: 0, v: 0 } as Spring,
    slipTo: 0,
    chips: [] as Chip[],
    look: { x: 0, y: 0 },
    to: { x: 0, y: 0 },
    next: -1,
  });

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.w) return;
    const R = c.R;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    g.save();
    g.translate(c.x, c.y);
    g.scale(R, R);
    const body = 3.4;
    // Coat.
    const round = (x0: number, x1: number, dark: string, mid: string, hi: string) => {
      const f = g.createLinearGradient(x0, 0, x1, 0);
      f.addColorStop(0, dark);
      f.addColorStop(0.3, hi);
      f.addColorStop(0.55, mid);
      f.addColorStop(1, dark);
      return f;
    };
    g.fillStyle = round(-1.75, 1.75, "#8c0f24", "#d4213d", "#f0475c");
    g.beginPath();
    g.moveTo(-1.02, 1.12);
    g.bezierCurveTo(-1.6, 1.14, -1.82, 1.4, -1.86, body);
    g.lineTo(1.86, body);
    g.bezierCurveTo(1.82, 1.4, 1.6, 1.14, 1.02, 1.12);
    g.fill();
    g.strokeStyle = "#f7c948";
    g.lineCap = "round";
    g.lineWidth = 0.07;
    g.beginPath();
    for (const d of [-1, 1]) {
      g.moveTo(d * 1.2, 1.7);
      g.quadraticCurveTo(d * 1.28, 2.4, d * 1.24, body);
    }
    g.stroke();
    for (const d of [-1, 1]) {
      // Epaulettes, which nobody's ever needed.
      g.fillStyle = "#f7c948";
      for (let j = 0; j < 8; j++) {
        g.beginPath();
        g.roundRect(d * 1.42 + (j - 4) * 0.098, 1.34 + Math.abs(j - 3.5) * 0.012, 0.075, 0.42, 0.04);
        g.fill();
      }
      g.fillStyle = "#e0a820";
      g.beginPath();
      g.ellipse(d * 1.42, 1.32, 0.46, 0.17, d * 0.1, 0, 7);
      g.fill();
      g.fillStyle = "#f7c948";
      g.beginPath();
      g.ellipse(d * 1.42, 1.28, 0.42, 0.13, d * 0.1, 0, 7);
      g.fill();
    }
    g.save();
    g.rotate(c.nod.x * 0.06);
    g.translate(0, c.nod.x * 0.05);
    const jaw = Math.max(-0.02, c.jaw.x) * 0.52;
    g.fillStyle = "#f1e2ca";
    g.fillRect(-0.97, -0.5, 1.94, 1.72);
    // Behind the teeth.
    g.fillStyle = "#3d0713";
    g.fillRect(-0.62, 0.3, 1.24, 0.6 + jaw);
    g.fillStyle = "#8c1a2b";
    g.beginPath();
    g.ellipse(0, 0.86 + jaw, 0.42, 0.2, 0, 0, 7);
    g.fill();
    const n = c.nut;
    if (n && n.t >= 1) {
      g.save();
      g.translate(0, 0.55 + jaw * 0.42);
      g.scale(0.19, 0.19);
      walnut(g);
      g.restore();
    }
    // Hair, down the sides.
    g.fillStyle = "#fffaf0";
    for (const d of [-1, 1]) {
      g.beginPath();
      g.moveTo(d * 0.84, -0.66);
      g.bezierCurveTo(d * 1.38, -0.5, d * 1.42, 0.7, d * 1.1, 1.16);
      g.bezierCurveTo(d * 1.0, 1.24, d * 0.82, 1.1, d * 0.84, 0.9);
      g.fill();
      g.strokeStyle = "#ead9bf";
      g.lineWidth = 0.03;
      g.beginPath();
      for (const e of [0.96, 1.08, 1.2]) {
        g.moveTo(d * e, -0.4);
        g.quadraticCurveTo(d * (e + 0.12), 0.3, d * (e - 0.06), 0.98);
      }
      g.stroke();
    }
    // Lower jaw and beard: the bit that moves.
    g.save();
    g.translate(0, jaw);
    g.fillStyle = "#fffaf0";
    g.beginPath();
    g.moveTo(-0.92, 0.78);
    g.bezierCurveTo(-0.96, 1.4, -0.5, 1.9, 0, 1.98);
    g.bezierCurveTo(0.5, 1.9, 0.96, 1.4, 0.92, 0.78);
    g.fill();
    g.strokeStyle = "#ead9bf";
    g.lineWidth = 0.032;
    g.beginPath();
    for (const e of [-0.6, -0.36, -0.12, 0.12, 0.36, 0.6]) {
      g.moveTo(e, 1.1);
      g.quadraticCurveTo(e * 0.9, 1.4, e * 0.5, 1.74);
    }
    g.stroke();
    g.fillStyle = round(-0.8, 0.8, "#d99b77", "#f3bf9b", "#ffdcc2");
    g.beginPath();
    g.roundRect(-0.66, 0.72, 1.32, 0.34, [0.02, 0.02, 0.2, 0.2]);
    g.fill();
    g.fillStyle = "#fff";
    g.beginPath();
    g.roundRect(-0.56, 0.6, 1.12, 0.17, 0.03);
    g.fill();
    g.strokeStyle = "#d9c7b0";
    g.lineWidth = 0.018;
    g.beginPath();
    for (let j = -3; j < 4; j++) {
      g.moveTo(j * 0.14, 0.61);
      g.lineTo(j * 0.14, 0.76);
    }
    g.stroke();
    g.restore();
    // Face.
    g.fillStyle = round(-0.95, 0.95, "#dc9d78", "#f6c5a2", "#ffe0c8");
    g.beginPath();
    g.roundRect(-0.92, -0.82, 1.84, 1.24, [0.1, 0.1, 0.2, 0.2]);
    g.fill();
    g.fillStyle = "#fff";
    g.beginPath();
    g.roundRect(-0.56, 0.36, 1.12, 0.2, 0.03);
    g.fill();
    g.strokeStyle = "#d9c7b0";
    g.lineWidth = 0.018;
    g.beginPath();
    for (let j = -3; j < 4; j++) {
      g.moveTo(j * 0.14, 0.37);
      g.lineTo(j * 0.14, 0.55);
    }
    g.stroke();
    g.fillStyle = "rgba(230,60,70,.42)";
    for (const d of [-1, 1]) {
      g.beginPath();
      g.arc(d * 0.62, 0.08, 0.17, 0, 7);
      g.fill();
    }
    // A moustache you could hang a coat on.
    g.fillStyle = "#fffaf0";
    g.beginPath();
    g.moveTo(0, 0.12);
    g.bezierCurveTo(0.3, 0.0, 0.56, 0.36, 0.94, 0.12);
    g.bezierCurveTo(0.86, 0.5, 0.4, 0.54, 0, 0.32);
    g.bezierCurveTo(-0.4, 0.54, -0.86, 0.5, -0.94, 0.12);
    g.bezierCurveTo(-0.56, 0.36, -0.3, 0.0, 0, 0.12);
    g.fill();
    const lx = c.look.x * 0.075;
    const ly = c.look.y * 0.055;
    for (const d of [-1, 1]) {
      g.fillStyle = "#fff";
      g.beginPath();
      g.ellipse(d * 0.38, -0.24, 0.18, 0.165, 0, 0, 7);
      g.fill();
      g.fillStyle = "#1c5fa8";
      g.beginPath();
      g.arc(d * 0.38 + lx, -0.24 + ly, 0.1, 0, 7);
      g.fill();
      g.fillStyle = "#0d1a33";
      g.beginPath();
      g.arc(d * 0.38 + lx, -0.24 + ly, 0.055, 0, 7);
      g.fill();
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(d * 0.38 + lx - 0.035, -0.28 + ly, 0.024, 0, 7);
      g.fill();
      g.strokeStyle = "#1d2233";
      g.lineWidth = 0.085;
      g.beginPath();
      const up = clamp(c.jaw.x) * 0.08;
      g.moveTo(d * 0.16, -0.5 - up * 0.4);
      g.quadraticCurveTo(d * 0.4, -0.64 - up * 1.4, d * 0.64, -0.46 - up);
      g.stroke();
    }
    g.fillStyle = "#eda985";
    g.beginPath();
    g.moveTo(-0.1, -0.2);
    g.quadraticCurveTo(-0.2, 0.14, 0, 0.16);
    g.quadraticCurveTo(0.2, 0.14, 0.1, -0.2);
    g.fill();
    // Hat.
    g.fillStyle = round(-1.1, 1.1, "#0d2150", "#1c3f8f", "#3a69cc");
    g.beginPath();
    g.moveTo(-0.95, -0.8);
    g.lineTo(-1.1, -2.02);
    g.quadraticCurveTo(0, -2.24, 1.1, -2.02);
    g.lineTo(0.95, -0.8);
    g.fill();
    g.fillStyle = "#101426";
    g.beginPath();
    g.moveTo(-1.02, -0.92);
    g.quadraticCurveTo(0, -0.6, 1.02, -0.92);
    g.quadraticCurveTo(0.92, -0.62, 0, -0.56);
    g.quadraticCurveTo(-0.92, -0.62, -1.02, -0.92);
    g.fill();
    g.fillStyle = round(-1.1, 1.1, "#b57d10", "#f7c948", "#fff0b0");
    g.beginPath();
    g.moveTo(-0.985, -1.06);
    g.quadraticCurveTo(0, -0.76, 0.985, -1.06);
    g.lineTo(0.965, -0.9);
    g.quadraticCurveTo(0, -0.6, -0.965, -0.9);
    g.fill();
    g.beginPath();
    g.moveTo(-1.11, -2.05);
    g.quadraticCurveTo(0, -2.27, 1.11, -2.05);
    g.lineTo(1.09, -1.9);
    g.quadraticCurveTo(0, -2.12, -1.09, -1.9);
    g.fill();
    g.beginPath();
    for (let j = 0; j < 16; j++) g.lineTo(Math.cos(j * 0.3927 - 1.5708) * (j % 2 ? 0.15 : 0.34), -1.44 + Math.sin(j * 0.3927 - 1.5708) * (j % 2 ? 0.15 : 0.34));
    g.fill();
    g.fillStyle = "#d4213d";
    g.beginPath();
    g.arc(0, -1.44, 0.1, 0, 7);
    g.fill();
    g.restore();
    g.restore();
    // The nut, on its way over.
    if (n && n.t < 1) {
      const e = n.t * n.t * (3 - 2 * n.t);
      const tx = c.x;
      const ty = c.y + R * 0.72;
      const r = n.r + (R * 0.19 - n.r) * e;
      g.save();
      g.translate(n.x + (tx - n.x) * e, n.y + (ty - n.y) * e - Math.sin(e * Math.PI) * R * 0.9);
      g.rotate(e * 9);
      g.scale(r, r);
      walnut(g);
      g.restore();
    }
    for (const b of c.chips) {
      g.save();
      g.translate(b.x, b.y);
      g.rotate(b.a);
      g.scale(b.s, b.s);
      if (b.big) walnut(g, b.side);
      else {
        g.fillStyle = "#a96c38";
        g.beginPath();
        g.moveTo(-1, 0.6);
        g.lineTo(0.2, -1);
        g.lineTo(1, 0.8);
        g.fill();
      }
      g.restore();
    }
    const el = slipRef.current;
    if (el) {
      const o = clamp(c.slip.x);
      el.style.clipPath = `inset(0 -30px ${((1 - o) * 100).toFixed(1)}% -30px)`;
      el.style.transform = `translate(-50%, ${((1 - o) * -14).toFixed(1)}px) rotate(${(c.nod.x * 2.4 + (1 - o) * -2).toFixed(2)}deg)`;
      el.style.visibility = o < 0.01 ? "hidden" : "visible";
    }
  };

  /** From the list into his mouth. */
  const launch = (i: number) => {
    const c = st.current;
    const el = listRef.current?.querySelectorAll<HTMLElement>("[data-nut]")[i];
    const f = frameRef.current;
    if (!el || !f) return;
    const b = el.getBoundingClientRect();
    const p = localPoint(f, b.left + b.width / 2, b.top + b.height / 2);
    const z = f.offsetWidth / f.getBoundingClientRect().width;
    c.nut = { i, x: p.x, y: p.y, r: (b.width / 2) * z, t: 0 };
    setOn(i);
    setOut(false);
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    let busy = false;
    const n = c.nut;
    if (n) {
      busy = true;
      n.t += dt / (n.t < 1 ? 0.62 : 0.3);
      c.jawTo = n.t < 1 ? 1 : 0.62;
      c.to = { x: n.t < 1 ? clamp((n.x - c.x) / c.w, -1, 1) * 1.4 * (1 - n.t) : 0, y: n.t < 1 ? 0.6 : 1 };
      if (n.t >= 2) {
        // Crack.
        const r = Math.random;
        const y = c.y + c.R * 0.66;
        for (let j = 0; j < 20; j++) {
          const big = j < 2;
          const d = j % 2 ? 1 : -1;
          c.chips.push({
            x: c.x + d * c.R * 0.1,
            y,
            vx: d * c.R * (1.2 + r() * 3.4),
            vy: -c.R * (0.8 + r() * 3),
            a: r() * 6,
            va: (r() - 0.5) * 18,
            s: c.R * (big ? 0.19 : 0.02 + r() * 0.04),
            big,
            side: d,
          });
        }
        c.jaw.v = -16;
        c.nod.v = 5;
        c.nut = null;
        c.jawTo = 0.2;
        c.slipTo = 1;
        c.to = { x: 0, y: 0 };
        setOut(true);
        setHad((l) => (l.includes(n.i) ? l : [...l, n.i]));
      }
    } else if (c.next >= 0 && c.slip.x < 0.02) {
      launch(c.next);
      c.next = -1;
      busy = true;
    }
    for (const [q, to, kk, d] of [
      [c.jaw, c.jawTo, 260, 17],
      [c.nod, 0, 120, 8],
      [c.slip, c.slipTo, c.slipTo ? 60 : 260, c.slipTo ? 13 : 30],
    ] as const)
      if (!settled(q, to, 0.002)) {
        spring(q, to, kk, d, dt);
        busy = true;
      }
    const e = 1 - Math.exp(-dt * 9);
    c.look.x += (c.to.x - c.look.x) * e;
    c.look.y += (c.to.y - c.look.y) * e;
    if (Math.abs(c.to.x - c.look.x) + Math.abs(c.to.y - c.look.y) > 0.01) busy = true;
    for (const b of c.chips) {
      b.vy += c.R * 11 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.a += b.va * dt;
      busy = true;
    }
    c.chips = c.chips.filter((b) => b.y < c.h + 60);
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
      const list = listRef.current;
      const under = list ? list.offsetTop + list.offsetHeight + (list.offsetParent as HTMLElement).offsetTop : h * 0.45;
      // Hat to paper, in whatever's left.
      c.R = Math.max(30, Math.min(w * 0.235, (h - under - 8) / 4.55, (h - under - 118) / 2.96));
      c.x = w * 0.5;
      c.y = under + 10 + c.R * 2.24;
    } else {
      c.R = Math.min(w * 0.135, h * 0.2);
      c.x = w * 0.74;
      c.y = h * 0.035 + c.R * 2.24;
    }
    const p = slipRef.current;
    if (p) {
      p.style.left = `${c.x}px`;
      p.style.top = `${c.y + c.R * 0.72}px`;
      p.style.width = `${Math.max(up ? 236 : h < 430 ? 258 : 210, c.R * (up ? 2.3 : 1.9))}px`;
    }
    draw();
  });
  const ask = (i: number) => {
    const c = st.current;
    if (still()) {
      c.slip.x = c.slipTo = 1;
      c.jaw.x = c.jawTo = 0.2;
      setOn(i);
      setOut(true);
      setHad((l) => (l.includes(i) ? l : [...l, i]));
      return draw();
    }
    if (c.nut) return;
    c.next = i;
    c.slipTo = 0;
    wake();
  };
  useReset(playKey, () => {
    const c = st.current;
    c.nut = null;
    c.next = -1;
    c.chips = [];
    c.jaw = { x: 0, v: 0 };
    c.jawTo = 0;
    c.slip = { x: 0, v: 0 };
    c.slipTo = 0;
    c.to = { x: 0, y: 0 };
    setOn(-1);
    setOut(false);
    setHad([]);
    if (still()) ask(1);
    draw();
  });
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const c = st.current;
    await g.wait(700);
    for (const i of [1, 3, 4, 2]) {
      const el = listRef.current!.querySelectorAll<HTMLElement>("[data-nut]")[i];
      const b = el.getBoundingClientRect();
      const p = localPoint(frameRef.current!, b.left + b.width * 0.6, b.top + b.height / 2);
      await g.move([p.x / c.w, p.y / c.h], 700);
      await g.click();
      await g.wait(3600);
    }
  });

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.nu)}
      onPointerMove={(e) => {
        const c = st.current;
        if (c.nut) return;
        const p = localPoint(frameRef.current!, e.clientX, e.clientY);
        c.to = { x: clamp((p.x - c.x) / (c.w * 0.4), -1, 1), y: clamp((p.y - c.y) / (c.h * 0.4), -1, 1) };
        wake();
      }}
    >
      <canvas ref={canvasRef} className={k.fill} aria-hidden="true" />
      <div className={s.say}>
        <p>Mercado de Nadal</p>
        <h2>He’ll take the hard ones.</h2>
        <ul ref={listRef}>
          {ASKED.map((x, i) => (
            <li key={x.q}>
              <button type="button" data-ask={i} aria-pressed={on === i} className={cx(on === i && s.on)} onClick={() => ask(i)}>
                <i data-nut className={cx(on === i && !out && s.gone)}>
                  <svg viewBox="-22 -22 44 44" aria-hidden="true">
                    {had.includes(i) ? (
                      <>
                        <path className={s.shell} d="M-3 -19C-13 -17-20-9-19 1S-11 18-3 18L-6 9-2 2-7-6Z" />
                        <path className={s.shell} d="M6 -18C15 -15 21-8 20 2S13 18 6 19L3 10 7 3 2-7Z" />
                      </>
                    ) : (
                      <>
                        <path className={s.shell} d="M0 -20C10 -19 18-10 18 1S9 19 0 19-18 12-18 1-10-19 0-20Z" />
                        <path className={s.grain} d="M0 -20V19M6 -15C12 -8 4-2 10 6M-6-15C-12-8-4-2-10 6M5 7C8 11 7 14 5 16M-5 7C-8 11-7 14-5 16" />
                      </>
                    )}
                  </svg>
                </i>
                {x.q}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div ref={slipRef} className={s.slip} aria-live="polite">
        <p>{out && on >= 0 ? ASKED[on].a : ""}</p>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
