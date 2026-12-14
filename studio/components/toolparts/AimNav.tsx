"use client";

import "@fontsource-variable/archivo/wdth.css";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { AIM_REST_MS, inTriangle, safeZone, type Pt } from "./aim";
import s from "./aimnav.module.css";

/* ------------------------------------------------------------------ */
/* N19. Mega menu that waits. A hardware and garden shop with six      */
/* departments. Point at one and its panel opens beside the list; head */
/* for something low in that panel and the pointer crosses the other   */
/* departments on the way. A plain menu flips to each of them. This    */
/* one draws a safe triangle to the panel and waits, so the panel you  */
/* aimed for is still there when you arrive.                           */
/* ------------------------------------------------------------------ */

type Dept = { id: string; name: string; icon: string; groups: [string, string[]][]; offer: [string, string] };

const DEPTS: Dept[] = [
  {
    id: "garden",
    name: "Garden",
    icon: "M12 21V11m0 0c0-4 3-7 7-7 0 4-3 7-7 7Zm0 3c0-3-2.5-5.5-6-5.5 0 3 2.5 5.5 6 5.5Z",
    groups: [
      ["Grow", ["Seed potatoes", "Vegetable seeds", "Compost and soil", "Pots and planters"]],
      ["Water", ["Hoses and reels", "Watering cans", "Drip kits"]],
      ["Cut and tidy", ["Secateurs", "Lawnmowers", "Hedge trimmers"]],
    ],
    offer: ["Seed potatoes are in", "Kennebec and Agria, by the kilo"],
  },
  {
    id: "tools",
    name: "Tools",
    icon: "M14 6l4 4-9 9H5v-4l9-9Zm2-2 2-2 4 4-2 2",
    groups: [
      ["Hand tools", ["Hammers", "Screwdrivers", "Spanners", "Saws"]],
      ["Power tools", ["Drills", "Sanders", "Batteries"]],
      ["Hire", ["Cement mixer", "Wallpaper stripper"]],
    ],
    offer: ["Tool hire by the day", "Ask at the trade counter"],
  },
  {
    id: "paint",
    name: "Paint",
    icon: "M4 4h13v5H4zM17 6h3v6h-8v3M11 15h2v6h-2z",
    groups: [
      ["Inside", ["Walls and ceilings", "Wood and metal", "Mixed to order"]],
      ["Outside", ["Masonry", "Fences and sheds", "Wood oil"]],
      ["Brushes", ["Brushes", "Rollers", "Masking tape"]],
    ],
    offer: ["Any colour, mixed while you wait", "Bring a sample"],
  },
  {
    id: "plumbing",
    name: "Plumbing",
    icon: "M5 4v7a4 4 0 0 0 4 4h6M15 11v8M12 15h6",
    groups: [
      ["Fix a leak", ["Washers", "Taps", "Sealant"]],
      ["Pipes", ["Copper", "Plastic", "Fittings"]],
      ["Bathroom", ["Toilet parts", "Shower heads"]],
    ],
    offer: ["Not sure what you need?", "Bring the old part in"],
  },
  {
    id: "electric",
    name: "Electrical",
    icon: "M13 2 5 14h6l-1 8 8-12h-6l1-8Z",
    groups: [
      ["Light", ["Bulbs", "Lamps", "Outdoor lights"]],
      ["Power", ["Extension leads", "Plugs", "Cable"]],
      ["Safety", ["Smoke alarms", "Testers"]],
    ],
    offer: ["Bulb recycling", "Drop old ones by the door"],
  },
  {
    id: "home",
    name: "Kitchen and home",
    icon: "M4 11 12 4l8 7v9H4zM10 20v-5h4v5",
    groups: [
      ["Kitchen", ["Pans", "Storage jars", "Coffee makers"]],
      ["Cleaning", ["Mops and buckets", "Brushes", "Bin bags"]],
      ["Fix it", ["Hooks", "Shelf brackets", "Glue"]],
    ],
    offer: ["Pot and pan repairs", "Handles and lids, Thursdays"],
  },
];

