"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { still, useLoop, useReset } from "../navs/showpiece";
import s from "./reel.module.css";

/* Dark premium. The whole FAQ laid out like a timeline, each answer as long  */
/* as it takes to read, so people can see it's under a minute before they     */
/* start. Play it, drag along it, or press the one question you came for.     */

const QA = [
  ["Does it open DWG files?", "Yes, back to 1997. It saves them too, so the engineer needn’t know."],
  ["Will it run on my laptop?", "If it can play a film, yes. Mac and Windows."],
  ["Can two of us draw at once?", "Up to twelve. You’ll see each other’s cursors, which takes some getting used to."],
  ["What if the internet goes?", "Keep drawing. It catches up when the internet does."],
  ["How much is it?", "€19 a month each. Students pay nothing until they’re paid."],
  ["Who owns the drawings?", "You do. We can’t even open them."],
  ["How long to learn it?", "A morning, if you’ve drawn before. A week, if you haven’t."],
  ["And if I hate it?", "Leave whenever you like, and take every file with you."],
] as const;

const PACE = 3.7; // words a second, a comfortable read
const PARTS = QA.map(([q, a], i) => {
  const words = a.split(" ");
  const len = 0.9 + words.length / PACE + 0.7;
  return { q, words, len, i, at: 0 };
});
PARTS.reduce((sum, p) => {
  p.at = sum;
  return sum + p.len;
}, 0);
const TOTAL = PARTS[PARTS.length - 1].at + PARTS[PARTS.length - 1].len;
const stamp = (v: number) => `0:${String(Math.floor(v)).padStart(2, "0")}`;

export function ReelDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const playRef = useRef<HTMLButtonElement>(null);
  const answerRef = useRef<HTMLParagraphElement>(null);
  const qs = useRef<Array<HTMLButtonElement | null>>([]);
  const time = useRef(PARTS[0].len - 0.05);
  const playing = useRef(false);
  const drag = useRef(false);
  const [on, setOn] = useState(0);
  const [run, setRun] = useState(false);

  /** Puts the page where the clock is. Only a new question costs a render. */
  const show = () => {
    const now = time.current;
    const i = PARTS.findLastIndex((p) => now >= p.at);
    const part = PARTS[Math.max(0, i)];
    headRef.current?.style.setProperty("left", `${(now / TOTAL) * 100}%`);
    if (timeRef.current) timeRef.current.textContent = stamp(now);
    railRef.current?.setAttribute("aria-valuenow", String(Math.round(now)));
    if (part.i !== on) setOn(part.i);
    const read = (now - part.at - 0.9) * PACE;
    const spans = answerRef.current?.children;
    if (spans && part.i === on) for (let k = 0; k < spans.length; k++) (spans[k] as HTMLElement).dataset.read = read > k ? "1" : "0";
  };

  const wake = useLoop(frameRef, (dt) => {
    if (playing.current && !drag.current) {
      time.current += dt;
      if (time.current >= TOTAL - 0.05) {
        time.current = TOTAL - 0.05;
        playing.current = false;
        setRun(false);
      }
    }
    show();
    return playing.current;
  });
  useEffect(() => {
    wake();
  }, [on, wake]);

  const play = (yes: boolean) => {
    if (yes && time.current >= TOTAL - 0.1) time.current = 0;
    playing.current = yes;
    setRun(yes);
    wake();
  };
  const seek = (v: number) => {
    time.current = Math.min(TOTAL - 0.05, Math.max(0, v));
    wake();
  };
  /** One question: read it to its end, then stop there. */
  const jump = (i: number) => {
    play(false);
    seek(PARTS[i].at + PARTS[i].len - 0.05);
  };
  const scrub = (e: { clientX: number; clientY: number }) => {
    const el = railRef.current;
    if (el) seek((localPoint(el, e.clientX, e.clientY).x / el.offsetWidth) * TOTAL);
  };

  useReset(playKey, () => {
    time.current = still() ? PARTS[0].len - 0.05 : 0;
    play(false);
  });

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const frame = frameRef.current;
    const rail = railRef.current;
    if (!frame || !rail) return;
    const spot = (v: number): [number, number] => {
      const b = frame.getBoundingClientRect();
      const r = rail.getBoundingClientRect();
      return [(r.left - b.left + r.width * v) / b.width, (r.top - b.top + r.height * 0.4) / b.height];
    };
    await g.wait(800);
    await g.move(playRef.current, 900);
    await g.click();
    await g.wait(6400);
    await g.move(spot(time.current / TOTAL), 700);
    g.down();
    await g.move(spot(0.56), 1600);
    g.up();
    await g.wait(3600);
    await g.move(qs.current[7], 900);
    await g.click();
    await g.wait(2000);
  });

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.rl)}
      onPointerMove={(e) => drag.current && scrub(e)}
      onPointerUp={() => (drag.current = false)}
      onPointerCancel={() => (drag.current = false)}
    >
      <header className={s.top}>
        <b>
          <svg viewBox="0 0 22 22" aria-hidden="true">
            <path d="M2 3v16M20 3v16M2 11h18" />
          </svg>
          Cota
        </b>
        <span>Drawing software for architects</span>
        <button type="button" className={s.get} onClick={() => jump(4)}>
          Try it free
        </button>
      </header>

      <div className={s.body}>
        <div className={s.side}>
          <h3>Every question we get, in {Math.round(TOTAL)} seconds.</h3>
          <ul>
            {PARTS.map((p) => (
              <li key={p.q}>
                <button
                  ref={(el) => {
                    qs.current[p.i] = el;
                  }}
                  type="button"
                  aria-pressed={on === p.i}
                  onClick={() => jump(p.i)}
                >
                  <span>{p.q}</span>
                  <i>{Math.round(p.len)}s</i>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className={s.stage} aria-live="off">
          <p className={s.q}>{PARTS[on].q}</p>
          <p ref={answerRef} className={s.a} key={on}>
            {PARTS[on].words.map((w, i) => (
              <span key={i}>{w} </span>
            ))}
          </p>
        </div>
      </div>

      <div className={s.deck}>
        <button ref={playRef} type="button" className={s.play} onClick={() => play(!playing.current)} aria-label={run ? "Pause" : "Play all the answers"}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            {run ? <path d="M5 3h3.5v14H5zM11.5 3H15v14h-3.5z" /> : <path d="M5 2.5v15l12-7.5z" />}
          </svg>
        </button>
        <div
          ref={railRef}
          className={s.rail}
          role="slider"
          tabIndex={0}
          aria-label="Where you are in the answers"
          aria-valuemin={0}
          aria-valuemax={Math.round(TOTAL)}
          aria-valuenow={0}
          aria-valuetext={PARTS[on].q}
          onPointerDown={(e) => {
            drag.current = true;
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // The replay's pointer isn't a real one, so there's nothing to capture.
            }
            scrub(e);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowUp") jump(Math.min(QA.length - 1, on + 1));
            else if (e.key === "ArrowLeft" || e.key === "ArrowDown") jump(Math.max(0, on - 1));
            else return;
            e.preventDefault();
          }}
        >
          {PARTS.map((p) => (
            <i key={p.q} className={cx(on === p.i && s.on)} style={{ left: `${(p.at / TOTAL) * 100}%`, width: `${(p.len / TOTAL) * 100}%` }}>
              <span>{Math.round(p.len)}</span>
            </i>
          ))}
          <b ref={headRef} aria-hidden="true" />
        </div>
        <p className={s.time}>
          <span ref={timeRef}>0:00</span> / {stamp(Math.round(TOTAL))}
        </p>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
