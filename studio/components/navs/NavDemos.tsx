"use client";

/* eslint-disable @next/next/no-img-element -- demo screenshots, sized by their boxes */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { templateLooks } from "@/content";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { scrollToEased } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import s from "./navs.module.css";

const img = (path: string) => `/studio${path}`;
const pad2 = (n: number) => String(n).padStart(2, "0");

function spainTime() {
  try {
    return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" }).format(new Date());
  } catch {
    return "";
  }
}

/** Letters that roll up to a second copy on hover, one after another. */
function Roll({ text, on }: { text: string; on: boolean }) {
  return (
    <span className={cx(s.roll, on && s.rollOn)} aria-label={text}>
      {Array.from(text).map((ch, i) => (
        <span key={i} className={s.rollCh} style={{ transitionDelay: `${i * 18}ms` }} aria-hidden="true">
          <span>{ch === " " ? " " : ch}</span>
          <span>{ch === " " ? " " : ch}</span>
        </span>
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* N1. Storefront nav, made better. Clear over the hero, it becomes a  */
/* floating glass island once you scroll. One dropdown panel morphs    */
/* between menus, resizing and sliding to sit under the link you're    */
/* on. "Add" flies into the bag. Make it yours swaps the trade.        */
/* ------------------------------------------------------------------ */

const LOOKS = templateLooks.filter((l) => l.id !== "original");
const PANEL = [
  { w: 60, h: 33 },
  { w: 46, h: 28 },
  { w: 38, h: 24 },
];
const SUBS = [
  ["See all", "Most popular", "New this month", "Gift cards", "Prices"],
  ["Where we are", "Opening hours", "Book ahead", "Parking"],
  ["Our story", "The team", "Reviews"],
];

export function StorefrontNavDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const bagRef = useRef<HTMLSpanElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const links = useRef<Array<HTMLLIElement | null>>([]);
  const chips = useRef<Array<HTMLButtonElement | null>>([]);
  const leaveTimer = useRef(0);
  const lastHover = useRef(0);

  const [lookIdx, setLookIdx] = useState(2);
  const [name, setName] = useState("");
  const [hover, setHover] = useState<number | null>(null);
  const [dir, setDir] = useState(1);
  const [scrolled, setScrolled] = useState(false);
  const [bag, setBag] = useState(0);
  const [bump, setBump] = useState(0);
  const [msg, setMsg] = useState(0);
  const [drawer, setDrawer] = useState(false);

  const look = LOOKS[lookIdx];
  const words = look.nav ?? ["Shop.", "Visit us.", "About.", "Journal."];
  const serifLogo = /Georgia/.test(look.logoFont ?? "");

  useEffect(() => {
    const id = window.setInterval(() => setMsg((m) => m + 1), 2800);
    return () => window.clearInterval(id);
  }, []);

  const enter = (i: number) => {
    window.clearTimeout(leaveTimer.current);
    setDir(i >= lastHover.current ? 1 : -1);
    lastHover.current = i;
    setHover(i);
  };
  const leave = () => {
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => setHover(null), 160);
  };

  // The pill behind the links and the panel both travel to the hovered link.
  useLayoutEffect(() => {
    const bar = barRef.current;
    const pill = pillRef.current;
    const panel = panelRef.current;
    const frame = frameRef.current;
    if (!bar || !pill || !panel || !frame) return;
    if (hover === null) {
      pill.style.opacity = "0";
      return;
    }
    const li = links.current[hover];
    if (!li) return;
    const k = frame.offsetWidth / (frame.getBoundingClientRect().width || 1);
    const r = li.getBoundingClientRect();
    // The pill lives in the list, so the link's own offsets place it.
    const left = li.offsetLeft;
    const width = li.offsetWidth;
    pill.style.opacity = "1";
    pill.style.transform = `translate3d(${left.toFixed(1)}px, 0, 0)`;
    pill.style.width = `${width.toFixed(1)}px`;
    if (hover < PANEL.length) {
      const W = frame.offsetWidth;
      const pw = (PANEL[hover].w / 100) * W;
      const centre = (r.left - frame.getBoundingClientRect().left) * k + width / 2;
      const x = Math.min(W - pw - W * 0.015, Math.max(W * 0.015, centre - pw / 2));
      panel.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
      panel.style.width = `${pw.toFixed(1)}px`;
      panel.style.height = `${PANEL[hover].h}cqh`;
    }
  }, [hover, scrolled, lookIdx]);

  const addToBag = useCallback(() => {
    const frame = frameRef.current;
    const from = addRef.current;
    const to = bagRef.current;
    if (!frame || !from || !to) return;
    const fb = frame.getBoundingClientRect();
    const k = frame.offsetWidth / (fb.width || 1);
    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    const x0 = (a.left + a.width / 2 - fb.left) * k;
    const y0 = (a.top + a.height / 2 - fb.top) * k;
    const x1 = (b.left + b.width / 2 - fb.left) * k;
    const y1 = (b.top + b.height / 2 - fb.top) * k;
    const dot = document.createElement("i");
    dot.className = s.n1fly;
    frame.appendChild(dot);
    const mx = (x0 + x1) / 2;
    const my = Math.min(y0, y1) - frame.offsetHeight * 0.18;
    const anim = dot.animate(
      [
        { transform: `translate3d(${x0}px, ${y0}px, 0) scale(1)` },
        { transform: `translate3d(${mx}px, ${my}px, 0) scale(1.4)`, offset: 0.45 },
        { transform: `translate3d(${x1}px, ${y1}px, 0) scale(0.4)` },
      ],
      { duration: 720, easing: "cubic-bezier(0.45, 0, 0.25, 1)" },
    );
    anim.onfinish = () => {
      dot.remove();
      setBag((n) => n + 1);
      setBump((n) => n + 1);
    };
  }, []);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      const sc = scrollerRef.current;
      if (sc) sc.scrollTop = 0;
      setScrolled(false);
      setHover(null);
      setBag(0);
      setDrawer(false);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(450);
    await g.move(links.current[0], 800);
    await g.wait(1000);
    await g.move(links.current[1]);
    await g.wait(850);
    await g.move(links.current[2]);
    await g.wait(850);
    await g.move(addRef.current, 800);
    await g.wait(250);
    await g.click();
    await g.wait(900);
    const sc = scrollerRef.current;
    if (sc) scrollToEased(sc, sc.clientHeight * 0.75, 1200);
    await g.wait(1500);
    const next = (lookIdx + 1) % LOOKS.length;
    await g.move(chips.current[next], 900);
    await g.wait(200);
    await g.click();
    await g.wait(800);
  });

  const logo = name.trim() || look.sample;

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.n1)}
      style={{ ["--bg" as string]: look.swatch[0], ["--accent" as string]: look.swatch[1], ["--ink" as string]: look.swatch[2] }}
    >
      <div
        ref={scrollerRef}
        className={cx(t.scroller, full && t.free)}
        onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 24)}
      >
        <section className={s.n1hero} style={{ background: look.hero }}>
          <div className={s.n1heroText}>
            <p className={s.n1kicker}>{look.label}</p>
            <h3 key={look.id} className={s.n1headline}>
              {look.headline}
            </h3>
            <button ref={addRef} type="button" className={s.n1add} onClick={addToBag}>
              {look.action ?? "Shop now"} <span aria-hidden="true">+</span>
            </button>
          </div>
        </section>
        <section className={s.n1shelf}>
          <h4>Popular right now</h4>
          <div className={s.n1tiles}>
            {["Bestseller", "New in", "Gift card", "Bundle"].map((tile, i) => (
              <div key={tile}>
                <i style={{ background: i % 2 ? "var(--accent)" : "color-mix(in srgb, var(--ink) 12%, var(--bg))" }} />
                <b>{tile}</b>
                <span>{words[i % words.length].replace(".", "")}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <header className={cx(s.n1head, scrolled && s.n1scrolled, hover !== null && hover < PANEL.length && s.n1open, drawer && s.n1drawerOpen)} onPointerLeave={leave}>
        <div className={s.n1announce} aria-live="polite">
          <span key={msg} className={s.n1msg}>
            {(look.announce ?? ["Free delivery over £40", "New season in now", "Gift cards available"])[msg % 3]}
          </span>
        </div>
        <div ref={barRef} className={s.n1bar}>
          <span className={cx(s.n1logo, serifLogo && s.serif)} key={`l${look.id}`}>
            {logo}
          </span>
          <ul className={s.n1links}>
            <span ref={pillRef} className={s.n1pill} aria-hidden="true" />
            {words.map((w, i) => (
              <li
                key={w}
                ref={(el) => {
                  links.current[i] = el;
                }}
                onPointerEnter={() => enter(i)}
                onFocus={() => enter(i)}
                tabIndex={0}
                className={hover === i ? s.on : undefined}
              >
                {w}
              </li>
            ))}
          </ul>
          <span className={s.n1tools}>
            <span className={s.n1icon} aria-label="Search">
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <circle cx="8.5" cy="8.5" r="5.5" />
                <path d="M13 13 L17 17" />
              </svg>
            </span>
            <span ref={bagRef} key={`b${bump}`} className={cx(s.n1bag, bump > 0 && s.n1bump)}>
              Bag <b>{bag}</b>
            </span>
            <button type="button" className={s.n1menuBtn} onClick={() => setDrawer((d) => !d)} aria-expanded={drawer}>
              {drawer ? "Close" : "Menu"}
            </button>
          </span>
        </div>

        <div ref={panelRef} className={s.n1panel} onPointerEnter={() => window.clearTimeout(leaveTimer.current)}>
          {PANEL.map((_, i) => (
            <div
              key={i}
              className={cx(s.n1panelInner, hover === i && s.n1panelOn)}
              style={{ ["--from" as string]: `${dir * 6}cqw` }}
              aria-hidden={hover !== i}
            >
              <ul>
                {SUBS[i].map((sub) => (
                  <li key={sub}>{sub}</li>
                ))}
              </ul>
              <div className={s.n1feature}>
                <i style={{ background: look.hero }} />
                <b>{words[i].replace(".", "")}</b>
                <span>{i === 0 ? "This week's pick" : i === 1 ? "Find us on the map" : "Ten years in"}</span>
              </div>
              {i === 0 && (
                <div className={s.n1feature}>
                  <i style={{ background: "var(--accent)" }} />
                  <b>New in</b>
                  <span>Just landed</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </header>

      <div className={cx(s.n1drawer, drawer && s.n1drawerOn)}>
        {words.map((w, i) => (
          <span key={w} style={{ transitionDelay: drawer ? `${80 + i * 50}ms` : "0ms" }}>
            {w}
          </span>
        ))}
      </div>

      <div className={s.n1make}>
        <p>Make it yours</p>
        <input
          value={name}
          maxLength={22}
          placeholder={look.sample}
          aria-label="Your business name"
          onChange={(e) => setName(e.target.value)}
          spellCheck={false}
        />
        <span className={s.n1chips}>
          {LOOKS.map((l, i) => (
            <button
              key={l.id}
              ref={(el) => {
                chips.current[i] = el;
              }}
              type="button"
              aria-pressed={i === lookIdx}
              className={i === lookIdx ? s.on : undefined}
              onClick={() => setLookIdx(i)}
              title={l.label}
            >
              <i style={{ background: l.swatch[2] }} />
              <i style={{ background: l.swatch[1] }} />
              <span>{l.label}</span>
            </button>
          ))}
        </span>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* N2. Island nav: one black pill that changes shape with what you're  */
/* doing. It shows where you are with a progress ring, shrinks to a    */
/* dot while you scroll down, opens into links when you hover, and     */
/* turns into a contact card when you press Contact.                   */
/* ------------------------------------------------------------------ */

const SECTIONS = ["Home", "Work", "Plans", "About", "Contact"];
type IslandMode = "idle" | "open" | "mini" | "card";

export function IslandNavDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const islandRef = useRef<HTMLDivElement>(null);
  const sections = useRef<Array<HTMLElement | null>>([]);
  const linkEls = useRef<Array<HTMLButtonElement | null>>([]);
  const lastTop = useRef(0);
  const closeTimer = useRef(0);
  const stopScroll = useRef<() => void>(() => {});
  const [mode, setMode] = useState<IslandMode>("idle");
  const [section, setSection] = useState(0);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const modeRef = useRef<IslandMode>("idle");
  const setM = (m: IslandMode) => {
    modeRef.current = m;
    setMode(m);
  };

  const onScroll = (el: HTMLDivElement) => {
    const top = el.scrollTop;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    setProgress(top / max);
    let idx = 0;
    sections.current.forEach((sec, i) => {
      if (sec && sec.offsetTop <= top + el.clientHeight * 0.45) idx = i;
    });
    setSection(idx);
    const d = top - lastTop.current;
    lastTop.current = top;
    const m = modeRef.current;
    if (m === "card" && Math.abs(d) > 2) setM("idle");
    else if (m === "idle" && d > 3 && top > el.clientHeight * 0.3) setM("mini");
    else if (m === "mini" && (d < -3 || top < 10)) setM("idle");
  };

  const goTo = useCallback((i: number) => {
    const sc = scrollerRef.current;
    const sec = sections.current[i];
    if (!sc || !sec) return;
    stopScroll.current();
    if (i === SECTIONS.length - 1) {
      setM("card");
      return;
    }
    setM("idle");
    stopScroll.current = scrollToEased(sc, sec.offsetTop, 1000);
  }, []);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      stopScroll.current();
      const sc = scrollerRef.current;
      if (sc) sc.scrollTop = 0;
      lastTop.current = 0;
      setM("idle");
      setSection(0);
      setProgress(0);
      setCopied(false);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useEffect(() => () => stopScroll.current(), []);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scrollerRef.current;
    await g.wait(500);
    if (sc && sections.current[1]) stopScroll.current = scrollToEased(sc, sections.current[1].offsetTop * 0.9, 1300);
    await g.wait(1700);
    if (sc) stopScroll.current = scrollToEased(sc, sc.scrollTop - sc.clientHeight * 0.12, 500);
    await g.wait(700);
    await g.move(islandRef.current, 800);
    await g.wait(700);
    await g.move(linkEls.current[2], 500);
    await g.wait(250);
    await g.click();
    await g.move([0.5, 0.45], 600);
    await g.wait(1000);
    await g.move(islandRef.current, 600);
    await g.wait(500);
    await g.move(linkEls.current[4], 500);
    await g.wait(200);
    await g.click();
    await g.wait(1400);
  });

  const R = 9;
  const C = 2 * Math.PI * R;

  return (
    <div ref={frameRef} className={cx(t.frame, s.n2)}>
      <div ref={scrollerRef} className={cx(t.scroller, full && t.free)} onScroll={(e) => onScroll(e.currentTarget)}>
        <section
          ref={(el) => {
            sections.current[0] = el;
          }}
          className={s.n2hero}
        >
          <p>Sam MacKinley Studio · Galicia, Spain</p>
          <h3>
            Small sites,
            <br />
            <em>big first impressions.</em>
          </h3>
        </section>
        <section
          ref={(el) => {
            sections.current[1] = el;
          }}
          className={s.n2work}
        >
          <h4>Work</h4>
          <div>
            {["yoyogi", "ellevie", "torc", "routes2change"].map((n) => (
              <img key={n} src={img(`/work/${n}.jpg`)} alt="" />
            ))}
          </div>
        </section>
        <section
          ref={(el) => {
            sections.current[2] = el;
          }}
          className={s.n2plans}
        >
          <h4>Plans</h4>
          <div>
            {["One-page site", "Full website", "Monthly partner"].map((p) => (
              <span key={p}>{p}</span>
            ))}
          </div>
        </section>
        <section
          ref={(el) => {
            sections.current[3] = el;
          }}
          className={s.n2about}
        >
          <h4>About</h4>
          <p>One person, start to finish: design, build, hosting and the fixes after. Based in Galicia, Spain, working with businesses anywhere.</p>
        </section>
        <section
          ref={(el) => {
            sections.current[4] = el;
          }}
          className={s.n2contact}
        >
          <h4>Say hello</h4>
          <p>samleemac@outlook.com</p>
        </section>
      </div>

      <div
        ref={islandRef}
        className={cx(s.island, s[`is_${mode}`])}
        onPointerEnter={() => {
          window.clearTimeout(closeTimer.current);
          if (modeRef.current !== "card") setM("open");
        }}
        onPointerMove={() => {
          // Still over it after it shrank (say, after picking a link): open again.
          window.clearTimeout(closeTimer.current);
          if (modeRef.current === "idle" || modeRef.current === "mini") setM("open");
        }}
        onPointerLeave={() => {
          window.clearTimeout(closeTimer.current);
          closeTimer.current = window.setTimeout(() => {
            if (modeRef.current === "open") setM("idle");
          }, 260);
        }}
      >
        <div className={s.isIdle} aria-hidden={mode !== "idle" && mode !== "mini"}>
          <b className={s.isMark}>S.</b>
          <span key={section} className={s.isName}>
            {SECTIONS[section]}
          </span>
          <svg className={s.ring} viewBox="0 0 22 22" aria-hidden="true">
            <circle cx="11" cy="11" r={R} />
            <circle cx="11" cy="11" r={R} style={{ strokeDasharray: C, strokeDashoffset: C * (1 - progress) }} />
          </svg>
        </div>
        <nav className={s.isLinks} aria-hidden={mode !== "open"}>
          {SECTIONS.map((name, i) => (
            <button
              key={name}
              ref={(el) => {
                linkEls.current[i] = el;
              }}
              type="button"
              tabIndex={mode === "open" ? 0 : -1}
              className={cx(i === section && s.isHere, i === SECTIONS.length - 1 && s.isCta)}
              onClick={() => goTo(i)}
            >
              {name}
            </button>
          ))}
        </nav>
        <div className={s.isCard} aria-hidden={mode !== "card"}>
          <button type="button" className={s.isClose} aria-label="Close" onClick={() => setM("idle")} tabIndex={mode === "card" ? 0 : -1}>
            ×
          </button>
          <p className={s.isLive}>
            <i /> Online now, replies within a day
          </p>
          <b>Say hello</b>
          <span className={s.isMail}>samleemac@outlook.com</span>
          <span className={s.isActs}>
            <button
              type="button"
              tabIndex={mode === "card" ? 0 : -1}
              onClick={() => {
                navigator.clipboard?.writeText("samleemac@outlook.com").catch(() => {});
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1600);
              }}
            >
              {copied ? "Copied ✓" : "Copy email"}
            </button>
            <button type="button" tabIndex={mode === "card" ? 0 : -1}>
              Book a 15 min call
            </button>
          </span>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* N3. Full-screen menu: the Menu button opens a dark room that spills */
/* out of the button itself. Big links rise in; hovering one rolls its */
/* letters into italic and wipes a picture in beside it. Pick a page   */
/* and the room folds back into the button as that page arrives.       */
/* ------------------------------------------------------------------ */

const MENU = [
  { name: "Work", image: "/work/yoyogi.jpg", note: "Yoyogi, Elle Vie, TORC and more", title: ["Selected", "work."] },
  { name: "Plans", image: "/work/routes2change.jpg", note: "One page, a full site, or a partner", title: ["Three ways to", "work together."] },
  { name: "About", image: "/calm-hero.jpg", note: "One person, start to finish", title: ["Hello, I'm", "Sam."] },
  { name: "Contact", image: "/work/ellevie.jpg", note: "Replies within a day", title: ["Let's make", "yours next."] },
];
const HOME_TITLE = ["Sites with a", "sense of place."];

export function FullMenuDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const roomRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const linkEls = useRef<Array<HTMLLIElement | null>>([]);
  const anim = useRef<Animation | null>(null);
  const [open, setOpen] = useState(false);
  const [opens, setOpens] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [shown, setShown] = useState<{ i: number; key: number }[]>([{ i: 0, key: 0 }]);
  const keyRef = useRef(0);
  const [page, setPage] = useState<number | null>(null);
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () => setTime(spainTime());
    update();
    const id = window.setInterval(update, 30000);
    return () => window.clearInterval(id);
  }, []);

  const circle = useCallback(() => {
    const frame = frameRef.current;
    const btn = btnRef.current;
    if (!frame || !btn) return null;
    const x = btn.offsetLeft + btn.offsetWidth / 2;
    const y = btn.offsetTop + btn.offsetHeight / 2;
    const R = Math.hypot(Math.max(x, frame.offsetWidth - x), Math.max(y, frame.offsetHeight - y)) + 4;
    return { x, y, R };
  }, []);

  const toggle = useCallback(
    (next: boolean, then?: () => void) => {
      const room = roomRef.current;
      const c = circle();
      if (!room || !c) return;
      anim.current?.cancel();
      const closed = `circle(0px at ${c.x}px ${c.y}px)`;
      const full = `circle(${c.R}px at ${c.x}px ${c.y}px)`;
      if (next) {
        setOpens((n) => n + 1);
        setHover(null);
      }
      setOpen(next);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        room.style.clipPath = next ? full : closed;
        then?.();
        return;
      }
      anim.current = room.animate([{ clipPath: next ? closed : full }, { clipPath: next ? full : closed }], {
        duration: next ? 760 : 620,
        easing: "cubic-bezier(0.76, 0, 0.24, 1)",
        fill: "forwards",
      });
      if (then) window.setTimeout(then, 300);
    },
    [circle],
  );

  const hoverLink = (i: number) => {
    setHover(i);
    keyRef.current += 1;
    const key = keyRef.current;
    setShown((list) => (list[list.length - 1]?.i === i ? list : [...list.slice(-1), { i, key }]));
  };

  const pick = (i: number) => toggle(false, () => setPage(i));

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      anim.current?.cancel();
      if (roomRef.current) roomRef.current.style.clipPath = "circle(0px at 100% 0)";
      setOpen(false);
      setPage(null);
      setHover(null);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(500);
    await g.move(btnRef.current, 800);
    await g.wait(200);
    await g.click();
    await g.wait(1100);
    for (const i of [0, 1, 2]) {
      await g.move(linkEls.current[i], 520);
      await g.wait(750);
    }
    await g.move(linkEls.current[3], 520);
    await g.wait(700);
    await g.click();
    await g.wait(1400);
  });

  const title = page === null ? HOME_TITLE : MENU[page].title;

  return (
    <div ref={frameRef} className={cx(t.frame, s.n3, open && s.n3isOpen)}>
      <header className={s.n3bar}>
        <span className={s.n3logo}>Sam MacKinley</span>
        <span className={s.n3right}>
          <span className={s.n3talk}>Let&rsquo;s talk ↗</span>
          <button ref={btnRef} type="button" className={s.n3btn} aria-expanded={open} onClick={() => toggle(!open)}>
            <span className={s.n3btnText}>
              <span>Menu</span>
              <span>Close</span>
            </span>
            <i className={s.n3burger} aria-hidden="true">
              <i />
              <i />
            </i>
          </button>
        </span>
      </header>

      <section className={s.n3page}>
        <p key={`k${page}`} className={s.n3kicker}>
          {page === null ? "Studio · Galicia, Spain" : `${pad2(page + 1)} · ${MENU[page].name}`}
        </p>
        <h3 key={`t${page}`} className={s.n3title}>
          {title.map((line) => (
            <span key={line} className={s.n3line}>
              <span>{line}</span>
            </span>
          ))}
        </h3>
        <img key={`i${page}`} className={s.n3heroImg} src={img(page === null ? "/calm-hero.jpg" : MENU[page].image)} alt="" />
      </section>

      <div ref={roomRef} className={s.n3room} aria-hidden={!open}>
        <ol key={opens} className={cx(s.n3links, hover !== null && s.n3dim)}>
          {MENU.map((m, i) => (
            <li
              key={m.name}
              ref={(el) => {
                linkEls.current[i] = el;
              }}
              className={hover === i ? s.on : undefined}
              style={{ animationDelay: `${260 + i * 70}ms` }}
              onPointerEnter={() => hoverLink(i)}
              onPointerLeave={() => setHover((h) => (h === i ? null : h))}
              onClick={() => pick(i)}
              tabIndex={open ? 0 : -1}
              onKeyDown={(e) => e.key === "Enter" && pick(i)}
            >
              <span className={s.n3num}>{pad2(i + 1)}</span>
              <Roll text={m.name} on={hover === i} />
              <span className={s.n3note}>{m.note}</span>
            </li>
          ))}
        </ol>
        <div className={cx(s.n3preview, hover !== null && s.n3previewOn)}>
          {shown.map(({ i, key }) => (
            <div key={key} className={s.n3shot}>
              <img src={img(MENU[i].image)} alt="" />
            </div>
          ))}
        </div>
        <footer key={`f${opens}`} className={s.n3foot}>
          <span>samleemac@outlook.com</span>
          <span>LinkedIn · Portfolio</span>
          <span>Galicia, Spain · {time || "09:00"}</span>
        </footer>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
