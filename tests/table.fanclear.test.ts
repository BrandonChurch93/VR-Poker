// A MAN'S CARD ON ITS WAY BETWEEN HIS ROW AND HIS HAND GOES OVER WHAT STANDS ON THAT WAY (the lead's B8040 (3),
// Dec 15, 2026: "the cards carried in the hand through the glass and the stacks").
//
// What is read: `fanWayPose` of src/scenes/table/cards.ts, the place and turn the table's drawer gives a card
// that is `share` of its way from its place in the row to its place in the hand (draw.ts, carryFan). No scene
// is built: the hand's place is MADE UP here (Vince's as MEASURED on the night of seed 2, tick 5020, the three
// men built, rough: his cards in his hand at -608, 861, -117 mm, 121 mm over the felt, his glass between that
// and his row), so these rows hold the table's way and not a man's hold. A point of the card is IN a thing when
// it is inside the thing's outline seen from above and under its top.
//   1. Vince's five cards, up and down, with his glass where the layout stands it: no card is over 1 mm in it at
//      any of 36 places of the way; a tick's step of the way (a ninth of it) is 58 mm at the most; the ends are
//      the row's place and the hand's;
//   2. with nothing on the way the way is the straight one, to the last digit: a glass that stands beside it
//      lifts nothing;
//   3. the way does not jump as the hand moves: the hand is taken across the table 1 mm at a time with the
//      card a third and two thirds up, and the card goes 4 mm at the most for each;
//   4. what it cannot go over it is not thrown up at: with a bottle (280 mm) on the way it is the straight one;
//   5. Donnie's five cards and a pile of eight of his stacks beside his row: no card is over 1 mm in a stack.
//   6. AS DRAWN, the three men built (rough), the first 27,000 ticks of the night of seed 2 (the deal, the men
//      take their cards up, the draw, the cards laid down): each tick every card of Vince's that is on a way
//      between his row and his hand (`data.fanUp`, on no path, in no hand of the player's) is read where the
//      table's one mesh of cards has it, and is over 1 mm in his glass on no tick. This is the row that holds
//      the drawer to it (draw.ts, carryFan, gives the way the things). The other men's are printed.
//   7. a card that leaves Vince's hand on a path (a fold, a discard): from his hand down to where its path
//      starts (`rideWayPose`, draw.ts for the cards with a way left on them) none of his five is over 1 mm in
//      his glass at any tick of the ride or between two; a tick's step is 58 mm at the most; across it is
//      where it was (only its height is moved); in the hand it is where the hand has it and at the ride's end
//      where its path has it;
//   8. with no thing near the card, or none given, the ride is as it was, to the last digit; a bottle (taller
//      than is gone over) lifts nothing;
//   9. on its way up to the hand no card comes down, and on its way down none goes up (the lead's B832 (1)):
//      Vince's five and his glass, Donnie's five and the pile, and a glass that stands by the hand.
//  13. Sal's five cards with his hand where the drawer had it on four ticks of the night of seed 2 on which
//      a card of his was in his glass on its way (MEASURED on 91d7820b: 12 and 11 card-ticks in the night, to
//      8.35 mm): no card is over 1 mm in his glass at any of 36 places; a tick's step is 58 mm at the most;
//      on the way up none comes down.
//  14. Vince's five cards with his hand where the drawer had it on the twelfth tick of a show of his (the
//      night of seed 5, tick 25868; the lead's B8664), laid face up and face down: no card is over 1 mm in his
//      glass at any of 36 places; a tick's step is 58 mm at the most; on the way up none comes down. (His own
//      five had landed a tick before: no night of the 15 read had a card of his DRAWN in his glass.)
//  15. AS DRAWN, the three men built (rough), the night of seed 1987 with the player's fold 480, 500 and 520
//      ticks late (the lead's B9297, B9312): Vince is asked inside a sip of his. His row waits for his glass
//      (src/scenes/table/rowwait.ts) and goes up on the first tick after the sip: 5 mm clear of his glass,
//      50 mm a tick at the most, where the port aims, in his hand before his next start; the game's steps
//      fall on the ticks they fell on without the wait. (The row is written after row 16, whose reader it uses.)
//  16. AS DRAWN, the three men built (rough), what the nights do have of it (the lead's B9261: "a real played
//      hold already in Vince's hand through a sip and the three nearest lifts"): the night of seed 38, the 204
//      ticks of a sip of his that began with his five cards in his hand, and the nights of seeds 7, 21 and 10,
//      the three ways of his cards up to his hand that began soonest after a sip of his. On every tick read no
//      card of his is over 1 mm in his glass, none goes over 50 mm from where it was drawn the tick before, and
//      each is within 28 mm of where the port aims (tests/table.fancarry.test.ts, its bar).
//   Row 6 reads the cards of row 7 too, as drawn, on to tick 27,000 (Vince's first fold with his glass standing).
//   Row 6 asks Sal's and Donnie's cards on a way against their own glass too (the lead's B8598, Dec 16, 2026:
//   until then they were printed and not asked, and one of Sal's was 1.7 mm in his glass at tick 26232).
// Ticks and places are asserted; nothing is timed. MEASURED in Node; nothing here is read in a headset
// (Headset: UNKNOWN).
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Pose, Quat, Stage, Thing, Vec3, World } from "../src/core/world";
import { builtDonnie, builtDonnieState } from "../src/scenes/donnie/built";
import { joinDonnie } from "../src/scenes/donnie/built/man";
import { DONNIE } from "../src/scenes/donnie/character";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { joinFromDisk as joinSalFromDisk, parseGlb } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";
import { FAN_OVER, fanWayPose, rideWayPose, rowCardPose, spotOf, wayFromOf } from "../src/scenes/table/cards";
import { fanAimIn } from "../src/scenes/table/fanhold";
import { mayCarryOn } from "../src/scenes/table/glasshold";
import { sipHomeTicks } from "../src/scenes/men/holds";
import { kindOf, qAxis, qMul, qTurn, qUnit } from "../src/scenes/table/kinds";
import { TABLE, placeOf } from "../src/scenes/table/layout";
import { builtState as builtVinceState, builtVince } from "../src/scenes/vince/built";
import { joinVince } from "../src/scenes/vince/built/man";
import { VINCE } from "../src/scenes/vince/character";
import { readTheList } from "../src/sound/testing/listread";

/** Deeper than this inside a thing is a pass through it, metres. */
const INSIDE_M = 0.001;
/** A tick's step of the way, at the most, metres (under STEPS.stepMostM, 60 mm, with room for the hand's own). */
const STEP_MOST_M = 0.058;
/** The ticks on which a way goes on (cards.ts: three in four of FAN_WAY_TICKS). */
const WAY_STEPS = 9;
const PLACES = 36;

const CARD = kindOf("card");
/** 35 points of a card's outline and inside, at `p`, turned by `q`. */
const pointsOf = (p: Vec3, q: Quat): Vec3[] => {
  const out: Vec3[] = [];
  const u = qUnit(q);
  for (let a = 0; a <= 4; a++)
    for (let b = 0; b <= 6; b++) {
      const l = qTurn(u, [CARD.size[0] * (a / 4 - 0.5), 0, CARD.size[2] * (b / 6 - 0.5)]);
      out.push([p[0] + l[0], p[1] + l[1], p[2] + l[2]]);
    }
  return out;
};
/** How deep the deepest of the points lies in `g`: inside its outline seen from above and under its top, metres (0 or less: none). */
const deepIn = (pts: readonly Vec3[], g: Thing): number => {
  const K = kindOf(g.kind);
  const q = qUnit(g.q);
  const back: Quat = [-q[0], -q[1], -q[2], q[3]];
  let deep = -Infinity;
  for (const p of pts) {
    const l = qTurn(back, [p[0] - g.p[0], p[1] - g.p[1], p[2] - g.p[2]]);
    const under = K.size[1] / 2 - l[1];
    const side = K.shape === "disc" ? K.size[0] / 2 - Math.hypot(l[0], l[2]) : Math.min(K.size[0] / 2 - Math.abs(l[0]), K.size[2] / 2 - Math.abs(l[2]));
    deep = Math.max(deep, Math.min(under, side));
  }
  return deep;
};
const standing = (id: string, kind: string, x: number, z: number, under = TABLE.feltY, yaw = 0): Thing => ({
  id,
  kind,
  p: [x, under + kindOf(kind).size[1] / 2, z],
  q: qAxis([0, 1, 0], yaw),
  v: [0, 0, 0],
  w: [0, 0, 0],
  asleep: true,
  heldBy: null,
  owner: null,
  where: "table",
  data: {},
}) as unknown as Thing;
/** A made-up place in a hand: the row's turn swung `degrees` about the row's own line, as a card stands up in a hand. */
const inHandOf = (row: Pose, at: Vec3, degrees: number): Pose => {
  const along = qTurn(row.q, [1, 0, 0]);
  return { p: at, q: qUnit(qMul(qAxis(along, (degrees * Math.PI) / 180), row.q)) };
};
const far = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

interface Way { inside: string[]; deepest: number; longest: number; lift: number; ends: number }
/** One card's way read at PLACES places: what it is in, its longest tick's step, its most lift over the straight way. */
const readWay = (row: Pose, inHand: Pose, things: readonly Thing[] | undefined, name: string, open = false): Way => {
  const out: Way = { inside: [], deepest: 0, longest: 0, lift: 0, ends: 0 };
  const at: Vec3[] = [];
  for (let k = 0; k <= PLACES; k++) {
    const s = k / PLACES;
    const pose = things ? fanWayPose(row, inHand, s, inHand.p, open, things) : fanWayPose(row, inHand, s, inHand.p, open);
    at.push(pose.p);
    out.lift = Math.max(out.lift, pose.p[1] - (row.p[1] + (inHand.p[1] - row.p[1]) * s));
    // The ends are the row's and the hand's: where the hand holds the card is the hand's.
    if (k === 0 || k === PLACES) continue;
    const pts = pointsOf(pose.p, pose.q);
    for (const g of things ?? []) {
      const deep = deepIn(pts, g);
      if (deep > INSIDE_M) out.inside.push(`${name} at ${k} of ${PLACES}: ${(deep * 1000).toFixed(1)} mm in ${g.id}`);
      if (deep > out.deepest) out.deepest = deep;
    }
  }
  const tick = PLACES / WAY_STEPS;
  for (let k = 0; k + tick <= PLACES; k++) out.longest = Math.max(out.longest, far(at[k]!, at[k + tick]!));
  out.ends = Math.max(far(at[0]!, row.p), far(at[PLACES]!, inHand.p));
  return out;
};

