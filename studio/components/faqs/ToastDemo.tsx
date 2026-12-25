"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { family, fontReady, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { slice, TALL, toaster } from "./toast";
import s from "./toast.module.css";

/* ------------------------------------------------------------------ */
/* Q8. How done do you want it? The answer pops up burnt onto toast, and  */
/* the dial on the front says how much of it you get: light is the short   */
/* version, well done is the whole story. Most people only want light.     */
/* ------------------------------------------------------------------ */

const ASKED = [
  { q: "When do you stop serving?", a: ["AT ONE", "AT ONE, OR TWO ON A SUNDAY", "AT ONE, OR TWO ON A SUNDAY, BUT IF THE LIGHT’S ON, KNOCK"] },
  { q: "Will I have to queue?", a: ["A BIT", "NOT IF YOU COME BEFORE TEN", "NOT BEFORE TEN. AFTER THAT IT’S TWENTY MINUTES AND A FREE COFFEE"] },
  { q: "Anything without gluten?", a: ["YES", "YES, AND IT HAS ITS OWN TOASTER", "YES. OWN BREAD, OWN TOASTER, OWN KNIFE. ASK FOR ANA"] },
  { q: "Can we sit outside?", a: ["YES", "YES, IF THE CAT GETS DOWN", "SIX TABLES, NO BOOKING. THE CAT HAS THE ONE IN THE SUN"] },
];
const DONE = ["Light", "Golden", "Well done"];
const HOLD = [0.75, 1.05, 1.5];

type Bit = { x: number; y: number; vx: number; vy: number; r: number; t: number; c: string };

