"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { clamp, scrollToEased } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { dprFor, mix, settled, smooth, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { useScrollWatch } from "./stage";
import s from "./knot.module.css";

/* ------------------------------------------------------------------ */
/* H8. Pull the end. Paperwork feels like a knot, so here's the knot,    */
/* with the dreaded words caught up in it. Scroll and the loose end      */
/* comes out: the tangle rolls and shrinks, and each word drops free as   */
/* a step on a straight line, in the only order that works.              */
/* ------------------------------------------------------------------ */

const STEPS = [
  { word: "NIE", when: "Week 1", text: "Your number. Everybody else asks for it first, so we get it first.", brief: "Everyone asks for it, so it’s first.", you: "Bring your passport" },
  { word: "Padrón", when: "Week 2", text: "Tells the town hall where you live. The slip they give you opens the rest.", brief: "Where you live. It opens the rest.", you: "Bring the house contract" },
  { word: "Social security", when: "Week 3", text: "A second number, for work and for the doctor. This one we do from our desk.", brief: "We do this one from our desk.", you: "Nothing to do" },
  { word: "Health card", when: "Week 4", text: "Ten minutes at the health centre. By now they’ve run out of things to ask for.", brief: "Ten minutes at the health centre.", you: "Turn up, say hello" },
  { word: "Autónomo", when: "Week 5", text: "Working for yourself? Tax office and social security on the same morning.", brief: "Both offices, the same morning.", you: "One signature" },
];
const N = STEPS.length;
const TURNS = 8;
const TAU = Math.PI * 2;
/** The scroll that does the pulling. The rest is for standing back. */
const FROM = 0.05;
const TO = 0.86;

/** The tangle, as a line wandering round the inside of a ball. */
const ball = (v: number) => {
  const a = v * TAU * TURNS;
  return {
    x: Math.sin(a + 0.3) * (0.66 + 0.3 * Math.sin(a * 0.31)) + 0.27 * Math.sin(a * 2.3 + 1),
    y: Math.cos(a * 1.13 + 1.1) * (0.66 + 0.3 * Math.cos(a * 0.27 + 0.5)) + 0.27 * Math.cos(a * 1.9),
    z: Math.sin(a * 1.41 + 2),
  };
};

type Dot = { x: number; y: number; z: number; s: number };

