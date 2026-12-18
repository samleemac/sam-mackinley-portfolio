"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { reviews, quote } from "@/content";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { scrollToEased } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { clamp, m, smooth, useReset, useScroll, w } from "./shared";
import s from "./test1.module.css";

/* ================================================================== */
/* 1. Postcards from the map                                         */
/* A dotted map of Spain stays put. Each review card rises from below, */
/* growing and unclipping as it comes, its photo drifting the other    */
/* way inside it, then slides off the top clipping away. Between       */
/* cards the busiest dots bloom into little flowers.                   */
/* ================================================================== */

// Spain's mainland coast and border, as longitude and latitude.
const SPAIN: [number, number][] = [
  [-9.3, 43.0], [-8.9, 43.3], [-8.2, 43.6], [-7.7, 43.75], [-6.5, 43.55], [-5.7, 43.6], [-4.5, 43.4], [-3.6, 43.5],
  [-2.9, 43.4], [-1.8, 43.4], [-1.4, 43.25], [-0.7, 42.8], [0.7, 42.85], [1.7, 42.5], [3.2, 42.3], [3.1, 41.8],
  [2.2, 41.4], [1.0, 41.0], [0.8, 40.7], [-0.1, 40.0], [-0.3, 39.4], [0.2, 38.8], [-0.5, 38.3], [-0.8, 37.6],
  [-1.6, 37.3], [-2.1, 36.75], [-3.5, 36.7], [-4.4, 36.7], [-5.3, 36.1], [-6.0, 36.3], [-6.4, 36.8], [-7.4, 37.2],
  [-7.5, 37.6], [-7.0, 38.2], [-7.3, 38.5], [-7.0, 39.0], [-7.5, 39.65], [-7.0, 39.9], [-6.9, 40.25], [-6.8, 40.8],
  [-6.9, 41.0], [-6.2, 41.6], [-6.6, 41.95], [-7.2, 41.9], [-8.1, 41.8], [-8.9, 41.9], [-8.8, 42.4], [-9.0, 42.6],
];
const MAP_W = 100;
const MAP_H = 78;
const toXY = ([lon, lat]: [number, number]) => [((lon + 9.6) * 0.766 * MAP_W) / 10.1, ((43.95 - lat) * MAP_H) / 7.9];
const POLY = SPAIN.map(toXY);
const inside = (x: number, y: number) => {
  let c = false;
  for (let i = 0, j = POLY.length - 1; i < POLY.length; j = i++) {
    const [xi, yi] = POLY[i];
    const [xj, yj] = POLY[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
// Dots on a grid; a seeded scatter of them are the busy places, drawn bold.
const DOTS = (() => {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const out: { x: number; y: number; big: boolean; ph: number }[] = [];
  for (let y = 1; y < MAP_H; y += 1.55) {
    for (let x = 1; x < MAP_W; x += 1.55) {
      if (!inside(x, y)) continue;
      const coast = x < 22 || y < 9 || x > 80;
      out.push({ x, y, big: rnd() < (coast ? 0.16 : 0.07), ph: rnd() });
    }
  }
  return out;
})();
const FLOWER =
  "M0-1.6C.5-1.6.7-.9.5-.5C.9-.8 1.6-.7 1.6-.1C1.6.4.9.5.5.4C.8.8.8 1.5.2 1.6C-.3 1.7-.5 1-.4.6C-.7.9-1.4 1-1.6.5C-1.8 0-1.1-.3-.7-.3C-1.1-.6-1.3-1.2-.8-1.5C-.4-1.8.1-1.3 0-.9C0-1.2-.3-1.6 0-1.6Z";

const CLIP = [
  {
    img: "trip-kayak",
    text: "We booked for the kayaking and came back for the people. Small group, the right pace, and a guide who knew every cove by name.",
    name: "Lucía Otero",
    role: "Ría de Arousa day trip",
    from: "Valencia",
    at: [-0.38, 39.47] as [number, number],
  },
  {
    img: "trip-peaks",
    text: "Everything was sorted before we arrived. All we had to do was turn up with walking boots and an appetite.",
    name: "Tom Ashworth",
    role: "Three days in the Ancares",
    from: "Barcelona",
    at: [2.17, 41.39] as [number, number],
  },
  {
    img: "trip-galicia",
    text: "It felt like being shown round by a friend who lives there. We've already booked the autumn one.",
    name: "Marta Iglesias",
    role: "Costa da Morte weekend",
    from: "Seville",
    at: [-5.98, 37.39] as [number, number],
  },
];

export function ClipRevealDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const stop = useRef<() => void>(() => {});
  const { p } = useScroll(scRef);
  useReset(playKey, scRef, stop);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scRef.current;
    if (!sc) return;
    await g.wait(1200);
    await g.move([0.5, 0.6], 700);
    stop.current = scrollToEased(sc, sc.scrollHeight - sc.clientHeight, 11000);
    await g.wait(11800);
  });

  const N = CLIP.length;
  // The first review is already in place when you arrive and the last one
  // stays put at the end, so no part of the scroll shows an empty map.
  const f = 0.5 + p * (N - 1); // card i owns [i, i+1)
  // Flowers bloom in the gap between one card leaving and the next arriving.
  let bloomAmt = 0;
  for (let k = 1; k < N; k++) bloomAmt = Math.max(bloomAmt, 1 - Math.abs(f - k) / 0.14);
  bloomAmt = clamp(bloomAmt);

  return (
    <div ref={frameRef} className={cx(t.frame, s.cr)}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <div className={s.crTrack}>
          <div className={s.crStage}>
            <nav className={s.crNav}>
              <b>Ría</b>
              <span>Trips</span>
              <span>Prices</span>
              <span className={s.crBook}>Book</span>
            </nav>
            <h3 className={s.crTitle}>
              3,400 guests,
              <br />
              from all over Spain
            </h3>
            <svg className={s.crMap} viewBox={`0 0 ${MAP_W} ${MAP_H}`} aria-hidden="true">
              {DOTS.map((d, i) =>
                d.big ? (
                  bloomAmt * (0.6 + d.ph * 0.6) > 0.25 ? (
                    <path
                      key={i}
                      d={FLOWER}
                      transform={`translate(${d.x} ${d.y}) rotate(${d.ph * 70}) scale(${0.5 + bloomAmt * (1.1 + d.ph * 0.9)})`}
                      className={s.crFlower}
                    />
                  ) : (
                    <circle key={i} cx={d.x} cy={d.y} r={0.52} className={s.crBig} />
                  )
                ) : (
                  <circle key={i} cx={d.x} cy={d.y} r={0.24} className={s.crDot} />
                ),
              )}
              {/* Where each guest came from, lit while their review is up. */}
              {CLIP.map((c, i) => {
                const [px, py] = toXY(c.at);
                const on = clamp(1 - Math.abs(f - i - 0.5) / 0.32);
                if (on <= 0) return null;
                return (
                  <g key={c.from} className={s.crPin} style={{ opacity: on }}>
                    <circle cx={px} cy={py} r={2.6} className={s.crPulse} />
                    <circle cx={px} cy={py} r={1.15} />
                    <text x={px + 2.4} y={py + 0.9}>
                      {c.from}
                    </text>
                  </g>
                );
              })}
            </svg>

            {CLIP.map((c, i) => {
              const u = f - i; // 0..1 while this card is in play
              if (u < -0.05 || u > 1.05) return null;
              const enter = smooth(u / 0.4);
              const leave = smooth((u - 0.62) / 0.38);
              // It leaves by clipping away from the top before it reaches the heading.
              const y = (1 - enter) * 50 - leave * 20; // cqh
              const sc = 0.84 + enter * 0.16 - leave * 0.08;
              const clipB = (1 - enter) * 100;
              const clipT = leave * 100;
              const par = (u - 0.5) * -18; // photo drifts against the card
              return (
                <figure
                  key={c.name}
                  className={s.crCard}
                  style={{
                    transform: `translate(-50%, calc(-50% + ${y}cqh)) scale(${sc})`,
                    clipPath: `inset(${clipT}% 0 ${clipB}% 0 round 6px)`,
                  }}
                >
                  <div className={s.crPhoto}>
                    <img src={m(c.img)} alt="" style={{ transform: `translateY(${par}%) scale(1.25)` }} />
                  </div>
                  <figcaption>
                    <blockquote>&ldquo;{c.text}&rdquo;</blockquote>
                    <p>
                      <b>
                        {c.name}, {c.from}
                      </b>
                      <span>{c.role}</span>
                    </p>
                  </figcaption>
                </figure>
              );
            })}
            <a className={s.crCta}>See this season&rsquo;s trips</a>
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ================================================================== */
/* 2. Window seats                                                   */
/* Full-width photo panels stacked with a small gap. Each photo is     */
/* pinned to the window, so as you scroll the panels act like moving   */
/* windows: one shrinks away at the top while the next grows from the  */
/* bottom, and the photos themselves never move. A review card sits in */
/* the middle of each panel.                                           */
/* ================================================================== */

const PANELS = [
  {
    img: "ph-lisbon-dome",
    text: "Every hotel was a short walk from the old town, and the tram tips alone were worth it. We didn't waste a single morning.",
    name: "Hannah Price",
    role: "Four nights in Lisbon",
    accent: "#e0684b",
    sticker: "Booked again",
  },
  {
    img: "ph-copenhagen-dome",
    text: "I'm the one who usually plans everything. This time I just packed a bag, and it was the best weekend we've had in years.",
    name: "Daniel Okafor",
    role: "Copenhagen long weekend",
    accent: "#2f7d74",
    sticker: "Zero planning",
  },
  {
    img: "ph-dunes",
    text: "The day out to the dunes was the part we still talk about. Quiet, a bit wild, and nobody else there.",
    name: "Inés Ferreira",
    role: "Five days on the Corrubedo dunes",
    accent: "#d9a033",
    sticker: "Off the map",
  },
  {
    img: "ph-paris",
    text: "Small things done right: the table booked by the window, the late check-out, a note with where to get breakfast.",
    name: "Claire Martin",
    role: "Paris, three nights",
    accent: "#8a4a8f",
    sticker: "Little touches",
  },
];

export function MaskedPanelsDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const stop = useRef<() => void>(() => {});
  const { top, h } = useScroll(scRef);
  useReset(playKey, scRef, stop);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scRef.current;
    if (!sc) return;
    await g.wait(1000);
    await g.move([0.55, 0.6], 700);
    const max = sc.scrollHeight - sc.clientHeight;
    for (let i = 1; i <= PANELS.length + 1; i++) {
      stop.current = scrollToEased(sc, Math.min(max, (max * i) / (PANELS.length + 1)), 2600);
      await g.wait(3400);
    }
  });

  const GAP = 10;
  const panelH = h * 0.92;

  return (
    <div ref={frameRef} className={cx(t.frame, s.mp)}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <div className={s.mpList} style={{ paddingTop: GAP, paddingBottom: GAP }}>
          {/* An opening panel that says who this is, before the first window. */}
          <section className={cx(s.mpPanel, s.mpIntro)} style={{ height: panelH, marginBottom: GAP }}>
            <div>
              <b className={s.mpBrand}>Wander</b>
              <h3>Weekends people are still talking about.</h3>
              <p>We plan city breaks right down to the breakfast table. Here&rsquo;s what people told us when they got home.</p>
            </div>
          </section>
          {PANELS.map((pn, i) => {
            const panelTop = GAP + (i + 1) * (panelH + GAP);
            // The photo is held still against the window.
            const hold = top - panelTop;
            return (
              <section key={pn.img} className={s.mpPanel} style={{ height: panelH, marginBottom: GAP }}>
                <img className={s.mpImg} src={m(pn.img)} alt="" style={{ height: h, transform: `translateY(${hold}px)` }} />
                {/* The card leans and lifts a little as its panel passes, like a note pinned to the photo. */}
                <figure
                  className={cx(s.mpCard, i % 2 ? s.mpRight : s.mpLeft)}
                  style={{
                    ["--accent" as string]: pn.accent,
                    transform: `translateY(${clamp(hold / panelH, -1, 1) * -22}px) rotate(${(i % 2 ? 1 : -1) * 1.6 + clamp(hold / panelH, -1, 1) * -3.5}deg)`,
                  }}
                >
                  <span className={s.mpTape} aria-hidden="true" />
                  <span className={s.mpSticker} aria-hidden="true">
                    {pn.sticker}
                  </span>
                  <div className={s.mpTop}>
                    <span className={s.mpAvatar}>{pn.name.split(" ").map((x) => x[0]).join("")}</span>
                    <span className={s.mpStars} aria-label="5 out of 5">
                      ★★★★★
                    </span>
                  </div>
                  <blockquote>{pn.text}</blockquote>
                  <figcaption>
                    <b>{pn.name}</b>
                    <span className={s.mpChip}>{pn.role}</span>
                  </figcaption>
                </figure>
              </section>
            );
          })}
          <section className={cx(s.mpPanel, s.mpIntro, s.mpEnd)} style={{ height: panelH * 0.7 }}>
            <div>
              <h3>Where are you going next?</h3>
              <p>Tell us the city and the dates. We&rsquo;ll send a plan within two days, and you only pay once you like it.</p>
              <a className={s.mpCta}>Plan my trip</a>
            </div>
          </section>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ================================================================== */
/* 3. Pick a client                                                  */
/* Two tilted cards side by side, a picture of the project and the     */
/* review, with the clients' names along the bottom. Pick a name and   */
/* the pair drops away while the next rises in, its words coming up    */
/* one at a time. These are Sam's real clients and their own words.    */
/* ================================================================== */

const byName = (site: string) => reviews.find((r) => r.site === site);
const ostara = byName("Ostara East");
const ellevie = byName("Elle Vie");
const recipy = byName("Recipy");

const SWITCH = [
  {
    id: "ostara",
    logo: "Ostara East",
    // One sentence of Annette's review, word for word.
    text: "Sam saw the difficulty and gave us a website which was clean and fresh, and easy for us to upload blog posts and add events to.",
    name: ostara?.name ?? "Annette",
    role: ostara?.role ?? "Ostara East CIC",
    shot: "ostara-phone",
    phone: true,
    tint: "#cfe0d2",
    card: "#dde9dd",
    ink: "#1e3a26",
    mark: "ostara",
  },
  {
    id: "ellevie",
    logo: "Elle Vie",
    text: ellevie?.text ?? "",
    name: ellevie?.name ?? "Lyndi",
    role: ellevie?.role ?? "Owner · Elle Vie",
    shot: "ellevie",
    phone: false,
    tint: "#f3ede4",
    card: "#ecdfc9",
    ink: "#3b2e1c",
    mark: "ellevie",
  },
  {
    id: "recipy",
    logo: "Recipy",
    text: recipy?.text ?? "",
    name: recipy?.name ?? "Sara",
    role: recipy?.role ?? "Founder · Recipy",
    shot: "recipy-phone",
    phone: true,
    tint: "#2b2622",
    card: "#3a312b",
    ink: "#f3e9dc",
    mark: "recipy",
  },
  {
    id: "gijs",
    logo: "Gijs Running",
    text: quote.text,
    name: quote.name,
    role: quote.role,
    shot: "gijs",
    phone: false,
    tint: "#efe9e6",
    card: "#f6d7cf",
    ink: "#3a120c",
    mark: "gijs",
  },
];

export function LogoSwitcherDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const [at, setAt] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setAt(0);
      setPrev(null);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  // The one leaving is only kept long enough to fall away.
  useEffect(() => {
    if (prev === null) return;
    const id = window.setTimeout(() => setPrev(null), 650);
    return () => window.clearTimeout(id);
  }, [prev]);

  const pick = (i: number) => {
    if (i === at) return;
    setPrev(at);
    setAt(i);
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const root = frameRef.current;
    if (!root) return;
    await g.wait(1800);
    for (const i of [1, 2, 3, 0]) {
      const btn = root.querySelector<HTMLElement>(`[data-logo='${i}']`);
      if (!btn) return;
      await g.move(btn, 900);
      await g.click();
      await g.wait(2600);
    }
  });

  const pair = (i: number, leaving: boolean) => {
    const c = SWITCH[i];
    return (
      <div key={`${c.id}-${leaving ? "out" : "in"}`} className={cx(s.lsPair, leaving ? s.lsOut : s.lsIn)} aria-hidden={leaving || undefined}>
        <div className={s.lsPic} style={{ background: c.tint }}>
          {c.phone ? (
            <span className={s.lsPhone}>
              <img src={w(c.shot)} alt={leaving ? "" : `${c.logo} on a phone`} />
            </span>
          ) : (
            // Desktop sites sit whole in a small browser window, so nothing is cut off.
            <span className={s.lsBrowser}>
              <i aria-hidden="true" />
              <img src={w(c.shot)} alt={leaving ? "" : `${c.logo} website`} />
            </span>
          )}
        </div>
        <figure className={s.lsQuote} style={{ background: c.card, color: c.ink }}>
          <blockquote>
            {c.text.split(" ").map((word, k, all) => (
              <span key={k} style={{ animationDelay: `${120 + k * 22}ms` }}>
                {k === 0 ? "\u201c" : ""}
                {word}
                {k === all.length - 1 ? "\u201d" : " "}
              </span>
            ))}
          </blockquote>
          <figcaption>
            <span>— {c.name}</span>
            <span>{c.role}</span>
          </figcaption>
        </figure>
      </div>
    );
  };

  return (
    <div ref={frameRef} className={cx(t.frame, s.ls)}>
      <nav className={s.lsNav}>
        <h3 className={s.lsTitle}>Clients, in their own words</h3>
        <span>Work</span>
        <span className={s.lsTouch}>Get in touch</span>
      </nav>
      <div className={s.lsStage}>
        {prev !== null && pair(prev, true)}
        {pair(at, false)}
      </div>
      <div className={s.lsLogos} role="tablist" aria-label="Clients">
        {SWITCH.map((c, i) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={i === at}
            data-logo={i}
            className={cx(s.lsLogo, s[`lm_${c.mark}`], i === at && s.on)}
            onClick={() => pick(i)}
          >
            {c.logo}
          </button>
        ))}
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
