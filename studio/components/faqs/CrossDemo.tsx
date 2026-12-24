"use client";

import { useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import s from "./cross.module.css";

/* ------------------------------------------------------------------ */
/* Q5. One word each. The questions are the clues and every answer is a  */
/* single word, because it can be. Press a clue and a biro fills it in,  */
/* with the longer version underneath for anyone who wants it. Or type   */
/* your guess first: people can't leave one of these alone.              */
/* ------------------------------------------------------------------ */

type Entry = { n: number; dir: "Across" | "Down"; x: number; y: number; word: string; clue: string; more: string };
const WORDS: Entry[] = [
  { n: 4, dir: "Across", x: 0, y: 3, word: "ELEVEN", clue: "When you have to be out", more: "Leave your bags with us and have the rest of the day." },
  { n: 7, dir: "Across", x: 4, y: 7, word: "STAIRS", clue: "There are forty of these, and no lift", more: "There’s a landing where you can pretend to admire the view. If forty’s too many, ask for one of the two rooms downstairs." },
  { n: 1, dir: "Down", x: 5, y: 0, word: "MIDNIGHT", clue: "When we go to bed", more: "You’ll have your own key, so come in when you like. Third stair creaks." },
  { n: 2, dir: "Down", x: 0, y: 1, word: "FREE", clue: "What the parking is", more: "It’s round the back, past the hens. They’ll move." },
  { n: 3, dir: "Down", x: 2, y: 1, word: "BREAKFAST", clue: "Included, and not a buffet", more: "Eggs how you like them and bread from next door, from half past seven until the bread runs out." },
  { n: 5, dir: "Down", x: 7, y: 3, word: "NOTHING", clue: "What it costs to cancel", more: "Any time up to two days before. After that it’s one night, because we’ll have bought your eggs." },
  { n: 6, dir: "Down", x: 9, y: 5, word: "YES", clue: "Can the dog come?", more: "He gets his own towel. Please use his and not ours." },
  { n: 7, dir: "Down", x: 4, y: 7, word: "SEA", clue: "What every room looks at", more: "Number four has to lean a bit, and costs a bit less." },
];
const SIZE = 10;
const at = (e: Entry, i: number) => (e.dir === "Across" ? `${e.x + i},${e.y}` : `${e.x},${e.y + i}`);
const CELLS = new Map<string, { ch: string; n?: number }>();
for (const e of WORDS)
  [...e.word].forEach((ch, i) => {
    const k = at(e, i);
    CELLS.set(k, { ch, n: i ? CELLS.get(k)?.n : e.n });
  });

export function CrossDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const penRef = useRef<HTMLSpanElement>(null);
  const [sel, setSel] = useState(-1);
  const [ink, setInk] = useState<string[]>([]);
  const [done, setDone] = useState<number[]>([]);
  const [guess, setGuess] = useState("");
  const [verdict, setVerdict] = useState("");
  const [booked, setBooked] = useState(false);
  const st = useRef({
    cell: 40,
    gx: 0,
    gy: 0,
    x: { x: 0, v: 0 } as Spring,
    y: { x: 0, v: 0 } as Spring,
    a: { x: 0, v: 0 } as Spring,
    to: { x: 0, y: 0, a: 0 },
    job: null as null | { w: number; i: number; wait: number },
    scratch: 0,
    t: 0,
  });

  const place = () => {
    const c = st.current;
    const p = penRef.current;
    if (!p) return;
    // The nib jiggles while it's writing.
    const jx = c.scratch * Math.sin(c.t * 61) * c.cell * 0.13;
    const jy = c.scratch * Math.sin(c.t * 47) * c.cell * 0.17;
    p.style.transform = `translate(${(c.x.x + jx).toFixed(1)}px, ${(c.y.x + jy).toFixed(1)}px) rotate(${c.a.x.toFixed(3)}rad)`;
  };

  const rest = () => {
    const c = st.current;
    // Put down across the black corner, where it isn't in anybody's way.
    c.to = { x: c.gx + c.cell * 6.35, y: c.gy + c.cell * 1.35, a: 0.9 };
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    c.t += dt;
    const j = c.job;
    if (j) {
      const e = WORDS[j.w];
      if (j.i < e.word.length) {
        const [x, y] = at(e, j.i).split(",").map(Number);
        c.to = { x: c.gx + (x + 0.5) * c.cell, y: c.gy + (y + 0.62) * c.cell, a: -0.06 + (x / SIZE) * 0.14 };
        const near = Math.hypot(c.x.x - c.to.x, c.y.x - c.to.y) < c.cell * 0.55;
        c.scratch += ((near ? 1 : 0) - c.scratch) * (1 - Math.exp(-dt * 30));
        if (near) {
          j.wait -= dt;
          if (j.wait <= 0) {
            const k = at(e, j.i);
            setInk((v) => (v.includes(k) ? v : [...v, k]));
            j.i++;
            j.wait = 0.1;
          }
        }
      } else {
        const w = j.w;
        setDone((v) => (v.includes(w) ? v : [...v, w]));
        c.job = null;
        rest();
      }
    } else c.scratch *= Math.exp(-dt * 20);
    spring(c.x, c.to.x, 420, 36, dt);
    spring(c.y, c.to.y, 420, 36, dt);
    spring(c.a, c.to.a, 160, 20, dt);
    place();
    return !!c.job || !settled(c.x, c.to.x, 0.1) || !settled(c.y, c.to.y, 0.1) || !settled(c.a, c.to.a, 0.002) || c.scratch > 0.01;
  });

  useFrameSize(frameRef, () => {
    const c = st.current;
    const g = gridRef.current;
    if (!g) return;
    c.cell = g.offsetWidth / SIZE;
    c.gx = g.offsetLeft;
    c.gy = g.offsetTop;
    frameRef.current?.style.setProperty("--cell", `${c.cell}px`);
    if (!c.job) rest();
    c.x = { x: c.to.x, v: 0 };
    c.y = { x: c.to.y, v: 0 };
    c.a = { x: c.to.a, v: 0 };
    place();
  });

  const write = (i: number, said = "") => {
    const c = st.current;
    // Finish the one it was in the middle of.
    if (c.job) {
      const e = WORDS[c.job.w];
      const w = c.job.w;
      const all = [...e.word].map((_, k) => at(e, k));
      setInk((v) => [...new Set([...v, ...all])]);
      setDone((v) => (v.includes(w) ? v : [...v, w]));
      c.job = null;
    }
    setSel(i);
    setGuess("");
    setVerdict(said);
    if (i < 0 || done.includes(i)) return;
    if (still()) {
      setInk((v) => [...new Set([...v, ...[...WORDS[i].word].map((_, k) => at(WORDS[i], k))])]);
      setDone((v) => [...v, i]);
      return;
    }
    c.job = { w: i, i: 0, wait: 0.05 };
    wake();
  };

  /** Letters typed with a clue in focus are a guess at it. */
  const type = (i: number, key: string) => {
    if (done.includes(i) || st.current.job) return false;
    const e = WORDS[i];
    const cur = sel === i ? guess : "";
    if (key === "Backspace") {
      setSel(i);
      setGuess(cur.slice(0, -1));
      return true;
    }
    if (!/^[a-z]$/i.test(key)) return false;
    const next = cur + key.toUpperCase();
    setSel(i);
    setVerdict("");
    if (next.length < e.word.length) setGuess(next);
    else write(i, next === e.word ? "Spot on." : "Good try.");
    return true;
  };

  useReset(playKey, () => {
    st.current.job = null;
    setInk([]);
    setDone([]);
    setSel(-1);
    setGuess("");
    setVerdict("");
    setBooked(false);
    rest();
    wake();
  });

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(1000);
    for (const [i, hold] of [[5, 3300], [1, 3000], [4, 3100], [0, 2200], [2, 2400], [6, 1700], [7, 1400], [3, 1500]]) {
      await g.move(f.querySelector(`[data-clue="${i}"]`), 600);
      await g.click();
      await g.wait(hold);
    }
  });

  const e = sel >= 0 ? WORDS[sel] : null;
  const lit = e ? [...e.word].map((_, i) => at(e, i)) : [];
  const all = done.length === WORDS.length;
  return (
    <div ref={frameRef} className={cx(t.frame, s.cr)}>
      <header className={s.head}>
        <p className={s.brand}>Hotel Dos Faros</p>
        <p className={s.no}>Quick crossword, No. 1</p>
      </header>
      <h3 className={s.title}>Everything people ring to ask, in one word.</h3>
      <div ref={gridRef} className={s.grid} aria-hidden="true">
        {Array.from({ length: SIZE * SIZE }, (_, i) => {
          const k = `${i % SIZE},${Math.floor(i / SIZE)}`;
          const c = CELLS.get(k);
          if (!c) return <span key={k} />;
          const g = lit.indexOf(k);
          const wob = ((i * 37) % 11) - 5;
          return (
            <span
              key={k}
              className={cx(s.cell, g >= 0 && s.lit)}
              onClick={() => {
                const w = WORDS.findIndex((v, n) => !done.includes(n) && [...v.word].some((_, q) => at(v, q) === k));
                write(w >= 0 ? w : WORDS.findIndex((v) => [...v.word].some((_, q) => at(v, q) === k)));
              }}
            >
              {c.n && <small>{c.n}</small>}
              {ink.includes(k) ? (
                <b style={{ "--r": `${wob}deg`, "--dx": `${wob * 0.6}%` } as CSSProperties}>{c.ch}</b>
              ) : g >= 0 && guess[g] ? (
                <b className={s.pencil}>{guess[g]}</b>
              ) : null}
            </span>
          );
        })}
      </div>
      <div className={s.clues}>
        {(["Across", "Down"] as const).map((dir) => (
          <section key={dir}>
            <h4>{dir}</h4>
            <ol>
              {WORDS.map(
                (w, i) =>
                  w.dir === dir && (
                    <li key={w.word}>
                      <button
                        type="button"
                        data-clue={i}
                        aria-expanded={sel === i && done.includes(i)}
                        className={cx(done.includes(i) && s.done)}
                        onClick={() => write(i)}
                        onKeyDown={(ev) => {
                          if (!ev.metaKey && !ev.ctrlKey && !ev.altKey && type(i, ev.key)) ev.preventDefault();
                        }}
                      >
                        <b>{w.n}</b>
                        <span>
                          {w.clue} ({w.word.length})
                        </span>
                      </button>
                    </li>
                  ),
              )}
            </ol>
          </section>
        ))}
      </div>
      <div className={s.more} aria-live="polite">
        {e && done.includes(sel) ? (
          <p key={sel}>
            {verdict && <i>{verdict} </i>}
            <b>{e.word[0] + e.word.slice(1).toLowerCase()}.</b> {e.more}
          </p>
        ) : (
          <p key="how" className={s.how}>
            {e ? "" : "Press a clue for the answer, or type your guess first."}
          </p>
        )}
        {all && (
          <button type="button" onClick={() => setBooked(true)}>
            {booked ? "Demo only" : "Book a room"}
          </button>
        )}
      </div>
      <span ref={penRef} className={s.pen} aria-hidden="true">
        <svg viewBox="0 0 60 420">
          <path d="M30 0L36 26H24Z" fill="#c9a24a" />
          <path d="M23 26H37L42 62H18Z" fill="#e9edf5" />
          <rect x="18" y="62" width="24" height="262" fill="#eef2fa" />
          <rect x="26" y="40" width="7" height="272" rx="3" fill="#1a3dc4" />
          <rect x="20" y="62" width="4" height="262" fill="#fff" />
          <rect x="37" y="62" width="5" height="262" fill="#b9c4dc" />
          <path d="M16 318H44V398Q44 412 30 412Q16 412 16 398Z" fill="#1a3dc4" />
          <path d="M40 322H50V384Q50 390 45 390Q40 390 40 384Z" fill="#1431a0" />
          <rect x="19" y="324" width="5" height="76" rx="2.5" fill="#6f8cf5" />
        </svg>
      </span>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