export function KnotDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tags = useRef<Array<HTMLLIElement | null>>([]);
  const stopScroll = useRef<() => void>(() => {});
  const [free, setFree] = useState(0);
  const [booked, setBooked] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    p: 0,
    at: 0,
    speed: 0,
    // The line hums when it's tugged; each tag swings on its hole.
    q: { x: 0, v: 0 } as Spring,
    tags: STEPS.map(() => ({ open: { x: 0, v: 0 } as Spring, swing: { x: 0, v: 0 } as Spring, x: 0, y: 0 })),
    free: 0,
  });

  /** Everything about where things are for a given amount of pulling. */
  const plan = (u: number) => {
    const c = st.current;
    const tall = c.w < c.h;
    const L = tall ? c.h : c.w;
    const R0 = tall ? Math.min(c.w * 0.4, c.h * 0.23) : Math.min(c.h * 0.385, c.w * 0.24);
    const R = R0 * Math.pow(Math.max(0, 1 - u), 0.46);
    const mid = mix(tall ? 0.735 : 0.685, 1.09, smooth(0.1, 1.05, u));
    const E = mid * L - R * 1.28;
    const first = tall ? 0.198 : 0.115;
    const gap = tall ? 0.143 : 0.193;
    const end = tall ? 0.135 : -0.08;
    const start = tall ? 0.03 : 0.09;
    const out = (start + (1.09 - end - start) * u) * L;
    // How much had been pulled out when each step came free.
    const freed = STEPS.map((_, i) => (1.09 - end - (1.09 - (first + gap * i))) * L);
    return { tall, L, R, mid: mid * L, E, out, freed, cross: tall ? Math.max(26, c.w * 0.07) : c.h * (c.h < 680 ? 0.415 : 0.455), heart: tall ? c.w * 0.53 : c.h * 0.51, start: start * L, whole: (1.09 - end - start) * L };
  };

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.w) return;
    const u = c.at;
    const m = plan(u);
    const th = m.tall ? Math.max(9, c.w * 0.03) : Math.max(11, Math.min(c.h * 0.024, c.w * 0.0155));
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    const turn = u * 5.2;
    const [cs, sn] = [Math.cos(turn), Math.sin(turn)];
    const [ct, stt] = [Math.cos(turn * 0.6 + 0.4), Math.sin(turn * 0.6 + 0.4)];
    const place = (v: number) => {
      const b = ball(v);
      const x1 = b.x * ct + b.z * stt * 0.55;
      const z1 = b.z * ct - b.x * stt;
      const x = (x1 * cs - b.y * sn) * m.R;
      const y = (x1 * sn + b.y * cs) * m.R;
      return m.tall ? { x: m.heart + x, y: m.mid + y, z: z1 } : { x: m.mid + x, y: m.heart + y, z: z1 };
    };
    const line = (d: number): { x: number; y: number } => {
      const hum = c.q.x * Math.sin(Math.PI * clamp(d / Math.max(1, m.out)));
      return m.tall ? { x: m.cross + hum, y: m.E - d } : { x: m.E - d, y: m.cross + hum };
    };

    // Lay the whole thing out: straight, then the bit going in, then the tangle.
    const dots: Dot[] = [];
    let len = 0;
    const add = (x: number, y: number, z: number) => {
      const l = dots[dots.length - 1];
      if (l) len += Math.hypot(x - l.x, y - l.y);
      dots.push({ x, y, z, s: len });
    };
    const reach = Math.min(m.out, (m.tall ? m.E : m.E) + 40);
    const n = Math.max(2, Math.ceil(reach / (th * 0.62)));
    for (let i = 0; i <= n; i++) {
      const p = line(reach * (1 - i / n));
      add(p.x, p.y, 3);
    }
    if (m.R > 3) {
      const a = line(0);
      const b = place(u);
      const b2 = place(Math.min(1, u + 0.002));
      const d = Math.hypot(b.x - a.x, b.y - a.y) * 1.25;
      const bl = Math.hypot(b2.x - b.x, b2.y - b.y) || 1;
      const t1 = m.tall ? { x: 0, y: d } : { x: d, y: 0 };
      const t2 = { x: ((b2.x - b.x) / bl) * d, y: ((b2.y - b.y) / bl) * d };
      const q = Math.max(4, Math.ceil(d / (th * 0.62)));
      for (let i = 1; i <= q; i++) {
        const v = i / q;
        const [h1, h2, h3, h4] = [2 * v ** 3 - 3 * v * v + 1, v ** 3 - 2 * v * v + v, -2 * v ** 3 + 3 * v * v, v ** 3 - v * v];
        add(a.x * h1 + t1.x * h2 + b.x * h3 + t2.x * h4, a.y * h1 + t1.y * h2 + b.y * h3 + t2.y * h4, mix(2, b.z, v));
      }
      const bits = Math.round(Math.max(60, (m.R * TURNS * 7.4) / (th * 0.62)));
      const from = Math.ceil(u * bits);
      for (let i = from; i <= bits; i++) {
        const p = place(i / bits);
        add(p.x, p.y, p.z);
      }
      // What it all sits on.
      const sh = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      sh.addColorStop(0, "rgba(130, 24, 66, .34)");
      sh.addColorStop(1, "rgba(130, 24, 66, 0)");
      g.save();
      g.translate((m.tall ? m.heart : m.mid) + m.R * 0.12, (m.tall ? m.mid : m.heart) + m.R * 0.34);
      g.scale(m.R * 1.5, m.R * 1.25);
      g.fillStyle = sh;
      g.beginPath();
      g.arc(0, 0, 1, 0, 7);
      g.fill();
      g.restore();
    }

    // The straight part's own shadow.
    g.strokeStyle = "rgba(130, 24, 66, .2)";
    g.lineWidth = th * 0.9;
    g.lineCap = "round";
    g.beginPath();
    for (let i = 0; i <= n; i++) g[i ? "lineTo" : "moveTo"](dots[i].x + th * 0.35, dots[i].y + th * 1.05);
    g.stroke();

    // A frayed end.
    const tip = dots[0];
    const nx = dots[1];
    const back = Math.atan2(tip.y - nx.y, tip.x - nx.x);
    g.lineWidth = Math.max(1.2, th * 0.13);
    for (let i = -4; i <= 4; i++) {
      g.strokeStyle = i % 2 ? "#1c2459" : "#fff8f0";
      const a = back + i * 0.13;
      const l = th * (1.5 + ((i * 37) % 5) * 0.12);
      g.beginPath();
      g.moveTo(tip.x - Math.sin(back) * i * th * 0.09, tip.y + Math.cos(back) * i * th * 0.09);
      g.quadraticCurveTo(tip.x + Math.cos(back) * l * 0.6 - Math.sin(back) * i * th * 0.12, tip.y + Math.sin(back) * l * 0.6 + Math.cos(back) * i * th * 0.12, tip.x + Math.cos(a) * l, tip.y + Math.sin(a) * l);
      g.stroke();
    }

    // Twine, one stripe's length at a time, furthest away first, so it goes over and under itself.
    const pieces: { a: Dot; b: Dot; c: Dot }[] = [];
    for (let i = 0; i < dots.length - 1; i += 2) pieces.push({ a: dots[i], b: dots[i + 1], c: dots[Math.min(dots.length - 1, i + 2)] });
    pieces.sort((p, q) => p.b.z - q.b.z);
    g.lineCap = "butt";
    g.lineJoin = "round";
    for (const { a, b, c: e } of pieces) {
      const d = Math.hypot(e.x - a.x, e.y - a.y) || 1;
      const tx = (e.x - a.x) / d;
      const ty = (e.y - a.y) / d;
      const deep = b.z > 1.5 ? 0 : clamp((1 - b.z) / 2);
      const w = th * (1 - deep * 0.16);
      const run = (off: number, width: number, colour: string) => {
        g.strokeStyle = colour;
        g.lineWidth = width;
        g.beginPath();
        g.moveTo(a.x - tx - ty * off, a.y - ty + tx * off);
        g.lineTo(b.x - ty * off, b.y + tx * off);
        g.lineTo(e.x + tx - ty * off, e.y + ty + tx * off);
        g.stroke();
      };
      run(0, w * 1.3, deep ? "rgba(116, 18, 60, .5)" : "rgba(116, 18, 60, .3)");
      run(0, w, "#fff8f0");
      g.fillStyle = "#1c2459";
      g.beginPath();
      for (const [along, across] of [[-0.42, -0.5], [0.06, -0.5], [0.42, 0.5], [-0.06, 0.5]]) g.lineTo(b.x + tx * w * along - ty * w * across, b.y + ty * w * along + tx * w * across);
      g.fill();
      // Rounder than it is: dark along the bottom, light along the top.
      const under = tx > 0 || (tx === 0 && ty < 0) ? 1 : -1;
      run(under * w * 0.36, w * 0.28, "rgba(60, 10, 50, .24)");
      run(-under * w * 0.27, w * 0.14, "rgba(255, 255, 255, .42)");
      if (deep) run(0, w, `rgba(150, 40, 84, ${(deep * 0.42).toFixed(3)})`);
    }

    // The words: caught in the tangle, then hanging off the line.
    c.tags.forEach((tag, i) => {
      const el = tags.current[i];
      if (!el) return;
      const d = m.out - m.freed[i];
      const v = clamp((m.freed[i] - m.start) / m.whole);
      let at: { x: number; y: number };
      if (d >= 0) at = line(d);
      else {
        const p = place(Math.max(v, u));
        const near = clamp(1 + d / (m.L * 0.05));
        const e = line(0);
        at = { x: mix(p.x, e.x, near), y: mix(p.y, e.y, near) };
      }
      tag.x = at.x;
      tag.y = at.y;
      const open = tag.open.x;
      const size = mix(m.tall ? 0.74 : 0.66, 1, clamp(open, 0, 1.15));
      // On a phone a slip near the edge is nudged in, so its word can be read.
      if (m.tall) at = { x: Math.min(at.x, mix(c.w * 0.56, at.x, clamp(open))), y: at.y };
      el.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px) rotate(${(tag.swing.x + (1 - clamp(open)) * ((i % 2 ? 1 : -1) * (9 + i * 3))).toFixed(2)}deg) scale(${size.toFixed(3)})`;
      el.style.setProperty("--open", clamp(open).toFixed(3));
    });
  };

  const settle = () => {
    const c = st.current;
    c.at = clamp((c.p - FROM) / (TO - FROM));
    const m = plan(c.at);
    c.q = { x: 0, v: 0 };
    let n = 0;
    c.tags.forEach((tag, i) => {
      const on = m.out >= m.freed[i];
      if (on) n++;
      tag.open = { x: on ? 1 : 0, v: 0 };
      tag.swing = { x: 0, v: 0 };
    });
    c.free = n;
    draw();
    return n;
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    const to = clamp((c.p - FROM) / (TO - FROM));
    const was = c.at;
    c.at += (to - c.at) * (1 - Math.exp(-dt * 11));
    if (Math.abs(to - c.at) < 0.0002) c.at = to;
    const v = (c.at - was) / Math.max(dt, 0.004);
    c.q.v += (v - c.speed) * 42;
    c.speed = v;
    spring(c.q, 0, 900, 9, dt);
    c.q.x = clamp(c.q.x, -26, 26);
    const m = plan(c.at);
    let n = 0;
    let busy = c.at !== to || Math.abs(c.q.x) > 0.1 || Math.abs(c.q.v) > 3;
    c.tags.forEach((tag, i) => {
      const on = m.out >= m.freed[i];
      if (on) n++;
      const before = tag.open.x;
      spring(tag.open, on ? 1 : 0, 170, 16, dt);
      // Dropping free gives it a kick, and so does being dragged along.
      if (on && before < 0.05 && tag.open.x >= 0.05) tag.swing.v -= 120;
      tag.swing.v += v * (m.tall ? 3 : 9);
      spring(tag.swing, 0, 90, 4.2, dt);
      tag.swing.x = clamp(tag.swing.x, -16, 16);
      if (!settled(tag.open, on ? 1 : 0) || !settled(tag.swing, 0, 0.03)) busy = true;
    });
    if (n !== c.free) {
      c.free = n;
      setFree(n);
    }
    draw();
    return busy;
  });

  useScrollWatch(scRef, (p) => {
    st.current.p = p;
    if (still()) setFree(settle());
    else wake();
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    c.w = w;
    c.h = h;
    c.k = dprFor(w, h, 2.2e6);
    const cv = canvasRef.current;
    if (cv) {
      cv.width = Math.round(w * c.k);
      cv.height = Math.round(h * c.k);
    }
    setFree(settle());
  });

  useReset(playKey, () => {
    stopScroll.current();
    setBooked(false);
    if (scRef.current) scRef.current.scrollTop = 0;
    st.current.p = 0;
    setFree(settle());
  });
  useEffect(() => () => stopScroll.current(), []);

  /** Where to scroll to so that step i has just come free. */
  const upTo = (i: number) => {
    if (i >= N) return 1;
    const m = plan(0);
    return FROM + clamp((m.freed[i] - m.start) / m.whole + 0.075) * (TO - FROM);
  };
  const to = (v: number, ms: number) => {
    const sc = scRef.current;
    if (!sc) return;
    stopScroll.current();
    stopScroll.current = scrollToEased(sc, (sc.scrollHeight - sc.clientHeight) * v, ms);
  };
  const pull = () => (free >= N ? to(1, 900) : to(upTo(free), 1100));

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1300);
    const go = async (v: number, ms: number) => {
      to(v, ms);
      await g.wait(ms + 60);
    };
    await go(upTo(0), 1300);
    await g.wait(1100);
    await go(upTo(1), 1200);
    await g.wait(900);
    await go(upTo(3), 2300);
    await g.wait(700);
    await go(1, 2300);
    await g.wait(700);
    await g.move(frameRef.current?.querySelector("[data-go]") ?? null, 900);
    await g.click();
    await g.wait(1500);
  });

  const all = free >= N;

  return (
    <div ref={frameRef} className={cx(t.frame, s.kn)}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <div className={s.track}>
          <div className={s.stage}>
            <canvas ref={canvasRef} aria-hidden="true" />
            <header className={s.head}>
              <p>
                <b>Nudo</b> Paperwork for people moving to Spain
              </p>
              <h3>
                <span className={cx(all && s.gone)}>You bring the knot.</span>
                <span className={cx(!all && s.wait)}>It was only a line.</span>
              </h3>
            </header>
            <ol className={s.tags}>
              {STEPS.map((x, i) => (
                <li
                  key={x.word}
                  ref={(el) => {
                    tags.current[i] = el;
                  }}
                  className={s.tag}
                >
                  <b>
                    <i>{i + 1}</i>
                    {x.word}
                  </b>
                  <div>
                    <p>
                      <span>{x.text}</span>
                      <span aria-hidden="true">{x.brief}</span>
                    </p>
                    <small>
                      <span>{x.when}</span>
                      {x.you}
                    </small>
                  </div>
                </li>
              ))}
            </ol>
            <footer className={s.foot}>
              <button type="button" data-go onClick={() => (all ? setBooked(true) : pull())}>
                {booked ? "Marta will ring at ten" : all ? "Bring us yours" : free ? "Pull a bit more" : "Pull the end"}
              </button>
              <p aria-live="polite">{booked ? "Have your passport nearby. That’s the whole of your homework." : all ? "Five weeks, one person on the phone, €340 for the lot." : free ? `${free} of ${N} out. ${N - free} to go.` : "Or scroll. It gives if you’re patient."}</p>
            </footer>
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
