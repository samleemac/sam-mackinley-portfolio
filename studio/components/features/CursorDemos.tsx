"use client";

/* eslint-disable @next/next/no-img-element -- demo screenshots, sized by their boxes */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { localPoint, useScriptedPointer, type PathPoint } from "./pointer";
import { damp, useLoop } from "./smooth";
import s from "./features.module.css";

const img = (path: string) => `/studio${path}`;
const clampN = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** The drawn pointer the replay moves around. */
export function Ghost({ ghostRef }: { ghostRef: React.RefObject<HTMLSpanElement | null> }) {
  return (
    <span ref={ghostRef} className={s.ghost} aria-hidden="true">
      <svg viewBox="0 0 16 22" width="16" height="22">
        <path d="M1 1 L1 17 L5.2 13.2 L8.2 20 L11 18.8 L8.1 12.2 L13.8 11.8 Z" fill="#111" stroke="#fff" strokeWidth="1.2" />
      </svg>
    </span>
  );
}

function Star({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <radialGradient id={id} cx="38%" cy="32%" r="72%">
          <stop offset="0" stopColor="#ffe0f0" />
          <stop offset="0.5" stopColor="#ff8cc6" />
          <stop offset="1" stopColor="#ee4f9c" />
        </radialGradient>
      </defs>
      <path
        d="M20 2.5 Q21.4 2.5 22.1 4 L25.6 12.8 Q26 13.9 27.2 14 L36.6 14.8 Q38.3 15 38.6 16.4 Q38.9 17.6 37.8 18.6 L30.6 24.7 Q29.7 25.5 30 26.6 L32.2 35.8 Q32.5 37.4 31.3 38.1 Q30.2 38.8 28.9 38 L20.8 33.1 Q20 32.6 19.2 33.1 L11.1 38 Q9.8 38.8 8.7 38.1 Q7.5 37.4 7.8 35.8 L10 26.6 Q10.3 25.5 9.4 24.7 L2.2 18.6 Q1.1 17.6 1.4 16.4 Q1.7 15 3.4 14.8 L12.8 14 Q14 13.9 14.4 12.8 L17.9 4 Q18.6 2.5 20 2.5 Z"
        fill={`url(#${id})`}
        stroke="#fff"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* C1. Sticker cursor: a pink star sticker follows the pointer on a    */
/* spring, leaning into turns. The big letters lift as it passes, the  */
/* lime sticker leans toward it, and over a link it turns into a label.*/
/* Click to stick a star down.                                          */
/* ------------------------------------------------------------------ */

const STICKER_PATH: PathPoint[] = [
  { x: 0.9, y: 0.1 },
  { x: 0.7, y: 0.17 },
  { x: 0.42, y: 0.2 },
  { x: 0.12, y: 0.15, hold: 150 },
  { x: 0.36, y: 0.31, hold: 350 },
  { x: 0.13, y: 0.44, hold: 1100 },
  { x: 0.07, y: 0.5, hold: 900 },
  { x: 0.48, y: 0.58 },
  { x: 0.78, y: 0.82, hold: 200 },
];

const LETTERS = Array.from("Let’s talk");

function spainTime() {
  try {
    return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" }).format(new Date());
  } catch {
    return "";
  }
}

type Stamp = { id: number; x: number; y: number; r: number; k: number };

export function StickerDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const starRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const limeRef = useRef<HTMLSpanElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const letters = useRef<Array<HTMLSpanElement | null>>([]);
  const goal = useRef({ x: 0, y: 0, on: false, label: "" });
  const st = useRef({ x: 0, y: 0, vx: 0, vy: 0, r: 0, a: 0, va: 0, mx: 0, my: 0, lifts: LETTERS.map(() => 0) });
  const geo = useRef({ cx: [] as number[], top: 0, bottom: 0, limeX: 0, limeY: 0, W: 1, H: 1 });
  const [time, setTime] = useState("");
  const [stamps, setStamps] = useState<Stamp[]>([]);
  const stampId = useRef(0);

  useEffect(() => {
    const update = () => setTime(spainTime());
    update();
    const id = window.setInterval(update, 30000);
    return () => window.clearInterval(id);
  }, []);

  // Where the letters and the lime sticker sit, measured once per size.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const measure = () => {
      const g = geo.current;
      g.W = frame.offsetWidth;
      g.H = frame.offsetHeight;
      g.cx = letters.current.map((el) => (el ? el.offsetLeft + el.offsetWidth / 2 : -9999));
      const first = letters.current[0];
      if (first) {
        g.top = first.offsetTop;
        g.bottom = first.offsetTop + first.offsetHeight;
      }
      const lime = limeRef.current;
      if (lime) {
        g.limeX = lime.offsetLeft + lime.offsetWidth / 2;
        g.limeY = lime.offsetTop + lime.offsetHeight / 2;
      }
    };
    const ro = new ResizeObserver(measure);
    ro.observe(frame);
    measure();
    document.fonts?.ready.then(measure).catch(() => {});
    return () => ro.disconnect();
  }, []);

  const kick = useLoop((dt) => {
    const star = starRef.current;
    if (!star) return false;
    const p = st.current;
    const g = goal.current;
    const G = geo.current;
    let busy = false;

    // A spring a little under critical damping: it trails the pointer and
    // settles with the faintest overshoot. Stepped at 240 Hz so it feels
    // the same on any screen.
    let left = dt;
    while (left > 0) {
      const h = Math.min(left, 1 / 240);
      p.vx += ((g.x - p.x) * 190 - p.vx * 21) * h;
      p.vy += ((g.y - p.y) * 190 - p.vy * 21) * h;
      p.x += p.vx * h;
      p.y += p.vy * h;
      p.va += (((g.on ? 1 : 0) - p.a) * 260 - p.va * 17) * h;
      p.a += p.va * h;
      left -= h;
    }
    const speed = Math.hypot(p.vx, p.vy);
    p.r = damp(p.r, clampN(p.vx * 0.035, -32, 32), 9, dt);
    const stretch = 1 + Math.min(0.22, speed / 5200);
    const shown = Math.max(0, p.a);
    star.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) rotate(${p.r.toFixed(2)}deg) scale(${(shown * stretch).toFixed(3)})`;
    star.style.opacity = Math.min(1, shown * 1.6).toFixed(3);
    if (speed > 2 || Math.abs(g.x - p.x) > 0.3 || Math.abs(g.y - p.y) > 0.3 || Math.abs((g.on ? 1 : 0) - p.a) > 0.004 || Math.abs(p.va) > 0.01) busy = true;

    // Letters near the sticker lift, like they're being brushed past.
    const inBand = g.on && g.y > G.top - G.H * 0.04 && g.y < G.bottom + G.H * 0.06;
    const reach = G.W * 0.085;
    letters.current.forEach((el, i) => {
      if (!el) return;
      const d = Math.abs(p.x - G.cx[i]);
      const want = inBand ? Math.pow(Math.max(0, 1 - d / reach), 2) : 0;
      const next = damp(p.lifts[i], want, 12, dt);
      if (Math.abs(next - p.lifts[i]) > 0.0005 || Math.abs(want - next) > 0.002) busy = true;
      p.lifts[i] = next;
      el.style.transform = `translate3d(0, ${(-next * G.H * 0.045).toFixed(2)}px, 0) rotate(${(next * (i % 2 ? 2.5 : -2.5)).toFixed(2)}deg)`;
    });

    // The lime sticker leans toward the pointer when it's close.
    const lime = limeRef.current;
    if (lime) {
      const dx = g.x - G.limeX;
      const dy = g.y - G.limeY;
      const d = Math.hypot(dx, dy);
      const R = G.W * 0.16;
      const pull = g.on && d < R ? (1 - d / R) * 0.28 : 0;
      p.mx = damp(p.mx, dx * pull, 10, dt);
      p.my = damp(p.my, dy * pull, 10, dt);
      if (Math.abs(p.mx - dx * pull) > 0.05 || Math.abs(p.my - dy * pull) > 0.05) busy = true;
      lime.style.transform = `translate3d(${p.mx.toFixed(1)}px, ${p.my.toFixed(1)}px, 0) rotate(${(-5 + p.mx * 0.12).toFixed(2)}deg)`;
    }
    return busy;
  });

  const setLabel = useCallback((label: string) => {
    const g = goal.current;
    if (g.label === label) return;
    g.label = label;
    const star = starRef.current;
    if (label && labelRef.current) labelRef.current.textContent = label;
    star?.classList.toggle(s.c1morph, Boolean(label));
  }, []);

  const aim = useCallback(
    (x: number, y: number, on = true) => {
      const g = goal.current;
      const p = st.current;
      if (on && !g.on && p.a < 0.05) {
        p.x = x;
        p.y = y;
        p.vx = 0;
        p.vy = 0;
      }
      g.x = x;
      g.y = y;
      g.on = on;
      // What's under the pointer decides whether the star becomes a label.
      const frame = frameRef.current;
      let label = "";
      if (on && frame) {
        const box = frame.getBoundingClientRect();
        const k = box.width / frame.offsetWidth;
        const hit = document.elementFromPoint(box.left + x * k, box.top + y * k);
        const tag = hit instanceof Element ? hit.closest<HTMLElement>("[data-cursor]") : null;
        if (tag && frame.contains(tag)) label = tag.dataset.cursor ?? "";
      }
      if (!(g.label === "Copied ✓" && label === "Copy email")) setLabel(label);
      kick();
    },
    [kick, setLabel],
  );

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => setStamps([]), 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useScriptedPointer(frameRef, ghostRef, STICKER_PATH, 620, playKey, aim, () => {
    goal.current.on = false;
    setLabel("");
    kick();
  });

  const fromEvent = (e: React.PointerEvent) => {
    const frame = frameRef.current;
    return frame ? localPoint(frame, e.clientX, e.clientY) : null;
  };

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.c1, full && s.touchFree)}
      onPointerMove={(e) => {
        if (e.pointerType === "touch" && !full) return;
        const p = fromEvent(e);
        if (p) aim(p.x, p.y);
      }}
      onPointerDown={(e) => {
        const p = fromEvent(e);
        if (!p) return;
        aim(p.x, p.y);
        const tag = (e.target as Element).closest<HTMLElement>("[data-cursor]");
        if (tag?.dataset.cursor === "Copy email") {
          navigator.clipboard?.writeText("samleemac@outlook.com").catch(() => {});
          setLabel("Copied ✓");
          return;
        }
        if (tag) return;
        // Stick one down where you clicked.
        stampId.current += 1;
        const stamp = { id: stampId.current, x: p.x, y: p.y, r: Math.round(Math.random() * 50 - 25), k: 0.8 + Math.random() * 0.5 };
        setStamps((list) => [...list.slice(-11), stamp]);
      }}
      onPointerLeave={() => {
        aim(goal.current.x, goal.current.y, false);
        setLabel("");
      }}
      onPointerUp={(e) => {
        if (e.pointerType === "touch") {
          aim(goal.current.x, goal.current.y, false);
          setLabel("");
        }
      }}
    >
      <h3 className={s.c1big} aria-label="Let’s talk">
        {LETTERS.map((ch, i) => (
          <span
            key={i}
            ref={(el) => {
              letters.current[i] = el;
            }}
            className={s.c1ch}
            aria-hidden="true"
          >
            {ch === " " ? " " : ch}
          </span>
        ))}
      </h3>
      <span ref={limeRef} className={s.c1sticker}>
        Taking on new projects
      </span>
      <span className={s.c1tab} aria-hidden="true">
        S.
      </span>

      <div className={s.c1grid}>
        <div>
          <p className={s.c1label}>Start a project</p>
          <p className={s.c1mail} data-cursor="Copy email">
            samleemac@outlook.com
          </p>
          <a className={s.c1pill} href="#" onClick={(e) => e.preventDefault()} data-cursor="Book a call">
            Book a 15 min call ↗
          </a>
        </div>
        <div>
          <p className={s.c1label}>Pages</p>
          <ul className={s.c1links}>
            {["Home", "Work", "Plans", "Contact"].map((w) => (
              <li key={w} data-cursor="Open">
                {w}
              </li>
            ))}
          </ul>
          <p className={cx(s.c1label, s.c1gap)}>Services</p>
          <ul className={s.c1small}>
            <li>One-page sites</li>
            <li>Full websites</li>
            <li>Hosting and care</li>
            <li>SEO setup</li>
            <li>Copy help</li>
          </ul>
        </div>
        <div>
          <p className={s.c1label}>Social</p>
          <ul className={s.c1links}>
            {["LinkedIn", "Portfolio", "Email"].map((w) => (
              <li key={w} data-cursor="Open ↗">
                {w}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className={s.c1label}>Based in</p>
          <ul className={s.c1links}>
            <li>Galicia, Spain</li>
          </ul>
          <p className={s.c1time}>
            <i /> {time || "09:00"} local time
          </p>
          <p className={cx(s.c1label, s.c1gap)}>Replies</p>
          <p className={s.c1small}>Within a day, weekdays 9 to 6</p>
        </div>
      </div>

      <div className={s.c1bottom}>
        <b>Sam MacKinley</b>
        <span>© 2026 Sam MacKinley Studio</span>
        <span>Back to top ↑</span>
      </div>

      {stamps.map((stamp) => (
        <span
          key={stamp.id}
          className={s.c1stamp}
          aria-hidden="true"
          style={{ left: stamp.x, top: stamp.y, ["--r" as string]: `${stamp.r}deg`, ["--k" as string]: stamp.k }}
        >
          <Star id={`c1-stamp-${stamp.id}`} />
        </span>
      ))}

      <span ref={starRef} className={s.c1star} aria-hidden="true">
        <span className={s.c1shape}>
          <Star id="c1-star" />
        </span>
        <span ref={labelRef} className={s.c1badge} />
      </span>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* C2. Hover list: big grey words; the one under the pointer turns     */
/* black and slides over, and the preview glides alongside it and      */
/* wipes to that project, in the direction you moved.                  */
/* ------------------------------------------------------------------ */

const LIST = [
  {
    word: "Salons",
    image: "/work/ellevie.jpg",
    name: "Elle Vie, Belper",
    caption: "A calm, premium front door where booking is the first thing you can do.",
  },
  {
    word: "Trades",
    image: "/work/james.jpg",
    name: "James Agro",
    caption: "Services, areas and a quote button within one scroll, in two languages.",
  },
  {
    word: "Cafés",
    image: "/work/yoyogi.jpg",
    name: "Yoyogi, Madrid (concept)",
    caption: "Coffee and matcha, with both shops and the menu up front.",
  },
  {
    word: "Charities",
    image: "/work/routes2change.jpg",
    name: "Routes2Change",
    caption: "A warm, clear site for a community interest company.",
  },
];

const LIST_PATH: PathPoint[] = [
  { x: 0.62, y: 0.9 },
  { x: 0.5, y: 0.47, hold: 900 },
  { x: 0.47, y: 0.6, hold: 900 },
  { x: 0.53, y: 0.72, hold: 900 },
  { x: 0.5, y: 0.35, hold: 1000 },
  { x: 0.58, y: 0.6, hold: 600 },
];

type Shown = { i: number; key: number; dir: "up" | "down" };

export function HoverListDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const words = useRef<Array<HTMLLIElement | null>>([]);
  const [active, setActive] = useState(0);
  const [hovering, setHovering] = useState(false);
  // Each change gets a new key, so the incoming picture mounts and wipes in.
  const [shown, setShown] = useState<Shown[]>([{ i: 0, key: 0, dir: "down" }]);
  const keyRef = useRef(0);
  const activeRef = useRef(0);

  const pick = useCallback((i: number) => {
    const prev = activeRef.current;
    if (prev === i) return;
    activeRef.current = i;
    keyRef.current += 1;
    const key = keyRef.current;
    setActive(i);
    setShown((list) => [...list.slice(-1), { i, key, dir: i > prev ? "down" : "up" }]);
  }, []);

  // The preview glides to sit level with the active word.
  useLayoutEffect(() => {
    const preview = previewRef.current;
    const list = listRef.current;
    const word = words.current[active];
    const frame = frameRef.current;
    if (!preview || !list || !word || !frame) return;
    const place = () => {
      const centre = list.offsetTop + word.offsetTop + word.offsetHeight / 2;
      const y = clampN(centre - preview.offsetHeight * 0.42, frame.offsetHeight * 0.14, frame.offsetHeight * 0.96 - preview.offsetHeight);
      preview.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(frame);
    return () => ro.disconnect();
  }, [active]);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      keyRef.current += 1;
      activeRef.current = 0;
      setActive(0);
      setShown([{ i: 0, key: keyRef.current, dir: "down" }]);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  // Which word is under a point, by its row (a little forgiving sideways).
  const atClient = useCallback(
    (cx0: number, cy0: number) => {
      let over = false;
      words.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (cy0 >= r.top && cy0 <= r.bottom && cx0 >= r.left - 60 && cx0 <= r.right + 60) {
          over = true;
          pick(i);
        }
      });
      setHovering(over);
    },
    [pick],
  );

  const atPoint = useCallback(
    (x: number, y: number) => {
      const frame = frameRef.current;
      if (!frame) return;
      const box = frame.getBoundingClientRect();
      const k = box.width / frame.offsetWidth;
      atClient(box.left + x * k, box.top + y * k);
    },
    [atClient],
  );

  useScriptedPointer(frameRef, ghostRef, LIST_PATH, 760, playKey, atPoint, () => setHovering(false));

  const current = LIST[active];

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.c2, hovering && s.c2hovering, full && s.touchFree)}
      onPointerMove={(e) => {
        if (e.pointerType === "touch" && !full) return;
        atClient(e.clientX, e.clientY);
      }}
      onPointerLeave={() => setHovering(false)}
    >
      <nav className={s.c2nav}>
        <b>Sam MacKinley</b>
        <span>Sites that look sharp. Built to work hard.</span>
        <span className={s.c2navRight}>
          <span className={s.c2box}>Start a project ↗</span>
          <i aria-hidden="true">●</i>
        </span>
      </nav>

      <div ref={previewRef} className={s.c2preview}>
        <div className={s.c2frame}>
          {shown.map(({ i, key, dir }) => (
            <div key={key} className={cx(s.c2shot, dir === "up" && s.c2up)}>
              <img src={img(LIST[i].image)} alt="" />
            </div>
          ))}
        </div>
        <div key={`c${active}`} className={s.c2meta}>
          <p className={s.c2name}>
            <span>{current.name}</span>
            <span className={s.c2count}>
              {String(active + 1).padStart(2, "0")} / {String(LIST.length).padStart(2, "0")}
            </span>
          </p>
          <p className={s.c2caption}>{current.caption}</p>
        </div>
      </div>

      <ul ref={listRef} className={s.c2list}>
        {LIST.map((item, i) => (
          <li
            key={item.word}
            ref={(el) => {
              words.current[i] = el;
            }}
            className={cx(s.c2word, i === active && s.c2on)}
            onPointerEnter={() => pick(i)}
            onClick={() => pick(i)}
          >
            <span className={s.c2num}>{String(i + 1).padStart(2, "0")}</span>
            <span className={s.c2text}>{item.word}</span>
            <span className={s.c2arrow} aria-hidden="true">
              ↗
            </span>
          </li>
        ))}
      </ul>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

