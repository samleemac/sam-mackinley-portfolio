"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { scrollToEased } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import s from "./shortlist.module.css";

/* ------------------------------------------------------------------ */
/* N20. Shortlist nav. Nobody presses the heart. This bar notices what  */
/* you slow down for instead: time on screen, weighted by how near the  */
/* middle it is, and ignored while you're flying past. Linger on two    */
/* and it offers to compare them, showing only what's different. All of */
/* it is worked out in the page, and one press forgets it.              */
/* ------------------------------------------------------------------ */

type Chair = { id: string; name: string; line: string; price: number; tone: string; facts: Record<string, string> };
/** How a shared fact reads in a sentence. */
const SAME: Record<string, (v: string) => string> = {
  "Good for": (v) => `good for ${v[0].toLowerCase()}${v.slice(1)}`,
  Seat: (v) => `${v[0].toLowerCase()}${v.slice(1)} seat`,
  Width: (v) => `${v} wide`,
  Stacks: (v) => (v === "No" ? "doesn't stack" : `stacks ${v.toLowerCase()}`),
  Made: (v) => `made ${v[0].toLowerCase()}${v.slice(1)}`,
};
const CHAIRS: Chair[] = [
  { id: "carballa", name: "Carballa", line: "A spindle back that gives a little when you lean.", price: 340, tone: "#e9c46a", facts: { "Good for": "Dinners that run late", Seat: "Bare oak", Width: "46 cm", Stacks: "No", Made: "In 3 weeks", Wood: "Galician oak" } },
  { id: "lua", name: "Lúa", line: "Round, low and very hard to get out of.", price: 690, tone: "#d97b8c", facts: { "Good for": "Reading by the window", Seat: "Wool, any of 12", Width: "78 cm", Stacks: "No", Made: "In 5 weeks", Wood: "Galician oak" } },
  { id: "faro", name: "Faro", line: "For the counter where everyone ends up anyway.", price: 260, tone: "#6fb3a8", facts: { "Good for": "Kitchen counters", Seat: "Bare oak", Width: "38 cm", Stacks: "No", Made: "In 3 weeks", Wood: "Galician oak" } },
  { id: "duna", name: "Duna", line: "One bent sheet. Stack six in a cupboard.", price: 295, tone: "#e58f56", facts: { "Good for": "Extra guests", Seat: "Bent ash", Width: "48 cm", Stacks: "Six high", Made: "In stock", Wood: "Ash" } },
  { id: "no", name: "Nó", line: "Woven by hand in Malpica, from paper cord.", price: 420, tone: "#8aa4d6", facts: { "Good for": "Dinners that run late", Seat: "Woven cord", Width: "52 cm", Stacks: "No", Made: "In 6 weeks", Wood: "Galician oak" } },
];

