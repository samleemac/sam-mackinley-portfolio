"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Check, ChevronLeft, ChevronRight, Play, Square, X } from "lucide-react";
import { TemplatePills } from "@/components/TemplatePills";
import { cx } from "@/lib/cx";
import "@fontsource/young-serif/latin-400.css";
import { FOOTERS } from "./demos";
import {
  createStage,
  inout,
  mountInto,
  refitAll,
  reducedMotion,
  type Stage,
} from "./engine";
import { setChoices, useFooterChoices } from "./store";
import { Beat, Glide, SwapIcon } from "@/components/details";
import { growFrom, shrinkTo, stageBehind } from "@/components/details/motion";
import styles from "./FooterGallery.module.css";

// Previews render a desktop-sized page and scale it into the card.
const PREVIEW_WIDTH = 1200;
// One preview loop: hold, scroll down, hold (hover demo plays), scroll back.
const CYCLE_MS = 7600;

function briefHref(picks: string[], pals: Record<string, number>, name: string) {
  const chosen = FOOTERS.filter((f) => picks.includes(f.id)).map(
    (f) => `${f.title} (${(f.pals[pals[f.id] ?? 0] ?? f.pals[0]).n})`,
  );
  let note = chosen.length
    ? `Footer${chosen.length > 1 ? "s" : ""} I'd like: ${chosen.join(", ")}.`
    : "";
  if (name.trim()) note += ` Business name: ${name.trim()}.`;
  note = note.trim();
  return note ? `/contact?note=${encodeURIComponent(note)}` : "/contact";
}

type FooterGalleryProps = {
  // next/font variables for the demo typefaces; the test drive is portalled
  // to <body>, so it needs them applied again.
  fontClassName: string;
};

