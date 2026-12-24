"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit, sheet } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { family, fontReady, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { angleOf, basket, DISH, dish, drop, KINDS, machine, MAX, reach, tumble, type Item } from "./laundry";
import s from "./laundry.module.css";

/* ------------------------------------------------------------------ */
/* P4. Four euros a kilo. If the price depends on what somebody brings,   */
/* let them bring it. Throw your washing on the scale and the dial, which  */
/* is marked in euros, tells you what it comes to. Pull something off and  */
/* it goes back down.                                                     */
/* ------------------------------------------------------------------ */

const EACH = 4;
const FULL = 11;
const money = (kg: number) => {
  const c = Math.round(kg * EACH * 100);
  return c < 100 ? `${c}c` : `€${(c / 100).toFixed(c % 100 ? 2 : 0)}`;
};

export function LaundryDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const heapRef = useRef<HTMLCanvasElement>(null);
  const scaleRef = useRef<HTMLCanvasElement>(null);
  const [kg, setKg] = useState(0);
  const [last, setLast] = useState(-1);
  const [count, setCount] = useState(0);
  const [asked, setAsked] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    hk: 1,
    /** One T-shirt's width, and the middle of the dish. */
    u: 100,
    x: 0,
    y: 0,
    items: [] as Item[],
    grab: null as null | { item: Item; i: number; x: number; y: number },
    draw: null as ReturnType<typeof basket>,
    body: null as HTMLCanvasElement | null,
    needle: { x: 0, v: 0 } as Spring,
    sink: { x: 0, v: 0 } as Spring,
    kg: 0,
    n: 0,
    calm: 0,
    seed: 1,
  });

  const paint = () => {
    const c = st.current;
    if (!c.w) return;
    c.draw?.(c.items, c.x * c.hk, c.y * c.hk, c.u * c.hk);
    const g = scaleRef.current?.getContext("2d");
    if (!g || !c.body) return;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    g.save();
    g.translate(c.x, c.y);
    g.scale(c.u, c.u);
    // The stalk, then the dish, which goes down as it fills up.
    const d = c.sink.x;
    const f = g.createLinearGradient(-0.2, 0, 0.2, 0);
    f.addColorStop(0, "#6d7f82");
    f.addColorStop(0.4, "#f7fcfc");
    f.addColorStop(1, "#75888a");
    g.fillStyle = f;
    g.fillRect(-0.17, d + 0.08, 0.34, 0.4);
    const rim = (off: number) => {
      for (let i = 0; i <= 60; i++) {
        const x = -DISH - 0.05 + (i / 60) * (DISH + 0.05) * 2;
        g.lineTo(x, dish(x) + d + off);
      }
    };
    g.beginPath();
    rim(-0.04);
    g.quadraticCurveTo(DISH * 0.86, d + 0.2, 0.5, d + 0.2);
    g.lineTo(-0.5, d + 0.2);
    g.quadraticCurveTo(-DISH * 0.86, d + 0.2, -DISH - 0.05, dish(DISH) + d - 0.04);
    const m = g.createLinearGradient(-DISH, 0, DISH, 0);
    m.addColorStop(0, "#8b9d9f");
    m.addColorStop(0.16, "#ffffff");
    m.addColorStop(0.34, "#b9c8c9");
    m.addColorStop(0.62, "#eef6f6");
    m.addColorStop(0.86, "#92a5a7");
    m.addColorStop(1, "#dfe9ea");
    g.fillStyle = m;
    g.fill();
    g.strokeStyle = "rgb(255 255 255 / 0.95)";
    g.lineWidth = 0.028;
    g.beginPath();
    rim(-0.04);
    g.stroke();
    g.drawImage(c.body, -1.7, 1.42 - 1.35, 3.4, 2.8);
    // The needle.
    g.translate(0, 1.42);
    const a = angleOf(Math.min(MAX + 0.25, c.needle.x));
    for (const [ox, oy, col] of [[0.02, 0.035, "rgb(11 43 42 / 0.25)"], [0, 0, "#0b2b2a"]] as const) {
      g.save();
      g.translate(ox, oy);
      g.rotate(a);
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(-0.2, -0.042);
      g.lineTo(0.8, -0.008);
      g.lineTo(0.8, 0.008);
      g.lineTo(-0.2, 0.042);
      g.fill();
      g.beginPath();
      g.arc(0, 0, 0.095, 0, 7);
      g.fill();
      g.restore();
    }
    g.fillStyle = "#ff5630";
    g.beginPath();
    g.arc(0, 0, 0.045, 0, 7);
    g.fill();
    // Glass.
    g.fillStyle = "rgb(255 255 255 / 0.2)";
    g.beginPath();
    g.arc(0, 0, 0.87, 3.5, 5.3);
    g.quadraticCurveTo(0.05, -0.38, Math.cos(3.5) * 0.87, Math.sin(3.5) * 0.87);
    g.fill();
    g.restore();
  };

  const weigh = () => {
    const c = st.current;
    const v = Math.round(c.items.reduce((a, q) => a + (q.landed ? KINDS[q.kind].kg : 0), 0) * 10) / 10;
    if (v !== c.kg) {
      c.kg = v;
      setKg(v);
      setAsked(false);
    }
    if (c.items.length !== c.n) {
      c.n = c.items.length;
      setCount(c.n);
    }
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    const most = c.items.length ? tumble(c.items, c.sink.x, c.grab, Math.min(dt, 1 / 40), (c.h - c.y) / c.u + 0.9) : 0;
    c.items = c.items.filter((q) => !q.lost);
    weigh();
    spring(c.needle, c.kg, 70, 5.4, dt);
    spring(c.sink, Math.min(0.17, c.kg * 0.024), 130, 9, dt);
    c.calm = most < 0.16 && !c.grab && settled(c.needle, c.kg, 0.004) ? c.calm + dt : 0;
    paint();
    return c.calm < 0.3;
  });

  useEffect(() => {
    const cv = heapRef.current;
    if (!cv) return;
    const c = st.current;
    const build = () => {
      c.draw = basket(cv);
      paint();
      wake();
    };
    build();
    const lost = (e: Event) => {
      e.preventDefault();
      c.draw = null;
    };
    cv.addEventListener("webglcontextlost", lost);
    cv.addEventListener("webglcontextrestored", build);
    return () => {
      cv.removeEventListener("webglcontextlost", lost);
      cv.removeEventListener("webglcontextrestored", build);
      c.draw = null;
    };
    // Built once: everything it calls reads the ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const up = w < h;
    c.w = w;
    c.h = h;
    c.k = fit(scaleRef.current, w, h, 2.2e6);
    c.hk = fit(heapRef.current, w, h, 2e6);
    c.u = up ? Math.min(w * 0.262, h * 0.128) : Math.min(h * 0.194, w * 0.142);
    c.x = w * (up ? 0.5 : 0.7);
    c.y = up ? h * 0.355 : h - 2.72 * c.u - h * 0.012;
    const f = frameRef.current;
    if (!f) return;
    const face = () => {
      const { c: cv, g } = sheet(3.4, 2.8, c.u * c.k);
      g.translate(1.7, 1.35);
      machine(g, family(f, "--pr-chango"), EACH);
      c.body = cv;
      paint();
    };
    face();
    fontReady(f, "--pr-chango", "400").then(face);
    wake();
  });

  const add = (kind: number) => {
    const c = st.current;
    if (c.items.length >= FULL) return;
    c.seed++;
    const n = c.seed;
    const side = ((n * 0.618) % 1) * 1.5 - 0.75;
    const it = drop(kind, side, -c.y / c.u - KINDS[kind].h * 0.45, ((n * 0.37) % 1) * 1.6 - 0.8, n);
    c.items.push(it);
    c.calm = 0;
    setLast(kind);
    setAsked(false);
    if (still()) {
      for (let i = 0; i < 260; i++) tumble(c.items, 0, null, 1 / 60, 9);
      weigh();
      c.needle = { x: c.kg, v: 0 };
      c.sink = { x: Math.min(0.17, c.kg * 0.024), v: 0 };
      paint();
    } else {
      weigh();
      wake();
    }
  };
  const clear = () => {
    const c = st.current;
    c.items = [];
    c.grab = null;
    c.calm = 0;
    setLast(-1);
    weigh();
    if (still()) {
      c.needle = { x: 0, v: 0 };
      c.sink = { x: 0, v: 0 };
      paint();
    } else wake();
  };

  useReset(playKey, () => {
    st.current.seed = 1;
    clear();
  });
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(700);
    for (const [i, hold] of [[0, 900], [1, 900], [3, 1000], [4, 1500], [5, 500], [2, 900], [0, 1500]]) {
      await g.move(f.querySelector(`[data-kind="${i}"]`), 480);
      await g.click();
      await g.wait(hold);
    }
    // Changed our mind about one of them.
    const c = st.current;
    const top = c.items[c.items.length - 1];
    if (top) {
      await g.move([(c.x + top.p[48] * c.u) / c.w, (c.y + top.p[49] * c.u) / c.h], 700);
      g.down();
      await g.move([(c.x - 1.2 * c.u) / c.w, (c.y - 1.3 * c.u) / c.h], 500);
      await g.move([(c.x - 2.5 * c.u) / c.w, (c.y - 0.7 * c.u) / c.h], 450);
      g.up();
      await g.wait(1900);
    }
    await g.move(f.querySelector("[data-go]"), 800);
    await g.click();
  });

  const full = count >= FULL;
  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.la)}
      onPointerDown={(e) => {
        const c = st.current;
        if ((e.target as Element).closest("button")) return;
        const q = localPoint(frameRef.current!, e.clientX, e.clientY);
        const [x, y] = [(q.x - c.x) / c.u, (q.y - c.y) / c.u];
        const hit = reach(c.items, x, y);
        if (!hit) return;
        c.grab = { ...hit, x, y };
        c.calm = 0;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // The replay's pointer isn't a real one.
        }
        wake();
      }}
      onPointerMove={(e) => {
        const c = st.current;
        const f = frameRef.current;
        if (!f) return;
        const q = localPoint(f, e.clientX, e.clientY);
        const [x, y] = [(q.x - c.x) / c.u, (q.y - c.y) / c.u];
        if (c.grab) {
          c.grab.x = x;
          c.grab.y = y;
        } else if (e.pointerType === "mouse") f.style.cursor = reach(c.items, x, y) ? "grab" : "";
      }}
      onPointerUp={() => {
        st.current.grab = null;
        wake();
      }}
      onPointerCancel={() => {
        st.current.grab = null;
        wake();
      }}
    >
      <canvas ref={heapRef} aria-hidden="true" />
      <canvas ref={scaleRef} aria-hidden="true" />
      <header className={s.head}>
        <p>Lavandería Burbuja</p>
        <h3>Four euros a kilo.</h3>
      </header>
      <div className={s.bill}>
        <p className={s.price} aria-live="polite">
          <b>{kg ? money(kg) : "€0"}</b>
          <span>{kg ? `for ${kg.toFixed(1)} kg, back tomorrow at ten` : "Nothing on it yet"}</span>
        </p>
        <p className={s.say}>{full ? "That’s about all it’ll hold." : last < 0 ? "Washed, dried and folded. Throw it on and see." : KINDS[last].say}</p>
        <div className={s.kinds}>
          {KINDS.map((k, i) => (
            <button key={k.id} type="button" data-kind={i} aria-disabled={full} onClick={() => add(i)}>
              {k.name}
            </button>
          ))}
        </div>
        <div className={s.acts}>
          <button type="button" className={s.go} data-go onClick={() => setAsked(true)}>
            {asked ? "Demo only" : "Come and get it"}
          </button>
          {count > 0 && (
            <button type="button" onClick={clear}>
              Empty it
            </button>
          )}
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
