"use client";

/* eslint-disable @next/next/no-img-element -- cup stickers, sized by their boxes */

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { scrollToEased } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { m, useReset, useScroll } from "./shared";
import s from "./test4.module.css";

/* ================================================================== */
/* 8. Overheard at the counter                                         */
/* A ring of the drinks people ordered (shot from above with Higgsfield) turns as  */
/* you scroll, like a lazy Susan on the counter. The cup at the front  */
/* grows, steams and says its piece in a speech bubble, and the whole  */
/* shop changes to that cup's colour. Tap the cup for a little wiggle  */
/* and a burst of beans.                                               */
/* ================================================================== */

const CUPS = [
  {
    cup: "cupx-flatwhite",
    bg: "#f6a25e",
    ink: "#3b1f0e",
    text: "Came in for one flat white. Stayed for three and learned the barista's whole life story.",
    name: "Marta",
    drink: "Oat flat white",
  },
  {
    cup: "cupx-cortado",
    iced: true,
    bg: "#f4bfc8",
    ink: "#4a1626",
    text: "The cortado is so good I've started planning my walks around it.",
    name: "Dev",
    drink: "Iced cortado, no sugar",
  },
  {
    cup: "cupx-iced",
    iced: true,
    bg: "#a9dcc0",
    ink: "#0f3b2a",
    text: "They remembered my order on my second visit. Second! I'm a regular now, apparently.",
    name: "Lucía",
    drink: "Iced latte",
  },
  {
    cup: "cupx-cappuccino",
    bg: "#f2dc94",
    ink: "#3d300a",
    text: "Best croissant this side of the river, and nobody judges you for getting two.",
    name: "Tom",
    drink: "Cappuccino and a croissant",
  },
  {
    cup: "cupx-mocha",
    bg: "#9fd3ae",
    ink: "#123a1f",
    text: "My dog gets a biscuit, I get a mocha. Everyone goes home happy.",
    name: "Ana (and Bruno)",
    drink: "Mocha, one dog biscuit",
  },
  {
    cup: "cupx-decaf",
    bg: "#f3c08f",
    ink: "#3e220a",
    text: "Ordered a decaf by mistake. Still the best coffee I had all week.",
    name: "Sofía",
    drink: "Decaf latte, by accident",
  },
];
const N = CUPS.length;
const BEANS = Array.from({ length: 12 }, (_, i) => i);

export function CounterDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const stop = useRef<() => void>(() => {});
  const { p, w: W, h: H } = useScroll(scRef);
  const [pop, setPop] = useState(0);
  useReset(playKey, scRef, stop);

  const spin = p * (N - 1); // how many cups have come round
  const front = Math.round(spin) % N;
  const C = CUPS[front];

  const goTo = (i: number) => {
    const sc = scRef.current;
    if (!sc) return;
    stop.current();
    stop.current = scrollToEased(sc, ((sc.scrollHeight - sc.clientHeight) * i) / (N - 1), 900);
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scRef.current;
    const root = frameRef.current;
    if (!sc || !root) return;
    await g.wait(1300);
    const cup = root.querySelector<HTMLElement>("[data-front]");
    if (cup) {
      await g.move(cup, 800);
      await g.click();
      await g.wait(1300);
    }
    const max = sc.scrollHeight - sc.clientHeight;
    for (let i = 1; i < N; i++) {
      stop.current = scrollToEased(sc, (max * i) / (N - 1), 1100);
      await g.wait(2100);
    }
  });

  // The ring: an ellipse lying on the counter, the front cup at the bottom.
  const tall = H > W;
  const rx = Math.min(W * (tall ? 0.4 : 0.36), 600);
  const ry = rx * (tall ? 0.26 : 0.17);
  const cupBase = Math.min(W * (tall ? 0.36 : 0.16), H * 0.3, 240);

  return (
    <div ref={frameRef} className={cx(t.frame, s.co)} style={{ ["--bg" as string]: C.bg, ["--ink" as string]: C.ink }}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <div className={s.coTrack}>
          <div className={s.coStage}>
            <header className={s.coBar}>
              <b>pingo</b>
              <span>Neighbourhood coffee in Lugo, since 2016</span>
              <a className={s.coOrder}>Order ahead</a>
            </header>
            <h3 className={s.coTitle}>Overheard at the counter</h3>

            <div className={s.coRing} aria-hidden="true">
              {CUPS.map((c, i) => {
                const a = ((i - spin) / N) * Math.PI * 2;
                const x = Math.sin(a) * rx;
                const depth = Math.cos(a); // 1 at the front
                const y = depth * ry;
                const sc = 0.42 + 0.68 * Math.pow((depth + 1) / 2, 1.6); // the front cup stands well out
                const isFront = i === front;
                return (
                  <button
                    key={c.cup}
                    type="button"
                    tabIndex={-1}
                    data-front={isFront || undefined}
                    className={cx(s.coCup, isFront && s.front, isFront && pop % 2 === 1 && s.wig)}
                    style={{
                      // The cups at the back fade out, so the bubble only ever points at the front one.
                      opacity: +Math.max(0, Math.min(1, (depth + 0.55) / 0.5)).toFixed(3),
                      width: `${cupBase.toFixed(1)}px`,
                      transform: `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${sc.toFixed(3)})`,
                      zIndex: Math.round(depth * 10) + 20,
                      filter: `saturate(${(0.7 + 0.3 * sc).toFixed(2)}) brightness(${(0.85 + 0.15 * sc).toFixed(2)})`,
                    }}
                    onClick={() => isFront && setPop((v) => v + 1)}
                  >
                    <img src={m(c.cup)} alt="" />
                    {isFront && (
                      <>
                        {!("iced" in c) && (
                          <span className={s.steam}>
                            <i />
                            <i />
                            <i />
                          </span>
                        )}
                        <span key={pop} className={s.beans}>
                          {pop > 0 &&
                            BEANS.map((b) => (
                              <i key={b} style={{ ["--a" as string]: `${(b / BEANS.length) * 360}deg`, ["--d" as string]: `${70 + (b % 3) * 26}%` }} />
                            ))}
                        </span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>

            <figure key={front} className={s.coBubble} aria-live="polite">
              <span className={s.coStars} aria-label="5 out of 5">
                ★★★★★
              </span>
              <blockquote>{C.text}</blockquote>
              <figcaption>
                <b>{C.name}</b>
                <span>{C.drink}</span>
              </figcaption>
            </figure>

            <nav className={s.coDots} aria-label="Reviews">
              {CUPS.map((c, i) => (
                <button key={c.cup} type="button" aria-label={`Review from ${c.name}`} aria-current={i === front} onClick={() => goTo(i)} />
              ))}
            </nav>

            <div className={s.coTicker} aria-hidden="true">
              <div>
                {[0, 1].map((k) => (
                  <span key={k}>
                    ★ 4.9 from 1,200 regulars ★ oat milk at no extra cost ★ dogs very welcome ★ open from 7:30 ★ pastries out of the oven at 8 ★{" "}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
