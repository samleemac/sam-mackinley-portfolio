"use client";

import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { useDeck } from "./deck";
import d from "./deck.module.css";
import s from "./micro.module.css";

/* ------------------------------------------------------------------ */
/* Micro interactions, one: the card you're on takes a bit of room off its    */
/* neighbours, a line of explanation fades up, and the arrow leaves by one     */
/* corner and comes back in at the other.                                      */
/* ------------------------------------------------------------------ */

const DO = [
  { h: "Your tax return", p: "On time, and you’ll never have to open the website." },
  { h: "Payroll", p: "Everybody gets paid on the 28th. Even February." },
  { h: "The shoebox", p: "Receipts in, spreadsheet out. We keep the box." },
];

export function NudgeDemo({ playKey, full }: DemoProps) {
  const { frameRef, on, card, ghost } = useDeck(playKey, full, { tour: [0, 1, 2], hold: 1500 });
  return (
    <div ref={frameRef} className={cx(t.frame, s.nd)}>
      <div className={d.pg}>
        <div className={d.head}>
          <h2>Sums, done by people who like them.</h2>
          <p>Contas Claras</p>
        </div>
        <div className={s.wall} data-hot={on >= 0 ? on : undefined}>
          {DO.map((x, i) => (
            <button key={x.h} {...card(i)} className={cx(d.card, s.job, on === i && s.on)}>
              <b>{x.h}</b>
              <span className={s.p}>{x.p}</span>
              <span className={s.sq} aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M7 17 17 7M9 7h8v8" />
                </svg>
                <svg viewBox="0 0 24 24">
                  <path d="M7 17 17 7M9 7h8v8" />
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

/* ------------------------------------------------------------------ */
/* Micro interactions, two: the picture steps back inside its card, and the   */
/* thing in the picture shows you what it does.                                */
/* ------------------------------------------------------------------ */

const KINDS = [
  { id: "pull", h: "Take it apart", list: ["Repairs", "Copies of lost bits", "Boxes"], c: "#ffd34d", l: "#fff1c2", f: ["#e4572e", "#f3f0e6", "#2d6cdf", "#e4572e", "#f3f0e6", "#2d6cdf", "#f3f0e6", "#e4572e"] },
  { id: "turn", h: "Turn it round", list: ["Puzzles", "Clocks", "Anything with a click"], c: "#8fd3ff", l: "#dcf1ff", f: ["#ff8fb8", "#ffffff", "#ffffff", "#ff8fb8", "#1f3a93", "#ff8fb8", "#ff8fb8", "#1f3a93"] },
  { id: "breathe", h: "Let it breathe", list: ["Lamps", "Mobiles", "Things for babies"], c: "#c5b3ff", l: "#ece6ff", f: ["#13a97b", "#fdf6e3", "#13a97b", "#fdf6e3", "#fdf6e3", "#13a97b", "#ffc23d", "#13a97b"] },
];

export function CubeDemo({ playKey, full }: DemoProps) {
  const { frameRef, on, card, ghost } = useDeck(playKey, full, { tour: [0, 1, 2], hold: 1900 });
  return (
    <div ref={frameRef} className={cx(t.frame, s.cu)}>
      <div className={d.pg}>
        <div className={d.head}>
          <h2>Wooden things that do a thing.</h2>
          <p>Taller Cubo</p>
        </div>
        <div className={d.row}>
          {KINDS.map((x, i) => (
            <button key={x.id} {...card(i)} className={cx(d.card, s.kind, on === i && s.on)} style={{ "--c": x.c, "--l": x.l } as React.CSSProperties}>
              <span className={s.pic}>
                <span className={cx(s.toy, s[x.id])} aria-hidden="true">
                  {[-1, 1].map((y) => (
                    <span key={y} className={s.layer} data-y={y}>
                      {[
                        [-1, -1],
                        [1, -1],
                        [-1, 1],
                        [1, 1],
                      ].map(([a, b], j) => (
                        <span
                          key={j}
                          className={s.bit}
                          style={{ "--a": a, "--b": y, "--z": b, "--f": x.f[(y > 0 ? 4 : 0) + j] } as React.CSSProperties}
                        >
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                      ))}
                    </span>
                  ))}
                </span>
              </span>
              <span className={s.kt}>
                <b>{x.h}</b>
                {x.list.map((y) => (
                  <span key={y}>{y}</span>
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
