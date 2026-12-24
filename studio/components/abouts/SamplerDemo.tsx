"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit, sheet } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { clamp, scrollToEased } from "../transitions/motion";
import { family, fontReady, mix, settled, smooth, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { useScrollWatch } from "../howitworks/stage";
import { aida, CELL, H, inkOf, MID, plan, SPOTS, stitches, W, type Stitch } from "./sampler";
import s from "./sampler.module.css";

/* ------------------------------------------------------------------ */
/* A5. The bit I unpicked. An about page for one person, sewn by the     */
/* person it's about. Scrolling is what moves the needle, so scrolling    */
/* back unpicks it, and in the middle there's somebody she's already       */
/* unpicked herself. You can still see the holes.                        */
/* ------------------------------------------------------------------ */

const LIFE = [
  { age: 7, head: "Given a needle to keep me quiet", text: "By my grandmother, on the back step. It didn’t work. I can sew and talk." },
  { age: 16, head: "The shirt factory", text: "Four hundred collars a day. I could do you a collar in my sleep, and there were mornings I did." },
  { age: 24, head: "My own wedding dress", text: "Finished in the car outside the church. My cousin drove round the block twice." },
  { age: 31, head: "A business partner", text: "He had a hat and a head for figures. He was going to do the books." },
  { age: 40, head: "My name over a door", text: "Zips on Mondays, because that’s when people find out. Ready by Wednesday." },
  { age: 58, head: "Your trousers", text: "Bring them in. I’ll pin them up while you tell me all about it." },
];
/** What she says about him now. */
const SINCE = "So I’ve unpicked him. You can still see the holes if you look. I leave them in.";
const N = LIFE.length;
/** Each age gets an equal go of the scroll, and there's a bit left to stand back in. */
const SHARE = 1 / (N + 0.9);

export function SamplerDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stopScroll = useRef<() => void>(() => {});
  const [step, setStep] = useState(0);
  const [gone, setGone] = useState(false);
  const [asked, setAsked] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    p: 0,
    step: 0,
    gone: false,
    list: [] as Stitch[],
    /** Where in the list each age starts, has been sewn, starts coming out, and has finished. */
    marks: [] as number[][],
    done: 0,
    n: 0,
    work: null as CanvasRenderingContext2D | null,
    dot: null as ReturnType<typeof stitches> | null,
    weave: null as CanvasPattern | null,
    x: { x: 0, v: 0 } as Spring,
    y: { x: 0, v: 0 } as Spring,
    z: { x: 0, v: 0 } as Spring,
    age: { x: 0, v: 0 } as Spring,
    mx: { x: 0, v: 0 } as Spring,
    my: { x: 0, v: 0 } as Spring,
    beat: 0,
    font: "serif",
  });

  /** Put stitches in, or take them out, until there are n. */
  const sewTo = (n: number) => {
    const c = st.current;
    const g = c.work;
    if (!g || !c.dot) return;
    const put = (q: Stitch, i: number) => {
      const d = c.dot![q.c][(q.x * 7 + q.y * 3 + i) % 4];
      g.drawImage(d, q.x * CELL - 2, q.y * CELL - 2);
    };
    const rub = (q: Stitch, holes: boolean) => {
      const [x, y] = [q.x * CELL, q.y * CELL];
      g.clearRect(x, y, CELL, CELL);
      if (!holes) return;
      // The cloth's a shade brighter where the light never got to it.
      g.fillStyle = "rgb(120 150 235 / 0.2)";
      g.fillRect(x, y, CELL, CELL);
      g.save();
      g.beginPath();
      g.rect(x, y, CELL, CELL);
      g.clip();
      g.fillStyle = "#04081f";
      for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        g.beginPath();
        g.arc(x + a * CELL, y + b * CELL, 3.5, 0, 7);
        g.fill();
      }
      g.restore();
    };
    while (c.done < n) {
      const q = c.list[c.done];
      if (q.out) rub(q, true);
      else put(q, c.done);
      c.done++;
    }
    while (c.done > n) {
      c.done--;
      const q = c.list[c.done];
      if (q.out) {
        rub(q, false);
        put(q, c.done);
      } else rub(q, false);
    }
  };

  /** How many should be in by now, and where to look. */
  const want = () => {
    const c = st.current;
    const f = c.p / SHARE;
    const i = Math.min(N, Math.floor(f));
    const l = f - i;
    if (!c.marks.length) return { n: 0, i: 0 };
    if (i >= N) return { n: Math.round(mix(c.marks[N][0], c.list.length, smooth(0.12, 0.8, l / 0.9))), i };
    const [a, b, d] = c.marks[i];
    const sewn = d > b ? smooth(0.04, 0.5, l) : smooth(0.05, 0.74, l);
    const n = mix(a, b, sewn) + (d - b) * smooth(0.6, 0.92, l);
    return { n: Math.round(n), i };
  };
  const view = (i: number) => {
    const c = st.current;
    const up = c.w < c.h;
    // The cloth's share of the frame: to the right of the tape, or above it.
    const a = up ? { x: 0, y: 0, w: c.w, h: c.h * 0.58 } : { x: c.w * 0.385, y: 0, w: c.w * 0.615, h: c.h };
    const [cw, ch] = i >= N ? [W + 5, H + 5] : [41, 37];
    const at = i >= N ? { x: W / 2, y: H / 2 } : { x: SPOTS[i].x + MID.x, y: SPOTS[i].y + MID.y };
    return { z: Math.min(a.w / cw, a.h / ch), x: at.x, y: at.y, a };
  };

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.work || !c.w) return;
    const { a } = view(0);
    const up = c.w < c.h;
    const z = c.z.x;
    const ox = a.x + a.w / 2 - c.x.x * z;
    const oy = a.y + a.h / 2 - c.y.x * z;
    const q = z / CELL;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    g.save();
    g.beginPath();
    g.rect(a.x, a.y, a.w, a.h);
    g.clip();
    g.save();
    g.translate(ox, oy);
    g.scale(q, q);
    if (c.weave) {
      g.fillStyle = c.weave;
      g.fillRect((a.x - ox) / q, (a.y - oy) / q, a.w / q, a.h / q);
    }
    g.imageSmoothingQuality = "high";
    g.drawImage(c.work.canvas, 0, 0);
    g.restore();
    // Lamp at her elbow.
    const lamp = g.createRadialGradient(a.x + a.w * 0.46, a.y + a.h * 0.42, 0, a.x + a.w * 0.5, a.y + a.h * 0.5, Math.hypot(a.w, a.h) * 0.62);
    lamp.addColorStop(0, "rgb(255 236 190 / 0.13)");
    lamp.addColorStop(0.5, "rgb(20 26 70 / 0)");
    lamp.addColorStop(1, "rgb(2 5 24 / 0.6)");
    g.fillStyle = lamp;
    g.fillRect(a.x, a.y, a.w, a.h);

    // The needle, and what's on it.
    const last = c.list[Math.max(0, Math.min(c.list.length, c.done) - 1)];
    if (last && c.done < c.list.length) {
      const big = Math.max(z, 6.4);
      const lift = Math.abs(Math.sin(c.beat)) * big * 0.9;
      const tx = ox + (last.x + 0.5) * z;
      const ty = oy + (last.y + 0.5) * z;
      const [nx, ny] = [tx + lift * 0.45, ty - lift];
      const len = big * 7.2;
      const an = -0.92;
      const [ex, ey] = [nx + Math.cos(an) * len, ny + Math.sin(an) * len];
      const ink = inkOf(last.c);
      const rope = (dx: number, dy: number, col: string, w: number) => {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(tx + dx * 0.2, ty + dy * 0.2);
        g.bezierCurveTo(tx - big * 5 + dx, ty + big * 3.4 + dy, c.mx.x + dx, c.my.x + dy, ex + dx * 0.6, ey + dy * 0.6);
        g.stroke();
      };
      rope(big * 0.4, big * 0.8, "rgb(0 2 16 / 0.4)", big * 0.36);
      rope(0, 0, ink === "#0d1430" ? "#34406f" : ink, big * 0.33);
      rope(-big * 0.05, -big * 0.05, "rgb(255 255 255 / 0.32)", big * 0.09);
      const steel = (dx: number, dy: number, ghost: boolean) => {
        g.save();
        g.translate(nx + dx, ny + dy);
        g.rotate(an);
        const f = g.createLinearGradient(0, -big * 0.24, 0, big * 0.24);
        f.addColorStop(0, "#ffffff");
        f.addColorStop(0.45, "#cfd8e4");
        f.addColorStop(1, "#6d7a90");
        g.fillStyle = ghost ? "rgb(0 2 16 / 0.42)" : f;
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(len * 0.35, -big * 0.24, len * 0.98, -big * 0.23);
        g.quadraticCurveTo(len * 1.05, 0, len * 0.98, big * 0.23);
        g.quadraticCurveTo(len * 0.35, big * 0.24, 0, 0);
        g.fill();
        if (!ghost) {
          g.fillStyle = "#0b1233";
          g.beginPath();
          g.ellipse(len * 0.92, 0, big * 0.4, big * 0.09, 0, 0, 7);
          g.fill();
        }
        g.restore();
      };
      steel(big * 0.7 + lift * 0.4, big * 0.9 + lift * 0.8, true);
      steel(0, 0, false);
    }
    g.restore();

    // Her age, off the tape measure.
    const wide = up ? Math.max(30, c.h * 0.044) : Math.max(38, c.w * 0.036);
    const run = up ? c.w : c.h;
    const per = Math.max(23, run * 0.05);
    g.save();
    if (up) g.translate(0, a.h);
    else {
      g.translate(a.x, 0);
      g.rotate(Math.PI / 2);
    }
    // Along is x, across is y, whichever way up the frame is.
    const top = 0;
    g.shadowColor = "rgb(0 0 20 / 0.5)";
    g.shadowBlur = 14 * c.k;
    g.fillStyle = "#ffd23c";
    g.fillRect(-20, top, run + 40, wide);
    g.shadowColor = "transparent";
    g.fillStyle = "rgb(255 255 255 / 0.3)";
    g.fillRect(-20, top, run + 40, wide * 0.12);
    g.fillStyle = "#3a2200";
    const now = c.age.x;
    const here = run / 2;
    g.font = `700 ${wide * 0.46}px ${c.font}`;
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    for (let y = Math.max(0, Math.floor(now - here / per) - 1); y < now + (run - here) / per + 1; y++) {
      const x = here + (y - now) * per;
      g.fillRect(x - 0.9, top, 1.8, wide * 0.36);
      for (let j = 1; j < 5; j++) g.fillRect(x + (per * j) / 5 - 0.5, top, 1, wide * 0.19);
      g.fillText(String(y), x, top + wide * 0.82);
    }
    // A pin in the year she's on.
    g.fillStyle = "#c6cedb";
    g.fillRect(here - 1.2, top - wide * 0.1, 2.4, wide * 1.1);
    const head = g.createRadialGradient(here - 3, top - 3, 1, here, top, wide * 0.2);
    head.addColorStop(0, "#ff9aa6");
    head.addColorStop(0.5, "#e8213a");
    head.addColorStop(1, "#97091c");
    g.fillStyle = head;
    g.beginPath();
    g.arc(here, top, wide * 0.19, 0, 7);
    g.fill();
    g.restore();
  };

  const aims = () => {
    const c = st.current;
    const w = want();
    const v = view(w.i);
    const l = c.p / SHARE - w.i;
    const from = w.i ? LIFE[w.i - 1].age : 0;
    const age = w.i >= N ? LIFE[N - 1].age : mix(from, LIFE[w.i].age, smooth(0, 0.35, l));
    if (w.i !== c.step) {
      c.step = w.i;
      setStep(w.i);
      setAsked(false);
    }
    const gone = w.i === 3 && c.n > c.marks[3][1] + 20;
    if (gone !== c.gone) {
      c.gone = gone;
      setGone(gone);
    }
    return { ...v, n: w.n, age };
  };
  const settle = () => {
    const c = st.current;
    if (!c.w || !c.work) return;
    const v = aims();
    sewTo(v.n);
    c.n = v.n;
    aims();
    c.x = { x: v.x, v: 0 };
    c.y = { x: v.y, v: 0 };
    c.z = { x: v.z, v: 0 };
    c.age = { x: v.age, v: 0 };
    c.beat = 0.5;
    c.mx = { x: v.a.x + v.a.w * 0.8, v: 0 };
    c.my = { x: v.a.y + v.a.h * 0.55, v: 0 };
    draw();
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w || !c.work) return false;
    const v = aims();
    const was = c.n;
    // She's quick, but she isn't that quick.
    c.n += (v.n - c.n) * (1 - Math.exp(-dt * 7));
    if (Math.abs(v.n - c.n) < 0.6) c.n = v.n;
    sewTo(Math.round(c.n));
    const moved = Math.abs(c.n - was);
    if (moved > 0.02) c.beat += dt * 15;
    else c.beat += (Math.round((c.beat - 0.5) / Math.PI) * Math.PI + 0.5 - c.beat) * (1 - Math.exp(-dt * 8));
    spring(c.x, v.x, 26, 10, dt);
    spring(c.y, v.y, 26, 10, dt);
    spring(c.z, v.z, 26, 10, dt);
    spring(c.age, v.age, 60, 15, dt);
    const last = c.list[Math.max(0, c.done - 1)];
    const tx = v.a.x + v.a.w / 2 + ((last?.x ?? 0) - c.x.x) * c.z.x + c.z.x * 9;
    const ty = v.a.y + v.a.h / 2 + ((last?.y ?? 0) - c.y.x) * c.z.x + c.z.x * 3;
    spring(c.mx, tx, 40, 6, dt);
    spring(c.my, ty, 40, 6, dt);
    draw();
    return moved > 0.01 || !settled(c.x, v.x, 0.02) || !settled(c.z, v.z, 0.01) || !settled(c.age, v.age, 0.02) || !settled(c.mx, tx, 0.4) || !settled(c.my, ty, 0.4);
  });

  useEffect(() => {
    const c = st.current;
    const { parts, gone, edge } = plan();
    c.list = [];
    c.marks = parts.map((q, i) => {
      const a = c.list.length;
      c.list.push(...q);
      const b = c.list.length;
      if (i === 3) c.list.push(...gone);
      return [a, b, c.list.length];
    });
    c.marks.push([c.list.length, 0, 0]);
    c.list.push(...edge);
    c.dot = stitches();
    c.work = sheet(W * CELL, H * CELL).g;
    c.done = 0;
    c.weave = c.work.createPattern(aida(), "repeat");
    const f = frameRef.current;
    if (f) {
      c.font = family(f, "--ab-podkova");
      fontReady(f, "--ab-podkova", "700").then(() => draw());
    }
    settle();
    wake();
    // Built once: everything it calls reads the ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useScrollWatch(scRef, (p) => {
    st.current.p = p;
    if (still()) settle();
    else wake();
  });
  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    c.w = w;
    c.h = h;
    c.k = fit(canvasRef.current, w, h, 2.4e6);
    settle();
  });
  useReset(playKey, () => {
    stopScroll.current();
    setAsked(false);
    if (scRef.current) scRef.current.scrollTop = 0;
    st.current.p = 0;
    settle();
  });
  useEffect(() => () => stopScroll.current(), []);

  const to = (v: number, ms: number) => {
    const sc = scRef.current;
    if (!sc) return;
    stopScroll.current();
    stopScroll.current = scrollToEased(sc, (sc.scrollHeight - sc.clientHeight) * clamp(v), ms);
  };
  const next = () => {
    // To the end of this age if it isn't finished, or else on to the next one.
    const f = st.current.p / SHARE;
    const i = Math.floor(f);
    const v = f - i < 0.8 ? i + 0.95 : i + 1.95;
    to(v >= N ? 1 : v * SHARE, 2100);
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(400);
    const go = async (v: number, ms: number, hold: number) => {
      to(v * SHARE, ms);
      await g.wait(ms + hold);
    };
    await go(0.95, 2300, 900);
    await go(1.95, 2200, 900);
    await go(3.55, 2900, 700);
    await go(3.96, 1500, 1500);
    await go(5.95, 2900, 700);
    await go(N + 0.9, 2100, 1400);
    await g.move(frameRef.current?.querySelector("[data-go]") ?? null, 800);
    await g.click();
  });

  const l = LIFE[Math.min(step, N - 1)];
  const all = step >= N;
  return (
    <div ref={frameRef} className={cx(t.frame, s.sm)}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <div className={s.track}>
          <div className={s.stage}>
            <canvas ref={canvasRef} aria-hidden="true" />
            <div className={s.side}>
              <p className={s.brand}>
                <b>Pilar</b> alterations
              </p>
              <div key={`${step}${gone}`} className={s.words} aria-live="polite">
                <p className={s.age}>{all ? "That’s me" : `At ${l.age}`}</p>
                <h3>{all ? "You’ll know me by the pins." : l.head}</h3>
                <p>{all ? "Hems from €9, zips from €12, and I’ll tell you honestly if it isn’t worth it." : gone ? SINCE : l.text}</p>
              </div>
              <button type="button" data-go onClick={() => (all ? setAsked(true) : next())}>
                {asked ? "Demo only" : all ? "Bring me something" : "Keep sewing"}
              </button>
            </div>
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
