"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useSyncExternalStore, type CSSProperties } from "react";
import { nav, site } from "@/content";
import { REST, resting } from "@/lib/rest";
import { Logo } from "./Logo";
import "./site-footer.css";

// Client sites on the wall behind the curtain (screenshots in public/stack).
const WALL = [
  { name: "Elle Vie", img: "ellevie" },
  { name: "James Agro", img: "james" },
  { name: "Routes2Change", img: "routes2change" },
  { name: "Recipy", img: "recipy" },
  { name: "Gijs Running", img: "gijs" },
  { name: "Wrangle & Bloom", img: "wrangle" },
  { name: "Yoyogi", img: "yoyogi" },
  { name: "Ostara East", img: "ostara" },
];
const ROWS = [
  [0, 1, 2, 7, 3, 4, 5, 6],
  [4, 6, 7, 1, 5, 0, 3, 2],
  [2, 5, 3, 0, 6, 1, 7, 4],
];
const ROW_SECONDS = [90, 110, 80];

const RECENT = [
  { name: "Elle Vie", href: "https://www.elleviebelper.co.uk" },
  { name: "James Agro", href: "https://james-agro-website.vercel.app" },
  { name: "Ostara East", href: "https://www.ostaraeast.co.uk" },
  { name: "Routes2Change", href: "https://www.routes2change.co.uk" },
  { name: "Wrangle & Bloom", href: "https://wrangle-and-bloom-website.vercel.app/index.html" },
  { name: "Yoyogi (concept)", href: "https://yoyogimadrid.vercel.app" },
  { name: "Recipy", href: "https://recipy-henna.vercel.app" },
];

const HEADLINE = ["Your", "site", "is", "next."];

// Studio hours: weekdays 9 to 6, Spain time.
function studioNow(): string {
  const d = new Date();
  const timeZone = "Europe/Madrid";
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(d);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const weekday = get("weekday");
  const hour = Number(get("hour")) + Number(get("minute")) / 60;
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(d);
  if (resting(d)) return `0|Relaxing for Christmas and New Year · back ${REST.back}`;
  const workday = ["Mon", "Tue", "Wed", "Thu", "Fri"].includes(weekday);
  if (workday && hour >= 9 && hour < 18) return `1|In the studio now · ${time} in Spain`;
  if (workday && hour < 9) return `0|${time} in Spain · in from 9`;
  if (workday && weekday !== "Fri") return `0|${time} in Spain · back tomorrow at 9`;
  return `0|${time} in Spain · back on Monday at 9`;
}

function subscribeClock(onChange: () => void) {
  const id = window.setInterval(onChange, 30000);
  return () => window.clearInterval(id);
}

export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const now = useSyncExternalStore(subscribeClock, studioNow, () => "");
  const [inNow, nowText] = now ? now.split("|") : ["0", ""];

  // The curtain: how far the page has lifted off the wall drives the wall's drift,
  // the headline fading in and whether the wall's rows are moving.
  useEffect(() => {
    const foot = ref.current;
    if (!foot) return;
    const cta = foot.querySelector<HTMLElement>(".sr-cta");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const update = () => {
      raf = 0;
      if (!cta) return;
      const lifted = reduce ? 1 : Math.min(1, Math.max(0, 1 - cta.getBoundingClientRect().top / window.innerHeight));
      foot.style.setProperty("--p", lifted.toFixed(3));
      foot.style.setProperty("--q", reduce ? "1" : Math.min(1, Math.max(0, (lifted - 0.2) / 0.6)).toFixed(3));
      foot.style.setProperty("--play", lifted > 0.005 && !reduce ? "running" : "paused");
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <footer ref={ref} className="site-foot" data-site-footer>
      <div className="sr-bg" aria-hidden="true">
        <div className="sr-wall">
          {ROWS.map((row, r) => (
            <div
              key={r}
              className={r % 2 ? "sr-row rev" : "sr-row"}
              style={{ "--dur": `${ROW_SECONDS[r]}s` } as CSSProperties}
            >
              {[...row, ...row].map((j, k) => (
                <div className="sr-card" key={k}>
                  <i>
                    <b />
                    <b />
                    <b />
                  </i>
                  {/* eslint-disable-next-line @next/next/no-img-element -- small pre-sized webp screenshots */}
                  <img src={`/studio/stack/${WALL[j].img}.webp`} alt="" loading="lazy" decoding="async" />
                  <em>{WALL[j].name}</em>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section className="sr-cta" aria-labelledby="sr-h">
        <small>Sites from the studio</small>
        <h2 id="sr-h">
          {HEADLINE.map((word, i) => (
            <Fragment key={word}>
              {i > 0 ? " " : null}
              <span style={{ "--d": i / 10 } as CSSProperties}>{word}</span>
            </Fragment>
          ))}
        </h2>
        <p>Built properly, looked after every month, and yours to grow.</p>
        {/* A plain link: the stack page rewrites its href to carry the visitor's picks. */}
        <a className="sf-btn" id="sr-go" href="/studio/contact">
          Start a project
        </a>
      </section>

      <div className="sf">
        <div className="sf-in">
          <div className="sf-brand">
            <Link className="sf-logo" href="/">
              <Logo label={site.shortName} onSight />
            </Link>
            <p>Websites for owner-run businesses: designed, built and looked after.</p>
            <span className={inNow === "1" ? "sf-now in" : "sf-now"} data-empty={nowText ? undefined : ""} aria-live="polite">
              <i aria-hidden="true" />
              <span>{nowText}</span>
            </span>
            <div className="sf-go">
              <figure className="sf-mini" id="sf-mini" aria-hidden="true" hidden>
                <div className="sk sf-mini-vp" />
              </figure>
              <div className="sf-go-t">
                <p className="sf-mini-cap" id="sf-mini-cap" hidden />
                <a className="sf-btn" id="sf-send" href="/studio/contact">
                  Start a project
                </a>
              </div>
            </div>
          </div>

          <nav className="sf-cols" aria-label="Footer">
            <div>
              <p>Recent work</p>
              {RECENT.map((item) => (
                <a key={item.href} href={item.href} target="_blank" rel="noreferrer noopener">
                  {item.name}
                </a>
              ))}
            </div>
            <div>
              <p>On the site</p>
              {nav
                .filter((item) => !item.href.startsWith("http"))
                .map((item) => (
                  <Link key={item.href} href={item.href.startsWith("#") ? `/${item.href}` : item.href}>
                    {item.label}
                  </Link>
                ))}
              <Link href="/navbars">Nav bars</Link>
              <Link href="/footers">Footers</Link>
              <Link href="/contact">Contact</Link>
            </div>
            <div>
              <p>{site.name}</p>
              <a href={site.portfolioUrl}>Portfolio</a>
              <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
            </div>
          </nav>

          <div className="sf-legal">
            <span>© {new Date().getFullYear()} {site.name} · Galicia, Spain</span>
            <span>{site.conceptNote}</span>
            <Link className="sf-more" href="/footers">
              This footer is one of six. Pick one for your site
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
