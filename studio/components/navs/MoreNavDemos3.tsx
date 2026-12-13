"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import s from "./more3.module.css";

const m = (n: string) => `/studio/media/${n}.webp`;

/* ------------------------------------------------------------------ */
/* N15. Dock nav. The bar everyone has used on a Mac: a floating dock  */
/* where the icons swell as the pointer passes, so the one you're      */
/* about to click is the biggest. It sits at the bottom, where thumbs  */
/* reach on a phone, with labels that pop up over each icon.           */
/* ------------------------------------------------------------------ */

const DOCK = [
  { id: "home", label: "Home", d: "M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z" },
  { id: "work", label: "Work", d: "M4 6h16v12H4zM4 14l4-4 4 4 3-3 5 5" },
  { id: "shop", label: "Prints", d: "M6 8h12l-1 12H7zM9 8a3 3 0 0 1 6 0" },
  { id: "about", label: "About", d: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0" },
  { id: "book", label: "Book a shoot", d: "M5 6h14v14H5zM5 10h14M9 4v4M15 4v4M9 14h2v2H9z" },
];

export function DockNavDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [on, setOn] = useState("home");
  const [bounce, setBounce] = useState<string | null>(null);

  /** Each icon grows with how close the pointer is, like the macOS dock. */
  const swell = (x: number | null) => {
    itemRefs.current.forEach((el) => {
      if (!el) return;
      if (x === null) {
        el.classList.remove(s.tip);
        return el.style.setProperty("--s", "1");
      }
      const r = el.getBoundingClientRect();
      const d = Math.abs(x - (r.left + r.width / 2)) / r.width;
      const k = 1 + Math.max(0, 1 - d / 2.2) * 0.9;
      el.style.setProperty("--s", k.toFixed(3));
      el.classList.toggle(s.tip, k > 1.75);
    });
  };

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setOn("home");
      swell(null);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(800);
    await g.move(itemRefs.current[0], 900);
    await g.move(itemRefs.current[4], 1500);
    await g.move(itemRefs.current[1], 1300);
    await g.click();
    await g.wait(900);
    await g.move(itemRefs.current[4], 900);
    await g.click();
    await g.wait(1400);
  });

  const page = DOCK.find((x) => x.id === on)!;

  return (
    <div ref={frameRef} className={cx(t.frame, s.dk)}>
      <img key={on} className={s.dkBg} src={m(on === "work" ? "trip-peaks" : on === "shop" ? "trip-kayak" : on === "book" ? "cafe-house-b" : on === "about" ? "trip-galicia" : "trip-hero")} alt="" />
      <div key={`${on}-t`} className={s.dkCopy}>
        <small>Faro · photography</small>
        <h3>{on === "home" ? "Light, kept." : page.label + "."}</h3>
      </div>
      <div
        ref={dockRef}
        className={s.dock}
        onPointerMove={(e) => swell(e.clientX)}
        onPointerLeave={() => swell(null)}
      >
        {DOCK.map((x, i) => (
          <button
            key={x.id}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            type="button"
            className={cx(s.dkItem, on === x.id && s.on, x.id === "book" && s.dkBook, bounce === x.id && s.dkBounce)}
            aria-label={x.label}
            aria-current={on === x.id ? "page" : undefined}
            onClick={() => {
              setOn(x.id);
              setBounce(x.id);
              window.setTimeout(() => setBounce((b) => (b === x.id ? null : b)), 700);
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={x.d} />
            </svg>
            <span className={s.dkTip}>{x.label}</span>
          </button>
        ))}
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* N16. Push-aside menu. Open the menu and the page you're on slides   */
/* aside and tilts back like a card, so you never lose your place, and */
/* the menu fills the room it leaves: big links, each with a picture   */
/* that slides in as you point at it. Click the page to close.         */
/* ------------------------------------------------------------------ */

const MENU = [
  { label: "Rooms", note: "Four, all different", pic: "cafe-house-b" },
  { label: "Food", note: "Breakfast till noon", pic: "cafe-bakery" },
  { label: "Walks", note: "From the door", pic: "trip-galicia" },
  { label: "Getting here", note: "Two hours from anywhere", pic: "trip-peaks" },
];

export function PushNavDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const linkRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const pageRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [hot, setHot] = useState(0);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setOpen(false);
      setHot(0);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(900);
    await g.move(btnRef.current, 900);
    await g.click();
    await g.wait(1000);
    for (const i of [1, 2, 3]) {
      await g.move(linkRefs.current[i], 650);
      await g.wait(650);
    }
    await g.move(pageRef.current, 900);
    await g.click();
    await g.wait(1200);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.pa, open && s.paOpen)}>
      <nav className={s.paMenu} aria-hidden={!open}>
        <small>Casa Lume</small>
        {MENU.map((x, i) => (
          <button
            key={x.label}
            ref={(el) => {
              linkRefs.current[i] = el;
            }}
            type="button"
            tabIndex={open ? 0 : -1}
            className={cx(hot === i && s.on)}
            style={{ ["--i" as string]: i }}
            onPointerEnter={() => setHot(i)}
            onFocus={() => setHot(i)}
          >
            <b>{x.label}</b>
            <span>{x.note}</span>
          </button>
        ))}
        <span className={s.paBook}>Check dates</span>
        <span className={s.paPics} aria-hidden="true">
          {MENU.map((x, i) => (
            <img key={x.pic} src={m(x.pic)} alt="" className={cx(hot === i && s.on)} />
          ))}
        </span>
      </nav>
      <div ref={pageRef} className={s.paPage} onClick={() => open && setOpen(false)}>
        <header className={s.paBar}>
          <b>Casa Lume</b>
          <button
            ref={btnRef}
            type="button"
            className={s.paBtn}
            aria-expanded={open}
            onClick={(e) => {
              e.stopPropagation();
              setOpen((o) => !o);
            }}
          >
            <i aria-hidden="true" />
            {open ? "Close" : "Menu"}
          </button>
        </header>
        <img src={m("cafe-house-a")} alt="" />
        <div className={s.paHero}>
          <small>A farmhouse stay in Galicia</small>
          <h3>Four rooms, one old stone house.</h3>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
