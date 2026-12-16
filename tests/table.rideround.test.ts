// A CARD THAT LEAVES A MAN'S HAND ONTO A PATH GOES ROUND AS THE PATH STARTED, NOT AS HIS ROW LIES (the lead's
// B8738, Dec 16, 2026: "the over-30-degree turn on 18 ticks" of Sal's own exchange).
//
// What is read: `rideWayPose` of src/scenes/table/cards.ts, the turn the table's drawer gives a card that has
// `share` of its way from a man's hand left on its path (draw.ts, carryFan, the riders). No scene is built: the
// hand is Sal's fan at the world's hold of his seat and near it, the path a card laid face down that turns
// about the upright from the yaw it was let go at to the pile's.
// MEASURED on the join's 2564350c0270 (seed 2, rough, built Sal and the table, as drawn): his exchange lets a
// card go lying at yaw 0, a half turn from his row (180). The way round about its normal was taken nearest to
// his ROW's (189, 178, 155 degrees), so the short turn (9, -2, -25) was read 369, 358 and 333: card.51 turned
// 32.1 to 30.0 degrees a tick for 12 ticks, card.10 37.8 and card.37 57.0 on the tick the turn went from the
// one reading to the other. With the way round taken from the yaw the path started at: 16.3, 16.3 and 16.6 at
// the most, and the same on seed 1987 (card.8, .19, .44: 16, 16, 17).
//   1. Sal's five cards let go at yaw 0 to a pile at -17, 25 and -30 degrees, the hand at the seat's hold and
//      40 mm from it each way: no card turns over 30 degrees in a tick, nor over what the way's own rule gives
//      at 12 ticks (three quarters of WAY_TURN_DEGREES) with the path's own turn beside it;
//   2. a card let go lying as the man's row lies, his yaw named or left out: the same turn to the last digit
//      for the three men (every fold, discard and gather before this);
//   3. let go at any yaw (every 5 degrees round): the most is printed and is 30 at the most.
// Ticks and turns are asserted; nothing is timed. MEASURED in Node; nothing here is read in a headset
// (Headset: UNKNOWN).
import { describe, expect, it } from "vitest";
import type { Pose, Quat, Vec3 } from "../src/core/world";
import type { SeatName } from "../src/game/events";
import { FAN_WAY_TICKS, WAY_TURN_DEGREES, fanCardPose, holdPointOf, rideWayPose, rowCardPose, salFanHoldAt } from "../src/scenes/table/cards";
import { qLying, qMul, yawOf } from "../src/scenes/table/kinds";

const BAR_DEG = 30;
const deg = (r: number): number => (r * 180) / Math.PI;
const rad = (d: number): number => (d * Math.PI) / 180;
/** The turn from `a` to `b`, degrees (the arc tangent's form: sound for small turns too). */
const turnDeg = (a: Quat, b: Quat): number => {
  const d = qMul(b, [-a[0], -a[1], -a[2], a[3]]);
  return deg(2 * Math.atan2(Math.hypot(d[0], d[1], d[2]), Math.abs(d[3])));
};
/** The turns a tick of a card's way down from `inHand` onto a path let go at `fromYaw` that turns to `toYaw` over the way's ticks. */
const rideTurns = (inHand: Pose, hand: Vec3, lying: Quat, fromYaw: number, toYaw: number, named: boolean): number[] => {
  const turns: number[] = [];
  let was = inHand.q;
  for (let k = 1; k <= FAN_WAY_TICKS; k++) {
    const yaw = fromYaw + ((toYaw - fromYaw) * k) / FAN_WAY_TICKS;
    const base: Pose = { p: [hand[0], hand[1] - 0.01 * k, hand[2]], q: qLying(yaw, false) };
    const share = 1 - k / FAN_WAY_TICKS;
    const q = share > 0 ? (named ? rideWayPose(base, inHand, hand, share, lying, false, null, fromYaw) : rideWayPose(base, inHand, hand, share, lying, false, null)).q : base.q;
    turns.push(turnDeg(was, q));
    was = q;
  }
  return turns;
};
const salHands = (): { hand: Vec3; cards: Pose[] }[] => {
  const at = holdPointOf("Sal");
  const out: { hand: Vec3; cards: Pose[] }[] = [];
  for (const [dx, dy, dz] of [[0, 0, 0], [0.04, 0, 0], [-0.04, 0, 0], [0, 0.04, 0], [0, 0, 0.04], [0, 0, -0.04]] as const) {
    const hand: Vec3 = [at[0] + dx, at[1] + dy, at[2] + dz];
    out.push({ hand, cards: [0, 1, 2, 3, 4].map((i) => fanCardPose(salFanHoldAt(hand), i, 5)) });
  }
  return out;
};

