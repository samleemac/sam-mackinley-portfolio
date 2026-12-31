"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { cx } from "@/lib/cx";
import { demo, fill, planText, posts, slug, steps, trades, type Step } from "./data";
import { PostArt } from "./Posts";
import { Avatar, BioLines, BioLink, Buttons, Covers, Row, Tabs, Top } from "./Profile";
import s from "./social.module.css";

const LAST = steps.length - 1;
const at = (id: string) => steps.findIndex((x) => x.id === id);
const [NAME, BIO, LINK, COVERS, ROW1] = [at("name"), at("bio"), at("link"), at("covers"), at("row1")];
/** How many posts are up at each step. */
const upAt = (n: number) => Math.max(0, Math.min(9, (n - ROW1 + 1) * 3));

/** Copies text, and says so for a moment. */
function useCopy() {
  const [done, setDone] = useState("");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = useCallback(async (text: string, key: string) => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const t = document.createElement("textarea");
      t.value = text;
      t.style.cssText = "position:fixed;opacity:0";
      (document.querySelector("dialog[open]") ?? document.body).append(t);
      t.select();
      ok = document.execCommand("copy");
      t.remove();
    }
    setDone(ok ? key : `${key}-no`);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setDone(""), 2400);
  }, []);
  return [done, copy] as const;
}

/** Says when its first 120px have come far enough up the screen, and stays said. */
function Seen({ className, children }: { className?: string; children: (on: boolean) => ReactNode }) {
  const [on, setOn] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (on) return;
    let raf = 0;
    const look = () => {
      raf = 0;
      const el = ref.current;
      if (!el?.offsetParent) return; // the other layout is showing
      const r = el.getBoundingClientRect();
      if (r.top + Math.min(120, r.height) < window.innerHeight * 0.8) setOn(true);
    };
    const ask = () => {
      raf ||= requestAnimationFrame(look);
    };
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [on]);
  return (
    <div ref={ref} className={className}>
      {children(on)}
    </div>
  );
}

/** A length of the phone, on its colour. */
const Cut = ({ paint, first, children }: { paint: Step["paint"]; first?: boolean; children: (on: boolean) => ReactNode }) => (
  <div className={cx(s.band, first && s.first, s[paint])}>
    <Seen className={s.piece}>{children}</Seen>
  </div>
);

