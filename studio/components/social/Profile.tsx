"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import { still } from "../navs/showpiece";
import { slug, type CoverIcon, type Trade } from "./data";
import { Hands, PostArt } from "./Posts";
import { Inch } from "./SalonPosts";
import { Turn } from "./TradesPosts";
import s from "./social.module.css";

// The made-up profile in pieces. The desktop phone stacks them all in one
// screen; phones lay them down the page with a note between each. `on` means
// the piece has been filled in.

export function Avatar({ t, name, own, className }: { t: Trade; name: string; own: boolean; className?: string }) {
  const initials = name
    .split(/\s+/)
    .filter((w) => !/^(the|and|&|of|a|for|at|in|on)$/i.test(w))
    .slice(0, 2)
    .map((w) => Array.from(w)[0]?.toUpperCase() ?? "")
    .join("");
  return (
    <span className={cx(s.avatar, className)} aria-hidden="true">
      {own ? <b>{initials || "?"}</b> : MARKS[t.id]}
    </span>
  );
}

const MARKS: Record<Trade["id"], ReactNode> = { coffee: <Hands h={10} m={45} ticks />, salon: <Inch />, trades: <Turn /> };

const ICONS: Record<CoverIcon, ReactNode> = {
  pin: <path d="M12 2.5a7 7 0 0 0-7 7c0 5 7 12 7 12s7-7 7-12a7 7 0 0 0-7-7zm0 9.8a2.8 2.8 0 1 1 0-5.6 2.8 2.8 0 0 1 0 5.6z" />,
  paw: (
    <>
      <ellipse cx="8.6" cy="6.4" rx="2.1" ry="2.9" />
      <ellipse cx="15.4" cy="6.4" rx="2.1" ry="2.9" />
      <ellipse cx="4.4" cy="11.4" rx="1.9" ry="2.6" />
      <ellipse cx="19.6" cy="11.4" rx="1.9" ry="2.6" />
      <path d="M12 11c-3 0-5.8 3.7-5.8 6.4 0 1.9 1.4 2.8 2.9 2.8 1.1 0 1.8-.6 2.9-.6s1.8.6 2.9.6c1.5 0 2.9-.9 2.9-2.8C17.8 14.7 15 11 12 11z" />
    </>
  ),
  tag: <path fillRule="evenodd" d="M3 4.5V12l9.3 9.3a1.6 1.6 0 0 0 2.3 0l6.7-6.700a1.6 1.6 0 0 0 0-2.300L12 3H4.500A1.5 1.5 0 0 0 3 4.500zM7.7 9.500a1.8 1.8 0 1 1 0-3.6 1.8 1.8 0 0 1 0 3.600z" />,
  clock: <path fillRule="evenodd" d="M12 2.500a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zm1.2 4v5.500h4.300v2.400h-6.700V6.500z" />,
  park: <path fillRule="evenodd" d="M6.5 3h6.800a5.9 5.9 0 0 1 0 11.800H9.800V21H6.500zm3.3 3v5.800h3.300a2.9 2.9 0 0 0 0-5.800z" />,
  calendar: <path fillRule="evenodd" d="M7 2.5h2.6V5h4.800V2.500H17V5h3.500v16h-17V5H7zM6 10.500V18.500h12v-8zm2 2h3.500V16H8z" />,
  shield: <path fillRule="evenodd" d="M12 2l8.500 3v6.500c0 5-3.500 8.700-8.500 10.500-5-1.800-8.500-5.500-8.500-10.500V5zm-1.300 14.200l6-6.200-1.800-1.700-4.200 4.300-1.900-1.900L7 12.500z" />,
};

