"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { CLOSE, OPEN, PEOPLE, findSlots, hm, makeDays, type Day, type Slot } from "./diary";
import s from "./nextslot.module.css";

/* ------------------------------------------------------------------ */
/* N10. Next-slot nav. The Book button says when, and it means it: a    */
/* small diary sits behind it. Say where it hurts and the visit you     */
/* need changes length, so the search runs again for a gap that fits    */
/* and the time in the bar moves. Pick one and it lands in the diary.   */
/* ------------------------------------------------------------------ */

type Spot = { id: string; label: string; x: number; y: number; visit: string; len: number; line: string };
const SPOTS: Spot[] = [
  { id: "neck", label: "Neck", x: 189, y: 92, visit: "Neck and shoulders", len: 30, line: "Usually one or two visits. Bring the pillow story, we've heard them all." },
  { id: "shoulder", label: "Shoulder", x: 172, y: 130, visit: "Shoulder assessment", len: 45, line: "We test the joint first, so you leave knowing what it is." },
  { id: "back", label: "Back", x: 151, y: 196, visit: "Back assessment", len: 60, line: "A full hour, because backs are never only the back." },
  { id: "knee", label: "Knee", x: 205, y: 322, visit: "Knee assessment", len: 45, line: "Bring your running shoes. The wear on them tells us a lot." },
  { id: "calf", label: "Calf", x: 76, y: 325, visit: "Sports massage", len: 30, line: "Half an hour of deep work, then you can run again on Sunday." },
];

/** A runner in thick strokes, mid-stride. */
function Runner({ spot, onPick }: { spot: string | null; onPick: (id: string) => void }) {
  return (
    <div className={s.runner}>
      <svg viewBox="0 0 320 440" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path className={s.far} strokeWidth="27" d="M164 134 L108 160 L88 212" />
          <path className={s.far} strokeWidth="37" d="M146 238 L112 306 L40 344" />
          <path className={s.far} strokeWidth="22" d="M40 344 L30 372" />
          <path strokeWidth="58" d="M172 142 L150 226" />
          <path strokeWidth="26" d="M184 110 L192 84" />
          <path strokeWidth="40" d="M154 238 L206 316 L186 394" />
          <path strokeWidth="24" d="M186 398 L218 404" />
          <path strokeWidth="27" d="M176 132 L212 184 L260 160" />
        </g>
        <circle cx="205" cy="52" r="30" fill="currentColor" />
      </svg>
      {SPOTS.map((p) => (
        <button
          key={p.id}
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          className={cx(s.spot, spot === p.id && s.on)}
          style={{ left: `${(p.x / 320) * 100}%`, top: `${(p.y / 440) * 100}%` }}
          onClick={() => onPick(p.id)}
        />
      ))}
    </div>
  );
}

const pct = (m: number) => ((m - OPEN) / (CLOSE - OPEN)) * 100;

