"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import s from "./letter.module.css";

/* ------------------------------------------------------------------ */
/* C5. Write a letter. The form is a letter with gaps. Send it and the  */
/* same sheet, your words on it, folds in thirds: bottom up, top down,  */
/* each panel a real surface that shows its back as it turns. It drops  */
/* into the envelope, the flap shuts, and it turns over to show who     */
/* it's from and today's postmark. Leave a gap and the letter says so.  */
/* ------------------------------------------------------------------ */

const GAPS = [
  { label: "Your name", ph: "your name", w: 9, type: "text", say: "Add your name, so we know who to write to." },
  { label: "When you'd like to come", ph: "when", w: 12, type: "text", say: "Roughly when? “In May” is plenty." },
  { label: "How many of you", ph: "how many", w: 9, type: "text", say: "How many of you are coming?" },
  { label: "Your email", ph: "your email", w: 15, type: "email", say: "Check the email, so our reply reaches you." },
];
const valid = (i: number, x: string) => (i === 3 ? /^\S+@\S+\.\S+$/.test(x.trim()) : x.trim().length > 0);

function Letter({ date, gap, name }: { date: string; gap: (i: number) => ReactNode; name: string }) {
  return (
    <>
      <p className={s.date}>{date}</p>
      <p>Dear Casa Lume,</p>
      <p>
        My name is {gap(0)} and we&apos;d love to come and stay {gap(1)}. There will be {gap(2)}.
      </p>
      <p>You can write back to me at {gap(3)}.</p>
      <p className={s.sign}>Warm wishes,</p>
      <p className={s.name}>{name || "\u00a0"}</p>
    </>
  );
}

export function LetterContactDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const sendRef = useRef<HTMLButtonElement>(null);
  const againRef = useRef<HTMLButtonElement>(null);
  const [v, setV] = useState(["", "", "", ""]);
  const [bad, setBad] = useState(-1);
  const [sent, setSent] = useState(false);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => setNow(new Date()), 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setV(["", "", "", ""]);
      setBad(-1);
      setSent(false);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  // Once it's posted, keyboard and screen reader users land on what's next.
  useEffect(() => {
    if (!sent || playKey) return;
    againRef.current?.focus({ preventScroll: true });
  }, [sent, playKey]);

  const put = (i: number, x: string) => {
    setV((a) => a.map((y, k) => (k === i ? x : y)));
    setBad((b) => (b === i ? -1 : b));
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const said = ["Clara", "the second week of May", "two of us", "clara@email.com"];
    await g.wait(900);
    for (let i = 0; i < 4; i++) {
      await g.move(refs.current[i], 650);
      await g.click();
      for (let k = 1; k <= said[i].length; k++) {
        put(i, said[i].slice(0, k));
        await g.wait(45);
      }
    }
    await g.move(sendRef.current, 700);
    await g.click();
    await g.wait(5200);
  });

  const date = now ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(now) : "\u00a0";
  const mark = now ? new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "2-digit", year: "2-digit" }).format(now).replace(/\//g, " · ") : "";
  const width = (i: number) => ({ ["--w" as string]: `${Math.max(GAPS[i].w, v[i].length + 1)}ch` });

  const input = (i: number) => (
    <input
      ref={(el) => {
        refs.current[i] = el;
      }}
      type={GAPS[i].type}
      value={v[i]}
      placeholder={GAPS[i].ph}
      aria-label={GAPS[i].label}
      aria-invalid={bad === i}
      aria-describedby={bad === i ? "letter-say" : undefined}
      autoComplete={i === 0 ? "given-name" : i === 3 ? "email" : "off"}
      className={s.gap}
      style={width(i)}
      onChange={(e) => put(i, e.target.value)}
    />
  );
  const inked = (i: number) => (
    <span className={s.gap} style={width(i)}>
      {v[i]}
    </span>
  );
  const sheet = <Letter date={date} gap={inked} name={v[0]} />;

  return (
    <div ref={frameRef} className={cx(t.frame, s.lt, sent && s.sent)}>
      <img className={s.pic} src="/studio/media/trip-galicia.webp" alt="" />
      <div className={s.side}>
        <h3>We read every letter.</h3>
        <p>Casa Lume, Galicia. Usually answered the same evening, with dates and a price.</p>
      </div>

      <div className={s.desk}>
        {!sent && (
          <form
            className={s.paper}
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              const miss = v.findIndex((x, i) => !valid(i, x));
              setBad(miss);
              if (miss >= 0) refs.current[miss]?.focus({ preventScroll: true });
              else setSent(true);
            }}
          >
            <Letter date={date} gap={input} name={v[0]} />
            <div className={s.send}>
              <p id="letter-say" role="alert">
                {bad >= 0 ? GAPS[bad].say : ""}
              </p>
              <button ref={sendRef} type="submit">
                Fold it and send
              </button>
            </div>
          </form>
        )}

        {sent && (
          <div className={s.post} aria-hidden="true">
            <div className={s.env}>
              <div className={s.inside} />
              <div className={s.flap}>
                <i />
                <i />
              </div>
              <div className={s.letter}>
                <div className={cx(s.panel, s.mid)}>
                  <div className={s.face}>
                    <div>{sheet}</div>
                  </div>
                </div>
                <div className={cx(s.panel, s.low)}>
                  <div className={s.face}>
                    <div>{sheet}</div>
                  </div>
                  <div className={s.back} />
                </div>
                <div className={cx(s.panel, s.top)}>
                  <div className={s.face}>
                    <div>{sheet}</div>
                  </div>
                  <div className={s.back} />
                </div>
              </div>
              <div className={s.pocket} />
              <div className={s.front}>
                <p className={s.from}>
                  From {v[0].trim()}
                  <br />
                  {v[3].trim()}
                </p>
                <p className={s.to}>
                  Casa Lume
                  <br />
                  Galicia
                </p>
                <span className={s.stamp}>
                  <svg viewBox="0 0 60 72">
                    <rect width="60" height="72" fill="#f3b23c" />
                    <circle cx="42" cy="20" r="8" fill="#fff3d6" />
                    <path d="M0 52 L16 34 L28 46 L40 32 L60 50 V72 H0Z" fill="#1e5a4c" />
                    <path d="M20 60 V48 L29 41 L38 48 V60Z" fill="#fff3d6" />
                  </svg>
                </span>
                <svg className={s.mark} viewBox="0 0 220 110">
                  <g fill="none" stroke="currentColor" strokeWidth="3.4">
                    <circle cx="55" cy="55" r="46" />
                    <circle cx="55" cy="55" r="30" />
                    {[28, 46, 64, 82].map((y) => (
                      <path key={y} d={`M104 ${y} q14 -9 28 0 t28 0 t28 0 t28 0`} />
                    ))}
                  </g>
                  <text x="55" y="59.5" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="currentColor">
                    {mark}
                  </text>
                </svg>
              </div>
            </div>
          </div>
        )}
        {sent && (
          <div className={s.done} role="status">
            <p>
              <b>Posted.</b> We&apos;ll write back to {v[3].trim()} this evening.
            </p>
            <button
              ref={againRef}
              type="button"
              onClick={() => {
                setSent(false);
                setV(["", "", "", ""]);
              }}
            >
              Write another
            </button>
          </div>
        )}
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
