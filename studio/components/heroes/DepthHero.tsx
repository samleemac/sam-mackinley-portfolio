"use client";

/* eslint-disable @next/next/no-img-element -- layered stills, sized by their boxes */

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { scrollToEased } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import s from "./depth.module.css";

/* ------------------------------------------------------------------ */
/* Step into the studio. One room, made with Higgsfield image          */
/* generation, cut into layers: the plaster wall, the headline, the    */
/* desk and monitor, and a plant and a still life right by the camera. */
/* Scrolling moves a camera through the room. Each layer gets nearer   */
/* at its own rate, so the plant and papers rush past the lens, the    */
/* headline slides behind the monitor, and you end up inside the       */
/* screen, where Sam's real sites are playing.                         */
/* ------------------------------------------------------------------ */

const m = (n: string) => `/studio/media/${n}.webp`;
const w = (n: string) => `/studio/work/${n}.jpg`;

// The screen's place in the room photo, as fractions of the photo.
const SCR = { x: 0.343, y: 0.3967, w: 0.314, h: 0.3072 };
const ASPECT = 16 / 9;

// How far each layer is from the camera at the start. The camera moves
// towards the monitor (depth 1), so nearer layers grow faster.
const D = { wall: 1.35, words: 1.14, desk: 1, still: 0.62, plant: 0.5 };

// Each site is its home page with an inner page below it, the way it
// scrolls in a browser. The numbers are each screenshot's width over height.
const SITES = [
  { id: "ostara", name: "Ostara East", what: "a women's community in Lincolnshire", pages: [["ostara", 1280 / 628], ["ostara-inner", 1200 / 625]] as const, bg: "#f3f1ea" },
  { id: "ellevie", name: "Elle Vie", what: "a hair and beauty salon in Belper", pages: [["ellevie", 1280 / 668], ["ellevie-inner", 1200 / 675]] as const, bg: "#f4efe9" },
  { id: "wrangle", name: "Wrangle & Bloom", what: "equine coaching and photography", pages: [["wrangle", 1280 / 640]] as const, bg: "#f4f0e8" },
  { id: "routes2change", name: "Routes 2 Change", what: "a wellbeing organisation", pages: [["routes2change", 1280 / 628], ["routes2change-inner", 1200 / 625]] as const, bg: "#ffffff" },
];

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};

