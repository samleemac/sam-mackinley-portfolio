"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import s from "./citymap.module.css";

/* ------------------------------------------------------------------ */
/* A small city map that behaves like a real one. Streets form a graph  */
/* (chamfered blocks, a main avenue, a pedestrian street, a park with   */
/* footpaths, a river you can only cross on bridges), and routes are    */
/* found along it, so a walk can cut through the park while a car has   */
/* to go round. Like Mapbox's route animations, the camera first eases  */
/* to fit the route, then the line snakes along the streets with a puck */
/* at its tip, and the time appears once it lands.                      */
/* ------------------------------------------------------------------ */

export type Mode = "walk" | "bike" | "car";
type Kind = "street" | "main" | "ped" | "bike" | "path" | "bridge";
type Edge = { a: string; b: string; kind: Kind; name?: string };
type Pt = { x: number; y: number };

const C = 9;
const R = 7;
const W = 1000;
const H = 700;
const RIVER_ROW = 5; // the river runs between rows 5 and 6
const BRIDGES = [1, 4, 7];
const PARK = { i: 3, j: 2, w: 2, h: 2 }; // cells covered by the park

// Seeded wobble, so the map is the same on every render.
const wob = (i: number, j: number, k: number) => {
  const v = Math.sin(i * 12.9898 + j * 78.233 + k * 37.719) * 43758.5453;
  // Rounded: the server and the browser disagree in the last few digits of a sine.
  return Math.round((v - Math.floor(v) - 0.5) * 1e4) / 1e4;
};

function buildCity() {
  const nodes: Record<string, Pt> = {};
  const rot = (-7 * Math.PI) / 180;
  const cx0 = W / 2;
  const cy0 = H / 2;
  for (let i = 0; i < C; i++) {
    for (let j = 0; j < R; j++) {
      const x0 = -40 + i * 135 + wob(i, j, 1) * 22;
      const y0 = -20 + j * 122 + wob(i, j, 2) * 18 + (j > RIVER_ROW ? 40 : 0);
      const dx = x0 - cx0;
      const dy = y0 - cy0;
      nodes[`${i},${j}`] = { x: cx0 + dx * Math.cos(rot) - dy * Math.sin(rot), y: cy0 + dx * Math.sin(rot) + dy * Math.cos(rot) };
    }
  }
  const inPark = (i: number, j: number) => i > PARK.i && i < PARK.i + PARK.w && j > PARK.j && j < PARK.j + PARK.h;
  const edges: Edge[] = [];
  const names: Record<string, string> = { "r2": "Calle Mayor", "c4": "Av. del Río", "r4": "Calle de la Luz", "c6": "Calle Alta", "r1": "Calle del Pez" };
  for (let i = 0; i < C; i++) {
    for (let j = 0; j < R; j++) {
      if (i < C - 1 && !(inPark(i, j) || inPark(i + 1, j))) {
        const kind: Kind = j === 2 ? "main" : j === 1 && i >= 5 && i <= 6 ? "ped" : j === 4 ? "bike" : "street";
        edges.push({ a: `${i},${j}`, b: `${i + 1},${j}`, kind, name: names[`r${j}`] });
      }
      if (j < R - 1 && !(inPark(i, j) || inPark(i, j + 1))) {
        if (j === RIVER_ROW && !BRIDGES.includes(i)) continue;
        const kind: Kind = j === RIVER_ROW ? "bridge" : i === 4 ? "main" : i === 6 ? "bike" : "street";
        edges.push({ a: `${i},${j}`, b: `${i},${j + 1}`, kind, name: names[`c${i}`] });
      }
    }
  }
  // Park footpaths: a winding loop from each corner to a fountain.
  const pc = nodes[`${PARK.i + 1},${PARK.j + 1}`];
  nodes.fountain = pc;
  [`${PARK.i},${PARK.j}`, `${PARK.i + PARK.w},${PARK.j}`, `${PARK.i},${PARK.j + PARK.h}`, `${PARK.i + PARK.w},${PARK.j + PARK.h}`].forEach((k) =>
    edges.push({ a: k, b: "fountain", kind: "path" }),
  );
  return { nodes, edges };
}

const CITY = buildCity();
const len = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

