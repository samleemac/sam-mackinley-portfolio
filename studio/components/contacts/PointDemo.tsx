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
  { id: "toilet", name: "Toilet", x: 196, y: 330, leak: { x: 178, y: 344, left: 124, right: 398, floor: 376, rate: 1.3, spray: 1.3 }, valve: [160, 338], first: "Turn off the little valve behind it", how: "It's on the pipe by the wall. Turn it clockwise until it stops.", off: "It's off", note: "Toilet leaking" },
  { id: "radiator", name: "Radiator", x: 660, y: 320, above: true, leak: { x: 604, y: 352, left: 404, right: 796, floor: 376, rate: 1.3, spray: 1.2 }, valve: [604, 356], first: "Close the valves at both ends", how: "Turn each one clockwise until it won't go any further. Then get a towel under it.", off: "They're closed", note: "Radiator leaking" },
  { id: "sink", name: "Kitchen sink", x: 236, y: 474, leak: { x: 236, y: 508, left: 124, right: 436, floor: 556, rate: 1.7, spray: 1.1 }, valve: [262, 522], first: "Turn off the valve under the sink", how: "Open the cupboard and follow the pipe up. Turn the valve clockwise.", off: "It's off", note: "Leak under the kitchen sink" },
  { id: "boiler", name: "No hot water", x: 500, y: 440, above: true, valve: [500, 466], first: "Look at the dial on the boiler", how: "If it's under 1, the pressure has dropped, and that may be all it is.", also: "Can you smell gas? Don't touch any switches. Get everyone out and ring 112.", off: "I've looked", note: "No hot water" },
  { id: "ceiling", name: "Through the ceiling", x: 690, y: 432, leak: { x: 690, y: 392, left: 564, right: 796, floor: 556, rate: 2.4, spray: 0.7 }, valve: [530, 528], first: "Turn off the water to the house", how: "The stopcock's usually under the stairs or the sink. Clockwise until it stops.", also: "Leave the lights in that room alone, and put a bucket under it.", off: "It's off", note: "Water through the living room ceiling" },
];

