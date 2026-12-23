"use client";

/* eslint-disable @next/next/no-img-element -- demo screenshots, sized by their boxes */
import { useCallback, useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import { Ghost } from "../features/CursorDemos";
import {
  localPoint,
  useScriptedPointer,
  type PathPoint,
} from "../features/pointer";
import { reducedMotion } from "./motion";
import base from "./demos.module.css";
import s from "./studiopages.module.css";

const img = (path: string) => `/studio${path}`;

// Curves: a strong in-out for pages moving, a long soft landing for text.
const PAGE_EASE = "cubic-bezier(0.76, 0, 0.24, 1)";
const LAND_EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

type Box = { x: number; y: number; w: number; h: number };

/** An element's box in the frame's own pixels, from its layout (transforms ignored). */
function layoutBox(el: HTMLElement): Box {
  return {
    x: el.offsetLeft,
    y: el.offsetTop,
    w: el.offsetWidth,
    h: el.offsetHeight,
  };
}

/** Animations that hold their end state until the transition tidies up. */
function play(el: Element, frames: Keyframe[], opts: KeyframeAnimationOptions) {
  return el.animate(frames, { fill: "both", ...opts });
}

/** Text that slides up into place, line by line, once a page has landed. */
function revealText(layer: HTMLElement, delay = 0) {
  const lines = Array.from(
    layer.querySelectorAll<HTMLElement>("[data-line] > span"),
  );
  const bits = Array.from(layer.querySelectorAll<HTMLElement>("[data-fade]"));
  const anims = [
    ...lines.map((el, i) =>
      el.animate(
        [
          { transform: "translate3d(0, 108%, 0) rotate(2deg)" },
          { transform: "none" },
        ],
        {
          delay: delay + i * 85,
          duration: 900,
          easing: LAND_EASE,
          fill: "backwards",
        },
      ),
    ),
    ...bits.map((el, i) =>
      el.animate(
        [
          { opacity: 0, transform: "translate3d(0, 1.6cqh, 0)" },
          { opacity: 1, transform: "none" },
        ],
        {
          delay: delay + 180 + lines.length * 60 + i * 70,
          duration: 700,
          easing: LAND_EASE,
          fill: "backwards",
        },
      ),
    ),
  ];
  return () => anims.forEach((a) => a.cancel());
}

/* ------------------------------------------------------------------ */
/* Rise and reveal: click a project and its picture grows into the     */
/* next page's hero while that page rises underneath, rounded at the   */
/* top, and the old page sinks back into the dark. The headline then   */
/* slides up line by line. Going back reverses it into the same card.  */
/* ------------------------------------------------------------------ */

const PROJECTS = [
  {
    name: "Yoyogi",
    type: "Concept site · coffee and matcha, Madrid",
    image: "/work/yoyogi.jpg",
    lines: ["Coffee and matcha,", "menu first."],
    text: "Both shops, the menu and a matcha grade picker, quick to load on the walk over.",
  },
  {
    name: "Elle Vie",
    type: "Hair and beauty, Belper",
    image: "/work/ellevie.jpg",
    lines: ["A calm front door", "for a busy salon."],
    text: "Booking is the first thing you can do, with prices and the team a scroll away.",
  },
  {
    name: "TORC",
    type: "Outdoor trips",
    image: "/work/torc.jpg",
    lines: ["Trips that start", "before you leave."],
    text: "A brand-led landing page for guided days outdoors, with dates and booking up front.",
  },
  {
    name: "Routes2Change",
    type: "Wellbeing organisation",
    image: "/work/routes2change.jpg",
    lines: ["Warm, clear and", "easy to reach."],
    text: "A multi-page site written for the people it helps, and simple for the team to update.",
  },
];

type View = { kind: "index" } | { kind: "project"; i: number };

const REVEAL_PATH: PathPoint[] = [
  { x: 0.86, y: 0.9 },
  { x: 0.62, y: 0.55, hold: 250 },
  { x: 0.38, y: 0.5, hold: 450 },
];

export function RevealDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const indexRef = useRef<HTMLDivElement>(null);
  const indexVeil = useRef<HTMLDivElement>(null);
  const cards = useRef<Array<HTMLDivElement | null>>([]);
  const layers = useRef<Array<HTMLDivElement | null>>([]);
  const view = useRef<View>({ kind: "index" });
  const busy = useRef(false);
  const tidy = useRef<() => void>(() => {});
  const [current, setCurrent] = useState<View>({ kind: "index" });

  const parts = (i: number) => {
    const layer = layers.current[i];
    return {
      layer,
      hero: layer?.querySelector<HTMLElement>("[data-hero]") ?? null,
      heroImg: layer?.querySelector<HTMLElement>("[data-hero] img") ?? null,
      veil: layer?.querySelector<HTMLElement>("[data-veil]") ?? null,
    };
  };

  // Puts every layer in its resting place for a view.
  const settle = useCallback((v: View) => {
    tidy.current();
    tidy.current = () => {};
    busy.current = false;
    view.current = v;
    setCurrent(v);
    const index = indexRef.current;
    if (index) {
      index.style.visibility = v.kind === "index" ? "visible" : "hidden";
      index.getAnimations().forEach((a) => a.cancel());
    }
    indexVeil.current?.getAnimations().forEach((a) => a.cancel());
    cards.current.forEach((c) => {
      if (!c) return;
      c.style.visibility = "";
      c.querySelector<HTMLElement>("[data-pic]")?.style.setProperty("visibility", "");
    });
    layers.current.forEach((layer, i) => {
      if (!layer) return;
      const on = v.kind === "project" && v.i === i;
      layer.style.visibility = on ? "visible" : "hidden";
      layer.style.zIndex = on ? "2" : "1";
      layer.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      const hero = layer.querySelector<HTMLElement>("[data-hero]");
      if (hero) hero.style.visibility = "";
    });
    frameRef.current
      ?.querySelectorAll("[data-clone]")
      .forEach((n) => n.remove());
  }, []);

  /** A copy of a picture that flies between a card and a hero. */
  const flyPicture = (
    src: string,
    from: Box,
    to: Box,
    radius: [number, number],
    duration: number,
  ) => {
    const frame = frameRef.current!;
    const box = document.createElement("div");
    box.dataset.clone = "";
    box.className = s.rClone;
    const pic = document.createElement("img");
    pic.src = img(src);
    pic.alt = "";
    box.appendChild(pic);
    frame.appendChild(box);
    const a = play(
      box,
      [
        {
          left: `${from.x}px`,
          top: `${from.y}px`,
          width: `${from.w}px`,
          height: `${from.h}px`,
          borderRadius: `${radius[0]}px`,
        },
        {
          left: `${to.x}px`,
          top: `${to.y}px`,
          width: `${to.w}px`,
          height: `${to.h}px`,
          borderRadius: `${radius[1]}px`,
        },
      ],
      { duration, easing: PAGE_EASE },
    );
    // The picture inside eases its own zoom, so it feels lit from within.
    const growing = to.w > from.w;
    const b = play(
      pic,
      [
        { transform: growing ? "scale(1.18)" : "scale(1)" },
        { transform: growing ? "scale(1)" : "scale(1.12)" },
      ],
      {
        duration: duration * 1.1,
        easing: LAND_EASE,
      },
    );
    return {
      done: a.finished,
      cancel: () => (a.cancel(), b.cancel(), box.remove()),
    };
  };

  const openProject = useCallback(
    (i: number) => {
      const frame = frameRef.current;
      const index = indexRef.current;
      const card = cards.current[i];
      const { layer, hero } = parts(i);
      const from = view.current;
      if (busy.current || !frame || !layer || !hero) return;
      if (from.kind === "project" && from.i === i) return;
      busy.current = true;
      setCurrent({ kind: "project", i });
      if (reducedMotion()) {
        settle({ kind: "project", i });
        return;
      }
      const W = frame.clientWidth;
      const H = frame.clientHeight;
      const R = W * 0.03;
      layer.style.visibility = "visible";
      layer.style.zIndex = "5";
      const stops: Array<() => void> = [];
      const D = 1000;

      const rise = play(
        layer,
        [
          {
            transform: `translate3d(0, ${H}px, 0)`,
            borderRadius: `${R}px ${R}px 0 0`,
          },
          { transform: "none", borderRadius: "0px" },
        ],
        {
          duration: D,
          easing: PAGE_EASE,
        },
      );
      stops.push(() => rise.cancel());

      // What sinks back: the index, or the project you were on.
      const sinking = from.kind === "index" ? index : layers.current[from.i];
      const sinkVeil =
        from.kind === "index" ? indexVeil.current : parts(from.i).veil;
      if (sinking) {
        const sa = play(
          sinking,
          [
            { transform: "none", borderRadius: "0px" },
            {
              transform: `translate3d(0, ${-H * 0.06}px, 0) scale(0.92)`,
              borderRadius: `${R * 0.8}px`,
            },
          ],
          {
            duration: D,
            easing: PAGE_EASE,
          },
        );
        stops.push(() => sa.cancel());
      }
      if (sinkVeil) {
        const va = play(sinkVeil, [{ opacity: 0 }, { opacity: 0.6 }], {
          duration: D,
          easing: PAGE_EASE,
        });
        stops.push(() => va.cancel());
      }

      let done: Promise<unknown>;
      if (from.kind === "index" && card) {
        // The card's picture grows into the hero as the page comes up.
        const pic = card.querySelector<HTMLElement>("[data-pic]")!;
        hero.style.visibility = "hidden";
        pic.style.visibility = "hidden";
        const fly = flyPicture(
          PROJECTS[i].image,
          layoutBox(pic),
          layoutBox(hero),
          [W * 0.006, W * 0.008],
          D,
        );
        stops.push(fly.cancel);
        done = fly.done;
      } else {
        // From another project: the new hero drifts down into place inside
        // the rising page, so the picture has depth.
        const heroImg = parts(i).heroImg;
        if (heroImg) {
          const ha = play(
            heroImg,
            [
              { transform: "translate3d(0, -22%, 0) scale(1.2)" },
              { transform: "none" },
            ],
            { duration: D * 1.15, easing: LAND_EASE },
          );
          stops.push(() => ha.cancel());
        }
        done = new Promise((r) => window.setTimeout(r, D));
      }

      const stopText = revealText(layer, D * 0.72);
      tidy.current = () => {
        stops.forEach((f) => f());
      };
      done.then(() => {
        if (view.current !== from) return;
        tidy.current();
        tidy.current = () => {};
        // Keep the text reveal running; everything else rests.
        busy.current = false;
        view.current = { kind: "project", i };
        if (index) index.style.visibility = "hidden";
        if (card) card.style.visibility = "";
        card
          ?.querySelector<HTMLElement>("[data-pic]")
          ?.style.setProperty("visibility", "");
        hero.style.visibility = "";
        layers.current.forEach((l, j) => {
          if (!l) return;
          l.style.visibility = j === i ? "visible" : "hidden";
          l.style.zIndex = j === i ? "2" : "1";
        });
        frame.querySelectorAll("[data-clone]").forEach((n) => n.remove());
        tidy.current = stopText;
      });
    },
    [settle],
  );

  const backToIndex = useCallback(() => {
    const frame = frameRef.current;
    const index = indexRef.current;
    const from = view.current;
    if (busy.current || !frame || !index || from.kind !== "project") return;
    const { layer, hero } = parts(from.i);
    const card = cards.current[from.i];
    const pic = card?.querySelector<HTMLElement>("[data-pic]");
    if (!layer || !hero || !pic) return;
    busy.current = true;
    tidy.current();
    setCurrent({ kind: "index" });
    if (reducedMotion()) {
      settle({ kind: "index" });
      return;
    }
    const W = frame.clientWidth;
    const H = frame.clientHeight;
    const R = W * 0.03;
    const D = 900;
    index.style.visibility = "visible";
    pic.style.visibility = "hidden";
    hero.style.visibility = "hidden";
    const anims = [
      play(
        layer,
        [
          { transform: "none", borderRadius: "0px" },
          {
            transform: `translate3d(0, ${H}px, 0)`,
            borderRadius: `${R}px ${R}px 0 0`,
          },
        ],
        { duration: D, easing: PAGE_EASE },
      ),
      play(
        index,
        [
          {
            transform: `translate3d(0, ${-H * 0.06}px, 0) scale(0.92)`,
            borderRadius: `${R * 0.8}px`,
          },
          { transform: "none", borderRadius: "0px" },
        ],
        { duration: D, easing: PAGE_EASE },
      ),
      play(indexVeil.current!, [{ opacity: 0.6 }, { opacity: 0 }], {
        duration: D,
        easing: PAGE_EASE,
      }),
    ];
    // The hero flies back into the card it came from.
    const fly = flyPicture(
      PROJECTS[from.i].image,
      layoutBox(hero),
      layoutBox(pic),
      [W * 0.008, W * 0.006],
      D,
    );
    tidy.current = () => {
      anims.forEach((a) => a.cancel());
      fly.cancel();
    };
    fly.done.then(() => {
      if (view.current !== from) return;
      settle({ kind: "index" });
    });
  }, [settle]);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => settle({ kind: "index" }), 0);
    return () => window.clearTimeout(id);
  }, [playKey, settle]);

  useEffect(() => () => tidy.current(), []);

  useScriptedPointer(
    frameRef,
    ghostRef,
    REVEAL_PATH,
    700,
    playKey,
    () => {},
    () => openProject(1),
  );

  const onIndex = current.kind === "index";

  return (
    <div ref={frameRef} className={cx(base.frame, s.r)}>
      <nav className={s.rNav}>
        <b>Sam MacKinley</b>
        <span>
          <button
            type="button"
            aria-current={onIndex ? "page" : undefined}
            onClick={backToIndex}
          >
            Work
          </button>
          <span>Galicia, Spain</span>
        </span>
      </nav>

      <div ref={indexRef} className={s.rIndex}>
        <div className={s.rHead}>
          <h3>Selected work</h3>
          <p>Four recent sites, each built for the people who use it.</p>
        </div>
        <div className={s.rGrid}>
          {PROJECTS.map((p, i) => (
            <div
              key={p.name}
              ref={(el) => {
                cards.current[i] = el;
              }}
              className={s.rCard}
              role="button"
              tabIndex={0}
              onClick={() => openProject(i)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openProject(i);
                }
              }}
            >
              <div data-pic className={s.rPic}>
                <img src={img(p.image)} alt="" />
                <span className={s.rView}>View ↗</span>
              </div>
              <p className={s.rName}>
                <span>{p.name}</span>
                <i>{String(i + 1).padStart(2, "0")}</i>
              </p>
              <p className={s.rType}>{p.type}</p>
            </div>
          ))}
        </div>
        <div ref={indexVeil} className={s.rVeil} />
      </div>

      {PROJECTS.map((p, i) => (
        <div
          key={p.name}
          ref={(el) => {
            layers.current[i] = el;
          }}
          className={s.rProject}
          style={{ visibility: "hidden", zIndex: 1 }}
        >
          <div data-hero className={s.rHero}>
            <img src={img(p.image)} alt="" />
          </div>
          <div className={s.rBody}>
            <div>
              <p className={s.rKicker} data-fade>
                {String(i + 1).padStart(2, "0")} / 04 · {p.type}
              </p>
              <h3 className={s.rTitle}>
                {p.lines.map((line) => (
                  <span key={line} data-line className={s.rLine}>
                    <span>{line}</span>
                  </span>
                ))}
              </h3>
            </div>
            <div className={s.rSide}>
              <p data-fade>{p.text}</p>
              <span className={s.rActs} data-fade>
                <button type="button" className={s.rBack} onClick={backToIndex}>
                  ← All work
                </button>
                <button
                  type="button"
                  className={s.rNext}
                  onClick={() => openProject((i + 1) % PROJECTS.length)}
                >
                  Next: {PROJECTS[(i + 1) % PROJECTS.length].name} →
                </button>
              </span>
            </div>
          </div>
          <div data-veil className={s.rVeil} />
        </div>
      ))}
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Quick cover: the next page's colour bursts out from exactly where   */
/* you clicked, its name flicks up in the middle, then the colour      */
/* lifts away upward and the new page settles in. All under a second.  */
/* ------------------------------------------------------------------ */

