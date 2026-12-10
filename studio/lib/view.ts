// Two ways to see the studio site. The choice lives in a cookie so the server
// renders the right one first time, with no flash of the other.
// Adding a third view later ("All out") means one more entry here, its
// header, footer and home page, and a branch where `view` is read.

export const VIEWS = [
  { id: "calm", label: "Calm", hint: "Quiet, clear and quick to read" },
  { id: "playful", label: "Playful", hint: "Moving parts and things to try" },
] as const;

export type View = (typeof VIEWS)[number]["id"];

export const VIEW_COOKIE = "studio_view";
export const DEFAULT_VIEW: View = "playful";
export const VIEW_MAX_AGE = 60 * 60 * 24 * 365;

export function parseView(value: string | null | undefined): View | null {
  return VIEWS.some((view) => view.id === value) ? (value as View) : null;
}
