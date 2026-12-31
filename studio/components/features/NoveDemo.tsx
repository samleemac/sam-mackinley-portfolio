"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "./CursorDemos";
import { useGhostScript } from "./pointer";
import { scatter, useReset } from "../navs/showpiece";
import s from "./nove.module.css";

/* Bento grid. Six boxes for a cinema with nine seats, each one a working     */
/* piece of the site. They share what they know: change the film and the      */
/* seats, the ticket, the loo break and the time you'll be home all change.   */

type Film = { id: string; mins: number; line: string; ink: string; tint: string; gap: [number, number] | null; loo: string; taken: number[] };
const FILMS: Film[] = [
  { id: "The Lake", mins: 94, line: "A man looks at a lake. The lake looks back.", ink: "#1f4d5c", tint: "#cfe3e6", gap: [31, 44], loo: "Go at 31 minutes. You’ll miss some lake.", taken: [0, 4] },
  { id: "Eleven Goats", mins: 81, line: "There were twelve.", ink: "#8a3a12", tint: "#f6d9bf", gap: [52, 57], loo: "Go at 52 minutes. Be back for the wedding.", taken: [2, 6, 7] },
  { id: "The Lift", mins: 102, line: "Six strangers, one button, no signal.", ink: "#57204a", tint: "#eed3e6", gap: null, loo: "There isn’t one. Go before.", taken: [1, 3, 5, 8] },
];
const ROWS = ["A", "B", "C"];
const seatName = (i: number) => `${ROWS[Math.floor(i / 3)]}${(i % 3) + 1}`;
const CORN = [
  { id: "None", cents: 0, n: 0 },
  { id: "Small", cents: 250, n: 9 },
  { id: "Big", cents: 400, n: 20 },
  { id: "Silly", cents: 600, n: 36 },
];
const AWAY = [5, 15, 40];
const clock = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const START = 21 * 60;

// Where each bit of popcorn lands. Worked out once, so the heap never reshuffles.
const HEAP = Array.from({ length: 36 }, (_, i) => {
  const r = (k: number) => scatter(i, k);
  const row = i < 9 ? 0 : i < 20 ? 1 : i < 30 ? 2 : 3;
  const start = [0, 9, 20, 30][row];
  const n = [9, 11, 10, 6][row];
  const wide = [84, 92, 78, 44][row];
  const to = (v: number) => Math.round(v * 10) / 10;
  return { x: to(50 - wide / 2 + (wide * (i - start + 0.5)) / n + (r(1) - 0.5) * 5), y: to(row * 10 + r(2) * 5), a: Math.round(r(3) * 360), z: 0.9 + Math.round(r(4) * 4) / 10 };
});

