"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { seeded } from "../transitions/motion";
import { dprFor, still, useFrameSize, useLoop, useReset } from "../navs/showpiece";
import { capsule, fill, shake, type Ball } from "./capsules";
import s from "./capsule.module.css";

/* ------------------------------------------------------------------ */
/* T15. The capsule machine. Turn the handle, a capsule rattles out, and */
/* inside is somebody's review with what they ordered. You read every     */
/* word because you won it, and you leave knowing what to have.          */
/* ------------------------------------------------------------------ */

const SLIPS = [
  { name: "Martín", had: "Fig and black pepper", colour: "#7b2d8e", said: "I asked for one scoop. He looked disappointed in me, so I had three." },
  { name: "Petra", had: "Lemon", colour: "#ffd23b", said: "It was raining and there was still a queue. I joined it to find out why." },
  { name: "Hugo", had: "Pistachio", colour: "#8fae3c", said: "It isn’t green enough. It took me a week to trust it. Now I don’t trust the green ones." },
  { name: "Ana", had: "Salted caramel", colour: "#e8862e", said: "We drive forty minutes for this. My husband says thirty." },
  { name: "Omar", had: "Strawberry", colour: "#f0344f", said: "They let me try nine. I had the first one." },
  { name: "Luz", had: "Burnt milk, two scoops", colour: "#b9683a", said: "I’m eighty-four. I’ll have what I like." },
  { name: "Teo", had: "Mint", colour: "#2fb59a", said: "I came in to ask for directions. I’ve been in most days since." },
];
const R = 17.5;
const MANY = 23;
const DARK = "#3a1248";
type Loose = { x: number; y: number; vx: number; vy: number; a: number; c: number; r: number; open: number; gone: number };

