"use client";

import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Climb, photo, useDeck } from "./deck";
import d from "./deck.module.css";
import s from "./overlay.module.css";

/* ------------------------------------------------------------------ */
/* UI overlay, one: the photo dims and a small working piece of the product   */
/* turns up on top of it.                                                     */
/* ------------------------------------------------------------------ */

const WEEK = [62, 48, 80, 55, 34, 92, 70];

export function PanelDemo({ playKey, full }: DemoProps) {
  const { frameRef, on, card, ghost } = useDeck(playKey, full, { tour: [0, 1, 2], hold: 2200 });
  return (
    <div ref={frameRef} className={cx(t.frame, s.pa)}>
      <div className={d.pg}>
        <div className={d.head}>
          <h2>Old walls, new heating.</h2>
          <p>Morno</p>
        </div>
        <div className={d.row}>
          <button {...card(0)} className={cx(d.card, s.room, on === 0 && s.on)}>
            <img src={photo("gh-fire")} alt="" />
            <span className={s.name}>The front room</span>
            <span className={s.ui}>
              <span className={s.pill}>
                Right now
                <b>
                  <Climb on={on === 0} from={11} to={20.5} dp={1} />°
                </b>
              </span>
            </span>
            <Plus />
          </button>
          <button {...card(1)} className={cx(d.card, s.room, on === 1 && s.on)}>
            <img src={photo("kt-5")} alt="" />
            <span className={s.name}>The kitchen</span>
            <span className={s.ui}>
              <span className={s.box}>
                <b>On before you’re down</b>
                <span className={s.set}>
                  Half past six
                  <i className={s.sw} />
                </span>
              </span>
            </span>
            <Plus />
          </button>
          <button {...card(2)} className={cx(d.card, s.room, on === 2 && s.on)}>
            <img src={photo("gh-window")} alt="" />
            <span className={s.name}>The cold bedroom</span>
            <span className={s.ui}>
              <span className={s.box}>
                <b>This week, €6.10</b>
                <span className={s.bars}>
                  {WEEK.map((h, i) => (
                    <i key={i} style={{ "--h": `${h}%`, "--i": i } as React.CSSProperties}>
                      {"MTWTFSS"[i]}
                    </i>
                  ))}
                </span>
              </span>
            </span>
            <Plus />
          </button>
        </div>
      </div>
      {ghost}
    </div>
  );
}

const Plus = () => (
  <span className={s.plus} aria-hidden="true">
    <svg viewBox="0 0 24 24">
      <path d="M12 5v14M5 12h14" />
    </svg>
  </span>
);

/* ------------------------------------------------------------------ */
/* UI overlay, two: the photo goes out of focus, and what's behind it is a    */
/* list that ticks itself off.                                                */
/* ------------------------------------------------------------------ */

const TRIPS = [
  {
    img: "trip-kayak",
    name: "What to bring",
    line: "Less than you think",
    top: "In the bag by eight",
    list: [
      ["Boots you’ve already worn", "not the new ones"],
      ["Something for the rain", "it’s Galicia"],
      ["Swimming things", "you’ll wish you had"],
      ["Nothing for lunch", "that’s us"],
    ],
  },
  {
    img: "trip-hero",
    name: "An average Thursday",
    line: "Eleven kilometres, in no hurry",
    top: "Thursday",
    list: [
      ["9.00", "Leave after a second coffee"],
      ["11.30", "The river. Shoes off"],
      ["13.45", "Lunch, and there’s a tablecloth"],
      ["17.00", "Back, bath, feet up"],
    ],
  },
];

export function BlurDemo({ playKey, full }: DemoProps) {
  const { frameRef, on, card, ghost } = useDeck(playKey, full, { tour: [0, 1], hold: 2800 });
  return (
    <div ref={frameRef} className={cx(t.frame, s.bl)}>
      <div className={d.pg}>
        <div className={d.head}>
          <h2>Walking, with the bags sent on.</h2>
          <p>Andar</p>
        </div>
        <div className={d.row}>
          {TRIPS.map((x, i) => (
            <button key={x.img} {...card(i)} className={cx(d.card, s.trip, on === i && s.on)}>
              <img src={photo(x.img)} alt="" />
              <span className={s.cap}>
                <b>{x.name}</b>
                {x.line}
              </span>
              <span className={s.glass}>
                <b>{x.top}</b>
                {x.list.map(([a, b], j) => (
                  <span key={a} className={s.item} style={{ "--i": j } as React.CSSProperties}>
                    <span>
                      <strong>{a}</strong> {b}
                    </span>
                    <svg viewBox="0 0 20 20" aria-hidden="true">
                      <circle cx="10" cy="10" r="9" />
                      <path d="m5.8 10.3 2.9 2.9 5.6-6" />
                    </svg>
                  </span>
                ))}
              </span>
            </button>
          ))}
        </div>
      </div>
      {ghost}
    </div>
  );
}
