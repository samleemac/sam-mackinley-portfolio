import Link from "next/link";
import styles from "./TemplatePills.module.css";

export type TemplatePage = "homepage" | "navbars" | "footers";

const PILLS: { id: TemplatePage; href: string; label: string }[] = [
  { id: "homepage", href: "/templates", label: "Your homepage" },
  { id: "navbars", href: "/navbars", label: "Nav bars" },
  { id: "footers", href: "/footers", label: "Footers" },
];

// Small line drawings: a whole page, a page with its bar on top, a page with its footer.
function Glyph({ id }: { id: TemplatePage }) {
  return (
    <svg className={styles.glyph} viewBox="0 0 28 22" aria-hidden="true">
      <rect x="1" y="1" width="26" height="20" rx="4" fill="none" stroke="currentColor" strokeWidth="1.6" />
      {id === "homepage" ? (
        <>
          <rect x="5" y="5" width="18" height="2.4" rx="1.2" fill="currentColor" />
          <rect x="5" y="10" width="11" height="7" rx="1.6" fill="currentColor" opacity=".55" />
          <rect x="18" y="10" width="5" height="3" rx="1" fill="currentColor" opacity=".55" />
          <rect x="18" y="14" width="5" height="3" rx="1" fill="currentColor" opacity=".55" />
        </>
      ) : id === "navbars" ? (
        <>
          <path d="M1 7h26" stroke="currentColor" strokeWidth="1.6" />
          <rect x="4.5" y="3.2" width="5" height="1.8" rx=".9" fill="currentColor" />
          <rect x="16" y="3.2" width="3" height="1.8" rx=".9" fill="currentColor" opacity=".55" />
          <rect x="20.5" y="3.2" width="3" height="1.8" rx=".9" fill="currentColor" opacity=".55" />
        </>
      ) : (
        <>
          <path d="M1 14h26" stroke="currentColor" strokeWidth="1.6" />
          <rect x="4.5" y="16.6" width="6" height="1.8" rx=".9" fill="currentColor" />
          <rect x="14" y="16.6" width="9.5" height="1.8" rx=".9" fill="currentColor" opacity=".55" />
        </>
      )}
    </svg>
  );
}

// The three ways into the templates: build a whole homepage, or try one piece.
export function TemplatePills({ current }: { current: TemplatePage }) {
  return (
    <nav className={styles.pills} aria-label="Templates">
      {PILLS.map((pill) => (
        <Link
          key={pill.id}
          href={pill.href}
          className={styles.pill}
          aria-current={pill.id === current ? "page" : undefined}
        >
          <Glyph id={pill.id} />
          {pill.label}
        </Link>
      ))}
    </nav>
  );
}
