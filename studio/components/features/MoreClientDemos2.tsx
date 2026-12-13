"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "./CursorDemos";
import { useGhostScript } from "./pointer";
import s from "./moreclient2.module.css";

/* ------------------------------------------------------------------ */
/* F8. Answers as you type. Most people would rather find the answer   */
/* themselves than ask, so: one search box, answers that narrow with   */
/* every letter and highlight the words that matched, the popular      */
/* questions as chips, and, if nothing fits, a WhatsApp button with a  */
/* real reply time. Every question someone answers here is a call      */
/* the business doesn't have to take.                                  */
/* ------------------------------------------------------------------ */

const FAQ = [
  { q: "Do you need to come inside?", a: "Only for inside cleans. For outside, we don't need you home: just leave the side gate unlocked.", tags: ["home", "inside", "gate", "away"] },
  { q: "What happens if it rains?", a: "We clean in light rain: pure water dries spot-free, so rain afterwards won't leave marks. Heavy storms, we move you to the next dry day.", tags: ["rain", "weather", "storm"] },
  { q: "Is pure water safe for pets and plants?", a: "Yes. It's just filtered water, no soap or chemicals, so it's safe for dogs, cats, ponds and flowerbeds.", tags: ["pets", "dog", "cat", "plants", "chemicals", "safe"] },
  { q: "How do I pay?", a: "By card, Bizum or bank transfer after each visit. We text a receipt the same day.", tags: ["pay", "card", "bizum", "price", "cost"] },
  { q: "Can you reach a third floor?", a: "Yes, up to four floors from the ground with our water-fed poles, no ladders against your walls.", tags: ["high", "floor", "ladder", "reach", "tall"] },
  { q: "Do you clean frames and sills too?", a: "Every time, at no extra cost. Gutters and conservatory roofs are extras, priced up front.", tags: ["frames", "sills", "gutters", "conservatory"] },
];
const POPULAR = ["rain", "pets", "pay", "third floor"];

