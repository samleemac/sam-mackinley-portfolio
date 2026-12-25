"use client";

import { useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { family, fontReady, settled, smooth, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { DEEP, inside, LABELS, lid, roll } from "./tin";
import s from "./tin.module.css";

/* ------------------------------------------------------------------ */
/* Q14. What it says in the tin. The question's on the label, and the      */
/* answer's on a slip of paper lying on the fish. Somebody turns the key    */
/* for you, or you take hold of the lid and roll it back yourself.         */
/* ------------------------------------------------------------------ */

const ASKED = [
  { q: "How long do they keep?", say: "Six years.", a: "And they’re better after two. Turn the tin over every Christmas and don’t tell anyone you do." },
  { q: "Do I heat them up?", say: "Please don’t.", a: "Bread, tin, fork. Somebody rang to say they’d microwaved one and we had to sit down." },
  { q: "Do I eat the bones?", say: "Yes, they melt.", a: "They go soft in the tin, so you won’t notice them. They’re where the calcium is." },
  { q: "Which should I try first?", say: "This one.", a: "Small ones, in olive oil, nothing clever. If you don’t like these it’s fish you don’t like." },
  { q: "Do you post abroad?", say: "Anywhere.", a: "Six tins or more and we pay the postage. They’ve been to Osaka, and they got there before the card did." },
];
/** How far back the lid goes. The last bit stays on, as it does. */
const OPEN = 0.87;

export function TinDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pick, setPick] = useState(-1);
  const [told, setTold] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    x: 0,
    y: 0,
    u: 400,
    a: -0.07,
    font: "serif",
    plain: "sans-serif",
    n: 0,
    next: -1,
    lid: null as null | HTMLCanvasElement,
    in: null as null | { c: HTMLCanvasElement; pad: number },
    /** 0 shut, OPEN open. */
    p: 0,
    from: 0,
    time: -1,
    held: null as null | number,
    dy: { x: 0, v: 0 } as Spring,
    da: { x: 0, v: 0 } as Spring,
  });

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.lid || !c.in) return;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    g.translate(c.x, c.y + c.dy.x);
    g.rotate(c.a + c.da.x);
    g.scale(c.u, c.u);
    g.translate(-0.5, -DEEP / 2);
    const { pad } = c.in;
    g.drawImage(c.in.c, -pad, -pad, 1 + pad * 2, DEEP + pad * 2);
    const x = 1 - 0.026 - c.p * 0.95;
    g.save();
    g.beginPath();
    g.rect(0, 0, x, DEEP);
    g.clip();
    g.drawImage(c.lid, 0, 0, 1, DEEP);
    // It lifts a bit where it's being pulled.
    if (c.p > 0) {
      const f = g.createLinearGradient(x - 0.14, 0, x, 0);
      f.addColorStop(0, "rgba(255,255,255,0)");
      f.addColorStop(0.7, "rgba(255,255,255,.35)");
      f.addColorStop(1, "rgba(60,20,0,.4)");
      g.fillStyle = f;
      g.fillRect(x - 0.14, 0.026, 0.14, DEEP - 0.052);
    }
    g.restore();
    roll(g, x, c.p, c.p * 4.3);
  };

  const serve = (n: number) => {
    const c = st.current;
    c.n = n;
    c.lid = lid(n, ASKED[n].q, c.font, c.plain, c.u * c.k);
    c.in = inside(n, ASKED[n].say, c.font, c.u * c.k);
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    if (c.next >= 0) {
      c.dy.v += c.h * 13 * dt;
      c.dy.x += c.dy.v * dt;
      c.da.x += dt * 0.7;
      if (c.dy.x > c.h) {
        serve(c.next);
        c.next = -1;
        c.p = 0;
        c.dy = { x: -c.h * 0.95, v: c.h * 1.2 };
        c.da = { x: -0.24, v: 0 };
        c.from = 0;
        c.time = -0.42;
      }
    } else {
      spring(c.dy, 0, 170, 17, dt);
      spring(c.da, 0, 120, 12, dt);
      if (c.held === null && c.time > -1) {
        c.time += dt;
        if (c.time > 0) {
          // Four goes with the wrist, not one smooth pull.
          const N = 4;
          const q = (c.time / 1.55) * N;
          const i = Math.floor(q);
          const s0 = Math.min(1, (i + smooth(0.06, 0.86, q - i)) / N);
          c.p = c.from + (OPEN - c.from) * (i >= N ? 1 : s0);
          c.da.v += (Math.sin(q * Math.PI * 2) > 0 ? 1 : -1) * dt * 0.9;
          if (i >= N) c.time = -1;
        }
      }
    }
    if (c.next < 0 && c.p > OPEN * 0.8) setTold(true);
    draw();
    return c.next >= 0 || c.time > -1 || c.held !== null || !settled(c.dy, 0, 0.1) || !settled(c.da, 0, 0.0006);
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const f = frameRef.current;
    if (!f) return;
    c.w = w;
    c.h = h;
    c.k = fit(canvasRef.current, w, h);
    const up = w < h;
    const small = up && h < 660;
    const low = !up && h < 430;
    c.u = up ? Math.min(w * 0.88, h * (small ? 0.44 : 0.46)) : Math.min(w * 0.505, h * (low ? 0.95 : 0.88));
    c.x = up ? w * 0.5 : w * 0.7;
    c.y = up ? (small ? 60 : 128) + c.u * 0.37 : h * (low ? 0.38 : 0.395);
    f.style.setProperty("--under", `${(c.y + c.u * 0.49).toFixed(0)}px`);
    c.a = up ? -0.045 : -0.07;
    c.font = family(f, "--fq-chon");
    c.plain = family(f, "--tx-sans");
    serve(c.n);
    draw();
    Promise.all([fontReady(f, "--fq-chon"), fontReady(f, "--tx-sans", "700")]).then(() => {
      if (!frameRef.current) return;
      serve(c.n);
      draw();
    });
  });

  const ask = (n: number) => {
    const c = st.current;
    setTold(false);
    setPick(n);
    c.held = null;
    if (n < 0 || still()) {
      c.next = -1;
      serve(Math.max(0, n));
      c.p = n < 0 ? 0 : OPEN;
      c.time = -1;
      c.dy = { x: 0, v: 0 };
      c.da = { x: 0, v: 0 };
      if (n >= 0) setTold(true);
      draw();
      return;
    }
    if (n === c.n && c.p === 0 && c.next < 0) {
      c.from = 0;
      c.time = -0.12;
    } else {
      c.next = n;
      c.time = -1;
      c.dy.v = -c.h * 0.9;
    }
    wake();
  };
  useReset(playKey, () => ask(-1));
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(1100);
    for (const [n, hold] of [[0, 4400], [1, 5200], [4, 5200], [2, 4000]]) {
      await g.move(f.querySelector(`[data-ask="${n}"]`), 800);
      await g.click();
      await g.wait(hold);
    }
  });

  /** Where along the tin the pointer is, or null if it's missed. */
  const along = (e: React.PointerEvent) => {
    const c = st.current;
    const p = localPoint(frameRef.current!, e.clientX, e.clientY);
    const dx = (p.x - c.x) / c.u;
    const dy = (p.y - c.y) / c.u;
    const x = dx * Math.cos(c.a) + dy * Math.sin(c.a) + 0.5;
    const y = -dx * Math.sin(c.a) + dy * Math.cos(c.a) + DEEP / 2;
    return { x, on: x > -0.05 && x < 1.1 && y > -0.05 && y < DEEP + 0.2 };
  };
  const drop = () => {
    const c = st.current;
    if (c.held === null) return;
    c.held = null;
    // It wants to be open.
    c.from = c.p;
    c.time = c.p < OPEN ? 0 : -1;
    wake();
  };
  const now = pick >= 0 ? ASKED[pick] : null;
  return (
    <div ref={frameRef} className={cx(t.frame, s.ti)}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        onPointerDown={(e) => {
          const c = st.current;
          const a = along(e);
          if (!a.on || c.next >= 0) return;
          if (pick < 0) setPick(c.n);
          if (still()) return ask(c.n);
          if (e.nativeEvent.isTrusted) e.currentTarget.setPointerCapture(e.pointerId);
          c.held = a.x + c.p * 0.95;
          c.time = -1;
          wake();
        }}
        onPointerMove={(e) => {
          const c = st.current;
          if (c.held === null) return;
          c.p = Math.max(0, Math.min(OPEN, (c.held - along(e).x) / 0.95));
          wake();
        }}
        onPointerUp={drop}
        onPointerCancel={drop}
      />
      <p className={s.brand}>
        <b>Marusía</b> sardines, and that’s all
      </p>
      <div className={s.side}>
        <h3>It’s what it says in the tin.</h3>
        <ul>
          {ASKED.map((a, i) => (
            <li key={a.q}>
              <button type="button" data-ask={i} aria-expanded={pick === i && told} className={cx(pick === i && s.on)} style={{ "--a": LABELS[i].a, "--b": LABELS[i].b } as CSSProperties} onClick={() => ask(i)}>
                <i aria-hidden="true" />
                {a.q}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className={s.more} aria-live="polite">
        {now && told ? (
          <p key={pick}>
            <span className={s.sr}>{now.say} </span>
            {now.a}
          </p>
        ) : null}
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
