"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import t from "./demos.module.css";
import s from "./expand.module.css";

/* ------------------------------------------------------------------ */
/* P5. Card expand. The card you click grows into the next page: its   */
/* photo becomes the hero and its title slides into place, while the   */
/* other cards fall back. Back shrinks it home again. It's the "shared */
/* element" move browsers now support natively with view transitions, */
/* and it keeps people oriented because nothing jumps.                 */
/* ------------------------------------------------------------------ */

const ROOMS = [
  { id: "loft", name: "The Loft", note: "Sleeps 2 · from €140", pic: "/studio/404/valley.webp", art: "", text: "Under the eaves, with a window seat that looks straight up the valley. Linen sheets, a deep bath, and breakfast brought up at nine." },
  { id: "garden", name: "Garden Room", note: "Sleeps 3 · from €160", pic: "", art: "garden", text: "Doors open onto the herb garden. Morning sun, a little terrace, and the hens wandering past while you have your coffee." },
  { id: "tower", name: "The Tower", note: "Sleeps 2 · from €190", pic: "", art: "tower", text: "Two floors in the old stone tower: bedroom up top, sitting room below with the fire laid and a shelf of well-thumbed books." },
  { id: "barn", name: "Hay Barn", note: "Sleeps 4 · from €220", pic: "", art: "barn", text: "The big one. Beams, a long table for six and a sleeping loft the children will fight over. Bring boots: the river is two fields away." },
];

const EASE = "cubic-bezier(0.65, 0, 0.15, 1)";
const FULL = { left: "0px", top: "0px", width: "100%", height: "62%" };

/** A simple painted room: wall, window with a view, floor and a few things. */
function Art({ kind }: { kind: string }) {
  return (
    <i className={cx(s.art, s[`art_${kind}`])}>
      <i className={s.win} />
      <i className={s.floor} />
      <i className={s.thing} />
    </i>
  );
}

export function ExpandDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const heroRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const anims = useRef<Animation[]>([]);
  const busy = useRef(false);
  const [open, setOpen] = useState<number | null>(null);
  const [leaving, setLeaving] = useState(false);

  const stopAll = () => {
    anims.current.forEach((a) => a.cancel());
    anims.current = [];
  };

  /** Where card i's picture sits, in the frame's own pixels. */
  const boxOf = (i: number) => {
    const card = cardRefs.current[i]?.querySelector<HTMLElement>("[data-pic]");
    const frame = frameRef.current;
    if (!card || !frame) return null;
    const f = frame.getBoundingClientRect();
    const k = frame.offsetWidth / (f.width || 1);
    const a = card.getBoundingClientRect();
    return { left: `${(a.left - f.left) * k}px`, top: `${(a.top - f.top) * k}px`, width: `${a.width * k}px`, height: `${a.height * k}px` };
  };
  const go = (i: number) => {
    if (busy.current) return;
    busy.current = true;
    stopAll();
    setOpen(i);
  };

  const back = () => {
    if (busy.current || open === null) return;
    busy.current = true;
    const d = boxOf(open);
    const hero = heroRef.current;
    if (!d || !hero || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOpen(null);
      busy.current = false;
      return;
    }
    setLeaving(true);
    const a = hero.animate(
      [
        { ...FULL, borderRadius: "0px" },
        { ...d, borderRadius: "18px" },
      ],
      { duration: 650, easing: EASE, fill: "forwards" },
    );
    anims.current.push(a);
    a.onfinish = () => {
      setOpen(null);
      setLeaving(false);
      busy.current = false;
      stopAll();
    };
  };

  // Opening: the hero starts exactly over the card, then grows to fill.
  useEffect(() => {
    if (open === null) return;
    const hero = heroRef.current;
    const d = boxOf(open);
    if (!hero || !d || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      busy.current = false;
      return;
    }
    const a = hero.animate(
      [
        { ...d, borderRadius: "18px" },
        { ...FULL, borderRadius: "0px" },
      ],
      { duration: 750, easing: EASE },
    );
    anims.current.push(a);
    a.onfinish = () => {
      busy.current = false;
    };
  }, [open]);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      stopAll();
      busy.current = false;
      setLeaving(false);
      setOpen(null);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useEffect(() => () => stopAll(), []);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(700);
    await g.move(cardRefs.current[1], 900);
    await g.click();
    await g.wait(2200);
    await g.move(backRef.current, 800);
    await g.click();
    await g.wait(1200);
    await g.move(cardRefs.current[3], 800);
    await g.click();
    await g.wait(2000);
  });

  const room = open !== null ? ROOMS[open] : null;

  return (
    <div ref={frameRef} className={cx(t.frame, s.ex, room && s.isOpen, leaving && s.isLeaving)}>
      <div className={s.index} aria-hidden={room ? true : undefined}>
        <header className={s.top}>
          <b>Casa Lume</b>
          <span>Rooms</span>
          <span>Food</span>
          <span>Getting here</span>
        </header>
        <h3 className={s.title}>Four rooms, one old farmhouse.</h3>
        <div className={s.grid}>
          {ROOMS.map((r, i) => (
            <button
              key={r.id}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              type="button"
              className={cx(s.card, open === i && s.picked)}
              style={{ ["--i" as string]: i }}
              onClick={() => go(i)}
              tabIndex={room ? -1 : 0}
            >
              <span data-pic className={s.pic}>
                {r.pic ? <img src={r.pic} alt="" /> : <Art kind={r.art} />}
              </span>
              <b>{r.name}</b>
              <small>{r.note}</small>
            </button>
          ))}
        </div>
      </div>

      {room && (
        <article className={s.page}>
          <div ref={heroRef} className={s.hero}>
            {room.pic ? <img src={room.pic} alt="" /> : <Art kind={room.art} />}
          </div>
          <button ref={backRef} type="button" className={s.back} onClick={back}>
            ← All rooms
          </button>
          <div className={s.body}>
            <small>{room.note}</small>
            <h4>{room.name}</h4>
            <p>{room.text}</p>
            <span className={s.book}>Check dates</span>
          </div>
        </article>
      )}
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
