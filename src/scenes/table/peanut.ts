// PEANUTS (the lead's B2817 (3), Dec 7, 2026: "No peanut exists as a thing. A thing of kind peanut when an
// empty hand closes in a bowl; it can be eaten, thrown and dropped in a man's glass, and a landed row says
// whose glass. Rows first.").
//
// The rows are tests/table.peanut.test.ts. What is here:
//   MADE: on the tick an empty hand of the player's closes (a pinch or a fist, by the hands' own numbers) with
//     its grip point in the opening of a bowl of peanuts that stands free, one thing of kind "peanut" is made
//     at the grip point. One a closing: none again until that hand has opened. A bowl the player's other
//     hand holds serves as one that stands.
//   HELD AND THROWN: as any thing (queries.ts, hold, carry, release); nothing of the peanut's own.
//   IN A GLASS: a free peanut that comes down inside the mouth of a glass standing on the table is in the
//     drink: a "landed" row whose `on` is the glass's id ("glass.Vince"), the glass counts it
//     (`data.peanuts`), and the peanut is away.
//   EATEN: a peanut in the player's hand that comes within `mouthM` of his mouth is away; it is counted
//     (`world.things.made["peanut.eaten"]`) and the thing keeps the tick (`data.eaten`).
//   NO MORE THAN `most` lie about: one more made, and the oldest lying free is away.
import { HAND_SIDES, type HandState, type Thing, type ThingsSlice, type Vec3, type World } from "../../core/world";
import { handsTuning } from "../../hands/tuning";
import { hyp2, hyp3 } from "./hyp";
import { qTurn } from "./kinds";
import { gripPointOf, sayGrabbed } from "./queries";
import { clampInRoom, halfOf, makeThing, radiusOf, tipped, wake } from "./things";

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

/** The hand is closed: a pinch or a fist, by the hands' own numbers (src/hands/system.ts, isClosed). */
const closed = (h: Readonly<HandState>): boolean => h.pinch >= handsTuning.grabPinch || (h.curl[2] + h.curl[3] + h.curl[4]) / 3 >= handsTuning.grabFist;

/** Stands free on its foot where a thing can come down into it: on a ground, in no hand, on no way, not over. */
const standsOpen = (g: Thing): boolean => g.where === "table" && g.heldBy === null && !g.data.path && typeof g.data.takeSince !== "number" && !tipped(g) && qTurn(g.q, [0, 1, 0])[1] >= 0.99;

/**
 * VINCE'S BOWL WHILE HE HOLDS IT OUT (vincebowl.ts; the lead's B8241, Dec 15, 2026: "confirm player can take a
 * nut while the offer is extended"): upright in his hand over the felt, in no hand of the player's. A hand that
 * closes in its opening has a peanut out of it, as out of a bowl that stands; the bowl stays in Vince's hand.
 */
const offered = (b: Thing): boolean => b.data.vinceBowl === true && b.data.path === true && b.where === "air" && b.heldBy === null && qTurn(b.q, [0, 1, 0])[1] >= 0.99;
/** Vince's held-out bowl whose opening the point is in, or null: for the hands' port, which gives a hand that closes there no bowl. */
export const offeredBowlAt = (things: ThingsSlice, at: Vec3): Thing | null => {
  const b = peanutBowlAt(things, at);
  return b && offered(b) ? b : null;
};

/**
 * The bowl whose opening the point is in, or null: a bowl that stands free, or one the player's OTHER hand
 * holds (`side` is the hand that reaches in). A held bowl is read in its own frame, so it may be held leaning.
 */
export const peanutBowlAt = (things: ThingsSlice, at: Vec3, side: string | null = null): Thing | null => {
  for (const b of things.list) {
    if (!b || b.kind !== "peanut_bowl" || b.where === "away") continue;
    const held = b.heldBy !== null && b.heldBy !== side;
    if (!held && !standsOpen(b) && !offered(b)) continue;
    const half = halfOf(b);
    const [x, y, z, w] = b.q;
    // the point in the bowl's own frame (q's inverse turn)
    const off = qTurn([-x, -y, -z, w], [at[0] - b.p[0], at[1] - b.p[1], at[2] - b.p[2]]);
    if (hyp2(off[0], off[2]) <= PEANUT.inBowlM && off[1] >= -half && off[1] <= half + PEANUT.overBowlM) return b;
  }
  return null;
};