type CoverPage = "home" | "work" | "plans" | "contact";

const COVER_PAGES: Record<
  CoverPage,
  { label: string; bg: string; ink: string }
> = {
  home: { label: "Home", bg: "#f4efe6", ink: "#1a1816" },
  work: { label: "Work", bg: "#161413", ink: "#efe9df" },
  plans: { label: "Plans", bg: "#d9f871", ink: "#17210a" },
  contact: { label: "Contact", bg: "#ee4f9c", ink: "#ffffff" },
};
const COVER_ORDER: CoverPage[] = ["home", "work", "plans", "contact"];

const COVER_PATH: PathPoint[] = [
  { x: 0.6, y: 0.92 },
  { x: 0.3, y: 0.82, hold: 200 },
  { x: 0.14, y: 0.765, hold: 400 },
];

export function CoverDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const pageRef = useRef<CoverPage>("home");
  const busy = useRef(false);
  const stopAll = useRef<() => void>(() => {});
  const [page, setPage] = useState<CoverPage>("home");
  const [dest, setDest] = useState<CoverPage>("work");

  const layerOf = (id: CoverPage) =>
    frameRef.current?.querySelector<HTMLElement>(`[data-cover-page="${id}"]`) ??
    null;

  const showOnly = useCallback((id: CoverPage) => {
    COVER_ORDER.forEach((p) => {
      const el = frameRef.current?.querySelector<HTMLElement>(
        `[data-cover-page="${p}"]`,
      );
      if (el) el.style.visibility = p === id ? "visible" : "hidden";
    });
  }, []);

  const reset = useCallback(() => {
    stopAll.current();
    stopAll.current = () => {};
    busy.current = false;
    pageRef.current = "home";
    setPage("home");
    showOnly("home");
    const cover = coverRef.current;
    if (cover) cover.style.visibility = "hidden";
  }, [showOnly]);

  const go = useCallback(
    (to: CoverPage, x: number, y: number) => {
      const frame = frameRef.current;
      const cover = coverRef.current;
      const label = labelRef.current;
      if (busy.current || !frame || !cover || !label || to === pageRef.current)
        return;
      busy.current = true;
      setDest(to);
      if (reducedMotion()) {
        pageRef.current = to;
        setPage(to);
        showOnly(to);
        busy.current = false;
        return;
      }
      const W = frame.clientWidth;
      const H = frame.clientHeight;
      // Big enough to reach the farthest corner from the click.
      const R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 2;
      const { bg, ink } = COVER_PAGES[to];
      cover.style.background = bg;
      cover.style.color = ink;
      cover.style.visibility = "visible";
      const letters = Array.from(label.children) as HTMLElement[];

      const burst = play(
        cover,
        [
          { clipPath: `circle(0px at ${x}px ${y}px)` },
          { clipPath: `circle(${R}px at ${x}px ${y}px)` },
        ],
        {
          duration: 420,
          easing: "cubic-bezier(0.65, 0, 0.25, 1)",
        },
      );
      const inLetters = letters.map((el, i) =>
        play(
          el,
          [{ transform: "translate3d(0, 110%, 0)" }, { transform: "none" }],
          { delay: 130 + i * 22, duration: 380, easing: LAND_EASE },
        ),
      );
      const running: Animation[] = [burst, ...inLetters];
      stopAll.current = () => running.forEach((a) => a.cancel());

      burst.finished
        .then(() => {
          // Swap pages under the full cover, then lift it away.
          pageRef.current = to;
          setPage(to);
          showOnly(to);
          const inner =
            layerOf(to)?.querySelector<HTMLElement>("[data-settle]");
          const lift = play(
            cover,
            [{ clipPath: "inset(0 0 0 0)" }, { clipPath: "inset(0 0 100% 0)" }],
            {
              delay: 140,
              duration: 460,
              easing: "cubic-bezier(0.7, 0, 0.2, 1)",
            },
          );
          const outLetters = letters.map((el, i) =>
            play(
              el,
              [
                { transform: "none" },
                { transform: "translate3d(0, -110%, 0)" },
              ],
              {
                delay: 90 + i * 18,
                duration: 300,
                easing: "cubic-bezier(0.5, 0, 0.75, 0)",
              },
            ),
          );
          const settleIn = inner
            ? inner.animate(
                [
                  {
                    transform: "translate3d(0, 6cqh, 0) scale(0.985)",
                    opacity: 0.2,
                  },
                  { transform: "none", opacity: 1 },
                ],
                {
                  delay: 240,
                  duration: 720,
                  easing: LAND_EASE,
                  fill: "backwards",
                },
              )
            : null;
          burst.cancel();
          running.push(lift, ...outLetters, ...(settleIn ? [settleIn] : []));
          return lift.finished;
        })
        .then(() => {
          cover.style.visibility = "hidden";
          running.forEach(
            (a) => a !== null && a.playState !== "running" && a.cancel(),
          );
          letters.forEach((el) =>
            el.getAnimations().forEach((a) => a.cancel()),
          );
          cover.getAnimations().forEach((a) => a.cancel());
          busy.current = false;
        })
        .catch(() => {});
    },
    [showOnly],
  );

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(reset, 0);
    return () => window.clearTimeout(id);
  }, [playKey, reset]);

  useEffect(() => () => stopAll.current(), []);

  // Every link names where it goes; the burst starts where you pressed.
  const onLink = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      const to = e.currentTarget.dataset.to as CoverPage;
      const frame = frameRef.current;
      if (!frame || !to) return;
      let p = localPoint(frame, e.clientX, e.clientY);
      if (!e.clientX && !e.clientY) {
        // Keyboard: start from the middle of the link.
        const r = e.currentTarget.getBoundingClientRect();
        p = localPoint(frame, r.left + r.width / 2, r.top + r.height / 2);
      }
      go(to, p.x, p.y);
    },
    [go],
  );

  useScriptedPointer(
    frameRef,
    ghostRef,
    COVER_PATH,
    650,
    playKey,
    () => {},
    () => {
      const frame = frameRef.current;
      if (!frame) return;
      const last = COVER_PATH[COVER_PATH.length - 1];
      go("work", last.x * frame.offsetWidth, last.y * frame.offsetHeight);
    },
  );

  const ink = COVER_PAGES[page].ink;

  return (
    <div
      ref={frameRef}
      className={cx(base.frame, s.q, full && s.qFull)}
      style={{ background: COVER_PAGES[page].bg }}
    >
      <nav className={s.qNav} style={{ color: ink }}>
        <b>Sam MacKinley</b>
        <span>
          {COVER_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              aria-current={page === id ? "page" : undefined}
              data-to={id}
              onClick={onLink}
            >
              {COVER_PAGES[id].label}
            </button>
          ))}
        </span>
      </nav>

      <section
        data-cover-page="home"
        className={s.qPage}
        style={{ background: COVER_PAGES.home.bg, color: COVER_PAGES.home.ink }}
      >
        <div data-settle className={s.qInner}>
          <p className={s.qEyebrow}>Web design, Galicia, Spain</p>
          <h3 className={s.qHuge}>
            Sites that look sharp
            <br />
            and work hard.
          </h3>
          <p className={s.qText}>
            Design, build, hosting and care for small businesses, from one
            person who answers.
          </p>
          <span className={s.qActs}>
            <button
              type="button"
              data-cta
              className={s.qBtn}
              data-to="work"
              onClick={onLink}
            >
              See the work →
            </button>
            <button
              type="button"
              className={s.qLink}
              data-to="plans"
              onClick={onLink}
            >
              How it works
            </button>
          </span>
        </div>
      </section>

      <section
        data-cover-page="work"
        className={s.qPage}
        style={{
          background: COVER_PAGES.work.bg,
          color: COVER_PAGES.work.ink,
          visibility: "hidden",
        }}
      >
        <div data-settle className={s.qInner}>
          <p className={s.qEyebrow}>Recent work</p>
          <div className={s.qShots}>
            {[
              ["Yoyogi (concept)", "/work/yoyogi.jpg"],
              ["Elle Vie", "/work/ellevie.jpg"],
              ["James Agro", "/work/james.jpg"],
            ].map(([name, src]) => (
              <figure key={name}>
                <img src={img(src)} alt="" />
                <figcaption>{name}</figcaption>
              </figure>
            ))}
          </div>
          <span className={s.qActs}>
            <button
              type="button"
              className={s.qBtn}
              data-to="plans"
              onClick={onLink}
            >
              See the plans →
            </button>
          </span>
        </div>
      </section>

      <section
        data-cover-page="plans"
        className={s.qPage}
        style={{
          background: COVER_PAGES.plans.bg,
          color: COVER_PAGES.plans.ink,
          visibility: "hidden",
        }}
      >
        <div data-settle className={s.qInner}>
          <p className={s.qEyebrow}>Plans</p>
          <h3 className={s.qBig}>Three ways to work together</h3>
          <div className={s.qPlans}>
            {[
              ["One-page site", "Everything on one well-made page."],
              ["Full website", "Room for services, work and news."],
              [
                "Monthly partner",
                "Hosting, SEO and build hours, looked after.",
              ],
            ].map(([t, d]) => (
              <div key={t}>
                <b>{t}</b>
                <span>{d}</span>
              </div>
            ))}
          </div>
          <span className={s.qActs}>
            <button
              type="button"
              className={s.qBtn}
              data-to="contact"
              onClick={onLink}
            >
              Get in touch →
            </button>
          </span>
        </div>
      </section>

      <section
        data-cover-page="contact"
        className={s.qPage}
        style={{
          background: COVER_PAGES.contact.bg,
          color: COVER_PAGES.contact.ink,
          visibility: "hidden",
        }}
      >
        <div data-settle className={s.qInner}>
          <p className={s.qEyebrow}>Contact</p>
          <h3 className={s.qGiant}>Let&rsquo;s talk</h3>
          <p className={s.qMail}>samleemac@outlook.com</p>
          <span className={s.qActs}>
            <button
              type="button"
              className={s.qBtn}
              data-to="home"
              onClick={onLink}
            >
              Back home →
            </button>
          </span>
        </div>
      </section>

      <div ref={coverRef} className={s.qCover} aria-hidden="true">
        <span ref={labelRef} key={dest} className={s.qLabel}>
          {Array.from(COVER_PAGES[dest].label).map((ch, i) => (
            <span key={i}>{ch}</span>
          ))}
        </span>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
