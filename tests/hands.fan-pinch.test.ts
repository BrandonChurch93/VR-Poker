// A CARD OUT OF THE FAN THE OTHER HAND HOLDS IS TAKEN BY A PINCH ALONE (rulings B650 (3), B3440 (a)).
//
// The pinch is `pinch` of the hand's input at tuning.grabPinch (0.7) or over:
//   a controller: the trigger (sources/controllers.ts: pinch = trigger); the squeeze curls the last three fingers
//     and gives no pinch;
//   a tracked hand: the gap from the thumb's tip to the index's tip (sources/tracked.ts: 0 at 66 mm, 1 at 20 mm,
//     so 0.7 at 33.8 mm or nearer).
// A hand closed by its last three fingers and no pinch (a controller's squeeze alone, a tracked hand that points or
// presses the watch on the wrist that holds the fan) takes no such card, at 25.1 mm from its grip point, where the
// top card of the fan stood on the join's tree when tests/hands.twohand.test.ts went red (the reach is 42 mm).
//
// The table here is made up for the row: one card whose `where` is "hand", laid 25.1 mm off the right hand's grip
// point by the hands' own measure, so the row reads the same on a tree whose table offers a fan's cards and on one
// whose table does not.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { FiveFingers, HandInput, Inputs, Pose, Vec3 } from "../src/core/world";
import { controllerHand, handsBench, handsSystem, handsTuning, jointsOf, trackedHand } from "../src/hands";
import { add, rot, toRoom } from "../src/hands/math";
import { CURLS, restPose } from "../src/hands/poses";
import type { TablePort, ThingShape } from "../src/hands/port";
import { JOINT, jointPlace, palmPointLocal, pinchPointLocal } from "../src/hands/skeleton";

const HEAD: Pose = { p: [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3], q: [0, 0, 0, 1] };
const OFF_M = 0.0251;
const CARD_ID = "card.made";
const fistOf = (c: FiveFingers) => (c[2] + c[3] + c[4]) / 3;
const mix = (a: number, b: number, f: number) => a + (b - a) * f;

interface Way {
  name: string;
  /** null: printed, no bar (the source itself reads a pinch on it). */
  takes: boolean | null;
  /** The right hand's input at `closed` of the way from open (0) to shut (1), its wrist asked at `wrist`. */
  hand: (wrist: Pose, closed: number, last: HandInput) => HandInput;
}
const OPEN: FiveFingers = CURLS.open;
const tracked = (name: string, takes: boolean | null, shut: { pinch: number; curl: FiveFingers }): Way => ({
  name,
  takes,
  hand: (wrist, closed, last) => trackedHand("right", jointsOf("right", wrist, mix(0, shut.pinch, closed), OPEN.map((c, i) => mix(c, shut.curl[i]!, closed)) as FiveFingers), last),
});
// the grip pose that puts the controller's wrist where it is asked: the source's own offset is read off one call
const controller = (name: string, takes: boolean, shut: { trigger: number; squeeze: number }): Way => ({
  name,
  takes,
  hand: (wrist, closed, last) => {
    const at = controllerHand("right", { grip: wrist, trigger: 0, squeeze: 0 }, last).wrist.p;
    const grip: Pose = { p: [wrist.p[0] * 2 - at[0], wrist.p[1] * 2 - at[1], wrist.p[2] * 2 - at[2]], q: wrist.q };
    return controllerHand("right", { grip, trigger: shut.trigger * closed, squeeze: shut.squeeze * closed }, last);
  },
});
const WAYS: Way[] = [
  controller("a controller: the trigger alone", true, { trigger: 1, squeeze: 0 }),
  controller("a controller: the trigger with the squeeze", true, { trigger: 1, squeeze: 1 }),
  controller("a controller: the squeeze alone", false, { trigger: 0, squeeze: 1 }),
  tracked("a tracked hand: thumb and index pinched, the rest loose", true, { pinch: 1, curl: [0.3, 0.3, 0.1, 0.1, 0.1] }),
  tracked("a tracked hand: thumb and index pinched, the rest curled in", true, { pinch: 1, curl: CURLS.pinchRest }),
  tracked("a tracked hand: pointing, as it presses the watch (CURLS.point)", false, { pinch: 0, curl: CURLS.point }),
  tracked("a tracked hand: the last three fingers closed, the index a quarter curled", false, { pinch: 0, curl: [0.5, 0.25, 0.9, 0.9, 0.9] }),
  // a fist's thumb tip lies by its index tip: the tracked source reads that gap as a pinch, so the hands are told of one
  tracked("a tracked hand: a whole fist", null, { pinch: 0, curl: CURLS.fist }),
];

