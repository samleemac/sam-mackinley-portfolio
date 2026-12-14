"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */
import "@fontsource/eb-garamond/latin-400.css";
import "@fontsource/eb-garamond/latin-400-italic.css";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import s from "./zoom.module.css";

const m = (n: string) => `/studio/media/${n}.webp`;

/* ------------------------------------------------------------------ */
/* T. Zoom out to the overview (semantic zoom). A photo archive with   */
/* six collections, laid out side by side like prints on a table.      */
/* Zoom out and each page doesn't just shrink into unreadable text: it */
/* swaps to a big label you can read at that size (the city, how many */
/* photos, the years). Pick one and it grows back into the full page;  */
/* going to the next collection flies out, across and in, so you       */
/* always know where you are among the six.                            */
/* ------------------------------------------------------------------ */

type Col = { city: string; country: string; n: number; years: string; hero: string; more: string[]; text: string };

const COLS: Col[] = [
  { city: "Lisboa", country: "Portugal", n: 48, years: "1994–2009", hero: "ph-lisbon-tower", more: ["ph-lisbon-dome-s", "ph-boardwalk-s", "ph-canal-s"], text: "Trams, river light and the tower at low tide, from one photographer's thirty visits." },
  { city: "København", country: "Denmark", n: 31, years: "2001–2012", hero: "ph-copenhagen-palace", more: ["ph-copenhagen-dome-s", "ph-canal-s", "ph-field-s"], text: "Copper roofs and bicycles, mostly in the long blue evenings of June." },
  { city: "Sofia", country: "Bulgaria", n: 57, years: "1998–2015", hero: "ph-sofia-domes", more: ["ph-sofia-hall-s", "ph-sofia-sun-s", "ph-dunes-s"], text: "Gold domes, market mornings and the mountain that's always at the end of the street." },
  { city: "Paris", country: "France", n: 64, years: "1990–2016", hero: "ph-paris", more: ["ph-madrid-s", "ph-boston-s", "ph-canal-s"], text: "Not the postcard Paris: courtyards, laundry and the last metro home." },
  { city: "Madrid", country: "Spain", n: 39, years: "2003–2018", hero: "ph-madrid", more: ["ph-paris-s", "ph-sofia-sun-s", "ph-field-s"], text: "Rooftops at eight in the evening, when the whole city comes back outside." },
  { city: "New York", country: "United States", n: 72, years: "1988–2014", hero: "ph-newyork", more: ["ph-boston-s", "ph-paris-s", "ph-madrid-s"], text: "Fire escapes, steam and the corner shops that aren't there any more." },
];

const COLS_N = 3;
const GAP = 0.1; // between pages, as a share of a page
const GW = COLS_N + (COLS_N - 1) * GAP;
const GH = 2 + GAP;
const K = Math.min(0.86 / GW, 0.74 / GH);

export function ZoomOverviewDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const allRef = useRef<HTMLButtonElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const nextRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const timer = useRef(0);
  const timer2 = useRef(0);
  const [at, setAt] = useState(0);
  const [over, setOver] = useState(false);

  const zoomTo = (i: number) => {
    window.clearTimeout(timer.current);
    window.clearTimeout(timer2.current);
    setAt(i);
    setOver(false);
  };
  const out = () => {
    window.clearTimeout(timer.current);
    setOver(true);
  };
  // Next collection: out to the table, across, and back in.
  const fly = (i: number) => {
    window.clearTimeout(timer.current);
    setOver(true);
    window.clearTimeout(timer2.current);
    timer2.current = window.setTimeout(() => setAt(i), 650);
    timer.current = window.setTimeout(() => {
      setAt(i);
      setOver(false);
    }, 1250);
  };

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      window.clearTimeout(timer.current);
      setAt(0);
      setOver(false);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      window.clearTimeout(timer2.current);
    },
    [],
  );

  useEffect(() => {
    const f = frameRef.current;
    if (!f) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOver(true);
    };
    // Pinch on a trackpad (or ctrl + scroll) zooms out and in.
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      if (e.deltaY > 2) setOver(true);
      else if (e.deltaY < -2) setOver(false);
    };
    f.addEventListener("keydown", onKey);
    f.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      f.removeEventListener("keydown", onKey);
      f.removeEventListener("wheel", onWheel);
    };
  }, []);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1300);
    await g.move(allRef.current, 900);
    await g.click();
    await g.wait(1700);
    await g.move(cardRefs.current[2], 900);
    await g.wait(400);
    await g.click();
    await g.wait(1700);
    await g.move(nextRefs.current[2], 900);
    await g.click();
    await g.wait(2200);
  });

  const col = at % COLS_N;
  const row = Math.floor(at / COLS_N);
  const tf = over
    ? `translate(${(((1 - GW * K) / 2) * 100).toFixed(3)}%, ${(((1 - GH * K) / 2 + 0.06) * 100).toFixed(3)}%) scale(${K.toFixed(4)})`
    : `translate(${(-col * (1 + GAP) * 100).toFixed(2)}%, ${(-row * (1 + GAP) * 100).toFixed(2)}%) scale(1)`;

  return (
    <div ref={frameRef} className={cx(t.frame, s.zo, over && s.over)} tabIndex={-1}>
      <div className={s.world} style={{ transform: tf }}>
        {COLS.map((c, i) => (
          <article
            key={c.city}
            className={cx(s.page, i === at && s.here)}
            style={{ left: `${(i % COLS_N) * (1 + GAP) * 100}%`, top: `${Math.floor(i / COLS_N) * (1 + GAP) * 100}%` }}
            aria-hidden={over ? undefined : i !== at}
          >
            <div className={s.detail} inert={over || i !== at}>
              <header className={s.top}>
                <b>Arquivo</b>
                <span>Collections</span>
                <span>Photographers</span>
                <span>Visit</span>
              </header>
              <img className={s.hero} src={m(c.hero)} alt="" />
              <div className={s.copy}>
                <small>
                  Collection {i + 1} of {COLS.length} · {c.country}
                </small>
                <h3>{c.city}</h3>
                <p>{c.text}</p>
                <p className={s.meta}>
                  {c.n} photographs · {c.years}
                </p>
              </div>
              <div className={s.thumbs}>
                {c.more.map((x) => (
                  <img key={x} src={m(x)} alt="" />
                ))}
              </div>
              <button
                ref={(el) => {
                  nextRefs.current[i] = el;
                }}
                type="button"
                className={s.next}
                onClick={() => fly((i + 1) % COLS.length)}
              >
                Next: {COLS[(i + 1) % COLS.length].city} →
              </button>
            </div>
            {/* What the page becomes when it's too small to read. */}
            <button
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              type="button"
              className={s.label}
              tabIndex={over ? 0 : -1}
              aria-hidden={!over}
              onClick={() => zoomTo(i)}
            >
              <img src={m(c.hero)} alt="" />
              <b>{c.city}</b>
              <span>
                {c.n} photographs · {c.years}
              </span>
            </button>
          </article>
        ))}
      </div>

      <div className={s.chrome}>
        <button ref={allRef} type="button" className={s.all} onClick={() => (over ? zoomTo(at) : out())}>
          {over ? (
            <>Back to {COLS[at].city}</>
          ) : (
            <>
              <i aria-hidden="true">▦</i> All collections
            </>
          )}
        </button>
        <p className={s.where} aria-live="polite">
          {over ? "Six collections · pick one" : `${COLS[at].city} · ${at + 1} of ${COLS.length}`}
        </p>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