const VINCE_HAND: Vec3 = [-0.608, 0.861, -0.117];
/**
 * Sal's five cards in his hand as the drawer had them (draw.ts, carryFan: the `inHand` it gives `fanWayPose`),
 * MEASURED on 91d7820b, the night of seed 2, rough, the three men built, on three ticks on which a card of
 * his was drawn in his glass on its way: 6086 (4.81 mm), 11984 (1.31 mm), 12264 (3.43 mm). The turns are the
 * same on the three.
 * The fourth (the lead's B8598, Dec 16, 2026): MEASURED on 60f96dceacf8, the same night, tick 26232, his fan
 * four ticks on its way down as his left hand sets off for his glass (sip), the tick his body steps (his hold
 * 8 mm lower than the tick before). The way of his slot 4 (card.17) laid over his glass was longer than the
 * 504 mm a hand's nine steps allow (the straight way 497.0 mm), 0.6871 of the height was taken and the card
 * was drawn 1.70 mm in his glass. Same turns.
 */
const SAL_TURNS: Quat[] = [
  [0.04812, 0.77197, -0.58091, -0.25356],
  [-0.01012, 0.79342, -0.58281, -0.17523],
  [-0.06825, 0.80695, -0.57889, -0.09514],
  [-0.12571, 0.81242, -0.56919, -0.01411],
  [-0.1819, 0.80977, -0.55379, 0.06707],
];
const SAL_HANDS: { tick: number; p: Vec3[] }[] = [
  { tick: 6086, p: [[0.3505, 0.90801, -0.56101], [0.33679, 0.91239, -0.55685], [0.32228, 0.914, -0.55347], [0.30754, 0.91278, -0.55103], [0.29316, 0.90878, -0.54963]] },
  { tick: 11984, p: [[0.31728, 0.90294, -0.49459], [0.30356, 0.90733, -0.49044], [0.28905, 0.90893, -0.48706], [0.27432, 0.90771, -0.48461], [0.25994, 0.90371, -0.48322]] },
  { tick: 12264, p: [[0.3426, 0.90131, -0.55177], [0.32889, 0.9057, -0.54761], [0.31437, 0.90731, -0.54423], [0.29964, 0.90608, -0.54179], [0.28526, 0.90208, -0.54039]] },
  { tick: 26232, p: [[0.36471, 0.8986, -0.54242], [0.35099, 0.90299, -0.53826], [0.33648, 0.9046, -0.53489], [0.32174, 0.90337, -0.53244], [0.30737, 0.89937, -0.53104]] },
];
/**
 * Vince's five cards in his hand as the drawer had them (draw.ts, carryFan: the `inHand` it gives `fanWayPose`),
 * MEASURED on 51a193449b5a, the night of seed 5, rough, the three men built, tick 25868: the twelfth tick of his
 * "show his cards" #2, his left hold at -394, 890, -206 mm (the lead's B8664, Dec 16, 2026). His five were laid
 * face up from the first tick of it and had landed the tick before: this is the hand a card laid a tick or two
 * later would have come from. The way of his slot 1 (card.9) from that hand, face up, was 6.2 mm in his glass
 * at 7 of 36 (nothing was drawn in the glass: the card was down).
 */
const VINCE_SHOWN: { tick: number; p: Vec3[]; q: Quat[] } = {
  tick: 25868,
  p: [[-0.46403, 0.8929, -0.25926], [-0.47213, 0.88984, -0.24703], [-0.47768, 0.88727, -0.23334], [-0.48043, 0.88527, -0.21874], [-0.48028, 0.8839, -0.20382]],
  q: [
    [0.41723, 0.02222, 0.90188, -0.10976],
    [0.50518, 0.03306, 0.85572, -0.10699],
    [0.58809, 0.04358, 0.80101, -0.10315],
    [0.66512, 0.05366, 0.73829, -0.09829],
    [0.7355, 0.0632, 0.66821, -0.09244],
  ],
};
const vinceGlass = (): Thing => {
  const at = placeOf("glass.Vince").at;
  return standing("glass.Vince", "glass", at[0], at[1]);
};

