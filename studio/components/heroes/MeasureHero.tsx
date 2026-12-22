"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { reduce } from "../remade/loop";
import { drawShelf, plan } from "./shelf";
import s from "./measure.module.css";

/* ------------------------------------------------------------------ */
/* H17. Made to measure. The headline is the order form: two numbers    */
/* you can type or pull. The bookcase rebuilds to fit, adds an upright  */
/* before a shelf would sag, and prices itself from the boards it uses. */
/* By the time you'd normally be pressing "Learn more", you've designed */
/* one and know what it costs.                                          */
/* ------------------------------------------------------------------ */

const LIM = { w: [60, 320], h: [45, 250] } as const;
const fix = (k: "w" | "h", v: number) => Math.min(LIM[k][1], Math.max(LIM[k][0], Math.round(v)));
type Size = { w: number; h: number };
const FIRST: Size = { w: 186, h: 150 };

export function MeasureHeroDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const grips = useRef<HTMLDivElement>(null);
  const goal = useRef<Size>(FIRST);
  const view = useRef({ k: 2, right: 0, floor: 0 });
  const eye = useRef({ x: -20, y: 150 });
  const wake = useRef<() => void>(() => {});
  const drag = useRef<null | { k: "w" | "h" | "both"; x: number; y: number; w: number; h: number; scale: number }>(null);
  const [size, setSize] = useState<Size>(FIRST);
  const [text, setText] = useState<Partial<Record<"w" | "h", string>>>({});
  const [ready, setReady] = useState("");
  const [kept, setKept] = useState(false);
  const p = plan(size.w, size.h);

  const set = (next: Partial<Size>) => {
    const g = goal.current;
    goal.current = { w: fix("w", next.w ?? g.w), h: fix("h", next.h ?? g.h) };
    setSize(goal.current);
    setKept(false);
    wake.current();
  };

  useEffect(() => {
    const id = window.setTimeout(() => {
      const d = new Date();
      d.setDate(d.getDate() + 24);
      while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
      setReady(d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }));
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      goal.current = FIRST;
      setSize(FIRST);
      setText({});
      setKept(false);
      wake.current();
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const frame = frameRef.current;
    const c = canvas?.getContext("2d");
    if (!canvas || !frame || !c) return;
    const now = { ...goal.current, vw: 0, vh: 0, ex: eye.current.x, ey: eye.current.y };
    let raf = 0;
    let W = 0;
    let H = 0;
    const paint = () => {
      if (!W) return;
      const tallFrame = W < H;
      // Fixed scale, so pulling an edge moves exactly that edge.
      const left = tallFrame ? W * 0.07 : W * 0.42;
      const floor = H * (tallFrame ? 0.8 : 0.875);
      const k = Math.min((W * (tallFrame ? 0.86 : 0.535)) / LIM.w[1], (floor - (tallFrame ? Math.max(H * 0.335, W < 600 ? 238 : 0) : H * 0.13)) / (LIM.h[1] + 34));
      const cx0 = left + (now.w * k) / 2;
      view.current = { k, right: left + now.w * k, floor };
      const wall = c.createLinearGradient(0, 0, W, H);
      wall.addColorStop(0, "#c7d3cf");
      wall.addColorStop(1, "#a9bbb7");
      c.fillStyle = wall;
      c.fillRect(0, 0, W, floor);
      // Late light from a window, across the wall.
      c.fillStyle = "rgba(255,246,214,.26)";
      for (let i = 0; i < 2; i++) {
        const x = W * (tallFrame ? 0.2 : 0.55) + i * k * 58;
        c.beginPath();
        c.moveTo(x, H * 0.02);
        c.lineTo(x + k * 50, H * 0.02);
        c.lineTo(x + k * 112, floor * 0.86);
        c.lineTo(x + k * 62, floor * 0.86);
        c.fill();
      }
      c.fillStyle = "#e9efec";
      c.fillRect(0, floor - k * 7, W, k * 7);
      const wood = c.createLinearGradient(0, floor, 0, H);
      wood.addColorStop(0, "#6b5442");
      wood.addColorStop(1, "#8a6e57");
      c.fillStyle = wood;
      c.fillRect(0, floor, W, H - floor);
      c.strokeStyle = "rgba(40,24,12,.3)";
      c.lineWidth = 1;
      for (let i = -14; i < 30; i++) {
        c.beginPath();
        c.moveTo(cx0 + i * k * 20, floor);
        c.lineTo(cx0 + i * k * 44, H);
        c.stroke();
      }
      drawShelf(c, { cx: cx0, floor, k, vx: now.ex, vy: now.ey }, now.w, now.h, 1);
      const g = grips.current;
      if (g) {
        g.style.setProperty("--l", `${left}px`);
        g.style.setProperty("--r", `${left + now.w * k}px`);
        g.style.setProperty("--t", `${floor - now.h * k}px`);
        g.style.setProperty("--f", `${floor}px`);
      }
    };
    const step = () => {
      const to = goal.current;
      const still = reduce();
      const spring = (a: number, v: number, b: number) => (still ? [b, 0] : [a + (v + (b - a) * 0.17) * 0.7, (v + (b - a) * 0.17) * 0.7]);
      [now.w, now.vw] = spring(now.w, now.vw, to.w);
      [now.h, now.vh] = spring(now.h, now.vh, to.h);
      now.ex += (eye.current.x - now.ex) * (still ? 1 : 0.09);
      now.ey += (eye.current.y - now.ey) * (still ? 1 : 0.09);
      paint();
      const rest = Math.abs(to.w - now.w) + Math.abs(to.h - now.h) + Math.abs(now.vw) + Math.abs(now.vh) + Math.abs(eye.current.x - now.ex) + Math.abs(eye.current.y - now.ey);
      raf = rest > 0.12 ? requestAnimationFrame(step) : 0;
    };
    wake.current = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };
    const ro = new ResizeObserver(() => {
      W = frame.clientWidth;
      H = frame.clientHeight;
      const d = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * d);
      canvas.height = Math.round(H * d);
      c.setTransform(d, 0, 0, d, 0, 0);
      paint();
      wake.current();
    });
    ro.observe(frame);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      raf = 0;
      wake.current = () => {};
    };
  }, []);

  const start = (e: React.PointerEvent<HTMLElement>) => {
    const f = frameRef.current;
    const k = e.currentTarget.dataset.grip as "w" | "h" | "both";
    if (!f) return;
    e.preventDefault();
    drag.current = { k, x: e.clientX, y: e.clientY, ...goal.current, scale: (f.getBoundingClientRect().width / f.offsetWidth) * view.current.k };
    if (e.isTrusted) e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    const f = frameRef.current;
    if (d) {
      set({ w: d.k === "h" ? d.w : d.w + (e.clientX - d.x) / d.scale, h: d.k === "w" ? d.h : d.h - (e.clientY - d.y) / d.scale });
      setText({});
    } else if (f && e.pointerType === "mouse") {
      const b = f.getBoundingClientRect();
      eye.current = { x: ((e.clientX - b.left) / b.width - 0.62) * 210, y: 230 - ((e.clientY - b.top) / b.height) * 190 };
      wake.current();
    }
  };
  const end = () => (drag.current = null);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const q = (k: string) => frameRef.current?.querySelector(`[data-grip="${k}"]`) ?? null;
    const at = (): [number, number] => {
      const f = frameRef.current!;
      return [view.current.right / f.offsetWidth, (view.current.floor - goal.current.h * view.current.k) / f.offsetHeight];
    };
    await g.wait(900);
    await g.move(q("both"), 900);
    g.down();
    const [x, y] = at();
    await g.move([x + 0.14, y - 0.16], 1500);
    await g.wait(300);
    await g.move([x - 0.12, y - 0.24], 1700);
    await g.wait(300);
    await g.move([x + 0.2, y + 0.12], 1700);
    g.up();
    end();
    await g.wait(900);
    await g.move(frameRef.current?.querySelector("[data-order]") ?? null, 900);
    await g.click();
    await g.wait(1500);
  });

  const field = (k: "w" | "h", label: string) => (
    <span className={s.num}>
      <input
        inputMode="numeric"
        aria-label={label}
        value={text[k] ?? String(size[k])}
        onChange={(e) => {
          const v = e.target.value.replace(/\D/g, "").slice(0, 3);
          setText((o) => ({ ...o, [k]: v }));
          if (Number(v) >= LIM[k][0]) set({ [k]: Number(v) });
        }}
        onBlur={() => setText({})}
        onFocus={(e) => e.target.select()}
        onKeyDown={(e) => {
          const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0;
          if (!d) return;
          e.preventDefault();
          setText({});
          set({ [k]: goal.current[k] + d * (e.shiftKey ? 10 : 1) });
        }}
      />
      cm
    </span>
  );

  return (
    <div ref={frameRef} className={cx(t.frame, s.mm)} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
      <canvas ref={canvasRef} className={s.room} role="img" aria-label={`An oak bookcase ${size.w} centimetres wide and ${size.h} high, with ${p.bays} bays and ${p.rows + 1} shelves`} />
      <header className={s.bar}>
        <b>Estante</b>
        <span>Bookcases cut to the centimetre, Lugo</span>
      </header>
      <div className={s.copy}>
        <h3>
          A bookcase for a wall {field("w", "Width in centimetres")} wide and {field("h", "Height in centimetres")} high.
        </h3>
        <p className={s.why}>
          {p.bays === 1 ? "One bay" : `${p.bays} bays`}, {p.rows + 1} shelves. {p.bays > 1 ? `There's an upright every ${Math.round(p.bay)} cm, so it won't sag under books.` : "Short enough not to need an upright."}
        </p>
        <div className={s.buy}>
          <button type="button" data-order onClick={() => setKept(true)}>
            {kept ? "✓ Saved. We'll cut it to this" : `Order this one, €${p.price.toLocaleString("en-GB")}`}
          </button>
          <small>{ready ? `Oiled oak, at your door by ${ready}. Fitting included.` : "\u00a0"}</small>
        </div>
      </div>
      <div ref={grips} className={s.grips} aria-hidden="true">
        <i className={s.lineW}>
          <b>{size.w} cm</b>
        </i>
        <i className={s.lineH}>
          <b>{size.h} cm</b>
        </i>
        <span data-grip="w" className={s.gw} onPointerDown={start} />
        <span data-grip="h" className={s.gh} onPointerDown={start} />
        <span data-grip="both" className={s.gb} onPointerDown={start}>
          <svg viewBox="0 0 24 24">
            <path d="M7 17 17 7M10 7h7v7M7 10v7h7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
