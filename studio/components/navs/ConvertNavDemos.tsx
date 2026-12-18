"use client";

/* eslint-disable @next/next/no-img-element -- demo screenshots, sized by their boxes */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { scrollToEased } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import s from "./convert.module.css";

const img = (path: string) => `/studio${path}`;

/* ------------------------------------------------------------------ */
/* N4. Smart sticky nav. Research: a header that hides while you read  */
/* and comes back the moment you scroll up keeps the page roomy and    */
/* the menu one flick away. Its own twist: the Book button never       */
/* leaves. When the bar slides away, the button drops into a floating  */
/* pill, so the one action that matters is always on screen.           */
/* ------------------------------------------------------------------ */

type Bar = "top" | "hidden" | "back";

export function SmartStickyDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const last = useRef(0);
  const stop = useRef<() => void>(() => {});
  const [bar, setBar] = useState<Bar>("top");
  const [progress, setProgress] = useState(0);
  const [pillOpen, setPillOpen] = useState(false);

  const onScroll = (el: HTMLDivElement) => {
    const top = el.scrollTop;
    const d = top - last.current;
    last.current = top;
    setProgress(top / Math.max(1, el.scrollHeight - el.clientHeight));
    if (top < el.clientHeight * 0.08) setBar("top");
    else if (d > 3) setBar("hidden");
    else if (d < -3) setBar("back");
  };

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      stop.current();
      const sc = scrollerRef.current;
      if (sc) sc.scrollTop = 0;
      last.current = 0;
      setBar("top");
      setProgress(0);
      setPillOpen(false);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useEffect(() => () => stop.current(), []);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scrollerRef.current;
    if (!sc) return;
    const H = sc.clientHeight;
    await g.wait(700);
    stop.current = scrollToEased(sc, H * 1.3, 1800);
    await g.wait(2300);
    stop.current = scrollToEased(sc, H * 1.05, 700);
    await g.wait(1400);
    stop.current = scrollToEased(sc, H * 2.1, 1500);
    await g.wait(1900);
    await g.move(pillRef.current, 900);
    await g.wait(1300);
    await g.click();
    await g.wait(1200);
  });

  const pillShown = bar === "hidden";

  return (
    <div ref={frameRef} className={cx(t.frame, s.ss)}>
      <div ref={scrollerRef} className={cx(t.scroller, full && t.free)} onScroll={(e) => onScroll(e.currentTarget)}>
        <section className={s.ssHero}>
          <p>Sam MacKinley Studio</p>
          <h3>Websites for small businesses, built and looked after by one person.</h3>
        </section>
        {[
          ["Design that fits", "Your look, your words and your customers, not a theme with your logo on it."],
          ["Built to be found", "Quick on every phone and set up for Google from day one."],
          ["Looked after", "Hosting, fixes and new pages each month, from the person who built it."],
          ["One price a month", "A partner plan covers hosting, SEO, upkeep and build hours you choose."],
        ].map(([h, p], i) => (
          <section key={h} className={s.ssBlock}>
            <span>{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h4>{h}</h4>
              <p>{p}</p>
              <i />
              <i />
              <i />
            </div>
          </section>
        ))}
      </div>

      <header className={cx(s.ssBar, s[`ss_${bar}`])}>
        <b>Sam MacKinley</b>
        <nav>
          <span>Work</span>
          <span>Plans</span>
          <span>About</span>
        </nav>
        <span className={s.ssCta}>Book a free call</span>
        <i className={s.ssProgress} style={{ transform: `scaleX(${progress.toFixed(4)})` }} />
      </header>

      <button
        ref={pillRef}
        type="button"
        className={cx(s.ssPill, pillShown && s.ssPillOn, pillOpen && s.ssPillOpen)}
        onPointerEnter={() => setPillOpen(true)}
        onPointerLeave={() => setPillOpen(false)}
        onClick={() => setPillOpen((o) => !o)}
        tabIndex={pillShown ? 0 : -1}
      >
        <i className={s.ssDot} />
        <span className={s.ssPillText}>
          <b>Book a free call</b>
          <small>15 minutes, replies within a day</small>
        </span>
        <span className={s.ssArrow} aria-hidden="true">
          →
        </span>
      </button>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* N5. Thumb bar. Research: on phones the bottom of the screen is the  */
/* easy reach, and people prefer a bottom bar to a top-corner          */
/* hamburger. Tabs sit under the thumb, Book is a raised button in the */
/* middle that opens a sheet, the bar steps aside while you read, and  */
/* a switch shows where thumbs really reach.                           */
/* ------------------------------------------------------------------ */

const TABS = [
  { id: "home", label: "Home" },
  { id: "work", label: "Work" },
  { id: "book", label: "Book" },
  { id: "plans", label: "Plans" },
  { id: "chat", label: "Contact" },
] as const;
type TabId = (typeof TABS)[number]["id"];

function TabIcon({ id }: { id: TabId }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {id === "home" && <path {...common} d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z" />}
      {id === "work" && (
        <g {...common}>
          <rect x="4" y="4" width="7" height="7" rx="1.5" />
          <rect x="13" y="4" width="7" height="7" rx="1.5" />
          <rect x="4" y="13" width="7" height="7" rx="1.5" />
          <rect x="13" y="13" width="7" height="7" rx="1.5" />
        </g>
      )}
      {id === "book" && (
        <g {...common} strokeWidth={2.2}>
          <path d="M12 6 V18 M6 12 H18" />
        </g>
      )}
      {id === "plans" && <path {...common} d="M4 12 L12 4 H20 V12 L12 20 Z M16 8 h.01" />}
      {id === "chat" && <path {...common} d="M5 6 H19 V16 H10 L6 19 V16 H5 Z" />}
    </svg>
  );
}

const SLOTS = ["Tomorrow 10:00", "Tomorrow 15:30", "Thursday 11:00"];

export function ThumbBarDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const tabEls = useRef<Array<HTMLButtonElement | null>>([]);
  const slotEls = useRef<Array<HTMLButtonElement | null>>([]);
  const zoneRef = useRef<HTMLButtonElement>(null);
  const last = useRef(0);
  const stop = useRef<() => void>(() => {});
  const [tab, setTab] = useState<Exclude<TabId, "book">>("home");
  const [dir, setDir] = useState(1);
  const [hidden, setHidden] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [booked, setBooked] = useState<number | null>(null);
  const [zones, setZones] = useState(false);

  const go = (id: TabId) => {
    if (id === "book") {
      setSheet(true);
      setBooked(null);
      return;
    }
    const order = TABS.map((x) => x.id);
    setDir(order.indexOf(id) >= order.indexOf(tab) ? 1 : -1);
    setTab(id);
    setHidden(false);
    if (screenRef.current) screenRef.current.scrollTop = 0;
    last.current = 0;
  };

  const pickSlot = (i: number) => {
    setBooked(i);
    window.setTimeout(() => setSheet(false), 1100);
  };

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      stop.current();
      if (screenRef.current) screenRef.current.scrollTop = 0;
      last.current = 0;
      setTab("home");
      setHidden(false);
      setSheet(false);
      setBooked(null);
      setZones(false);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useEffect(() => () => stop.current(), []);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = screenRef.current;
    await g.wait(500);
    await g.move(tabEls.current[1], 800);
    await g.click();
    await g.wait(700);
    if (sc) stop.current = scrollToEased(sc, sc.clientHeight * 0.9, 1100);
    await g.wait(1500);
    if (sc) stop.current = scrollToEased(sc, sc.clientHeight * 0.6, 500);
    await g.wait(900);
    await g.move(tabEls.current[3], 500);
    await g.click();
    await g.wait(900);
    await g.move(tabEls.current[2], 500);
    await g.click();
    await g.wait(900);
    await g.move(slotEls.current[1], 600);
    await g.click();
    await g.wait(1500);
    await g.move(zoneRef.current, 900);
    await g.click();
    await g.wait(1600);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.tb, full && s.tbFull)}>
      <div className={s.tbSide}>
        <p className={s.tbKicker}>On phones</p>
        <h3>Menus belong where thumbs are.</h3>
        <ul>
          <li>
            <b>Tabs at the bottom.</b> The easy reach on a phone held in one hand.
          </li>
          <li>
            <b>Out of the way while you read.</b> Scroll up and it&rsquo;s back.
          </li>
          <li>
            <b>Book is one tap.</b> A raised button in the middle, always in reach.
          </li>
        </ul>
        <button ref={zoneRef} type="button" className={cx(s.tbZoneBtn, zones && s.on)} aria-pressed={zones} onClick={() => setZones((z) => !z)}>
          <i /> Show the thumb zone
        </button>
      </div>

      <div className={s.phone}>
        <div className={s.notch} aria-hidden="true" />
        <div className={s.status} aria-hidden="true">
          <span>9:41</span>
          <span>●●●</span>
        </div>
        <div
          ref={screenRef}
          className={s.screen}
          onScroll={(e) => {
            const top = e.currentTarget.scrollTop;
            const d = top - last.current;
            last.current = top;
            if (top < 20) setHidden(false);
            else if (d > 3) setHidden(true);
            else if (d < -3) setHidden(false);
          }}
        >
          <div key={tab} className={s.tbPage} style={{ ["--dir" as string]: dir }}>
            {tab === "home" && (
              <>
                <p className={s.tbSmall}>Sam MacKinley Studio</p>
                <h4 className={s.tbBig}>Sites that look sharp and work hard.</h4>
                <div className={s.tbCard} style={{ background: "#c4ea3c" }}>
                  <b>Book a free call</b>
                  <span>15 minutes, no pressure</span>
                </div>
                {["yoyogi", "ellevie", "torc"].map((n) => (
                  <img key={n} className={s.tbImg} src={img(`/work/${n}.jpg`)} alt="" />
                ))}
              </>
            )}
            {tab === "work" && (
              <>
                <h4 className={s.tbBig}>Work</h4>
                {["yoyogi", "ellevie", "torc", "routes2change", "james", "recipy"].map((n) => (
                  <img key={n} className={s.tbImg} src={img(`/work/${n}.jpg`)} alt="" />
                ))}
              </>
            )}
            {tab === "plans" && (
              <>
                <h4 className={s.tbBig}>Plans</h4>
                {[
                  ["One-page site", "Everything on one well-made page"],
                  ["Full website", "Room for services, work and news"],
                  ["Monthly partner", "Hosting, SEO and build hours"],
                ].map(([a, b]) => (
                  <div key={a} className={s.tbCard}>
                    <b>{a}</b>
                    <span>{b}</span>
                  </div>
                ))}
              </>
            )}
            {tab === "chat" && (
              <>
                <h4 className={s.tbBig}>Say hello</h4>
                <div className={s.tbCard}>
                  <b>samleemac@outlook.com</b>
                  <span>Replies within a day, weekdays 9 to 6</span>
                </div>
              </>
            )}
          </div>
        </div>

        <nav className={cx(s.tabs, hidden && s.tabsHidden)} aria-label="Tabs">
          <i
            className={s.tabBlob}
            style={{ transform: `translateX(${[0, 1, 2, 3, 4][TABS.findIndex((x) => x.id === tab)] * 100}%)` }}
            aria-hidden="true"
          />
          {TABS.map((x, i) => (
            <button
              key={x.id}
              ref={(el) => {
                tabEls.current[i] = el;
              }}
              type="button"
              className={cx(s.tab, x.id === "book" && s.tabBook, x.id === tab && s.on)}
              aria-current={x.id === tab ? "page" : undefined}
              onClick={() => go(x.id)}
            >
              <TabIcon id={x.id} />
              <span>{x.label}</span>
            </button>
          ))}
        </nav>

        <div className={cx(s.sheetVeil, sheet && s.on)} onClick={() => setSheet(false)} aria-hidden="true" />
        <div className={cx(s.sheet, sheet && s.on)} aria-hidden={!sheet}>
          <i className={s.grab} />
          <b>Book a 15 min call</b>
          <span>Pick a time that suits you</span>
          <div className={s.slots}>
            {SLOTS.map((slot, i) => (
              <button
                key={slot}
                ref={(el) => {
                  slotEls.current[i] = el;
                }}
                type="button"
                tabIndex={sheet ? 0 : -1}
                className={booked === i ? s.on : undefined}
                onClick={() => pickSlot(i)}
              >
                {booked === i ? "Booked ✓" : slot}
              </button>
            ))}
          </div>
        </div>

        <div className={cx(s.zones, zones && s.on)} aria-hidden="true">
          <span className={s.zHard}>Hard to reach</span>
          <span className={s.zOk}>A stretch</span>
          <span className={s.zEasy}>Easy</span>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* N6. Search-first nav. Research: people who search arrive knowing    */
