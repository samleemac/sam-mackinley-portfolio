"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { family, fontReady, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { seeded } from "../transitions/motion";
import { magnet, type Sprite } from "./magnets";
import s from "./fridge.module.css";

/* ------------------------------------------------------------------ */
/* Q12. It's all on the fridge, like everything that matters. There's one  */
/* set of letters and every answer's spelt out of it, so asking something  */
/* sends them scurrying. You can move them about yourself, obviously.      */
/* ------------------------------------------------------------------ */

const ASKED = [
  { q: "What time’s pick-up?", say: ["BY", "SIX"], a: "At five past, Nuria starts putting the chairs up. Loudly." },
  { q: "Do they have a nap?", say: ["SOME", "DO"], a: "The rest lie down and tell each other secrets for forty minutes." },
  { q: "Do I pack a lunch?", say: ["NO", "SOUP"], a: "It’s soup, then something, then fruit. Tell us what they can’t eat and it’s never on the table." },
  { q: "What about spare clothes?", say: ["TWO", "SETS"], a: "One for the paint. One for whatever happens after the paint." },
  { q: "And if they’re ill?", say: ["STAY", "HOME"], a: "Ring us before eight. They can come back once they’ve had a whole day of being fine." },
];
const HELLO = ["HI"];

/** The fewest letters that'll spell all of it. */
const SET = (() => {
  const need = new Map<string, number>();
  for (const w of [HELLO, ...ASKED.map((a) => a.say)]) {
    const n = new Map<string, number>();
    for (const ch of w.join("")) n.set(ch, (n.get(ch) ?? 0) + 1);
    n.forEach((v, ch) => need.set(ch, Math.max(need.get(ch) ?? 0, v)));
  }
  const all = [...need].flatMap(([ch, n]) => Array.from({ length: n }, () => ch));
  // Shuffled, or the pile would be in the order of the answers.
  const r = seeded(12);
  return all.map((ch) => ({ ch, o: r() })).sort((a, b) => a.o - b.o).map((a) => a.ch);
})();

type Letter = { ch: string; sp: Sprite | null; x: Spring; y: Spring; a: Spring; z: Spring; hx: number; hy: number; ha: number; tx: number; ty: number; ta: number; wait: number; used: boolean };

