"use client";

import { useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { family, fontReady, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import s from "./pull.module.css";

/* ------------------------------------------------------------------ */
/* T18. Pulled quotes. Every theatre prints the one good word and three  */
/* dots. Here you can take hold of the poster and pull: it's folded like */
/* a concertina, and the rest of what they said is in the folds. Being   */
/* shown what was left out is what makes you trust what was left in.     */
/* ------------------------------------------------------------------ */

type Bill = { word: string; over: string[]; under: string[]; by: string; bg: string; ink: string; wide: [number, number, number, number]; tall: [number, number, number, number] };
/** Where each one's pasted up: left, top, width (all % of the frame) and tilt. */
const BILLS: Bill[] = [
  {
    word: "unforgettable", over: ["The parking was"], under: ["but go anyway. Best two hours", "I’ve had since the wedding."], by: "Rosa, row C",
    bg: "#ffd60a", ink: "#17130a", wide: [3, 25, 54, -3.6], tall: [3, 25.5, 90, -3],
  },
  {
    word: "a triumph", over: ["Getting my husband into", "a theatre at all was"], under: ["in itself. He cried twice. He’s", "asked me what’s on next."], by: "Carme, row B",
    bg: "#d4230c", ink: "#ffffff", wide: [57, 19, 40, 3.2], tall: [15, 43, 82, 3.2],
  },
  {
    word: "speechless", over: ["My mother, who talks through", "everything, was"], under: ["for ninety minutes. I can’t", "thank you enough."], by: "Xenia, row H",
    bg: "#17130a", ink: "#ffb3d1", wide: [46, 60, 51, -2.4], tall: [3, 61.5, 88, -2.2],
  },
  {
    word: "I laughed", over: [], under: ["in completely the wrong place.", "They stopped, let me finish,", "and carried on."], by: "Iker, row A",
    bg: "#fffdf8", ink: "#17130a", wide: [4, 62, 39, 2.6], tall: [17, 79, 79, 2.6],
  },
];
type Part = { el: HTMLElement; shade: HTMLElement | null; tall: number; up: boolean; n: number };

export function PullDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(-1);
  const [asked, setAsked] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    open: -1,
    drag: null as null | { i: number; y: number; from: number; moved: number },
    skip: false,
    bills: BILLS.map(() => ({ q: { x: 0, v: 0 } as Spring, to: 0, el: null as HTMLElement | null, parts: [] as Part[], full: 0, shut: 0, lift: 0, x: 0, y: 0, a: 0 })),
  });

  /** Put every fold where it should be for how far each bill's been pulled. */
  const place = () => {
    const c = st.current;
    const most = Math.max(...c.bills.map((b) => b.q.x));
    c.bills.forEach((b, i) => {
      if (!b.el) return;
      const v = b.q.x;
      const e = clamp(v);
      b.el.style.transform = `translate(${(b.x * e).toFixed(1)}px, ${(b.y * e).toFixed(1)}px) rotate(${(b.a * (1 - e * 0.86)).toFixed(2)}deg)`;
      b.el.style.zIndex = v > 0.01 ? "20" : String(i + 1);
      b.el.style.setProperty("--dim", String(clamp((most - v) * 0.5, 0, 0.5)));
      b.el.style.setProperty("--e", String(e));
      let up = 0;
      let down = b.shut;
      let zu = 0;
      let zd = 0;
      for (const p of b.parts) {
        // The folds nearest the word open first.
        const k = clamp(v * 1.45 - p.n * 0.14, 0, 1.12);
        const fold = (1 - k) * (Math.PI / 2);
        const flat = Math.cos(fold) * p.tall;
        const deep = Math.sin(fold) * p.tall;
        const way = p.n % 2 ? 1 : -1;
        const turn = ((fold * 180) / Math.PI) * way;
        if (p.up) {
          up -= flat;
          p.el.style.transform = `translate3d(0, ${(up + flat - p.tall).toFixed(2)}px, ${zu.toFixed(1)}px) rotateX(${turn.toFixed(2)}deg)`;
          zu += deep * way * -1;
        } else {
          p.el.style.transform = `translate3d(0, ${down.toFixed(2)}px, ${zd.toFixed(1)}px) rotateX(${(-turn).toFixed(2)}deg)`;
          down += flat;
          zd += deep * way * -1;
        }
        p.el.style.visibility = k < 0.012 ? "hidden" : "visible";
        if (p.shade) p.shade.style.opacity = String(clamp(Math.abs(Math.sin(fold)) * (p.n % 2 ? 0.62 : 0.2)));
      }
      b.el.style.setProperty("--end", `${down.toFixed(1)}px`);
    });
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    let busy = !!c.drag;
    c.bills.forEach((b, i) => {
      if (c.drag?.i === i) return;
      spring(b.q, b.to, b.to ? 120 : 160, b.to ? 13 : 24, dt);
      if (settled(b.q, b.to, 0.0015)) b.q = { x: b.to, v: 0 };
      else busy = true;
    });
    place();
    return busy;
  });

  const measure = () => {
    const c = st.current;
    const f = frameRef.current;
    if (!f || !c.w) return;
    const up = c.w < c.h;
    const g = document.createElement("canvas").getContext("2d")!;
    g.font = `100px ${family(f, "--ts-rozha")}`;
    const wide = (x: string) => g.measureText(x).width / 100;
    f.querySelectorAll<HTMLElement>("[data-bill]").forEach((el, i) => {
      const q = BILLS[i];
      const b = c.bills[i];
      const [x, y, W, a] = up ? q.tall : q.wide;
      const px = (W / 100) * c.w;
      // Pasted-up letters fill the paper, whatever the word.
      const word = Math.min((px * 0.9) / wide(q.word), c.h * (up ? 0.12 : 0.3));
      const line = Math.min((px * 0.88) / Math.max(...[...q.over, ...q.under].map(wide)), px * 0.09, c.h * 0.075);
      el.style.left = `${x}%`;
      el.style.top = `${y}%`;
      el.style.width = `${px}px`;
      el.style.setProperty("--word", `${word.toFixed(1)}px`);
      el.style.setProperty("--line", `${line.toFixed(1)}px`);
      b.el = el;
      b.a = a;
      b.shut = el.querySelector<HTMLElement>("[data-word]")!.offsetHeight;
      const all = Array.from(el.querySelectorAll<HTMLElement>("[data-fold]"));
      const over = all.filter((p) => p.dataset.fold === "over").reverse();
      const under = all.filter((p) => p.dataset.fold === "under");
      const part = (p: HTMLElement, n: number, isUp: boolean): Part => ({ el: p, shade: p.querySelector("i"), tall: p.offsetHeight, up: isUp, n });
      b.parts = [...over.map((p, n) => part(p, n, true)), ...under.map((p, n) => part(p, n, false))];
      const above = over.reduce((v, p) => v + p.offsetHeight, 0);
      const below = under.reduce((v, p) => v + p.offsetHeight, 0);
      b.full = above + b.shut + below;
      // Open, it comes to where the whole of it can be seen.
      const top = (y / 100) * c.h;
      const [lo, hi] = up ? [c.h * 0.24, c.h * 0.955] : [c.h * (c.h < 430 ? 0.03 : 0.195), c.h * 0.955];
      const mid = clamp(top + b.shut / 2, lo + above + b.shut / 2, Math.max(lo + above + b.shut / 2, hi - below - b.shut / 2));
      b.y = mid - (top + b.shut / 2);
      const left = (x / 100) * c.w;
      b.x = clamp(left, c.w * 0.05, c.w * 0.95 - px) - left;
    });
    place();
  };

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const f = frameRef.current;
    c.w = w;
    c.h = h;
    measure();
    if (f) fontReady(f, "--ts-rozha").then(measure);
  });

  const pull = (i: number) => {
    const c = st.current;
    c.open = i;
    c.bills.forEach((b, k) => {
      b.to = k === i ? 1 : 0;
      if (still()) b.q = { x: b.to, v: 0 };
    });
    setOpen(i);
    place();
    wake();
  };

  useReset(playKey, () => {
    st.current.drag = null;
    st.current.bills.forEach((b) => (b.q = { x: 0, v: 0 }));
    pull(-1);
    setAsked(false);
  });

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(1500);
    const c = st.current;
    const list = f.querySelectorAll("[data-bill]");
    const at = (e: Element): [number, number] => {
      const R = f.getBoundingClientRect();
      const r = e.getBoundingClientRect();
      return [(r.left + r.width * 0.55 - R.left) / R.width, (r.top + r.height * 0.55 - R.top) / R.height];
    };
    for (const [i, hold] of [[0, 3200], [2, 3200], [1, 2600]]) {
      const p = at(list[i]);
      await g.move(p, 900);
      g.down();
      await g.move([p[0] + 0.01, Math.min(0.97, p[1] + (c.w < c.h ? 0.16 : 0.24))], 900);
      g.up();
      await g.wait(hold);
    }
  });

  const y = (e: React.PointerEvent) => localPoint(frameRef.current!, e.clientX, e.clientY).y;
  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.pq)}
      onPointerMove={(e) => {
        const c = st.current;
        const d = c.drag;
        if (!d) return;
        const go = y(e) - d.y;
        d.moved = Math.max(d.moved, Math.abs(go));
        const b = c.bills[d.i];
        const v = d.from + go / Math.max(80, (b.full - b.shut) * 0.8);
        // It gives a bit past the end, then it's just paper.
        b.q = { x: v > 1 ? 1 + (1 - Math.exp(-(v - 1) * 2)) * 0.09 : Math.max(0, v), v: 0 };
        if (c.open >= 0 && c.open !== d.i) {
          c.bills[c.open].to = 0;
          c.open = -1;
        }
        wake();
      }}
      onPointerUp={() => {
        const c = st.current;
        const d = c.drag;
        if (!d) return;
        c.drag = null;
        // A proper pull, so the click that follows it shouldn't undo it.
        c.skip = d.moved > 6;
        if (c.skip) {
          const v = c.bills[d.i].q.x;
          pull((d.from < 0.5 ? v > 0.2 : v > 0.8) ? d.i : -1);
        }
      }}
      onPointerCancel={() => {
        st.current.drag = null;
        wake();
      }}
    >
      <svg className={s.brolly} viewBox="0 0 400 400" aria-hidden="true">
        <path d="M20 190C40 90 120 34 200 34C280 34 360 90 380 190C350 164 318 166 296 192C270 160 226 158 200 190C174 158 130 160 104 192C82 166 50 164 20 190Z" />
        <path d="M200 20V330C200 372 146 372 146 332" fill="none" strokeWidth="13" strokeLinecap="round" />
      </svg>
      <header className={s.head}>
        <div>
          <p className={s.brand}>
            <b>Teatro Menudo</b> The Wrong Umbrella<span>, until Sunday</span>
          </p>
          <h3>Every theatre prints the good word. Pull it to see the rest.</h3>
        </div>
        <button type="button" onClick={() => setAsked(true)}>
          {asked ? "Demo only" : "Two for Friday"}
        </button>
      </header>
      {BILLS.map((q, i) => (
        <button
          key={q.word}
          type="button"
          data-bill={i}
          aria-expanded={open === i}
          className={s.bill}
          style={{ "--bg": q.bg, "--ink": q.ink } as CSSProperties}
          onPointerDown={(e) => {
            const c = st.current;
            c.skip = false;
            c.drag = { i, y: y(e), from: c.bills[i].q.x, moved: 0 };
            if (e.isTrusted) e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onClick={() => {
            if (st.current.skip) {
              st.current.skip = false;
              return;
            }
            pull(open === i ? -1 : i);
          }}
        >
          {q.over.map((l) => (
            <span key={l} data-fold="over" className={cx(s.fold, s.over)}>
              <i />
              {l}{" "}
            </span>
          ))}
          <span data-word className={s.word}>
            <em aria-hidden="true">…</em>
            {q.word}
            <em aria-hidden="true">…</em>{" "}
          </span>
          {q.under.map((l) => (
            <span key={l} data-fold="under" className={cx(s.fold, s.under)}>
              <i />
              {l}{" "}
            </span>
          ))}
          <span data-fold="under" className={cx(s.fold, s.under, s.by)}>
            <i />
            {q.by}
          </span>
          <span className={s.tab} aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M12 4V19M5 12.5L12 19.5L19 12.5" />
            </svg>
          </span>
        </button>
      ))}
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