const subscribeMotion = (cb: () => void) => {
  const q = window.matchMedia("(prefers-reduced-motion: reduce)");
  q.addEventListener("change", cb);
  return () => q.removeEventListener("change", cb);
};
const getMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function DepthHeroDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const stop = useRef<() => void>(() => {});
  const [size, setSize] = useState({ w: 960, h: 600 });
  const [p, setP] = useState(0);
  const [ptr, setPtr] = useState({ x: 0, y: 0 });
  const reduce = useSyncExternalStore(subscribeMotion, getMotion, () => false);

  // The frame's own size (not its on-screen size: cards are scaled down).
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth || 960, h: el.clientHeight || 600 }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = scRef.current;
    if (!el) return;
    const on = () => {
      const max = el.scrollHeight - el.clientHeight;
      setP(max > 0 ? el.scrollTop / max : 0);
    };
    el.addEventListener("scroll", on, { passive: true });
    const id = window.setTimeout(on, 0);
    return () => {
      el.removeEventListener("scroll", on);
      window.clearTimeout(id);
    };
  }, []);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      stop.current();
      const sc = scRef.current;
      if (sc) {
        sc.scrollTop = 0;
        sc.dispatchEvent(new Event("scroll"));
      }
      setPtr({ x: 0, y: 0 });
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);
  useEffect(() => () => stop.current(), []);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scRef.current;
    if (!sc) return;
    const max = () => sc.scrollHeight - sc.clientHeight;
    await g.wait(1400);
    await g.move([0.5, 0.62], 800);
    for (const [to, ms, rest] of [
      [0.22, 2600, 700],
      [0.5, 2600, 900],
      [0.72, 2400, 1200],
      [1, 2200, 1600],
    ] as const) {
      stop.current = scrollToEased(sc, max() * to, ms);
      await g.wait(ms + rest);
    }
  });

  /* ---------- framing ---------- */
  const W = size.w;
  const H = size.h;
  const portrait = H > W;
  // The room covers the frame, but on tall screens it is not blown up past
  // the point where the whole monitor still fits across: the room then sits
  // at the bottom and its ceiling carries on above.
  const sceneW = Math.max(W, Math.min(H * ASPECT, W * 2.75));
  const sceneH = sceneW / ASPECT;
  const sceneL = (W - sceneW) / 2;
  const sceneT = sceneH >= H ? (H - sceneH) * 0.6 : H - sceneH;
  const scr = {
    x: sceneL + SCR.x * sceneW,
    y: sceneT + SCR.y * sceneH,
    w: SCR.w * sceneW,
    h: SCR.h * sceneH,
  };
  const ox = scr.x + scr.w / 2;
  const oy = scr.y + scr.h / 2;

  /* ---------- the camera ---------- */
  // Inside the screen at the end: the desk layer has to grow until the
  // screen covers the frame.
  const endScale = Math.max(W / scr.w, H / scr.h) * 1.01;
  const czEnd = 1 - 1 / endScale;
  const travel = reduce ? 0 : smooth((p - 0.06) / 0.72);
  const cz = czEnd * travel;
  const scaleAt = (d: number) => d / Math.max(0.0001, d - cz);
  const nudge = (d: number) => (reduce ? 0 : 1 / d) * (1 - travel);
  // The camera also turns to face the screen, so it ends centred.
  const panX = (W / 2 - ox) * travel;
  const panY = (H / 2 - oy) * travel;
  const layer = (d: number) => ({
    transformOrigin: `${ox}px ${oy}px`,
    transform: `translate(${panX + ptr.x * 12 * nudge(d)}px, ${panY + ptr.y * 8 * nudge(d)}px) scale(${scaleAt(d)})`,
  });
  // Near things fade as they reach the lens.
  const fgFade = (d: number) => clamp(1 - (cz - (d - 0.3)) / 0.16);
  const fgBlur = (d: number) => 1.2 + 10 * clamp((cz - (d - 0.42)) / 0.3);

  /* ---------- what's on the screen ---------- */
  const siteF = clamp((p - 0.16) / 0.7) * SITES.length;
  const at = Math.min(SITES.length - 1, Math.floor(siteF));
  const inside = clamp((p - 0.8) / 0.05);
  // The part of the screen still in view once the camera is inside it,
  // in the screen's own (unscaled) pixels: phone screenshots fill this on tall frames.
  const ds = scaleAt(D.desk);
  const viewW = Math.min(scr.w, W / ds);
  const intro = 1 - clamp((p - 0.015) / 0.05);
  const outro = clamp((p - 0.9) / 0.08);

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    setPtr({ x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 });
  };

  const sceneBox = { left: sceneL, top: sceneT, width: sceneW, height: sceneH };

  return (
    <div ref={frameRef} className={cx(t.frame, s.dp, portrait && s.tall)} onPointerMove={onMove}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <div className={s.track}>
          <div className={s.stage}>
            {/* 1. The wall, farthest away. On tall frames the ceiling carries on above. */}
            <div className={s.layer} style={layer(D.wall)}>
              {sceneT > 0 && <img className={s.ceiling} src={m("hf-room-wall")} alt="" style={{ left: sceneL, width: sceneW, height: sceneH, top: sceneT - sceneH }} />}
              <img className={s.img} src={m("hf-room-wall")} alt="" style={sceneBox} />
            </div>

            {/* 2. The headline, between the wall and the monitor. */}
            <div className={s.layer} style={{ ...layer(D.words), opacity: 1 - clamp((cz - 0.08) / 0.22) }}>
              <h3 className={s.headline} style={{ bottom: H - scr.y }}>
                Websites that
                <br />
                do the selling
              </h3>
            </div>

            {/* 3. The desk and monitor, with the real sites in the screen behind it. */}
            <div className={s.layer} style={layer(D.desk)}>
              <div className={s.screen} style={{ left: scr.x, top: scr.y, width: scr.w, height: scr.h }}>
                {SITES.map((site, i) => {
                  // The page fills the screen's width (nothing cut off at the sides)
                  // and scrolls down while this site is on.
                  // Once the camera is inside, the page narrows to the part of the
                  // screen still in view, so its sides stay on screen too.
                  const colW = portrait ? scr.w : scr.w + (viewW - scr.w) * inside;
                  const pageH = site.pages.reduce((h, [, a]) => h + colW / a, 0);
                  const room = Math.max(0, pageH - Math.min(scr.h, H / ds));
                  const local = smooth(clamp((siteF - i) * 1.25 - 0.1));
                  return (
                    <div
                      key={site.id}
                      className={s.site}
                      style={{ opacity: i === at ? 1 : 0, background: site.bg, width: colW, left: (scr.w - colW) / 2, transform: `translateY(${-room * local}px)` }}
                    >
                      {site.pages.map(([n], k) => (
                        <img key={n} src={w(n)} alt={i === at && k === 0 ? `${site.name}, a site Sam built` : ""} />
                      ))}
                    </div>
                  );
                })}
                {portrait && (
                  <div className={s.phoneView} style={{ width: viewW, top: 64 / ds, opacity: inside }}>
                    {SITES.map((site, i) => (
                      <img key={site.id} src={w(`${site.id}-phone`)} alt="" style={{ opacity: i === at ? 1 : 0 }} />
                    ))}
                  </div>
                )}
                <div className={s.glare} style={{ opacity: 1 - inside }} />
                <div className={s.dim} style={{ opacity: outro * 0.72 }} />
              </div>
              <img className={s.img} src={m("hf-room-desk")} alt="" style={sceneBox} />
            </div>

            {/* 4. Right by the lens: papers and a lamp, and a plant. */}
            <div className={s.layer} style={{ ...layer(D.still), opacity: fgFade(D.still) }}>
              <img className={s.still} src={m("hf-still")} alt="" style={{ filter: `blur(${fgBlur(D.still)}px)` }} />
            </div>
            <div className={s.layer} style={{ ...layer(D.plant), opacity: fgFade(D.plant) }}>
              <img className={s.plant} src={m("hf-plant")} alt="" style={{ filter: `blur(${fgBlur(D.plant) + 0.8}px)` }} />
            </div>

            {/* Flat on top: the bar, the opening line, the caption and the ending. */}
            <header className={s.bar} data-inside={inside > 0.5 || undefined}>
              <b>Sam MacKinley</b>
              <nav>
                <a>Work</a>
                <a>Prices</a>
                <a className={s.barCta}>Start a brief</a>
              </nav>
            </header>

            <div className={s.shade} style={{ opacity: Math.max(intro, 0) }} />

            <div className={s.intro} style={{ opacity: intro, transform: `translateY(${(1 - intro) * 12}px)` }}>
              <p>Hand-built sites for small businesses, made in a quiet room in Galicia, Spain.</p>
              <a className={s.cta}>See the work</a>
            </div>

            <p className={s.caption} style={{ opacity: clamp((p - 0.12) / 0.06) * (1 - outro) }} aria-live="polite">
              <b key={SITES[at].id}>{SITES[at].name}</b>
              <span>{SITES[at].what}</span>
            </p>

            <div className={s.outro} style={{ opacity: outro, pointerEvents: outro > 0.5 ? "auto" : "none" }}>
              <h3>Yours could be on this screen next.</h3>
              <a className={s.cta}>Start a brief</a>
            </div>
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
