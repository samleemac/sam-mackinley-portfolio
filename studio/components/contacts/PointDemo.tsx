"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { reduce } from "../remade/loop";
import { makeWater, type Leak } from "./water";
import s from "./point.module.css";

/* ------------------------------------------------------------------ */
/* C9. Point at the problem. Someone with water coming through the      */
/* ceiling won't fill in a form. They point at it, and the page helps   */
/* before it asks for anything: what to turn off, and where. When the   */
/* water stops, it says who's coming, by when and for how much, and the */
/* only thing left to type is a phone number.                           */
/* ------------------------------------------------------------------ */

type Trouble = { id: string; name: string; x: number; y: number; above?: boolean; leak?: Leak; valve: [number, number]; first: string; how: string; also?: string; off: string; note: string };
const TROUBLES: Trouble[] = [
  { id: "toilet", name: "Toilet", x: 191, y: 346, leak: { x: 200, y: 362, left: 128, right: 392, floor: 397, rate: 2.4, spray: 1.3 }, valve: [166, 372], first: "Turn off the little valve behind it", how: "It's on the pipe by the wall. Turn it clockwise until it stops.", off: "It's off", note: "Toilet leaking" },
  { id: "radiator", name: "Radiator", x: 663, y: 346, above: true, leak: { x: 610, y: 374, left: 410, right: 796, floor: 397, rate: 2.4, spray: 1.2 }, valve: [610, 368], first: "Close the valves at both ends", how: "Turn each one clockwise until it won't go any further. Then get a towel under it.", off: "They're closed", note: "Radiator leaking" },
  { id: "sink", name: "Kitchen sink", x: 246, y: 494, leak: { x: 246, y: 546, left: 126, right: 432, floor: 586, rate: 3, spray: 1.1 }, valve: [262, 538], first: "Turn off the valve under the sink", how: "Open the cupboard and follow the pipe up. Turn the valve clockwise.", off: "It's off", note: "Leak under the kitchen sink" },
  { id: "boiler", name: "No hot water", x: 500, y: 462, above: true, valve: [500, 489], first: "Look at the dial on the boiler", how: "If it's under 1, the pressure has dropped, and that may be all it is.", also: "Can you smell gas? Don't touch any switches. Get everyone out and ring 112.", off: "I've looked", note: "No hot water" },
  { id: "ceiling", name: "Through the ceiling", x: 675, y: 452, leak: { x: 668, y: 412, left: 568, right: 796, floor: 585, rate: 4.6, spray: 0.7 }, valve: [529, 556], first: "Turn off the water to the house", how: "The stopcock's usually under the stairs or the sink. Clockwise until it stops.", also: "Leave the lights in that room alone, and put a bucket under it.", off: "It's off", note: "Water through the living room ceiling" },
];

/** A doll's house (made with Higgsfield, from a drawing of this layout), with the damp and the tap laid on top. */
function House({ on, off }: { on: Trouble | null; off: boolean }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- demo photo, sized by its box */}
      <img src="/studio/media/doll-house.webp" alt="" className={s.photo} />
      <svg viewBox="0 0 900 675" aria-hidden="true">
        <defs>
          <filter id="damp" x="-30%" y="-80%" width="160%" height="300%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        <ellipse cx="668" cy="412" rx={on?.id === "ceiling" ? 60 : 0} ry="12" fill="#4d2416" opacity="0.75" filter="url(#damp)" className={s.stain} />
        <g className={cx(s.valve, on && !off && s.show)} style={{ transform: `translate(${on?.valve[0] ?? 0}px, ${on?.valve[1] ?? 0}px)` }}>
          <circle r="22" fill="none" stroke="#fff" strokeWidth="5" className={s.ping} />
          <circle r="17" fill="#ffd84a" stroke="#1c2a33" strokeWidth="3" />
          <path d="M-7 -1a7.5 7.5 0 1 1 3 6.5M-7 -1l-3.4-4M-7 -1l4.6-2" transform="scale(-1 1)" fill="none" stroke="#1c2a33" strokeWidth="3" strokeLinecap="round" />
        </g>
      </svg>
    </>
  );
}

