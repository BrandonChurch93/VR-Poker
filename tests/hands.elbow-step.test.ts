// THE DRAWN ELBOW'S LARGEST STEP WHILE THE ELBOW'S RULE GOES FROM THE FLOOR TO THE WRIST'S HEIGHT (the lead's B3882 (5), Dec 8, 2026).
//
// WHY: the trial's narrowed rule (src/hands/sleeve.ts: SLEEVE.elbowFloorToM, elbowAsideFromM, elbowUnderWristM) holds
// the elbow under the floor as written up to a wrist 1.10 m over the room's floor, under the wrist's own height from
// 1.24 m up, and goes from the one to the other between. A wrist that rises through that band takes the elbow up
// with it. The lead's word: "A row for the drawn elbow's largest step between drawn steps while the blend runs in a
// played reach; bar: the ordinary night's largest elbow step; red first if it is over."
//
// THE DRAWN ELBOW: armEnd's `elbow` (SLEEVE.forearmM up the drawn forearm's line), with the wrists of the steps
// before and the heads the port hands given as the page gives them. A step is the way it moves from one step of the
// night to the next.
//
// THE BAR, read here and not written down: the largest such step of either hand over hand.whole, seed 1987, steps 1
// to TICKS, played by the made-up player's hands (the list read before it, B904).
//
// THE PLAYED REACH: the press as pipeline/look/bench/hands_tools/head_press.mjs and the rows of
// tests/hands.elbow-high.test.ts lead it: night.later, seed 1987; from the night's first step the right wrist is
// asked, each step, a share (n + 1) / 20 of the way from where it stands to the place, with the place's turn at once;
// 20 steps of lead and 40 of hold. The place: the wrist the page's own script asked for at the pressed tick of the
// pat fwd 30, side 30, turn -60, heel 20 on Sal's head (the still's record, commit 8276e366), fixed here (the page
// reads his head again each step; here the place does not move with him).
//   Row 1: with the wrist in the band (a step counts when either of its two wrists stands between the two heights, as
//   the file ships them) the drawn elbow's largest step is no more than the bar.
//   Row 2, the same way led no faster than the night: the wrist is asked toward the place by at most the ordinary
//   night's own largest wrist step each step, its turn going with the share of the way; 40 steps to come there and
//   40 held; the same bar on the same steps.
//   Row 3, a find of Dec 8 (11:50 AM MT), the hold: the same lead at the night's pace held 160 steps; the drawn
//   elbow's largest step over ALL the steps is no more than the bar. (MEASURED on the branch alone when written: at
//   step 136, the wrist standing still at the place, the drawn elbow goes 303.0 mm in one step and stands above the
//   wrist; the step after, the wrist itself goes 66.0 mm. The band is not in it: the wrist stands over it.)
// PRINTED beside each: the wrist's own step where the elbow's was largest, the largest over all steps and where, and
// the same lead read with the floor as written at every height (the rule before the trial), so that what the band
// adds is told apart from what the lead's pace gives.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Quat, Vec3, World } from "../src/core/world";
import { SLEEVE, armEnd, type ArmPose } from "../src/hands/sleeve";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

const TICKS = 7400;
/** Steps the lead at the night's pace is given to come to the place before the hold is counted. */
const ARRIVE = 40;
const SIDES: HandSide[] = ["left", "right"];
const PLACE = { p: [0.10295937410422674, 1.342260579820176, -0.5775063871386867] as Vec3, q: [0.559254614987047, 0.3526333880150341, -0.20976013381137582, 0.7203364877167905] as Quat };
const far = (a: Readonly<Vec3>, c: Readonly<Vec3>): number => Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]);
/** The band of wrist heights over which the trial's rule goes from the floor to the wrist's height, as the file ships it. */
const BAND = { from: SLEEVE.elbowFloorToM as number, to: SLEEVE.elbowAsideFromM as number };
const slerp = (a: Quat, b: Quat, t: number): Quat => {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const s = d < 0 ? -1 : 1;
  d = Math.min(1, Math.abs(d));
  const th = Math.acos(d);
  const [x, y] = th < 1e-6 ? [1 - t, t] : [Math.sin((1 - t) * th) / Math.sin(th), Math.sin(t * th) / Math.sin(th)];
  const q = [a[0] * x + b[0] * y * s, a[1] * x + b[1] * y * s, a[2] * x + b[2] * y * s, a[3] * x + b[3] * y * s];
  const n = Math.hypot(...q) || 1;
  return [q[0]! / n, q[1]! / n, q[2]! / n, q[3]! / n];
};

