"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */
import "@fontsource/young-serif/latin-400.css";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { checkSlot, dayLabel, readSentence, type Field, type Kind } from "./sentence";
import s from "./sentence.module.css";

const m = (n: string) => `/studio/media/${n}.webp`;

/* ------------------------------------------------------------------ */
/* C. Just tell us. One box: write the booking the way you'd say it.   */
/* As you type, the restaurant shows how it read you: your words with  */
/* each part marked, and the booking as it will be sent, with guesses  */
/* marked as guesses (is 9 the morning?). Problems show up beside the  */
/* field they're about, with a fix. Sending is its own step, and for a */
/* few seconds after, Undo takes it back.                              */
/* ------------------------------------------------------------------ */

const LABEL: Record<Kind, string> = { people: "People", day: "Day", time: "Time", note: "For the kitchen", contact: "We'll reply to" };
const GRACE = 6;

export function SentenceContactDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const boxRef = useRef<HTMLTextAreaElement>(null);
  const fixRef = useRef<HTMLButtonElement>(null);
  const sendRef = useRef<HTMLButtonElement>(null);
  const undoRef = useRef<HTMLButtonElement>(null);
  const [text, setText] = useState("");
  const [today, setToday] = useState<Date | null>(null);
  const [dayFix, setDayFix] = useState<Date | null>(null);
  const [timeFix, setTimeFix] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [phase, setPhase] = useState<"edit" | "grace" | "sent">("edit");
  const [left, setLeft] = useState(GRACE);

  useEffect(() => {
    const id = window.setTimeout(() => setToday(new Date()), 0);
    return () => window.clearTimeout(id);
  }, []);

  const reset = () => {
    setText("");
    setDayFix(null);
    setTimeFix(null);
    setPhone("");
    setPhase("edit");
    setLeft(GRACE);
  };

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(reset, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  // The grace window: the request waits a few seconds before it goes.
  useEffect(() => {
    if (phase !== "grace") return;
    const id = window.setInterval(() => {
      setLeft((l) => {
        if (l <= 1) {
          window.clearInterval(id);
          setPhase("sent");
          return 0;
        }
        return l - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  const fields = readSentence(text, today);
  const get = (k: Kind) => fields.find((f) => f.kind === k);
  const people = get("people");
  const day = get("day");
  const time = get("time");
  const notes = fields.filter((f) => f.kind === "note");
  const said = get("contact");
  const dayDate = dayFix ?? day?.date ?? null;
  const timeVal = timeFix ?? time?.value ?? null;
  const nPeople = people ? parseInt(people.value, 10) : null;
  const issues = checkSlot(dayDate, timeVal, nPeople);
  const issue = (k: Kind) => issues.find((i) => i.kind === k);
  const reply = said?.value || phone.trim();
  const missing = [!people && "how many", !day && "which day", !time && "what time"].filter(Boolean) as string[];
  const blocking = issues.some((i) => i.kind !== "people");
  const ready = !missing.length && !blocking && reply.length >= 6;

  const applyFix = (k: Kind) => {
    const i = issue(k);
    if (!i?.fix) return;
    if (k === "day" && dayDate) {
      const d = new Date(dayDate);
      d.setDate(d.getDate() + 1);
      setDayFix(d);
    }
    if (k === "time") setTimeFix(i.fix);
  };

  // The person's own words, with each part we read marked in its colour.
  const marked = () => {
    const spans = [...fields].sort((a, b) => a.from[0] - b.from[0]);
    const out: React.ReactNode[] = [];
    let at = 0;
    for (const f of spans) {
      if (f.from[0] < at) continue;
      out.push(text.slice(at, f.from[0]));
      out.push(
        <mark key={f.kind + f.from[0]} className={s[`k_${f.kind}`]}>
          {text.slice(f.from[0], f.from[1])}
        </mark>,
      );
      at = f.from[1];
    }
    out.push(text.slice(at));
    return out;
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(800);
    await g.move(boxRef.current, 800);
    await g.click();
    const w = "Table for 4 on Monday at 9, one of us is vegetarian. 612 400 118";
    for (let i = 1; i <= w.length; i++) {
      setText(w.slice(0, i));
      await g.wait(w[i - 1] === " " ? 70 : 45);
    }
    await g.wait(1500);
    await g.move(fixRef.current, 800);
    await g.click();
    await g.wait(1200);
    await g.move(sendRef.current, 800);
    await g.click();
    await g.wait(2200);
    await g.move(undoRef.current, 700);
    await g.wait(900);
  });

  const chip = (k: Kind, f: Field | undefined, value: string | null, extra?: React.ReactNode) => {
    const i = issue(k);
    const fixed = (k === "day" && dayFix) || (k === "time" && timeFix);
    return (
      <div className={cx(s.chip, s[`k_${k}`], !value && s.empty, i && s.bad)}>
        <small>{LABEL[k]}</small>
        <b>{value ?? "Not said yet"}</b>
        {value && !i && (
          <em>
            {fixed ? "changed by you" : f?.guessed ? `a guess: ${f.guessed}` : "as you said"}
            {f?.alt && !fixed && (
              <button type="button" onClick={() => setTimeFix(timeFix ? null : f.alt!)}>
                {timeFix ? "undo" : `make it ${f.alt}`}
              </button>
            )}
          </em>
        )}
        {i && (
          <em className={s.why}>
            {i.msg}
            {i.fix && (
              <button ref={k === "day" ? fixRef : undefined} type="button" onClick={() => applyFix(k)}>
                {k === "day" ? "Make it Tuesday" : `Make it ${i.fix}`}
              </button>
            )}
          </em>
        )}
        {extra}
      </div>
    );
  };

  return (
    <div ref={frameRef} className={cx(t.frame, s.sc)}>
      <aside className={s.side}>
        <img src={m("cafe-house-a")} alt="" />
        <div>
          <b>Casa Brétema</b>
          <p>Lunch 13:00 to 15:30 · Dinner 20:00 to 23:00</p>
          <p>Closed Mondays · Rúa do Franco 22</p>
        </div>
      </aside>

      <section className={s.main}>
        <small className={s.kick}>Book a table</small>
        <h3>Just tell us, the way you&apos;d say it.</h3>
        <textarea
          ref={boxRef}
          className={s.box}
          value={text}
          maxLength={240}
          rows={2}
          disabled={phase !== "edit"}
          placeholder="Table for 4 on Friday at 9, one of us is vegetarian…"
          aria-label="Your booking, in your words"
          onChange={(e) => {
            setText(e.target.value);
            setDayFix(null);
            setTimeFix(null);
          }}
        />
        <p className={s.read} aria-hidden={!text}>
          {text ? (
            <>
              <span>How we read it:</span> {marked()}
            </>
          ) : (
            <span>Write it any way you like. We&apos;ll show you how we read it before anything is sent.</span>
          )}
        </p>

        <div className={s.chips}>
          {chip("people", people, people?.value ?? null)}
          {chip("day", day, dayDate ? dayLabel(dayDate) : (day?.value ?? null))}
          {chip("time", time, timeVal)}
          {chip(
            "contact",
            said,
            said?.value ?? null,
            !said && (
              <input
                className={s.phone}
                value={phone}
                maxLength={30}
                placeholder="Phone or email"
                aria-label="Phone or email"
                onChange={(e) => setPhone(e.target.value)}
              />
            ),
          )}
          <div className={cx(s.chip, s.k_note, s.wide, !notes.length && s.empty)}>
            <small>{LABEL.note}</small>
            <b>{notes.length ? notes.map((n) => n.value).join(" · ") : "Nothing yet. Allergies, a high chair, a birthday?"}</b>
          </div>
          {nPeople && nPeople > 10 && <p className={s.info}>{issue("people")?.msg}</p>}
        </div>

        <div className={s.foot}>
          {phase === "edit" && (
            <>
              <button ref={sendRef} type="button" className={s.send} disabled={!ready} onClick={() => setPhase("grace")}>
                {ready ? `Send request · ${dayDate ? dayLabel(dayDate) : ""}, ${timeVal}, ${people?.value}` : "Send request"}
              </button>
              <span className={s.need}>
                {missing.length ? `Still need: ${missing.join(", ")}.` : blocking ? "Fix the part in red first." : reply.length < 6 ? "Add a phone or email so we can confirm." : "Nothing is sent until you press it."}
              </span>
            </>
          )}
          {phase === "grace" && (
            <div className={s.grace} role="status">
              <i style={{ ["--left" as string]: left / GRACE }} aria-hidden="true" />
              Sending in {left}…
              <button
                ref={undoRef}
                type="button"
                onClick={() => {
                  setPhase("edit");
                  setLeft(GRACE);
                }}
              >
                Undo
              </button>
            </div>
          )}
          {phase === "sent" && (
            <div className={cx(s.grace, s.sent)} role="status">
              ✓ Sent. We&apos;ll confirm on {reply} within the hour.
              <button type="button" onClick={reset}>
                New booking
              </button>
            </div>
          )}
        </div>
      </section>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
