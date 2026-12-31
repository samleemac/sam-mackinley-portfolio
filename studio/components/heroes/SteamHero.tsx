"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { scatter, still, useFrameSize, useLoop, useReset } from "../navs/showpiece";
import s from "./steam.module.css";

/* Glass. One frosted panel over a soft photo, and a reason for the frost:    */
/* set the water hotter and the glass steams up, with drops running down it.  */

const MIN = 34;
const MAX = 42;
const POOLS = [
  { to: 36, name: "The low pool", say: "Stay as long as you like. People do.", slots: ["17:30", "18:00", "19:30"] },
  { to: 39, name: "The middle pool", say: "Forty minutes, then you’re soup.", slots: ["18:30", "19:00", "20:30"] },
  { to: 42, name: "The top pool", say: "Ten minutes. The river’s right there.", slots: ["18:15", "19:15", "21:00"] },
];
const DROPS = Array.from({ length: 16 }, (_, i) => {
  const r = (k: number) => scatter(i, k);
  const to = (v: number) => Math.round(v * 10) / 10;
  return { x: to(4 + r(1) * 92), y: to(r(2) * 62), w: to(5 + r(3) * 7), d: to(r(4) * 9), s: to(6 + r(5) * 7), from: 37.5 + r(6) * 4 };
});

type Puff = { x: number; y: number; r: number; v: number; a: number; o: number };

