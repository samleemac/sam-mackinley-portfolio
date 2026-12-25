"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit, sheet } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { family, fontReady, still, useFrameSize, useLoop, useReset } from "../navs/showpiece";
import { longGrass, mower, shortGrass } from "./lawn";
import s from "./mow.module.css";

/* ------------------------------------------------------------------ */
/* Q11. Straight answers, in stripes. Most FAQs could do with a cut. Pick  */
/* a question and he mows the lawn, up and down, and leaves the answer     */
/* standing. Or take the wheel: drag him about and find it yourself.       */
/* ------------------------------------------------------------------ */

const ASKED = [
  { q: "How often will you come?", say: ["EVERY", "OTHER", "WEEK"], a: "Every week in May, when you can hear it growing. Not at all in January." },
  { q: "What if it’s raining?", say: ["WE", "WAIT"], a: "Wet grass tears and the wheels leave ruts. We come on the first dry day after, for the same money." },
  { q: "Do I have to be in?", say: ["LEAVE", "THE GATE"], a: "Off the latch is fine. We shut it after us, and you’ll know we’ve been by the stripes." },
  { q: "Is there a contract?", say: ["NOPE"], a: "Stop whenever you like. A text the night before is plenty." },
  { q: "Do you take the cuttings?", say: ["ALL", "OF IT"], a: "It goes on our heap. Ask in spring and we’ll bring some back as compost." },
];

type Bit = { x: number; y: number; vx: number; vy: number; z: number; vz: number; a: number; c: string };

