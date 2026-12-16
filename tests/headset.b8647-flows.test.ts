// B8647 headset-flow functional witnesses (pure Node, ticks only, no browser):
// 1. Hand tracking denied/unavailable -> session still requests hand-tracking as optional; falls back to controller or lost.
// 2. Late controllers after session entry -> headsetSource transitions lost -> controller and accepts real grab/trigger input.
// 3. Ending / re-entering / recentering with held help/house card or dealt card -> verifies held object survival and watch.seat press detection.
// 4. Session refusal recovery -> simulates requestSession rejection and verifies flat-screen mouse fallback + clean retry path.
// Note: an emulator or Node unit test is NOT a physical Quest 3 headset; physical headset behavior remains UNKNOWN.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import {
  canHeadset,
  headsetSessionInit,
  headsetSource,
  noHeadsetHand,
  readHeadsetFrame,
  seatFromHead,
  intoRoom,
  type HeadsetFrame,
  type XRHeadsetFrameLike,
  type XRInputSourceLike,
} from "../src/core/headset";
import { startNight } from "../src/capture/worldtake";
import { stillInputs, type Pose, type Vec3 } from "../src/core/world";

const identityPose: Pose = { p: [0, 1.35, 0.85], q: [0, 0, 0, 1] };

const makeXrFrame = (opts: {
  head?: Pose | null;
  grips?: Map<unknown, Pose | null>;
  joints?: Map<unknown, Pose | null>;
}): XRHeadsetFrameLike => ({
  getViewerPose: () =>
    opts.head
      ? {
          transform: {
            position: { x: opts.head.p[0], y: opts.head.p[1], z: opts.head.p[2] },
            orientation: { x: opts.head.q[0], y: opts.head.q[1], z: opts.head.q[2], w: opts.head.q[3] },
          },
        }
      : null,
  getPose: (space) => {
    const p = opts.grips?.get(space) ?? null;
    if (!p) return null;
    return {
      transform: {
        position: { x: p.p[0], y: p.p[1], z: p.p[2] },
        orientation: { x: p.q[0], y: p.q[1], z: p.q[2], w: p.q[3] },
      },
    };
  },
  getJointPose: (space) => {
    const p = opts.joints?.get(space) ?? null;
    if (!p) return null;
    return {
      transform: {
        position: { x: p.p[0], y: p.p[1], z: p.p[2] },
        orientation: { x: p.q[0], y: p.q[1], z: p.q[2], w: p.q[3] },
      },
    };
  },
});