export function SteamHero({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const bookRef = useRef<HTMLButtonElement>(null);
  const [temp, setTemp] = useState(37);
  const [slot, setSlot] = useState(1);
  const [booked, setBooked] = useState(false);
  const heat = useRef(37);
  const drag = useRef(false);
  const puffs = useRef<Puff[]>([]);
  const sprite = useRef<HTMLCanvasElement | null>(null);

  const pool = POOLS.find((p) => temp <= p.to) ?? POOLS[2];
  const k = (temp - MIN) / (MAX - MIN);
  const change = (v: number) => {
    setTemp(Math.min(MAX, Math.max(MIN, Math.round(v))));
    setBooked(false);
  };

  const draw = (dt: number) => {
    const cv = cvRef.current;
    const g = cv?.getContext("2d");
    if (!cv || !g) return;
    if (!sprite.current) {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const x = c.getContext("2d");
      if (!x) return;
      const grad = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      grad.addColorStop(0, "rgb(240 246 245 / .5)");
      grad.addColorStop(0.5, "rgb(236 243 243 / .18)");
      grad.addColorStop(1, "rgb(236 243 243 / 0)");
      x.fillStyle = grad;
      x.fillRect(0, 0, 128, 128);
      sprite.current = c;
    }
    const W = cv.width;
    const H = cv.height;
    heat.current += ((temp - MIN) / (MAX - MIN) - heat.current) * Math.min(1, dt * 1.6);
    const h = heat.current;
    g.clearRect(0, 0, W, H);
    for (const p of puffs.current) {
      p.a += (dt * p.v) / 0.62;
      if (p.a > 1) p.a -= 1;
      const y = p.y - p.a * 0.42;
      const r = p.r * (0.6 + p.a * 1.5) * W;
      g.globalAlpha = Math.sin(p.a * Math.PI) * p.o * (0.1 + h * 0.95);
      g.drawImage(sprite.current, (p.x + Math.sin(p.a * 3 + p.o * 20) * 0.03) * W - r, y * H - r * 0.7, r * 2, r * 1.4);
    }
  };

  const wake = useLoop(frameRef, (dt) => {
    draw(dt);
    return !still();
  });
  useEffect(() => wake(), [temp, wake]);

  useFrameSize(frameRef, (w, h) => {
    const cv = cvRef.current;
    if (!cv) return;
    // Steam has no edges, so a third of the pixels is plenty.
    cv.width = Math.round(w / 3);
    cv.height = Math.round(h / 3);
    if (!puffs.current.length)
      puffs.current = Array.from({ length: 34 }, (_, i) => {
        const r = (n: number) => scatter(i + 40, n);
        return { x: 0.2 + r(1) * 0.7, y: 0.62 + r(2) * 0.3, r: 0.07 + r(3) * 0.12, v: 0.05 + r(4) * 0.07, a: r(5), o: 0.35 + r(6) * 0.65 };
      });
    wake();
  });

  const at = (e: { clientX: number; clientY: number }) => {
    const el = trackRef.current;
    if (el) change(MIN + (localPoint(el, e.clientX, e.clientY).x / el.offsetWidth) * (MAX - MIN));
  };

  useReset(playKey, () => {
    setTemp(35);
    setSlot(1);
    setBooked(false);
  });

  const knob = useRef<HTMLSpanElement>(null);
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const frame = frameRef.current;
    const track = trackRef.current;
    if (!frame || !track) return;
    const spot = (v: number): [number, number] => {
      const b = frame.getBoundingClientRect();
      const r = track.getBoundingClientRect();
      return [(r.left - b.left + r.width * v) / b.width, (r.top - b.top + r.height / 2) / b.height];
    };
    await g.wait(900);
    await g.move(knob.current, 900);
    g.down();
    await g.move(spot(0.5), 1100);
    await g.wait(500);
    await g.move(spot(1), 1500);
    await g.wait(2200);
    await g.move(spot(0.62), 1000);
    g.up();
    await g.wait(700);
    await g.move(slotRefs.current[2], 700);
    await g.click();
    await g.wait(400);
    await g.move(bookRef.current, 500);
    await g.click();
    await g.wait(1800);
  });

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.st, full && s.full)}
      style={{ "--k": k } as React.CSSProperties}
      onPointerMove={(e) => drag.current && at(e)}
      onPointerUp={() => (drag.current = false)}
      onPointerCancel={() => (drag.current = false)}
      onPointerLeave={() => (drag.current = false)}
    >
      <picture className={s.photo}>
        <source media="(max-width: 700px)" srcSet="/studio/media/tb-pool-s.webp" />
        <img src="/studio/media/tb-pool.webp" alt="Three stone pools steaming beside a river in a wooded valley at first light" />
      </picture>
      <canvas ref={cvRef} className={s.steam} aria-hidden="true" />

      <header className={s.top}>
        <b>Termas do Bico</b>
        <span>Three pools by the river</span>
      </header>

      <div className={s.say}>
        <h3>
          Get in. <br />
          Stay in.
        </h3>
        <p>Hot water comes out of the hill here. All we did was put some stones round it.</p>
      </div>

      <section className={s.glass} aria-label="Book a dip">
        <div className={s.drops} aria-hidden="true">
          {DROPS.map((d, i) => (
            <i
              key={i}
              className={cx(temp >= d.from && s.run)}
              style={{ left: `${d.x}%`, top: `${d.y}%`, width: d.w, animationDuration: `${d.s}s`, animationDelay: `${-d.d}s` }}
            />
          ))}
        </div>
        <p className={s.temp} aria-hidden="true">
          {temp}
          <sup>°</sup>
        </p>
        <div className={s.name} aria-live="polite">
          <b>{pool.name}</b>
          <p>{pool.say}</p>
        </div>
        <div
          ref={trackRef}
          className={s.track}
          role="slider"
          tabIndex={0}
          aria-label="How hot do you like it?"
          aria-valuemin={MIN}
          aria-valuemax={MAX}
          aria-valuenow={temp}
          aria-valuetext={`${temp} degrees, ${pool.name}`}
          onPointerDown={(e) => {
            drag.current = true;
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // The replay's pointer isn't a real one, so there's nothing to capture.
            }
            at(e);
          }}
          onKeyDown={(e) => {
            const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
            if (by) change(temp + by);
            else if (e.key === "Home") change(MIN);
            else if (e.key === "End") change(MAX);
            else return;
            e.preventDefault();
          }}
        >
          <i />
          <span ref={knob} />
        </div>
        <div className={s.slots} role="group" aria-label="Free tonight">
          {pool.slots.map((x, i) => (
            <button
              key={x}
              ref={(el) => {
                slotRefs.current[i] = el;
              }}
              type="button"
              aria-pressed={slot === i}
              onClick={() => {
                setSlot(i);
                setBooked(false);
              }}
            >
              {x}
            </button>
          ))}
        </div>
        <button ref={bookRef} type="button" className={s.book} onClick={() => setBooked(true)}>
          {booked ? `${pool.slots[slot]} is yours. Bring a towel` : `Book ${pool.slots[slot]} tonight, €14`}
        </button>
      </section>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
