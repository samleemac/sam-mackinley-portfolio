"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { bezier, clamp, reducedMotion, tween } from "./motion";
import type { DemoProps } from "./SectionDemos";
import s from "./demos.module.css";

function fade(outEl: HTMLElement, inEl: HTMLElement, done: () => void) {
  inEl.style.visibility = "visible";
  inEl.style.zIndex = "3";
  const a = inEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
  a.onfinish = done;
  return () => a.cancel();
}

/* ------------------------------------------------------------------ */
/* P1. Card shuffle: the page pulls in from the edges, slides sideways */
/* out of view while the next page follows, then grows to full bleed.  */
/* ------------------------------------------------------------------ */

type ShufflePage = "work" | "about";
const SHUFFLE_ORDER: ShufflePage[] = ["work", "about"];
const SLIDE_EASE = "cubic-bezier(0.3, 0, 0.2, 1)";

export function ShuffleDemo({ playKey }: DemoProps) {
  const [page, setPage] = useState<ShufflePage>("about");
  const pageRef = useRef<ShufflePage>("about");
  const busy = useRef(false);
  const anims = useRef<Animation[]>([]);
  const slides = useRef<Record<ShufflePage, HTMLDivElement | null>>({ work: null, about: null });
  const sheets = useRef<Record<ShufflePage, HTMLDivElement | null>>({ work: null, about: null });

  const reset = useCallback((to: ShufflePage) => {
    anims.current.forEach((a) => a.cancel());
    anims.current = [];
    busy.current = false;
    SHUFFLE_ORDER.forEach((id) => {
      const slide = slides.current[id];
      if (slide) {
        slide.style.visibility = id === to ? "visible" : "hidden";
        slide.style.zIndex = id === to ? "2" : "1";
      }
    });
    pageRef.current = to;
    setPage(to);
  }, []);

  const go = useCallback(
    (to: ShufflePage) => {
      const from = pageRef.current;
      if (busy.current || to === from) return;
      const outSlide = slides.current[from];
      const inSlide = slides.current[to];
      const outSheet = sheets.current[from];
      const inSheet = sheets.current[to];
      if (!outSlide || !inSlide || !outSheet || !inSheet) return;
      busy.current = true;
      pageRef.current = to;
      setPage(to);
      if (reducedMotion()) {
        fade(outSlide, inSlide, () => reset(to));
        return;
      }
      // Going forward the next page comes in from the right.
      const dir = SHUFFLE_ORDER.indexOf(to) > SHUFFLE_ORDER.indexOf(from) ? 1 : -1;
      inSlide.style.visibility = "visible";
      inSlide.style.zIndex = "3";
      const off = `${104 * dir}%`;
      const list = [
        // 1. Pull in from the edges (0-170 ms).
        outSheet.animate([{ transform: "scale(1)" }, { transform: "scale(0.9)" }], {
          duration: 170,
          easing: "cubic-bezier(0.45, 0, 0.55, 1)",
          fill: "forwards",
        }),
        // 2. Slide sideways together (120-540 ms), fast start, long glide.
        outSlide.animate([{ transform: "translateX(0)" }, { transform: `translateX(${104 * -dir}%)` }], {
          delay: 120,
          duration: 420,
          easing: SLIDE_EASE,
          fill: "forwards",
        }),
        inSlide.animate([{ transform: `translateX(${off})` }, { transform: "translateX(0)" }], {
          delay: 120,
          duration: 420,
          easing: SLIDE_EASE,
          fill: "both",
        }),
        // 3. Grow back to full bleed (470-900 ms), decelerating.
        inSheet.animate([{ transform: "scale(0.9)" }, { transform: "scale(1)" }], {
          delay: 470,
          duration: 430,
          easing: "cubic-bezier(0.2, 0.7, 0.2, 1)",
          fill: "both",
        }),
      ];
      anims.current = list;
      list[3].onfinish = () => reset(to);
    },
    [reset],
  );

  useEffect(() => {
    if (!playKey) return;
    const first = window.setTimeout(() => reset("about"), 0);
    const timer = window.setTimeout(() => go("work"), 450);
    return () => {
      window.clearTimeout(first);
      window.clearTimeout(timer);
    };
  }, [playKey, go, reset]);

  useEffect(() => () => anims.current.forEach((a) => a.cancel()), []);

  const other: ShufflePage = page === "about" ? "work" : "about";

  return (
    <div className={cx(s.frame, s.p1)}>
      <header className={s.p1top}>
        <button type="button" onClick={() => go(other)}>
          Menu
        </button>
        <b>Ferro &amp; Lane</b>
        <button type="button" className={s.p1link} onClick={() => go(other)}>
          {page === "about" ? "Work" : "About"}
        </button>
      </header>
      <div className={s.p1stage}>
        <div
          ref={(n) => {
            slides.current.work = n;
          }}
          className={s.p1slide}
          style={{ visibility: "hidden" }}
        >
          <div
            ref={(n) => {
              sheets.current.work = n;
            }}
            className={s.p1sheet}
          >
            <div className={s.p1work}>
              <div className={s.p1orange}>
                <h3>
                  Work
                  <br />
                  archive
                </h3>
                <span>42 houses, 2009 to now</span>
              </div>
              <ol className={s.p1list}>
                <li>Quarry House, Peak District</li>
                <li>The Long Barn, Suffolk</li>
                <li>Tide Cottage, Whitby</li>
                <li>Two Yards, Sheffield</li>
              </ol>
              <button type="button" className={s.p1btn} onClick={() => go("about")}>
                Who we are →
              </button>
            </div>
          </div>
        </div>
        <div
          ref={(n) => {
            slides.current.about = n;
          }}
          className={s.p1slide}
          style={{ zIndex: 2 }}
        >
          <div
            ref={(n) => {
              sheets.current.about = n;
            }}
            className={s.p1sheet}
          >
            <div className={s.p1about}>
              <p className={s.p1eyebrow}>About</p>
              <div className={s.p1portrait} aria-hidden="true">
                <i />
              </div>
              <p className={s.p1bio}>
                Two architects, one drawing board. We design small homes that are easy to heat,
                easy to live in and hard to leave.
              </p>
              <button type="button" className={s.p1btn} onClick={() => go("work")}>
                See the work archive →
              </button>
            </div>
          </div>
        </div>
      </div>
      <footer className={s.p1bottom}>
        <span>Timeline</span>
        <span>People</span>
      </footer>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* P2-P4. Rising pages: the next page rises from the bottom over the   */
/* current one (straight or tilted edge), its content revealed more    */
/* than moved, while the old page drifts up and darkens.               */
/* ------------------------------------------------------------------ */

type RisePage = "home" | "project" | "news";

export type RisePreset = {
  start: RisePage;
  target: RisePage;
  duration: number;
  ease: [number, number, number, number];
  // Starting tilt of the leading edge in degrees (left side higher).
  tilt: number;
  // How far the old page drifts up, as a fraction of the edge's travel.
  outShift: number;
  darken: number;
  // How far the new page's content travels, as a fraction of the edge's.
  inner: number;
  reveal: boolean;
  settle?: boolean;
  // A thin, slightly slanted white edge leads the page in (reel frames 118-121).
  sliver?: boolean;
};

export const RISE_STRAIGHT: RisePreset = {
  start: "project",
  target: "home",
  duration: 670,
  ease: [0.3, 0.2, 0.2, 1],
  tilt: 0,
  outShift: 0.12,
  darken: 0.4,
  inner: 0.3,
  reveal: true,
};

export const RISE_FAST: RisePreset = {
  start: "home",
  target: "news",
  duration: 400,
  ease: [0.3, 0, 0.5, 1],
  tilt: 0,
  outShift: 0.2,
  darken: 0.5,
  inner: 0.3,
  reveal: false,
  settle: true,
  sliver: true,
};

export const RISE_TILT: RisePreset = {
  start: "news",
  target: "home",
  duration: 670,
  ease: [0.4, 0, 0.1, 1],
  tilt: 2.6,
  outShift: 0.4,
  darken: 0.55,
  inner: 0.25,
  reveal: true,
};

const RISE_PAGES: RisePage[] = ["home", "project", "news"];

function RiseSite({ playKey, preset }: DemoProps & { preset: RisePreset }) {
  const [page, setPage] = useState<RisePage>(preset.start);
  const pageRef = useRef<RisePage>(preset.start);
  const busy = useRef(false);
  const cancel = useRef<() => void>(() => {});
  const frameRef = useRef<HTMLDivElement>(null);
  // Each page's layer, its content and its darkening veil.
  const parts = useCallback((id: RisePage) => {
    const layer = frameRef.current?.querySelector<HTMLDivElement>(`[data-layer="${id}"]`) ?? null;
    return {
      layer,
      inner: layer?.querySelector<HTMLDivElement>("[data-inner]") ?? null,
      veil: layer?.querySelector<HTMLDivElement>("[data-veil]") ?? null,
    };
  }, []);

  const settleTo = useCallback((to: RisePage) => {
    busy.current = false;
    RISE_PAGES.forEach((id) => {
      const { layer, inner, veil } = parts(id);
      if (layer) {
        layer.style.visibility = id === to ? "visible" : "hidden";
        layer.style.zIndex = id === to ? "2" : "1";
        layer.style.clipPath = "";
        layer.style.transform = "";
      }
      if (inner) inner.style.transform = "";
      if (veil) veil.style.opacity = "0";
    });
    const sliver = frameRef.current?.querySelector<HTMLElement>("[data-sliver]");
    if (sliver) sliver.style.opacity = "0";
  }, [parts]);

  const reset = useCallback(
    (to: RisePage) => {
      cancel.current();
      cancel.current = () => {};
      pageRef.current = to;
      setPage(to);
      settleTo(to);
      frameRef.current?.querySelectorAll<HTMLElement>(`.${s.p2line} > span`).forEach((el) => {
        el.getAnimations().forEach((a) => a.cancel());
      });
    },
    [settleTo],
  );

  const go = useCallback(
    (to: RisePage) => {
      const from = pageRef.current;
      const frame = frameRef.current;
      if (busy.current || to === from || !frame) return;
      const { layer: outLayer, veil: outVeil } = parts(from);
      const { layer: inLayer, inner: inInner } = parts(to);
      if (!outLayer || !inLayer || !inInner || !outVeil) return;
      busy.current = true;
      pageRef.current = to;
      setPage(to);
      if (reducedMotion()) {
        cancel.current = fade(outLayer, inLayer, () => settleTo(to));
        return;
      }
      const W = frame.clientWidth;
      const H = frame.clientHeight;
      const lines = Array.from(inLayer.querySelectorAll<HTMLElement>(`.${s.p2line} > span`));
      if (preset.reveal) lines.forEach((l) => (l.style.transform = "translateY(110%)"));
      inLayer.style.visibility = "visible";
      inLayer.style.zIndex = "3";
      const tan = Math.tan((preset.tilt * Math.PI) / 180);
      const sliver = preset.sliver ? frame.querySelector<HTMLElement>("[data-sliver]") : null;
      const stop = tween({
        duration: preset.duration,
        ease: bezier(...preset.ease),
        onUpdate: (v) => {
          const edge = (1 - v) * H;
          // The tilt holds while the page is low, then straightens by 75 %.
          const half = tan * clamp((0.75 - v) / 0.45) * (W / 2);
          inLayer.style.clipPath = `polygon(0 ${(edge - half).toFixed(1)}px, 100% ${(edge + half).toFixed(1)}px, 100% 100%, 0 100%)`;
          inInner.style.transform = `translate3d(0, ${(edge * preset.inner).toFixed(1)}px, 0)`;
          outLayer.style.transform = `translate3d(0, ${(-v * H * preset.outShift).toFixed(1)}px, 0)`;
          outVeil.style.opacity = String(v * preset.darken);
          if (sliver) {
            sliver.style.transform = `translate3d(0, ${(edge - 3).toFixed(1)}px, 0) rotate(-0.6deg)`;
            sliver.style.opacity = String(clamp(1 - (v - 0.12) / 0.2));
          }
        },
        onDone: () => {
          settleTo(to);
          if (preset.settle) {
            inInner.animate([{ transform: "translateY(2.4%)" }, { transform: "translateY(0)" }], {
              duration: 300,
              easing: "cubic-bezier(0.2, 0.7, 0.2, 1)",
            });
          }
        },
      });
      const revealAnims = preset.reveal
        ? lines.map((l, i) =>
            l.animate([{ transform: "translateY(110%)" }, { transform: "translateY(0)" }], {
              delay: preset.duration * 0.6 + i * 80,
              duration: 400,
              easing: "cubic-bezier(0.2, 0.7, 0.2, 1)",
              fill: "backwards",
            }),
          )
        : [];
      revealAnims.forEach((a, i) => {
        a.onfinish = () => {
          lines[i].style.transform = "";
        };
      });
      cancel.current = () => {
        stop();
        revealAnims.forEach((a) => a.cancel());
        lines.forEach((l) => (l.style.transform = ""));
      };
    },
    [preset, settleTo, parts],
  );

  useEffect(() => {
    if (!playKey) return;
    const first = window.setTimeout(() => reset(preset.start), 0);
    const timer = window.setTimeout(() => go(preset.target), 450);
    return () => {
      window.clearTimeout(first);
      window.clearTimeout(timer);
    };
  }, [playKey, preset, go, reset]);

  useEffect(() => () => cancel.current(), []);

  const layerProps = (id: RisePage, extra: string) => ({
    "data-layer": id,
    className: cx(s.p2layer, extra),
    style: { visibility: id === preset.start ? "visible" : "hidden", zIndex: id === preset.start ? 2 : 1 } as const,
  });
  const nextFor = (id: RisePage) => (id === preset.start ? preset.target : preset.start);

  return (
    <div ref={frameRef} className={cx(s.frame, s.p2)}>
      {preset.sliver && <i data-sliver className={s.p2sliver} aria-hidden="true" />}
      <nav className={s.p2nav}>
        <b>larkspur</b>
        <span>
          {(["home", "project", "news"] as RisePage[]).map((id) => (
            <button key={id} type="button" aria-current={page === id ? "page" : undefined} onClick={() => go(id)}>
              {id === "home" ? "Studio" : id === "project" ? "Work" : "News"}
            </button>
          ))}
        </span>
      </nav>

      <div {...layerProps("home", s.p2home)}>
        <div data-inner className={s.p2inner}>
          <div className={s.p2room} aria-hidden="true">
            <i className={s.p2window} />
            <i className={s.p2lamp} />
            <i className={s.p2sofa} />
            <i className={s.p2plant} />
          </div>
          <h3 className={s.p2headline}>
            <span className={s.p2line}>
              <span>Rooms</span>
            </span>
            <span className={s.p2line}>
              <span>that feel</span>
            </span>
            <span className={s.p2line}>
              <span>like you</span>
            </span>
          </h3>
          <p className={s.p2sub}>Interior design for real homes, Manchester</p>
          <button type="button" className={s.p2btn} onClick={() => go(nextFor("home"))}>
            {nextFor("home") === "news" ? "Read our news →" : "See a project →"}
          </button>
        </div>
        <div data-veil className={s.p2veil} />
      </div>

      <div {...layerProps("project", s.p2project)}>
        <div data-inner className={s.p2inner}>
          <p className={s.p2kicker}>Project 14</p>
          <h3 className={s.p2projTitle}>Harbour House</h3>
          <p className={s.p2projSub}>A 1930s terrace opened up to the light</p>
          <div className={s.p2strip} aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <button type="button" className={s.p2btn} onClick={() => go(nextFor("project"))}>
            Back to the studio →
          </button>
        </div>
        <div data-veil className={s.p2veil} />
      </div>

      <div {...layerProps("news", s.p2news)}>
        <div data-inner className={s.p2inner}>
          <div className={s.p2people} aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <p className={s.p2award}>
            Larkspur wins at the
            <br />
            North Design Awards for
            <br />
            Best Small Studio
          </p>
          <button type="button" className={s.p2btn} onClick={() => go(nextFor("news"))}>
            {nextFor("news") === "home" ? "Back to the studio →" : "See a project →"}
          </button>
        </div>
        <div data-veil className={s.p2veil} />
      </div>
    </div>
  );
}

export function RiseStraightDemo(props: DemoProps) {
  return <RiseSite {...props} preset={RISE_STRAIGHT} />;
}

export function RiseFastDemo(props: DemoProps) {
  return <RiseSite {...props} preset={RISE_FAST} />;
}

export function RiseTiltDemo(props: DemoProps) {
  return <RiseSite {...props} preset={RISE_TILT} />;
}
