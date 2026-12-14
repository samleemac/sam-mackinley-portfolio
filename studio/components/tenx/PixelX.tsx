"use client";

/* eslint-disable @next/next/no-img-element -- first frame before the canvas is ready */

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { scrollToEased } from "../transitions/motion";
import s from "./pixel.module.css";

/* Pixel dissolve, rebuilt. Each section is a full photo. As you scroll   */
/* past the line between two, the first photo breaks into square tiles    */
/* that lift off in a sweep from the bottom, colour-shift in the air and  */
/* land as the next photo. It's tied to the scroll, so it runs backwards  */
/* if you scroll back, and stops wherever you stop. Tiles are coloured    */
/* from the real photos, so the dissolve looks like the pictures, not a   */
/* generic pattern. One canvas, no libraries.                             */

const SCENES = [
  { img: "/studio/media/ph-canal.webp", kick: "Northline Physio", title: ["Back on", "the path."], text: "Running injuries, sorted properly. A full assessment first, then a plan you can actually stick to.", dark: true },
  { img: "/studio/media/ph-boardwalk.webp", kick: "How it works", title: ["One step,", "then the next."], text: "Forty-five minutes on the first visit, exercises on your phone, and a check-in every two weeks.", dark: false },
  { img: "/studio/media/ph-field.webp", kick: "Book in", title: ["Your first", "session, €48."], text: "Evenings and Saturdays. Most people feel the difference by the third visit.", dark: true },
];
const COLS = 64;

type Grid = { cols: number; rows: number; a: Uint8ClampedArray[]; rnd: Float32Array };

function cover(img: HTMLImageElement, W: number, H: number) {
  const k = Math.max(W / img.naturalWidth, H / img.naturalHeight);
  const w = img.naturalWidth * k;
  const h = img.naturalHeight * k;
  return { x: (W - w) / 2, y: (H - h) / 2, w, h };
}

