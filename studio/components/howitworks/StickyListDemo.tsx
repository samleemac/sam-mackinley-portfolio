"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { scrollToEased } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { clamp, m, useScrollP } from "./shared";
import { DAY, dayName, height, hhmm, lightOn } from "./sun";
import s from "./lume.module.css";

/* ------------------------------------------------------------------ */
/* H4. Sticky list. A photographer's process, pinned in place. Pick a   */
/* Saturday and the four steps fill in with that day's real plan: the   */
/* sun's path is worked out for Galicia on that date, so the meeting    */
/* time, the way the places face and the gallery date are all true. As  */
/* you scroll the sun goes down, and the photo takes on its light.      */
/* ------------------------------------------------------------------ */

const PICS = ["ph-lisbon-tower", "ph-boardwalk", "ph-dunes", "ph-field"];
const WEEKS = 51;
// A fixed Saturday for the first paint; the real one arrives on mount.
const FIRST = Date.UTC(2027, 0, 2);
const START = 24;

/** The next Saturday at least two weeks off, as midnight UTC. */
function firstSaturday() {
  const n = new Date();
  const d = Date.UTC(n.getFullYear(), n.getMonth(), n.getDate() + 14);
  return d + ((6 - new Date(d).getUTCDay() + 7) % 7) * DAY;
}

const VW = 600;
const VH = 150;
const LINE = 104;

