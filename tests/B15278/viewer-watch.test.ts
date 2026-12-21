// Focused input/hand coverage. The table is the hands unit's bench, not a
// second night or a replay of the deadline scenarios. No named presses or grips.
import { expect, it } from "vitest";
import { sessionInputs } from "../../src/capture/headset";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { headsetSource, readHeadsetFrame, type HeadsetFrame } from "../../src/core/headset";
import { stillInputs, type Pose, type Quat } from "../../src/core/world";
import { fakeTable } from "../../src/hands/fake-table";
import { add, qAxis, rot, scale, sub, toRoom } from "../../src/hands/math";
import { watchPose } from "../../src/hands/poses";
import { handPoints, pinchPointLocal } from "../../src/hands/skeleton";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { handsSystem } from "../../src/hands/system";
import { watchButton, watchWrist } from "../../src/hands/watch-seat";

const rest = stillInputs(0, config);
const unit: Quat = [0, 0, 0, 1];
const pose = ({ p: [x, y, z], q }: Pose) => ({
  transform: { position: { x, y, z }, orientation: { x: q[0], y: q[1], z: q[2], w: q[3] } },
});
const raw = (right: Pose, trigger: number, q: Quat | null): HeadsetFrame => {
  const left = watchPose(config, rest.head.p);
  const controller = (at: Pose) => pose({ p: sub(at.p, rot(at.q, GRIP_TO_WRIST)), q: at.q });
  return readHeadsetFrame({
    getViewerPose: () => q && pose({ p: rest.head.p, q }),
    getPose: side => controller(side === "left" ? left : right),
  }, [
    { handedness: "left", gripSpace: "left" },
    { handedness: "right", gripSpace: "right", gamepad: { buttons: [{ value: trigger }] } },
  ], {});
};

it("repaired rotations cannot open Help, even on catch-up; clear and touch once after recovery", () => {
  const bench = fakeTable(config);
  let frame = raw(rest.hands.right.wrist, 0, unit);
  const xr = headsetSource(() => frame, rest);
  const actions: string[] = [];
  const engine = createEngine({ seed: config.seed, mode: "live", systems: [handsSystem(bench.port), bench.system],
    source: sessionInputs(xr, () => frame), after: w => actions.push(...w.hands.presses) });
  const w = engine.world;
  engine.step(10);
  const point = (height: number, view: Quat | null) => {
    const left = watchWrist(w), button = watchButton(left);
    const target = toRoom(left, add(button.at, scale(button.out, height)));
    const q = qAxis([0, 1, 0], Math.PI / 2);
    const at = handPoints("right", { p: [0, 0, 0], q }, 0, [.3, .25, .3, .3, .3]).tips[1];
    frame = raw({ p: sub(target, at), q }, 0, view);
  };
  point(.070, unit);
  engine.step(12);
  expect(w.hands.more.watch.up).toBe(true);
  expect(engine.lastInputs!.xrViewerGap).toBeUndefined();
  for (const bad of [[0, 0, 0, 0], [NaN, 0, 0, 1], [0, 0, 0, 2], null] as (Quat | null)[]) {
    point(.008, bad);
    expect(engine.follow(3000 / config.clock.tickHz)).toBe(3);
    expect(engine.lastInputs!.xrViewerGap).toBe(true);
    expect(engine.lastInputs!.head).toEqual(rest.head);
    expect(w.hands.more.watch).toMatchObject({ up: false, touching: null, waitForClear: true });
  }
  point(.008, unit);
  engine.step(24);
  expect(w.hands.more.watch).toMatchObject({ up: true, touching: null, waitForClear: true });
  expect(actions).toEqual([]);
  point(.070, unit);
  engine.step(8);
  expect(w.hands.more.watch.waitForClear).toBeUndefined();
  point(.008, unit);
  engine.step(20);
  expect(actions).toEqual(["watch.help"]);
});

it("an uninterrupted trigger keeps a naturally acquired matchbook through repeated missing viewers", () => {
  const bench = fakeTable(config);
  let frame = raw(rest.hands.right.wrist, 0, unit);
  const xr = headsetSource(() => frame, rest);
  const live = sessionInputs(xr, () => frame);
  const engine = createEngine({ seed: config.seed, mode: "live", systems: [handsSystem(bench.port), bench.system], source: live });
  const w = engine.world;
  const book = bench.put(w, "matchbook", .18, .39, {}, "You");
  const pick = { p: sub(add(book.p, [0, .016, 0]), pinchPointLocal("right")), q: unit };
  frame = raw(pick, 0, unit);
  engine.step(10);
  frame = raw(pick, 1, unit);
  engine.step(18);
  expect(w.hands.right.holds).toBe(book.id);
  const lifted = { p: add(pick.p, [0, .17, 0]), q: unit };
  frame = raw(lifted, 1, null);
  for (let tick = 0; tick < 68; tick++) {
    engine.step();
    expect(w.hands.right).toMatchObject({ holds: book.id, tracked: true });
    expect(w.hands.left.tracked).toBe(true);
    expect(book.heldBy).toBe("right");
    expect(w.hands.presses).toEqual([]);
  }
  expect(book.p[1]).toBeGreaterThan(config.seat.tableHeightM + .1);
  frame = raw(lifted, 1, unit);
  engine.step();
  expect(engine.lastInputs!.xrViewerGap).toBeUndefined();
  expect(w.hands.right.holds).toBe(book.id);
});

it("a session break and observe read cannot spend the next session's first missed-viewer serial", () => {
  const bench = fakeTable(config);
  const frame = { ...raw(rest.hands.right.wrist, 0, unit), viewerGapSerial: 1 };
  const xr = headsetSource(() => frame, rest);
  let observed = 0;
  const live = sessionInputs({ ...xr, observe(tick, w) { xr.at(tick, w); observed++; } }, () => frame);
  const engine = createEngine({ seed: config.seed, mode: "live", systems: [handsSystem(bench.port), bench.system], source: live });
  engine.step();
  expect(engine.lastInputs!.xrViewerGap).toBe(true);
  engine.step();
  expect(engine.lastInputs!.xrViewerGap).toBeUndefined();
  live.endSession(engine.lastInputs);
  engine.step();
  expect(observed).toBe(1);
  expect(engine.world.hands.left.tracked).toBe(false);
  engine.step();
  expect(engine.lastInputs!.xrViewerGap).toBe(true);
  expect(engine.world.hands.left.tracked).toBe(true);
  engine.step();
  expect(engine.lastInputs!.xrViewerGap).toBeUndefined();
});
