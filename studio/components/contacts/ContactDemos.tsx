"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { CityMap, minutesTo, type Mode } from "../features/CityMap";
import s from "./contacts.module.css";

/* Five contact pages. What the research agrees on: three to five fields */
/* at most, say how fast you reply, show the real ways to reach you      */
/* (phone, address, hours), and ask one thing at a time when there's a   */
/* lot to ask. Each page does that in a different voice.                 */

const m = (n: string) => `/studio/media/${n}.webp`;
type Ghosty = Parameters<typeof useGhostScript>[3] extends (g: infer G) => Promise<void> ? G : never;
const typeInto = async (g: Ghosty, set: (v: string) => void, text: string, ms = 70) => {
  for (let i = 1; i <= text.length; i++) {
    set(text.slice(0, i));
    await g.wait(ms);
  }
};

/* ------------------------------------------------------------------ */
/* C1. Chat. One question at a time, like a conversation, which people */
/* finish more often than a block of fields. Short replies come as     */
/* tappable chips; typed answers get a friendly echo; the last bubble  */
/* says exactly when they'll hear back.                                */
/* ------------------------------------------------------------------ */

const STEPS = [
  { ask: "Hola! I'm Ana from Sendero. What's your name?", key: "name", type: "text", ph: "Your first name" },
  { ask: "Nice to meet you, {name}. What are you thinking of?", key: "trip", type: "chips", chips: ["A forest walk", "Kayaking", "A private group", "Just a question"] },
  { ask: "Lovely. When roughly?", key: "when", type: "chips", chips: ["This month", "Next month", "Not sure yet"] },
  { ask: "Last thing: where should I send the details?", key: "email", type: "email", ph: "you@email.com" },
] as const;