function ChairArt({ id }: { id: string }) {
  const wood = { fill: "none", stroke: "#2b2118", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 200 240" aria-hidden="true">
      <ellipse cx="100" cy="226" rx="74" ry="7" fill="#000" opacity="0.13" />
      {id === "carballa" && (
        <g {...wood} strokeWidth="6">
          <path d="M66 142 L46 224 M134 142 L154 224" />
          <path d="M80 142 L72 214 M120 142 L128 214" opacity="0.55" />
          <path d="M55 190 H145" strokeWidth="4" />
          <path d="M52 132 C44 40 70 18 100 18 C130 18 156 40 148 132" />
          <path d="M68 132 L74 34 M84 132 L88 22 M100 132 V18 M116 132 L112 22 M132 132 L126 34" strokeWidth="3.4" />
          <path d="M44 138 C60 128 140 128 156 138 C150 150 50 150 44 138Z" fill="#2b2118" />
        </g>
      )}
      {id === "lua" && (
        <g>
          <path {...wood} strokeWidth="8" d="M56 190 L46 224 M144 190 L154 224" />
          <path d="M22 122 C14 52 56 30 100 30 C144 30 186 52 178 122 C176 172 150 194 100 194 C50 194 24 172 22 122Z" fill="#2b2118" />
          <path d="M44 120 C40 74 66 54 100 54 C134 54 160 74 156 120 C146 132 54 132 44 120Z" fill="#54402f" />
          <path d="M34 134 C40 116 160 116 166 134 C168 158 146 170 100 170 C54 170 32 158 34 134Z" fill="#6d543e" />
        </g>
      )}
      {id === "faro" && (
        <g {...wood} strokeWidth="6">
          <path d="M72 66 L48 224 M128 66 L152 224" />
          <path d="M86 66 L78 212 M114 66 L122 212" opacity="0.55" />
          <path d="M58 164 H142" strokeWidth="5" />
          <path d="M66 112 H134" strokeWidth="4" opacity="0.7" />
          <path d="M56 56 C70 46 130 46 144 56 C142 72 58 72 56 56Z" fill="#2b2118" />
        </g>
      )}
      {id === "duna" && (
        <g {...wood}>
          <path strokeWidth="13" d="M58 22 C52 70 60 96 66 124 C70 140 80 142 96 142 H142 C160 142 160 158 152 170 L132 222" />
          <path strokeWidth="13" d="M84 142 L56 222" />
          <path strokeWidth="4" stroke="#7a6350" d="M66 26 C60 70 68 96 74 120 C77 131 84 134 98 134 H144" />
        </g>
      )}
      {id === "no" && (
        <g {...wood} strokeWidth="7">
          <path d="M54 34 L50 224 M146 34 L150 224" />
          <path d="M66 150 L64 212 M134 150 L136 212" opacity="0.55" strokeWidth="6" />
          <path d="M54 44 C80 34 120 34 146 44 M54 80 C80 71 120 71 146 80" strokeWidth="9" />
          <path d="M42 132 H158 L150 154 H50Z" fill="#54402f" stroke="none" />
          <g strokeWidth="2.4" stroke="#b69a7b">
            {Array.from({ length: 11 }, (_, i) => (
              <path key={i} d={`M${50 + i * 10} 133 L${54 + i * 9.2} 153`} />
            ))}
            <path d="M46 140 H154 M48 147 H152" />
          </g>
          <path d="M52 192 H148" strokeWidth="5" />
        </g>
      )}
    </svg>
  );
}

/** Milliseconds of real looking before something counts. */
const ENOUGH = 2600;

function nextSaturday() {
  const d = new Date();
  d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7));
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }).replace(",", "");
}

