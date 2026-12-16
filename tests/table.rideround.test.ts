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
//   4. BETWEEN TWO TICKS TOO (the lead's B8752: "does not reverse direction or hide a 360-degree turn at any
//      interpolated frame"): the same ways read at 16 places a tick. About its own normal a card turns the short
//      turn and the path's own and no more (no whole turn hidden between two ticks); what it turns back is the
//      path's own turn at the most; its face's normal never swings back from the pile's; over any one tick's
//      time, begun at any of the 16 places, it turns 30 degrees at the most;
//   5. the same let go at every 5 degrees round, at each of the six places of his hand (see the note at the row).
//   6. row 5 for Vince and Donnie, whose rows lie a quarter turn either way, from the hand each holds his fan in.
//   7. the starts a night has, with the path turning as far under the card as a night turns it (to 120 either way).
//   8. TODO, not a pass: Sal's let go as his row lies with the path turning 60 and more on (not in a night read).
// Ticks and turns are asserted; nothing is timed. MEASURED in Node; nothing here is read in a headset
// (Headset: UNKNOWN).
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Pose, Quat, Vec3 } from "../src/core/world";
import type { SeatName } from "../src/game/events";
import { FAN_WAY_TICKS, WAY_TURN_DEGREES, fanCardPose, holdPointOf, rideWayPose, rowCardPose, salFanHoldAt } from "../src/scenes/table/cards";
import { manFanHold } from "../src/scenes/table/fanhold";
import { qLying, qMul, qTurn, yawOf } from "../src/scenes/table/kinds";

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
/** Places read in a tick's time (row 4). */
const SUB = 16;
/**
 * The same way read at SUB places a tick: `twist` what the card turns about its own normal in all (degrees, signed),
 * `back` what of that is against the whole, `window` the most it turns in any one tick's time, `swingBack` the most
 * its normal goes back from the path's (degrees), `jump` the most between two places.
 */
