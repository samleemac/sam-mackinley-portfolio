"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { PH, PW, flowers, paper, parcel } from "./parcel";
import k from "./kit.module.css";
import s from "./tag.module.css";

/* ------------------------------------------------------------------ */
/* Christmas contact page. The form's the gift tag, and the parcel gets      */
/* wrapped while you fill it in: paper, ribbon, and a bow when you send it.  */
/* ------------------------------------------------------------------ */

const FOR = ["Mum", "The neighbours", "Somebody new", "Me"];

export function TagDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stringRef = useRef<SVGSVGElement>(null);
  const tagRef = useRef<HTMLFormElement>(null);
  const [name, setName] = useState("");
  const [who, setWho] = useState("");
  const [how, setHow] = useState("");
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const howRef = useRef<HTMLInputElement>(null);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    R: 150,
    x: 0,
    y: 0,
    hole: { x: 0, y: 0 },
    box: null as null | HTMLCanvasElement,
    print: null as null | HTMLCanvasElement,
    q: { sides: 0, ends: 0, ribbon: 0 },
    to: { sides: 0, ends: 0, ribbon: 0 },
    bow: { x: 0, v: 0 } as Spring,
    bowTo: 0,
    nudge: { x: 0, v: 0 } as Spring,
  });

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.box || !c.print) return;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    const tilt = -0.07 + c.nudge.x * 0.02;
    g.save();
    g.translate(c.x, c.y);
    g.rotate(tilt);
    g.scale(c.R, c.R);
    parcel(g, { ...c.q, bow: Math.max(0, c.bow.x) }, c.box, c.print);
    g.restore();
    const tag = tagRef.current;
    const o = tag?.querySelector<HTMLElement>("[data-hole]");
    if (tag && o) c.hole = { x: tag.offsetLeft + o.offsetLeft + o.offsetWidth / 2, y: tag.offsetTop + o.offsetTop + o.offsetHeight / 2 };
    // String, from the hole in the tag to wherever the knot's going to be.
    const kx = c.x + (Math.cos(tilt) * -0.36) * c.R;
    const ky = c.y + (Math.sin(tilt) * -0.36) * c.R;
    const tied = Math.min(1, Math.max(0, c.bow.x));
    const lx = c.hole.x + (c.x - PW * c.R - c.hole.x) * 0.6;
    const ex = c.w > c.h ? lx + (kx - lx) * tied : c.hole.x + c.w * 0.12 + (kx - c.hole.x - c.w * 0.12) * tied;
    const ey = c.w > c.h ? c.hole.y + c.h * 0.2 + (ky - c.hole.y - c.h * 0.2) * tied : c.hole.y + 20 + (ky - c.hole.y - 20) * tied;
    const d = [0, 7]
      .map((o) =>
        `M${c.hole.x} ${c.hole.y}C${c.hole.x + 40 + o} ${c.hole.y - 24 + o} ${ex - 50} ${ey + 46 * (1 - tied * 0.6) + o * 2} ${ex + o * (1 - tied)} ${ey + o * (1 - tied)}`,
      )
      .join("");
    for (const p of stringRef.current?.children ?? []) p.setAttribute("d", d);
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    let busy = false;
    for (const q of ["sides", "ends", "ribbon"] as const) {
      const d = c.to[q] - c.q[q];
      if (d) {
        // In order: you can't fold the ends over sides that aren't down.
        if (d > 0 && ((q === "ends" && c.q.sides < c.to.sides) || (q === "ribbon" && (c.q.ends < c.to.ends || c.q.sides < c.to.sides)))) continue;
        c.q[q] += Math.sign(d) * Math.min(Math.abs(d), dt * (d > 0 ? 1.25 : 2.6));
        if (c.q[q] === c.to[q] && d > 0) c.nudge.v += 5;
        busy = true;
      }
    }
    if (!settled(c.bow, c.bowTo, 0.002) && (!c.bowTo || c.q.ribbon >= 1)) {
      spring(c.bow, c.bowTo, 130, 11, dt);
      busy = true;
    } else if (c.bowTo && c.q.ribbon < 1) busy = true;
    if (!settled(c.nudge, 0, 0.004)) {
      spring(c.nudge, 0, 140, 9, dt);
      busy = true;
    }
    draw();
    return busy;
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const f = frameRef.current;
    const tag = tagRef.current;
    if (!f || !tag) return;
    c.w = w;
    c.h = h;
    c.k = fit(canvasRef.current, w, h);
    const up = w < h;
    if (up) {
      const under = tag.offsetTop + tag.offsetHeight;
      const room = h - under;
      c.R = Math.max(54, Math.min(w * 0.36, (room - 18) / (PH * 2.25)));
      c.x = w * 0.5;
      c.y = under + Math.max(c.R * PH + 16, room / 2);
    } else {
      c.R = Math.min(w * 0.178, h * 0.31);
      c.x = w * 0.745;
      c.y = h * 0.5;
    }
    c.box = flowers(c.R * c.k);
    c.print = paper(c.R * c.k);
    draw();
  });

  // What's filled in is what's wrapped.
  useEffect(() => {
    const c = st.current;
    c.to = { sides: name.trim().length > 1 ? 1 : 0, ends: who ? 1 : 0, ribbon: how.trim().length > 5 ? 1 : 0 };
    if (sent) c.to = { sides: 1, ends: 1, ribbon: 1 };
    c.bowTo = sent ? 1 : 0;
    if (still()) {
      c.q = { ...c.to };
      c.bow.x = c.bowTo;
      draw();
    }
    wake();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, who, how, sent]);

  const send = () => {
    if (name.trim().length < 2) {
      setNote("We’ll need a name to write on it.");
      return nameRef.current?.focus({ preventScroll: true });
    }
    if (how.trim().length < 6) {
      setNote("A phone number or an email, so we can answer.");
      return howRef.current?.focus({ preventScroll: true });
    }
    setNote("");
    setSent(true);
  };
  const clear = () => {
    setName("");
    setWho("");
    setHow("");
    setNote("");
    setSent(false);
  };
  useReset(playKey, () => {
    clear();
    draw();
  });
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current!;
    const over = (q: string): [number, number] => {
      const b = f.querySelector(q)!.getBoundingClientRect();
      const p = localPoint(f, b.left + Math.min(b.width * 0.5, b.height * 2.4), b.top + b.height / 2);
      return [p.x / f.offsetWidth, p.y / f.offsetHeight];
    };
    const type = async (x: string, set: (v: string) => void) => {
      for (let i = 1; i <= x.length; i++) {
        set(x.slice(0, i));
        await g.wait(70);
      }
    };
    await g.wait(700);
    await g.move(over("[data-name]"), 700);
    await type("Lucía", setName);
    await g.wait(900);
    await g.move(over('[data-for="0"]'), 500);
    setWho(FOR[0]);
    await g.wait(1000);
    await g.move(over("[data-how]"), 500);
    await type("600 000 000", setHow);
    await g.wait(1000);
    await g.move(over("[data-send]"), 600);
    setSent(true);
    await g.wait(3600);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.tg)}>
      <canvas ref={canvasRef} className={k.fill} aria-hidden="true" />
      <div className={s.head}>
        <p>Flores Breixo</p>
        <h2>You fill in the tag. We’ll do the wrapping.</h2>
      </div>
      <form
        ref={tagRef}
        className={s.tag}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <i data-hole className={s.hole} aria-hidden="true" />
        {sent ? (
          <div className={cx(s.done, k.up)} role="status">
            <h3>Tied on. Thank you, {name.trim()}.</h3>
            <p>Breixo answers everybody himself, before ten tomorrow. He’ll want to know the colour of the kitchen.</p>
            <button type="button" onClick={clear}>
              Do another one
            </button>
          </div>
        ) : (
          <>
            <label>
              From
              <input ref={nameRef} data-name type="text" autoComplete="name" value={name} onChange={(e) => (setName(e.target.value), setNote(""))} />
            </label>
            <fieldset>
              <legend>Flowers for</legend>
              {FOR.map((x, i) => (
                <button key={x} type="button" data-for={i} aria-pressed={who === x} className={cx(who === x && s.on)} onClick={() => setWho(who === x ? "" : x)}>
                  {x}
                </button>
              ))}
            </fieldset>
            <label>
              Phone or email
              <input ref={howRef} data-how type="text" autoComplete="email" value={how} onChange={(e) => (setHow(e.target.value), setNote(""))} />
            </label>
            <div className={s.end}>
              <button type="submit" data-send>
                Tie it on
              </button>
              <p role="alert">{note}</p>
            </div>
          </>
        )}
      </form>
      <svg ref={stringRef} className={s.string} aria-hidden="true">
        <path />
        <path />
      </svg>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
