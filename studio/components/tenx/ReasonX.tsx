"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import s from "./reason.module.css";

/* Pick a reason, rebuilt. You choose why you're in touch and the tile     */
/* opens into a form made for exactly that: a quote asks what and how big   */
/* (with photos), a visit offers real free days, a question tries to answer */
/* itself as you type, and a problem goes straight to a phone call. The     */
/* photo beside it changes with your reason and says who will reply and how */
/* fast today. Sending shows what happens next, with real times.            */

type R = "quote" | "visit" | "question" | "problem";
const REASONS: { id: R; label: string; time: string; hours: number; img: string; line: string }[] = [
  { id: "quote", label: "Get a price", time: "Back within 24 h", hours: 24, img: "dig-trench", line: "Prices come from Marcos, who's done this for 15 years." },
  { id: "visit", label: "Book a site visit", time: "Free, this week", hours: 4, img: "dig-mini", line: "He'll measure up, look at access and fix the price on the day." },
  { id: "question", label: "Ask something", time: "Same day", hours: 6, img: "ph-field", line: "Most questions are answered before you finish typing." },
  { id: "problem", label: "Something's wrong", time: "Call within 2 h", hours: 2, img: "dig-mini", line: "Problems jump the queue. A real person rings you back." },
];
const JOBS = ["Patio dig-out", "Drainage trench", "Driveway", "Something else"];
const FAQ: [RegExp, string, string][] = [
  [/soil|skip|waste|rubbish/i, "Do you take the soil away?", "Yes. Skips and tipping are in every price, and we leave it swept."],
  [/insur|damage/i, "Are you insured?", "Fully: €2 million public liability, and we photograph the site before we start."],
  [/how long|days|time/i, "How long does a job take?", "Most gardens take 1 to 3 days. You'll get exact days with your price."],
  [/pay|deposit|card/i, "How do I pay?", "Nothing up front. Pay by card or transfer when the job's done."],
  [/weekend|saturday|sunday/i, "Do you work weekends?", "Saturdays, yes, for a little extra. Never Sundays."],
];
const DAYS = [
  { d: "Mon", n: 12, free: false },
  { d: "Tue", n: 13, free: true },
  { d: "Wed", n: 14, free: true },
  { d: "Thu", n: 15, free: false },
  { d: "Fri", n: 16, free: true },
];

const img = (id: string) => `/studio/media/${id}.webp`;
const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

function Icon({ id }: { id: R }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      {id === "quote" && <path d="M20 9a8 8 0 1 0 0 14M7 14h11M7 18h11" />}
      {id === "visit" && <path d="M5 15 16 6l11 9M8 13v13h16V13M14 26v-7h4v7" />}
      {id === "question" && <path d="M6 7h20v14H15l-6 5v-5H6zM13 12a3 3 0 1 1 3 3v1M16 19v.5" />}
      {id === "problem" && <path d="M16 5 3 27h26zM16 13v7M16 23.5v.5" />}
    </svg>
  );
}

