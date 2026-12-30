"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Hand, Maximize2, Mouse, MousePointer2, MousePointerClick, RotateCcw, X } from "lucide-react";
import { TemplatePills, type TemplatePage } from "@/components/TemplatePills";
import { cx } from "@/lib/cx";
import { growFrom, shrinkTo, stageBehind } from "@/components/details/motion";
import styles from "./transitions/TransitionGallery.module.css";

// A gallery of live demos, each in a card with Replay and Open full size, as
// used by /transitions and /features. Each demo is a mini site that takes a
// playKey (bumped to replay) and, full size, a `full` flag.

export type DemoProps = { playKey: number; full?: boolean };

export type Demo = {
  id: string;
  group: string;
  title: string;
  tags: string[];
  desc: string;
  who: string;
  Component: ComponentType<DemoProps>;
  /** If set, the demo gets a "Try it yourself" button: it opens full size
      without the replay, and this hint shows until the visitor has a go. */
  /** `raised` lifts the hint clear of a bar along the bottom. */
  tryHint?: { kind: "pointer" | "scroll" | "click"; mouse: string; touch: string; raised?: boolean };
};

export type DemoGroup = { id: string; title: string; text: string };

type GalleryProps = {
  demos: Demo[];
  groups: DemoGroup[];
  pill: TemplatePage;
  /** What one demo is called in the full-size bar, e.g. "Transition". */
  noun: string;
  heading: string;
  intro: string;
  note: string;
  endTitle: string;
  endText: string;
  endNote: string;
  /** Prefix for element ids, so two galleries never clash. */
  idPrefix: string;
  /** Font variable classes for the demos. Full size is portalled out of
      <main>, so it needs them again. */
  fontClass?: string;
};

// Cards show each demo as a 960 x 600 page scaled to fit, like a thumbnail
// of the real thing; full size uses the real screen.
const PREVIEW_WIDTH = 960;

function Scaled({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;
    const ro = new ResizeObserver(() => {
      el.style.transform = `scale(${parent.clientWidth / PREVIEW_WIDTH})`;
    });
    ro.observe(parent);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className={styles.scaler}>
      {children}
    </div>
  );
}

/** The hint shown in "Try it yourself" until the visitor moves or scrolls. */
function TryHint({ hint, stageRef }: { hint: NonNullable<Demo["tryHint"]>; stageRef: React.RefObject<HTMLDivElement | null> }) {
  const [gone, setGone] = useState(false);
  const [touch] = useState(() => typeof window !== "undefined" && window.matchMedia("(hover: none)").matches);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || gone) return;
    let travelled = 0;
    let last: { x: number; y: number } | null = null;
    const done = () => setGone(true);
    const onMove = (e: PointerEvent) => {
      if (hint.kind !== "pointer") return;
      if (last) travelled += Math.hypot(e.clientX - last.x, e.clientY - last.y);
      last = { x: e.clientX, y: e.clientY };
      if (travelled > 80) done();
    };
    const onScroll = () => {
      if (hint.kind === "scroll") done();
    };
    const onDown = () => {
      if (hint.kind === "click") done();
    };
    stage.addEventListener("pointerdown", onDown, { passive: true });
    stage.addEventListener("pointermove", onMove, { passive: true });
    stage.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => {
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("scroll", onScroll, { capture: true });
    };
  }, [stageRef, hint.kind, gone]);

  const Icon = touch ? Hand : hint.kind === "scroll" ? Mouse : hint.kind === "click" ? MousePointerClick : MousePointer2;
  return (
    <div className={cx(styles.hint, gone && styles.hintGone, hint.raised && styles.hintRaised, hint.kind === "scroll" ? styles.hintScroll : styles.hintPoint)} aria-live="polite">
      <span className={styles.hintIcon}>
        <Icon aria-hidden="true" />
      </span>
      {touch ? hint.touch : hint.mouse}
    </div>
  );
}

