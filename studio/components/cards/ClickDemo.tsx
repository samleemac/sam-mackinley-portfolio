"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { useReset } from "../navs/showpiece";
import s from "./click.module.css";

/* Tactile. A shop that sells light switches, where every card is one of the  */
/* switches. All one yellow plastic, all raised, and each one lights its own  */
/* window. The number comes up out of the card when it's on.                  */

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function ClickDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const refs = useRef<Array<HTMLElement | null>>([]);
  // How bright each one is, 0 to 1: rocker, dial, push button, slider.
  const [lit, setLit] = useState([1, 0.65, 1, 0.8]);
  const [down, setDown] = useState(false);
  const drag = useRef<{ i: number; y: number; from: number } | null>(null);

  const set = (i: number, v: number) => setLit((l) => l.map((x, k) => (k === i ? clamp(v) : x)));
  const room = lit.reduce((a, b) => a + b, 0) / 4;

  const grab = (i: number, e: React.PointerEvent<HTMLElement>) => {
    const frame = frameRef.current;
    if (!frame) return;
    drag.current = { i, y: localPoint(frame, e.clientX, e.clientY).y, from: lit[i] };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // The replay's pointer isn't a real one, so there's nothing to capture.
    }
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    const frame = frameRef.current;
    if (!d || !frame) return;
    set(d.i, d.from + (d.y - localPoint(frame, e.clientX, e.clientY).y) / (d.i === 1 ? 150 : 104));
  };
  const drop = () => {
    drag.current = null;
    setDown(false);
  };
  const keys = (i: number) => (e: React.KeyboardEvent) => {
    const by = { ArrowUp: 0.1, ArrowRight: 0.1, ArrowDown: -0.1, ArrowLeft: -0.1 }[e.key];
    if (by) set(i, lit[i] + by);
    else if (e.key === "Home") set(i, 0);
    else if (e.key === "End") set(i, 1);
    else return;
    e.preventDefault();
  };

  useReset(playKey, () => setLit([0, 0, 0, 0]));

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const frame = frameRef.current;
    if (!frame) return;
    const from = (el: HTMLElement | null, dy: number): [number, number] => {
      const b = frame.getBoundingClientRect();
      const r = (el ?? frame).getBoundingClientRect();
      const k = frame.offsetWidth / b.width;
      return [((r.left + r.width / 2 - b.left) * k) / frame.offsetWidth, ((r.top + r.height / 2 - b.top) * k + dy) / frame.offsetHeight];
    };
    await g.wait(900);
    await g.move(refs.current[0], 900);
    await g.click();
    await g.wait(900);
    const dial = from(refs.current[1], 0);
    await g.move(dial, 700);
    g.down();
    await g.move([dial[0], dial[1] - 150 / frame.offsetHeight], 1300);
    g.up();
    await g.wait(400);
    await g.move(refs.current[2], 700);
    g.down();
    await g.wait(170);
    g.up();
    await g.click();
    await g.wait(700);
    const s3 = from(refs.current[3], 0);
    await g.move(s3, 700);
    g.down();
    await g.move([s3[0], s3[1] - 104 / frame.offsetHeight], 1000);
    g.up();
    await g.wait(900);
    await g.move(refs.current[0], 900);
    await g.click();
    await g.wait(500);
    await g.click();
    await g.wait(900);
  });

  const card = (i: number, name: string, price: string, control: React.ReactNode) => (
    <article className={cx(s.card, lit[i] > 0.02 && s.on)} style={{ "--l": lit[i] } as React.CSSProperties}>
      <i className={s.lamp} aria-hidden="true" />
      <div className={s.well}>{control}</div>
      <p className={s.price}>
        <span className="visually-hidden">€</span>
        {price}
      </p>
      <h4>{name}</h4>
    </article>
  );

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.ck)}
      style={{ "--room": room } as React.CSSProperties}
      onPointerMove={move}
      onPointerUp={drop}
      onPointerCancel={drop}
    >
      <header className={s.top}>
        <h3>Clic</h3>
        <p>Light switches you’ll use more than you need to. Prices in euros.</p>
      </header>
      <div className={s.row}>
        {card(
          0,
          "The rocker",
          "18",
          <button
            ref={(el) => {
              refs.current[0] = el;
            }}
            type="button"
            role="switch"
            aria-checked={lit[0] > 0.5}
            aria-label="The rocker"
            className={cx(s.rocker, lit[0] > 0.5 && s.up)}
            onClick={() => set(0, lit[0] > 0.5 ? 0 : 1)}
          >
            <i />
          </button>,
        )}
        {card(
          1,
          "The dial",
          "32",
          <div
            ref={(el) => {
              refs.current[1] = el;
            }}
            className={s.dial}
            role="slider"
            tabIndex={0}
            aria-label="The dial"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(lit[1] * 100)}
            onPointerDown={(e) => grab(1, e)}
            onKeyDown={keys(1)}
          >
            <i />
          </div>,
        )}
        {card(
          2,
          "The big button",
          "24",
          <button
            ref={(el) => {
              refs.current[2] = el;
            }}
            type="button"
            role="switch"
            aria-checked={lit[2] > 0.5}
            aria-label="The big button"
            className={cx(s.push, down && s.held)}
            onPointerDown={() => setDown(true)}
            onClick={() => {
              setDown(false);
              set(2, lit[2] > 0.5 ? 0 : 1);
            }}
          >
            <i />
          </button>,
        )}
        {card(
          3,
          "The slider",
          "29",
          <div className={s.slot}>
            <div
              ref={(el) => {
                refs.current[3] = el;
              }}
              className={s.lever}
              role="slider"
              tabIndex={0}
              aria-label="The slider"
              aria-orientation="vertical"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(lit[3] * 100)}
              onPointerDown={(e) => grab(3, e)}
              onKeyDown={keys(3)}
            />
          </div>,
        )}
      </div>
      <i className={s.dusk} aria-hidden="true" />
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
