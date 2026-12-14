"use client";

/* eslint-disable @next/next/no-img-element -- the visitor's own photos, from their device */
import { CityMap, minutesTo, type Mode } from "@/components/features/CityMap";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { PAGE_OPTIONS, onColour, mix, type Build, type Tokens, type Trade, type TypeSet } from "./data";
import p from "./preview.module.css";
import tp from "./toolparts.module.css";
import { AIM_REST_MS, inTriangle, safeZone, type Pt as AimPt } from "@/components/toolparts/aim";
import { readSentence } from "@/components/toolparts/sentence";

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

/* ---------------- Dock and push-aside navs ---------------- */

const DOCK_ICON: Record<string, string> = {
  home: "M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z",
  services: "M5 6h14M5 12h14M5 18h9",
  about: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  team: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM17 11a3 3 0 1 0 0-6M3 20a6 6 0 0 1 12 0M15 14a6 6 0 0 1 6 6",
  gallery: "M4 6h16v12H4zM4 14l4-4 4 4 3-3 5 5",
  reviews: "M12 4l2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z",
  faq: "M9 9a3 3 0 1 1 4 2.8c-.6.3-1 .9-1 1.6V15M12 19v.01",
  shop: "M6 8h12l-1 12H7zM9 8a3 3 0 0 1 6 0",
  news: "M5 5h12v14H5zM17 9h2v8a2 2 0 0 1-2 2M8 9h6M8 13h6",
  contact: "M4 6h16v12H4zM4 7l8 6 8-6",
};

/** Dock nav: a floating dock at the bottom whose icons swell under the pointer. */
function DockNav({ c, page }: { c: Ctx; page: PageId }) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const swell = (x: number | null) =>
    refs.current.forEach((el) => {
      if (!el) return;
      if (x === null) return el.style.setProperty("--s", "1");
      const r = el.getBoundingClientRect();
      const d = Math.abs(x - (r.left + r.width / 2)) / r.width;
      el.style.setProperty("--s", (1 + Math.max(0, 1 - d / 2.2) * 0.85).toFixed(3));
    });
  return (
    <nav className={p.dkNav} onPointerMove={(e) => swell(e.clientX)} onPointerLeave={() => swell(null)}>
      {c.pages.map((id, i) => (
        <button
          key={id}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          className={cx(p.dkIt, page === id && p.on, id === "contact" && p.dkCta)}
          aria-label={c.label(id)}
          onClick={(e) => c.go(id, e)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={DOCK_ICON[id] ?? DOCK_ICON.home} />
          </svg>
          <span>{c.label(id)}</span>
        </button>
      ))}
    </nav>
  );
}

/** Push-aside menu: the page slides aside and tilts back; big links fill the room it leaves. */
function PushNav({ c, page, setLang }: { c: Ctx; page: PageId; setLang: (l: "en" | "es") => void }) {
  const [open, setOpen] = useState(false);
  const [hot, setHot] = useState(0);
  useEffect(() => {
    const sc = c.scroller.current;
    if (!sc) return;
    const box = sc.parentElement;
    Object.assign(sc.style, {
      transition: "transform 0.8s cubic-bezier(0.7, 0, 0.2, 1), border-radius 0.8s, box-shadow 0.8s",
      transformOrigin: "0 50%",
      transform: open ? "perspective(1600px) translateX(52%) rotateY(-12deg) scale(0.82)" : "",
      borderRadius: open ? "28px" : "",
      boxShadow: open ? "-40px 0 80px rgb(0 0 0 / 0.45)" : "",
      overflow: open ? "hidden" : "",
    });
    if (box) box.style.setProperty("background", open ? "var(--deep)" : "");
    if (!open) return;
    const close = (e: Event) => {
      e.stopPropagation();
      e.preventDefault();
      setOpen(false);
    };
    sc.addEventListener("click", close, { capture: true });
    return () => sc.removeEventListener("click", close, { capture: true });
  }, [open, c.scroller]);
  useEffect(
    () => () => {
      const sc = c.scroller.current;
      if (sc) Object.assign(sc.style, { transform: "", borderRadius: "", boxShadow: "", transition: "" });
      sc?.parentElement?.style.setProperty("background", "");
    },
    [c.scroller],
  );
  return (
    <>
      <nav className={cx(p.bar, p.barSolid, p.paBar2, open && p.paHide)}>
        <Logo c={c} />
        <span className={p.barRight}>
          <LangSwitch c={c} setLang={setLang} />
          <button type="button" className={p.paBtn2} aria-expanded={open} onClick={() => setOpen(true)}>
            <i aria-hidden="true" />
            {es(c, "Menu", "Menú")}
          </button>
        </span>
      </nav>
      <div className={cx(p.paPanel, open && p.on)} aria-hidden={!open}>
        <small>{c.name}</small>
        {c.pages.map((id, i) => (
          <button
            key={id}
            type="button"
            tabIndex={open ? 0 : -1}
            className={cx(hot === i && p.on, page === id && p.paHere)}
            style={{ ["--i" as string]: i }}
            onPointerEnter={() => setHot(i)}
            onClick={(e) => {
              setOpen(false);
              window.setTimeout(() => c.go(id, e), 500);
            }}
          >
            {c.label(id)}
          </button>
        ))}
        <span className={p.paPic}>
          <Pic photos={c.media.photos} i={hot} label={c.label(c.pages[hot] ?? "home")} />
        </span>
        <button type="button" className={p.paClose} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>
          ← {es(c, "Back to the page", "Volver a la página")}
        </button>
      </div>
    </>
  );
}

/* ---------------- Do-we-cover-you and book-direct heroes ---------------- */

function useCountUp(to: number, ms = 1400) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / ms);
      setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, ms]);
  return v;
}

function CheckHero({ c }: { c: Ctx }) {
  const [town, setTown] = useState("");
  const [res, setRes] = useState<string | null>(null);
  const jobs = useCountUp(320);
  const years = useCountUp(10, 1000);
  const n = (s: string) => 6 + ((s.length * 7) % 30);
  return (
    <section data-sec="hero" data-part="hero" className={cx(p.hero, p.chkHero)}>
      <span className={p.chkPic}>
        <Pic photos={c.media.photos} i={0} label={c.trade.services[0][0]} />
      </span>
      <div className={p.chkCopy}>
        <p className={p.kick}>{c.trade.kick}</p>
        <Headline c={c} />
        <p className={p.lede}>{c.trade.lede}</p>
        <form
          className={p.chkForm}
          onSubmit={(e) => {
            e.preventDefault();
            if (town.trim()) setRes(town.trim().replace(/^./, (x) => x.toUpperCase()));
          }}
        >
          <label>
            <small>{es(c, "Do we cover you?", "¿Llegamos a tu zona?")}</small>
            <input value={town} placeholder={es(c, "Your town", "Tu pueblo o ciudad")} onChange={(e) => {
              setTown(e.target.value);
              setRes(null);
            }} />
          </label>
          <button type="submit">{es(c, "Check", "Comprobar")}</button>
        </form>
        <p key={res ?? "x"} className={cx(p.chkRes, res && p.on)}>
          {res
            ? es(c, `✓ Yes, we cover ${res}: ${n(res)} jobs done nearby. Next free visit this week.`, `✓ Sí, llegamos a ${res}: ${n(res)} trabajos cerca. Próxima visita esta semana.`)
            : es(c, "Free visit, usually within the week.", "Visita gratis, normalmente esta semana.")}
        </p>
      </div>
      <div className={p.chkStats}>
        <span>
          <b>{jobs}</b>
          {es(c, "jobs done", "trabajos")}
        </span>
        <span>
          <b>{years}</b>
          {es(c, "years", "años")}
        </span>
        <span>
          <b>{c.b.rating.on ? c.b.rating.score : "4.9"}</b>★
        </span>
      </div>
    </section>
  );
}

function StayHero({ c }: { c: Ctx }) {
  const [nights, setNights] = useState(2);
  const [guests, setGuests] = useState(2);
  const [held, setHeld] = useState(false);
  const rate = priceOf(c.trade.services[0][2]) * 3 || 120;
  return (
    <section data-sec="hero" data-part="hero" className={cx(p.hero, p.styHero)}>
      <span className={p.styPic}>
        <Pic photos={c.media.photos} i={0} label={c.trade.services[0][0]} />
      </span>
      <span className={p.shShade} aria-hidden="true" />
      <div className={p.styCopy}>
        <p className={p.kick}>{c.trade.kick}</p>
        <Headline c={c} />
        {c.b.rating.on && <Rating c={c} />}
      </div>
      <div className={p.styBar}>
        <span>
          <small>{es(c, "Nights", "Noches")}</small>
          <span className={p.styStep}>
            <button type="button" aria-label="-" onClick={() => setNights((x) => Math.max(1, x - 1))}>
              −
            </button>
            <b>{nights}</b>
            <button type="button" aria-label="+" onClick={() => setNights((x) => Math.min(14, x + 1))}>
              +
            </button>
          </span>
        </span>
        <span>
          <small>{es(c, "Guests", "Personas")}</small>
          <span className={p.styStep}>
            <button type="button" aria-label="-" onClick={() => setGuests((x) => Math.max(1, x - 1))}>
              −
            </button>
            <b>{guests}</b>
            <button type="button" aria-label="+" onClick={() => setGuests((x) => Math.min(8, x + 1))}>
              +
            </button>
          </span>
        </span>
        <span>
          <small>{es(c, "Total", "Total")}</small>
          <b key={`${nights}-${guests}`} className={p.styTotal}>
            €{nights * (rate + (guests > 2 ? 30 : 0))}
          </b>
        </span>
        <button type="button" className={cx(p.cta, held && p.ahDone)} onClick={() => setHeld(true)}>
          {held ? es(c, "✓ Held for 15 min", "✓ Reservado 15 min") : es(c, "Book direct", "Reservar directo")}
        </button>
      </div>
    </section>
  );
}

/* ---------------- Answers as you type and loyalty card ---------------- */

function FaqSearch({ c }: { c: Ctx }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<number | null>(0);
  const list: [string, string][] = [...FAQS.default, ...c.trade.services.slice(0, 3).map((s) => [`${es(c, "How much is", "¿Cuánto cuesta")} ${s[0].toLowerCase()}?`, `${s[0]}: ${s[2]}. ${s[1]}.`] as [string, string])];
  const words = q.toLowerCase().split(/\s+/).filter((w) => w.length > 1);
  const hits = list.map((f, i) => ({ f, i, n: words.reduce((n, w) => n + (f[0].toLowerCase().includes(w) ? 2 : 0) + (f[1].toLowerCase().includes(w) ? 1 : 0), 0) })).filter((x) => !words.length || x.n > 0).sort((a, b) => b.n - a.n);
  const shown = words.length ? hits[0]?.i : open;
  const hl = (t: string) => {
    if (!words.length) return t;
    const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
    return t.split(re).map((x, i) => (i % 2 ? <mark key={i}>{x}</mark> : x));
  };
  return (
    <section data-sec="features" data-part="faq" className={p.fqs}>
      <div className={p.fqsHead}>
        <p className={p.secKick}>{es(c, "Questions", "Preguntas")}</p>
        <h2 className={p.mfTitle}>{es(c, "Ask us anything", "Pregúntanos lo que sea")}</h2>
        <input value={q} placeholder={es(c, "Type a word, like price or book", "Escribe una palabra, como precio")} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
      </div>
      <div className={p.fqsList}>
        {hits.map(({ f, i }) => (
          <div key={f[0]} className={cx(p.fqsItem, shown === i && p.on)}>
            <button type="button" onClick={() => setOpen((o) => (o === i ? null : i))}>
              <span>{hl(f[0])}</span>
              <i aria-hidden="true">+</i>
            </button>
            <p>{hl(f[1])}</p>
          </div>
        ))}
        {words.length > 0 && !hits.length && <p className={p.small}>{es(c, "Nothing on that yet. Message us below.", "Nada sobre eso aún. Escríbenos.")}</p>}
        <div className={p.fqsAsk}>
          <span>
            <b>{es(c, "Still stuck?", "¿Sigues con dudas?")}</b> {es(c, "We reply in about 10 minutes.", "Respondemos en unos 10 minutos.")}
          </span>
          <button type="button" onClick={(e) => c.go("contact", e)}>
            {es(c, "Message us", "Escríbenos")}
          </button>
        </div>
      </div>
    </section>
  );
}