/* what they want, and keeping search open in the bar (not behind an   */
/* icon) has lifted sales in tests. The search box is the centre of    */
/* this nav: suggestions before you type, grouped instant results with */
/* the match highlighted, arrow keys and Enter, and / to jump in.       */
/* ------------------------------------------------------------------ */

type Hit = { kind: "Page" | "Project" | "Answer"; title: string; hint: string; words: string; image?: string };

const INDEX: Hit[] = [
  { kind: "Page", title: "Plans and prices", hint: "One page, a full site, or a monthly partner", words: "price cost how much plans pricing money" },
  { kind: "Page", title: "Work", hint: "Recent sites for small businesses", words: "portfolio projects examples" },
  { kind: "Page", title: "Make it yours", hint: "See a homepage in your trade", words: "builder template homepage demo" },
  { kind: "Page", title: "Contact", hint: "Email or book a 15 min call", words: "email call book talk hello" },
  { kind: "Project", title: "Elle Vie", hint: "Hair and beauty salon, Belper", words: "salon hair beauty booking", image: "/work/ellevie.jpg" },
  { kind: "Project", title: "Yoyogi", hint: "Concept site, coffee and matcha, Madrid", words: "cafe café coffee matcha menu restaurant", image: "/work/yoyogi.jpg" },
  { kind: "Project", title: "James Agro", hint: "Services site in two languages", words: "trades services quote bilingual", image: "/work/james.jpg" },
  { kind: "Project", title: "TORC", hint: "Outdoor trips landing page", words: "outdoor trips adventure booking", image: "/work/torc.jpg" },
  { kind: "Project", title: "Routes2Change", hint: "Wellbeing organisation", words: "charity wellbeing community nonprofit", image: "/work/routes2change.jpg" },
  { kind: "Project", title: "Recipy", hint: "Recipe sharing site", words: "recipes food app", image: "/work/recipy.jpg" },
  { kind: "Answer", title: "Do you host the site?", hint: "Yes: hosting and care come with the monthly partner plan.", words: "hosting host domain care maintenance" },
  { kind: "Answer", title: "Can I update it myself?", hint: "Yes: sites can come with a simple editor for your pages.", words: "edit update cms admin myself" },
  { kind: "Answer", title: "Where are you based?", hint: "Galicia, Spain, working with businesses anywhere.", words: "location where based spain uk" },
  { kind: "Answer", title: "Will it show up on Google?", hint: "SEO setup is part of every build.", words: "seo google search rank found" },
];
const POPULAR = ["salon", "prices", "hosting", "café"];

