"use client";

import { useEffect, useRef } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import { seeded } from "./motion";
import { useSectionScroll } from "./useSectionScroll";
import { reduce } from "../remade/loop";
import s from "./burn.module.css";

/* ------------------------------------------------------------------ */
/* S4. Burn through. The menu is printed on paper, and scrolling sets   */
/* fire to it. Every pixel of the page gets its own moment to catch,    */
/* worked out once: a dome that spreads from the bottom, roughened with */
/* noise the way paper fibres are. The scroll is only a clock, so the   */
/* fire stops when you stop and un-burns when you scroll back.          */
/* ------------------------------------------------------------------ */

const MENU = [
  ["Flatbread, whipped feta, burnt honey", "£7"],
  ["Ember-roast leeks, hazelnut", "£9"],
  ["Hake over oak, brown butter", "£19"],
  ["Smoked chocolate, sea salt", "£8"],
];

/** Smooth value noise from a repeating table. */
function makeNoise(seed: number) {
  const rnd = seeded(seed);
  const T = new Float32Array(65536);
  for (let i = 0; i < T.length; i++) T[i] = rnd();
  return (x: number, y: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    let u = x - xi;
    let v = y - yi;
    u = u * u * (3 - 2 * u);
    v = v * v * (3 - 2 * v);
    const r0 = (yi & 255) << 8;
    const r1 = ((yi + 1) & 255) << 8;
    const a = T[r0 | (xi & 255)];
    const b = T[r0 | ((xi + 1) & 255)];
    const c = T[r1 | (xi & 255)];
    const d = T[r1 | ((xi + 1) & 255)];
    return a + (b - a) * u + (c - a + (a - b - c + d) * u) * v;
  };
}

// What a spot looks like by how long ago it caught fire, as one strip of
// colours: untouched, scorched, alight, glowing ash, then black.
const N = 2048;
const FROM = -0.2;
const TO = 0.42;
const STOPS: [number, number, number, number, number][] = [
  [-0.2, 255, 150, 40, 0],
  [-0.1, 214, 120, 40, 0.1],
  [-0.045, 120, 62, 22, 0.5],
  [-0.016, 44, 20, 9, 0.93],
  [-0.004, 24, 9, 4, 1],
  [0, 255, 214, 130, 1],
  [0.005, 255, 158, 40, 1],
  [0.014, 236, 78, 10, 1],
  [0.03, 120, 26, 5, 1],
  [0.07, 52, 12, 5, 1],
  [0.18, 20, 7, 5, 1],
  [0.42, 9, 6, 6, 1],
];

function makeStrip() {
  const out = new Uint32Array(N);
  const bytes = new Uint8ClampedArray(out.buffer);
  let k = 0;
  for (let i = 0; i < N; i++) {
    const v = FROM + ((TO - FROM) * i) / (N - 1);
    while (k < STOPS.length - 2 && v > STOPS[k + 1][0]) k++;
    const a = STOPS[k];
    const b = STOPS[k + 1];
    const f = Math.min(1, Math.max(0, (v - a[0]) / (b[0] - a[0])));
    for (let c = 0; c < 4; c++) bytes[i * 4 + c] = (a[c + 1] + (b[c + 1] - a[c + 1]) * f) * (c === 3 ? 255 : 1);
  }
  return out;
}

type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number };