/** When a van could be there: an hour and a bit, or first thing tomorrow. */
function arrival() {
  const d = new Date();
  const h = d.getHours();
  if (h >= 7 && h < 21) {
    d.setMinutes(Math.ceil((d.getMinutes() + 70) / 10) * 10);
    return `by ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
  }
  return h >= 21 ? "at 07:30 tomorrow" : "at 07:30 this morning";
}

export function PointContactDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const water = useRef<ReturnType<typeof makeWater> | null>(null);
  const raf = useRef(0);
  const [id, setId] = useState<string | null>(null);
  const [off, setOff] = useState(false);
  const [phone, setPhone] = useState("");
  const [bad, setBad] = useState(false);
  const [sent, setSent] = useState(false);
  const [eta, setEta] = useState("");
  const on = TROUBLES.find((x) => x.id === id) ?? null;
  const step = sent ? 3 : off ? 2 : on ? 1 : 0;

  const run = useCallback(() => {
    if (raf.current || reduce()) return;
    const loop = () => {
      raf.current = water.current?.step() ? requestAnimationFrame(loop) : 0;
    };
    raf.current = requestAnimationFrame(loop);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const box = canvas?.parentElement;
    if (!canvas || !box) return;
    water.current = makeWater(canvas);
    const ro = new ResizeObserver(() => {
      const d = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(box.clientWidth * d));
      canvas.height = Math.max(1, Math.round(box.clientHeight * d));
    });
    ro.observe(box);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, []);

  const reset = useCallback(() => {
    water.current?.clear();
    setId(null);
    setOff(false);
    setPhone("");
    setBad(false);
    setSent(false);
  }, []);
  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(reset, 0);
    return () => window.clearTimeout(id);
  }, [playKey, reset]);

  const point = (x: Trouble) => {
    if (sent) return;
    setId(x.id);
    setOff(false);
    if (x.leak) water.current?.start(x.leak);
    else water.current?.clear();
    run();
  };
  const stopped = () => {
    water.current?.stop();
    setEta(arrival());
    setOff(true);
    window.setTimeout(() => phoneRef.current?.focus({ preventScroll: true }), 60);
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(900);
    await g.move(f.querySelector('[data-spot="ceiling"]'), 1000);
    await g.click();
    await g.wait(3600);
    await g.move(f.querySelector("[data-off]"), 900);
    await g.click();
    await g.wait(1300);
    await g.move(phoneRef.current, 700);
    for (const n of ["6", "60", "600 5", "600 55", "600 555 0", "600 555 01", "600 555 012"]) {
      setPhone(n);
      await g.wait(110);
    }
    await g.wait(400);
    await g.move(f.querySelector("[data-send]"), 700);
    await g.click();
    await g.wait(1900);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.pt)}>
      <div className={s.page}>
        <div className={s.house}>
          <div className={s.scene}>
            <House on={on} off={off} />
            <canvas ref={canvasRef} aria-hidden="true" />
            {TROUBLES.map((x) => (
              <button
                key={x.id}
                type="button"
                data-spot={x.id}
                className={cx(s.spot, x.above && s.above, id === x.id && s.at, id && id !== x.id && s.rest)}
                style={{ left: `${x.x / 9}%`, top: `${x.y / 6.75}%` }}
                aria-pressed={id === x.id}
                disabled={sent}
                onClick={() => point(x)}
              >
                <i />
                <span>{x.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className={s.panel}>
          <p className={s.brand}>
            <b>Fontela</b> Plumbers, Lugo. Someone&rsquo;s on call now.
          </p>
          <div className={s.talk} aria-live="polite" key={step === 1 ? id : step}>
            {step === 0 && (
              <>
                <h3>Point at the problem.</h3>
                <p>We&rsquo;ll tell you what to turn off first. Everything else can wait a minute.</p>
              </>
            )}
            {step === 1 && on && (
              <>
                <h3>{on.first}.</h3>
                <p>{on.how}</p>
                {on.also && <p className={s.also}>{on.also}</p>}
                <button type="button" data-off className={s.big} onClick={stopped}>
                  {on.off}
                </button>
                <button type="button" className={s.soft} onClick={stopped}>
                  I can&rsquo;t, just send someone
                </button>
              </>
            )}
            {step === 2 && on && (
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  const ok = phone.replace(/\D/g, "").length >= 9;
                  setBad(!ok);
                  if (ok) setSent(true);
                  else phoneRef.current?.focus();
                }}
              >
                <h3>Xoán can be with you {eta}.</h3>
                <p>€65 to come out, and that covers the first half hour. He&rsquo;ll tell you the price of the rest before he starts.</p>
                <label htmlFor="point-phone">Your phone number</label>
                <input ref={phoneRef} id="point-phone" type="tel" autoComplete="tel" placeholder="600 000 000" value={phone} aria-invalid={bad} aria-describedby="point-note" onChange={(e) => { setPhone(e.target.value); setBad(false); }} />
                <p id="point-note" className={cx(s.note, bad && s.wrong)}>
                  {bad ? "That's a digit or two short. He'll need it to find you." : `He'll see: “${on.note}.” He'll ring for the address.`}
                </p>
                <button type="submit" data-send className={s.big}>
                  Send Xoán
                </button>
              </form>
            )}
            {step === 3 && on && (
              <>
                <h3>He&rsquo;s on his way.</h3>
                <p>
                  Xoán will ring {phone} in the next five minutes, and be there {eta}. Leave it turned off until he comes.
                </p>
                <button type="button" className={s.soft} onClick={reset}>
                  Start again
                </button>
              </>
            )}
          </div>
          <p className={s.ring}>
            Rather talk? <a>982 555 014</a>, any hour.
          </p>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
