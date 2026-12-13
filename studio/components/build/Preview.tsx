"use client";

/* eslint-disable @next/next/no-img-element -- the visitor's own photos, from their device */
import { CityMap, minutesTo, type Mode } from "@/components/features/CityMap";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { PAGE_OPTIONS, onColour, mix, type Build, type Tokens, type Trade, type TypeSet } from "./data";
import p from "./preview.module.css";

export type Media = { logo: string | null; video: string | null; photos: string[] };
type PageId = string;
const ORDER = ["home", ...PAGE_OPTIONS.map((x) => x.id)];
const HOME = { en: "Home", es: "Inicio" };

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]/g, "") || "yourname";

/** Scroll progress (0 at entering, 1 at leaving) of a section, written as --p. */
function useSectionProgress(scroller: React.RefObject<HTMLDivElement | null>, el: React.RefObject<HTMLElement | null>, apply?: (p: number) => void) {
  const applyRef = useRef(apply);
  useEffect(() => {
    applyRef.current = apply;
  });
  useEffect(() => {
    const sc = scroller.current;
    const node = el.current;
    if (!sc || !node) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const top = node.offsetTop - sc.scrollTop;
      const total = sc.clientHeight + node.offsetHeight;
      const prog = Math.min(1, Math.max(0, (sc.clientHeight - top) / total));
      node.style.setProperty("--p", prog.toFixed(4));
      applyRef.current?.(prog);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    sc.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(node);
    return () => {
      sc.removeEventListener("scroll", onScroll);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [scroller, el]);
}

/** A picture: one of theirs if they added any, otherwise a tinted tile. */
function Pic({ photos, i, label, className }: { photos: string[]; i: number; label?: string; className?: string }) {
  if (photos.length) return <img className={cx(p.pic, className)} src={photos[i % photos.length]} alt="" />;
  return (
    <span className={cx(p.pic, p.tile, className)} style={{ ["--t" as string]: `${(i * 37) % 100}` }}>
      {label ? <em>{label}</em> : null}
    </span>
  );
}

type Ctx = {
  b: Build;
  trade: Trade;
  media: Media;
  name: string;
  lang: "en" | "es";
  go: (to: PageId, e?: React.MouseEvent) => void;
  pages: PageId[];
  label: (id: PageId) => string;
  scroller: React.RefObject<HTMLDivElement | null>;
  phone: boolean;
};

/* ---------------- Nav bars ---------------- */

function Logo({ c }: { c: Ctx }) {
  return (
    <button type="button" className={p.logo} onClick={(e) => c.go("home", e)}>
      {c.media.logo ? <img src={c.media.logo} alt="" /> : <i>{c.name.slice(0, 1)}</i>}
      <span>{c.name}</span>
    </button>
  );
}

function Links({ c, page, className }: { c: Ctx; page: PageId; className?: string }) {
  const [more, setMore] = useState(false);
  const all = c.pages.slice(1);
  // Up to five links fit comfortably; the rest go under More.
  const shown = all.length > 5 ? all.slice(0, 4) : all;
  const rest = all.length > 5 ? all.slice(4) : [];
  return (
    <span className={cx(p.links, className)}>
      {shown.map((id) => (
        <button key={id} type="button" aria-current={page === id ? "page" : undefined} onClick={(e) => c.go(id, e)}>
          {c.label(id)}
        </button>
      ))}
      {rest.length > 0 && (
        <span className={p.more} onPointerLeave={() => setMore(false)}>
          <button type="button" aria-expanded={more} onClick={() => setMore((m) => !m)} onPointerEnter={() => setMore(true)}>
            More ▾
          </button>
          {more && (
            <span className={p.moreMenu}>
              {rest.map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-current={page === id ? "page" : undefined}
                  onClick={(e) => {
                    setMore(false);
                    c.go(id, e);
                  }}
                >
                  {c.label(id)}
                </button>
              ))}
            </span>
          )}
        </span>
      )}
    </span>
  );
}

function LangSwitch({ c, setLang }: { c: Ctx; setLang: (l: "en" | "es") => void }) {
  if (!c.b.extras.includes("languages")) return null;
  return (
    <span className={p.lang} data-part="languages">
      {(["en", "es"] as const).map((l) => (
        <button key={l} type="button" aria-pressed={c.lang === l} onClick={() => setLang(l)}>
          {l.toUpperCase()}
        </button>
      ))}
    </span>
  );
}

/** The soonest free times, for the next-slot nav. Made up, like the rest of the preview. */
function previewSlots(now: Date) {
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const out: { day: string; times: string[] }[] = [];
  const d = new Date(now);
  for (let k = 0; out.length < 3 && k < 9; k++) {
    if (k) d.setDate(d.getDate() + 1);
    if (d.getDay() === 0) continue;
    let times = [["09:30", "12:15", "16:00"], ["10:45", "14:00", "17:30"], ["08:45", "13:30", "15:15"]][out.length];
    if (k === 0) times = times.filter((t) => Number(t.slice(0, 2)) > now.getHours() + 1);
    if (!times.length) continue;
    out.push({ day: k === 0 ? "Today" : k === 1 ? "Tomorrow" : `${names[d.getDay()]} ${d.getDate()}`, times });
  }
  return out;
}

/** Open or closed now, from simple Monday to Saturday, 9 to 6 hours. */
function openNow(now: Date) {
  const day = now.getDay();
  const h = now.getHours();
  if (day !== 0 && h >= 9 && h < 18) return { open: true, text: "Open now, until 18:00" };
  if (day === 6 || day === 0 || (day === 5 && h >= 18)) return { open: false, text: "Closed, opens Monday 09:00" };
  return { open: false, text: h < 9 ? "Closed, opens 09:00" : "Closed, opens tomorrow 09:00" };
}

