/* eslint-disable @next/next/no-img-element -- small screenshots served as they are, like About's portrait */
import Link from "next/link";
import { about, calm, faqs, hero, process, quote, reviews, testimonial, work } from "@/content";
import { Replies } from "../Resting";
import { MoneyLabel } from "@/components/Money";
import { HalfPrice, LaunchPartners } from "@/components/LaunchPartners";
import { cx } from "@/lib/cx";
import { Arrow, asset } from "./bits";
import { ParallaxPhoto, Rail, Reviews } from "./CalmInteractive";
import styles from "./calm.module.css";

const allReviews = [
  { text: testimonial.paragraphs[0], name: testimonial.name, role: testimonial.role },
  { text: quote.text, name: quote.name, role: quote.role },
  ...reviews.map(({ text, name, role }) => ({ text, name, role })),
];

export function CalmHome() {
  const projects = work.filter((item) => item.gallery);

  return (
    <div className={styles.page}>
      <main id="main">
        {/* Hero */}
        <section className={styles.hero} aria-labelledby="calm-hero">
          <ParallaxPhoto src={asset(calm.heroPhoto)} className={styles.heroBg} />
          <div className={styles.heroTop}>
            <h1 id="calm-hero" className={styles.heroTitle}>
              {hero.titleLine1}
              <em>{hero.titleLine2}</em>
            </h1>
            <div className={styles.heroSide}>
              <p className={styles.lede}>
                {hero.lede} {hero.proof}
              </p>
              <div className={styles.heroActions}>
                <Link href="/contact" className={styles.btn}>
                  {hero.ctaLabel} <Arrow className={styles.arrow} />
                </Link>
                <a href="#work" className={styles.textLink}>
                  {hero.workLink}
                </a>
              </div>
              <p className={styles.starts}>
                <span className={styles.startsLabel}>{hero.ask}</span>{" "}
                {hero.starts.map((start, i) => (
                  <span key={start.for}>
                    {i > 0 && " · "}
                    <Link href={`/contact?for=${start.for}`}>{start.label.charAt(0).toLowerCase() + start.label.slice(1)}</Link>
                  </span>
                ))}
              </p>
            </div>
          </div>
          <div className={styles.strip}>
            {calm.strip.map((shot) => (
              <img
                key={shot.src}
                src={asset(shot.src)}
                alt={shot.alt}
                style={{ aspectRatio: shot.ratio }}
                loading="lazy"
              />
            ))}
          </div>
        </section>

        {/* Latest work */}
        <section id="work" aria-labelledby="calm-work" className={cx(styles.rule, styles.projects)}>
          <div className={styles.sectionHead}>
            <h2 id="calm-work" className={styles.serifTitle}>
              Latest work
            </h2>
          </div>
          {projects.map((item) => {
            const g = item.gallery!;
            return (
              <article key={item.title} className={styles.project} data-total={String(projects.length).padStart(2, "0")}>
                <Rail
                  label={item.title}
                  head={
                    <div className={styles.projectText}>
                      <h3 className={styles.h3}>{item.title}</h3>
                      <p className={styles.lede}>{item.note}</p>
                      <p className={styles.small}>
                        {item.meta}
                        <br />
                        <a href={item.href} className={styles.textLink} target="_blank" rel="noreferrer">
                          Visit site ↗
                        </a>
                      </p>
                    </div>
                  }
                >
                  <div className={styles.tileHome}>
                    <img src={asset(item.image)} alt={`${item.title} homepage`} loading="lazy" />
                  </div>
                  <div className={cx(styles.tilePhone, styles[`tint_${g.tint}`])}>
                    <img src={asset(g.phone)} alt={`${item.title} on a phone`} loading="lazy" />
                  </div>
                  <div className={styles.tileInner}>
                    <img src={asset(g.inner)} alt={`${item.title}, further down the page`} loading="lazy" />
                  </div>
                </Rail>
              </article>
            );
          })}
          <div className={styles.yours}>
            <div className={styles.projectText}>
              <h3 className={styles.h3}>{calm.makeYours.title}</h3>
              <p className={styles.lede}>{calm.makeYours.body}</p>
            </div>
            <Link href="/templates" className={styles.btnGhost}>
              {calm.makeYours.cta} <Arrow className={styles.arrow} />
            </Link>
          </div>
        </section>

        {/* Reviews */}
        <section aria-label="Client reviews" className={cx(styles.reviews, styles.rule)}>
          <div className={styles.phones} aria-hidden="true">
            <img src={asset("/work/ellevie-phone.jpg")} alt="" loading="lazy" />
            <img src={asset("/work/routes2change-phone.jpg")} alt="" loading="lazy" />
            <img src={asset("/work/recipy-phone.jpg")} alt="" loading="lazy" />
          </div>
          <Reviews reviews={allReviews} />
        </section>

        {/* Ways to work together */}
        <section id="plans" aria-labelledby="calm-plans">
          <div className={styles.sectionHead}>
            <h2 id="calm-plans" className={styles.serifTitle}>
              Ways to work together
            </h2>
          </div>
          <div className={styles.ways}>
            {calm.ways.map((way) => (
              <div key={way.plan} className={styles.way}>
                <p className={styles.when}>{way.when}</p>
                <h3 className={styles.h3}>{way.name}</h3>
                <p className={styles.wayBody}>{way.body}</p>
                <p className={styles.price}>
                  <MoneyLabel text={way.price} />
                </p>
                <p className={styles.wayShout}>
                  {way.plan === "partner" ? "First 12 months " : ""}
                  <HalfPrice eur={Number(way.amount.replace(/[^\d]/g, ""))} small />
                </p>
                <Link href={`/contact?plan=${way.plan}`} className={styles.btnGhost}>
                  {way.cta} <Arrow className={styles.arrow} />
                </Link>
              </div>
            ))}
          </div>
          <p className={cx(styles.terms, styles.rule)}>{calm.terms}</p>
        </section>

        <LaunchPartners tone="calm" />

        {/* How it runs */}
        <section id="process" aria-labelledby="calm-process" className={cx(styles.section, styles.rule)}>
          <h2 id="calm-process" className={styles.serifTitle}>
            How it runs
          </h2>
          <ol className={styles.stages}>
            {process.stages.map((stage, i) => (
              <li key={stage.id}>
                <span className={styles.when}>{["First", "Then", "Next", "Last"][i] ?? `Step ${i + 1}`}</span>
                <h3 className={styles.h3}>{stage.title}</h3>
                <p className={styles.lede}>{stage.sam}</p>
                <p className={styles.small}>You: {stage.you}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* About */}
        <section aria-labelledby="calm-about" className={cx(styles.section, styles.split, styles.rule)}>
          <div className={styles.projectText}>
            <img className={styles.portrait} src={asset(about.portrait)} alt="Sam MacKinley" />
            <h2 id="calm-about" className={styles.sansTitle}>
              {about.title}
            </h2>
            <p className={styles.lede}>{about.intro}</p>
            <p className={styles.lede}>{about.story}</p>
            <p className={styles.small}>
              <a href={about.linkedin} className={styles.textLink} target="_blank" rel="noreferrer">
                LinkedIn ↗
              </a>
            </p>
          </div>
          <dl className={styles.facts}>
            {about.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>
                  <Replies>{fact.value}</Replies>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* FAQ */}
        <section aria-labelledby="calm-faq" className={styles.section}>
          <h2 id="calm-faq" className={styles.serifTitle}>
            Before you write
          </h2>
          <div className={styles.faq}>
            {faqs.map((item, i) => (
              <details key={item.q} open={i === 0}>
                <summary>{item.q}</summary>
                <p>
                  <Replies>{item.a}</Replies>
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

