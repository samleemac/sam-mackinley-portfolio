"use client";

import Link from "next/link";
import { offer } from "@/content";
import { cx } from "@/lib/cx";
import { useCurrency } from "@/lib/money";
import { CurrencySwitch } from "@/components/Money";
import styles from "./ShoutOut.module.css";

/** "€1,200" crossed out, then "€600" with a little sticker. */
export function HalfPrice({ eur, suffix = "", className, small }: { eur: number; suffix?: string; className?: string; small?: boolean }) {
  const { money } = useCurrency();
  return (
    <span className={cx(styles.half, small && styles.halfSmall, className)}>
      <s aria-label={`was ${money(eur)}${suffix}`}>
        {money(eur)}
        {suffix}
      </s>{" "}
      <b>
        {money(Math.round(eur / 2))}
        {suffix}
      </b>
      <span className={styles.tag}>with a shout-out</span>
    </span>
  );
}

const claimHref = `/contact?note=${encodeURIComponent(offer.claimNote)}`;

/** The offer, explained: on the homepage (both views). */
export function ShoutOut({ tone = "playful" }: { tone?: "playful" | "calm" }) {
  return (
    <section id={offer.id} className={cx(styles.wrap, tone === "calm" && styles.calm)} aria-labelledby="shout-out-title">
      <div className={styles.card}>
        <span className={styles.sticker} aria-hidden="true">
          <b>50%</b>
          <span>off</span>
        </span>
        <div className={styles.head}>
          <p className={styles.kick}>An offer, while it lasts</p>
          <h2 id="shout-out-title" className={styles.title}>
            {offer.name}
          </h2>
          <p className={styles.lede}>{offer.lede}</p>
          <div className={styles.prices}>
            <HalfPrice eur={500} />
            <span className={styles.priceName}>One-page site</span>
            <HalfPrice eur={1200} />
            <span className={styles.priceName}>Full website</span>
          </div>
          <p className={styles.partner}>{offer.partner}</p>
          <div className={styles.acts}>
            <Link href={claimHref} className={styles.claim}>
              I&rsquo;ll give you a shout-out <span aria-hidden="true">→</span>
            </Link>
            <CurrencySwitch />
          </div>
        </div>

        <ol className={styles.steps}>
          {offer.steps.map((step, i) => (
            <li key={step.title}>
              <i>{i + 1}</i>
              <b>{step.title}</b>
              <span>{step.body}</span>
            </li>
          ))}
        </ol>

        <div className={styles.rules}>
          <p className={styles.rulesHead}>The small print, kept simple</p>
          <ul>
            {offer.rules.map((rule) => (
              <li key={rule.title}>
                <b>{rule.title}.</b> {rule.body}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
