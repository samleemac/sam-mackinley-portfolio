"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit, sheet } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { clamp, seeded } from "../transitions/motion";
import { still, useFrameSize, useLoop, useReset } from "../navs/showpiece";
import { NOISE, useQuad, type Quad } from "../testimonials/quad";
import { bale, BASE, FROM, house, LAND, MONTHS, note, PEAK, price, saturday, seasons, sky, steep, tidy, TO, tree } from "./year";
import s from "./year.module.css";

/* ------------------------------------------------------------------ */
/* P2. Downhill from August. A holiday house costs something different     */
/* every week, and the usual way to say so is a table nobody can read. So  */
/* the prices are the hills. Put the bale on the week you want, let go,    */
/* and it does what everybody does: ends up somewhere cheaper nearby.      */
/* ------------------------------------------------------------------ */

const FS = LAND.replace("NOISE", NOISE);
const START = 31.6;
type Speck = { x: number; y: number; z: number; ph: number };

export function YearDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const landRef = useRef<HTMLCanvasElement>(null);
  const topRef = useRef<HTMLCanvasElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const quadRef = useRef<Quad | null>(null);
  const [week, setWeek] = useState(Math.round(START));
  /** Where it was let go, once it's rolled somewhere better. */
  const [was, setWas] = useState<number | null>(null);
  const [asked, setAsked] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    /** The countryside's share of the height; the months are underneath. */
    land: 0,
    k: 1,
    flat: 0,
    amp: 0,
    r: 20,
    at: START,
    v: 0,
    turn: 0,
    to: null as number | null,
    held: false,
    rolling: false,
    from: START,
    week: Math.round(START),
    sky: START,
    time: 0,
    left: 14,
    bits: null as HTMLCanvasElement | null,
    straw: null as HTMLCanvasElement | null,
    specks: [] as Speck[],
  });

  const px = (w: number) => ((w - FROM) / (TO - FROM)) * st.current.w;
  const py = (w: number) => st.current.flat - ((price(w) - BASE) / (PEAK - BASE)) * st.current.amp;

  const paint = () => {
    const c = st.current;
    if (!c.w) return;
    const x = px(c.at);
    const y = py(c.at);
    // Which way's up from the grass here.
    const e = 0.12;
    const dx = px(c.at + e) - px(c.at - e);
    const dy = py(c.at + e) - py(c.at - e);
    const l = Math.hypot(dx, dy);
    const [bx, by] = [x + (dy / l) * c.r * 0.94, y - (dx / l) * c.r * 0.94];
    const q = quadRef.current;
    if (q) {
      const { gl, u } = q;
      const a = sky(c.sky);
      const [, sp, su] = seasons(c.sky);
      gl.uniform2f(u("area"), c.w, c.land);
      gl.uniform1f(u("k"), c.k);
      gl.uniform1f(u("flat_"), c.flat);
      gl.uniform1f(u("amp"), c.amp);
      gl.uniform1f(u("now"), c.time);
      gl.uniform2f(u("sun"), c.w * (0.1 + 0.8 * clamp(c.sky / 52)), c.land * (0.44 - 0.12 * sp - 0.27 * su));
      gl.uniform3f(u("top"), a.top[0], a.top[1], a.top[2]);
      gl.uniform3f(u("low"), a.low[0], a.low[1], a.low[2]);
      q.draw();
    }
    const g = topRef.current?.getContext("2d");
    if (g && c.bits && c.straw) {
      g.setTransform(c.k, 0, 0, c.k, 0, 0);
      g.clearRect(0, 0, c.w, c.h);
      g.drawImage(c.bits, 0, 0, c.w, c.h);
      // What's in the air: snow, petals, nothing much, leaves.
      c.specks.forEach((m) => {
        const w = FROM + (m.x / c.w) * (TO - FROM);
        const [wi, sp, , au] = seasons(w);
        const kind = Math.max(wi, sp * 0.75, au);
        if (kind < 0.35 || m.y > py(w) + 6) return;
        g.save();
        g.translate(m.x, m.y);
        g.rotate(m.ph + c.time * (wi > 0.5 ? 0.4 : 1.8));
        g.fillStyle = wi > 0.5 ? "#ffffff" : sp > au ? "#ffc3d6" : m.z > 0.6 ? "#e2762a" : "#c9501d";
        g.beginPath();
        if (wi > 0.5) g.arc(0, 0, 1 + m.z * 1.9, 0, 7);
        else g.ellipse(0, 0, 2 + m.z * 3, 1.2 + m.z * 1.5, 0, 0, 7);
        g.fill();
        g.restore();
      });
      g.fillStyle = "rgb(30 40 20 / 0.34)";
      g.beginPath();
      g.ellipse(x + c.r * 0.4, y + c.r * 0.1, c.r * 1.2, c.r * 0.24, Math.atan2(dy, dx), 0, 7);
      g.fill();
      g.save();
      g.translate(bx, by);
      g.rotate(c.turn);
      g.drawImage(c.straw, -c.r * 1.15, -c.r * 1.15, c.r * 2.3, c.r * 2.3);
      g.restore();
      const f = g.createRadialGradient(bx - c.r * 0.4, by - c.r * 0.45, c.r * 0.1, bx, by, c.r);
      f.addColorStop(0, "rgb(255 246 200 / 0.42)");
      f.addColorStop(0.55, "rgb(255 220 120 / 0)");
      f.addColorStop(1, "rgb(90 44 0 / 0.5)");
      g.fillStyle = f;
      g.beginPath();
      g.arc(bx, by, c.r, 0, 7);
      g.fill();
    }
    const tag = tagRef.current;
    if (tag) {
      const half = tag.offsetWidth / 2 + 10;
      const tx = clamp(bx, half, c.w - half);
      tag.style.transform = `translate(${tx}px, ${by - c.r * 1.5}px) translate(-50%, -100%)`;
      tag.style.setProperty("--nib", `${bx - tx}px`);
    }
  };

  const say = () => {
    const c = st.current;
    const n = Math.round(clamp(c.at, 0, 51));
    if (n !== c.week) {
      c.week = n;
      setWeek(n);
      setAsked(false);
    }
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    if (!full) c.left -= dt;
    c.time += dt;
    const before = c.at;
    if (c.to !== null) {
      c.at += (c.to - c.at) * (1 - Math.exp(-dt * 11));
      c.v = 0;
      if (!c.held && Math.abs(c.to - c.at) < 0.01) c.to = null;
    } else if (c.rolling) {
      // Downhill, with a bit of grass in the way.
      const sl = steep(c.at) / 26;
      const g = (-sl / (1 + sl * sl)) * 21;
      c.v += g * dt;
      c.v *= Math.exp(-dt * 0.95);
      c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), dt * 1.5);
      c.at += c.v * dt;
      if (c.at < 0.2 || c.at > 51.2) {
        c.at = clamp(c.at, 0.2, 51.2);
        c.v *= -0.3;
      }
      if (Math.abs(c.v) < 0.3 && Math.abs(sl) < 0.1) {
        c.rolling = false;
        c.v = 0;
        if (tidy(c.at) < tidy(c.from)) setWas(Math.round(c.from));
      }
    }
    const along = Math.hypot(px(c.at) - px(before), py(c.at) - py(before)) * Math.sign(c.at - before);
    c.turn += along / c.r;
    c.sky += (c.at - c.sky) * (1 - Math.exp(-dt * 3));
    c.specks.forEach((m) => {
      m.y += (14 + m.z * 26) * dt;
      m.x += Math.sin(c.time * 1.4 + m.ph) * 14 * dt + 5 * dt;
      if (m.y > c.land * 0.98) m.y = -8;
      if (m.x > c.w) m.x -= c.w;
    });
    say();
    paint();
    return c.left > 0 || c.held || c.rolling || c.to !== null || Math.abs(c.sky - c.at) > 0.05;
  });

  useQuad(landRef, FS, quadRef, () => {
    paint();
    wake();
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const up = w < h;
    const low = !up && h < 430;
    c.w = w;
    c.h = h;
    c.land = up ? h * 0.7 : h - Math.max(low ? 40 : 54, h * 0.075);
    c.k = fit(topRef.current, w, h, 2e6);
    // Only as tall as the countryside: there's nothing of it behind the months.
    fit(landRef.current, w, c.land, 1.5e6);
    if (landRef.current) landRef.current.style.height = `${c.land}px`;
    const lk = (landRef.current?.width ?? w) / w;
    const tk = c.k;
    c.k = lk;
    if (Math.abs(lk - tk) > 0.001 && topRef.current) {
      topRef.current.width = Math.round(w * lk);
      topRef.current.height = Math.round(h * lk);
    }
    c.flat = c.land * (up ? 0.8 : low ? 0.86 : 0.83);
    c.amp = c.land * (up ? 0.22 : low ? 0.4 : 0.37);
    c.r = up ? Math.max(17, w * 0.047) : Math.max(17, h * 0.044);
    const { c: bits, g } = sheet(w, h, c.k);
    const r = seeded(40);
    const z = c.r * 2;
    const list: { d: number; draw: () => void }[] = [];
    const homes = up ? [[3.6, 0.46], [18, 0.42], [31.4, 0.46], [43.6, 0.44]] : [[3.8, 0.46], [18.4, 0.42], [31.3, 0.4], [41.4, 0.46]];
    const hz = z * (up ? 1.4 : 1.9);
    const spots = homes.map(([wk, f]) => ({ wk, x: px(wk), y: py(wk) + (c.land - py(wk)) * f }));
    spots.forEach((q) => list.push({ d: q.y, draw: () => house(g, q.x, q.y, hz, q.wk) }));
    const n = up ? 26 : 46;
    for (let i = 0; i < n; i++) {
      const wk = FROM + ((i + r()) / n) * (TO - FROM);
      const y = py(wk) + 3 + r() ** 1.3 * (c.land * 0.93 - py(wk));
      const deep = (y - py(wk)) / c.land;
      const big = z * (0.62 + r() * 0.42) * (1 + deep * 2.2);
      // Not on the way down from August, and not in anybody's front garden.
      if (Math.abs(wk - 31.8) < 3 && deep < 0.09) continue;
      if (spots.some((q) => Math.abs(px(wk) - q.x - hz * 0.12) < hz * 0.72 + big * 0.42 && y > q.y - hz * 0.2 && y - big < q.y + hz * 0.2)) continue;
      list.push({ d: y, draw: () => tree(g, px(wk), y, big, wk, i * 7 + 3) });
    }
    list.sort((a, b) => a.d - b.d).forEach((q) => q.draw());
    c.bits = bits;
    const straw = sheet(c.r * 2.3, c.r * 2.3, c.k * 1.2);
    straw.g.translate(c.r * 1.15, c.r * 1.15);
    bale(straw.g, c.r);
    c.straw = straw.c;
    c.specks = Array.from({ length: up ? 70 : 150 }, () => ({ x: r() * w, y: r() * c.land, z: r(), ph: r() * 6 }));
    paint();
    wake();
  });

  const put = (w: number) => {
    const c = st.current;
    c.to = clamp(w, 0.2, 51.2);
    c.rolling = false;
    c.left = Math.max(c.left, 6);
    setWas(null);
    if (still()) {
      c.at = c.sky = c.to;
      c.to = null;
      say();
      paint();
    } else wake();
  };
  const drop = () => {
    const c = st.current;
    if (c.to !== null) c.at = c.to;
    c.to = null;
    c.held = false;
    c.from = c.at;
    // Balanced on the very top? It always goes the cheap way.
    const sl = steep(c.at);
    c.v = Math.abs(sl) < 6 ? (price(c.at + 4) < price(c.at - 4) ? 1.3 : -1.3) : 0;
    if (still()) {
      let w = c.at;
      const way = c.v ? Math.sign(c.v) : -Math.sign(sl);
      while (w > 0.4 && w < 51 && price(w + way * 0.1) < price(w)) w += way * 0.1;
      c.at = c.sky = w;
      c.v = 0;
      if (tidy(w) < tidy(c.from)) setWas(Math.round(c.from));
      say();
      paint();
      return;
    }
    c.rolling = true;
    c.left = Math.max(c.left, 9);
    setWas(null);
    wake();
  };

  useReset(playKey, () => {
    const c = st.current;
    Object.assign(c, { at: START, v: 0, to: null, held: false, rolling: false, sky: START, turn: 0, left: 14 });
    setWas(null);
    setAsked(false);
    say();
    paint();
    wake();
  });
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(1300);
    const spot = (w: number): [number, number] => [px(w) / st.current.w, (py(w) - st.current.r) / st.current.h];
    await g.move(spot(st.current.at), 900);
    g.down();
    await g.wait(300);
    g.up();
    await g.wait(5400);
    await g.move(spot(st.current.at), 800);
    g.down();
    await g.move(spot(24), 1100);
    await g.move(spot(13.6), 1300);
    await g.wait(700);
    g.up();
    await g.wait(4300);
    await g.move(f.querySelector("[data-go]"), 900);
    await g.click();
  });

  const saved = was === null ? 0 : tidy(was) - tidy(week);
  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.yr)}
      onPointerDown={(e) => {
        const c = st.current;
        if ((e.target as Element).closest("[data-ui]")) return;
        const q = localPoint(frameRef.current!, e.clientX, e.clientY);
        if (q.y > c.land) return;
        c.held = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // The replay's pointer isn't a real one.
        }
        put(FROM + (q.x / c.w) * (TO - FROM));
      }}
      onPointerMove={(e) => {
        const c = st.current;
        if (!c.held) return;
        put(FROM + (localPoint(frameRef.current!, e.clientX, e.clientY).x / c.w) * (TO - FROM));
      }}
      onPointerUp={() => st.current.held && drop()}
      onPointerCancel={() => st.current.held && drop()}
    >
      <canvas ref={landRef} aria-hidden="true" />
      <canvas ref={topRef} aria-hidden="true" />
      <header className={s.head}>
        <p>O Muíño, a house for six</p>
        <h3>It’s all downhill from August.</h3>
      </header>
      <div ref={tagRef} className={s.tag}>
        <b>€{tidy(week)}</b>
        <span>a night, from {saturday(week)}</span>
      </div>
      <div className={s.side} data-ui>
        <p aria-live="polite">
          <span>
            {saved > 0 && <b>That’s €{saved} a night less than {saturday(was!)}. </b>}
            {note(week)}
          </span>
        </p>
        <div>
          <button type="button" data-go onClick={() => setAsked(true)}>
            {asked ? "Demo only" : "Book that week"}
          </button>
          <button type="button" data-roll className={s.roll} onClick={drop}>
            Let it roll
          </button>
        </div>
      </div>
      <label className={s.year} data-ui>
        <input type="range" min={0} max={51} value={week} aria-label="Week" aria-valuetext={`From ${saturday(week)}, €${tidy(week)} a night. ${note(week)}`} onChange={(e) => put(+e.target.value)} />
        <span aria-hidden="true">
          {MONTHS.map((m) => (
            <i key={m}>{m}</i>
          ))}
        </span>
      </label>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