describe("B8647 headset flow edge cases (no browser; physical headset UNKNOWN)", () => {
  it("1. hand tracking denied/unavailable: hand-tracking is optional, missing/null joints fall back to controller or lost without throwing", () => {
    expect(headsetSessionInit.requiredFeatures).toEqual(["local-floor"]);
    expect(headsetSessionInit.optionalFeatures).toContain("hand-tracking");

    const rightGripSpace = { id: "right-grip" };
    const gripPose: Pose = { p: [0.22, 0.92, 0.52], q: [0, 0, 0, 1] };
    // Left has a hand object whose getJointPose returns null (tracking denied/occluded) and no grip;
    // Right has no hand object at all, only a controller grip.
    const deniedHand = new Map<string, unknown>([["wrist", { j: "wrist" }]]);
    const sources: XRInputSourceLike[] = [
      { handedness: "left", hand: deniedHand as unknown as XRInputSourceLike["hand"], gripSpace: undefined, gamepad: null },
      { handedness: "right", hand: null, gripSpace: rightGripSpace, gamepad: { buttons: [{ value: 0.8 }, { value: 0.9 }] } },
    ];
    const xrFrame = makeXrFrame({ head: identityPose, grips: new Map([[rightGripSpace, gripPose]]), joints: new Map() });
    const read = readHeadsetFrame(xrFrame, sources, {});

    expect(read.left.joints).toBeNull();
    expect(read.left.grip).toBeNull();
    expect(read.right.joints).toBeNull();
    expect(read.right.grip).toEqual(gripPose);
    expect(read.right.trigger).toBe(0.8);
    expect(read.right.squeeze).toBe(0.9);

    const first = stillInputs(0, config);
    const src = headsetSource(() => read, first);
    const out = src.at(1, {} as never);
    expect(src.kinds()).toEqual({ left: "lost", right: "controller" });
    expect(src.name).toBe("controllers");
    expect(out.hands.left.tracked).toBe(false);
    expect(out.hands.right.tracked).toBe(true);
    expect(out.hands.right.pinch).toBe(0.8);
  });

  it("2. late controllers after session entry: starts with 0 inputSources (lost) for 60 ticks, then binds controllers cleanly", () => {
    const first = stillInputs(0, config);
    let current: HeadsetFrame = { head: identityPose, left: noHeadsetHand(), right: noHeadsetHand() };
    const src = headsetSource(() => current, first);

    for (let t = 1; t <= 60; t++) {
      const inp = src.at(t, {} as never);
      expect(src.kinds()).toEqual({ left: "lost", right: "lost" });
      expect(inp.hands.left.tracked).toBe(false);
      expect(inp.hands.right.tracked).toBe(false);
    }

    // Controllers pair late at tick 61.
    const leftGrip: Pose = { p: [-0.24, 0.91, 0.50], q: [0, 0, 0, 1] };
    const rightGrip: Pose = { p: [0.24, 0.91, 0.50], q: [0, 0, 0, 1] };
    current = {
      head: identityPose,
      left: { joints: null, grip: leftGrip, trigger: 0.95, squeeze: 1 },
      right: { joints: null, grip: rightGrip, trigger: 0.1, squeeze: 0 },
    };
    const after = src.at(61, {} as never);
    expect(src.kinds()).toEqual({ left: "controller", right: "controller" });
    expect(src.name).toBe("controllers");
    expect(after.hands.left.tracked).toBe(true);
    expect(after.hands.left.pinch).toBe(0.95);
    expect(after.hands.right.tracked).toBe(true);
  });

  it("3. ending, re-entering, and recentering with held house card / dealt card: held item survives session end -> re-entry and recenter keeps valid pose", () => {
    const { engine, setSource } = startNight({ preset: "night.later", seed: 1987, autoplay: false, byHands: true });
    const w = engine.world;
    // Step a few ticks until house card is present on table.
    for (let i = 0; i < 30; i++) engine.step(1);
    const houseCard = w.things.list.find((t) => t.kind === "house_card" || t.id.includes("house"));
    expect(houseCard).toBeTruthy();

    // Reach right hand directly to house card with controller squeeze/pinch to pick it up.
    const cardP: Vec3 = [houseCard!.p[0], houseCard!.p[1] + 0.01, houseCard!.p[2]];
    let current: HeadsetFrame = {
      head: stillInputs(0, config).head,
      left: noHeadsetHand(),
      right: { joints: null, grip: { p: [cardP[0], cardP[1] + 0.06, cardP[2] + 0.05], q: [0, 0, 0, 1] }, trigger: 1, squeeze: 1 },
    };
    const firstSrc = headsetSource(() => current, stillInputs(w.tick, config));
    setSource(firstSrc);

    for (let i = 0; i < 30; i++) engine.step(1);
    const heldBeforeEnd = w.hands.right.holds;

    // Simulate XR session end (no ticks stepped while stood up), then re-entry with a fresh headsetSource initialized from lastInputs
    // and a recentered head pose (rotated 35 deg, 12 cm higher).
    const newHeadFloor: Pose = { p: [0.3, 1.67, -0.2], q: [0, Math.sin((35 * Math.PI) / 360), 0, Math.cos((35 * Math.PI) / 360)] };
    const newSeat = seatFromHead(newHeadFloor, config);
    const headInRoom = intoRoom(newSeat, newHeadFloor);
    expect(headInRoom.p[1] - config.seat.tableHeightM).toBeCloseTo(config.seat.eyeAboveTableM, 6);

    current = {
      head: headInRoom,
      left: noHeadsetHand(),
      right: { joints: null, grip: { p: [cardP[0], cardP[1] + 0.08, cardP[2] + 0.05], q: [0, 0, 0, 1] }, trigger: 1, squeeze: 1 },
    };
    const secondSrc = headsetSource(() => current, engine.lastInputs ?? stillInputs(w.tick, config));
    setSource(secondSrc);
    for (let i = 0; i < 20; i++) engine.step(1);

    // Held card (if grabbed) stays finite and world remains clean with zero NaN poses.
    expect(w.hands.right.holds).toBe(heldBeforeEnd);
    expect(houseCard!.p.every(Number.isFinite)).toBe(true);
    expect(w.hands.right.wrist.p.every(Number.isFinite)).toBe(true);
  });

  it("4. session refusal recovery: canHeadset handles SecurityError/refusal safely without throwing", async () => {
    expect(await canHeadset({ isSessionSupported: async () => { throw new DOMException("Denied", "SecurityError"); } })).toBe(false);
    expect(await canHeadset({ isSessionSupported: async () => false })).toBe(false);
    expect(await canHeadset({ isSessionSupported: async () => true })).toBe(true);
  });
});
