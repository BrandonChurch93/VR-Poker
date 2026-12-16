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

/** Where the hands' step reads the head's middle: headDrawn.next.p when it is written and finite, else headDrawn.p. */
export const headDrawnMiddle = (made: HeadDrawn): Readonly<Vec3> => (made.next && finite(made.next.p, 3) ? made.next.p : made.p);

/** The turn the hands' step reads: headDrawn.next.q when next.p and it are written and finite, else headDrawn.q. */
export const headDrawnTurn = (made: HeadDrawn): Readonly<Quat> | undefined => (made.next && finite(made.next.p, 3) && finite(made.next.q, 4) ? made.next.q : made.q);

/**
 * THE GATE (the lead's B3099, Dec 7, 2026): the hands read a man's head only where a hand can reach it, on a call
 * on which one of the player's two wrists, as it stands in the world, is within this many metres of that man's eyes
 * of the layout. On any other call nothing of his row is read (world.men.<man>.headDrawn may be a sum made when it is
 * read: 0.07 to 0.08 ms a sum, MEASURED by Sal's second, against 6,000 calls on 3,000 ticks) and his head's solid
 * stays at its last place.
 *
 * ITS REACH, 0.84 m (the lead's B8273 and B8276, Dec 16, 2026; it was 0.6 m, then 0.76 m by B3142 (1)): the gate must be open wherever a hand can touch the head's
 * solid, so it reaches at least the solid's farthest point from the man's eyes of the layout plus the open hand's
 * reach from its wrist (0.1548 m). MEASURED, tests/hands.head-gate.test.ts rows 6 and 7 (night.later, seed 1987):
 * at Sal's serve the ellipsoid at headDrawn.next lies up to 0.5964 m from his eyes of the layout, with the hand
 * 0.7512 m; at his take-off the head as it is drawn 0.5979 m, with the hand 0.7526 m. At 0.6 m a hand could stand
 * inside the head as it leant with the gate shut. On a plain night no wrist comes nearer a man's eyes than 0.89 m.
 *
 * ON THE LIVE GAME (lead/gameplay 505ad5ed, MEASURED Dec 16, 2026 by the same two rows) Sal leans further: at the
 * serve the ellipsoid lies up to 0.6220 m from his eyes of the layout (tick 247), with the hand 0.7768 m; at the
 * take-off the drawn head 0.6106 m, with the hand 0.7654 m. Both are past 0.76 m, so the gate is raised and nothing
 * else: the solids, the depths and the hand's own thresholds are what they were. 0.84 m also holds the sum that
 * needs no night to be read: the farthest the middle of his head goes from those eyes (the row's own print), his
 * largest half size and the open hand's reach. The shop's own look (src/shop/hears.ts) is not read here and is
 * not the hands' gate: this file names nothing of the shop.
 */
export const HEAD_GATE_M = 0.84;
/**
 * A MAN OUT OF HIS CHAIR (the lead's B8392, Dec 16, 2026: "tests/hands.head-gate.test.ts fails the serve at 431 ...
 * a fix without losing the no-read fast path on plain play or reducing coverage"). MEASURED on lead/gameplay
 * b36a6909d604 (night.later, seed 1987, each thing of the shop bought once and 900 ticks played, and 3000 plain
 * ticks): one action of the three men carries a drawn head past what the gate at his eyes holds, Sal's "take the
 * money" (src/scenes/sal/built/fine.ts, TAKE_ACTION): he leans over the felt for the price and the middle of his
 * head goes 0.641 m from his eyes of the layout, so its skin 0.8451 m and a hand that touches it 0.9999 m. His
 * serve takes it 0.428 m and every other action of the three at most 0.255 m.
 * The gate is not made wider (B8337: "do not raise the distance bar"). While his row names that action the gate
 * has a second middle, `fromEyes` off his eyes of the layout and over the felt, with the same reach. The port asks
 * the wrists of it by arithmetic first and reads the row's action (a string, no sum) only with a wrist inside
 * it; headDrawn is read only when the action is the one named. On every other tick the gate is the one at his
 * eyes and nothing else, so a plain night reads his head as often as before: never.
 */
export const HEAD_GATE_LEAN: Readonly<Record<string, { readonly action: string; readonly fromEyes: Readonly<Vec3> } | undefined>> = {
  Sal: { action: "take the money", fromEyes: [0, 0.113, 0.334] },
};

/** The row's headDrawn, when it is written in either form. */
export const headDrawnOf = (row: unknown): HeadDrawn | undefined => {
  const made = (row as { headDrawn?: HeadDrawn } | undefined | null)?.headDrawn;
  return headDrawnKind(made) ? made! : undefined;
};

export { eggDepth } from "./egg";

/** What one reading of a man's row gives the hands' step: the kind, and for a kind that is not null the middle, the turn and the half sizes (an "egg") or the radius (a "ball"). */
export interface HeadRead {
  kind: "egg" | "ball" | null;
  p: Readonly<Vec3> | undefined;
  q: Readonly<Quat> | undefined;
  halfM: Readonly<Vec3> | undefined;
  radiusM: number;
}

/**
 * ONE READING OF world.men.<man>.headDrawn FOR THE HANDS' STEP, into `into` (nothing is made). The row's headDrawn
 * is asked once and its next once, and of the rest only what is used: Sal's is a read summed when it is asked (Sal's
 * second's mail of 7:56 PM MT, Dec 7, 2026: p, q or mouth make one sum, next makes its own, halfM and radiusM make
 * none), so where next carries the middle and the turn, p and q are not asked at all. The middle is next.p where
 * that is written and finite, else p; the turn is next.q where next.p and it are finite, else q. An "egg" where the
 * half sizes are finite and over 0 and the turn finite; else a "ball" where radiusM is finite and over 0; else null.
 * The same as headDrawnKind, headDrawnMiddle and headDrawnTurn give for every row whose p and q are finite.
 */
export const readHeadDrawn = (row: unknown, into: HeadRead): HeadRead => {
  into.kind = null;
  into.p = undefined;
  into.q = undefined;
  into.halfM = undefined;
  into.radiusM = NaN;
  const made = (row as { headDrawn?: HeadDrawn } | undefined | null)?.headDrawn;
  if (!made) return into;
  const next = made.next;
  const nextP = next && finite(next.p, 3) ? next.p : undefined;
  const p = nextP ?? made.p;
  if (!finite(p, 3)) return into;
  const half = made.halfM;
  if (finite(half, 3) && half![0] > 0 && half![1] > 0 && half![2] > 0) {
    const q = nextP && finite(next!.q, 4) ? next!.q : made.q;
    if (finite(q, 4)) {
      into.kind = "egg";
      into.p = p;
      into.q = q;
      into.halfM = half;
      return into;
    }
  }
  const r = made.radiusM;
  if (Number.isFinite(r) && r > 0) {
    into.kind = "ball";
    into.p = p;
    into.radiusM = r;
  }
  return into;
};