function mark(text: string, words: string[]) {
  if (!words.length) return text;
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return text.split(re).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

export function FaqDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const inRef = useRef<HTMLInputElement>(null);
  const chipRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setQ("");
      setOpen(null);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(800);
    await g.move(inRef.current, 900);
    await g.click();
    const typed = "dog safe";
    for (let i = 1; i <= typed.length; i++) {
      setQ(typed.slice(0, i));
      await g.wait(110);
    }
    await g.wait(1600);
    setQ("");
    await g.move(chipRefs.current[0], 800);
    await g.click();
    await g.wait(1800);
  });

  const words = q.toLowerCase().split(/\s+/).filter((w) => w.length > 1);
  const score = (f: (typeof FAQ)[number]) => words.reduce((n, w) => n + (f.q.toLowerCase().includes(w) ? 2 : 0) + (f.a.toLowerCase().includes(w) ? 1 : 0) + (f.tags.some((tg) => tg.startsWith(w)) ? 2 : 0), 0);
  const list = words.length ? FAQ.map((f, i) => ({ f, i, n: score(f) })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n) : FAQ.map((f, i) => ({ f, i, n: 0 }));
  const shown = words.length && list.length ? (open !== null && list.some((x) => x.i === open) ? open : list[0].i) : open;

  return (
    <div ref={frameRef} className={cx(t.frame, s.fq)}>
      <div className={s.fqHead}>
        <img src="/studio/media/clearline-view.webp" alt="" />
        <div>
          <small>Brightside · help</small>
          <h3>Ask us anything.</h3>
          <p>Answers to what people ask most, before you have to wait for us.</p>
        </div>
      </div>
      <div className={s.fqBody}>
        <label className={s.fqSearch}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          <input ref={inRef} value={q} placeholder="Type a word, like rain or dog" aria-label="Search the questions" onChange={(e) => {
              setQ(e.target.value);
              setOpen(null);
            }} />
          {q ? (
            <button type="button" aria-label="Clear" onClick={() => setQ("")}>
              ×
            </button>
          ) : (
            <span className={s.fqCount}>{FAQ.length} answers</span>
          )}
        </label>
        <div className={s.fqChips}>
          <span>Popular</span>
          {POPULAR.map((p, i) => (
            <button
              key={p}
              ref={(el) => {
                chipRefs.current[i] = el;
              }}
              type="button"
              className={cx(q === p && s.on)}
              onClick={() => {
                setQ(p);
                setOpen(null);
              }}
            >
              {p}
            </button>
          ))}
        </div>
        <div className={s.fqList} aria-live="polite">
          {list.slice(0, 3).map(({ f, i }, k) => (
            <div key={f.q} className={cx(s.fqItem, shown === i && s.on)} style={{ ["--k" as string]: k }}>
              <button type="button" aria-expanded={shown === i} onClick={() => setOpen((o) => (o === i ? null : i))}>
                <span>{mark(f.q, words)}</span>
                <i aria-hidden="true">+</i>
              </button>
              <p>{mark(f.a, words)}</p>
            </div>
          ))}
          {words.length > 0 && !list.length && <p className={s.fqNone}>Nothing on that yet. Ask us and we&apos;ll add it.</p>}
        </div>
        <div className={s.fqAsk}>
          <span>
            <b>Still stuck?</b> Replies in about 10 minutes, 8:00 to 20:00.
          </span>
          <span className={s.fqWa}>WhatsApp us</span>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* F9. Loyalty card. The paper stamp card, without the paper to lose:  */
/* each visit thuds a stamp onto the card, the progress says how close */
/* the free one is, and the last stamp turns the card over to a reward */
/* to show at the counter. It lives in the phone's wallet.             */
/* ------------------------------------------------------------------ */

const NEED = 8;

export function LoyaltyDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const [n, setN] = useState(5);
  const [last, setLast] = useState(-1);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setN(5);
      setLast(-1);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(900);
    await g.move(addRef.current, 900);
    for (let i = 0; i < 3; i++) {
      await g.click();
      await g.wait(950);
    }
    await g.wait(1800);
  });

  const stamp = () => {
    if (n >= NEED) {
      setN(0);
      setLast(-1);
      return;
    }
    setLast(n);
    setN((x) => x + 1);
  };
  const done = n >= NEED;

  return (
    <div ref={frameRef} className={s.ly + " " + t.frame}>
      <div className={s.lyCopy}>
        <small>Hoja · coffee and matcha</small>
        <h3>Your eighth cup is on us.</h3>
        <p>No paper card to lose. Show your phone at the counter and we stamp it.</p>
        <button ref={addRef} type="button" className={s.lyAdd} onClick={stamp}>
          {done ? "Start a new card" : "Buy a coffee (demo)"}
        </button>
        <span className={s.lyWallet}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7h16v12H4zM4 7l2-3h12l2 3M15 13h3" />
          </svg>
          Add to your phone&apos;s wallet
        </span>
      </div>
      <div className={cx(s.lyCard, done && s.flip)}>
        <div className={s.lyFront}>
          <header>
            <b>Hoja</b>
            <small>Coffee card · Marta</small>
          </header>
          <div className={s.lyGrid}>
            {Array.from({ length: NEED }, (_, i) => (
              <span key={i} className={cx(s.lySlot, i < n && s.lyOn, i === last && s.lyThud)}>
                {i === NEED - 1 ? <em>Free</em> : null}
                {i < n && (
                  <svg viewBox="0 0 40 40" aria-hidden="true">
                    <circle cx="20" cy="20" r="15" />
                    <path d="M14 22c0-5 3-9 6-10 3 1 6 5 6 10M12 24h16M16 28h8" />
                  </svg>
                )}
              </span>
            ))}
          </div>
          <p className={s.lyLeft}>
            <i style={{ ["--p" as string]: `${(Math.min(n, NEED) / NEED) * 100}%` }} />
            {done ? "Card full!" : `${NEED - n} more until your free cup`}
          </p>
        </div>
        <div className={s.lyBack}>
          <small>Reward</small>
          <b>One free drink</b>
          <span>Any size, any milk. Show this at the counter.</span>
          <i className={s.lyCode}>HOJA-8F2K</i>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
