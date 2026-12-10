"use client";

import Image from "next/image";
import { Fragment, useState, type ReactNode } from "react";
import { PillTag } from "@/components/PillTag";
import { quote, reviews, testimonial, work } from "@/content";
import { cx } from "@/lib/cx";
import styles from "./Quote.module.css";

const siteFor = (title: string) => work.find((item) => item.title === title);
const host = (href: string) =>
  href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "");

/** Underline each theme phrase found in the paragraph; the text itself is untouched. */
function markUp(paragraph: string): ReactNode[] {
  const hits = testimonial.themes
    .map((theme) => ({ theme, at: paragraph.indexOf(theme.phrase) }))
    .filter((hit) => hit.at !== -1)
    .sort((a, b) => a.at - b.at);

  const out: ReactNode[] = [];
  let cursor = 0;
  for (const { theme, at } of hits) {
    if (at < cursor) continue;
    out.push(<Fragment key={`t-${cursor}`}>{paragraph.slice(cursor, at)}</Fragment>);
    out.push(
      <mark key={theme.id} className={styles.mark}>
        {theme.phrase}
      </mark>,
    );
    cursor = at + theme.phrase.length;
  }
  out.push(<Fragment key="end">{paragraph.slice(cursor)}</Fragment>);
  return out;
}

function SiteStrip({
  title,
  label,
  light,
}: {
  title: string;
  label: string;
  light?: boolean;
}) {
  const site = siteFor(title);
  if (!site) return null;
  return (
    <a
      href={site.href}
      target="_blank"
      rel="noreferrer noopener"
      className={cx(styles.site, light && styles.siteLight)}
    >
      <span className={styles.siteShot}>
        <Image src={site.image} alt="" fill sizes="(max-width: 1024px) 40vw, 18rem" className={styles.siteImg} />
      </span>
      <span className={styles.siteText}>
        <span className={styles.siteLabel}>{label}</span>
        <span className={styles.siteName}>
          {site.live ? host(site.href) : site.title} <span aria-hidden="true">↗</span>
        </span>
      </span>
    </a>
  );
}

export function Quote() {
  const [open, setOpen] = useState(false);

  return (
    <section className="global-section" aria-labelledby="reviews-heading">
      <div className="container">
        <header className={styles.header}>
          <div className={styles.tag}>
            <PillTag>Reviews</PillTag>
          </div>
          <h2 id="reviews-heading" className={`display-lg ${styles.heading}`}>
            In their words
          </h2>
          <p className={`body-lg ${styles.lede}`}>
            Unedited, from clients — next to the sites they got.
          </p>
        </header>

        <div className={styles.grid}>
          <figure className={styles.punch}>
            <span className={styles.bigQuote} aria-hidden="true">
              “
            </span>
            <blockquote className={styles.punchText}>
              <p>{quote.text}</p>
            </blockquote>
            <figcaption className={styles.who}>
              <span className={styles.avatar} aria-hidden="true">
                {quote.name.charAt(0)}
              </span>
              <span>
                <span className={styles.name}>{quote.name}</span>
                <span className={styles.role}>{quote.role}</span>
              </span>
            </figcaption>
            <SiteStrip title={quote.site} label="The site he’s talking about" />
          </figure>

          <figure className={styles.letter}>
            <blockquote className={styles.letterText} id="paula-review">
              {testimonial.paragraphs.slice(0, open ? undefined : 1).map((paragraph) => (
                <p key={paragraph}>{markUp(paragraph)}</p>
              ))}
            </blockquote>
            <button
              type="button"
              className={styles.readMore}
              aria-expanded={open}
              aria-controls="paula-review"
              onClick={() => setOpen((now) => !now)}
            >
              {open ? "Show less" : `Read all of ${testimonial.name.split(" ")[0]}’s review`}
            </button>

            <figcaption className={styles.who}>
              <span className={cx(styles.avatar, styles.avatarLight)} aria-hidden="true">
                {testimonial.name.charAt(0)}
              </span>
              <span>
                <span className={styles.name}>{testimonial.name}</span>
                <span className={styles.role}>{testimonial.role}</span>
              </span>
            </figcaption>
            <SiteStrip title={testimonial.site} label="The site she’s talking about" light />
          </figure>
        </div>

        <ul className={styles.more}>
          {reviews.map((review) => (
            <li key={review.name}>
              <figure className={styles.card}>
                <span className={styles.cardMark} aria-hidden="true">
                  “
                </span>
                <blockquote className={styles.cardText}>
                  <p>{review.text}</p>
                </blockquote>
                <figcaption className={styles.who}>
                  <span className={cx(styles.avatar, styles.avatarLight)} aria-hidden="true">
                    {review.name.charAt(0)}
                  </span>
                  <span>
                    <span className={styles.name}>{review.name}</span>
                    <span className={styles.role}>{review.role}</span>
                  </span>
                </figcaption>
                <SiteStrip title={review.site} label="The site" light />
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