function Mark({ text, q }: { text: string; q: string }) {
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

export function SearchNavDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const resultEls = useRef<Array<HTMLButtonElement | null>>([]);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [dest, setDest] = useState<{ hit: Hit; q: string } | null>(null);

  const hits = useMemo(() => {
    const k = q.trim().toLowerCase();
    if (!k) return [];
    return INDEX.filter((h) => `${h.title} ${h.hint} ${h.words}`.toLowerCase().includes(k)).slice(0, 6);
  }, [q]);

  const choose = useCallback(
    (h: Hit) => {
      setDest({ hit: h, q: q.trim() });
      setOpen(false);
      inputRef.current?.blur();
    },
    [q],
  );

  // "/" jumps into search, as on many sites, while this demo is open big.
  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [full]);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setQ("");
      setOpen(false);
      setActive(0);
      setDest(null);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(500);
    await g.move(boxRef.current, 900);
    await g.click();
    setOpen(true);
    await g.wait(900);
    for (const ch of "salon") {
      setQ((v) => v + ch);
      setActive(0);
      await g.wait(140 + Math.random() * 90);
    }
    await g.wait(900);
    await g.move(resultEls.current[0], 600);
    await g.wait(300);
    await g.click();
    await g.wait(1600);
  });

  const groups = (["Page", "Project", "Answer"] as const)
    .map((kind) => ({ kind, items: hits.filter((h) => h.kind === kind) }))
    .filter((gr) => gr.items.length);
  let n = -1;

  return (
    <div ref={frameRef} className={cx(t.frame, s.sn)}>
      <header className={s.snBar}>
        <b className={s.snLogo}>Sam MacKinley</b>
        <div ref={boxRef} className={cx(s.snBox, open && s.on)} onClick={() => inputRef.current?.focus()}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="8.5" cy="8.5" r="5.5" />
            <path d="M13 13 L17 17" />
          </svg>
          <input
            ref={inputRef}
            value={q}
            placeholder="Search: try “salon” or “prices”"
            aria-label="Search the site"
            onFocus={() => setOpen(true)}
            onBlur={() => window.setTimeout(() => setOpen(false), 150)}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
              setOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(hits.length - 1, a + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(0, a - 1));
              } else if (e.key === "Enter" && hits[active]) {
                choose(hits[active]);
              } else if (e.key === "Escape") {
                setOpen(false);
                inputRef.current?.blur();
              }
            }}
          />
          <kbd>/</kbd>
        </div>
        <span className={s.snCta}>Book a call</span>

        <div className={cx(s.snPanel, open && s.on)} onPointerDown={(e) => e.preventDefault()}>
          {!q.trim() && (
            <div className={s.snEmpty}>
              <p>Popular searches</p>
              <span>
                {POPULAR.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      setQ(p);
                      setActive(0);
                      inputRef.current?.focus();
                    }}
                  >
                    {p}
                  </button>
                ))}
              </span>
            </div>
          )}
          {q.trim() && !hits.length && (
            <div className={s.snEmpty}>
              <p>Nothing for “{q}” yet. Try “prices” or “hosting”, or just ask:</p>
              <span>
                <button type="button">Email Sam about “{q}”</button>
              </span>
            </div>
          )}
          {groups.map((gr) => (
            <div key={gr.kind} className={s.snGroup}>
              <p>{gr.kind === "Page" ? "Pages" : gr.kind === "Project" ? "Projects" : "Answers"}</p>
              {gr.items.map((h) => {
                n += 1;
                const idx = n;
                return (
                  <button
                    key={h.title}
                    ref={(el) => {
                      resultEls.current[idx] = el;
                    }}
                    type="button"
                    className={cx(s.snHit, idx === active && s.on)}
                    onPointerEnter={() => setActive(idx)}
                    onClick={() => choose(h)}
                  >
                    {h.image ? <img src={img(h.image)} alt="" /> : <i className={s.snGlyph}>{h.kind === "Answer" ? "?" : "→"}</i>}
                    <span>
                      <b>
                        <Mark text={h.title} q={q.trim()} />
                      </b>
                      <small>
                        <Mark text={h.hint} q={q.trim()} />
                      </small>
                    </span>
                    <kbd>↵</kbd>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </header>

      <section key={dest?.hit.title ?? "home"} className={s.snPage}>
        {dest ? (
          <>
            <p className={s.snCrumb}>
              Search › “{dest.q}” › <b>{dest.hit.title}</b>
            </p>
            <h3>{dest.hit.title}</h3>
            <p className={s.snLede}>{dest.hit.hint}</p>
            {dest.hit.image && <img className={s.snImg} src={img(dest.hit.image)} alt="" />}
          </>
        ) : (
          <>
            <p className={s.snCrumb}>Sam MacKinley Studio · Galicia, Spain</p>
            <h3>Know what you&rsquo;re after? Just type it.</h3>
            <p className={s.snLede}>Every page, project and common question, one search away.</p>
          </>
        )}
      </section>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
