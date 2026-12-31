"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cx } from "@/lib/cx";
import { covers, demo, fill, planText, posts, slug, steps, trades, type Step } from "./data";
import { still } from "../navs/showpiece";
import { Hands, PostArt } from "./Posts";
import s from "./social.module.css";

const LAST = steps.length - 1;
const at = (id: string) => steps.findIndex((x) => x.id === id);
const [NAME, BIO, LINK, COVERS, ROW1] = [at("name"), at("bio"), at("link"), at("covers"), at("row1")];
/** How many posts are up at each step. */
const upAt = (n: number) => Math.max(0, Math.min(9, (n - ROW1 + 1) * 3));

function Avatar({ name, own, className }: { name: string; own: boolean; className?: string }) {
  const initials = name
    .split(/\s+/)
    .filter((w) => !/^(the|and|&|of|a|for|at|in|on)$/i.test(w))
    .slice(0, 2)
    .map((w) => Array.from(w)[0]?.toUpperCase() ?? "")
    .join("");
  return (
    <span className={cx(s.avatar, className)} aria-hidden="true">
      {own ? <b>{initials || "?"}</b> : <Hands h={10} m={45} ticks />}
    </span>
  );
}

function Cover({ i }: { i: number }) {
  const c = covers[i];
  return (
    <span className={cx(s.cover, s[c.paint])}>
      {"img" in c ? (
        <img src={`/studio/media/${c.img}.webp`} alt="" />
      ) : c.icon === "pin" ? (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2.5a7 7 0 0 0-7 7c0 5 7 12 7 12s7-7 7-12a7 7 0 0 0-7-7zm0 9.8a2.8 2.8 0 1 1 0-5.6 2.8 2.8 0 0 1 0 5.6z" fill="currentColor" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <g fill="currentColor">
            <ellipse cx="8.6" cy="6.4" rx="2.1" ry="2.9" />
            <ellipse cx="15.4" cy="6.4" rx="2.1" ry="2.9" />
            <ellipse cx="4.4" cy="11.4" rx="1.9" ry="2.6" />
            <ellipse cx="19.6" cy="11.4" rx="1.9" ry="2.6" />
            <path d="M12 11c-3 0-5.8 3.7-5.8 6.4 0 1.9 1.4 2.8 2.9 2.8 1.1 0 1.8-.6 2.9-.6s1.8.6 2.9.6c1.5 0 2.9-.9 2.9-2.8C17.8 14.7 15 11 12 11z" />
          </g>
        </svg>
      )}
    </span>
  );
}

