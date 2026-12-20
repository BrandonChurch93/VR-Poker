// LEAVING THE HEADSET FOR THE DESKTOP WHILE LEANING (the lead's B13747, seed 13). Both tracked hands are lost, then
// the session ends (explicitly, or the mouse simply takes the source's place). On the way back to the mouse's place
// neither solid hand may take a step over the recovery's (handsTuning.recoveryMetresPerSecond), also on the tick after
// that step was made shorter at a solid; and the way back ends: the head over the seat, both hands on the mouse's.
import { expect, it } from "vitest";
import { sessionInputs } from "../src/capture/headset";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { headsetSource, noHeadsetHand, type HeadsetFrame, type HeadsetHand } from "../src/core/headset";
import { stillInputs, type HandSide, type InputSource, type Pose, type Vec3 } from "../src/core/world";
import { add, dist, rot, sub } from "../src/hands/math";
import { restPose } from "../src/hands/poses";
import { jointsOf } from "../src/hands/skeleton";
import { GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { mouseHands } from "../src/hands/sources/mouse";
import { handsSystem, moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { handsTuning as T } from "../src/hands/tuning";
import { system as table } from "../src/scenes/table/index";

const maxStep = T.recoveryMetresPerSecond / config.clock.tickHz;
const lean: Vec3 = [0.11, -0.06, -0.24];
const sides = ["left", "right"] as const;

for (const hands of ["joints", "controllers"] as const) for (const exit of ["explicit", "raw"] as const) {
  it(`${hands}, ${exit} exit while leaning: neither solid hand steps over the recovery's on the way back`, () => {
    let frame: HeadsetFrame | null = null;
    const first = stillInputs(0, config);
    const mouse = mouseHands(config, tablePort), xr = headsetSource(() => frame, first);
    const live: InputSource = { get name() { return frame ? xr.name : "mouse"; }, at: (t, w) => (frame ? xr : mouse).at(t, w) };
    const session = sessionInputs(live, () => frame);
    const engine = createEngine({ seed: 13, systems: [handsSystem(tablePort), table], source: exit === "explicit" ? session : live });
    const w = engine.world;
    const head: Pose = { p: add([0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3], lean), q: [0, 0, 0, 1] };
    const hand = (side: HandSide): HeadsetHand => {
      const r = restPose(side, config), wrist: Pose = { p: add(r.p, lean), q: r.q };
      return hands === "joints" ? { ...noHeadsetHand(), joints: jointsOf(side, wrist, 0, [0.1, 0.1, 0.1, 0.1, 0.1]) }
        : { ...noHeadsetHand(), grip: { p: sub(wrist.p, rot(wrist.q, GRIP_TO_WRIST)), q: wrist.q } };
    };
    engine.step(30);
    frame = { head, left: hand("left"), right: hand("right") };
    engine.step(120);
    frame = { head, left: noHeadsetHand(), right: noHeadsetHand() }; // both hands lost, the session still on
    engine.step(20);
    if (exit === "explicit") session.endSession(engine.lastInputs);
    frame = null;
    const went = [0, 0];
    for (let i = 0; i < 121; i++) {
      const before = sides.map((s) => add(w.hands[s].wrist.p, [0, 0, 0]));
      engine.step(1);
      for (const [k, s] of sides.entries()) {
        const step = dist(before[k]!, w.hands[s].wrist.p);
        expect(step, `${s} hand, tick ${w.tick - 1}`).toBeLessThanOrEqual(maxStep + 1e-7);
        expect(w.hands[s].holds).toBeNull();
        went[k]! += step;
      }
    }
    expect(dist(w.hands.head.p, first.head.p)).toBeLessThan(1e-6);
    for (const [k, s] of sides.entries()) {
      expect(went[k]).toBeGreaterThan(maxStep); // the way back was longer than one step: the bound was at work
      expect(moreOf(w)[s].lag).toBe(0);
      expect(moreOf(w)[s].recovering).toBeUndefined();
    }
  });
}
