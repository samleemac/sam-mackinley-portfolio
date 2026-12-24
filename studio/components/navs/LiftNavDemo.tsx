"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { dprFor, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "./showpiece";
import s from "./lift.module.css";

/* ------------------------------------------------------------------ */
/* N29. Lift nav. A department store seen from its old lift. Press a    */
/* floor: the scissor gate rattles shut, the car takes up the slack and */
/* the shop goes by outside, slabs and all, with the counterweight      */
/* passing the other way. It pulls up a little long on its rope,        */
/* settles, and the gate folds back on the page you asked for.          */
/* ------------------------------------------------------------------ */

/** Something for sale: a photo, or a piece of the shelf-things sheet. */
type Thing = { src?: string; cut?: [number, number, number, number]; ratio?: string; clip?: string; at: [number, number, number]; tall?: [number, number, number]; /** Stood on something: how much higher, by width, so it stays on it at any shape. */ on?: [number, number]; back?: boolean };
type Floor = { key: string; name: string; line: string; ask: string; done: string; wall: string; ground: string; ink: string; edge: number; things: Thing[] };

/* `at` is left, bottom and width, in hundredths of the view. Top floor first, as they come. */
const FLOORS: Floor[] = [
  {
    key: "R", name: "Garden", line: "On the roof, so it gets the weather. Sheds to order, trees while they last.", ask: "Save me a tree", done: "Yours. Bring gloves", wall: "#8fd2f2", ground: "#5f9a3c", ink: "#0d2f14", edge: 40,
    things: [
      { src: "gd-house", ratio: "344 / 266", at: [58, 26, 34], tall: [40, 27, 60] },
      { src: "gd-tree", ratio: "288 / 234", at: [37, 20, 26], tall: [-6, 22, 52] },
      { src: "gd-table", ratio: "333 / 179", at: [55, 5, 32], tall: [36, 9, 62] },
      { src: "gd-herbs", ratio: "440 / 223", at: [22, 1, 32], tall: [-2, 2, 54] },
    ],
  },
  {
    key: "3", name: "Books", line: "Bought by the metre or by the page. The cat works here and isn’t for sale.", ask: "Hold me a chair", done: "By the window, till five", wall: "#f3b63c", ground: "#8a4a1c", ink: "#2c1406", edge: 13,
    things: [
      { cut: [0, 0, 592, 218], at: [44, 38.5, 50], tall: [10, 38.5, 80], back: true },
      { cut: [600, 0, 472, 218], at: [44, 13, 27], tall: [10, 13, 44], back: true },
      { cut: [170, 225, 420, 210], at: [71, 13, 23], tall: [54, 13, 36], back: true },
      { cut: [0, 655, 170, 402], at: [30, 1.5, 13.5], tall: [70, 0, 26] },
      { cut: [986, 222, 104, 212], at: [22, 13, 8], tall: [6, 1.5, 17] },
    ],
  },
  {
    key: "2", name: "China", line: "Cups, mainly. Seconds are in the crate and there’s nothing wrong with them.", ask: "Wrap me a pair", done: "At the till, in tissue", wall: "#f39bb0", ground: "#8f1f3d", ink: "#4a0a1c", edge: 13,
    things: [
      { src: "cupx-flatwhite", ratio: "1", at: [43, 41, 15.5], tall: [12, 30, 24] },
      { src: "cupx-matcha", ratio: "1", at: [60.5, 41, 15.5], tall: [38, 30, 24] },
      { src: "cupx-espresso", ratio: "1", at: [78, 41, 15.5], tall: [64, 30, 24] },
      { src: "cupx-mocha", ratio: "1", at: [43, 16, 15.5], tall: [12, 9, 24] },
      { src: "cupx-cappuccino", ratio: "1", at: [60.5, 16, 15.5], tall: [38, 9, 24] },
      { src: "cupx-decaf", ratio: "1", at: [78, 16, 15.5], tall: [64, 9, 24] },
    ],
  },
  {
    key: "1", name: "Plants", line: "Hard to kill, and we’ve tried. Each comes with a note about where it likes to be.", ask: "Ask about my window", done: "Someone will ring you", wall: "#0f5b45", ground: "#07352a", ink: "#d9f5c6", edge: 13,
    things: [
      { src: "hf-plant", ratio: "900 / 1255", at: [60, 6, 34], tall: [32, 7, 62] },
      { cut: [592, 222, 262, 202], at: [38, 8, 23], tall: [2, 5, 42] },
      { cut: [548, 440, 205, 216], at: [24, 5, 14], tall: [68, 1.5, 28] },
    ],
  },
  {
    key: "G", name: "Home", line: "Things you came in for, by the door, and things you didn’t, all the way to it.", ask: "What time do you shut?", done: "Six. Eight on Thursdays", wall: "#d03a22", ground: "#6d140c", ink: "#fff3df", edge: 13,
    things: [
      { cut: [436, 440, 102, 198], at: [80, 8, 13], tall: [71, 9, 23] },
      { cut: [214, 440, 218, 156], at: [51, 5, 28], tall: [28, 4, 48] },
      { cut: [856, 222, 130, 172], at: [35, 10, 17], tall: [4, 11, 30] },
      { cut: [756, 440, 236, 140], at: [53, 5, 23], tall: [31, 4, 40], on: [19.2, 33.2] },
    ],
  },
  {
    key: "B", name: "Toys", line: "The good stuff is always in the basement. Batteries are not included, or needed.", ask: "Hide it till Christmas", done: "Behind the boiler", wall: "#2447b8", ground: "#101f5c", ink: "#ffe9a8", edge: 13,
    things: [{ src: "doll-house", ratio: "1800 / 1350", clip: "polygon(8% 30.9%, 49.6% 7.2%, 51.2% 6.2%, 52.8% 7.2%, 71.1% 17.4%, 71.1% 10.4%, 76.9% 10.4%, 76.9% 20.6%, 94.4% 30.9%, 94% 32.9%, 89.8% 32.9%, 89.8% 88.4%, 12.4% 88.4%, 12.4% 32.9%, 8.6% 32.9%)", at: [35, 0.5, 63], tall: [-3, 3, 107] }],
  },
];
const N = FLOORS.length;
const START = 4;
/** Height of a floor plus the slab over it, against the view. */
const PITCH = 1.12;

