"use client";

import { useEffect, useRef } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { scrollToEased } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { reduce } from "../remade/loop";
import { clamp, smooth, useReset } from "./shared";
import s from "./numbers.module.css";

/* ================================================================== */
/* 6. The numbers say it                                               */
/* A percentage is easy to shrug off, so here every number is a crowd   */
/* you can count. One set of dots tells all three stories: tables light */
/* up, no-shows drop away, hours of admin fall off the week. Each dot's */
/* place is a function of the scroll, so it runs backwards too, and the */
/* big number is simply how many dots are lit.                          */
/* ================================================================== */

type Story = {
  text: string;
  name: string;
  role: string;
  /** Dots in view before, and lit (or left) after. */
  total: number;
  from: number;
  to: number;
  cols: number;
  mode: "light" | "fall";
  /** What the live number counts, given how many dots are lit or left. */
  show: (n: number) => string;
  before: string;
  during: string;
  after: string;
  key: string;
};

const STORIES: Story[] = [
  {
    text: "We used to lose the first hour of every Saturday to the phone. Now the tables fill themselves overnight and I can get on with the ovens.",
    name: "Nuria Castro",
    role: "Owner, Forno Bakery",
    total: 100,
    from: 9,
    to: 62,
    cols: 10,
    mode: "light",
    show: (n) => String(n),
    before: "in every 100 tables booked online, before Mesa",
    during: "in every 100 tables booked online",
    after: "in every 100 tables booked online, with Mesa",
    key: "One dot is one table in a hundred",
  },
  {
    text: "The reminder texts did what we never managed. People either come or they tell us they can't, and we can give the table to someone else.",
    name: "Pablo Míguez",
    role: "Manager, Verde Café",
    total: 31,
    from: 31,
    to: 10,
    cols: 8,
    mode: "fall",
    show: (n) => String(n),
    before: "tables left empty by no-shows in a month",
    during: "tables left empty by no-shows in a month",
    after: "a month, once the reminder texts went out",
    key: "One dot is one table nobody turned up for",
  },
  {
    text: "Private hire used to be emails back and forth for a week. Now people pick a date, pay the deposit and we just show up and cook.",
    name: "Iria Seoane",
    role: "Co-founder, Sala Events",
    total: 56,
    from: 56,
    to: 12,
    cols: 14,
    mode: "fall",
    show: (n) => `${Math.round(n / 4)}h`,
    before: "of admin, every week",
    during: "of admin, every week",
    after: "of admin a week, and eleven hours back",
    key: "One dot is fifteen minutes at a laptop",
  },
];
const COUNT = 100;
const S = STORIES.length;

