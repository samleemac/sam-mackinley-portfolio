// What a visitor chose on /footers (picks, typed name, colours), remembered
// in localStorage. Read through useSyncExternalStore so the server render
// and the first client render agree, then the saved choices appear.

import { useSyncExternalStore } from "react";

export type FooterChoices = {
  picks: string[];
  name: string;
  pals: Record<string, number>;
};

const KEY = "sm-footers-";
const EMPTY: FooterChoices = { picks: [], name: "", pals: {} };
const listeners = new Set<() => void>();
let state: FooterChoices | null = null;

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(KEY + key);
    return raw == null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

function save(key: string, value: unknown) {
  try {
    localStorage.setItem(KEY + key, JSON.stringify(value));
  } catch {
    /* private mode or storage full: choices just won't persist */
  }
}

function read(): FooterChoices {
  if (state) return state;
  const picks = load<unknown>("picks", []);
  const pals = load<unknown>("pals", {});
  state = {
    picks: Array.isArray(picks) ? picks.filter((p): p is string => typeof p === "string") : [],
    name: String(load<unknown>("name", "") ?? "").slice(0, 16),
    pals: pals && typeof pals === "object" ? (pals as Record<string, number>) : {},
  };
  return state;
}

export function setChoices(patch: Partial<FooterChoices>) {
  state = { ...read(), ...patch };
  for (const [k, v] of Object.entries(patch)) save(k, v);
  listeners.forEach((fn) => fn());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function useFooterChoices() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
