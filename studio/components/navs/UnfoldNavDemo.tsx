"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { still, useReset } from "./showpiece";
import s from "./unfold.module.css";

/* ------------------------------------------------------------------ */
/* N32. Unfolding nav. A small glass bar that opens into the whole     */
/* menu: wider first, taller a beat later, then the links rise in one  */
/* by one. Point at a link and the rest step back while the page it    */
/* goes to shows behind the glass. Every decision that got it from a   */
/* stock menu to this one is a switch, so any of them can be undone.   */
/* ------------------------------------------------------------------ */

type Page = { id: string; pic: string; stock: string; icon: string; line: string; facts: [string, string][]; badge?: boolean };
const PAGES: Page[] = [
  { id: "Palm house", pic: "palm", stock: "Discover our curated collection", icon: "M12 21V11M12 11C9 6 5 6 3 9c4-1 7 0 9 2M12 11c3-5 7-5 9-2-4-1-7 0-9 2M12 11c-1-4 0-7 3-8-1 3-1 5-3 8", line: "Eleven metres of glass, and the palms have found the top.", facts: [["Open", "Tuesday to Sunday, 9 to 6"], ["Ticket", "€6, under twelves free"]] },
  { id: "Café", pic: "cafe", stock: "Crafted with passion, served with love", icon: "M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10h2a2.5 2.5 0 0 1 0 5h-2M8 3v3M12 3v3", line: "Cake under a banana leaf. It drips a bit, so sit on the left.", facts: [["Coffee", "€1.80"], ["Orange cake", "€4, usually gone by three"]] },
  { id: "Evenings", pic: "night", stock: "Unforgettable experiences await", icon: "M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z", line: "Fridays, once the glass goes blue. Bring a jumper, then take it off.", facts: [["Doors", "Fridays, 8 till 11"], ["Ticket", "€12, first drink in it"]], badge: true },
  { id: "Visit", pic: "visit", stock: "Plan your perfect day with us", icon: "M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z", line: "Come early, while it’s cold outside and already June in here.", facts: [["Bus", "The 4 stops at the gate"], ["Pushchairs", "Yes. Heels, no"]] },
];

const FIXES = ["Clear the clutter", "Lose the icons", "One piece, not two", "Type with character", "Room to breathe", "Rounder corners", "Frosted glass", "Unfold, don’t pop", "The others fade"];
const ALL = FIXES.map(() => true);
const NONE = FIXES.map(() => false);

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);

