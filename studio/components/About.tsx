import { Button } from "@/components/Button";
import { PillTag } from "@/components/PillTag";
import { about, site } from "@/content";
import { Replies } from "./Resting";
import styles from "./About.module.css";

// Who you're buying from: a face, a short story, where and how fast.
export function About() {
  return (
    <section className="global-section" aria-labelledby="about-heading">
      <div className="container">
        <div className={styles.card}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a 14 KB square portrait, served as is */}
          <img
            className={styles.portrait}
            src={`/studio${about.portrait}`}
            alt="Sam MacKinley"
            width={264}
            height={264}
            decoding="async"
          />
          <div className={styles.copy}>
            <PillTag>{about.tag}</PillTag>
            <h2 id="about-heading" className={styles.title}>
              {about.title}
            </h2>
            <p className={styles.intro}>{about.intro}</p>
            <p className={styles.story}>{about.story}</p>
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
            <div className={styles.actions}>
              <Button href="/contact">Start a project</Button>
              <a className={styles.link} href={about.linkedin} target="_blank" rel="noreferrer noopener">
                My background on LinkedIn <span aria-hidden="true">↗</span>
              </a>
              <a className={styles.link} href={site.portfolioUrl}>
                Portfolio <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