function NewNav({ c, page, setLang }: { c: Ctx; page: PageId; setLang: (l: "en" | "es") => void }) {
  const kind = c.b.nav;
  const [open, setOpen] = useState(false);
  const [hot, setHot] = useState(0);
  const [now, setNow] = useState<Date | null>(null);
  const [pick, setPick] = useState<string | null>(null);
  const [booked, setBooked] = useState(false);
  const [news, setNews] = useState(0);
  const [newsGone, setNewsGone] = useState(false);
  const [paused, setPaused] = useState(false);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [pill, setPill] = useState({ x: 0, w: 0 });

  useEffect(() => {
    const id = window.setTimeout(() => setNow(new Date()), 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (kind !== "announce" || paused || newsGone) return;
    const id = window.setInterval(() => setNews((x) => (x + 1) % 3), 3200);
    return () => window.clearInterval(id);
  }, [kind, paused, newsGone]);

  useEffect(() => {
    if (kind !== "youarehere") return;
    const id = window.setTimeout(() => {
      const el = tabRefs.current[page];
      if (el) setPill({ x: el.offsetLeft, w: el.offsetWidth });
    }, 0);
    return () => window.clearTimeout(id);
  }, [kind, page, c.pages.length, c.lang, c.phone]);

  const cta = (
    <button type="button" className={p.cta} onClick={(e) => c.go("contact", e)}>
      {c.trade.cta}
    </button>
  );

  if (kind === "picture") {
    const svc = c.trade.services;
    return (
      <nav className={cx(p.bar, p.barSolid, p.pmBar)} onPointerLeave={() => setOpen(false)}>
        <Logo c={c} />
        {!c.phone && (
          <span className={p.links}>
            {c.pages.map((id) =>
              id === "services" ? (
                <button
                  key={id}
                  type="button"
                  className={p.pmTrigger}
                  aria-expanded={open}
                  aria-current={page === id ? "page" : undefined}
                  onPointerEnter={() => setOpen(true)}
                  onClick={() => setOpen((o) => !o)}
                >
                  {c.label(id)} <span aria-hidden="true">▾</span>
                </button>
              ) : (
                <button key={id} type="button" aria-current={page === id ? "page" : undefined} onClick={(e) => c.go(id, e)}>
                  {c.label(id)}
                </button>
              ),
            )}
          </span>
        )}
        <span className={p.barRight}>
          <LangSwitch c={c} setLang={setLang} />
          {c.phone ? (
            <button type="button" className={p.pmTrigger} onClick={() => setOpen((o) => !o)}>
              {c.label("services")} ▾
            </button>
          ) : (
            cta
          )}
        </span>
        <div className={cx(p.pmPanel, open && p.pmPanelOn)}>
          <div className={p.pmList}>
            {svc.map((s, i) => (
              <button
                key={s[0]}
                type="button"
                className={hot === i ? p.on : undefined}
                onPointerEnter={() => setHot(i)}
                onFocus={() => setHot(i)}
                onClick={(e) => {
                  setOpen(false);
                  c.go("services", e);
                }}
              >
                <b>{s[0]}</b>
                <small>{s[2]}</small>
              </button>
            ))}
          </div>
          <span key={hot} className={p.pmPic}>
            <Pic photos={c.media.photos} i={hot} label={svc[hot]?.[0]} />
          </span>
        </div>
      </nav>
    );
  }

  if (kind === "youarehere") {
    const i = Math.max(0, c.pages.indexOf(page));
    return (
      <nav className={cx(p.bar, p.barSolid, p.yhBar)}>
        <Logo c={c} />
        {c.phone ? (
          <button type="button" className={p.yhCompact} onClick={(e) => c.go(c.pages[(i + 1) % c.pages.length], e)}>
            <em>
              {i + 1} of {c.pages.length}
            </em>{" "}
            {c.label(page)} →
          </button>
        ) : (
          <span className={p.yhTabs}>
            <i className={p.yhPill} style={{ transform: `translateX(${pill.x}px)`, width: pill.w }} aria-hidden="true" />
            {c.pages.map((id) => (
              <button
                key={id}
                ref={(el) => {
                  tabRefs.current[id] = el;
                }}
                type="button"
                className={page === id ? p.on : undefined}
                aria-current={page === id ? "page" : undefined}
                onClick={(e) => c.go(id, e)}
              >
                {c.label(id)}
              </button>
            ))}
          </span>
        )}
        <span className={p.barRight}>
          <LangSwitch c={c} setLang={setLang} />
        </span>
      </nav>
    );
  }

  if (kind === "nextslot") {
    const days = now ? previewSlots(now) : [];
    const soon = days[0] ? `${days[0].day} ${days[0].times[0]}` : "…";
    return (
      <nav className={cx(p.bar, p.barSolid, p.nsBar)}>
        <Logo c={c} />
        {!c.phone && <Links c={c} page={page} />}
        <span className={p.barRight}>
          <LangSwitch c={c} setLang={setLang} />
          <button type="button" className={cx(p.cta, p.nsBtn, booked && p.nsDone)} aria-expanded={open} onClick={() => !booked && setOpen((o) => !o)}>
            {booked && pick ? `✓ ${pick} requested` : (
              <>
                {c.trade.cta} <em>next: {soon}</em>
              </>
            )}
          </button>
        </span>
        <div className={cx(p.nsDrop, open && p.nsDropOn)}>
          <div className={p.nsDays}>
            {days.map((d, di) => (
              <div key={d.day}>
                <small>{d.day}</small>
                {d.times.map((t, ti) => {
                  const id = `${d.day} ${t}`;
                  return (
                    <button key={t} type="button" className={cx(pick === id && p.on, di === 0 && ti === 0 && p.nsSoon)} onClick={() => setPick(id)}>
                      {t}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <div className={p.nsFoot}>
            <span>{pick ? `${pick}. Add your details after.` : "Pick a time."}</span>
            <button
              type="button"
              disabled={!pick}
              onClick={() => {
                setBooked(true);
                setOpen(false);
              }}
            >
              Request it
            </button>
          </div>
        </div>
      </nav>
    );
  }

  // Open-now and announcement both sit a slim strip above an ordinary bar.
  const msgs = [c.trade.kick, c.lang === "es" ? "Nuevo: reserva online en un minuto" : "New: book online in about a minute", c.lang === "es" ? "Cerrado 25 y 26 de diciembre" : "Closed 25–26 December. Merry Christmas!"];
  const st = now ? openNow(now) : null;
  return (
    <div className={p.stripWrap}>
      {kind === "opennow" && (
        <div className={p.strip}>
          <span className={cx(p.status, st?.open ? p.statusOpen : p.statusShut)}>
            <i aria-hidden="true" />
            {st ? st.text : "Opening hours"}
          </span>
          <span className={p.stripActs}>
            <button type="button" onClick={(e) => c.go("contact", e)}>
              Call
            </button>
            <button type="button" onClick={(e) => c.go("contact", e)}>
              Find us
            </button>
          </span>
        </div>
      )}
      {kind === "announce" && (
        <div className={cx(p.newsWrap, newsGone && p.newsGone)}>
          <div className={p.news} onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
            <button type="button" aria-label="Previous" onClick={() => setNews((x) => (x + 2) % 3)}>
              ‹
            </button>
            <span className={p.newsTrack} aria-live="polite">
              {msgs.map((m, k) => (
                <span key={k} className={cx(p.newsMsg, k === news && p.on)} aria-hidden={k !== news}>
                  {m}
                </span>
              ))}
            </span>
            <button type="button" aria-label="Next" onClick={() => setNews((x) => (x + 1) % 3)}>
              ›
            </button>
            <button type="button" aria-label="Close" onClick={() => setNewsGone(true)}>
              ×
            </button>
          </div>
        </div>
      )}
      <nav className={cx(p.bar, p.barSolid, p.barInFlow)}>
        <Logo c={c} />
        {!c.phone && <Links c={c} page={page} />}
        <span className={p.barRight}>
          <LangSwitch c={c} setLang={setLang} />
          {cta}
        </span>
      </nav>
    </div>
  );
}

/** Basket nav: add from the menu and the item arcs into the basket, which grows to show the total. */
function BasketNav({ c, page, setLang }: { c: Ctx; page: PageId; setLang: (l: "en" | "es") => void }) {
  const svc = c.trade.services.slice(0, 4);
  const sym = (svc[0]?.[2].match(/[€£$]/) ?? ["€"])[0];
  const [qty, setQty] = useState<number[]>(() => svc.map(() => 0));
  const [open, setOpen] = useState(false);
  const iconRef = useRef<SVGSVGElement>(null);
  const [added, setAdded] = useState<number | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const bagRef = useRef<HTMLButtonElement>(null);
  const count = qty.reduce((a, b) => a + b, 0);
  const total = svc.reduce((a, s, i) => a + (qty[i] ?? 0) * priceOf(s[2]), 0);
  const money = (n: number) => `${sym}${n % 1 ? n.toFixed(2) : n}`;

  const bump = (i: number, d: number) => setQty((q) => q.map((x, k) => (k === i ? Math.max(0, x + d) : x)));

  const add = (i: number, from: HTMLElement) => {
    const nav = navRef.current;
    const bag = bagRef.current;
    setAdded(i);
    window.setTimeout(() => setAdded((x) => (x === i ? null : x)), 1300);
    const land = () => {
      bump(i, 1);
      iconRef.current?.animate(
        [{ transform: "none" }, { transform: "scale(1.3) rotate(-10deg)", offset: 0.3 }, { transform: "scale(0.95) rotate(6deg)", offset: 0.6 }, { transform: "none" }],
        { duration: 500, easing: "cubic-bezier(0.3, 1.6, 0.5, 1)" },
      );
    };
    if (!nav || !bag || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return land();
    const r = nav.getBoundingClientRect();
    const k = nav.offsetWidth / (r.width || 1);
    const a = from.getBoundingClientRect();
    const b = bag.getBoundingClientRect();
    const x0 = (a.left + a.width / 2 - r.left) * k;
    const y0 = (a.top + a.height / 2 - r.top) * k;
    const x1 = (b.left + b.width / 2 - r.left) * k;
    const y1 = (b.top + b.height / 2 - r.top) * k;
    const outer = document.createElement("span");
    const inner = document.createElement("i");
    outer.className = p.bkFlyX;
    inner.className = p.bkFlyY;
    inner.textContent = svc[i][0].slice(0, 1);
    outer.style.left = `${x0}px`;
    outer.style.top = `${y0}px`;
    outer.appendChild(inner);
    nav.appendChild(outer);
    const ms = 650;
    outer.animate([{ transform: "translateX(0)" }, { transform: `translateX(${x1 - x0}px)` }], { duration: ms, easing: "cubic-bezier(0.3, 0, 0.6, 1)", fill: "forwards" });
    inner.animate(
      [
        { transform: "translateY(0) scale(1)" },
        { transform: `translateY(${Math.min(0, y1 - y0) - 60}px) scale(1.15)`, offset: 0.4 },
        { transform: `translateY(${y1 - y0}px) scale(0.4)`, opacity: 0.8 },
      ],
      { duration: ms, easing: "cubic-bezier(0.45, 0, 0.55, 1)", fill: "forwards" },
    ).onfinish = () => {
      outer.remove();
      land();
    };
  };

  return (
    <nav ref={navRef} className={cx(p.bar, p.barSolid, p.bkBar)}>
      <Logo c={c} />
      {!c.phone && <Links c={c} page={page} />}
      <span className={p.barRight}>
        <LangSwitch c={c} setLang={setLang} />
        <button
          ref={bagRef}
          type="button"
          className={cx(p.bkBag, count > 0 && p.bkFull)}
          aria-expanded={open}
          aria-label={`${es(c, "Basket", "Cesta")}, ${count}`}
          onClick={() => setOpen((o) => !o)}
        >
          <svg ref={iconRef} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z" />
            <path d="M9 10V7a3 3 0 0 1 6 0v3" />
          </svg>
          <span className={p.bkTotal}>{money(total)}</span>
          {count > 0 && (
            <em key={count} className={p.bkCount}>
              {count}
            </em>
          )}
        </button>
      </span>
      <div className={cx(p.bkPanel, open && p.bkPanelOn)} aria-hidden={!open}>
        <p className={p.bkHead}>
          {es(c, "Order ahead", "Pide con antelación")} <small>{count ? `${count} ${es(c, "in your basket", "en tu cesta")}` : es(c, "Your basket is empty", "Tu cesta está vacía")}</small>
        </p>
        {svc.map((s, i) => (
          <div key={s[0]} className={p.bkLine}>
            <span>
              <b>{s[0]}</b>
              <small>{s[2]}</small>
            </span>
            {qty[i] ? (
              <span className={p.bkStep}>
                <button type="button" aria-label="-" onClick={() => bump(i, -1)}>
                  −
                </button>
                {qty[i]}
                <button type="button" aria-label="+" onClick={(e) => add(i, e.currentTarget)}>
                  +
                </button>
              </span>
            ) : (
              <button type="button" className={cx(p.bkAdd, added === i && p.on)} onClick={(e) => add(i, e.currentTarget)}>
                {added === i ? "✓" : es(c, "Add", "Añadir")}
              </button>
            )}
          </div>
        ))}
        <button type="button" className={p.cta} disabled={!count} onClick={(e) => c.go("contact", e)}>
          {count ? `${es(c, "Checkout", "Pagar")} · ${money(total)}` : es(c, "Add something to start", "Añade algo para empezar")}
        </button>
      </div>
    </nav>
  );
}

function Nav({ c, page, scrolled, down, setLang }: { c: Ctx; page: PageId; scrolled: boolean; down: boolean; setLang: (l: "en" | "es") => void }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const cta = (
    <button type="button" className={p.cta} onClick={(e) => c.go("contact", e)}>
      {c.trade.cta}
    </button>
  );
  const kind = c.b.nav;

  if (["picture", "opennow", "youarehere", "nextslot", "announce"].includes(kind)) return <NewNav c={c} page={page} setLang={setLang} />;
  if (kind === "basket") return <BasketNav c={c} page={page} setLang={setLang} />;

  if (kind === "island") {
    return (
      <div className={p.islandWrap}>
        <nav className={cx(p.island, open && p.islandOpen)} onPointerEnter={() => setOpen(true)} onPointerLeave={() => setOpen(false)} onClick={() => setOpen(true)}>
          <span className={p.islandIdle}>
            <i>{c.name.slice(0, 1)}</i>
            {c.label(page)}
          </span>
          <span className={p.islandLinks}>
            {c.pages.map((id) => (
              <button
                key={id}
                type="button"
                aria-current={page === id ? "page" : undefined}
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(false);
                  c.go(id, e);
                }}
              >
                {c.label(id)}
              </button>
            ))}
          </span>
        </nav>
      </div>
    );
  }

  if (kind === "fullmenu") {
    return (
      <>
        <nav className={cx(p.bar, p.barPlain, open && p.barOnMenu)}>
          <Logo c={c} />
          <span className={p.barRight}>
            <LangSwitch c={c} setLang={setLang} />
            <button type="button" className={p.menuBtn} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
              {open ? "Close" : "Menu"} <i />
            </button>
          </span>
        </nav>
        <div className={cx(p.room, open && p.roomOpen)}>
          {c.pages.map((id, i) => (
            <button
              key={id}
              type="button"
              style={{ transitionDelay: open ? `${120 + i * 60}ms` : "0ms" }}
              onClick={(e) => {
                setOpen(false);
                c.go(id, e);
              }}
            >
              <small>0{i + 1}</small>
              {c.label(id)}
            </button>
          ))}
        </div>
      </>
    );
  }

  if (kind === "search") {
    const k = q.trim().toLowerCase();
    const hits = k
      ? [
          ...c.trade.services.filter((s) => `${s[0]} ${s[1]}`.toLowerCase().includes(k)).map((s) => ({ t: s[0], h: `${s[1]} · ${s[2]}`, to: "services" as PageId })),
          ...c.pages.filter((id) => c.label(id).toLowerCase().includes(k)).map((id) => ({ t: c.label(id), h: "Page", to: id })),
        ].slice(0, 5)
      : [];
    return (
      <nav className={cx(p.bar, p.barSolid)}>
        <Logo c={c} />
        <label className={p.search}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="8.5" cy="8.5" r="5.5" />
            <path d="M13 13 L17 17" />
          </svg>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${c.name}`} />
          {k && (
            <span className={p.searchPanel}>
              {hits.length ? (
                hits.map((h) => (
                  <button
                    key={h.t}
                    type="button"
                    onClick={(e) => {
                      setQ("");
                      c.go(h.to, e);
                    }}
                  >
                    <b>{h.t}</b>
                    <small>{h.h}</small>
                  </button>
                ))
              ) : (
                <small className={p.searchNone}>Nothing yet. Try “{c.trade.services[0][0].toLowerCase()}”.</small>
              )}
            </span>
          )}
        </label>
        <span className={p.barRight}>
          <LangSwitch c={c} setLang={setLang} />
          {cta}
        </span>
      </nav>
    );
  }

  // Storefront, smart sticky and thumb bar share a top bar.
  const hidden = kind === "sticky" && scrolled && down;
  return (
    <>
      {kind === "storefront" && !scrolled && <div className={p.announce}>{c.trade.kick}</div>}
      <nav
        className={cx(
          p.bar,
          kind === "storefront" && (scrolled ? p.barFloat : p.barClear),
          kind === "sticky" && (scrolled ? p.barSolid : p.barClear),
          kind === "thumb" && p.barSolid,
          hidden && p.barHidden,
          kind === "storefront" && !scrolled && p.barUnder,
        )}
      >
        <Logo c={c} />
        {!(kind === "thumb" && c.phone) && <Links c={c} page={page} />}
        <span className={p.barRight}>
          <LangSwitch c={c} setLang={setLang} />
          {cta}
        </span>
      </nav>
      {kind === "sticky" && (
        <button type="button" className={cx(p.stickyPill, hidden && p.stickyPillOn)} onClick={(e) => c.go("contact", e)}>
          <i /> {c.trade.cta} →
        </button>
      )}
      {kind === "thumb" && c.phone && (
        <nav className={cx(p.tabs, scrolled && down && p.tabsHidden)} style={{ gridTemplateColumns: `repeat(${Math.min(5, c.pages.length)}, 1fr)` }}>
          {(c.pages.length > 5 ? [...c.pages.slice(0, 4), c.pages[c.pages.length - 1]] : c.pages).map((id) => (
            <button key={id} type="button" aria-current={page === id ? "page" : undefined} onClick={(e) => c.go(id, e)}>
              <i />
              {c.label(id)}
            </button>
          ))}
        </nav>
      )}
    </>
  );
}

/* ---------------- Heroes ---------------- */

function Headline({ c }: { c: Ctx }) {
  const [a, mark, z] = c.trade.hero;
  return (
    <h1 className={p.h1}>
      {c.b.tagline.trim() ? (
        c.b.tagline
      ) : (
        <>
          {a}
          <em>{mark}</em>
          {z}
        </>
      )}
    </h1>
  );
}

function Ctas({ c }: { c: Ctx }) {
  return (
    <>
      <span className={p.ctas}>
        <button type="button" className={p.btn} onClick={(e) => c.go("contact", e)}>
          {c.trade.cta}
        </button>
        <button type="button" className={p.btnGhost} onClick={(e) => c.go(c.pages.includes("services") ? "services" : "contact", e)}>
          {c.trade.cta2}
        </button>
      </span>
      {c.b.rating.on && <Rating c={c} />}
    </>
  );
}

/** Stars and a line of proof right by the buttons, where people decide. */
function Rating({ c }: { c: Ctx }) {
  const r = c.b.rating;
  const toReviews = (e: React.MouseEvent) => {
    if (c.pages.includes("reviews")) return c.go("reviews", e);
    const sc = c.scroller.current;
    const el = sc?.querySelector<HTMLElement>('[data-part="reviews"]');
    if (sc && el) sc.scrollTo({ top: el.offsetTop - 70, behavior: "smooth" });
  };
  return (
    <button type="button" data-part="rating" className={p.rating} onClick={toReviews}>
      <span className={p.faces} aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <i key={i}>{c.media.photos.length ? <img src={c.media.photos[i % c.media.photos.length]} alt="" /> : null}</i>
        ))}
      </span>
      <span className={p.ratingText}>
        <span>
          <Stars score={r.score} /> <b>{r.score || "4.9"}</b>
        </span>
        <small>
          from {r.count || "120"} {r.source || "Google"} reviews · <u>Read them</u>
        </small>
      </span>
    </button>
  );
}

function LiveWords({ words }: { words: string[] }) {
  const [i, setI] = useState(0);
  const [n, setN] = useState(words[0].length);
  useEffect(() => {
    let alive = true;
    let timer = 0;
    const word = (k: number) => words[k % words.length];
    const run = (k: number, len: number, deleting: boolean) => {
      if (!alive) return;
      if (!deleting && len === word(k).length) timer = window.setTimeout(() => run(k, len, true), 1800);
      else if (deleting && len === 0) {
        setI(k + 1);
        timer = window.setTimeout(() => run(k + 1, 0, false), 200);
      } else {
        const next = len + (deleting ? -1 : 1);
        setN(next);
        timer = window.setTimeout(() => run(k, next, deleting), deleting ? 30 : 65);
      }
    };
    timer = window.setTimeout(() => run(0, words[0].length, false), 600);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [words]);
  return (
    <em className={p.liveWord}>
      {words[i % words.length].slice(0, n) || "​"}
      <i />
    </em>
  );
}

function Hero({ c }: { c: Ctx }) {
  const { media, trade } = c;
  const kind = c.b.hero;
  const video = media.video ? <video className={p.media} src={media.video} autoPlay muted loop playsInline /> : null;

  if (kind === "video") {
    return (
      <section data-sec="hero" data-part="hero" className={cx(p.hero, p.heroVideo)}>
        {video ?? <span className={p.mesh} aria-hidden="true" />}
        <span className={p.shade} aria-hidden="true" />
        <div className={p.heroIn}>
          <p className={p.kick}>{trade.kick}</p>
          <Headline c={c} />
          <Ctas c={c} />
        </div>
        {!video && <span className={p.addHint}>Your video plays here</span>}
      </section>
    );
  }
  if (kind === "bigtype") {
    return (
      <section data-sec="hero" data-part="hero" className={cx(p.hero, p.heroBig)}>
        <p className={p.kick}>{trade.kick}</p>
        <h1 className={p.giant}>{c.name}</h1>
        <div className={p.bigRow}>
          <p className={p.lede}>{c.b.tagline.trim() || trade.lede}</p>
          <Ctas c={c} />
        </div>
      </section>
    );
  }
  if (kind === "liveroom") {
    return (
      <section data-sec="hero" data-part="hero" className={cx(p.hero, p.heroLive)}>
        <i className={p.dots} aria-hidden="true" />
        <h1 className={p.h1}>
          A website that
          <br />
          <LiveWords words={trade.words} />
        </h1>
        <p className={p.lede}>{trade.lede}</p>
        <Ctas c={c} />
        <span className={cx(p.cursor, p.cur1)} aria-hidden="true">
          <svg viewBox="0 0 20 20">
            <path d="M2 2 L6 18 L10 12.5 L18 11 Z" />
          </svg>
          <b>Customer</b>
        </span>
        <span className={cx(p.cursor, p.cur2)} aria-hidden="true">
          <svg viewBox="0 0 20 20">
            <path d="M2 2 L6 18 L10 12.5 L18 11 Z" />
          </svg>
          <b>{c.name.split(" ")[0]}</b>
        </span>
        <span className={cx(p.cursor, p.cur3)} aria-hidden="true">
          <svg viewBox="0 0 20 20">
            <path d="M2 2 L6 18 L10 12.5 L18 11 Z" />
          </svg>
          <b>Google</b>
        </span>
      </section>
    );
  }
  if (kind === "stack") {
    return (
      <section data-sec="hero" data-part="hero" className={cx(p.hero, p.heroStack)}>
        <div className={p.heroIn}>
          <p className={p.kick}>{trade.kick}</p>
          <Headline c={c} />
          <p className={p.lede}>{trade.lede}</p>
          <Ctas c={c} />
        </div>
        <div className={p.fan}>
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} style={{ ["--i" as string]: i - 2 }}>
              <Pic photos={media.photos} i={i} label={trade.services[i % 4][0]} />
            </span>
          ))}
        </div>
      </section>
    );
  }
  if (kind === "scatterhero") {
    return (
      <section data-sec="hero" data-part="hero" className={cx(p.hero, p.heroBurst)}>
        {[[-36, -24], [34, -28], [-40, 22], [38, 24], [-14, 38], [16, -40]].map(([x, y], i) => (
          <span key={i} className={p.burst} style={{ ["--x" as string]: x, ["--y" as string]: y, ["--d" as string]: `${i * 70}ms` }}>
            <Pic photos={media.photos} i={i} label={trade.services[i % 4][0]} />
          </span>
        ))}
        <div className={p.burstText}>
          <p className={p.kick}>{trade.kick}</p>
          <Headline c={c} />
          <Ctas c={c} />
        </div>
      </section>
    );
  }
  if (kind === "columnhero") {
    const list = [0, 1, 2, 3, 4, 5];
    return (
      <section data-sec="hero" data-part="hero" className={cx(p.hero, p.heroColumn)}>
        <div className={p.heroIn}>
          <p className={p.kick}>{trade.kick}</p>
          <Headline c={c} />
          <p className={p.lede}>{trade.lede}</p>
          <Ctas c={c} />
        </div>
        <div className={p.colTrack} aria-hidden="true">
          <div className={p.colMove}>
            {[...list, ...list].map((i, k) => (
              <Pic key={k} photos={media.photos} i={i} label={trade.services[i % 4][0]} />
            ))}
          </div>
        </div>
      </section>
    );
  }
  if (kind === "listhero") return <ListHero c={c} />;
  // Split.
  return (
    <section data-sec="hero" data-part="hero" className={cx(p.hero, p.heroSplit)}>
      <div className={p.heroIn}>
        <p className={p.kick}>{trade.kick}</p>
        <Headline c={c} />
        <p className={p.lede}>{trade.lede}</p>
        <Ctas c={c} />
      </div>
      <div className={p.splitMedia}>{video ?? <Pic photos={media.photos} i={0} label={trade.services[0][0]} />}</div>
    </section>
  );
}

function ListHero({ c }: { c: Ctx }) {
  const [on, setOn] = useState(0);
  const s = c.trade.services;
  return (
    <section data-sec="hero" data-part="hero" className={cx(p.hero, p.heroList)}>
      <p className={p.kick}>{c.trade.kick}</p>
      <div className={p.hlRow}>
        <ul className={p.bigList}>
          {s.map((x, i) => (
            <li key={x[0]} className={on === i ? p.on : undefined} onPointerEnter={() => setOn(i)} onClick={() => setOn(i)}>
              {x[0]}
            </li>
          ))}
        </ul>
        <div className={p.hlPic}>
          <span key={on} className={p.hlWipe}>
            <Pic photos={c.media.photos} i={on} label={s[on][0]} />
          </span>
          <p>
            {s[on][1]} · <b>{s[on][2]}</b>
          </p>
        </div>
      </div>
      <Ctas c={c} />
    </section>
  );
}

/* ---------------- Features ---------------- */

/* ---------------- Features that sell ---------------- */

const priceOf = (s: string) => Number((s.match(/\d+/) ?? ["40"])[0]);
const es = (c: Ctx, en: string, sp: string) => (c.lang === "es" ? sp : en);

function ReviewWall({ c }: { c: Ctx }) {
  const score = c.b.rating.on ? c.b.rating.score : "4.9";
  const count = Number.parseInt(c.b.rating.on ? c.b.rating.count : "120", 10) || 120;
  const source = c.b.rating.on ? c.b.rating.source : "Google";
  const svc = c.trade.services;
  const tags = ["All", ...svc.slice(0, 2).map((s) => s[0])];
  const [tag, setTag] = useState("All");
  const [hold, setHold] = useState(false);
  const cards = [
    { n: "Lucía M.", h: 18, when: es(c, "2 days ago", "hace 2 días"), t: es(c, "Friendly, on time and properly good at what they do. Already booked again.", "Amables, puntuales y muy buenos en lo suyo. Ya he vuelto a reservar."), hi: es(c, "Already booked again.", "Ya he vuelto a reservar."), reply: true },
    { n: "Tom R.", h: 200, when: es(c, "5 days ago", "hace 5 días"), t: es(c, "Exactly what I asked for, and clear about the price from the start.", "Justo lo que pedí, y claros con el precio desde el principio."), hi: es(c, "clear about the price", "claros con el precio") },
    { n: "Ines P.", h: 330, when: es(c, "1 week ago", "hace 1 semana"), t: es(c, "Lovely people. You can tell they care about the little things.", "Gente encantadora. Se nota que cuidan los detalles."), hi: es(c, "they care about the little things", "cuidan los detalles") },
    { n: "Mark D.", h: 140, when: es(c, "2 weeks ago", "hace 2 semanas"), t: es(c, "Recommended by a friend and now I see why. Worth every penny.", "Me lo recomendó un amigo y ahora entiendo por qué. Vale cada euro."), hi: es(c, "Worth every penny.", "Vale cada euro."), reply: true },
    { n: "Ana G.", h: 45, when: es(c, "3 weeks ago", "hace 3 semanas"), t: es(c, "They fitted me in the same week when nobody else could.", "Me dieron hueco esa misma semana cuando nadie más podía."), hi: es(c, "the same week", "esa misma semana") },
    { n: "Pieter V.", h: 260, when: es(c, "1 month ago", "hace 1 mes"), t: es(c, "Honest advice, no upselling. I'll be back and I've told my friends.", "Consejo honesto, sin vender de más. Volveré y se lo he dicho a mis amigos."), hi: es(c, "Honest advice, no upselling.", "Consejo honesto, sin vender de más.") },
  ].map((x, i) => ({ ...x, svc: svc[i % 2][0] }));
  const shown = cards.filter((x) => tag === "All" || x.svc === tag);
  const moving = shown.length >= 4;
  const ncol = c.phone ? 1 : 3;
  const cols = Array.from({ length: ncol }, (_, k) => shown.filter((_, i) => i % ncol === k));
  const split = [0.92, 0.06, 0.015, 0.005, 0];
  return (
    <section data-sec="features" data-part="reviewwall" className={p.rvw}>
      <div className={p.rvwHead}>
        <div className={p.rvwScore}>
          <b>{score}</b>
          <span>
            <Stars score={score} />
            <small>
              {count} {es(c, "reviews on", "opiniones en")} <em>{source}</em>
            </small>
          </span>
        </div>
        <ul className={p.rvwBars} aria-label={es(c, "How the ratings split", "Reparto de valoraciones")}>
          {split.map((v, i) => (
            <li key={i}>
              <span>{5 - i}★</span>
              <i style={{ ["--v" as string]: `${v * 100}%` }} />
            </li>
          ))}
        </ul>
        <div className={p.rvwWho}>
          <span className={p.rvwFaces} aria-hidden="true">
            {cards.slice(0, 5).map((r) => (
              <i key={r.n} style={{ ["--h" as string]: r.h }}>
                {r.n[0]}
              </i>
            ))}
          </span>
          <small>
            <b>98%</b> {es(c, "would recommend", "lo recomiendan")}
          </small>
          <span className={p.rvwFresh}>
            <i aria-hidden="true" /> {es(c, "New review 2 days ago", "Nueva opinión hace 2 días")}
          </span>
        </div>
        <button type="button" className={p.cta} onClick={(e) => c.go("contact", e)}>
          {c.trade.cta}
        </button>
      </div>
      <div className={p.rvwChips}>
        {tags.map((x) => (
          <button key={x} type="button" className={tag === x ? p.on : undefined} onClick={() => setTag(x)}>
            {x === "All" ? es(c, "All", "Todas") : x}
          </button>
        ))}
      </div>
      <div
        key={tag}
        className={cx(p.rvwWall, hold && p.rvwHold, !moving && p.rvwStill)}
        style={{ ["--cols" as string]: ncol }}
        onPointerEnter={() => setHold(true)}
        onPointerLeave={() => setHold(false)}
      >
        {cols.map((col, k) => (
          <div key={k} className={p.rvwCol}>
            <div className={cx(p.rvwTrack, k === 1 && p.rvwDown)} style={{ ["--d" as string]: `${[34, 42, 30][k]}s` }}>
              {[...col, ...(moving ? col : [])].map((r, i) => (
                <article key={`${r.n}-${i}`}>
                  <header>
                    <i aria-hidden="true" style={{ ["--h" as string]: r.h }}>
                      {r.n[0]}
                    </i>
                    <span>
                      <b>{r.n}</b>
                      <small>
                        <em>✓</em> {r.svc} · {r.when}
                      </small>
                    </span>
                  </header>
                  <Stars score="5" />
                  <p>
                    {r.t.split(r.hi)[0]}
                    <mark>{r.hi}</mark>
                    {r.t.split(r.hi).slice(1).join(r.hi)}
                  </p>
                  {r.reply && (
                    <p className={p.rvwReply}>
                      <b>
                        {c.name} {es(c, "replied", "respondió")}
                      </b>
                      {es(c, "Thank you, see you soon!", "¡Gracias, hasta pronto!")}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function QuickQuote({ c }: { c: Ctx }) {
  const [job, setJob] = useState(0);
  const [size, setSize] = useState(0);
  const [extra, setExtra] = useState(false);
  const [sent, setSent] = useState(false);
  const svc = c.trade.services;
  const base = priceOf(svc[job][2]);
  const low = Math.round(base * [1, 1.7, 2.6][size] * (extra ? 1.2 : 1));
  const high = Math.round(low * 1.2);
  return (
    <section data-sec="features" data-part="quote" className={p.qq}>
      <div>
        <p className={p.secKick}>{es(c, "Instant quote", "Presupuesto al momento")}</p>
        <h2 className={p.h2}>{es(c, "See a price in 30 seconds.", "Tu precio en 30 segundos.")}</h2>
        <small className={p.qqLab}>{es(c, "1 · What do you need?", "1 · ¿Qué necesitas?")}</small>
        <div className={p.qqJobs}>
          {svc.map((s, i) => (
            <button key={s[0]} type="button" className={job === i ? p.on : undefined} onClick={() => setJob(i)}>
              <b>{s[0]}</b>
              <small>{s[1]}</small>
            </button>
          ))}
        </div>
        <small className={p.qqLab}>{es(c, "2 · How much?", "2 · ¿Cuánto?")}</small>
        <div className={p.qqChips}>
          {[es(c, "Small", "Pequeño"), es(c, "Medium", "Mediano"), es(c, "Large", "Grande")].map((x, i) => (
            <button key={x} type="button" className={size === i ? p.on : undefined} onClick={() => setSize(i)}>
              {x}
            </button>
          ))}
          <button type="button" className={extra ? p.on : undefined} onClick={() => setExtra((e) => !e)}>
            {extra ? "✓ " : "+ "}
            {es(c, "Weekend or evening", "Fin de semana o tarde")}
          </button>
        </div>
      </div>
      <div className={p.qqResult}>
        <small>{es(c, "Your estimate", "Tu estimación")}</small>
        <b key={`${low}-${high}`}>
          €{low} – €{high}
        </b>
        <span>{es(c, "Confirmed before we start. No surprises.", "Confirmado antes de empezar. Sin sorpresas.")}</span>
        <button type="button" onClick={() => setSent(true)}>
          {sent ? `✓ ${es(c, "Request sent", "Solicitud enviada")}` : c.trade.cta}
        </button>
      </div>
    </section>
  );
}

function Voucher({ c }: { c: Ctx }) {
  const [amount, setAmount] = useState(50);
  const [to, setTo] = useState("");
  const [flip, setFlip] = useState(false);
  return (
    <section data-sec="features" data-part="voucher" className={p.gv}>
      <button type="button" className={cx(p.gvCard, flip && p.gvFlip)} onClick={() => setFlip((f) => !f)} aria-label="Gift voucher. Tap to turn over">
        <span className={p.gvFront}>
          <Pic photos={c.media.photos} i={2} />
          <i className={p.gvShade} />
          <span className={p.gvName}>
            <b>{c.name}</b>
            <small>{es(c, "Gift voucher", "Tarjeta regalo")}</small>
          </span>
          <span key={amount} className={p.gvAmt}>
            €{amount}
          </span>
          <span className={p.gvTo}>{to ? `${es(c, "For", "Para")} ${to}` : es(c, "For someone lovely", "Para alguien especial")}</span>
        </span>
        <span className={p.gvBack}>
          <small>{es(c, "Your code", "Tu código")}</small>
          <b>
            {slug(c.name).slice(0, 5).toUpperCase()}-{amount}-7Q4K
          </b>
          <span>{es(c, "Use it in one go or bit by bit. Valid for 12 months.", "Úsalo de una vez o poco a poco. Válido 12 meses.")}</span>
        </span>
      </button>
      <div className={p.gvForm}>
        <p className={p.secKick}>{es(c, "Gift vouchers", "Tarjetas regalo")}</p>
        <h2 className={p.h2}>{es(c, "Give them something they'll love.", "Regala algo que les encante.")}</h2>
        <div className={p.qqChips}>
          {[25, 50, 100].map((a) => (
            <button key={a} type="button" className={amount === a ? p.on : undefined} onClick={() => setAmount(a)}>
              €{a}
            </button>
          ))}
        </div>
        <input className={p.gvInput} value={to} maxLength={20} placeholder={es(c, "Who is it for?", "¿Para quién es?")} onChange={(e) => setTo(e.target.value)} />
        <button type="button" className={p.cta} onClick={(e) => c.go(c.pages.includes("shop") ? "shop" : "contact", e)}>
          {es(c, "Buy the", "Comprar la tarjeta de")} €{amount} {es(c, "voucher", "")}
        </button>
        <small className={p.gvNote}>{es(c, "Arrives by email in a minute, ready to print or forward.", "Llega por email en un minuto, lista para imprimir o reenviar.")}</small>
      </div>
    </section>
  );
}

const FU_MODES: Mode[] = ["walk", "bike", "car"];

function FindUs({ c }: { c: Ctx }) {
  const [mode, setMode] = useState(0);
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const id = window.setTimeout(() => setNow(new Date()), 0);
    return () => window.clearTimeout(id);
  }, []);
  const st = now ? openNow(now) : null;
  const names = [es(c, "Walk", "A pie"), es(c, "Bike", "Bici"), es(c, "Drive", "Coche")];
  const mins = (i: number) => minutesTo("7,6", "3,1", FU_MODES[i]);
  return (
    <section data-sec="features" data-part="findus" className={p.fu}>
      <div className={p.fuMap} aria-hidden="true">
        <CityMap className={p.fuCity} pins={[{ id: "home", node: "3,1", label: c.name }]} active="home" mode={FU_MODES[mode]} />
      </div>
      <div className={p.fuCard}>
        <p className={p.secKick}>{es(c, "Find us", "Dónde estamos")}</p>
        <p className={cx(p.fuStatus, st?.open ? p.statusOpen : p.statusShut)}>
          <i aria-hidden="true" />
          {st ? st.text : es(c, "Opening hours", "Horario")}
        </p>
        <ul className={p.fuHours}>
          {c.trade.hours.map(([d, h]) => (
            <li key={d}>
              <span>{d}</span>
              <span>{h}</span>
            </li>
          ))}
        </ul>
        <div className={p.fuModes}>
          {names.map((n, i) => (
            <button key={n} type="button" className={mode === i ? p.on : undefined} onClick={() => setMode(i)}>
              {n} <b>{mins(i)} min</b>
            </button>
          ))}
        </div>
        <button type="button" className={p.cta} onClick={(e) => c.go("contact", e)}>
          {es(c, "Directions", "Cómo llegar")} · {mins(mode)} min
        </button>
      </div>
    </section>
  );
}

function ChatBubble({ c }: { c: Ctx }) {
  const [open, setOpen] = useState(false);
  const [asked, setAsked] = useState<number | null>(null);
  const [typing, setTyping] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const svc = c.trade.services;
  const qs = [
    [es(c, "Any space this week?", "¿Hay hueco esta semana?"), es(c, "Yes, a few spots on Thursday and Friday. Want me to hold one?", "Sí, quedan huecos jueves y viernes. ¿Te guardo uno?")],
    [`${es(c, "How much is", "¿Cuánto cuesta")} ${svc[0][0].toLowerCase()}?`, `${svc[0][0]}: ${svc[0][2]}. ${svc[0][1]}.`],
    [es(c, "When are you open?", "¿Qué horario tenéis?"), c.trade.hours.map((h) => h.join(" ")).join(", ") + "."],
  ];
  return (
    <div className={p.chat}>
      <div className={cx(p.chatPanel, open && p.chatOpen)} aria-hidden={!open}>
        <header>
          <i aria-hidden="true">{c.name.slice(0, 1)}</i>
          <span>
            <b>{c.name}</b>
            <small>{es(c, "Usually replies in 10 minutes", "Suele responder en 10 minutos")}</small>
          </span>
        </header>
        <div className={p.chatBody}>
          <p className={p.chatThem}>{es(c, "Hi! 👋 What would you like to know?", "¡Hola! 👋 ¿Qué quieres saber?")}</p>
          {asked !== null && <p className={p.chatMe}>{qs[asked][0]}</p>}
          {typing && <p className={cx(p.chatThem, p.chatDots)}>• • •</p>}
          {asked !== null && !typing && <p className={p.chatThem}>{qs[asked][1]}</p>}
        </div>
        <div className={p.chatQs}>
          {qs.map(([q], i) => (
            <button
              key={q}
              type="button"
              tabIndex={open ? 0 : -1}
              onClick={() => {
                setAsked(i);
                setTyping(true);
                window.clearTimeout(timer.current);
                timer.current = window.setTimeout(() => setTyping(false), 900);
              }}
            >
              {q}
            </button>
          ))}
        </div>
        <span className={p.chatWa}>{asked !== null ? es(c, "Carry on in WhatsApp", "Seguir en WhatsApp") : es(c, "Message us on WhatsApp", "Escríbenos por WhatsApp")}</span>
      </div>
      <button type="button" data-part="chat" className={cx(p.chatFab, open && p.chatOpen)} aria-expanded={open} aria-label={open ? "Close chat" : "Open chat"} onClick={() => setOpen((o) => !o)}>
        {open ? "×" : (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 5h16v11H9l-5 4z" />
          </svg>
        )}
      </button>
    </div>
  );
}

/** Before and after: drag a line across your work. */
function BeforeAfter({ c }: { c: Ctx }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const drag = useRef(false);
  const [x, setX] = useState(0.5);
  const at = (clientX: number) => {
    const r = boxRef.current?.getBoundingClientRect();
    if (r && r.width) setX(Math.min(0.98, Math.max(0.02, (clientX - r.left) / r.width)));
  };
  // Phones: claim sideways swipes so the line follows the finger.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    let start: { x: number; y: number } | null = null;
    let side: boolean | null = null;
    const s0 = (e: TouchEvent) => {
      start = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      side = null;
    };
    const mv = (e: TouchEvent) => {
      if (!start) return;
      const t = e.touches[0];
      if (side === null) {
        const dx = Math.abs(t.clientX - start.x);
        const dy = Math.abs(t.clientY - start.y);
        if (dx < 4 && dy < 4) return;
        side = dx >= dy;
      }
      if (!side) return;
      e.preventDefault();
      at(t.clientX);
    };
    const en = (e: TouchEvent) => {
      if (start && side === null && e.changedTouches[0]) at(e.changedTouches[0].clientX);
      start = null;
    };
    el.addEventListener("touchstart", s0, { passive: true });
    el.addEventListener("touchmove", mv, { passive: false });
    el.addEventListener("touchend", en, { passive: true });
    return () => {
      el.removeEventListener("touchstart", s0);
      el.removeEventListener("touchmove", mv);
      el.removeEventListener("touchend", en);
    };
  }, []);
  return (
    <section data-sec="features" data-part="beforeafter" className={p.ba}>
      <p className={p.secKick}>{c.lang === "es" ? "Antes y después" : "Before and after"}</p>
      <h2 className={p.h2}>{c.lang === "es" ? "Arrastra para ver la diferencia." : "Drag to see the difference."}</h2>
      <div
        ref={boxRef}
        className={p.baBox}
        style={{ ["--x" as string]: `${(x * 100).toFixed(2)}%` }}
        onPointerDown={(e) => {
          if (e.pointerType === "touch") return;
          drag.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          at(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.pointerType === "touch") return;
          if (drag.current || e.pointerType === "mouse") at(e.clientX);
        }}
        onPointerUp={() => {
          drag.current = false;
        }}
      >
        <span className={p.baAfter}>
          <Pic photos={c.media.photos} i={1} label={c.lang === "es" ? "Después" : "After"} />
        </span>
        <span className={p.baBefore} aria-hidden="true">
          <Pic photos={c.media.photos} i={1} label={c.lang === "es" ? "Antes" : "Before"} />
        </span>
        <span className={cx(p.baTag, p.baL)}>{c.lang === "es" ? "Antes" : "Before"}</span>
        <span className={cx(p.baTag, p.baR)}>{c.lang === "es" ? "Después" : "After"}</span>
        <span
          className={p.baHandle}
          role="slider"
          tabIndex={0}
          aria-label="Before and after"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(x * 100)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") setX((v) => Math.max(0.02, v - 0.04));
            else if (e.key === "ArrowRight") setX((v) => Math.min(0.98, v + 0.04));
            else return;
            e.preventDefault();
          }}
        >
          <i aria-hidden="true">‹ ›</i>
        </span>
      </div>
    </section>
  );
}

function HoverList({ c }: { c: Ctx }) {
  const [on, setOn] = useState(0);
  return (
    <section data-sec="features" data-part="hoverlist" className={p.hl}>
      <p className={p.secKick}>What we do</p>
      <div className={p.hlRow}>
        <ul>
          {c.trade.services.map((s, i) => (
            <li key={s[0]} className={on === i ? p.on : undefined} onPointerEnter={() => setOn(i)} onClick={() => setOn(i)}>
              {s[0]}
              <small>{s[2]}</small>
            </li>
          ))}
        </ul>
        <div className={p.hlPic}>
          <span key={on} className={p.hlWipe}>
            <Pic photos={c.media.photos} i={on} label={c.trade.services[on][0]} />
          </span>
          <p>{c.trade.services[on][1]}</p>
        </div>
      </div>
    </section>
  );
}

function PhotoColumn({ c }: { c: Ctx }) {
  const ref = useRef<HTMLElement>(null);
  useSectionProgress(c.scroller, ref);
  return (
    <section ref={ref} data-sec="features" data-part="photocolumn" className={p.pc}>
      <div className={p.pcText}>
        <p className={p.secKick}>Why {c.name}</p>
        <h2 className={p.h2}>{c.trade.lede}</h2>
        <ul>
          {c.trade.services.slice(0, 3).map((s) => (
            <li key={s[0]}>
              <b>{s[0]}</b> {s[1]}
            </li>
          ))}
        </ul>
      </div>
      <div className={p.pcCol}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <Pic key={i} photos={c.media.photos} i={i} label={c.trade.services[i % 4][0]} />
        ))}
      </div>
    </section>
  );
}

function Scatter({ c }: { c: Ctx }) {
  const ref = useRef<HTMLElement>(null);
  useSectionProgress(c.scroller, ref);
  const spots = [
    [-34, -26],
    [30, -30],
    [-38, 18],
    [36, 20],
    [-12, 34],
    [14, -38],
  ];
  return (
    <section ref={ref} data-sec="features" data-part="scatter" className={p.sc}>
      <div className={p.scStage}>
        {spots.map(([x, y], i) => (
          <span key={i} className={p.scItem} style={{ ["--x" as string]: x, ["--y" as string]: y, ["--d" as string]: i * 0.04 }}>
            <Pic photos={c.media.photos} i={i + 1} label={c.trade.services[i % 4][0]} />
          </span>
        ))}
        <div className={p.scTitle}>
          <p className={p.secKick}>Inside {c.name}</p>
          <h2 className={p.h2}>{c.trade.line}</h2>
        </div>
      </div>
    </section>
  );
}

function ServicesGrid({ c }: { c: Ctx }) {
  return (
    <section data-sec="features" data-part="grid" className={p.grid}>
      <p className={p.secKick}>{c.trade.cta2}</p>
      <div>
        {c.trade.services.map((s, i) => (
          <article key={s[0]}>
            <Pic photos={c.media.photos} i={i} />
            <b>{s[0]}</b>
            <span>{s[1]}</span>
            <em>{s[2]}</em>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Extras ---------------- */

function Extras({ c }: { c: Ctx }) {
  const x = c.b.extras;
  const [slot, setSlot] = useState<number | null>(null);
  const [joined, setJoined] = useState(false);
  const [sent, setSent] = useState(false);
  return (
    <>
      {x.includes("booking") && (
        <section data-sec="extras" data-part="booking" className={cx(p.block, p.booking)}>
          <h2 className={p.h2}>{c.trade.cta}</h2>
          <div>
            {["Tomorrow 10:00", "Tomorrow 14:30", "Friday 11:00", "Saturday 09:30"].map((t, i) => (
              <button key={t} type="button" className={slot === i ? p.on : undefined} onClick={() => setSlot(i)}>
                {slot === i ? "Booked ✓" : t}
              </button>
            ))}
          </div>
        </section>
      )}
      {x.includes("prices") && (
        <section data-sec="extras" data-part="prices" className={cx(p.block, p.prices)}>
          <h2 className={p.h2}>{c.trade.cta2}</h2>
          {c.trade.services.map((s) => (
            <p key={s[0]}>
              <b>{s[0]}</b>
              <i />
              <span>{s[2]}</span>
            </p>
          ))}
        </section>
      )}
      {x.includes("reviews") && (
        <section data-sec="extras" data-part="reviews" className={cx(p.block, p.reviews)}>
          <h2 className={p.h2}>What people say</h2>
          <div>
            {["Your best review goes here, in your customer's own words.", "A second review, so people see it wasn't a one-off.", "And a third, with a name and a star rating."].map((r, i) => (
              <blockquote key={i}>
                <span>★★★★★</span>
                {r}
                <cite>Customer name</cite>
              </blockquote>
            ))}
          </div>
        </section>
      )}
      {x.includes("gallery") && (
        <section data-sec="extras" data-part="gallery" className={cx(p.block, p.gallery)}>
          <h2 className={p.h2}>Gallery</h2>
          <div>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Pic key={i} photos={c.media.photos} i={i} />
            ))}
          </div>
        </section>
      )}
      {x.includes("quote") && (
        <section data-sec="extras" data-part="quote" className={cx(p.block, p.quote)}>
          <h2 className={p.h2}>{sent ? "Thanks, we'll be in touch today." : "Get a quote"}</h2>
          {!sent && (
            <div>
              <input placeholder="What do you need?" />
              <input placeholder="Your postcode" />
              <input placeholder="Phone or email" />
              <button type="button" className={p.btn} onClick={() => setSent(true)}>
                Send
              </button>
            </div>
          )}
        </section>
      )}
      {x.includes("news") && (
        <section data-sec="extras" data-part="news" className={cx(p.block, p.news)}>
          <h2 className={p.h2}>News</h2>
          <div>
            {["What's new this month", "Behind the scenes", "A few tips from us"].map((t, i) => (
              <article key={t}>
                <Pic photos={c.media.photos} i={i + 2} />
                <small>Post 0{i + 1}</small>
                <b>{t}</b>
              </article>
            ))}
          </div>
        </section>
      )}
      {x.includes("instagram") && (
        <section data-sec="extras" data-part="instagram" className={cx(p.block, p.insta)}>
          <h2 className={p.h2}>@{slug(c.name)}</h2>
          <div>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Pic key={i} photos={c.media.photos} i={i + 3} />
            ))}
          </div>
        </section>
      )}
      {x.includes("hours") && (
        <section data-sec="extras" data-part="hours" className={cx(p.block, p.hours)}>
          <div className={p.map} aria-hidden="true">
            <i />
          </div>
          <div>
            <h2 className={p.h2}>Find us</h2>
            {c.trade.hours.map(([d, h]) => (
              <p key={d}>
                <b>{d}</b> {h}
              </p>
            ))}
          </div>
        </section>
      )}
      {x.includes("newsletter") && (
        <section data-sec="extras" data-part="newsletter" className={cx(p.block, p.newsletter)}>
          <h2 className={p.h2}>{joined ? "You're on the list." : "News, now and then"}</h2>
          {!joined && (
            <div>
              <input placeholder="Your email" />
              <button type="button" className={p.btn} onClick={() => setJoined(true)}>
                Sign up
              </button>
            </div>
          )}
        </section>
      )}
    </>
  );
}

/* ---------------- Footers ---------------- */

function Footer({ c, footRef }: { c: Ctx; footRef: React.RefObject<HTMLElement | null> }) {
  const kind = c.b.footer;
  const lettersRef = useRef<Array<HTMLSpanElement | null>>([]);
  const [hoverLink, setHoverLink] = useState<number | null>(null);
  const followRef = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);
  useSectionProgress(c.scroller, footRef, (prog) => {
    if (prog > 0.15 && !seen) setSeen(true);
  });
  const links = c.pages.map((id) => c.label(id));
  const name = c.name;
  const [torn, setTorn] = useState(false);
  const [mail, setMail] = useState("");
  const [posted, setPosted] = useState<"no" | "flying" | "in">("no");
  const [bad, setBad] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const slotRef = useRef<HTMLSpanElement>(null);
  const [fly, setFly] = useState<Record<string, string>>({});
  const tileTimers = useRef<Record<number, number>>({});
  const [backTiles, setBackTiles] = useState<number[]>([]);

  const stretch = (e: React.PointerEvent) => {
    lettersRef.current.forEach((el) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const d = Math.abs(e.clientX - (r.left + r.width / 2)) / (r.width * 2.4);
      el.style.setProperty("--s", Math.max(1, 1.7 - d).toFixed(3));
    });
  };

  const info = (
    <div className={p.footInfo}>
      <span>
        <small>Say hello</small>hello@{slug(name)}.com
      </span>
      <span>
        <small>Open</small>
        {c.trade.hours[0].join(", ")}
      </span>
      <span className={p.footLinks}>
        {c.pages.map((id, i) => (
          <button key={id} type="button" onClick={(e) => c.go(id, e)}>
            {links[i]}
          </button>
        ))}
      </span>
    </div>
  );

  return (
    <footer
      ref={footRef}
      data-sec="footer"
      data-part="footer"
      className={cx(p.foot, p[`foot_${kind}`], seen && p.footSeen)}
      onPointerMove={(e) => {
        if (kind === "stretch") stretch(e);
        if (kind === "tiles") {
          // Point at the footer and the tile above that spot flips back for a moment.
          const r = e.currentTarget.getBoundingClientRect();
          const k = Math.floor(((e.clientX - r.left) / r.width) * 8) + Math.floor(((e.clientY - r.top) / r.height) * 4) * 8;
          if (k >= 0 && k < 32) {
            setBackTiles((t) => (t.includes(k) ? t : [...t, k]));
            window.clearTimeout(tileTimers.current[k]);
            tileTimers.current[k] = window.setTimeout(() => setBackTiles((t) => t.filter((x) => x !== k)), 700);
          }
        }
        if (kind === "hover" && followRef.current) {
          const box = e.currentTarget.getBoundingClientRect();
          const k = e.currentTarget.offsetWidth / (box.width || 1);
          followRef.current.style.transform = `translate3d(${(e.clientX - box.left) * k}px, ${(e.clientY - box.top) * k}px, 0)`;
        }
      }}
      onPointerLeave={() => {
        lettersRef.current.forEach((el) => el?.style.setProperty("--s", "1"));
        setHoverLink(null);
      }}
    >
      {kind === "stretch" && (
        <h2 className={p.stretch} aria-label={name}>
          {Array.from(name).map((ch, i) => (
            <span
              key={i}
              ref={(el) => {
                lettersRef.current[i] = el;
              }}
              aria-hidden="true"
            >
              {ch === " " ? " " : ch}
            </span>
          ))}
        </h2>
      )}
      {kind === "blur" && <h2 className={p.blurName}>{name}</h2>}
      {kind === "parallax" && (
        <div className={p.para}>
          <h2>{c.trade.line}</h2>
          <h2>{c.trade.line}</h2>
          <h2>{c.trade.line}</h2>
        </div>
      )}
      {kind === "stairs" && (
        <div className={p.stairs}>
          {links.map((l, i) => (
            <button key={l} type="button" style={{ ["--i" as string]: i }} onClick={(e) => c.go(c.pages[i], e)}>
              {l} <span>↗</span>
            </button>
          ))}
        </div>
      )}
      {kind === "hover" && (
        <div className={p.hoverLinks}>
          {links.map((l, i) => (
            <button
              key={l}
              type="button"
              className={hoverLink === i ? p.on : undefined}
              onPointerEnter={() => setHoverLink(i)}
              onClick={(e) => c.go(c.pages[i], e)}
            >
              {l}
            </button>
          ))}
          <span ref={followRef} className={cx(p.follow, hoverLink !== null && p.followOn)} aria-hidden="true">
            <Pic photos={c.media.photos} i={hoverLink ?? 0} label={links[hoverLink ?? 0]} />
          </span>
        </div>
      )}
      {kind === "reveal" && <h2 className={p.revealLine}>{c.trade.line}</h2>}
      {kind === "tiles" && <h2 className={p.tileName}>{name}</h2>}
      {kind === "letterbox" && (
        <div className={cx(p.lbTop, posted !== "no" && p.lbSent, posted === "in" && p.lbIn)} style={fly}>
          <div className={p.lbCopy}>
            <small>{es(c, "The newsletter", "La newsletter")}</small>
            <h2>{es(c, "Hear it here first.", "Entérate antes que nadie.")}</h2>
            <p>{es(c, `One short email a month from ${name}: news, free spots and the odd offer. Leave any time.`, `Un email corto al mes de ${name}: novedades, huecos libres y alguna oferta. Te das de baja cuando quieras.`)}</p>
            {posted !== "in" ? (
              <form
                ref={formRef}
                className={cx(p.lbForm, bad && p.lbBad)}
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.trim())) {
                    setBad(false);
                    window.setTimeout(() => setBad(true), 0);
                    return;
                  }
                  const box = footRef.current;
                  const inp = formRef.current?.querySelector("input");
                  const sl = slotRef.current;
                  if (box && inp && sl) {
                    const r = box.getBoundingClientRect();
                    const k = box.offsetWidth / (r.width || 1);
                    const a = inp.getBoundingClientRect();
                    const z = sl.getBoundingClientRect();
                    setFly({
                      ["--ex" as string]: `${(a.left - r.left) * k}px`,
                      ["--ey" as string]: `${(a.top - r.top) * k}px`,
                      ["--ew" as string]: `${a.width * k}px`,
                      ["--eh" as string]: `${a.height * k}px`,
                      ["--sx" as string]: `${(z.left + z.width / 2 - r.left) * k}px`,
                      ["--sy" as string]: `${(z.top + z.height / 2 - r.top) * k}px`,
                      ["--sr" as string]: String(z.width / (a.width || 1)),
                    });
                  }
                  setPosted("flying");
                  window.setTimeout(() => setPosted("in"), window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1150);
                }}
              >
                <input type="email" value={mail} placeholder="you@email.com" aria-label="Email" onChange={(e) => {
                  setMail(e.target.value);
                  setBad(false);
                }} />
                <button type="submit">{es(c, "Join", "Apuntarme")}</button>
              </form>
            ) : (
              <p className={p.lbDone} role="status">
                <b>✓ {es(c, "You're on the list.", "Ya estás dentro.")}</b> {es(c, "Thanks for joining us.", "Gracias por unirte.")}
              </p>
            )}
            <p className={p.lbProof}>
              {es(c, "Join", "Únete a")} <b key={posted === "in" ? 1 : 0}>{posted === "in" ? "1,249" : "1,248"}</b> {es(c, "neighbours. No spam.", "vecinos. Sin spam.")}
            </p>
          </div>
          <div className={p.lbPlate} aria-hidden="true">
            <small>{es(c, "Letters", "Cartas")}</small>
            <span ref={slotRef} className={p.lbSlot}>
              <i />
            </span>
            <span className={p.lbKnob} />
          </div>
          {posted === "flying" && (
            <span className={p.lbEnv} aria-hidden="true">
              <i>{mail}</i>
            </span>
          )}
        </div>
      )}
      {kind === "sign" && (
        <svg className={p.sig} viewBox="0 0 1000 220" role="img" aria-label={name}>
          <text x="500" y="160" textAnchor="middle">
            {name}
          </text>
        </svg>
      )}
      {kind === "ticket" && (
        <div className={p.tkClip}>
          <span className={p.tkSlot} aria-hidden="true" />
          <div className={cx(p.tk, torn && p.tkTorn)}>
            <div className={p.tkMain}>
              <small>{c.lang === "es" ? "Entrada" : "Admit one"}</small>
              <b>{name}</b>
              <span>
                {c.trade.hours[0].join(" · ")}
              </span>
            </div>
            <button type="button" className={p.tkStub} onClick={() => setTorn((t) => !t)} aria-label="Tear off the stub">
              <i aria-hidden="true" />
              <span>{torn ? "Torn!" : c.lang === "es" ? "Arranca" : "Tap to tear"}</span>
            </button>
          </div>
        </div>
      )}
      {info}
      {kind === "tiles" && (
        <div className={p.tiles} aria-hidden="true">
          {Array.from({ length: 32 }, (_, i) => (
            <i key={i} className={backTiles.includes(i) ? p.on : undefined} style={{ ["--d" as string]: `${((i % 8) * 70 + (3 - Math.floor(i / 8)) * 90)}ms` }} />
          ))}
        </div>
      )}
      <p className={p.made}>
        © 2026 {name} · Site by Sam MacKinley Studio
      </p>
    </footer>
  );
}

/* ---------------- Inner pages ---------------- */

const FAQS: Record<string, [string, string][]> = {
  default: [
    ["How do I book?", "Use the button at the top of any page, or call us. It takes about a minute."],
    ["What does it cost?", "Prices are on our services page. If something isn't listed, ask and we'll tell you straight."],
    ["Can I change or cancel?", "Yes. Let us know a day before and it's no problem."],
    ["Where are you?", "Our address and opening hours are on the contact page, with a map."],
  ],
};

function Stars({ score }: { score: string }) {
  const n = Math.max(0, Math.min(5, Number.parseFloat(score) || 5));
  return (
    <span className={p.stars} style={{ ["--fill" as string]: `${(n / 5) * 100}%` }} aria-label={`${n} out of 5`}>
      ★★★★★
    </span>
  );
}

function Inner({ c, page }: { c: Ctx; page: PageId }) {
  const head = (title: React.ReactNode, lede?: string) => (
    <>
      <p className={p.secKick}>{c.label(page)}</p>
      <h1 className={p.h1}>{title}</h1>
      {lede ? <p className={p.lede}>{lede}</p> : null}
    </>
  );
  const photos = c.media.photos;

  if (page === "services")
    return (
      <section className={p.page}>
        {head(c.trade.cta2, c.trade.lede)}
        <div className={p.svcList}>
          {c.trade.services.map((s, i) => (
            <article key={s[0]}>
              <Pic photos={photos} i={i} label={s[0]} />
              <div>
                <b>{s[0]}</b>
                <span>{s[1]}</span>
              </div>
              <em>{s[2]}</em>
            </article>
          ))}
        </div>
      </section>
    );
  if (page === "about")
    return (
      <section className={cx(p.page, p.about)}>
        <div>
          {head(<>Hello, we&rsquo;re {c.name}.</>, `${c.trade.lede} Your story goes here: who you are, why you started and what people can expect.`)}
          <ul className={p.values}>
            {["Straight answers", "Done properly", "Here for the long run"].map((v) => (
              <li key={v}>{v}</li>
            ))}
          </ul>
        </div>
        {c.media.video ? <video className={p.aboutMedia} src={c.media.video} autoPlay muted loop playsInline /> : <Pic photos={photos} i={1} className={p.aboutMedia} />}
      </section>
    );
  if (page === "team")
    return (
      <section className={p.page}>
        {head("The people you'll meet", "A line about each person: what they do best and how long they've been here.")}
        <div className={p.team}>
          {["Your name", "Team member", "Team member"].map((n, i) => (
            <article key={i}>
              <Pic photos={photos} i={i + 2} />
              <b>{n}</b>
              <span>{i === 0 ? "Founder" : "Role goes here"}</span>
            </article>
          ))}
        </div>
      </section>
    );
  if (page === "gallery")
    return (
      <section className={p.page}>
        {head("Gallery")}
        <div className={p.masonry}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <Pic key={i} photos={photos} i={i} className={i % 3 === 0 ? p.tall : undefined} />
          ))}
        </div>
      </section>
    );
  if (page === "reviews")
    return (
      <section className={p.page}>
        {head("What people say")}
        <div className={p.reviewSum}>
          <b>{c.b.rating.score || "4.9"}</b>
          <Stars score={c.b.rating.score} />
          <span>
            from {c.b.rating.count || "120"} {c.b.rating.source || "Google"} reviews
          </span>
        </div>
        <div className={p.reviewWall}>
          {["Your best review goes here, in your customer's own words.", "A second one, so people see it wasn't a one-off.", "A short one works too.", "And one that mentions what you're best at."].map((r, i) => (
            <blockquote key={i}>
              <Stars score="5" />
              {r}
              <cite>Customer name</cite>
            </blockquote>
          ))}
        </div>
      </section>
    );
  if (page === "faq")
    return (
      <section className={p.page}>
        {head("Questions people ask")}
        <div className={p.faq}>
          {FAQS.default.map(([q, a], i) => (
            <details key={q} open={i === 0}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    );
  if (page === "shop")
    return <Shop c={c} head={head("Shop", "Gift cards and favourites, delivered or ready to collect.")} />;
  if (page === "news")
    return (
      <section className={p.page}>
        {head("News")}
        <div className={p.postList}>
          {["What's new this month", "Behind the scenes", "A few tips from us", "Meet the team"].map((t, i) => (
            <article key={t}>
              <Pic photos={photos} i={i + 1} />
              <div>
                <small>Post 0{i + 1}</small>
                <b>{t}</b>
                <span>A line or two to tempt people in. You write these yourself.</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    );
  // Contact.
  return (
    <section className={cx(p.page, p.contact)}>
      {head(c.trade.line)}
      <div className={p.contactRow}>
        <div>
          <small>Email</small>
          <b>hello@{slug(c.name)}.com</b>
        </div>
        {c.trade.hours.map(([d, h]) => (
          <div key={d}>
            <small>{d}</small>
            <b>{h}</b>
          </div>
        ))}
      </div>
      <div className={p.contactForm}>
        <input placeholder="Your name" />
        <input placeholder="Email or phone" />
        <textarea placeholder="How can we help?" rows={3} />
        <button type="button" className={p.btn}>
          {c.trade.cta}
        </button>
      </div>
    </section>
  );
}

function Shop({ c, head }: { c: Ctx; head: React.ReactNode }) {
  const [bag, setBag] = useState(0);
  return (
    <section className={p.page}>
      {head}
      <p className={p.bagCount}>Basket: {bag}</p>
      <div className={p.shop}>
        {["Gift card", ...c.trade.services.map((s) => s[0])].slice(0, 4).map((name, i) => (
          <article key={name}>
            <Pic photos={c.media.photos} i={i + 3} label={name} />
            <b>{name}</b>
            <span>{i === 0 ? "Any amount" : c.trade.services[i - 1]?.[2]}</span>
            <button type="button" className={p.btnGhost} onClick={() => setBag((n) => n + 1)}>
              Add to basket
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ---------------- The whole site ---------------- */

type Props = {
  b: Build;
  tokens: Tokens;
  trade: Trade;
  type: TypeSet;
  media: Media;
  device: "desktop" | "tablet" | "phone";
  /** Which part to bring into view; n changes every time, so a repeat pick still scrolls. */
  focus: { sec: string | null; part?: string; n: number } | null;
};

export function Preview({ b, tokens, trade, type, media, device, focus }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLElement>(null);
  const stickerRef = useRef<HTMLSpanElement>(null);
  const [scale, setScale] = useState(1);
  const [boxH, setBoxH] = useState(800);
  const [page, setPage] = useState<PageId>("home");
  const [leaving, setLeaving] = useState<{ page: PageId; key: number } | null>(null);
  const [cover, setCover] = useState<{ x: number; y: number; label: string; key: number } | null>(null);
  const [grow, setGrow] = useState<{ t: number; r: number; b: number; l: number; label: string; key: number } | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [down, setDown] = useState(false);
  const [lang, setLang] = useState<"en" | "es">("en");
  const lastTop = useRef(0);
  const turn = useRef(0);
  // Swipe back: the pages visited, and a drag in progress.
  const trail = useRef<PageId[]>(["home"]);
  const [swipe, setSwipe] = useState<{ prev: PageId; cur: PageId; top: number } | null>(null);
  const swTopRef = useRef<HTMLDivElement>(null);
  const swUnderRef = useRef<HTMLDivElement>(null);
  const swShadeRef = useRef<HTMLSpanElement>(null);
  const swDrag = useRef<{ x0: number; y0: number; w: number; on: boolean | null; last: { x: number; t: number }[] } | null>(null);
  const [turnKey, setTurnKey] = useState(0);

  const phone = device === "phone";
  const tablet = device === "tablet";
  const framed = phone || tablet;
  // Real screen sizes: a common phone, an iPad Air upright, a laptop.
  const W = phone ? 390 : tablet ? 820 : 1280;
  const FH = phone ? 800 : 1100;
  // The device's bezel, drawn outside the screen, has to fit too.
  const RING = phone ? 10 : 14;
  const name = b.name.trim() || trade.name;
  // Home first, Contact last, the chosen pages in between.
  const pages = useMemo(() => ["home", ...ORDER.filter((id) => id !== "home" && id !== "contact" && b.pages.includes(id)), "contact"], [b.pages]);
  const label = useCallback(
    (id: PageId) => (id === "home" ? HOME[lang] : (PAGE_OPTIONS.find((x) => x.id === id)?.[lang === "es" ? "es" : "name"] ?? id)),
    [lang],
  );
  // A page that's been removed can't stay open.
  const shownPage = pages.includes(page) ? page : "home";

  // Fit the site's design width into the box.
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const fit = () => {
      const bw = box.clientWidth;
      const bh = box.clientHeight;
      if (framed) {
        const pad = 32;
        const k = Math.min((bw - pad) / (W + RING * 2), (bh - pad) / (FH + RING * 2), 1.1);
        setScale(k);
        setBoxH(FH);
      } else {
        const k = bw / W;
        setScale(k);
        setBoxH(bh / k);
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, [W, framed, FH, RING]);

  const go = useCallback(
    (to: PageId, e?: React.MouseEvent) => {
      if (to === page) {
        scroller.current?.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      turn.current += 1;
      const key = turn.current;
      setTurnKey(key);
      const motion = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "none" : b.motion;
      const swap = () => {
        const tr = trail.current;
        if (tr[tr.length - 2] === to) tr.pop();
        else trail.current = [...tr, to].slice(-12);
        setPage(to);
        if (scroller.current) scroller.current.scrollTop = 0;
        lastTop.current = 0;
        setScrolled(false);
        setDown(false);
      };
      if (motion === "cover") {
        const root = rootRef.current;
        let x = W / 2;
        let y = 200;
        if (root && e) {
          const r = root.getBoundingClientRect();
          x = (e.clientX - r.left) / scale;
          y = (e.clientY - r.top) / scale;
        }
        setCover({ x, y, label: label(to), key });
        window.setTimeout(swap, 420);
        window.setTimeout(() => setCover((cv) => (cv?.key === key ? null : cv)), 1000);
        return;
      }
      if (motion === "expand") {
        const root = rootRef.current;
        const el = e?.currentTarget as HTMLElement | undefined;
        if (root && el) {
          const r = root.getBoundingClientRect();
          const a = el.getBoundingClientRect();
          const RW = r.width / scale;
          const RH = r.height / scale;
          const l = (a.left - r.left) / scale;
          const t = (a.top - r.top) / scale;
          setGrow({ t, l, r: RW - l - a.width / scale, b: RH - t - a.height / scale, label: label(to), key });
          window.setTimeout(swap, 520);
          window.setTimeout(() => setGrow((g) => (g?.key === key ? null : g)), 1050);
          return;
        }
      }
      if (motion === "rise" || motion === "swipe") {
        setLeaving({ page, key });
        swap();
        window.setTimeout(() => setLeaving((l) => (l?.key === key ? null : l)), motion === "swipe" ? 600 : 950);
        return;
      }
      swap();
    },
    [page, b.motion, W, scale, label],
  );

  // When a step opens, or something is picked, bring that part of the site
  // into view and mark it, so people see exactly what they just changed.
  useEffect(() => {
    if (!focus || (!focus.sec && !focus.part)) return;
    const sc = scroller.current;
    const root = rootRef.current;
    let marked: HTMLElement[] = [];
    const id = window.setTimeout(() => {
      // A page was just added: open it.
      if (focus.part?.startsWith("page:")) {
        const to = focus.part.slice(5);
        setPage(to);
        if (sc) sc.scrollTop = 0;
        return;
      }
      if (page !== "home") setPage("home");
      // Wait a frame so a part that was just added has been drawn.
      requestAnimationFrame(() => {
        const part = focus.part ? root?.querySelector<HTMLElement>(`[data-part="${focus.part}"]`) : null;
        const target = part ?? (focus.sec ? sc?.querySelector<HTMLElement>(`[data-sec="${focus.sec}"]`) : null);
        const inPage = target && sc?.contains(target);
        if (sc && inPage && target) {
          // Scatter plays as it scrolls, so land part of the way in.
          const into = focus.part === "scatter" ? Math.round(target.offsetHeight * 0.5) : 0;
          sc.scrollTo({ top: Math.max(0, target.offsetTop - 70 + into), behavior: "smooth" });
        } else if (sc && (focus.sec === "nav" || focus.part === "nav" || focus.part === "languages")) {
          sc.scrollTo({ top: 0, behavior: "smooth" });
        }
        marked = target ? [target] : focus.sec ? Array.from(root?.querySelectorAll<HTMLElement>(`[data-sec="${focus.sec}"]`) ?? []) : [];
        if (focus.sec === "nav" && !part) marked = Array.from(root?.querySelectorAll<HTMLElement>('[data-part="nav"] nav') ?? []);
        marked.forEach((el) => {
          el.removeAttribute("data-flash");
          void el.offsetWidth;
          el.setAttribute("data-flash", "");
        });
      });
    }, 80);
    const off = window.setTimeout(() => marked.forEach((el) => el.removeAttribute("data-flash")), 1800);
    return () => {
      window.clearTimeout(id);
      window.clearTimeout(off);
    };
    // Only when a new focus arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus?.n]);

  const vars = useMemo(() => {
    const on = onColour(tokens.accent);
    return {
      ["--bg" as string]: tokens.bg,
      ["--surface" as string]: tokens.surface,
      ["--ink" as string]: tokens.ink,
      ["--muted" as string]: tokens.muted,
      ["--acc" as string]: tokens.accent,
      ["--on" as string]: on,
      ["--line" as string]: mix(tokens.bg, tokens.ink, 0.14),
      ["--deep" as string]: mix(tokens.ink, tokens.accent, 0.12),
      ["--fd" as string]: type.display,
      ["--fb" as string]: type.body,
      ["--fw" as string]: type.weight,
      ["--ft" as string]: type.upper ? "uppercase" : "none",
      ["--ls" as string]: type.tight,
      ["--vh" as string]: `${boxH}px`,
      ...(framed ? { marginLeft: -W / 2, marginTop: -boxH / 2 } : {}),
      width: W,
      height: boxH,
      transform: `scale(${scale})`,
    } as React.CSSProperties;
  }, [tokens, type, W, boxH, scale, framed]);

  const c: Ctx = { b, trade, media, name, lang, go, scroller, phone, pages, label };

  /** Swipe back: 0 = the current page in place, 1 = dragged fully off to the right. */
  const swPlace = (k: number, ms = 0) => {
    const tr = ms ? `transform ${ms}ms cubic-bezier(0.32, 0.72, 0, 1), opacity ${ms}ms cubic-bezier(0.32, 0.72, 0, 1)` : "none";
    const top = swTopRef.current;
    const under = swUnderRef.current;
    const shade = swShadeRef.current;
    if (top) Object.assign(top.style, { transition: tr, transform: `translate3d(${k * 100}%,0,0)` });
    if (under) Object.assign(under.style, { transition: tr, transform: `translate3d(${-(1 - k) * 30}%,0,0)` });
    if (shade) Object.assign(shade.style, { transition: tr, opacity: String((1 - k) * 0.22) });
  };
  const swDown = (e: React.PointerEvent) => {
    const tr = trail.current;
    const swOn = b.motion === "swipe" && !leaving && tr.length > 1 && pages.includes(tr[tr.length - 2]);
    if (!swOn || swipe || (e.target as HTMLElement).closest("input, textarea, select, [data-noswipe]")) return;
    const r = e.currentTarget.getBoundingClientRect();
    swDrag.current = { x0: e.clientX, y0: e.clientY, w: r.width, on: null, last: [{ x: e.clientX, t: e.timeStamp }] };
  };
  const swMove = (e: React.PointerEvent) => {
    const d = swDrag.current;
    if (!d) return;
    const dx = e.clientX - d.x0;
    const dy = e.clientY - d.y0;
    if (d.on === null && Math.hypot(dx, dy) > 8) {
      d.on = dx > 0 && Math.abs(dx) > Math.abs(dy) * 1.2;
      if (!d.on) {
        swDrag.current = null;
        return;
      }
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
      setSwipe({ prev: trail.current[trail.current.length - 2], cur: shownPage, top: scroller.current?.scrollTop ?? 0 });
    }
    if (!d.on) return;
    d.last.push({ x: e.clientX, t: e.timeStamp });
    if (d.last.length > 5) d.last.shift();
    swPlace(Math.min(1, Math.max(0, dx / d.w)));
  };
  const swUp = (e: React.PointerEvent) => {
    const d = swDrag.current;
    swDrag.current = null;
    if (!d || !d.on) return;
    // Stop the click that ends a drag from following a link.
    const kill = (ev: Event) => {
      ev.stopPropagation();
      ev.preventDefault();
    };
    window.addEventListener("click", kill, { capture: true, once: true });
    window.setTimeout(() => window.removeEventListener("click", kill, { capture: true }), 50);
    const k = Math.min(1, Math.max(0, (e.clientX - d.x0) / d.w));
    const a = d.last[0];
    const z = d.last[d.last.length - 1];
    const v = z.t > a.t ? (z.x - a.x) / (z.t - a.t) / d.w : 0;
    const back = k > 0.33 || v > 0.0012;
    const ms = Math.round(back ? Math.max(180, 480 * (1 - k)) : 360);
    swPlace(back ? 1 : 0, ms);
    window.setTimeout(() => {
      if (back) {
        trail.current = trail.current.slice(0, -1);
        setPage(trail.current[trail.current.length - 1]);
        if (scroller.current) scroller.current.scrollTop = 0;
        lastTop.current = 0;
        setScrolled(false);
      }
      setSwipe(null);
    }, ms);
  };
  const sticker = b.features.includes("sticker");

  const body = (pg: PageId) =>
    pg === "home" ? (
      <>
        <Hero c={c} />
        {!b.features.includes("hoverlist") && <ServicesGrid c={c} />}
        {b.features.map((f) =>
          f === "hoverlist" ? <HoverList key={f} c={c} /> : f === "photocolumn" ? <PhotoColumn key={f} c={c} /> : f === "scatter" ? <Scatter key={f} c={c} /> : f === "beforeafter" ? (
            <BeforeAfter key={f} c={c} />
          ) : f === "reviewwall" ? (
            <ReviewWall key={f} c={c} />
          ) : f === "quote" ? (
            <QuickQuote key={f} c={c} />
          ) : f === "voucher" ? (
            <Voucher key={f} c={c} />
          ) : f === "findus" ? (
            <FindUs key={f} c={c} />
          ) : null,
        )}
        <Extras c={c} />
      </>
    ) : (
      <Inner c={c} page={pg} />
    );

  return (
    <div ref={boxRef} className={p.box}>
      <div
        ref={rootRef}
        className={cx(p.site, framed && p.framed, phone && p.phone, tablet && p.tablet, sticker && p.hasSticker)}
        style={vars}
        onPointerMove={(e) => {
          if (!sticker || !stickerRef.current || !rootRef.current) return;
          const r = rootRef.current.getBoundingClientRect();
          stickerRef.current.style.transform = `translate3d(${(e.clientX - r.left) / scale}px, ${(e.clientY - r.top) / scale}px, 0)`;
          stickerRef.current.style.opacity = "1";
        }}
        onPointerLeave={() => stickerRef.current && (stickerRef.current.style.opacity = "0")}
      >
        <div
          ref={scroller}
          className={cx(p.scroll, b.motion === "swipe" && p.scrollSwipe)}
          onPointerDown={swDown}
          onPointerMove={swMove}
          onPointerUp={swUp}
          onPointerCancel={swUp}
          onScroll={(e) => {
            const top = e.currentTarget.scrollTop;
            const d = top - lastTop.current;
            lastTop.current = top;
            setScrolled(top > 40);
            if (Math.abs(d) > 3) setDown(d > 0);
          }}
        >
          <div className={cx(p.main, b.footer === "reveal" && p.mainLift)}>
            <div key={`${shownPage}-${turnKey}`} className={cx(p.pageWrap, p[`in_${b.motion}`], leaving && (b.motion === "swipe" ? p.swIn : p.rising))}>
              {body(shownPage)}
            </div>
          </div>
          <Footer key={b.footer} c={c} footRef={footRef} />
        </div>

        {leaving && (
          <div key={leaving.key} className={cx(p.sinking, b.motion === "swipe" && p.swOut)} aria-hidden="true">
            {body(leaving.page)}
          </div>
        )}

        {swipe && (
          <>
            <div ref={swUnderRef} className={p.swUnder} aria-hidden="true" style={{ transform: "translate3d(-30%,0,0)" }}>
              {body(swipe.prev)}
              <span ref={swShadeRef} className={p.swShade} style={{ opacity: 0.22 }} />
            </div>
            <div ref={swTopRef} className={p.swTop} aria-hidden="true">
              <div style={{ transform: `translateY(${-swipe.top}px)` }}>{body(swipe.cur)}</div>
            </div>
          </>
        )}

        <div className={p.navLayer} data-part="nav">
          <Nav c={c} page={shownPage} scrolled={scrolled} down={down} setLang={setLang} />
        </div>

        {b.extras.includes("whatsapp") && (
          <button type="button" data-part="whatsapp" className={cx(p.whatsapp, b.nav === "sticky" && p.whatsappHigh)} aria-label="Chat on WhatsApp">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3z" />
            </svg>
          </button>
        )}

        {grow && (
          <div
            key={grow.key}
            className={p.grow}
            style={{ ["--t" as string]: `${grow.t}px`, ["--r" as string]: `${grow.r}px`, ["--b" as string]: `${grow.b}px`, ["--l" as string]: `${grow.l}px` }}
            aria-hidden="true"
          >
            <b>{grow.label}</b>
          </div>
        )}
        {cover && (
          <div key={cover.key} className={p.cover} style={{ ["--x" as string]: `${cover.x}px`, ["--y" as string]: `${cover.y}px` }} aria-hidden="true">
            <b>{cover.label}</b>
          </div>
        )}

        {b.features.includes("chat") && <ChatBubble c={c} />}
        {sticker && (
          <span ref={stickerRef} className={p.sticker} aria-hidden="true">
            <svg viewBox="0 0 40 40">
              <path d="M20 3 L24.6 14.2 L36.8 15 L27.4 22.8 L30.4 34.6 L20 28.2 L9.6 34.6 L12.6 22.8 L3.2 15 L15.4 14.2 Z" />
            </svg>
          </span>
        )}
      </div>
    </div>
  );
}
