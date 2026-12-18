"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { quote, reviews, testimonial } from "@/content";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { scrollToEased } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { m, useReset, w } from "./shared";
import s from "./test3.module.css";

/* ================================================================== */
/* 6. The numbers say it                                               */
/* Each review sits beside one big number: what changed for that       */
/* customer. The heading stays put while the cards come up past it;    */
/* as each card arrives its number counts up and two small bars show   */
/* the before and after the number is made of.                         */
/* ================================================================== */

const STATS = [
  {
    img: "cafe-bakery",
    logo: "F",
    text: "We used to lose the first hour of every Saturday to the phone. Now the tables fill themselves overnight and I can get on with the ovens.",
    name: "Nuria Castro",
    role: "Owner, Forno Bakery",
    value: 61.8,
    unit: "%",
    label: "of tables booked online",
    before: { label: "Before", v: 9.4 },
    after: { label: "With Mesa", v: 61.8 },
    per: "%",
    max: 70,
  },
  {
    img: "cafe-house-a",
    logo: "V",
    text: "The reminder texts did what we never managed. People either come or they tell us they can't, and we can give the table to someone else.",
    name: "Pablo Míguez",
    role: "Manager, Verde Café",
    value: 3.1,
    unit: "x",
    label: "fewer empty tables from no-shows",
    before: { label: "Before", v: 31 },
    after: { label: "With Mesa", v: 10 },
    per: " no-shows a month",
    max: 34,
    lowerIsBetter: true,
  },
  {
    img: "cafe-house-b",
    logo: "S",
    text: "Private hire used to be emails back and forth for a week. Now people pick a date, pay the deposit and we just show up and cook.",
    name: "Iria Seoane",
    role: "Co-founder, Sala Events",
    value: 11,
    unit: "h",
    label: "saved every week on admin",
    before: { label: "Before", v: 14 },
    after: { label: "With Mesa", v: 3 },
    per: " h a week",
    max: 15,
    lowerIsBetter: true,
  },
];

/** Counts up to a number once `go` turns on. */
function useCount(to: number, go: boolean, ms = 1300) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!go) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const k = reduce ? 1 : Math.min(1, (now - t0) / ms);
      setV(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, go, ms]);
  return v;
}