type Steps = { elbow: number; wrist: number; at: number; wristHighAt: number; wristStepAt: number; inBand: number; inBandWrist: number };
/** Reads the drawn elbow's steps of `sides` over `ticks` steps of a night. */
const stepsOf = (night: ReturnType<typeof startNight>, ticks: number, sides: HandSide[]): Steps => {
  const world = night.engine.world as World;
  const before: Record<HandSide, ArmPose[]> = { left: [], right: [] };
  const last: Partial<Record<HandSide, { elbow: Vec3; wrist: Vec3 }>> = {};
  const got: Steps = { elbow: 0, wrist: 0, at: 0, wristHighAt: NaN, wristStepAt: NaN, inBand: 0, inBandWrist: 0 };
  for (let t = 1; t <= ticks; t++) {
    night.engine.step(1);
    const heads = tablePort.headsDrawn?.(world) ?? [];
    for (const side of sides) {
      const w0 = world.hands[side].wrist;
      const wrist: ArmPose = { p: [w0.p[0], w0.p[1], w0.p[2]], q: [w0.q[0], w0.q[1], w0.q[2], w0.q[3]], heads };
      const elbow = armEnd(side, wrist, config, 24, SLEEVE.endM, before[side].map((x) => ({ ...x, heads }))).elbow;
      const was = last[side];
      if (was) {
        const e = far(elbow, was.elbow), w = far(wrist.p, was.wrist);
        got.wrist = Math.max(got.wrist, w);
        if (e > got.elbow) { got.elbow = e; got.at = t; got.wristHighAt = wrist.p[1]; got.wristStepAt = w; }
        if (Math.max(wrist.p[1], was.wrist[1]) >= BAND.from && Math.min(wrist.p[1], was.wrist[1]) <= BAND.to && e > got.inBand) { got.inBand = e; got.inBandWrist = w; }
      }
      last[side] = { elbow, wrist: wrist.p };
      before[side].unshift({ p: wrist.p, q: wrist.q });
      before[side].length = Math.min(before[side].length, SLEEVE.easeTicks - 1);
    }
  }
  return got;
};
/** The press's night with the right wrist led to the place: by the tool's shares, or by at most `most` metres a step. */
const led = (most?: number, hold = 40): Steps => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []) as unknown as { at(tick: number, w: Readonly<World>): Inputs };
  let n = 0;
  night.setSource({ name: "scripted", gripBlend: 1, at(tick: number, w: Readonly<World>): Inputs {
    const inputs = hands.at(tick, w);
    const from = w.hands.right.wrist.p, fromQ = w.hands.right.wrist.q as Quat;
    const d = far(PLACE.p, from);
    const u = most === undefined ? Math.min(1, (n + 1) / 20) : d > 1e-9 ? Math.min(1, most / d) : 1;
    inputs.hands.right.wrist = {
      p: [from[0] + (PLACE.p[0] - from[0]) * u, from[1] + (PLACE.p[1] - from[1]) * u, from[2] + (PLACE.p[2] - from[2]) * u],
      q: most === undefined ? PLACE.q : slerp([fromQ[0], fromQ[1], fromQ[2], fromQ[3]], PLACE.q, u),
    };
    n++;
    return inputs;
  } } as unknown as InputSource);
  // the way is read at the night's first step; the lead at the night's pace takes ARRIVE steps (MEASURED: the wrist stands at the place from step 34)
  return stepsOf(night, (most === undefined ? 20 : ARRIVE) + hold, ["right"]);
};
/** The same reading with the floor as written at every height: the rule before the trial. */
const asWritten = <T,>(f: () => T): T => {
  const nums = SLEEVE as unknown as { elbowFloorToM: number; elbowAsideFromM: number };
  const was = { to: nums.elbowFloorToM, from: nums.elbowAsideFromM };
  nums.elbowFloorToM = 99;
  nums.elbowAsideFromM = 100;
  try { return f(); } finally { nums.elbowFloorToM = was.to; nums.elbowAsideFromM = was.from; }
};
const mm = (x: number): string => (x * 1000).toFixed(1);
const say = (s: Steps): string => `with the wrist in the band ${BAND.from} to ${BAND.to} m the drawn elbow's largest step ${mm(s.inBand)} mm (the wrist's own step there ${mm(s.inBandWrist)} mm); over all the steps read ${mm(s.elbow)} mm (at step ${s.at}, the wrist ${s.wristHighAt.toFixed(3)} m over the floor, its own step there ${mm(s.wristStepAt)} mm); the wrist's own largest step ${mm(s.wrist)} mm`;

