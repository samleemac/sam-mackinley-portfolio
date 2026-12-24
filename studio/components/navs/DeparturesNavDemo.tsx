"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { dprFor, family, fontReady, still, useFrameSize, useLoop, useReset } from "./showpiece";
import s from "./departures.module.css";

/* ------------------------------------------------------------------ */
/* N22. Departures nav. The header is a split-flap board, and the board */
/* is the menu: a row a page, each with its one useful fact, so half    */
/* the visitors have their answer before they press. Press and it all   */
/* clatters round, and the page below is one enormous flap that drops.  */
/* ------------------------------------------------------------------ */

type Page = { id: string; name: string; short: string; long: string };
const PAGES: Page[] = [
  { id: "sailings", name: "SAILINGS", short: "", long: "" },
  { id: "islands", name: "ISLANDS", short: "FOUR", long: "FOUR OF THEM" },
  { id: "fares", name: "FARES", short: "FROM €4", long: "FROM €4 RETURN" },
  { id: "dogs", name: "DOGS+BIKES", short: "YES", long: "YES, BOTH" },
  { id: "terminal", name: "TERMINAL", short: "GATE 2", long: "GATE 2, OLD QUAY" },
];
const ISLANDS = [
  { name: "Corva", mins: 25, line: "One bar, two beaches, no cars" },
  { name: "Illote", mins: 40, line: "The lighthouse and nothing else" },
  { name: "Brétema", mins: 55, line: "Pine woods down to the water" },
  { name: "Lanzal", mins: 80, line: "Where the goats are in charge" },
];
/** Minutes past midnight, and which island. */
const TIMES: [number, number][] = [[430, 0], [500, 2], [575, 1], [640, 0], [725, 3], [790, 0], [860, 2], [935, 0], [1010, 1], [1085, 0], [1170, 2], [1260, 0]];
const hm = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const REEL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:+€,";

type Face = { ch: string; ink: number };
type Cell = { x: number; y: number; w: number; h: number; now: Face; next: Face | null; queue: Face[]; p: number; wait: number; pace: number; dirty: boolean };
type Row = { cells: Cell[]; text: string; ink: number };
/** White on black, black on yellow for where you are, black on white for where you're pointing. */
const INKS: [string, string][] = [["#1b1b1a", "#f6f3ea"], ["#ffd21a", "#111"], ["#f6f3ea", "#111"]];

function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const read = () => {
      const d = new Date();
      setNow(d.getHours() * 60 + d.getMinutes());
    };
    const a = window.setTimeout(read, 0);
    const b = window.setInterval(read, 5000);
    return () => {
      window.clearTimeout(a);
      window.clearInterval(b);
    };
  }, []);
  return now;
}

function nextFrom(now: number, n: number) {
  const out: { at: number; to: number; wait: number }[] = [];
  for (let d = 0; out.length < n; d++) for (const [m, to] of TIMES) if (m + d * 1440 >= now && out.length < n) out.push({ at: m, to, wait: m + d * 1440 - now });
  return out;
}
const inWords = (m: number) => (m < 1 ? "now" : m < 60 ? `in ${m} min` : `in ${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`);