export function NextSlotDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const bookRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const [days, setDays] = useState<Day[]>([]);
  const [spot, setSpot] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState<Slot | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setDays(makeDays(new Date())), 0);
    return () => window.clearTimeout(id);
  }, []);

  const reset = () => {
    setSpot(null);
    setOpen(false);
    setPick(null);
    setDone(false);
  };
  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(reset, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  const chosen = SPOTS.find((x) => x.id === spot);
  const visit = chosen?.visit ?? "First visit";
  const len = chosen?.len ?? 45;
  const slots = findSlots(days, len, null);
  const soonest = slots[0];
  const shown = pick ?? soonest;

  const choose = (id: string) => {
    if (done) return;
    setSpot(id);
    setPick(null);
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(900);
    for (const id of ["neck", "back"]) {
      await g.move(f.querySelector(`[data-spot="${id}"]`), 850);
      await g.click();
      await g.wait(1500);
    }
    await g.move(bookRef.current, 900);
    await g.click();
    await g.wait(900);
    await g.move(f.querySelectorAll("[data-slot]")[1] ?? null, 800);
    await g.click();
    await g.wait(900);
    await g.move(confirmRef.current, 700);
    await g.click();
    await g.wait(2200);
  });

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.ns)}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          setOpen(false);
          bookRef.current?.focus();
        }
      }}
    >
      <header className={s.bar}>
        <b className={s.logo}>Kinetic</b>
        <nav className={s.links}>
          <a>Treatments</a>
          <a>Team</a>
          <a>Prices</a>
        </nav>
        <button ref={bookRef} type="button" className={cx(s.book, done && s.booked)} aria-expanded={open} disabled={!shown} onClick={() => !done && setOpen((o) => !o)}>
          <span>{done ? "✓ Booked" : "Book"}</span>
          {/* Keyed, so a new time rolls in when the answer changes. */}
          <em key={shown ? `${shown.label}${shown.from}` : "none"}>{shown ? `${done || pick ? "" : "next free "}${shown.label} ${hm(shown.from)}` : "…"}</em>
        </button>

        <div className={cx(s.drop, open && s.dropOn)} inert={!open}>
          <p>
            <b>{visit}</b>, {len} minutes
          </p>
          <div className={s.days}>
            {days.map((d) => (
              <div key={d.key}>
                <small>
                  {d.label} {d.date}
                </small>
                {slots
                  .filter((x) => x.day === d.key)
                  .slice(0, 4)
                  .map((x) => (
                    <button key={`${x.who}${x.from}`} type="button" data-slot aria-pressed={pick === x || (pick?.day === x.day && pick.who === x.who && pick.from === x.from)} onClick={() => setPick(x)}>
                      {hm(x.from)} <span>{x.who}</span>
                    </button>
                  ))}
              </div>
            ))}
          </div>
          <button
            ref={confirmRef}
            type="button"
            className={s.go}
            disabled={!pick}
            onClick={() => {
              setDone(true);
              setOpen(false);
            }}
          >
            {pick ? `Book ${pick.label} at ${hm(pick.from)} with ${pick.who}` : "Pick a time"}
          </button>
        </div>
      </header>

      <div className={s.page}>
        <div className={s.ask}>
          <h3>{done && pick ? "See you then." : "Where does it hurt?"}</h3>
          <div className={s.chips} role="group" aria-label="Where does it hurt?">
            {SPOTS.map((p) => (
              <button key={p.id} type="button" data-spot={p.id} aria-pressed={spot === p.id} onClick={() => choose(p.id)}>
                {p.label}
              </button>
            ))}
          </div>
          <p className={s.line} aria-live="polite">
            {done && pick ? (
              <>
                {visit} with {pick.who}, {/^To/.test(pick.label) ? pick.label.toLowerCase() : pick.label} from {hm(pick.from)} to {hm(pick.to)}.{" "}
                <button type="button" onClick={reset}>
                  Start again
                </button>
              </>
            ) : chosen ? (
              <>
                <b>
                  {chosen.visit}, {chosen.len} min.
                </b>{" "}
                {chosen.line}
              </>
            ) : (
              "Point to it. We'll work out the visit you need and the first gap that fits it."
            )}
          </p>
        </div>
        <Runner spot={spot} onPick={choose} />

        <div className={s.diary} aria-hidden="true">
          <div className={s.hours}>
            {[9, 11, 13, 15, 17].map((h) => (
              <span key={h} style={{ left: `${pct(h * 60)}%` }}>
                {h}:00
              </span>
            ))}
          </div>
          {days.map((d) => (
            <div key={d.key} className={s.day}>
              <small>{d.short}</small>
              <div className={s.lanes}>
                {PEOPLE.map((who) => (
                  <div key={who} className={s.lane}>
                    {d.from > OPEN && <i className={s.gone} style={{ width: `${pct(Math.min(CLOSE, d.from))}%` }} />}
                    {d.busy[who].map((b) => (
                      <i key={b.from} style={{ left: `${pct(b.from)}%`, width: `${pct(b.to) - pct(b.from)}%` }} />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
          {shown && (
            <div
              className={cx(s.found, done && s.kept)}
              style={{
                ["--x" as string]: pct(shown.from) / 100,
                ["--w" as string]: (pct(shown.to) - pct(shown.from)) / 100,
                ["--row" as string]: days.findIndex((d) => d.key === shown.day),
                ["--who" as string]: PEOPLE.indexOf(shown.who),
              }}
            >
              <b>{hm(shown.from)}</b>
            </div>
          )}
          <p>
            Shaded is taken. Top row is Ana, bottom row is Bruno. The bright one is your {len} minutes.
          </p>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
