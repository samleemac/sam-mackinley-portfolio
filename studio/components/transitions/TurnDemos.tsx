"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import t from "./demos.module.css";
import s from "./turn.module.css";

const m = (n: string) => `/studio/media/${n}.webp`;
const reduce = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------ */
/* P7. Page turn. A real menu, turned like a real one: the page lifts  */
/* from the spine, bends its light as it goes over and lands on the    */
/* other side, casting a shadow on the page underneath. Click a page   */
/* or the arrows, or grab the corner and turn it at your own speed:    */
/* let go past halfway and it falls over, short of it and it settles   */
/* back.                                                               */
/* ------------------------------------------------------------------ */

type Face = { kind: "pic"; pic: string; cap: string } | { kind: "list"; title: string; items: [string, string, string][] } | { kind: "cover" } | { kind: "end" } | { kind: "blank" };

// Pairs of pages: the cover sits alone on the right, the back page alone on the left.
const FACES: Face[] = [
  { kind: "blank" },
  { kind: "cover" },
  { kind: "pic", pic: "cafe-house-a", cap: "Calle del Prado 9, since 2019" },
  { kind: "list", title: "Breakfast", items: [["Tostada con tomate", "Sourdough, grated tomato, olive oil", "4.5"], ["Eggs on the griddle", "Two eggs, chorizo, peppers", "8"], ["Yoghurt and fruit", "Local honey, toasted oats", "6"], ["Porridge", "Oat milk, cinnamon, figs", "6.5"]] },
  { kind: "pic", pic: "cafe-bakery", cap: "Out of the oven at eight" },
  { kind: "list", title: "Bakes", items: [["Pistachio croissant", "Laminated by hand, 72 hours", "3.2"], ["Black sesame bun", "Charcoal dough, sesame cream", "2.8"], ["Matcha melon bun", "Crackled top, soft middle", "3"], ["Double choc cookie", "Sea salt, still warm", "2.5"]] },
  { kind: "pic", pic: "cafe-house-b", cap: "Upstairs, for long lunches" },
  { kind: "list", title: "Matcha & coffee", items: [["Ceremonial matcha", "Whisked to order, Uji", "4.5"], ["Matcha latte", "Oat or whole milk", "4.8"], ["Flat white", "House blend, Huila", "3.2"], ["Cold brew", "18 hours, served long", "3.8"]] },
  { kind: "end" },
  { kind: "blank" },
];
const SPREADS = FACES.length / 2; // left = 2i, right = 2i + 1

function Page({ f, side }: { f: Face; side: "l" | "r" }) {
  if (f.kind === "blank") return null;
  return (
    <span className={cx(s.pg, s[`pg_${side}`])}>
      {f.kind === "cover" && (
        <span className={s.cover}>
          <small>Est. 2019</small>
          <b>Hoja</b>
          <em>coffee · matcha · bakes</em>
          <small>Menu</small>
        </span>
      )}
      {f.kind === "pic" && (
        <span className={s.pic}>
          <img src={m(f.pic)} alt="" draggable={false} />
          <i>{f.cap}</i>
        </span>
      )}
      {f.kind === "list" && (
        <span className={s.list}>
          <b>{f.title}</b>
          {f.items.map(([n, d, p]) => (
            <span key={n}>
              <i>
                {n}
                <small>{d}</small>
              </i>
              <em>{p}</em>
            </span>
          ))}
        </span>
      )}
      {f.kind === "end" && (
        <span className={s.end}>
          <b>Book a table</b>
          <em>or just walk in</em>
          <span className={s.endBtn}>Reserve</span>
          <small>Open daily 8 to 8 · Calle del Prado 9</small>
        </span>
      )}
      <span className={s.gloss} aria-hidden="true" />
    </span>
  );
}