export function BurnDemo({ playKey, full }: DemoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const prog = useRef(0);
  const wake = useRef<() => void>(() => {});

  const { scrollerRef, go } = useSectionScroll(
    (el) => {
      const max = el.scrollHeight - el.clientHeight;
      // The last stretch of the scroll is still, so the menu can be read.
      prog.current = max > 0 ? Math.min(1, el.scrollTop / (max * 0.86)) : 0;
      wake.current();
    },
    (el) => el.scrollHeight - el.clientHeight,
    4200,
    playKey,
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const box = canvas?.parentElement;
    if (!canvas || !ctx || !box) return;
    const strip = makeStrip();
    const calm = reduce();
    let W = 0;
    let H = 0;
    let catchAt = new Float32Array(0);
    let flicker = new Float32Array(0);
    let img: ImageData | null = null;
    let out = new Uint32Array(0);
    let sparks: Spark[] = [];
    let raf = 0;
    let last = 0;
    let shown = -1;
    let onScreen = false;
    let edge: number[] = [];

    const build = () => {
      const bw = box.clientWidth;
      const bh = box.clientHeight;
      if (!bw || !bh) return;
      const k = Math.min(1, 1000 / bw, 1000 / bh);
      const w = Math.round(bw * k);
      const h = Math.round(bh * k);
      if (w === W && h === H) return;
      W = canvas.width = w;
      H = canvas.height = h;
      catchAt = new Float32Array(W * H);
      flicker = new Float32Array(W * H);
      img = ctx.createImageData(W, H);
      out = new Uint32Array(img.data.buffer);
      const noise = makeNoise(11);
      const unit = 1 / Math.max(W, H);
      let lo = 9;
      let hi = -9;
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const u = x * unit;
          const v = y * unit;
          const dx = (x / W - 0.5) * 1.05;
          const dy = 1.06 - y / H;
          // Big tongues, then torn fibres, then fine tooth.
          const n = noise(u * 5, v * 5) * 0.34 + noise(u * 14 + 9, v * 14) * 0.13 + noise(u * 44, v * 44 + 5) * 0.045 + noise(u * 130, v * 130) * 0.014;
          const at = Math.sqrt(dx * dx + dy * dy * 0.95) + n;
          const o = y * W + x;
          catchAt[o] = at;
          flicker[o] = noise(u * 30 + 40, v * 30);
          if (at < lo) lo = at;
          if (at > hi) hi = at;
        }
      }
      // 0 = the first fibre to catch, 1 = the last.
      for (let i = 0; i < catchAt.length; i++) catchAt[i] = (catchAt[i] - lo) / (hi - lo);
      shown = -1;
    };

    const paint = (now: number) => {
      if (!img) return;
      const p = prog.current;
      const clock = -0.21 + p * 1.62;
      const mul = (N - 1) / (TO - FROM);
      const beat = now / 140;
      edge = [];
      for (let i = 0; i < out.length; i++) {
        let v = clock - catchAt[i];
        if (v <= FROM) {
          out[i] = 0;
          continue;
        }
        // Ash breathes: hot spots along the edge glow and fade.
        if (v > 0.004 && v < 0.12) v += Math.sin(beat + flicker[i] * 9) * 0.3 * v * flicker[i];
        const k = (v - FROM) * mul;
        out[i] = strip[k >= N ? N - 1 : k | 0];
        if (v > 0 && v < 0.006 && (i * 7919) % 97 === 0) edge.push(i);
      }
      ctx.putImageData(img, 0, 0);
      if (sparks.length) {
        ctx.globalCompositeOperation = "lighter";
        for (const q of sparks) {
          const a = 1 - q.life / q.max;
          ctx.fillStyle = `rgba(255, ${Math.round(90 + 130 * a)}, ${Math.round(70 * a)}, ${a})`;
          ctx.fillRect(q.x, q.y, q.size, q.size * 1.6);
        }
        ctx.globalCompositeOperation = "source-over";
      }
      menuRef.current?.style.setProperty("--lit", String(Math.max(0, (p - 0.44) / 0.5)));
    };

    const frame = (now: number) => {
      const dt = last ? Math.min(40, now - last) / 16.7 : 1;
      last = now;
      const p = prog.current;
      const alight = p > 0.05 && p < 0.92;
      if (!calm && alight && edge.length && sparks.length < 70) {
        const n = 1 + Math.round(Math.min(5, Math.abs(p - shown) * 500));
        for (let i = 0; i < n; i++) {
          const o = edge[Math.floor(Math.random() * edge.length)];
          sparks.push({ x: o % W, y: Math.floor(o / W), vx: (Math.random() - 0.5) * 1.2, vy: -0.6 - Math.random() * 2, life: 0, max: 30 + Math.random() * 50, size: (0.8 + Math.random() * 1.8) * (W / 900 + 0.4) });
        }
      }
      sparks = sparks.filter((q) => {
        q.life += dt;
        q.vx += Math.sin(q.life / 6 + q.max) * 0.09 * dt;
        q.vy -= 0.018 * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        return q.life < q.max;
      });
      paint(now);
      shown = p;
      raf = onScreen && !calm && (alight || sparks.length) ? requestAnimationFrame(frame) : 0;
      if (!raf) last = 0;
    };
    wake.current = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const ro = new ResizeObserver(() => {
      build();
      wake.current();
    });
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen) wake.current();
    });
    io.observe(box);
    build();
    wake.current();
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(raf);
      wake.current = () => {};
    };
  }, []);

  return (
    <div className={s.frame}>
      <div ref={scrollerRef} className={cx(s.scroller, full && s.free)}>
        <div className={s.track}>
          <div className={s.stage}>
            <section className={s.paper}>
              <nav>
                <b>Ember &amp; Oak</b>
                <span>Wood-fired kitchen, Bristol</span>
              </nav>
              <h3>
                Everything we cook passes through the fire.
              </h3>
              <div className={s.foot}>
                <button type="button" onClick={go}>
                  Tonight&rsquo;s menu ↓
                </button>
                <p>One oak fire, lit at noon. No gas, no ovens, and nothing on the menu that hasn&rsquo;t been near it.</p>
              </div>
            </section>
            <canvas ref={canvasRef} className={s.fire} aria-hidden="true" />
            <div ref={menuRef} className={s.menu}>
              <p>Tonight, from 6pm</p>
              <ul>
                {MENU.map(([dish, price], i) => (
                  <li key={dish} style={{ ["--i" as string]: MENU.length - 1 - i }}>
                    <span>{dish}</span>
                    <b>{price}</b>
                  </li>
                ))}
              </ul>
              <a style={{ ["--i" as string]: 0 }}>Book by the fire</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
