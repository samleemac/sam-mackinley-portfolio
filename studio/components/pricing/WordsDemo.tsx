"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { still, useFrameSize, useReset } from "../navs/showpiece";
import s from "./words.module.css";

/* Swiss style. Translators who charge by the word, so the sentence is the    */
/* price list: cross a word out and the bill, which is the biggest thing on   */
/* the page and the only red one, comes down nine cents.                      */

const TEXT = "We would be absolutely delighted to very warmly invite you to come and see our brand new boat.";
const INTO = [
  { id: "English", cents: 9 },
  { id: "French", cents: 9 },
  { id: "German", cents: 11 },
  { id: "Portuguese", cents: 8 },
];
const euros = (c: number) => (c / 100).toFixed(2);

/** Runs a number to its new value instead of jumping there. */
function useCount(to: number) {
  const [v, setV] = useState(to);
  const from = useRef(to);
  useEffect(() => {
    const a = from.current;
    if (a === to) return;
    let raf = 0;
    const start = performance.now();
    const ms = still() ? 1 : 260;
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / ms);
      from.current = a + (to - a) * (1 - (1 - k) ** 3);
      setV(from.current);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return v;
}

export function WordsDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const words = useRef<Array<HTMLButtonElement | null>>([]);
  const intoRef = useRef<Array<HTMLButtonElement | null>>([]);
  const sendRef = useRef<HTMLButtonElement>(null);
  const [text, setText] = useState(TEXT);
  const [writing, setWriting] = useState(false);
  const [cut, setCut] = useState<number[]>([]);
  const [into, setInto] = useState(0);
  const [rush, setRush] = useState(false);
  const [sent, setSent] = useState(false);
  const [size, setSize] = useState(0);

  const list = text.split(/\s+/).filter(Boolean);
  const count = list.length - cut.length;
  const cents = count * INTO[into].cents * (rush ? 1.5 : 1);
  const shown = useCount(cents);
  const saved = cut.length * INTO[into].cents * (rush ? 1.5 : 1);

  useFrameSize(frameRef, (w, h) => setSize(w * 10000 + h));

  // The sentence is set as large as its box allows, however long it is.
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    let lo = 18;
    let hi = Math.min(150, box.clientHeight);
    for (let i = 0; i < 9; i++) {
      const mid = (lo + hi) / 2;
      box.style.setProperty("--fs", `${mid}px`);
      const kid = box.firstElementChild as HTMLElement;
      if (kid.scrollHeight > box.clientHeight + 1 || kid.scrollWidth > box.clientWidth + 1) hi = mid;
      else lo = mid;
    }
    box.style.setProperty("--fs", `${Math.floor(lo)}px`);
  }, [text, size, writing]);

  const strike = (i: number) => {
    setSent(false);
    setCut((c) => (c.includes(i) ? c.filter((x) => x !== i) : c.length < list.length - 1 ? [...c, i] : c));
  };

  useReset(playKey, () => {
    setText(TEXT);
    setWriting(false);
    setCut([]);
    setInto(0);
    setRush(false);
    setSent(false);
  });

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(900);
    for (const i of [3, 6, 7, 11, 12, 15]) {
      await g.move(words.current[i], i === 3 ? 800 : 380);
      await g.click();
      await g.wait(260);
    }
    await g.wait(700);
    await g.move(intoRef.current[2], 700);
    await g.click();
    await g.wait(800);
    await g.move(intoRef.current[0], 400);
    await g.click();
    await g.wait(500);
    await g.move(sendRef.current, 600);
    await g.click();
    await g.wait(1800);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.wd)}>
      <div className={s.page}>
        <header className={s.top}>
          <b>Verba</b>
          <span>Translators, by the word</span>
          <span className={s.tel}>600 555 014</span>
        </header>

        <div ref={boxRef} className={s.box}>
          {writing ? (
            <textarea
              ref={areaRef}
              className={s.area}
              aria-label="What do you need translated?"
              value={text}
              maxLength={220}
              autoFocus
              onChange={(e) => {
                setText(e.target.value);
                setCut([]);
              }}
            />
          ) : (
            <p className={s.line}>
              {list.map((w, i) => (
                <span key={`${i}-${w}`}>
                  <button
                    ref={(el) => {
                      words.current[i] = el;
                    }}
                    type="button"
                    className={s.word}
                    aria-pressed={cut.includes(i)}
                    aria-label={`${w}, ${cut.includes(i) ? "put it back" : "cross it out"}`}
                    onClick={() => strike(i)}
                  >
                    {w}
                  </button>{" "}
                </span>
              ))}
            </p>
          )}
        </div>

        <div className={s.under}>
          <p>{cut.length ? `${cut.length} crossed out. That’s €${euros(saved)} back.` : "Cross a word out and it’s free."}</p>
          <button
            type="button"
            onClick={() => {
              if (writing && !text.trim()) setText(TEXT);
              setWriting(!writing);
              setSent(false);
            }}
          >
            {writing ? "Done" : "Write your own"}
          </button>
        </div>

        <p className={s.price} aria-live="polite">
          <span className="visually-hidden">€{euros(cents)}</span>
          <span aria-hidden="true">
            <small>€</small>
            {euros(shown)}
          </span>
        </p>

        <dl className={s.table}>
          <div>
            <dt>Words</dt>
            <dd className={s.num}>{count}</dd>
          </div>
          <div>
            <dt>Into</dt>
            <dd role="group" aria-label="Into">
              {INTO.map((l, i) => (
                <button
                  key={l.id}
                  ref={(el) => {
                    intoRef.current[i] = el;
                  }}
                  type="button"
                  aria-pressed={into === i}
                  onClick={() => setInto(i)}
                >
                  {l.id}
                </button>
              ))}
            </dd>
          </div>
          <div>
            <dt>Back by</dt>
            <dd role="group" aria-label="Back by">
              <button type="button" aria-pressed={!rush} onClick={() => setRush(false)}>
                Thursday
              </button>
              <button type="button" aria-pressed={rush} onClick={() => setRush(true)}>
                Tomorrow, plus half
              </button>
            </dd>
          </div>
          <div className={s.each}>
            <dt>Each</dt>
            <dd>{INTO[into].cents * (rush ? 1.5 : 1)} cents. No minimum.</dd>
          </div>
          <div className={s.last}>
            <button ref={sendRef} type="button" className={s.send} onClick={() => setSent(true)}>
              {sent ? `Got it. Back by ${rush ? "tomorrow" : "Thursday"}.` : "Send it over"}
              <span aria-hidden="true">{sent ? "✓" : "→"}</span>
            </button>
          </div>
        </dl>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