export function Social({ fontClass }: { fontClass: string }) {
  const [step, setStep] = useState(0);
  const [shift, setShift] = useState(0);
  const [typed, setTyped] = useState("");
  const [place, setPlace] = useState("");
  const [asked, setAsked] = useState<string | null>(null);
  const [squint, setSquint] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const [done, copy] = useCopy();
  const texts = useRef<Array<HTMLElement | null>>([]);
  const screen = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const name = typed.trim() || demo.name;
  const town = place.trim() || demo.town;
  const own = typed.trim() !== "";
  const up = upAt(step);
  const now: Step = steps[step];
  const soon = trades.find((t) => t.id === asked);

  // Which step is being read: the last one whose top has passed the reading line.
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const line = window.innerHeight * (window.innerWidth < 900 ? 0.86 : 0.62);
      let n = 0;
      texts.current.forEach((el, i) => {
        if (el?.offsetParent && el.getBoundingClientRect().top < line) n = i;
      });
      setStep(n);
    };
    const ask = () => {
      raf ||= requestAnimationFrame(read);
    };
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, []);

  // Scroll the profile inside the phone so the part being talked about is in view.
  useEffect(() => {
    const view = screen.current;
    const all = page.current;
    if (!view || !all) return;
    const place = () => {
      const el = all.querySelector<HTMLElement>(`[data-at="${steps[step].at}"]`);
      if (!el) return;
      let y = 0;
      for (let n: HTMLElement | null = el; n && n !== all; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
      const middle = y + el.offsetHeight / 2 - view.clientHeight / 2;
      setShift(Math.round(Math.max(0, Math.min(all.offsetHeight - view.clientHeight, middle))));
    };
    const ro = new ResizeObserver(place);
    ro.observe(view);
    ro.observe(all);
    return () => ro.disconnect();
  }, [step]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open !== null && !d.open) d.showModal();
    if (open === null && d.open) d.close();
    d.scrollTop = 0;
  }, [open]);

  const post = open === null ? null : posts[open];
  const go = (by: number) => setOpen((o) => (o === null ? o : (o + by + posts.length) % posts.length));
  const note = own ? `The business is ${name}${place.trim() ? `, ${town}` : ""}. ` : "";
  const contact = (extra: string, text: string) => `/contact?for=coffee${extra}&note=${encodeURIComponent(note + text)}`;

  const words = (x: Step) => (
    <>
      <h2>{x.title}</h2>
      {x.body.map((b) => (
        <p key={b}>{b}</p>
      ))}
      {x.id === "name" && (
        <p className={s.actual}>
          <Avatar name={name} own={own} className={s.tiny} />
          <b>{slug(name)}</b> see you at eleven
        </p>
      )}
      {x.id === "row1" && <p className={s.tip}>Press any post to see why it’s there, how to take it and what to write.</p>}
      {x.id === "squint" && (
        <button type="button" className={s.quietBtn} aria-pressed={squint} onClick={() => setSquint(!squint)}>
          {squint ? "Open your eyes" : "Squint for me"}
        </button>
      )}
    </>
  );

  return (
    <div className={cx(s.wrap, fontClass)}>
      <section className={s.stage} aria-labelledby="social-title">
        <div
          className={s.hero}
          ref={(el) => {
            texts.current[0] = el;
          }}
        >
          <h1 id="social-title">If I ran your coffee shop’s Instagram</h1>
          <p className={s.lede}>I’d start with an empty page and fill it in this order. Scroll to watch it happen, and take whatever’s useful.</p>
          <div className={s.fields}>
            <label>
              <span>Your café</span>
              <input value={typed} maxLength={24} placeholder={demo.name} autoComplete="organization" onChange={(e) => setTyped(e.target.value)} />
            </label>
            <label>
              <span>Your town</span>
              <input value={place} maxLength={24} placeholder="Where you are" autoComplete="address-level2" onChange={(e) => setPlace(e.target.value)} />
            </label>
          </div>
          <div className={s.trades} role="group" aria-label="Kind of business">
            {trades.map((t) => (
              <button key={t.id} type="button" aria-pressed={!t.soon} onClick={() => setAsked(t.soon ? t.id : null)}>
                {t.label}
                {t.soon && <small>soon</small>}
              </button>
            ))}
          </div>
          <p className={s.soon} role="status">
            {soon && (
              <>
                The {soon.soon} page isn’t ready yet.{" "}
                <Link href={`/contact?for=${soon.for}&note=${encodeURIComponent(`Could you do the social media page for ${soon.soon === "trades" ? "trades" : `a ${soon.soon}`}?`)}`}>
                  Ask me for it
                </Link>
                , or borrow this one. Most of it holds.
              </>
            )}
          </p>
        </div>

        <div className={cx(s.panel, s[now.paint])}>
          {[0, 2].map((k) => {
            const row = Math.floor((up - 1) / 3);
            const on = step >= ROW1 && step < ROW1 + 3;
            return (
              <div key={k} className={cx(s.print, k ? s.printB : s.printA, on && s.printOn)} aria-hidden="true">
                {[0, 1, 2].map((r) => (
                  <div key={r} data-on={r === row || undefined}>
                    <PostArt id={posts[r * 3 + k].id} big />
                  </div>
                ))}
              </div>
            );
          })}

          <div className={s.phone}>
            <div className={s.screen} ref={screen}>
              <div className={s.page} ref={page} style={{ transform: `translateY(${-shift}px)` }}>
                <div data-at="top">
                  <Top on={step >= NAME} name={name} own={own} up={up} grown={step >= LAST} />
                </div>
                <div className={s.bio} data-at="bio">
                  <BioLines on={step >= BIO} name={name} town={town} />
                  <BioLink on={step >= LINK} />
                </div>
                <Buttons />
                <Covers on={step >= COVERS} />
                <Tabs />
                <div className={cx(s.grid, squint && step === at("squint") && s.squint)} data-at="grid">
                  {[0, 1, 2].map((r) => (
                    <Row key={r} r={r} on={up > r * 3} planned={step >= ROW1} onOpen={setOpen} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <ol className={s.steps}>
          {steps.slice(1).map((x, k) => {
            const i = k + 1;
            return (
              <li
                key={x.id}
                className={cx(s.step, i === step && s.on)}
                ref={(el) => {
                  texts.current[i] = el;
                }}
              >
                {words(x)}
              </li>
            );
          })}
        </ol>

        {/* Phones: the profile is the page. One long phone, with a note laid across it after each part. */}
        <ol className={s.flow}>
          {steps.slice(1, ROW1 + 3).map((x, k) => (
            <li key={x.id}>
              <Cut paint={x.paint} first={k === 0}>
                {(on) =>
                  k === 0 ? (
                    <Top on={on} name={name} own={own} up={0} grown={false} />
                  ) : x.id === "bio" ? (
                    <div className={s.bio}>
                      <BioLines on={on} name={name} town={town} />
                    </div>
                  ) : x.id === "link" ? (
                    <>
                      <div className={s.bio}>
                        <BioLink on={on} />
                      </div>
                      <Buttons />
                    </>
                  ) : x.id === "covers" ? (
                    <Covers on={on} />
                  ) : (
                    <>
                      {x.id === "row1" && <Tabs />}
                      <Row r={Number(x.id.slice(-1)) - 1} on={on} onOpen={setOpen} />
                    </>
                  )
                }
              </Cut>
              <div className={s.slip}>{words(x)}</div>
            </li>
          ))}
          <li>
            <div className={cx(s.band, s.whole, s.green)}>
              <Seen className={s.piece}>
                {(on) => (
                  <>
                    <Top on name={name} own={own} up={9} grown={on} />
                    <div className={s.bio}>
                      <BioLines on name={name} town={town} />
                      <BioLink on />
                    </div>
                    <Buttons />
                    <Covers on />
                    <Tabs />
                    <div className={cx(s.grid, squint && s.squint)}>
                      {[0, 1, 2].map((r) => (
                        <Row key={r} r={r} on onOpen={setOpen} />
                      ))}
                    </div>
                  </>
                )}
              </Seen>
            </div>
            <div className={s.slip}>{words(steps[LAST - 1])}</div>
            <div className={s.slip}>{words(steps[LAST])}</div>
          </li>
        </ol>
      </section>

      <section className={s.ways} aria-labelledby="ways-title">
        <h2 id="ways-title">Take it, or hand it over</h2>
        <ul>
          <li>
            <h3>Do it yourself</h3>
            <p>It’s free and it’s all above. Copy the plan with {own ? `${name}’s` : "your"} name on it: nine posts, what to photograph and a caption for each.</p>
            <button type="button" className={s.btn} onClick={() => copy(planText(name, town), "plan")}>
              {done === "plan" ? "Copied. Paste it in your notes" : done === "plan-no" ? "Your browser won’t let me copy" : "Copy the plan"}
            </button>
          </li>
          <li>
            <h3>Have me set it up</h3>
            <p>An add-on to any website I build you. The page, the covers, nine posts and their captions, using your photos. You see it all before it goes up, and you get a price before I start.</p>
            <Link className={s.btn} href={contact("", "I’d like my Instagram set up as an add-on. Could you give me a price?")}>
              Ask for a price
            </Link>
          </li>
          <li>
            <h3>Put it on Partner</h3>
            <p>Use some of your monthly hours on it, now or later in the year. Partner starts at €250 a month, with your website, hosting and upkeep included.</p>
            <Link className={s.btn} href={contact("&plan=partner", "I’d like some of my monthly hours to go on Instagram.")}>
              Start with Partner
            </Link>
          </li>
        </ul>
        <p className={s.small}>
          Nearly Eleven is a made-up café and its pictures are made with AI. Use real ones of your own place. People can tell, and yours has you in it. This page isn’t connected to Instagram.
        </p>
      </section>

      <dialog
        ref={dialog}
        className={s.dialog}
        aria-labelledby="post-title"
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === e.currentTarget && setOpen(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
      >
        {post && open !== null && (
          <div className={s.sheet}>
            <div className={s.nav}>
              <button type="button" aria-label="Previous post" onClick={() => go(-1)}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
              <span>{open + 1} of 9</span>
              <button type="button" aria-label="Next post" onClick={() => go(1)}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
              <button type="button" className={s.close} aria-label="Close" onClick={() => setOpen(null)}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
            <div className={s.bigPost} role="img" aria-label={post.alt}>
              <PostArt id={post.id} big />
            </div>
            <div className={s.about}>
              <h2 id="post-title">{post.plan}</h2>
              <p>{post.why}</p>
              <h3>How to take it</h3>
              <p>{post.shoot}</p>
              <h3>What to write</h3>
              <p className={s.caption}>{fill(post.caption, name, town)}</p>
              <button type="button" className={s.quietBtn} onClick={() => copy(fill(post.caption, name, town), post.id)}>
                {done === post.id ? "Copied" : done === `${post.id}-no` ? "Your browser won’t let me copy" : "Copy the caption"}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
