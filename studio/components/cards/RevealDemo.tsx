"use client";

import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { photo, useDeck } from "./deck";
import d from "./deck.module.css";
import s from "./reveal.module.css";

/* ------------------------------------------------------------------ */
/* Image reveal: three numbers, until you point at one. Then the photo opens  */
/* in a circle from wherever the pointer came in, and the map draws the way.  */
/* ------------------------------------------------------------------ */

const NEAR = [
  { n: 4, img: "ph-lisbon-dome", name: "The white dome", way: "M150 236C190 214 214 226 236 196S268 150 300 146", x: 300, y: 146 },
  { n: 11, img: "ph-lisbon-tower", name: "The bell tower", way: "M150 236C210 262 290 214 356 226S470 178 520 196", x: 520, y: 196 },
  { n: 25, img: "ph-boardwalk", name: "The beach, if you’re quick", way: "M150 236C250 292 380 262 500 268S700 214 802 232", x: 802, y: 232 },
];

export function CircleDemo({ playKey, full }: DemoProps) {
  const { frameRef, on, card, ghost } = useDeck(playKey, full, { tour: [1, 2, 0], hold: 2000 });
  return (
    <div ref={frameRef} className={cx(t.frame, s.ci)}>
      <svg className={s.map} viewBox="0 0 960 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path className={s.sea} d="M0 330V292C90 286 150 304 238 300S360 316 452 306 610 322 716 300 880 300 960 272V330Z" />
        <path className={s.hills} d="M-10 150C80 96 160 134 236 96S420 60 500 104 690 70 780 112 900 90 980 120M-10 192C90 142 170 182 262 140S430 116 512 152 690 124 786 160 900 142 980 168M40 90C140 40 220 78 300 46S470 24 560 58 720 30 830 58" />
        {NEAR.map((x, i) => (
          <g key={x.name} className={cx(s.trail, on === i && s.on)}>
            <path d={x.way} pathLength={1} />
            <circle cx={x.x} cy={x.y} r="7" />
          </g>
        ))}
        <circle className={s.home} cx="150" cy="236" r="11" />
        <circle cx="150" cy="236" r="4.5" fill="#f3efdf" />
      </svg>
      <div className={d.pg}>
        <div className={cx(d.head, s.head)}>
          <h2>You won’t need the car.</h2>
          <p>Casa Miradouro</p>
        </div>
        <div className={cx(d.row, s.row)}>
          {NEAR.map((x, i) => (
            <button key={x.name} {...card(i)} className={cx(d.card, s.near, on === i && s.on)}>
              <span className={s.face}>
                <Words x={x} />
              </span>
              <span className={s.pic} aria-hidden="true">
                <img src={photo(x.img)} alt="" />
                <Words x={x} />
              </span>
            </button>
          ))}
        </div>
      </div>
      {ghost}
    </div>
  );
}

const Words = ({ x }: { x: (typeof NEAR)[number] }) => (
  <>
    <span className={s.num}>
      {x.n}
      <small>minutes on foot</small>
    </span>
    <span className={s.what}>{x.name}</span>
  </>
);
