"use client";

/* eslint-disable @next/next/no-img-element -- demo screenshots, sized by their boxes */
import { useCallback, useRef } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { useSectionScroll } from "../transitions/useSectionScroll";
import { damp, useLoop } from "./smooth";
import s from "./features.module.css";

const img = (path: string) => `/studio${path}`;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeOutQuint = (v: number) => 1 - Math.pow(1 - v, 5);

/**
 * Scroll position as a 0 to 1 progress that glides instead of jumping: the
 * scroll sets a goal and a short loop eases toward it, so wheel notches and
 * trackpad flicks both come out smooth.
 */
function useGlidingProgress(draw: (p: number, dt: number) => boolean, rate = 8) {
  const state = useRef({ cur: 0, goal: 0, snap: true });
  const kick = useLoop((dt) => {
    const st = state.current;
    st.cur = st.snap ? st.goal : damp(st.cur, st.goal, rate, dt);
    st.snap = false;
    const more = draw(st.cur, dt);
    return more || Math.abs(st.goal - st.cur) > 0.0004;
  });
  const set = useCallback(
    (p: number, snap = false) => {
      const st = state.current;
      st.goal = p;
      if (snap) st.snap = true;
      kick();
    },
    [kick],
  );
  return { set, kick, state };
}

/* ------------------------------------------------------------------ */
/* M1. Photo column: on a dark section the words stay put while a      */
/* column of pictures runs up past them, faster than the page. Each    */
/* picture brightens as it crosses the middle, and the point the words  */
/* are making lights up in step.                                       */
/* ------------------------------------------------------------------ */

const COLUMN = [
  { src: "/work/ellevie-phone.jpg", w: 8.5, ratio: "3 / 4", x: 3, d: 0.6 },
  { src: "/work/james-inner.jpg", w: 11.5, ratio: "4 / 3", x: 0.5, d: -0.4 },
  { src: "/work/recipy-phone.jpg", w: 8.5, ratio: "3 / 4", x: 4, d: 0.9 },
  { src: "/work/routes2change-inner.jpg", w: 11.5, ratio: "16 / 10", x: 1, d: -0.7 },
  { src: "/work/wrangle.jpg", w: 10, ratio: "1 / 1", x: 2.5, d: 0.3 },
  { src: "/work/james-phone.jpg", w: 8.5, ratio: "3 / 4", x: 1.5, d: -0.2 },
  { src: "/work/ellevie-inner.jpg", w: 11.5, ratio: "4 / 3", x: 0, d: 0.7 },
  { src: "/work/routes2change-phone.jpg", w: 8.5, ratio: "3 / 4", x: 4, d: -0.6 },
  { src: "/work/torc.jpg", w: 11, ratio: "4 / 3", x: 1.5, d: 0.4 },
  { src: "/work/recipy-inner.jpg", w: 11.5, ratio: "16 / 10", x: 0.5, d: -0.3 },
  { src: "/work/yoyogi.jpg", w: 10, ratio: "1 / 1", x: 3, d: 0.5 },
];

const POINTS = [
  { dt: "Designed to fit", dd: "Your look, your words, your customers, not a theme with your logo on it." },
  { dt: "Built to load fast", dd: "Quick on any phone, easy to find on Google, simple to update." },
  { dt: "Looked after", dd: "Hosting, fixes and fresh pages, from the same person who built it." },
];

