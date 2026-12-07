// PEANUTS (the lead's B2817 (3), Dec 7, 2026: "No peanut exists as a thing. A thing of kind peanut when an
// empty hand closes in a bowl; it can be eaten, thrown and dropped in a man's glass, and a landed row says
// whose glass. Rows first.").
//
// The rows are tests/table.peanut.test.ts. What is here:
//   MADE: on the tick an empty hand of the player's closes (a pinch or a fist, by the hands' own numbers) with
//     its grip point in the opening of a bowl of peanuts that stands free, one thing of kind "peanut" is made
//     at the grip point. One a closing: none again until that hand has opened or left the bowl.
//   HELD AND THROWN: as any thing (queries.ts, hold, carry, release); nothing of the peanut's own.
//   IN A GLASS: a free peanut that comes down inside the mouth of a glass standing on the table is in the
//     drink: a "landed" row whose `on` is the glass's id ("glass.Vince"), the glass counts it
//     (`data.peanuts`), and the peanut is away.
//   EATEN: a peanut in the player's hand that comes within `mouthM` of his mouth is away; it is counted
//     (`world.things.made["peanut.eaten"]`) and the thing keeps the tick (`data.eaten`).
//   NO MORE THAN `most` lie about: one more made, and the oldest lying free is away.
import type { Thing, ThingsSlice, Vec3, World } from "../../core/world";

/** The numbers. Lengths in metres. */
export const PEANUT = {
  /** The hand's grip point is in the bowl: this near the bowl's axis, and from its underside to this far over its top. */
  inBowlM: 0.06,
  overBowlM: 0.04,
  /** In a glass: this near the glass's axis (its 39 mm less the wall and some of the peanut), from its foot to this far over its rim. */
  inGlassM: 0.033,
  overGlassM: 0.03,
  /** The mouth is this far under the eyes, and a held peanut this near it is eaten. */
  mouthUnderEyesM: 0.09,
  mouthM: 0.1,
  /** No more than this many lie about. */
  most: 12,
} as const;

/** The player's mouth, room space: under his eyes (world.hands.head) by his head's own down. */
export const mouthOf = (world: Readonly<World>): Vec3 => {
  const { p, q } = world.hands.head;
  const [x, y, z, w] = q;
  // his head's own -y, turned by q
  const d: Vec3 = [-2 * (x * y - w * z), -(1 - 2 * (x * x + z * z)), -2 * (y * z + w * x)];
  const u = PEANUT.mouthUnderEyesM;
  return [p[0] + d[0] * u, p[1] + d[1] * u, p[2] + d[2] * u];
};

/** The peanuts that are not away, oldest first. */
export const peanutsOf = (things: Readonly<ThingsSlice>): Thing[] => things.list.filter((t) => t && t.kind === "peanut" && t.where !== "away");

/** One tick of the peanuts, after the hands and the free things of the tick. */
export const stepPeanuts = (_world: World, _tick: number): void => {
  // rows first: nothing yet
};
