"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { scrollToEased } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import s from "./more4.module.css";

const m = (n: string) => `/studio/media/${n}.webp`;

/* ------------------------------------------------------------------ */
/* N17. Sticky book bar. The moment the hero's Book button scrolls out */
/* of sight, a slim bar rises from the bottom with the offer, the next */
/* free class and the same button, so the way to say yes is never more */
/* than a thumb away. It steps aside when you scroll back up to the    */
/* hero, and closes for good if you say so.                            */
/* ------------------------------------------------------------------ */

export function StickyBookDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const heroBtn = useRef<HTMLSpanElement>(null);
  const barBtn = useRef<HTMLButtonElement>(null);
  const stop = useRef<() => void>(() => {});
  const [show, setShow] = useState(false);
  const [gone, setGone] = useState(false);
  const [booked, setBooked] = useState(false);

  const onScroll = () => {
    const sc = scRef.current;
    const b = heroBtn.current;
    if (!sc || !b) return;
    setShow(b.offsetTop + b.offsetHeight < sc.scrollTop);
  };

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      stop.current();
      if (scRef.current) scRef.current.scrollTop = 0;
      setShow(false);
      setGone(false);
      setBooked(false);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);
  useEffect(() => () => stop.current(), []);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scRef.current;
    if (!sc) return;
    const H = sc.clientHeight;
    await g.wait(1000);
    stop.current = scrollToEased(sc, H * 0.9, 1600);
    await g.wait(2200);
    stop.current = scrollToEased(sc, H * 1.8, 1400);
    await g.wait(1600);
    await g.move(barBtn.current, 900);
    await g.click();
    await g.wait(1800);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.sb)}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)} onScroll={onScroll}>
        <header className={s.sbTop}>
          <b>Raíz</b>
          <span>Classes</span>
          <span>Teachers</span>
          <span>Prices</span>
        </header>
        <section className={s.sbHero}>
          <img src={m("cafe-house-b")} alt="" />
          <div>
            <small>Yoga and pilates · A Coruña</small>
            <h3>Stronger, slower, kinder.</h3>
            <p>Small classes in a quiet room, for every body and every level.</p>
            <span ref={heroBtn} className={s.sbHeroBtn}>
              Try 3 classes for €30
            </span>
          </div>
        </section>
        {[
          ["For beginners", "Every class has a gentler option. Tell the teacher it's your first time."],
          ["Never more than 14", "So the teacher knows your name and your knees."],
          ["Mats and blocks here", "Bring water and wear something you can move in."],
        ].map(([h, p]) => (
          <section key={h} className={s.sbBlock}>
            <h4>{h}</h4>
            <p>{p}</p>
          </section>
        ))}
        <div className={s.sbEnd} />
      </div>
      <div className={cx(s.sbBar, show && !gone && s.on)} role="region" aria-label="Book">
        <span className={s.sbOffer}>
          <b>3 classes for €30</b>
          <small>Next: Slow vinyasa, today 18:30 · 3 spots left</small>
        </span>
        <button ref={barBtn} type="button" className={cx(s.sbGo, booked && s.done)} onClick={() => setBooked(true)}>
          {booked ? "✓ Booked: today 18:30" : "Book a class"}
        </button>
        <button type="button" className={s.sbX} aria-label="Hide" onClick={() => setGone(true)}>
          ×
        </button>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* N18. Command menu. One search box that jumps anywhere: pages, the   */
/* things people come to do (book, call, find us) and short answers,   */
/* all in one list that narrows as you type. Arrow keys and Enter      */
/* work too; it's how people get around apps they use every day.       */
/* ------------------------------------------------------------------ */

type Cmd = { g: "Do" | "Pages" | "Answers"; label: string; hint: string; icon: string };
const CMDS: Cmd[] = [
  { g: "Do", label: "Book a table", hint: "Tonight from 19:30", icon: "◷" },
  { g: "Do", label: "Call us", hint: "981 000 777", icon: "☏" },
  { g: "Do", label: "Get directions", hint: "Rúa Nova 12", icon: "➚" },
  { g: "Pages", label: "Menu", hint: "Starters, mains, desserts", icon: "▤" },
  { g: "Pages", label: "Wine list", hint: "Mostly Galician", icon: "▤" },
  { g: "Pages", label: "Private dining", hint: "Up to 16 people", icon: "▤" },
  { g: "Answers", label: "Do you have vegan dishes?", hint: "Yes, four, marked on the menu", icon: "?" },
  { g: "Answers", label: "Is there parking?", hint: "Public car park 2 minutes away", icon: "?" },
  { g: "Answers", label: "Are dogs allowed?", hint: "On the terrace, with water bowls", icon: "?" },
];