export function FridgeDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pick, setPick] = useState(-1);
  const [told, setTold] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    px: 100,
    ax: 0,
    ay: 0,
    font: "sans-serif",
    n: -1,
    ls: SET.map((ch): Letter => ({ ch, sp: null, x: { x: 0, v: 0 }, y: { x: 0, v: 0 }, a: { x: 0, v: 0 }, z: { x: 0, v: 0 }, hx: 0, hy: 0, ha: 0, tx: 0, ty: 0, ta: 0, wait: 0, used: false })),
    order: SET.map((_, i) => i),
    held: -1,
    gx: 0,
    gy: 0,
    mx: 0,
    my: 0,
    asking: false,
  });

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.w) return;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    for (const pass of [0, 1])
      for (const i of c.order) {
        const l = c.ls[i];
        if (!l.sp) continue;
        const { face, shade, w, pad } = l.sp;
        const W = w + pad * 2;
        const H = c.px * 0.76 + pad * 2;
        const z = Math.max(0, l.z.x);
        // Anything held is above everything, shadows and all.
        if (pass === 0 ? z > 0.5 : z <= 0.5) continue;
        g.save();
        g.translate(l.x.x + z * c.px * 0.05, l.y.x + z * c.px * 0.13);
        g.rotate(l.a.x);
        g.globalAlpha = 0.5 - z * 0.2;
        g.drawImage(shade, -W / 2, -H / 2, W, H);
        g.restore();
        g.save();
        g.translate(l.x.x, l.y.x - z * c.px * 0.05);
        g.rotate(l.a.x);
        g.scale(1 + z * 0.1, 1 + z * 0.1);
        g.drawImage(face, -W / 2, -H / 2, W, H);
        g.restore();
      }
  };

  /** Choose which letters go up, nearest first, and send the rest home. */
  const plan = (say: string[]) => {
    const c = st.current;
    const had = new Set(c.ls.filter((l) => l.used));
    for (const l of c.ls) {
      l.used = false;
      l.tx = l.hx;
      l.ty = l.hy;
      l.ta = l.ha;
    }
    const r = seeded(say.join("").length * 7 + 1);
    let n = 0;
    say.forEach((word, row) => {
      let x = c.ax;
      const y = c.ay + row * c.px * 0.92;
      for (const ch of word) {
        const near = c.ls
          .filter((l) => l.ch === ch && !l.used)
          .sort((a, b) => Math.hypot(a.x.x - x, a.y.x - y) - Math.hypot(b.x.x - x, b.y.x - y))[0];
        if (!near) continue;
        near.used = true;
        const w = near.sp?.w ?? c.px * 0.7;
        near.tx = x + w / 2;
        near.ty = y + (r() - 0.5) * c.px * 0.07;
        near.ta = (r() - 0.5) * 0.17;
        near.wait = 0.12 + n++ * 0.075;
        x += w + c.px * 0.035;
      }
    });
    // The ones coming down go first, to be out of the way.
    let m = 0;
    for (const l of c.ls) if (!l.used) l.wait = had.has(l) ? m++ * 0.03 : 0;
    // Whoever's in the answer ends up on top of the pile.
    c.order.sort((a, b) => Number(c.ls[a].used) - Number(c.ls[b].used));
  };
  const snap = () => {
    for (const l of st.current.ls) {
      l.x = { x: l.tx, v: 0 };
      l.y = { x: l.ty, v: 0 };
      l.a = { x: l.ta, v: 0 };
      l.z = { x: 0, v: 0 };
    }
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    let busy = c.held >= 0;
    c.ls.forEach((l, i) => {
      if (i === c.held) {
        spring(l.x, c.mx - c.gx, 900, 48, dt);
        spring(l.y, c.my - c.gy, 900, 48, dt);
        spring(l.a, Math.max(-0.6, Math.min(0.6, l.x.v * 0.0006)), 120, 12, dt);
        spring(l.z, 1, 300, 26, dt);
        return;
      }
      if (l.wait > 0) {
        l.wait -= dt;
        busy = true;
        return;
      }
      const far = Math.hypot(l.tx - l.x.x, l.ty - l.y.x);
      spring(l.x, l.tx, 74, 13.2, dt);
      spring(l.y, l.ty, 92, 14.4, dt);
      // They turn into the slide and click straight at the end of it.
      spring(l.a, l.ta + Math.max(-0.5, Math.min(0.5, l.x.v * 0.0005)), 130, 14, dt);
      spring(l.z, far > c.px * 0.16 ? 0.72 : 0, 260, 26, dt);
      if (!settled(l.x, l.tx, 0.2) || !settled(l.y, l.ty, 0.2) || !settled(l.a, l.ta, 0.004) || !settled(l.z, 0, 0.01)) busy = true;
    });
    if (c.asking && c.ls.every((l) => !l.used || (l.wait <= 0 && Math.hypot(l.tx - l.x.x, l.ty - l.y.x) < c.px * 0.1))) {
      c.asking = false;
      setTold(true);
    }
    draw();
    return busy;
  });

  const say = (n: number) => (n < 0 ? HELLO : ASKED[n].say);
  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const f = frameRef.current;
    if (!f) return;
    c.w = w;
    c.h = h;
    c.k = fit(canvasRef.current, w, h);
    const up = w < h;
    const small = up && h < 660;
    const low = !up && h < 430;
    c.px = up ? Math.min(w * 0.2, h * (small ? 0.092 : 0.106)) : Math.min(w * 0.099, h * (low ? 0.22 : 0.185));
    c.ax = up ? 20 : w * 0.415;
    c.ay = up ? (small ? 90 : 138) : h * (low ? 0.2 : 0.17);
    c.font = family(f, "--fq-titan");
    // The pile, spread out enough to pick from.
    const box = up ? [w * 0.07, c.ay + c.px * 1.62, w * 0.84, h * (small ? 0.115 : 0.18)] : [w * 0.425, Math.max(c.ay + c.px * 1.75, h * 0.5), w * 0.5, h * 0.94 - Math.max(c.ay + c.px * 1.75, h * 0.5)];
    const cols = up ? 7 : 7;
    const rows = Math.ceil(c.ls.length / cols);
    const r = seeded(40);
    const cut = () => {
      c.ls.forEach((l, i) => {
        l.sp = magnet(l.ch, i, c.px, c.k, c.font);
      });
    };
    cut();
    c.ls.forEach((l, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const inRow = Math.min(cols, c.ls.length - row * cols);
      l.hx = box[0] + ((col + 0.5 + (r() - 0.5) * 0.34) / inRow) * box[2];
      l.hy = box[1] + ((row + 0.5 + (r() - 0.5) * 0.3) / rows) * box[3];
      l.ha = (r() - 0.5) * 1.15;
    });
    plan(say(c.n));
    snap();
    draw();
    fontReady(f, "--fq-titan").then(() => {
      if (!frameRef.current) return;
      cut();
      plan(say(c.n));
      snap();
      draw();
    });
  });

  const ask = (n: number) => {
    const c = st.current;
    c.n = n;
    c.held = -1;
    setPick(n);
    setTold(false);
    plan(say(n));
    if (still()) {
      snap();
      draw();
      if (n >= 0) setTold(true);
      return;
    }
    c.asking = n >= 0;
    wake();
  };
  useReset(playKey, () => ask(-1));
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(1000);
    for (const [n, hold] of [[0, 3600], [3, 3800], [2, 4000], [4, 3400]]) {
      await g.move(f.querySelector(`[data-ask="${n}"]`), 750);
      await g.click();
      await g.wait(hold);
    }
  });

  const hit = (x: number, y: number) => {
    const c = st.current;
    for (let i = c.order.length - 1; i >= 0; i--) {
      const l = c.ls[c.order[i]];
      if (Math.hypot(l.x.x - x, l.y.x - y) < c.px * 0.42) return c.order[i];
    }
    return -1;
  };
  const drop = () => {
    const c = st.current;
    if (c.held < 0) return;
    // It stays where you put it, which is how magnets work.
    const l = c.ls[c.held];
    l.tx = Math.max(c.px * 0.4, Math.min(c.w - c.px * 0.4, l.x.x + l.x.v * 0.05));
    l.ty = Math.max(c.px * 0.4, Math.min(c.h - c.px * 0.4, l.y.x + l.y.v * 0.05));
    l.ta = l.a.x;
    c.held = -1;
    wake();
  };
  const now = pick >= 0 ? ASKED[pick] : null;
  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.fr)}
      onPointerDown={(e) => {
        if ((e.target as Element).closest("button")) return;
        const c = st.current;
        const p = localPoint(frameRef.current!, e.clientX, e.clientY);
        const i = hit(p.x, p.y);
        if (i < 0) return;
        if (e.nativeEvent.isTrusted) e.currentTarget.setPointerCapture(e.pointerId);
        c.held = i;
        c.gx = p.x - c.ls[i].x.x;
        c.gy = p.y - c.ls[i].y.x;
        c.mx = p.x;
        c.my = p.y;
        c.ls[i].wait = 0;
        c.order.splice(c.order.indexOf(i), 1);
        c.order.push(i);
        wake();
      }}
      onPointerMove={(e) => {
        const c = st.current;
        if (c.held < 0) return;
        const p = localPoint(frameRef.current!, e.clientX, e.clientY);
        c.mx = p.x;
        c.my = p.y;
      }}
      onPointerUp={drop}
      onPointerCancel={drop}
    >
      <span className={s.handle} aria-hidden="true" />
      <div className={s.paper}>
        <span className={s.pin} aria-hidden="true" />
        <p className={s.brand}>
          <b>Los Botones</b> nursery, two to five
        </p>
        <h3>It’s all on the fridge.</h3>
        <ul>
          {ASKED.map((a, i) => (
            <li key={a.q}>
              <button type="button" data-ask={i} aria-expanded={pick === i && told} className={cx(pick === i && s.on)} onClick={() => ask(i)}>
                {a.q}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <canvas ref={canvasRef} aria-hidden="true" />
      <div className={s.more} aria-live="polite">
        {now && told ? (
          <p key={pick}>
            <span className={s.sr}>{now.say.join(" ").toLowerCase()}. </span>
            {now.a}
          </p>
        ) : null}
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
