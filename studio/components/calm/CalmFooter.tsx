import Link from "next/link";
import { about, calm, site } from "@/content";
import { Hours } from "../Resting";
import { Arrow } from "./bits";
import styles from "./calm.module.css";

export function CalmFooter() {
  return (
    <footer className={styles.foot} data-site-footer>
      <p className={styles.footCta}>{calm.cta}</p>
      <Link href="/contact" className={styles.btn}>
        Start your brief <Arrow className={styles.arrow} />
      </Link>
      <div className={styles.footCols}>
        <div>
          <p style={{ fontWeight: 600 }}>Reach out:</p>
          <p>
            <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
          </p>
          <p>Galicia, Spain · Working with the UK and Europe</p>
          <p>
            <Hours usual={calm.hours} />
          </p>
        </div>
        <nav aria-label="Footer" className={styles.footLinks}>
          <Link href="/#work">Work</Link>
          <Link href="/#plans">Plans</Link>
          <Link href="/templates">Make it yours</Link>
          <Link href="/social">Social media</Link>
          <Link href="/navbars">Nav bars</Link>
          <Link href="/footers">Footers</Link>
          <a href={site.portfolioUrl}>Portfolio ↗</a>
        </nav>
        <div className={styles.footIcons}>
          <a href={about.linkedin} aria-label="LinkedIn" target="_blank" rel="noreferrer">
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4V21H3zM9.5 9.75h3.8v1.6h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.6 4.77 6V21h-4v-5.1c0-1.22-.02-2.78-1.7-2.78-1.7 0-1.95 1.32-1.95 2.69V21h-4z"
              />
            </svg>
          </a>
          <a href={`mailto:${site.contactEmail}`} aria-label="Email Sam">
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 5.5h18v13H3zM3.5 6l8.5 7 8.5-7" fill="none" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </a>
        </div>
      </div>
      <div className={styles.footBottom}>
        <span>© {site.name} {new Date().getFullYear()}</span>
        <span>{site.conceptNote}</span>
      </div>
    </footer>
  );
}
