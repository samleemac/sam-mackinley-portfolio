"use client";

import { useSyncExternalStore } from "react";

/**
 * Time off. Both days count, by the date in Spain, and everything goes back to
 * normal by itself the day after. For the next break change these, and the same
 * three in the portfolio's index.html (search for REST).
 */
export const REST = { from: "2026-12-25", to: "2027-01-03", back: "Monday 4 January" };

export function resting(d = new Date()) {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(d);
  return day >= REST.from && day <= REST.to;
}

const tick = (cb: () => void) => {
  const id = window.setInterval(cb, 60000);
  return () => window.clearInterval(id);
};

/** Pages are built ahead of time, so it's the visitor's visit that decides, not the build. */
export const useResting = () => useSyncExternalStore(tick, resting, () => false);