export function ShortlistNavDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const rows = useRef<Array<HTMLElement | null>>([]);
  const look = useRef(CHAIRS.map(() => 0));
  const stop = useRef<() => void>(() => {});
  const [seen, setSeen] = useState<number[]>(CHAIRS.map(() => 0));
  const [open, setOpen] = useState(false);
  const [out, setOut] = useState<string[]>([]);
  const [sat, setSat] = useState("Saturday");
  const [booked, setBooked] = useState(false);

  const forget = useCallback(() => {
    look.current = CHAIRS.map(() => 0);
    setSeen(look.current);
    setOut([]);
    setOpen(false);
    setBooked(false);
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => setSat(nextSaturday()), 0);
    return () => {
      window.clearTimeout(id);
      stop.current();
    };
  }, []);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      stop.current();
      forget();
      if (scRef.current) scRef.current.scrollTop = 0;
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey, forget]);

  // The watching. Ten times a second is plenty, and costs nothing.
  useEffect(() => {
    const sc = scRef.current;
    if (!sc) return;
    let last = sc.scrollTop;
    let calm = 0;
    const id = window.setInterval(() => {
      const h = sc.clientHeight;
      if (!h || document.hidden) return;
      const moved = Math.abs(sc.scrollTop - last) / h;
      last = sc.scrollTop;
      // Passing by isn't looking: wait for the scroll to settle first.
      calm = moved > 0.03 ? 0 : calm + 1;
      if (calm < 3 || sc.dataset.hold) return;
      let changed = false;
      const next = look.current.map((v, i) => {
        const el = rows.current[i];
        if (!el) return v;
        const mid = el.offsetTop + el.offsetHeight / 2 - sc.scrollTop;
        const near = 1 - Math.min(1, Math.abs(mid - h * 0.54) / (h * 0.42));
        if (near < 0.35 || v >= ENOUGH * 4) return v;
        changed = true;
        return v + 100 * near;
      });
      if (changed) {
        look.current = next;
        setSeen(next);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, []);

  const ranked = CHAIRS.map((c, i) => ({ c, v: seen[i] }))
    .filter((x) => x.v >= ENOUGH && !out.includes(x.c.id))
    .sort((a, b) => b.v - a.v)
    .slice(0, 3);
  const [a, b] = ranked.map((x) => x.c);
  const keys = Object.keys(CHAIRS[0].facts);
  const differ = a && b ? keys.filter((k) => a.facts[k] !== b.facts[k]) : keys.slice(0, 4);
  const same = a && b ? keys.filter((k) => a.facts[k] === b.facts[k]) : [];
  const both = Boolean(a && b);

  const show = (v: boolean) => {
    setOpen(v);
    if (scRef.current) {
      if (v) scRef.current.dataset.hold = "1";
      else delete scRef.current.dataset.hold;
    }
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scRef.current;
    if (!sc) return;
    const to = async (i: number, ms: number) => {
      const el = rows.current[i];
      if (!el) return;
      stop.current = scrollToEased(sc, el.offsetTop + el.offsetHeight / 2 - sc.clientHeight * 0.54, ms);
      await g.wait(ms + 200);
    };
    await g.wait(500);
    await g.move([0.6, 0.62], 600);
    await to(0, 900);
    await g.wait(3300);
    await to(4, 2600);
    await g.wait(3500);
    await g.move(pillRef.current, 900);
    await g.click();
    await g.wait(2600);
    await g.move(frameRef.current?.querySelector("[data-go]") ?? null, 800);
    await g.click();
    await g.wait(1600);
  });

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.sh)}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          show(false);
          pillRef.current?.focus();
        }
      }}
    >
      <header className={s.bar}>
        <b className={s.logo}>Asento</b>
        <nav className={s.links}>
          <a>Chairs</a>
          <a>Tables</a>
          <a>The workshop</a>
        </nav>
        <button ref={pillRef} type="button" className={cx(s.pill, ranked.length > 0 && s.has)} disabled={!ranked.length} aria-expanded={open} onClick={() => show(!open)}>
          <span className={s.minis}>
            {ranked.map((x) => (
              <i key={x.c.id} style={{ background: x.c.tone }}>
                <ChairArt id={x.c.id} />
              </i>
            ))}
          </span>
          <span aria-live="polite">{!ranked.length ? "Just looking" : both ? `Torn between ${ranked.length === 2 ? "two" : "three"}?` : `You like ${a.name}`}</span>
        </button>
        <div className={cx(s.panel, open && s.on)} inert={!open}>
          {a && (
            <>
              <h4>{both ? `${a.name} or ${b.name}. Here's what's different.` : `${a.name}, in short`}</h4>
              <table>
                <thead>
                  <tr>
                    <td />
                    {[a, b].filter(Boolean).map((c) => (
                      <th key={c.id} scope="col">
                        <i style={{ background: c.tone }}>
                          <ChairArt id={c.id} />
                        </i>
                        {c.name}
                        <button type="button" aria-label={`Take ${c.name} off the list`} onClick={() => setOut((o) => [...o, c.id])}>
                          ×
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Price</th>
                    <td>€{a.price}</td>
                    {b && (
                      <td>
                        €{b.price} <small>{b.price > a.price ? `€${b.price - a.price} more` : `€${a.price - b.price} less`}</small>
                      </td>
                    )}
                  </tr>
                  {differ.map((k) => (
                    <tr key={k}>
                      <th scope="row">{k}</th>
                      <td>{a.facts[k]}</td>
                      {b && <td>{b.facts[k]}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
              {same.length > 0 && <p className={s.same}>Same on both: {same.map((k) => SAME[k]?.(a.facts[k]) ?? a.facts[k]).join(", ")}.</p>}
              <button type="button" data-go className={s.go} onClick={() => setBooked(true)}>
                {booked ? `✓ ${both ? "Both" : a.name} will be out for you, ${sat} at 11:00` : `Sit in ${both ? "both" : "it"}, ${sat} at 11:00`}
              </button>
              <p className={s.note}>
                Picked from what you slowed down for. It stays in this page.{" "}
                <button type="button" onClick={forget}>
                  Forget it
                </button>
              </p>
            </>
          )}
        </div>
      </header>

      <div ref={scRef} className={cx(t.scroller, full && t.free)} onPointerDown={() => open && show(false)}>
        <div className={s.page}>
          <h3>Chairs you&rsquo;ll still be mending in 2070.</h3>
          {CHAIRS.map((c, i) => (
            <article
              key={c.id}
              ref={(el) => {
                rows.current[i] = el;
              }}
              className={s.item}
              style={{ ["--tone" as string]: c.tone, ["--seen" as string]: Math.min(1, seen[i] / ENOUGH).toFixed(3) }}
            >
              <div className={s.art}>
                <ChairArt id={c.id} />
              </div>
              <div className={s.text}>
                <h4>{c.name}</h4>
                <p>{c.line}</p>
                <b>€{c.price}</b>
              </div>
            </article>
          ))}
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
