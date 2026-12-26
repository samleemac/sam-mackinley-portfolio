"use client";

import { useRef } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { localPoint } from "../features/pointer";
import { useDeck } from "./deck";
import d from "./deck.module.css";
import s from "./back.module.css";

/* ------------------------------------------------------------------ */
/* Background change, one: the card takes a colour, and a pattern runs        */
/* through it as it does.                                                     */
/* ------------------------------------------------------------------ */

const NIGHTS = [
  { day: "Monday", h: "Throwing pots", p: "Bring an apron. Bring a towel. Lower your hopes.", c: "#ffcf5c", b: "#f08a00", ico: "M14 12h20M12 18c-4 8 0 20 6 20h12c6 0 10-12 6-20ZM36 20c8-2 8 10 0 11" },
  { day: "Tuesday", h: "Bread", p: "You go home at ten with a loaf and flour in your ears.", c: "#a9e5c0", b: "#1d9c62", ico: "M8 32c-4-10 4-18 16-18s20 8 16 18c-1 4-31 4-32 0ZM17 20l4 7M25 19l3 7M33 21l1 6" },
  { day: "Thursday", h: "Reading music", p: "It’s only dots. There’s a piano, and nobody’s listening.", c: "#ffb7c9", b: "#dd3d6d", ico: "M18 35V12l18-4v22M18 35a5 4 0 1 1-10 0 5 4 0 0 1 10 0ZM36 30a5 4 0 1 1-10 0 5 4 0 0 1 10 0Z" },
];