function Cover({ c }: { c: Trade["covers"][number] }) {
  return (
    <span className={cx(s.cover, s[c.paint])}>
      {"img" in c ? (
        <img src={`/studio/media/${c.img}.webp`} alt="" />
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <g fill="currentColor">{ICONS[c.icon]}</g>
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

export function Top({ t, on, name, own, up, grown }: { t: Trade; on: boolean; name: string; own: boolean; up: number; grown: boolean }) {
  return (
    <>
      <div className={s.bar}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 4l-8 8 8 8" />
        </svg>
        <b className={cx(!on && s.blank)}>{on ? slug(name) : "username"}</b>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="3" />
        </svg>
      </div>
      <div className={s.head}>
        <span className={cx(s.ring, grown && s.ringOn)}>
          <span className={s.nobody} aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="9" r="4.4" />
              <path d="M3.5 22c.6-5 4-7.4 8.5-7.4s7.9 2.4 8.5 7.400z" />
            </svg>
          </span>
          <span className={cx(s.pop, on && s.in)}>
            <Avatar t={t} name={name} own={own} />
          </span>
        </span>
        <dl className={s.stats}>
          <div>
            <dd>{up}</dd>
            <dt>posts</dt>
          </div>
          <div>
            <dd>
              <Tally to={t.followers} on={grown} />
            </dd>
            <dt>followers</dt>
          </div>
          <div>
            <dd>
              <Tally to={t.following} on={grown} />
            </dd>
            <dt>following</dt>
          </div>
        </dl>
      </div>
    </>
  );
}

export function BioLines({ t, on, name, town }: { t: Trade; on: boolean; name: string; town: string }) {
  return (
    <>
      <p className={cx(s.line, on && s.in)}>
        <b>
          {name} | {t.is} in {town}
        </b>
      </p>
      {t.bio.map((l) => (
        <p key={l} className={cx(s.line, on && s.in)}>
          {l}
        </p>
      ))}
    </>
  );
}

export function BioLink({ t, on }: { t: Trade; on: boolean }) {
  return (
    <p className={cx(s.line, s.url, on && s.in)} data-at="link">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.200a4.5 4.5 0 0 0-6.4-6.400L12 5.600M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.200a4.5 4.5 0 0 0 6.4 6.400l1.2-1.2" />
      </svg>
      {t.link}
    </p>
  );
}

export function Buttons({ t }: { t: Trade }) {
  return (
    <div className={s.btns} aria-hidden="true">
      <span>Follow</span>
      <span>Message</span>
      <span>{t.third}</span>
    </div>
  );
}

export function Covers({ t, on }: { t: Trade; on: boolean }) {
  return (
    <ul className={s.covers} data-at="covers">
      {t.covers.map((c, i) => (
        <li key={c.label}>
          <span className={s.hole}>
            <span className={cx(s.pop, on && s.in)} style={{ transitionDelay: `${i * 70}ms` }}>
              <Cover c={c} />
            </span>
          </span>
          <span className={cx(!on && s.blank)}>{on ? c.label : "Cover"}</span>
        </li>
      ))}
    </ul>
  );
}

export function Tabs() {
  return (
    <div className={s.tabs} aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d="M4 4h16v16H4zM9.3 4v16M14.7 4v16M4 9.300h16M4 14.700h16" />
      </svg>
      <svg viewBox="0 0 24 24">
        <path d="M4 4h16v16H4zM10 8.500v7l6-3.500z" />
      </svg>
    </div>
  );
}

/** Three posts. `planned` shows what each one is for until it arrives. */
export function Row({ t, r, on, planned = true, onOpen }: { t: Trade; r: number; on: boolean; planned?: boolean; onOpen: (i: number) => void }) {
  return (
    <div className={s.row} data-at={`row${r + 1}`}>
      {t.posts.slice(r * 3, r * 3 + 3).map((p, k) => {
        const i = r * 3 + k;
        return (
          <div key={p.id} className={s.cell}>
            <span className={cx(s.job, !planned && s.jobOff)} aria-hidden="true">
              {p.plan}
            </span>
            <button
              type="button"
              className={cx(s.tile, on && s.in)}
              style={{ transitionDelay: on ? `${k * 90}ms` : "0ms" }}
              disabled={!on}
              aria-hidden={!on || undefined}
              aria-label={`${p.alt} Open to see why it works.`}
              onClick={() => onOpen(i)}
            >
              <PostArt of={t.id} id={p.id} />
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
  );
}