const rideFine = (inHand: Pose, hand: Vec3, lying: Quat, fromYaw: number, toYaw: number): { twist: number; back: number; window: number; swingBack: number; jump: number } => {
  const steps: number[] = [];
  const twists: number[] = [];
  let was = inHand.q;
  let swingBack = 0;
  let off = Infinity;
  const N = FAN_WAY_TICKS * SUB;
  for (let k = 1; k <= N; k++) {
    const yaw = fromYaw + ((toYaw - fromYaw) * k) / N;
    const base: Pose = { p: [hand[0], hand[1] - (0.01 * k) / SUB, hand[2]], q: qLying(yaw, false) };
    const share = 1 - k / N;
    const q = share > 0 ? rideWayPose(base, inHand, hand, share, lying, false, null, fromYaw).q : base.q;
    const d = qMul(q, [-was[0], -was[1], -was[2], was[3]]);
    const sn = Math.hypot(d[0], d[1], d[2]);
    const ang = 2 * Math.atan2(sn, Math.abs(d[3])) * (d[3] < 0 ? -1 : 1);
    const n = qTurn(was, [0, 1, 0]);
    twists.push(sn > 1e-15 ? deg(((d[0] * n[0] + d[1] * n[1] + d[2] * n[2]) / sn) * ang) : 0);
    steps.push(Math.abs(deg(ang)));
    // How far its normal is from the path's (a card lying face down: the same normal at every yaw).
    const nb = qTurn(base.q, [0, 1, 0]);
    const nq = qTurn(q, [0, 1, 0]);
    const from = deg(Math.acos(Math.max(-1, Math.min(1, nq[0] * nb[0] + nq[1] * nb[1] + nq[2] * nb[2]))));
    if (from > off) swingBack = Math.max(swingBack, from - off);
    off = Math.min(off, from);
    was = q;
  }
  const twist = twists.reduce((a, b) => a + b, 0);
  const back = twists.reduce((a, b) => a + (Math.sign(b) === -Math.sign(twist) ? Math.abs(b) : 0), 0);
  let window = 0;
  for (let i = 0; i + SUB <= steps.length; i++) window = Math.max(window, steps.slice(i, i + SUB).reduce((a, b) => a + b, 0));
  return { twist, back, window, swingBack, jump: Math.max(...steps) };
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

  it("4. between two ticks too, Sal's five let go at yaw 0: about its own normal the short turn and the path's and no more, nothing turned back but the path's own, the normal never back, 30 degrees in any one tick's time", () => {
    const lying = rowCardPose("Sal", 0, false).q;
    let mostTwist = 0;
    let mostBack = 0;
    let mostWindow = 0;
    let mostSwingBack = 0;
    let mostJump = 0;
    const bad: string[] = [];
    for (const { hand, cards } of salHands()) {
      for (const [i, inHand] of cards.entries()) {
        for (const to of [-17, 25, -30]) {
          const r = rideFine(inHand, hand, lying, 0, rad(to));
          mostTwist = Math.max(mostTwist, Math.abs(r.twist));
          mostBack = Math.max(mostBack, r.back);
          mostWindow = Math.max(mostWindow, r.window);
          mostSwingBack = Math.max(mostSwingBack, r.swingBack);
          mostJump = Math.max(mostJump, r.jump);
          if (Math.abs(r.twist) > 90 || r.back > Math.abs(to) + 0.5 || r.window > BAR_DEG || r.swingBack > 0.01) bad.push(`card ${i} to ${to}: about its normal ${r.twist.toFixed(1)}, back ${r.back.toFixed(2)}, a tick's time ${r.window.toFixed(1)}, normal back ${r.swingBack.toFixed(3)}`);
        }
      }
    }
    console.log(`MEASURED Sal's five let go at yaw 0, read at ${SUB} places a tick (${FAN_WAY_TICKS * SUB} places a way): about its own normal ${mostTwist.toFixed(1)} degrees in all at the most (a whole turn is 360), ${mostBack.toFixed(2)} of it turned back at the most; in any one tick's time ${mostWindow.toFixed(1)} degrees at the most; between two places ${mostJump.toFixed(2)}; its normal back from the pile's ${mostSwingBack.toFixed(4)} degrees at the most`);
    expect(bad, "ways with a whole turn, a turn back past the path's own, over the bar in a tick's time, or a normal that swings back").toEqual([]);
  });

  // Row 4's reading for a card let go at every 5 degrees round (each of the six places of his hand, the pile
  // -30, 0 and 25 on from there within the way's 12 ticks). BEFORE (MEASURED Dec 16, 2026, the first place of
  // his hand): out of it on 64 of 1,080 ways, none of them at yaw 0: over 30 degrees in one tick's time on 42
  // (to 41.5) and the face's normal back from the pile's on 43 (to 17.0 degrees); 4 of the 64 a card let go as
  // his ROW lies (yaw 180). `qWayTurn` picked the ticks of the swing from the turn about the normal that was
  // left, and that turn changes as the path turns under the card, so the swing began on another tick from one
  // reading to the next. Now picked once, by the turn the way started with (cards.ts, `rideWayPose`, the
  // lead's B8870). A card let go at another yaw than 0 turns more than the short turn about its normal (it
  // lies another way round than his hand holds it), so what row 4 holds to 90 degrees is held here to less
  // than a whole turn hidden: under 330.
  it("5. between two ticks too, let go at any yaw round with the path turning under the card: 30 degrees in any one tick's time, the normal never back, nothing turned back but the path's own, no whole turn", () => {
    const lying = rowCardPose("Sal", 0, false).q;
    let ways = 0;
    let mostTwist = 0;
    let mostWindow = 0;
    let mostSwingBack = 0;
    let mostBack = 0;
    let at = "";
    const bad: string[] = [];
    for (const [h, { hand, cards }] of salHands().entries()) {
      for (let from = -180; from < 180; from += 5) {
        for (const [i, inHand] of cards.entries()) {
          for (const to of [-30, 0, 25]) {
            const r = rideFine(inHand, hand, lying, rad(from), rad(from + to));
            ways += 1;
            mostTwist = Math.max(mostTwist, Math.abs(r.twist));
            if (r.window > mostWindow) { mostWindow = r.window; at = `hand ${h}, let go at ${from}, card ${i}, the pile ${to} on`; }
            mostSwingBack = Math.max(mostSwingBack, r.swingBack);
            mostBack = Math.max(mostBack, r.back - Math.abs(to));
            if (Math.abs(r.twist) >= 330 || r.back > Math.abs(to) + 0.5 || r.window > BAR_DEG || r.swingBack > 0.01) bad.push(`hand ${h} from ${from} card ${i} to ${to}: about its normal ${r.twist.toFixed(1)}, back ${r.back.toFixed(2)}, a tick's time ${r.window.toFixed(1)}, normal back ${r.swingBack.toFixed(2)}`);
          }
        }
      }
    }
    console.log(`MEASURED Sal's five let go at every 5 degrees round, six places of his hand, the pile -30, 0 and 25 on, read at ${SUB} places a tick: ${ways} ways; in any one tick's time ${mostWindow.toFixed(1)} degrees at the most (${at}); the normal back ${mostSwingBack.toFixed(3)} degrees at the most; turned back past the path's own ${Math.max(0, mostBack).toFixed(2)}; about its own normal ${mostTwist.toFixed(1)} degrees in all at the most`);
    expect(ways).toBe(6 * 72 * 5 * 3);
    expect(bad.slice(0, 12), `ways over the bar in a tick's time, with the normal back, turned back past the path's own, or a whole turn (${bad.length})`).toEqual([]);
  });
  // Vince's row lies at yaw 90 and Donnie's at -90, and each holds his fan another way than Sal: row 5's ways
  // from the hold the port gives each on the first tick of a night (seed 2), at the same six places about it.
  // BEFORE (MEASURED Dec 16, 2026, on the code before row 5's change): Vince 144 of 6,480 ways out (31.4
  // degrees in a tick's time, the normal 14.1 back), Donnie 504 (53.4 and 19.1).
  it("6. Vince's and Donnie's five the same, from the hand each holds his fan in: 30 degrees in any one tick's time, the normal never back, nothing turned back but the path's own, no whole turn", () => {
    const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    night.engine.step(1);
    const world = night.engine.world;
    for (const seat of ["Vince", "Donnie"] as const) {
      const lying = rowCardPose(seat, 0, false).q;
      const hold = manFanHold(seat, world.men[seat], world.tick, 4, world);
      expect(hold, `${seat}'s hold of his fan on tick ${world.tick}`).toBeTruthy();
      let ways = 0;
      let mostWindow = 0;
      let mostSwingBack = 0;
      let mostBack = 0;
      let mostTwist = 0;
      let at = "";
      const bad: string[] = [];
      for (const [h, [dx, dy, dz]] of ([[0, 0, 0], [0.04, 0, 0], [-0.04, 0, 0], [0, 0.04, 0], [0, 0, 0.04], [0, 0, -0.04]] as const).entries()) {
        const here: Pose = { p: [hold!.p[0] + dx, hold!.p[1] + dy, hold!.p[2] + dz], q: hold!.q };
        const cards = [0, 1, 2, 3, 4].map((i) => fanCardPose(here, i, 5));
        for (let from = -180; from < 180; from += 5) {
          for (const [i, inHand] of cards.entries()) {
            for (const to of [-30, 0, 25]) {
              const r = rideFine(inHand, here.p, lying, rad(from), rad(from + to));
              ways += 1;
              mostTwist = Math.max(mostTwist, Math.abs(r.twist));
              if (r.window > mostWindow) { mostWindow = r.window; at = `hand ${h}, let go at ${from}, card ${i}, the pile ${to} on`; }
              mostSwingBack = Math.max(mostSwingBack, r.swingBack);
              mostBack = Math.max(mostBack, r.back - Math.abs(to));
              if (Math.abs(r.twist) >= 330 || r.back > Math.abs(to) + 0.5 || r.window > BAR_DEG || r.swingBack > 0.01) bad.push(`hand ${h} from ${from} card ${i} to ${to}: about its normal ${r.twist.toFixed(1)}, back ${r.back.toFixed(2)}, a tick's time ${r.window.toFixed(1)}, normal back ${r.swingBack.toFixed(2)}`);
            }
          }
        }
      }
      console.log(`MEASURED ${seat}'s five (his row at yaw ${deg(yawOf(lying)).toFixed(0)}) let go at every 5 degrees round, six places of his hand, the pile -30, 0 and 25 on, read at ${SUB} places a tick: ${ways} ways; in any one tick's time ${mostWindow.toFixed(1)} degrees at the most (${at}); the normal back ${mostSwingBack.toFixed(3)} degrees at the most; turned back past the path's own ${Math.max(0, mostBack).toFixed(2)}; about its own normal ${mostTwist.toFixed(1)} degrees in all at the most`);
      expect(ways).toBe(6 * 72 * 5 * 3);
      expect(bad.slice(0, 12), `${seat}: ways over the bar in a tick's time, with the normal back, turned back past the path's own, or a whole turn (${bad.length})`).toEqual([]);
    }
  });
  // WHAT A NIGHT HAS (MEASURED Dec 16, 2026, the night of seed 2 to tick 30,000, rough, the three men built,
  // every reading of a ride as draw.ts asks it: 717, all named). The starts: Vince's at 90 and Donnie's at -90
  // (as their rows lie), Sal's at 180 (as his row lies) and at 0 (his exchange). The path had turned under the
  // card, with the card still on its way to it: Donnie's 115 degrees at the most, Vince's 102, Sal's from yaw 0
  // 23, Sal's from 180 none (seed 1987, Sal built: 23 and none as well). Rows 5 and 6 turn the path 30 at the
  // most; this row turns it to 120 either way for the three starts a night turns. These ways were inside the
  // bars before row 5's change too (the same numbers but one): the row keeps them there.
  it("7. the starts a night has with the path turning to 120 degrees either way under the card: 30 degrees in any one tick's time, the normal never back, nothing turned back but the path's own, no whole turn", () => {
    const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    night.engine.step(1);
    const world = night.engine.world;
    for (const [seat, from] of [["Vince", 90], ["Donnie", -90], ["Sal", 0]] as const) {
      const lying = rowCardPose(seat, 0, false).q;
      const hold = manFanHold(seat, world.men[seat], world.tick, 4, world);
      expect(hold, `${seat}'s hold of his fan on tick ${world.tick}`).toBeTruthy();
      if (seat !== "Sal") expect(Math.abs(deg(yawOf(lying)) - from), `${seat}'s row lies at ${from}`).toBeLessThan(1);
      let ways = 0;
      let mostWindow = 0;
      let mostSwingBack = 0;
      let at = "";
      const bad: string[] = [];
      for (const [h, [dx, dy, dz]] of ([[0, 0, 0], [0.04, 0, 0], [-0.04, 0, 0], [0, 0.04, 0], [0, 0, 0.04], [0, 0, -0.04]] as const).entries()) {
        const here: Pose = { p: [hold!.p[0] + dx, hold!.p[1] + dy, hold!.p[2] + dz], q: hold!.q };
        for (const [i, inHand] of [0, 1, 2, 3, 4].map((c) => fanCardPose(here, c, 5)).entries()) {
          for (let to = -120; to <= 120; to += 15) {
            const r = rideFine(inHand, here.p, lying, rad(from), rad(from + to));
            ways += 1;
            if (r.window > mostWindow) { mostWindow = r.window; at = `hand ${h}, card ${i}, the pile ${to} on`; }
            mostSwingBack = Math.max(mostSwingBack, r.swingBack);
            if (Math.abs(r.twist) >= 330 || r.back > Math.abs(to) + 0.5 || r.window > BAR_DEG || r.swingBack > 0.01) bad.push(`hand ${h} card ${i} to ${to}: about its normal ${r.twist.toFixed(1)}, back ${r.back.toFixed(2)}, a tick's time ${r.window.toFixed(1)}, normal back ${r.swingBack.toFixed(2)}`);
          }
        }
      }
      console.log(`MEASURED ${seat}'s five let go at yaw ${from}, six places of his hand, the pile -120 to 120 on by 15, read at ${SUB} places a tick: ${ways} ways; in any one tick's time ${mostWindow.toFixed(1)} degrees at the most (${at}); the normal back ${mostSwingBack.toFixed(3)} degrees at the most`);
      expect(ways).toBe(6 * 5 * 17);
      expect(bad.slice(0, 12), `${seat}: ways over the bar in a tick's time, with the normal back, turned back past the path's own, or a whole turn (${bad.length})`).toEqual([]);
    }
  });
  // NOT A PASS, and not in a night read (Sal's cards let go as his row lies went on paths that did not turn,
  // seeds 2 and 1987). Row 7's ways for Sal's let go at yaw 180, the first hand of the night of seed 2 and five
  // places about it. MEASURED Dec 16, 2026: inside the bar with the pile -120 to 45 on (27.4 degrees at the
  // most; before row 5's change 6 of 30 ways out at -45 and 24 at 45, the normal to 13.8 back). Out with the
  // pile 60 on (6 of 30 ways, 30.1 degrees), 75 (24, 32.8), 90, 105 and 120 (all 30: 35.4, 38.1, 40.8; before
  // the change 41.0, 40.8, 38.3 in a tick's time, 31.5, 33.8, 36.1 on a whole tick). His card there turns over
  // 200 degrees about its normal the same way as the path, and the swing's nine ticks at 26 with the path's own
  // 5 to 10 a tick beside them do not fit under 30. NOT SHOWN IMPOSSIBLE on the way's 12 ticks: spread evenly
  // over all 12, some 17 a tick with the path's 10 would be under the bar on paper (not tried), but that is
  // another count of the swing's ticks (cards.ts, WAY_TURN_STEPS 9), a step limit that is not changed for a
  // way no night has.
  it.todo("8. Sal's let go as his row lies (yaw 180) with the path turning 60 to 120 degrees on under the card: 30.1 to 40.8 degrees in a tick's time");
});