describe("a card that leaves a hand onto a path goes round as the path started (B8738)", () => {
  it("1. Sal's five let go at yaw 0, a half turn from his row, to the pile: no turn over 30 degrees in a tick, nor over the way's own rule with the path's turn beside it", () => {
    const lying = rowCardPose("Sal", 0, false).q;
    expect(Math.abs(Math.abs(deg(yawOf(lying))) - 180), "his row lies a half turn from yaw 0").toBeLessThan(1);
    let most = 0;
    const over: string[] = [];
    for (const { hand, cards } of salHands()) {
      for (const [i, inHand] of cards.entries()) {
        for (const to of [-17, 25, -30]) {
          const own = Math.abs(to) / FAN_WAY_TICKS;
          const rule = (WAY_TURN_DEGREES * 3) / 4 + own + 0.5;
          for (const [k, turn] of rideTurns(inHand, hand, lying, 0, rad(to), true).entries()) {
            most = Math.max(most, turn);
            if (turn > Math.min(BAR_DEG, rule)) over.push(`card ${i} to ${to} tick ${k + 1}: ${turn.toFixed(1)}`);
          }
        }
      }
    }
    console.log(`MEASURED Sal's five let go at yaw 0, six places of his hand, three piles: the most turn in a tick ${most.toFixed(1)} degrees (the bar ${BAR_DEG}; the way's own rule at 12 ticks ${((WAY_TURN_DEGREES * 3) / 4).toFixed(1)})`);
    expect(over, "ticks over the bar or the way's rule").toEqual([]);
  });

  it("2. a card let go lying as his row lies, the yaw named or left out: the same turn to the last digit, the three men", () => {
    let n = 0;
    for (const seat of ["Sal", "Vince", "Donnie"] as SeatName[]) {
      const row = rowCardPose(seat, 0, false);
      const hand = holdPointOf(seat);
      const hold = salFanHoldAt(hand);
      for (let i = 0; i < 5; i++) {
        const inHand = fanCardPose(hold, i, 5);
        for (const to of [-30, 0, 25]) {
          for (let k = 1; k < FAN_WAY_TICKS; k++) {
            const yaw = yawOf(row.q) + (rad(to) * k) / FAN_WAY_TICKS;
            const base: Pose = { p: [hand[0], hand[1] - 0.01 * k, hand[2]], q: qLying(yaw, false) };
            const share = 1 - k / FAN_WAY_TICKS;
            const a = rideWayPose(base, inHand, hand, share, row.q, false, null);
            const b = rideWayPose(base, inHand, hand, share, row.q, false, null, yawOf(row.q));
            expect(b.q, `${seat} card ${i} to ${to} tick ${k}`).toEqual(a.q);
            expect(b.p).toEqual(a.p);
            n++;
          }
        }
      }
    }
    expect(n).toBe(3 * 5 * 3 * (FAN_WAY_TICKS - 1));
  });

  it("3. let go at any yaw round: no turn over 30 degrees in a tick", () => {
    const lying = rowCardPose("Sal", 0, false).q;
    let most = 0;
    let at = "";
    const over: string[] = [];
    const { hand, cards } = salHands()[0]!;
    for (let from = -180; from < 180; from += 5) {
      for (const [i, inHand] of cards.entries()) {
        for (const to of [-30, 0, 25]) {
          for (const [k, turn] of rideTurns(inHand, hand, lying, rad(from), rad(from + to), true).entries()) {
            if (turn > most) { most = turn; at = `let go at ${from}, card ${i}, the pile ${to} on, tick ${k + 1}`; }
            if (turn > BAR_DEG) over.push(`from ${from} card ${i} to ${to} tick ${k + 1}: ${turn.toFixed(1)}`);
          }
        }
      }
    }
    console.log(`MEASURED Sal's five let go at every 5 degrees round, the pile -30, 0 and 25 on from there: the most turn in a tick ${most.toFixed(1)} degrees (${at})`);
    expect(over.slice(0, 12), `ticks over ${BAR_DEG} degrees (${over.length})`).toEqual([]);
  });
});