const sendAway = (t: Thing): void => {
  t.heldBy = null;
  t.where = "away";
  t.v = [0, 0, 0];
  t.w = [0, 0, 0];
  t.asleep = true;
};

/** Whether the hand was closed on the tick before is kept in the world, beside the counts (`made`): 1 closed, 0 open. */
const closedKey = (side: string): string => `peanut.closed.${side}`;

/** One tick of the peanuts, after the hands and the free things of the tick. */
export const stepPeanuts = (world: World, tick: number): void => {
  const things = world.things;
  // MADE: an empty hand that closes in a bowl.
  for (const side of HAND_SIDES) {
    const hand = world.hands[side];
    const now = closed(hand);
    const was = things.made[closedKey(side)] === 1;
    things.made[closedKey(side)] = now ? 1 : 0;
    // The tick the hand closes from open. The hands' unit says it (world.hands.more.<side>.closedAt) and, when it gives
    // the hand a thing on that tick, shows the hand's pinch as the grip's, not the source's: its tick is read where
    // it has named one; a hand set by hand (no hands' unit: closedAt -1) is read by its pinch and curl.
    const told = world.hands.more?.[side]?.closedAt;
    if (typeof told === "number" && told >= 0 ? told !== tick : !now || was) continue;
    // The tick a hand closes from open: a closing on a man's own thing is told (queries.ts, sayGrabbed).
    sayGrabbed(things, hand);
    if (hand.holds !== null) continue;
    const at = gripPointOf(hand.wrist);
    if (!at.every(Number.isFinite)) continue;
    const bowl = peanutBowlAt(things, at, side);
    if (!bowl) continue;
    // No more than `most` lie about: the oldest that is in no hand goes.
    const about = peanutsOf(things);
    for (let n = 0; about.length - n >= PEANUT.most; n++) {
      const oldest = about.find((t) => t.heldBy === null && t.where !== "away");
      if (!oldest) break;
      sendAway(oldest);
    }
    const t = makeThing(things, "peanut", at, { owner: "You", where: "air", data: { from: bowl.id, madeAt: tick } });
    wake(t);
  }
  let mouth: Vec3 | null = null;
  for (const t of things.list) {
    // (A QUARTER out of the bought roll drops in a glass as a peanut does: the lead's B8161, the shop's ask of
    // Dec 15, 2026. The glass counts it in `data.quarters`; it is not eaten.)
    const coin = Boolean(t) && t.kind === "quarter";
    if (!t || (t.kind !== "peanut" && !coin) || t.where === "away") continue;
    // EATEN: in the player's hand, at his mouth.
    if (t.heldBy !== null) {
      if (coin) continue;
      mouth ??= mouthOf(world);
      if (mouth.every(Number.isFinite) && hyp3(t.p[0] - mouth[0], t.p[1] - mouth[1], t.p[2] - mouth[2]) <= PEANUT.mouthM) {
        sendAway(t);
        t.data.eaten = tick;
        things.happened.push({ what: "eaten", id: t.id, at: [mouth[0], mouth[1], mouth[2]], speed: 0, on: "You" });
        things.made["peanut.eaten"] = (things.made["peanut.eaten"] ?? 0) + 1;
      }
      continue;
    }
    // IN A GLASS: free, not going up, at the mouth of a glass that stands open.
    if (t.data.path || t.v[1] > 0.01) continue;
    for (const g of things.list) {
      if (!g || g.kind !== "glass" || !standsOpen(g)) continue;
      const rim = g.p[1] + halfOf(g);
      if (hyp2(t.p[0] - g.p[0], t.p[2] - g.p[2]) > Math.min(PEANUT.inGlassM, radiusOf(g)) || t.p[1] < rim - 0.01 || t.p[1] - halfOf(t) > rim + PEANUT.overGlassM) continue;
      things.happened.push({ what: "landed", id: t.id, at: clampInRoom([t.p[0], rim, t.p[2]]), speed: hyp3(t.v[0], t.v[1], t.v[2]), on: g.id });
      if (coin) g.data.quarters = (typeof g.data.quarters === "number" ? g.data.quarters : 0) + 1;
      else g.data.peanuts = (typeof g.data.peanuts === "number" ? g.data.peanuts : 0) + 1;
      sendAway(t);
      t.data.inGlass = g.id;
      break;
    }
  }
};
