"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "./CursorDemos";
import { useGhostScript } from "./pointer";
import s from "./client.module.css";

/* Five features small businesses ask for most, each built around what  */
/* research says turns visitors into customers. Photos come from Sam's  */
/* other projects; the businesses and reviewers are made up.            */

const m = (name: string) => `/studio/media/${name}.webp`;

/* ------------------------------------------------------------------ */
/* F1. Review wall. Almost everyone reads reviews before choosing a     */
/* local business, they want recent ones, and they trust businesses     */
/* that reply. So: the rating up top with how it splits, filters by     */
/* what people care about, dates on every card and the owner's replies. */
/* ------------------------------------------------------------------ */

const REVIEWS = [
  { n: "Lucía M.", tag: "Hiking", when: "2 days ago", stars: 5, text: "Best day of our holiday. Carlos knew every bird and every bar on the way down.", pic: "trip-galicia", reply: "Thank you Lucía! Come back for the autumn route." },
  { n: "Tom R.", tag: "Kayak", when: "5 days ago", stars: 5, text: "Calm water, clear instructions, and the beach stop was a dream. Kids loved it.", pic: "trip-kayak" },
  { n: "Ines P.", tag: "Guides", when: "1 week ago", stars: 5, text: "Small group, never rushed. You can tell they actually love these hills.", reply: "That means a lot, Ines." },
  { n: "Mark D.", tag: "Hiking", when: "2 weeks ago", stars: 4, text: "Tough in places but they warned us. Lunch at the top made up for every step.", pic: "trip-peaks" },
  { n: "Ana G.", tag: "Kayak", when: "3 weeks ago", stars: 5, text: "Booked last minute and they still fitted us in. Wetsuits provided, no fuss." },
  { n: "Pieter V.", tag: "Guides", when: "1 month ago", stars: 5, text: "Our guide switched the route when rain came in. Smart call, great day.", reply: "Weather wins sometimes! Glad you enjoyed it." },
];
const TAGS = ["All", "Hiking", "Kayak", "Guides"];

function Stars({ n, className }: { n: number; className?: string }) {
  return (
    <span className={cx(s.stars, className)} style={{ ["--n" as string]: n }} aria-label={`${n} out of 5 stars`}>
      ★★★★★
    </span>
  );
}

