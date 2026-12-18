"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { localPoint } from "./pointer";
import { damp, reducedMotion, useLoop } from "./smooth";
import s from "./hero.module.css";

/* ------------------------------------------------------------------ */
/* H1. Live room: a hero where named cursors are at work on the page.  */
/* Sam rewrites the coloured words, a customer books a call, Google    */
/* reads the headline and indexes it. Your pointer joins in as "You":  */
/* the others say hi when you get close, and you can rewrite the words */
/* or flip the lights yourself.                                         */
/* ------------------------------------------------------------------ */

const PHRASES = [
  { text: "work hard.", color: "#1f7ae0" },
  { text: "look sharp.", color: "#c04fdc" },
  { text: "load fast.", color: "#3f9a1a" },
  { text: "get found.", color: "#e07a00" },
  { text: "feel like you.", color: "#e0457b" },
];

type BotId = "sam" | "customer" | "google";
const BOTS: { id: BotId; name: string; color: string; ink: string; start: [number, number] }[] = [
  { id: "sam", name: "Sam", color: "#d36ff0", ink: "#2a0a33", start: [0.12, 0.28] },
  { id: "customer", name: "Customer", color: "#1f7ae0", ink: "#fff", start: [0.82, 0.58] },
  { id: "google", name: "Google", color: "#111", ink: "#fff", start: [0.74, 0.22] },
];

type Cur = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; phase: number };
type Box = { x: number; y: number; w: number; h: number };

class Stop extends Error {}