export function FooterGallery({ fontClassName }: FooterGalleryProps) {
  const { picks, name, pals } = useFooterChoices();
  const [openId, setOpenId] = useState<string | null>(null);
  const [phone, setPhone] = useState(false);
  const [playing, setPlaying] = useState(false);

  const frames = useRef<Array<HTMLDivElement | null>>([]);
  const hosts = useRef<Array<HTMLDivElement | null>>([]);
  const stages = useRef<Array<Stage | null>>([]);
  const visible = useRef<boolean[]>([]);
  const firstMount = useRef(true);
  const openRef = useRef<string | null>(null);
  const liveHost = useRef<HTMLDivElement | null>(null);
  const liveStage = useRef<Stage | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const hintRef = useRef<HTMLParagraphElement | null>(null);
  const hintTimer = useRef(0);
  const playRaf = useRef(0);
  const returnFocus = useRef<string | null>(null);

  const isOpen = openId !== null;
  const index = openId ? FOOTERS.findIndex((f) => f.id === openId) : -1;
  const current = index >= 0 ? FOOTERS[index] : null;
  const href = briefHref(picks, pals, name);

  // Gallery previews: one shadow-root stage per card, a shared loop that
  // scrolls whichever previews are on screen, paused while the test drive
  // is open.
  useEffect(() => {
    const created = FOOTERS.map((_, i) => {
      const host = hosts.current[i];
      return host ? createStage(host, "preview") : null;
    });
    stages.current = created;

    const scale = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const i = frames.current.indexOf(entry.target as HTMLDivElement);
        const st = created[i];
        if (st) {
          st.vp.style.transform = `scale(${(entry.target as HTMLElement).clientWidth / PREVIEW_WIDTH})`;
        }
      }
    });
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const i = frames.current.indexOf(entry.target as HTMLDivElement);
          if (i >= 0) visible.current[i] = entry.isIntersecting;
        }
      },
      { rootMargin: "80px" },
    );
    frames.current.forEach((el) => {
      if (!el) return;
      scale.observe(el);
      seen.observe(el);
    });

    let raf = 0;
    const loop = (now: number) => {
      if (!openRef.current && !document.hidden) {
        created.forEach((st, i) => {
          const w = st?.w;
          if (!st || !w || !visible.current[i]) return;
          const a = w.start();
          const b = Math.max(a + 1, st.c.max());
          if (reducedMotion()) {
            st.vp.scrollTop = w.rest ? w.rest() : b;
            w.update();
            return;
          }
          const t = (now + i * 1150) % CYCLE_MS;
          let s = 1;
          let auto = -1;
          if (t < 900) s = 0;
          else if (t < 3300) s = inout((t - 900) / 2400);
          else if (t < 6000) auto = t - 3300;
          else s = 1 - inout((t - 6000) / 1600);
          st.vp.scrollTop = a + (b - a) * s;
          w.update();
          w.auto?.(auto);
        });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const refit = () => refitAll();
    document.fonts?.ready.then(refit);
    window.addEventListener("load", refit);

    return () => {
      cancelAnimationFrame(raf);
      scale.disconnect();
      seen.disconnect();
      window.removeEventListener("load", refit);
      created.forEach((st) => st?.dispose());
      stages.current = [];
    };
  }, []);

  // Rebuild previews when the name or colours change (typing is debounced).
  useEffect(() => {
    const run = () =>
      FOOTERS.forEach((f, i) => {
        const st = stages.current[i];
        if (st) mountInto(st, f, name, pals[f.id] ?? 0);
      });
    if (firstMount.current) {
      firstMount.current = false;
      run();
      return;
    }
    const timer = window.setTimeout(run, 160);
    return () => window.clearTimeout(timer);
  }, [name, pals]);

  const showHint = useCallback((text: string) => {
    const el = hintRef.current;
    if (!el) return;
    el.textContent = text;
    el.classList.remove(styles.gone);
    window.clearTimeout(hintTimer.current);
    hintTimer.current = window.setTimeout(() => el.classList.add(styles.gone), 4200);
  }, []);

  const stopPlay = useCallback(() => {
    cancelAnimationFrame(playRaf.current);
    playRaf.current = 0;
    setPlaying(false);
  }, []);

  // Test drive: build the chosen footer at full size. Switching footer starts
  // at the top; changing name or colour keeps the scroll position.
  useEffect(() => {
    openRef.current = openId;
    if (!openId) return;
    const host = liveHost.current;
    const footer = FOOTERS.find((f) => f.id === openId);
    if (!host || !footer) return;

    let st = liveStage.current;
    if (!st || st.host !== host) {
      st?.dispose();
      st = createStage(host, "live", (top) => {
        if (top > 40) hintRef.current?.classList.add(styles.gone);
      });
      liveStage.current = st;
    }
    const stage = st;
    const run = () => mountInto(stage, footer, name, pals[footer.id] ?? 0, true);
    if (stage.footerId !== footer.id) {
      run();
      showHint(footer.hint);
      titleRef.current?.focus({ preventScroll: true });
      return;
    }
    const timer = window.setTimeout(run, 160);
    return () => window.clearTimeout(timer);
  }, [openId, name, pals, showHint]);

  // While the test drive is open: everything behind it is inert, the page
  // doesn't scroll, and focus goes back to the card when it closes.
  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    const behind = Array.from(document.body.children).filter(
      (el): el is HTMLElement => el instanceof HTMLElement && el !== dialog,
    );
    const wasInert = behind.map((el) => el.inert);
    behind.forEach((el) => {
      el.inert = true;
    });
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      behind.forEach((el, i) => {
        el.inert = wasInert[i];
      });
      html.style.overflow = overflow;
      const back = returnFocus.current && document.getElementById(returnFocus.current);
      if (back) back.focus({ preventScroll: true });
    };
  }, [isOpen]);

  useEffect(
    () => () => {
      cancelAnimationFrame(playRaf.current);
      window.clearTimeout(hintTimer.current);
      liveStage.current?.dispose();
    },
    [],
  );

  const open = useCallback(
    (id: string) => {
      stopPlay();
      returnFocus.current = `fx-try-${id}`;
      setOpenId(id);
    },
    [stopPlay],
  );

  // The test drive grows out of the footer's own card and goes back into it.
  const closing = useRef(false);
  const unstage = useRef<(() => void) | null>(null);
  const cardOf = () => (returnFocus.current ? document.getElementById(returnFocus.current)?.closest("li") : null);

  const close = useCallback(async () => {
    if (closing.current) return;
    closing.current = true;
    stopPlay();
    unstage.current?.();
    await shrinkTo(dialogRef.current, cardOf());
    liveStage.current?.dispose();
    liveStage.current = null;
    setOpenId(null);
    closing.current = false;
  }, [stopPlay]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    const settle = stageBehind();
    unstage.current = settle;
    growFrom(dialogRef.current, cardOf());
    return settle;
  }, [isOpen]);

  const step = useCallback(
    (delta: number) => {
      if (index < 0 || closing.current) return;
      stopPlay();
      const next = FOOTERS[(index + delta + FOOTERS.length) % FOOTERS.length];
      returnFocus.current = `fx-try-${next.id}`;
      setOpenId(next.id);
    },
    [index, stopPlay],
  );

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        return;
      }
      // composedPath reaches inside the demo's shadow root, so typing in a
      // demo's email field doesn't flip to the next footer.
      const target = e.composedPath()[0];
      if (target instanceof HTMLElement && target.matches("input, textarea, select")) return;
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, close, step]);

  function togglePlay() {
    if (playRaf.current) {
      stopPlay();
      return;
    }
    const st = liveStage.current;
    const w = st?.w;
    if (!st || !w) return;
    hintRef.current?.classList.add(styles.gone);
    const a = Math.max(0, w.start() - st.c.H() * 0.25);
    const b = st.c.max();
    const t0 = performance.now();
    const duration = reducedMotion() ? 1 : 2800;
    setPlaying(true);
    const frame = (now: number) => {
      const t = now - t0;
      if (t < duration) {
        st.vp.scrollTop = a + (b - a) * inout(t / duration);
      } else {
        st.vp.scrollTop = b;
        if (w.auto && t < duration + 3600) {
          w.auto(t - duration);
        } else {
          w.auto?.(-1);
          stopPlay();
          return;
        }
      }
      w.update();
      playRaf.current = requestAnimationFrame(frame);
    };
    st.vp.scrollTop = a;
    playRaf.current = requestAnimationFrame(frame);
  }

  function interrupt() {
    if (playRaf.current) stopPlay();
  }

  function togglePick(id: string) {
    setChoices({ picks: picks.includes(id) ? picks.filter((p) => p !== id) : [...picks, id] });
  }

  const pickedTitles = FOOTERS.filter((f) => picks.includes(f.id)).map((f) => f.title);
  const trayHidden = !picks.length || isOpen;

  return (
    <section className={`global-section ${styles.section}`}>
      <div className="container">
        <header className="section-header">
          <h1 className={`display-lg ${styles.heading}`}>Footers worth scrolling to</h1>
          <p className="body-lg centered">
            Twenty-nine working footers. Open one full size, scroll it, put your business
            name on it, try the colours and keep the ones you want.
          </p>
          <TemplatePills current="footers" />
          <p className={styles.note}>The brands in these footers are made up for the demo. The pool and the radio’s oak were made with AI.</p>
        </header>

        <ul className={styles.grid}>
          {FOOTERS.map((f, i) => {
            const picked = picks.includes(f.id);
            return (
              <li key={f.id} className={styles.card}>
                <div
                  ref={(el) => {
                    frames.current[i] = el;
                  }}
                  className={styles.preview}
                  role="button"
                  tabIndex={0}
                  aria-label={`Test drive the ${f.title} footer`}
                  onClick={() => open(f.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      open(f.id);
                    }
                  }}
                >
                  <div
                    ref={(el) => {
                      hosts.current[i] = el;
                    }}
                    className={styles.host}
                    inert
                  />
                  <span className={styles.chip}>Test drive</span>
                </div>
                <div className={styles.body}>
                  <div className={styles.head}>
                    <h2 className={styles.title}>{f.title}</h2>
                    <span className={styles.tags}>
                      {f.tags.map((tag) => (
                        <i key={tag}>{tag}</i>
                      ))}
                    </span>
                  </div>
                  <p className={styles.desc}>{f.desc}</p>
                  <p className={styles.who}>
                    Shown as {f.brand}, {f.who}
                  </p>
                  <div className={styles.acts}>
                    <button
                      id={`fx-try-${f.id}`}
                      type="button"
                      className={cx(styles.btn, styles.try)}
                      onClick={() => open(f.id)}
                    >
                      Test drive
                    </button>
                    <button
                      type="button"
                      className={cx(styles.btn, styles.want)}
                      aria-pressed={picked}
                      onClick={() => togglePick(f.id)}
                    >
                      <Check aria-hidden="true" />
                      <span>{picked ? "Picked" : "I want this"}</span>
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className={styles.incl}>
          <h2 className={styles.inclTitle}>Whichever you pick, it comes with</h2>
          <ul className={styles.inclList}>
            <li>
              Your links, socials and sign-up form, wired in
              <small>Newsletter, booking, contact details and the legal bits, all pointing where they should.</small>
            </li>
            <li>
              Built for phones first
              <small>Every effect works with a thumb as well as a mouse, then scales up for big screens.</small>
            </li>
            <li>
              Motion that knows when to stop
              <small>If a visitor&rsquo;s device asks for less movement, the footer settles into a still version.</small>
            </li>
            <li>
              Your name, colours and photos
              <small>The demo brands go. Your words, palette and pictures go in.</small>
            </li>
          </ul>
        </div>

        <div className={styles.end}>
          <h2 className={styles.endTitle}>Found the one?</h2>
          <p className={styles.endText}>
            Pick it, send it with your brief, and it gets built into your site
            with your own words and colours.
          </p>
          <Link className={cx(styles.btn, styles.try)} href={href}>
            Start your brief
          </Link>
        </div>
      </div>

      <div className={cx(styles.tray, trayHidden && styles.trayHidden)} inert={trayHidden}>
        <b aria-live="polite">
          <Beat value={picks.length}>{picks.length === 1 ? "1 footer picked" : `${picks.length} footers picked`}</Beat>
        </b>
        <span className={styles.trayList}>{pickedTitles.join(", ")}</span>
        <button type="button" className={styles.trayClear} onClick={() => setChoices({ picks: [] })}>
          Clear
        </button>
        <Link className={styles.trayGo} href={href}>
          Add to my brief
        </Link>
      </div>

      {current
        ? createPortal(
            <div
              ref={dialogRef}
              className={cx(styles.td, phone && styles.phone, fontClassName)}
              role="dialog"
              aria-modal="true"
              aria-labelledby="fx-td-title"
            >
              <div className={styles.bar}>
                <button type="button" className={styles.ib} onClick={close} aria-label="Close test drive" data-tip="Close (Esc)">
                  <X aria-hidden="true" />
                </button>
                <div className={styles.tdId}>
                  <p className={styles.tdCount}>
                    Footer {index + 1} of {FOOTERS.length}
                  </p>
                  <h2 id="fx-td-title" ref={titleRef} tabIndex={-1} className={styles.tdTitle}>
                    {current.title}
                  </h2>
                </div>
                <div className={styles.tdNav}>
                  <button type="button" className={styles.ib} onClick={() => step(-1)} aria-label="Previous footer" data-tip="Previous footer">
                    <ChevronLeft aria-hidden="true" />
                  </button>
                  <button type="button" className={styles.ib} onClick={() => step(1)} aria-label="Next footer" data-tip="Next footer">
                    <ChevronRight aria-hidden="true" />
                  </button>
                </div>
                <div className={styles.seg} role="group" aria-label="Screen size">
                  <Glide />
                  <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)}>
                    Desktop
                  </button>
                  <button type="button" aria-pressed={phone} onClick={() => setPhone(true)}>
                    Phone
                  </button>
                </div>
                <button
                  type="button"
                  className={cx(styles.btn, styles.play)}
                  onClick={togglePlay}
                  aria-label={playing ? "Stop" : "Play"}
                >
                  <SwapIcon on={playing} from={<Play />} to={<Square />} />
                  <span>{playing ? "Stop" : "Play"}</span>
                </button>
              </div>

              <div className={styles.stage}>
                <div
                  className={styles.frame}
                  onWheel={interrupt}
                  onTouchStart={interrupt}
                  onKeyDown={interrupt}
                >
                  <div ref={liveHost} className={styles.live} />
                </div>
                <p ref={hintRef} className={cx(styles.hint, styles.gone)} aria-live="polite" />
              </div>

              <div className={styles.dock}>
                <label className={styles.name}>
                  <span>Your business name</span>
                  <input
                    value={name}
                    onChange={(e) => setChoices({ name: e.target.value.slice(0, 16) })}
                    maxLength={16}
                    autoComplete="organization"
                    spellCheck={false}
                    placeholder="Type your business name"
                  />
                </label>
                <div className={styles.pals} role="group" aria-label="Colours">
                  {current.pals.map((p, j) => (
                    <button
                      key={p.n}
                      type="button"
                      className={styles.pal}
                      aria-pressed={(pals[current.id] ?? 0) === j}
                      aria-label={`${p.n} colours`}
                      onClick={() => setChoices({ pals: { ...pals, [current.id]: j } })}
                    >
                      <i aria-hidden="true">
                        {current.sw(p.v).map((colour, k) => (
                          <b key={k} style={{ background: colour }} />
                        ))}
                      </i>
                      <span>{p.n}</span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className={cx(styles.btn, styles.want)}
                  aria-pressed={picks.includes(current.id)}
                  onClick={() => togglePick(current.id)}
                >
                  <Check aria-hidden="true" />
                  <span>{picks.includes(current.id) ? "Picked" : "I want this"}</span>
                </button>
                {picks.length ? (
                  <Link className={cx(styles.btn, styles.go)} href={href}>
                    Add to my brief
                  </Link>
                ) : null}
              </div>
            </div>,
            document.body,
          )
        : null}
    </section>
  );
}