export function DemoGallery({
  demos: DEMOS,
  groups: GROUPS,
  pill,
  noun,
  heading,
  intro,
  note,
  endTitle,
  endText,
  endNote,
  idPrefix,
  fontClass,
}: GalleryProps) {
  const [keys, setKeys] = useState<Record<string, number>>({});
  const [openId, setOpenId] = useState<string | null>(null);
  const [liveKey, setLiveKey] = useState(0);
  const [trying, setTrying] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cards = useRef<Record<string, HTMLDivElement | null>>({});
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const returnFocus = useRef<string | null>(null);

  const replay = useCallback((id: string) => {
    setKeys((k) => ({ ...k, [id]: (k[id] ?? 0) + 1 }));
  }, []);

  // Each card plays once by itself the first time it comes into view.
  useEffect(() => {
    const timers: number[] = [];
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = (entry.target as HTMLElement).dataset.demo;
          seen.unobserve(entry.target);
          if (id) timers.push(window.setTimeout(() => replay(id), 500));
        }
      },
      { threshold: 0.6 },
    );
    Object.values(cards.current).forEach((el) => el && seen.observe(el));
    return () => {
      seen.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [replay]);

  const index = openId ? DEMOS.findIndex((d) => d.id === openId) : -1;
  const current = index >= 0 ? DEMOS[index] : null;

  const closing = useRef(false);
  const unstage = useRef<(() => void) | null>(null);
  const shown = useRef<string | null>(null);
  useEffect(() => {
    shown.current = openId;
  }, [openId]);

  const open = useCallback(
    (id: string, tryIt = false) => {
      returnFocus.current = `${idPrefix}-${tryIt ? "try" : "open"}-${id}`;
      shown.current = id;
      setOpenId(id);
      setTrying(tryIt);
      setLiveKey((k) => k + 1);
    },
    [idPrefix],
  );

  // Full size grows out of the demo's own card and goes back into it.
  const close = useCallback(async () => {
    if (closing.current || !shown.current) return;
    closing.current = true;
    unstage.current?.();
    await shrinkTo(dialogRef.current, cards.current[shown.current]);
    setOpenId(null);
    closing.current = false;
  }, []);

  const isOpen = openId !== null;
  useLayoutEffect(() => {
    if (!isOpen) return;
    const settle = stageBehind();
    unstage.current = settle;
    growFrom(dialogRef.current, shown.current ? cards.current[shown.current] : null);
    return settle;
  }, [isOpen]);

  const step = useCallback(
    (delta: number) => {
      if (index < 0 || closing.current) return;
      const next = DEMOS[(index + delta + DEMOS.length) % DEMOS.length];
      returnFocus.current = `${idPrefix}-open-${next.id}`;
      setOpenId(next.id);
      if (!next.tryHint) setTrying(false);
      setLiveKey((k) => k + 1);
    },
    [index, DEMOS, idPrefix],
  );

  // While full size is open, everything behind is inert and doesn't scroll.
  useEffect(() => {
    if (!openId) return;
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
    titleRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      behind.forEach((el, i) => {
        el.inert = wasInert[i];
      });
      html.style.overflow = overflow;
      const back = returnFocus.current && document.getElementById(returnFocus.current);
      if (back) back.focus({ preventScroll: true });
    };
  }, [openId, close]);

  return (
    <section className={`global-section ${styles.section}`}>
      <div className="container">
        <header className="section-header">
          <h1 className={`display-lg ${styles.heading}`}>{heading}</h1>
          <p className="body-lg centered">{intro}</p>
          <TemplatePills current={pill} />
          <p className={styles.note}>{note}</p>
        </header>

        {GROUPS.map((group) => (
          <div key={group.id} className={styles.group}>
            <div className={styles.groupHead}>
              <h2 className={styles.groupTitle}>{group.title}</h2>
              <p className={styles.groupText}>{group.text}</p>
            </div>
            <ul className={styles.grid}>
              {DEMOS.filter((d) => d.group === group.id).map((d) => (
                <li key={d.id} className={cx(styles.card, d.group.startsWith("lead") && styles.lead)}>
                  <div
                    ref={(el) => {
                      cards.current[d.id] = el;
                    }}
                    data-demo={d.id}
                    className={styles.preview}
                  >
                    <Scaled>
                      <d.Component playKey={keys[d.id] ?? 0} />
                    </Scaled>
                  </div>
                  <div className={styles.body}>
                    <div className={styles.head}>
                      <h3 className={styles.title}>{d.title}</h3>
                      <span className={styles.tags}>
                        {d.tags.map((tag) => (
                          <i key={tag}>{tag}</i>
                        ))}
                      </span>
                    </div>
                    <p className={styles.desc}>{d.desc}</p>
                    <p className={styles.who}>Shown as {d.who}</p>
                    <div className={styles.acts}>
                      <button type="button" className={cx(styles.btn, styles.try)} onClick={() => replay(d.id)}>
                        <RotateCcw aria-hidden="true" />
                        Replay
                      </button>
                      {d.tryHint ? (
                        <button
                          id={`${idPrefix}-try-${d.id}`}
                          type="button"
                          className={cx(styles.btn, styles.ghost)}
                          onClick={() => open(d.id, true)}
                        >
                          <Hand aria-hidden="true" />
                          Try it yourself
                        </button>
                      ) : null}
                      <button
                        id={`${idPrefix}-open-${d.id}`}
                        type="button"
                        className={cx(styles.btn, styles.ghost)}
                        onClick={() => open(d.id)}
                      >
                        <Maximize2 aria-hidden="true" />
                        Open full size
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className={styles.end}>
          <h2 className={styles.endTitle}>{endTitle}</h2>
          <p className={styles.endText}>{endText}</p>
          <Link className={cx(styles.btn, styles.try)} href={`/contact?note=${encodeURIComponent(endNote)}`}>
            Start your brief
          </Link>
        </div>
      </div>

      {current
        ? createPortal(
            <div
              ref={dialogRef}
              className={cx(styles.td, fontClass)}
              role="dialog"
              aria-modal="true"
              aria-labelledby={`${idPrefix}-td-title`}
            >
              <div className={styles.bar}>
                <button type="button" className={styles.ib} onClick={close} aria-label="Close full size" data-tip="Close (Esc)">
                  <X aria-hidden="true" />
                </button>
                <div className={styles.tdId}>
                  <p className={styles.tdCount}>
                    {noun} {index + 1} of {DEMOS.length}
                  </p>
                  <h2 id={`${idPrefix}-td-title`} ref={titleRef} tabIndex={-1} className={styles.tdTitle}>
                    {current.title}
                  </h2>
                </div>
                <div className={styles.tdNav}>
                  <button type="button" className={styles.ib} onClick={() => step(-1)} aria-label={`Previous ${noun.toLowerCase()}`} data-tip={`Previous ${noun.toLowerCase()}`}>
                    <ChevronLeft aria-hidden="true" />
                  </button>
                  <button type="button" className={styles.ib} onClick={() => step(1)} aria-label={`Next ${noun.toLowerCase()}`} data-tip={`Next ${noun.toLowerCase()}`}>
                    <ChevronRight aria-hidden="true" />
                  </button>
                </div>
                {current.tryHint ? (
                  <button
                    type="button"
                    className={cx(styles.btn, trying ? styles.try : styles.ghost, styles.replay, styles.tryBtn)}
                    aria-pressed={trying}
                    onClick={() => {
                      setTrying(true);
                      setLiveKey((k) => k + 1);
                    }}
                  >
                    <Hand aria-hidden="true" />
                    <span>Try it yourself</span>
                  </button>
                ) : null}
                <button
                  type="button"
                  className={cx(styles.btn, trying ? styles.ghost : styles.try, styles.replay)}
                  onClick={() => {
                    setTrying(false);
                    setLiveKey((k) => k + 1);
                  }}
                >
                  <RotateCcw aria-hidden="true" />
                  <span>Replay</span>
                </button>
              </div>
              <div ref={stageRef} className={styles.stage}>
                {trying && current.tryHint ? (
                  <>
                    <current.Component key={`${current.id}-try-${liveKey}`} playKey={0} full />
                    <TryHint key={`hint-${current.id}-${liveKey}`} hint={current.tryHint} stageRef={stageRef} />
                  </>
                ) : (
                  <current.Component key={current.id} playKey={liveKey} full />
                )}
              </div>
            </div>,
            document.body,
          )
        : null}
    </section>
  );
}