describe("a man's card between his row and his hand goes over what stands on its way (B8040, 3)", () => {
  it("1. Vince's five cards and his glass: none is in it on the way, a tick's step is 58 mm at the most, the ends are the row's and the hand's", () => {
    const glass = vinceGlass();
    const things = [glass];
    const before: string[] = [];
    const inside: string[] = [];
    let longest = 0;
    let lift = 0;
    let ends = 0;
    let deepestBefore = 0;
    for (let slot = 0; slot < 5; slot++) {
      const row = rowCardPose("Vince", slot, false);
      const inHand = inHandOf(row, [VINCE_HAND[0], VINCE_HAND[1] + 0.003 * slot, VINCE_HAND[2] + 0.004 * (slot - 2)], 27);
      const straight = readWay(row, inHand, undefined, `slot ${slot}`);
      const asStraight = { ...straight, inside: [] as string[] };
      // The straight way of the same card, asked against the glass (what was drawn before).
      for (let k = 1; k < PLACES; k++) {
        const pose = fanWayPose(row, inHand, k / PLACES, inHand.p, false);
        const deep = deepIn(pointsOf(pose.p, pose.q), glass);
        if (deep > INSIDE_M) asStraight.inside.push(`slot ${slot} at ${k}`);
        deepestBefore = Math.max(deepestBefore, deep);
      }
      before.push(...asStraight.inside);
      const way = readWay(row, inHand, things, `slot ${slot}`);
      inside.push(...way.inside);
      longest = Math.max(longest, way.longest);
      lift = Math.max(lift, way.lift);
      ends = Math.max(ends, way.ends);
    }
    console.log(
      `MEASURED Vince's five cards, row to a made-up hand at ${VINCE_HAND.map((x) => (x * 1000).toFixed(0)).join(", ")} mm, his glass at its place, ${PLACES - 1} places of each way: on the straight way ${before.length} places in the glass (the deepest ${(deepestBefore * 1000).toFixed(1)} mm); on the way as given with the things: ${inside.length} places; the longest tick's step ${(longest * 1000).toFixed(1)} mm; the most lift over the straight way ${(lift * 1000).toFixed(1)} mm`,
    );
    expect(before.length, "the straight way goes through the glass (the case is the one asked)").toBeGreaterThan(0);
    expect(inside, "places of a card in the glass on its way").toEqual([]);
    expect(longest, "the longest step of a tick, metres").toBeLessThanOrEqual(STEP_MOST_M);
    expect(ends, "how far the ends are from the row's place and the hand's, metres").toBeLessThan(1e-9);
  });

  it("2. with nothing on the way it is the straight way: a glass beside it lifts nothing", () => {
    const beside = standing("glass.beside", "glass", -0.42, 0.14);
    let most = 0;
    for (let slot = 0; slot < 5; slot++) {
      const row = rowCardPose("Vince", slot, false);
      const inHand = inHandOf(row, VINCE_HAND, 27);
      for (let k = 0; k <= PLACES; k++) {
        const a = fanWayPose(row, inHand, k / PLACES, inHand.p, false);
        for (const things of [[], [beside]] as Thing[][]) {
          const b = fanWayPose(row, inHand, k / PLACES, inHand.p, false, things);
          most = Math.max(most, far(a.p, b.p), Math.abs(a.q[0] - b.q[0]) + Math.abs(a.q[1] - b.q[1]) + Math.abs(a.q[2] - b.q[2]) + Math.abs(a.q[3] - b.q[3]));
        }
      }
    }
    expect(most, "the most the way differs from the straight one").toBe(0);
  });

  it("3. the way does not jump as the hand moves: 1 mm of the hand is 4 mm of the card at the most", () => {
    const things = [vinceGlass()];
    const row = rowCardPose("Vince", 2, false);
    let most = 0;
    let mostAt = "";
    let lifted = 0;
    // The places of the sweep whose straight way is as long as a hand's nine steps allow, or longer: nothing
    // can be gone over there, and the way is the straight one.
    let tooLong = 0;
    const tooLongLifted: string[] = [];
    for (const share of [1 / 3, 2 / 3]) {
      let was: Vec3 | null = null;
      for (let mm = -400; mm <= 250; mm++) {
        const hand: Vec3 = [VINCE_HAND[0], VINCE_HAND[1], mm / 1000];
        const inHand = inHandOf(row, hand, 27);
        const p = fanWayPose(row, inHand, share, inHand.p, false, things).p;
        const lift = p[1] - (row.p[1] + (inHand.p[1] - row.p[1]) * share);
        if (lift > 0.001) lifted += 1;
        if (far(inHand.p, row.p) >= FAN_OVER.stepM * WAY_STEPS) {
          tooLong += 1;
          if (Math.abs(lift) > 1e-9) tooLongLifted.push(`the hand at z ${mm} mm, the card ${share.toFixed(2)} up: ${(lift * 1000).toFixed(3)} mm`);
        }
        if (was) {
          const d = far(p, was);
          if (d > most) {
            most = d;
            mostAt = `the hand at z ${mm} mm, the card ${share.toFixed(2)} up`;
          }
        }
        was = p;
      }
    }
    console.log(`MEASURED the hand taken from z -400 to 250 mm, 1 mm at a time, the card a third and two thirds up: the most the card goes for 1 mm of the hand ${(most * 1000).toFixed(2)} mm (${mostAt}); places with the card lifted over 1 mm: ${lifted} of 1302; places whose straight way is too long for the hand's nine steps: ${tooLong}, lifted ${tooLongLifted.length}`);
    expect(lifted, "the sweep takes the way on to the glass and off it").toBeGreaterThan(50);
    // Off it: the 34 places whose straight way is too long, each asked to be on the straight way exactly.
    expect(tooLong, "places of the sweep whose straight way is too long to go over anything").toBe(34);
    expect(tooLongLifted, "places whose straight way is too long, and the card is not on it").toEqual([]);
    // The count is held at what was MEASURED after the way was drawn tight (the lead's B8657, Dec 16, 2026): 1259.
    // Until then the line was "under 1250", and 1210 were lifted. The 49 more are the hand at z 182 to 231 mm
    // with the card a third or two thirds up: Vince's glass stands on those ways, the straight way is 470 to
    // 502 mm of the 504 a hand's nine steps allow, and the way laid over the glass was so much too long that
    // under 1 mm of its lift was left at the place read. Drawn tight it keeps more of it. It does not clear the
    // glass there yet: MEASURED on 43 of those 49 ways a card is over 1 mm in his glass at some place of the
    // way, to 6.0 mm (before, the same 43, to 6.7 mm): a way that long has no room for a lift of 53 mm.
    expect(lifted).toBeLessThanOrEqual(1259);
    expect(most, `the most a card goes for 1 mm of the hand, metres: ${mostAt}`).toBeLessThanOrEqual(0.004);
  });

  it("4. what it cannot go over it is not thrown up at: a bottle on the way lifts nothing", () => {
    const at = placeOf("glass.Vince").at;
    const bottle = standing("bottle.made-up", "whiskey_bottle", at[0], at[1]);
    let most = 0;
    for (let slot = 0; slot < 5; slot++) {
      const row = rowCardPose("Vince", slot, false);
      const inHand = inHandOf(row, VINCE_HAND, 27);
      for (let k = 0; k <= PLACES; k++) most = Math.max(most, far(fanWayPose(row, inHand, k / PLACES, inHand.p, false).p, fanWayPose(row, inHand, k / PLACES, inHand.p, false, [bottle]).p));
    }
    console.log(`MEASURED a bottle (280 mm) where Vince's glass stands: the most the way differs from the straight one ${(most * 1000).toFixed(2)} mm`);
    expect(most, "the most the way differs from the straight one, metres").toBeLessThan(1e-9);
  });

  it("5. Donnie's five cards and a pile of eight of his stacks beside his row: none is in a stack on the way", () => {
    const stack = kindOf("stack");
    const pile: Thing[] = [];
    // As his stacks lie on the night of seed 2 (MEASURED, tick 4699: stack.Donnie.4 at 343, 5 mm): long side across his row's line, 12 mm clear of his cards where they lie.
    for (let n = 0; n < 8; n++) pile.push(standing(`stack.made-up.${n}`, "stack", 0.343, 0.005, TABLE.feltY + n * stack.size[1], Math.PI / 2));
    for (let slot = 0; slot < 5; slot++) {
      const lies = rowCardPose("Donnie", slot, false);
      expect(pile.every((g) => deepIn(pointsOf(lies.p, lies.q), g) <= 0), "the pile is clear of the cards where they lie").toBe(true);
    }
    const hand: Vec3 = [0.6, 0.87, 0.1];
    const inside: string[] = [];
    let before = 0;
    let longest = 0;
    let lift = 0;
    for (let slot = 0; slot < 5; slot++) {
      const row = rowCardPose("Donnie", slot, false);
      const inHand = inHandOf(row, [hand[0], hand[1] + 0.003 * slot, hand[2] + 0.004 * (slot - 2)], 100);
      for (let k = 1; k < PLACES; k++) {
        const pose = fanWayPose(row, inHand, k / PLACES, inHand.p, false);
        const pts = pointsOf(pose.p, pose.q);
        if (pile.some((g) => deepIn(pts, g) > INSIDE_M)) before += 1;
      }
      const way = readWay(row, inHand, pile, `slot ${slot}`);
      inside.push(...way.inside);
      longest = Math.max(longest, way.longest);
      lift = Math.max(lift, way.lift);
    }
    console.log(`MEASURED Donnie's five cards, row to a made-up hand at ${hand.map((x) => (x * 1000).toFixed(0)).join(", ")} mm, a pile of 8 stacks (48 mm) at 343, 5 mm: on the straight way ${before} places in a stack; as given with the things: ${inside.length}; the longest tick's step ${(longest * 1000).toFixed(1)} mm; the most lift ${(lift * 1000).toFixed(1)} mm`);
    expect(before, "the straight way goes through the pile (the case is the one asked)").toBeGreaterThan(0);
    expect(inside, "places of a card in a stack on its way").toEqual([]);
    expect(longest, "the longest step of a tick, metres").toBeLessThanOrEqual(STEP_MOST_M);
  });

  /** The ticks a ride of `m` metres takes (cards.ts, rideOn: 20 mm a tick at the most, 12 ticks at the least). */
  const rideTicks = (m: number): number => Math.max(12, Math.ceil(m / 0.02));
  /** The world's hand for Vince's cards, made up: some millimetres off the built hand, as the two are. */
  const VINCE_WORLD_HAND: Vec3 = [-0.6, 0.855, -0.12];

  it("7. a card that leaves Vince's hand on a path: on its way down to the path's start none is in his glass, a tick's step is 58 mm at the most, across it is where it was, the ends are the hand's and the path's", () => {
    const glass = vinceGlass();
    const things = [glass];
    const inside: string[] = [];
    let before = 0;
    let deepestBefore = 0;
    let longest = 0;
    let lift = 0;
    let ends = 0;
    let across = 0;
    for (let slot = 0; slot < 5; slot++) {
      const row = rowCardPose("Vince", slot, false);
      const start = row.p;
      const inHand = inHandOf(row, [VINCE_HAND[0], VINCE_HAND[1] + 0.003 * slot, VINCE_HAND[2] + 0.004 * (slot - 2)], 27);
      const ticks = rideTicks(far(VINCE_WORLD_HAND, start));
      // The path has not begun: the world has the card `s` of the way from the path's start to its own hand.
      const baseAt = (s: number): Pose => ({ p: [start[0] + (VINCE_WORLD_HAND[0] - start[0]) * s, start[1] + (VINCE_WORLD_HAND[1] - start[1]) * s, start[2] + (VINCE_WORLD_HAND[2] - start[2]) * s], q: row.q });
      let was: Vec3 | null = null;
      // Each tick of the ride and three places between two.
      for (let k = ticks * 4; k >= 0; k--) {
        const s = k / (ticks * 4);
        const old = rideWayPose(baseAt(s), inHand, VINCE_WORLD_HAND, s, row.q, false);
        const pose = rideWayPose(baseAt(s), inHand, VINCE_WORLD_HAND, s, row.q, false, things);
        if (k === ticks * 4) ends = Math.max(ends, far(pose.p, inHand.p));
        if (k === 0) ends = Math.max(ends, far(pose.p, start));
        lift = Math.max(lift, pose.p[1] - old.p[1]);
        across = Math.max(across, Math.hypot(pose.p[0] - old.p[0], pose.p[2] - old.p[2]));
        if (k > 0 && k < ticks * 4) {
          const deepOld = deepIn(pointsOf(old.p, old.q), glass);
          if (deepOld > INSIDE_M) before += 1;
          deepestBefore = Math.max(deepestBefore, deepOld);
          const deep = deepIn(pointsOf(pose.p, pose.q), glass);
          if (deep > INSIDE_M) inside.push(`slot ${slot} at ${k} of ${ticks * 4}: ${(deep * 1000).toFixed(1)} mm in ${glass.id}`);
        }
        if (k % 4 === 0) {
          if (was) longest = Math.max(longest, far(pose.p, was));
          was = pose.p;
        }
      }
    }
    console.log(
      `MEASURED Vince's five cards from a made-up hand at ${VINCE_HAND.map((x) => (x * 1000).toFixed(0)).join(", ")} mm down to where their path starts (his row), his glass at its place: as it was ${before} places in the glass (the deepest ${(deepestBefore * 1000).toFixed(1)} mm); with the things given ${inside.length}; the longest step of a tick ${(longest * 1000).toFixed(1)} mm; the most added over the ride as it was ${(lift * 1000).toFixed(1)} mm`,
    );
    expect(before, "the ride as it was goes through the glass (the case is the one asked)").toBeGreaterThan(0);
    expect(inside, "places of a card in the glass on its way down from the hand").toEqual([]);
    expect(longest, "the longest step of a tick, metres").toBeLessThanOrEqual(STEP_MOST_M);
    expect(across, "how far across the ride is from what it was, metres").toBe(0);
    expect(ends, "how far the ends are from the hand's place and the path's start, metres").toBeLessThan(1e-9);
  });

  it("8. with no thing near the card, or none given, the ride is as it was; a bottle lifts nothing", () => {
    const beside = standing("glass.beside", "glass", -0.42, 0.2);
    const at = placeOf("glass.Vince").at;
    const bottle = standing("bottle.made-up", "whiskey_bottle", at[0], at[1]);
    let most = 0;
    for (let slot = 0; slot < 5; slot++) {
      const row = rowCardPose("Vince", slot, false);
      const start = row.p;
      const inHand = inHandOf(row, VINCE_HAND, 27);
      for (let k = 0; k <= PLACES; k++) {
        const s = k / PLACES;
        // The path has gone on some of its way (40 mm towards the middle) while the ride is still on the card.
        const base: Pose = { p: [start[0] + (VINCE_WORLD_HAND[0] - start[0]) * s + 0.04 * (1 - s), start[1] + (VINCE_WORLD_HAND[1] - start[1]) * s, start[2] + (VINCE_WORLD_HAND[2] - start[2]) * s], q: row.q };
        const a = rideWayPose(base, inHand, VINCE_WORLD_HAND, s, row.q, false);
        for (const b of [rideWayPose(base, inHand, VINCE_WORLD_HAND, s, row.q, false, []), rideWayPose(base, inHand, VINCE_WORLD_HAND, s, row.q, false, [beside]), rideWayPose(base, inHand, VINCE_WORLD_HAND, s, row.q, false, [bottle])])
          most = Math.max(most, far(a.p, b.p), Math.abs(a.q[0] - b.q[0]) + Math.abs(a.q[1] - b.q[1]) + Math.abs(a.q[2] - b.q[2]) + Math.abs(a.q[3] - b.q[3]));
      }
    }
    expect(most, "the most the ride differs from what it was").toBe(0);
  });

  it("9. on its way up to the hand no card comes down, and on its way down none goes up (B832, 1)", () => {
    const stack = kindOf("stack");
    const pile: Thing[] = [];
    for (let n = 0; n < 8; n++) pile.push(standing(`stack.made-up.${n}`, "stack", 0.343, 0.005, TABLE.feltY + n * stack.size[1], Math.PI / 2));
    const cases: { name: string; man: "Vince" | "Donnie"; hand: Vec3; swing: number; things: Thing[] }[] = [
      { name: "Vince's and his glass", man: "Vince", hand: VINCE_HAND, swing: 27, things: [vinceGlass()] },
      { name: "Donnie's and the pile", man: "Donnie", hand: [0.6, 0.87, 0.1], swing: 100, things: pile },
      // As Sal's glass stands by his hand (MEASURED on the night of seed 2: the cards in his hand 23 to 50 mm from his glass's middle).
      { name: "Vince's and a glass by the hand", man: "Vince", hand: VINCE_HAND, swing: 80, things: [standing("glass.by-the-hand", "glass", VINCE_HAND[0] + 0.05, VINCE_HAND[2] + 0.02)] },
    ];
    const falls: string[] = [];
    let worst = 0;
    let lifted = 0;
    const N = PLACES * 4;
    for (const c of cases)
      for (let slot = 0; slot < 5; slot++) {
        const row = rowCardPose(c.man, slot, false);
        const inHand = inHandOf(row, [c.hand[0], c.hand[1] + 0.003 * slot, c.hand[2] + 0.004 * (slot - 2)], c.swing);
        let was = -Infinity;
        let most = 0;
        for (let k = 0; k <= N; k++) {
          const y = fanWayPose(row, inHand, k / N, inHand.p, false, c.things).p[1];
          most = Math.max(most, y - (row.p[1] + (inHand.p[1] - row.p[1]) * (k / N)));
          if (y < was) {
            worst = Math.max(worst, was - y);
            if (falls.length < 12) falls.push(`${c.name}, slot ${slot}, at ${k} of ${N}: ${((was - y) * 1000).toFixed(3)} mm down`);
          }
          was = y;
        }
        if (most > 0.001) lifted += 1;
      }
    console.log(`MEASURED three made-up cases of five cards, ${N} places of each way up (the way down is the same places the other way): ways lifted over a thing ${lifted} of 15; places where a card is lower than at the place before ${falls.length}, the most ${(worst * 1000).toFixed(3)} mm`);
    expect(lifted, "ways that go over a thing (the cases are the ones asked)").toBeGreaterThanOrEqual(10);
    expect(falls, "places where a card on its way up is lower than at the place before").toEqual([]);
  });

  // MEASURED as drawn on the night of seed 2, tick 15026 (Vince shows his cards: they go down face up from
  // his hand turned over, held 847 to 855 mm up): with the way kept under the hand's height, card.40 and
  // card.45 were 1.2 and 2.0 mm in his glass, 218 mm from his hand. A thing that stands away from the hand
  // is gone over all the same; one at the hand is the hand's place (row 9, the glass by the hand).
  it("10. a hand that holds the cards lower than the glass's top and the card's half height there: none is in the glass on the way, a tick's step is 58 mm at the most", () => {
    const glass = vinceGlass();
    const inside: string[] = [];
    let longest = 0;
    let over = 0;
    let read = 0;
    for (const swing of [120, 150, 170])
      for (const y of [0.845, 0.85, 0.855])
        for (let slot = 0; slot < 5; slot++) {
          const row = rowCardPose("Vince", slot, true);
          const inHand = inHandOf(row, [VINCE_HAND[0], y + 0.001 * slot, VINCE_HAND[2] + 0.02 + 0.004 * (slot - 2)], swing);
          const at: Vec3[] = [];
          for (let k = 0; k <= PLACES; k++) {
            const pose = fanWayPose(row, inHand, k / PLACES, inHand.p, true, [glass]);
            at.push(pose.p);
            over = Math.max(over, pose.p[1] - inHand.p[1]);
            if (k === 0 || k === PLACES) continue;
            read += 1;
            const deep = deepIn(pointsOf(pose.p, pose.q), glass);
            if (deep > INSIDE_M && inside.length < 12) inside.push(`swing ${swing}, hand at ${(y * 1000).toFixed(0)} mm, slot ${slot}, at ${k} of ${PLACES}: ${(deep * 1000).toFixed(1)} mm`);
          }
          const tick = PLACES / WAY_STEPS;
          for (let k = 0; k + tick <= PLACES; k++) longest = Math.max(longest, far(at[k]!, at[k + tick]!));
        }
    console.log(`MEASURED Vince's five cards face up, a made-up hand turned over (120, 150, 170 degrees) at 845, 850 and 855 mm, his glass at its place, ${read} places read: in the glass ${inside.length}${inside.length >= 12 ? " or more" : ""}; the longest tick's step ${(longest * 1000).toFixed(1)} mm; the most a card is over the hand's place of it ${(over * 1000).toFixed(1)} mm`);
    expect(inside, "places of a card in the glass on its way").toEqual([]);
    expect(longest, "the longest step of a tick, in metres").toBeLessThanOrEqual(STEP_MOST_M);
  });

  // MEASURED as drawn on 4e62a6ca with the three men built (rough, night.first of seed 2, a probe): Vince's
  // fold, card.31, a way of 19 ticks. The world has it at its path's start (-260, 740.15, -154 mm) and what is
  // left of the way from its hand (-200.5, 256.1, 183.2 mm from there); the built hand is -144.6, -145, -122.8
  // mm from the world's. It rode 829.0 mm up over his glass to its last 3 ticks, was 826.4 mm up with 2 left,
  // and 768.1 with 1, when its path had begun too (the world's place -250.6, 753.6, -148.4): 58.3 mm down and
  // 38.8 across in that tick, a step of 70.1 mm (tests/table.loosesteps counts it). The turn in the hand is made up.
  it("12. the hold over a thing goes off evenly at the path's end of the way: Vince's fold as measured, a tick's step is 58 mm at the most and the card is not in his glass", () => {
    const glass = vinceGlass();
    const row = rowCardPose("Vince", 4, false);
    const start: Vec3 = [-0.26, 0.74015, -0.154];
    const left: Vec3 = [-0.2005001917854209, 0.2560565535237881, 0.18320637567314876];
    const worldHand: Vec3 = [start[0] + left[0], start[1] + left[1], start[2] + left[2]];
    const inHand = inHandOf(row, [worldHand[0] - 0.1446, worldHand[1] - 0.145, worldHand[2] - 0.1228], 27);
    const OF = 19;
    // Where the world has the card with `k` ticks of the way left: its path begins with 1 left.
    const baseAt = (k: number): Pose => {
      if (k === 1) return { p: [-0.2506, 0.7536, -0.1484], q: row.q };
      if (k === 0) return { p: [-0.2205, 0.7401, -0.162], q: row.q };
      return { p: [start[0] + (left[0] * k) / OF, start[1] + (left[1] * k) / OF, start[2] + (left[2] * k) / OF], q: row.q };
    };
    const inside: string[] = [];
    const steps: string[] = [];
    let before = 0;
    let longest = 0;
    let was: Vec3 | null = null;
    for (let k = OF; k >= 0; k--) {
      const old = rideWayPose(baseAt(k), inHand, worldHand, k / OF, row.q, false);
      const pose = rideWayPose(baseAt(k), inHand, worldHand, k / OF, row.q, false, [glass]);
      if (k > 0 && k < OF) {
        if (deepIn(pointsOf(old.p, old.q), glass) > INSIDE_M) before += 1;
        const deep = deepIn(pointsOf(pose.p, pose.q), glass);
        if (deep > INSIDE_M) inside.push(`${k} of ${OF} left: ${(deep * 1000).toFixed(1)} mm in ${glass.id}`);
      }
      if (was) {
        const d = far(pose.p, was);
        longest = Math.max(longest, d);
        if (d > STEP_MOST_M) steps.push(`to ${k} of ${OF} left: ${(d * 1000).toFixed(1)} mm (${((pose.p[1] - was[1]) * 1000).toFixed(1)} mm up)`);
      }
      was = pose.p;
    }
    console.log(`MEASURED Vince's fold as measured, a way of ${OF} ticks whose path begins with 1 left, his glass at its place: as it was ${before} ticks in the glass; with the things given ${inside.length}; the longest step of a tick ${(longest * 1000).toFixed(1)} mm; steps over ${STEP_MOST_M * 1000} mm: ${steps.length ? steps.join("; ") : "none"}`);
    expect(before, "the ride as it was goes through the glass (the case is the one asked)").toBeGreaterThan(0);
    expect(inside, "ticks of the card in the glass").toEqual([]);
    expect(steps, "steps of a tick over 58 mm").toEqual([]);
  });

  it("13. Sal's five cards and his glass, his hand where it was drawn on four ticks: none is in it on the way, a tick's step is 58 mm at the most, on the way up none comes down", () => {
    const at = placeOf("glass.Sal").at;
    const glass = standing("glass.Sal", "glass", at[0], at[1]);
    const before: string[] = [];
    const inside: string[] = [];
    const down: string[] = [];
    let longest = 0;
    let lift = 0;
    let ends = 0;
    for (const hand of SAL_HANDS) {
      for (let slot = 0; slot < 5; slot++) {
        const row = rowCardPose("Sal", slot, false);
        const inHand: Pose = { p: hand.p[slot]!, q: qUnit(SAL_TURNS[slot]!) };
        for (let k = 1; k < PLACES; k++) {
          const pose = fanWayPose(row, inHand, k / PLACES, inHand.p, false);
          if (deepIn(pointsOf(pose.p, pose.q), glass) > INSIDE_M) before.push(`tick ${hand.tick} slot ${slot} at ${k}`);
        }
        const way = readWay(row, inHand, [glass], `tick ${hand.tick} slot ${slot}`);
        inside.push(...way.inside);
        longest = Math.max(longest, way.longest);
        lift = Math.max(lift, way.lift);
        ends = Math.max(ends, way.ends);
        let was = -Infinity;
        for (let k = 0; k <= PLACES * 4; k++) {
          const y = fanWayPose(row, inHand, k / (PLACES * 4), inHand.p, false, [glass]).p[1];
          if (y < was - 1e-9) down.push(`tick ${hand.tick} slot ${slot} at ${k} of ${PLACES * 4}: ${((was - y) * 1000).toFixed(3)} mm down`);
          was = y;
        }
      }
    }
    console.log(
      `MEASURED Sal's five cards, row to his hand as drawn on ticks ${SAL_HANDS.map((h) => h.tick).join(", ")} of the night of seed 2 (rough, the three men built), his glass at its place, ${PLACES - 1} places of each way: on the straight way ${before.length} places in the glass; on the way over ${inside.length}${inside.length ? ` (${inside.slice(0, 6).join("; ")})` : ""}; the longest step of a tick ${(longest * 1000).toFixed(1)} mm; the most lift over the straight way ${(lift * 1000).toFixed(1)} mm`,
    );
    expect(before.length, "the straight way goes through the glass (the case is the one asked)").toBeGreaterThan(0);
    expect(inside, "places of a card in the glass on its way").toEqual([]);
    expect(longest, "the longest step of a tick, metres").toBeLessThanOrEqual(STEP_MOST_M);
    expect(ends, "how far the ends are from the row's place and the hand's, metres").toBeLessThan(1e-9);
    expect(down, "places where a card on its way up is lower than the place before").toEqual([]);
  });

  it("14. Vince's five cards and his glass, his hand where it was drawn as he shows them, laid face up and face down: none is in it on the way, a tick's step is 58 mm at the most, on the way up none comes down", () => {
    const glass = vinceGlass();
    const before: string[] = [];
    const inside: string[] = [];
    const down: string[] = [];
    let deepest = -Infinity;
    let longest = 0;
    let lift = 0;
    let ends = 0;
    for (const open of [false, true]) {
      for (let slot = 0; slot < 5; slot++) {
        const name = `tick ${VINCE_SHOWN.tick} slot ${slot} face ${open ? "up" : "down"}`;
        const row = rowCardPose("Vince", slot, open);
        const inHand: Pose = { p: VINCE_SHOWN.p[slot]!, q: qUnit(VINCE_SHOWN.q[slot]!) };
        for (let k = 1; k < PLACES; k++) {
          const straight = fanWayPose(row, inHand, k / PLACES, inHand.p, open);
          if (deepIn(pointsOf(straight.p, straight.q), glass) > INSIDE_M) before.push(`${name} at ${k}`);
          const pose = fanWayPose(row, inHand, k / PLACES, inHand.p, open, [glass]);
          deepest = Math.max(deepest, deepIn(pointsOf(pose.p, pose.q), glass));
        }
        const way = readWay(row, inHand, [glass], name, open);
        inside.push(...way.inside);
        longest = Math.max(longest, way.longest);
        lift = Math.max(lift, way.lift);
        ends = Math.max(ends, way.ends);
        let was = -Infinity;
        for (let k = 0; k <= PLACES * 4; k++) {
          const y = fanWayPose(row, inHand, k / (PLACES * 4), inHand.p, open, [glass]).p[1];
          if (y < was - 1e-9) down.push(`${name} at ${k} of ${PLACES * 4}: ${((was - y) * 1000).toFixed(3)} mm down`);
          was = y;
        }
      }
    }
    console.log(
      `MEASURED Vince's five cards, row to his hand as drawn on tick ${VINCE_SHOWN.tick} of the night of seed 5 (rough, the three men built: "show his cards" #2, its twelfth tick), face down and face up, his glass at its place, ${PLACES - 1} places of each way: on the straight way ${before.length} places in the glass; on the way over ${inside.length}, the nearest ${(-deepest * 1000).toFixed(1)} mm clear of it; the longest step of a tick ${(longest * 1000).toFixed(1)} mm (the bar ${STEP_MOST_M * 1000}); the most lift ${(lift * 1000).toFixed(1)} mm; places where a card comes down on its way up ${down.length}. SEEN FAILING on 51a193449b5a: slot 1 face up 6.2 mm in the glass at 7 of ${PLACES}.`,
    );
    expect(before.length, "the straight way goes through the glass (the case is the one asked)").toBeGreaterThan(0);
    expect(inside, "places of a card in the glass on its way").toEqual([]);
    expect(longest, "the longest step of a tick, metres").toBeLessThanOrEqual(STEP_MOST_M);
    expect(ends, "how far the ends are from the row's place and the hand's, metres").toBeLessThan(1e-9);
    expect(down, "places where a card on its way up is lower than the place before").toEqual([]);
  });

  // NOT A PASS, AND NOT SEEN IN A NIGHT (the lead's B8664: "which are real vs hypothetical"). MEASURED on
  // 51a193449b5a with Vince's body built (rough), every step of his 38 performances played alone: on 15 steps
  // of each of his three sips his glass stands (he has not taken it yet, or has set it down) and some card of
  // his five would be over 1 mm in it on its way, the deepest 34.1 mm; no step of his other 35 performances
  // has one. His left hold goes up and back with him in a sip (to x -581, y 962, z -272 mm): on steps 5 and
  // 10 of sip #3 his slots 0 and 1 are 488 to 503 mm from their places in his row (slot 0 32.8 mm in at step
  // 10). 504 mm is all that nine steps of 56 mm allow, so the way has next to no length to go over the glass
  // with and is drawn tight, through it.
  //
  // WHAT THE NIGHTS HAVE (the lead's B9251, B9261; MEASURED on 04ab4fe093e8, the game alone, night.first, no
  // condition changed). Seeds 1 to 100 and 1987, 30,000 ticks each: he sipped 205 times and no way of a card
  // of his began in a sip. Four sips began with his cards already in his hand (seeds 38, 49, 51, 93) and
  // held them through; row 16 reads the first as drawn, and the three ways nearest a sip.
  // NOT UNREACHABLE. What has to fall together, by src/scenes/men/known.ts (the men's; not edited here):
  //   (a) the sip begins while Sal's draw is the step waited for, Vince's own draw done and he still in. It is
  //       the one step that gives him no next action 204 ticks off or more (a sip of his is 204 to 216 ticks;
  //       every other step that leads to his turn bounds it at 180 or less). Seeds 1 to 40 and 1987: 112 such
  //       stretches, 120 to 245 ticks each, and he began a sip in 3 (seeds 21, 27, 29);
  //   (b) his turn in the round after (it is what takes his row up, table/index.ts) comes inside that sip. In
  //       103 of the 104 stretches that a turn of his followed, Donnie or the player was asked before him and
  //       his row came up 244 ticks or more after the stretch's end: past the end of any sip begun in it. In
  //       one, the night of seed 1987, the stretch of ticks 23656 to 23808, both were out, he was asked first
  //       and his row came up at tick 23908, 100 ticks after: a sip begun on any of the ticks 23705 to 23808
  //       would have had it. He began none there.
  // So it takes a hand in which nobody is asked before him after the draw (Donnie and the player both out),
  // or one in which those asked before him move within some 100 ticks between them (a man may take 60 to 210,
  // src/game/gaps.ts; not seen: 244 ticks after the stretch at the soonest), and a sip of his picked in the
  // last 104 ticks before Sal draws. Donnie sipped 538 times in the 101 nights and took his row up inside a
  // sip several times (seed 3, ticks 4640 and 10562; no step of Donnie's has a way in his glass). No way
  // within 56 mm a tick clears Vince's from inside a sip. A NIGHT HAS IT once the player answers late (seed
  // 1987, his fold 480 to 520 ticks late): row 15, as drawn, is with row 16 below, and what was changed for
  // it is when his row is taken up (src/scenes/table/rowwait.ts; the lead's B9297, B9312), not the way.
});

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const bodyFile = (man: string): string => join(repo, "public", "assets", "men", `${man}-body.rough.glb`);
/** The three built men and the table of the rough tier, built into one root as the page builds them (as tests/table.fansteps.test.ts). */
const sceneOf = async () => {
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  const root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  stage.scene.add(root);
  const noStandIn = (): never => {
    throw new Error("a stand-in was asked for: the built files did not load");
  };
  const sal = await builtSal({ standIn: noStandIn, load: () => joinSalFromDisk("rough") })(SAL, stage, ctx);
  const vince = await builtVince({
    standIn: noStandIn,
    load: async () => {
      const body = await parseGlb(bodyFile("vince"));
      return joinVince({ config, body: body.scene, animations: body.animations, tier: "rough" });
    },
  })(VINCE, stage, ctx);
  const donnie = await builtDonnie({
    standIn: noStandIn,
    load: async () => {
      const body = await parseGlb(bodyFile("donnie"));
      return joinDonnie({ config, body: body.scene, animations: body.animations });
    },
  })(DONNIE, stage, ctx);
  expect([builtSalState().drawn, builtVinceState().drawn, builtDonnieState().drawn], "the three men are built").toEqual(["built", "built", "built"]);
  await tableSystem.build!(stage, ctx);
  let every: THREE.InstancedMesh | null = null;
  root.traverse((o) => {
    if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") every = o as THREE.InstancedMesh;
  });
  expect(every, "the table's one mesh of cards").not.toBeNull();
  const cards = every! as THREE.InstancedMesh;
  return {
    cards,
    draw(world: World, seed: number) {
      const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed, tier: "rough", diagnostic: "none", captions: false };
      sal.draw(world, f);
      vince.draw(world, f);
      donnie.draw(world, f);
      tableSystem.draw!(world, f);
    },
    dispose() {
      sal.dispose?.();
      vince.dispose?.();
      donnie.dispose?.();
    },
  };
};

