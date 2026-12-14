"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import s from "./quote.module.css";

/* Instant quote, rebuilt. Instead of guessing "10 to 30 m²", you draw the  */
/* job on a plan of a garden: drag the area, pull its corner, and the size, */
/* the soil to shift and the price all move with your hand. The price shows */
/* what it's made of, how many skips, how many days, and the first date we  */
/* can start, then books the free site visit in the same card.              */

type Job = "patio" | "trench" | "drive";
const JOBS: { id: Job; name: string; note: string; depth: number }[] = [
  { id: "patio", name: "Patio dig-out", note: "Turf off, 25 cm down, ready for slabs", depth: 0.25 },
  { id: "trench", name: "Drainage trench", note: "60 cm wide, pipe and gravel in", depth: 0.6 },
  { id: "drive", name: "Driveway prep", note: "30 cm out, sub-base in, compacted", depth: 0.3 },
];
const PLAN_W = 16;
const PLAN_H = 10;
const SLOTS = ["Tue 13 Jan · 9:00", "Wed 14 Jan · 16:00", "Sat 17 Jan · 10:00"];

function price(job: Job, w: number, h: number, soil: boolean, narrow: boolean, weekend: boolean) {
  const area = job === "trench" ? w * 0.6 : w * h;
  const depth = JOBS.find((j) => j.id === job)?.depth ?? 0.25;
  const volume = area * depth * 1.3; // soil bulks up once dug
  const days = Math.max(1, Math.ceil(job === "trench" ? w / 9 : area / 14));
  let labour = job === "trench" ? w * 46 : area * (job === "drive" ? 26 : 28);
  if (narrow) labour *= 1.12;
  const machine = days * (narrow ? 150 : 185);
  const skips = soil ? Math.max(1, Math.ceil(volume / 6)) : 0;
  const tipping = skips * 235;
  const materials = job === "trench" ? w * 21 : area * (job === "drive" ? 23 : 12);
  let total = labour + machine + tipping + materials;
  if (weekend) total *= 1.15;
  const k = weekend ? 1.15 : 1;
  return {
    area,
    volume,
    days,
    skips,
    parts: [
      { n: "Labour", v: labour * k, c: "#e0703a" },
      { n: "Digger", v: machine * k, c: "#f2b544" },
      { n: "Skips and tipping", v: tipping * k, c: "#8a6b4e" },
      { n: "Materials", v: materials * k, c: "#6f8f6a" },
    ],
    lo: Math.round((total * 0.93) / 10) * 10,
    hi: Math.round((total * 1.07) / 10) * 10,
  };
}

/** A number that rolls to its new value. */
function useRoll(target: number) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / 600);
      const e = 1 - Math.pow(1 - p, 3);
      const x = a + (target - a) * e;
      from.current = x;
      setV(x);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return v;
}

const eur = (n: number) => `€${Math.round(n).toLocaleString("en-GB")}`;

