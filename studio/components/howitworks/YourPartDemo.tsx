"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { scrollToEased } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { clamp, easeOut, useScrollP } from "./shared";
import s from "./yourpart.module.css";

/* ------------------------------------------------------------------ */
/* H7. Your part. "How it works" sections list what the business does.  */
/* What people really want to know is how much of it lands on them. So  */
/* six weeks go by in one scroll, a kitchen gets built, and two clocks  */
/* run: ours races, yours barely moves. At the end our weeks fold away  */
/* and only your minutes are left.                                      */
/* ------------------------------------------------------------------ */

/** Each time they need you: when (0 to 1 of the job), how long, and why. */
const YOU = [
  { at: 0.02, mins: 20, day: "Monday, week 1", title: "A video call", text: "Walk us round with your phone. Tell us what drives you mad about it." },
  { at: 0.19, mins: 25, day: "Monday, week 2", title: "Choose the doors", text: "We bring twelve. You'll know in five minutes; the other twenty are for the handles." },
  { at: 0.52, mins: 10, day: "Wednesday, week 4", title: "Say where the sockets go", text: "Stand where you'd make the coffee. That's where one goes." },
  { at: 0.95, mins: 30, day: "Friday, week 6", title: "Cook something", text: "We stay while you try everything. Then you get the keys back." },
];
const TOTAL = YOU.reduce((a, y) => a + y.mins, 0);
const HOURS = 214;
const DAYS = 30;
/** Where in the scroll the building stops and the folding away begins. */
const BUILD = 0.8;
const hm = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`);

/** A piece of the kitchen: goes in between a and b, and out again after c. */
function Piece({ p, a, b, from = [0, -40], c = 9, children }: { p: number; a: number; b: number; from?: [number, number]; c?: number; children: ReactNode }) {
  const k = easeOut((p - a) / (b - a));
  const off = clamp((p - c) / 0.05);
  if (k <= 0 || off >= 1) return null;
  return (
    <g opacity={(clamp(k * 2.5) * (1 - off)).toFixed(3)} transform={`translate(${(from[0] * (1 - k)).toFixed(1)} ${(from[1] * (1 - k) + off * 70).toFixed(1)})`}>
      {children}
    </g>
  );
}

function Kitchen({ p }: { p: number }) {
  const green = "#2f5d50";
  return (
    <svg viewBox="0 0 900 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect width="900" height="600" fill="#cbbfae" />
      <rect y="505" width="900" height="95" fill="#8d7a66" />
      {/* The one they've got: tired, brown, and coming out. */}
      <Piece p={p} a={-1} b={-0.9} c={0.1}>
        <rect x="530" y="110" width="250" height="120" fill="#8a6238" />
        <path d="M655 110V230M542 122H644V218H542ZM666 122H768V218H666Z" stroke="#6b4a28" strokeWidth="4" fill="none" />
      </Piece>
      <Piece p={p} a={-1} b={-0.9} c={0.13}>
        <rect x="90" y="345" width="720" height="16" fill="#b9a98f" />
        <rect x="100" y="361" width="700" height="140" fill="#8a6238" />
        <path d="M112 373H262V490H112ZM276 373H426V490H276ZM600 373H700V490H600ZM712 373H790V490H712Z" stroke="#6b4a28" strokeWidth="4" fill="none" />
        <rect x="440" y="366" width="146" height="134" fill="#e4dfd3" />
        <rect x="456" y="396" width="114" height="80" fill="#5c564c" />
        <circle cx="462" cy="381" r="6" fill="#5c564c" />
        <circle cx="484" cy="381" r="6" fill="#5c564c" />
      </Piece>
      {/* Bare wall, chased out for pipes and wires. */}
      <Piece p={p} a={0.14} b={0.2} from={[0, 0]}>
        <rect y="0" width="900" height="505" fill="#d8b59b" />
        <path d={Array.from({ length: 13 }, (_, r) => `M0 ${r * 40}H900 ${Array.from({ length: 12 }, (_, i) => `M${i * 80 + (r % 2) * 40} ${r * 40}v40`).join("")}`).join("")} stroke="#c49a7e" strokeWidth="3" fill="none" />
      </Piece>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M900 480H690V400M900 494H660V420" stroke="#c96f3b" strokeWidth="9" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - clamp((p - 0.22) / 0.1)} opacity={p > 0.22 ? 1 : 0} />
        <path d="M0 60H470V300M470 60H760V300M230 60V300" stroke="#3b63c9" strokeWidth="5" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - clamp((p - 0.27) / 0.12)} opacity={p > 0.27 ? 1 : 0} />
      </g>
      {/* Plaster rolls across, then the floor. */}
      <rect width={900 * clamp((p - 0.4) / 0.09)} height="505" fill="#f0e9dc" />
      {p > 0.4 && p < 0.49 && <rect x={900 * clamp((p - 0.4) / 0.09) - 7} y="0" width="14" height="505" fill="#d9cdb8" />}
      <Piece p={p} a={0.45} b={0.51} from={[-200, 0]}>
        <rect y="505" width="900" height="95" fill="#c99a63" />
        <path d="M0 535H900M0 568H900M180 505V535M520 505V535M760 505V535M80 535V568M400 535V568M660 535V568M260 568V600M590 568V600" stroke="#a97c49" strokeWidth="3" />
      </Piece>
      <Piece p={p} a={0.5} b={0.55} from={[0, 0]}>
        {[230, 520, 760].map((x) => (
          <g key={x}>
            <rect x={x - 15} y="286" width="30" height="24" rx="4" fill="#fff" stroke="#c9bfae" strokeWidth="2" />
            <path d={`M${x - 5} 295v6M${x + 5} 295v6`} stroke="#8d8577" strokeWidth="2.5" />
          </g>
        ))}
      </Piece>
      {/* The new one, a unit at a time. */}
      <Piece p={p} a={0.55} b={0.65} from={[260, 0]}>
        <rect x="100" y="480" width="698" height="25" fill="#1c332d" />
      </Piece>
      {[100, 240, 380, 520, 660].map((x, i) => (
        <Piece key={x} p={p} a={0.55 + i * 0.022} b={0.61 + i * 0.022} from={[260, 0]}>
          <rect x={x} y="372" width="138" height="122" fill={i === 2 ? "#1f2a28" : green} />
          {i === 2 ? (
            <>
              <rect x={x + 12} y="404" width="114" height="78" rx="6" fill="#0f1514" stroke="#56625f" strokeWidth="3" />
              <path d={`M${x + 22} 395H${x + 116}`} stroke="#cfd6d3" strokeWidth="5" strokeLinecap="round" />
              <circle cx={x + 69} cy="452" r="26" fill="#ff9b3d" opacity={clamp((p - 0.9) / 0.05) * 0.5} />
            </>
          ) : i === 1 ? (
            <>
              <path d={`M${x + 4} 410H${x + 134}M${x + 4} 451H${x + 134}`} stroke="#234940" strokeWidth="3" />
              {[390, 430, 472].map((y) => (
                <path key={y} d={`M${x + 52} ${y}h34`} stroke="#d9b36a" strokeWidth="6" strokeLinecap="round" />
              ))}
            </>
          ) : (
            <>
              <rect x={x + 9} y="381" width="120" height="104" fill="none" stroke="#234940" strokeWidth="3" />
              <path d={`M${x + 112} 396v26`} stroke="#d9b36a" strokeWidth="6" strokeLinecap="round" />
            </>
          )}
        </Piece>
      ))}
      <Piece p={p} a={0.7} b={0.76} from={[0, -120]}>
        <rect x="90" y="354" width="720" height="19" rx="2" fill="#f7f4ec" />
        <rect x="90" y="369" width="720" height="5" fill="#d3ccbc" />
      </Piece>
      {/* Tiles go on one by one, left to right. */}
      {Array.from({ length: 72 }, (_, i) => {
        const col = Math.floor(i / 4);
        const row = i % 4;
        const k = clamp((p - 0.76 - (col * 4 + row) * 0.0012) / 0.012);
        return k > 0 ? <rect key={i} x={91 + col * 40} y={322 - row * 30} width="37" height="27" rx="2" fill={["#e9efe9", "#dfe8e2", "#f0f3ec"][(col + row * 2) % 3]} stroke="#c8d3cb" strokeWidth="1" opacity={k} /> : null;
      })}
      <Piece p={p} a={0.76} b={0.77} from={[0, 0]}>
        {[230, 520, 760].map((x) => (
          <g key={x} opacity={clamp((p - 0.85) / 0.02)}>
            <rect x={x - 15} y="286" width="30" height="24" rx="4" fill="#fff" stroke="#b9c4bc" strokeWidth="2" />
            <path d={`M${x - 5} 295v6M${x + 5} 295v6`} stroke="#8d8577" strokeWidth="2.5" />
          </g>
        ))}
      </Piece>
      <Piece p={p} a={0.83} b={0.88} from={[0, -60]}>
        <rect x="100" y="206" width="280" height="12" fill="#c99a63" />
        <path d="M128 192v16M352 192v16" stroke="#d9b36a" strokeWidth="6" transform="translate(0 24)" />
        <path d="M600 354V312C600 292 640 292 640 312" fill="none" stroke="#c49a4e" strokeWidth="9" strokeLinecap="round" />
        <rect x="585" y="348" width="30" height="8" rx="3" fill="#c49a4e" />
      </Piece>
      {[560, 700].map((x, i) => (
        <Piece key={x} p={p} a={0.86 + i * 0.015} b={0.9 + i * 0.015} from={[0, -140]}>
          <path d={`M${x} -20V96`} stroke="#2a2f2d" strokeWidth="3" />
          <path d={`M${x - 36} 134C${x - 34} 104 ${x - 12} 96 ${x} 96C${x + 12} 96 ${x + 34} 104 ${x + 36} 134Z`} fill="#d9b36a" />
          <path d={`M${x - 34} 136L${x - 120} 354H${x + 120}L${x + 34} 136Z`} fill="#ffe3a0" opacity={0.34 * clamp((p - 0.92) / 0.04)} />
          <ellipse cx={x} cy="135" rx="20" ry="5" fill="#fff2c9" opacity={clamp((p - 0.92) / 0.04)} />
        </Piece>
      ))}
      {/* Moved back in. */}
      <Piece p={p} a={0.93} b={0.97} from={[0, -30]}>
        <g transform="translate(0 30)">
        <path d="M130 176v-34h26v34zM166 176v-46h22v46z" fill="#e07a4f" />
        <path d="M200 176c-6-14-6-22 0-30h26c6 8 6 16 0 30z" fill="#f7f4ec" />
        <path d="M213 146c-20-10-26-30-20-44 10 6 18 16 20 28 0-20 8-34 22-42 4 20-4 42-22 58z" fill="#4c8a5b" />
        <rect x="262" y="136" width="12" height="40" fill="#35558f" />
        <rect x="276" y="130" width="14" height="46" fill="#e2b33c" />
        <rect x="292" y="140" width="11" height="36" fill="#b3432f" />
        </g>
        <path d="M424 354c-4-26 4-36 26-36s30 10 26 36z" fill="#d1422f" />
        <path d="M430 318c4-22 36-22 40 0" fill="none" stroke="#2a2f2d" strokeWidth="6" />
        <path d="M476 338l20-12" stroke="#d1422f" strokeWidth="8" strokeLinecap="round" />
        <path d="M128 354c0-16 10-22 32-22s32 6 32 22z" fill="#f2ead6" stroke="#cfc4a9" strokeWidth="2" />
        <circle cx="147" cy="330" r="11" fill="#f09a2e" />
        <circle cx="170" cy="328" r="12" fill="#f5b13c" />
      </Piece>
    </svg>
  );
}

export function YourPartDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const stop = useRef<() => void>(() => {});
  const [booked, setBooked] = useState(false);
  const scroll = useScrollP(scRef);
  const p = clamp(scroll / BUILD);
  const fold = easeOut((scroll - BUILD - 0.02) / 0.13);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      stop.current();
      setBooked(false);
      const sc = scRef.current;
      if (sc) {
        sc.scrollTop = 0;
        sc.dispatchEvent(new Event("scroll"));
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);
  useEffect(() => () => stop.current(), []);

  // Each visit has a stretch of scroll of its own, so its card can be read.
  const WIDE = 0.07;
  const seen = YOU.filter((y) => p >= y.at);
  const mins = YOU.reduce((a, y) => a + Math.round(y.mins * clamp((p - y.at) / 0.03)), 0);
  const cur = seen.length ? seen[seen.length - 1] : null;
  const active = cur && p < cur.at + WIDE ? cur : null;
  const day = Math.min(DAYS - 1, Math.floor(p * DAYS));
  const done = fold > 0.02;

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scRef.current;
    if (!sc) return;
    const to = async (v: number, ms: number) => {
      stop.current = scrollToEased(sc, (sc.scrollHeight - sc.clientHeight) * v, ms);
      await g.wait(ms + 60);
    };
    await g.wait(700);
    await g.move([0.86, 0.7], 500);
    await to(0.035 * BUILD, 500);
    await g.wait(1700);
    await to(0.21 * BUILD, 1900);
    await g.wait(1500);
    await to(0.54 * BUILD, 3200);
    await g.wait(1300);
    await to(0.98 * BUILD, 3800);
    await g.wait(1500);
    await to(1, 1500);
    await g.wait(1200);
    await g.move(frameRef.current?.querySelector("[data-call]") ?? null, 900);
    await g.click();
    await g.wait(1400);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.yp)}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <div className={s.track}>
          <div className={s.stage}>
            <div className={s.pic}>
              <Kitchen p={p} />
              <div className={cx(s.card, active && s.on)} aria-hidden={!active}>
                <small>{cur?.day}</small>
                <b>
                  {cur?.title}, {cur?.mins}&nbsp;min
                </b>
                <p>{cur?.text}</p>
              </div>
            </div>

            <div className={s.words}>
              <p className={s.brand}>Talla, fitted kitchens</p>
              <h3>{done ? "That's all we need from you." : "A new kitchen in six weeks. Here's your part."}</h3>
              <dl className={s.clocks}>
                <div>
                  <dt>You</dt>
                  <dd className={s.you}>{hm(mins)}</dd>
                </div>
                <div style={{ opacity: 1 - fold * 0.4 }}>
                  <dt>Us</dt>
                  <dd>{Math.round(HOURS * p)} h</dd>
                </div>
              </dl>
              <div className={cx(s.end, done && s.show)} inert={!done}>
                <button type="button" data-call onClick={() => setBooked(true)}>
                  {booked ? "✓ Booked. That's the first 20 minutes" : "Start with the 20-minute call"}
                </button>
              </div>
            </div>

            {/* Thirty working days. Ours fold flat; yours stay the size they are. */}
            <div className={s.weeks} style={{ ["--fold" as string]: fold.toFixed(3) }} role="img" aria-label={`Thirty working days. You're needed four times, ${hm(TOTAL)} in all.`}>
              {Array.from({ length: DAYS }, (_, d) => {
                const y = YOU.find((v) => Math.floor(v.at * DAYS) === d);
                return (
                  <i key={d} className={cx(y ? s.mine : s.ours, d <= day && scroll > 0 && s.past, !y && d % 5 === 4 && s.last)}>
                    {y && (
                      <span>
                        <b>{y.mins} min</b>
                        {y.title}
                      </span>
                    )}
                  </i>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