describe("as drawn with the three men built: a card between row and hand is in no glass of its man's (B8040, 3)", () => {
  const SEED = 2;
  const TICKS = 27000;
  it(`6. rough, the first ${TICKS} ticks of the night of seed ${SEED}: Vince's cards on their way between his row and his hand, and from his hand to a path, are in his glass on no tick`, async () => {
    await readTheList();
    const scene = await sceneOf();
    try {
      const night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
      const world: World = night.engine.world;
      const m = new THREE.Matrix4();
      const v = new THREE.Vector3();
      if (!scene.cards.geometry.boundingBox) scene.cards.geometry.computeBoundingBox();
      const box = scene.cards.geometry.boundingBox!;
      const ways: Record<string, number> = { Sal: 0, Vince: 0, Donnie: 0 };
      const inside: Record<string, number> = { Sal: 0, Vince: 0, Donnie: 0 };
      const deepest: Record<string, number> = { Sal: 0, Vince: 0, Donnie: 0 };
      const at: string[] = [];
      // Sal's and Donnie's cards on a way between row and hand that are in their man's own glass (B8598: asked, not only printed).
      const others: string[] = [];
      // The cards that left a man's hand on a path with some of their way from it still on them (cards.ts, wayFromOf).
      const rides: Record<string, number> = { Sal: 0, Vince: 0, Donnie: 0 };
      const ridesIn: Record<string, number> = { Sal: 0, Vince: 0, Donnie: 0 };
      const ridesDeep: Record<string, number> = { Sal: 0, Vince: 0, Donnie: 0 };
      const ridesAt: string[] = [];
      let ticks = 0;
      for (let i = 0; i < TICKS && !world.game.over; i++) {
        night.engine.step(1);
        scene.draw(world, SEED);
        ticks += 1;
        const list = world.things.list as Thing[];
        const rows = scene.cards.userData.rows as string[];
        for (let r = 0; r < scene.cards.count; r++) {
          const id = rows[r];
          const t = id ? list.find((x) => x.id === id) : undefined;
          if (!t || t.kind !== "card" || typeof t.data.fanUp !== "number" || t.heldBy !== null || t.where === "away") continue;
          const rider = t.data.path ? wayFromOf(t) : null;
          if (t.data.path && !rider) continue;
          const seat = rider ? rider.seat : String(t.data.seat);
          if (!(seat in ways)) continue;
          // On its way: neither at the row's end nor at the hand's (cards.ts: FAN_WAY_TICKS is 12).
          if (!rider && !(t.data.fanUp > 0 && t.data.fanUp < 12)) continue;
          const glass = list.find((g) => g.id === `glass.${seat}`);
          if (!glass || glass.where !== "table" || glass.heldBy !== null || glass.data.path) continue;
          scene.cards.getMatrixAt(r, m);
          m.premultiply(scene.cards.matrixWorld);
          if (Math.hypot(m.elements[4]!, m.elements[5]!, m.elements[6]!) <= 0) continue;
          if (rider) rides[seat]! += 1;
          else ways[seat]! += 1;
          const pts: Vec3[] = [];
          const cy = (box.min.y + box.max.y) / 2;
          for (let a = 0; a <= 4; a++)
            for (let b = 0; b <= 6; b++) {
              v.set(box.min.x + ((box.max.x - box.min.x) * a) / 4, cy, box.min.z + ((box.max.z - box.min.z) * b) / 6).applyMatrix4(m);
              pts.push([v.x, v.y, v.z]);
            }
          const deep = deepIn(pts, glass);
          if (rider) {
            if (deep > INSIDE_M) {
              ridesIn[seat]! += 1;
              if (seat === "Vince" && ridesAt.length < 8) ridesAt.push(`${t.id} at tick ${world.tick}: ${(deep * 1000).toFixed(1)} mm`);
            }
            if (deep > ridesDeep[seat]!) ridesDeep[seat] = deep;
            continue;
          }
          if (deep > INSIDE_M) {
            inside[seat]! += 1;
            if (seat === "Vince" && at.length < 8) at.push(`${t.id} at tick ${world.tick}: ${(deep * 1000).toFixed(1)} mm`);
            if (seat !== "Vince" && others.length < 8) others.push(`${seat}'s ${t.id} at tick ${world.tick}: ${(deep * 1000).toFixed(1)} mm`);
          }
          if (deep > deepest[seat]!) deepest[seat] = deep;
        }
      }
      console.log(
        `MEASURED rough, night.first seed ${SEED}, ${ticks} ticks, the three men built, as drawn: card-ticks on a way between row and hand with the man's glass standing: ${Object.keys(ways).map((k) => `${k} ${ways[k]} (in his glass ${inside[k]}, the deepest ${(deepest[k]! * 1000).toFixed(1)} mm)`).join("; ")}`,
      );
      console.log(
        `MEASURED the same ticks: card-ticks from a man's hand to a path (a fold, a discard, a gather) with his glass standing: ${Object.keys(rides).map((k) => `${k} ${rides[k]} (in his glass ${ridesIn[k]}, the deepest ${(ridesDeep[k]! * 1000).toFixed(1)} mm)`).join("; ")}${ridesAt.length ? `; Vince's: ${ridesAt.join(", ")}` : ""}`,
      );
      expect(ways.Vince, "card-ticks of Vince's cards on a way that were read").toBeGreaterThan(40);
      expect(rides.Vince, "card-ticks of Vince's cards from his hand to a path that were read").toBeGreaterThan(20);
      expect(ridesAt, "Vince's cards in his glass on their way from his hand to a path").toEqual([]);
      expect(ridesIn.Vince).toBe(0);
      expect(at, "Vince's cards in his glass on their way").toEqual([]);
      expect(inside.Vince).toBe(0);
      expect(ways.Sal, "card-ticks of Sal's cards on a way that were read").toBeGreaterThan(1000);
      expect(ways.Donnie, "card-ticks of Donnie's cards on a way that were read").toBeGreaterThan(400);
      expect(others, "Sal's and Donnie's cards in their own glass on their way between row and hand").toEqual([]);
      expect([inside.Sal, inside.Donnie]).toEqual([0, 0]);
    } finally {
      scene.dispose();
    }
  }, 300_000);
});

