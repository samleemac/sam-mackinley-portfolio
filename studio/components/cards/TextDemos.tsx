"use client";

import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { photo, useDeck } from "./deck";
import d from "./deck.module.css";
import s from "./text.module.css";

/* ------------------------------------------------------------------ */
/* Text reveal, one: a line on a photo, and the rest of what they said comes  */
/* up on a card.                                                              */
/* ------------------------------------------------------------------ */

const SAID = [
  { img: "ph-paris", short: "I cried at an arch.", long: "Nobody took a photo of me doing it, which is how I knew these were the right people.", who: "Bea, Paris in March" },
  { img: "ph-newyork", short: "We never found the queue.", long: "Everywhere we went there was a side door and somebody called Frank.", who: "Dev, New York in May" },
  { img: "ph-madrid", short: "Dinner was at eleven.", long: "At night. I’m 63. I’ve moved my whole life three hours later and I won’t be moving it back.", who: "Marian, Madrid in June" },
];

export function QuoteDemo({ playKey, full }: DemoProps) {
  const { frameRef, on, card, ghost } = useDeck(playKey, full, { tour: [0, 2, 1], hold: 2200 });
  return (
    <div ref={frameRef} className={cx(t.frame, s.qu)}>
      <div className={d.pg}>
        <div className={d.head}>
          <h2>Six people. No flag on a stick.</h2>
          <p>Seis Maletas</p>
        </div>
        <div className={d.row}>
          {SAID.map((x, i) => (
            <button key={x.img} {...card(i)} className={cx(d.card, s.said, on === i && s.on)}>
              <img src={photo(x.img)} alt="" />
              <span className={s.short}>{x.short}</span>
              <span className={s.slip}>
                <b>{x.short}</b>
                {x.long}
                <em>{x.who}</em>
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
/* Text reveal, two: a short biography, a word at a time. They're chairs.     */
/* ------------------------------------------------------------------ */

const CHAIRS = [
  { img: "chr-carballa", name: "Carballa", job: "Kitchen, since 1998", bio: "Heard every row this family’s had and never taken a side. Creaks when somebody’s lying.", c: "#ffd9a0", k: "#7a3d06" },
  { img: "chr-duna", name: "Duna", job: "Office", bio: "One piece of ash, bent once. Doesn’t do lunch. Would like you to sit up.", c: "#c9e3d3", k: "#134a35" },
  { img: "chr-lua", name: "Lúa", job: "Next to the fire", bio: "Says you can have five minutes. Nobody’s ever had five minutes.", c: "#ffc4c4", k: "#7d1c2c" },
  { img: "chr-faro", name: "Faro", job: "The end of the bar", bio: "Tall, no back to him, knows everybody. Best before midnight.", c: "#cfd8ff", k: "#1c2b78" },
];

export function BioDemo({ playKey, full }: DemoProps) {
  const { frameRef, on, card, ghost } = useDeck(playKey, full, { tour: [0, 2, 3, 1], hold: 2100 });
  return (
    <div ref={frameRef} className={cx(t.frame, s.bi)}>
      <div className={d.pg}>
        <div className={d.head}>
          <h2>Meet the chairs.</h2>
          <p>Made by hand at Tabúa</p>
        </div>
        <div className={cx(d.row, s.four)}>
          {CHAIRS.map((x, i) => (
            <button key={x.img} {...card(i)} className={cx(d.card, s.chair, on === i && s.on)} style={{ "--c": x.c, "--k": x.k } as React.CSSProperties}>
              <span className={s.tile}>
                <img src={photo(x.img)} alt="" />
                <span className={s.bio}>
                  {x.bio.split(" ").map((w, j) => (
                    <span key={j} style={{ "--i": j } as React.CSSProperties}>
                      <i>{w}</i>{" "}
                    </span>
                  ))}
                </span>
              </span>
              <span className={s.who}>
                <b>{x.name}</b>
                {x.job}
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
/* Text reveal, three: the small print drops out and one enormous word goes   */
/* past instead.                                                              */
/* ------------------------------------------------------------------ */

const ROOMS = [
  { h: "Recording", tags: ["Bands", "Choirs", "One man and an accordion"], big: "Again" },
  { h: "Mixing", tags: ["Records", "Radio", "Fixing what your cousin did"], big: "Louder" },
  { h: "Voice-over", tags: ["Adverts", "Audiobooks", "Lifts"], big: "Doors closing" },
];

export function LoudDemo({ playKey, full }: DemoProps) {
  const { frameRef, on, card, ghost } = useDeck(playKey, full, { tour: [1, 0, 2], hold: 2300 });
  return (
    <div ref={frameRef} className={cx(t.frame, s.lo)}>
      <div className={d.pg}>
        <div className={d.head}>
          <h2>Estudio Ruído</h2>
          <p>Three rooms, very thick walls</p>
        </div>
        <div className={cx(d.row, s.stack)}>
          {ROOMS.map((x, i) => (
            <button key={x.h} {...card(i)} className={cx(d.card, s.loud, on === i && s.on)}>
              <span className={s.top}>
                {x.h}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 12h18M14 5l7 7-7 7" />
                </svg>
              </span>
              <span className={s.tags}>
                {x.tags.map((y, j) => (
                  <span key={y} style={{ "--i": j } as React.CSSProperties}>
                    {y}
                  </span>
                ))}
              </span>
              <span className={s.big} aria-hidden="true">
                <span>
                  {[0, 1].map((n) => (
                    <i key={n}>{`${x.big} `.repeat(x.big.length > 8 ? 3 : 5)}</i>
                  ))}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
      {ghost}
    </div>
  );
}