/** The index tip's distance from the palm's middle, metres, of a hand whose joints are given. */
const indexOut = (h: HandInput): number => {
  if (!h.joints) return NaN;
  const tip = jointPlace(h.joints, JOINT["index-finger-tip"]), palm = toRoom(h.wrist, palmPointLocal("right"));
  return Math.hypot(tip[0] - palm[0], tip[1] - palm[1], tip[2] - palm[2]);
};

/** The hand closes over `over` ticks at the card and stays shut to the 66th. */
const played = (way: Way, over = 6) => {
  const bench = handsBench({ seed: 3440 });
  bench.world.ui.screen = "seated";
  let card: ThingShape | null = null;
  const port: TablePort = {
    ...bench.table.port,
    near: (w, at, r, side) => (card ? [card, ...bench.table.port.near(w, at, r, side).filter((s) => s.kind !== "card" && s.kind !== "fan")] : []),
    shape: (w, id) => (card && id === CARD_ID ? card : bench.table.port.shape(w, id)),
  };
  const hands = handsSystem(port);
  hands.init?.(bench.world, bench.engine.ctx);
  const left = restPose("left", config);
  const base = restPose("right", config);
  // over the felt, clear of the table and of every thing on it
  const wrist: Pose = { p: [0.2, config.seat.tableHeightM + 0.3, 0.45], q: base.q };
  let last: HandInput = { tracked: true, wrist, pinch: 0, curl: OPEN, joints: null };
  const inputs = (tick: number, closed: number): Inputs => {
    last = way.hand(wrist, closed, last);
    return { tick, head: HEAD, hands: { left: { tracked: true, wrist: { p: left.p, q: left.q }, pinch: 0, curl: left.curl, joints: null }, right: last }, presses: [] };
  };
  let tick = 0;
  // the open hand comes to rest at its place; the card is then laid off the grip point the hands will ask from
  for (; tick < 40; tick++) hands.step?.(bench.world, inputs(tick, 0), tick, bench.engine.ctx);
  const at = bench.world.hands.right.wrist;
  const settled = Math.hypot(at.p[0] - wrist.p[0], at.p[1] - wrist.p[1], at.p[2] - wrist.p[2]);
  const pinchAt = toRoom(at, pinchPointLocal("right"));
  const halfHeight = 0.0002;
  // a flat thing is reached in its own frame: this card lies OFF_M off its own face from the grip point, its middle under it
  card = { id: CARD_ID, kind: "card", p: add(pinchAt, rot(at.q, [0, -(OFF_M + halfHeight), 0] as Vec3)), q: at.q, radius: 0.045, halfHeight, flat: true, where: "hand", owner: "You" };
  let tookAt = -1;
  let shut = last;
  let pinchMost = 0;
  let atTake: HandInput | null = null;
  for (let i = 1; i <= 66; i++, tick++) {
    hands.step?.(bench.world, inputs(tick, Math.min(1, i / over)), tick, bench.engine.ctx);
    if (i === over) shut = last;
    pinchMost = Math.max(pinchMost, last.pinch);
    if (tookAt < 0 && bench.world.hands.right.holds === CARD_ID) { tookAt = i; atTake = last; }
  }
  hands.dispose();
  return { tookAt, settled, pinch: shut.pinch, pinchMost, fist: fistOf(shut.curl), index: shut.curl[1], out: indexOut(shut), atTake: atTake as HandInput | null };
};