export function PhotoColumnDemo({ playKey, full }: DemoProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const columnRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const photos = useRef<Array<HTMLImageElement | null>>([]);
  const points = useRef<Array<HTMLDivElement | null>>([]);
  const lit = useRef(-1);

  const { set } = useGlidingProgress((p) => {
    const column = columnRef.current;
    const stage = stageRef.current;
    if (!column || !stage) return false;
    const H = stage.clientHeight;
    // The column runs its whole length past the words while the page
    // scrolls under two screens: well over the page's own speed.
    const travel = Math.max(0, column.offsetHeight - H * 0.92);
    const shift = -p * travel;
    column.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0)`;
    photos.current.forEach((el, i) => {
      if (!el) return;
      // A little extra drift each, so the column has depth, not one slab.
      const drift = p * COLUMN[i].d * H * 0.05;
      const mid = el.offsetTop + el.offsetHeight / 2 + shift + drift - H / 2;
      const near = 1 - Math.min(1, Math.abs(mid) / (H * 0.62));
      const eased = near * near * (3 - 2 * near);
      el.style.transform = `translate3d(0, ${drift.toFixed(2)}px, 0) scale(${(0.93 + 0.07 * eased).toFixed(4)})`;
      el.style.opacity = (0.38 + 0.62 * eased).toFixed(3);
    });
    const step = Math.min(POINTS.length - 1, Math.floor(p * POINTS.length * 0.999));
    points.current.forEach((el, i) => {
      if (!el) return;
      el.style.setProperty("--fill", clamp(p * POINTS.length - i).toFixed(4));
    });
    if (step !== lit.current) {
      lit.current = step;
      points.current.forEach((el, i) => el?.classList.toggle(s.m1lit, i === step));
    }
    if (thumbRef.current) thumbRef.current.style.transform = `translate3d(0, ${(p * 200).toFixed(2)}%, 0)`;
    return false;
  }, 7);

  const { scrollerRef } = useSectionScroll(
    (el) => {
      const max = Math.max(1, el.scrollHeight - el.clientHeight);
      set(el.scrollTop / max);
    },
    (el) => el.scrollHeight - el.clientHeight,
    4200,
    playKey,
  );

  return (
    <div className={cx(t.frame, s.m1)}>
      <div ref={scrollerRef} className={cx(t.scroller, full && t.free)}>
        <div className={s.m1track}>
          <div ref={stageRef} className={s.m1stage}>
            <div className={s.m1text}>
              <p className={s.m1lede}>
                Every site I build starts with the people it&rsquo;s for: the regulars, the
                first-timers, and the ones comparing three tabs at midnight. The work is:
              </p>
              <dl className={s.m1list}>
                {POINTS.map((point, i) => (
                  <div
                    key={point.dt}
                    ref={(el) => {
                      points.current[i] = el;
                    }}
                    className={i === 0 ? s.m1lit : undefined}
                  >
                    <dt>
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      {point.dt}
                    </dt>
                    <dd>{point.dd}</dd>
                  </div>
                ))}
              </dl>
              <span className={s.m1btn}>
                See the work <i>↗</i>
              </span>
            </div>

            <div className={s.m1colWrap} aria-hidden="true">
              <div ref={columnRef} className={s.m1col}>
                {COLUMN.map((photo, i) => (
                  <img
                    key={photo.src}
                    ref={(el) => {
                      photos.current[i] = el;
                    }}
                    src={img(photo.src)}
                    alt=""
                    style={{ width: `${photo.w}cqw`, aspectRatio: photo.ratio, marginLeft: `${photo.x}cqw` }}
                  />
                ))}
              </div>
            </div>

            <span className={s.m1bar} aria-hidden="true">
              <span ref={thumbRef} />
            </span>
            <span className={s.m1pill}>
              <i>‹ ›</i> All projects ↗
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* M2. Scatter entrance: pictures burst out from behind a centred      */
/* title as the section scrolls in, untwisting as they land, then keep */
/* drifting apart. Each sits at its own depth, so they shift with the  */
/* pointer like layers.                                                */
/* ------------------------------------------------------------------ */

const SCATTER = [
  { src: "/work/ellevie-phone.jpg", x: -0.35, y: -0.2, w: 14, ratio: "3 / 4", rot: -9, depth: 0.7 },
  { src: "/work/wrangle.jpg", x: -0.12, y: -0.37, w: 19, ratio: "16 / 10", rot: 7, depth: 0.4 },
  { src: "/work/routes2change-phone.jpg", x: 0.14, y: -0.36, w: 12, ratio: "3 / 4", rot: -7, depth: 0.6 },
  { src: "/work/recipy-phone.jpg", x: 0.36, y: -0.17, w: 14, ratio: "3 / 4", rot: -6, depth: 0.85 },
  { src: "/work/yoyogi.jpg", x: -0.36, y: 0.24, w: 20, ratio: "16 / 10", rot: 5, depth: 1 },
  { src: "/work/torc.jpg", x: -0.1, y: 0.38, w: 18, ratio: "16 / 10", rot: 8, depth: 0.5 },
  { src: "/work/james-phone.jpg", x: 0.14, y: 0.36, w: 12, ratio: "3 / 4", rot: -4, depth: 0.95 },
  { src: "/work/faye.jpg", x: 0.36, y: 0.25, w: 20, ratio: "16 / 10", rot: 10, depth: 0.35 },
];

export function ScatterDemo({ playKey, full }: DemoProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const centreRef = useRef<HTMLDivElement>(null);
  const shots = useRef<Array<HTMLSpanElement | null>>([]);
  const mouse = useRef({ x: 0, y: 0, gx: 0, gy: 0 });

  const { set, kick } = useGlidingProgress((p, dt) => {
    const stage = stageRef.current;
    if (!stage) return false;
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const m = mouse.current;
    m.x = damp(m.x, m.gx, 5, dt);
    m.y = damp(m.y, m.gy, 5, dt);
    SCATTER.forEach((shot, i) => {
      const node = shots.current[i];
      if (!node) return;
      // Each picture leaves the centre a beat after the one before, eases
      // out to its place, then keeps spreading slowly with the scroll.
      const v = easeOutQuint(clamp((p - i * 0.03) / 0.55));
      const spread = v * (1 + 0.1 * p);
      const scale = (0.18 + 0.82 * v) * (0.9 + 0.14 * shot.depth);
      const rot = shot.rot * (2.6 - 2.2 * v);
      const px = m.x * shot.depth * W * 0.03;
      const py = m.y * shot.depth * H * 0.03;
      node.style.transform = `translate3d(${(shot.x * W * spread + px).toFixed(2)}px, ${(shot.y * H * spread + py).toFixed(2)}px, 0) translate(-50%, -50%) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      node.style.opacity = clamp(v * 2.4).toFixed(3);
    });
    const centre = centreRef.current;
    if (centre) {
      const k = 1.08 - 0.08 * easeOutQuint(clamp(p / 0.6));
      centre.style.transform = `translate3d(${(-m.x * W * 0.008).toFixed(2)}px, ${(-m.y * H * 0.008).toFixed(2)}px, 0) translate(-50%, -50%) scale(${k.toFixed(4)})`;
    }
    return Math.abs(m.x - m.gx) > 0.001 || Math.abs(m.y - m.gy) > 0.001;
  }, 7);

  const { scrollerRef } = useSectionScroll(
    (el) => {
      const max = Math.max(1, el.scrollHeight - el.clientHeight);
      set(el.scrollTop / max);
    },
    (el) => el.scrollHeight - el.clientHeight,
    3400,
    playKey,
  );

  return (
    <div
      className={cx(t.frame, s.m2)}
      onPointerMove={(e) => {
        if (e.pointerType === "touch") return;
        const stage = stageRef.current;
        if (!stage) return;
        const r = stage.getBoundingClientRect();
        mouse.current.gx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        mouse.current.gy = ((e.clientY - r.top) / r.height - 0.5) * 2;
        kick();
      }}
      onPointerLeave={() => {
        mouse.current.gx = 0;
        mouse.current.gy = 0;
        kick();
      }}
    >
      <div ref={scrollerRef} className={cx(t.scroller, full && t.free)}>
        <div className={s.m2track}>
          <div ref={stageRef} className={s.m2stage}>
            <div className={s.m2shots} aria-hidden="true">
              {SCATTER.map((shot, i) => (
                <span
                  key={shot.src}
                  ref={(node) => {
                    shots.current[i] = node;
                  }}
                  className={s.m2shot}
                  style={{ width: `${shot.w}cqw`, zIndex: Math.round(shot.depth * 10) }}
                >
                  <img src={img(shot.src)} alt="" style={{ aspectRatio: shot.ratio }} />
                </span>
              ))}
            </div>
            <div ref={centreRef} className={s.m2center}>
              <span className={s.m2label}>Selected work</span>
              <h3 className={s.m2title}>Sites with a sense of place</h3>
              <span className={s.m2btn}>See all projects ↗</span>
              <span className={s.m2arrow} aria-hidden="true">
                ↓
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