/** How wide each half of the gate is once it's folded back. */
const folded = (w: number) => Math.min(44, w * 0.0525);

function Goods({ thing }: { thing: Thing }) {
  const [l, b, w] = thing.at;
  const [tl, tb, tw] = thing.tall ?? thing.at;
  const c = thing.cut;
  const css: Record<string, string | number> = { "--l": l, "--b": b, "--w": w, "--tl": tl, "--tb": tb, "--tw": tw, "--on": thing.on?.[0] ?? 0, "--ton": thing.on?.[1] ?? 0 };
  if (c) {
    css.aspectRatio = `${c[2]} / ${c[3]}`;
    css.backgroundImage = "url(/studio/media/sh-things.webp)";
    css.backgroundSize = `${((1100 / c[2]) * 100).toFixed(2)}% auto`;
    css.backgroundPosition = `${((c[0] / (1100 - c[2])) * 100).toFixed(3)}% ${((c[1] / (1057 - c[3])) * 100).toFixed(3)}%`;
  } else {
    css.aspectRatio = thing.ratio ?? "1";
    css.backgroundImage = `url(/studio/media/${thing.src}.webp)`;
    css.backgroundSize = "100% 100%";
    if (thing.clip) css.clipPath = thing.clip;
  }
  return <i className={cx(s.thing, thing.back && s.shelf, thing.src?.startsWith("cupx") && s.cup)} style={css} />;
}

