"use client";

/* eslint-disable @next/next/no-img-element -- demo screenshots, sized by their boxes */
import { useCallback, useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { localPoint, useScriptedPointer, type PathPoint } from "./pointer";
import s from "./features.module.css";

const img = (path: string) => `/studio${path}`;

/** The drawn pointer the replay moves around. */
function Ghost({ ghostRef }: { ghostRef: React.RefObject<HTMLSpanElement | null> }) {
  return (
    <span ref={ghostRef} className={s.ghost} aria-hidden="true">
      <svg viewBox="0 0 16 22" width="16" height="22">
        <path d="M1 1 L1 17 L5.2 13.2 L8.2 20 L11 18.8 L8.1 12.2 L13.8 11.8 Z" fill="#111" stroke="#fff" strokeWidth="1.2" />
      </svg>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* C1. Sticker cursor: a pink star follows the pointer around a big    */
/* contact footer, a little behind it, leaning into the movement.      */
/* ------------------------------------------------------------------ */

const STICKER_PATH: PathPoint[] = [
  { x: 0.82, y: 0.16 },
  { x: 0.62, y: 0.24, hold: 150 },
  { x: 0.48, y: 0.3 },
  { x: 0.41, y: 0.44, hold: 200 },
  { x: 0.33, y: 0.58 },
  { x: 0.2, y: 0.86, hold: 300 },
];

function spainTime() {
  try {
    return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" }).format(new Date());
  } catch {
    return "";
  }
}

export function StickerDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const starRef = useRef<HTMLSpanElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const target = useRef({ x: 0, y: 0, on: false });
  const pos = useRef({ x: 0, y: 0, r: 0, k: 1, a: 0 });
  const raf = useRef(0);
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () => setTime(spainTime());
    update();
    const id = window.setInterval(update, 30000);
    return () => window.clearInterval(id);
  }, []);

  // The star eases toward the pointer (about 14% of the gap each frame),
  // tilts with sideways speed and swells a touch when moving fast.
  const loop = useRef<() => void>(() => {});
  useEffect(() => {
    loop.current = function step() {
      const star = starRef.current;
      if (!star) return;
      const p = pos.current;
      const goal = target.current;
      const dx = goal.x - p.x;
      const dy = goal.y - p.y;
      p.x += dx * 0.14;
      p.y += dy * 0.14;
      const speed = Math.hypot(dx, dy);
      p.r += (Math.max(-28, Math.min(28, dx * 0.5)) - p.r) * 0.12;
      p.k += (1 + Math.min(0.22, speed / 260) - p.k) * 0.15;
      p.a += ((goal.on ? 1 : 0) - p.a) * 0.18;
      star.style.transform = `translate3d(${(p.x + 10).toFixed(1)}px, ${(p.y + 8).toFixed(1)}px, 0) rotate(${p.r.toFixed(1)}deg) scale(${p.k.toFixed(3)})`;
      star.style.opacity = p.a.toFixed(3);
      raf.current = speed > 0.3 || Math.abs(p.a - (goal.on ? 1 : 0)) > 0.01 ? requestAnimationFrame(step) : 0;
    };
  }, []);

  const kick = useCallback(() => {
    if (!raf.current) raf.current = requestAnimationFrame(() => loop.current());
  }, []);

  const aim = useCallback(
    (x: number, y: number, on = true) => {
      const goal = target.current;
      if (!goal.on && on && pos.current.a < 0.05) {
        pos.current.x = x;
        pos.current.y = y;
      }
      goal.x = x;
      goal.y = y;
      goal.on = on;
      kick();
    },
    [kick],
  );

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  useScriptedPointer(frameRef, ghostRef, STICKER_PATH, 520, playKey, aim, () => {
    target.current.on = false;
    kick();
  });

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.c1)}
      onPointerMove={(e) => {
        if (e.pointerType === "touch") return;
        const frame = frameRef.current;
        if (!frame) return;
        const p = localPoint(frame, e.clientX, e.clientY);
        aim(p.x, p.y);
      }}
      onPointerDown={(e) => {
        const frame = frameRef.current;
        if (!frame) return;
        const p = localPoint(frame, e.clientX, e.clientY);
        aim(p.x, p.y);
      }}
      onPointerLeave={() => aim(target.current.x, target.current.y, false)}
    >
      <h3 className={s.c1big}>Let&rsquo;s talk</h3>
      <span className={s.c1sticker}>Taking on new projects</span>
      <span className={s.c1tab} aria-hidden="true">
        S.
      </span>

      <div className={s.c1grid}>
        <div>
          <p className={s.c1label}>Start a project</p>
          <p className={s.c1mail}>samleemac@outlook.com</p>
          <a className={s.c1pill} href="#" onClick={(e) => e.preventDefault()}>
            Book a 15 min call ↗
          </a>
        </div>
        <div>
          <p className={s.c1label}>Pages</p>
          <ul className={s.c1links}>
            <li>Home</li>
            <li>Work</li>
            <li>Plans</li>
            <li>Contact</li>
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
            <li>LinkedIn</li>
            <li>Portfolio</li>
            <li>Email</li>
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

      <span ref={starRef} className={s.c1star} aria-hidden="true">
        <svg viewBox="0 0 40 40" width="40" height="40">
          <defs>
            <radialGradient id="c1-star" cx="40%" cy="35%" r="70%">
              <stop offset="0" stopColor="#ffd3ea" />
              <stop offset="0.55" stopColor="#ff8cc6" />
              <stop offset="1" stopColor="#f25fa8" />
            </radialGradient>
          </defs>
          <path
            d="M20 2.5 L25.2 14.2 L37.9 15.4 L28.3 23.9 L31.1 36.4 L20 29.9 L8.9 36.4 L11.7 23.9 L2.1 15.4 L14.8 14.2 Z"
            fill="url(#c1-star)"
            stroke="#fff"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* C2. Hover list: big grey words; the one under the pointer turns     */