export function CommandNavDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const inRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const [done, setDone] = useState<string | null>(null);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setOpen(false);
      setQ("");
      setSel(0);
      setDone(null);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(900);
    await g.move(openRef.current, 900);
    await g.click();
    await g.wait(700);
    const w = "veg";
    for (let i = 1; i <= w.length; i++) {
      setQ(w.slice(0, i));
      setSel(0);
      await g.wait(160);
    }
    await g.wait(1400);
    setQ("");
    await g.wait(300);
    await g.move(itemRefs.current["Book a table"], 800);
    await g.click();
    await g.wait(1600);
  });

  const words = q.toLowerCase().trim();
  const list = CMDS.filter((c) => !words || c.label.toLowerCase().includes(words) || c.hint.toLowerCase().includes(words));
  const run = (c: Cmd) => {
    setDone(c.g === "Answers" ? `${c.label} ${c.hint}.` : c.label === "Book a table" ? "Opening the booking for tonight…" : `${c.label}: ${c.hint}`);
    setOpen(false);
    setQ("");
  };
  const hl = (x: string) => {
    if (!words) return x;
    const i = x.toLowerCase().indexOf(words);
    if (i < 0) return x;
    return (
      <>
        {x.slice(0, i)}
        <mark>{x.slice(i, i + words.length)}</mark>
        {x.slice(i + words.length)}
      </>
    );
  };

  return (
    <div ref={frameRef} className={cx(t.frame, s.cm)}>
      <img className={s.cmBg} src={m("cafe-house-a")} alt="" />
      <header className={s.cmBar}>
        <b>Lúa</b>
        <button
          ref={openRef}
          type="button"
          className={s.cmOpen}
          onClick={(e) => {
            setOpen(true);
            // Only a real click takes the keyboard; the replay doesn't.
            if (e.isTrusted) requestAnimationFrame(() => inRef.current?.focus({ preventScroll: true }));
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          Search or jump to…
          <kbd>⌘K</kbd>
        </button>
        <span className={s.cmBook}>Book</span>
      </header>
      <div className={s.cmHero}>
        <small>Bistro · Santiago</small>
        <h3>Market cooking, late suppers.</h3>
      </div>
      {done && (
        <p key={done} className={s.cmToast} role="status">
          {done}
        </p>
      )}
      {open && (
        <div className={s.cmShade} onClick={() => setOpen(false)}>
          <div className={s.cmBox} role="dialog" aria-label="Search" onClick={(e) => e.stopPropagation()}>
            <label className={s.cmIn}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>
              <input
                ref={inRef}
                value={q}
                placeholder="Book, menu, parking…"
                aria-label="Search"
                onChange={(e) => {
                  setQ(e.target.value);
                  setSel(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") setSel((x) => Math.min(list.length - 1, x + 1));
                  if (e.key === "ArrowUp") setSel((x) => Math.max(0, x - 1));
                  if (e.key === "Enter" && list[sel]) run(list[sel]);
                  if (e.key === "Escape") setOpen(false);
                }}
              />
              <kbd>esc</kbd>
            </label>
            <div className={s.cmList}>
              {(["Do", "Pages", "Answers"] as const).map((g) => {
                const items = list.filter((c) => c.g === g);
                if (!items.length) return null;
                return (
                  <div key={g}>
                    <small>{g === "Do" ? "Things to do" : g}</small>
                    {items.map((c) => {
                      const k = list.indexOf(c);
                      return (
                        <button
                          key={c.label}
                          ref={(el) => {
                            itemRefs.current[c.label] = el;
                          }}
                          type="button"
                          className={cx(k === sel && s.on)}
                          onPointerEnter={() => setSel(k)}
                          onClick={() => run(c)}
                        >
                          <i aria-hidden="true">{c.icon}</i>
                          <span>
                            <b>{hl(c.label)}</b>
                            <small>{hl(c.hint)}</small>
                          </span>
                          {k === sel && <kbd>↵</kbd>}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
              {!list.length && <p className={s.cmNone}>Nothing for &ldquo;{q}&rdquo;. Try book, menu or parking.</p>}
            </div>
          </div>
        </div>
      )}
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