export function LiftNavDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const shaftRef = useRef<HTMLDivElement>(null);
  const weightRef = useRef<HTMLDivElement>(null);
  const gateRef = useRef<HTMLCanvasElement>(null);
  const drumRef = useRef<HTMLSpanElement>(null);
  const carRef = useRef<HTMLDivElement>(null);
  const links = useRef<Array<HTMLAnchorElement | null>>([]);
  const [going, setGoing] = useState(START);
  const [here, setHere] = useState(START);
  const [way, setWay] = useState(0);
  const [asked, setAsked] = useState<string[]>([]);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    pos: START,
    v: 0,
    to: START,
    here: START,
    way: 0,
    moving: false,
    rope: { x: 0, v: 0 } as Spring,
    gate: { x: 1, v: 0 } as Spring,
  });

  /** A real scissor gate: bars keep their length, so narrower means steeper. */
  const drawGate = () => {
    const c = st.current;
    const g = gateRef.current?.getContext("2d");
    if (!g || !c.w) return;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    const open = c.gate.x;
    const half = c.w / 2;
    const tight = folded(c.w);
    const width = tight + (half - tight) * (1 - open);
    const n = Math.max(6, Math.round(half / 62));
    const bw = Math.max(3.2, Math.min(6, c.w * 0.006));
    const cell = width / n;
    const rows = Math.max(3, Math.round(c.h / 190));
    const strut = (half / n) * 2.25;
    const rise = Math.sqrt(Math.max(strut * strut * 1.5 - cell * cell * 4, 400));
    const draw = (off: number, col: string, wide: number) => {
      g.strokeStyle = col;
      for (const side of [0, 1]) {
        const X = (i: number) => (side ? c.w - i * cell : i * cell) + off;
        g.lineWidth = wide * 0.72;
        g.beginPath();
        for (let r = 0; r < rows; r++) {
          const y = (c.h * (r + 0.5)) / rows;
          for (let i = 0; i < n; i++) {
            const j = Math.min(n, i + 2);
            const f = (j - i) / 2;
            g.moveTo(X(i), y - (rise * f) / 2);
            g.lineTo(X(j), y + (rise * f) / 2);
            g.moveTo(X(i), y + (rise * f) / 2);
            g.lineTo(X(j), y - (rise * f) / 2);
          }
        }
        g.stroke();
        g.lineWidth = wide;
        g.beginPath();
        for (let i = 0; i <= n; i++) {
          g.moveTo(X(i), 0);
          g.lineTo(X(i), c.h);
        }
        g.stroke();
      }
    };
    draw(3, "rgb(0 0 0 / 0.28)", bw * 1.3);
    draw(0, "#15211c", bw);
    draw(-bw * 0.22, "#4c6459", bw * 0.22);
    // The handles meet in the middle.
    for (const side of [0, 1]) {
      const x = side ? c.w - width : width;
      g.fillStyle = "#c79a3e";
      g.beginPath();
      g.roundRect(x - (side ? 1 : 9), c.h * 0.44, 10, c.h * 0.13, 5);
      g.fill();
    }
  };

  const place = () => {
    const c = st.current;
    const y = c.pos * PITCH * c.h + c.rope.x;
    if (shaftRef.current) shaftRef.current.style.transform = `translate3d(0, ${(-y).toFixed(2)}px, 0)`;
    // The weight goes down as you go up, and passes you at the middle.
    if (weightRef.current) weightRef.current.style.transform = `translate3d(0, ${((c.pos - (N - 1) / 2) * PITCH * c.h * 2 + c.h * 0.5).toFixed(1)}px, 0) translateY(-50%)`;
    // Its cable is only a blur going by, so it isn't left hanging in the doorway.
    weightRef.current?.style.setProperty("--cable", clamp(Math.abs(c.v)).toFixed(2));
    if (drumRef.current) drumRef.current.style.transform = `translateY(${((-c.pos * 100) / N).toFixed(3)}%)`;
    if (carRef.current) carRef.current.style.transform = `translateY(${(-c.rope.x * 0.12).toFixed(2)}px)`;
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    let busy = false;
    const left = c.to - c.pos;
    const travel = Math.abs(left) > 0.0008 || Math.abs(c.v) > 0.002;
    if (travel) {
      busy = true;
      // Nobody moves until the gate's across.
      if (c.gate.x < 0.07 || c.moving) {
        c.moving = true;
        const acc = 3.1;
        const dir = Math.sign(left) || 1;
        const cap = Math.min(4.4, Math.sqrt(Math.abs(left) * 2 * acc * 0.82));
        const want = dir * cap;
        const was = c.v;
        const dv = clamp(want - c.v, -acc * 1.6 * dt, acc * dt * 1.6);
        c.v += dv;
        c.pos += c.v * dt;
        if (Math.abs(c.to - c.pos) < 0.004 && Math.abs(c.v) < 0.25) {
          c.pos = c.to;
          c.v = 0;
        }
        // The rope gives a little every time the speed changes.
        c.rope.v += ((c.v - was) / Math.max(dt, 0.001)) * dt * 26;
      }
    } else if (c.moving) {
      c.moving = false;
      c.way = 0;
      setWay(0);
    }
    const near = clamp(Math.round(c.pos), 0, N - 1);
    if (near !== c.here) {
      c.here = near;
      setHere(near);
    }
    spring(c.rope, 0, 150, 7.4, dt);
    if (!settled(c.rope, 0, 0.05)) busy = true;
    const g = travel ? 0 : 1;
    spring(c.gate, g, g ? 62 : 150, g ? 10.5 : 21, dt);
    if (c.gate.x < 0) {
      // Iron on iron: it hits the other half and rattles.
      c.gate.x = 0;
      c.gate.v *= -0.28;
      if (Math.abs(c.gate.v) > 0.3) c.rope.v += 26;
    }
    if (!settled(c.gate, g, 0.001)) busy = true;
    drawGate();
    place();
    return busy;
  });

  const go = (i: number) => {
    const c = st.current;
    c.to = i;
    setGoing(i);
    const w = Math.sign(i - c.pos);
    if (still()) {
      c.pos = i;
      c.v = 0;
      c.here = i;
      setHere(i);
      place();
      drawGate();
      return;
    }
    setWay(w);
    wake();
  };

  useFrameSize(viewRef, (w, h) => {
    const c = st.current;
    c.w = w;
    c.h = h;
    const cv = gateRef.current;
    if (!cv || !w) return;
    viewRef.current?.style.setProperty("--gate", `${(folded(w) + 9).toFixed(1)}px`);
    c.k = dprFor(w, h);
    cv.width = Math.round(w * c.k);
    cv.height = Math.round(h * c.k);
    drawGate();
    place();
  });

  useReset(playKey, () => {
    const c = st.current;
    c.pos = c.to = c.here = START;
    c.v = 0;
    c.moving = false;
    c.rope = { x: 0, v: 0 };
    c.gate = { x: 1, v: 0 };
    setGoing(START);
    setHere(START);
    setWay(0);
    setAsked([]);
    drawGate();
    place();
  });

  useEffect(() => {
    // Fetch every floor's goods before anyone rides past them.
    for (const f of FLOORS) for (const x of f.things) if (x.src) new Image().src = `/studio/media/${x.src}.webp`;
  }, []);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(800);
    await g.move(links.current[1], 900);
    await g.click();
    await g.wait(4000);
    await g.move(links.current[5], 700);
    await g.click();
    await g.wait(4600);
    await g.move(links.current[2], 600);
    await g.click();
    await g.wait(3400);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.lf)}>
      <div ref={carRef} className={s.car}>
        <header className={s.top}>
          <b>Pomfret&rsquo;s</b>
          <span>Six floors, open till six</span>
        </header>

        <div ref={viewRef} className={s.view}>
          <div ref={shaftRef} className={s.shaft}>
            {FLOORS.map((f, i) => (
              <section key={f.key} className={s.floor} style={{ ["--i" as string]: i, ["--wall" as string]: f.wall, ["--ground" as string]: f.ground, ["--ink" as string]: f.ink, ["--edge" as string]: f.edge }} inert={here !== i} aria-label={f.name}>
                <div className={s.scene}>
                  <h3>{f.name}</h3>
                  {f.key === "3" && (
                    <>
                      <i className={s.plank} style={{ ["--b" as string]: 38.5 }} />
                      <i className={s.plank} style={{ ["--b" as string]: 13 }} />
                    </>
                  )}
                  {f.things.map((x, j) => (
                    <Goods key={j} thing={x} />
                  ))}
                  <div className={s.words}>
                    <p>{f.line}</p>
                    <button type="button" aria-pressed={asked.includes(f.key)} onClick={() => setAsked((v) => (v.includes(f.key) ? v.filter((q) => q !== f.key) : [...v, f.key]))}>
                      {asked.includes(f.key) ? f.done : f.ask}
                    </button>
                  </div>
                </div>
                <div className={s.slab} aria-hidden="true">
                  <span>{f.key}</span>
                  <span>{f.key}</span>
                </div>
              </section>
            ))}
          </div>
          <div ref={weightRef} className={s.weight} aria-hidden="true" />
          <canvas ref={gateRef} aria-hidden="true" />
        </div>

        <aside className={s.panel}>
          <div className={s.dial} aria-hidden="true">
            <i className={cx(s.up, way < 0 && s.lit)} />
            <div className={s.drum}>
              <span ref={drumRef}>
                {FLOORS.map((f) => (
                  <b key={f.key}>{f.key}</b>
                ))}
              </span>
            </div>
            <i className={cx(s.down, way > 0 && s.lit)} />
          </div>
          <nav
            aria-label="Floors"
            onKeyDown={(e) => {
              const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
              if (!d) return;
              e.preventDefault();
              const at = links.current.findIndex((a) => a === document.activeElement);
              links.current[clamp(at + d, 0, N - 1)]?.focus();
            }}
          >
            {FLOORS.map((f, i) => (
              <a
                key={f.key}
                ref={(el) => {
                  links.current[i] = el;
                }}
                href={`#${f.name.toLowerCase()}`}
                className={cx(going === i && (way !== 0 || here !== i) && s.called)}
                aria-current={going === i ? "page" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  go(i);
                }}
              >
                <i aria-hidden="true">{f.key}</i>
                {f.name}
              </a>
            ))}
          </nav>
        </aside>
      </div>
      <p className={s.said} role="status">
        {way ? "" : FLOORS[here].name}
      </p>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