let bar: Steps | null = null;
const theBar = async (): Promise<Steps> => {
  if (bar) return bar;
  await readTheList();
  bar = stepsOf(startNight({ preset: "hand.whole", seed: 1987 }), TICKS, SIDES);
  console.log(`[elbow-step] the ordinary night (hand.whole, seed 1987, steps 1 to ${TICKS}, both hands): ${say(bar)}`);
  return bar;
};

describe("the drawn elbow's largest step while the elbow's rule goes from the floor to the wrist's height (the lead's B3882 (5))", () => {
  it("the press as the tool leads it (20 steps to the place fwd 30, side 30, turn -60, heel 20, 40 held): with the wrist in the band the drawn elbow's largest step is no more than the ordinary night's", async () => {
    const b = await theBar();
    const got = led();
    const written = asWritten(() => led());
    console.log(`[elbow-step] the press led in 20 steps, 40 held: ${say(got)}. With the floor as written at every height: ${say(written)}. The bar ${mm(b.elbow)} mm`);
    expect(got.inBand, "the drawn elbow's largest step with the wrist in the band, the press led in 20 steps, metres").toBeLessThanOrEqual(b.elbow);
  });
  it("the same way led no faster than the ordinary night's fastest wrist, 40 held: with the wrist in the band the drawn elbow's largest step is no more than the ordinary night's", async () => {
    const b = await theBar();
    const got = led(b.wrist);
    const written = asWritten(() => led(b.wrist));
    console.log(`[elbow-step] the press led by at most ${mm(b.wrist)} mm a step, 40 held: ${say(got)}. With the floor as written at every height: ${say(written)}. The bar ${mm(b.elbow)} mm`);
    expect(got.inBand, "the drawn elbow's largest step with the wrist in the band, the press led at the night's pace, metres").toBeLessThanOrEqual(b.elbow);
  });
  it("the same press led at the night's pace and held 160 steps: over the whole reach and hold the drawn elbow's largest step is no more than the ordinary night's", async () => {
    const b = await theBar();
    const got = led(b.wrist, 160);
    const written = asWritten(() => led(b.wrist, 160));
    console.log(`[elbow-step] the press led by at most ${mm(b.wrist)} mm a step, 160 held: ${say(got)}. With the floor as written at every height: ${say(written)}. The bar ${mm(b.elbow)} mm`);
    expect(got.elbow, "the drawn elbow's largest step over the reach and the hold, metres").toBeLessThanOrEqual(b.elbow);
  });
});
