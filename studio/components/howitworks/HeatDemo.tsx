"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { clamp, scrollToEased } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { dprFor, still, useFrameSize, useLoop, useReset } from "../navs/showpiece";
import { costOf, GAPS, LOFT, makeHouse, paletteCss, planFor, PUMP, WALLS, type House } from "./heat";
import { useScrollWatch } from "./stage";
import s from "./heat.module.css";

/* ------------------------------------------------------------------ */
/* H11. Where the heat goes. Insulation is invisible, so this shows it:  */
/* a house cut in half on a cold night, with heat really moving through   */
/* it. Each job goes on as you scroll and you watch that leak go dark.    */
/* Point anywhere for the temperature, open the door, make it colder.     */
/* ------------------------------------------------------------------ */

const STEPS = [
  { h: "First we look.", p: "An hour with a thermal camera, on a cold night. Bright is heat, and most of it’s on its way out.", job: "Survey", days: "1 hour" },
  { h: "Then a hat.", p: "Thirty centimetres of wool in the loft. It’s the cheapest day’s work a house can have.", job: "Loft", days: "1 day" },
  { h: "Then the gaps.", p: "New glass and proper seals. You’ll notice the quiet before you notice the warmth.", job: "Windows, door", days: "2 days" },
  { h: "Then a coat.", p: "The outside walls, wrapped. Dusty, but it’s our side of the wall, not yours.", job: "Walls", days: "8 days" },
  { h: "Last, a small heater.", p: "Do it first and you’d need one five times the size. This order is the whole trick.", job: "Heat pump", days: "1 day" },
];
const N = STEPS.length;
const euro = (v: number) => `€${v.toFixed(2)}`;

