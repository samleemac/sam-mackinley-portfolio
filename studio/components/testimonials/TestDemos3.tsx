"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { quote, reviews, testimonial } from "@/content";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { w } from "./shared";
import s from "./test3.module.css";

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