/** Runs up from nothing when the finished page comes round, and back to nothing if you scroll up again. */
function Tally({ to, on }: { to: number; on: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const wait = on && !still() ? 450 : 0; // the profile is still scrolling back to its top
    const ms = on && !still() ? 2200 : 1;
    const tick = (now: number) => {
      const k = Math.max(0, Math.min(1, (now - start - wait) / ms));
      setN(on ? Math.round(to * (1 - (1 - k) ** 4)) : 0);
      if (on && k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, on]);
  return (
    <>
      <span aria-hidden="true">{n.toLocaleString("en-GB")}</span>
      <span className="visually-hidden">{(on ? to : 0).toLocaleString("en-GB")}</span>
    </>
  );
}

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
        if (el && el.getBoundingClientRect().top < line) n = i;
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
                <Link href={`/contact?for=${soon.for}&note=${encodeURIComponent(`Could you do the social media page for ${soon.soon === "trades" ? "trades" : `a ${soon.soon}`}?`)}`}>Ask me for it</Link>, or borrow
                this one. Most of it holds.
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
                  <div className={s.bar}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M15 4l-8 8 8 8" />
                    </svg>
                    <b className={cx(step < NAME && s.blank)}>{step >= NAME ? slug(name) : "username"}</b>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="3" />
                    </svg>
                  </div>
                  <div className={s.head}>
                    <span className={cx(s.ring, step >= LAST && s.ringOn)}>
                      <span className={s.nobody} aria-hidden="true">
                        <svg viewBox="0 0 24 24">
                          <circle cx="12" cy="9" r="4.4" />
                          <path d="M3.5 22c.6-5 4-7.4 8.5-7.4s7.9 2.4 8.5 7.400z" />
                        </svg>
                      </span>
                      <span className={cx(s.pop, step >= NAME && s.in)}>
                        <Avatar name={name} own={own} />
                      </span>
                    </span>
                    <dl className={s.stats}>
                      <div>
                        <dd>{up}</dd>
                        <dt>posts</dt>
                      </div>
                      <div>
                        <dd>
                          <Tally to={demo.followers} on={step >= LAST} />
                        </dd>
                        <dt>followers</dt>
                      </div>
                      <div>
                        <dd>
                          <Tally to={demo.following} on={step >= LAST} />
                        </dd>
                        <dt>following</dt>
                      </div>
                    </dl>
                  </div>
                </div>

                <div className={s.bio} data-at="bio">
                  <p className={cx(s.line, step >= BIO && s.in)}>
                    <b>
                      {name} | Coffee in {town}
                    </b>
                  </p>
                  {["Flat whites, matcha, things with butter in", "Look for the green tiles", "Open at eight, shut when the cake’s gone"].map((l) => (
                    <p key={l} className={cx(s.line, step >= BIO && s.in)}>
                      {l}
                    </p>
                  ))}
                  <p className={cx(s.line, s.url, step >= LINK && s.in)} data-at="link">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.200a4.5 4.5 0 0 0-6.4-6.400L12 5.600M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.200a4.5 4.5 0 0 0 6.4 6.400l1.2-1.2" />
                    </svg>
                    Menu, hours and how to find us
                  </p>
                </div>

                <div className={s.btns} aria-hidden="true">
                  <span>Follow</span>
                  <span>Message</span>
                  <span>Directions</span>
                </div>

                <ul className={s.covers} data-at="covers">
                  {covers.map((c, i) => (
                    <li key={c.label}>
                      <span className={s.hole}>
                        <span className={cx(s.pop, step >= COVERS && s.in)} style={{ transitionDelay: `${i * 70}ms` }}>
                          <Cover i={i} />
                        </span>
                      </span>
                      <span className={cx(step < COVERS && s.blank)}>{step >= COVERS ? c.label : "Cover"}</span>
                    </li>
                  ))}
                </ul>

                <div className={s.tabs} aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M4 4h16v16H4zM9.3 4v16M14.7 4v16M4 9.300h16M4 14.700h16" />
                  </svg>
                  <svg viewBox="0 0 24 24">
                    <path d="M4 4h16v16H4zM10 8.500v7l6-3.500z" />
                  </svg>
                </div>

                <div className={cx(s.grid, squint && step === at("squint") && s.squint)} data-at="grid">
                  {[0, 1, 2].map((r) => (
                    <div key={r} className={s.row} data-at={`row${r + 1}`}>
                      {posts.slice(r * 3, r * 3 + 3).map((p, k) => {
                        const i = r * 3 + k;
                        const on = i < up;
                        return (
                          <div key={p.id} className={s.cell}>
                            <span className={cx(s.job, step < ROW1 && s.jobOff)} aria-hidden="true">
                              {p.plan}
                            </span>
                            <button
                              type="button"
                              className={cx(s.tile, on && s.in)}
                              style={{ transitionDelay: on ? `${k * 90}ms` : "0ms" }}
                              disabled={!on}
                              aria-hidden={!on || undefined}
                              aria-label={`${p.alt} Open to see why it works.`}
                              onClick={() => setOpen(i)}
                            >
                              <PostArt id={p.id} />
                              {r === 0 && (
                                <svg viewBox="0 0 24 24" className={s.pin} aria-hidden="true">
                                  <path d="M14.5 2.500l7 7-2 1-3.5 3.5-.5 5-1.5 1.5-5-5L3 21.5 2.5 21l6-6-5-5L5 8.500l5-.5L13.5 4.500z" fill="currentColor" />
                                </svg>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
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
              </li>
            );
          })}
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
