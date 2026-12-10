"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { calm, site } from "@/content";
import { cx } from "@/lib/cx";
import type { View } from "@/lib/view";
import { ViewSwitch } from "@/components/ViewSwitch";
import styles from "./calm.module.css";

export function CalmHeader({ view }: { view: View }) {
  const pathname = usePathname();
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const home = pathname === "/";

  useEffect(() => {
    setOpen(false); // eslint-disable-line react-hooks/set-state-in-effect -- close the menu after navigating
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // The template demo pages are full-screen previews with their own bar.
  if (/^\/templates\/[^/]+$/.test(pathname)) return null;

  const href = (target: string) => (target.startsWith("#") && !home ? `/${target}` : target);
  const links = calm.nav.map((item) => (
    <Link key={item.label} href={href(item.href)} onClick={() => setOpen(false)}>
      {item.label}
    </Link>
  ));

  return (
    <header className={cx(styles.head, home && styles.headOver, open && styles.headOpen)}>
      <Link href="/contact" className={styles.status}>
        <span className={styles.dot} aria-hidden="true" />
        {calm.status}
      </Link>
      <Link href="/" className={styles.logo}>
        {site.name}
      </Link>
      <div className={styles.headRight}>
        <nav aria-label="Primary" className={styles.headNav}>
          {links}
        </nav>
        <ViewSwitch current={view} />
      </div>
      <button
        type="button"
        className={styles.menuBtn}
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? (
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M3 3l14 14M17 3L3 17" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        ) : (
          <svg width="24" height="14" viewBox="0 0 24 14" aria-hidden="true">
            <path d="M0 1h24M0 7h24M0 13h24" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        )}
      </button>
      {open && (
        <nav id={menuId} aria-label="Menu" className={styles.menuPanel}>
          {links}
          <ViewSwitch current={view} variant="menu" />
        </nav>
      )}
    </header>
  );
}