export function CapsuleDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [slip, setSlip] = useState(-1);
  const [goes, setGoes] = useState(0);
  const [asked, setAsked] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    u: 1,
    cx: 0,
    cy: 0,
    floor: 0,
    spot: 0,
    balls: [] as Ball[],
    turn: 0,
    spin: 0,
    /** What's left of a turn it's making by itself. */
    owed: 0,
    wound: 0,
    drag: null as null | { a: number; moved: number },
    out: null as Loose | null,
    old: [] as Loose[],
    calm: 0,
    next: 0,
    rnd: seeded(5),
  });

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.w) return;
    const { u, k } = c;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    g.fillStyle = "#f58bb4";
    g.fillRect(0, c.floor - 9 * u, c.w, c.h);

    g.setTransform(k * u, 0, 0, k * u, c.cx * k, c.cy * k);
    const slab = (x: number, y: number, w: number, h: number, r: number, f: string | CanvasGradient) => {
      g.fillStyle = f;
      g.beginPath();
      g.roundRect(x, y, w, h, r);
      g.fill();
    };
    // Its shadow on the floor.
    g.fillStyle = "rgb(140 20 80 / 0.28)";
    g.beginPath();
    g.ellipse(14, 279, 132, 9, 0, 0, 7);
    g.fill();

    // The globe, and everyone in it.
    g.fillStyle = "#ffd9e6";
    g.beginPath();
    g.arc(0, 0, 101, 0, 7);
    g.fill();
    g.save();
    g.beginPath();
    g.arc(0, 0, 99, 0, 7);
    g.clip();
    for (const b of c.balls) capsule(g, b.x, b.y, R, b.a, SLIPS[b.c].colour);
    const deep = g.createRadialGradient(-28, -34, 30, 0, 0, 101);
    deep.addColorStop(0, "rgb(255 255 255 / 0)");
    deep.addColorStop(0.8, "rgb(120 20 90 / 0.05)");
    deep.addColorStop(1, "rgb(90 10 80 / 0.32)");
    g.fillStyle = deep;
    g.fillRect(-102, -102, 204, 204);
    g.restore();
    g.strokeStyle = "rgb(255 255 255 / 0.85)";
    g.lineCap = "round";
    g.lineWidth = 6;
    g.beginPath();
    g.arc(0, 0, 85, 3.55, 4.35);
    g.stroke();
    g.beginPath();
    g.arc(0, 0, 85, 4.52, 4.6);
    g.stroke();
    g.lineWidth = 2.5;
    g.strokeStyle = "rgb(255 255 255 / 0.6)";
    g.beginPath();
    g.arc(0, 0, 91, 0.35, 1.05);
    g.stroke();

    // Lid, collar, body.
    const blue = g.createLinearGradient(-100, 0, 100, 0);
    blue.addColorStop(0, "#2a4be0");
    blue.addColorStop(0.18, "#5c7bff");
    blue.addColorStop(0.4, "#2f51ea");
    blue.addColorStop(1, "#1b2fa6");
    slab(-44, -112, 88, 22, 9, blue);
    g.fillStyle = blue;
    g.beginPath();
    g.arc(0, -119, 13, 0, 7);
    g.fill();
    g.beginPath();
    g.moveTo(-80, 98);
    g.lineTo(80, 98);
    g.quadraticCurveTo(84, 98, 85, 104);
    g.lineTo(101, 258);
    g.lineTo(-101, 258);
    g.lineTo(-85, 104);
    g.quadraticCurveTo(-84, 98, -80, 98);
    g.fill();
    slab(-88, 80, 176, 22, 8, "#1b2fa6");
    slab(-88, 80, 176, 15, 7, blue);
    slab(-114, 254, 228, 24, 9, "#1b2fa6");
    slab(-114, 254, 228, 16, 8, blue);

    // Where they come out.
    slab(-37, 203, 74, 52, 12, "#f7f0ff");
    slab(-30, 210, 60, 45, 8, DARK);
    g.save();
    g.beginPath();
    g.roundRect(-30, 210, 60, 45, 8);
    g.clip();
    const o = c.out;
    if (o && o.vy === -1) capsule(g, 0, 236 - (1 - o.open) * 48, R, o.a, SLIPS[o.c].colour);
    g.restore();

    // The handle.
    const steel = g.createLinearGradient(-36, -36, 36, 36);
    ["#ffffff", "#c9cde0", "#f4f5fb", "#9a9fbb"].forEach((v, i) => steel.addColorStop(i / 3, v));
    g.save();
    g.translate(0, 153);
    g.fillStyle = "rgb(10 15 80 / 0.4)";
    g.beginPath();
    g.arc(3, 5, 38, 0, 7);
    g.fill();
    g.fillStyle = steel;
    g.beginPath();
    g.arc(0, 0, 38, 0, 7);
    g.fill();
    g.strokeStyle = "rgb(60 60 110 / 0.35)";
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(0, 0, 31, 0, 7);
    g.stroke();
    // A little arrow to say which way.
    g.strokeStyle = "#5a5f86";
    g.lineWidth = 2.6;
    g.beginPath();
    g.arc(0, 0, 25.5, -0.95, 0.05);
    g.stroke();
    g.beginPath();
    g.moveTo(21, -4);
    g.lineTo(25.6, 2.5);
    g.lineTo(30.5, -3.6);
    g.stroke();
    g.rotate(c.turn);
    g.fillStyle = "rgb(60 10 60 / 0.3)";
    g.beginPath();
    g.roundRect(-30, -6, 63, 19, 9);
    g.fill();
    slab(-32, -9.5, 64, 19, 9.5, "#f0344f");
    slab(-27, -7, 54, 5, 2.5, "rgb(255 255 255 / 0.38)");
    g.fillStyle = steel;
    g.beginPath();
    g.arc(0, 0, 5, 0, 7);
    g.fill();
    g.restore();

    // The one that got out, and the ones before it.
    g.setTransform(k, 0, 0, k, 0, 0);
    for (const q of [...c.old, ...(o && o.vy !== -1 ? [o] : [])]) {
      const e = q.open;
      const col = SLIPS[q.c].colour;
      g.fillStyle = `rgb(140 20 80 / ${0.28 * Math.max(0, 1 - (c.floor - q.r - q.y) / (90 * u))})`;
      g.beginPath();
      g.ellipse(q.x + q.r * 0.1 - e * q.r * 0.2, c.floor + 1, q.r * (0.95 + e * 1.3), q.r * 0.17, 0, 0, 7);
      g.fill();
      if (e <= 0) capsule(g, q.x, q.y, q.r, q.a, col);
      else {
        // The cup sits, the lid goes over backwards and rocks.
        const hop = Math.sin(Math.min(1, e * 1.25) * Math.PI) * q.r * 2.5;
        const over = Math.min(1, e * 1.25);
        capsule(g, q.x - q.r * 0.8 * e, q.y, q.r, (1 - Math.min(1, e * 3)) * q.a, col, "cup");
        capsule(g, q.x + q.r * 1.5 * over, q.y - hop, q.r, over * Math.PI + Math.sin(e * 16) * 0.22 * (1 - e), col, "lid");
      }
    }
  };

  const drop = () => {
    const c = st.current;
    if (c.out && !c.out.gone && c.out.open < 1) return;
    if (c.out) {
      c.out.gone = 0.001;
      c.old.push(c.out);
    }
    // Whoever's nearest the bottom in the colour that's due.
    const due = c.next % SLIPS.length;
    c.next++;
    let at = -1;
    c.balls.forEach((b, i) => {
      if (b.c === due && (at < 0 || b.y > c.balls[at].y)) at = i;
    });
    if (at >= 0) c.balls.splice(at, 1);
    c.out = { x: c.cx, y: c.cy + 236 * c.u, vx: 0, vy: -1, a: 0.6, c: due, r: R * c.u, open: 0, gone: 0 };
    // The machine tops itself up from the lid.
    c.balls.push({ x: c.rnd() * 20 - 10, y: -78, px: 0, py: -80, a: c.rnd() * 6, w: 0, c: due });
    setSlip(-1);
    setGoes((v) => v + 1);
    setAsked(false);
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    if (c.owed > 0) {
      const v = Math.min(c.owed, dt * (3.4 + 3.6 * Math.sin((1 - c.owed / 6.2832) * Math.PI)));
      c.owed -= v;
      c.turn += v;
      c.wound += v;
      c.spin = v / dt;
    } else if (!c.drag) {
      // Let go of halfway round and it falls back to level.
      const rest = Math.round(c.turn / Math.PI) * Math.PI;
      c.turn += (rest - c.turn) * (1 - Math.exp(-dt * 9));
      c.spin *= Math.exp(-dt * 9);
    }
    if (c.wound > 6) {
      c.wound = 0;
      drop();
    }
    const still_ = shake(c.balls, R, dt, Math.abs(c.spin) > 0.4 ? Math.max(-1, Math.min(1, c.spin / 5)) : 0, c.rnd);
    c.calm = still_ < 14 && Math.abs(c.spin) < 0.1 ? c.calm + dt : 0;

    const o = c.out;
    if (o) {
      if (o.vy === -1) {
        // Down the chute.
        o.open += dt * 3.2;
        o.a += dt * 5;
        if (o.open >= 1) {
          o.open = 0;
          o.vy = 0;
          o.vx = (c.spot - c.cx) * 1.15;
        }
      } else if (!o.open) {
        o.vy += 2300 * c.u * dt;
        o.y += o.vy * dt;
        if (o.y > c.floor - o.r) {
          o.y = c.floor - o.r;
          o.vy = Math.abs(o.vy) > 120 ? -o.vy * 0.5 : 0;
        }
        o.vx += ((c.spot - o.x) * 26 - o.vx * 6.4) * dt;
        o.x += o.vx * dt;
        o.a += (o.vx / o.r) * dt;
        if (!o.vy && Math.abs(c.spot - o.x) < 2 && Math.abs(o.vx) < 14) {
          o.open = 0.001;
          setSlip(o.c);
        }
      } else o.open = Math.min(1, o.open + dt * 1.5);
    }
    for (const q of c.old) {
      q.gone += dt;
      q.x += dt * c.w * q.gone * 1.4;
    }
    c.old = c.old.filter((q) => q.x < c.w + 200);
    draw();
    return c.calm < 0.4 || c.owed > 0 || !!c.drag || !!c.old.length || (!!o && o.open < 1);
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const cv = canvasRef.current;
    if (!cv) return;
    c.w = w;
    c.h = h;
    c.k = dprFor(w, h);
    cv.width = Math.round(w * c.k);
    cv.height = Math.round(h * c.k);
    const up = w < h;
    c.floor = h * (up ? 0.94 : 0.93);
    c.u = up ? Math.min((h * (h < 680 ? 0.52 : 0.55)) / 414, (w * 0.62) / 228) : (h * 0.86) / 414;
    c.cx = up ? Math.max(w * 0.36, 118 * c.u + 8) : Math.max(w * 0.235, 130 * c.u);
    c.cy = c.floor - 278 * c.u;
    c.spot = up ? Math.min(w * 0.82, w - R * c.u * 2.7) : c.cx + Math.max(w * 0.19, 175 * c.u);
    frameRef.current?.style.setProperty("--kx", `${c.cx}px`);
    frameRef.current?.style.setProperty("--ky", `${c.cy + 153 * c.u}px`);
    frameRef.current?.style.setProperty("--kr", `${Math.max(76, 84 * c.u)}px`);
    if (!c.balls.length) {
      c.balls = fill(MANY, R, SLIPS.length);
      for (let i = 0; i < 220; i++) shake(c.balls, R, 1 / 60, 0, c.rnd);
    }
    if (c.out && c.out.vy !== -1) {
      c.out.r = R * c.u;
      c.out.x = c.spot;
      c.out.y = c.floor - c.out.r;
    }
    draw();
    wake();
  });

  const go = () => {
    const c = st.current;
    if (c.owed > 0 || (c.out && !c.out.open) || (c.out && c.out.vy === -1)) return;
    if (still()) {
      drop();
      const o = st.current.out;
      if (o) {
        Object.assign(o, { vy: 0, x: c.spot, y: c.floor - o.r, open: 1 });
        c.old = [];
        setSlip(o.c);
      }
      draw();
      return;
    }
    c.wound = 0;
    c.owed = Math.PI * 2;
    wake();
  };

  useReset(playKey, () => {
    const c = st.current;
    Object.assign(c, { out: null, old: [], next: 0, owed: 0, wound: 0, turn: 0 });
    setSlip(-1);
    setGoes(0);
    setAsked(false);
    wake();
  });

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    const knob = f.querySelector("[data-knob]");
    await g.wait(900);
    for (const hold of [6200, 5600, 400]) {
      await g.move(knob, 800);
      await g.click();
      await g.wait(hold);
    }
  });

  const angle = (e: React.PointerEvent) => {
    const c = st.current;
    const p = localPoint(frameRef.current!, e.clientX, e.clientY);
    return Math.atan2(p.y - (c.cy + 153 * c.u), p.x - c.cx);
  };
  const w = slip >= 0 ? SLIPS[slip] : null;

  return (
    <div ref={frameRef} className={cx(t.frame, s.cp)}>
      <canvas ref={canvasRef} aria-hidden="true" />
      <p className={s.brand}>
        <b>Bola Bola</b> ice cream
      </p>
      <div className={cx(s.intro, goes > 0 && s.away)} aria-hidden={goes > 0}>
        <h3>Can’t choose? Ask the machine.</h3>
        <p>There’s a review in every capsule, and what they had.</p>
      </div>
      <div className={s.hold} aria-live="polite">
        {w && (
          <div key={goes} className={s.slip} style={{ "--c": w.colour } as React.CSSProperties}>
            <blockquote>{w.said}</blockquote>
            <p className={s.had}>
              <i />
              <span>
                {w.name} had <b>{w.had.toLowerCase()}</b>
              </span>
            </p>
            <button type="button" onClick={() => setAsked(true)}>
              {asked ? "Demo only" : "I’ll have that"}
            </button>
          </div>
        )}
      </div>
      <button
        type="button"
        data-knob
        className={s.knob}
        aria-label={goes ? "Turn the handle for another review" : "Turn the handle for a review"}
        onClick={(e) => {
          // A proper turn has already done it.
          if (e.detail && st.current.drag === null && st.current.wound < 0) return;
          go();
        }}
        onPointerDown={(e) => {
          const c = st.current;
          if (!e.isTrusted || c.owed > 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          c.drag = { a: angle(e), moved: 0 };
          c.wound = 0;
        }}
        onPointerMove={(e) => {
          const c = st.current;
          if (!c.drag || c.owed > 0) return;
          const a = angle(e);
          let d = a - c.drag.a;
          d -= Math.round(d / (Math.PI * 2)) * Math.PI * 2;
          c.drag.a = a;
          // It only winds the one way.
          d = Math.max(0, d);
          c.drag.moved += d;
          c.turn += d;
          c.spin = d * 40;
          if (!(c.out && (!c.out.open || c.out.vy === -1))) c.wound += d;
          wake();
        }}
        onPointerUp={() => {
          const c = st.current;
          if (!c.drag) return;
          const far = c.drag.moved;
          c.drag = null;
          c.spin = 0;
          // Turned by hand: don't let the click that follows count as well.
          c.wound = far > 0.35 ? -1 : 0;
          wake();
        }}
        onPointerCancel={() => {
          st.current.drag = null;
          wake();
        }}
      />
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
