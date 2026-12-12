"use client";

/* eslint-disable @next/next/no-img-element -- demo screenshots, sized by their boxes */
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { scrollToEased } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import s from "./more.module.css";

const img = (path: string) => `/studio${path}`;

/* ------------------------------------------------------------------ */
/* N7. Picture menu. Research: mega menus beat plain dropdowns because */
/* people see every option at once, and pictures make it obvious what */
/* is behind each link. Its own twist: the big picture on the right    */
/* follows the link you're pointing at, so you see the page before you */
/* click. It opens on a short hover delay and stays open on the way    */
/* down to the panel, the two details that make hover menus usable.   */
/* ------------------------------------------------------------------ */

type MenuId = "work" | "services";

const MENUS: Record<MenuId, { label: string; items: { id: string; title: string; note: string; pic: string }[]; cta: string }> = {
  work: {
    label: "Work",
    cta: "See all projects",
    items: [
      { id: "ellevie", title: "Elle Vie", note: "Hair and beauty salon", pic: "/work/ellevie.jpg" },
      { id: "james", title: "James Agro", note: "Earthworks and transport", pic: "/work/james.jpg" },
      { id: "routes", title: "Routes 2 Change", note: "Community wellbeing", pic: "/work/routes2change.jpg" },
      { id: "recipy", title: "Recipy", note: "Recipe app", pic: "/work/recipy.jpg" },
    ],
  },
  services: {
    label: "Services",
    cta: "Compare plans",
    items: [
      { id: "site", title: "A new website", note: "Designed and built for you", pic: "/work/ellevie-inner.jpg" },
      { id: "partner", title: "Partner plan", note: "Built and looked after monthly", pic: "/work/james-inner.jpg" },
      { id: "seo", title: "Get found", note: "Google, maps and reviews", pic: "/work/routes2change-inner.jpg" },
      { id: "refresh", title: "A refresh", note: "New look, same address", pic: "/work/recipy-inner.jpg" },
    ],
  },
};

