// THE LINE AS A THING OF THE TABLE (the lead's B4526, Dec 8, 2026: "The betting line is a thing of the table
// from now: no place of a bought or served thing may have an outline over a stitch or its middle past the
// line."; B4544 (2): "the row holds both lines. A place is red if it lies over the film model's stitches or
// over the rough tier's").
//
// The line is drawn only: no thing, no kind and no body names it, so the solver does not know it. Here are
// its stitches seen from above, as each tier draws them. The search asks them of every place it looks at
// (landing.ts, `onTheLine`), and the search makes the lists (serve-list.ts). Not read while the game plays:
// the game chooses from the lists.
//
// The film tier's line is the table model's part `table.the-line` (pipeline/blender/table/build_table.py,
// `build_betting_line`): on the ring of LINE.radius, 24 stitches a seat over LINE.halfAngle either side of
// each of the four seats' directions, each a cord of radius 2.2 mm, 0.52 of its step long. The rough tier's
// is drawn by draw.ts: 9 stitches a seat, each a band 8 mm wide on the same ring over 0.76 of its step,
// begun 0.12 of a step in, in the six pieces `arc` makes. tests/table.linestitch.test.ts holds its own copy
// of these numbers to those two files; tests/table.lineplaces.test.ts holds these to them.
import { LINE, SEATS, SEAT_NAMES, type Flat } from "./layout";
import { hyp2 } from "./hyp";

export const LINE_DRAWN = {
  film: { stitchesASeat: 24, cordRadiusM: 0.0022, dashOfStep: 0.52 },
  rough: { stitchesASeat: 9, widthM: 0.008, begunOfStep: 0.12, dashOfStep: 0.76, pieces: 6 },
} as const;

/** The film tier's stitches seen from above, each one convex piece: the band of the cord's width over the stitch's arc of the ring. */
export const filmStitches = (): Flat[][] => {
  const d = LINE_DRAWN.film;
  const out: Flat[][] = [];
  const step = (2 * LINE.halfAngle) / d.stitchesASeat;
  const at = (r: number, a: number): Flat => [r * Math.cos(a), r * Math.sin(a)];
  const outer = LINE.radius + d.cordRadiusM;
  const inner = LINE.radius - d.cordRadiusM;
  for (let seat = 0; seat < 4; seat++) {
    for (let k = 0; k < d.stitchesASeat; k++) {
      const mid = seat * (Math.PI / 2) - LINE.halfAngle + step * (k + 0.5);
      const a0 = mid - (step * d.dashOfStep) / 2;
      const a1 = mid + (step * d.dashOfStep) / 2;
      // Convex: the inner chord and three points of the outer arc.
      out.push([at(inner, a0), at(outer, a0), at(outer, mid), at(outer, a1), at(inner, a1)]);
    }
  }
  return out;
};

/** The rough tier's stitches seen from above, by draw.ts's own angles (from +z toward +x about each seat), each as the convex pieces it is drawn with. */
export const roughStitches = (): Flat[][] => {
  const d = LINE_DRAWN.rough;
  const out: Flat[][] = [];
  const span = (2 * LINE.halfAngle) / d.stitchesASeat;
  const at = (r: number, a: number): Flat => [Math.sin(a) * r, Math.cos(a) * r];
  const inner = LINE.radius - d.widthM / 2;
  const outer = LINE.radius + d.widthM / 2;
  for (const name of SEAT_NAMES) {
    const f = SEATS[name].facing;
    const middle = Math.atan2(-f[0], -f[1]);
    for (let i = 0; i < d.stitchesASeat; i++) {
      const from = middle - LINE.halfAngle + span * (i + d.begunOfStep);
      const to = from + span * d.dashOfStep;
      for (let k = 0; k < d.pieces; k++) {
        const a0 = from + ((to - from) * k) / d.pieces;
        const a1 = from + ((to - from) * (k + 1)) / d.pieces;
        out.push([at(inner, a0), at(outer, a0), at(outer, a1), at(inner, a1)]);
      }
    }
  }
  return out;
};

/** One convex piece of a stitch with the circle about it: its middle and the farthest of its corners from that. */
export interface StitchPiece { poly: Flat[]; c: Flat; r: number }
let pieces: StitchPiece[] | null = null;
/** Every piece of both tiers' stitches. Made once. */
export const stitchPieces = (): StitchPiece[] =>
  (pieces ??= [...filmStitches(), ...roughStitches()].map((poly) => {
    const c: Flat = [poly.reduce((s, p) => s + p[0], 0) / poly.length, poly.reduce((s, p) => s + p[1], 0) / poly.length];
    return { poly, c, r: Math.max(...poly.map((p) => hyp2(p[0] - c[0], p[1] - c[1]))) };
  }));