const COST: Record<Mode, Partial<Record<Kind, number>>> = {
  walk: { street: 1, main: 1.1, ped: 0.8, bike: 1, path: 0.75, bridge: 1 },
  bike: { street: 1, main: 1.15, ped: 1.6, bike: 0.55, path: 1.2, bridge: 1 },
  car: { street: 1.2, main: 0.55, bike: 1.3, bridge: 1 },
};
const SPEED: Record<Mode, number> = { walk: 80, bike: 230, car: 260 }; // map units per minute

/** Shortest way along the streets for this mode. */
function route(from: string, to: string, mode: Mode) {
  const { nodes, edges } = CITY;
  const adj: Record<string, { n: string; w: number }[]> = {};
  for (const e of edges) {
    const k = COST[mode][e.kind];
    if (k === undefined) continue;
    const w = len(nodes[e.a], nodes[e.b]) * k;
    (adj[e.a] ??= []).push({ n: e.b, w });
    (adj[e.b] ??= []).push({ n: e.a, w });
  }
  const dist: Record<string, number> = { [from]: 0 };
  const prev: Record<string, string> = {};
  const todo = new Set(Object.keys(nodes));
  while (todo.size) {
    let u = "";
    let best = Infinity;
    for (const n of todo) {
      if ((dist[n] ?? Infinity) < best) {
        best = dist[n];
        u = n;
      }
    }
    if (!u || u === to) break;
    todo.delete(u);
    for (const { n, w } of adj[u] ?? []) {
      const d = best + w;
      if (d < (dist[n] ?? Infinity)) {
        dist[n] = d;
        prev[n] = u;
      }
    }
  }
  const path: string[] = [to];
  while (path[0] !== from && prev[path[0]]) path.unshift(prev[path[0]]);
  const pts = path.map((k) => nodes[k]);
  const meters = pts.reduce((a, p, i) => (i ? a + len(pts[i - 1], p) : 0), 0);
  return { pts, mins: Math.max(1, Math.round(meters / SPEED[mode])) };
}

/** Minutes from you to a node for a mode, as the map will draw it. */
export const minutesTo = (from: string, to: string, mode: Mode) => route(from, to, mode).mins;

