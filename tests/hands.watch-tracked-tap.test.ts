import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { stillInputs, type HandSide } from "../src/core/world";
import { pressPose, restPose, watchPose, type HandPose } from "../src/hands/poses";
import { JOINT, jointsOf } from "../src/hands/skeleton";
import { trackedHands } from "../src/hands/sources/tracked";
import { handsSystem, moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";

const run = () => {
  const first = stillInputs(0, config);
  const dial = watchPose(config, first.head.p);
  const rest = restPose("right", config);
  const point = (item: "watch" | "leave" | "seat") => pressPose(config, dial, item, 0);
  const joints = (side: HandSide, h: HandPose) => jointsOf(side, h, h.pinch, h.curl);
  const frame = { head: first.head, left: joints("left", dial), right: null as number[] | null };
  const source = trackedHands(() => frame, first);
  const engine = createEngine({ seed: 15, config, systems: [handsSystem(tablePort)], source });
  const w = engine.world;
  const events: string[] = [];
  const step = (h: HandPose | null, n: number, miss = false) => {
    frame.right = h && joints("right", h);
    if (miss && frame.right) frame.right[7 * JOINT["index-finger-tip"] + 1] += 0.09;
    for (let i = 0; i < n; i++) {
      engine.step(1);
      events.push(...w.hands.presses);
    }
  };
  step(null, 2);
  step(rest, 40);
  expect(moreOf(w).right.awaitingOpen).toBe(true);
  expect(moreOf(w).watch.up).toBe(true);
  return { w, events, step, rest, point };
};

it("accepts each new tracked dial tap once without releasing the grab interlock", () => {
  const { w, events, step, rest, point } = run();
  step(point("watch"), 90);
  expect(events).toEqual(["watch.help"]);
  step(rest, 6);
  step(point("watch"), 90);
  expect(events).toEqual(["watch.help", "watch.help"]);
  expect(moreOf(w).right.awaitingOpen).toBe(true);
  expect(w.hands.right.holds).toBeNull();
});

it("does not turn drawn contact without a measured tap into Help", () => {
  const { events, step, point } = run();
  step(point("watch"), 90, true);
  expect(events).toEqual([]);
});

for (const item of ["watch", "leave", "seat"] as const) {
  it("never counts a reconnect on " + item + " as a press or hold", () => {
    const { w, events, step, point } = run();
    w.ui.helpOpen = true;
    step(null, 3);
    step(point(item), 100);
    expect(events).toEqual([]);
    expect(moreOf(w).watch.touching).toBeNull();
  });
  if (item !== "watch") it("does not grant the dial exception to " + item, () => {
    const { w, events, step, point } = run();
    w.ui.helpOpen = true;
    step(point(item), 90);
    expect(events).toEqual([]);
    expect(moreOf(w).watch.touching).toBeNull();
  });
}