export function ReasonXDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const tileRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const jobRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const sizeRef = useRef<HTMLInputElement>(null);
  const photoRef = useRef<HTMLButtonElement>(null);
  const townRef = useRef<HTMLInputElement>(null);
  const contactRef = useRef<HTMLInputElement>(null);
  const sendRef = useRef<HTMLButtonElement>(null);
  const [r, setR] = useState<R | null>(null);
  const [hoverR, setHoverR] = useState<R | null>(null);
  const [job, setJob] = useState<string | null>(null);
  const [size, setSize] = useState(20);
  const [photos, setPhotos] = useState(0);
  const [town, setTown] = useState("");
  const [contact, setContact] = useState("");
  const [day, setDay] = useState<number | null>(null);
  const [ampm, setAmpm] = useState<"Morning" | "Afternoon">("Morning");
  const [q, setQ] = useState("");
  const [helped, setHelped] = useState(false);
  const [sent, setSent] = useState<Date | null>(null);

  const reset = () => {
    setR(null);
    setJob(null);
    setSize(20);
    setPhotos(0);
    setTown("");
    setContact("");
    setDay(null);
    setQ("");
    setHelped(false);
    setSent(null);
  };

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(reset, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  const info = REASONS.find((x) => x.id === (r ?? hoverR)) ?? REASONS[0];
  const faq = q.length > 2 ? FAQ.find(([re]) => re.test(q)) : undefined;

  // What each form still needs, so the button can say so.
  const need =
    r === "quote"
      ? [!job && "the job", !town.trim() && "your town", !/\S+@\S+|\d{6,}/.test(contact) && "a phone or email"].filter(Boolean)
      : r === "visit"
        ? [day === null && "a day", !town.trim() && "your address", !/\d{6,}/.test(contact) && "a phone number"].filter(Boolean)
        : r === "question"
          ? [q.trim().length < 6 && "your question", !/\S+@\S+/.test(contact) && "your email"].filter(Boolean)
          : [q.trim().length < 6 && "what's happened", !/\d{6,}/.test(contact) && "a phone number"].filter(Boolean);
  const steps = r === "quote" ? 4 : 3;
  const filled = r === "quote" ? [job, photos || null, town.trim(), /\S+@\S+|\d{6,}/.test(contact)].filter(Boolean).length : steps - need.length;

  const send = () => {
    if (need.length) return;
    setSent(new Date());
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1200);
    await g.move(tileRefs.current[3], 700);
    await g.wait(700);
    await g.move(tileRefs.current[0], 700);
    await g.click();
    await g.wait(900);
    await g.move(jobRefs.current[1], 700);
    await g.click();
    await g.wait(400);
    await g.move(sizeRef.current, 600);
    for (const v of [26, 32, 36]) {
      setSize(v);
      await g.wait(120);
    }
    await g.move(photoRef.current, 600);
    await g.click();
    await g.wait(900);
    await g.move(townRef.current, 600);
    await g.click();
    for (const ch of "Betanzos") {
      setTown((x) => x + ch);
      await g.wait(60);
    }
    await g.move(contactRef.current, 500);
    await g.click();
    for (const ch of "ana@mail.es") {
      setContact((x) => x + ch);
      await g.wait(50);
    }
    await g.move(sendRef.current, 600);
    await g.click();
    await g.wait(2500);
  });

  const reply = sent ? new Date(sent.getTime() + info.hours * 3600 * 1000) : null;
  return (
    <div ref={frameRef} className={cx(t.frame, s.rx, r === "problem" && s.urgent)}>
      <aside className={s.side}>
        {REASONS.map((x) => (
          <img key={x.id} src={img(x.img)} alt="" className={cx(x.id === info.id && s.on)} />
        ))}
        <span className={s.shade} aria-hidden="true" />
        <div className={s.who}>
          <span className={s.live}>
            <i aria-hidden="true" /> Answering today · average reply 38 min
          </span>
          <p key={info.id} className={s.line}>
            {info.line}
          </p>
          <span className={s.person}>
            <b aria-hidden="true">M</b>
            <span>
              <strong>Marcos Varela</strong>
              <small>Owner · Terra Groundworks</small>
            </span>
          </span>
        </div>
      </aside>

      <section className={s.main}>
        {!r && (
          <div className={s.pick}>
            <small className={s.kick}>Terra · contact</small>
            <h3>What can we help with?</h3>
            <div className={s.tiles}>
              {REASONS.map((x, k) => (
                <button
                  key={x.id}
                  ref={(el) => {
                    tileRefs.current[k] = el;
                  }}
                  type="button"
                  className={cx(s.tile, s[`t_${x.id}`])}
                  style={{ ["--k" as string]: k }}
                  onPointerEnter={() => setHoverR(x.id)}
                  onPointerLeave={() => setHoverR(null)}
                  onFocus={() => setHoverR(x.id)}
                  onClick={() => setR(x.id)}
                >
                  <Icon id={x.id} />
                  <b>{x.label}</b>
                  <small>{x.time}</small>
                  <i aria-hidden="true">→</i>
                </button>
              ))}
            </div>
            <p className={s.alt}>
              Rather talk? <b>981 000 123</b> · <b>hola@terra.gal</b>
            </p>
          </div>
        )}

        {r && !sent && (
          <form
            className={s.form}
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <header className={cx(s.head, s[`t_${r}`])}>
              <Icon id={r} />
              <span>
                <b>{info.label}</b>
                <small>{info.time}</small>
              </span>
              <button type="button" className={s.backBtn} onClick={() => setR(null)}>
                ← Other reasons
              </button>
            </header>
            <span className={s.progress} aria-hidden="true">
              {Array.from({ length: steps }, (_, k) => (
                <i key={k} className={cx(k < filled && s.on)} />
              ))}
            </span>

            {r === "quote" && (
              <>
                <fieldset className={s.field}>
                  <legend>What&apos;s the job?</legend>
                  <div className={s.chips}>
                    {JOBS.map((j, k) => (
                      <button
                        key={j}
                        ref={(el) => {
                          jobRefs.current[k] = el;
                        }}
                        type="button"
                        aria-pressed={job === j}
                        onClick={() => setJob(j)}
                      >
                        {j}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <label className={s.field}>
                  <span>
                    {job === "Drainage trench" ? (
                      <>
                        Roughly how long? <b>{size} m</b> <small>(about {Math.max(1, Math.round(size / 4))} car lengths)</small>
                      </>
                    ) : (
                      <>
                        Roughly how big? <b>{size} m²</b> <small>(about {Math.max(1, Math.round(size / 12))} parking spaces)</small>
                      </>
                    )}
                  </span>
                  <input ref={sizeRef} type="range" min={4} max={80} value={size} onChange={(e) => setSize(+e.target.value)} style={{ ["--v" as string]: `${((size - 4) / 76) * 100}%` }} />
                </label>
                <div className={s.field}>
                  <span>Photos help us price it right</span>
                  <div className={s.photos}>
                    {Array.from({ length: photos }, (_, k) => (
                      <span key={k} className={s.thumb}>
                        <img src={img(k ? "dig-mini" : "dig-trench")} alt="" />
                        <i />
                      </span>
                    ))}
                    {photos < 3 && (
                      <button ref={photoRef} type="button" className={s.add} onClick={() => setPhotos((p) => p + 1)}>
                        <b>+</b> Add a photo
                      </button>
                    )}
                  </div>
                </div>
                <div className={s.pair}>
                  <input ref={townRef} value={town} onChange={(e) => setTown(e.target.value)} placeholder="Your town" aria-label="Your town" />
                  <input ref={contactRef} value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Phone or email" aria-label="Phone or email" />
                </div>
              </>
            )}

            {r === "visit" && (
              <>
                <fieldset className={s.field}>
                  <legend>Which day suits? Greyed-out days are full.</legend>
                  <div className={s.days}>
                    {DAYS.map((d, k) => (
                      <button key={d.n} type="button" disabled={!d.free} aria-pressed={day === k} onClick={() => setDay(k)}>
                        <small>{d.d}</small>
                        <b>{d.n}</b>
                        <i>{d.free ? "free" : "full"}</i>
                      </button>
                    ))}
                  </div>
                  <div className={s.chips}>
                    {(["Morning", "Afternoon"] as const).map((x) => (
                      <button key={x} type="button" aria-pressed={ampm === x} onClick={() => setAmpm(x)}>
                        {x}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <div className={s.pair}>
                  <input value={town} onChange={(e) => setTown(e.target.value)} placeholder="Address of the job" aria-label="Address of the job" />
                  <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Phone number" aria-label="Phone number" />
                </div>
              </>
            )}

            {(r === "question" || r === "problem") && (
              <>
                {r === "problem" && (
                  <p className={s.callout}>
                    <b>Is it urgent right now?</b> Call <a href="tel:981000123">981 000 123</a>, we answer 7:00 to 20:00. Or leave it here and we ring you within 2 hours.
                  </p>
                )}
                <label className={s.field}>
                  <span>{r === "question" ? "Your question" : "What's happened?"}</span>
                  <textarea value={q} onChange={(e) => setQ(e.target.value)} rows={3} placeholder={r === "question" ? "e.g. Do you take the soil away?" : "e.g. Water is pooling by the new drain"} />
                </label>
                {r === "question" && faq && !helped && (
                  <div className={s.faq} role="status">
                    <small>This might answer it</small>
                    <b>{faq[1]}</b>
                    <span>{faq[2]}</span>
                    <div>
                      <button type="button" onClick={() => setHelped(true)}>
                        Yes, thanks
                      </button>
                      <span>or keep typing to send it</span>
                    </div>
                  </div>
                )}
                {helped ? (
                  <p className={s.helped}>Glad that helped. Anything else, we&apos;re here.</p>
                ) : (
                  <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder={r === "question" ? "Your email" : "Phone number"} aria-label={r === "question" ? "Your email" : "Phone number"} className={s.one} />
                )}
              </>
            )}

            {!helped && (
              <div className={s.sendRow}>
                <button ref={sendRef} type="submit" className={s.send} disabled={need.length > 0}>
                  {r === "problem" ? "Call me back" : r === "visit" ? "Book the visit" : "Send"}
                </button>
                <span className={s.need}>{need.length ? `Still need ${need.join(", ")}` : `Ready. ${info.time.toLowerCase()}.`}</span>
              </div>
            )}
          </form>
        )}

        {sent && reply && (
          <div className={s.done} role="status">
            <span className={s.tick} aria-hidden="true">
              <svg viewBox="0 0 52 52">
                <circle cx="26" cy="26" r="24" />
                <path d="M15 27l7 7 15-16" />
              </svg>
            </span>
            <h3>{r === "problem" ? "We'll ring you back." : r === "visit" ? `See you ${DAYS[day ?? 1].d} ${DAYS[day ?? 1].n} Jan.` : "Got it. Over to Marcos."}</h3>
            <ol className={s.timeline}>
              <li className={s.on}>
                <b>Sent</b>
                <span>{hhmm(sent)} today</span>
              </li>
              <li>
                <b>{r === "problem" ? "Marcos calls you" : "Marcos reads it"}</b>
                <span>by {hhmm(new Date(sent.getTime() + Math.min(info.hours, 2) * 1800 * 1000))}</span>
              </li>
              <li>
                <b>{r === "quote" ? "Your price, in writing" : r === "visit" ? `Visit, ${ampm.toLowerCase()}` : r === "problem" ? "Someone on site" : "Your answer"}</b>
                <span>{r === "visit" ? `${DAYS[day ?? 1].d} ${DAYS[day ?? 1].n} Jan` : `by ${hhmm(reply)}${info.hours >= 12 ? " tomorrow" : ""}`}</span>
              </li>
            </ol>
            <div className={s.after}>
              <button type="button">Add to calendar</button>
              <button type="button" onClick={reset}>
                Send something else
              </button>
            </div>
          </div>
        )}
      </section>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