function StatCard({ c, seen }: { c: (typeof STATS)[number]; seen: boolean }) {
  const n = useCount(c.value, seen);
  const shown = Number.isInteger(c.value) ? Math.round(n).toString() : n.toFixed(1);
  return (
    <article className={cx(s.scCard, seen && s.seen)}>
      <div className={s.scPhoto}>
        <img src={m(c.img)} alt="" />
      </div>
      <div className={s.scWords}>
        <p className={s.scQuote}>{c.text}</p>
        <p className={s.scWho}>
          <span className={s.scLogo} aria-hidden="true">
            {c.logo}
          </span>
          <b>{c.name}</b>
          <span>{c.role}</span>
        </p>
      </div>
      <div className={s.scStat}>
        <p className={s.scNum} aria-label={`${c.value}${c.unit} ${c.label}`}>
          {shown}
          <small>{c.unit}</small>
        </p>
        <p className={s.scLabel}>{c.label}</p>
        {/* the before and after the number is made of */}
        <div className={s.scBars} aria-hidden="true">
          {[c.before, c.after].map((b, k) => (
            <div key={k} className={cx(s.scBar, k === 1 && s.now)}>
              <span>
                {b.label} <em>{b.v}{c.per}</em>
              </span>
              <i style={{ transform: `scaleX(${seen ? b.v / c.max : 0})`, transitionDelay: `${200 + k * 250}ms` }} />
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

export function StatCardsDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const stop = useRef<() => void>(() => {});
  const listRef = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState<boolean[]>(STATS.map(() => false));
  useReset(playKey, scRef, stop, () => setSeen(STATS.map(() => false)));

  // A card counts as arrived once a third of it is in view.
  useEffect(() => {
    const root = scRef.current;
    const list = listRef.current;
    if (!root || !list) return;
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (!e.isIntersecting) continue;
          const i = Number((e.target as HTMLElement).dataset.i);
          setSeen((prev) => (prev[i] ? prev : prev.map((v, k) => (k === i ? true : v))));
        }
      },
      { root, threshold: 0.35 },
    );
    list.querySelectorAll("[data-i]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scRef.current;
    if (!sc) return;
    await g.wait(1400);
    await g.move([0.65, 0.6], 700);
    const max = sc.scrollHeight - sc.clientHeight;
    for (const f of [0.45, 1]) {
      stop.current = scrollToEased(sc, max * f, 2400);
      await g.wait(3600);
    }
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.sc)}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <div className={s.scPage}>
          <nav className={s.scNav}>
            <b>Mesa</b>
            <span>Bookings for small restaurants</span>
            <a className={s.scTry}>Try it free</a>
          </nav>
          <div className={s.scGrid}>
            <div className={s.scSide}>
              <h3>Why small kitchens take their bookings with Mesa.</h3>
              <p>Three owners, in their own words, and what changed once they switched.</p>
              <dl className={s.scSum}>
                <div>
                  <dt>Venues</dt>
                  <dd>640</dd>
                </div>
                <div>
                  <dt>Average rating</dt>
                  <dd>4.8</dd>
                </div>
              </dl>
              <a className={s.scSideCta}>Try Mesa free for 30 days</a>
            </div>
            <div ref={listRef} className={s.scList}>
              {STATS.map((c, i) => (
                <div key={c.name} data-i={i}>
                  <StatCard c={c} seen={seen[i]} />
                </div>
              ))}
              <p className={s.scFoot}>Numbers from each venue&rsquo;s own Mesa dashboard, first six months against the six before.</p>
              <a className={s.scEndCta}>Start taking bookings tonight</a>
            </div>
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ================================================================== */
/* 7. What I do, and who says so                                       */
/* Sam's services as one big list, with a client's words beside each.  */
/* Point at a service and it lights up, a picture of that work glides */
/* level with it, and the review on the left changes to someone who   */
/* hired Sam for exactly that. Real clients, quoted word for word.    */
/* ================================================================== */

const phrase = (id: string) => testimonial.themes.find((x) => x.id === id)?.phrase ?? "";
const rv = (site: string) => reviews.find((r) => r.site === site);

const SERVICES = [
  {
    name: "Brand and identity",
    line: "Logo, colours and type that sound like you, ready for the site and everything else.",
    shot: "routes2change",
    text: phrase("brand"),
    who: testimonial.name,
    role: testimonial.role,
  },
  {
    name: "Website design",
    line: "Pages laid out around what your customers come for, shown working before you pay.",
    shot: "ellevie",
    text: rv("Elle Vie")?.text ?? "",
    who: rv("Elle Vie")?.name ?? "",
    role: rv("Elle Vie")?.role ?? "",
  },
  {
    name: "Website build",
    line: "Fast, hand-built pages you can update yourself, with blog posts and events that just work.",
    shot: "ostara",
    text: "Sam saw the difficulty and gave us a website which was clean and fresh, and easy for us to upload blog posts and add events to.",
    who: rv("Ostara East")?.name ?? "",
    role: rv("Ostara East")?.role ?? "",
  },
  {
    name: "Web apps",
    line: "Accounts, saved things and admin screens, for when a brochure site isn't enough.",
    shot: "recipy",
    text: rv("Recipy")?.text ?? "",
    who: rv("Recipy")?.name ?? "",
    role: rv("Recipy")?.role ?? "",
  },
  {
    name: "Motion and scroll",
    line: "Pages that move with the reader, so the site feels as alive as the business.",
    shot: "gijs",
    text: quote.text,
    who: quote.name,
    role: quote.role,
  },
  {
    name: "Advice and care",
    line: "Plain-English advice on what your site needs, then hosting, updates and backups each month.",
    shot: "routes2change-inner",
    // Paula's whole sentence, word for word.
    text: "He was also able to give us helpful advice about current website practices, which was particularly useful as we didn’t always know what we should be asking for.",
    who: testimonial.name,
    role: testimonial.role,
  },
];

export function TwoInOneDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const [y, setY] = useState(0);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => setAt(0), 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  // The picture lines up with the service that's lit.
  useEffect(() => {
    const ul = listRef.current;
    const li = ul?.children[at] as HTMLElement | undefined;
    if (!ul || !li) return;
    const place = () => setY(li.offsetTop + li.offsetHeight / 2);
    const id = window.setTimeout(place, 0);
    const ro = new ResizeObserver(place);
    ro.observe(ul);
    return () => {
      window.clearTimeout(id);
      ro.disconnect();
    };
  }, [at]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const root = frameRef.current;
    if (!root) return;
    await g.wait(1400);
    for (const i of [1, 2, 3, 4, 5]) {
      const el = root.querySelector<HTMLElement>(`[data-svc='${i}'] button`);
      if (!el) return;
      await g.move(el, 700);
      await g.click();
      await g.wait(1700);
    }
    const next = root.querySelector<HTMLElement>("[data-next]");
    if (next) {
      await g.move(next, 800);
      await g.click();
      await g.wait(1500);
    }
  });

  const S = SERVICES[at];
  const go = (d: number) => setAt((v) => (v + d + SERVICES.length) % SERVICES.length);

  return (
    <div ref={frameRef} className={cx(t.frame, s.tw)}>
      <nav className={s.twNav}>
        <b>Sam MacKinley</b>
        <span>Work</span>
        <span>Prices</span>
        <a className={s.twStart}>Start a project</a>
      </nav>
      <div className={s.twGrid}>
        <aside className={s.twSay} aria-live="polite">
          <div className={s.twArrows}>
            <button type="button" aria-label="Previous review" onClick={() => go(-1)}>
              ←
            </button>
            <button type="button" aria-label="Next review" data-next onClick={() => go(1)}>
              →
            </button>
            <span>
              {at + 1} / {SERVICES.length}
            </span>
          </div>
          <blockquote key={`q${at}`} className={s.twQuote}>
            &ldquo;{S.text}&rdquo;
          </blockquote>
          <p key={`w${at}`} className={s.twWho}>
            <span className={s.twAvatar}>{S.who.slice(0, 1)}</span>
            <span>
              <b>{S.who}</b>
              <small>{S.role}</small>
            </span>
          </p>
        </aside>

        <div className={s.twMain}>
          <p className={s.twLead}>What I can help with</p>
          <ul ref={listRef} className={s.twList}>
            {SERVICES.map((x, i) => (
              <li key={x.name} data-svc={i} className={cx(i === at && s.on)}>
                <button type="button" aria-pressed={i === at} onMouseEnter={() => setAt(i)} onFocus={() => setAt(i)} onClick={() => setAt(i)}>
                  {x.name}
                </button>
                <p className={s.twLine}>
                  {x.line}{" "}
                  <a className={s.twCta} tabIndex={i === at ? 0 : -1}>
                    Start a project like this →
                  </a>
                </p>
              </li>
            ))}
          </ul>
          <figure className={s.twPic} style={{ transform: `translateY(calc(${y}px - 50%))` }} aria-hidden="true">
            {SERVICES.map((x, i) => (
              <img key={x.name} src={w(x.shot)} alt="" className={cx(i === at && s.on)} />
            ))}
          </figure>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
