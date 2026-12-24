"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { clamp, scrollToEased } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { family, fontReady, smooth, useFrameSize, useReset } from "../navs/showpiece";
import { ART, cutStencils, inked, isDark, overlap, type Stencils } from "./inks";
import { useScrollWatch } from "./stage";
import s from "./ink.module.css";

/* ------------------------------------------------------------------ */
/* H9. Ink by ink. A screen print explains itself if you watch one being */
/* made. The screen comes down, the squeegee is pulled, the screen lifts, */
/* and there's one more colour, plus the ones it makes with the last.    */
/* Change an ink and the whole print changes, because it really is three  */
/* stencils laid on top of each other.                                   */
/* ------------------------------------------------------------------ */

type Ink = { name: string; hex: string };
const INKS: Ink[][] = [
  [{ name: "Yellow", hex: "#ffc917" }, { name: "Mint", hex: "#8fe3c0" }, { name: "Peach", hex: "#ffb38a" }],
  [{ name: "Pink", hex: "#ff5b84" }, { name: "Orange", hex: "#ff7a2f" }, { name: "Lilac", hex: "#c79bf0" }],
  [{ name: "Blue", hex: "#1f7ad1" }, { name: "Green", hex: "#0f8a63" }, { name: "Oxblood", hex: "#9c2f3f" }],
];
const PAPER = "#fdf9ef";
/** When each screen is lowered, pulled and lifted, as parts of the scroll. */
const START = 0.1;
const EACH = 0.235;
const DOWN = 0.24;
const PULL = 0.78;
const RUNS = [25, 50, 100];
const PRICE = [190, 290, 460];
/** Nothing's ever quite lined up. */
const SHIFT = [[0, 0], [2.4, -1.6], [-1.8, 2.2]];

