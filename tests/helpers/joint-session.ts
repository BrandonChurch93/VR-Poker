// Synthetic poses, but the same reference-space handoff, WebXR joint reader
// and end listener as the live page. No render, gripSpace, gamepad or held ID.
import type { WebGLRenderer } from "three";
import { expect, vi } from "vitest";
import { sessionInputs, startHeadsetSession } from "../../src/capture/headset";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { HAND_SIDES, stillInputs, type HandSide, type Inputs, type Pose, type World } from "../../src/core/world";
import { JOINT } from "../../src/hands/skeleton";

export type HandLoss = "joint" | "source" | "session";
type JointSpace = { handedness: HandSide; name: keyof typeof JOINT };

const poseAt = (p: readonly number[], i = 0) => ({
  transform: {
    position: { x: p[i], y: p[i + 1], z: p[i + 2] },
    orientation: { x: p[i + 3], y: p[i + 4], z: p[i + 5], w: p[i + 6] },
  },
});

export const jointSession = async (side: HandSide, loss: HandLoss, previous: () => Inputs | null) => {
  const sources = HAND_SIDES.map(handedness => ({
    handedness,
    hand: { get: (name: JointSpace["name"]) => ({ handedness, name }) },
  }));
  const device = () => Object.assign(new EventTarget(), { inputSources: sources });
  let current = device();
  const renderer = {
    xr: {
      enabled: false, setReferenceSpaceType() {}, setSession: async () => {},
      getReferenceSpace: () => ({ getOffsetReferenceSpace: () => ({}) }), setReferenceSpace() {},
    },
  } as unknown as WebGLRenderer;
  vi.stubGlobal("XRRigidTransform", class {
    constructor(public position: unknown, public orientation: unknown) {}
  });
  let ends = 0, firstPose = true, breakDue = false;
  const connect = () => startHeadsetSession({
    xr: { requestSession: async () => current }, renderer, config,
    onEnd() {
      ends++;
      breakDue = true;
      inputs.endSession(previous());
    },
  });
  let session = await connect();
  const reader = () => headsetSource(() => session.latest(), previous() ?? stillInputs(0, config));
  let live = reader();
  const inputs = sessionInputs({ name: "tracked", at: (t, w) => live.at(t, w) }, () => session.latest());
  return {
    ended: () => ends !== 0,
    async reconnect() {
      current.dispatchEvent(new Event("end"));
      expect(ends).toBe(1);
      expect(session.ended()).toBe(true);
      current = device();
      session = await connect();
      live = reader();
      firstPose = true;
    },
    read(tick: number, w: Readonly<World>, head: Pose, joints: Record<HandSide, number[]>, lost: boolean) {
      current.inputSources = lost && loss === "source" ? sources.filter(s => s.handedness !== side) : sources;
      const frame = {
        getViewerPose: () => poseAt([...head.p, ...head.q]),
        getJointPose: ({ handedness, name }: JointSpace) =>
          lost && loss === "joint" && handedness === side && name === "index-finger-tip"
            ? null : poseAt(joints[handedness], 7 * JOINT[name]),
      };
      if (firstPose) {
        expect(session.frame(frame), "placing the seat must not step play").toBe(false);
        firstPose = false;
      }
      if (!session.frame(frame)) throw new Error("Missing seated frame");
      const sample = inputs.at(tick, w);
      for (const key of HAND_SIDES) {
        const raw = session.latest()![key];
        if (raw.grip !== null || sample.hands[key].holds !== undefined) throw new Error("Unexpected grip or held ID");
        if (breakDue) {
          // A complete new frame cannot conceal a just-ended session.
          expect(raw.joints).toHaveLength(175);
          expect(sample.hands[key].tracked).toBe(false);
        } else if (live.kinds()[key] !== (lost && key === side ? "lost" : "tracked")) {
          throw new Error("Unexpected tracked input path for " + key + " at " + tick);
        }
      }
      breakDue = false;
      return sample;
    },
  };
};