function Leaf({ id, now, party, setParty }: { id: string; now: number; party: [number, number]; setParty?: (p: [number, number]) => void }) {
  if (id === "sailings") {
    const [first, ...rest] = nextFrom(now, 4);
    return (
      <div className={s.leaf}>
        <h3>
          {ISLANDS[first.to].name}, {inWords(first.wait)}.
        </h3>
        <ul className={s.list}>
          {rest.map((r) => (
            <li key={r.at}>
              <b>{hm(r.at)}</b>
              <span>{ISLANDS[r.to].name}</span>
              <span>{inWords(r.wait)}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  if (id === "islands")
    return (
      <div className={s.leaf}>
        <h3>Pick by how long you like a boat.</h3>
        <ul className={s.list}>
          {ISLANDS.map((r) => (
            <li key={r.name}>
              <b>{r.mins} min</b>
              <span>{r.name}</span>
              <span className={s.more}>{r.line}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  if (id === "fares")
    return (
      <div className={s.leaf}>
        <h3 aria-live="polite">That&rsquo;s &euro;{party[0] * 9 + party[1] * 4}, there and back.</h3>
        <div className={s.party}>
          {(["Adults", "Under 14s"] as const).map((k, i) => (
            <div key={k}>
              <span>{k}</span>
              <button type="button" aria-label={`Fewer ${k.toLowerCase()}`} disabled={party[i] === 0} onClick={() => setParty?.([party[0] - (i ? 0 : 1), party[1] - (i ? 1 : 0)])}>
                &minus;
              </button>
              <b>{party[i]}</b>
              <button type="button" aria-label={`More ${k.toLowerCase()}`} disabled={party[i] === 9} onClick={() => setParty?.([party[0] + (i ? 0 : 1), party[1] + (i ? 1 : 0)])}>
                +
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  if (id === "dogs")
    return (
      <div className={s.leaf}>
        <h3>Dogs sail free. Bikes are two euros.</h3>
        <p>Leads on until you&rsquo;re off the ramp. Bikes go at the front, so ride on last and you&rsquo;ll ride off first. No bikes on Illote, there&rsquo;s nowhere to ride one.</p>
      </div>
    );
  return (
    <div className={s.leaf}>
      <h3>Past the ice factory, then follow the gulls.</h3>
      <p>Gate 2 opens twenty minutes before each boat and shuts five minutes before. We don&rsquo;t hold it. Parking is free on the quay after six, and the kiosk does a decent coffee.</p>
    </div>
  );
}

export function DeparturesNavDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);
  const links = useRef<Array<HTMLAnchorElement | null>>([]);
  const rows = useRef<Row[]>([]);
  const kit = useRef({ g: null as CanvasRenderingContext2D | null, k: 1, faces: new Map<string, HTMLCanvasElement>(), fam: "sans-serif", seed: 1 });
  const [page, setPage] = useState(0);
  const [turn, setTurn] = useState<{ from: number; n: number } | null>(null);
  const [point, setPoint] = useState(-1);
  const [party, setParty] = useState<[number, number]>([2, 1]);
  const now = useNow();
  const mins = now ?? 850;

  /** A flap face, drawn once per letter, colour and size. */
  const face = (f: Face, w: number, h: number) => {
    const { k, faces, fam } = kit.current;
    const key = `${f.ch}|${f.ink}|${w}|${h}`;
    const had = faces.get(key);
    if (had) return had;
    const cv = document.createElement("canvas");
    cv.width = Math.ceil(w * k);
    cv.height = Math.ceil(h * k);
    const g = cv.getContext("2d");
    if (g) {
      g.scale(cv.width / w, cv.height / h);
      const [bg, ink] = INKS[f.ink];
      const r = Math.min(4, w * 0.09);
      g.beginPath();
      g.roundRect(0, 0, w, h, r);
      g.clip();
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      const sh = g.createLinearGradient(0, 0, 0, h);
      sh.addColorStop(0, f.ink ? "rgb(255 255 255 / 0.28)" : "rgb(255 255 255 / 0.11)");
      sh.addColorStop(0.49, "rgb(255 255 255 / 0)");
      sh.addColorStop(0.5, "rgb(0 0 0 / 0.2)");
      sh.addColorStop(0.62, "rgb(0 0 0 / 0)");
      sh.addColorStop(1, "rgb(0 0 0 / 0.1)");
      g.fillStyle = sh;
      g.fillRect(0, 0, w, h);
      g.fillStyle = ink;
      g.textAlign = "center";
      g.textBaseline = "alphabetic";
      const size = Math.min(h * 0.92, w * 1.72);
      g.font = `700 ${size}px ${fam}`;
      g.fillText(f.ch, w / 2, h / 2 + size * 0.35);
      // The split, and the two pins it hangs on.
      g.fillStyle = "#0a0a0a";
      g.fillRect(0, h / 2 - Math.max(0.5, h * 0.008), w, Math.max(1, h * 0.016));
      const pin = Math.max(1.5, w * 0.045);
      g.fillRect(0, h * 0.42, pin, h * 0.16);
      g.fillRect(w - pin, h * 0.42, pin, h * 0.16);
    }
    faces.set(key, cv);
    return cv;
  };

  const drawCell = (c: Cell) => {
    const { g } = kit.current;
    if (!g) return;
    const { x, y, w, h } = c;
    g.clearRect(x - 1, y - 1, w + 2, h + 2);
    const a = face(c.now, w, h);
    const half = (im: HTMLCanvasElement, top: boolean, sy: number, dark: number) => {
      const hh = im.height / 2;
      const dh = (h / 2) * sy;
      const dy = top ? y + h / 2 - dh : y + h / 2;
      g.drawImage(im, 0, top ? 0 : hh, im.width, hh, x, dy, w, dh);
      if (dark > 0.01) {
        g.fillStyle = `rgb(0 0 0 / ${dark.toFixed(3)})`;
        g.fillRect(x, dy, w, dh);
      }
    };
    if (!c.next) {
      g.drawImage(a, x, y, w, h);
      return;
    }
    const b = face(c.next, w, h);
    const p = c.p;
    half(b, true, 1, 0.45 * (1 - p));
    half(a, false, 1, 0.4 * p);
    if (p < 0.5) half(a, true, Math.cos(p * Math.PI), p * 0.7);
    else half(b, false, Math.max(0.001, -Math.cos(p * Math.PI)), (1 - p) * 0.8);
  };

  const wake = useLoop(frameRef, (dt) => {
    let busy = false;
    for (const row of rows.current)
      for (const c of row.cells) {
        if (!c.next && c.queue.length) {
          c.wait -= dt;
          if (c.wait <= 0) {
            c.next = c.queue.shift() ?? null;
            c.p = 0;
          }
          busy = true;
        }
        if (c.next) {
          busy = true;
          // Gravity: each leaf starts slowly and slaps shut.
          c.p += dt * c.pace * (0.55 + c.p * 1.5);
          if (c.p >= 1) {
            c.now = c.next;
            c.next = c.queue.shift() ?? null;
            c.p = 0;
          }
          drawCell(c);
        }
      }
    return busy;
  });

  /** Send a row to new words, by way of a few wrong letters. */
  const send = (r: number, text: string, ink: number, spins: number, stagger: number, delay = 0) => {
    const row = rows.current[r];
    if (!row || (row.text === text && row.ink === ink)) return;
    row.text = text;
    row.ink = ink;
    const k = kit.current;
    const quiet = still();
    row.cells.forEach((c, i) => {
      const to: Face = { ch: text[i] ?? " ", ink };
      const from = c.next ?? c.now;
      if (quiet) {
        c.now = to;
        c.next = null;
        c.queue = [];
        drawCell(c);
        return;
      }
      if (from.ch === to.ch && from.ink === to.ink) {
        c.queue = [];
        return;
      }
      const same = from.ch === to.ch;
      const n = same ? 0 : spins + ((i * 7 + k.seed * 3) % 3);
      const q: Face[] = [];
      for (let j = 0; j < n; j++) q.push({ ch: REEL[(i * 11 + j * 5 + k.seed * 13) % REEL.length], ink: j < n / 2 ? from.ink : ink });
      q.push(to);
      c.queue = q;
      c.wait = delay + i * stagger;
      c.pace = 11 + ((i * 5 + k.seed) % 4);
    });
    k.seed++;
    wake();
  };

  const wide = () => (rows.current[2]?.cells.length ?? 28) > 20;
  const words = (i: number, n: number) => {
    const p = PAGES[i];
    const nx = nextFrom(mins, 1)[0];
    const right = i === 0 ? (wide() ? `NEXT ${hm(nx.at)} ${ISLANDS[nx.to].name.toUpperCase().replace("É", "E")}` : hm(nx.at)) : wide() ? p.long : p.short;
    return p.name + right.padStart(n - p.name.length);
  };

  // The board follows the state: where you are, where you're pointing, the time.
  const sync = (first = false) => {
    const R = rows.current;
    if (!R.length) return;
    send(0, PAGES[page].name, 0, first ? 6 : 5, 0.045);
    send(1, now === null ? "     " : hm(mins), 0, 2, 0.05);
    PAGES.forEach((_, i) => {
      const row = R[i + 2];
      if (row) send(i + 2, words(i, row.cells.length), i === page ? 1 : i === point ? 2 : 0, first ? 4 : 2, first ? 0.02 : 0.012, first ? i * 0.12 : 0);
    });
  };
  const syncRef = useRef(sync);
  useEffect(() => {
    syncRef.current = sync;
  });
  useEffect(() => {
    syncRef.current();
  }, [page, point, mins, now]);

  const build = () => {
    const f = frameRef.current;
    const cv = canvasRef.current;
    if (!f || !cv || !titleRef.current || !clockRef.current) return;
    const W = cv.offsetWidth;
    const H = cv.offsetHeight;
    if (!W) return;
    const k = dprFor(W, H);
    cv.width = Math.round(W * k);
    cv.height = Math.round(H * k);
    const g = cv.getContext("2d");
    g?.setTransform(k, 0, 0, k, 0, 0);
    kit.current = { ...kit.current, g, k, faces: new Map(), fam: family(f, "--nv-barlow") };
    const base = cv.getBoundingClientRect();
    const zoom = base.width / W || 1;
    const lay = (el: HTMLElement, n: number, gap: number): Row => {
      const b = el.getBoundingClientRect();
      const x = (b.left - base.left) / zoom;
      const y = (b.top - base.top) / zoom;
      const w = (b.width / zoom - gap * (n - 1)) / n;
      return {
        text: "",
        ink: 0,
        cells: Array.from({ length: n }, (_, i) => ({ x: Math.round((x + i * (w + gap)) * k) / k, y: Math.round(y * k) / k, w: Math.floor(w * k) / k, h: Math.round((b.height / zoom) * k) / k, now: { ch: " ", ink: 0 }, next: null, queue: [], p: 0, wait: 0, pace: 12, dirty: true })),
      };
    };
    const n = W > 700 ? 30 : 18;
    rows.current = [lay(titleRef.current, 10, W > 700 ? 6 : 3), lay(clockRef.current, 5, 2), ...links.current.filter((a) => a !== null).map((a) => lay(a, n, W > 700 ? 3 : 2))];
    rows.current.forEach((r) => r.cells.forEach(drawCell));
    syncRef.current(true);
  };
  const buildRef = useRef(build);
  useEffect(() => {
    buildRef.current = build;
  });
  useFrameSize(frameRef, () => buildRef.current());
  useEffect(() => {
    const f = frameRef.current;
    if (!f) return;
    let on = true;
    fontReady(f, "--nv-barlow", "700").then(() => on && buildRef.current());
    return () => {
      on = false;
    };
  }, []);

  const go = (i: number) => {
    setPoint(-1);
    if (i === page) return;
    setTurn((v) => (still() ? null : { from: page, n: (v?.n ?? 0) + 1 }));
    setPage(i);
  };

  useReset(playKey, () => {
    setPage(0);
    setPoint(-1);
    setTurn(null);
    setParty([2, 1]);
    window.setTimeout(() => buildRef.current(), 30);
  });

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1900);
    await g.move(links.current[1], 900);
    await g.click();
    await g.wait(2500);
    await g.move(links.current[2], 500);
    await g.click();
    await g.wait(1900);
    const more = frameRef.current?.querySelector("[data-live] button:last-child") ?? null;
    await g.move(more, 700);
    await g.click();
    await g.wait(250);
    await g.click();
    await g.wait(900);
    await g.move(links.current[4], 800);
    await g.click();
    await g.wait(2400);
  });

  const leaf = (i: number, live = false) => <Leaf id={PAGES[i].id} now={mins} party={party} setParty={live ? setParty : undefined} />;

  return (
    <div ref={frameRef} className={cx(t.frame, s.dp)}>
      <header className={s.board}>
        <canvas ref={canvasRef} aria-hidden="true" />
        <div className={s.strip}>
          <b>Illas Line</b>
          <span>Boats to the islands, every day the sea allows</span>
          <span ref={clockRef} className={s.clock} />
        </div>
        <span ref={titleRef} className={s.title} />
        <nav aria-label="Illas Line" onPointerLeave={() => setPoint(-1)}>
          {PAGES.map((p, i) => (
            <a
              key={p.id}
              ref={(el) => {
                links.current[i] = el;
              }}
              href={`#${p.id}`}
              aria-current={page === i ? "page" : undefined}
              onPointerEnter={(e) => e.pointerType !== "touch" && setPoint(i)}
              onFocus={() => setPoint(i)}
              onBlur={() => setPoint(-1)}
              onClick={(e) => {
                e.preventDefault();
                go(i);
              }}
            >
              <span>
                {p.name.toLowerCase().replace("+", " and ")}, {i ? p.long.toLowerCase() : `next at ${hm(nextFrom(mins, 1)[0].at)}`}
              </span>
            </a>
          ))}
        </nav>
      </header>

      <div className={s.page}>
        <div className={s.live} data-live aria-live="polite">
          {leaf(page, true)}
        </div>
        {turn && (
          <div key={turn.n} className={s.turn} aria-hidden="true" inert>
            <div className={cx(s.half, s.low)}>{leaf(turn.from)}</div>
            <div className={cx(s.half, s.fallTop)}>{leaf(turn.from)}</div>
            <div className={cx(s.half, s.fallLow)} onAnimationEnd={() => setTurn((v) => (v?.n === turn.n ? null : v))}>
              {leaf(page)}
            </div>
          </div>
        )}
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