export function QuoteXDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const planRef = useRef<HTMLDivElement>(null);
  const cornerRef = useRef<HTMLSpanElement>(null);
  const jobRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const soilRef = useRef<HTMLButtonElement>(null);
  const bookRef = useRef<HTMLButtonElement>(null);
  const slotRef = useRef<HTMLButtonElement>(null);
  const [job, setJob] = useState<Job>("patio");
  const [box, setBox] = useState({ x: 4.5, y: 4.2, w: 4.5, h: 3 });
  const [soil, setSoil] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [weekend, setWeekend] = useState(false);
  const [stage, setStage] = useState<"quote" | "slots" | "booked">("quote");
  const [slot, setSlot] = useState<string | null>(null);
  const [dragging, setDragging] = useState<null | "move" | "size">(null);
  const drag = useRef<{ mode: "move" | "size"; px: number; py: number; b: typeof box } | null>(null);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setJob("patio");
      setBox({ x: 4.5, y: 4.2, w: 4.5, h: 3 });
      setSoil(false);
      setNarrow(false);
      setWeekend(false);
      setStage("quote");
      setSlot(null);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  const q = price(job, box.w, box.h, soil, narrow, weekend);
  const lo = useRoll(q.lo);
  const hi = useRoll(q.hi);
  const sum = q.parts.reduce((a, p) => a + p.v, 0) || 1;

  const pickJob = (j: Job) => {
    setJob(j);
    setStage("quote");
    setBox((b) => (j === "trench" ? { x: 2, y: 7.6, w: Math.max(6, b.w), h: 0.6 } : { ...b, h: b.h < 1.5 ? 3 : b.h, y: Math.min(b.y, PLAN_H - 3.2) }));
  };

  const metresPerPx = () => PLAN_W / (planRef.current?.offsetWidth || 1);
  const onDown = (e: React.PointerEvent) => {
    const mode = (e.target as HTMLElement).closest("[data-size]") ? "size" : "move";
    const f = frameRef.current;
    if (!f) return;
    const p = localPoint(f, e.clientX, e.clientY);
    drag.current = { mode, px: p.x, py: p.y, b: box };
    setDragging(mode);
    if (e.isTrusted) f.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const f = frameRef.current;
    if (!d || !f) return;
    if (e.isTrusted && e.buttons === 0) {
      drag.current = null;
      setDragging(null);
      return;
    }
    const p = localPoint(f, e.clientX, e.clientY);
    const k = metresPerPx();
    const dx = (p.x - d.px) * k;
    const dy = (p.y - d.py) * k;
    const snap = (v: number) => Math.round(v * 10) / 10;
    if (d.mode === "move") {
      setBox({ ...d.b, x: snap(Math.min(PLAN_W - d.b.w, Math.max(0.3, d.b.x + dx))), y: snap(Math.min(PLAN_H - d.b.h - 0.2, Math.max(2.6, d.b.y + dy))) });
    } else {
      const w = snap(Math.min(PLAN_W - d.b.x - 0.2, Math.max(job === "trench" ? 1.5 : 1, d.b.w + dx)));
      const h = job === "trench" ? 0.6 : snap(Math.min(PLAN_H - d.b.y - 0.2, Math.max(1, d.b.h + dy)));
      setBox({ ...d.b, w, h });
    }
  };
  const onUp = () => {
    drag.current = null;
    setDragging(null);
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1300);
    const f = frameRef.current;
    const plan = planRef.current;
    if (!f || !plan) return;
    await g.move(cornerRef.current, 900);
    g.down();
    const fr = f.getBoundingClientRect();
    const pr = plan.getBoundingClientRect();
    const at = (mx: number, my: number): [number, number] => [(pr.left + (mx / PLAN_W) * pr.width - fr.left) / fr.width, (pr.top + (my / PLAN_H) * pr.height - fr.top) / fr.height];
    await g.move(at(11.5, 9.2), 1400);
    g.up();
    await g.wait(700);
    await g.move(soilRef.current, 800);
    await g.click();
    await g.wait(1300);
    await g.move(jobRefs.current[1], 800);
    await g.click();
    await g.wait(1500);
    await g.move(bookRef.current, 900);
    await g.click();
    await g.wait(800);
    await g.move(slotRef.current, 600);
    await g.click();
    await g.wait(2000);
  });

  const jobInfo = JOBS.find((j) => j.id === job) ?? JOBS[0];
  const pct = (v: number, of: number) => `${(v / of) * 100}%`;
  return (
    <div ref={frameRef} className={cx(t.frame, s.qx)} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
      <section className={s.side}>
        <header className={s.brand}>
          <b>Terra</b>
          <span>groundworks</span>
        </header>
        <div ref={planRef} className={cx(s.plan, dragging && s.planActive)} aria-label="Plan of a garden. Drag the area and its corner to match your job.">
          <span className={s.house}>House</span>
          <span className={s.path} aria-hidden="true" />
          <span className={s.gate}>{narrow ? "Gate 90 cm" : "Gate"}</span>
          <span className={s.tree} style={{ left: "84%", top: "52%" }} aria-hidden="true" />
          <span className={s.tree} style={{ left: "8%", top: "80%" }} aria-hidden="true" />
          <div
            className={cx(s.area, s[`a_${job}`], dragging && s.areaOn)}
            style={{ left: pct(box.x, PLAN_W), top: pct(box.y, PLAN_H), width: pct(box.w, PLAN_W), height: pct(box.h, PLAN_H) }}
            onPointerDown={onDown}
            role="group"
            aria-label={`Job area ${box.w.toFixed(1)} by ${box.h.toFixed(1)} metres`}
          >
            <span className={s.dimW}>{box.w.toFixed(1)} m</span>
            {job !== "trench" && <span className={s.dimH}>{box.h.toFixed(1)} m</span>}
            <b className={s.areaLabel}>{job === "trench" ? `${box.w.toFixed(1)} m run` : `${q.area.toFixed(1)} m²`}</b>
            <span ref={cornerRef} className={s.corner} data-size aria-hidden="true" />
          </div>
          <span className={s.scale} aria-hidden="true">
            <i />1 m
          </span>
          <span className={s.compass} aria-hidden="true">
            N
          </span>
        </div>
        <p className={s.planHint}>{dragging ? "Let go when it looks right" : "Drag the area to move it, pull the corner to size it"}</p>
        <figure className={s.like}>
          <img src="/studio/media/dig-mini.webp" alt="" />
          <figcaption>
            <small>A job like this, last month</small>
            <b>{job === "trench" ? "18 m of land drain, Betanzos" : job === "drive" ? "Two-car drive, Oleiros" : "Patio base, Culleredo"}</b>
            <span>{job === "trench" ? "2 days · €1,180" : job === "drive" ? "3 days · €2,950" : "2 days · €1,240"} · ★★★★★ &ldquo;Left it spotless&rdquo;</span>
          </figcaption>
        </figure>
        <div className={s.soil}>
          <span>
            <b>≈ {q.volume.toFixed(1)} m³</b> of soil
          </span>
          <span>
            <b>{q.skips || "No"}</b> {q.skips === 1 ? "skip" : "skips"}
          </span>
          <span>
            <b>{q.days}</b> {q.days === 1 ? "day" : "days"} on site
          </span>
        </div>
      </section>

      <section className={s.card}>
        <small className={s.kick}>Instant quote · no email needed</small>
        <h3>What are we digging?</h3>
        <div className={s.jobs}>
          {JOBS.map((j, k) => (
            <button
              key={j.id}
              ref={(el) => {
                jobRefs.current[k] = el;
              }}
              type="button"
              aria-pressed={job === j.id}
              onClick={() => pickJob(j.id)}
            >
              <svg viewBox="0 0 32 32" aria-hidden="true">
                {j.id === "patio" && <path d="M4 22h24M6 22l3-8h14l3 8M10 14v-3h12v3" />}
                {j.id === "trench" && <path d="M3 12h9v10h8V12h9M12 18h8M15 18v4M18 18v4" />}
                {j.id === "drive" && <path d="M5 26 11 6M27 26 21 6M16 8v3M16 15v3M16 22v3" />}
              </svg>
              <b>{j.name}</b>
              <small>{j.note}</small>
            </button>
          ))}
        </div>
        <div className={s.opts}>
          {[
            { k: "soil", on: soil, set: setSoil, label: "Take the soil away", ref: soilRef },
            { k: "narrow", on: narrow, set: setNarrow, label: "Narrow side gate", ref: undefined },
            { k: "weekend", on: weekend, set: setWeekend, label: "Weekend work", ref: undefined },
          ].map((o) => (
            <button key={o.k} ref={o.ref} type="button" role="switch" aria-checked={o.on} onClick={() => o.set(!o.on)}>
              <i aria-hidden="true" />
              {o.label}
            </button>
          ))}
        </div>

        <div className={s.total}>
          <div>
            <small>Your price for {jobInfo.name.toLowerCase()}</small>
            <b>
              {eur(lo)} <span>to</span> {eur(hi)}
            </b>
          </div>
          <div className={s.bars} aria-label="What the price is made of">
            {q.parts.map((p) => (
              <i key={p.n} style={{ width: `${(p.v / sum) * 100}%`, background: p.c }} />
            ))}
          </div>
          <ul className={s.legend}>
            {q.parts
              .filter((p) => p.v > 0)
              .map((p) => (
                <li key={p.n}>
                  <i style={{ background: p.c }} aria-hidden="true" />
                  {p.n} <b>{eur(p.v)}</b>
                </li>
              ))}
          </ul>
        </div>

        {stage === "booked" ? (
          <p className={s.booked} role="status">
            <i aria-hidden="true">✓</i>
            <span>
              <b>Marcos will come round {slot}.</b> He&apos;ll measure up and fix the price on the day. Nothing to pay until we start.
            </span>
          </p>
        ) : stage === "slots" ? (
          <div className={s.slots}>
            <small>Pick a time for the free site visit</small>
            <div>
              {SLOTS.map((x, k) => (
                <button
                  key={x}
                  ref={k === 0 ? slotRef : undefined}
                  type="button"
                  onClick={() => {
                    setSlot(x);
                    setStage("booked");
                  }}
                >
                  {x}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className={s.cta}>
            <button ref={bookRef} type="button" onClick={() => setStage("slots")}>
              Book a free site visit
            </button>
            <span>
              Earliest start <b>Mon 12 Jan</b>
              <br />
              Fixed price after the visit
            </span>
          </div>
        )}
        <p className={s.trust}>
          <span>
            <b>★★★★★ 4.9</b> from 212 Google reviews · Fully insured · Tidy finish, soil gone
          </span>
        </p>
      </section>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