export function ChatContactDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const inRef = useRef<HTMLInputElement>(null);
  const sendRef = useRef<HTMLButtonElement>(null);
  const chipRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const logRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [ans, setAns] = useState<Record<string, string>>({});
  const [val, setVal] = useState("");
  const [typing, setTyping] = useState(false);
  const [bad, setBad] = useState(false);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setStep(0);
      setAns({});
      setVal("");
      setTyping(false);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [step, typing, ans]);

  const answer = (v: string) => {
    const st = STEPS[step];
    if (!st) return;
    if (st.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())) {
      setBad(false);
      window.setTimeout(() => setBad(true), 0);
      return;
    }
    if (!v.trim()) return;
    setAns((a) => ({ ...a, [st.key]: v.trim() }));
    setVal("");
    setTyping(true);
    window.setTimeout(() => {
      setTyping(false);
      setStep((x) => x + 1);
    }, 700);
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1200);
    await g.move(inRef.current, 800);
    await g.click();
    await typeInto(g, setVal, "Lucía");
    await g.move(sendRef.current, 500);
    await g.click();
    await g.wait(1300);
    await g.move(chipRefs.current[1], 800);
    await g.click();
    await g.wait(1300);
    await g.move(chipRefs.current[1], 600);
    await g.click();
    await g.wait(1300);
    await g.move(inRef.current, 700);
    await g.click();
    await typeInto(g, setVal, "lucia@email.com", 50);
    await g.move(sendRef.current, 500);
    await g.click();
    await g.wait(1800);
  });

  const st = STEPS[step];
  const done = step >= STEPS.length;
  const fill = (x: string) => x.replace("{name}", ans.name ?? "");

  return (
    <div ref={frameRef} className={cx(t.frame, s.ch)}>
      <aside className={s.chSide}>
        <img src={m("trip-kayak")} alt="" />
        <div>
          <small>Sendero · contact</small>
          <h3>Let&apos;s plan your day out.</h3>
          <p>
            <i aria-hidden="true" /> Ana usually replies within an hour, 9:00 to 19:00.
          </p>
          <p className={s.chAlt}>Or call 981 000 123 · hola@sendero.es</p>
        </div>
      </aside>
      <div className={s.chMain}>
        <div ref={logRef} className={s.chLog}>
          {STEPS.slice(0, Math.min(step + 1, STEPS.length)).map((x) => (
            <div key={x.key} className={s.chPair}>
              <p className={s.them}>
                <i aria-hidden="true">A</i>
                {fill(x.ask)}
              </p>
              {ans[x.key] && <p className={s.me}>{ans[x.key]}</p>}
            </div>
          ))}
          {typing && <p className={cx(s.them, s.dots)}>• • •</p>}
          {done && (
            <p className={cx(s.them, s.chDone)}>
              <i aria-hidden="true">A</i>
              Perfect, {ans.name}. I&apos;ll email {ans.email} with dates and prices for {ans.trip?.toLowerCase()} by 13:00 today. ✓
            </p>
          )}
        </div>
        {!done && st && (
          <div className={s.chInput}>
            {st.type === "chips" ? (
              <div className={s.chChips}>
                {st.chips.map((c, i) => (
                  <button
                    key={c}
                    ref={(el) => {
                      chipRefs.current[i] = el;
                    }}
                    type="button"
                    disabled={typing}
                    onClick={() => answer(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            ) : (
              <form
                className={cx(s.chForm, bad && s.bad)}
                onSubmit={(e) => {
                  e.preventDefault();
                  answer(val);
                }}
              >
                <input ref={inRef} value={val} type={st.type === "email" ? "email" : "text"} placeholder={st.ph} aria-label={st.ph} onChange={(e) => {
                  setVal(e.target.value);
                  setBad(false);
                }} />
                <button ref={sendRef} type="submit" aria-label="Send">
                  ↑
                </button>
              </form>
            )}
            <span className={s.chProg}>
              {step + 1} of {STEPS.length}
            </span>
          </div>
        )}
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* C2. Map and hours. For places people visit, contact means "how do I */
/* get there, are you open, how do I call". The street map draws the   */
/* route, the card says open or closed in plain words, and the three   */
/* ways to reach you are big buttons, not a form.                      */
/* ------------------------------------------------------------------ */

export function MapContactDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const modeRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [mode, setMode] = useState<Mode>("walk");
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => setNow(new Date()), 0);
    return () => window.clearTimeout(id);
  }, []);
  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => setMode("walk"), 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(3500);
    await g.move(modeRefs.current[1], 900);
    await g.click();
    await g.wait(3200);
  });

  const h = now ? now.getHours() + now.getMinutes() / 60 : 12;
  const open = h >= 8 && h < 20;
  const HOURS = [
    ["Mon to Fri", "08:00 to 20:00"],
    ["Saturday", "09:00 to 20:00"],
    ["Sunday", "09:00 to 15:00"],
  ];
  return (
    <div ref={frameRef} className={cx(t.frame, s.mp)}>
      <div className={s.mpMap}>
        <CityMap pins={[{ id: "h", node: "3,1", label: "Hoja" }]} active="h" mode={mode} playKey={playKey} />
      </div>
      <aside className={s.mpCard}>
        <small>Hoja · find us</small>
        <h3>Come in for a cup.</h3>
        <p className={cx(s.mpOpen, open ? s.isOpen : s.isShut)}>
          <i aria-hidden="true" />
          {now ? (open ? `Open now, until 20:00` : "Closed now, opens 08:00") : "Opening hours"}
        </p>
        <p className={s.mpAddr}>Calle del Prado 9, Madrid</p>
        <div className={s.mpModes}>
          {(["walk", "bike", "car"] as Mode[]).map((x, i) => (
            <button
              key={x}
              ref={(el) => {
                modeRefs.current[i] = el;
              }}
              type="button"
              className={cx(mode === x && s.on)}
              onClick={() => setMode(x)}
            >
              {x === "walk" ? "Walk" : x === "bike" ? "Bike" : "Drive"} <b>{minutesTo("7,6", "3,1", x)} min</b>
            </button>
          ))}
        </div>
        <ul className={s.mpHours}>
          {HOURS.map(([d, v]) => (
            <li key={d}>
              <span>{d}</span>
              {v}
            </li>
          ))}
        </ul>
        <div className={s.mpWays}>
          <span>
            <b>Call</b>910 000 321
          </span>
          <span className={s.mpWa}>
            <b>WhatsApp</b>replies in 10 min
          </span>
          <span>
            <b>Email</b>hola@hoja.cafe
          </span>
        </div>
      </aside>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* C3. Pick a reason. Different people come to a contact page for      */
/* different things, so they choose first and get a short form made   */
/* for it, each with its own honest reply time. Fewer fields, better   */
/* answers, and the business knows what it's about before it rings.    */
/* ------------------------------------------------------------------ */

const REASONS = [
  { id: "quote", icon: "€", label: "Get a quote", time: "Quotes back within 24 hours", fields: ["What's the job?", "Your town", "Phone or email"] },
  { id: "visit", icon: "⌂", label: "Book a site visit", time: "Visits usually this week", fields: ["Your address", "Best day", "Phone"] },
  { id: "question", icon: "?", label: "Ask a question", time: "We answer the same day", fields: ["Your question", "Email"] },
  { id: "problem", icon: "!", label: "Something's wrong", time: "Problems first: we call within 2 hours", fields: ["What's happened?", "Job address", "Phone"] },
];

export function ReasonContactDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const tileRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const firstRef = useRef<HTMLInputElement>(null);
  const sendRef = useRef<HTMLButtonElement>(null);
  const [pick, setPick] = useState<number | null>(null);
  const [vals, setVals] = useState<string[]>([]);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setPick(null);
      setVals([]);
      setSent(false);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1000);
    await g.move(tileRefs.current[0], 900);
    await g.click();
    await g.wait(700);
    await g.move(firstRef.current, 700);
    await g.click();
    await typeInto(g, (v) => setVals([v, "", ""]), "New drain for the back garden", 45);
    setVals(["New drain for the back garden", "Betanzos", "612 345 678"]);
    await g.wait(500);
    await g.move(sendRef.current, 700);
    await g.click();
    await g.wait(2000);
  });

  const r = pick !== null ? REASONS[pick] : null;
  return (
    <div ref={frameRef} className={cx(t.frame, s.rs)}>
      <img className={s.rsPic} src={m("dig-mini")} alt="" />
      <div className={s.rsMain}>
        <small>Terra · contact</small>
        <h3>{r ? r.label : "What can we help with?"}</h3>
        {!r && (
          <div className={s.rsTiles}>
            {REASONS.map((x, i) => (
              <button
                key={x.id}
                ref={(el) => {
                  tileRefs.current[i] = el;
                }}
                type="button"
                style={{ ["--i" as string]: i }}
                className={cx(x.id === "problem" && s.rsWarn)}
                onClick={() => {
                  setPick(i);
                  setVals(x.fields.map(() => ""));
                }}
              >
                <i aria-hidden="true">{x.icon}</i>
                <b>{x.label}</b>
                <small>{x.time}</small>
              </button>
            ))}
          </div>
        )}
        {r && !sent && (
          <form
            className={s.rsForm}
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
          >
            <p className={s.rsTime}>⏱ {r.time}</p>
            {r.fields.map((f, i) => (
              <label key={f} style={{ ["--i" as string]: i }}>
                <span>{f}</span>
                <input ref={i === 0 ? firstRef : undefined} value={vals[i] ?? ""} onChange={(e) => setVals((v) => v.map((x, k) => (k === i ? e.target.value : x)))} />
              </label>
            ))}
            <div className={s.rsActs}>
              <button type="button" className={s.rsBack} onClick={() => setPick(null)}>
                ← Something else
              </button>
              <button ref={sendRef} type="submit">
                Send
              </button>
            </div>
          </form>
        )}
        {r && sent && (
          <div className={s.rsDone} role="status">
            <b>✓ Got it.</b>
            <p>
              {r.time}. You&apos;ll get a text from Marcos, who&apos;ll do the job himself.
            </p>
          </div>
        )}
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* C4. Book a call. For services that start with a chat, skip the form: */
/* pick a day, pick a time, add a name and number. The left side says   */
/* what the call is (15 minutes, free, no hard sell) so it feels safe   */
/* to book. The confirmation looks like a ticket you can keep.          */
/* ------------------------------------------------------------------ */

const DAYS = [
  { d: "Mon", n: 15, slots: ["09:30", "11:00", "16:30"] },
  { d: "Tue", n: 16, slots: ["10:00", "12:30"] },
  { d: "Wed", n: 17, slots: [] },
  { d: "Thu", n: 18, slots: ["09:00", "10:30", "13:00", "17:00"] },
  { d: "Fri", n: 19, slots: ["11:30"] },
];

export function CallContactDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const dayRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const slotRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const nameRef = useRef<HTMLInputElement>(null);
  const goRef = useRef<HTMLButtonElement>(null);
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setDay(0);
      setSlot(null);
      setName("");
      setBooked(false);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(900);
    await g.move(dayRefs.current[3], 900);
    await g.click();
    await g.wait(500);
    await g.move(slotRefs.current[1], 700);
    await g.click();
    await g.wait(500);
    await g.move(nameRef.current, 700);
    await g.click();
    await typeInto(g, setName, "Pablo, 612 345 678", 45);
    await g.move(goRef.current, 600);
    await g.click();
    await g.wait(2000);
  });

  const dd = DAYS[day];
  return (
    <div ref={frameRef} className={cx(t.frame, s.cc)}>
      <aside className={s.ccSide}>
        <img src={m("cafe-house-b")} alt="" />
        <div>
          <small>Lattice · interiors</small>
          <h3>A free 15-minute call.</h3>
          <ul>
            <li>Tell us about the space</li>
            <li>We&apos;ll say honestly if we can help</li>
            <li>A rough price before you commit</li>
          </ul>
          <p>No hard sell. Prefer email? studio@lattice.es</p>
        </div>
      </aside>
      <div className={s.ccMain}>
        {!booked ? (
          <>
            <p className={s.ccLab}>December 2026 · times in Madrid</p>
            <div className={s.ccDays}>
              {DAYS.map((x, i) => (
                <button
                  key={x.d}
                  ref={(el) => {
                    dayRefs.current[i] = el;
                  }}
                  type="button"
                  disabled={!x.slots.length}
                  className={cx(day === i && s.on)}
                  onClick={() => {
                    setDay(i);
                    setSlot(null);
                  }}
                >
                  <small>{x.d}</small>
                  <b>{x.n}</b>
                  <i>{x.slots.length ? `${x.slots.length} free` : "Full"}</i>
                </button>
              ))}
            </div>
            <div key={day} className={s.ccSlots}>
              {dd.slots.map((x, i) => (
                <button
                  key={x}
                  ref={(el) => {
                    slotRefs.current[i] = el;
                  }}
                  type="button"
                  className={cx(slot === x && s.on)}
                  style={{ ["--i" as string]: i }}
                  onClick={() => setSlot(x)}
                >
                  {x}
                </button>
              ))}
            </div>
            <form
              className={cx(s.ccForm, slot && s.on)}
              onSubmit={(e) => {
                e.preventDefault();
                if (slot && name.trim()) setBooked(true);
              }}
            >
              <input ref={nameRef} value={name} placeholder="Your name and phone" aria-label="Your name and phone" onChange={(e) => setName(e.target.value)} />
              <button ref={goRef} type="submit" disabled={!slot}>
                {slot ? `Book ${dd.d} ${dd.n} at ${slot}` : "Pick a time"}
              </button>
            </form>
          </>
        ) : (
          <div className={s.ccTicket} role="status">
            <small>Booked</small>
            <b>
              {dd.d} {dd.n} December
            </b>
            <strong>{slot}</strong>
            <span>15-minute call with Inés · we ring you</span>
            <i>{name}</i>
            <span className={s.ccCal}>Add to calendar</span>
          </div>
        )}
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* C5. Write a letter. The form is a sentence with gaps, written on    */
/* paper, so filling it in reads like writing to someone: "Dear Casa   */
/* Lume, I'm ___ and we'd love to stay ___." It still asks only four    */
/* things. Send it and it folds into an envelope and goes.             */
/* ------------------------------------------------------------------ */

export function LetterContactDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const sendRef = useRef<HTMLButtonElement>(null);
  const [v, setV] = useState(["", "", "", ""]);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setV(["", "", "", ""]);
      setSent(false);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  const put = (i: number) => (x: string) => setV((a) => a.map((y, k) => (k === i ? x : y)));

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const said = ["Clara", "the second week of May", "two of us", "clara@email.com"];
    await g.wait(900);
    for (let i = 0; i < 4; i++) {
      await g.move(refs.current[i], 700);
      await g.click();
      await typeInto(g, put(i), said[i], 45);
    }
    await g.move(sendRef.current, 700);
    await g.click();
    await g.wait(2400);
  });

  const blank = (i: number, ph: string, w: number, type = "text") => (
    <input
      ref={(el) => {
        refs.current[i] = el;
      }}
      type={type}
      value={v[i]}
      placeholder={ph}
      aria-label={ph}
      style={{ ["--w" as string]: `${Math.max(w, v[i].length + 1)}ch` }}
      onChange={(e) => put(i)(e.target.value)}
    />
  );

  return (
    <div ref={frameRef} className={cx(t.frame, s.lt, sent && s.sent)}>
      <img className={s.ltPic} src={m("trip-galicia")} alt="" />
      <div className={s.ltSide}>
        <small>Casa Lume · write to us</small>
        <h3>We read every letter.</h3>
        <p>Usually answered the same evening, with dates and a price.</p>
      </div>
      <form
        className={s.ltPaper}
        onSubmit={(e) => {
          e.preventDefault();
          if (v[0] && /@/.test(v[3])) setSent(true);
        }}
      >
        <p className={s.ltDate}>13 December 2026</p>
        <p>Dear Casa Lume,</p>
        <p>
          My name is {blank(0, "your name", 8)} and we&apos;d love to come and stay {blank(1, "when", 12)}. There will be {blank(2, "how many", 8)}.
        </p>
        <p>You can write back to me at {blank(3, "your email", 14, "email")}.</p>
        <p className={s.ltSign}>Warm wishes,</p>
        <p className={s.ltName}>{v[0] || "…"}</p>
        <button ref={sendRef} type="submit" className={s.ltSend}>
          Send the letter
        </button>
      </form>
      <div className={s.ltEnv} aria-hidden="true">
        <span className={s.ltFlap} />
        <span className={s.ltStamp} />
        <i>Casa Lume, Galicia</i>
      </div>
      {sent && (
        <p className={s.ltDone} role="status">
          <b>✓ Posted.</b> We&apos;ll write back to {v[3]} this evening.
        </p>
      )}
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