function Poster({ film }: { film: number }) {
  if (film === 0)
    return (
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="400" height="300" fill="#e9b872" />
        <circle cx="270" cy="150" r="56" fill="#f8e6c0" />
        <path d="M0 150l70-46 60 30 70-58 90 60 50-26 60 40v150H0z" fill="#3f7282" />
        <rect y="166" width="400" height="134" fill="#1f4d5c" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={222 - i * 6} y={178 + i * 18} width={96 + i * 12} height={5} rx={2.5} fill="#f8e6c0" opacity={0.85 - i * 0.12} />
        ))}
        <path d="M96 232c0-20 6-34 12-34s12 14 12 34z" fill="#0d2830" />
        <circle cx="108" cy="190" r="9" fill="#0d2830" />
      </svg>
    );
  if (film === 1)
    return (
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="400" height="300" fill="#e2703a" />
        <path d="M0 210c90-50 170-20 230-40s110-60 170-40v170H0z" fill="#8a3a12" />
        {Array.from({ length: 11 }, (_, i) => {
          const x = 34 + (i % 6) * 60 + (i > 5 ? 32 : 0);
          const y = i > 5 ? 246 : 196 - Math.sin(i) * 8;
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${i % 3 === 1 ? -1 : 1} 1)`} fill="#fbeede">
              <rect x="-15" y="-13" width="27" height="15" rx="7" />
              <path d="M-13 0v15h4V0zM-4 0v15h4V0zM6 0v15h4V0z" />
              <path d="M9-9l5-13 9 2 3 8-9 3-3 6z" />
              <path d="M15-21c-3-6-7-7-9-6 4 1 5 4 6 7zM19-20c0-6-3-9-5-9 2 3 2 6 2 9z" fill="#5c240a" />
            </g>
          );
        })}
      </svg>
    );
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="300" fill="#57204a" />
      <rect x="112" y="40" width="176" height="260" fill="#2b0d25" />
      <path d="M190 40h20v260h-20z" fill="#ffd36b" />
      <path d="M190 300l-90 0 90-60zM210 300h90l-90-60z" fill="#ffd36b" opacity=".35" />
      <path d="M200 128c6 0 10 5 10 11v161h-20V139c0-6 4-11 10-11z" fill="#2b0d25" />
      <circle cx="200" cy="116" r="8" fill="#2b0d25" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <circle key={i} cx={320} cy={110 + i * 22} r={7} fill={i === 3 ? "#ffd36b" : "#7f3a6e"} />
      ))}
    </svg>
  );
}

export function NoveDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const films = useRef<Array<HTMLButtonElement | null>>([]);
  const seatRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const cornRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const payRef = useRef<HTMLButtonElement>(null);
  const [film, setFilm] = useState(0);
  const [seats, setSeats] = useState<number[]>([5]);
  const [corn, setCorn] = useState(1);
  const [away, setAway] = useState(1);
  const [paid, setPaid] = useState(false);

  const f = FILMS[film];
  const total = seats.length * 700 + CORN[corn].cents;
  const home = START + f.mins + 6 + AWAY[away];
  const price = (c: number) => `€${(c / 100).toFixed(2)}`;

  const pick = (i: number) => {
    setFilm(i);
    setPaid(false);
    // A seat that's gone at this showing can't stay picked.
    setSeats((v) => v.filter((x) => !FILMS[i].taken.includes(x)));
  };

  useReset(playKey, () => {
    setFilm(0);
    setSeats([5]);
    setCorn(1);
    setAway(1);
    setPaid(false);
  });

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(700);
    await g.move(films.current[1], 700);
    await g.click();
    await g.wait(1000);
    await g.move(seatRefs.current[4], 700);
    await g.click();
    await g.wait(500);
    await g.move(cornRefs.current[3], 700);
    await g.click();
    await g.wait(1100);
    await g.move(films.current[2], 800);
    await g.click();
    await g.wait(1300);
    await g.move(films.current[1], 400);
    await g.click();
    await g.wait(500);
    await g.move(payRef.current, 800);
    await g.click();
    await g.wait(1600);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.nv)} style={{ "--ink": f.ink, "--tint": f.tint } as React.CSSProperties}>
      <div className={cx(s.scroll, full && s.free)}>
        <div className={s.grid}>
          <section className={cx(s.tile, s.film)} aria-label="The film">
            {FILMS.map((x, i) => (
              <div key={x.id} className={cx(s.poster, film === i && s.on)}>
                <Poster film={i} />
              </div>
            ))}
            <div className={s.filmText}>
              <h3>{f.id}</h3>
              <p>{f.line}</p>
            </div>
            <div className={s.picks} role="group" aria-label="Tonight’s films">
              {FILMS.map((x, i) => (
                <button
                  key={x.id}
                  ref={(el) => {
                    films.current[i] = el;
                  }}
                  type="button"
                  aria-pressed={film === i}
                  onClick={() => pick(i)}
                >
                  {x.id}
                </button>
              ))}
            </div>
          </section>

          <section className={cx(s.tile, s.seats)} aria-label="Seats">
            <h4>All nine seats</h4>
            <i className={s.screen} aria-hidden="true" />
            <div className={s.chairs}>
              {Array.from({ length: 9 }, (_, i) => {
                const gone = f.taken.includes(i);
                return (
                  <button
                    key={i}
                    ref={(el) => {
                      seatRefs.current[i] = el;
                    }}
                    type="button"
                    disabled={gone}
                    aria-pressed={seats.includes(i)}
                    aria-label={`Seat ${seatName(i)}${gone ? ", taken" : ""}`}
                    onClick={() => {
                      setPaid(false);
                      setSeats((v) => (v.includes(i) ? v.filter((x) => x !== i) : [...v, i].sort((a, b) => a - b)));
                    }}
                  >
                    <svg viewBox="0 0 40 36" aria-hidden="true">
                      <path d="M9 4h22a5 5 0 0 1 5 5v9H4V9a5 5 0 0 1 5-5z" />
                      <path d="M1 16a3.5 3.5 0 0 1 7 0v6h24v-6a3.5 3.5 0 0 1 7 0v13a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4z" />
                    </svg>
                  </button>
                );
              })}
            </div>
          </section>

          <section className={cx(s.tile, s.ticket)} aria-label="Your ticket">
            <div className={cx(s.stub, paid && s.torn)}>
              <div className={s.mini}>
                <Poster film={film} />
              </div>
              <b>Sala Nove</b>
              <p className={s.big}>{f.id}</p>
              <dl>
                <div>
                  <dt>Tonight</dt>
                  <dd>{clock(START)}</dd>
                </div>
                <div>
                  <dt>Seat</dt>
                  <dd>{seats.length ? seats.map(seatName).join(", ") : "Pick one"}</dd>
                </div>
                <div>
                  <dt>Popcorn</dt>
                  <dd>{CORN[corn].id}</dd>
                </div>
              </dl>
              <p className={s.total} aria-live="polite">
                {price(total)}
              </p>
            </div>
            <button ref={payRef} type="button" className={s.pay} disabled={!seats.length} onClick={() => setPaid(true)}>
              {paid ? "See you at nine" : seats.length ? "Get the ticket" : "Pick a seat first"}
            </button>
          </section>

          <section className={cx(s.tile, s.corn)} aria-label="Popcorn">
            <h4>Popcorn</h4>
            <div className={s.tub} aria-hidden="true">
              {HEAP.map((k, i) => (
                <i
                  key={i}
                  className={cx(i < CORN[corn].n && s.on)}
                  style={{ left: `${k.x}%`, bottom: `${52 + k.y}%`, "--a": `${k.a}deg`, "--z": k.z, transitionDelay: `${i < CORN[corn].n ? (i % 12) * 22 : 0}ms` } as React.CSSProperties}
                />
              ))}
              <span />
            </div>
            <div className={s.sizes} role="group" aria-label="How much popcorn">
              {CORN.map((c, i) => (
                <button
                  key={c.id}
                  ref={(el) => {
                    cornRefs.current[i] = el;
                  }}
                  type="button"
                  aria-pressed={corn === i}
                  onClick={() => {
                    setCorn(i);
                    setPaid(false);
                  }}
                >
                  {c.id}
                </button>
              ))}
            </div>
          </section>

          <section className={cx(s.tile, s.loo)} aria-label="When to go to the loo">
            <h4>When to nip to the loo</h4>
            <div className={s.bar} aria-hidden="true">
              <i style={{ left: `${f.gap ? (f.gap[0] / f.mins) * 100 : 0}%`, width: `${f.gap ? ((f.gap[1] - f.gap[0]) / f.mins) * 100 : 0}%` }} />
            </div>
            <p>{f.loo}</p>
          </section>

          <section className={cx(s.tile, s.home)} aria-label="When you’ll be home">
            <h4>Home by</h4>
            <p className={s.time}>{clock(home)}</p>
            <div className={s.sizes} role="group" aria-label="How far away you live">
              {AWAY.map((m, i) => (
                <button key={m} type="button" aria-pressed={away === i} aria-label={`${m} minutes away`} onClick={() => setAway(i)}>
                  {m} min
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