export function ReviewWallDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const chipRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const bookRef = useRef<HTMLSpanElement>(null);
  const [tag, setTag] = useState("All");
  const [hover, setHover] = useState(false);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => setTag("All"), 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1800);
    await g.move(chipRefs.current[2], 900);
    await g.click();
    await g.wait(1800);
    await g.move(chipRefs.current[1], 700);
    await g.click();
    await g.wait(1600);
    await g.move(bookRef.current, 900);
    await g.wait(900);
  });

  const list = REVIEWS.filter((r) => tag === "All" || r.tag === tag);
  const bars = [92, 6, 1, 1, 0];

  return (
    <div ref={frameRef} className={cx(t.frame, s.rw)}>
      <aside className={s.rwSum}>
        <small>Sendero Trips</small>
        <b className={s.rwScore}>4.9</b>
        <Stars n={5} />
        <p>212 Google reviews</p>
        <ul className={s.rwBars}>
          {bars.map((v, i) => (
            <li key={i}>
              <span>{5 - i}</span>
              <i style={{ ["--v" as string]: `${v}%` }} />
            </li>
          ))}
        </ul>
        <p className={s.rwFresh}>
          <i aria-hidden="true" /> Newest review 2 days ago
        </p>
        <span ref={bookRef} className={s.rwBook}>
          Book a trip
        </span>
      </aside>
      <div className={s.rwMain}>
        <div className={s.rwChips} role="tablist" aria-label="Filter reviews">
          {TAGS.map((x, i) => (
            <button
              key={x}
              ref={(el) => {
                chipRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              aria-selected={tag === x}
              className={cx(tag === x && s.on)}
              onClick={() => setTag(x)}
            >
              {x}
              <small>{x === "All" ? REVIEWS.length : REVIEWS.filter((r) => r.tag === x).length}</small>
            </button>
          ))}
        </div>
        <div className={s.rwWin} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
          <div key={tag} className={cx(s.rwTrack, hover && s.paused, list.length < 4 && s.still)}>
            {[...list, ...(list.length < 4 ? [] : list)].map((r, i) => (
              <article key={`${r.n}-${i}`} className={s.rwCard} style={{ ["--i" as string]: i % list.length }}>
                <header>
                  <i aria-hidden="true">{r.n[0]}</i>
                  <span>
                    <b>{r.n}</b>
                    <small>
                      {r.when} · {r.tag}
                    </small>
                  </span>
                  <Stars n={r.stars} className={s.small} />
                </header>
                <p>{r.text}</p>
                {r.pic && <img src={m(r.pic)} alt="" />}
                {r.reply && (
                  <p className={s.rwReply}>
                    <b>Reply from Sendero</b> {r.reply}
                  </p>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* F2. Instant quote. People drop off when they can't see a price, and */
/* estimators turn more visitors into enquiries than a plain form. Pick */
/* the job, the size and any extras, and the price range counts up.     */
/* ------------------------------------------------------------------ */

const JOBS = [
  { id: "garden", name: "Garden dig-out", note: "Levelling, turf off, ready for a patio", pic: "dig-mini", base: 380 },
  { id: "trench", name: "Trench and drainage", note: "Foundations, pipes and cables", pic: "dig-trench", base: 520 },
  { id: "drive", name: "Driveway prep", note: "Dig out, sub-base, compacted", pic: "dig-mini", base: 640 },
];
const SIZES = [
  { id: "s", name: "Up to 10 m²", k: 1 },
  { id: "m", name: "10 – 30 m²", k: 1.8 },
  { id: "l", name: "30 – 60 m²", k: 2.9 },
];
const EXTRAS = [
  { id: "soil", name: "Take the soil away", add: 180 },
  { id: "weekend", name: "Weekend work", add: 120 },
];

function useCountUp(target: number) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 600);
      const e = 1 - Math.pow(1 - k, 3);
      const x = Math.round(a + (target - a) * e);
      setV(x);
      from.current = x;
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return v;
}

export function QuoteDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const jobRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const sizeRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const extraRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const sendRef = useRef<HTMLButtonElement>(null);
  const [job, setJob] = useState(0);
  const [size, setSize] = useState(0);
  const [extras, setExtras] = useState<string[]>([]);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setJob(0);
      setSize(0);
      setExtras([]);
      setSent(false);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(700);
    await g.move(jobRefs.current[1], 800);
    await g.click();
    await g.wait(700);
    await g.move(sizeRefs.current[1], 700);
    await g.click();
    await g.wait(700);
    await g.move(extraRefs.current[0], 700);
    await g.click();
    await g.wait(900);
    await g.move(sendRef.current, 800);
    await g.click();
    await g.wait(1800);
  });

  const j = JOBS[job];
  const low = Math.round((j.base * SIZES[size].k + EXTRAS.filter((e) => extras.includes(e.id)).reduce((a, e) => a + e.add, 0)) / 10) * 10;
  const high = Math.round((low * 1.18) / 10) * 10;
  const lo = useCountUp(low);
  const hi = useCountUp(high);

  return (
    <div ref={frameRef} className={cx(t.frame, s.qt)}>
      <div className={s.qtPic}>
        {JOBS.map((x, i) => (
          <img key={x.id} src={m(x.pic)} alt="" className={cx(i === job && s.on)} style={{ objectPosition: i === 2 ? "50% 20%" : "50% 50%" }} />
        ))}
        <span className={s.qtBrand}>Terra Groundworks</span>
      </div>
      <div className={s.qtForm}>
        <p className={s.qtKick}>Instant quote · 30 seconds</p>
        <div className={s.qtGroup}>
          <small>1 · The job</small>
          <div className={s.qtJobs}>
            {JOBS.map((x, i) => (
              <button
                key={x.id}
                ref={(el) => {
                  jobRefs.current[i] = el;
                }}
                type="button"
                aria-pressed={job === i}
                className={cx(job === i && s.on)}
                onClick={() => setJob(i)}
              >
                <b>{x.name}</b>
                <span>{x.note}</span>
              </button>
            ))}
          </div>
        </div>
        <div className={s.qtGroup}>
          <small>2 · Roughly how big?</small>
          <div className={s.qtChips}>
            {SIZES.map((x, i) => (
              <button
                key={x.id}
                ref={(el) => {
                  sizeRefs.current[i] = el;
                }}
                type="button"
                aria-pressed={size === i}
                className={cx(size === i && s.on)}
                onClick={() => setSize(i)}
              >
                {x.name}
              </button>
            ))}
          </div>
        </div>
        <div className={s.qtGroup}>
          <small>3 · Anything else?</small>
          <div className={s.qtChips}>
            {EXTRAS.map((x, i) => {
              const on = extras.includes(x.id);
              return (
                <button
                  key={x.id}
                  ref={(el) => {
                    extraRefs.current[i] = el;
                  }}
                  type="button"
                  aria-pressed={on}
                  className={cx(on && s.on)}
                  onClick={() => setExtras((e) => (on ? e.filter((y) => y !== x.id) : [...e, x.id]))}
                >
                  {on ? "✓ " : "+ "}
                  {x.name}
                </button>
              );
            })}
          </div>
        </div>
        <ul className={s.qtTrust}>
          <li>Free site visit</li>
          <li>Fully insured</li>
          <li>4.9 on Google</li>
          <li>Tidy finish, soil gone</li>
        </ul>
        <div className={s.qtResult}>
          <span>
            <small>Your estimate</small>
            <b aria-live="polite">
              €{lo.toLocaleString("en-GB")} – €{hi.toLocaleString("en-GB")}
            </b>
            <em>Fixed price after a free visit. No surprises.</em>
          </span>
          <button ref={sendRef} type="button" className={cx(sent && s.on)} onClick={() => setSent(true)}>
            {sent ? "✓ Visit requested" : "Book a free visit"}
          </button>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* F3. Gift voucher. Vouchers are paid for up front, bring in new      */
/* faces, and most people spend more than the card when they visit.    */
/* Pick an amount and a design, write a message, and watch the card    */
/* update as you type. Tap it to see the back.                          */
/* ------------------------------------------------------------------ */

const AMOUNTS = [25, 50, 75];
const DESIGNS = [
  { id: "bakery", name: "Bakery", pic: "cafe-bakery", ink: "#3a2a18" },
  { id: "house", name: "The house", pic: "cafe-house-a", ink: "#25321f" },
  { id: "garden", name: "Green room", pic: "cafe-house-b", ink: "#1f3a24" },
];

export function VoucherDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const cardRef = useRef<HTMLButtonElement>(null);
  const amountRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const designRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [amount, setAmount] = useState(25);
  const [design, setDesign] = useState(0);
  const [to, setTo] = useState("");
  const [msg, setMsg] = useState("");
  const [flip, setFlip] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setAmount(25);
      setDesign(0);
      setTo("");
      setMsg("");
      setFlip(false);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(700);
    await g.move(amountRefs.current[1], 800);
    await g.click();
    await g.wait(600);
    await g.move(designRefs.current[1], 700);
    await g.click();
    await g.wait(500);
    for (const ch of "Ana") {
      setTo((x) => x + ch);
      await g.wait(140);
    }
    setMsg("Happy birthday! Your treat ☕");
    await g.wait(900);
    await g.move(cardRef.current, 800);
    await g.click();
    await g.wait(1800);
    await g.click();
    await g.wait(800);
  });

  const d = DESIGNS[design];

  return (
    <div ref={frameRef} className={cx(t.frame, s.gv)}>
      <div className={s.gvStage}>
        <button
          ref={cardRef}
          type="button"
          className={cx(s.gvCard, flip && s.flipped)}
          style={{ ["--rx" as string]: `${tilt.y}deg`, ["--ry" as string]: `${tilt.x}deg` }}
          onClick={() => setFlip((f) => !f)}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setTilt({ x: ((e.clientX - r.left) / r.width - 0.5) * 16, y: -((e.clientY - r.top) / r.height - 0.5) * 12 });
          }}
          onPointerLeave={() => setTilt({ x: 0, y: 0 })}
          aria-label="Gift voucher. Tap to turn over"
        >
          <span className={s.gvFront}>
            {DESIGNS.map((x, i) => (
              <img key={x.id} src={m(x.pic)} alt="" className={cx(i === design && s.on)} />
            ))}
            <i className={s.gvShade} />
            <span className={s.gvTop}>
              <b>Hoja</b>
              <small>Gift voucher</small>
            </span>
            <span key={amount} className={s.gvAmount}>
              €{amount}
            </span>
            <span className={s.gvTo}>
              {to ? `For ${to}` : "For someone lovely"}
              {msg && <em>“{msg}”</em>}
            </span>
          </span>
          <span className={s.gvBack} style={{ ["--ink" as string]: d.ink }}>
            <small>Your code</small>
            <b>HOJA-{amount}-7Q4K</b>
            <span>Show this at the counter in Chamberí or Salesas. Use it in one go or bit by bit. Valid for 12 months.</span>
            <i className={s.gvBars} aria-hidden="true" />
          </span>
        </button>
        <p className={s.gvHint}>{flip ? "Tap to turn back" : "Tap the card to see the back"}</p>
      </div>
      <div className={s.gvForm}>
        <small>Amount</small>
        <div className={s.gvRow}>
          {AMOUNTS.map((a, i) => (
            <button
              key={a}
              ref={(el) => {
                amountRefs.current[i] = el;
              }}
              type="button"
              aria-pressed={amount === a}
              className={cx(amount === a && s.on)}
              onClick={() => setAmount(a)}
            >
              €{a}
              {a === 50 && <i>Most picked</i>}
            </button>
          ))}
        </div>
        <small>Design</small>
        <div className={s.gvRow}>
          {DESIGNS.map((x, i) => (
            <button
              key={x.id}
              ref={(el) => {
                designRefs.current[i] = el;
              }}
              type="button"
              aria-pressed={design === i}
              aria-label={x.name}
              className={cx(s.gvSwatch, design === i && s.on)}
              onClick={() => setDesign(i)}
            >
              <img src={m(x.pic)} alt="" />
            </button>
          ))}
        </div>
        <label className={s.gvField}>
          <small>Who is it for?</small>
          <input value={to} maxLength={20} placeholder="Their name" onChange={(e) => setTo(e.target.value)} />
        </label>
        <label className={s.gvField}>
          <small>A message</small>
          <input value={msg} maxLength={40} placeholder="Happy birthday!" onChange={(e) => setMsg(e.target.value)} />
        </label>
        <span className={s.gvBuy}>Buy the €{amount} voucher</span>
        <p className={s.gvNote}>Arrives by email in a minute, ready to print or forward.</p>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* F4. Find us. Opening hours and directions are the two things people  */
/* look up most before a visit, and wrong hours cost trust. A live      */
/* open-or-closed answer, the place itself, a little map with the walk, */
/* and one tap to directions. Two branches, so you can switch.          */
/* ------------------------------------------------------------------ */

const BRANCHES = [
  { id: "a", name: "Chamberí", addr: "Calle de Fuencarral 120", pic: "cafe-house-a", pin: { x: 64, y: 38 }, walk: 8, bike: 3, car: 6, close: 20 },
  { id: "b", name: "Salesas", addr: "Calle del Almirante 14", pic: "cafe-house-b", pin: { x: 30, y: 66 }, walk: 14, bike: 5, car: 9, close: 19 },
];
const MODES = [
  { id: "walk", name: "Walk" },
  { id: "bike", name: "Bike" },
  { id: "car", name: "Drive" },
] as const;

export function FindUsDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const modeRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const goRef = useRef<HTMLSpanElement>(null);
  const [b, setB] = useState(0);
  const [mode, setMode] = useState<(typeof MODES)[number]["id"]>("walk");
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => setNow(new Date()), 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setB(0);
      setMode("walk");
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1400);
    await g.move(modeRefs.current[1], 800);
    await g.click();
    await g.wait(1200);
    await g.move(tabRefs.current[1], 800);
    await g.click();
    await g.wait(1600);
    await g.move(goRef.current, 800);
    await g.wait(900);
  });

  const br = BRANCHES[b];
  const h = now ? now.getHours() + now.getMinutes() / 60 : 12;
  const open = now ? h >= 8 && h < br.close : true;
  const status = !now ? "Opening hours" : open ? (br.close - h <= 1 ? `Open, closes soon (${br.close}:00)` : `Open now, until ${br.close}:00`) : h < 8 ? "Closed, opens 08:00" : "Closed, opens tomorrow 08:00";
  const mins = br[mode];
  // A route from "you" (bottom right) to the branch, bending round the park.
  const path = `M 88 90 C 80 ${br.pin.y + 30}, ${br.pin.x + 18} ${br.pin.y + 14}, ${br.pin.x} ${br.pin.y}`;

  return (
    <div ref={frameRef} className={cx(t.frame, s.fu)}>
      <div className={s.fuMap}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <rect width="100" height="100" fill="#ece6da" />
          <path d="M -5 72 C 20 64, 40 80, 60 70 S 90 60, 105 66" stroke="#b8d3d8" strokeWidth="6" fill="none" />
          <ellipse cx="46" cy="46" rx="14" ry="10" fill="#cfdcbf" />
          {[16, 34, 52, 78].map((x) => (
            <line key={x} x1={x} y1="0" x2={x - 6} y2="100" stroke="#fffaf1" strokeWidth="1.6" />
          ))}
          {[20, 44, 86].map((y) => (
            <line key={y} x1="0" y1={y} x2="100" y2={y + 4} stroke="#fffaf1" strokeWidth="1.6" />
          ))}
          <path key={`${b}-${mode}`} d={path} className={cx(s.fuRoute, s[`fu_${mode}`])} pathLength={1} />
        </svg>
        <span className={s.fuYou} style={{ left: "88%", top: "90%" }}>
          You
        </span>
        {BRANCHES.map((x, i) => (
          <span key={x.id} className={cx(s.fuPin, i === b && s.on)} style={{ left: `${x.pin.x}%`, top: `${x.pin.y}%` }}>
            <i aria-hidden="true" />
            <b>{x.name}</b>
          </span>
        ))}
      </div>
      <div className={s.fuCard}>
        <div className={s.fuTabs} role="tablist">
          {BRANCHES.map((x, i) => (
            <button
              key={x.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              aria-selected={b === i}
              className={cx(b === i && s.on)}
              onClick={() => setB(i)}
            >
              {x.name}
            </button>
          ))}
        </div>
        <div className={s.fuPhoto}>
          {BRANCHES.map((x, i) => (
            <img key={x.id} src={m(x.pic)} alt="" className={cx(i === b && s.on)} />
          ))}
        </div>
        <p className={cx(s.fuStatus, open ? s.isOpen : s.isShut)}>
          <i aria-hidden="true" />
          {status}
        </p>
        <p className={s.fuAddr}>{br.addr}, Madrid</p>
        <div className={s.fuModes}>
          {MODES.map((x, i) => (
            <button
              key={x.id}
              ref={(el) => {
                modeRefs.current[i] = el;
              }}
              type="button"
              aria-pressed={mode === x.id}
              className={cx(mode === x.id && s.on)}
              onClick={() => setMode(x.id)}
            >
              {x.name} <b>{br[x.id]} min</b>
            </button>
          ))}
        </div>
        <div className={s.fuActs}>
          <span ref={goRef} className={s.fuGo}>
            Directions · {mins} min
          </span>
          <span className={s.fuCall}>Call</span>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* F5. Chat button. Most people would rather message a business than   */
/* call or fill in a form, and lots of those messages come after hours. */
/* A friendly bubble with the questions people really ask, an instant   */
/* answer, and one tap to carry on in WhatsApp with the message ready.  */
/* ------------------------------------------------------------------ */

const QUESTIONS = [
  { q: "Is there space this Saturday?", a: "Yes, 4 places left on Saturday's coast walk (9:30). Want me to hold two?" },
  { q: "How fit do I need to be?", a: "If you can walk for 3 hours with stops, you'll love it. We go at the group's pace." },
  { q: "Do you do group prices?", a: "Groups of 6 or more get 15% off, and private trips start at €290." },
];

export function ChatDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const fabRef = useRef<HTMLButtonElement>(null);
  const qRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const waRef = useRef<HTMLSpanElement>(null);
  const timers = useRef<number[]>([]);
  const [open, setOpen] = useState(false);
  const [asked, setAsked] = useState<number | null>(null);
  const [typing, setTyping] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => setNow(new Date()), 0);
    return () => window.clearTimeout(id);
  }, []);

  const clear = () => {
    timers.current.forEach((x) => window.clearTimeout(x));
    timers.current = [];
  };

  const ask = (i: number) => {
    clear();
    setAsked(i);
    setAnswered(false);
    setTyping(true);
    timers.current.push(
      window.setTimeout(() => {
        setTyping(false);
        setAnswered(true);
      }, 1100),
    );
  };

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      clear();
      setOpen(false);
      setAsked(null);
      setTyping(false);
      setAnswered(false);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useEffect(() => () => clear(), []);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1200);
    await g.move(fabRef.current, 900);
    await g.click();
    await g.wait(900);
    await g.move(qRefs.current[0], 800);
    await g.click();
    await g.wait(1900);
    await g.move(waRef.current, 800);
    await g.wait(1200);
  });

  const h = now ? now.getHours() : 12;
  const day = now ? now.getDay() : 2;
  const inHours = day !== 0 && h >= 9 && h < 19;

  return (
    <div ref={frameRef} className={cx(t.frame, s.ch)}>
      <img className={s.chBg} src={m("trip-hero")} alt="" />
      <div className={s.chPage}>
        <small>Sendero Trips</small>
        <h3>Small-group walks in the north of Spain.</h3>
      </div>

      <div className={cx(s.chPanel, open && s.on)} aria-hidden={!open}>
        <header>
          <i aria-hidden="true">S</i>
          <span>
            <b>Sendero Trips</b>
            <small>{inHours ? "Usually replies in 10 minutes" : "Back at 9:00. Leave a message and we'll reply first thing"}</small>
          </span>
        </header>
        <div className={s.chBody}>
          <p className={s.chThem}>Hola! 👋 What would you like to know?</p>
          {asked !== null && <p className={s.chMe}>{QUESTIONS[asked].q}</p>}
          {typing && (
            <p className={cx(s.chThem, s.chTyping)} aria-label="Typing">
              <i />
              <i />
              <i />
            </p>
          )}
          {answered && asked !== null && <p className={s.chThem}>{QUESTIONS[asked].a}</p>}
        </div>
        <div className={s.chQs}>
          {QUESTIONS.map((x, i) => (
            <button
              key={x.q}
              ref={(el) => {
                qRefs.current[i] = el;
              }}
              type="button"
              className={cx(asked === i && s.on)}
              onClick={() => ask(i)}
              tabIndex={open ? 0 : -1}
            >
              {x.q}
            </button>
          ))}
        </div>
        <span ref={waRef} className={s.chWa}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" />
          </svg>
          {asked !== null ? "Carry on in WhatsApp" : "Message us on WhatsApp"}
        </span>
      </div>

      <button ref={fabRef} type="button" className={cx(s.chFab, open && s.on)} aria-expanded={open} aria-label={open ? "Close chat" : "Open chat"} onClick={() => setOpen((o) => !o)}>
        {open ? (
          <span aria-hidden="true">×</span>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 5h16v11H9l-5 4z" />
          </svg>
        )}
        {!open && <i className={s.chBadge}>1</i>}
      </button>
      {!open && <span className={s.chNudge}>Questions? Ask us here</span>}
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
