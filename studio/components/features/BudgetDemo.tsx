"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "./CursorDemos";
import { useGhostScript } from "./pointer";
import s from "./budget.module.css";

/* ------------------------------------------------------------------ */
/* F18. Your budget, spent well. Most quote forms ask for a budget and  */
/* go quiet. This one spends it in front of you: every combination of   */
/* what a garden could have is weighed against what you want it for,    */
/* and the best one that fits is planted. Keep something and the rest   */
/* reshuffles around it. It also tells you what a little more would do. */
/* ------------------------------------------------------------------ */

type Want = "eat" | "kids" | "quiet";
const WANTS: { id: Want; label: string }[] = [
  { id: "eat", label: "Long dinners" },
  { id: "kids", label: "Kids" },
  { id: "quiet", label: "Peace and quiet" },
];
type Item = { id: string; name: string; cost: number; v: Record<Want, number> };
const ITEMS: Item[] = [
  { id: "deck", name: "Oak deck", cost: 2900, v: { eat: 30, kids: 8, quiet: 14 } },
  { id: "table", name: "Long table", cost: 650, v: { eat: 22, kids: 6, quiet: 3 } },
  { id: "fire", name: "Fire pit", cost: 750, v: { eat: 14, kids: 6, quiet: 9 } },
  { id: "lights", name: "String lights", cost: 300, v: { eat: 12, kids: 3, quiet: 4 } },
  { id: "herbs", name: "Herb beds", cost: 550, v: { eat: 11, kids: 4, quiet: 7 } },
  { id: "tree", name: "Apple tree", cost: 250, v: { eat: 4, kids: 6, quiet: 7 } },
  { id: "swing", name: "Swing", cost: 600, v: { eat: 1, kids: 24, quiet: 2 } },
  { id: "sand", name: "Sandpit", cost: 450, v: { eat: 1, kids: 17, quiet: 1 } },
  { id: "pond", name: "Pond", cost: 1650, v: { eat: 6, kids: 3, quiet: 28 } },
  { id: "hedge", name: "Tall hedge", cost: 950, v: { eat: 8, kids: 6, quiet: 21 } },
  { id: "house", name: "Greenhouse", cost: 2400, v: { eat: 12, kids: 5, quiet: 19 } },
  { id: "path", name: "Stone path", cost: 800, v: { eat: 6, kids: 5, quiet: 8 } },
];
const STEP = 50;
const MIN = 500;
const MAX = 12000;
const eur = (n: number) => `€${n.toLocaleString("en-GB")}`;

/** The best set for the money, checked against every combination (0/1 knapsack). */
function spend(budget: number, wants: Want[], keep: string[], skip: string[]) {
  const kept = ITEMS.filter((x) => keep.includes(x.id));
  const cap = Math.floor((budget - kept.reduce((a, x) => a + x.cost, 0)) / STEP);
  const rest = ITEMS.filter((x) => !keep.includes(x.id) && !skip.includes(x.id));
  if (cap < 0) return { ids: keep, cost: kept.reduce((a, x) => a + x.cost, 0), over: true };
  const best = new Float64Array(cap + 1);
  const took = rest.map(() => new Uint8Array(cap + 1));
  rest.forEach((x, i) => {
    const w = x.cost / STEP;
    const v = wants.length ? wants.reduce((a, k) => a + x.v[k], 0) / wants.length : (x.v.eat + x.v.kids + x.v.quiet) / 3;
    // Better change left over than a sandpit nobody asked for.
    if (v < 3) return;
    for (let c = cap; c >= w; c--) {
      if (best[c - w] + v > best[c] + 1e-9) {
        best[c] = best[c - w] + v;
        took[i][c] = 1;
      }
    }
  });
  const ids = [...keep];
  let c = cap;
  for (let i = rest.length - 1; i >= 0; i--) {
    if (took[i][c]) {
      ids.push(rest[i].id);
      c -= rest[i].cost / STEP;
    }
  }
  return { ids, cost: ITEMS.filter((x) => ids.includes(x.id)).reduce((a, x) => a + x.cost, 0), over: false };
}

/* ---- The garden: a scale model, one picture for each thing in it ----
   Made with Higgsfield, each over the same bare lawn from the same spot, then
   lifted off it with its own shadow, so any mix of them sits together. Back to front. */
const SHOTS: [id: string, x: number, y: number, w: number, h: number][] = [
  ["hedge", 445.9, 33.5, 523.2, 258.2],
  ["house", 337.6, 21.6, 252.6, 195.3],
  ["path", 190.2, 156.6, 479.9, 190.1],
  ["pond", 185.1, 148.9, 216.5, 118.0],
  ["swing", 593.8, 54.6, 235.6, 228.2],
  ["deck", 401.0, 239.1, 397.4, 173.1],
  ["table", 479.4, 247.8, 244.8, 131.9],
  ["herbs", 74.2, 176.7, 323.2, 163.9],
  ["sand", 356.7, 345.7, 192.8, 96.4],
  ["fire", 291.2, 295.2, 122.2, 82.4],
  ["tree", 420.1, 289.6, 211.9, 172.1],
  ["lights", 435.6, 39.7, 363.4, 280.8],
];
const shot = (n: string) => `/studio/media/gd-${n}.webp`;