describe("as drawn with the three men built: a card on a way from a man's hand goes 60 mm in a tick at the most (B528, B785 4)", () => {
  const SEED = 2;
  const TICKS = 13000;
  /** B528: no thing goes further than this in a tick, metres (tests/table.loosesteps reads the whole night). */
  const DRAWN_STEP_MOST_M = 0.06;
  // MEASURED on 11c25ea0 (the joined top) by a probe, the same night: a card Vince gave up from his hand
  // was lifted 44.5 mm in the one tick it began to go (onmove.ts, the first step of a card that goes over what
  // stands) with 20 mm of its way from his hand given up in the same tick: card.35 at tick 6461, 61.4 mm, and
  // card.5 at tick 12717, 61.4 mm; 8 such steps in the whole night (tests/table.loosesteps: 8, bar 0).
  it(`11. rough, the first ${TICKS} ticks of the night of seed ${SEED}: a card with a way from a man's hand left on it, in no hand, is drawn ${DRAWN_STEP_MOST_M * 1000} mm or less from where it was drawn the tick before`, async () => {
    await readTheList();
    const scene = await sceneOf();
    try {
      const night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
      const world: World = night.engine.world;
      const m = new THREE.Matrix4();
      let before = new Map<string, Vec3>();
      const over: string[] = [];
      let read = 0;
      let longest = 0;
      for (let i = 0; i < TICKS && !world.game.over; i++) {
        night.engine.step(1);
        scene.draw(world, SEED);
        const list = world.things.list as Thing[];
        const rows = scene.cards.userData.rows as string[];
        const now = new Map<string, Vec3>();
        for (let r = 0; r < scene.cards.count; r++) {
          const id = rows[r];
          if (!id) continue;
          scene.cards.getMatrixAt(r, m);
          m.premultiply(scene.cards.matrixWorld);
          const e = m.elements;
          if (Math.hypot(e[4]!, e[5]!, e[6]!) <= 0) continue;
          now.set(id, [e[12]!, e[13]!, e[14]!]);
        }
        for (const t of list) {
          if (t.kind !== "card" || t.heldBy !== null || t.where === "away" || !wayFromOf(t)) continue;
          const at = now.get(t.id);
          const was = before.get(t.id);
          if (!at || !was) continue;
          read += 1;
          const d = far(at, was);
          if (d > longest) longest = d;
          if (d > DRAWN_STEP_MOST_M && over.length < 12) over.push(`${t.id} at tick ${world.tick}, ${String(t.data.mvKind)} by ${String(t.data.mvSeat)}: ${(d * 1000).toFixed(1)} mm (${((at[1] - was[1]) * 1000).toFixed(1)} mm up)`);
        }
        before = now;
      }
      console.log(`MEASURED rough, night.first seed ${SEED}, ${TICKS} ticks, the three men built, as drawn: ${read} card-ticks of a card with a way from a hand left on it; the longest step ${(longest * 1000).toFixed(1)} mm; over ${DRAWN_STEP_MOST_M * 1000} mm: ${over.length ? over.join("; ") : "none"}`);
      expect(read, "card-ticks that were read").toBeGreaterThan(100);
      expect(over, "steps of a tick over 60 mm").toEqual([]);
    } finally {
      scene.dispose();
    }
  }, 300_000);
});