export function StickyListDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const rangeRef = useRef<HTMLInputElement>(null);
  const stop = useRef<() => void>(() => {});
  const id = useId();
  const [base, setBase] = useState(FIRST);
  const [week, setWeek] = useState(START);
  const p = useScrollP(scRef);

  useEffect(() => {
    const to = window.setTimeout(() => setBase(firstSaturday()), 0);
    return () => {
      window.clearTimeout(to);
      stop.current();
    };
  }, []);

  useEffect(() => {
    if (!playKey) return;
    const to = window.setTimeout(() => {
      stop.current();
      setWeek(START);
      const sc = scRef.current;
      if (sc) {
        sc.scrollTop = 0;
        sc.dispatchEvent(new Event("scroll"));
      }
    }, 0);
    return () => window.clearTimeout(to);
  }, [playKey]);

  const day = base + week * 7 * DAY;
  const L = useMemo(() => lightOn(day), [day]);
  const meet = Math.round((L.set - 65 * 60000) / 300000) * 300000;

  const steps = [
    { title: "A call first", text: "Twenty minutes on the phone this week: who's in the photos, what they're for and which Saturday suits you." },
    { title: "Where we'll shoot", text: `Three places to choose from, all open to the ${L.west}. That's where the sun goes down on ${dayName(day)}.` },
    { title: "The day itself", text: `We meet at ${hhmm(meet)} and walk for an hour. The light turns gold at ${hhmm(L.golden)} and the sun's gone at ${hhmm(L.set)}.` },
    { title: "Your gallery", text: `Forty photos, coloured by hand, on a private link by ${dayName(day + 14 * DAY)}. Download, print and share them.` },
  ];
  const N = steps.length;
  const active = Math.min(N - 1, Math.floor(p * N));

  // The sun: high while you plan, turning gold as you meet, then gone.
  const at = (() => {
    const marks: [number, number][] = [[0, L.noon + 3600000], [0.42, L.golden - 3600000 * 1.3], [0.56, L.golden], [0.74, L.set], [0.9, L.dusk], [1, L.dusk]];
    for (let i = 1; i < marks.length; i++) {
      if (p <= marks[i][0]) {
        const [a, x] = marks[i - 1];
        const [b, y] = marks[i];
        return x + (y - x) * ((p - a) / (b - a || 1));
      }
    }
    return L.dusk;
  })();
  const up = height(at);
  const gold = clamp(1 - Math.abs(up - 2) / 10) * clamp((14 - up) / 8);
  const night = clamp((1 - up) / 7);
  // The last step is the finished gallery, so that photo keeps its gold.
  const done = active === N - 1;

  const t0 = L.noon - DAY / 2;
  const X = (ms: number) => ((ms - t0) / DAY) * VW;
  const Y = (deg: number) => LINE - deg * (deg > 0 ? 1.38 : 0.62);
  const path = useMemo(() => {
    const from = L.noon - DAY / 2;
    return Array.from({ length: 97 }, (_, i) => {
      const ms = from + (DAY * i) / 96;
      const deg = height(ms);
      return `${i ? "L" : "M"}${((i / 96) * VW).toFixed(1)} ${(LINE - deg * (deg > 0 ? 1.38 : 0.62)).toFixed(1)}`;
    }).join(" ");
  }, [L]);

  const goTo = (i: number, ms = 700) => {
    const sc = scRef.current;
    if (!sc) return;
    stop.current();
    stop.current = scrollToEased(sc, ((sc.scrollHeight - sc.clientHeight) * (i + 0.5)) / N, ms);
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const slide = async (to: number) => {
      const from = week0.current;
      for (let i = 1; i <= 14; i++) {
        week0.current = Math.round(from + ((to - from) * i) / 14);
        setWeek(week0.current);
        await g.wait(55);
      }
    };
    const week0 = { current: START };
    await g.wait(900);
    await g.move(rangeRef.current, 800);
    await slide(3);
    await g.wait(1000);
    await slide(26);
    await g.wait(800);
    for (let i = 1; i < N; i++) {
      goTo(i, 1500);
      await g.wait(2300);
    }
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.lm)} style={{ ["--gold" as string]: gold.toFixed(3), ["--night" as string]: night.toFixed(3) }}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <div className={s.track}>
          <div className={s.stage}>
            <header className={s.bar}>
              <b>Lume</b>
              <span>Portraits in the last hour of light, Galicia</span>
              <a>Hold this date</a>
            </header>

            <div className={s.pick}>
              <label htmlFor={id}>
                Say your shoot is <b>{dayName(day)}</b>
              </label>
              <input ref={rangeRef} id={id} type="range" min={0} max={WEEKS} value={week} aria-valuetext={dayName(day)} onChange={(e) => setWeek(Number(e.target.value))} />
            </div>

            <ol className={s.list}>
              {steps.map((st, i) => (
                <li key={st.title} className={cx(i === active && s.on)} aria-current={i === active ? "step" : undefined}>
                  <button type="button" onClick={() => goTo(i)}>
                    {st.title}
                  </button>
                  <p>{st.text}</p>
                </li>
              ))}
            </ol>

            <figure className={s.photo} style={done ? { ["--gold" as string]: 0.85, ["--night" as string]: 0 } : undefined}>
              {PICS.map((pic, i) => (
                <img key={pic} src={m(pic)} alt="" className={cx(i === active && s.on)} />
              ))}
              <i className={s.warm} aria-hidden="true" />
              <i className={s.dim} aria-hidden="true" />
              <figcaption className={s.sky}>
                <svg viewBox={`0 0 ${VW} ${VH}`} role="img" aria-label={`Sun on ${dayName(day)}: golden from ${hhmm(L.golden)}, down at ${hhmm(L.set)}`}>
                  <clipPath id={`${id}g`}>
                    <rect x={X(L.golden).toFixed(1)} y="0" width={(X(L.set) - X(L.golden)).toFixed(1)} height={LINE} />
                  </clipPath>
                  <path d={path} className={s.arc} />
                  <path d={path} className={s.arcGold} clipPath={`url(#${id}g)`} />
                  <path d={`M0 ${LINE}H${VW}`} className={s.horizon} />
                  <circle cx={X(at).toFixed(1)} cy={Y(up).toFixed(1)} r="22" className={s.halo} />
                  <circle cx={X(at).toFixed(1)} cy={Y(up).toFixed(1)} r="10" className={s.sun} />
                </svg>
                <p>
                  <b>{hhmm(at)}</b>
                  <span>{up > 7 ? "Too bright for faces" : up > -0.9 ? "This is the light" : "Pack up, go for dinner"}</span>
                </p>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