/* black and the preview beside it wipes up to that project.           */
/* ------------------------------------------------------------------ */

const LIST = [
  {
    word: "Salons",
    image: "/work/ellevie.jpg",
    caption: "Elle Vie, Belper. A calm, premium front door where booking is the first thing you can do.",
  },
  {
    word: "Trades",
    image: "/work/james.jpg",
    caption: "James Agro. Services, areas and a quote button within one scroll, in two languages.",
  },
  {
    word: "Cafés",
    image: "/work/yoyogi.jpg",
    caption: "Yoyogi, Madrid. Coffee and matcha, with both shops and the menu up front.",
  },
  {
    word: "Charities",
    image: "/work/routes2change.jpg",
    caption: "Routes2Change. A warm, clear site for a community interest company.",
  },
];

const LIST_PATH: PathPoint[] = [
  { x: 0.5, y: 0.75 },
  { x: 0.5, y: 0.47, hold: 700 },
  { x: 0.46, y: 0.6, hold: 700 },
  { x: 0.52, y: 0.73, hold: 700 },
  { x: 0.48, y: 0.34, hold: 800 },
  { x: 0.55, y: 0.47, hold: 500 },
];

export function HoverListDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const words = useRef<Array<HTMLLIElement | null>>([]);
  const [active, setActive] = useState(0);
  // Each change gets a new key, so the incoming picture mounts and wipes up.
  const [shown, setShown] = useState([{ i: 0, key: 0 }]);
  const keyRef = useRef(0);
  const activeRef = useRef(0);

  const pick = useCallback((i: number) => {
    if (activeRef.current === i) return;
    activeRef.current = i;
    keyRef.current += 1;
    const key = keyRef.current;
    setActive(i);
    setShown((list) => [...list.slice(-1), { i, key }]);
  }, []);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      keyRef.current += 1;
      activeRef.current = 0;
      setActive(0);
      setShown([{ i: 0, key: keyRef.current }]);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  const atPoint = useCallback(
    (x: number, y: number) => {
      const frame = frameRef.current;
      if (!frame) return;
      const box = frame.getBoundingClientRect();
      const k = box.width / frame.offsetWidth;
      const cx0 = box.left + x * k;
      const cy0 = box.top + y * k;
      words.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (cy0 >= r.top && cy0 <= r.bottom && cx0 >= r.left - 40 && cx0 <= r.right + 40) pick(i);
      });
    },
    [pick],
  );

  useScriptedPointer(frameRef, ghostRef, LIST_PATH, 700, playKey, atPoint);

  const current = LIST[active];

  return (
    <div ref={frameRef} className={cx(t.frame, s.c2)}>
      <nav className={s.c2nav}>
        <b>Sam MacKinley</b>
        <span>Sites that look sharp. Built to work hard.</span>
        <span className={s.c2navRight}>
          <span className={s.c2box}>Start a project ↗</span>
          <i aria-hidden="true">●</i>
        </span>
      </nav>

      <div className={s.c2preview}>
        <div className={s.c2frame}>
          {shown.map(({ i, key }) => (
            <div key={key} className={s.c2shot}>
              <img src={img(LIST[i].image)} alt="" />
            </div>
          ))}
        </div>
        <p key={`c${active}`} className={s.c2caption}>
          {current.caption}
        </p>
      </div>

      <ul className={s.c2list}>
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
            {item.word}
          </li>
        ))}
      </ul>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