export function PatternDemo({ playKey, full }: DemoProps) {
  const { frameRef, on, card, ghost } = useDeck(playKey, full, { tour: [0, 1, 2], hold: 1700 });
  return (
    <div ref={frameRef} className={cx(t.frame, s.pt)}>
      <div className={d.pg}>
        <div className={d.head}>
          <h2>Evening classes, for people who’ve been meaning to.</h2>
          <p>Faísca</p>
        </div>
        <div className={d.row}>
          {NIGHTS.map((x, i) => (
            <button key={x.h} {...card(i)} className={cx(d.card, s.night, on === i && s.on)} style={{ "--c": x.c, "--b": x.b } as React.CSSProperties}>
              <span className={s.ico}>
                <svg viewBox="0 0 48 48" aria-hidden="true">
                  <path d={x.ico} />
                </svg>
              </span>
              <span className={s.reeds} aria-hidden="true">
                {Array.from({ length: 22 }, (_, j) => (
                  <i key={j} style={{ "--i": j, "--w": (0.18 + 0.82 * ((j * 7) % 11) / 11).toFixed(2) } as React.CSSProperties} />
                ))}
              </span>
              <span className={s.text}>
                <em>{x.day}</em>
                <b>{x.h}</b>
                <span>{x.p}</span>
                <strong>Save me a place →</strong>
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
/* Background change, two: a light under the page. It follows the pointer     */
/* across the whole grid and the dots come up where it is.                    */
/* ------------------------------------------------------------------ */

const NEWS = [
  { tag: "Backups", h: "What we did when a goat ate the cable", at: "9 min" },
  { tag: "Passwords", h: "Your dog’s name is a lovely name for a dog", at: "4 min" },
  { tag: "Phishing", h: "Your bank doesn’t say ‘Dearest’", at: "6 min" },
  { tag: "Out of hours", h: "It’s 3am, it’s down, here’s who picks up", at: "5 min" },
];

export function GlowDemo({ playKey, full }: DemoProps) {
  const { frameRef, on, card, ghost } = useDeck(playKey, full, { tour: [0, 1, 3, 2], hold: 1700 });
  const lit = useRef<HTMLDivElement>(null);
  return (
    <div ref={frameRef} className={cx(t.frame, s.gw)}>
      <div className={d.pg}>
        <div className={d.head}>
          <h2>Things that went wrong, for other people.</h2>
          <p>Vixía, looks after your server</p>
        </div>
        <div
          ref={lit}
          className={s.grid}
          data-lit={on >= 0 ? "" : undefined}
          onPointerMove={(e) => {
            const el = lit.current;
            if (!el) return;
            const p = localPoint(el, e.clientX, e.clientY);
            el.style.setProperty("--gx", `${p.x.toFixed(0)}px`);
            el.style.setProperty("--gy", `${p.y.toFixed(0)}px`);
          }}
          onPointerDown={(e) => {
            const el = lit.current;
            if (!el) return;
            const p = localPoint(el, e.clientX, e.clientY);
            el.style.setProperty("--gx", `${p.x.toFixed(0)}px`);
            el.style.setProperty("--gy", `${p.y.toFixed(0)}px`);
          }}
        >
          {NEWS.map((x, i) => (
            <button key={x.h} {...card(i)} className={cx(d.card, s.news, on === i && s.on)}>
              <span className={s.nt}>
                <em>{x.tag}</em>
                <em>{x.at}</em>
              </span>
              <b>{x.h}</b>
              <span className={s.read}>Read it</span>
            </button>
          ))}
        </div>
      </div>
      {ghost}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Background change, three: the sun comes up in the card.                    */
/* ------------------------------------------------------------------ */

const HOURS = [
  { h: "Breakfast", n: "0.8", p: "Runs the kettle, the toaster and the row about the toaster.", g: "#ff9f6b, #ff5f7e 55%, #7b4bd6", y: 34 },
  { h: "Midday", n: "4.6", p: "More than you can use. We sell the rest and you get the money.", g: "#ffe27a, #ffa51f 45%, #ff5a1f", y: 12 },
  { h: "Evening", n: "2.1", p: "Out of the battery, so dinner’s cooked with this afternoon.", g: "#ff8a5c, #c13584 50%, #35237a", y: 30 },
];

export function SunDemo({ playKey, full }: DemoProps) {
  const { frameRef, on, card, ghost } = useDeck(playKey, full, { tour: [0, 1, 2], hold: 1900 });
  return (
    <div ref={frameRef} className={cx(t.frame, s.su)}>
      <div className={d.pg}>
        <div className={d.head}>
          <h2>A day on your roof.</h2>
          <p>Abrente Solar</p>
        </div>
        <div className={d.row}>
          {HOURS.map((x, i) => (
            <button key={x.h} {...card(i)} className={cx(d.card, s.hour, on === i && s.on)} style={{ "--g": x.g, "--y": `${x.y}%` } as React.CSSProperties}>
              <span className={s.sky} />
              <span className={s.sun} />
              <span className={s.kw}>
                {x.n}
                <small>kW</small>
              </span>
              <span className={s.htx}>
                <b>{x.h}</b>
                {x.p}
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
/* Background change, four: what's in the jar drops in behind the jar.        */
/* ------------------------------------------------------------------ */

const LEMON = "M50 4C74 4 92 26 92 50S74 96 50 96 8 74 8 50 26 4 50 4Z";
const JARS = [
  { name: "Tomate", sub: "with nothing else in it", c: "#ffe3d3", on: "#ffc7b0", ink: "#c7301c", dark: "#7d1408", shape: "M50 12C60 2 72 10 66 16 84 14 98 32 95 54 92 80 72 96 50 96S8 80 5 54C2 32 16 14 34 16 28 10 40 2 50 12Z" },
  { name: "Figo", sub: "from the tree by the road", c: "#ebe0f5", on: "#d5b9ef", ink: "#5b2a86", dark: "#34104f", shape: "M46 2h8l3 16C80 30 94 50 92 68 90 88 72 97 50 97S10 88 8 68C6 50 20 30 43 18Z" },
  { name: "Limón", sub: "sharp, like its owner", c: "#fdf3c4", on: "#fbe36b", ink: "#e0a800", dark: "#6b4c00", shape: LEMON },
];
const DROP = [
  [2, 6, 30, -20],
  [66, -4, 34, 24],
  [-8, 48, 34, 12],
  [72, 38, 32, -14],
  [12, 82, 30, 40],
  [62, 78, 36, -30],
];

export function JarDemo({ playKey, full }: DemoProps) {
  const { frameRef, on, card, ghost } = useDeck(playKey, full, { tour: [0, 1, 2], hold: 1900 });
  return (
    <div ref={frameRef} className={cx(t.frame, s.ja)}>
      <div className={d.pg}>
        <div className={d.head}>
          <h2>Conservas Rita</h2>
          <p>Picked Tuesday. In a jar by Wednesday.</p>
        </div>
        <div className={d.row}>
          {JARS.map((x, i) => (
            <button
              key={x.name}
              {...card(i)}
              className={cx(d.card, s.shelf, on === i && s.on)}
              style={{ "--c": x.c, "--o": x.on, "--k": x.ink, "--d": x.dark } as React.CSSProperties}
            >
              <span className={s.board}>
                {DROP.map(([l, tp, w, r], j) => (
                  <svg key={j} viewBox="0 0 100 100" className={s.fruit} style={{ left: `${l}%`, top: `${tp}%`, width: `${w}%`, "--r": `${r}deg`, "--i": j } as React.CSSProperties} aria-hidden="true">
                    <path d={x.shape} />
                  </svg>
                ))}
              </span>
              <svg viewBox="0 0 160 220" className={s.jar} aria-hidden="true">
                <rect x="24" y="8" width="112" height="34" rx="8" fill="#dfe3e6" />
                <path d="M34 10v30M46 10v30M58 10v30M70 10v30M82 10v30M94 10v30M106 10v30M118 10v30" stroke="#b3babf" strokeWidth="3" />
                <rect x="24" y="8" width="112" height="9" rx="4.5" fill="#fff" opacity=".7" />
                <path d="M30 44h100c14 8 20 18 20 34v112a22 22 0 0 1-22 22H32a22 22 0 0 1-22-22V78c0-16 6-26 20-34Z" fill="var(--k)" />
                <path d="M24 74c2-10 6-16 12-20" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" opacity=".55" />
                <path d="M10 92h140v84H10z" fill="#fffaf0" />
                <path d="M10 92h140v8H10zM10 168h140v8H10z" fill="var(--d)" />
                <text x="80" y="136" textAnchor="middle" fill="var(--d)" fontSize="31">
                  {x.name}
                </text>
                <text x="80" y="156" textAnchor="middle" fill="var(--d)" fontSize="13" className={s.gm}>
                  340 g
                </text>
                <path d="M138 84v104" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".3" />
              </svg>
              <span className={s.jt}>
                <b>{x.name}</b>
                {x.sub}
              </span>
              <span className={s.get} aria-hidden="true">
                Take one home
              </span>
            </button>
          ))}
        </div>
      </div>
      {ghost}
    </div>
  );
}
