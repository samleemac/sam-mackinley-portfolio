// The folded paper game, worked out properly: every triangle keeps its size
// whatever shape the whole thing is in, so it moves like card and not rubber.
// Lengths are in halves of the flat square's side.

export type V3 = [number, number, number];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

export type Face = { p: [V3, V3, V3]; q: [[number, number], [number, number], [number, number]]; inside: boolean; quarter: number; half: number };

/**
 * `shut` takes it from flat (0) to pinched closed (1). `yawn` then opens the
 * closed one along one way (+) or the other (-), like a beak.
 */
export function pose(shut: number, yawn: number): { faces: Face[]; tips: V3[] } {
  const d = Math.PI / 180;
  let ex = 45 * shut * d;
  let ey = ex;
  if (Math.abs(yawn) > 0.001) {
    const b = (45 + 16 * Math.min(1, Math.abs(yawn))) * d;
    const z = 1 / Math.sin(b);
    const a = Math.atan2(z, Math.sqrt(Math.max(0, 2 - z * z))) - Math.PI / 4;
    const [o1, o2] = yawn > 0 ? [a, b] : [b, a];
    ex = ex + (o1 - ex) * shut;
    ey = ey + (o2 - ey) * shut;
  }
  const O: V3 = [0, 0, 0];
  const faces: Face[] = [];
  const tips: V3[] = [];
  for (const [i, sx, sy] of [[0, 1, 1], [1, -1, 1], [2, -1, -1], [3, 1, -1]]) {
    const m1: V3 = [Math.cos(ex) * sx, 0, Math.sin(ex)];
    const m2: V3 = [0, Math.cos(ey) * sy, Math.sin(ey)];
    const c = dot(m1, m2);
    const base = mul(add(m1, m2), 1 / (1 + c));
    let n = cross(m1, m2);
    if (n[2] < 0) n = mul(n, -1);
    const l = Math.sqrt(dot(n, n)) || 1;
    const T = add(base, mul(n, Math.sqrt((2 * Math.max(0, c)) / (1 + c)) / l));
    tips.push(T);
    // The finger pocket's loose corner is the middle, mirrored in the outside of the pocket.
    let k = cross(sub(m1, T), sub(m2, T));
    k = mul(k, 1 / (Math.sqrt(dot(k, k)) || 1));
    const P = add(O, mul(k, -2 * dot(sub(O, T), k)));
    faces.push(
      { p: [O, T, m1], q: [[0, 0], [sx, sy], [sx, 0]], inside: true, quarter: i, half: 0 },
      { p: [O, T, m2], q: [[0, 0], [sx, sy], [0, sy]], inside: true, quarter: i, half: 1 },
      { p: [P, T, m1], q: [[0, 0], [sx, sy], [sx, 0]], inside: false, quarter: i, half: 0 },
      { p: [P, T, m2], q: [[0, 0], [sx, sy], [0, sy]], inside: false, quarter: i, half: 1 },
    );
  }
  return { faces, tips };
}
