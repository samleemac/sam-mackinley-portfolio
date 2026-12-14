"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */
import { useCallback, useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import s from "./window.module.css";

/* Wipe-clean hero, rebuilt. A real window: four panes in a painted frame,  */
/* a view over the dunes outside, and glass that is properly dirty (film, rain   */
/* trails, water spots, dust gathered at the bottom, and "wipe me" written  */
/* in it with a finger). Your pointer is a squeegee: the blade turns with   */
/* the stroke and clears a clean, straight-edged band, water runs off its   */
/* ends in drips that cut their own trails, and each pane gives a little    */
/* sparkle when it's done. Clean all four and the page tells you this is    */
/* what every visit looks like, next to a price you set in two taps.        */

const COLS = 36;
const ROWS = 26;
const FREQ = [
  { id: "4", label: "Every 4 weeks", k: 1 },
  { id: "8", label: "Every 8 weeks", k: 1.25 },
  { id: "1", label: "One-off", k: 1.8 },
];

type Drip = { x: number; y: number; v: number; life: number; w: number };

export function WindowXDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const dirtRef = useRef<HTMLCanvasElement>(null);
  const wetRef = useRef<HTMLCanvasElement>(null);
  const bookRef = useRef<HTMLButtonElement>(null);
  const plusRef = useRef<HTMLButtonElement>(null);
  const blade = useRef<{ x: number; y: number; a: number } | null>(null);
  const cells = useRef<Uint8Array>(new Uint8Array(COLS * ROWS));
  const drips = useRef<Drip[]>([]);
  const wipes = useRef<{ ax: number; ay: number; bx: number; by: number; life: number }[]>([]);
  const finishing = useRef<number[]>([0, 0, 0, 0]);
  const [panes, setPanes] = useState([0, 0, 0, 0]);
  const panesRef = useRef([0, 0, 0, 0]);
  useEffect(() => {
    panesRef.current = panes;
  }, [panes]);
  const [n, setN] = useState(8);
  const [freq, setFreq] = useState("4");
  const [rain, setRain] = useState(0);
  const [booked, setBooked] = useState(false);

  const done = panes.filter((p) => p >= 1).length;
  const all = done === 4;

  // Make the glass dirty.
  const dirty = useCallback(() => {
    const cv = dirtRef.current;
    const wet = wetRef.current;
    const g = glassRef.current;
    if (!cv || !wet || !g) return;
    const W = g.clientWidth;
    const H = g.clientHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    [cv, wet].forEach((c) => {
      c.width = Math.round(W * dpr);
      c.height = Math.round(H * dpr);
    });
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    let seed = 7 + rain * 13;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    ctx.globalCompositeOperation = "source-over";
    // A grey-brown film, thicker towards the bottom where dust settles.
    const film = ctx.createLinearGradient(0, 0, 0, H);
    film.addColorStop(0, "rgba(150,140,120,0.4)");
    film.addColorStop(0.7, "rgba(135,122,100,0.5)");
    film.addColorStop(1, "rgba(110,96,74,0.7)");
    ctx.fillStyle = film;
    ctx.fillRect(0, 0, W, H);
    // Blotches of grime.
    for (let i = 0; i < 140; i++) {
      const x = rnd() * W;
      const y = rnd() * H;
      const r = 20 + rnd() * W * 0.14;
      const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
      const a = 0.1 + rnd() * 0.24;
      gr.addColorStop(0, `rgba(${90 + rnd() * 40},${80 + rnd() * 30},${60 + rnd() * 20},${a})`);
      gr.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = gr;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // Old rain trails running down.
    for (let i = 0; i < 70; i++) {
      let x = rnd() * W;
      let y = rnd() * H * 0.5;
      const len = H * (0.15 + rnd() * 0.5);
      ctx.strokeStyle = `rgba(80,70,52,${0.1 + rnd() * 0.15})`;
      ctx.lineWidth = 0.8 + rnd() * 2.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let k = 0; k < 10; k++) {
        x += (rnd() - 0.5) * 3;
        y += len / 10;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = `rgba(70,60,45,0.3)`;
      ctx.beginPath();
      ctx.arc(x, y, ctx.lineWidth * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Dried water spots.
    for (let i = 0; i < 160; i++) {
      const x = rnd() * W;
      const y = rnd() * H;
      const r = 1 + rnd() * 5;
      ctx.strokeStyle = `rgba(235,228,214,${0.15 + rnd() * 0.25})`;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Speckle.
    for (let i = 0; i < 1600; i++) {
      ctx.fillStyle = `rgba(${rnd() > 0.5 ? "60,50,38" : "220,212,196"},${0.12 + rnd() * 0.2})`;
      ctx.fillRect(rnd() * W, rnd() * H, 1.2, 1.2);
    }
    // Someone has written in the dirt with a finger.
    ctx.globalCompositeOperation = "destination-out";
    ctx.save();
    ctx.translate(W * 0.73, H * 0.3);
    ctx.rotate(-0.08);
    ctx.font = `italic 700 ${Math.round(W * 0.095)}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.lineWidth = Math.max(3, W * 0.011);
    ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(0,0,0,0.95)";
    ctx.shadowColor = "rgba(0,0,0,0.6)";
    ctx.shadowBlur = 4;
    ctx.strokeText("wipe me", 0, 0);
    ctx.shadowBlur = 0;
    ctx.restore();
    ctx.globalCompositeOperation = "source-over";
    cells.current = new Uint8Array(COLS * ROWS);
    finishing.current = [0, 0, 0, 0];
    drips.current = [];
    setPanes([0, 0, 0, 0]);
  }, [rain]);

  useEffect(() => {
    dirty();
    const g = glassRef.current;
    if (!g) return;
    let w = g.clientWidth;
    const ro = new ResizeObserver(() => {
      if (Math.abs(g.clientWidth - w) > 4) {
        w = g.clientWidth;
        dirty();
      }
    });
    ro.observe(g);
    return () => ro.disconnect();
  }, [dirty]);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setRain((r) => r + 1);
      setBooked(false);
      setN(8);
      setFreq("4");
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  // Water: drips running down, the wet edge of each wipe fading, panes that finish themselves.
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const cv = dirtRef.current;
      const wet = wetRef.current;
      const g = glassRef.current;
      if (!cv || !wet || !g || !g.isConnected) return;
      const W = g.clientWidth;
      const H = g.clientHeight;
      const dpr = cv.width / Math.max(1, W);
      const d = cv.getContext("2d");
      const w = wet.getContext("2d");
      if (!d || !w) return;
      d.setTransform(dpr, 0, 0, dpr, 0, 0);
      w.setTransform(dpr, 0, 0, dpr, 0, 0);
      w.clearRect(0, 0, W, H);
      // Wet edges along the last few wipes.
      wipes.current = wipes.current.filter((x) => (x.life -= 0.035) > 0);
      wipes.current.forEach((x) => {
        w.strokeStyle = `rgba(255,255,255,${(x.life * 0.5).toFixed(3)})`;
        w.lineWidth = 2;
        w.beginPath();
        w.moveTo(x.ax, x.ay);
        w.lineTo(x.bx, x.by);
        w.stroke();
      });
      // Drips cut their own trail through the grime.
      d.globalCompositeOperation = "destination-out";
      drips.current = drips.current.filter((p) => p.life > 0 && p.y < H);
      drips.current.forEach((p) => {
        const y0 = p.y;
        p.v = Math.min(5, p.v + 0.12);
        p.y += p.v * (0.6 + Math.random() * 0.6);
        p.x += (Math.random() - 0.5) * 0.8;
        p.life -= 0.012;
        d.lineWidth = p.w;
        d.lineCap = "round";
        d.strokeStyle = "rgba(0,0,0,0.9)";
        d.beginPath();
        d.moveTo(p.x, y0);
        d.lineTo(p.x, p.y);
        d.stroke();
        const gr = w.createRadialGradient(p.x - p.w * 0.3, p.y - p.w * 0.3, 0, p.x, p.y, p.w * 1.6);
        gr.addColorStop(0, "rgba(255,255,255,0.9)");
        gr.addColorStop(1, "rgba(255,255,255,0)");
        w.fillStyle = gr;
        w.beginPath();
        w.arc(p.x, p.y, p.w * 1.6, 0, Math.PI * 2);
        w.fill();
      });
      // Panes over the line finish themselves with a quick last pass.
      finishing.current.forEach((f, k) => {
        if (f <= 0 || f >= 1) return;
        const px = (k % 2) * (W / 2);
        const py = Math.floor(k / 2) * (H / 2);
        d.fillStyle = "rgba(0,0,0,0.12)";
        d.fillRect(px, py, W / 2, H / 2);
        finishing.current[k] = Math.min(1, f + 0.04);
        if (finishing.current[k] >= 1) {
          d.clearRect(px, py, W / 2, H / 2);
          setPanes((ps) => ps.map((v, i) => (i === k ? 1 : v)));
        }
      });
      d.globalCompositeOperation = "source-over";
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const wipe = (e: React.PointerEvent) => {
    const g = glassRef.current;
    const cv = dirtRef.current;
    if (!g || !cv) return;
    const r = g.getBoundingClientRect();
    const k = g.clientWidth / (r.width || 1);
    const x = (e.clientX - r.left) * k;
    const y = (e.clientY - r.top) * k;
    const W = g.clientWidth;
    const H = g.clientHeight;
    const prev = blade.current;
    if (!prev) {
      blade.current = { x, y, a: 0 };
      return;
    }
    const dx = x - prev.x;
    const dy = y - prev.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 2) return;
    // The blade sits across the direction of travel, and turns smoothly.
    const target = Math.atan2(dy, dx) + Math.PI / 2;
    let da = target - prev.a;
    while (da > Math.PI / 2) da -= Math.PI;
    while (da < -Math.PI / 2) da += Math.PI;
    const a = prev.a + da * 0.35;
    const L = W * 0.085;
    const ca = Math.cos(a) * L;
    const sa = Math.sin(a) * L;
    const pca = Math.cos(prev.a) * L;
    const psa = Math.sin(prev.a) * L;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const dpr = cv.width / Math.max(1, W);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0,0,0,1)";
    // A soft edge, like rubber on glass rather than a cut-out shape.
    ctx.shadowColor = "rgba(0,0,0,0.9)";
    ctx.shadowBlur = 5;
    ctx.beginPath();
    ctx.moveTo(prev.x - pca, prev.y - psa);
    ctx.lineTo(prev.x + pca, prev.y + psa);
    ctx.lineTo(x + ca, y + sa);
    ctx.lineTo(x - ca, y - sa);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.globalCompositeOperation = "source-over";
    // Panes that are already clean stay clean: no wet edge, no drips.
    const pane = (x < W / 2 ? 0 : 1) + (y < H / 2 ? 0 : 2);
    const fresh = panesRef.current[pane] < 1 && finishing.current[pane] === 0;
    if (fresh) wipes.current.push({ ax: x - ca, ay: y - sa, bx: x + ca, by: y + sa, life: 1 });
    if (wipes.current.length > 14) wipes.current.shift();
    // Water runs off the ends of the blade now and then.
    if (fresh && Math.random() < 0.18) {
      const end = Math.random() < 0.5 ? -1 : 1;
      drips.current.push({ x: x + ca * end, y: y + sa * end, v: 0.5, life: 1, w: 2 + Math.random() * 2.5 });
    }
    // Mark the cells the blade has crossed.
    for (let s0 = -1; s0 <= 1; s0 += 0.25) {
      const bx = x + ca * s0;
      const by = y + sa * s0;
      const cx0 = Math.floor((bx / W) * COLS);
      const cy0 = Math.floor((by / H) * ROWS);
      if (cx0 >= 0 && cx0 < COLS && cy0 >= 0 && cy0 < ROWS) cells.current[cy0 * COLS + cx0] = 1;
    }
    blade.current = { x, y, a };
    // How clean is each pane?
    const next = [0, 0, 0, 0];
    for (let cy = 0; cy < ROWS; cy++)
      for (let cx = 0; cx < COLS; cx++) {
        if (!cells.current[cy * COLS + cx]) continue;
        const p = (cx < COLS / 2 ? 0 : 1) + (cy < ROWS / 2 ? 0 : 2);
        next[p] += 1 / ((COLS / 2) * (ROWS / 2));
      }
    next.forEach((v, p) => {
      if (v > 0.62 && finishing.current[p] === 0) finishing.current[p] = 0.01;
    });
    setPanes((ps) => ps.map((v, i) => (v >= 1 ? 1 : Math.min(0.99, next[i]))));
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1200);
    const f = frameRef.current;
    const gl = glassRef.current;
    if (!f || !gl) return;
    const fr = f.getBoundingClientRect();
    const r = gl.getBoundingClientRect();
    const at = (u: number, v: number): [number, number] => [(r.left + u * r.width - fr.left) / fr.width, (r.top + v * r.height - fr.top) / fr.height];
    // Wipe the top-left pane in an S, then the top-right.
    const path: [number, number][] = [
      [0.06, 0.08],
      [0.44, 0.1],
      [0.06, 0.22],
      [0.44, 0.26],
      [0.06, 0.38],
      [0.44, 0.42],
      [0.56, 0.08],
      [0.94, 0.1],
      [0.56, 0.24],
      [0.94, 0.28],
      [0.56, 0.4],
      [0.94, 0.44],
    ];
    path.push([0.06, 0.58], [0.44, 0.6], [0.06, 0.72], [0.44, 0.76], [0.06, 0.88], [0.44, 0.92], [0.56, 0.58], [0.94, 0.6], [0.56, 0.72], [0.94, 0.76], [0.56, 0.88], [0.94, 0.92]);
    for (const [u, v] of path) await g.move(at(u, v), 380);
    await g.wait(900);
    await g.move(plusRef.current, 900);
    await g.click();
    await g.wait(300);
    await g.click();
    await g.wait(900);
    await g.move(bookRef.current, 800);
  });

  const per = 3.5 * (FREQ.find((x) => x.id === freq)?.k ?? 1);
  const total = Math.max(25, Math.round(n * per + 10));
  return (
    <div ref={frameRef} className={cx(t.frame, s.wx, all && s.allClean)}>
      <section className={s.copy}>
        <header className={s.brand}>
          <b>Brightside</b>
          <span>Windows · Gutters · Conservatories</span>
        </header>
        <small className={s.kick}>{all ? "Every visit looks like this" : "Window cleaning on the Galician coast"}</small>
        <h3 key={String(all)}>{all ? <>That&apos;s the view you&apos;re paying for.</> : <>See the view again.</>}</h3>
        <p>Pure-water poles from the ground, frames and sills included, and a text the evening before. No ladders against your walls.</p>
        <div className={s.card}>
          <div className={s.row}>
            <span>Windows</span>
            <div className={s.step}>
              <button type="button" aria-label="Fewer windows" onClick={() => setN((x) => Math.max(1, x - 1))}>
                −
              </button>
              <b key={n}>{n}</b>
              <button ref={plusRef} type="button" aria-label="More windows" onClick={() => setN((x) => Math.min(40, x + 1))}>
                +
              </button>
            </div>
          </div>
          <div className={s.freq} role="radiogroup" aria-label="How often">
            {FREQ.map((x) => (
              <button key={x.id} type="button" role="radio" aria-checked={freq === x.id} onClick={() => setFreq(x.id)}>
                {x.label}
              </button>
            ))}
          </div>
          <p className={s.price}>
            <b key={total}>€{total}</b>
            <span>a visit, inside frames and sills included</span>
          </p>
          <button ref={bookRef} type="button" className={s.book} onClick={() => setBooked(true)}>
            {booked ? "✓ We'll text you a date tonight" : "Book a first clean"}
          </button>
          <p className={s.trust}>★★★★★ 4.9 · 310 reviews · fully insured</p>
        </div>
      </section>

      <section className={s.wall}>
        <div className={s.window}>
          <div
            ref={glassRef}
            className={s.glass}
            onPointerMove={wipe}
            onPointerDown={(e) => {
              blade.current = null;
              wipe(e);
            }}
            onPointerLeave={() => (blade.current = null)}
            role="img"
            aria-label={`A dirty window looking over the dunes to the harbour. ${done} of 4 panes clean.`}
          >
            <img src="/studio/media/ph-dunes.webp" alt="" draggable={false} />
            <canvas ref={dirtRef} className={s.dirt} aria-hidden="true" />
            <canvas ref={wetRef} className={s.wet} aria-hidden="true" />
            <span className={s.reflect} aria-hidden="true" />
            {panes.map((p, k) => (
              <span key={k} className={cx(s.pane, p >= 1 && s.paneDone)} style={{ left: `${(k % 2) * 50}%`, top: `${Math.floor(k / 2) * 50}%` }} aria-hidden="true">
                {p >= 1 && (
                  <>
                    <i />
                    <i />
                    <i />
                  </>
                )}
              </span>
            ))}
          </div>
          <span className={s.mullV} aria-hidden="true" />
          <span className={s.mullH} aria-hidden="true" />
          <span className={s.sill} aria-hidden="true">
            <span className={s.pot} />
          </span>
        </div>
        <div className={s.status}>
          <span className={s.dots} aria-hidden="true">
            {panes.map((p, k) => (
              <i key={k} className={cx(p >= 1 && s.on)} style={{ ["--p" as string]: Math.min(1, p) }} />
            ))}
          </span>
          <span aria-live="polite">{all ? "All four panes clean" : done ? `${done} of 4 panes clean` : "Move over the glass to wipe it"}</span>
          {done > 0 && (
            <button type="button" className={s.again} onClick={() => setRain((r) => r + 1)}>
              Make it rain again
            </button>
          )}
        </div>
      </section>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