export function BudgetDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const rangeId = useId();
  const [budget, setBudget] = useState(3000);
  const [wants, setWants] = useState<Want[]>(["eat"]);
  const [keep, setKeep] = useState<string[]>([]);
  const [skip, setSkip] = useState<string[]>([]);
  const [sent, setSent] = useState(false);

  const now = useMemo(() => spend(budget, wants, keep, skip), [budget, wants, keep, skip]);
  // The next thing a bit more money would buy, without losing anything big.
  const next = useMemo(() => {
    const have = ITEMS.filter((x) => now.ids.includes(x.id));
    for (let b = budget + STEP; b <= Math.min(MAX + 1500, budget + 2500); b += STEP) {
      const r = spend(b, wants, keep, skip);
      const added = ITEMS.filter((x) => r.ids.includes(x.id) && !now.ids.includes(x.id));
      if (added.length && have.every((x) => r.ids.includes(x.id))) return { more: b - budget, names: added.map((x) => x.name.toLowerCase()) };
    }
    return null;
  }, [budget, wants, keep, skip, now]);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setBudget(3000);
      setWants(["eat"]);
      setKeep([]);
      setSkip([]);
      setSent(false);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  const change = (fn: () => void) => {
    fn();
    setSent(false);
  };
  const flip = (id: string) =>
    change(() => {
      if (keep.includes(id)) {
        setKeep((k) => k.filter((x) => x !== id));
        setSkip((k) => [...k, id]);
      } else if (skip.includes(id)) setSkip((k) => k.filter((x) => x !== id));
      else setKeep((k) => [...k, id]);
    });

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    const range = f?.querySelector("input");
    if (!f || !range) return;
    const slide = async (a: number, b: number) => {
      const r = range.getBoundingClientRect();
      const o = f.getBoundingClientRect();
      for (let i = 0; i <= 16; i++) {
        const v = Math.round((a + ((b - a) * i) / 16) / 100) * 100;
        const x = (r.left - o.left + r.width * ((v - MIN) / (MAX - MIN))) / o.width;
        await g.move([x, (r.top - o.top + r.height / 2) / o.height], i ? 85 : 800);
        setBudget(v);
      }
    };
    await g.wait(900);
    await slide(3000, 6500);
    await g.wait(1300);
    await g.move(f.querySelector('[data-want="kids"]'), 800);
    await g.click();
    await g.wait(1500);
    await g.move(f.querySelector('[data-item="pond"]'), 900);
    await g.click();
    await g.wait(1700);
    await g.move(f.querySelector("[data-send]"), 900);
    await g.click();
    await g.wait(1400);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.bu)}>
      <div className={s.page}>
        <div className={s.ask}>
          <h3>
            <label htmlFor={rangeId}>
              What would <b>{eur(budget)}</b> do to your garden?
            </label>
          </h3>
          <input
            id={rangeId}
            type="range"
            min={MIN}
            max={MAX}
            step={100}
            value={budget}
            aria-valuetext={eur(budget)}
            style={{ ["--at" as string]: `${((budget - MIN) / (MAX - MIN)) * 100}%` }}
            onChange={(e) => change(() => setBudget(Number(e.target.value)))}
          />
          <div className={s.wants} role="group" aria-label="What's it for?">
            <span>It&rsquo;s for</span>
            {WANTS.map((w) => (
              <button key={w.id} type="button" data-want={w.id} aria-pressed={wants.includes(w.id)} onClick={() => change(() => setWants((o) => (o.includes(w.id) ? o.filter((x) => x !== w.id) : [...o, w.id])))}>
                {w.label}
              </button>
            ))}
          </div>
        </div>

        <svg className={s.garden} viewBox="0 0 1000 608" role="img" aria-label={`A garden with ${ITEMS.filter((x) => now.ids.includes(x.id)).map((x) => x.name.toLowerCase()).join(", ") || "just a lawn"}`}>
          <image href={shot("ground")} x="10.3" y="97.9" width="983" height="505.5" />
          {SHOTS.map(([id, x, y, w, h]) => (
            <g key={id} className={cx(s.thing, now.ids.includes(id) && s.in)}>
              <image href={shot(id)} x={x} y={y} width={w} height={h} className={cx(id === "fire" && s.flame)} />
            </g>
          ))}
        </svg>

        <div className={s.side}>
          <ul>
            {ITEMS.map((x) => {
              const inn = now.ids.includes(x.id);
              const state = keep.includes(x.id) ? "kept" : skip.includes(x.id) ? "no thanks" : "";
              return (
                <li key={x.id}>
                  <button type="button" data-item={x.id} className={cx(inn && s.yes, state === "no thanks" && s.no)} aria-pressed={inn} aria-label={`${x.name}, ${eur(x.cost)}. ${inn ? "In the plan" : "Not in the plan"}${state ? `, ${state}` : ""}`} onClick={() => flip(x.id)}>
                    <span>{x.name}</span>
                    <em>{state || eur(x.cost)}</em>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className={s.sum} aria-live="polite">
            {now.over ? (
              <p>
                <b>That&rsquo;s {eur(now.cost - budget)} over.</b> Let go of something you&rsquo;ve kept, or slide up.
              </p>
            ) : (
              <p>
                <b>
                  {eur(now.cost)}, planted and finished. {budget - now.cost > 0 ? `${eur(budget - now.cost)} left over.` : ""}
                </b>{" "}
                {next ? `Another ${eur(next.more)} would add the ${next.names.join(" and ")}.` : now.ids.length === ITEMS.length - skip.length ? "That's everything we'd do." : ""}
              </p>
            )}
            <button type="button" data-send disabled={now.over || !now.ids.length} onClick={() => setSent(true)}>
              {sent ? "✓ Sent. Iago will ring tomorrow" : "Send Iago this plan"}
            </button>
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
