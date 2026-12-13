"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "./CursorDemos";
import { useGhostScript } from "./pointer";
import s from "./moreclient.module.css";

/* ------------------------------------------------------------------ */
/* F6. Menu with filters. The menu is the page food places get visited */
/* for, and most diners look it up before they go. People with a diet  */
/* or an allergy read it hardest, so: pick a diet, tick what to leave  */
/* out, and dishes that don't suit fold away, leaving only what they   */
/* can eat. Tap a dish for its full allergen list.                     */
/* ------------------------------------------------------------------ */

type Dish = { n: string; d: string; p: string; diet: string[]; al: string[]; pic?: [number, number] };
const MENU: { title: string; dishes: Dish[] }[] = [
  {
    title: "From the oven",
    dishes: [
      { n: "Pistachio croissant", d: "Laminated by hand over three days", p: "3.20", diet: ["V"], al: ["Gluten", "Milk", "Eggs", "Nuts"], pic: [27.6, 52.5] },
      { n: "Black sesame bun", d: "Charcoal dough, sesame cream", p: "2.80", diet: ["V"], al: ["Gluten", "Milk", "Sesame"], pic: [49.4, 46.3] },
      { n: "Matcha melon bun", d: "Crackled top, soft middle", p: "3.00", diet: ["V"], al: ["Gluten", "Milk", "Eggs"], pic: [65.3, 56.9] },
      { n: "Almond and orange cake", d: "No flour, just almonds", p: "3.50", diet: ["V", "GF"], al: ["Nuts", "Eggs"] },
      { n: "Double choc cookie", d: "Sea salt, still warm", p: "2.50", diet: ["V"], al: ["Gluten", "Milk", "Eggs", "Soya"], pic: [42.9, 68.1] },
    ],
  },
  {
    title: "From the kitchen",
    dishes: [
      { n: "Tostada con tomate", d: "Sourdough, grated tomato, olive oil", p: "4.50", diet: ["V", "VG"], al: ["Gluten"] },
      { n: "Roast vegetable bowl", d: "Squash, chickpeas, tahini, herbs", p: "9.50", diet: ["V", "VG", "GF"], al: ["Sesame"] },
      { n: "Eggs on the griddle", d: "Two eggs, peppers, potatoes", p: "8.00", diet: ["V", "GF"], al: ["Eggs"] },
      { n: "Tuna empanada", d: "Galician pie, onion and pepper", p: "5.50", diet: [], al: ["Gluten", "Fish", "Eggs"] },
      { n: "Lentil and chorizo stew", d: "Slow-cooked, with bread", p: "8.50", diet: [], al: ["Gluten", "Celery"] },
    ],
  },
];
const DIETS = [
  ["All", ""],
  ["Vegetarian", "V"],
  ["Vegan", "VG"],
  ["Gluten-free", "GF"],
] as const;
const AVOID = ["Gluten", "Milk", "Eggs", "Nuts", "Sesame"];
const ALL = MENU.flatMap((g) => g.dishes);

