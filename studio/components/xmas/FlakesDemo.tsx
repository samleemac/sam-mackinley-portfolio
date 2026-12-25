"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit, sheet } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { clamp, seeded } from "../transitions/motion";
import k from "./kit.module.css";
import s from "./flakes.module.css";

/* ------------------------------------------------------------------ */
/* Christmas testimonials. Every guest gets a paper snowflake, cut from     */
/* their own words: fold a circle in twelve, snip, and fan it open. Change   */
/* a word and you'd get a different one.                                     */
/* ------------------------------------------------------------------ */

const SAID = [
  { who: "Iria", when: "one night, then three more", q: "We came for a night. The pass shut. Best four days of the year." },
  { who: "Anxo", when: "every January", q: "I’ve slept in places with more stars, and you couldn’t see any of them." },
  { who: "Carme", when: "walked up", q: "Nobody asked what I did. Somebody gave me dry socks." },
  { who: "Tom", when: "ran out of hill", q: "The soup’s worth the climb, and the climb’s a brute." },
  { who: "Nuria", when: "a long weekend", q: "My phone didn’t work once. I’d pay extra for that." },
];

const TWELFTH = Math.PI / 6;
/** How much of the middle's left whole, to write on. */
const MID = 0.63;

/** One folded slice, point at the origin, lying along the x axis. */
function snip(words: string, R: number) {
  let seed = 7;
  for (const ch of words) seed = (seed * 31 + ch.charCodeAt(0)) % 99991;
  const r = seeded(seed);
  const { c, g } = sheet(Math.ceil(R), Math.ceil(R * 0.54));
  g.scale(R, R);
  const y = (x: number) => x * Math.tan(TWELFTH);
  g.fillStyle = "#fff";
  g.beginPath();
  g.moveTo(0, 0);
  // The outside edge: a point, a petal or a pair.
  const edge = (q: number) => g.lineTo(q * Math.cos(TWELFTH), q * Math.sin(TWELFTH));
  const kind = (r() * 4) | 0;
  if (kind === 0) {
    g.lineTo(0.99, 0);
    edge(0.9 + r() * 0.06);
  } else if (kind === 1) {
    g.lineTo(0.84, 0);
    g.quadraticCurveTo(1.02, 0.1 + r() * 0.12, 0.92 * Math.cos(TWELFTH), 0.92 * Math.sin(TWELFTH));
  } else if (kind === 2) {
    g.lineTo(0.99, 0);
    g.lineTo(0.84, 0.12);
    g.lineTo(0.94, 0.22);
    edge(0.94);
  } else {
    g.lineTo(0.88, 0);
    g.lineTo(0.985, 0.13 + r() * 0.05);
    g.lineTo(0.8, 0.27);
    edge(0.97);
  }
  g.closePath();
  g.fill();
  g.globalCompositeOperation = "destination-out";
  const cut = (x: number, base: number, dir: number, w: number, d: number, sh: number) => {
    g.save();
    g.translate(x, base);
    g.rotate(dir > 0 ? 0 : TWELFTH);
    g.scale(1, dir);
    g.beginPath();
    if (sh === 0) {
      g.moveTo(-w, -0.01);
      g.lineTo(0, d);
      g.lineTo(w, -0.01);
    } else if (sh === 1) g.ellipse(0, 0, w * 0.8, d * 0.85, 0, 0, 7);
    else if (sh === 2) {
      g.moveTo(-w * 0.35, -0.01);
      g.lineTo(-w, d * 0.8);
      g.lineTo(-w * 0.1, d * 0.62);
      g.lineTo(w * 0.7, d);
      g.lineTo(w * 0.35, -0.01);
    } else {
      g.moveTo(-w * 0.5, -0.01);
      g.quadraticCurveTo(-w * 1.3, d, 0, d * 0.7);
      g.quadraticCurveTo(w * 1.3, d, w * 0.5, -0.01);
    }
    g.fill();
    g.restore();
  };
  for (let x = MID + 0.045 + r() * 0.02; x < 0.86; ) {
    const w = Math.min(0.038 + r() * 0.036, (0.9 - x) / 2);
    cut(x + w, 0, 1, w, (0.095 + r() * 0.08) * (x > 0.78 ? 0.6 : 1), (r() * 4) | 0);
    x += w * 2 + 0.022 + r() * 0.03;
  }
  for (let x = MID + 0.05 + r() * 0.02; x < 0.8; ) {
    const w = Math.min(0.036 + r() * 0.038, (0.87 - x) / 2);
    const q = (x + w) * Math.cos(TWELFTH);
    cut(q, y(q), -1, w, (0.09 + r() * 0.08) * (x > 0.76 ? 0.6 : 1), (r() * 4) | 0);
    x += w * 2 + 0.02 + r() * 0.03;
  }
  // And one through the middle, with the small scissors.
  if (r() < 0.8) {
    const x = 0.72 + r() * 0.05;
    g.save();
    g.translate(x * Math.cos(TWELFTH / 2), x * Math.sin(TWELFTH / 2));
    g.rotate(TWELFTH / 2);
    g.beginPath();
    g.moveTo(-0.055, 0);
    g.lineTo(0, 0.024);
    g.lineTo(0.06, 0);
    g.lineTo(0, -0.024);
    g.fill();
    g.restore();
  }
  g.globalCompositeOperation = "source-over";
  return c;
}

