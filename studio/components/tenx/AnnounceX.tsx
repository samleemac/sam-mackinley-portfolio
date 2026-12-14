"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import s from "./announce.module.css";

/* Announcement bar, rebuilt. Every message is live, not a slogan: a real
   countdown to the next bake, stock that drops as people buy, how far you
   are from free delivery, seats left at the tasting. Each one has a single
   action that happens right there in the bar (no page change), the text
   rolls in letter by letter, a thin line shows when the next one is due,
   hovering pauses it, and closing it folds the whole bar away with the
   nav sliding up, leaving a small bell to bring it back. */

type Msg = { id: string; lead: string; text: string; action: string; done: string; ask?: string };

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return { lead: "Good morning", text: "Coffee and a pastry, €3.50 until 12:00" };
  if (h < 17) return { lead: "Lunch", text: "Bocadillo of the day plus a drink, €7.90" };
  return { lead: "This evening", text: "Cheese and wine boards to take home, from €14" };
};

const ROTATE_MS = 5200;

export function AnnounceXDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const actRef = useRef<HTMLButtonElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const holdRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const bellRef = useRef<HTMLButtonElement>(null);
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [hover, setHover] = useState(false);
  const [mode, setMode] = useState<"show" | "ask" | "done">("show");
  const [name, setName] = useState("");
  const [closed, setClosed] = useState(false);
  const [clock, setClock] = useState(252);
  const [left, setLeft] = useState(6);
  const [cycle, setCycle] = useState(0);
  const [doneFor, setDoneFor] = useState<string[]>([]);

  const g0 = greeting();
  const out = clock <= 0;
  const MSGS: Msg[] = [
    { id: "greet", lead: g0.lead, text: g0.text, action: "Order ahead", done: "Ordered. Ready in 6 minutes, under", ask: "Name for the order" },
    {
      id: "oven",
      lead: out ? "Just out" : "Focaccia out in",
      text: out ? "Rosemary focaccia, still warm" : `${Math.floor(clock / 60)}:${String(clock % 60).padStart(2, "0")} · rosemary and sea salt`,
      action: "Save me a slice",
      done: "One slice set aside under",
      ask: "Name for the slice",
    },
    { id: "ham", lead: "Hand-carved today", text: `Jamón ibérico de bellota · ${left} packs left`, action: "Hold 100 g", done: "100 g on hold under", ask: "Name to hold it" },
    { id: "deliv", lead: "Free delivery over €30", text: "You're €8 away. A picnic box gets you there", action: "Add a picnic box", done: "Picnic box added. Delivery's on us" },
    { id: "wine", lead: "Thursday 19:00", text: "Galician wine tasting · 4 seats left", action: "Book a seat", done: "Seat booked under", ask: "Name for the seat" },
  ];
  const m = MSGS[i];

  // Live numbers: the bake counts down, the ham sells.
  useEffect(() => {
    const id = window.setInterval(() => {
      setClock((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    const id2 = window.setInterval(() => setLeft((l) => (l > 2 ? l - 1 : l)), 9000);
    return () => {
      window.clearInterval(id);
      window.clearInterval(id2);
    };
  }, []);

  // Rotate, unless you're reading or doing something.
  const paused = hover || mode !== "show" || closed;
  useEffect(() => {
    if (paused) return;
    const id = window.setTimeout(() => {
      setDir(1);
      setI((x) => (x + 1) % MSGS.length);
      setCycle((c) => c + 1);
    }, ROTATE_MS);
    return () => window.clearTimeout(id);
  }, [paused, i, cycle, MSGS.length]);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setI(0);
      setMode("show");
      setName("");
      setClosed(false);
      setDoneFor([]);
      setClock(252);
      setLeft(6);
      setCycle((c) => c + 1);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  const go = (d: number) => {
    setDir(d);
    setMode("show");
    setI((x) => (x + d + MSGS.length) % MSGS.length);
    setCycle((c) => c + 1);
  };
  const act = () => {
    if (doneFor.includes(m.id)) return;
    if (m.ask) {
      setMode("ask");
      window.setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 50);
    } else finish();
  };
  const finish = () => {
    setMode("done");
    setDoneFor((d) => [...d, m.id]);
    if (m.id === "ham") setLeft((l) => Math.max(1, l - 1));
    window.setTimeout(() => {
      setMode((x) => (x === "done" ? "show" : x));
      setCycle((c) => c + 1);
    }, 3400);
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(2400);
    await g.move(nextRef.current, 900);
    await g.click();
    await g.wait(1400);
    await g.move(actRef.current, 700);
    await g.click();
    await g.wait(500);
    await g.move(nameRef.current, 400);
    for (const ch of "Ana") {
      setName((n) => n + ch);
      await g.wait(140);
    }
    await g.move(holdRef.current, 500);
    await g.click();
    await g.wait(3800);
    await g.move(closeRef.current, 900);
    await g.click();
    await g.wait(1600);
    await g.move(bellRef.current, 700);
    await g.click();
  });

  const chars = (str: string) =>
    Array.from(str).map((ch, k) => (
      <span key={k} className={s.ch} style={{ ["--k" as string]: k }}>
        {ch === " " ? " " : ch}
      </span>
    ));

  return (
    <div ref={frameRef} className={cx(t.frame, s.an)}>
      <div className={cx(s.barWrap, closed && s.shut)}>
        <div
          ref={barRef}
          className={cx(s.bar, s[`b_${m.id}`])}
          onPointerEnter={() => setHover(true)}
          onPointerLeave={() => setHover(false)}
          onFocus={() => setHover(true)}
          onBlur={() => setHover(false)}
          role="region"
          aria-label="Shop news"
          aria-roledescription="carousel"
        >
          <button type="button" className={s.arrow} aria-label="Previous message" onClick={() => go(-1)} tabIndex={closed ? -1 : 0}>
            ‹
          </button>
          <div className={s.stage} aria-live="polite">
            {mode === "ask" ? (
              <form
                className={s.ask}
                onSubmit={(e) => {
                  e.preventDefault();
                  if (name.trim()) finish();
                }}
              >
                <span>{m.ask}</span>
                <input ref={nameRef} value={name} onChange={(e) => setName(e.target.value)} placeholder="Your first name" aria-label={m.ask} maxLength={20} />
                <button ref={holdRef} type="submit" disabled={!name.trim()}>
                  {m.action}
                </button>
                <button type="button" className={s.cancel} onClick={() => setMode("show")} aria-label="Cancel">
                  ×
                </button>
              </form>
            ) : mode === "done" ? (
              <p className={s.done}>
                <i aria-hidden="true">✓</i>
                {m.ask ? `${m.done} ${name.trim() || "you"}` : m.done}
                {m.id === "oven" || m.id === "ham" ? " · until 14:00" : ""}
                <span className={s.burst} aria-hidden="true">
                  {Array.from({ length: 10 }, (_, k) => (
                    <b key={k} style={{ ["--a" as string]: `${k * 36}deg` }} />
                  ))}
                </span>
              </p>
            ) : (
              <p key={`${i}-${cycle}`} className={cx(s.msg, dir < 0 && s.back)}>
                <b className={s.lead}>{chars(m.lead)}</b>
                {m.id === "oven" && !out ? (
                  <span className={s.text}>
                    <span className={s.timer}>
                      <svg viewBox="0 0 16 16" aria-hidden="true">
                        <circle cx="8" cy="9" r="5.5" />
                        <path d="M8 9V6.5M6.5 2h3" />
                      </svg>
                      {m.text.split(" · ")[0]}</span>
                    {chars(` · ${m.text.split(" · ")[1]}`)}
                  </span>
                ) : m.id === "ham" ? (
                  <span className={s.text}>
                    {chars("Jamón ibérico de bellota · ")}
                    <span key={left} className={s.count}>
                      {left}
                    </span>
                    {chars(" packs left")}
                  </span>
                ) : (
                  <span className={s.text}>{chars(m.text)}</span>
                )}
                {m.id === "deliv" && (
                  <span className={s.meter} aria-label="€22 of €30">
                    <i style={{ width: doneFor.includes("deliv") ? "100%" : "73%" }} />
                  </span>
                )}
                <button ref={actRef} type="button" className={s.act} onClick={act} disabled={doneFor.includes(m.id)} tabIndex={closed ? -1 : 0}>
                  {doneFor.includes(m.id) ? "✓ Saved" : m.action}
                  {!doneFor.includes(m.id) && <i aria-hidden="true">→</i>}
                </button>
              </p>
            )}
          </div>
          <span className={s.dots} aria-hidden="true">
            {MSGS.map((x, k) => (
              <i key={x.id} className={cx(k === i && s.on)} />
            ))}
          </span>
          <button ref={nextRef} type="button" className={s.arrow} aria-label="Next message" onClick={() => go(1)} tabIndex={closed ? -1 : 0}>
            ›
          </button>
          <button ref={closeRef} type="button" className={s.close} aria-label="Hide these messages" onClick={() => setClosed(true)} tabIndex={closed ? -1 : 0}>
            ×
          </button>
          <span key={`${i}-${cycle}`} className={cx(s.line, paused && s.hold)} style={{ ["--ms" as string]: `${ROTATE_MS}ms` }} aria-hidden="true" />
        </div>
      </div>

      <header className={s.nav}>
        <b className={s.logo}>
          Colmado <em>Luz</em>
        </b>
        <nav>
          <span>Shop</span>
          <span>Deli counter</span>
          <span>Tastings</span>
          <span>Visit</span>
        </nav>
        {closed && (
          <button ref={bellRef} type="button" className={s.bell} onClick={() => setClosed(false)} aria-label="Show shop news again">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" />
              <path d="M10 20a2 2 0 0 0 4 0" />
            </svg>
            <i>{MSGS.length}</i>
          </button>
        )}
        {doneFor.length > 0 && (
          <span key={doneFor.length} className={s.held}>
            {doneFor.length} on hold for you
          </span>
        )}
        <span className={s.bag}>
          Bag <i>{doneFor.filter((d) => d === "deliv" || d === "greet").length}</i>
        </span>
      </header>

      <section className={s.hero}>
        <img src="/studio/media/cafe-bakery.webp" alt="" />
        <div>
          <small>Deli · Santiago · since 1962</small>
          <h3>
            Bread, cheese and <em>good things.</em>
          </h3>
          <p>Bakes every two hours, ham carved to order, and wine from the hills behind us.</p>
        </div>
      </section>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