export function PageTurnDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const leafRef = useRef<HTMLSpanElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const prevRef = useRef<HTMLButtonElement>(null);
  const [sp, setSp] = useState(0);
  const [turn, setTurn] = useState<null | 1 | -1>(null);
  const busy = useRef(false);
  const drag = useRef<{ x0: number; w: number; dir: 1 | -1; a: number } | null>(null);
  const anim = useRef<Animation | null>(null);
  const raf = useRef(0);

  /** Bend the leaf to an angle (0 to 180), with the light following. */
  const setAngle = (a: number, dir: 1 | -1) => {
    const leaf = leafRef.current;
    if (!leaf) return;
    leaf.style.transform = `rotateY(${dir === 1 ? -a : a}deg)`;
    leaf.style.setProperty("--a", (a / 180).toFixed(3));
  };

  const finish = (dir: 1 | -1, from: number, to: number) => {
    const leaf = leafRef.current;
    if (!leaf) return;
    const ms = reduce() ? 1 : Math.max(220, Math.abs(to - from) * 5);
    const start = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / ms);
      const e = 1 - Math.pow(1 - k, 3);
      setAngle(from + (to - from) * e, dir);
      if (k < 1) raf.current = requestAnimationFrame(step);
      else {
        if (to === 180) setSp((x) => x + dir);
        setTurn(null);
        busy.current = false;
      }
    };
    raf.current = requestAnimationFrame(step);
  };

  const go = (dir: 1 | -1) => {
    if (busy.current) return;
    if ((dir === 1 && sp >= SPREADS - 1) || (dir === -1 && sp <= 0)) return;
    busy.current = true;
    setTurn(dir);
    requestAnimationFrame(() => finish(dir, 0, 180));
  };

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      cancelAnimationFrame(raf.current);
      anim.current?.cancel();
      busy.current = false;
      setTurn(null);
      setSp(0);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(900);
    await g.move(nextRef.current, 800);
    await g.click();
    await g.wait(1500);
    // Grab the corner and turn it by hand.
    await g.move([0.8, 0.8], 700);
    g.down();
    await g.move([0.5, 0.72], 900);
    await g.move([0.3, 0.7], 600);
    g.up();
    await g.wait(1400);
    await g.move(nextRef.current, 700);
    await g.click();
    await g.wait(1500);
    await g.move(prevRef.current, 800);
    await g.click();
    await g.wait(1300);
  });

  const onDown = (e: React.PointerEvent) => {
    if (busy.current || (e.target as HTMLElement).closest("button")) return;
    const book = bookRef.current;
    if (!book) return;
    const r = book.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const dir: 1 | -1 = x > 0.5 ? 1 : -1;
    if ((dir === 1 && sp >= SPREADS - 1) || (dir === -1 && sp <= 0)) return;
    busy.current = true;
    drag.current = { x0: e.clientX, w: r.width / 2, dir, a: 0 };
    setTurn(dir);
    if (e.isTrusted) (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = (e.clientX - d.x0) * -d.dir;
    d.a = Math.max(0, Math.min(180, (dx / (d.w * 1.6)) * 180));
    setAngle(d.a, d.dir);
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    // A tap turns the page; a drag decides by how far it went.
    if (d.a < 4) finish(d.dir, d.a, 180);
    else finish(d.dir, d.a, d.a > 80 ? 180 : 0);
  };

  // What's on each visible page. During a turn the pages underneath are the
  // ones being revealed; the leaf carries the old page front and the new back.
  const L = (i: number) => FACES[i * 2];
  const R = (i: number) => FACES[i * 2 + 1];
  const left = turn === -1 ? L(sp - 1) : L(sp);
  const right = turn === 1 ? R(sp + 1) : R(sp);

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.pt)}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <div ref={bookRef} className={cx(s.book, sp === 0 && !turn && s.closedL, sp === SPREADS - 1 && !turn && s.closedR)}>
        <span className={s.half}>
          <Page f={left} side="l" />
        </span>
        <span className={s.half}>
          <Page f={right} side="r" />
        </span>
        {turn && (
          <span ref={leafRef} className={cx(s.leaf, turn === 1 ? s.leafR : s.leafL)} style={{ ["--a" as string]: 0 }}>
            <span className={s.face}>{turn === 1 ? <Page f={R(sp)} side="r" /> : <Page f={L(sp)} side="l" />}</span>
            <span className={cx(s.face, s.back)}>{turn === 1 ? <Page f={L(sp + 1)} side="l" /> : <Page f={R(sp - 1)} side="r" />}</span>
          </span>
        )}
        <span className={cx(s.cast, turn && s.castOn)} aria-hidden="true" />
      </div>
      <div className={s.ctrl}>
        <button ref={prevRef} type="button" aria-label="Previous page" disabled={sp === 0} onClick={() => go(-1)}>
          ←
        </button>
        <span>
          {sp + 1} / {SPREADS}
        </span>
        <button ref={nextRef} type="button" aria-label="Next page" disabled={sp === SPREADS - 1} onClick={() => go(1)}>
          →
        </button>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* P8. Blinds. Like the slatted blinds in a sunny room: click a link   */