describe("a card out of the fan the other hand holds is taken by a pinch alone (rulings B650 (3), B3440 (a))", () => {
  it("25.1 mm from the grip point: a controller's trigger and a tracked hand's pinch take it; a squeeze alone and a hand closed by its last three fingers with the index out take none", () => {
    const T = handsTuning;
    const rows = WAYS.map((w) => ({ w, r: played(w) }));
    for (const { w, r } of rows)
      console.log(`[fan-pinch] ${w.name}: pinch ${r.pinch.toFixed(2)} (the most on the way ${r.pinchMost.toFixed(2)}), last three fingers ${r.fist.toFixed(2)}, index ${r.index.toFixed(2)}; ${r.tookAt < 0 ? "took none in 66 ticks" : `took the card on tick ${r.tookAt} of the closing`}`);
    const wrong: string[] = [];
    for (const { w, r } of rows) {
      // the hand stood where it was asked, so the card is 25.1 mm from the grip point
      if (r.settled > 0.0005) wrong.push(`${w.name}: the wrist came to rest ${(r.settled * 1000).toFixed(2)} mm from the asked place`);
      if (w.takes === null) continue;
      if (w.takes) {
        if (r.pinch < T.grabPinch) wrong.push(`${w.name}: the source gave a pinch of ${r.pinch.toFixed(2)}, under ${T.grabPinch}`);
        if (r.tookAt < 0) wrong.push(`${w.name}: the card was not taken`);
      } else {
        // the row binds only on a hand that is closed and does not pinch
        if (r.pinchMost >= T.grabPinch) wrong.push(`${w.name}: the source gave a pinch of ${r.pinchMost.toFixed(2)} on the way`);
        if (r.fist < T.grabFist) wrong.push(`${w.name}: the last three fingers stand at ${r.fist.toFixed(2)}, under ${T.grabFist}: the hand is not closed`);
        if (r.tookAt >= 0) wrong.push(`${w.name}: took the card on tick ${r.tookAt} of the closing`);
      }
    }
    expect(OFF_M).toBeLessThan(T.grabReachM);
    expect(wrong).toEqual([]);
  });

  // Ruling B3462: a tracked whole fist reads a pinch from the source (its thumb's tip lies by its index's tip), and it
  // is told from a pinch by the index tip's distance from the palm's middle: the fist's index is curled into the palm,
  // a pinch's stands out on the thumb. The bar lies midway between the two shut poses.
  it("a tracked hand that is a whole fist when it closes at the card takes none: its index tip lies in at the palm, 8 mm or more nearer than a pinch's", () => {
    const fist = WAYS.find((w) => w.name === "a tracked hand: a whole fist")!;
    const loose = WAYS.find((w) => w.name === "a tracked hand: thumb and index pinched, the rest loose")!;
    const curled = WAYS.find((w) => w.name === "a tracked hand: thumb and index pinched, the rest curled in")!;
    const mm = (m: number) => (m * 1000).toFixed(1);
    // shut in one tick: the hand is the whole pose on the tick it closes
    const one = { fist: played(fist, 1), loose: played(loose, 1), curled: played(curled, 1) };
    const said = (r: ReturnType<typeof played>) => (r.tookAt < 0 ? "took none in 66 ticks" : `took the card on tick ${r.tookAt}`);
    console.log(`[fan-pinch] the index tip's distance from the palm's middle, shut, mm: the whole fist ${mm(one.fist.out)} (pinch read ${one.fist.pinch.toFixed(2)}), the pinch with the rest loose ${mm(one.loose.out)}, the pinch with the rest curled in ${mm(one.curled.out)}; the fist is ${mm(Math.min(one.loose.out, one.curled.out) - one.fist.out)} nearer than the nearer pinch`);
    console.log(`[fan-pinch] shut in one tick at the card: the whole fist ${said(one.fist)}; the pinch with the rest loose ${said(one.loose)}; the pinch with the rest curled in ${said(one.curled)}`);
    // printed, no bar (the lead's B3494, 1): a fist that closes over 6 ticks passes through a half-closed hand, which is a
    // loose pinch (3.5 mm apart at that tick, under the 8 mm); how a real headset hand closes is UNKNOWN
    const slow = { fist: played(fist, 6), loose: played(loose, 6), curled: played(curled, 6) };
    const then = (r: ReturnType<typeof played>) => (r.atTake ? `${said(r)}, the hand then at pinch ${r.atTake.pinch.toFixed(2)}, its index tip ${mm(indexOut(r.atTake))} mm from the palm's middle` : said(r));
    console.log(`[fan-pinch] closing over 6 ticks at the card (printed, no bar on the fist; on a real headset hand UNKNOWN): the whole fist ${then(slow.fist)}; the pinch with the rest loose ${then(slow.loose)}; the pinch with the rest curled in ${then(slow.curled)}`);
    expect(Math.min(one.loose.out, one.curled.out) - one.fist.out, "the fist's index tip is nearer the palm's middle than the nearer pinch's by, m").toBeGreaterThanOrEqual(0.008);
    expect(one.fist.pinch, "the source reads a pinch on the whole fist").toBeGreaterThanOrEqual(handsTuning.grabPinch);
    expect(one.fist.tookAt, "the whole fist, shut in one tick, took the card on tick").toBe(-1);
    expect(one.loose.tookAt, "the pinch with the rest loose, shut in one tick, took the card on tick").toBeGreaterThan(0);
    expect(one.curled.tookAt, "the pinch with the rest curled in, shut in one tick, took the card on tick").toBeGreaterThan(0);
    expect(slow.loose.tookAt, "the pinch with the rest loose, closing over 6 ticks, took the card on tick").toBeGreaterThan(0);
    expect(slow.curled.tookAt, "the pinch with the rest curled in, closing over 6 ticks, took the card on tick").toBeGreaterThan(0);
  });
});