type Bit = { x: number; y: number; vx: number; vy: number; a: number; va: number; s: number; f: number };

export function FlakesDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(0);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    R: 200,
    x: 0,
    y: 0,
    r: 30,
    at: [] as { x: number; y: number }[],
    big: [] as HTMLCanvasElement[],
    now: 0,
    want: 0,
    /** 0 folded up, 1 a whole snowflake. */
    open: { x: 0, v: 0 } as Spring,
    hold: 0,
    turn: 0,
    sway: SAID.map((_, i) => ({ x: 0.2 - (i % 3) * 0.17, v: 0 })) as Spring[],
    bits: [] as Bit[],
    t: 0,
    left: 14,
  });

  const flake = (g: CanvasRenderingContext2D, img: HTMLCanvasElement, R: number, open: number) => {
    // Fanned out both ways from the middle, turn and turn about.
    const o = Math.max(0, open);
    for (let i = 0; i < 12; i++) {
      const a = (i - 5.5) * TWELFTH * o - (1 - o) * Math.PI * 0.5;
      g.save();
      g.rotate(a);
      if (i % 2) g.scale(1, -1);
      g.rotate(-TWELFTH / 2);
      g.drawImage(img, 0, 0, R, (R * img.height) / img.width);
      g.restore();
    }
  };

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.big.length) return;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    for (const [i, p] of c.at.entries()) {
      const a = c.sway[i].x;
      const L = p.y;
      const x = p.x + Math.sin(a) * L * 0.5;
      const y = Math.cos(a) * L;
      const mine = i === c.want;
      g.strokeStyle = "rgba(255,255,255,.55)";
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(p.x, -4);
      g.quadraticCurveTo(p.x + Math.sin(a) * L * 0.16, y * 0.5, x, y - c.r * 0.7);
      g.stroke();
      g.save();
      g.translate(x, y);
      g.rotate(a * 1.4 + i);
      g.globalAlpha = mine ? 0.28 : 1;
      flake(g, c.big[i], c.r, 1);
      g.restore();
      const b = rowRef.current?.children[i] as HTMLElement | undefined;
      if (b) b.style.transform = `translate(${x - c.r - 6}px,${y - c.r - 6}px)`;
    }
    const o = c.open.x;
    if (o > 0.004) {
      const img = c.big[c.now];
      g.save();
      g.translate(c.x, c.y + (1 - clamp(o)) * c.R * 0.5);
      g.rotate(c.turn + (1 - o) * 0.5);
      const z = 0.75 + 0.25 * clamp(o);
      g.scale(z, z);
      g.shadowColor = "rgba(4,10,60,.5)";
      g.shadowBlur = c.R * 0.09 * c.k;
      g.shadowOffsetY = c.R * 0.05 * c.k;
      g.beginPath();
      g.arc(0, 0, c.R * 0.6 * clamp(o * 1.4 - 0.4), 0, 7);
      g.fillStyle = "#fff";
      g.fill();
      flake(g, img, c.R, o);
      g.shadowColor = "transparent";
      // Flat now, so the folds stop throwing shadows on each other.
      if (o > 0.86) {
        g.globalAlpha = clamp((o - 0.86) * 8);
        flake(g, img, c.R, o);
        g.globalAlpha = 1;
      }
      // Creases.
      g.lineWidth = Math.max(1, c.R * 0.005);
      for (let i = 0; i < 12; i++) {
        const a = (i - 5.5) * TWELFTH * o - (1 - o) * Math.PI * 0.5 - TWELFTH / 2;
        const f = g.createLinearGradient(0, 0, Math.cos(a) * c.R * MID, Math.sin(a) * c.R * MID);
        f.addColorStop(0, i % 2 ? "rgba(70,100,190,.34)" : "rgba(70,100,190,.2)");
        f.addColorStop(1, i % 2 ? "rgba(70,100,190,.2)" : "rgba(70,100,190,.1)");
        g.strokeStyle = f;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(Math.cos(a) * c.R * MID, Math.sin(a) * c.R * MID);
        g.stroke();
        if (i % 2) {
          g.fillStyle = "rgba(70,105,200,.055)";
          g.beginPath();
          g.moveTo(0, 0);
          g.arc(0, 0, c.R * MID, a, a + TWELFTH);
          g.fill();
        }
      }
      g.restore();
    }
    g.fillStyle = "#fff";
    for (const b of c.bits) {
      g.save();
      g.translate(b.x, b.y);
      g.rotate(b.a);
      g.scale(1, Math.cos(b.f));
      g.beginPath();
      g.moveTo(-b.s, b.s * 0.7);
      g.lineTo(0, -b.s);
      g.lineTo(b.s, b.s * 0.6);
      g.fill();
      g.restore();
    }
    const p = paperRef.current;
    if (p) p.style.opacity = String(c.now === c.want ? clamp((o - 0.82) * 6) : 0);
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    c.t += dt;
    c.left -= dt;
    let busy = false;
    if (c.now !== c.want) {
      // Fold the last one away first.
      c.open.x = Math.max(0, c.open.x - dt * 3.6);
      c.open.v = 0;
      busy = true;
      if (c.open.x <= 0) {
        c.now = c.want;
        c.turn = 0;
        const r = Math.random;
        for (let i = 0; i < 34; i++)
          c.bits.push({
            x: c.x + (r() - 0.5) * c.R * 0.7,
            y: c.y + (r() - 0.8) * c.R * 0.7,
            vx: (r() - 0.5) * c.R * 1.9,
            vy: -r() * c.R * 1.6,
            a: r() * 6,
            va: (r() - 0.5) * 9,
            s: c.R * (0.012 + r() * 0.022),
            f: r() * 6,
          });
      }
    } else if (!settled(c.open, 1, 0.0015)) {
      spring(c.open, 1, 42, 8.4, dt);
      busy = true;
    } else {
      c.open.x = 1;
    }
    for (const b of c.bits) {
      const drag = Math.exp(-dt * 2.4);
      b.vx = b.vx * drag + Math.sin(c.t * 3 + b.f) * dt * 40;
      b.vy = b.vy * drag + c.R * 1.1 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.a += b.va * dt;
      b.f += dt * 5;
      busy = true;
    }
    c.bits = c.bits.filter((b) => b.y < c.h + 20);
    for (const [i, w] of c.sway.entries()) {
      spring(w, still() ? 0 : Math.sin(c.t * 0.9 + i * 2) * 0.05, 9, 0.7, dt);
      if (!settled(w, 0, 0.004)) busy = busy || !still();
    }
    draw();
    return busy && (!!full || c.left > 0 || c.bits.length > 0);
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    c.w = w;
    c.h = h;
    c.k = fit(canvasRef.current, w, h);
    const up = w < h;
    const small = !up && h < 430;
    if (up) {
      c.r = Math.min(w * 0.086, h * 0.05);
      c.R = Math.min(w * 0.48, h * 0.29);
      c.x = w / 2;
      c.y = h - c.R - Math.max(12, (h - c.R * 2 - h * 0.36) * 0.45);
      c.at = SAID.map((_, i) => ({ x: w * (0.11 + i * 0.195), y: c.r * (i % 2 ? 2.6 : 1.45) + 6 }));
    } else {
      c.R = Math.min(h * 0.445, w * 0.29);
      c.x = w - c.R - w * 0.045;
      c.y = h * 0.51;
      c.r = small ? h * 0.085 : Math.min(h * 0.072, w * 0.04);
      c.at = SAID.map((_, i) => ({ x: w * (0.075 + i * 0.09), y: h * (small ? [0.13, 0.17, 0.12, 0.18, 0.13] : [0.2, 0.3, 0.17, 0.27, 0.19])[i] }));
    }
    c.big = SAID.map((x) => snip(x.who + x.q, c.R * c.k));
    for (const el of rowRef.current?.children ?? []) el.setAttribute("style", `width:${c.r * 2 + 12}px;height:${c.r * 2 + 12}px`);
    const p = paperRef.current;
    if (p) p.style.cssText += `;left:${c.x}px;top:${c.y}px;width:${c.R * 1.02}px;--r:${c.R}px`;
    draw();
    wake();
  });
  const pick = (i: number) => {
    const c = st.current;
    c.want = i;
    c.left = 14;
    c.sway[i].v += 2.6;
    if (still()) {
      c.now = i;
      c.open.x = 1;
      draw();
    }
    setOn(i);
    wake();
  };
  useReset(playKey, () => {
    const c = st.current;
    c.now = c.want = 0;
    c.open = { x: 0, v: 0 };
    c.bits = [];
    c.left = 14;
    setOn(0);
    if (still()) c.open.x = 1;
    draw();
    wake();
  });
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const c = st.current;
    await g.wait(1900);
    for (const i of [1, 3, 2, 4]) {
      await g.move([c.at[i].x / c.w, c.at[i].y / c.h], 750);
      await g.click();
      await g.wait(2600);
    }
  });

  const said = SAID[on];
  return (
    <div ref={frameRef} className={cx(t.frame, s.fl)}>
      <canvas ref={canvasRef} className={k.fill} aria-hidden="true" />
      <div ref={rowRef} className={s.row}>
        {SAID.map((x, i) => (
          <button key={x.who} type="button" data-who={i} aria-label={`What ${x.who} said`} aria-pressed={on === i} onClick={() => pick(i)} />
        ))}
      </div>
      <div className={s.say}>
        <p>Refuxio Neve</p>
        <h2>No two the same.</h2>
        <p>Everybody who stays gets a snowflake cut out of what they said. They’re all still up.</p>
      </div>
      <div ref={paperRef} className={s.paper} aria-live="polite">
        <blockquote>{said.q}</blockquote>
        <p>
          <b>{said.who}</b> {said.when}
        </p>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
