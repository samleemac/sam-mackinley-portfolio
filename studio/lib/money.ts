import { useSyncExternalStore } from "react";

// Prices are set in euros. Visitors in the UK also see a rounded guide in
// pounds. Guide rate: the euro averaged 0.834 pounds in December 2026; check
// it every few months.
export const GBP_PER_EUR = 0.834;

export function aboutGbp(eur: number): string {
  const gbp = eur * GBP_PER_EUR;
  const rounded = gbp >= 100 ? Math.round(gbp / 10) * 10 : Math.max(1, Math.round(gbp / 5) * 5);
  return `£${rounded.toLocaleString("en-GB")}`;
}

/** "€1,300" → "£1,080", "€250/mo" → "£210/mo". Null when there's no euro amount. */
export function gbpLabel(label: string): string | null {
  const match = label.match(/€([\d,]+)/);
  if (!match) return null;
  return label.replace(match[0], aboutGbp(Number(match[1].replace(/,/g, ""))));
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
