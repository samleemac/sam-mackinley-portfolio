"use client";

import { useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Maximize2, RotateCcw, X } from "lucide-react";
import { TemplatePills } from "@/components/TemplatePills";
import { cx } from "@/lib/cx";
import { ArchDemo, GlowDemo, PixelDemo, TiltStackDemo, type DemoProps } from "./SectionDemos";
import { RiseFastDemo, RiseStraightDemo, RiseTiltDemo, ShuffleDemo } from "./PageDemos";
import styles from "./TransitionGallery.module.css";

type Demo = {
  id: string;
  group: "section" | "page";
  title: string;
  tags: string[];
  desc: string;
  who: string;
  Component: ComponentType<DemoProps>;
};

const DEMOS: Demo[] = [
  {
    id: "arch",
    group: "section",
    title: "Arch reveal",
    tags: ["Scroll", "SVG edge"],
    desc: "The next section rises with a soft hump in its top edge that widens and flattens as it lands, while the photo behind scrolls at half speed.",
    who: "Hollow Pine, cabins in the woods",
    Component: ArchDemo,
  },
  {
    id: "tilt-stack",
    group: "section",
    title: "Tilted card stack",
    tags: ["Scroll", "3D"],
    desc: "A rounded card slides over a pinned dark section, tipped back and turned a few degrees, and straightens out as it settles on top.",
    who: "Quest & Cup, a board game café",
    Component: TiltStackDemo,
  },
  {
    id: "pixel",
    group: "section",
    title: "Pixel dissolve",
    tags: ["Scroll", "Canvas"],
    desc: "A band of square tiles in black, white, green and blue eats the line between a dark section and a white one, then thins out tile by tile.",
    who: "Northline Physio, a clinic",
    Component: PixelDemo,
  },
  {
    id: "glow",
    group: "section",
    title: "Glow dome",
    tags: ["Scroll", "SVG blur"],
    desc: "A black section rises as a tall dome wrapped in an ember glow, from peach to orange to deep red, until the whole screen is night.",
    who: "Ember & Oak, a wood-fired kitchen",
    Component: GlowDemo,
  },
  {
    id: "shuffle",
    group: "page",
    title: "Card shuffle",
    tags: ["Click", "0.9 s"],
    desc: "The page pulls in from the edges, slides sideways out of view as the next page follows it in, then grows back to full screen.",
    who: "Ferro & Lane, architects",
    Component: ShuffleDemo,
  },
  {
    id: "rise",
    group: "page",
    title: "Rise and reveal",
    tags: ["Click", "0.67 s"],
    desc: "The calm one. The next page rises from below with a straight edge while the old one drifts up into shadow, then the headline slides up line by line once it lands.",
    who: "Larkspur, an interior design studio",
    Component: RiseStraightDemo,
  },
  {
    id: "cover",
    group: "page",
    title: "Quick cover",
    tags: ["Click", "0.4 s"],
    desc: "The quick one. A thin white edge leads a dark page up in under half a second, with no headline reveal, and the content settles a touch after it lands.",
    who: "Larkspur, an interior design studio",
    Component: RiseFastDemo,
  },
  {
    id: "tilt-rise",
    group: "page",
    title: "Tilted rise",
    tags: ["Click", "0.67 s"],
    desc: "The angled one. The leading edge starts tilted, left side higher, and levels out three quarters of the way up, while the old page sinks hard into the dark.",
    who: "Larkspur, an interior design studio",
    Component: RiseTiltDemo,
  },
];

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

const GROUPS = [
  {
    id: "section" as const,
    title: "Section transitions",
    text: "Between one part of a page and the next. These follow the scroll, so try them with your own wheel or finger at full size.",
  },
  {
    id: "page" as const,
    title: "Page transitions",
    text: "Between pages. Click a link inside the demo and the next page takes over. The last three come from one agency site in the reel: the same rising page, tuned three ways.",
  },
];

export function TransitionGallery() {
  const [keys, setKeys] = useState<Record<string, number>>({});
  const [openId, setOpenId] = useState<string | null>(null);
  const [liveKey, setLiveKey] = useState(0);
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

  const open = useCallback((id: string) => {
    returnFocus.current = `tx-open-${id}`;
    setOpenId(id);
    setLiveKey((k) => k + 1);
  }, []);

  const close = useCallback(() => setOpenId(null), []);

  const step = useCallback(
    (delta: number) => {
      if (index < 0) return;
      const next = DEMOS[(index + delta + DEMOS.length) % DEMOS.length];
      returnFocus.current = `tx-open-${next.id}`;
      setOpenId(next.id);
      setLiveKey((k) => k + 1);
    },
    [index],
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
          <h1 className={`display-lg ${styles.heading}`}>Transitions that carry you through</h1>
          <p className="body-lg centered">
            Eight working transitions, between sections and between pages. Press the
            button inside each one, replay it, or open it full size and try it yourself.
          </p>
          <TemplatePills current="transitions" />
          <p className={styles.note}>The businesses in these demos are made up.</p>
        </header>

        {GROUPS.map((group) => (
          <div key={group.id} className={styles.group}>
            <div className={styles.groupHead}>
              <h2 className={styles.groupTitle}>{group.title}</h2>
              <p className={styles.groupText}>{group.text}</p>
            </div>
            <ul className={styles.grid}>
              {DEMOS.filter((d) => d.group === group.id).map((d) => (
                <li key={d.id} className={styles.card}>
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
                      <button
                        id={`tx-open-${d.id}`}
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
          <h2 className={styles.endTitle}>Want one on your site?</h2>
          <p className={styles.endText}>
            Tell me which one caught your eye and it gets built into your pages, in your
            colours, with a calm version for visitors who prefer less movement.
          </p>
          <Link
            className={cx(styles.btn, styles.try)}
            href={`/contact?note=${encodeURIComponent("I'd like page or section transitions like the ones on /transitions.")}`}
          >
            Start your brief
          </Link>
        </div>
      </div>

      {current
        ? createPortal(
            <div
              ref={dialogRef}
              className={styles.td}
              role="dialog"
              aria-modal="true"
              aria-labelledby="tx-td-title"
            >
              <div className={styles.bar}>
                <button type="button" className={styles.ib} onClick={close} aria-label="Close full size">
                  <X aria-hidden="true" />
                </button>
                <div className={styles.tdId}>
                  <p className={styles.tdCount}>
                    Transition {index + 1} of {DEMOS.length}
                  </p>
                  <h2 id="tx-td-title" ref={titleRef} tabIndex={-1} className={styles.tdTitle}>
                    {current.title}
                  </h2>
                </div>
                <div className={styles.tdNav}>
                  <button type="button" className={styles.ib} onClick={() => step(-1)} aria-label="Previous transition">
                    <ChevronLeft aria-hidden="true" />
                  </button>
                  <button type="button" className={styles.ib} onClick={() => step(1)} aria-label="Next transition">
                    <ChevronRight aria-hidden="true" />
                  </button>
                </div>
                <button
                  type="button"
                  className={cx(styles.btn, styles.try, styles.replay)}
                  onClick={() => setLiveKey((k) => k + 1)}
                >
                  <RotateCcw aria-hidden="true" />
                  <span>Replay</span>
                </button>
              </div>
              <div className={styles.stage}>
                <current.Component key={current.id} playKey={liveKey} full />
              </div>
            </div>,
            document.body,
          )
        : null}
    </section>
  );
}
