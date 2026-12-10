"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { VIEWS, VIEW_COOKIE, VIEW_MAX_AGE, type View } from "@/lib/view";
import { cx } from "@/lib/cx";
import styles from "./ViewSwitch.module.css";

function saveView(view: View) {
  document.cookie = `${VIEW_COOKIE}=${view}; path=/; max-age=${VIEW_MAX_AGE}; samesite=lax`;
}

/** Saves the choice, fades the page out and asks the server for the other view. */
export function useSwitchView(current: View) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    document.documentElement.removeAttribute("data-view-switching");
  }, [current]);

  function switchTo(view: View) {
    saveView(view);
    if (view === current) return;
    document.documentElement.setAttribute("data-view-switching", "");
    startTransition(() => router.refresh());
  }

  return { pending, switchTo };
}

type Props = {
  current: View;
  /** "bar" sits in a header or footer; "menu" fills a mobile menu row. */
  variant?: "bar" | "menu";
  className?: string;
  onSwitch?: () => void;
};

export function ViewSwitch({ current, variant = "bar", className, onSwitch }: Props) {
  const { pending, switchTo } = useSwitchView(current);

  return (
    <div
      role="group"
      aria-label="How to view this site"
      className={cx(styles.switch, variant === "menu" && styles.menu, className)}
      aria-busy={pending || undefined}
    >
      <span className={styles.label} aria-hidden="true">
        View
      </span>
      {VIEWS.map((view) => (
        <button
          key={view.id}
          type="button"
          className={cx(styles.option, view.id === current && styles.on)}
          aria-pressed={view.id === current}
          title={view.hint}
          onClick={() => {
            switchTo(view.id);
            onSwitch?.();
          }}
        >
          {view.label}
        </button>
      ))}
    </div>
  );
}

const HIDE_ON = [/^\/gate/, /^\/templates\/[^/]+$/];

/**
 * First visit only: a small card that asks how they'd like to see the site.
 * It never blocks the page, and any answer (including "Not now") is remembered.
 */
export function ViewChooser({ current }: { current: View }) {
  const pathname = usePathname();
  const { switchTo } = useSwitchView(current);
  const [open, setOpen] = useState(true);

  if (!open || HIDE_ON.some((pattern) => pattern.test(pathname))) return null;

  function pick(view: View) {
    switchTo(view);
    setOpen(false);
  }

  return (
    <aside className={styles.chooser} aria-labelledby="view-chooser-title">
      <p className={styles.chooserTitle} id="view-chooser-title">
        How would you like to see this site?
      </p>
      <div className={styles.choices}>
        {VIEWS.map((view) => (
          <button
            key={view.id}
            type="button"
            className={cx(styles.choice, view.id === current && styles.choiceOn)}
            onClick={() => pick(view.id)}
          >
            <span className={styles.choiceName}>{view.label}</span>
            <span className={styles.choiceHint}>{view.hint}</span>
          </button>
        ))}
      </div>
      <button type="button" className={styles.later} onClick={() => pick(current)}>
        Keep this one
      </button>
    </aside>
  );
}
