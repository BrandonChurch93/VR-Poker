/**
 * THE RADIUS OF A MAN'S HEAD'S BALL, metres: one table for the hands and for the table (the lead's B2867: "a radius
 * read from the built head"; B2921 (2): the table's solid at head height is this same ball).
 *
 * The ball's middle is world.men.<man>.head itself, with no offset (src/hands/table-port.ts, solids()).
 *
 *   Sal: half the width of his built head (src/scenes/sal/built/places.json, head.halfSize[0], 0.1724): a ball of
 *     that radius round world.men.Sal.head reaches the top of the built head's box within 2 mm as he sits at rest
 *     (the box's top 1.4619, the head's middle 1.2866 plus 0.1724 = 1.4590; MEASURED Dec 7, 2026).
 *   Vince, Donnie: no file of this tree gives their built heads' size. A STAND-IN: the men's own head radius
 *     (src/scenes/sal/puppet/pose.ts, sizesOf(...).head, the ball of manSolids: 0.2142 and 0.2001), until the
 *     built heads' numbers are given.
 *
 * THE HEAD AS DRAWN (the lead's B2948): world.men.<man>.headDrawn = { p, q, halfM }, with radiusM beside them as
 * the least half size: p the middle of the drawn skin on the tick, q the drawn head's turn, halfM the half sizes in
 * the head's own axes. Not a ball: `headDrawnOf` reads a man's row and gives the ellipsoid when all of it is written
 * and finite, a ball (p and radiusM alone) when only those are, and nothing otherwise; `eggDepth` (src/hands/egg.ts,
 * handed on from here) says how deep a ball stands in the ellipsoid and the way out. The hands' port and the table
 * read the same two.
 *
 * This file imports those three sources, the ellipsoid's reading and nothing of the hands' port, so the table can
 * read it.
 */
import type { Quat, Vec3 } from "../core/world";
import { DONNIE } from "../scenes/donnie/character";
import salPlaces from "../scenes/sal/built/places.json";
import { sizesOf } from "../scenes/sal/puppet/pose";
import { VINCE } from "../scenes/vince/character";

export const HEAD_BALL_MEN = ["Sal", "Vince", "Donnie"] as const;
export type HeadBallMan = (typeof HEAD_BALL_MEN)[number];

export const HEAD_BALL_R: Readonly<Record<HeadBallMan, number>> = Object.freeze({
  Sal: salPlaces.head.halfSize[0]!,
  Vince: sizesOf(VINCE).head,
  Donnie: sizesOf(DONNIE).head,
});

/** Which of the three radii are stand-ins today (the row's own print says so). */
export const HEAD_BALL_STAND_IN: Readonly<Record<HeadBallMan, boolean>> = Object.freeze({ Sal: false, Vince: true, Donnie: true });

export const headBallRadiusOf = (name: HeadBallMan): number => HEAD_BALL_R[name];

/** world.men.<man>.headDrawn as the men's builders write it, metres. */
export interface HeadDrawn {
  readonly p: Readonly<Vec3>;
  readonly q?: Readonly<Quat>;
  readonly halfM?: Readonly<Vec3>;
  readonly radiusM: number;
  /**
   * His head as it is drawn on the tick AFTER the world's tick (the lead's B2972 (2), Sal's second's mail of 5:44 PM
   * MT Dec 7, 2026): the hands step before the men, so on their step this is the head they meet. Optional: where
   * it is not written, p and q are read.
   */
  readonly next?: { readonly p: Readonly<Vec3>; readonly q?: Readonly<Quat> };
}

const finite = (v: unknown, n: number): boolean => {
  if (!Array.isArray(v) || v.length < n) return false;
  for (let i = 0; i < n; i++) if (!Number.isFinite(v[i])) return false;
  return true;
};

/** What a man's row says of his head as drawn: "egg" (p, q, halfM all written, finite, the half sizes over 0), "ball" (p and radiusM alone) or null. */
export const headDrawnKind = (made: HeadDrawn | undefined | null): "egg" | "ball" | null => {
  if (!made || !finite(made.p, 3)) return null;
  if (finite(made.q, 4) && finite(made.halfM, 3) && made.halfM![0] > 0 && made.halfM![1] > 0 && made.halfM![2] > 0) return "egg";
  return Number.isFinite(made.radiusM) && made.radiusM > 0 ? "ball" : null;
};

/** The same two readings with `next` handed in, so that a caller reads headDrawn.next ONCE (it may be a sum made when it is read). */
export const headDrawnMiddleOf = (made: HeadDrawn, next: HeadDrawn["next"]): Readonly<Vec3> => (next && finite(next.p, 3) ? next.p : made.p);
export const headDrawnTurnOf = (made: HeadDrawn, next: HeadDrawn["next"]): Readonly<Quat> | undefined => (next && finite(next.p, 3) && finite(next.q, 4) ? next.q : made.q);

/** Where the hands' step reads the head's middle: headDrawn.next.p when it is written and finite, else headDrawn.p. */
export const headDrawnMiddle = (made: HeadDrawn): Readonly<Vec3> => headDrawnMiddleOf(made, made.next);

/** The turn the hands' step reads: headDrawn.next.q when next.p and it are written and finite, else headDrawn.q. */
export const headDrawnTurn = (made: HeadDrawn): Readonly<Quat> | undefined => headDrawnTurnOf(made, made.next);

/**
 * THE GATE (the lead's B3099, Dec 7, 2026): the hands read a man's head only where a hand can reach it, on a call
 * on which one of the player's two wrists, as it stands in the world, is within this many metres of that man's eyes
 * of the layout. On any other call nothing of his row is read (world.men.<man>.headDrawn may be a sum made when it is
 * read: 0.07 to 0.08 ms a sum, MEASURED by Sal's second, against 6,000 calls on 3,000 ticks) and his head's solid
 * stays at its last place.
 */
export const HEAD_GATE_M = 0.6;

/** The row's headDrawn, when it is written in either form. */
export const headDrawnOf = (row: unknown): HeadDrawn | undefined => {
  const made = (row as { headDrawn?: HeadDrawn } | undefined | null)?.headDrawn;
  return headDrawnKind(made) ? made! : undefined;
};

export { eggDepth } from "./egg";