export function HeatDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const costRef = useRef<HTMLElement>(null);
  const kwRef = useRef<HTMLElement>(null);
  const stopScroll = useRef<() => void>(() => {});
  const [step, setStep] = useState(0);
  const [out, setOut] = useState(4);
  const [door, setDoor] = useState(false);
  const [booked, setBooked] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    c: 8,
    house: null as House | null,
    im: null as ImageData | null,
    low: null as HTMLCanvasElement | null,
    p: 0,
    done: [0, 0, 0, 0],
    want: [0, 0, 0, 0],
    out: 4,
    outNow: 4,
    door: 0,
    spot: null as null | { x: number; y: number },
    tick: 0,
    cost: 0,
    shown: "",
  });

  const lines = (g: CanvasRenderingContext2D) => {
    const c = st.current;
    const h = c.house;
    if (!h) return;
    const { l, r, g: gr, up, top, ridge, wall } = h.plan;
    const u = c.c;
    const X = (x: number) => x * u;
    const mid = (l + r) / 2;
    const half = (r - l) / 2 + 4;
    g.lineJoin = "round";
    g.lineCap = "round";
    g.strokeStyle = "rgba(255, 255, 255, .62)";
    g.lineWidth = Math.max(1.1, u * 0.2);
    g.beginPath();
    g.moveTo(X(l), X(gr));
    g.lineTo(X(l), X(top));
    g.moveTo(X(mid - half), X(top));
    g.lineTo(X(mid), X(ridge));
    g.lineTo(X(mid + half), X(top));
    g.moveTo(X(r), X(top));
    g.lineTo(X(r), X(gr));
    g.rect(X(l + wall), X(top + 2), X(r - l - wall * 2), X(up - 1 - top - 2));
    g.rect(X(l + wall), X(up + 1), X(r - l - wall * 2), X(gr - 2 - up - 1));
    g.moveTo(0, X(gr));
    g.lineTo(X(l), X(gr));
    g.moveTo(X(r), X(gr));
    g.lineTo(c.w, X(gr));
    g.stroke();
    // What's been done is drawn on, the way it would be on the plans.
    g.strokeStyle = "#fff";
    const [loft, gaps, coat, pump] = c.done;
    if (loft > 0.01) {
      g.lineWidth = Math.max(1.4, u * 0.3);
      g.beginPath();
      const a = l + 7;
      const b = a + (r - l - 14) * loft;
      for (let x = a; x <= b; x += 0.25) {
        const y = top - 2 + Math.sin((x - a) * 2.1) * 1.45;
        if (x === a) g.moveTo(X(x), X(y));
        else g.lineTo(X(x), X(y));
      }
      g.stroke();
    }
    g.lineWidth = Math.max(1.2, u * 0.24);
    for (const [x, y0, y1] of [[l, top + 6, top + 15], [r - wall, top + 6, top + 15], [l, up + 6, up + 15]]) {
      g.globalAlpha = 0.5 + gaps * 0.5;
      g.strokeRect(X(x), X(y0), X(wall), X(y1 - y0));
      if (gaps > 0.01) {
        g.beginPath();
        for (const k of [1.2, 2.8]) {
          g.moveTo(X(x + k), X(y0));
          g.lineTo(X(x + k), X(y0 + (y1 - y0) * gaps));
        }
        g.stroke();
      }
    }
    g.globalAlpha = 1;
    // The door, shut or swung out.
    const dy = up + 5;
    g.lineWidth = Math.max(1.6, u * 0.42);
    g.beginPath();
    g.moveTo(X(r - wall * 0.5), X(dy));
    if (c.door > 0.5) g.lineTo(X(r + 9), X(dy + 2.6));
    else g.lineTo(X(r - wall * 0.5), X(gr - 2));
    if (c.door > 0.5) {
      g.moveTo(X(r + 9), X(dy + 2.6));
      g.lineTo(X(r + 9), X(gr));
      g.moveTo(X(r - wall * 0.5), X(gr - 2));
      g.lineTo(X(r + 9), X(gr));
    }
    g.stroke();
    if (coat > 0.01) {
      g.lineWidth = Math.max(1.4, u * 0.3);
      for (const [x, way] of [[l, -1], [r, 1]]) {
        g.beginPath();
        const end = way > 0 ? up + 5 : gr;
        for (let y = top; y <= top + (end - top) * coat; y += 0.25) g.lineTo(X(x + way * (1.5 + Math.abs(((y - top) % 2.4) - 1.2) * 0.9)), X(y));
        g.stroke();
      }
    }
    if (pump > 0.01) {
      g.globalAlpha = pump;
      g.lineWidth = Math.max(1.2, u * 0.24);
      g.strokeRect(X(r + 4), X(gr - 8), X(9), X(8));
      g.save();
      g.translate(X(r + 8.5), X(gr - 4));
      g.beginPath();
      g.arc(0, 0, X(3), 0, 7);
      g.stroke();
      g.rotate(c.tick * 0.12);
      g.beginPath();
      for (let i = 0; i < 3; i++) {
        g.rotate((Math.PI * 2) / 3);
        g.moveTo(0, 0);
        g.quadraticCurveTo(X(1.8), X(-1.2), X(2.6), 0);
      }
      g.stroke();
      g.restore();
      g.globalAlpha = 1;
    }
  };

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    const h = c.house;
    if (!g || !h || !c.im || !c.low) return;
    h.paint(c.im);
    c.low.getContext("2d")?.putImageData(c.im, 0, 0);
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
    // Cells are drawn from their middles, so the lines sit where the walls are.
    g.drawImage(c.low, 0, 0, h.plan.cols * c.c, h.plan.rows * c.c);
    lines(g);
    // The spot in the viewfinder.
    const { l, r, top, ridge } = h.plan;
    const sp = c.spot ?? { x: ((l + r) / 2 - 16) * c.c, y: ((top + ridge) / 2 - 2) * c.c };
    const el = spotRef.current;
    if (el) {
      el.style.transform = `translate(${sp.x.toFixed(1)}px, ${sp.y.toFixed(1)}px)`;
      el.toggleAttribute("data-flip", sp.x > c.w - 130);
      const v = `${h.read(sp.x / c.c - 0.5, sp.y / c.c - 0.5).toFixed(1)}°`;
      if (c.tick % 6 === 0 && el.lastElementChild) el.lastElementChild.textContent = v;
    }
  };

  const tell = () => {
    const c = st.current;
    const now = costOf(c.done, c.outNow);
    const v = euro(now.night * (1 + c.door * 0.6));
    if (v === c.shown) return;
    c.shown = v;
    if (costRef.current) costRef.current.textContent = v;
    if (kwRef.current) kwRef.current.textContent = now.kw.toFixed(1);
  };

  const wake = useLoop(frameRef, () => {
    const c = st.current;
    if (!c.house) return false;
    c.tick++;
    let moved = false;
    c.done = c.done.map((v, i) => {
      const to = c.want[i];
      if (v === to) return v;
      moved = true;
      return Math.abs(to - v) < 0.012 ? to : v + Math.sign(to - v) * 0.018;
    });
    if (Math.abs(c.out - c.outNow) > 0.02) {
      c.outNow += (c.out - c.outNow) * 0.08;
      moved = true;
    }
    if (moved || c.tick % 40 === 0) c.house.set(c.done, c.outNow, c.door);
    // Every other frame is plenty for something that drifts.
    if (c.tick % 2) c.house.run(c.w < 700 ? 4 : 5);
    else draw();
    tell();
    return !still();
  });

  /** For anyone who'd rather it didn't move: work it all out, then show it. */
  const settle = () => {
    const c = st.current;
    if (!c.house) return;
    c.done = [...c.want];
    c.outNow = c.out;
    c.house.set(c.done, c.outNow, c.door);
    c.house.run(900);
    c.tick = 0;
    draw();
    tell();
  };

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    c.w = w;
    c.h = h;
    c.k = dprFor(w, h, 2e6);
    const cv = canvasRef.current;
    if (!cv) return;
    cv.width = Math.round(w * c.k);
    cv.height = Math.round(h * c.k);
    const tall = w < h;
    c.c = tall ? Math.min(w / 88, h * 0.0069) : h / 112;
    const plan = planFor(Math.ceil(w / c.c), Math.ceil(h / c.c), tall);
    const was = c.house?.plan;
    if (!was || was.cols !== plan.cols || was.rows !== plan.rows) {
      c.house = makeHouse(plan);
      c.im = new ImageData(plan.cols, plan.rows);
      c.low = document.createElement("canvas");
      c.low.width = plan.cols;
      c.low.height = plan.rows;
      c.house.set(c.done, c.outNow, c.door);
      c.house.run(still() ? 900 : 260);
    }
    draw();
    tell();
    wake();
  });

  useScrollWatch(scRef, (p) => {
    const c = st.current;
    c.p = p;
    const n = clamp(Math.floor(p * N + 0.0001), 0, N - 1);
    const want = [LOFT, GAPS, WALLS, PUMP].map((i) => (n > i ? 1 : 0));
    if (want.join() !== c.want.join()) {
      c.want = want;
      if (still()) settle();
      else wake();
    }
    setStep(n);
  });

  const to = (i: number, ms = 1100) => {
    const sc = scRef.current;
    if (!sc) return;
    stopScroll.current();
    stopScroll.current = scrollToEased(sc, (sc.scrollHeight - sc.clientHeight) * (i === N - 1 ? 1 : i === 0 ? 0 : (i + 0.5) / N), ms);
  };
  const cold = (v: number) => {
    st.current.out = v;
    setOut(v);
    if (still()) settle();
    else wake();
  };
  const swing = (open: boolean) => {
    const c = st.current;
    c.door = open ? 1 : 0;
    setDoor(open);
    c.house?.set(c.done, c.outNow, c.door);
    if (still()) settle();
    else wake();
  };

  useReset(playKey, () => {
    stopScroll.current();
    if (scRef.current) scRef.current.scrollTop = 0;
    const c = st.current;
    c.want = [0, 0, 0, 0];
    c.done = [0, 0, 0, 0];
    c.spot = null;
    setBooked(false);
    setStep(0);
    swing(false);
    cold(4);
  });
  useEffect(() => () => stopScroll.current(), []);

  const look = (e: React.PointerEvent) => {
    const f = frameRef.current;
    if (!f) return;
    st.current.spot = localPoint(f, e.clientX, e.clientY);
    if (still()) draw();
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const c = st.current;
    const f = frameRef.current;
    if (!f) return;
    await g.wait(700);
    const h = c.house?.plan;
    if (!h) return;
    const at = (x: number, y: number): [number, number] => [(x * c.c) / c.w, (y * c.c) / c.h];
    await g.move(at((h.l + h.r) / 2 - 12, h.top - 9), 900);
    await g.wait(700);
    await g.move(at(h.l - 2, h.top + 10), 900);
    await g.wait(700);
    to(1);
    await g.move(at((h.l + h.r) / 2 - 12, h.top - 9), 1100);
    await g.wait(1700);
    to(2);
    await g.move(at(h.l - 2, h.top + 10), 1100);
    await g.wait(1500);
    to(3);
    await g.wait(2700);
    to(4);
    await g.wait(1900);
    await g.move(f.querySelector("[data-door]"), 800);
    await g.click();
    await g.wait(1800);
    await g.click();
    await g.wait(500);
  });

  const now = STEPS[step];

  return (
    <div ref={frameRef} className={cx(t.frame, s.ht)} onPointerMove={look}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <div className={s.track}>
          <div className={s.stage}>
            <canvas ref={canvasRef} role="img" aria-label="A house cut in half and seen by its heat. It leaks through the roof, the windows and the walls until each is insulated." />
            <div ref={spotRef} className={s.spot} aria-hidden="true">
              <i />
              <b>0.0°</b>
            </div>

            <div className={s.words}>
              <p className={s.brand}>
                <b>Quente</b> Warm houses, in the right order
              </p>
              <div key={step} className={s.step} aria-live="polite">
                <h3>{now.h}</h3>
                <p>{now.p}</p>
              </div>
              <p className={s.cost}>
                <b ref={costRef}>€12.32</b>
                <span>
                  tonight, to stay at 20°. The house is losing <em ref={kwRef}>9.5</em> kW.
                </span>
              </p>
              <ol className={s.jobs}>
                {STEPS.map((x, i) => (
                  <li key={x.job}>
                    <button type="button" aria-current={i === step ? "step" : undefined} className={cx(i <= step && s.did)} onClick={() => to(i)}>
                      {x.job}
                      <small>{x.days}</small>
                    </button>
                  </li>
                ))}
              </ol>
            </div>

            <div className={s.play}>
              <label>
                <span>
                  Outside <b>{out}°</b>
                </span>
                <input type="range" min={-8} max={14} value={out} onChange={(e) => cold(+e.target.value)} />
              </label>
              <button type="button" data-door aria-pressed={door} onClick={() => swing(!door)}>
                {door ? "Shut the door" : "Open the door"}
              </button>
              {step === N - 1 && (
                <button type="button" className={s.go} onClick={() => setBooked(true)}>
                  {booked ? "Booked for a cold night" : "Book the survey, €80"}
                </button>
              )}
            </div>
            <div className={s.scale} aria-hidden="true">
              <span>-3°</span>
              <i style={{ background: paletteCss }} />
              <span>34°</span>
            </div>
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