// A repeatable shuffle, so dots don't light or fall in rows.
const RANK = STORIES.map((st, k) => {
  const list = Array.from({ length: st.total }, (_, i) => i);
  let seed = 17 + k * 31;
  for (let i = list.length - 1; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  const rank = new Array<number>(st.total);
  list.forEach((dot, r) => (rank[dot] = r));
  return rank;
});

/** Each story: dots gather, hold on "before", change, hold on "after". */
const CHANGE = [0.32, 0.64];

export function StatCardsDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const numRefs = useRef<Array<HTMLElement | null>>([]);
  const capRefs = useRef<Array<HTMLElement | null>>([]);
  const storyRefs = useRef<Array<HTMLElement | null>>([]);
  const stop = useRef<() => void>(() => {});
  useReset(playKey, scRef, stop);

  useEffect(() => {
    const sc = scRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const box = canvas?.parentElement;
    if (!sc || !canvas || !ctx || !box) return;
    let W = 0;
    let H = 0;
    let raf = 0;
    let eased = -1;

    // What's left after a fall closes up into neat rows of five, so it can
    // be counted at a glance.
    const settled = (st: Story, i: number, rank: number) => {
      const from = place(st, i);
      const rows = Math.ceil(st.to / 5);
      return { ...from, x: ((rank % 5) + 0.5) * from.gap, y: H - (rows - Math.floor(rank / 5) - 0.5) * from.gap };
    };
    const place = (st: Story, i: number) => {
      const wide = W / H;
      // As close to the box's own shape as whole rows allow.
      let cols = st.cols;
      if (st.total === 100) cols = wide > 1.45 ? 20 : 10;
      else if (wide < 1.25) cols = Math.max(5, Math.round(Math.sqrt(st.total * wide)));
      const rows = Math.ceil(st.total / cols);
      const gap = Math.min(W / cols, H / rows);
      return { gap, x: ((i % cols) + 0.5) * gap, y: H - (rows - Math.floor(i / cols) - 0.5) * gap, r: gap * 0.36 };
    };

    const draw = (p: number) => {
      ctx.clearRect(0, 0, W, H * 1.4);
      const pos = clamp(p) * S;
      const k = Math.min(S - 1, Math.floor(pos));
      const f = pos - k;
      const st = STORIES[k];
      const prev = k ? STORIES[k - 1] : null;
      const change = clamp((f - CHANGE[0]) / (CHANGE[1] - CHANGE[0]));
      const gone = Math.abs(st.to - st.from);
      let count = 0;
      for (let i = 0; i < COUNT; i++) {
        const inNow = i < st.total;
        const inPrev = prev ? i < prev.total : false;
        if (!inNow && !inPrev) continue;
        // Travel from the last story's place, each dot leaving in turn.
        const go = smooth((f / 0.24) * 1.5 - (i / COUNT) * 0.5);
        const b = inNow ? place(st, i) : null;
        const prevLeft = prev && inPrev ? (prev.mode === "fall" ? RANK[k - 1][i] < prev.to : true) : false;
        const a = prev && inPrev && prevLeft ? (prev.mode === "fall" ? settled(prev, i, RANK[k - 1][i]) : place(prev, i)) : null;
        let x: number;
        let y: number;
        let r: number;
        let alpha = 1;
        if (a && b) {
          x = a.x + (b.x - a.x) * go;
          y = a.y + (b.y - a.y) * go - Math.sin(go * Math.PI) * H * 0.12;
          r = a.r + (b.r - a.r) * go;
        } else if (b) {
          ({ x, y, r } = b);
          r *= k === 0 ? 1 : go;
        } else if (a) {
          ({ x, y, r } = a);
          r *= 1 - go;
        } else continue;

        let lit = 0;
        if (inNow) {
          const rank = RANK[k][i];
          if (st.mode === "light") {
            const w = clamp(change * (gone + 6) - (rank - st.from));
            lit = rank < st.from ? 1 : rank < st.to ? smooth(w) : 0;
            if (w > 0 && w < 1 && rank >= st.from && rank < st.to) r *= 1 + Math.sin(w * Math.PI) * 0.35;
            if (lit > 0.5) count++;
          } else {
            lit = 1;
            const order = rank - st.to;
            // Falling is real falling: distance grows with the square of time.
            const w = order < 0 ? 0 : clamp((change * (gone + 9) - order) / 9);
            if (w > 0) {
              const side = ((rank * 37) % 11) / 5 - 1;
              y += (w * w * 1.7 - w * 0.3) * H;
              x += side * w * W * 0.07;
              alpha = 1 - clamp((w - 0.55) / 0.3);
              lit = 1 - w;
            }
            if (w < 0.12) count++;
            if (order < 0) {
              const home = settled(st, i, rank);
              const m = smooth((f - CHANGE[1]) / 0.13);
              x += (home.x - x) * m;
              y += (home.y - y) * m;
            }
          }
        } else if (prev) lit = prev.mode === "light" && RANK[k - 1][i] >= prev.to ? 0 : 1;
        if (prev && inPrev && prev.mode === "light" && RANK[k - 1][i] >= prev.to) lit *= go;

        ctx.globalAlpha = alpha * (0.2 + 0.8 * lit);
        ctx.fillStyle = lit > 0.02 ? (st.mode === "fall" || (prev && !inNow && prev.mode === "fall") ? "#c8431f" : "#ffcf3f") : "#ffffff";
        if (st.mode === "fall" && prev?.mode === "light" && go < 1) ctx.fillStyle = go < 0.5 ? "#ffcf3f" : "#c8431f";
        ctx.beginPath();
        ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      storyRefs.current.forEach((el, i) => {
        if (!el) return;
        const on = i === k;
        el.dataset.on = on ? "1" : "";
        el.dataset.after = on && change > 0.5 ? "1" : "";
      });
      const num = numRefs.current[k];
      if (num) {
        const text = st.show(count);
        if (num.textContent !== text) num.textContent = text;
      }
      const cap = capRefs.current[k];
      const words = change >= 0.98 ? st.after : change > 0.01 ? st.during : st.before;
      if (cap && cap.textContent !== words) cap.textContent = words;
    };

    const want = () => {
      const max = sc.scrollHeight - sc.clientHeight;
      return max > 0 ? Math.min(0.9999, sc.scrollTop / max) : 0;
    };
    // The dots trail the scroll by a few frames, which takes out the steps
    // of a mouse wheel.
    const loop = () => {
      const to = want();
      eased = eased < 0 || reduce() ? to : eased + (to - eased) * 0.16;
      if (Math.abs(to - eased) < 0.0004) eased = to;
      draw(eased);
      raf = eased === to ? 0 : requestAnimationFrame(loop);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const fit = () => {
      const w = box.clientWidth;
      const h = box.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = w;
      H = h;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * 1.4 * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      eased = -1;
      wake();
    };
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    sc.addEventListener("scroll", wake, { passive: true });
    fit();
    return () => {
      ro.disconnect();
      sc.removeEventListener("scroll", wake);
      cancelAnimationFrame(raf);
    };
  }, []);

  const goTo = (i: number) => {
    const sc = scRef.current;
    if (!sc) return;
    stop.current();
    stop.current = scrollToEased(sc, ((sc.scrollHeight - sc.clientHeight) * (i + 0.86)) / S, 2200);
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scRef.current;
    if (!sc) return;
    await g.wait(1300);
    await g.move([0.72, 0.6], 700);
    const max = sc.scrollHeight - sc.clientHeight;
    for (const [f, ms] of [[0.86, 2600], [1.3, 1500], [1.86, 2400], [2.3, 1500], [2.9, 2400]]) {
      stop.current = scrollToEased(sc, (max * f) / S, ms);
      await g.wait(ms + 900);
    }
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.nu)}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <div className={s.track}>
          <div className={s.stage}>
            <nav className={s.nav}>
              <b>Mesa</b>
              <span>Bookings for small restaurants</span>
              <a>Try it free for 30 days</a>
            </nav>
            <div className={s.words}>
              {STORIES.map((st, i) => (
                <article
                  key={st.name}
                  ref={(el) => {
                    storyRefs.current[i] = el;
                  }}
                  className={s.story}
                  data-on={i === 0 ? "1" : ""}
                  aria-label={`${st.show(st.from)} ${st.before}. ${st.show(st.to)} ${st.after}.`}
                >
                  <p className={s.num} aria-hidden="true">
                    <b
                      ref={(el) => {
                        numRefs.current[i] = el;
                      }}
                    >
                      {st.show(st.from)}
                    </b>
                    <span
                      ref={(el) => {
                        capRefs.current[i] = el;
                      }}
                    >
                      {st.before}
                    </span>
                  </p>
                  <blockquote>{st.text}</blockquote>
                  <p className={s.who}>
                    <b>{st.name}</b> {st.role}
                  </p>
                  <small className={s.key}>{st.key}</small>
                </article>
              ))}
            </div>
            <div className={s.dots}>
              <canvas ref={canvasRef} aria-hidden="true" />
            </div>
            <div className={s.foot}>
              <div className={s.steps}>
                {STORIES.map((st, i) => (
                  <button key={st.name} type="button" onClick={() => goTo(i)}>
                    {st.role.split(", ")[1]}
                  </button>
                ))}
              </div>
              <p>From each venue&rsquo;s own dashboard, six months with Mesa against the six before.</p>
            </div>
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