export function PictureMenuDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const tabRefs = useRef<Partial<Record<MenuId, HTMLButtonElement | null>>>({});
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const openTimer = useRef(0);
  const closeTimer = useRef(0);
  const [open, setOpen] = useState<MenuId | null>(null);
  const [hot, setHot] = useState<string | null>(null);
  const [went, setWent] = useState<string | null>(null);

  // A short wait before opening, so a pointer passing over doesn't flash
  // the panel, and a longer one before closing, so the trip down to it is safe.
  const enter = (id: MenuId) => {
    window.clearTimeout(closeTimer.current);
    window.clearTimeout(openTimer.current);
    openTimer.current = window.setTimeout(() => {
      setOpen(id);
      setHot(MENUS[id].items[0].id);
    }, open ? 0 : 140);
  };
  const leave = () => {
    window.clearTimeout(openTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(null), 320);
  };
  const stay = () => window.clearTimeout(closeTimer.current);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setOpen(null);
      setHot(null);
      setWent(null);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useEffect(
    () => () => {
      window.clearTimeout(openTimer.current);
      window.clearTimeout(closeTimer.current);
    },
    [],
  );

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(600);
    await g.move(tabRefs.current.work ?? null, 900);
    await g.wait(900);
    for (const id of ["james", "routes", "recipy"]) {
      await g.move(itemRefs.current[id] ?? null, 650);
      await g.wait(800);
    }
    await g.move(tabRefs.current.services ?? null, 700);
    await g.wait(900);
    await g.move(itemRefs.current.partner ?? null, 700);
    await g.wait(700);
    await g.click();
    await g.wait(1800);
  });

  const menu = open ? MENUS[open] : null;
  const pic = menu?.items.find((i) => i.id === hot) ?? menu?.items[0];

  return (
    <div ref={frameRef} className={cx(t.frame, s.pm)}>
      <header className={s.pmBar} onPointerLeave={leave}>
        <b className={s.pmLogo}>Sam.</b>
        <nav className={s.pmNav}>
          {(Object.keys(MENUS) as MenuId[]).map((id) => (
            <button
              key={id}
              ref={(el) => {
                tabRefs.current[id] = el;
              }}
              type="button"
              className={cx(s.pmTab, open === id && s.on)}
              aria-expanded={open === id}
              onPointerEnter={() => enter(id)}
              onClick={() => setOpen((o) => (o === id ? null : id))}
            >
              {MENUS[id].label}
              <span aria-hidden="true">▾</span>
            </button>
          ))}
          <span className={s.pmLink}>About</span>
          <span className={s.pmLink}>Plans</span>
        </nav>
        <span className={s.pmCta}>Start a project</span>

        <div className={cx(s.pmPanel, menu && s.pmPanelOn)} onPointerEnter={stay}>
          {menu && (
            <div key={open} className={s.pmInner}>
              <div className={s.pmList}>
                {menu.items.map((it, i) => (
                  <a
                    key={it.id}
                    ref={(el) => {
                      itemRefs.current[it.id] = el;
                    }}
                    href="#"
                    className={cx(s.pmItem, hot === it.id && s.on)}
                    style={{ ["--i" as string]: i }}
                    onPointerEnter={() => setHot(it.id)}
                    onFocus={() => setHot(it.id)}
                    onClick={(e) => {
                      e.preventDefault();
                      setWent(it.title);
                      setOpen(null);
                    }}
                  >
                    <img src={img(it.pic)} alt="" />
                    <span>
                      <b>{it.title}</b>
                      <small>{it.note}</small>
                    </span>
                  </a>
                ))}
                <span className={s.pmMore}>{menu.cta} →</span>
              </div>
              <div className={s.pmPreview}>
                {menu.items.map((it) => (
                  <img key={it.id} src={img(it.pic)} alt="" className={cx(pic?.id === it.id && s.on)} />
                ))}
                <span className={s.pmCaption}>
                  <b>{pic?.title}</b> {pic?.note}
                </span>
              </div>
            </div>
          )}
        </div>
      </header>

      <div className={cx(s.pmPage, menu && s.pmDim)}>
        <p>{went ? `You opened ${went}` : "Websites for owner-run businesses"}</p>
        <h3>{went ? "Seen it before you clicked." : "Point at Work or Services."}</h3>
        <div className={s.pmGhostRows}>
          <i />
          <i />
          <i />
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* N8. Open-now bar. Research: for local businesses, a phone number    */
/* people can tap at the top of the page wins more calls than a form,  */
/* and opening hours are one of the first things they look for. This   */
/* bar answers "are you open?" live from the hours, puts Call, Find us */
/* and Book in one tap, and folds into a slim bar as you scroll.       */
/* ------------------------------------------------------------------ */

const HOURS: [string, number, number][] = [
  ["Mon", 0, 0],
  ["Tue", 9, 18],
  ["Wed", 9, 18],
  ["Thu", 9, 20],
  ["Fri", 9, 20],
  ["Sat", 8, 16],
  ["Sun", 0, 0],
];
const fmtH = (h: number) => `${String(h).padStart(2, "0")}:00`;

/** Open or closed right now, from the hours above. */
function status(now: Date) {
  const d = (now.getDay() + 6) % 7; // Monday first
  const h = now.getHours() + now.getMinutes() / 60;
  const [, o, c] = HOURS[d];
  if (o !== c && h >= o && h < c) {
    const left = c - h;
    return { open: true, text: left <= 1 ? `Open, closes soon (${fmtH(c)})` : `Open now, until ${fmtH(c)}`, day: d };
  }
  for (let k = 0; k < 7; k++) {
    const dd = (d + k) % 7;
    const [name, oo, cc] = HOURS[dd];
    if (oo === cc) continue;
    if (k === 0 && h < oo) return { open: false, text: `Closed, opens ${fmtH(oo)}`, day: d };
    if (k > 0) return { open: false, text: `Closed, opens ${k === 1 ? "tomorrow" : name} ${fmtH(oo)}`, day: d };
  }
  return { open: false, text: "Closed", day: d };
}

export function OpenNowDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLButtonElement>(null);
  const callRef = useRef<HTMLButtonElement>(null);
  const stop = useRef<() => void>(() => {});
  const [now, setNow] = useState<Date | null>(null);
  const [slim, setSlim] = useState(false);
  const [hours, setHours] = useState(false);
  const [sheet, setSheet] = useState<null | "call" | "map">(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 30000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      stop.current();
      if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
      setSlim(false);
      setHours(false);
      setSheet(null);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useEffect(() => () => stop.current(), []);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(600);
    await g.move(statusRef.current, 900);
    await g.click();
    await g.wait(1800);
    await g.click();
    await g.wait(400);
    const sc = scrollerRef.current;
    if (sc) stop.current = scrollToEased(sc, sc.clientHeight * 0.9, 1400);
    await g.wait(1700);
    await g.move(callRef.current, 800);
    await g.click();
    await g.wait(2200);
  });

  const st = now ? status(now) : null;

  return (
    <div ref={frameRef} className={cx(t.frame, s.onw)}>
      <div
        ref={scrollerRef}
        className={cx(t.scroller, full && t.free)}
        onScroll={(e) => setSlim(e.currentTarget.scrollTop > e.currentTarget.clientHeight * 0.12)}
      >
        <section className={s.onHero}>
          <p>Hair and colour in the old town</p>
          <h3>Lumen Hair</h3>
        </section>
        {["Cuts and colour", "Prices", "Find us"].map((h) => (
          <section key={h} className={s.onBlock}>
            <h4>{h}</h4>
            <i />
            <i />
          </section>
        ))}
      </div>

      <header className={cx(s.onBar, slim && s.onSlim)}>
        <div className={s.onStrip}>
          <button
            ref={statusRef}
            type="button"
            className={cx(s.onStatus, st?.open ? s.onOpen : s.onClosed)}
            aria-expanded={hours}
            onClick={() => setHours((h) => !h)}
          >
            <i aria-hidden="true" />
            {st ? st.text : "Opening hours"}
            <span aria-hidden="true">▾</span>
          </button>
          <span className={s.onAddr}>12 Market Street</span>
        </div>
        <div className={s.onMain}>
          <b>Lumen Hair</b>
          <div className={s.onActs}>
            <button ref={callRef} type="button" onClick={() => setSheet("call")}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
              </svg>
              <span>Call</span>
            </button>
            <button type="button" onClick={() => setSheet("map")}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
                <circle cx="12" cy="9.5" r="2.5" />
              </svg>
              <span>Find us</span>
            </button>
            <span className={s.onBook}>Book</span>
          </div>
        </div>
        {hours && (
          <ul className={s.onHours}>
            {HOURS.map(([d, o, c], i) => (
              <li key={d} className={cx(st?.day === i && s.on)}>
                <span>{d}</span>
                <span>{o === c ? "Closed" : `${fmtH(o)} – ${fmtH(c)}`}</span>
              </li>
            ))}
          </ul>
        )}
      </header>

      {sheet && (
        <div className={s.onSheet} onClick={() => setSheet(null)}>
          <div onClick={(e) => e.stopPropagation()}>
            {sheet === "call" ? (
              <>
                <b>Call Lumen Hair?</b>
                <span>01234 567 890 · {st?.open ? "someone's in now" : "leave a message, we'll ring back"}</span>
              </>
            ) : (
              <>
                <b>12 Market Street</b>
                <span>Opens directions in your maps app. 2 minutes from the square.</span>
              </>
            )}
            <button type="button" onClick={() => setSheet(null)}>
              {sheet === "call" ? "Call now" : "Open maps"}
            </button>
          </div>
        </div>
      )}
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* N9. You-are-here nav. Research: most sites fail to show people      */
/* where they are, and one-page sites are worst, because every link    */
/* points at the same page. This bar follows you: a pill slides to the */
/* section you're reading, each label fills as you read it, and on a   */
/* phone it folds into "2 of 5" with the section name.                 */
/* ------------------------------------------------------------------ */

const SECTIONS = [
  { id: "bread", label: "Bread", h: "Baked before six", tone: "#efe2cf" },
  { id: "cakes", label: "Cakes", h: "Something for the table", tone: "#ead7d6" },
  { id: "coffee", label: "Coffee", h: "Beans from down the road", tone: "#dfe3d6" },
  { id: "orders", label: "Orders", h: "Order a celebration cake", tone: "#e6e0ee" },
  { id: "visit", label: "Visit", h: "Find the bakery", tone: "#e4ddd3" },
];

export function YouAreHereDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const secRefs = useRef<Array<HTMLElement | null>>([]);
  const stop = useRef<() => void>(() => {});
  const [fill, setFill] = useState<number[]>(SECTIONS.map(() => 0));
  const [cur, setCur] = useState(0);
  const [pill, setPill] = useState({ x: 0, w: 0 });

  const measure = () => {
    const sc = scrollerRef.current;
    if (!sc) return;
    const mid = sc.scrollTop + sc.clientHeight * 0.35;
    let c = 0;
    const f = secRefs.current.map((el, i) => {
      if (!el) return 0;
      if (mid >= el.offsetTop) c = i;
      return Math.max(0, Math.min(1, (mid - el.offsetTop) / el.offsetHeight));
    });
    setFill(f);
    setCur(c);
    const tab = tabRefs.current[c];
    if (tab) setPill({ x: tab.offsetLeft, w: tab.offsetWidth });
  };

  const go = (i: number) => {
    const sc = scrollerRef.current;
    const el = secRefs.current[i];
    if (!sc || !el) return;
    stop.current();
    stop.current = scrollToEased(sc, el.offsetTop - sc.clientHeight * 0.12, 900);
  };

  useEffect(() => {
    const id = window.setTimeout(measure, 0);
    const ro = new ResizeObserver(() => measure());
    if (frameRef.current) ro.observe(frameRef.current);
    return () => {
      window.clearTimeout(id);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      stop.current();
      if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
      measure();
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useEffect(() => () => stop.current(), []);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scrollerRef.current;
    if (!sc) return;
    await g.wait(700);
    stop.current = scrollToEased(sc, sc.clientHeight * 1.6, 2600);
    await g.wait(2900);
    await g.move(tabRefs.current[3], 900);
    await g.click();
    await g.wait(1600);
    await g.move(tabRefs.current[0], 800);
    await g.click();
    await g.wait(1500);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.yh)}>
      <div ref={scrollerRef} className={cx(t.scroller, full && t.free)} onScroll={measure}>
        <section className={s.yhHero}>
          <p>A one-page site</p>
          <h3>Hearth Bakery</h3>
        </section>
        {SECTIONS.map((sec, i) => (
          <section
            key={sec.id}
            ref={(el) => {
              secRefs.current[i] = el;
            }}
            className={s.yhSec}
            style={{ background: sec.tone }}
          >
            <span>{String(i + 1).padStart(2, "0")}</span>
            <h4>{sec.h}</h4>
            <i />
            <i />
            <i />
          </section>
        ))}
      </div>

      <header className={s.yhBar}>
        <b>Hearth</b>
        <nav className={s.yhTabs}>
          <i className={s.yhPill} style={{ transform: `translateX(${pill.x}px)`, width: pill.w }} aria-hidden="true" />
          {SECTIONS.map((sec, i) => (
            <button
              key={sec.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              className={cx(s.yhTab, cur === i && s.on)}
              aria-current={cur === i ? "location" : undefined}
              onClick={() => go(i)}
            >
              <span className={s.yhFill} style={{ clipPath: `inset(0 ${(100 - fill[i] * 100).toFixed(1)}% 0 0)` }} aria-hidden="true">
                {sec.label}
              </span>
              {sec.label}
            </button>
          ))}
        </nav>
        <span className={s.yhCompact} aria-hidden="true">
          <em>
            {cur + 1} of {SECTIONS.length}
          </em>{" "}
          {SECTIONS[cur].label}
        </span>
      </header>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* N10. Next-slot nav. Research: booking tools that show the soonest   */
/* free time right away fill more appointments, because people don't  */
/* have to dig through a calendar. Here the Book button itself says   */
/* when, and opens a three-day strip you can book from in two taps.    */
/* ------------------------------------------------------------------ */

type Day = { key: string; label: string; slots: string[] };

/** The next three working days, with made-up free times. */
function nextDays(now: Date): Day[] {
  const out: Day[] = [];
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const pattern = [
    ["09:15", "11:30", "16:00"],
    ["10:30", "13:45", "17:30", "18:15"],
    ["08:45", "12:00", "15:30"],
  ];
  const d = new Date(now);
  let k = 0;
  while (out.length < 3 && k < 10) {
    d.setDate(d.getDate() + (k === 0 ? 0 : 1));
    k++;
    if (d.getDay() === 0) continue;
    let slots = pattern[out.length % pattern.length];
    // Today: only times still to come.
    if (k === 1) slots = slots.filter((t) => Number(t.slice(0, 2)) > now.getHours() + 1);
    if (!slots.length) continue;
    const label = k === 1 ? "Today" : k === 2 ? "Tomorrow" : `${names[d.getDay()]} ${d.getDate()}`;
    out.push({ key: `${d.getMonth()}-${d.getDate()}`, label, slots });
  }
  return out;
}

export function NextSlotDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const bookRef = useRef<HTMLButtonElement>(null);
  const slotRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const confirmRef = useRef<HTMLButtonElement>(null);
  const [days, setDays] = useState<Day[]>([]);
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState<{ day: string; time: string } | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setDays(nextDays(new Date())), 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setOpen(false);
      setPick(null);
      setDone(false);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(700);
    await g.move(bookRef.current, 900);
    await g.click();
    await g.wait(1000);
    const target = days[1] ? `${days[1].key}|${days[1].slots[1] ?? days[1].slots[0]}` : null;
    await g.move(target ? slotRefs.current[target] ?? null : null, 800);
    await g.click();
    await g.wait(700);
    await g.move(confirmRef.current, 700);
    await g.click();
    await g.wait(2200);
  });

  const first = days[0];
  const soonest = first ? `${first.label} ${first.slots[0]}` : "…";

  return (
    <div ref={frameRef} className={cx(t.frame, s.ns)}>
      <header className={s.nsBar}>
        <b className={s.nsLogo}>Kinetic</b>
        <nav className={s.nsLinks}>
          <span>Treatments</span>
          <span>Team</span>
          <span>Prices</span>
        </nav>
        <button
          ref={bookRef}
          type="button"
          className={cx(s.nsBook, done && s.nsDone)}
          aria-expanded={open}
          onClick={() => {
            if (done) return;
            setOpen((o) => !o);
          }}
        >
          {done && pick ? (
            <>
              <span aria-hidden="true">✓</span> {pick.day} {pick.time} requested
            </>
          ) : (
            <>
              Book <em>next free: {soonest}</em>
            </>
          )}
        </button>

        <div className={cx(s.nsDrop, open && s.nsDropOn)}>
          <div className={s.nsDays}>
            {days.map((d, di) => (
              <div key={d.key} className={s.nsDay}>
                <small>{d.label}</small>
                {d.slots.map((time, ti) => {
                  const id = `${d.key}|${time}`;
                  const on = pick?.day === d.label && pick.time === time;
                  return (
                    <button
                      key={time}
                      ref={(el) => {
                        slotRefs.current[id] = el;
                      }}
                      type="button"
                      className={cx(s.nsSlot, on && s.on, di === 0 && ti === 0 && s.nsSoon)}
                      aria-pressed={on}
                      onClick={() => setPick({ day: d.label, time })}
                    >
                      {time}
                      {di === 0 && ti === 0 && <i>Soonest</i>}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <div className={s.nsFoot}>
            <span>{pick ? `${pick.day} at ${pick.time}, 45 min with Ana` : "Pick a time. You can add details after."}</span>
            <button
              ref={confirmRef}
              type="button"
              disabled={!pick}
              onClick={() => {
                setDone(true);
                setOpen(false);
              }}
            >
              Request it
            </button>
          </div>
        </div>
      </header>

      <div className={cx(s.nsPage, open && s.pmDim)}>
        <p>Sports physio and massage</p>
        <h3>{done ? "Booked from the nav bar." : "Back to moving well."}</h3>
        <div className={s.pmGhostRows}>
          <i />
          <i />
          <i />
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* N11. Announcement bar. Research: a slim bar above the nav is the    */
/* calm way to share news, as long as it stays short, has one clear    */
/* action and can be closed. This one takes turns between messages,   */
/* pauses while you read, and folds away for good when you close it.   */
/* ------------------------------------------------------------------ */

const NEWS = [
  { text: "Free local delivery on orders over €40 this week", act: "Order now" },
  { text: "New: Sunday brunch boxes. Order by Friday noon", act: "See the box" },
  { text: "We're closed 25–26 December. Merry Christmas!", act: "Holiday hours" },
];

export function AnnouncementDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    if (paused || closed) return;
    const id = window.setInterval(() => setI((x) => (x + 1) % NEWS.length), 3200);
    return () => window.clearInterval(id);
  }, [paused, closed]);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setI(0);
      setPaused(false);
      setClosed(false);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(3800);
    await g.move(barRef.current, 900);
    setPaused(true);
    await g.wait(1200);
    await g.move(nextRef.current, 600);
    await g.click();
    await g.wait(1300);
    await g.move(closeRef.current, 700);
    await g.click();
    setPaused(false);
    await g.wait(1800);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.an)}>
      <div className={cx(s.anWrap, closed && s.anGone)}>
        <div
          ref={barRef}
          className={s.anBar}
          role="region"
          aria-label="Announcements"
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <button type="button" className={s.anArrow} aria-label="Previous message" onClick={() => setI((x) => (x + NEWS.length - 1) % NEWS.length)}>
            ‹
          </button>
          <div className={s.anTrack} aria-live="polite">
            {NEWS.map((n, k) => (
              <p key={n.text} className={cx(s.anMsg, k === i && s.on, k === (i + NEWS.length - 1) % NEWS.length && s.anOut)} aria-hidden={k !== i}>
                {n.text} <u>{n.act} →</u>
              </p>
            ))}
          </div>
          <button ref={nextRef} type="button" className={s.anArrow} aria-label="Next message" onClick={() => setI((x) => (x + 1) % NEWS.length)}>
            ›
          </button>
          <span className={s.anDots} aria-hidden="true">
            {NEWS.map((n, k) => (
              <i key={n.act} className={cx(k === i && s.on, k === i && !paused && s.anRun)} />
            ))}
          </span>
          <button ref={closeRef} type="button" className={s.anClose} aria-label="Close announcements" onClick={() => setClosed(true)}>
            ×
          </button>
        </div>
      </div>
      <header className={s.anNav}>
        <b>Pantry &amp; Co.</b>
        <span>Shop</span>
        <span>Boxes</span>
        <span>Visit</span>
        <em>Basket (2)</em>
      </header>
      <div className={s.anPage}>
        <p>A neighbourhood deli</p>
        <h3>{closed ? "Closed. It stays out of your way." : paused ? "Paused while you read." : "News takes turns up top."}</h3>
        <div className={s.pmGhostRows}>
          <i />
          <i />
          <i />
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
