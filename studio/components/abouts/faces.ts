// Two faces in profile, drawn as the line down the edge of each. What's left
// between them is a bottle. Measured from the middle of the picture, in units
// where the picture is 1 tall. `m` is how far open the mouth is, 0 to 1.

export type P = [number, number];

type Face = { hair: P[]; edge: P[]; jaw: P };
/** The elder: high forehead, a nose with opinions, a chin that finishes sentences. */
const ELDER: Face = {
  hair: [[1.3, 0.4], [0.98, 0.18], [0.8, 0.065], [0.6, 0.03], [0.42, 0.062], [0.3, 0.128]],
  edge: [
    [0.25, 0.185], [0.222, 0.238], [0.208, 0.288], [0.218, 0.33], [0.168, 0.392], [0.098, 0.444], [0.108, 0.47], [0.164, 0.488],
    [0.145, 0.514], [0.166, 0.533], [0.149, 0.555], [0.176, 0.588], [0.148, 0.632], [0.172, 0.678], [0.262, 0.702],
    [0.318, 0.752], [0.32, 0.836], [0.29, 0.9], [0.19, 0.96], [0.08, 1.0],
  ],
  jaw: [0.43, 0.54],
};
/** The younger: rounder everything, and a lip that's about to say something. */
const YOUNGER: Face = {
  hair: [[1.3, 0.36], [1.02, 0.2], [0.86, 0.1], [0.66, 0.035], [0.44, 0.05], [0.31, 0.124]],
  edge: [
    [0.262, 0.19], [0.216, 0.246], [0.204, 0.298], [0.222, 0.344], [0.186, 0.394], [0.12, 0.426], [0.116, 0.457], [0.17, 0.482],
    [0.139, 0.511], [0.162, 0.534], [0.137, 0.559], [0.178, 0.594], [0.162, 0.634], [0.194, 0.674], [0.238, 0.708],
    [0.312, 0.764], [0.324, 0.84], [0.296, 0.9], [0.19, 0.96], [0.08, 1.0],
  ],
  jaw: [0.42, 0.545],
};
export const FACES = [ELDER, YOUNGER];

/** The edge with the mouth open that much: everything below the lips swings on the jaw. */
export function profile(which: 0 | 1, m: number): P[] {
  const f = FACES[which];
  const a = m * 0.2;
  const lips = 9;
  return f.edge.map(([x, y], i): P => {
    // The corner of the mouth goes back into the head as it opens.
    if (i === lips) return [x + m * 0.06, y + m * 0.02];
    if (i < lips || i > 14) return [x, y];
    const k = i === 14 ? 0.5 : 1;
    const dx = x - f.jaw[0];
    const dy = y - f.jaw[1];
    const s = Math.sin(a * k);
    const c = Math.cos(a * k);
    return [f.jaw[0] + dx * c + dy * s, f.jaw[1] - dx * s + dy * c];
  });
}

/** Trace a smooth line through points that are already in pixels. */
export function through(g: CanvasRenderingContext2D, p: P[], move = true) {
  if (move) g.moveTo(p[0][0], p[0][1]);
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)];
    const b = p[i];
    const c = p[i + 1];
    const d = p[Math.min(p.length - 1, i + 2)];
    g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
}
