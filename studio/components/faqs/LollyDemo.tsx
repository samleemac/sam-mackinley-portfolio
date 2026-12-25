"use client";

import { useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { family, fontReady, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { bite, freeze, LOLLIES, LONG, type Bite } from "./lolly";
import s from "./lolly.module.css";

/* ------------------------------------------------------------------ */
/* Q7. It's on the stick. When you were eight you'd eat a whole lolly to  */
/* read the joke. Pick a question and it gets eaten for you, bite by      */
/* bite, or do it yourself. The stick has the short answer, the rest is   */
/* underneath.                                                            */
/* ------------------------------------------------------------------ */

const ASKED = [
  { q: "What’s in them?", stick: "FRUIT. THAT’S IT.", a: "Fruit, water and a bit of sugar. The yogurt one has yogurt in it, which you’d hope.", c: "#8cc63a" },
  { q: "Do you do weddings?", stick: "YES. WEAR RED.", a: "We turn up on a tricycle with two hundred, about an hour after lunch, when people have stopped being careful.", c: "#ff8420" },
  { q: "Will they melt on the way?", stick: "NOT IN OUR BOX.", a: "They travel in dry ice and last until the evening. After that it’s soup, and you should drink it.", c: "#f0404f" },
  { q: "What’s the smallest order?", stick: "TWENTY.", a: "They’re €1.80 each. You’ll think twenty’s too many until you’ve opened the box.", c: "#5a2c1b" },
  { q: "Are they vegan?", stick: "ALL BUT ONE.", a: "It’s this one, with the yogurt. The other four are fruit, and they don’t mind.", c: "#f5577f" },
];
/** Where the mouthfuls go when nobody's helping. */
const PLAN: [number, number][] = [
  [0.1, -0.16], [0.14, 0.3], [0.46, -0.42], [0.42, 0.04], [0.55, 0.44], [0.82, -0.3], [0.8, 0.12], [0.98, 0.46], [1.16, -0.42], [1.14, -0.02], [1.34, 0.36], [1.5, -0.3], [1.5, 0.08], [1.7, 0.44], [1.74, -0.46],
];

type Crumb = { x: number; y: number; vx: number; vy: number; r: number; a: number; va: number; c: string };

export function LollyDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pick, setPick] = useState(-1);
  const [told, setTold] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    u: 200,
    x: 0,
    y: 0,
    a: -0.16,
    font: "sans-serif",
    n: 1,
    next: -1,
    art: null as null | ReturnType<typeof freeze>,
    skin: null as null | HTMLCanvasElement,
    core: null as null | HTMLCanvasElement,
    bites: [] as Bite[],
    plan: 0,
    wait: 0,
    eating: false,
    /** Sliding in from the right, and getting knocked about. */
    dx: { x: 0, v: 0 } as Spring,
    dxTo: 0,
    dy: { x: 0, v: 0 } as Spring,
    da: { x: 0, v: 0 } as Spring,
    crumbs: [] as Crumb[],
  });

  const gone = () => {
    const c = st.current;
    // How much of the writing can be read.
    let n = 0;
    for (let i = 0; i < 12; i++) if (c.bites.some((b) => Math.hypot(b.x - (0.2 + i * 0.12), b.y) < b.r * 0.9)) n++;
    return n / 12;
  };

  const chew = (only?: Bite) => {
    const c = st.current;
    if (!c.art) return;
    const carve = (which: "skin" | "core") => {
      const src = c.art![which].c;
      let out = c[which];
      if (!out || !only) {
        const m = c.art!.make();
        m.g.save();
        m.g.setTransform(1, 0, 0, 1, 0, 0);
        m.g.drawImage(src, 0, 0);
        m.g.restore();
        out = c[which] = m.c;
      }
      const g = out.getContext("2d")!;
      g.globalCompositeOperation = "destination-out";
      g.fillStyle = "#000";
      for (const b of only ? [only] : c.bites) bite(g, b, which === "skin" ? 1 : 0.84);
      g.globalCompositeOperation = "source-over";
    };
    carve("skin");
    carve("core");
  };

  /** The last few bits that were holding on to nothing. */
  const lick = () => {
    const c = st.current;
    for (const cv of [c.skin, c.core]) {
      const g = cv?.getContext("2d");
      if (!g) continue;
      g.globalCompositeOperation = "destination-out";
      g.fillRect(-0.2, -0.7, 1.36, 1.4);
      g.globalCompositeOperation = "source-over";
    }
  };

  const serve = (n: number) => {
    const c = st.current;
    c.n = n;
    c.bites = [];
    c.plan = 0;
    c.art = freeze(n, c.u * c.k);
    chew();
  };

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.w || !c.art || !c.skin || !c.core) return;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    const { u } = c;
    g.save();
    g.translate(c.x + c.dx.x, c.y + c.dy.x);
    g.rotate(c.a + c.da.x);
    g.scale(u, u);
    g.translate(-LONG * 0.58, 0);
    // The stick, with its shadow and the grain running along it.
    const s0 = 0.13;
    const s1 = LONG + 0.72;
    const sh = 0.148;
    const stick = () => {
      g.beginPath();
      g.roundRect(s0, -sh, s1 - s0, sh * 2, sh);
    };
    g.save();
    g.shadowColor = "rgba(150,60,90,.35)";
    g.shadowBlur = u * 0.09 * c.k;
    g.shadowOffsetY = u * 0.07 * c.k;
    g.fillStyle = "#edc88f";
    stick();
    g.fill();
    g.restore();
    g.save();
    stick();
    g.clip();
    const f = g.createLinearGradient(0, -sh, 0, sh);
    f.addColorStop(0, "#f8deb0");
    f.addColorStop(0.5, "#eecb94");
    f.addColorStop(1, "#cf9f60");
    g.fillStyle = f;
    g.fillRect(s0, -sh, s1, sh * 2);
    g.strokeStyle = "rgba(150,95,40,.22)";
    g.lineWidth = 0.004;
    for (let i = 0; i < 9; i++) {
      const y = -sh + ((i + 0.5) / 9) * sh * 2;
      g.beginPath();
      g.moveTo(s0, y);
      for (let x = s0; x < s1; x += 0.3) g.quadraticCurveTo(x + 0.15, y + Math.sin(x * 3 + i * 2) * 0.014, x + 0.3, y + Math.sin(i + x) * 0.005);
      g.stroke();
    }
    // Stained where it's been in the ice.
    const w = g.createLinearGradient(LONG - 0.2, 0, LONG + 0.1, 0);
    w.addColorStop(0, `${LOLLIES[c.n].crumbs[0]}2e`);
    w.addColorStop(1, `${LOLLIES[c.n].crumbs[0]}00`);
    g.fillStyle = w;
    g.fillRect(s0, -sh, LONG, sh * 2);
    // Canvas won't set type under a pixel, so it's set big and shrunk.
    g.save();
    g.scale(0.001, 0.001);
    g.fillStyle = "#7a3b14";
    g.textBaseline = "middle";
    const say = ASKED[c.n].stick;
    let px = 205;
    g.font = `400 ${px}px ${c.font}`;
    const wide = g.measureText(say).width;
    px = Math.min(px, (px * 1430) / wide);
    g.font = `400 ${px}px ${c.font}`;
    g.fillText(say, 235, px * 0.04);
    g.globalAlpha = 0.6;
    g.font = `400 74px ${c.font}`;
    g.fillText("Brisa", LONG * 1000 + 330, 4);
    g.restore();
    g.restore();
    const { pad } = c.art;
    const lay = (cv: HTMLCanvasElement) => g.drawImage(cv, -pad, -0.5 - pad, cv.width / (u * c.k), cv.height / (u * c.k));
    g.save();
    g.shadowColor = "rgba(150,40,80,.32)";
    g.shadowBlur = u * 0.12 * c.k;
    g.shadowOffsetY = u * 0.08 * c.k;
    lay(c.core);
    g.restore();
    lay(c.skin);
    g.restore();
    for (const p of c.crumbs) {
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.a);
      g.fillStyle = p.c;
      g.beginPath();
      g.moveTo(-p.r, -p.r * 0.5);
      g.lineTo(p.r * 0.2, -p.r);
      g.lineTo(p.r, p.r * 0.1);
      g.lineTo(-p.r * 0.1, p.r * 0.8);
      g.fill();
      g.restore();
    }
  };

  const munch = (x: number, y: number) => {
    const c = st.current;
    const b = { x, y, r: 0.29 + Math.random() * 0.05, a: Math.random() * 6 };
    c.bites.push(b);
    chew(b);
    c.da.v += (Math.random() - 0.35) * 1.5;
    c.dy.v += c.u * (0.7 + Math.random() * 0.5);
    c.dx.v += c.u * 0.9;
    const a = c.a + c.da.x;
    const lx = (x - LONG * 0.58) * c.u;
    const ly = y * c.u;
    const cx0 = c.x + c.dx.x + lx * Math.cos(a) - ly * Math.sin(a);
    const cy0 = c.y + c.dy.x + lx * Math.sin(a) + ly * Math.cos(a);
    const cols = LOLLIES[c.n].crumbs;
    for (let i = 0; i < 9; i++)
      c.crumbs.push({ x: cx0 + (Math.random() - 0.5) * c.u * 0.3, y: cy0 + (Math.random() - 0.5) * c.u * 0.3, vx: (Math.random() - 0.62) * c.u * 2.6, vy: -Math.random() * c.u * 2.4, r: c.u * (0.012 + Math.random() * 0.032), a: Math.random() * 6, va: Math.random() * 12 - 6, c: cols[i % 3] });
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    if (c.next >= 0) {
      // Off with the old one, whoever's stick it was.
      c.dx.v += c.w * 14 * dt;
      c.dx.x += c.dx.v * dt;
      if (c.dx.x > c.w * 0.95) {
        serve(c.next);
        c.next = -1;
        c.dx = { x: c.w * 0.95, v: 0 };
        c.wait = 0.34;
        c.eating = true;
      }
    } else spring(c.dx, 0, 150, 19, dt);
    spring(c.dy, 0, 260, 17, dt);
    spring(c.da, 0, 200, 14, dt);
    if (c.eating) {
      c.wait -= dt;
      if (c.wait <= 0) {
        c.wait = 0.125;
        // Skip a mouthful if somebody's already had it.
        while (c.plan < PLAN.length && c.bites.some((b) => Math.hypot(b.x - PLAN[c.plan][0], b.y - PLAN[c.plan][1]) < 0.12)) c.plan++;
        if (c.plan < PLAN.length) munch(...PLAN[c.plan++]);
        else {
          c.eating = false;
          lick();
        }
      }
      if (gone() > 0.9) setTold(true);
    }
    c.crumbs = c.crumbs.filter((p) => {
      p.vy += c.u * 9 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.a += p.va * dt;
      return p.y < c.h + 30;
    });
    draw();
    return c.next >= 0 || c.eating || c.crumbs.length > 0 || !settled(c.dx, 0, 0.1) || !settled(c.dy, 0, 0.1) || !settled(c.da, 0, 0.0005);
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const f = frameRef.current;
    if (!f) return;
    c.w = w;
    c.h = h;
    c.k = fit(canvasRef.current, w, h);
    const up = w < h;
    const low = !up && h < 430;
    c.u = up ? Math.min(w * 0.345, h * 0.2) : Math.min(w * 0.205, h * (low ? 0.42 : 0.38));
    c.x = up ? w * 0.46 : w * 0.672;
    c.y = up ? h * 0.36 : h * (low ? 0.36 : 0.41);
    c.a = up ? -0.13 : -0.17;
    c.font = family(f, "--fq-bagel");
    const had = c.bites;
    c.art = freeze(c.n, c.u * c.k);
    c.bites = had;
    chew();
    draw();
    fontReady(f, "--fq-bagel").then(() => frameRef.current && draw());
  });

  const ask = (n: number) => {
    const c = st.current;
    setTold(false);
    setPick(n);
    c.eating = false;
    if (still()) {
      serve(n < 0 ? 1 : n);
      if (n >= 0) {
        for (const [x, y] of PLAN) c.bites.push({ x, y, r: 0.32, a: x * 9 });
        chew();
        lick();
        setTold(true);
      }
      c.crumbs = [];
      draw();
      return;
    }
    if (n < 0) {
      c.next = -1;
      c.crumbs = [];
      serve(1);
      c.dx = { x: c.w * 0.9, v: 0 };
    } else if (n === c.n && !c.bites.length && c.next < 0) {
      c.eating = true;
      c.wait = 0.1;
    } else {
      c.next = n;
      c.dx.v = -c.w * 0.5;
    }
    wake();
  };
  useReset(playKey, () => ask(-1));

  /** Where on the lolly a press landed, if it did. */
  const spot = (e: React.PointerEvent | React.MouseEvent) => {
    const c = st.current;
    const p = localPoint(frameRef.current!, e.clientX, e.clientY);
    const dx = (p.x - c.x - c.dx.x) / c.u;
    const dy = (p.y - c.y - c.dy.x) / c.u;
    const x = dx * Math.cos(c.a) + dy * Math.sin(c.a) + LONG * 0.58;
    const y = -dx * Math.sin(c.a) + dy * Math.cos(c.a);
    return x > -0.1 && x < LONG && Math.abs(y) < 0.56 ? { x, y } : null;
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(1300);
    for (const [n, hold] of [[1, 5600], [2, 6200], [4, 6000], [0, 3000]]) {
      await g.move(f.querySelector(`[data-ask="${n}"]`), 800);
      await g.click();
      await g.wait(hold);
    }
  });

  const now = pick >= 0 ? ASKED[pick] : null;
  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.lo)}
      onPointerDown={(e) => {
        if ((e.target as Element).closest("button") || st.current.next >= 0) return;
        const p = spot(e);
        if (!p) return;
        const c = st.current;
        if (pick < 0) setPick(c.n);
        if (still()) return ask(c.n);
        munch(p.x, p.y);
        // Someone who's started will want the rest of it.
        c.eating = true;
        c.wait = 0.75;
        wake();
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
      <p className={s.brand}>
        <b>Polos Brisa</b> ice lollies, by tricycle
      </p>
      <div className={s.side}>
        <h3>The answer’s on the stick.</h3>
        <ul>
          {ASKED.map((a, i) => (
            <li key={a.q}>
              <button type="button" data-ask={i} aria-expanded={pick === i && told} className={cx(pick === i && s.on)} style={{ "--c": a.c } as CSSProperties} onClick={() => ask(i)}>
                <i aria-hidden="true" />
                {a.q}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className={s.more} aria-live="polite">
        {now && told ? (
          <p key={pick}>
            <span className={s.sr}>{now.stick} </span>
            {now.a}
          </p>
        ) : pick < 0 ? (
          <p className={s.how}>Or just start eating.</p>
        ) : null}
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
