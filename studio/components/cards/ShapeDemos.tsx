"use client";

import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { photo, useDeck } from "./deck";
import d from "./deck.module.css";
import s from "./shape.module.css";

/* ------------------------------------------------------------------ */
/* Shape change, one: a corner comes off the photo and there's an arrow in    */
/* the space it leaves.                                                       */
/* ------------------------------------------------------------------ */

const ODD = [
  { img: "st-boat", name: "The narrowboat", line: "Four miles an hour, flat out", price: "from £94" },
  { img: "st-barn", name: "The shed with the dog", line: "The dog isn’t extra", price: "from £61" },
];

export function CornerDemo({ playKey, full }: DemoProps) {
  const { frameRef, on, card, ghost } = useDeck(playKey, full, { tour: [0, 1], hold: 1700 });
  return (
    <div ref={frameRef} className={cx(t.frame, s.co)}>
      <div className={d.pg}>
        <div className={d.head}>
          <h2>Two odd places to wake up.</h2>
          <p>Raro Stays</p>
        </div>
        <div className={d.row}>
          {ODD.map((x, i) => (
            <button key={x.img} {...card(i)} className={cx(d.card, s.stay, on === i && s.on)}>
              <span className={s.shot}>
                <span className={s.go} aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M6 18 18 6M8 6h10v10" />
                  </svg>
                </span>
                <span className={s.cut}>
                  <img src={photo(x.img)} alt="" />
                </span>
              </span>
              <span className={s.under}>
                <b>{x.name}</b>
                <em>{x.price}</em>
                <span>{x.line}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
      {ghost}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shape change, two: a flat card turns into the photo, and a bite slides in  */
/* from the side of it.                                                       */
/* ------------------------------------------------------------------ */

const JOBS = [
  { img: "ba-yard-after", at: "50% 50%", tag: "Yard, nine days", h: "Somebody had parked on this since 1974." },
  { img: "ba-garden-after", at: "40% 50%", tag: "Path, four days", h: "Eleven stones and an argument about curves." },
];

export function NotchDemo({ playKey, full }: DemoProps) {
  const { frameRef, on, card, ghost } = useDeck(playKey, full, { tour: [1, 0], hold: 1900 });
  return (
    <div ref={frameRef} className={cx(t.frame, s.no)}>
      <div className={d.pg}>
        <div className={cx(d.head, s.top)}>
          <h2>Lousa lays stone</h2>
          <p>and then you walk on it</p>
        </div>
        <div className={d.row}>
          {JOBS.map((x, i) => (
            <button key={x.img} {...card(i)} className={cx(d.card, s.job, on === i && s.on)}>
              <img src={photo(x.img)} alt="" style={{ objectPosition: x.at }} />
              <span className={s.tag}>{x.tag}</span>
              <span className={s.line}>{x.h}</span>
              <span className={s.more}>See the job</span>
              <span className={s.bite} aria-hidden="true">
                <svg viewBox="0 0 40 200" preserveAspectRatio="none">
                  <path d="M41 0C41 22 4 24 4 48V152C4 176 41 178 41 200Z" />
                </svg>
                <svg viewBox="0 0 24 24" className={s.chev}>
                  <path d="m9 5 7 7-7 7" />
                </svg>
              </span>
            </button>
          ))}
        </div>
      </div>
      {ghost}
    </div>
  );
}