export function MenuDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const dietRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const avoidRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const dishRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [diet, setDiet] = useState("");
  const [avoid, setAvoid] = useState<string[]>([]);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setDiet("");
      setAvoid([]);
      setOpen(null);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1000);
    await g.move(dietRefs.current[1], 900);
    await g.click();
    await g.wait(1300);
    await g.move(avoidRefs.current[0], 800);
    await g.click();
    await g.wait(1400);
    await g.move(avoidRefs.current[1], 600);
    await g.click();
    await g.wait(1400);
    await g.move(dishRefs.current["Almond and orange cake"], 800);
    await g.click();
    await g.wait(1800);
    await g.move(dietRefs.current[0], 800);
    await g.click();
    await g.wait(800);
  });

  const fits = (d: Dish) => (!diet || d.diet.includes(diet)) && !d.al.some((a) => avoid.includes(a));
  const count = ALL.filter(fits).length;

  return (
    <div ref={frameRef} className={cx(t.frame, s.mn)}>
      <aside className={s.mnSide}>
        <small>Miga · bakery and kitchen</small>
        <h3>The menu</h3>
        <p className={s.mnLab}>I eat</p>
        <div className={s.mnChips}>
          {DIETS.map(([label, id], i) => (
            <button
              key={label}
              ref={(el) => {
                dietRefs.current[i] = el;
              }}
              type="button"
              aria-pressed={diet === id}
              className={cx(diet === id && s.on)}
              onClick={() => setDiet(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <p className={s.mnLab}>Leave out</p>
        <div className={s.mnChips}>
          {AVOID.map((a, i) => (
            <button
              key={a}
              ref={(el) => {
                avoidRefs.current[i] = el;
              }}
              type="button"
              aria-pressed={avoid.includes(a)}
              className={cx(s.mnAvoid, avoid.includes(a) && s.on)}
              onClick={() => setAvoid((x) => (x.includes(a) ? x.filter((y) => y !== a) : [...x, a]))}
            >
              {avoid.includes(a) && <i aria-hidden="true">✕</i>}
              {a}
            </button>
          ))}
        </div>
        <p className={s.mnCount} aria-live="polite">
          <b key={count}>{count}</b> of {ALL.length} dishes suit you
        </p>
        <p className={s.mnNote}>Ask us about anything else. All 14 allergens are listed on each dish.</p>
      </aside>
      <div className={s.mnList}>
        {MENU.map((g) => {
          const any = g.dishes.some(fits);
          return (
            <section key={g.title} className={cx(s.mnGroup, !any && s.gone)}>
              <h4>{g.title}</h4>
              {g.dishes.map((d) => {
                const ok = fits(d);
                return (
                  <div key={d.n} className={cx(s.mnRow, !ok && s.gone)} aria-hidden={!ok}>
                    <div className={s.mnIn}>
                      <button
                        ref={(el) => {
                          dishRefs.current[d.n] = el;
                        }}
                        type="button"
                        className={s.mnDish}
                        aria-expanded={open === d.n}
                        tabIndex={ok ? 0 : -1}
                        onClick={() => setOpen((x) => (x === d.n ? null : d.n))}
                      >
                        {d.pic ? <i className={s.mnPic} style={{ ["--x" as string]: `${d.pic[0]}%`, ["--y" as string]: `${d.pic[1]}%` }} /> : <i className={s.mnDot} />}
                        <span>
                          <b>{d.n}</b>
                          <small>{d.d}</small>
                        </span>
                        <span className={s.mnTags}>
                          {d.diet.map((x) => (
                            <em key={x} className={s[`t_${x}`]}>
                              {x}
                            </em>
                          ))}
                        </span>
                        <strong>€{d.p}</strong>
                      </button>
                      <p className={cx(s.mnAl, open === d.n && s.on)}>
                        <b>Contains</b> {d.al.join(", ")}. <span>Made in a kitchen that uses all 14 allergens.</span>
                      </p>
                    </div>
                  </div>
                );
              })}
            </section>
          );
        })}
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* F7. Class timetable. Studios fill classes when booking is a tap and */
/* people can see a class is nearly full: "2 left" moves people, "Full */
/* · join the waitlist" keeps them. Each class shows its spots as a    */
/* bar, who's teaching and the level; booking drops you into the bar   */
/* and a note confirms the time.                                       */
/* ------------------------------------------------------------------ */

type Klass = { id: string; time: string; name: string; who: string; lvl: string; len: number; cap: number; taken: number };
const WEEK: Record<string, Klass[]> = {
  Mon: [
    { id: "m1", time: "07:00", name: "Sunrise flow", who: "Inés", lvl: "All levels", len: 60, cap: 14, taken: 9 },
    { id: "m2", time: "12:30", name: "Lunch reformer", who: "Dani", lvl: "Beginner", len: 45, cap: 8, taken: 8 },
    { id: "m3", time: "18:30", name: "Slow vinyasa", who: "Inés", lvl: "Intermediate", len: 75, cap: 14, taken: 11 },
    { id: "m4", time: "20:00", name: "Yin and breath", who: "Marta", lvl: "All levels", len: 60, cap: 14, taken: 5 },
  ],
  Tue: [
    { id: "t1", time: "07:00", name: "Pilates mat", who: "Dani", lvl: "All levels", len: 50, cap: 12, taken: 7 },
    { id: "t2", time: "09:30", name: "Pregnancy yoga", who: "Marta", lvl: "Gentle", len: 60, cap: 10, taken: 6 },
    { id: "t3", time: "18:30", name: "Reformer strong", who: "Dani", lvl: "Intermediate", len: 50, cap: 8, taken: 6 },
    { id: "t4", time: "19:45", name: "Hatha basics", who: "Inés", lvl: "Beginner", len: 60, cap: 14, taken: 14 },
  ],
  Wed: [
    { id: "w1", time: "07:00", name: "Sunrise flow", who: "Inés", lvl: "All levels", len: 60, cap: 14, taken: 4 },
    { id: "w2", time: "18:00", name: "Mobility", who: "Dani", lvl: "All levels", len: 45, cap: 12, taken: 10 },
    { id: "w3", time: "19:30", name: "Yin and breath", who: "Marta", lvl: "All levels", len: 60, cap: 14, taken: 13 },
  ],
};
const DAYS = ["Mon", "Tue", "Wed"];

export function ClassesDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const dayRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const bookRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [day, setDay] = useState("Mon");
  const [mine, setMine] = useState<string[]>([]);
  const [wait, setWait] = useState<string[]>([]);
  const [note, setNote] = useState<{ text: string; k: number } | null>(null);
  const notes = useRef(0);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setDay("Mon");
      setMine([]);
      setWait([]);
      setNote(null);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1000);
    await g.move(dayRefs.current[1], 900);
    await g.click();
    await g.wait(1100);
    await g.move(bookRefs.current.t3, 800);
    await g.click();
    await g.wait(1800);
    await g.move(bookRefs.current.t4, 700);
    await g.click();
    await g.wait(1800);
    await g.move(dayRefs.current[2], 800);
    await g.click();
    await g.wait(1000);
  });

  const say = (text: string) => {
    notes.current += 1;
    setNote({ text, k: notes.current });
  };

  const book = (c: Klass) => {
    const full = c.taken >= c.cap;
    if (full) {
      if (wait.includes(c.id)) return;
      setWait((w) => [...w, c.id]);
      say(`You're first on the waitlist for ${c.name}. We'll text you if a spot opens.`);
      return;
    }
    if (mine.includes(c.id)) {
      setMine((x) => x.filter((y) => y !== c.id));
      return;
    }
    setMine((x) => [...x, c.id]);
    say(`Booked: ${c.name}, ${day} ${c.time} with ${c.who}. Added to your calendar.`);
  };

  return (
    <div ref={frameRef} className={cx(t.frame, s.cl)}>
      <header className={s.clHead}>
        <div>
          <small>Raíz · yoga and pilates</small>
          <h3>This week</h3>
        </div>
        <p className={s.clLive}>
          <i aria-hidden="true" /> 3 people booked in the last hour
        </p>
        <div className={s.clDays} role="tablist">
          {DAYS.map((d, i) => (
            <button
              key={d}
              ref={(el) => {
                dayRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              aria-selected={day === d}
              className={cx(day === d && s.on)}
              onClick={() => setDay(d)}
            >
              {d}
              <small>{15 + i} Dec</small>
            </button>
          ))}
        </div>
      </header>
      <div key={day} className={s.clList}>
        {WEEK[day].map((c, i) => {
          const me = mine.includes(c.id);
          const taken = c.taken + (me ? 1 : 0);
          const left = c.cap - taken;
          const full = left <= 0 && !me;
          const onWait = wait.includes(c.id);
          return (
            <article key={c.id} className={cx(s.clRow, me && s.mine)} style={{ ["--i" as string]: i }}>
              <b className={s.clTime}>
                {c.time}
                <small>{c.len} min</small>
              </b>
              <span className={s.clName}>
                <b>{c.name}</b>
                <small>
                  {c.who} · {c.lvl}
                </small>
              </span>
              <span className={s.clCap}>
                <span className={s.clSeats} aria-hidden="true">
                  {Array.from({ length: c.cap }, (_, k) => (
                    <i key={k} className={cx(k < c.taken && s.taken, me && k === c.taken && s.you)} />
                  ))}
                </span>
                <small className={cx(left <= 2 && left > 0 && s.low, full && s.full)}>
                  {me ? "You're in" : full ? "Full" : left <= 2 ? `Only ${left} left` : `${left} spots left`}
                </small>
              </span>
              <button
                ref={(el) => {
                  bookRefs.current[c.id] = el;
                }}
                type="button"
                className={cx(s.clBook, me && s.booked, full && s.wait)}
                onClick={() => book(c)}
              >
                {me ? "Booked ✓" : full ? (onWait ? "On the waitlist" : "Join waitlist") : "Book"}
              </button>
            </article>
          );
        })}
      </div>
      {note && (
        <p key={note.k} className={s.clNote} role="status">
          {note.text}
        </p>
      )}
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