/* and the slats tilt shut from the top down, catching the light, then */
/* tilt open again onto the next page. Each slat lands a beat after    */
/* the one above, so the change reads as one sweep, not a flash.       */
/* ------------------------------------------------------------------ */

const ROOMS = [
  { id: "home", name: "Home", pic: "cafe-house-b", kick: "Interiors for old buildings", h: "Quiet rooms, honest materials.", tone: "#efe7dc" },
  { id: "work", name: "Projects", pic: "cafe-house-a", kick: "Selected work · 2019 to 2026", h: "A café in a 1920s pharmacy.", tone: "#e4ebe4" },
  { id: "studio", name: "Studio", pic: "cafe-bakery", kick: "Three of us, one long table", h: "We draw everything by hand first.", tone: "#ece3e8" },
];
const SLATS = 14;

export function BlindsDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const linkRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [page, setPage] = useState(0);
  const [run, setRun] = useState<{ to: number; k: number } | null>(null);
  const runs = useRef(0);

  const go = (to: number) => {
    if (run || to === page) return;
    if (reduce()) return setPage(to);
    runs.current += 1;
    const k = runs.current;
    setRun({ to, k });
    window.setTimeout(() => setPage(to), 640);
    window.setTimeout(() => setRun((r) => (r?.k === k ? null : r)), 1400);
  };

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setRun(null);
      setPage(0);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(900);
    await g.move(linkRefs.current[1], 900);
    await g.click();
    await g.wait(2200);
    await g.move(linkRefs.current[2], 700);
    await g.click();
    await g.wait(2200);
    await g.move(linkRefs.current[0], 700);
    await g.click();
    await g.wait(1800);
  });

  const r = ROOMS[page];
  const next = run ? ROOMS[run.to] : r;

  return (
    <div ref={frameRef} className={cx(t.frame, s.bl)} style={{ ["--tone" as string]: r.tone }}>
      <div key={page} className={s.blPage}>
        <img src={m(r.pic)} alt="" />
        <div className={s.blText}>
          <small>{r.kick}</small>
          <h3>{r.h}</h3>
          <span>See the rooms →</span>
        </div>
      </div>
      <header className={s.blBar}>
        <b>Lattice</b>
        <nav>
          {ROOMS.map((x, i) => (
            <button
              key={x.id}
              ref={(el) => {
                linkRefs.current[i] = el;
              }}
              type="button"
              aria-current={page === i ? "page" : undefined}
              onClick={() => go(i)}
            >
              {x.name}
            </button>
          ))}
        </nav>
      </header>
      {run && (
        <div key={run.k} className={s.slats} aria-hidden="true" style={{ ["--slat" as string]: next.tone }}>
          {Array.from({ length: SLATS }, (_, i) => (
            <i key={i} style={{ ["--i" as string]: i }} />
          ))}
          <b className={s.blLabel}>{next.name}</b>
        </div>
      )}
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