function House({ on, off }: { on: Trouble | null; off: boolean }) {
  return (
    <svg viewBox="0 0 900 640" aria-hidden="true">
      <path d="M0 566H900V640H0Z" fill="#7fae5e" />
      <path d="M0 566H900" stroke="#5f8d44" strokeWidth="5" />
      <g fill="#fff" opacity="0.75">
        <path d="M60 104h150a22 22 0 0 0-14-40 34 34 0 0 0-62-12 30 30 0 0 0-46 20 18 18 0 0 0-28 32z" />
        <path d="M724 60h128a18 18 0 0 0-12-33 29 29 0 0 0-52-9 25 25 0 0 0-40 16 15 15 0 0 0-24 26z" />
      </g>
      {/* Shell */}
      <path d="M70 206L460 40L850 206Z" fill="#b8472f" />
      <path d="M150 206L460 76L770 206Z" fill="#f3dfc3" />
      <path d="M640 66h52v66l-52-22z" fill="#b8472f" />
      <rect x="112" y="200" width="696" height="366" fill="#8a4a33" />
      <rect x="124" y="208" width="274" height="168" fill="#bfe0e2" />
      <rect x="404" y="208" width="392" height="168" fill="#f4d58d" />
      <rect x="124" y="386" width="312" height="170" fill="#f7efe0" />
      <rect x="442" y="386" width="116" height="170" fill="#d9c7ea" />
      <rect x="564" y="386" width="232" height="170" fill="#f2b8a0" />
      {/* Loft */}
      <rect x="400" y="150" width="70" height="56" fill="#c99a63" />
      <path d="M400 170h70M435 150v56" stroke="#a87a45" strokeWidth="3" />
      <rect x="484" y="168" width="54" height="38" fill="#a87a45" />
      {/* Bathroom */}
      <path d="M124 300H398" stroke="#9fcdd0" strokeWidth="2" />
      <path d="M272 330h112v14c0 16-8 26-22 26h-68c-14 0-22-10-22-26z" fill="#fff" />
      <path d="M368 330v-30h-14" fill="none" stroke="#7d8b8d" strokeWidth="5" />
      <rect x="164" y="276" width="34" height="42" rx="4" fill="#fff" />
      <path d="M166 322h56c0 20-12 28-22 30v22h-28v-24c-4-6-6-16-6-28z" fill="#fff" />
      <path d="M164 318h62" stroke="#c7d6d8" strokeWidth="6" strokeLinecap="round" />
      <rect x="228" y="232" width="44" height="54" rx="22" fill="#e6f6f7" stroke="#7d8b8d" strokeWidth="4" />
      {/* Bedroom */}
      <rect x="426" y="336" width="136" height="30" rx="6" fill="#fff" />
      <path d="M420 300v76M566 350v26" stroke="#8a5a34" strokeWidth="8" strokeLinecap="round" />
      <rect x="424" y="322" width="44" height="20" rx="9" fill="#dfe7f6" />
      <path d="M474 330h90v28h-90z" fill="#3b5fa8" />
      <g fill="#fff" stroke="#c9c2b2" strokeWidth="2">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <rect key={i} x={612 + i * 14} y="306" width="11" height="52" rx="5" />
        ))}
      </g>
      <rect x="634" y="226" width="60" height="58" fill="#cfe9f7" stroke="#fff" strokeWidth="6" />
      {/* Kitchen */}
      <rect x="146" y="482" width="270" height="74" fill="#2f6d62" />
      <rect x="140" y="472" width="282" height="12" fill="#fff" />
      <rect x="204" y="484" width="66" height="72" fill="#173f38" />
      <path d="M236 484v34c0 10 26 10 26 0v38" fill="none" stroke="#aab6b3" strokeWidth="6" />
      <path d="M216 472h40l-4 12h-32z" fill="#c9d3d1" />
      <path d="M236 472v-24c0-12 20-12 20 0" fill="none" stroke="#7d8b8d" strokeWidth="6" strokeLinecap="round" />
      <rect x="330" y="484" width="72" height="66" fill="#222c2a" />
      <rect x="340" y="500" width="52" height="38" fill="#4a5956" />
      <path d="M148 420h112v10H148z" fill="#8a5a34" />
      <path d="M160 420v-22h16v22M184 420v-16h20v16" fill="#d9603f" />
      {/* Hall, stairs, boiler */}
      <rect x="474" y="408" width="52" height="74" rx="6" fill="#fff" stroke="#b7a6ca" strokeWidth="2" />
      <circle cx="500" cy="466" r="8" fill="#f1ecf7" stroke="#6b5a80" strokeWidth="2" />
      <path d={on?.id === "boiler" && off ? "M500 466l4-5" : "M500 466l-6 1"} stroke="#c43c22" strokeWidth="2.4" />
      <path d="M486 482v74M514 482v74" stroke="#c98a4a" strokeWidth="5" />
      <path d="M530 556v-46" stroke="#6b7a78" strokeWidth="5" />
      {/* Living room */}
      <rect x="600" y="500" width="140" height="40" rx="10" fill="#355f9c" />
      <rect x="592" y="478" width="26" height="62" rx="10" fill="#2b5088" />
      <rect x="722" y="478" width="26" height="62" rx="10" fill="#2b5088" />
      <rect x="612" y="464" width="116" height="42" rx="10" fill="#4474b8" />
      <path d="M604 540v14M736 540v14M772 556V452" stroke="#5b3622" strokeWidth="5" />
      <path d="M754 452h36l-8-32h-20z" fill="#fff3cf" />
      <ellipse cx="690" cy="388" rx={on?.id === "ceiling" ? 54 : 0} ry="7" fill="#b07a5c" className={s.stain} />
      {/* Whoever's home */}
      <g className={cx(s.valve, on && !off && s.show)} style={{ transform: `translate(${on?.valve[0] ?? 0}px, ${on?.valve[1] ?? 0}px)` }}>
        <circle r="22" fill="none" stroke="#fff" strokeWidth="5" className={s.ping} />
        <circle r="17" fill="#ffd84a" stroke="#1c2a33" strokeWidth="3" />
        <path d="M-7 -1a7.5 7.5 0 1 1 3 6.5M-7 -1l-3.4-4M-7 -1l4.6-2" transform="scale(-1 1)" fill="none" stroke="#1c2a33" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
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
                style={{ left: `${x.x / 9}%`, top: `${x.y / 6.4}%` }}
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