export function AimNavDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const shopRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const anchor = useRef<Pt | null>(null);
  const rest = useRef(0);
  const closer = useRef(0);
  const fade = useRef(0);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [aim, setAim] = useState(true);
  const [showZone, setShowZone] = useState(true);
  const [zone, setZone] = useState<[Pt, Pt, Pt] | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  const activeRef = useRef(0);

  const pick = (i: number) => {
    activeRef.current = i;
    setActive(i);
    setZone(null);
  };

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setOpen(false);
      pick(0);
      setAim(true);
      setSaid(null);
      anchor.current = null;
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useEffect(
    () => () => {
      window.clearTimeout(rest.current);
      window.clearTimeout(closer.current);
      window.clearTimeout(fade.current);
    },
    [],
  );

  // The panel's left edge, in the frame's own pixels.
  const panelBox = () => {
    const f = frameRef.current;
    const pn = panelRef.current;
    if (!f || !pn) return null;
    const r = pn.getBoundingClientRect();
    const a = localPoint(f, r.left, r.top);
    const b = localPoint(f, r.right, r.bottom);
    return { left: a.x, top: a.y, bottom: b.y };
  };

  const onMove = (e: React.PointerEvent) => {
    const f = frameRef.current;
    if (!f) return;
    const p = localPoint(f, e.clientX, e.clientY);
    const row = (e.target as HTMLElement).closest<HTMLElement>("[data-row]");
    const inPanel = (e.target as HTMLElement).closest("[data-panel]");
    window.clearTimeout(closer.current);
    if (inPanel) {
      window.clearTimeout(rest.current);
      if (anchor.current) {
        // Arrived: let the triangle fade so you can see the path it guarded.
        window.clearTimeout(fade.current);
        fade.current = window.setTimeout(() => setZone(null), 700);
      }
      anchor.current = null;
      return;
    }
    if (!row) return;
    const i = Number(row.dataset.row);
    if (i === activeRef.current) {
      window.clearTimeout(rest.current);
      anchor.current = p;
      setZone(null);
      return;
    }
    const pb = panelBox();
    if (aim && anchor.current && pb) {
      const z = safeZone(anchor.current, pb);
      if (inTriangle(p, ...z)) {
        // Heading for the panel: keep it, but if the pointer rests here, switch.
        setZone(z);
        window.clearTimeout(rest.current);
        rest.current = window.setTimeout(() => {
          anchor.current = null;
          pick(i);
        }, AIM_REST_MS);
        return;
      }
    }
    window.clearTimeout(rest.current);
    anchor.current = p;
    pick(i);
  };

  const later = () => {
    window.clearTimeout(closer.current);
    closer.current = window.setTimeout(() => {
      setOpen(false);
      setZone(null);
    }, 350);
  };

  const go = (what: string) => {
    setSaid(what);
    setOpen(false);
    setZone(null);
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const rows = rowRefs.current;
    // A point near the left of the Garden row, where a hand naturally is.
    const gardenLeft = (): [number, number] => {
      const f = frameRef.current;
      const r = rows[0];
      if (!f || !r) return [0.1, 0.25];
      const fb = f.getBoundingClientRect();
      const rb = r.getBoundingClientRect();
      return [(rb.left + rb.width * 0.3 - fb.left) / fb.width, (rb.top + rb.height / 2 - fb.top) / fb.height];
    };
    await g.wait(700);
    await g.move(shopRef.current, 800);
    setOpen(true);
    await g.wait(500);
    // First without the safe zone: the panel flips on the way down.
    setAim(false);
    await g.move(gardenLeft(), 600);
    await g.wait(500);
    const target = itemRefs.current["Hedge trimmers"];
    await g.move(target, 1100);
    await g.wait(1300);
    // Back to Garden, then the same trip with the safe zone on.
    setAim(true);
    await g.move([0.08, 0.6], 700);
    await g.move(gardenLeft(), 500);
    await g.wait(500);
    await g.move(itemRefs.current["Hedge trimmers"], 1100);
    await g.wait(900);
    await g.click();
    await g.wait(1600);
  });

  const d = DEPTS[active];
  return (
    <div ref={frameRef} className={cx(t.frame, s.an)} onPointerMove={open ? onMove : undefined}>
      <header className={s.bar} onPointerLeave={open ? later : undefined}>
        <b className={s.mark}>
          BOUZA<small>hardware · garden · home</small>
        </b>
        <button
          ref={shopRef}
          type="button"
          className={cx(s.shop, open && s.on)}
          aria-expanded={open}
          onPointerEnter={() => {
            window.clearTimeout(closer.current);
            setOpen(true);
          }}
          onClick={() => setOpen((o) => !o)}
        >
          Shop departments <i aria-hidden="true">▾</i>
        </button>
        <span className={s.links}>
          <button type="button" onClick={() => go("Tool hire")}>
            Tool hire
          </button>
          <button type="button" onClick={() => go("Advice")}>
            Ask Manolo
          </button>
          <button type="button" onClick={() => go("Find the store")}>
            Find the store
          </button>
        </span>
        <span className={s.bag}>Basket · 2</span>

        <div className={cx(s.mega, open && s.on)} onPointerEnter={() => window.clearTimeout(closer.current)}>
          <ul className={s.rows} role="menu" aria-label="Departments">
            {DEPTS.map((x, i) => (
              <li key={x.id}>
                <button
                  ref={(el) => {
                    rowRefs.current[i] = el;
                  }}
                  type="button"
                  role="menuitem"
                  data-row={i}
                  className={cx(s.row, i === active && s.on)}
                  onClick={() => pick(i)}
                  onFocus={() => pick(i)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d={x.icon} />
                  </svg>
                  {x.name}
                  <i aria-hidden="true">›</i>
                </button>
              </li>
            ))}
          </ul>
          <div ref={panelRef} className={s.panel} data-panel>
            <h4 key={d.id}>{d.name}</h4>
            <div key={`g-${d.id}`} className={s.groups}>
              {d.groups.map(([h, items]) => (
                <div key={h}>
                  <small>{h}</small>
                  {items.map((it) => (
                    <button
                      key={it}
                      ref={(el) => {
                        itemRefs.current[it] = el;
                      }}
                      type="button"
                      onClick={() => go(it)}
                    >
                      {it}
                    </button>
                  ))}
                </div>
              ))}
              <p className={s.offer}>
                <b>{d.offer[0]}</b>
                {d.offer[1]}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className={s.page}>
        <small>Rúa do Mercado 3 · open till 20:00</small>
        <h3>Everything for the house, the garden and the job.</h3>
        <p>Six departments, a trade counter and people who&apos;ll tell you which screw.</p>
        {said && (
          <p className={s.said} role="status">
            Opening <b>{said}</b>…
          </p>
        )}
      </main>

      {zone && showZone && (
        <svg className={s.zone} aria-hidden="true">
          <polygon points={zone.map((q) => `${q.x},${q.y}`).join(" ")} />
        </svg>
      )}
      <div className={s.ctl}>
        <p className={s.how} aria-live="polite">
          {aim ? "On: heading for the panel keeps it open" : "Off: the panel flips as you cross other rows"}
        </p>
        <button type="button" className={cx(aim && s.on)} aria-pressed={aim} onClick={() => setAim((a) => !a)}>
          <i aria-hidden="true" />
          Menu waits for you: {aim ? "on" : "off"}
        </button>
        <button type="button" className={cx(showZone && s.on)} aria-pressed={showZone} onClick={() => setShowZone((v) => !v)}>
          <i aria-hidden="true" />
          Show the safe zone
        </button>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