export function ToastDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pick, setPick] = useState(-1);
  const [done, setDone] = useState(0);
  const [told, setTold] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    /** Toaster: left, top and width. Then how wide the bread is. */
    x: 0,
    y: 0,
    u: 400,
    b: 300,
    font: "serif",
    body: null as null | HTMLCanvasElement,
    bread: null as null | HTMLCanvasElement,
    /** 0 down in the slot, 1 up. */
    up: { x: 0.24, v: 0 } as Spring,
    upTo: 0.24,
    tilt: { x: 0, v: 0 } as Spring,
    lever: { x: 0, v: 0 } as Spring,
    dial: { x: 0, v: 0 } as Spring,
    hop: { x: 0, v: 0 } as Spring,
    glow: 0,
    phase: "idle" as "idle" | "down" | "cook" | "up",
    left: 0,
    text: "",
    done: 0,
    t: 0,
    bits: [] as Bit[],
    smoke: [] as Bit[],
  });

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.w || !c.body || !c.bread) return;
    const { u, b } = c;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    const y = c.y + c.hop.x + (c.phase === "cook" ? Math.sin(c.t * 70) * 0.6 : 0);
    // Behind it.
    g.save();
    g.translate(c.x, y);
    g.drawImage(c.body, -0.15 * u, -0.06 * u, 1.3 * u, 0.72 * u);
    // Down the slot.
    g.fillStyle = "#1a0b06";
    g.beginPath();
    g.roundRect(0.135 * u, 0.031 * u, 0.73 * u, 0.03 * u, 0.015 * u);
    g.fill();
    if (c.glow > 0.01) {
      g.fillStyle = `rgba(255,120,30,${c.glow * 0.9})`;
      g.fill();
    }
    g.restore();
    const slot = y + 0.047 * u;
    const th = b * TALL;
    const cx0 = c.x + u * 0.5;
    const top = slot - c.up.x * th * 0.985;
    if (c.glow > 0.01) {
      const f = g.createRadialGradient(cx0, slot, 0, cx0, slot, u * 0.42);
      f.addColorStop(0, `rgba(255,150,40,${c.glow * 0.55})`);
      f.addColorStop(1, "rgba(255,150,40,0)");
      g.fillStyle = f;
      g.fillRect(cx0 - u * 0.45, slot - u * 0.45, u * 0.9, u * 0.45);
    }
    g.save();
    if (c.up.x < 1.06) {
      // Whatever's below the slot is in the toaster.
      g.beginPath();
      g.rect(0, -c.h, c.w, slot + c.h);
      g.clip();
    }
    g.translate(cx0, top + th);
    g.rotate(c.tilt.x);
    g.drawImage(c.bread, -b * 0.53, -th - b * 0.03, b * 1.06, b * (TALL + 0.06));
    if (c.glow > 0.01) {
      const f = g.createLinearGradient(0, 0, 0, -th * 0.6);
      f.addColorStop(0, `rgba(255,120,20,${c.glow * 0.5})`);
      f.addColorStop(1, "rgba(255,120,20,0)");
      g.fillStyle = f;
      g.globalCompositeOperation = "source-atop";
      g.fillRect(-b * 0.44, -th, b * 0.88, th);
      g.globalCompositeOperation = "source-over";
    }
    g.restore();
    // The front lip goes back over it.
    g.save();
    g.translate(c.x, y);
    const lip = g.createLinearGradient(0, 0.05 * u, 0, 0.075 * u);
    lip.addColorStop(0, "#8b9b9a");
    lip.addColorStop(0.4, "#ffffff");
    lip.addColorStop(1, "#dbe6e4");
    g.fillStyle = lip;
    g.beginPath();
    g.moveTo(0.125 * u, 0.047 * u);
    g.lineTo(0.875 * u, 0.047 * u);
    g.quadraticCurveTo(0.88 * u, 0.074 * u, 0.855 * u, 0.074 * u);
    g.lineTo(0.145 * u, 0.074 * u);
    g.quadraticCurveTo(0.12 * u, 0.074 * u, 0.125 * u, 0.047 * u);
    g.fill();
    // Lever, on the side.
    g.fillStyle = "#5c0b08";
    g.beginPath();
    g.roundRect(0.945 * u, 0.13 * u, 0.012 * u, 0.24 * u, 0.006 * u);
    g.fill();
    const ly = (0.15 + c.lever.x * 0.17) * u;
    const lg = g.createLinearGradient(0, ly - 0.03 * u, 0, ly + 0.03 * u);
    lg.addColorStop(0, "#fffaf0");
    lg.addColorStop(1, "#d9c6a4");
    g.fillStyle = lg;
    g.shadowColor = "rgba(60,0,0,.4)";
    g.shadowBlur = 8 * c.k;
    g.shadowOffsetY = 3 * c.k;
    g.beginPath();
    g.roundRect(0.93 * u, ly - 0.027 * u, 0.115 * u, 0.054 * u, 0.024 * u);
    g.fill();
    g.shadowColor = "transparent";
    // The dial.
    const dx = 0.5 * u;
    const dy = 0.275 * u;
    const r = 0.082 * u;
    const rim = g.createLinearGradient(0, dy - r, 0, dy + r);
    rim.addColorStop(0, "#fff");
    rim.addColorStop(0.5, "#93a5a4");
    rim.addColorStop(1, "#f4fbfa");
    g.fillStyle = rim;
    g.beginPath();
    g.arc(dx, dy, r * 1.16, 0, 7);
    g.fill();
    g.fillStyle = "#fff6e2";
    g.beginPath();
    g.arc(dx, dy, r, 0, 7);
    g.fill();
    ["#f0cf92", "#cf8d3c", "#4a2410"].forEach((col, i) => {
      const a = -Math.PI / 2 + (i - 1) * 0.95;
      g.strokeStyle = col;
      g.lineWidth = r * 0.24;
      g.beginPath();
      g.arc(dx, dy, r * 0.76, a - 0.4, a + 0.4);
      g.stroke();
    });
    g.save();
    g.translate(dx, dy);
    g.rotate((c.dial.x - 1) * 0.95);
    g.fillStyle = "#b8231a";
    g.beginPath();
    g.moveTo(-r * 0.17, r * 0.1);
    g.lineTo(0, -r * 0.82);
    g.lineTo(r * 0.17, r * 0.1);
    g.arc(0, r * 0.1, r * 0.17, 0, Math.PI);
    g.fill();
    g.restore();
    g.restore();
    for (const p of c.bits) {
      g.fillStyle = p.c;
      g.fillRect(p.x, p.y, p.r, p.r * 0.8);
    }
    for (const p of c.smoke) {
      const f = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      const a = Math.min(1, p.t) * 0.24;
      f.addColorStop(0, `rgba(90,96,92,${a})`);
      f.addColorStop(1, "rgba(90,96,92,0)");
      g.fillStyle = f;
      g.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }
  };

  const load = (d: number, text: string) => {
    const c = st.current;
    c.bread = slice(d, text, c.font, c.b * c.k);
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    c.t += dt;
    if (c.phase === "down") {
      c.upTo = 0.045;
      if (c.up.x < 0.07) {
        c.phase = "cook";
        c.left = HOLD[c.done];
        c.hop.v += c.u * 0.16;
      }
    } else if (c.phase === "cook") {
      c.left -= dt;
      if (c.done === 2 && c.left < 0.8 && Math.random() < dt * 16) c.smoke.push({ x: c.x + c.u * (0.25 + Math.random() * 0.5), y: c.y, vx: 0, vy: -c.u * 0.24, r: c.u * 0.03, t: 1.8, c: "" });
      if (c.left <= 0) {
        load(c.done, c.text);
        c.phase = "up";
        c.upTo = 1;
        c.up.v = 5.6;
        c.tilt.v = (Math.random() < 0.5 ? -1 : 1) * 1.1;
        c.hop.v -= c.u * 0.62;
        for (let i = 0; i < 26; i++) c.bits.push({ x: c.x + c.u * (0.15 + Math.random() * 0.7), y: c.y, vx: (Math.random() - 0.5) * c.u * 1.2, vy: -c.u * (0.5 + Math.random() * 1.6), r: c.u * (0.004 + Math.random() * 0.009), t: 1, c: ["#f0cf92", "#a8672b", "#4a2410"][Math.min(2, c.done + (i % 2))] });
        setTold(true);
      }
    }
    c.glow += ((c.phase === "cook" ? 1 : 0) - c.glow) * (1 - Math.exp(-dt * (c.phase === "cook" ? 5 : 9)));
    const going = c.phase === "down";
    spring(c.up, c.upTo, going ? 240 : 95, going ? 26 : 9.5, dt);
    spring(c.tilt, 0, 60, 6, dt);
    spring(c.hop, 0, 420, 20, dt);
    spring(c.lever, c.phase === "down" || c.phase === "cook" ? 1 : 0, 380, c.phase === "up" ? 17 : 30, dt);
    spring(c.dial, c.done, 260, 17, dt);
    c.bits = c.bits.filter((p) => {
      p.vy += c.u * 4.6 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      return p.y < c.h;
    });
    c.smoke = c.smoke.filter((p) => {
      p.t -= dt;
      p.y += p.vy * dt;
      p.x += Math.sin(p.t * 4 + p.r) * 14 * dt;
      p.r += c.u * 0.075 * dt;
      return p.t > 0;
    });
    draw();
    return c.phase === "down" || c.phase === "cook" || c.bits.length > 0 || c.smoke.length > 0 || c.glow > 0.01 || !settled(c.up, c.upTo) || !settled(c.tilt, 0) || !settled(c.dial, c.done) || !settled(c.lever, 0) || !settled(c.hop, 0, 0.1);
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const f = frameRef.current;
    if (!f) return;
    c.w = w;
    c.h = h;
    c.k = fit(canvasRef.current, w, h);
    const up = w < h;
    // Toast on top of toaster has to clear the top of the frame, with room to jump.
    c.u = up ? Math.min(w * 0.7, h * (h < 620 ? 0.34 : 0.36)) : Math.min(w * 0.415, h * 0.7);
    c.b = up ? Math.min(c.u * 0.8, h * (h < 620 ? 0.26 : 0.285)) : Math.min(c.u * 0.8, h * 0.56);
    c.x = up ? (w - c.u) / 2 : w * 0.71 - c.u / 2;
    const table = up ? h * (h < 620 ? 0.53 : 0.565) : h * 0.955;
    c.y = table - c.u * 0.59;
    f.style.setProperty("--table", `${table - c.u * 0.03}px`);
    c.font = family(f, "--fq-shrik");
    c.body = toaster(c.u * c.k);
    load(c.phase === "up" ? c.done : -1, c.phase === "up" ? c.text : "");
    draw();
    fontReady(f, "--fq-shrik").then(() => {
      if (!frameRef.current) return;
      if (c.phase === "up") load(c.done, c.text);
      draw();
    });
  });

  const make = (n: number, d: number) => {
    const c = st.current;
    setPick(n);
    setDone(d);
    setTold(false);
    c.done = d;
    c.text = n < 0 ? "" : ASKED[n].a[d];
    if (n < 0) {
      c.phase = "idle";
      c.upTo = 0.24;
      load(-1, "");
    } else if (still()) {
      load(d, c.text);
      c.phase = "up";
      c.upTo = 1;
      c.up = { x: 1, v: 0 };
      c.dial = { x: d, v: 0 };
      setTold(true);
      draw();
      return;
    } else {
      if (c.phase !== "up") load(-1, "");
      c.phase = "down";
    }
    wake();
  };
  useReset(playKey, () => make(-1, 0));
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(900);
    const press = async (sel: string, hold: number) => {
      await g.move(f.querySelector(sel), 750);
      await g.click();
      await g.wait(hold);
    };
    await press('[data-ask="0"]', 3400);
    await press('[data-done="2"]', 5600);
    await press('[data-ask="3"]', 5600);
    await press('[data-done="1"]', 4000);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.to)}>
      <canvas ref={canvasRef} aria-hidden="true" />
      <p className={s.brand}>
        <b>Bar Tostada</b> breakfast, mostly
      </p>
      <div className={s.side}>
        <h3>How done do you want it?</h3>
        <div className={s.dial} role="group" aria-label="How much of an answer">
          {DONE.map((d, i) => (
            <button key={d} type="button" data-done={i} aria-pressed={done === i} onClick={() => make(pick, i)}>
              {d}
              <small>{["Just tell me", "A bit more", "The whole story"][i]}</small>
            </button>
          ))}
        </div>
        <ul>
          {ASKED.map((a, i) => (
            <li key={a.q}>
              <button type="button" data-ask={i} aria-expanded={pick === i && told} className={cx(pick === i && s.on)} onClick={() => make(i, done)}>
                {a.q}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <p className={s.sr} aria-live="polite">
        {told && pick >= 0 ? `${ASKED[pick].a[done][0]}${ASKED[pick].a[done].slice(1).toLowerCase()}.` : ""}
      </p>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
