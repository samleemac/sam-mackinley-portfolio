import Link from "next/link";
import { Glide } from "@/components/details";
import styles from "./TemplatePills.module.css";

export type TemplatePage = "build" | "homepage" | "landing" | "navbars" | "footers" | "transitions" | "features" | "cards" | "heroes" | "how" | "testimonials" | "faqs" | "abouts" | "pricing" | "contacts";

const PILLS: { id: TemplatePage; href: string; label: string }[] = [
  { id: "build", href: "/build", label: "Build your site" },
  { id: "homepage", href: "/templates", label: "Your homepage" },
  { id: "landing", href: "/landing-pages", label: "Landing pages" },
  { id: "navbars", href: "/navbars", label: "Nav bars" },
  { id: "heroes", href: "/heroes", label: "Heroes" },
  { id: "footers", href: "/footers", label: "Footers" },
  { id: "transitions", href: "/transitions", label: "Transitions" },
  { id: "features", href: "/features", label: "Features" },
  { id: "cards", href: "/card-interactions", label: "Card interactions" },
  { id: "how", href: "/how-it-works", label: "How it works" },
  { id: "testimonials", href: "/testimonials", label: "Testimonials" },
  { id: "abouts", href: "/about-pages", label: "About and team" },
  { id: "pricing", href: "/pricing-sections", label: "Pricing" },
  { id: "faqs", href: "/faqs", label: "FAQs" },
  { id: "contacts", href: "/contact-pages", label: "Contact pages" },
];

// Small line drawings: a whole page, a page with its bar on top, a page with
// its footer, and a page with the next one rising over it.
function Glyph({ id }: { id: TemplatePage }) {
  return (
    <svg className={styles.glyph} viewBox="0 0 28 22" aria-hidden="true">
      <rect x="1" y="1" width="26" height="20" rx="4" fill="none" stroke="currentColor" strokeWidth="1.6" />
      {id === "build" ? (
        <>
          <rect x="5" y="4.5" width="18" height="2.6" rx="1.3" fill="currentColor" />
          <rect x="5" y="9.7" width="18" height="2.6" rx="1.3" fill="currentColor" opacity=".55" />
          <rect x="5" y="14.9" width="18" height="2.6" rx="1.3" fill="currentColor" />
        </>
      ) : id === "homepage" ? (
        <>
          <rect x="5" y="5" width="18" height="2.4" rx="1.2" fill="currentColor" />
          <rect x="5" y="10" width="11" height="7" rx="1.6" fill="currentColor" opacity=".55" />
          <rect x="18" y="10" width="5" height="3" rx="1" fill="currentColor" opacity=".55" />
          <rect x="18" y="14" width="5" height="3" rx="1" fill="currentColor" opacity=".55" />
        </>
      ) : id === "landing" ? (
        <>
          <rect x="1" y="1" width="26" height="20" rx="4" fill="currentColor" opacity=".55" />
          <path d="M14 5.4 V15 M10 11.4 L14 15.6 L18 11.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : id === "navbars" ? (
        <>
          <path d="M1 7h26" stroke="currentColor" strokeWidth="1.6" />
          <rect x="4.5" y="3.2" width="5" height="1.8" rx=".9" fill="currentColor" />
          <rect x="16" y="3.2" width="3" height="1.8" rx=".9" fill="currentColor" opacity=".55" />
          <rect x="20.5" y="3.2" width="3" height="1.8" rx=".9" fill="currentColor" opacity=".55" />
        </>
      ) : id === "heroes" ? (
        <>
          <rect x="1" y="1" width="26" height="12" rx="4" fill="currentColor" opacity=".55" />
          <rect x="5" y="15.5" width="11" height="2.4" rx="1.2" fill="currentColor" />
          <rect x="18" y="15" width="5.5" height="3.4" rx="1.7" fill="currentColor" />
        </>
      ) : id === "how" ? (
        <>
          <circle cx="7.5" cy="11" r="2.4" fill="currentColor" />
          <circle cx="14" cy="11" r="2.4" fill="currentColor" opacity=".55" />
          <circle cx="20.5" cy="11" r="2.4" fill="currentColor" opacity=".55" />
          <path d="M9.9 11h1.7M16.4 11h1.7" stroke="currentColor" strokeWidth="1.4" />
        </>
      ) : id === "testimonials" ? (
        <>
          <path d="M7 8.5h4v3.4c0 2-1.2 3.4-3.2 3.9l-.5-1.2c1-.4 1.6-1.1 1.7-2.2H7Z" fill="currentColor" />
          <path d="M15.5 8.5h4v3.4c0 2-1.2 3.4-3.2 3.9l-.5-1.2c1-.4 1.6-1.1 1.7-2.2h-2Z" fill="currentColor" opacity=".55" />
        </>
      ) : id === "faqs" ? (
        <>
          <path d="M11 8.7a3 3 0 1 1 4.4 2.7c-.9.5-1.4 1-1.4 2" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          <circle cx="14" cy="16.4" r="1.25" fill="currentColor" />
        </>
      ) : id === "abouts" ? (
        <>
          <circle cx="10" cy="8.6" r="2.7" fill="currentColor" />
          <path d="M4.8 17.6c.3-3 2.4-4.7 5.2-4.7s4.9 1.7 5.2 4.7Z" fill="currentColor" />
          <circle cx="18.6" cy="9.4" r="2.2" fill="currentColor" opacity=".55" />
          <path d="M16.9 13.5c3.4-.7 6 1 6.4 4.1h-6.2" fill="currentColor" opacity=".55" />
        </>
      ) : id === "pricing" ? (
        <>
          <path d="M5.5 11 L12 4.8 H21 A1.6 1.6 0 0 1 22.6 6.4 V15.6 A1.6 1.6 0 0 1 21 17.2 H12 Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="11.4" cy="11" r="1.3" fill="currentColor" />
          <path d="M15.6 9.2 H19.6 M15.6 12.8 H18.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </>
      ) : id === "contacts" ? (
        <>
          <rect x="5" y="5" width="18" height="12" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M5.5 6 L14 12 L22.5 6" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </>
      ) : id === "cards" ? (
        <>
          <rect x="4.6" y="6.4" width="8" height="10" rx="1.6" fill="currentColor" opacity=".55" />
          <path d="M16.6 4.4h5.2a1.6 1.6 0 0 1 1.6 1.6v7l-3.6 3.6h-3.2a1.6 1.6 0 0 1-1.6-1.6V6a1.6 1.6 0 0 1 1.6-1.6Z" fill="currentColor" />
        </>
      ) : id === "features" ? (
        <>
          <rect x="4.5" y="5" width="8" height="8" rx="1.4" fill="currentColor" opacity=".55" />
          <path d="M16 8 L16 18 L18.6 15.6 L20.4 19.4 L22 18.6 L20.2 14.9 L23.6 14.6 Z" fill="currentColor" />
        </>
      ) : id === "transitions" ? (
        <>
          <path d="M1 13.5 C8 9.5 20 9.5 27 13.5 V17 a4 4 0 0 1 -4 4 H5 a4 4 0 0 1 -4 -4Z" fill="currentColor" opacity=".55" />
          <rect x="5" y="4.5" width="10" height="2.4" rx="1.2" fill="currentColor" />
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

// The ways into the templates: build a whole homepage, or try one piece.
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
      <Glide pick="[aria-current]" memo="templates" />
    </nav>
  );
}