/** A polyline with gently rounded corners, like a drawn route. */
function smooth(pts: Pt[], r = 22) {
  if (pts.length < 2) return "";
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i];
    const a = pts[i - 1];
    const b = pts[i + 1];
    const ra = Math.min(r, len(a, p) / 2);
    const rb = Math.min(r, len(p, b) / 2);
    const p1 = { x: p.x + ((a.x - p.x) / len(a, p)) * ra, y: p.y + ((a.y - p.y) / len(a, p)) * ra };
    const p2 = { x: p.x + ((b.x - p.x) / len(p, b)) * rb, y: p.y + ((b.y - p.y) / len(p, b)) * rb };
    d += ` L ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q ${p.x.toFixed(1)} ${p.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  const z = pts[pts.length - 1];
  return `${d} L ${z.x.toFixed(1)} ${z.y.toFixed(1)}`;
}

/** Chamfered city block between four street corners. */
function block(i: number, j: number, inset: number, w = 1, h = 1) {
  const { nodes } = CITY;
  const q = [nodes[`${i},${j}`], nodes[`${i + w},${j}`], nodes[`${i + w},${j + h}`], nodes[`${i},${j + h}`]];
  const c = { x: q.reduce((a, p) => a + p.x, 0) / 4, y: q.reduce((a, p) => a + p.y, 0) / 4 };
  const ins = q.map((p) => {
    const d = len(p, c);
    return { x: p.x + ((c.x - p.x) / d) * inset, y: p.y + ((c.y - p.y) / d) * inset };
  });
  const out: Pt[] = [];
  ins.forEach((p, k) => {
    const a = ins[(k + 3) % 4];
    const b = ins[(k + 1) % 4];
    const ch = 16;
    out.push({ x: p.x + ((a.x - p.x) / len(a, p)) * ch, y: p.y + ((a.y - p.y) / len(a, p)) * ch });
    out.push({ x: p.x + ((b.x - p.x) / len(b, p)) * ch, y: p.y + ((b.y - p.y) / len(b, p)) * ch });
  });
  return `M ${out.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L ")} Z`;
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export type MapPin = { id: string; node: string; label: string };

export function CityMap({
  pins,
  active,
  you = "7,6",
  mode,
  playKey = 0,
  onRoute,
  className,
}: {
  pins: MapPin[];
  active: string;
  you?: string;
  mode: Mode;
  playKey?: number;
  onRoute?: (r: { mins: number; done: boolean }) => void;
  className?: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const casingRef = useRef<SVGPathElement>(null);
  const maskId = `route-${useId().replace(/:/g, "")}`;
  const puckRef = useRef<SVGGElement>(null);
  const view = useRef({ x: 0, y: 0, w: W, h: H });
  const [done, setDone] = useState(false);
  const onRouteRef = useRef(onRoute);
  useEffect(() => {
    onRouteRef.current = onRoute;
  }, [onRoute]);

  const pin = pins.find((p) => p.id === active) ?? pins[0];
  const r = useMemo(() => route(you, pin.node, mode), [you, pin.node, mode]);
  const d = useMemo(() => smooth(r.pts, mode === "car" ? 28 : 18), [r, mode]);

  // The static map: blocks, park, river, streets and their names.
  const base = useMemo(() => {
    const { nodes, edges } = CITY;
    const blocks: string[] = [];
    const parkCells = [block(PARK.i, PARK.j, 10, PARK.w, PARK.h)];
    for (let i = 0; i < C - 1; i++)
      for (let j = 0; j < R - 1; j++) {
        if (j === RIVER_ROW) continue;
        const park = i >= PARK.i && i < PARK.i + PARK.w && j >= PARK.j && j < PARK.j + PARK.h;
        if (!park) blocks.push(block(i, j, 14));
      }
    const rl = Array.from({ length: C }, (_, i) => nodes[`${i},${RIVER_ROW}`]);
    const rr = Array.from({ length: C }, (_, i) => nodes[`${i},${RIVER_ROW + 1}`]);
    const mid = rl.map((p, i) => ({ x: (p.x + rr[i].x) / 2, y: (p.y + rr[i].y) / 2 + Math.sin(i * 1.3) * 10 }));
    const river = smooth([{ x: mid[0].x - 200, y: mid[0].y + 20 }, ...mid, { x: mid[C - 1].x + 200, y: mid[C - 1].y - 20 }], 80);
    const labels = edges
      .filter((e) => e.name && (e.kind === "main" || e.kind === "ped" || e.kind === "bike") && Number(e.a.split(",")[0]) % 3 === 1)
      .map((e) => {
        const a = nodes[e.a];
        const b = nodes[e.b];
        let ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
        if (ang > 90) ang -= 180;
        if (ang < -90) ang += 180;
        return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, ang, t: e.name! };
      });
    return { blocks, parkCells, river, labels };
  }, []);

  // Camera to fit the route, then draw it with a puck at the tip.
  useEffect(() => {
    const svg = svgRef.current;
    const line = lineRef.current;
    const casing = casingRef.current;
    const puck = puckRef.current;
    if (!svg || !line || !casing || !puck) return;
    const box = svg.getBoundingClientRect();
    const aspect = box.width && box.height ? box.width / box.height : W / H;
    const xs = r.pts.map((p) => p.x);
    const ys = r.pts.map((p) => p.y);
    let w = Math.max(...xs) - Math.min(...xs) + 260;
    let h = Math.max(...ys) - Math.min(...ys) + 220;
    if (w / h > aspect) h = w / aspect;
    else w = h * aspect;
    w = Math.max(w, 520);
    h = w / aspect;
    const to = { x: (Math.max(...xs) + Math.min(...xs)) / 2 - w / 2, y: (Math.max(...ys) + Math.min(...ys)) / 2 - h / 2, w, h };
    const from = { ...view.current };
    const total = line.getTotalLength();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const camMs = reduce ? 0 : 900;
    const drawMs = reduce ? 0 : Math.min(2400, 900 + total * 1.1);
    const start = performance.now();
    let raf = 0;
    let first = true;
    casing.style.strokeDasharray = `${total + 40} ${total + 40}`;
    const frame = (now: number) => {
      if (first) {
        first = false;
        setDone(false);
        onRouteRef.current?.({ mins: r.mins, done: false });
      }
      const t = now - start;
      const k = camMs ? Math.min(1, t / camMs) : 1;
      const e = ease(k);
      const v = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e, h: from.h + (to.h - from.h) * e };
      view.current = v;
      svg.setAttribute("viewBox", `${v.x} ${v.y} ${v.w} ${v.h}`);
      svg.style.setProperty("--z", (W / v.w).toFixed(3));
      const dk = drawMs ? Math.min(1, Math.max(0, (t - camMs * 0.6) / drawMs)) : 1;
      const de = 1 - Math.pow(1 - dk, 2);
      const off = total * (1 - de);
      casing.style.strokeDashoffset = `${off + 40}`;
      const p = line.getPointAtLength(total * de);
      const p2 = line.getPointAtLength(Math.min(total, total * de + 2));
      const ang = (Math.atan2(p2.y - p.y, p2.x - p.x) * 180) / Math.PI;
      puck.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${ang})`);
      puck.style.opacity = dk > 0 && dk < 1 ? "1" : "0";
      if (k < 1 || dk < 1) raf = requestAnimationFrame(frame);
      else {
        setDone(true);
        onRouteRef.current?.({ mins: r.mins, done: true });
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [r, d, playKey]);

  const mid = r.pts[Math.floor(r.pts.length / 2)];
  const youPt = CITY.nodes[you];

  return (
    <svg ref={svgRef} className={cx(s.map, s[`m_${mode}`], className)} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect x={-600} y={-600} width={W + 1200} height={H + 1200} className={s.land} />
      <path d={base.river} className={s.riverBank} />
      <path d={base.river} className={s.river} />
      {base.blocks.map((b, i) => (
        <path key={i} d={b} className={s.block} />
      ))}
      {base.parkCells.map((b, i) => (
        <path key={i} d={b} className={s.park} />
      ))}
      {CITY.edges
        .filter((e) => e.kind === "path")
        .map((e, i) => {
          const a = CITY.nodes[e.a];
          const b = CITY.nodes[e.b];
          return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={s.footpath} />;
        })}
      <circle cx={CITY.nodes.fountain.x} cy={CITY.nodes.fountain.y} r={30} className={s.plaza} />
      <circle cx={CITY.nodes.fountain.x} cy={CITY.nodes.fountain.y} r={14} className={s.fountain} />
      {CITY.edges
        .filter((e) => e.kind !== "path")
        .map((e, i) => {
          const a = CITY.nodes[e.a];
          const b = CITY.nodes[e.b];
          return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={cx(s.road, s[`r_${e.kind}`])} />;
        })}
      {CITY.edges
        .filter((e) => e.kind === "bike")
        .map((e, i) => {
          const a = CITY.nodes[e.a];
          const b = CITY.nodes[e.b];
          return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={s.bikeLane} />;
        })}
      {base.labels.map((l, i) => (
        <text key={i} x={l.x} y={l.y} transform={`rotate(${l.ang.toFixed(3)} ${l.x.toFixed(2)} ${l.y.toFixed(2)})`} className={s.label} dy="0.35em">
          {l.t}
        </text>
      ))}

      <mask id={maskId} maskUnits="userSpaceOnUse" x={-600} y={-600} width={W + 1200} height={H + 1200}>
        <path ref={casingRef} d={d} className={s.reveal} />
      </mask>
      <g mask={`url(#${maskId})`}>
        <path d={d} className={s.casing} />
        <path ref={lineRef} d={d} className={s.route} />
      </g>
      <g ref={puckRef} className={s.puck}>
        <circle r={13} />
        <path d="M -4 -6 L 7 0 L -4 6 Z" />
      </g>

      <g transform={`translate(${youPt.x} ${youPt.y})`} className={s.you}>
        <circle r={34} className={s.youHalo} />
        <circle r={12} />
      </g>
      {pins.map((p) => {
        const n = CITY.nodes[p.node];
        const on = p.id === pin.id;
        return (
          <g key={p.id} transform={`translate(${n.x} ${n.y})`} className={cx(s.pin, on && s.pinOn)}>
            <g className={s.pinDrop}>
              <path d="M 0 0 C -10 -16 -22 -24 -22 -40 A 22 22 0 1 1 22 -40 C 22 -24 10 -16 0 0 Z" />
              <circle cx={0} cy={-40} r={8} className={s.pinDot} />
            </g>
            <text y={18} className={s.pinLabel}>
              {p.label}
            </text>
          </g>
        );
      })}
      {done && (
        <g transform={`translate(${mid.x} ${mid.y})`} className={s.eta}>
          <rect x={-58} y={-44} width={116} height={40} rx={20} />
          <text y={-18}>
            {r.mins} min {mode === "walk" ? "walk" : mode === "bike" ? "by bike" : "drive"}
          </text>
        </g>
      )}
    </svg>
  );
}