export function PixelXDemo({ playKey, full }: DemoProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgs = useRef<HTMLImageElement[]>([]);
  const grid = useRef<Grid | null>(null);
  const textRefs = useRef<Array<HTMLDivElement | null>>([]);
  const meterRef = useRef<HTMLSpanElement>(null);
  const shadeDarkRef = useRef<HTMLSpanElement>(null);
  const shadeLightRef = useRef<HTMLSpanElement>(null);
  const [ready, setReady] = useState(false);
  const [scene, setScene] = useState(0);

  // Load the photos and sample each into a grid of tile colours.
  useEffect(() => {
    let live = true;
    const list = SCENES.map((sc) => {
      const im = new Image();
      im.src = sc.img;
      return im;
    });
    Promise.all(list.map((im) => im.decode().catch(() => undefined))).then(() => {
      if (!live) return;
      imgs.current = list;
      setReady(true);
    });
    return () => {
      live = false;
    };
  }, []);

  const sample = (W: number, H: number) => {
    const cols = COLS;
    const rows = Math.max(8, Math.round((COLS * H) / W));
    const c = document.createElement("canvas");
    c.width = cols;
    c.height = rows;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    const a = imgs.current.map((im) => {
      const r = cover(im, cols, rows);
      ctx.clearRect(0, 0, cols, rows);
      ctx.drawImage(im, r.x, r.y, r.w, r.h);
      return ctx.getImageData(0, 0, cols, rows).data;
    });
    const rnd = new Float32Array(cols * rows * 3);
    for (let i = 0; i < rnd.length; i++) {
      const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
      rnd[i] = x - Math.floor(x);
    }
    return { cols, rows, a, rnd };
  };

  // The next photo, blurred once and kept, for the ghost under the tiles.
  const blurCache = useRef<{ key: string; c: HTMLCanvasElement }[]>([]);
  const blurred = (k: number, W: number, H: number) => {
    const key = `${k}-${Math.round(W)}x${Math.round(H)}`;
    const hit = blurCache.current.find((x) => x.key === key);
    if (hit) return hit.c;
    const im = imgs.current[k];
    if (!im) return null;
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(W / 4));
    c.height = Math.max(1, Math.round(H / 4));
    const x = c.getContext("2d");
    if (!x) return null;
    const r = cover(im, c.width, c.height);
    x.filter = "blur(3px)";
    x.drawImage(im, r.x, r.y, r.w, r.h);
    blurCache.current = [...blurCache.current.slice(-3), { key, c }];
    return c;
  };

  const draw = () => {
    const sc = scrollRef.current;
    const cv = canvasRef.current;
    const st = stageRef.current;
    if (!sc || !cv || !st || !imgs.current.length) return;
    const W = st.clientWidth;
    const H = st.clientHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      grid.current = null;
    }
    if (!grid.current) grid.current = sample(W, H);
    const g = grid.current;
    const ctx = cv.getContext("2d");
    if (!g || !ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Scroll position in scenes: 0 = first photo, 2 = last.
    const max = sc.scrollHeight - sc.clientHeight;
    const P = max > 0 ? (sc.scrollTop / max) * (SCENES.length - 1) : 0;
    const seg = Math.min(SCENES.length - 2, Math.floor(P));
    const u = P - seg;
    // Hold each photo a moment, then dissolve.
    const T = Math.min(1, Math.max(0, (u - 0.12) / 0.76));
    const A = imgs.current[seg];
    const B = imgs.current[seg + 1];
    const ca = g.a[seg];
    const cb = g.a[seg + 1];
    const tw = W / g.cols;
    const th = H / g.rows;

    ctx.clearRect(0, 0, W, H);
    const pa = new Path2D();
    // Where tiles have lifted away, a soft ghost of the next photo shows through.
    const ghost = blurred(seg + 1, W, H);
    if (ghost) {
      ctx.globalAlpha = Math.min(0.28, T * 0.5);
      ctx.drawImage(ghost, 0, 0, W, H);
      ctx.globalAlpha = 1;
    }
    const pb = new Path2D();
    let flying = 0;
    const fly: number[] = [];
    for (let y = 0; y < g.rows; y++) {
      for (let x = 0; x < g.cols; x++) {
        const i = y * g.cols + x;
        // Bottom rows lift first, with a little noise so the edge is ragged.
        const d = (1 - y / g.rows) * 0.42 + g.rnd[i * 3] * 0.18;
        const tt = Math.min(1, Math.max(0, (T - d) / 0.4));
        if (tt <= 0) pa.rect(x * tw, y * th, tw + 0.6, th + 0.6);
        else if (tt >= 1) pb.rect(x * tw, y * th, tw + 0.6, th + 0.6);
        else {
          fly.push(i, tt);
          flying++;
        }
      }
    }
    const ra = cover(A, W, H);
    const rb = cover(B, W, H);
    ctx.save();
    ctx.clip(pa);
    ctx.drawImage(A, ra.x, ra.y, ra.w, ra.h);
    ctx.restore();
    ctx.save();
    ctx.clip(pb);
    ctx.drawImage(B, rb.x, rb.y, rb.w, rb.h);
    ctx.restore();
    // Tiles in the air: lift, drift, shrink a little, shift colour, land.
    for (let k = 0; k < fly.length; k += 2) {
      const i = fly[k];
      const tt = fly[k + 1];
      const x = i % g.cols;
      const y = (i / g.cols) | 0;
      const arc = Math.sin(tt * Math.PI);
      const e = tt * tt * (3 - 2 * tt);
      const ox = (g.rnd[i * 3 + 1] - 0.5) * W * 0.22 * arc;
      const oy = -(0.06 + g.rnd[i * 3 + 2] * 0.16) * H * arc;
      const sz = 1 - arc * 0.45;
      const j = i * 4;
      const r = ca[j] + (cb[j] - ca[j]) * e;
      const gg = ca[j + 1] + (cb[j + 1] - ca[j + 1]) * e;
      const b = ca[j + 2] + (cb[j + 2] - ca[j + 2]) * e;
      // A touch of light on the way up makes them read as tiles, not blur.
      const lift = arc * 38;
      ctx.fillStyle = `rgb(${(r + lift) | 0},${(gg + lift) | 0},${(b + lift) | 0})`;
      const w = tw * sz;
      const h = th * sz;
      ctx.fillRect(x * tw + (tw - w) / 2 + ox, y * th + (th - h) / 2 + oy, w, h);
    }

    // Text for each scene fades and lifts with the photo it belongs to.
    textRefs.current.forEach((el, k) => {
      if (!el) return;
      const dist = P - k;
      // Each headline owns its half of the transition, so two never overlap.
      const vis = Math.min(1, Math.max(0, 1 - (Math.abs(dist) - 0.12) * 2.9));
      el.style.opacity = vis.toFixed(3);
      el.style.transform = `translateY(${(-dist * 22).toFixed(2)}cqh)`;
      el.style.visibility = vis > 0.01 ? "visible" : "hidden";
    });
    // The wash behind the text follows the photo underneath it.
    const darkW = (SCENES[seg].dark ? 1 - T : 0) + (SCENES[seg + 1].dark ? T : 0);
    if (shadeDarkRef.current) shadeDarkRef.current.style.opacity = darkW.toFixed(3);
    if (shadeLightRef.current) shadeLightRef.current.style.opacity = (1 - darkW).toFixed(3);
    if (meterRef.current) meterRef.current.style.transform = `scaleY(${(P / (SCENES.length - 1)).toFixed(3)})`;
    const near = Math.round(P);
    setScene((x) => (x === near ? x : near));
    void flying;
  };

  useEffect(() => {
    if (!ready) return;
    const sc = scrollRef.current;
    if (!sc) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(draw);
    };
    on();
    sc.addEventListener("scroll", on, { passive: true });
    const ro = new ResizeObserver(on);
    ro.observe(sc);
    return () => {
      sc.removeEventListener("scroll", on);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
    // draw reads only refs; it is safe to bind once per load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  // The replay scrolls down through both dissolves and back up.
  useEffect(() => {
    const sc = scrollRef.current;
    if (!sc || !ready) return;
    let stop: (() => void) | null = null;
    const timers: number[] = [];
    sc.scrollTop = 0;
    const max = () => sc.scrollHeight - sc.clientHeight;
    timers.push(window.setTimeout(() => (stop = scrollToEased(sc, max() / 2, 2600)), 900));
    timers.push(window.setTimeout(() => (stop = scrollToEased(sc, max(), 2600)), 4600));
    timers.push(window.setTimeout(() => (stop = scrollToEased(sc, max() * 0.25, 2200)), 8400));
    const cancel = () => {
      timers.forEach(clearTimeout);
      stop?.();
    };
    if (full) sc.addEventListener("wheel", cancel, { once: true, passive: true });
    return () => {
      cancel();
      sc.removeEventListener("wheel", cancel);
    };
  }, [playKey, ready, full]);

  const jump = (k: number) => {
    const sc = scrollRef.current;
    if (!sc) return;
    scrollToEased(sc, ((sc.scrollHeight - sc.clientHeight) * k) / (SCENES.length - 1), 1800);
  };

  return (
    <div className={cx(t.frame, s.px, !SCENES[scene].dark && s.light)}>
      <div ref={scrollRef} className={cx(t.scroller, full && t.free)}>
        <div className={s.track} style={{ height: `${SCENES.length * 120}%` }}>
          <div ref={stageRef} className={s.stage}>
            {!ready && <img className={s.first} src={SCENES[0].img} alt="" />}
            <canvas ref={canvasRef} className={s.canvas} aria-hidden="true" />
            <span ref={shadeDarkRef} className={s.shade} aria-hidden="true" />
            <span ref={shadeLightRef} className={cx(s.shade, s.shadeLight)} style={{ opacity: 0 }} aria-hidden="true" />
            {SCENES.map((sc, k) => (
              <div
                key={k}
                ref={(el) => {
                  textRefs.current[k] = el;
                }}
                className={cx(s.copy, !sc.dark && s.copyLight)}
                style={k ? { opacity: 0, visibility: "hidden" } : undefined}
              >
                <small>{sc.kick}</small>
                <h3>
                  {sc.title[0]}
                  <br />
                  <em>{sc.title[1]}</em>
                </h3>
                <p>{sc.text}</p>
                {k === SCENES.length - 1 && (
                  <button type="button" className={s.book}>
                    Book an assessment
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      <header className={s.bar}>
        <b>Northline</b>
        <nav>
          {["Running", "How it works", "Book"].map((x, k) => (
            <button key={x} type="button" className={cx(scene === k && s.on)} onClick={() => jump(k)}>
              {x}
            </button>
          ))}
        </nav>
      </header>
      <span className={s.meter} aria-hidden="true">
        <i ref={meterRef} />
      </span>
      <p className={s.hint} aria-hidden="true">
        Scroll {scene < SCENES.length - 1 ? "↓" : "↑"}
      </p>
    </div>
  );
}
