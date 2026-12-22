"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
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

/* ---- The garden, drawn on a slant ---- */
const I = (x: number, y: number, z = 0): [number, number] => [400 + (x - y) * 34, 128 + (x + y) * 17.5 - z * 34];
const pts = (list: [number, number][]) => list.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ");
function Box({ x, y, z = 0, w, d, h, top, left, right }: { x: number; y: number; z?: number; w: number; d: number; h: number; top: string; left: string; right: string }) {
  return (
    <>
      <polygon points={pts([I(x, y + d, z), I(x + w, y + d, z), I(x + w, y + d, z + h), I(x, y + d, z + h)])} fill={left} />
      <polygon points={pts([I(x + w, y, z), I(x + w, y + d, z), I(x + w, y + d, z + h), I(x + w, y, z + h)])} fill={right} />
      <polygon points={pts([I(x, y, z + h), I(x + w, y, z + h), I(x + w, y + d, z + h), I(x, y + d, z + h)])} fill={top} />
    </>
  );
}
const Flat = ({ x, y, w, d, fill, z = 0 }: { x: number; y: number; w: number; d: number; fill: string; z?: number }) => <polygon points={pts([I(x, y, z), I(x + w, y, z), I(x + w, y + d, z), I(x, y + d, z)])} fill={fill} />;
const At = ({ x, y, z = 0, children }: { x: number; y: number; z?: number; children: ReactNode }) => {
  const [a, b] = I(x, y, z);
  return <g transform={`translate(${a.toFixed(1)} ${b.toFixed(1)})`}>{children}</g>;
};
const wood = { top: "#e2b277", left: "#b9834a", right: "#99683a" };

