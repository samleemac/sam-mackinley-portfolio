// The "safe triangle" (also called menu aim): while the pointer heads from a
// menu row towards its open panel, it crosses other rows on the way. Plain
// hover would switch to each of them and the panel would vanish before the
// pointer arrives. Interface Lineage traces the fix to Apple's hierarchical
// menus in 1987; Amazon's mega menu made it famous on the web in 2013.
//
// While the pointer stays inside the triangle drawn from where it last was on
// the open row to the panel's near edge, the open row stays put. If it rests
// on another row for a moment, that row wins after all.

export type Pt = { x: number; y: number };

const side = (p: Pt, a: Pt, b: Pt) => (p.x - b.x) * (a.y - b.y) - (a.x - b.x) * (p.y - b.y);

export function inTriangle(p: Pt, a: Pt, b: Pt, c: Pt) {
  const d1 = side(p, a, b);
  const d2 = side(p, b, c);
  const d3 = side(p, c, a);
  const neg = d1 < 0 || d2 < 0 || d3 < 0;
  const pos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(neg && pos);
}

/** The triangle from the anchor to the panel's left edge, padded a little. */
export function safeZone(anchor: Pt, panel: { left: number; top: number; bottom: number }, pad = 8): [Pt, Pt, Pt] {
  return [
    { x: anchor.x - 2, y: anchor.y },
    { x: panel.left + 2, y: panel.top - pad },
    { x: panel.left + 2, y: panel.bottom + pad },
  ];
}

/** How long a resting pointer takes to switch rows while aiming. */
export const AIM_REST_MS = 380;
