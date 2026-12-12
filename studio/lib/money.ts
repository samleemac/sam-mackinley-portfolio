import { useCallback, useSyncExternalStore } from "react";

// Prices are set in euros. Visitors can see them in pounds instead: a rough
// guide, rounded to the nearest £10 (the nearest £1 under £50). Guide rate:
// the euro averaged 0.834 pounds in December 2026; check it every few months.
export const GBP_PER_EUR = 0.834;

export type Currency = "eur" | "gbp";

export function toGbp(eur: number): number {
  const gbp = eur * GBP_PER_EUR;
  return gbp >= 50 ? Math.round(gbp / 10) * 10 : Math.max(1, Math.round(gbp));
}

/** 1200 → "€1,200" or "£1,000". */
export function fmt(eur: number, currency: Currency): string {
  return currency === "gbp" ? `£${toGbp(eur).toLocaleString("en-GB")}` : `€${eur.toLocaleString("en-GB")}`;
}

/** Rewrites every euro amount in a label: "From €1,200, one-off" → "From £1,000, one-off". */
export function convertLabel(label: string, currency: Currency): string {
  if (currency === "eur") return label;
  return label.replace(/€([\d,]+)/g, (_, n: string) => fmt(Number(n.replace(/,/g, "")), "gbp"));
}

export function aboutGbp(eur: number): string {
  return fmt(eur, "gbp");
}

/** "€1,200" → "£1,000", "€250/mo" → "£210/mo". Null when there's no euro amount. */
export function gbpLabel(label: string): string | null {
  return /€[\d,]+/.test(label) ? convertLabel(label, "gbp") : null;
}

const UK_ZONES = ["Europe/London", "Europe/Belfast", "Europe/Jersey", "Europe/Guernsey", "Europe/Isle_of_Man"];

/** True when the device is set to UK time. Safe to call only in the browser. */
export function isUkTime() {
  try {
    return UK_ZONES.includes(Intl.DateTimeFormat().resolvedOptions().timeZone);
  } catch {
    return false;
  }
}

const noop = () => () => {};

/** True for visitors whose device is set to UK time. Always false on the server. */
export function useUkVisitor() {
  return useSyncExternalStore(noop, isUkTime, () => false);
}

/* ---------- The visitor's chosen currency, shared across the site ---------- */

const KEY = "sm-currency";
const EVENT = "sm-currency";

function readCurrency(): Currency {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "eur" || saved === "gbp") return saved;
  } catch {}
  // First visit: pounds for devices set to UK time, euros for everyone else.
  return isUkTime() ? "gbp" : "eur";
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function setCurrency(currency: Currency) {
  try {
    localStorage.setItem(KEY, currency);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

/** The visitor's currency (euros on the server) and a formatter for it. */
export function useCurrency() {
  const currency = useSyncExternalStore(subscribe, readCurrency, () => "eur" as Currency);
  const money = useCallback((eur: number) => fmt(eur, currency), [currency]);
  const label = useCallback((text: string) => convertLabel(text, currency), [currency]);
  return { currency, money, label, setCurrency };
}