export function MowDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pick, setPick] = useState(-1);
  const [told, setTold] = useState(false);
  const st = useRef({
    /** The lawn, which is all the canvas covers. */
    x: 0,
    y: 0,
    w: 0,
    h: 0,
    k: 1,
    rows: 5,
    M: 120,
    font: "sans-serif",
    long: null as null | HTMLCanvasElement,
    short: null as null | HTMLCanvasElement,
    live: null as null | HTMLCanvasElement,
    n: -1,
    /** Growing back, 0 to 1, before the next cut. */
    grow: 1,
    mode: "park" as "park" | "grow" | "in" | "mow" | "turn" | "out" | "gone" | "held",
    row: 0,
    way: 1,
    px: 0,
    py: 0,
    vx: 0,
    vy: 0,
    a: 0,
    wheel: 0,
    turn: 0,
    to: null as null | { x: number; y: number },
    wait: 0,
    bits: [] as Bit[],
    done: false,
  });

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.live || !c.long) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(c.live, 0, 0);
    if (c.mode === "grow") {
      g.globalAlpha = c.grow;
      g.drawImage(c.long, 0, 0);
      g.globalAlpha = 1;
    }
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    if (c.mode !== "gone") {
      g.save();
      g.translate(c.px, c.py);
      g.rotate(c.a);
      g.scale(c.M, c.M);
      mower(g, c.wheel);
      g.restore();
    }
    for (const p of c.bits) {
      g.save();
      g.translate(p.x, p.y - p.z);
      g.rotate(p.a);
      g.fillStyle = p.c;
      g.fillRect(-3.4, -0.9, 6.8, 1.8);
      g.restore();
    }
    // The shade of the wall along its edges.
    const e = g.createLinearGradient(0, 0, 0, c.h * 0.06);
    e.addColorStop(0, "rgba(10,40,10,.3)");
    e.addColorStop(1, "rgba(10,40,10,0)");
    g.fillStyle = e;
    g.fillRect(0, 0, c.w, c.h * 0.06);
  };

  /** Take the cut version through a stretch of lawn. */
  const cutBand = (x0: number, x1: number, row: number) => {
    const c = st.current;
    const g = c.live?.getContext("2d");
    if (!g || !c.short) return;
    const rh = c.h / c.rows;
    const X = Math.max(0, Math.floor((Math.min(x0, x1) - c.M * 0.36) * c.k));
    const R = Math.min(c.live!.width, Math.ceil((Math.max(x0, x1) + c.M * 0.36) * c.k));
    const Y = Math.floor(row * rh * c.k);
    const B = Math.min(c.live!.height, Math.ceil((row + 1) * rh * c.k));
    if (R > X && B > Y) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(c.short, X, Y, R - X, B - Y, X, Y, R - X, B - Y);
    }
  };
  const cutSpot = (x: number, y: number) => {
    const c = st.current;
    const g = c.live?.getContext("2d");
    if (!g || !c.short) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.save();
    g.beginPath();
    g.arc(x * c.k, y * c.k, c.M * 0.48 * c.k, 0, 7);
    g.clip();
    g.drawImage(c.short, 0, 0);
    g.restore();
  };
  const spray = (n: number) => {
    const c = st.current;
    for (let i = 0; i < n; i++) {
      const s = Math.sin(c.a) || 0;
      const q = Math.cos(c.a);
      c.bits.push({ x: c.px - s * c.M * 0.45, y: c.py + q * c.M * 0.45, vx: -s * c.M * (1 + Math.random() * 2) + (Math.random() - 0.5) * c.M - c.vx * 0.1, vy: q * c.M * (0.6 + Math.random() * 1.6), z: 4, vz: 120 + Math.random() * 190, a: Math.random() * 6, c: ["#8ed04a", "#4c9c35", "#c9ea7a"][(Math.random() * 3) | 0] });
    }
  };

  const regrow = (n: number) => {
    const c = st.current;
    c.live = sheet(c.w, c.h, c.k).c;
    c.live.getContext("2d")!.setTransform(1, 0, 0, 1, 0, 0);
    c.live.getContext("2d")!.drawImage(c.long!, 0, 0);
    if (n >= 0) c.short = shortGrass(c.w, c.h, c.k, c.rows, ASKED[n].say, c.font);
  };
  const rowY = (r: number) => (st.current.h / st.current.rows) * (r + 0.5);
  const park = () => {
    const c = st.current;
    c.mode = "park";
    c.px = c.M * 0.78;
    c.py = rowY(0) + c.M * 0.06;
    c.a = 0.12;
    c.wheel = 0;
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.live) return false;
    const lo = c.M * 0.3;
    const hi = c.w - c.M * 0.3;
    if (c.mode === "grow") {
      c.grow = Math.min(1, c.grow + dt / 0.42);
      if (c.grow >= 1) {
        regrow(c.n);
        c.mode = c.to ? "held" : "in";
        if (!c.to && (c.px > c.w || c.px < 0 || c.py < 0)) {
          c.px = -c.M;
          c.py = rowY(0);
          c.a = 0;
        }
      }
    } else if (c.mode === "in") {
      // To the top corner, wherever he was.
      const dx = lo - c.px;
      const dy = rowY(0) - c.py;
      const d = Math.hypot(dx, dy);
      const go = Math.min(d, c.w * 2.4 * dt);
      if (d > 1) {
        c.px += (dx / d) * go;
        c.py += (dy / d) * go;
      }
      const want = d > c.M * 0.2 && dx < 0 ? Math.atan2(dy, dx) : 0;
      c.a += Math.atan2(Math.sin(want - c.a), Math.cos(want - c.a)) * (1 - Math.exp(-dt * 16));
      if (d <= 1.5) {
        c.row = 0;
        c.way = 1;
        c.mode = "mow";
      }
    } else if (c.mode === "mow") {
      const v = ((c.w * c.rows) / 2.5) * c.way;
      c.vx = v;
      const was = c.px;
      c.px = Math.max(lo, Math.min(hi, c.px + v * dt));
      const want = c.way > 0 ? 0 : Math.PI;
      c.a += Math.atan2(Math.sin(want - c.a), Math.cos(want - c.a)) * (1 - Math.exp(-dt * 26));
      c.py = rowY(c.row) + Math.sin(c.px * 0.05) * 0.8;
      c.wheel *= 0.8;
      cutBand(was, c.px, c.row);
      if (Math.random() < dt * 90) spray(2);
      if ((c.way > 0 && c.px >= hi) || (c.way < 0 && c.px <= lo)) {
        cutBand(c.way > 0 ? c.w : 0, c.px, c.row);
        if (c.row === c.rows - 1) {
          c.mode = "out";
          c.done = true;
          setTold(true);
        } else {
          c.mode = "turn";
          c.turn = 0;
        }
      }
    } else if (c.mode === "turn") {
      c.turn = Math.min(1, c.turn + dt / 0.17);
      const e = c.turn * c.turn * (3 - 2 * c.turn);
      c.py = rowY(c.row) + (c.h / c.rows) * e;
      c.a = (c.way > 0 ? 0 : Math.PI) + c.way * Math.PI * e;
      c.wheel = c.way * Math.sin(e * Math.PI);
      if (c.turn >= 1) {
        c.row++;
        c.way *= -1;
        c.mode = "mow";
      }
    } else if (c.mode === "out") {
      c.px += c.w * 1.1 * dt;
      if (c.px > c.w + c.M) c.mode = "gone";
    } else if (c.mode === "held") {
      if (c.to) {
        const dx = c.to.x - c.px;
        const dy = c.to.y - c.py;
        const d = Math.hypot(dx, dy);
        const sp = Math.min(d * 9, c.w * 1.8);
        if (d > 3) {
          const nx = c.px + (dx / d) * sp * dt;
          const ny = c.py + (dy / d) * sp * dt;
          const steps = Math.ceil((sp * dt) / (c.M * 0.2)) || 1;
          for (let i = 1; i <= steps; i++) cutSpot(c.px + ((nx - c.px) * i) / steps, c.py + ((ny - c.py) * i) / steps);
          c.px = nx;
          c.py = ny;
          const turn = Math.atan2(Math.sin(Math.atan2(dy, dx) - c.a), Math.cos(Math.atan2(dy, dx) - c.a));
          c.a += turn * (1 - Math.exp(-dt * 12));
          c.wheel = Math.max(-1, Math.min(1, turn));
          c.vx = (dx / d) * sp;
          if (sp > c.M && Math.random() < dt * 70) spray(2);
        }
      } else {
        // You've put it down, so he'll finish off.
        c.wait -= dt;
        if (c.wait < 0) c.mode = "in";
      }
    }
    c.bits = c.bits.filter((p) => {
      p.vz -= 900 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.a += dt * 9;
      return p.z > 0;
    });
    draw();
    return (c.mode !== "park" && c.mode !== "gone") || c.bits.length > 0;
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const f = frameRef.current;
    const cv = canvasRef.current;
    if (!f || !cv) return;
    const up = w < h;
    const small = up && h < 660;
    c.x = up ? 14 : w * 0.38;
    c.y = up ? (small ? 58 : 112) : 0;
    c.w = Math.round(up ? w - 28 : w - c.x);
    c.h = Math.round(up ? h * (small ? 0.35 : w > 600 ? 0.52 : 0.4) : h);
    c.rows = up || h < 430 ? 3 : 5;
    c.M = (c.h / c.rows) * 1.02;
    c.k = fit(cv, c.w, c.h, 2.2e6);
    Object.assign(cv.style, { left: `${c.x}px`, top: `${c.y}px`, width: `${c.w}px`, height: `${c.h}px` });
    f.style.setProperty("--lawn", `${c.y + c.h}px`);
    c.font = family(f, "--fq-dela");
    c.long = longGrass(c.w, c.h, c.k);
    c.bits = [];
    const show = () => {
      regrow(c.n);
      if (c.n >= 0) {
        for (let r = 0; r < c.rows; r++) cutBand(0, c.w, r);
        c.mode = "gone";
        c.done = true;
        setTold(true);
      } else park();
      draw();
    };
    show();
    fontReady(f, "--fq-dela").then(() => {
      if (frameRef.current && c.n >= 0 && (c.mode === "gone" || c.mode === "out")) show();
    });
  });

  const ask = (n: number, held?: { x: number; y: number }) => {
    const c = st.current;
    if (!c.long) return;
    c.n = n;
    c.done = false;
    c.to = held ?? null;
    setPick(n);
    setTold(false);
    if (n < 0) {
      c.bits = [];
      regrow(-1);
      park();
      draw();
      return;
    }
    if (still()) {
      regrow(n);
      for (let r = 0; r < c.rows; r++) cutBand(0, c.w, r);
      c.mode = "gone";
      c.done = true;
      setTold(true);
      draw();
      return;
    }
    c.grow = c.mode === "park" ? 1 : 0;
    c.mode = "grow";
    wake();
  };
  useReset(playKey, () => ask(-1));
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(1200);
    for (const [n, hold] of [[1, 5200], [2, 5400], [0, 5400]]) {
      await g.move(f.querySelector(`[data-ask="${n}"]`), 800);
      await g.click();
      await g.wait(hold);
    }
  });

  const local = (e: React.PointerEvent) => {
    const c = st.current;
    const p = localPoint(frameRef.current!, e.clientX, e.clientY);
    return { x: Math.max(0, Math.min(c.w, p.x - c.x)), y: Math.max(0, Math.min(c.h, p.y - c.y)) };
  };
  const drop = () => {
    const c = st.current;
    if (!c.to) return;
    c.to = null;
    c.wait = 0.7;
    wake();
  };
  const now = pick >= 0 ? ASKED[pick] : null;
  return (
    <div ref={frameRef} className={cx(t.frame, s.mo)}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        onPointerDown={(e) => {
          const c = st.current;
          if (still()) return ask((c.n + 1) % ASKED.length);
          if (e.nativeEvent.isTrusted) e.currentTarget.setPointerCapture(e.pointerId);
          const p = local(e);
          // Halfway through one, you take over. Otherwise it's the next question, and all yours.
          if (c.n < 0 || c.done) return ask((c.n + 1) % ASKED.length, p);
          c.to = p;
          if (c.mode !== "grow") c.mode = "held";
          wake();
        }}
        onPointerMove={(e) => {
          if (!st.current.to) return;
          st.current.to = local(e);
          wake();
        }}
        onPointerUp={drop}
        onPointerCancel={drop}
      />
      <p className={s.brand}>
        <b>Al Ras</b> gardens, cut short
      </p>
      <div className={s.side}>
        <h3>Straight answers, in stripes.</h3>
        <ul>
          {ASKED.map((a, i) => (
            <li key={a.q}>
              <button type="button" data-ask={i} aria-expanded={pick === i && told} className={cx(pick === i && s.on)} onClick={() => ask(i)}>
                {a.q}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className={s.more} aria-live="polite">
        {now && told ? (
          <p key={pick}>
            <span className={s.sr}>{now.say.join(" ").toLowerCase()}. </span>
            {now.a}
          </p>
        ) : null}
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