export function UnfoldNavDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const links = useRef<Array<HTMLAnchorElement | null>>([]);
  const fixes = useRef<Array<HTMLButtonElement | null>>([]);
  const [page, setPage] = useState(0);
  const [over, setOver] = useState(-1);
  // A card has nobody to open it, so it rests open. Full size starts as the bar.
  const [open, setOpen] = useState(!full);
  const [on, setOn] = useState(ALL);

  const shown = open && over >= 0 ? over : page;
  const id = full ? "unfold-menu-full" : "unfold-menu";

  const shut = () => {
    setOpen(false);
    setOver(-1);
  };
  const go = (i: number) => {
    setPage(i);
    // The link is about to vanish, so hand its focus on. Never take focus when the demo plays itself.
    if (frameRef.current?.contains(document.activeElement)) menuRef.current?.focus({ preventScroll: true });
    shut();
  };

  // Escape folds the menu away first. Only then is it the gallery's turn.
  useEffect(() => {
    const el = frameRef.current;
    if (!el || !open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setOpen(false);
      setOver(-1);
      menuRef.current?.focus({ preventScroll: true });
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, [open]);

  useReset(playKey, () => {
    setPage(0);
    setOver(-1);
    setOpen(true);
    setOn(still() ? ALL : NONE);
  });

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(900);
    for (let i = 0; i < FIXES.length; i++) {
      const b = fixes.current[i];
      const row = listRef.current;
      // On a phone the switches are a strip, so bring the next one along.
      if (b && row && row.scrollWidth > row.clientWidth) row.scrollTo({ left: b.offsetLeft - 40, behavior: "instant" });
      await g.move(b, i ? 260 : 800);
      await g.click();
      await g.wait(i === 6 ? 520 : 330);
    }
    await g.move(menuRef.current, 600);
    await g.click();
    await g.wait(750);
    // The bar has drawn in, and its button with it.
    await g.move(menuRef.current, 350);
    await g.wait(200);
    await g.click();
    await g.wait(1250);
    await g.move(links.current[1], 600);
    await g.wait(650);
    await g.move(links.current[2], 350);
    await g.wait(800);
    await g.click();
    await g.wait(1400);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.uf, open && s.open)}>
      <div className={s.photos} onClick={shut} aria-hidden="true">
        {PAGES.map((p, i) => (
          <picture key={p.id} className={cx(shown === i && s.now)}>
            <source media="(max-width: 700px)" srcSet={`/studio/media/vd-${p.pic}-s.webp`} />
            <img src={`/studio/media/vd-${p.pic}.webp`} alt="" loading="lazy" />
          </picture>
        ))}
      </div>

      {PAGES.map((p, i) => (
        <section key={p.id} className={cx(s.copy, shown === i && s.now)} aria-label={p.id} aria-hidden={shown !== i}>
          <h3>{p.id}</h3>
          <p>{p.line}</p>
          <dl>
            {p.facts.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}

      <div className={s.fixes} role="group" aria-label="Nine changes to the menu">
        <div className={s.ends}>
          <button type="button" aria-pressed={on.every((v) => !v)} onClick={() => setOn(NONE)}>
            Before
          </button>
          <button type="button" aria-pressed={on.every(Boolean)} onClick={() => setOn(ALL)}>
            After
          </button>
        </div>
        <ul ref={listRef}>
          {FIXES.map((f, i) => (
            <li key={f}>
              <button
                ref={(el) => {
                  fixes.current[i] = el;
                }}
                type="button"
                aria-pressed={on[i]}
                onClick={() => {
                  setOn((v) => v.map((x, k) => (k === i ? !x : x)));
                  // The last two are movements, so there has to be a menu to see them in.
                  setOpen(true);
                }}
              >
                <b>{i + 1}</b>
                <span>{f}</span>
                <i aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <nav className={cx(s.nav, ...on.map((v, i) => v && s[`f${i + 1}`]))} aria-label="Verdín">
        <div id={id} className={s.sheet} inert={!open}>
          <div className={s.clip}>
            <div className={s.inner}>
              <p className={s.eyebrow} aria-hidden={on[0]}>
                Navigation
              </p>
              <ul onPointerLeave={() => setOver(-1)}>
                {PAGES.map((p, i) => (
                  <li key={p.id} style={{ "--i": i } as React.CSSProperties} className={cx(over === i && s.hot, over >= 0 && over !== i && s.back)}>
                    <a
                      ref={(el) => {
                        links.current[i] = el;
                      }}
                      href={`#${p.pic}`}
                      aria-current={page === i ? "page" : undefined}
                      onPointerEnter={(e) => e.pointerType !== "touch" && setOver(i)}
                      onFocus={(e) => e.currentTarget.matches(":focus-visible") && setOver(i)}
                      onBlur={() => setOver(-1)}
                      onClick={(e) => {
                        e.preventDefault();
                        go(i);
                      }}
                    >
                      <span className={s.icon} aria-hidden="true">
                        <Icon d={p.icon} />
                      </span>
                      <span className={s.words}>
                        <span className={s.mask}>
                          <span className={s.word}>
                            {p.id}
                            {p.badge ? <em aria-hidden={on[0]}>New</em> : null}
                          </span>
                        </span>
                        <small aria-hidden={on[0]}>{p.stock}</small>
                      </span>
                      <span className={s.chev} aria-hidden="true">
                        <Icon d="M9 5l7 7-7 7" />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              <hr />
              <p className={s.small}>
                <span>
                  <Icon d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2" />
                  Tuesday to Sunday, 9 to 6
                </span>
                <span>
                  <Icon d={PAGES[3].icon} />
                  Behind the station, follow the steam
                </span>
              </p>
              <button type="button" className={s.start} inert={on[0]} onClick={() => go(3)}>
                Get started &rarr;
              </button>
            </div>
          </div>
        </div>
        <div className={s.bar}>
          <button type="button" className={s.brand} onClick={() => go(0)} aria-label="Verdín, back to the palm house">
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <path d="M16 3C7 8 5 17 16 29 27 17 25 8 16 3z" />
              <path d="M16 11v18M16 17l-4-3.5M16 17l4-3.5M16 22l-3.5-3M16 22l3.5-3" className={s.vein} />
            </svg>
            Verdín
          </button>
          <button ref={menuRef} type="button" className={s.menu} aria-expanded={open} aria-controls={id} onClick={() => (open ? shut() : setOpen(true))}>
            <span aria-hidden={open}>Menu</span>
            <span aria-hidden={!open}>Close</span>
          </button>
        </div>
      </nav>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
