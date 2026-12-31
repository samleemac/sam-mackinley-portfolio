"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { useReset } from "../navs/showpiece";
import s from "./quiet.module.css";

/* Soft minimal. A house with no signal, where the longer people stay the     */
/* less they write. Each press is a few more nights: the review gets shorter, */
/* the moon gets fuller and the page empties out.                             */

const STAYS = [
  { nights: 1, who: "Raquel", say: "Lovely place, but be warned: there’s no signal, no wifi and no television. We checked our phones all evening anyway. My husband found one bar on top of the water tank and stood up there for an hour." },
  { nights: 2, who: "Tomás and Inés", say: "By the second evening we’d stopped looking for a signal. We played cards, badly, until about ten." },
  { nights: 3, who: "Olga", say: "Slept nine hours. Read a whole book. I’d forgotten I could." },
  { nights: 5, who: "Bieito", say: "There’s a wall you can sit on. I’d recommend the wall." },
  { nights: 7, who: "Carme", say: "Didn’t do much. Did it slowly." },
  { nights: 10, who: "Antón", say: "Good wall." },
  { nights: 14, who: "Noa", say: "Mm." },
];
const NIGHTS = ["", "One night", "Two nights", "Three nights", "", "Five nights", "", "A week", "", "", "Ten nights", "", "", "", "Two weeks"];

/** The lit part of the moon, from a sliver at 0 to full at 1. */
function moon(lit: number) {
  const r = 50;
  const x = r * Math.abs(1 - 2 * lit);
  // The outer edge is always the right-hand half; the inner one bulges either way.
  return `M50 0A${r} ${r} 0 0 1 50 100A${x} ${r} 0 0 ${lit > 0.5 ? 1 : 0} 50 0Z`;
}

export function QuietDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const [at, setAt] = useState(0);
  const stay = STAYS[at];
  const last = at === STAYS.length - 1;

  useReset(playKey, () => setAt(0));

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(2600);
    await g.move(moreRef.current, 1200);
    for (let i = 1; i < STAYS.length; i++) {
      await g.click();
      await g.wait(i < 3 ? 2400 : 1900);
    }
    await g.wait(1200);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.qt)} style={{ "--n": at / (STAYS.length - 1) } as React.CSSProperties}>
      <i className={s.wash} aria-hidden="true" />
      <header className={s.top}>
        <span>Casa Calada</span>
        <span>No signal since 1890</span>
      </header>

      <svg className={s.moon} viewBox="-6 -6 112 112" aria-hidden="true">
        <circle cx="50" cy="50" r="50" />
        {STAYS.map((x, i) => (
          <path key={x.nights} d={moon(x.nights / 14)} className={cx(i === at && s.on)} />
        ))}
      </svg>

      <div className={s.middle} aria-live="polite">
        <blockquote key={`${playKey}-${at}`}>
          <p>
            {stay.say.split(" ").map((w, i) => (
              <span key={i} style={{ animationDelay: `${0.5 + i * 0.055}s` }}>
                {w}{" "}
              </span>
            ))}
          </p>
          <footer style={{ animationDelay: `${0.9 + stay.say.split(" ").length * 0.055}s` }}>
            {stay.who}. {NIGHTS[stay.nights]}.
          </footer>
        </blockquote>
      </div>

      <button ref={moreRef} type="button" className={s.more} onClick={() => setAt(last ? 0 : at + 1)}>
        {last ? "Go home" : "Stay a bit longer"}
      </button>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