export function LiveRoomDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const phraseRef = useRef<HTMLSpanElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const callRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const scanRef = useRef<HTMLSpanElement>(null);
  const beamsRef = useRef<SVGGElement>(null);
  const botEls = useRef<Record<BotId, HTMLSpanElement | null>>({ sam: null, customer: null, google: null });
  const youEl = useRef<HTMLSpanElement>(null);

  const cur = useRef<Record<BotId, Cur>>({
    sam: { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, phase: 0 },
    customer: { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, phase: 2.1 },
    google: { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, phase: 4.2 },
  });
  const you = useRef({ x: 0, y: 0, on: false, sway: 0 });
  const clock = useRef(0);
  const visible = useRef(true);

  const [phraseIdx, setPhraseIdx] = useState(0);
  const [typed, setTyped] = useState(PHRASES[0].text);
  const [selectedBy, setSelectedBy] = useState<string | null>(null);
  const [typing, setTyping] = useState(false);
  const [dark, setDark] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [toast, setToast] = useState<{ key: number; text: string; by: string } | null>(null);
  const [indexed, setIndexed] = useState(0);
  const [greet, setGreet] = useState<Record<BotId, boolean>>({ sam: false, customer: false, google: false });
  const editing = useRef(false);
  const phraseNow = useRef(0);

  /** A box in the frame's own pixels, from where it is on screen. */
  const boxOf = useCallback((el: Element | null): Box | null => {
    const frame = frameRef.current;
    if (!frame || !el) return null;
    const f = frame.getBoundingClientRect();
    const k = frame.offsetWidth / (f.width || 1);
    const r = el.getBoundingClientRect();
    return { x: (r.left - f.left) * k, y: (r.top - f.top) * k, w: r.width * k, h: r.height * k };
  }, []);

  // Every cursor glides on a soft spring toward its goal, with a faint
  // drift so they never look parked; the beams lean toward your pointer.
  const kick = useLoop((dt) => {
    clock.current += dt;
    const T = clock.current;
    (Object.keys(cur.current) as BotId[]).forEach((id) => {
      const c = cur.current[id];
      const el = botEls.current[id];
      let left = dt;
      while (left > 0) {
        const h = Math.min(left, 1 / 240);
        c.vx += ((c.tx - c.x) * 58 - c.vx * 13) * h;
        c.vy += ((c.ty - c.y) * 58 - c.vy * 13) * h;
        c.x += c.vx * h;
        c.y += c.vy * h;
        left -= h;
      }
      const wx = Math.sin(T * 0.9 + c.phase) * 2.2;
      const wy = Math.cos(T * 0.7 + c.phase) * 1.8;
      const tilt = Math.max(-14, Math.min(14, c.vx * 0.02));
      if (el) el.style.transform = `translate3d(${(c.x + wx).toFixed(1)}px, ${(c.y + wy).toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
    });
    const y = you.current;
    const frame = frameRef.current;
    if (frame && beamsRef.current) {
      const want = y.on ? (y.x / frame.offsetWidth - 0.5) * 2 : Math.sin(T * 0.35) * 0.35;
      y.sway = damp(y.sway, want, 3, dt);
      beamsRef.current.style.transform = `skewX(${(-y.sway * 9).toFixed(2)}deg)`;
    }
    return visible.current;
  });

  // Only run while the hero can be seen.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const io = new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting;
      if (e.isIntersecting) kick();
    });
    io.observe(frame);
    return () => io.disconnect();
  }, [kick]);

  /** Retype the coloured words to the next phrase, as someone. */
  const rewrite = useCallback(async (by: string, alive: () => boolean, fast = false) => {
    if (editing.current) return;
    editing.current = true;
    try {
      const next = (phraseNow.current + 1) % PHRASES.length;
      setSelectedBy(by);
      await sleep(fast ? 260 : 650, alive);
      setSelectedBy(null);
      setTyping(true);
      setTyped("");
      phraseNow.current = next;
      setPhraseIdx(next);
      const text = PHRASES[next].text;
      for (let i = 1; i <= text.length; i++) {
        await sleep(fast ? 38 : 70 + Math.random() * 50, alive);
        setTyped(text.slice(0, i));
      }
      await sleep(350, alive);
    } finally {
      setTyping(false);
      setSelectedBy(null);
      editing.current = false;
    }
  }, []);

  // The bots' little routines, looping until replayed or unmounted.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    let live = true;
    const alive = () => live;
    const W = () => frame.offsetWidth;
    const H = () => frame.offsetHeight;
    const motionless = reducedMotion();

    (Object.keys(cur.current) as BotId[]).forEach((id) => {
      const bot = BOTS.find((b) => b.id === id)!;
      const c = cur.current[id];
      c.x = c.tx = bot.start[0] * W();
      c.y = c.ty = bot.start[1] * H();
      c.vx = c.vy = 0;
    });
    phraseNow.current = 0;
    editing.current = false;
    const reset = window.setTimeout(() => {
      setPhraseIdx(0);
      setTyped(PHRASES[0].text);
      setSelectedBy(null);
      setToast(null);
      setIndexed(0);
    }, 0);
    kick();

    /** Move a bot, bending the path a little like a hand would. */
    const to = async (id: BotId, x: number, y: number, settle = 0) => {
      const c = cur.current[id];
      const dx = x - c.x;
      const dy = y - c.y;
      const len = Math.hypot(dx, dy);
      if (len > 60 && !motionless) {
        const bend = (Math.random() - 0.5) * 0.35 * len;
        c.tx = c.x + dx * 0.55 - (dy / len) * bend;
        c.ty = c.y + dy * 0.55 + (dx / len) * bend;
        kick();
        await until(() => Math.hypot(c.tx - c.x, c.ty - c.y) < len * 0.18, alive, 1600);
      }
      c.tx = x;
      c.ty = y;
      if (motionless) {
        c.x = x;
        c.y = y;
      }
      kick();
      await until(() => Math.hypot(x - c.x, y - c.y) < 2.5 && Math.hypot(c.vx, c.vy) < 40, alive, 2600);
      if (settle) await sleep(settle, alive);
    };

    const sam = async () => {
      await sleep(900, alive);
      for (;;) {
        const p = boxOf(phraseRef.current);
        if (p && !editing.current) {
          await to("sam", p.x + p.w * 0.15, p.y + p.h * 0.55, 150);
          await to("sam", p.x + p.w - 2, p.y + p.h * 0.6);
          await rewrite("Sam", alive);
        }
        const q = boxOf(phraseRef.current);
        if (q) await to("sam", q.x + q.w + W() * 0.03, q.y + q.h * 0.95);
        await sleep(1700, alive);
        await to("sam", W() * (0.08 + Math.random() * 0.08), H() * (0.22 + Math.random() * 0.12), 1400);
      }
    };

    const customer = async () => {
      await sleep(1900, alive);
      let n = 0;
      for (;;) {
        const b = boxOf(callRef.current);
        if (b) {
          await to("customer", b.x + b.w * 0.7, b.y + b.h * 0.6, 260);
          setPressed(true);
          await sleep(170, alive);
          setPressed(false);
          n += 1;
          setToast({ key: n, text: "Call booked ✓", by: "Customer" });
          await sleep(1500, alive);
        }
        const card = boxOf(cardRef.current);
        if (card) await to("customer", card.x + card.w * (0.55 + Math.random() * 0.3), card.y + H() * 0.07, 1500);
        await to("customer", W() * (0.74 + Math.random() * 0.12), H() * (0.52 + Math.random() * 0.1), 2600);
      }
    };

    const google = async () => {
      await sleep(3200, alive);
      for (;;) {
        const head = headRef.current;
        const lines = head ? Array.from(head.querySelectorAll<HTMLElement>("[data-hl]")) : [];
        const scan = scanRef.current;
        for (const line of lines) {
          const b = boxOf(line);
          if (!b) continue;
          await to("google", b.x, b.y + b.h * 0.92, 120);
          if (scan) {
            scan.style.left = `${b.x}px`;
            scan.style.top = `${b.y + b.h * 0.94}px`;
            scan.style.width = "0px";
            scan.style.opacity = "1";
          }
          // Read along the line, the underline drawing behind.
          const c = cur.current.google;
          const end = b.x + b.w;
          c.tx = end;
          kick();
          await until(
            () => {
              if (scan) scan.style.width = `${Math.max(0, c.x - b.x).toFixed(1)}px`;
              return Math.abs(end - c.x) < 3;
            },
            alive,
            2600,
          );
          if (scan) scan.style.width = `${b.w}px`;
          await sleep(160, alive);
          if (scan) scan.style.opacity = "0";
        }
        setIndexed((k) => k + 1);
        await sleep(900, alive);
        await to("google", W() * (0.66 + Math.random() * 0.14), H() * (0.16 + Math.random() * 0.08), 4200);
      }
    };

    const runs = [sam(), customer(), google()];
    runs.forEach((r) => r.catch(() => {}));
    return () => {
      live = false;
      window.clearTimeout(reset);
      editing.current = false;
    };
  }, [playKey, kick, boxOf, rewrite]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1800);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Your own cursor: shown while you're over the hero. Get close to one of
  // the others and it says hi.
  const lastHi = useRef<Record<BotId, number>>({ sam: 0, customer: 0, google: 0 });
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType === "touch" && !full) return;
    const frame = frameRef.current;
    const el = youEl.current;
    if (!frame || !el) return;
    const p = localPoint(frame, e.clientX, e.clientY);
    const y = you.current;
    y.x = p.x;
    y.y = p.y;
    y.on = true;
    el.style.opacity = "1";
    frame.classList.add(s.hasYou);
    el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
    const now = performance.now();
    (Object.keys(cur.current) as BotId[]).forEach((id) => {
      const c = cur.current[id];
      if (Math.hypot(c.x - p.x, c.y - p.y) < frame.offsetWidth * 0.07 && now - lastHi.current[id] > 2600) {
        lastHi.current[id] = now;
        setGreet((g) => ({ ...g, [id]: true }));
        window.setTimeout(() => setGreet((g) => ({ ...g, [id]: false })), 1500);
      }
    });
    kick();
  };
  const onLeave = () => {
    you.current.on = false;
    if (youEl.current) youEl.current.style.opacity = "0";
    frameRef.current?.classList.remove(s.hasYou);
  };

  const youAlive = () => true;
  const phrase = PHRASES[phraseIdx];

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.h, dark && s.dark, full && s.touchFree)}
      onPointerMove={onMove}
      onPointerDown={onMove}
      onPointerLeave={onLeave}
      onPointerUp={(e) => e.pointerType === "touch" && onLeave()}
    >
      <i className={s.grid} aria-hidden="true" />
      <nav className={s.nav}>
        <span className={s.logo}>
          <span className={s.mark} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          Sam MacKinley Studio
        </span>
        <span className={s.links}>
          <span>Work</span>
          <span>Plans</span>
          <span>Contact</span>
          <button type="button" className={s.lights} aria-label={dark ? "Lights on" : "Lights off"} onClick={() => setDark((d) => !d)}>
            <i />
          </button>
        </span>
      </nav>

      <ol className={s.dots} aria-hidden="true">
        {PHRASES.map((p, i) => (
          <li key={p.text} className={i === phraseIdx ? s.dotOn : undefined} style={{ ["--c" as string]: p.color }} />
        ))}
      </ol>

      <h3 ref={headRef} className={s.head}>
        <span data-hl className={s.hl}>
          Websites that
        </span>
        <span data-hl className={s.hl}>
          <span
            ref={phraseRef}
            className={cx(s.phrase, selectedBy && s.selected, typing && s.typing)}
            style={{ color: phrase.color, ["--sel" as string]: selectedBy === "You" ? "#b9e03a" : "#d36ff0" }}
            role="button"
            tabIndex={0}
            title="Rewrite"
            onClick={() => void rewrite("You", youAlive, true)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                void rewrite("You", youAlive, true);
              }
            }}
          >
            {typed || "​"}
          </span>
        </span>
      </h3>
      <span ref={scanRef} className={s.scan} aria-hidden="true" />
      {indexed > 0 && (
        <span key={indexed} className={s.badge} aria-hidden="true">
          Indexed ✓
        </span>
      )}

      <p className={s.sub}>Design, build and care for small businesses, from Galicia, Spain. Have a look around: you&rsquo;re not the only one here.</p>
      <span className={s.ctas}>
        <button
          ref={callRef}
          type="button"
          className={cx(s.call, pressed && s.pressed)}
          onClick={() => setToast({ key: Date.now(), text: "Call booked ✓", by: "You" })}
        >
          Book a 15 min call
        </button>
        <span className={s.ghostBtn}>See the work ↗</span>
        {toast && (
          <span key={toast.key} className={s.toast}>
            <b>{toast.by}</b> {toast.text}
          </span>
        )}
      </span>

      <div ref={cardRef} className={s.card}>
        <svg className={s.beams} viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
          <g ref={beamsRef} className={s.beamGroup}>
            <path d="M440 400 C 380 260, 120 140, -40 0 L 210 0 C 300 150, 430 260, 470 400 Z" fill="#1f7ae0" />
            <path d="M470 400 C 440 260, 320 120, 270 0 L 470 0 C 480 140, 490 270, 500 400 Z" fill="#8fd21e" />
            <path d="M500 400 C 510 270, 560 140, 560 0 L 760 0 C 690 150, 560 270, 530 400 Z" fill="#f2c14e" />
            <path d="M530 400 C 600 270, 800 150, 1040 0 L 1040 120 C 860 200, 640 290, 560 400 Z" fill="#d36ff0" />
          </g>
          <g className={s.sparks}>
            <path d="M300 70 l8 -22 l8 22 l22 8 l-22 8 l-8 22 l-8 -22 l-22 -8 Z" />
            <path d="M560 120 l6 -16 l6 16 l16 6 l-16 6 l-6 16 l-6 -16 l-16 -6 Z" />
            <path d="M700 60 l7 -19 l7 19 l19 7 l-19 7 l-7 19 l-7 -19 l-19 -7 Z" />
            <path d="M200 200 l5 -13 l5 13 l13 5 l-13 5 l-5 13 l-5 -13 l-13 -5 Z" />
          </g>
        </svg>
        <div className={s.cardText}>
          <b>Latest: Yoyogi, a coffee and matcha concept site</b>
          <span>Two shops, one menu, and a matcha grade picker that loads fast on the walk over.</span>
        </div>
      </div>

      {BOTS.map((b) => (
        <span
          key={b.id}
          ref={(el) => {
            botEls.current[b.id] = el;
          }}
          className={cx(s.cursor, b.id === "google" && s.rainbow)}
          style={{ ["--c" as string]: b.color, ["--ink" as string]: b.ink }}
          aria-hidden="true"
        >
          <Arrow />
          <b>{greet[b.id] ? "Hi! 👋" : b.name}</b>
        </span>
      ))}
      <span ref={youEl} className={cx(s.cursor, s.you)} style={{ ["--c" as string]: "#c4ea3c", ["--ink" as string]: "#17210a" }} aria-hidden="true">
        <Arrow />
        <b>You</b>
      </span>
    </div>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M2.2 1.6 Q1.2 1.2 1.5 2.3 L6 18 Q6.4 19.2 7.2 18.1 L10 13 Q10.4 12.3 11.2 12.2 L17.8 11.4 Q19 11.2 18 10.4 Z" fill="var(--c)" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

function sleep(ms: number, alive: () => boolean) {
  return new Promise<void>((resolve, reject) => {
    window.setTimeout(() => (alive() ? resolve() : reject(new Stop())), ms);
  });
}

function until(test: () => boolean, alive: () => boolean, timeout: number) {
  return new Promise<void>((resolve, reject) => {
    const start = performance.now();
    const check = () => {
      if (!alive()) return reject(new Stop());
      if (test() || performance.now() - start > timeout) return resolve();
      requestAnimationFrame(check);
    };
    requestAnimationFrame(check);
  });
}