/** Back to front, so nearer things cover farther ones. */
const ART: [string, ReactNode][] = [
  [
    "hedge",
    <g key="h">
      {[0, 1, 2, 3, 4].map((i) => (
        <Box key={i} x={0.15 + i * 1.9} y={0.1} w={1.84} d={0.7} h={1.7} top="#5fa463" left="#3c7f49" right="#2f6a3d" />
      ))}
    </g>,
  ],
  [
    "house",
    <g key="g">
      <Box x={0.5} y={1.2} w={2.3} d={2.8} h={0.35} top="#d8cdbb" left="#b5a892" right="#998c77" />
      <g opacity="0.82">
        <Box x={0.6} y={1.3} z={0.35} w={2.1} d={2.6} h={1.5} top="#dff3f1" left="#bfe3e2" right="#a3d2d3" />
      </g>
      <polygon points={pts([I(0.6, 3.9, 1.85), I(2.7, 3.9, 1.85), I(1.65, 3.9, 2.75)])} fill="#cdeceb" />
      <polygon points={pts([I(2.7, 1.3, 1.85), I(2.7, 3.9, 1.85), I(1.65, 3.9, 2.75), I(1.65, 1.3, 2.75)])} fill="#b4dcdd" />
      <g stroke="#fff" strokeWidth="2.4" fill="none">
        {[1.3, 2.17, 3.03, 3.9].map((y) => (
          <path key={y} d={`M${I(2.7, y, 0.35)} L${I(2.7, y, 1.85)} L${I(1.65, y, 2.75)}`} />
        ))}
        <path d={`M${I(0.6, 3.9, 0.35)} L${I(0.6, 3.9, 1.85)} L${I(1.65, 3.9, 2.75)} M${I(1.3, 3.9, 0.35)} L${I(1.3, 3.9, 1.85)} H${I(2, 3.9, 1.85)[0]} L${I(2, 3.9, 0.35)}`} />
        <path d={`M${I(0.6, 3.9, 1.85)} L${I(2.7, 3.9, 1.85)} L${I(2.7, 1.3, 1.85)} M${I(1.65, 3.9, 2.75)} L${I(1.65, 1.3, 2.75)}`} />
      </g>
    </g>,
  ],
  ["path", <g key="p">{[[3.4, 8.9], [3.7, 8], [4.05, 7.1], [4.1, 6.2], [3.9, 5.3], [3.75, 4.4], [3.6, 3.5]].map(([x, y], i) => <Box key={i} x={x} y={y} w={1.05} d={0.66} h={0.07} top="#d9dad3" left="#a8aaa0" right="#94968c" />)}</g>],
  [
    "pond",
    <At key="po" x={2.1} y={6.3}>
      <ellipse rx="74" ry="38" fill="#c3bfb0" />
      <ellipse rx="64" ry="31" cy="2" fill="#2d7f93" />
      <ellipse rx="52" ry="22" cx="-3" cy="6" fill="#4aa3b3" />
      <ellipse rx="22" ry="3.4" cx="-16" cy="-6" fill="#a9dbe0" />
      <path d="M22 6a14 7 0 1 0 14 7l-13-1z" fill="#76b26a" />
      <path d="M-34 10a10 5 0 1 0 10 5l-9-1z" fill="#8cc47b" />
      <circle cx="29" cy="6" r="4.4" fill="#ffd9e3" />
      <g stroke="#3c7f49" strokeWidth="3" strokeLinecap="round">
        <path d="M-60 2 V-34 M-53 4 V-46 M-46 6 V-28" />
      </g>
      <g stroke="#7a4d2a" strokeWidth="7" strokeLinecap="round">
        <path d="M-60 -34 V-42 M-53 -46 V-56" />
      </g>
    </At>,
  ],
  [
    "swing",
    <g key="s">
      <g stroke="#8c5a30" strokeWidth="7" strokeLinecap="round" fill="none">
        <path d={`M${I(5.4, 1.1)} L${I(5.4, 1.6, 2.7)} L${I(5.4, 2.1)}`} />
        <path d={`M${I(7.9, 1.1)} L${I(7.9, 1.6, 2.7)} L${I(7.9, 2.1)}`} />
        <path d={`M${I(5.4, 1.6, 2.7)} L${I(7.9, 1.6, 2.7)}`} />
      </g>
      <g className={s.sway} style={{ transformOrigin: `${I(6.6, 1.6, 2.7)[0]}px ${I(6.6, 1.6, 2.7)[1]}px` }}>
        <path d={`M${I(6.3, 1.6, 2.7)} L${I(6.3, 1.6, 0.8)} M${I(6.9, 1.6, 2.7)} L${I(6.9, 1.6, 0.8)}`} stroke="#efe6d2" strokeWidth="2.4" />
        <Box x={6.15} y={1.4} z={0.7} w={0.9} d={0.42} h={0.1} top="#ff7d63" left="#d65b43" right="#b94a35" />
      </g>
    </g>,
  ],
  [
    "deck",
    <g key="d">
      <Box x={5.2} y={3.6} w={4.4} d={3.6} h={0.26} {...wood} />
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <path key={i} d={`M${I(5.2, 3.6 + i * 0.514, 0.26)} L${I(9.6, 3.6 + i * 0.514, 0.26)}`} stroke="#b9834a" strokeWidth="1.6" />
      ))}
    </g>,
  ],
  [
    "table",
    <g key="t">
      <Box x={6} y={4.25} z={0.26} w={2.9} d={0.3} h={0.42} top="#f3efe4" left="#cfc7b4" right="#b7ae9a" />
      <Box x={6.15} y={4.95} z={0.26} w={0.16} d={0.9} h={0.62} {...wood} />
      <Box x={8.6} y={4.95} z={0.26} w={0.16} d={0.9} h={0.62} {...wood} />
      <Box x={5.95} y={4.85} z={0.88} w={3} d={1.1} h={0.1} top="#fbf8ef" left="#d8d0be" right="#beb5a1" />
      {[6.5, 7.4, 8.3].map((x) => (
        <At key={x} x={x} y={5.4} z={1}>
          <ellipse rx="10" ry="5" fill="#e06a4c" />
          <ellipse rx="6" ry="3" fill="#ffd27a" />
        </At>
      ))}
      <Box x={6} y={6.3} z={0.26} w={2.9} d={0.3} h={0.42} top="#f3efe4" left="#cfc7b4" right="#b7ae9a" />
    </g>,
  ],
  ["herbs", <g key="he">{[0, 1].map((k) => <g key={k}><Box x={0.4} y={7.9 + k * 0.95} w={2.5} d={0.62} h={0.36} top="#5b3f2b" left="#b9834a" right="#99683a" />{[0, 1, 2, 3, 4].map((i) => <At key={i} x={0.7 + i * 0.48} y={8.2 + k * 0.95} z={0.36}><circle r="9" cy="-6" fill={["#6fae5d", "#8cc47b", "#4f9455", "#a7b8d8", "#7bbd6b"][(i + k * 2) % 5]} /><circle r="5" cx="4" cy="-11" fill={["#8cc47b", "#6fae5d", "#7bbd6b", "#c3b1e1", "#5fa463"][(i + k) % 5]} /></At>)}</g>)}</g>],
  [
    "sand",
    <g key="sa">
      <Box x={6.6} y={7.7} w={1.9} d={1.7} h={0.26} {...wood} />
      <Flat x={6.78} y={7.88} w={1.54} d={1.34} z={0.27} fill="#f6dfa4" />
      <At x={7.6} y={8.5} z={0.26}>
        <path d="M-22 4 L-8 -18 L6 4Z" fill="#e9c777" />
        <path d="M8 6 l3 -15 h12 l3 15z" fill="#3f8fd0" />
      </At>
    </g>,
  ],
  [
    "fire",
    <At key="f" x={4.9} y={8.6}>
      <ellipse rx="33" ry="17" fill="#8d8a84" />
      <ellipse rx="33" ry="17" cy="-9" fill="#b5b1a9" />
      <ellipse rx="23" ry="11" cy="-9" fill="#3a2a22" />
      <g className={s.flame}>
        <path d="M-13 -8 C-18 -28 -4 -32 -2 -50 C10 -38 18 -26 12 -8Z" fill="#ff8a2b" />
        <path d="M-6 -8 C-8 -20 0 -24 1 -34 C8 -26 9 -16 6 -8Z" fill="#ffe07a" />
      </g>
    </At>,
  ],
  [
    "tree",
    <At key="tr" x={9.1} y={8.6}>
      <ellipse rx="34" ry="12" fill="#000" opacity="0.14" />
      <path d="M-5 0 L-3 -50 H4 L6 0Z" fill="#7a5233" />
      <circle cx="0" cy="-74" r="38" fill="#4f9455" />
      <circle cx="-22" cy="-58" r="22" fill="#4f9455" />
      <circle cx="22" cy="-60" r="23" fill="#418049" />
      <circle cx="-8" cy="-86" r="22" fill="#6fae5d" />
      {[[-24, -62], [4, -52], [24, -72], [-4, -96], [12, -84], [-30, -46]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="5" fill="#e2432f" />
      ))}
    </At>,
  ],
  [
    "lights",
    <g key="l">
      <g stroke="#4a3626" strokeWidth="4" strokeLinecap="round">
        <path d={`M${I(5, 7.4)} L${I(5, 7.4, 3.2)} M${I(9.8, 3.3)} L${I(9.8, 3.3, 3.2)}`} />
      </g>
      {(() => {
        const [ax, ay] = I(5, 7.4, 3.2);
        const [bx, by] = I(9.8, 3.3, 3.2);
        return (
          <>
            <path d={`M${ax} ${ay} Q${(ax + bx) / 2} ${(ay + by) / 2 + 62} ${bx} ${by}`} fill="none" stroke="#4a3626" strokeWidth="1.8" />
            {[0.08, 0.2, 0.32, 0.44, 0.56, 0.68, 0.8, 0.92].map((u) => {
              const v = 1 - u;
              const x = v * v * ax + 2 * u * v * ((ax + bx) / 2) + u * u * bx;
              const y = v * v * ay + 2 * u * v * ((ay + by) / 2 + 62) + u * u * by;
              return (
                <g key={u}>
                  <circle cx={x} cy={y + 6} r="15" fill="#ffe28a" opacity="0.32" />
                  <circle cx={x} cy={y + 6} r="5" fill="#fff3c4" />
                </g>
              );
            })}
          </>
        );
      })()}
    </g>,
  ],
];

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

        <svg className={s.garden} viewBox="40 20 720 480" role="img" aria-label={`A garden with ${ITEMS.filter((x) => now.ids.includes(x.id)).map((x) => x.name.toLowerCase()).join(", ") || "just a lawn"}`}>
          <Box x={0} y={0} z={-0.7} w={10} d={10} h={0.7} top="#8fc46f" left="#6b4a33" right="#543826" />
          {[1, 3, 5, 7, 9].map((i) => (
            <Flat key={i} x={0} y={i - 1} w={10} d={1} fill="#9ace79" />
          ))}
          {ART.map(([id, art]) => (
            <g key={id} className={cx(s.thing, now.ids.includes(id) && s.in)}>
              {art}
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