export function InkDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const bedRef = useRef<HTMLDivElement>(null);
  const printRef = useRef<HTMLCanvasElement>(null);
  const meshRef = useRef<HTMLCanvasElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const squeegeeRef = useRef<HTMLDivElement>(null);
  const copies = useRef<Array<HTMLCanvasElement | null>>([]);
  const stopScroll = useRef<() => void>(() => {});
  const [step, setStep] = useState(0);
  const [pick, setPick] = useState([0, 0, 0]);
  const [run, setRun] = useState(1);
  const [ordered, setOrdered] = useState(false);
  const st = useRef({
    p: 0,
    pick: [0, 0, 0],
    cut: null as Stencils | null,
    ink: [] as HTMLCanvasElement[],
    mesh: -1,
    drag: null as null | { y: number; top: number },
    font: "sans-serif",
    laid: [-1, -1, -1],
  });

  const inkOf = (k: number, p = pick) => INKS[k][p[k]];

  /** How far through screen k we are: lowered, pulled, lifted. */
  const part = (k: number) => {
    const v = clamp((st.current.p - START - k * EACH) / EACH);
    return { v, down: smooth(0.02, DOWN, v) * (1 - smooth(PULL + 0.02, 0.98, v)), pull: smooth(DOWN + 0.04, PULL, v) };
  };

  const paint = (force = false) => {
    const c = st.current;
    const cv = printRef.current;
    const g = cv?.getContext("2d");
    if (!cv || !g || !c.cut) return;
    const laid = [0, 1, 2].map((k) => Math.round(part(k).pull * cv.height));
    if (!force && laid.every((v, k) => v === c.laid[k])) return;
    c.laid = laid;
    g.globalCompositeOperation = "source-over";
    g.fillStyle = PAPER;
    g.fillRect(0, 0, cv.width, cv.height);
    g.globalAlpha = 0.85;
    g.drawImage(c.cut.sketch, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "multiply";
    laid.forEach((y, k) => {
      if (y < 1) return;
      const [dx, dy] = SHIFT[k];
      g.drawImage(c.ink[k], 0, 0, cv.width, y, dx * c.cut!.k, dy * c.cut!.k, cv.width, y);
      if (y < cv.height) {
        // Wet, just behind the blade.
        const wet = g.createLinearGradient(0, y - 90 * c.cut!.k, 0, y);
        wet.addColorStop(0, "rgba(255, 255, 255, 1)");
        wet.addColorStop(1, "rgba(214, 214, 222, 1)");
        g.fillStyle = wet;
        g.fillRect(0, y - 90 * c.cut!.k, cv.width, 90 * c.cut!.k);
      }
    });
    if (laid[2] >= cv.height) copies.current.forEach((k) => k?.getContext("2d")?.drawImage(cv, 0, 0, k.width, k.height));
  };

  /** Load a screen with its stencil: emulsion everywhere the ink isn't meant to go. */
  const load = (k: number) => {
    const c = st.current;
    const cv = meshRef.current;
    const g = cv?.getContext("2d");
    if (!cv || !g || !c.cut) return;
    c.mesh = k;
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    g.clearRect(0, 0, cv.width, cv.height);
    g.fillStyle = "rgba(20, 128, 136, .42)";
    g.fillRect(0, 0, cv.width, cv.height);
    g.globalCompositeOperation = "destination-out";
    g.globalAlpha = 0.8;
    g.drawImage(c.cut.masks[k], 0, 0, cv.width, cv.height);
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 0.55;
    g.drawImage(c.ink[k], 0, 0, cv.width, cv.height);
    g.globalAlpha = 1;
  };

  const show = () => {
    const c = st.current;
    const scr = screenRef.current;
    const sq = squeegeeRef.current;
    if (!scr || !sq) return;
    const k = clamp(Math.floor((c.p - START) / EACH), 0, 2);
    if (c.mesh !== k) load(k);
    const a = part(k);
    const live = c.p > START && c.p < START + EACH * 3;
    scr.style.visibility = live && a.down > 0.004 ? "visible" : "hidden";
    scr.style.transform = `rotateX(${((1 - a.down) * 82).toFixed(2)}deg)`;
    scr.style.setProperty("--lift", (1 - a.down).toFixed(3));
    sq.style.transform = `translateY(${(a.pull * 100).toFixed(2)}%)`;
    paint();
    const end = smooth(START + EACH * 3 + 0.02, 0.97, c.p);
    bedRef.current?.style.setProperty("--fan", end.toFixed(3));
    const n = c.p < START * 0.75 ? 0 : c.p >= START + EACH * 3 - 0.01 ? 4 : k + 1;
    setStep(n);
  };

  const ready = () => {
    const c = st.current;
    const f = frameRef.current;
    const cv = printRef.current;
    if (!f || !cv) return;
    c.font = `${family(f, "--hw-dela")}, sans-serif`;
    // Sharp enough for the size it's shown at, and no more.
    const tall = bedRef.current?.offsetHeight ?? 600;
    const k = clamp((tall * Math.min(2, window.devicePixelRatio || 1)) / ART.h, 0.45, 1.1);
    c.cut = cutStencils(c.font, k);
    c.ink = c.cut.masks.map((m, i) => inked(m, INKS[i][c.pick[i]].hex));
    c.mesh = -1;
    for (const x of [cv, meshRef.current]) {
      if (!x) continue;
      x.width = c.cut.masks[0].width;
      x.height = c.cut.masks[0].height;
    }
    copies.current.forEach((x) => {
      if (x) [x.width, x.height] = [cv.width, cv.height];
    });
    paint(true);
    show();
  };
  const later = useRef(ready);
  useEffect(() => {
    later.current = ready;
  });
  useFrameSize(frameRef, ready);
  useEffect(() => {
    const f = frameRef.current;
    if (!f) return;
    let on = true;
    fontReady(f, "--hw-dela", "400").then(() => window.setTimeout(() => on && later.current(), 30));
    return () => {
      on = false;
    };
  }, []);

  useScrollWatch(scRef, (p) => {
    st.current.p = p;
    show();
  });

  const swap = (k: number, to?: number) => {
    const c = st.current;
    const next = [...c.pick];
    next[k] = to ?? (next[k] + 1) % INKS[k].length;
    c.pick = next;
    setPick(next);
    if (c.cut) c.ink[k] = inked(c.cut.masks[k], INKS[k][next[k]].hex);
    c.mesh = -1;
    paint(true);
    show();
  };

  useReset(playKey, () => {
    stopScroll.current();
    setOrdered(false);
    setRun(1);
    if (scRef.current) scRef.current.scrollTop = 0;
    st.current.p = 0;
    [0, 1, 2].forEach((k) => st.current.pick[k] && swap(k, 0));
    show();
  });
  useEffect(() => () => stopScroll.current(), []);

  const to = (v: number, ms: number) => {
    const sc = scRef.current;
    if (!sc) return;
    stopScroll.current();
    stopScroll.current = scrollToEased(sc, (sc.scrollHeight - sc.clientHeight) * v, ms);
  };

  /* Take the squeegee and pull it: the page scrolls to match. */
  const down = (e: React.PointerEvent) => {
    const f = frameRef.current;
    const sc = scRef.current;
    if (!f || !sc) return;
    stopScroll.current();
    st.current.drag = { y: localPoint(f, e.clientX, e.clientY).y, top: sc.scrollTop };
    if (e.isTrusted) e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => {
    const f = frameRef.current;
    const sc = scRef.current;
    const d = st.current.drag;
    if (!f || !sc || !d) return;
    const span = (sc.scrollHeight - sc.clientHeight) * EACH * (PULL - DOWN);
    sc.scrollTop = d.top + ((localPoint(f, e.clientX, e.clientY).y - d.y) / (bedRef.current?.offsetHeight ?? 1)) * span;
    sc.dispatchEvent(new Event("scroll"));
  };
  const up = () => (st.current.drag = null);

  const mid = (k: number, v: number) => START + (k + v) * EACH;
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const go = async (v: number, ms: number) => {
      to(v, ms);
      await g.wait(ms + 50);
    };
    await g.wait(1200);
    await go(mid(0, DOWN + 0.02), 900);
    await go(mid(0, PULL), 1100);
    await go(mid(1, DOWN + 0.02), 1100);
    // Have a go at the next one by hand.
    const sq = squeegeeRef.current;
    const f = frameRef.current;
    if (!sq || !f) return;
    await g.move(sq.firstElementChild, 600);
    g.down();
    const box = f.getBoundingClientRect();
    const r = sq.getBoundingClientRect();
    const x = (r.left + r.width * 0.46 - box.left) / box.width;
    await g.move([x, (r.bottom - box.top) / box.height + 0.01], 1300);
    g.up();
    await go(mid(2, DOWN + 0.02), 1100);
    await go(mid(2, PULL), 1200);
    await go(1, 1500);
    await g.wait(500);
    await g.move(f.querySelector('[data-ink="1"]'), 800);
    await g.click();
    await g.wait(700);
    await g.move(f.querySelector('[data-ink="2"]'), 400);
    await g.click();
    await g.wait(1600);
  });

  const [a, b, c] = [0, 1, 2].map((k) => inkOf(k));
  const TEXT = [
    { h: "Send us anything.", p: "A photo, a sketch, a napkin. Iria redraws it by hand and splits it into three stencils." },
    { h: `${a.name} goes first.`, p: "Light inks before dark ones. One screen for each, and one good pull." },
    { h: `Then ${b.name.toLowerCase()}.`, p: `Where it lands on the ${a.name.toLowerCase()} you get another colour. We don’t charge for that one.` },
    { h: `${c.name}, and it’s a poster.`, p: "Every overlap makes one more. Count them: three inks, seven colours." },
    { h: ordered ? "They’re on the rack." : "Now do it fifty times.", p: ordered ? "Dry tomorrow, signed and numbered on Wednesday, with you on Thursday. We’ll send a photo of the first one." : "Dried flat, trimmed, signed and numbered. Try another ink: it’s your poster." },
  ];
  const bg = step === 0 ? "#c9d5d8" : step === 4 ? overlap([b.hex, c.hex]) : inkOf(step - 1).hex;
  const light = step === 4 || (step > 0 && isDark(inkOf(step - 1).hex));
  const mixes = [[a], [b], [c], [a, b], [a, c], [b, c], [a, b, c]].map((x) => overlap(x.map((i) => i.hex)));
  const seen = [0, 1, 3, 7, 7][step];
  const order = [0, 1, 3, 2, 4, 5, 6];

  return (
    <div ref={frameRef} className={cx(t.frame, s.ik, light && s.light)} style={{ backgroundColor: bg }}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <div className={s.track}>
          <div className={s.stage}>
            <div className={s.words}>
              <p className={s.brand}>
                <b>Tres Tintas</b> Posters, pulled by hand
              </p>
              <div className={s.step} key={`${step}${ordered}`} aria-live="polite">
                <h3>{TEXT[step].h}</h3>
                <p>{TEXT[step].p}</p>
              </div>
              <div className={cx(s.order, step === 4 && s.on)} inert={step !== 4}>
                <div role="group" aria-label="How many">
                  {RUNS.map((n, i) => (
                    <button key={n} type="button" aria-pressed={run === i} onClick={() => (setRun(i), setOrdered(false))}>
                      {n}
                    </button>
                  ))}
                </div>
                <button type="button" className={s.go} onClick={() => setOrdered(true)}>
                  {ordered ? `${RUNS[run]} of them, thank you` : `${RUNS[run]} for €${PRICE[run]}`}
                </button>
              </div>
            </div>

            <div className={s.bench}>
              <div ref={bedRef} className={s.bed}>
                {[0, 1, 2, 3].map((i) => (
                  <canvas
                    key={i}
                    ref={(el) => {
                      copies.current[i] = el;
                    }}
                    className={s.copy}
                    style={{ "--i": i - 1.5 } as CSSProperties}
                    aria-hidden="true"
                  />
                ))}
                <canvas ref={printRef} className={s.print} role="img" aria-label="A poster of three sardines in front of a low sun, with lemons. It reads: Sardiñada, 23 June, at the harbour, bring bread." />
                <div ref={screenRef} className={s.screen} style={{ "--ink": inkOf(clamp(step - 1, 0, 2)).hex } as CSSProperties}>
                  <canvas ref={meshRef} aria-hidden="true" />
                  <div ref={squeegeeRef} className={s.pull} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
                    <i />
                  </div>
                </div>
              </div>
            </div>

            <div className={s.pots}>
              {[0, 1, 2].map((k) => (
                <button key={k} type="button" data-ink={k} onClick={() => swap(k)} aria-label={`Ink ${k + 1} is ${inkOf(k).name.toLowerCase()}. Change it.`}>
                  <i style={{ background: inkOf(k).hex }} />
                  {inkOf(k).name}
                </button>
              ))}
              <p className={s.mixes} aria-label={`${seen} colours so far`} role="img">
                {order.map((m, i) => (
                  <i key={m} style={{ background: mixes[m], transform: `scale(${i < seen ? 1 : 0})` }} />
                ))}
              </p>
            </div>
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