function LoyaltyCard({ c }: { c: Ctx }) {
  const [n, setN] = useState(5);
  const [last, setLast] = useState(-1);
  const done = n >= 8;
  return (
    <section data-sec="features" data-part="loyalty" className={p.loy}>
      <div className={p.loyCopy}>
        <p className={p.secKick}>{es(c, "Come back soon", "Vuelve pronto")}</p>
        <h2 className={p.mfTitle}>{es(c, "Your eighth visit is on us.", "Tu octava visita, invitamos.")}</h2>
        <p className={p.lede}>{es(c, "No paper card to lose: it lives on your phone.", "Sin tarjeta de papel: vive en tu móvil.")}</p>
        <button
          type="button"
          className={p.cta}
          onClick={() => {
            if (done) {
              setN(0);
              setLast(-1);
            } else {
              setLast(n);
              setN(n + 1);
            }
          }}
        >
          {done ? es(c, "Start a new card", "Nueva tarjeta") : es(c, "Add a visit (demo)", "Añadir visita (demo)")}
        </button>
      </div>
      <div className={cx(p.loyCard, done && p.loyFlip)}>
        <div className={p.loyFront}>
          <b>{c.name}</b>
          <span className={p.loyGrid}>
            {Array.from({ length: 8 }, (_, i) => (
              <i key={i} className={cx(i < n && p.on, i === last && p.loyThud)}>
                {i < n ? "★" : i === 7 ? es(c, "Free", "Gratis") : ""}
              </i>
            ))}
          </span>
          <small>{done ? es(c, "Card full!", "¡Completa!") : es(c, `${8 - n} more to go`, `Faltan ${8 - n}`)}</small>
        </div>
        <div className={p.loyBack}>
          <small>{es(c, "Reward", "Premio")}</small>
          <b>{c.trade.services[0][0]}</b>
          <span>{es(c, "On us. Show this at the counter.", "Invitamos. Enséñalo en el mostrador.")}</span>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Book bar and command menu navs ---------------- */

/** Book bar: a normal bar, plus a slim bar that rises from the bottom once the hero's button is out of sight. */
function BookBarNav({ c, page, setLang }: { c: Ctx; page: PageId; setLang: (l: "en" | "es") => void }) {
  const [up, setUp] = useState(false);
  const [shut, setShut] = useState(false);
  useEffect(() => {
    const sc = c.scroller.current;
    if (!sc) return;
    const on = () => setUp(sc.scrollTop > 420);
    on();
    sc.addEventListener("scroll", on, { passive: true });
    return () => sc.removeEventListener("scroll", on);
  }, [c.scroller]);
  const sv = c.trade.services[0];
  return (
    <>
      <nav className={cx(p.bar, p.barSolid)}>
        <Logo c={c} />
        {!c.phone && <Links c={c} page={page} />}
        <span className={p.barRight}>
          <LangSwitch c={c} setLang={setLang} />
          <button type="button" className={p.cta} onClick={(e) => c.go("contact", e)}>
            {c.trade.cta}
          </button>
        </span>
      </nav>
      <div className={cx(p.bkBar, up && !shut && p.on)} aria-hidden={!up || shut}>
        <span>
          <b>{sv[0]}</b>
          <small>
            {sv[2]} · {es(c, "next free: tomorrow 10:00", "próximo hueco: mañana 10:00")}
          </small>
        </span>
        <button type="button" className={p.cta} tabIndex={up && !shut ? 0 : -1} onClick={(e) => c.go("contact", e)}>
          {c.trade.cta}
        </button>
        <button type="button" className={p.bkClose} aria-label="Close" tabIndex={up && !shut ? 0 : -1} onClick={() => setShut(true)}>
          ×
        </button>
      </div>
    </>
  );
}

/** Command menu: one search box that jumps to pages, actions and short answers. */
function CommandNav({ c, page, setLang }: { c: Ctx; page: PageId; setLang: (l: "en" | "es") => void }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [hi, setHi] = useState(0);
  const [note, setNote] = useState("");
  const input = useRef<HTMLInputElement>(null);
  type Item = { group: string; label: string; run: (e?: React.MouseEvent) => void };
  const all: Item[] = [
    { group: es(c, "Do", "Hacer"), label: c.trade.cta, run: (e) => c.go("contact", e) },
    { group: es(c, "Do", "Hacer"), label: es(c, "Call us", "Llámanos"), run: () => setNote("981 000 123") },
    { group: es(c, "Do", "Hacer"), label: es(c, "Get directions", "Cómo llegar"), run: () => setNote(es(c, "Opening the map…", "Abriendo el mapa…")) },
    ...c.pages.map((id) => ({ group: es(c, "Pages", "Páginas"), label: c.label(id), run: (e?: React.MouseEvent) => c.go(id, e) })),
    ...FAQS.default.slice(0, 4).map((f) => ({ group: es(c, "Answers", "Respuestas"), label: f[0], run: () => setNote(f[1]) })),
  ];
  const words = q.toLowerCase().trim();
  const list = words ? all.filter((x) => x.label.toLowerCase().includes(words) || x.group.toLowerCase().includes(words)) : all;
  const pick = (x: Item | undefined, e?: React.MouseEvent) => {
    if (!x) return;
    setOpen(false);
    setQ("");
    setNote("");
    x.run(e);
  };
  return (
    <>
      <nav className={cx(p.bar, p.barSolid)}>
        <Logo c={c} />
        <button
          type="button"
          className={p.cmdOpen}
          onClick={() => {
            setOpen(true);
            setHi(0);
            window.setTimeout(() => input.current?.focus(), 0);
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4 4" />
          </svg>
          {es(c, "Search or jump to…", "Busca o salta a…")}
          <kbd>⌘K</kbd>
        </button>
        <span className={p.barRight}>
          {!c.phone && <Links c={c} page={page} />}
          <LangSwitch c={c} setLang={setLang} />
        </span>
      </nav>
      {open && (
        <div className={p.cmdShade} onClick={() => setOpen(false)}>
          <div className={p.cmdBox} role="dialog" aria-label="Search" onClick={(e) => e.stopPropagation()}>
            <input
              ref={input}
              value={q}
              placeholder={es(c, "Type a page, book, or a question…", "Escribe una página, reservar o una pregunta…")}
              onChange={(e) => {
                setQ(e.target.value);
                setHi(0);
                setNote("");
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setHi((h) => Math.min(list.length - 1, h + 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setHi((h) => Math.max(0, h - 1));
                } else if (e.key === "Enter") pick(list[hi]);
                else if (e.key === "Escape") setOpen(false);
              }}
            />
            <div className={p.cmdList}>
              {list.map((x, i) => (
                <button key={x.group + x.label} type="button" className={cx(i === hi && p.on)} onMouseEnter={() => setHi(i)} onClick={(e) => pick(x, e)}>
                  <small>{x.group}</small>
                  {x.label}
                  <i aria-hidden="true">↵</i>
                </button>
              ))}
              {!list.length && <p className={p.small}>{es(c, "Nothing found. Try book or price.", "Nada. Prueba reservar o precio.")}</p>}
            </div>
            <p className={p.cmdFoot}>↑ ↓ {es(c, "to move", "para moverte")} · ↵ {es(c, "to open", "para abrir")} · esc</p>
          </div>
        </div>
      )}
      {note && (
        <p className={p.cmdNote} role="status" onClick={() => setNote("")}>
          {note}
        </p>
      )}
    </>
  );
}

/* ---------------- Tonight and film strip heroes ---------------- */

const TONIGHT = ["19:30", "20:00", "20:30", "21:00", "21:30", "22:15"];

function TonightHero({ c }: { c: Ctx }) {
  const [size, setSize] = useState(2);
  const [slot, setSlot] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const full = (t: string, n: number) => t === "21:00" || (t === "20:00" && n > 2) || (t === "22:15" && n > 3);
  return (
    <section data-sec="hero" data-part="hero" className={cx(p.hero, p.tnHero)}>
      <span className={p.tnPic}>
        <Pic photos={c.media.photos} i={0} label={c.trade.services[0][0]} />
      </span>
      <span className={p.tnShade} aria-hidden="true" />
      <div className={p.tnCopy}>
        <p className={p.kick}>{c.trade.kick}</p>
        <Headline c={c} />
        {c.b.rating.on && <Rating c={c} />}
      </div>
      <div className={p.tnBook}>
        <small>{es(c, "How many of you?", "¿Cuántas personas?")}</small>
        <span className={p.tnSizes}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              className={cx(size === n && p.on)}
              onClick={() => {
                setSize(n);
                setDone(false);
                if (slot && full(slot, n)) setSlot(null);
              }}
            >
              {n === 5 ? "5+" : n}
            </button>
          ))}
        </span>
        <small>{es(c, "Free today", "Libre hoy")}</small>
        <span className={p.tnSlots}>
          {TONIGHT.map((t) => (
            <button
              key={t}
              type="button"
              disabled={full(t, size)}
              className={cx(slot === t && p.on)}
              onClick={() => {
                setSlot(t);
                setDone(false);
              }}
            >
              {t}
            </button>
          ))}
        </span>
        <button type="button" className={cx(p.cta, done && p.ahDone)} disabled={!slot} onClick={() => setDone(true)}>
          {done ? es(c, `✓ ${size} at ${slot}. See you!`, `✓ ${size} a las ${slot}. ¡Hasta luego!`) : slot ? es(c, `Book for ${size} at ${slot}`, `Reservar ${size} a las ${slot}`) : es(c, "Pick a time", "Elige una hora")}
        </button>
      </div>
    </section>
  );
}

function StripHero({ c }: { c: Ctx }) {
  const n = Math.max(5, c.media.photos.length || 6);
  const track = useRef<HTMLDivElement>(null);
  const pos = useRef(0);
  const vel = useRef(0);
  const drag = useRef<{ x: number; p: number; t: number } | null>(null);
  const raf = useRef(0);
  const [mid, setMid] = useState(0);
  const place = useCallback(() => {
    const tr = track.current;
    if (!tr) return;
    const pp = Math.max(-0.4, Math.min(n - 0.6, pos.current));
    tr.style.setProperty("--pos", pp.toFixed(4));
    Array.from(tr.children).forEach((el, i) => (el as HTMLElement).style.setProperty("--d", Math.min(1, Math.abs(i - pp)).toFixed(3)));
    const k = Math.round(Math.max(0, Math.min(n - 1, pp)));
    setMid((x) => (x === k ? x : k));
  }, [n]);
  useEffect(() => {
    place();
    return () => cancelAnimationFrame(raf.current);
  }, [place]);
  const coast = () => {
    cancelAnimationFrame(raf.current);
    const step = () => {
      if (drag.current) return;
      const target = Math.round(Math.max(0, Math.min(n - 1, pos.current + vel.current * 8)));
      vel.current *= 0.85;
      pos.current += (target - pos.current) * 0.12;
      place();
      if (Math.abs(target - pos.current) > 0.002) raf.current = requestAnimationFrame(step);
      else {
        pos.current = target;
        place();
      }
    };
    raf.current = requestAnimationFrame(step);
  };
  const width = () => (track.current?.parentElement?.getBoundingClientRect().width ?? 1000) * 0.34;
  const sv = c.trade.services;
  return (
    <section
      data-sec="hero"
      data-part="hero"
      className={cx(p.hero, p.fsHero)}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("button")) return;
        cancelAnimationFrame(raf.current);
        drag.current = { x: e.clientX, p: pos.current, t: e.timeStamp };
        vel.current = 0;
        e.currentTarget.setPointerCapture?.(e.pointerId);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const np = d.p - (e.clientX - d.x) / width();
        vel.current = ((np - pos.current) / Math.max(1, e.timeStamp - d.t)) * 16;
        d.t = e.timeStamp;
        pos.current = np;
        place();
      }}
      onPointerUp={() => {
        if (!drag.current) return;
        drag.current = null;
        coast();
      }}
    >
      <div ref={track} className={p.fsTrack}>
        {Array.from({ length: n }, (_, i) => (
          <figure key={i} className={p.fsShot} style={{ ["--i" as string]: i }}>
            <Pic photos={c.media.photos} i={i} label={sv[i % sv.length][0]} />
          </figure>
        ))}
      </div>
      <p key={mid} className={p.fsCap}>
        <small>
          {String(mid + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
        </small>
        <b>{sv[mid % sv.length][0]}</b>
      </p>
      <div className={p.fsFoot}>
        <Headline c={c} />
        <button type="button" className={p.cta} onClick={(e) => c.go("contact", e)}>
          {c.trade.cta}
        </button>
        <span className={p.small}>← {es(c, "Drag the photos", "Arrastra las fotos")} →</span>
      </div>
    </section>
  );
}

/* ---------------- Pricing plans and project gallery ---------------- */

function Plans({ c }: { c: Ctx }) {
  const [yearly, setYearly] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const sv = c.trade.services.slice(0, 3);
  const base = sv.map((s, i) => priceOf(s[2]) || [30, 55, 90][i]);
  return (
    <section data-sec="features" data-part="pricing" className={p.plz}>
      <p className={p.secKick}>{es(c, "Prices", "Precios")}</p>
      <h2 className={p.mfTitle}>{es(c, "Simple prices. No joining fee.", "Precios claros. Sin matrícula.")}</h2>
      <div className={p.plzSwitch} role="group">
        <span className={cx(p.plzPill, yearly && p.on)} aria-hidden="true" />
        <button type="button" aria-pressed={!yearly} onClick={() => setYearly(false)}>
          {es(c, "Monthly", "Mensual")}
        </button>
        <button type="button" aria-pressed={yearly} onClick={() => setYearly(true)}>
          {es(c, "Yearly · 2 months free", "Anual · 2 meses gratis")}
        </button>
      </div>
      <div className={p.plzGrid}>
        {sv.map((s, i) => (
          <div key={s[0]} className={cx(p.plzCard, i === 1 && p.plzMid)}>
            {i === 1 && <em>{es(c, "Most people pick this", "La más elegida")}</em>}
            <b>{s[0]}</b>
            <span key={String(yearly)} className={p.plzPrice}>
              €{yearly ? base[i] * 10 : base[i]}
              <small>{yearly ? es(c, "/year", "/año") : es(c, "/month", "/mes")}</small>
            </span>
            <small>{yearly ? es(c, `You save €${base[i] * 2}`, `Ahorras ${base[i] * 2} €`) : s[1]}</small>
            <button type="button" className={i === 1 ? p.cta : cx(p.btn, p.btnGhost)} onClick={() => setPicked(i)}>
              {picked === i ? es(c, "✓ Picked", "✓ Elegido") : es(c, "Choose", "Elegir")}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

function Projects({ c }: { c: Ctx }) {
  const sv = c.trade.services.slice(0, 3);
  const [f, setF] = useState(-1);
  const [open, setOpen] = useState<number | null>(null);
  const items = Array.from({ length: 6 }, (_, i) => i);
  const shown = items.filter((i) => f < 0 || i % 3 === f);
  return (
    <section data-sec="features" data-part="projects" className={p.prj}>
      <div className={p.prjHead}>
        <span>
          <p className={p.secKick}>{es(c, "Our work", "Trabajos")}</p>
          <h2 className={p.mfTitle}>{es(c, "Work like yours.", "Trabajos como el tuyo.")}</h2>
        </span>
        <span className={p.prjChips}>
          {[es(c, "All", "Todo"), ...sv.map((s) => s[0])].map((t, k) => (
            <button key={t} type="button" aria-pressed={f === k - 1} onClick={() => setF(k - 1)}>
              {t}
            </button>
          ))}
        </span>
      </div>
      <div className={p.prjGrid}>
        {shown.map((i) => (
          <button key={i} type="button" className={p.prjItem} onClick={() => setOpen(i)}>
            <Pic photos={c.media.photos} i={i} label={sv[i % 3][0]} />
            <span>{sv[i % 3][0]}</span>
          </button>
        ))}
      </div>
      {open !== null && (
        <div className={p.prjBox} onClick={() => setOpen(null)}>
          <div onClick={(e) => e.stopPropagation()}>
            <Pic photos={c.media.photos} i={open} label={sv[open % 3][0]} />
            <span>
              <b>{sv[open % 3][0]}</b>
              <small>{sv[open % 3][1]}</small>
              <button type="button" className={p.cta} onClick={(e) => c.go("contact", e)}>
                {es(c, "Get a price for one like this", "Pide precio para uno así")}
              </button>
              <button type="button" className={cx(p.btn, p.btnGhost)} onClick={() => setOpen(null)}>
                {es(c, "Close", "Cerrar")}
              </button>
            </span>
          </div>
        </div>
      )}
    </section>
  );
}

/* ---------------- Contact pages ---------------- */

function ContactPage({ c }: { c: Ctx }) {
  const kind = c.b.contact;
  const sv = c.trade.services;
  const [step, setStep] = useState(0);
  const [ans, setAns] = useState<string[]>([]);
  const [val, setVal] = useState("");
  const [reason, setReason] = useState<number | null>(null);
  const [sent, setSent] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("walk");
  const [gaps, setGaps] = useState(["", "", "", ""]);
  useEffect(() => {
    const id = window.setTimeout(() => setNow(new Date()), 0);
    return () => window.clearTimeout(id);
  }, []);
  const email = `hello@${slug(c.name)}.com`;
  const ways = (
    <p className={p.cpWays}>
      <span>{email}</span>
      <span>{c.trade.hours[0].join(", ")}</span>
    </p>
  );

  if (kind === "chat") {
    const asks = [
      es(c, `Hi! Thanks for getting in touch with ${c.name}. What's your name?`, `¡Hola! Gracias por escribir a ${c.name}. ¿Cómo te llamas?`),
      es(c, `Nice to meet you, ${ans[0] ?? ""}. What can we help with?`, `Encantados, ${ans[0] ?? ""}. ¿En qué te ayudamos?`),
      es(c, "Lovely. Where should we reply?", "Genial. ¿Dónde te respondemos?"),
    ];
    const answer = (v: string) => {
      if (!v.trim()) return;
      if (step === 2 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())) return;
      setAns((a) => [...a, v.trim()]);
      setVal("");
      setStep((s) => s + 1);
    };
    return (
      <section className={cx(p.page, p.cpChat)}>
        <div className={p.cpChatSide}>
          <p className={p.secKick}>{c.label("contact")}</p>
          <h1 className={p.h1}>{es(c, "Let's talk.", "Hablemos.")}</h1>
          <p className={p.cpLive}>
            <i aria-hidden="true" /> {es(c, "We usually reply within an hour.", "Solemos responder en una hora.")}
          </p>
          {ways}
        </div>
        <div className={p.cpChatBox}>
          {asks.slice(0, Math.min(step + 1, 3)).map((a, i) => (
            <div key={i} className={p.cpPair}>
              <p className={p.cpThem}>{a}</p>
              {ans[i] && <p className={p.cpMe}>{ans[i]}</p>}
            </div>
          ))}
          {step >= 3 ? (
            <p className={p.cpThem}>{es(c, `Perfect, ${ans[0]}. We'll email ${ans[2]} today. ✓`, `Perfecto, ${ans[0]}. Te escribimos a ${ans[2]} hoy. ✓`)}</p>
          ) : step === 1 ? (
            <span className={p.cpChips}>
              {sv.slice(0, 3).map((s) => (
                <button key={s[0]} type="button" onClick={() => answer(s[0])}>
                  {s[0]}
                </button>
              ))}
              <button type="button" onClick={() => answer(es(c, "Just a question", "Solo una pregunta"))}>
                {es(c, "Just a question", "Solo una pregunta")}
              </button>
            </span>
          ) : (
            <form
              className={p.cpSend}
              onSubmit={(e) => {
                e.preventDefault();
                answer(val);
              }}
            >
              <input value={val} type={step === 2 ? "email" : "text"} placeholder={step === 2 ? "you@email.com" : es(c, "Your name", "Tu nombre")} onChange={(e) => setVal(e.target.value)} />
              <button type="submit" aria-label="Send">
                ↑
              </button>
            </form>
          )}
        </div>
      </section>
    );
  }

  if (kind === "reasons") {
    const R = [
      [c.trade.cta, es(c, "We confirm within the hour", "Confirmamos en una hora")],
      [es(c, "Ask for a price", "Pedir precio"), es(c, "Prices back the same day", "Precio el mismo día")],
      [es(c, "A question", "Una pregunta"), es(c, "Answered the same day", "Respondemos el mismo día")],
      [es(c, "Something's wrong", "Algo va mal"), es(c, "We call within 2 hours", "Te llamamos en 2 horas")],
    ];
    return (
      <section className={cx(p.page, p.cpReasons)}>
        <p className={p.secKick}>{c.label("contact")}</p>
        <h1 className={p.h1}>{reason === null ? es(c, "What can we help with?", "¿En qué te ayudamos?") : R[reason][0]}</h1>
        {reason === null ? (
          <div className={p.cpTiles}>
            {R.map(([l, tm], i) => (
              <button key={l} type="button" style={{ ["--i" as string]: i }} onClick={() => setReason(i)}>
                <b>{l}</b>
                <small>{tm}</small>
              </button>
            ))}
          </div>
        ) : sent ? (
          <p className={p.cpDone}>✓ {es(c, "Got it.", "Recibido.")} {R[reason][1]}.</p>
        ) : (
          <form
            className={p.cpForm}
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
          >
            <p className={p.cpTime}>⏱ {R[reason][1]}</p>
            <input placeholder={es(c, "Your name", "Tu nombre")} />
            <input placeholder={es(c, "Phone or email", "Teléfono o email")} />
            <textarea placeholder={es(c, "A few words", "Unas palabras")} rows={3} />
            <span>
              <button type="button" className={p.btnGhost} onClick={() => setReason(null)}>
                ← {es(c, "Something else", "Otra cosa")}
              </button>
              <button type="submit" className={p.cta}>
                {es(c, "Send", "Enviar")}
              </button>
            </span>
          </form>
        )}
        {ways}
      </section>
    );
  }

  if (kind === "call") {
    const days = now ? previewSlots(now) : [];
    const d = days[day];
    return (
      <section className={cx(p.page, p.cpCall)}>
        <div>
          <p className={p.secKick}>{c.label("contact")}</p>
          <h1 className={p.h1}>{es(c, "Book a free 15-minute call.", "Reserva una llamada gratis de 15 minutos.")}</h1>
          <p className={p.lede}>{es(c, "Tell us what you need; we'll say honestly if we can help. No hard sell.", "Cuéntanos qué necesitas y te diremos con sinceridad si podemos ayudarte.")}</p>
          {ways}
        </div>
        {sent && d && slot ? (
          <div className={p.cpTicket}>
            <small>{es(c, "Booked", "Reservado")}</small>
            <b>{d.day}</b>
            <strong>{slot}</strong>
            <span>{es(c, "We'll ring you", "Te llamamos")}</span>
          </div>
        ) : (
          <div className={p.cpCal}>
            <span className={p.cpDays}>
              {days.map((x, i) => (
                <button key={x.day} type="button" className={day === i ? p.on : undefined} onClick={() => {
                  setDay(i);
                  setSlot(null);
                }}>
                  {x.day}
                </button>
              ))}
            </span>
            <span className={p.cpSlots}>
              {d?.times.map((tm) => (
                <button key={tm} type="button" className={slot === tm ? p.on : undefined} onClick={() => setSlot(tm)}>
                  {tm}
                </button>
              ))}
            </span>
            <input placeholder={es(c, "Your name and phone", "Tu nombre y teléfono")} />
            <button type="button" className={p.cta} disabled={!slot} onClick={() => setSent(true)}>
              {slot && d ? `${es(c, "Book", "Reservar")} ${d.day} ${slot}` : es(c, "Pick a time", "Elige una hora")}
            </button>
          </div>
        )}
      </section>
    );
  }

  if (kind === "map") {
    const st = now ? openNow(now) : null;
    return (
      <section className={cx(p.page, p.cpMap)}>
        <div className={p.cpMapBox}>
          <CityMap className={p.fuCity} pins={[{ id: "h", node: "3,1", label: c.name }]} active="h" mode={mode} />
        </div>
        <div className={p.cpMapCard}>
          <p className={p.secKick}>{c.label("contact")}</p>
          <h1 className={p.h1}>{es(c, "Come and see us.", "Ven a vernos.")}</h1>
          <p className={cx(p.fuStatus, st?.open ? p.statusOpen : p.statusShut)}>
            <i aria-hidden="true" />
            {st ? st.text : "…"}
          </p>
          <div className={p.fuModes}>
            {(["walk", "bike", "car"] as Mode[]).map((x) => (
              <button key={x} type="button" className={mode === x ? p.on : undefined} onClick={() => setMode(x)}>
                {x === "walk" ? es(c, "Walk", "A pie") : x === "bike" ? es(c, "Bike", "Bici") : es(c, "Drive", "Coche")} <b>{minutesTo("7,6", "3,1", x)} min</b>
              </button>
            ))}
          </div>
          <ul className={p.fuHours}>
            {c.trade.hours.map(([dd, hh]) => (
              <li key={dd}>
                <span>{dd}</span>
                <span>{hh}</span>
              </li>
            ))}
          </ul>
          <span className={p.cpBig}>
            <button type="button" className={p.cta}>
              {es(c, "Call", "Llamar")}
            </button>
            <button type="button" className={p.cpWa}>
              WhatsApp
            </button>
            <button type="button" className={p.btnGhost}>
              Email
            </button>
          </span>
        </div>
      </section>
    );
  }

  if (kind === "whatsapp") {
    const topics: [string, string][] = [
      [c.trade.cta, es(c, `Hi! I'd like to ${c.trade.cta.toLowerCase()}. When's free?`, `¡Hola! Quería ${c.trade.cta.toLowerCase()}. ¿Cuándo hay hueco?`)],
      [es(c, "Prices", "Precios"), es(c, `Hi! How much is ${sv[0][0].toLowerCase()}?`, `¡Hola! ¿Cuánto cuesta ${sv[0][0].toLowerCase()}?`)],
      [es(c, "Something else", "Otra cosa"), es(c, "Hi! I have a question about…", "¡Hola! Tengo una pregunta sobre…")],
    ];
    const t = topics[reason ?? 0];
    return (
      <section className={cx(p.page, p.cpWaPage)}>
        <div className={p.cpWaSide}>
          <Pic photos={c.media.photos} i={1} label={c.name} />
          <div>
            <p className={p.secKick}>{c.label("contact")}</p>
            <h1 className={p.h1}>{es(c, "Message us. We're quick.", "Escríbenos. Somos rápidos.")}</h1>
            <p>{es(c, "Usually within 10 minutes while we're open.", "Normalmente en 10 minutos mientras estamos abiertos.")}</p>
          </div>
        </div>
        <div className={p.cpWaMain}>
          <small>{es(c, "What's it about?", "¿De qué se trata?")}</small>
          <span className={p.cpWaTopics}>
            {topics.map(([l], i) => (
              <button
                key={l}
                type="button"
                aria-pressed={(reason ?? 0) === i}
                onClick={() => {
                  setReason(i);
                  setSent(false);
                }}
              >
                {l}
              </button>
            ))}
          </span>
          <div className={p.cpWaPhone}>
            <header>
              <i>{c.name.slice(0, 1)}</i>
              <span>
                <b>{c.name}</b>
                <small>{es(c, "usually replies in minutes", "suele responder en minutos")}</small>
              </span>
            </header>
            <div className={p.cpWaChat}>
              {sent && <p className={p.cpWaMe}>{t[1]}</p>}
              {sent && <p className={p.cpWaThem}>{es(c, "Hi! Yes, of course. Let me check for you 🙂", "¡Hola! Claro, te lo miro ahora 🙂")}</p>}
            </div>
            <div className={p.cpWaCompose}>
              <span key={reason ?? 0}>{sent ? es(c, "Message", "Mensaje") : t[1]}</span>
              <button type="button" aria-label="Send" onClick={() => setSent(true)}>
                ➤
              </button>
            </div>
          </div>
          {ways}
        </div>
      </section>
    );
  }

  if (kind === "sentence") return <SentenceB c={c} />;

  if (kind === "question") {
    const words = val.toLowerCase();
    const hints = sv.filter((s) => s[0].toLowerCase().split(/\s+/).some((w) => w.length > 3 && words.includes(w.slice(0, 4))));
    const ready = val.trim().length > 8;
    return (
      <section className={cx(p.page, p.cpBq)}>
        <span className={p.cpBqPic}>
          <Pic photos={c.media.photos} i={2} label={c.name} />
        </span>
        <span className={p.cpBqShade} aria-hidden="true" />
        <form
          className={p.cpBqForm}
          onSubmit={(e) => {
            e.preventDefault();
            if (ready && /@/.test(gaps[3])) setSent(true);
          }}
        >
          <p className={p.secKick}>{c.label("contact")}</p>
          {sent ? (
            <p className={p.cpBqDone}>
              <b>{es(c, "Lovely. Leave it with us.", "Perfecto. Déjalo en nuestras manos.")}</b>
              {es(c, `We'll write to ${gaps[3]} by tomorrow morning.`, `Te escribimos a ${gaps[3]} mañana por la mañana.`)}
            </p>
          ) : (
            <>
              <label>
                <span>{es(c, "What are you hoping for?", "¿Qué necesitas?")}</span>
                <textarea rows={2} value={val} placeholder={es(c, `For example: ${sv[0][0].toLowerCase()} next week`, `Por ejemplo: ${sv[0][0].toLowerCase()} la semana que viene`)} onChange={(e) => setVal(e.target.value)} />
              </label>
              <span className={p.cpBqHints}>
                {hints.map((s) => (
                  <i key={s[0]}>
                    ✦ {es(c, "Sounds like", "Parece")}: {s[0]} · {s[2]}
                  </i>
                ))}
              </span>
              <span className={cx(p.cpBqNext, ready && p.on)}>
                <input value={gaps[3]} type="email" placeholder={es(c, "Your email, for the reply", "Tu email, para responderte")} aria-label="Email" onChange={(e) => setGaps((g) => g.map((x, k) => (k === 3 ? e.target.value : x)))} />
                <button type="submit" className={p.cta}>
                  {es(c, "Send", "Enviar")}
                </button>
              </span>
            </>
          )}
        </form>
      </section>
    );
  }

  if (kind === "letter") {
    const put = (i: number, v: string) => setGaps((g) => g.map((x, k) => (k === i ? v : x)));
    const gap = (i: number, ph: string, w: number) => (
      <input value={gaps[i]} placeholder={ph} style={{ width: `${Math.max(w, gaps[i].length + 1)}ch` }} onChange={(e) => put(i, e.target.value)} />
    );
    return (
      <section className={cx(p.page, p.cpLetter, sent && p.cpSent)}>
        <div>
          <p className={p.secKick}>{c.label("contact")}</p>
          <h1 className={p.h1}>{es(c, "Write to us.", "Escríbenos.")}</h1>
          <p className={p.lede}>{es(c, "We read every letter and usually reply the same day.", "Leemos cada carta y solemos responder el mismo día.")}</p>
          {ways}
        </div>
        {sent ? (
          <p className={p.cpDone}>✓ {es(c, `Posted. We'll write back to ${gaps[3]} soon.`, `Enviada. Te responderemos a ${gaps[3]} pronto.`)}</p>
        ) : (
          <form
            className={p.cpPaper}
            onSubmit={(e) => {
              e.preventDefault();
              if (gaps[0] && /@/.test(gaps[3])) setSent(true);
            }}
          >
            <p>{es(c, `Dear ${c.name},`, `Hola, ${c.name}:`)}</p>
            <p>
              {es(c, "My name is", "Me llamo")} {gap(0, es(c, "your name", "tu nombre"), 8)} {es(c, "and I'd like", "y me gustaría")} {gap(1, sv[0][0].toLowerCase(), 12)}{" "}
              {es(c, "around", "hacia")} {gap(2, es(c, "when", "cuándo"), 8)}.
            </p>
            <p>
              {es(c, "You can write back to me at", "Podéis responderme a")} {gap(3, es(c, "your email", "tu email"), 14)}.
            </p>
            <p className={p.cpSign}>{gaps[0] || "…"}</p>
            <button type="submit" className={p.cta}>
              {es(c, "Send the letter", "Enviar la carta")}
            </button>
          </form>
        )}
      </section>
    );
  }
  return null;
}

/* ---------------- Wordmark and call-back navs ---------------- */

/** Wordmark nav: the name set like a masthead, shrinking into the bar as the page scrolls. */
function WordmarkNav({ c, page, setLang }: { c: Ctx; page: PageId; setLang: (l: "en" | "es") => void }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const sc = c.scroller.current;
    const el = ref.current;
    if (!sc || !el) return;
    const on = () => el.style.setProperty("--k", Math.min(1, sc.scrollTop / 220).toFixed(3));
    on();
    sc.addEventListener("scroll", on, { passive: true });
    return () => sc.removeEventListener("scroll", on);
  }, [c.scroller]);
  const size = Math.round(Math.min(c.phone ? 92 : 230, (c.phone ? 350 : 1180) / Math.max(4, c.name.length * 0.52)));
  return (
    <nav ref={ref} className={cx(p.wmkBar)} style={{ ["--k" as string]: 0, ["--fs" as string]: `${size}px`, ["--fsn" as string]: size }}>
      <button type="button" className={p.wmkName} onClick={(e) => c.go("home", e)}>
        {c.name}
      </button>
      <span className={p.wmkRight}>
        {!c.phone && <Links c={c} page={page} />}
        <LangSwitch c={c} setLang={setLang} />
        <button type="button" className={cx(p.cta, p.wmkCta)} onClick={(e) => c.go("contact", e)}>
          {c.trade.cta}
        </button>
      </span>
    </nav>
  );
}

/** Call-back nav: one line in the bar for a number, now or later, then a countdown. */
function CallbackNav({ c, page, setLang }: { c: Ctx; page: PageId; setLang: (l: "en" | "es") => void }) {
  const [open, setOpen] = useState(false);
  const [num, setNum] = useState("");
  const [later, setLater] = useState(false);
  const [sent, setSent] = useState(false);
  const [left, setLeft] = useState(45);
  const [bad, setBad] = useState(false);
  useEffect(() => {
    if (!sent || later) return;
    const id = window.setInterval(() => setLeft((x) => Math.max(0, x - 1)), 1000);
    return () => window.clearInterval(id);
  }, [sent, later]);
  const C = 2 * Math.PI * 15;
  return (
    <nav className={cx(p.bar, p.barSolid, p.cbkBar)}>
      <Logo c={c} />
      {!c.phone && !open && <Links c={c} page={page} />}
      <span className={p.barRight}>
        {!open && <LangSwitch c={c} setLang={setLang} />}
        {!open && (
          <button type="button" className={cx(p.cta, p.cbkBtn)} onClick={() => setOpen(true)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.6 3.6a1 1 0 0 1-.25 1z" />
            </svg>
            {es(c, "Call me back", "Llámame")}
          </button>
        )}
        {open && !sent && (
          <form
            className={cx(p.cbkForm, bad && p.cbkBad)}
            onSubmit={(e) => {
              e.preventDefault();
              if (num.replace(/\D/g, "").length < 9) {
                setBad(false);
                window.setTimeout(() => setBad(true), 0);
                return;
              }
              setSent(true);
            }}
          >
            <input inputMode="tel" value={num} placeholder={es(c, "Your number", "Tu número")} aria-label="Phone" onChange={(e) => setNum(e.target.value)} />
            <span className={p.cbkWhen}>
              <button type="button" className={!later ? p.on : undefined} onClick={() => setLater(false)}>
                {es(c, "Now", "Ahora")}
              </button>
              <button type="button" className={later ? p.on : undefined} onClick={() => setLater(true)}>
                {es(c, "Tomorrow 9:00", "Mañana 9:00")}
              </button>
            </span>
            <button type="submit" className={p.cta}>
              {es(c, "Ring me", "Llamadme")}
            </button>
            <button type="button" className={p.cbkX} aria-label="Close" onClick={() => setOpen(false)}>
              ×
            </button>
          </form>
        )}
        {sent && (
          <span className={p.cbkDone} role="status">
            {!later && (
              <svg viewBox="0 0 36 36" aria-hidden="true">
                <circle cx="18" cy="18" r="15" className={p.cbkTrack} />
                <circle cx="18" cy="18" r="15" className={p.cbkRing} style={{ strokeDasharray: C, strokeDashoffset: C * (1 - left / 45) }} />
              </svg>
            )}
            <b>{later ? es(c, "✓ We'll ring tomorrow at 9:00", "✓ Te llamamos mañana a las 9:00") : `${es(c, "Ringing you in", "Te llamamos en")} ${left}s`}</b>
          </span>
        )}
      </span>
    </nav>
  );
}

/* ---------------- Heroes for three kinds of business ---------------- */

/** Arch and ticker: your place in an arch, a photo floating in front, services ticking past. */
function ArchHero({ c }: { c: Ctx }) {
  const ref = useRef<HTMLElement>(null);
  const [done, setDone] = useState(false);
  const sv = c.trade.services;
  return (
    <section
      ref={ref}
      data-sec="hero"
      data-part="hero"
      className={cx(p.hero, p.ahHero)}
      onPointerMove={(e) => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        el.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      }}
    >
      <div className={p.ahCopy}>
        <p className={p.kick}>{c.trade.kick}</p>
        <Headline c={c} />
        <p className={p.lede}>{c.trade.lede}</p>
        <span className={p.ctas}>
          <button type="button" className={cx(p.btn, done && p.ahDone)} onClick={() => setDone(true)}>
            {done ? es(c, "✓ We'll be in touch today", "✓ Te escribimos hoy") : c.trade.cta}
          </button>
          <button type="button" className={p.btnGhost} onClick={(e) => c.go(c.pages.includes("services") ? "services" : "contact", e)}>
            {c.trade.cta2}
          </button>
        </span>
        {c.b.rating.on && <Rating c={c} />}
      </div>
      <div className={p.ahArt}>
        <span className={p.ahArch}>
          <Pic photos={c.media.photos} i={0} label={sv[0][0]} />
        </span>
        <span className={p.ahBubble}>
          <Pic photos={c.media.photos} i={1} label={sv[1][0]} />
        </span>
        <svg className={p.ahStamp} viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <path id="ah-ring" d="M50 50 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0" />
          </defs>
          <circle cx="50" cy="50" r="48" />
          <text>
            <textPath href="#ah-ring">{`${c.name} · ${c.trade.hours[0][0]} · `}</textPath>
          </text>
          <text x="50" y="57" textAnchor="middle" className={p.ahStampBig}>
            {c.trade.hours[0][1].split(/[ –-]/)[0]}
          </text>
        </svg>
      </div>
      <div className={p.ahTicker} aria-hidden="true">
        <div>
          {[...sv, ...sv, ...sv].map((s, i) => (
            <span key={i}>
              <i />
              {s[0]} <em>{s[2]}</em>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Wipe to reveal: misted glass over the photo; visitors wipe it clear. A price sits beside it. */
function WipeHero({ c }: { c: Ctx }) {
  const cvRef = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [svc, setSvc] = useState(0);
  const [clean, setClean] = useState(0);
  const timer = useRef(0);
  const sv = c.trade.services;
  useEffect(() => {
    const cv = cvRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    cv.width = 1200;
    cv.height = 700;
    const g = ctx.createLinearGradient(0, 0, 1200, 700);
    g.addColorStop(0, "rgba(235,238,240,0.9)");
    g.addColorStop(1, "rgba(205,212,218,0.9)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1200, 700);
    let seed = 11;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 160; i++) {
      const x = rnd() * 1200;
      const y = rnd() * 700;
      const r = 2 + rnd() * 9;
      ctx.fillStyle = `rgba(255,255,255,${0.25 + rnd() * 0.4})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, []);
  const wipe = (e: React.PointerEvent) => {
    const cv = cvRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const r = cv.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * cv.width;
    const y = ((e.clientY - r.top) / r.height) * cv.height;
    const a = last.current ?? { x, y };
    last.current = { x, y };
    ctx.globalCompositeOperation = "destination-out";
    ctx.strokeStyle = "#000";
    ctx.lineCap = "round";
    ctx.lineWidth = 70;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(x, y);
    ctx.stroke();
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
      let n = 0;
      let k = 0;
      for (let i = 3; i < d.length; i += 4 * 89) {
        n++;
        if (d[i] < 40) k++;
      }
      setClean(Math.round((k / n) * 100));
    }, 90);
  };
  return (
    <section data-sec="hero" data-part="hero" className={cx(p.hero, p.whHero)}>
      <span className={p.whPhoto}>
        <Pic photos={c.media.photos} i={0} label={sv[0][0]} />
      </span>
      <canvas ref={cvRef} className={p.whGlass} onPointerMove={wipe} onPointerLeave={() => (last.current = null)} />
      <div className={p.whCopy}>
        <p className={p.kick}>{c.trade.kick}</p>
        <Headline c={c} />
        <p className={p.whHint}>
          <i style={{ ["--c" as string]: `${clean}%` }} />
          {clean > 50 ? es(c, "That's the difference we make.", "Esa es la diferencia.") : c.phone ? es(c, "Drag across the glass to clear it", "Desliza para limpiar el cristal") : es(c, "Move over the glass to wipe it clear", "Pasa el ratón para limpiar el cristal")}
        </p>
      </div>
      <aside className={p.whCard}>
        <b>{es(c, "Your price", "Tu precio")}</b>
        <span className={p.whList}>
          {sv.slice(0, 3).map((s, i) => (
            <button key={s[0]} type="button" className={svc === i ? p.on : undefined} onClick={() => setSvc(i)}>
              {s[0]}
            </button>
          ))}
        </span>
        <strong key={svc}>{sv[svc][2]}</strong>
        <small>{sv[svc][1]}</small>
        <button type="button" className={p.cta} onClick={(e) => c.go("contact", e)}>
          {c.trade.cta}
        </button>
        {c.b.rating.on && <Rating c={c} />}
      </aside>
    </section>
  );
}

/** Story slides: photos full screen one after another, a big title each, bars for what's next. */
function StoryHero({ c }: { c: Ctx }) {
  const sv = c.trade.services;
  const n = Math.min(4, sv.length);
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  useEffect(() => {
    if (hold) return;
    const id = window.setTimeout(() => setI((x) => (x + 1) % n), 5000);
    return () => window.clearTimeout(id);
  }, [i, hold, n]);
  return (
    <section data-sec="hero" data-part="hero" className={cx(p.hero, p.shHero, hold && p.shHold)} onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)}>
      {Array.from({ length: n }, (_, k) => (
        <span key={k === i ? `on-${i}` : `off-${k}`} className={cx(p.shPic, k === i && p.on)}>
          <Pic photos={c.media.photos} i={k} label={sv[k][0]} />
        </span>
      ))}
      <span className={p.shShade} aria-hidden="true" />
      <span className={p.shBars} aria-hidden="true">
        {Array.from({ length: n }, (_, k) => (
          <i key={k} className={cx(k < i && p.shPast, k === i && p.shNow)}>
            <b key={k === i ? `b${i}` : k} />
          </i>
        ))}
      </span>
      <div key={i} className={p.shCopy}>
        <p className={p.kick}>
          {c.trade.kick} · {sv[i][2]}
        </p>
        <h1 className={p.shTitle}>
          <span>{sv[i][0]}</span>
        </h1>
        <p className={p.lede}>{sv[i][1]}</p>
        <button type="button" className={p.btn} onClick={(e) => c.go("contact", e)}>
          {c.trade.cta}
        </button>
        {c.b.rating.on && <Rating c={c} />}
      </div>
      {!c.phone && (
        <div className={p.shThumbs}>
          {Array.from({ length: n }, (_, k) => (
            <button key={k} type="button" className={k === i ? p.on : undefined} onClick={() => setI(k)}>
              <Pic photos={c.media.photos} i={k} label="" />
              <span>{sv[k][0]}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

/* ---------------- Menu and timetable ---------------- */

const DISHES: { n: string; es: string; p: string; diet: string[]; al: string[] }[] = [
  { n: "Toast with tomato", es: "Tostada con tomate", p: "4.50", diet: ["V", "VG"], al: ["Gluten"] },
  { n: "Roast vegetable bowl", es: "Bol de verduras asadas", p: "9.50", diet: ["V", "VG", "GF"], al: ["Sesame"] },
  { n: "Eggs on the griddle", es: "Huevos a la plancha", p: "8.00", diet: ["V", "GF"], al: ["Eggs"] },
  { n: "Almond and orange cake", es: "Tarta de almendra y naranja", p: "3.50", diet: ["V", "GF"], al: ["Nuts", "Eggs"] },
  { n: "Croissant", es: "Cruasán", p: "2.80", diet: ["V"], al: ["Gluten", "Milk", "Eggs"] },
  { n: "Tuna empanada", es: "Empanada de atún", p: "5.50", diet: [], al: ["Gluten", "Fish", "Eggs"] },
];

function MenuFilter({ c }: { c: Ctx }) {
  const [diet, setDiet] = useState("");
  const [avoid, setAvoid] = useState<string[]>([]);
  const fits = (d: (typeof DISHES)[number]) => (!diet || d.diet.includes(diet)) && !d.al.some((a) => avoid.includes(a));
  const count = DISHES.filter(fits).length;
  return (
    <section data-sec="features" data-part="menu" className={p.mf}>
      <div className={p.mfSide}>
        <p className={p.secKick}>{es(c, "The menu", "La carta")}</p>
        <h2 className={p.mfTitle}>{es(c, "Find what suits you", "Encuentra lo tuyo")}</h2>
        <span className={p.mfChips}>
          {[["", es(c, "All", "Todo")], ["V", es(c, "Vegetarian", "Vegetariano")], ["VG", es(c, "Vegan", "Vegano")], ["GF", es(c, "Gluten-free", "Sin gluten")]].map(([id, l]) => (
            <button key={id} type="button" className={diet === id ? p.on : undefined} onClick={() => setDiet(id)}>
              {l}
            </button>
          ))}
        </span>
        <small>{es(c, "Leave out", "Sin")}</small>
        <span className={p.mfChips}>
          {["Gluten", "Milk", "Eggs", "Nuts"].map((a) => (
            <button key={a} type="button" className={cx(p.mfAvoid, avoid.includes(a) && p.on)} onClick={() => setAvoid((x) => (x.includes(a) ? x.filter((y) => y !== a) : [...x, a]))}>
              {avoid.includes(a) ? "✕ " : ""}
              {a}
            </button>
          ))}
        </span>
        <p className={p.mfCount}>
          <b key={count}>{count}</b> {es(c, `of ${DISHES.length} dishes suit you`, `de ${DISHES.length} platos son para ti`)}
        </p>
      </div>
      <div className={p.mfList}>
        {DISHES.map((d) => (
          <div key={d.n} className={cx(p.mfRow, !fits(d) && p.mfGone)}>
            <div>
              <span>
                <b>{c.lang === "es" ? d.es : d.n}</b>
                <small>{d.al.join(", ")}</small>
              </span>
              <span className={p.mfTags}>
                {d.diet.map((x) => (
                  <em key={x}>{x}</em>
                ))}
              </span>
              <strong>€{d.p}</strong>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Timetable({ c }: { c: Ctx }) {
  const sv = c.trade.services;
  const days = c.lang === "es" ? ["Lun", "Mar", "Mié"] : ["Mon", "Tue", "Wed"];
  const [day, setDay] = useState(0);
  const [mine, setMine] = useState<string[]>([]);
  const [wait, setWait] = useState<string[]>([]);
  const slots = [
    ["09:00", 10, 6],
    ["12:30", 8, 7],
    ["18:00", 12, 12],
    ["19:30", 10, 4],
  ] as const;
  const rows = slots.map(([time, cap, taken], k) => ({ id: `${day}-${k}`, time, cap, taken: Math.min(cap, taken + ((day + k) % 3) - 1), name: sv[(k + day) % sv.length][0] }));
  return (
    <section data-sec="features" data-part="classes" className={p.ct}>
      <div className={p.ctHead}>
        <div>
          <p className={p.secKick}>{es(c, "Book a place", "Reserva tu plaza")}</p>
          <h2 className={p.mfTitle}>{es(c, "This week", "Esta semana")}</h2>
        </div>
        <span className={p.ctDays}>
          {days.map((d, i) => (
            <button key={d} type="button" className={day === i ? p.on : undefined} onClick={() => setDay(i)}>
              {d}
            </button>
          ))}
        </span>
      </div>
      <div key={day} className={p.ctList}>
        {rows.map((r, i) => {
          const me = mine.includes(r.id);
          const left = r.cap - r.taken - (me ? 1 : 0);
          const full = r.cap - r.taken <= 0;
          return (
            <div key={r.id} className={cx(p.ctRow, me && p.on)} style={{ ["--i" as string]: i }}>
              <b>{r.time}</b>
              <span>{r.name}</span>
              <span className={p.ctSeats} aria-hidden="true">
                {Array.from({ length: r.cap }, (_, k) => (
                  <i key={k} className={cx(k < r.taken && p.ctTaken, me && k === r.taken && p.ctYou)} />
                ))}
              </span>
              <small className={cx(!me && left > 0 && left <= 2 && p.ctLow)}>
                {me ? es(c, "You're in", "Estás dentro") : full ? es(c, "Full", "Completo") : left <= 2 ? es(c, `Only ${left} left`, `Quedan ${left}`) : es(c, `${left} spots left`, `${left} plazas`)}
              </small>
              <button
                type="button"
                className={cx(p.ctBook, me && p.on, full && p.ctWait)}
                onClick={() => (full ? setWait((w) => (w.includes(r.id) ? w : [...w, r.id])) : setMine((x) => (x.includes(r.id) ? x.filter((y) => y !== r.id) : [...x, r.id])))}
              >
                {me ? es(c, "Booked ✓", "Reservado ✓") : full ? (wait.includes(r.id) ? es(c, "On the waitlist", "En lista de espera") : es(c, "Join waitlist", "Lista de espera")) : es(c, "Book", "Reservar")}
              </button>
            </div>
          );
        })}
      </div>
    </section>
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
  if (kind === "wordmark") return <WordmarkNav c={c} page={page} setLang={setLang} />;
  if (kind === "callback") return <CallbackNav c={c} page={page} setLang={setLang} />;
  if (kind === "dock")
    return (
      <>
        <nav className={cx(p.bar, p.barClear)}>
          <Logo c={c} />
          <span className={p.barRight}>
            <LangSwitch c={c} setLang={setLang} />
          </span>
        </nav>
        <DockNav c={c} page={page} />
      </>
    );
  if (kind === "push") return <PushNav c={c} page={page} setLang={setLang} />;
  if (kind === "bookbar") return <BookBarNav c={c} page={page} setLang={setLang} />;
  if (kind === "command") return <CommandNav c={c} page={page} setLang={setLang} />;
  if (kind === "aim") return <AimNavB c={c} page={page} setLang={setLang} />;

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
  if (kind === "archhero") return <ArchHero c={c} />;
  if (kind === "wipehero") return <WipeHero c={c} />;
  if (kind === "storyhero") return <StoryHero c={c} />;
  if (kind === "checkhero") return <CheckHero c={c} />;
  if (kind === "stayhero") return <StayHero c={c} />;
  if (kind === "tonighthero") return <TonightHero c={c} />;
  if (kind === "striphero") return <StripHero c={c} />;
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

/** Corkboard footer: notes pinned to a board, and one you can pin yourself. */
function Corkboard({ c, seen }: { c: Ctx; seen: boolean }) {
  const [mine, setMine] = useState<string[]>([]);
  const [v, setV] = useState("");
  const notes: [string, string][] = [
    [es(c, "Open", "Abierto"), c.trade.hours[0].join(", ")],
    [es(c, "Say hello", "Escríbenos"), `hello@${slug(c.name)}.com`],
    [es(c, "This week", "Esta semana"), c.trade.kick],
  ];
  return (
    <div className={cx(p.ckBoard, seen && p.on)}>
      {notes.map(([a, b], i) => (
        <div key={a} className={p.ckNote} style={{ ["--i" as string]: i }}>
          <i aria-hidden="true" />
          <small>{a}</small>
          <b>{b}</b>
        </div>
      ))}
      {mine.map((m, i) => (
        <div key={i} className={cx(p.ckNote, p.ckMine)} style={{ ["--i" as string]: i + 3 }}>
          <i aria-hidden="true" />
          <small>{es(c, "From you", "Tuya")}</small>
          <b>{m}</b>
        </div>
      ))}
      <form
        className={p.ckForm}
        onSubmit={(e) => {
          e.preventDefault();
          if (!v.trim()) return;
          setMine((x) => [...x, v.trim()].slice(-2));
          setV("");
        }}
      >
        <input value={v} maxLength={60} placeholder={es(c, "Leave us a note…", "Déjanos una nota…")} onChange={(e) => setV(e.target.value)} aria-label="Note" />
        <button type="submit">{es(c, "Pin it", "Clavar")}</button>
      </form>
    </div>
  );
}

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
  const [turned, setTurned] = useState(false);
  const [liked, setLiked] = useState<number[]>([]);
  const lastTap = useRef<Record<number, number>>({});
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
      {kind === "hours" && <HoursDial c={c} seen={seen} />}
      {kind === "marquee" && (
        <div className={p.mqWrap} aria-label={name}>
          <div className={p.mqRow} aria-hidden="true">
            {Array.from({ length: 4 }, (_, i) => (
              <span key={i}>
                {name} <i>✺</i> {c.trade.cta} <i>✺</i>
              </span>
            ))}
          </div>
        </div>
      )}
      {kind === "corkboard" && <Corkboard c={c} seen={seen} />}
      {kind === "finder" && <FinderB c={c} />}
      {kind === "neon" && (
        <div className={cx(p.neWall, seen && p.neOn)}>
          <h2 className={p.neSign} aria-label={name}>
            {Array.from(name).map((ch, i) => (
              <span key={i} style={{ ["--i" as string]: i }} aria-hidden="true">
                {ch === " " ? "\u00a0" : ch}
              </span>
            ))}
          </h2>
          <span className={p.neOpen}>{es(c, "OPEN", "ABIERTO")}</span>
        </div>
      )}
      {kind === "postcard" && (
        <div className={p.pcdStage}>
          <button type="button" className={cx(p.pcd, seen && p.pcdIn, (seen ? !turned : turned) && p.pcdBack)} onClick={() => setTurned((x) => !x)} aria-label="Turn the postcard over">
            <span className={p.pcdFront}>
              <Pic photos={c.media.photos} i={0} label={c.trade.services[0][0]} />
              <b>
                {es(c, "Greetings from", "Saludos desde")}
                <em>{name}</em>
              </b>
            </span>
            <span className={p.pcdRear}>
              <span className={p.pcdMsg}>
                <i>{es(c, "Dear friend,", "Querido amigo:")}</i>
                <i>{c.trade.lede}</i>
                <i className={p.pcdSig}>{name}</i>
              </span>
              <span className={p.pcdAddr}>
                <span className={p.pcdStamp} />
                <i>{name}</i>
                <i>{c.trade.hours[0].join(", ")}</i>
                <i>hello@{slug(name)}.com</i>
              </span>
            </span>
          </button>
        </div>
      )}
      {kind === "insta" && (
        <div className={cx(p.igw, seen && p.igwIn)}>
          <div className={p.igwHead}>
            <span className={p.igwAv}>{name.slice(0, 1)}</span>
            <span>
              <b>@{slug(name)}</b>
              <small>{es(c, "New photos most days", "Fotos nuevas casi a diario")}</small>
            </span>
            <span className={p.igwFollow}>{es(c, "Follow", "Seguir")}</span>
          </div>
          <div className={p.igwGrid}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <button
                key={i}
                type="button"
                className={cx(p.igwTile, liked.includes(i) && p.on)}
                style={{ ["--i" as string]: i, ["--r" as string]: `${[-7, 4, -3, 6, -5, 3][i]}deg` }}
                aria-label="Like"
                onClick={(e) => {
                  const now = e.timeStamp;
                  if (now - (lastTap.current[i] ?? 0) < 380) setLiked((x) => [...x.filter((y) => y !== i), i]);
                  lastTap.current[i] = now;
                }}
                onDoubleClick={() => setLiked((x) => [...x.filter((y) => y !== i), i])}
              >
                <Pic photos={c.media.photos} i={i} label="" />
                <i key={liked.includes(i) ? "on" : "off"} aria-hidden="true">
                  ♥
                </i>
              </button>
            ))}
          </div>
        </div>
      )}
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

function HoursDial({ c, seen }: { c: Ctx; seen: boolean }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const id = window.setTimeout(() => setNow(new Date()), 0);
    return () => window.clearTimeout(id);
  }, []);
  const st = now ? openNow(now) : null;
  const h = now ? now.getHours() + now.getMinutes() / 60 : 12;
  const ticks = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
    const r1 = i % 6 ? 92 : 86;
    return <line key={i} x1={100 + Math.cos(a) * r1} y1={100 + Math.sin(a) * r1} x2={100 + Math.cos(a) * 97} y2={100 + Math.sin(a) * 97} />;
  });
  return (
    <div className={cx(p.hdRow, seen && p.on)}>
      <div className={p.hdDial}>
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="98" className={p.hdFace} />
          <g className={p.hdTicks}>{ticks}</g>
          <circle cx="100" cy="100" r="62" className={p.hdTrack} />
          <circle cx="100" cy="100" r="62" pathLength={100} className={p.hdArc} />
          <line x1="100" y1="100" x2="100" y2="24" className={p.hdHand} style={{ transform: `rotate(${(h / 24) * 360}deg)` }} />
          <circle cx="100" cy="100" r="4" className={p.hdPin} />
        </svg>
        <span>
          <b>{st ? (st.open ? es(c, "Open now", "Abierto") : es(c, "Closed", "Cerrado")) : "…"}</b>
          <small>{st ? st.text : ""}</small>
        </span>
      </div>
      <ul className={p.hdWeek}>
        {c.trade.hours.map(([d, hh]) => (
          <li key={d}>
            <span>{d}</span>
            <span>{hh}</span>
          </li>
        ))}
      </ul>
    </div>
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
  if (page === "contact" && c.b.contact && c.b.contact !== "classic") return <ContactPage key={c.b.contact} c={c} />;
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
  const [leaving, setLeaving] = useState<{ page: PageId; key: number; x?: number; y?: number } | null>(null);
  const [iris, setIris] = useState<number | null>(null);
  const [cover, setCover] = useState<{ x: number; y: number; label: string; key: number } | null>(null);
  const [blinds, setBlinds] = useState<{ label: string; key: number } | null>(null);
  const [brush, setBrush] = useState<{ label: string; key: number } | null>(null);
  const [lift, setLift] = useState<{ label: string; key: number; floor: number } | null>(null);
  const [ov, setOv] = useState<{ from: PageId; to: PageId; key: number } | null>(null);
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
      if (motion === "aperture") {
        setIris(key);
        window.setTimeout(swap, 600);
        window.setTimeout(() => setIris((v) => (v === key ? null : v)), 1300);
        return;
      }
      if (motion === "zoom") {
        const root = rootRef.current;
        let x = W / 2;
        let y = 300;
        if (root && e) {
          const r = root.getBoundingClientRect();
          x = (e.clientX - r.left) / scale;
          y = (e.clientY - r.top) / scale;
        }
        setLeaving({ page, key, x, y });
        swap();
        window.setTimeout(() => setLeaving((l) => (l?.key === key ? null : l)), 700);
        return;
      }
      if (motion === "brush") {
        setBrush({ label: label(to), key });
        window.setTimeout(swap, 720);
        window.setTimeout(() => setBrush((v) => (v?.key === key ? null : v)), 1550);
        return;
      }
      if (motion === "overview") {
        setOv({ from: page, to, key });
        window.setTimeout(swap, 1150);
        window.setTimeout(() => setOv((v) => (v?.key === key ? null : v)), 1450);
        return;
      }
      if (motion === "doors") {
        setLift({ label: label(to), key, floor: Math.max(0, pages.indexOf(to)) });
        window.setTimeout(swap, 820);
        window.setTimeout(() => setLift((v) => (v?.key === key ? null : v)), 1700);
        return;
      }
      if (motion === "blinds") {
        setBlinds({ label: label(to), key });
        window.setTimeout(swap, 600);
        window.setTimeout(() => setBlinds((v) => (v?.key === key ? null : v)), 1380);
        return;
      }
      if (motion === "rise" || motion === "swipe" || motion === "pageturn") {
        setLeaving({ page, key });
        swap();
        window.setTimeout(() => setLeaving((l) => (l?.key === key ? null : l)), motion === "swipe" ? 600 : motion === "pageturn" ? 1000 : 950);
        return;
      }
      swap();
    },
    [page, b.motion, W, scale, label, pages],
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
          ) : f === "menu" ? (
            <MenuFilter key={f} c={c} />
          ) : f === "classes" ? (
            <Timetable key={f} c={c} />
          ) : f === "faq" ? (
            <FaqSearch key={f} c={c} />
          ) : f === "loyalty" ? (
            <LoyaltyCard key={f} c={c} />
          ) : f === "pricing" ? (
            <Plans key={f} c={c} />
          ) : f === "projects" ? (
            <Projects key={f} c={c} />
          ) : f === "findus" ? (
            <FindUs key={f} c={c} />
          ) : f === "ticker" ? (
            <LiveStatusB key={f} c={c} />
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
          <div className={cx(p.main, b.footer === "reveal" && p.mainLift, b.nav === "wordmark" && p.mainMast)}>
            <div key={`${shownPage}-${turnKey}`} className={cx(p.pageWrap, p[`in_${b.motion}`], leaving && (b.motion === "swipe" ? p.swIn : b.motion === "pageturn" ? null : b.motion === "zoom" ? p.zmIn : p.rising))}>
              {body(shownPage)}
            </div>
          </div>
          <Footer key={b.footer} c={c} footRef={footRef} />
        </div>

        {leaving && (
          <div
            key={leaving.key}
            className={cx(p.sinking, b.motion === "swipe" && p.swOut, b.motion === "pageturn" && p.ptOut, b.motion === "zoom" && p.zmOut)}
            style={leaving.x !== undefined ? { transformOrigin: `${leaving.x}px ${leaving.y}px` } : undefined}
            aria-hidden="true"
          >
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
        {iris !== null && (
          <div key={iris} className={p.irisB} aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => (
              <i key={i} style={{ ["--a" as string]: `${i * 45}deg` }} />
            ))}
          </div>
        )}
        {blinds && (
          <div key={blinds.key} className={p.blSlats} aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <i key={i} style={{ ["--i" as string]: i }} />
            ))}
            <b>{blinds.label}</b>
          </div>
        )}
        {brush && (
          <svg key={brush.key} className={p.brSvg} viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
            <filter id="brRough">
              <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" />
              <feDisplacementMap in="SourceGraphic" scale="40" />
            </filter>
            <path pathLength={1} d="M-120 80 L1120 160 L-120 330 L1120 420 L-120 590 L1120 680 L-120 850 L1120 950" filter="url(#brRough)" />
            <text x="500" y="520" textAnchor="middle">
              {brush.label}
            </text>
          </svg>
        )}
        {ov && <OverviewB key={ov.key} c={c} from={ov.from} to={ov.to} />}
        {lift && (
          <div key={lift.key} className={p.lfWrap} aria-hidden="true">
            <i />
            <i />
            <b>
              <span>▲</span>
              {lift.floor}
              <small>{lift.label}</small>
            </b>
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

/* ---------------- Parts built with Interface Lineage patterns ---------------- */

// Nav: mega menu that waits (Safe Triangle). Pages on the left, the open
// page's panel on the right; diagonal trips to the panel don't flip it.
function AimNavB({ c, page, setLang }: { c: Ctx; page: PageId; setLang: (l: "en" | "es") => void }) {
  const [open, setOpen] = useState(false);
  const all = c.pages.slice(1);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const megaRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const anchor = useRef<AimPt | null>(null);
  const rest = useRef(0);
  const closer = useRef(0);
  useEffect(
    () => () => {
      window.clearTimeout(rest.current);
      window.clearTimeout(closer.current);
    },
    [],
  );
  const pick = (i: number) => {
    activeRef.current = i;
    setActive(i);
  };
  const local = (x: number, y: number) => {
    const m = megaRef.current!;
    const r = m.getBoundingClientRect();
    const k = m.offsetWidth / (r.width || 1);
    return { x: (x - r.left) * k, y: (y - r.top) * k };
  };
  const onMove = (e: React.PointerEvent) => {
    if (!megaRef.current || !panelRef.current) return;
    const pt = local(e.clientX, e.clientY);
    const row = (e.target as HTMLElement).closest<HTMLElement>("[data-row]");
    if ((e.target as HTMLElement).closest("[data-panel]")) {
      window.clearTimeout(rest.current);
      anchor.current = null;
      return;
    }
    if (!row) return;
    const i = Number(row.dataset.row);
    if (i === activeRef.current) {
      window.clearTimeout(rest.current);
      anchor.current = pt;
      return;
    }
    const pr = panelRef.current.getBoundingClientRect();
    const a = local(pr.left, pr.top);
    const b = local(pr.left, pr.bottom);
    if (anchor.current && inTriangle(pt, ...safeZone(anchor.current, { left: a.x, top: a.y, bottom: b.y }))) {
      window.clearTimeout(rest.current);
      rest.current = window.setTimeout(() => {
        anchor.current = null;
        pick(i);
      }, AIM_REST_MS);
      return;
    }
    anchor.current = pt;
    pick(i);
  };
  const id = all[active] ?? all[0];
  const opt = PAGE_OPTIONS.find((x) => x.id === id);
  const later = () => {
    window.clearTimeout(closer.current);
    closer.current = window.setTimeout(() => setOpen(false), 350);
  };
  return (
    <nav className={cx(p.bar, p.barSolid, tp.aimBar)} onPointerLeave={later} onPointerEnter={() => window.clearTimeout(closer.current)}>
      <Logo c={c} />
      <button type="button" className={cx(tp.aimOpen, open && tp.on)} aria-expanded={open} onPointerEnter={() => !c.phone && setOpen(true)} onClick={() => setOpen((o) => !o)}>
        {es(c, "Explore", "Explorar")} <i aria-hidden="true">▾</i>
      </button>
      <span className={p.barRight}>
        <LangSwitch c={c} setLang={setLang} />
        <button type="button" className={p.cta} onClick={(e) => c.go("contact", e)}>
          {c.trade.cta}
        </button>
      </span>
      {open && id && (
        <div ref={megaRef} className={tp.aimMega} onPointerMove={onMove}>
          <ul>
            {all.map((x, i) => (
              <li key={x}>
                <button type="button" data-row={i} className={cx(i === active && tp.on)} aria-current={page === x ? "page" : undefined} onClick={() => pick(i)} onFocus={() => pick(i)}>
                  {c.label(x)}
                  <i aria-hidden="true">›</i>
                </button>
              </li>
            ))}
          </ul>
          <div ref={panelRef} className={tp.aimPanel} data-panel key={id}>
            <h4>{c.label(id)}</h4>
            <p>{id === "contact" ? c.trade.hours.map((h) => h.join(" ")).join(" · ") : opt?.note}</p>
            {(id === "services" || id === "shop") && (
              <span className={tp.aimList}>
                {c.trade.services.map((s) => (
                  <button key={s[0]} type="button" onClick={(e) => { setOpen(false); c.go(id, e); }}>
                    <b>{s[0]}</b>
                    <small>{s[2]}</small>
                  </button>
                ))}
              </span>
            )}
            <button type="button" className={tp.aimGo} onClick={(e) => { setOpen(false); c.go(id, e); }}>
              {es(c, "Go to", "Ir a")} {c.label(id)} →
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}

// Feature: live status (Live-Status Ticker, honest progress). One card that
// updates in place; steps only move when something real happens.
const TRACKS: Record<string, { steps: [string, string][]; es: [string, string][]; title: [string, string] }> = {
  cafe: {
    title: ["Order ahead, watch it happen", "Pide antes y míralo en directo"],
    steps: [["Received", "2 orders ahead of you"], ["Being made", "Your order is on the counter"], ["Ready", "Ready at the counter"]],
    es: [["Recibido", "2 pedidos por delante"], ["Preparando", "Tu pedido está en la barra"], ["Listo", "Listo en la barra"]],
  },
  trades: {
    title: ["Know when we're coming", "Sabe cuándo llegamos"],
    steps: [["Booked", "Thursday, 8 to 10"], ["On the way", "Leaving the last job now"], ["Here", "Outside your door"], ["Done", "Invoice and photos sent"]],
    es: [["Reservado", "Jueves, de 8 a 10"], ["En camino", "Saliendo del trabajo anterior"], ["Aquí", "En tu puerta"], ["Hecho", "Factura y fotos enviadas"]],
  },
  default: {
    title: ["Where's my booking?", "¿Cómo va mi reserva?"],
    steps: [["Received", "We've got your request"], ["Confirmed", "Saturday at 10:30, see you then"], ["Reminder", "We'll text you the day before"]],
    es: [["Recibida", "Tenemos tu solicitud"], ["Confirmada", "Sábado a las 10:30"], ["Recordatorio", "Te escribimos el día antes"]],
  },
};
function LiveStatusB({ c }: { c: Ctx }) {
  const tr = TRACKS[c.trade.id] ?? TRACKS.default;
  const steps = c.lang === "es" ? tr.es : tr.steps;
  const [at, setAt] = useState(-1);
  const [quiet, setQuiet] = useState(false);
  useEffect(() => {
    if (at < 0 || at >= steps.length - 1) return;
    const id = window.setTimeout(() => setAt((a) => a + 1), 2600);
    return () => window.clearTimeout(id);
  }, [at, steps.length]);
  return (
    <section data-sec="features" data-part="ticker" className={cx(p.block, tp.lsWrap)}>
      <div>
        <h2>{es(c, tr.title[0], tr.title[1])}</h2>
        <p>{es(c, "One live card that updates in place. No pile of messages, no ringing to check, and it goes away when it's done.", "Una tarjeta en directo que se actualiza sola. Sin montones de mensajes ni llamadas, y desaparece al terminar.")}</p>
        {at < 0 && (
          <button type="button" className={p.cta} onClick={() => setAt(0)}>
            {c.trade.cta}
          </button>
        )}
      </div>
      <aside className={cx(tp.lsCard, at >= 0 && tp.on, at === steps.length - 1 && tp.lsDone)} aria-live="polite">
        {quiet ? (
          <button type="button" className={tp.lsDot} onClick={() => setQuiet(false)}>
            ● {steps[Math.max(0, at)][0]}
          </button>
        ) : (
          <>
            <span className={tp.lsHead}>
              <b>{steps[Math.max(0, at)][1]}</b>
              <button type="button" onClick={() => setQuiet(true)}>
                {es(c, "Stop following", "Dejar de seguir")}
              </button>
            </span>
            <ol>
              {steps.map((s, i) => (
                <li key={s[0]} className={cx(i < at && tp.past, i === at && tp.now)}>
                  <i aria-hidden="true" />
                  {s[0]}
                </li>
              ))}
            </ol>
            {at === steps.length - 1 && (
              <button type="button" className={tp.lsGot} onClick={() => setAt(-1)}>
                {es(c, "Got it, thanks", "Perfecto, gracias")}
              </button>
            )}
          </>
        )}
      </aside>
    </section>
  );
}

// Footer: find anything (Filter in Place + See-Also). Every page and
// answer under one box; words people use map to where it's filed.
function FinderB({ c }: { c: Ctx }) {
  const [q, setQ] = useState("");
  const w = q.toLowerCase().trim();
  const SEE: [string[], PageId, string][] = [
    [["price", "cost", "how much", "€", "precio", "cuánto"], "services", es(c, "Prices are on the services page.", "Los precios están en servicios.")],
    [["open", "hour", "when", "horario", "abierto"], "contact", c.trade.hours.map((h) => h.join(" ")).join(" · ")],
    [["where", "park", "address", "map", "dónde", "aparcar"], "contact", es(c, "Address and map are on the contact page.", "Dirección y mapa en contacto.")],
    [["book", "appointment", "reserv", "cita"], "contact", c.trade.cta],
    [["cancel", "change", "cambiar"], "faq", FAQS.default[2][1]],
  ];
  const see = w.length > 2 ? SEE.find(([k, to]) => c.pages.includes(to) && k.some((x) => w.includes(x) || x.startsWith(w))) : undefined;
  const cols: [string, { label: string; to: PageId }[]][] = [
    [es(c, "Pages", "Páginas"), c.pages.map((x) => ({ label: c.label(x), to: x }))],
    [es(c, "Services", "Servicios"), c.trade.services.map((s) => ({ label: s[0], to: c.pages.includes("services") ? "services" : "home" }))],
    [es(c, "Answers", "Respuestas"), FAQS.default.map((f) => ({ label: f[0], to: c.pages.includes("faq") ? "faq" : "contact" }))],
  ];
  const hit = (l: { label: string; to: PageId }) => !!w && (l.label.toLowerCase().includes(w) || (!!see && l.to === see[1] && l.label === c.label(see[1])));
  const hits = cols.flatMap(([, l]) => l).filter(hit).length;
  return (
    <div className={cx(tp.fdWrap, w && tp.on)}>
      <label className={tp.fdBox}>
        <span>{es(c, "Looking for something?", "¿Buscas algo?")}</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={es(c, "Try price, parking or open", "Prueba precio, aparcar u horario")} aria-label={es(c, "Find in this site", "Buscar en la web")} />
      </label>
      <p className={tp.fdSay} aria-live="polite">
        {!w ? " " : see ? (
          <>
            <b>{see[2]}</b> {es(c, "Filed under", "Está en")} <em>{c.label(see[1])}</em>.
          </>
        ) : hits ? (
          `${hits} ${es(c, hits === 1 ? "match" : "matches", hits === 1 ? "resultado" : "resultados")}`
        ) : (
          es(c, "Nothing called that. Ask us and we'll answer today.", "Nada con ese nombre. Pregúntanos y te respondemos hoy.")
        )}
      </p>
      <nav className={tp.fdCols}>
        {cols.map(([h, l]) => (
          <div key={h}>
            <h5>{h}</h5>
            {l.map((x) => (
              <button key={h + x.label} type="button" className={cx(hit(x) && tp.hit)} onClick={(e) => c.go(x.to, e)}>
                {x.label}
              </button>
            ))}
          </div>
        ))}
      </nav>
    </div>
  );
}

// Contact: just tell us (Interpretation Preview + Grace-Window Undo).
function SentenceB({ c }: { c: Ctx }) {
  const [text, setText] = useState("");
  const [today, setToday] = useState<Date | null>(null);
  const [phase, setPhase] = useState<"edit" | "grace" | "sent">("edit");
  const [left, setLeft] = useState(6);
  useEffect(() => {
    const id = window.setTimeout(() => setToday(new Date()), 0);
    return () => window.clearTimeout(id);
  }, []);
  useEffect(() => {
    if (phase !== "grace") return;
    const id = window.setInterval(() => setLeft((l) => (l <= 1 ? (setPhase("sent"), 0) : l - 1)), 1000);
    return () => window.clearInterval(id);
  }, [phase]);
  const fields = readSentence(text, today);
  const svc = c.trade.services.find((s) => text.toLowerCase().includes(s[0].toLowerCase().split(" ")[0]));
  const day = fields.find((f) => f.kind === "day");
  const time = fields.find((f) => f.kind === "time");
  const who = fields.find((f) => f.kind === "contact");
  const rows: [string, string | null, string | undefined][] = [
    [es(c, "What", "Qué"), svc ? svc[0] : null, undefined],
    [es(c, "Day", "Día"), day?.value ?? null, day?.guessed],
    [es(c, "Time", "Hora"), time?.value ?? null, time?.guessed],
    [es(c, "Reply to", "Responder a"), who?.value ?? null, undefined],
  ];
  const ready = !!who && text.trim().length > 10;
  return (
    <section className={cx(p.page, tp.stWrap)}>
      <h1>{es(c, "Just tell us", "Cuéntanoslo")}</h1>
      <p>{es(c, "Write it the way you'd say it. You'll see how we read it before anything is sent.", "Escríbelo como lo dirías. Verás cómo lo entendemos antes de enviar nada.")}</p>
      <textarea
        value={text}
        disabled={phase !== "edit"}
        rows={3}
        maxLength={300}
        placeholder={es(c, `${c.trade.services[0][0]} on Friday at 4, I'm on 612 400 118`, `${c.trade.services[0][0]} el viernes a las 4, mi número es 612 400 118`)}
        onChange={(e) => setText(e.target.value)}
      />
      <div className={tp.stRows}>
        {rows.map(([k, v, g]) => (
          <span key={k} className={cx(!v && tp.stEmpty)}>
            <small>{k}</small>
            <b>{v ?? es(c, "Not said yet", "Aún no")}</b>
            {v && <em>{g ? es(c, `a guess: ${g}`, "suposición") : es(c, "as you said", "como lo dijiste")}</em>}
          </span>
        ))}
      </div>
      {phase === "edit" && (
        <button type="button" className={p.cta} disabled={!ready} onClick={() => { setLeft(6); setPhase("grace"); }}>
          {ready ? es(c, "Send this", "Enviar") : es(c, "Add a phone or email to send", "Añade teléfono o email")}
        </button>
      )}
      {phase === "grace" && (
        <p className={tp.stGrace}>
          {es(c, `Sending in ${left}…`, `Enviando en ${left}…`)}
          <button type="button" onClick={() => setPhase("edit")}>
            {es(c, "Undo", "Deshacer")}
          </button>
        </p>
      )}
      {phase === "sent" && <p className={tp.stGrace}>✓ {es(c, `Sent. We'll reply to ${who?.value} today.`, `Enviado. Te respondemos hoy en ${who?.value}.`)}</p>}
    </section>
  );
}

// Transition: zoom out to the overview (Semantic Zoom). The pages become
// big readable labels on one table, then the chosen one grows back.
function OverviewB({ c, from, to }: { c: Ctx; from: PageId; to: PageId }) {
  const gridRef = useRef<HTMLDivElement>(null);
  const n = c.pages.length;
  const cols = n <= 4 ? 2 : 3;
  const rows = Math.ceil(n / cols);
  const w = Math.min(0.27, 0.86 / rows - 0.035, 0.9 / cols - 0.03);
  const gx = (1 - cols * w) / (cols + 1);
  const gy = (1 - rows * w) / (rows + 1);
  const pos = (i: number) => ({ x: gx + (i % cols) * (w + gx), y: gy + Math.floor(i / cols) * (w + gy) });
  const zoomOn = (i: number) => {
    const s = 1 / w;
    const { x, y } = pos(i);
    return `translate(${(-x * s * 100).toFixed(2)}%, ${(-y * s * 100).toFixed(2)}%) scale(${s.toFixed(3)})`;
  };
  const fi = Math.max(0, c.pages.indexOf(from));
  const ti = Math.max(0, c.pages.indexOf(to));
  useEffect(() => {
    const g = gridRef.current;
    if (!g) return;
    const a = g.animate(
      [
        { transform: zoomOn(fi), offset: 0 },
        { transform: "none", offset: 0.38 },
        { transform: "none", offset: 0.6 },
        { transform: zoomOn(ti), offset: 1 },
      ],
      { duration: 1400, easing: "cubic-bezier(.65,0,.3,1)", fill: "forwards" },
    );
    return () => a.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className={tp.ovWrap} aria-hidden="true">
      <div ref={gridRef} className={tp.ovGrid}>
        {c.pages.map((x, i) => {
          const { x: px, y: py } = pos(i);
          const opt = PAGE_OPTIONS.find((o) => o.id === x);
          return (
            <span key={x} className={cx(tp.ovCard, i === ti && tp.on)} style={{ left: `${px * 100}%`, top: `${py * 100}%`, width: `${w * 100}%`, height: `${w * 100}%` }}>
              <b>{c.label(x)}</b>
              <small>{x === "home" ? c.trade.kick : opt?.note}</small>
            </span>
          );
        })}
      </div>
    </div>
  );
}
