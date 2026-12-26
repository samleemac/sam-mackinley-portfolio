"use client";

import { useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { photo, useDeck } from "./deck";
import d from "./deck.module.css";
import s from "./linked.module.css";

/** Which one's showing, and which was before it, so one can cover the other. */
function useLast(on: number) {
  const [pair, setPair] = useState([on, on]);
  if (pair[0] !== on) setPair([on, pair[0]]);
  return pair[0] === on ? pair[1] : pair[0];
}

/* ------------------------------------------------------------------ */
/* Linked preview, one: a timetable. Land on a row and the poster for it      */
/* grows out of the corner of the last one, over on the other side.           */
/* ------------------------------------------------------------------ */

const SLOTS = [
  { at: "10.00", h: "Drawing a lighthouse", p: "Harder than a lighthouse should be", img: "pc-lighthouse" },
  { at: "11.30", h: "Two inks, one house", p: "What happens when you can’t afford three", img: "pc-cove" },
  { at: "13.00", h: "Lunch, in stripes", p: "Bring your own coffee pot", img: "pc-breakfast" },
  { at: "16.00", h: "Posters for bedrooms", p: "And why nobody buys the big one", img: "pc-room" },
];

export function TimesDemo({ playKey, full }: DemoProps) {
  const { frameRef, on, card, ghost } = useDeck(playKey, full, { tour: [1, 2, 3, 0], hold: 1500, stay: 0 });
  const was = useLast(on);
  return (
    <div ref={frameRef} className={cx(t.frame, s.ti)}>
      <div className={d.pg}>
        <h2>Poster Day</h2>
        <p className={s.when}>One Saturday, one shed, ninety chairs</p>
        <div className={s.wall} aria-hidden="true">
          {SLOTS.map((x, i) => (
            <img key={x.img} src={photo(x.img)} alt="" className={cx(i === on ? s.new : i === was && s.old)} />
          ))}
        </div>
        <div className={s.list}>
          {SLOTS.map((x, i) => (
            <button key={x.at} {...card(i)} className={cx(d.card, s.slot, on === i && s.on)}>
              <em>{x.at}</em>
              <span className={s.sx}>
                <b>{x.h}</b>
                {x.p}
              </span>
              <span className={s.th}>
                <img src={photo(x.img)} alt="" />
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
/* Linked preview, two: articles on one side, and the photo for each rises    */
/* like a blind on the other while the last one is pushed up and out.         */
/* ------------------------------------------------------------------ */

const READS = [
  { img: "cafe-house-a", at: "50% 50%", tag: "Rooms", h: "A kitchen should have one chair nobody’s allowed to move" },
  { img: "gh-window", at: "50% 60%", tag: "Light", h: "In defence of the small window" },
  { img: "sh-room", at: "60% 50%", tag: "Walls", h: "We painted it grey, and then we painted it back" },
];

export function BlindDemo({ playKey, full }: DemoProps) {
  const { frameRef, on, card, ghost } = useDeck(playKey, full, { tour: [1, 2, 0], hold: 1900, stay: 0 });
  const was = useLast(on);
  return (
    <div ref={frameRef} className={cx(t.frame, s.bd)}>
      <div className={d.pg}>
        <h2>Slow rooms</h2>
        <p className={s.when}>A magazine about staying in</p>
        <div className={s.wall} aria-hidden="true">
          {READS.map((x, i) => (
            <span key={x.img} className={cx(i === on ? s.new : i === was && s.old)}>
              <img src={photo(x.img)} alt="" style={{ objectPosition: x.at }} />
            </span>
          ))}
        </div>
        <div className={s.list}>
          {READS.map((x, i) => (
            <button key={x.img} {...card(i)} className={cx(d.card, s.read, on === i && s.on)}>
              <em>{x.tag}</em>
              <b>{x.h}</b>
            </button>
          ))}
        </div>
      </div>
      {ghost}
    </div>
  );
}
