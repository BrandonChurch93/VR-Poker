import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { stillInputs } from "../../src/core/world";
import { add, dist, norm, qAxis, qMul, scale, sub } from "../../src/hands/math";
import { pressPose, restPose, watchPose, WATCH_READ } from "../../src/hands/poses";
import { jointsOf } from "../../src/hands/skeleton";
import { trackedHands } from "../../src/hands/sources/tracked";
import { handsSystem, moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { helpOnWrist, helpSheetAt } from "../../src/ui/help";
import { system as ui, watchAngleDeg } from "../../src/ui/system";

const second = config.clock.tickHz;
function folded() {
  const first = stillInputs(0, config);
  const eye = first.head.p;
  const read = watchPose(config, eye);
  const wrist = (degrees: number) => ({
    ...read, p: add(eye, scale(norm(sub(read.p, eye)), 0.30)),
    q: qMul(read.q, qAxis([0, 0, 1], (degrees - WATCH_READ.tiltDeg) * Math.PI / 180)),
  });
  let left = wrist(12), right = restPose("right", config);
  let lost = false;
  const source = trackedHands(() => ({
    head: first.head, left: jointsOf("left", left, left.pinch, left.curl),
    right: lost ? null : jointsOf("right", right, right.pinch, right.curl),
  }), first);
  const engine = createEngine({ seed: 15, config, systems: [handsSystem(tablePort), ui], source });
  const w = engine.world;
  const events: [number, string][] = [];
  const step = (n: number) => {
    for (let i = 0; i < n; i++) {
      engine.step(1);
      for (const press of w.hands.presses) events.push([w.tick, press]);
    }
  };
  const point = (item: "watch" | "seat" | "leave", off: number, count: number, degrees?: number) => {
    if (degrees !== undefined) left = wrist(degrees);
    right = pressPose(config, left, item, off);
    step(count);
  };
  step(40);
  point("watch", 0.06, 12);
  point("watch", 0, 10);
  expect(w.ui.helpOpen).toBe(true);
  right = restPose("right", config);
  step(30);
  left = wrist(48);
  step(30);
  expect(watchAngleDeg(w, eye)).toBeCloseTo(48);
  left = wrist(31);
  step(20);
  expect(watchAngleDeg(w, eye)).toBeCloseTo(31);
  expect(dist(w.hands.left.wrist.p, eye)).toBeCloseTo(0.30);
  expect(w.ui.helpFold?.foldedDown).toBe(true);
  expect(helpSheetAt(w, config)!.heightM / helpOnWrist(config).heightM).toBeCloseTo(0.22);
  expect(moreOf(w).watch.up).toBe(true);
  expect(moreOf(w).watch.touching).toBeNull();
  return { w, events, point, step, loseRight() { lost = true; step(3); lost = false; } };
}

for (const item of ["seat", "leave"] as const) {
  it(item + ": hidden contact cannot fire or carry through reveal; a fresh visible hold works", () => {
    const { w, events, point, step } = folded();
    point(item, 0.06, 12);
    point(item, 0, second + 10);
    expect(w.ui.helpFold?.foldedDown).toBe(true);
    expect(events.map(e => e[1])).toEqual(["watch.help"]);
    expect(w.ui.hold).toBeNull();
    point(item, 0, second + 30, 29);
    expect(w.ui.helpFold?.foldedDown).toBe(false);
    expect(w.ui.hold).toBeNull();
    expect(events).toHaveLength(1);
    point(item, 0.06, 12);
    point(item, 0, 10);
    const watch = moreOf(w).watch;
    expect(watch.touching).toBe(item);
    const fire = watch.touchingSince + second + 1;
    step(fire - w.tick - 1);
    expect(events).toHaveLength(1);
    step(1);
    expect(events[1]).toEqual([fire, "watch." + item]);
    step(second);
    expect(events).toHaveLength(2);
  });
}

it("the dial still closes folded help", () => {
  const { w, events, point } = folded();
  point("watch", 0.06, 12);
  point("watch", 0, 10);
  expect(events.map(e => e[1])).toEqual(["watch.help", "watch.help"]);
  expect(w.ui.helpOpen).toBe(false);
});

it("touching as the sheet rises requires withdrawal, even at a readable wrist angle", () => {
  const { w, events, point } = folded();
  point("seat", 0.05, 12);
  point("seat", 0.05, 4, 29);
  expect(w.ui.helpFold?.foldedDown).toBe(false);
  expect(helpSheetAt(w, config)!.heightM).toBeLessThan(helpOnWrist(config).heightM);
  point("seat", 0, second + 30);
  expect(events).toHaveLength(1);
  expect(w.ui.hold).toBeNull();
  point("seat", 0.05, 12, 31);
  point("seat", 0, second + 10);
  expect(events.map(e => e[1])).toEqual(["watch.help", "watch.seat"]);
});

it("a returning pointing hand can only rearm Leave above a visible label", () => {
  const { w, events, point, loseRight } = folded();
  loseRight();
  point("leave", 0.05, 40);
  expect(moreOf(w).right.awaitingOpen).toBe(true);
  point("leave", 0, second + 10);
  expect(moreOf(w).watch.returnLeave).toBeUndefined();
  point("leave", 0, second + 30, 29);
  expect(events).toHaveLength(1);
  point("leave", 0.05, 40);
  point("leave", 0, second + 10);
  expect(events.map(e => e[1])).toEqual(["watch.help", "watch.leave"]);
  expect(moreOf(w).right.awaitingOpen).toBe(true);
});
