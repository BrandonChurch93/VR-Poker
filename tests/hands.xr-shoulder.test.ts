// THE DRAWN SHOULDERS STAND UNDER THE HEAD A HEADSET GIVES (the lead's B8402: "tracked hands AND controllers' shoulder
// uses the matching head at draw time without leaving the flag on after leaving XR ... a test from the real
// tracked/controller input road"). The road: a headset's frame (src/core/headset.ts, headsetSource: joints or a
// controller's grip, and the viewer's pose) behind the page's own live source (src/capture/api.ts: the headset while
// a session has a frame, else the mouse), stepped by the engine with the hands' system and the table.
// Held: on every tick whose hands the headset gave, world.hands.more.bodyWithHead is true, the draw's lean
// (built.ts, headLean) is the head's place less the seat's, and the shoulder the arm is reckoned from (sleeve.ts,
// shoulderFor, as built.ts asks it) is the seat's shoulder moved by that; the flag BODY.withHead of reach.ts is
// never set by it; on the first tick the mouse gives the hands again the world says so no more and the shoulder is
// the seat's. By ticks; no clock is read. A headset is not in this test: the frames are numbers.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { headsetSource, noHeadsetHand, type HeadsetFrame } from "../src/core/headset";
import { stillInputs, type HandSide, type Inputs, type InputSource, type Pose, type Vec3 } from "../src/core/world";
import { headLean } from "../src/hands/built";
import { dist, rot, sub } from "../src/hands/math";
import { restPose } from "../src/hands/poses";
import { BODY, REACH } from "../src/hands/reach";
import { jointsOf } from "../src/hands/skeleton";
import { armAim, shoulderFor, shoulderOf, type ArmPose } from "../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { mouseHands } from "../src/hands/sources/mouse";
import { handsSystem, moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { system as tableSystem } from "../src/scenes/table";

const SEAT: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
/** The head a player in a headset holds as he leans in and to his right, and a little lower. */
const LEAN: Vec3 = [0.11, -0.06, -0.24];
const head: Pose = { p: [SEAT[0] + LEAN[0], SEAT[1] + LEAN[1], SEAT[2] + LEAN[2]], q: [0, 0, 0, 1] };
const SIDES: HandSide[] = ["left", "right"];
const gripFor = (wrist: Pose): Pose => ({ p: sub(wrist.p, rot(wrist.q, GRIP_TO_WRIST)), q: wrist.q });
/** A wrist at rest, gone with the lean (the body's own hands go with the body). */
const wristOf = (side: HandSide): Pose => {
  const r = restPose(side, config);
  return { p: [r.p[0] + LEAN[0], r.p[1] + LEAN[1], r.p[2] + LEAN[2]], q: r.q };
};
const frames: Record<"controllers" | "tracked" | "lost", HeadsetFrame> = {
  controllers: { head, left: { joints: null, grip: gripFor(wristOf("left")), trigger: 0, squeeze: 0 }, right: { joints: null, grip: gripFor(wristOf("right")), trigger: 0, squeeze: 0 } },
  tracked: {
    head,
    left: { ...noHeadsetHand(), joints: jointsOf("left", wristOf("left"), 0, [0.1, 0.1, 0.1, 0.1, 0.1]) },
    right: { ...noHeadsetHand(), joints: jointsOf("right", wristOf("right"), 0, [0.1, 0.1, 0.1, 0.1, 0.1]) },
  },
  lost: { head, left: noHeadsetHand(), right: noHeadsetHand() },
};

/** The page's live source (src/capture/api.ts, liveSource): the headset while its session has a frame, else the mouse. */
const page = () => {
  const mouse = mouseHands(config, tablePort);
  let frame: HeadsetFrame | null = null;
  const headset = headsetSource(() => frame, stillInputs(0, config));
  const live: InputSource = {
    get name() {
      return frame ? headset.name : ("mouse" as const);
    },
    at: (tick, world): Inputs => {
      const from = frame ? headset.at(tick, world) : mouse.at(tick, world);
      return { ...from, presses: [...from.presses] };
    },
  };
  const engine = createEngine({ seed: 13, config, systems: [handsSystem(tablePort), tableSystem], source: live });
  const world = engine.world;
  /** What the draw is given for one arm on this tick, as src/hands/built.ts makes it. */
  const drawn = (side: HandSide) => {
    const lean = headLean(world);
    const wrist: ArmPose = lean ? { ...world.hands[side].wrist, lean, withHead: true } : world.hands[side].wrist;
    return { lean, shoulder: shoulderFor(side, wrist), elbow: armAim(side, wrist).elbow };
  };
  return { engine, world, drawn, session: (f: HeadsetFrame | null) => void (frame = f) };
};

describe("the drawn shoulders under a headset's head (B8402)", () => {
  for (const road of ["controllers", "tracked"] as const) {
    it(`${road}: the shoulders go with the head on every tick of the session, no flag is set, and the mouse's first tick after it has them over the seat again`, () => {
      expect(REACH.on).toBe(false);
      expect(BODY.withHead).toBe(false);
      const { engine, world, drawn, session } = page();
      // before the session: the mouse, the head over the seat, nothing in the world, the shoulder the seat's
      engine.step(30);
      expect(moreOf(world).bodyWithHead).toBeUndefined();
      expect(headLean(world)).toBeNull();
      for (const side of SIDES) expect(drawn(side).shoulder).toEqual(shoulderOf(side, config));
      // the session: 120 ticks of the headset's frames
      session(frames[road]);
      let off = 0;
      let flagged = 0;
      let worst = 0;
      let leftBehind = 0;
      for (let i = 0; i < 120; i++) {
        engine.step(1);
        if (moreOf(world).bodyWithHead !== true) off++;
        if (BODY.withHead) flagged++;
        const lean = headLean(world);
        expect(lean, `tick ${world.tick}: the draw is given the head's lean`).not.toBeNull();
        worst = Math.max(worst, dist(lean!, LEAN));
        for (const side of SIDES) {
          const S = shoulderOf(side, config);
          const want: Vec3 = [S[0] + LEAN[0], S[1] + LEAN[1], S[2] + LEAN[2]];
          worst = Math.max(worst, dist(drawn(side).shoulder, want));
          // (what the same wrist was drawn from before: the seat's shoulder, left behind by the lean)
          leftBehind = Math.max(leftBehind, dist(shoulderFor(side, world.hands[side].wrist), want));
        }
      }
      console.log(`${road}, 120 ticks, head ${LEAN.map((v) => v.toFixed(2)).join(", ")} m off the seat: ${off} ticks not marked in the world, the flag set on ${flagged}; the drawn shoulder at most ${(worst * 1000).toFixed(3)} mm from the seat's shoulder moved with the head; without the mark it stood ${(leftBehind * 1000).toFixed(1)} mm from there`);
      expect(off).toBe(0);
      expect(flagged).toBe(0);
      expect(worst).toBeLessThan(1e-6);
      expect(leftBehind).toBeGreaterThan(0.2);
      expect(dist(world.hands.head.p, head.p)).toBeLessThan(1e-9);
      // both hands lost for a while (out of the cameras' sight): still the headset's head, still marked
      session(frames.lost);
      engine.step(20);
      expect(moreOf(world).bodyWithHead).toBe(true);
      expect(dist(headLean(world)!, LEAN)).toBeLessThan(1e-6);
      // the session ends: the next tick is the mouse's
      session(null);
      engine.step(1);
      expect(moreOf(world).bodyWithHead).toBeUndefined();
      expect(BODY.withHead).toBe(false);
      expect(headLean(world)).toBeNull();
      expect(dist(world.hands.head.p, SEAT)).toBeLessThan(1e-9);
      for (const side of SIDES) expect(drawn(side).shoulder).toEqual(shoulderFor(side, world.hands[side].wrist));
      engine.step(60);
      expect(moreOf(world).bodyWithHead).toBeUndefined();
      expect(headLean(world)).toBeNull();
    });
  }
});
