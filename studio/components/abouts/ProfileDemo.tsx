"use client";

/* eslint-disable @next/next/no-img-element -- demo photo, sized by its box */
import { useLayoutEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { useFrameSize, useReset } from "../navs/showpiece";
import s from "./profile.module.css";

/* Editorial. A magazine profile of a cheesemaker, sent to her for checking.  */
/* Press anything underlined and she puts it right in the margin, in biro.    */

type Bit = string | { say: string; fix: string };
const STORY: Bit[][] = [
  [
    "Marga Xesta has made cheese ",
    { say: "since she was a little girl", fix: "Since 2011. Before that I sold photocopiers." },
    ". She rises ",
    { say: "before the sun", fix: "Twenty past seven." },
    ", crosses the yard in her father’s boots, and greets ",
    { say: "each of her forty cows by name", fix: "Thirty-eight. And two are called Luna." },
    ".",
  ],
  [
    "Her blue is wrapped in chestnut leaves and aged for ninety days in ",
    { say: "a cave behind the house", fix: "It’s the garage. It’s a very good garage." },
    ". Ask her what makes it taste the way it does and she’ll look out at the hills for a while before she answers. ",
    { say: "“Patience,” she says", fix: "I said salt." },
    ".",
  ],
];
const TOTAL = STORY.flat().filter((b) => typeof b !== "string").length;

export function ProfileDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const claims = useRef<Array<HTMLButtonElement | null>>([]);
  const notes = useRef<Array<HTMLParagraphElement | null>>([]);
  const [done, setDone] = useState<number[]>([]);
  const [size, setSize] = useState(0);

  useFrameSize(frameRef, (w, h) => setSize(w * 10000 + h));

  // Each note sits level with the words it's about, pushed down if there's one in the way.
  useLayoutEffect(() => {
    const text = textRef.current;
    if (!text) return;
    let floor = 0;
    for (let i = 0; i < TOTAL; i++) {
      const c = claims.current[i];
      const n = notes.current[i];
      if (!c || !n) continue;
      const y = Math.max(floor, c.offsetTop - 4);
      n.style.top = `${y}px`;
      floor = y + n.offsetHeight + 6;
    }
  }, [size]);

  useReset(playKey, () => setDone([]));

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1000);
    for (let i = 0; i < TOTAL; i++) {
      await g.move(claims.current[i], i ? 600 : 900);
      await g.click();
      await g.wait(1500);
    }
    await g.wait(1200);
  });

  let n = -1;
  const all = done.length === TOTAL;
  return (
    <div ref={frameRef} className={cx(t.frame, s.pf)}>
      <div className={cx(s.scroll, full && s.free)}>
        <header className={s.top}>
          <b>Xesta</b>
          <span>The cheese</span>
          <span>The farm</span>
          <span className={s.here}>About</span>
          <span className={s.right}>Saturdays, ten till one</span>
        </header>
        <div className={s.page}>
          <figure>
            <img src="/studio/media/qx-cow.webp" alt="A chestnut cow in a barn doorway, looking straight at the camera and not smiling" />
            <figcaption>Luna. The other Luna wasn’t available.</figcaption>
          </figure>
          <article>
            <h3>The woman who listens to cheese</h3>
            <p className={s.by}>
              Words by Uxía Barral. <span>Checked by Marga.</span>
            </p>
            <div ref={textRef} className={s.text}>
              {STORY.map((para, pi) => (
                <p key={pi}>
                  {para.map((b, bi) => {
                    if (typeof b === "string") return <span key={bi}>{b}</span>;
                    const i = ++n;
                    const on = done.includes(i);
                    return (
                      <span key={bi}>
                        <button
                          ref={(el) => {
                            claims.current[i] = el;
                          }}
                          type="button"
                          className={cx(s.claim, on && s.on)}
                          aria-expanded={on}
                          onClick={() => setDone((d) => (d.includes(i) ? d.filter((x) => x !== i) : [...d, i]))}
                        >
                          {b.say}
                        </button>
                        {on ? <em className={s.inline}> {b.fix}</em> : null}
                      </span>
                    );
                  })}
                </p>
              ))}
              <div className={s.margin} aria-hidden="true">
                {STORY.flat()
                  .filter((b) => typeof b !== "string")
                  .map((b, i) => (
                    <p
                      key={b.fix}
                      ref={(el) => {
                        notes.current[i] = el;
                      }}
                      className={cx(done.includes(i) && s.on)}
                      style={{ rotate: `${[-2, 1.5, -1, 1, -2.5][i]}deg` }}
                    >
                      {b.fix}
                    </p>
                  ))}
              </div>
            </div>
            <footer className={s.end}>
              <p aria-live="polite">{all ? "Marga says you can print that one." : done.length ? `${done.length} of ${TOTAL} put right.` : "Press anything underlined."}</p>
              <button type="button" onClick={() => setDone(all ? [] : Array.from({ length: TOTAL }, (_, i) => i))}>
                {all ? "Read the nicer version" : "Put it all right"}
              </button>
            </footer>
          </article>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
