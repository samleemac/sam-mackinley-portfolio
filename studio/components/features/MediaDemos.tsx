"use client";

/* eslint-disable @next/next/no-img-element -- demo screenshots, sized by their boxes */
import { useRef } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { useSectionScroll } from "../transitions/useSectionScroll";
import s from "./features.module.css";

const img = (path: string) => `/studio${path}`;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (v: number) => 1 - Math.pow(1 - v, 3);

/* ------------------------------------------------------------------ */
/* M1. Photo column: on a dark section the words stay put while a      */
/* column of pictures runs up past them, faster than the page.         */
/* ------------------------------------------------------------------ */

const COLUMN = [
  { src: "/work/ellevie-phone.jpg", w: 8.5, ratio: "3 / 4", x: 3 },
  { src: "/work/james-inner.jpg", w: 11.5, ratio: "4 / 3", x: 0.5 },
  { src: "/work/recipy-phone.jpg", w: 8.5, ratio: "3 / 4", x: 4 },
  { src: "/work/routes2change-inner.jpg", w: 11.5, ratio: "16 / 10", x: 1 },
  { src: "/work/wrangle.jpg", w: 10, ratio: "1 / 1", x: 2.5 },
  { src: "/work/james-phone.jpg", w: 8.5, ratio: "3 / 4", x: 1.5 },
  { src: "/work/ellevie-inner.jpg", w: 11.5, ratio: "4 / 3", x: 0 },
  { src: "/work/routes2change-phone.jpg", w: 8.5, ratio: "3 / 4", x: 4 },
  { src: "/work/torc.jpg", w: 11, ratio: "4 / 3", x: 1.5 },
  { src: "/work/recipy-inner.jpg", w: 11.5, ratio: "16 / 10", x: 0.5 },
  { src: "/work/yoyogi.jpg", w: 10, ratio: "1 / 1", x: 3 },
];

export function PhotoColumnDemo({ playKey, full }: DemoProps) {
  const columnRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);

  const { scrollerRef } = useSectionScroll(
    (el) => {
      const column = columnRef.current;
      if (!column) return;
      const max = Math.max(1, el.scrollHeight - el.clientHeight);
      const p = el.scrollTop / max;
      // The column runs its whole length past the words while the page
      // scrolls under two screens: well over the page's own speed.
      const travel = Math.max(0, column.offsetHeight - el.clientHeight * 0.92);
      column.style.transform = `translate3d(0, ${(-p * travel).toFixed(1)}px, 0)`;
      if (thumbRef.current) thumbRef.current.style.transform = `translateY(${(p * 200).toFixed(1)}%)`;
    },
    (el) => el.scrollHeight - el.clientHeight,
    3600,
    playKey,
  );

  return (
    <div className={cx(t.frame, s.m1)}>
      <div ref={scrollerRef} className={cx(t.scroller, full && t.free)}>
        <div className={s.m1track}>
          <div className={s.m1stage}>
            <div className={s.m1text}>
              <p className={s.m1lede}>
                Every site I build starts with the people it&rsquo;s for: the regulars, the
                first-timers, and the ones comparing three tabs at midnight. The work is:
              </p>
              <dl className={s.m1list}>
                <div>
                  <dt>Designed to fit</dt>
                  <dd>Your look, your words, your customers, not a theme with your logo on it.</dd>
                </div>
                <div>
                  <dt>Built to load fast</dt>
                  <dd>Quick on any phone, easy to find on Google, simple to update.</dd>
                </div>
                <div>
                  <dt>Looked after</dt>
                  <dd>Hosting, fixes and fresh pages, from the same person who built it.</dd>
                </div>
              </dl>
              <span className={s.m1btn}>
                See the work <i>↗</i>
              </span>
            </div>

            <div className={s.m1colWrap} aria-hidden="true">
              <div ref={columnRef} className={s.m1col}>
                {COLUMN.map((photo) => (
                  <img
                    key={photo.src}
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
/* title as the section scrolls in, then keep drifting apart.          */
/* ------------------------------------------------------------------ */

const SCATTER = [
  { src: "/work/ellevie-phone.jpg", x: -0.29, y: -0.31, w: 9 },
  { src: "/work/wrangle.jpg", x: 0.19, y: -0.36, w: 10 },
  { src: "/work/yoyogi.jpg", x: -0.36, y: -0.05, w: 8 },
  { src: "/work/recipy-phone.jpg", x: 0.33, y: 0.04, w: 9 },
  { src: "/work/torc.jpg", x: -0.24, y: 0.3, w: 10 },
  { src: "/work/james-phone.jpg", x: 0.06, y: 0.36, w: 9 },
  { src: "/work/faye.jpg", x: 0.27, y: 0.31, w: 8 },
  { src: "/work/routes2change-phone.jpg", x: -0.08, y: -0.4, w: 7 },
];

export function ScatterDemo({ playKey, full }: DemoProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const shots = useRef<Array<HTMLImageElement | null>>([]);

  const { scrollerRef } = useSectionScroll(
    (el) => {
      const stage = stageRef.current;
      if (!stage) return;
      const max = Math.max(1, el.scrollHeight - el.clientHeight);
      const p = el.scrollTop / max;
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      SCATTER.forEach((shot, i) => {
        const node = shots.current[i];
        if (!node) return;
        // Each picture leaves the centre a beat after the one before, eases
        // out to its place, then keeps spreading slowly with the scroll.
        const v = easeOut(clamp((p - i * 0.035) / 0.5));
        const spread = v * (1 + 0.22 * p);
        const scale = 0.3 + 0.7 * v;
        node.style.transform = `translate3d(${(shot.x * W * spread).toFixed(1)}px, ${(shot.y * H * spread).toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        node.style.opacity = clamp(v * 2.2).toFixed(3);
      });
    },
    (el) => el.scrollHeight - el.clientHeight,
    3000,
    playKey,
  );

  return (
    <div className={cx(t.frame, s.m2)}>
      <div ref={scrollerRef} className={cx(t.scroller, full && t.free)}>
        <div className={s.m2track}>
          <div ref={stageRef} className={s.m2stage}>
            <div className={s.m2shots} aria-hidden="true">
              {SCATTER.map((shot, i) => (
                <img
                  key={shot.src}
                  ref={(node) => {
                    shots.current[i] = node;
                  }}
                  src={img(shot.src)}
                  alt=""
                  style={{ width: `${shot.w}cqw` }}
                />
              ))}
            </div>
            <div className={s.m2center}>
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
