// Source identity is meaningful only inside one XR session. Exercise that
// boundary with real frame reads and one shared live engine, not fake presses.
import type { WebGLRenderer } from "three";
import { afterEach, expect, it, vi } from "vitest";
import { sessionInputs, startHeadsetSession } from "../../src/capture/headset";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type Pose } from "../../src/core/world";
import { fakeTable } from "../../src/hands/fake-table";
import { JOINT, jointPlace, jointsOf, jointTurn } from "../../src/hands/skeleton";
import { handsSystem, moreOf } from "../../src/hands/system";

const rest = stillInputs(0, config);
const pose = ({ p: [x, y, z], q }: Pose) => ({
  transform: { position: { x, y, z }, orientation: { x: q[0], y: q[1], z: q[2], w: q[3] } },
});
const pad = (handedness: HandSide, value = 0) => ({
  handedness, gripSpace: handedness, gamepad: { buttons: [{ value }] },
});
const palm = { handedness: "right", hand: { get: (name: string) => name }, gripSpace: "not a controller" };
type Device = ReturnType<typeof pad> | typeof palm;

const sit = async () => {
  const right = pad("right");
  const inputSources: Device[] = [pad("left"), right];
  const device = Object.assign(new EventTarget(), { inputSources });
  const renderer = { xr: {
    setSession: async () => {}, setReferenceSpaceType() {}, setReferenceSpace() {},
    getReferenceSpace: () => ({ getOffsetReferenceSpace: () => new EventTarget() }),
  } } as unknown as WebGLRenderer;
  const xr = await startHeadsetSession({
    xr: { requestSession: async () => device }, renderer, config, onEnd() {},
  });
  const joints = jointsOf("right", rest.hands.right.wrist, 0, [0, 0, 0, 0, 0]);
  const frame = (lost?: HandSide, partial = false) => xr.frame({
    getViewerPose: () => pose(rest.head),
    getJointPose: (name: keyof typeof JOINT) => partial && name === "index-finger-tip" ? null :
      pose({ p: jointPlace(joints, JOINT[name]), q: jointTurn(joints, JOINT[name]) }),
    getPose: (s: HandSide) => s === lost ? null : pose(rest.hands[s].wrist),
  });
  const change = (removed: Device[], added: Device[]) => {
    device.inputSources = device.inputSources.filter(d => !removed.includes(d)).concat(added);
    device.dispatchEvent(Object.assign(new Event("inputsourceschange"), { removed, added, session: device }));
  };
  expect(frame()).toBe(false);
  return { xr, right, frame, change };
};

afterEach(() => { vi.unstubAllGlobals(); });

it("bridges genuine overlap, reports one lost side on catch-up and resets serials on restart", async () => {
  vi.stubGlobal("XRRigidTransform", class {});
  let session = await sit();
  const latest = () => session.xr.latest();
  const source = headsetSource(latest, rest);
  const live = sessionInputs(source, latest);
  const bench = fakeTable(config);
  const trace: boolean[][] = [];
  const engine = createEngine({ seed: config.seed, mode: "live", systems: [handsSystem(bench.port), bench.system],
    source: live, after(w) {
      trace.push([w.hands.left.tracked, w.hands.right.tracked]);
      expect(w.hands.presses).toEqual([]);
    } });
  const three = () => {
    expect(engine.follow(3000 / config.clock.tickHz)).toBe(3);
    return trace.slice(-3);
  };
  const both = [true, true];
  session.frame();
  engine.step();
  session.change([], [palm]);
  session.frame();
  engine.step();
  expect(source.kinds().right).toBe("tracked");
  // The grip was separately observed in the same frame as all 25 joints.
  session.change([palm], []);
  session.frame();
  expect(three()).toEqual([both, both, both]);
  expect(source.kinds().right).toBe("controller");
  session.change([], [palm]);
  session.frame("right"); // the joints alone are sufficient
  engine.step();
  expect(trace.at(-1)).toEqual(both);
  session.frame();
  session.change([session.right], []); // selected joints remain
  session.frame();
  expect(three()).toEqual([both, both, both]);
  const before = latest()!;
  const previous = engine.lastInputs!;
  session.frame(undefined, true); // partial hand's own grip must not bridge
  const closed = pad("right", 1);
  session.change([palm], [closed]);
  session.frame();
  source.at(engine.world.tick, engine.world); // a peek cannot acknowledge
  expect(three()).toEqual([[true, false], both, both]);
  expect(moreOf(engine.world).right.awaitingOpen).toBe(true);
  expect(before.handGapSerial).toBeUndefined();
  expect(previous.hands.right.tracked).toBe(true);
  expect(previous.hands.right.joints).toHaveLength(175);
  closed.gamepad.buttons[0].value = 0;
  session.frame();
  engine.step(8);
  expect(!!moreOf(engine.world).right.awaitingOpen).toBe(false);

  live.endSession(engine.lastInputs);
  session = await sit();
  session.frame();
  expect(three()).toEqual([[false, false], both, both]);
  session.change([session.right], [pad("right", 1)]);
  session.frame();
  expect(three()).toEqual([[true, false], both, both]);
  expect(moreOf(engine.world).right.awaitingOpen).toBe(true);
  session.frame("left");
  engine.step();
  expect(trace.at(-1)).toEqual([false, true]);
  session.frame();
  expect(three()).toEqual([both, both, both]); // already lost on a real tick
});
