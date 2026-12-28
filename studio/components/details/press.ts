// Where the visitor last pressed, so menus and pages can grow from that spot.
// <Details /> in the layout keeps it up to date.

let last: { x: number; y: number; at: number } | null = null;

export function notePress(x: number, y: number) {
  last = { x, y, at: performance.now() };
}

/** The last press if it was just now, otherwise the middle of whatever has focus. */
export function pressPoint(): { x: number; y: number } {
  if (last && performance.now() - last.at < 1200) return { x: last.x, y: last.y };
  const el = document.activeElement;
  if (el && el !== document.body) {
    const r = el.getBoundingClientRect();
    if (r.width) return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
}
