// The last three fingers of a pointing hand stay curled after tracking loss.
// The watch can read a deliberate Leave without re-enabling that hand's grip.
import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { stillInputs, type HandSide, type InputSource } from "../src/core/world";
import { add, rot } from "../src/hands/math";
import { pressPose, restPose, watchPose, type HandPose } from "../src/hands/poses";
import { jointsOf } from "../src/hands/skeleton";
import { trackedHands } from "../src/hands/sources/tracked";
import { handsSystem, moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { handsTuning as T } from "../src/hands/tuning";

const hold = Math.round(T.watchHoldSeconds * config.clock.tickHz);
const rig = () => {
  const first = stillInputs(0, config);
  const dial = watchPose(config, first.head.p);
  const point = (off: number, item: "leave" | "seat" = "leave") => pressPose(config, dial, item, off);
  const on = point(0), off = point(0.05);
  const joints = (side: HandSide, h: HandPose | null) => h && jointsOf(side, h, h.pinch, h.curl);
  let left: HandPose | null = dial, right: HandPose | null = null;
  const tracked = trackedHands(() => ({ head: first.head, left: joints("left", left), right: joints("right", right) }), first);
  type Fault = "measured" | "drawn" | "pinch" | "curl" | "no joints";
  let fault: Fault | undefined;
  const source: InputSource = {
    name: tracked.name,
    at(t, w) {
      const frame = tracked.at(t, w);
      const r = frame.hands.right;
      if (fault === "measured") frame.hands.right = { ...r, joints: joints("right", off) };
      if (fault === "drawn") frame.hands.right = { ...r, wrist: { p: off.p, q: off.q } };
      if (fault === "pinch") frame.hands.right = { ...r, pinch: 1 };
      if (fault === "curl") frame.hands.right = { ...r, curl: [0, 1, 1, 1, 1] };
      if (fault === "no joints") frame.hands.right = { ...r, joints: null };
      return frame;
    },
  };
  const engine = createEngine({ seed: 1906, config, systems: [handsSystem(tablePort)], source });
  const w = engine.world;
  w.ui.helpOpen = true;
  const events: [number, string][] = [];
  let tick = 0;
  const step = (pose: HandPose | null, count: number, issue?: Fault, watch: HandPose | null = dial) => {
    right = pose;
    left = watch;
    fault = issue;
    const start = tick;
    for (let i = 0; i < count; i++, tick++) {
      engine.step(1);
      for (const press of w.hands.presses) events.push([tick, press]);
    }
    return start;
  };
  step(null, 3);
  return { point, on, off, dial, w, events, step };
};

it("counts one full hold from the new Leave crossing, never opening the grip", () => {
  const { step, off, on, events, w } = rig();
  step(off, 40);
  const start = step(on, hold);
  expect(events).toEqual([]);
  expect(moreOf(w).watch.touchingSince).toBe(start);
  step(on, hold + 2);
  expect(events).toEqual([[start + hold, "watch.leave"]]);
  expect(moreOf(w).right.awaitingOpen).toBe(true);
  expect(w.hands.right.holds).toBeNull();
});

for (const fault of ["left loss", "right loss", "measured", "drawn", "pinch", "curl", "no joints"] as const) {
  it(fault + " cancels even at the deadline; only a fresh withdrawal and full hold can leave", () => {
    const { step, off, on, events, w } = rig();
    step(off, 40);
    step(on, hold);
    expect(moreOf(w).watch.touching).toBe("leave");
    if (fault === "left loss") step(on, 1, undefined, null);
    else if (fault === "right loss") step(null, 1);
    else step(on, 1, fault);
    expect(moreOf(w).watch.touching).toBeNull();
    step(on, hold + 2);
    expect(events).toEqual([]);
    step(off, 40);
    const start = step(on, hold + 1);
    expect(events).toEqual([[start + hold, "watch.leave"]]);
  });
}

it("never arms by arriving on Leave, jumping from rest, or moving the watch onto a still index", () => {
  const { step, on, off, dial, w, events } = rig();
  step(on, hold + 30);
  step(restPose("right", config), 40);
  step(on, hold + 2);
  step(off, 40);
  step(off, hold + 2, undefined, { ...dial, p: add(dial.p, rot(dial.q, [0, 0.05, 0])) });
  expect(events).toEqual([]);
  expect(moreOf(w).watch.touching).toBeNull();
});

it("the same local gesture does not enable Seat", () => {
  const { step, point, w, events } = rig();
  step(point(0.05, "seat"), 40);
  step(point(0, "seat"), hold + 2);
  expect(events).toEqual([]);
  expect(moreOf(w).watch.touching).toBeNull();
});
