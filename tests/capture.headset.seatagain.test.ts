// B8022 (b), Dec 15, 2026: "Set my seat again" asked for on a frame in which the headset gives no head.
// The press lasts one tick, so the ask reaches the session once (src/capture/api.ts). Before the mend the
// session dropped it when that one frame had no head: the room stayed where it was and nothing told the
// player. Now the session keeps the ask and places the seat on the next frame that has a head.
// No browser and no headset: the session, the renderer and the frames are plain objects made here. What a
// real headset does is UNKNOWN.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type * as THREE from "three";
import { startHeadsetSession } from "../src/capture/headset";
import { config } from "../src/core/config";
import { seatFromHead } from "../src/core/headset";
import type { Pose } from "../src/core/world";

type Xyz = { x: number; y: number; z: number };
type Xyzw = Xyz & { w: number };

/** A frame of the session: the head as given, or none. */
const frameWith = (head: Pose | null) => ({
  getViewerPose: () =>
    head
      ? { transform: { position: { x: head.p[0], y: head.p[1], z: head.p[2] }, orientation: { x: head.q[0], y: head.q[1], z: head.q[2], w: head.q[3] } } }
      : null,
});

describe("B8022 (b): the seat is set again on the next frame that has a head", () => {
  const before = (globalThis as { XRRigidTransform?: unknown }).XRRigidTransform;
  beforeAll(() => {
    (globalThis as { XRRigidTransform?: unknown }).XRRigidTransform = class {
      constructor(
        readonly position: Xyz,
        readonly orientation: Xyzw,
      ) {}
    };
  });
  afterAll(() => {
    (globalThis as { XRRigidTransform?: unknown }).XRRigidTransform = before;
  });

  it("an ask on a frame with no head is kept: the seat is placed from the head of the next frame that has one, once", async () => {
    const offsets: { position: Xyz }[] = [];
    const base = {
      getOffsetReferenceSpace: (t: { position: Xyz }) => {
        offsets.push(t);
        return { room: offsets.length };
      },
    };
    let space: unknown = base;
    const renderer = {
      xr: {
        enabled: false,
        setReferenceSpaceType: () => {},
        setSession: async () => {},
        getReferenceSpace: () => base,
        setReferenceSpace: (s: unknown) => void (space = s),
      },
    } as unknown as THREE.WebGLRenderer;
    const session = { addEventListener: () => {}, inputSources: [], end: async () => {} };
    const headset = await startHeadsetSession({ xr: { requestSession: async () => session }, renderer, config, onEnd: () => {} });

    const first: Pose = { p: [0, 1.2, 0], q: [0, 0, 0, 1] };
    const moved: Pose = { p: [0.5, 1.25, -0.25], q: [0, 0, 0, 1] };
    // The first frame with a head places the seat and is not drawn; the next is.
    expect(headset.frame(frameWith(first))).toBe(false);
    expect(headset.frame(frameWith(first))).toBe(true);
    expect(headset.counts().seated).toBe(1);
    expect(headset.seat()).toEqual(seatFromHead(first, config));

    // The ask comes on a frame that has no head: nothing can be placed, the frame is not drawn.
    expect(headset.frame(frameWith(null), true)).toBe(false);
    expect(headset.counts().seated).toBe(1);
    // A second frame with no head, the ask not repeated (the press was one tick): still kept.
    expect(headset.frame(frameWith(null))).toBe(false);
    expect(headset.counts().seated).toBe(1);
    // The next frame has a head and the ask is not repeated: the seat is placed from that head.
    expect(headset.frame(frameWith(moved))).toBe(false);
    expect(headset.counts().seated).toBe(2);
    expect(headset.seat()).toEqual(seatFromHead(moved, config));
    expect(space).toEqual({ room: 2 });
    // Once: the frames after it are drawn and place nothing.
    expect(headset.frame(frameWith(moved))).toBe(true);
    expect(headset.frame(frameWith(first))).toBe(true);
    expect(headset.counts()).toEqual({ frames: 7, seated: 2 });
    expect(offsets.length).toBe(2);
  });
});