describe("as drawn with the three men built: Vince's cards in his hand through a sip of his, and on his three ways nearest a sip (B9251, B9261)", () => {
  /** The lead's B9261, "Keep strict 50 mm": what a card of his in his hand, or on its way to it, goes in a tick as drawn, at the most, metres (under this file's 58 mm). */
  const DRAWN_STEP_STRICT_M = 0.05;
  /** How far the port's aim at a card may be from the card as drawn, metres (tests/table.fancarry.test.ts, BAR_M). */
  const AIM_M = 0.028;
  /** The ticks drawn before the first tick that is read, so that what is drawn has what it had the tick before. */
  const LEAD_IN = 120;
  // THE CASES OF ROW 16 ARE FOUND IN THE NIGHT, NOT WRITTEN DOWN (the lead's B12112, Dec 18, 2026: "event-driven
  // tests ... on actual nights. No fixed pins, weaker assertions, reduced coverage"). They were written down:
  // HOLD = seed 38, ticks 19672 to 19875 (MEASURED then, the game alone, night.first seeds 1 to 100 and 1987: the
  // first of the four sips of Vince's that began with his cards in his hand); LIFTS = seed 7, 17489 to 17500;
  // seed 21, 7573 to 7584; seed 10, 11826 to 11837 (the three ways of his cards up to his hand that began soonest
  // after a sip of his had ended). The nights' ticks have moved since (MEASURED on a97f8507e, the list read: seed
  // 38 has no sip at 19672; the three ways stand where they stood). `vinceIn` plays a night with the engine alone
  // and names his sips and the ways of his cards up; the row reads what it names, and fails where a night has none.
  // THE HOLD IS IN THE NIGHTS OF SEEDS 49 AND 93 NOW (the lead, Dec 18, 2026, 8:07 PM: "Survey 49, 51, 93 next ...
  // distinguish lost game behavior from a stale fixture: compare the same seeds with public T7"). MEASURED Dec 18,
  // 2026, the engine alone, the list read, 40,000 ticks, the same on a97f8507e's src (633 of 633 blobs) and on it
  // with the lead's f5953bc70 runtime and B11951: seed 38, 1 sip of his, his hand empty; seed 51, 2, empty; seed
  // 49, 4 sips, the one begun at 19852 (to 20055) with his five cards in his hand; seed 93, 5 sips, the one begun
  // at 6624 (to 6827) with his five. The game still does it; the night of seed 38 no longer has it. The first night
  // kept first, so the row reads it there again if it comes back.
  /** The nights looked through for a sip of his that begins with his five cards in his hand: the first found is read. */
  const HOLD_SEEDS: readonly number[] = [38, 49, 93];
  /** The nights whose way up soonest after a sip of his is read, one a night. */
  const LIFT_SEEDS: readonly number[] = [7, 21, 10];
  /** The ticks of a night looked through: for the sip, and for a night's ways up. */
  const HOLD_TICKS = 60_000;
  const LIFT_TICKS = 20_000;
  interface VinceIn {
    /** His sips: first and last tick, and his cards in his hand (in his fan, on no way) on the first. */
    sips: { from: number; to: number; cards: number }[];
    /** The ways of his cards up to his hand: first and last tick, the most cards on it, and the ticks since his last sip ended (-1: none before; 0: begun inside one). */
    ways: { from: number; to: number; cards: number; after: number }[];
  }
  /** One night, the engine alone, to `until` (`toHold`: or to the end of the first sip of his begun with five cards in his hand). */
  const vinceIn = (seed: number, until: number, toHold = false): VinceIn => {
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world: World = night.engine.world;
    const got: VinceIn = { sips: [], ways: [] };
    let sip: { from: number; cards: number } | null = null;
    let ended = -1;
    let way: { from: number; cards: number; after: number } | null = null;
    while (world.tick < until && !world.game.over) {
      night.engine.step(1);
      const tick = world.tick;
      // (his cards as the reader below counts them)
      const his = (world.things.list as Thing[]).filter((t) => t.kind === "card" && t.data.seat === "Vince" && t.where !== "away" && t.heldBy === null && !t.data.path && (spotOf(t) === "fan" || spotOf(t) === "row"));
      const up = (t: Thing): boolean => typeof t.data.fanUp === "number" && t.data.fanUp > 0 && t.data.fanUp < 12;
      const onWay = his.filter(up).length;
      const sips = world.men.Vince.action === "sip";
      if (sips && !sip) sip = { from: tick, cards: his.filter((t) => !up(t) && spotOf(t) === "fan").length };
      if (!sips && sip) {
        got.sips.push({ from: sip.from, to: tick - 1, cards: sip.cards });
        ended = tick - 1;
        if (toHold && sip.cards === 5) return got;
        sip = null;
      }
      if (onWay > 0 && !way) way = { from: tick, cards: 0, after: sips ? 0 : ended < 0 ? -1 : tick - ended };
      if (way && onWay > way.cards) way.cards = onWay;
      if (onWay === 0 && way) {
        got.ways.push({ from: way.from, to: tick - 1, cards: way.cards, after: way.after });
        way = null;
      }
    }
    return got;
  };
  /** Reads Vince's cards as drawn in one night, from `first - LEAD_IN` to `last`; what is read is of the ticks `first` to `last`. */
  const readerOf = (scene: Awaited<ReturnType<typeof sceneOf>>) => {
    const m = new THREE.Matrix4();
    const v = new THREE.Vector3();
    if (!scene.cards.geometry.boundingBox) scene.cards.geometry.computeBoundingBox();
    const box = scene.cards.geometry.boundingBox!;
    /** One night as drawn from `first - LEAD_IN` to `last`; what is read on the ticks `first` to `last`. */
    return (seed: number, first: number, last: number, late?: { step: number; until: number }) => {
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world: World = night.engine.world;
      const got = { ticks: 0, sipTicks: 0, sipSince: [] as number[], inHand: 0, onWay: [] as number[], wayCards: 0, stood: 0, deepest: -Infinity, longest: 0, aim: 0, fromRow: 0, nearGlass: Infinity, bad: [] as string[], fanInSip: 0, owed: [] as number[], carried: [] as number[], steps: [] as string[], acts: [] as string[] };
      let step0 = -1;
      let act0 = "";
      let before = new Map<string, Vec3>();
      while (world.tick < last && !world.game.over) {
        night.engine.step(1);
        const tick = world.tick;
        // The player answers late: the made-up player is switched off while the one step waits for him, as the
        // app's own switch does it (src/capture/api.ts, setAutoplay), and on again; he then gives the move he had planned.
        if (late) world.hands.autoplay = !(world.game.stepNumber === late.step && world.game.pending?.actor === "You" && tick < late.until);
        if (tick < first - LEAD_IN) continue;
        scene.draw(world, seed);
        const list = world.things.list as Thing[];
        const rows = scene.cards.userData.rows as string[];
        const now = new Map<string, Vec3>();
        const his = list.filter((t) => t.kind === "card" && t.data.seat === "Vince" && t.where !== "away" && t.heldBy === null && !t.data.path && (spotOf(t) === "fan" || spotOf(t) === "row"));
        const glass = list.find((g) => g.id === "glass.Vince");
        const stands = !!glass && glass.where === "table" && glass.heldBy === null && !glass.data.path;
        const aim = fanAimIn(world, tick);
        const man = world.men.Vince;
        let way = 0;
        for (const t of his) {
          const r = rows.indexOf(t.id);
          if (r < 0) continue;
          scene.cards.getMatrixAt(r, m);
          m.premultiply(scene.cards.matrixWorld);
          if (Math.hypot(m.elements[4]!, m.elements[5]!, m.elements[6]!) <= 0) continue;
          const at: Vec3 = [m.elements[12]!, m.elements[13]!, m.elements[14]!];
          now.set(t.id, at);
          if (tick < first) continue;
          const was = before.get(t.id);
          const step = was ? far(at, was) : Infinity;
          if (step > got.longest) got.longest = step;
          if (step > DRAWN_STEP_STRICT_M) got.bad.push(`${t.id} at tick ${tick}: ${was ? (step * 1000).toFixed(1) + " mm in the tick" : "not drawn the tick before"}`);
          const onWay = typeof t.data.fanUp === "number" && t.data.fanUp > 0 && t.data.fanUp < 12;
          if (onWay) way += 1;
          else if (spotOf(t) === "fan") got.inHand += 1;
          if (spotOf(t) === "fan" && man.action === "sip") got.fanInSip += 1;
          const to = aim(t);
          if (to) got.aim = Math.max(got.aim, far(to, at));
          else if (spotOf(t) === "fan") got.bad.push(`${t.id} at tick ${tick}: the port has no aim at it`);
          got.fromRow = Math.max(got.fromRow, far(rowCardPose("Vince", Number(t.data.slot)).p, at));
          if (!stands) continue;
          const pts: Vec3[] = [];
          const cy = (box.min.y + box.max.y) / 2;
          for (let a = 0; a <= 4; a++)
            for (let b = 0; b <= 6; b++) {
              v.set(box.min.x + ((box.max.x - box.min.x) * a) / 4, cy, box.min.z + ((box.max.z - box.min.z) * b) / 6).applyMatrix4(m);
              pts.push([v.x, v.y, v.z]);
            }
          const deep = deepIn(pts, glass!);
          if (deep > got.deepest) got.deepest = deep;
          if (deep > INSIDE_M) got.bad.push(`${t.id} at tick ${tick}: ${(deep * 1000).toFixed(2)} mm in his glass`);
          got.nearGlass = Math.min(got.nearGlass, Math.hypot(at[0] - glass!.p[0], at[2] - glass!.p[2]));
        }
        before = now;
        if (tick < first) continue;
        got.ticks += 1;
        if (stands) got.stood += 1;
        if (man.action === "sip") {
          got.sipTicks += 1;
          if (!got.sipSince.includes(man.actionSince)) got.sipSince.push(man.actionSince);
        }
        if (way > 0) {
          got.onWay.push(tick);
          got.wayCards += way;
        }
        // The game's steps, his starts, the ticks his row is owed its way up (rowwait.ts) and the ticks his glass may be in his hand.
        if (world.game.stepNumber !== step0) {
          step0 = world.game.stepNumber;
          got.steps.push(`${tick} step ${step0} ${world.game.pending?.what}:${world.game.pending?.actor}`);
        }
        if (man.action !== act0) {
          act0 = man.action;
          got.acts.push(`${tick} ${act0}`);
        }
        if (list.some((t) => t.kind === "card" && t.data.seat === "Vince" && t.data.upOwed === true)) got.owed.push(tick);
        if (mayCarryOn(world, "Vince", tick)) got.carried.push(tick);
      }
      return got;
    };
  };
  it(`16. rough, the nights of seeds ${[...HOLD_SEEDS, ...LIFT_SEEDS].join(", ")}: his five cards stay in his hand through the ticks of a sip, and go up to it on 12 ticks three times; in his glass on no tick, 50 mm a tick at the most, where the port aims`, async () => {
    await readTheList();
    // The cases, found in the nights as played (the engine alone).
    let HOLD: { seed: number; from: number; to: number } | null = null;
    const looked: string[] = [];
    for (const seed of HOLD_SEEDS) {
      const got = vinceIn(seed, HOLD_TICKS, true);
      const sip = got.sips.find((s) => s.cards === 5);
      looked.push(`seed ${seed}: ${got.sips.length} sips of his${got.sips.length ? ` (begun at ${got.sips.map((s) => `${s.from} with ${s.cards}`).join(", ")})` : ""}`);
      if (sip) { HOLD = { seed, from: sip.from, to: sip.to }; break; }
    }
    console.log(`MEASURED night.first, the engine alone, the list read, to tick ${HOLD_TICKS} or the first sip of Vince's begun with his five cards in his hand: ${looked.join("; ")}`);
    expect(HOLD, `the circumstance: a sip of Vince's that begins with his five cards in his hand, in the nights of seeds ${HOLD_SEEDS.join(", ")}`).not.toBeNull();
    if (!HOLD) return;
    const LIFTS: { seed: number; from: number; to: number; after: number }[] = [];
    for (const seed of LIFT_SEEDS) {
      const ways = vinceIn(seed, LIFT_TICKS).ways.filter((w) => w.cards === 5 && w.after > 0).sort((a, b) => a.after - b.after);
      const way = ways[0];
      expect(way, `seed ${seed}: the circumstance: a way of his five cards up to his hand begun after a sip of his has ended, in the first ${LIFT_TICKS} ticks`).toBeDefined();
      if (!way) return;
      console.log(`MEASURED night.first seed ${seed}, the engine alone, the first ${LIFT_TICKS} ticks: ${ways.length} ways of his five cards up after a sip of his; the soonest begun ${way.after} ticks after the sip's last tick, ticks ${way.from} to ${way.to}`);
      expect(way.to - way.from + 1, `seed ${seed}: the ticks of the way`).toBe(12);
      LIFTS.push({ seed, from: way.from, to: way.to, after: way.after });
    }
    expect(LIFTS.length, "the ways read").toBe(3);
    const scene = await sceneOf();
    try {
      const read = readerOf(scene);
      const mm = (x: number): string => (x * 1000).toFixed(1);

      // (a) The hold already in his hand, through the sip.
      const hold = read(HOLD.seed, HOLD.from, HOLD.to);
      console.log(
        `MEASURED rough, the three men built, night.first seed ${HOLD.seed}, ticks ${HOLD.from} to ${HOLD.to} as drawn: ${hold.sipTicks} of ${hold.ticks} ticks in a sip of Vince's (begun at ${hold.sipSince.join(", ")}); his cards in his hand on ${hold.inHand} card-ticks, on a way on ${hold.wayCards}; his glass stands on ${hold.stood} ticks; the longest step of a tick ${mm(hold.longest)} mm; the port's aim to ${mm(hold.aim)} mm from the card as drawn; the cards to ${mm(hold.fromRow)} mm from their places in his row, ${mm(hold.nearGlass)} mm from his glass's middle (seen from above) at the nearest, the nearest to being in it ${mm(hold.deepest)} mm.`,
      );
      expect([hold.ticks, hold.sipTicks, hold.sipSince], "every tick read is of the one sip (the night is the one measured)").toEqual([HOLD.to - HOLD.from + 1, HOLD.to - HOLD.from + 1, [HOLD.from]]);
      expect([hold.inHand, hold.wayCards], "his five cards are in his hand on every tick and none is on a way").toEqual([5 * hold.ticks, 0]);
      expect(hold.stood, "ticks on which his glass stands on the table").toBe(hold.ticks);
      expect(hold.bad, "cards in his glass, over 50 mm in a tick, or with no aim of the port").toEqual([]);
      expect(hold.deepest, "the nearest a card is to being in his glass, metres").toBeLessThanOrEqual(INSIDE_M);
      expect(hold.longest, "the longest step of a tick as drawn, metres").toBeLessThanOrEqual(DRAWN_STEP_STRICT_M);
      expect(hold.aim, "how far the port's aim is from the card as drawn, metres").toBeLessThanOrEqual(AIM_M);

      // (b) The three ways up to his hand nearest a sip: each begun after the sip had ended.
      for (const L of LIFTS) {
        // (24 ticks before the way, as it was read; no further back than the tick after the sip's last)
        const lead = Math.min(24, L.after - 1);
        const lift = read(L.seed, L.from - lead, L.to + 24);
        console.log(
          `MEASURED rough, the three men built, night.first seed ${L.seed}, ticks ${L.from - lead} to ${L.to + 24} as drawn: his cards on their way up on ticks ${lift.onWay[0]} to ${lift.onWay[lift.onWay.length - 1]} (${lift.onWay.length} ticks, ${lift.wayCards} card-ticks), ${lift.sipTicks} ticks of a sip; his glass stands on ${lift.stood} of ${lift.ticks} ticks; the longest step of a tick ${mm(lift.longest)} mm; the port's aim to ${mm(lift.aim)} mm from the card as drawn; the way ${mm(lift.fromRow)} mm long; ${mm(lift.nearGlass)} mm from his glass's middle (seen from above) at the nearest, the nearest to being in it ${mm(lift.deepest)} mm.`,
        );
        expect([lift.onWay[0], lift.onWay[lift.onWay.length - 1], lift.onWay.length, lift.wayCards], `seed ${L.seed}: the way's first and last tick, its ticks and card-ticks (the night is the one measured)`).toEqual([L.from, L.to, L.to - L.from + 1, 5 * (L.to - L.from + 1)]);
        expect(lift.sipTicks, `seed ${L.seed}: ticks of a sip of his (the way began with the sip over)`).toBe(0);
        expect(lift.stood, `seed ${L.seed}: ticks on which his glass stands on the table`).toBe(lift.ticks);
        expect(lift.bad, `seed ${L.seed}: cards in his glass, over 50 mm in a tick, or with no aim of the port`).toEqual([]);
        expect(lift.deepest, `seed ${L.seed}: the nearest a card is to being in his glass, metres`).toBeLessThanOrEqual(INSIDE_M);
        expect(lift.longest, `seed ${L.seed}: the longest step of a tick as drawn, metres`).toBeLessThanOrEqual(DRAWN_STEP_STRICT_M);
        expect(lift.aim, `seed ${L.seed}: how far the port's aim is from the card as drawn, metres`).toBeLessThanOrEqual(AIM_M);
      }
    } finally {
      scene.dispose();
    }
  }, 300_000);

  // ROW 15 IN A NIGHT (the lead's B9297: "a natural real late draw ... delayed player responses"; B9312).
  // The night of seed 1987, nothing set but when the player answers: at step 101 of the game he is asked
  // (tick 22371) and folds; the made-up player folds at tick 22743, here 480, 500 and 520 ticks later. The
  // hand goes on as it did (Donnie folds, Vince and Sal draw), and Vince's pick of a business at tick 24284
  // now falls while Sal's draw is waited for: he sips (216 ticks), the round opens and he is asked first, 103,
  // 123 and 143 ticks into the sip. Before rowwait.ts his row came up on the tick after, through his glass
  // (SEEN FAILING: 480 ticks late, a card 20.5 mm in his glass, 56.0 mm in a tick). Now the row waits for
  // the glass and goes up on the first tick after the sip (it ran its ticks out: the glass is down, his hand home). The game is not waited on: its steps
  // fall on the ticks they fell on before (MEASURED on c398e78beef2 without rowwait.ts, engine only:
  // step 110 turn:Vince at 23907 + late, step 111 turn:Sal at 24047 + late, his knock a tick after).
  const LATE = { seed: 1987, step: 101, answered: 22743, sip: [24284, 24499] as const, open: 23809, turn: 23907, next: 24047, by: [480, 500, 520] };
  /** The clearance asked of a way up beside his standing glass, metres (the lead's B9312: "5 mm clearance"). */
  const CLEAR_M = 0.005;
  it("15. rough, the night of seed 1987 with the player's fold 480, 500 and 520 ticks late: Vince is asked inside a sip of his; his row waits for his glass and goes up on the first tick after, 5 mm clear of it, 50 mm a tick at the most, where the port aims; the game's steps are where they were", async () => {
    await readTheList();
    const scene = await sceneOf();
    try {
      const read = readerOf(scene);
      const mm = (x: number): string => (x * 1000).toFixed(1);
      const home = sipHomeTicks("Vince");
      const bad: string[] = [];
      for (const by of LATE.by) {
        const last = LATE.sip[1] + 150;
        const got = read(LATE.seed, LATE.sip[0], last, { step: LATE.step, until: LATE.answered - 1 + by });
        // The first tick read on which he is out of the sip: it ran its 216 ticks out, the glass is down and his hand home.
        const free = LATE.sip[1] + 1;
        console.log(
          `MEASURED rough, the three men built, night.first seed ${LATE.seed}, the player's fold ${by} ticks late, ticks ${LATE.sip[0]} to ${last} as drawn: ${got.sipTicks} ticks in a sip of Vince's (begun at ${got.sipSince.join(", ")}); the way home of a cut sip would be read to tick ${got.carried[got.carried.length - 1]} (${home} ticks; this sip was not cut); his row owed its way up on ticks ${got.owed[0]} to ${got.owed[got.owed.length - 1]} (${got.owed.length}); his cards on their way up on ticks ${got.onWay[0]} to ${got.onWay[got.onWay.length - 1]} (${got.onWay.length} ticks, ${got.wayCards} card-ticks), in his hand in a sip on ${got.fanInSip} card-ticks; to ${mm(got.fromRow)} mm from their row places; the longest step of a tick ${mm(got.longest)} mm; the nearest to his glass ${mm(got.deepest)} mm (negative: outside); aim ${mm(got.aim)} mm; ${got.bad.length} card-ticks not as asked; steps ${got.steps.join(" | ")}; starts ${got.acts.join(" | ")}`,
        );
        expect([got.sipTicks, got.sipSince], `${by} ticks late: the one sip, whole (the night is the one measured)`).toEqual([LATE.sip[1] - LATE.sip[0] + 1, [LATE.sip[0]]]);
        // The game is not held: he is asked, and the next is asked, on the ticks of the night without the wait.
        expect(got.steps.slice(0, 4), `${by} ticks late: the game's steps`).toEqual([`${LATE.sip[0]} step 108 draw:Sal`, `${LATE.open + by} step 109 open_round:Sal`, `${LATE.turn + by} step 110 turn:Vince`, `${LATE.next + by} step 111 turn:Sal`]);
        expect(got.acts.slice(0, 3), `${by} ticks late: his starts`).toEqual([`${LATE.sip[0]} sip`, `${LATE.sip[1] + 1} idle`, `${LATE.next + by + 1} knock`]);
        // The row waits from the tick his turn is shown to the last tick his glass may be in his hand, and no longer.
        expect([got.owed[0], got.owed[got.owed.length - 1], got.owed.length], `${by} ticks late: the ticks his row is owed its way up, from his turn shown to the sip's end and no longer`).toEqual([LATE.turn + by + 1, free, free - (LATE.turn + by)]);
        expect(got.fanInSip, `${by} ticks late: card-ticks in his hand inside the sip`).toBe(0);
        expect([got.onWay[0], got.onWay.length, got.wayCards], `${by} ticks late: the way up begins on the first tick his hand is free, 12 ticks, 60 card-ticks`).toEqual([free + 1, 12, 60]);
        expect(got.onWay[got.onWay.length - 1], `${by} ticks late: his cards are in his hand before his next start (his knock)`).toBeLessThan(LATE.next + by + 1);
        expect(got.stood, `${by} ticks late: ticks on which his glass stands on the table`).toBe(got.ticks);
        for (const b of got.bad) bad.push(`${by} ticks late: ${b}`);
        expect(got.deepest, `${by} ticks late: the nearest a card is to his glass, metres (5 mm clear)`).toBeLessThanOrEqual(-CLEAR_M);
        expect(got.longest, `${by} ticks late: the longest step of a tick as drawn, metres`).toBeLessThanOrEqual(DRAWN_STEP_STRICT_M);
        expect(got.aim, `${by} ticks late: how far the port's aim is from the card as drawn, metres`).toBeLessThanOrEqual(AIM_M);
      }
      expect(bad, "cards in his glass, over 50 mm in a tick, or with no aim of the port").toEqual([]);
    } finally {
      scene.dispose();
    }
  }, 300_000);
});
