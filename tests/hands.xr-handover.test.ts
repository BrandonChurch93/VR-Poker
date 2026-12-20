import { expect, it } from "vitest";
import { sessionInputs } from "../src/capture/headset";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { headsetSource, noHeadsetHand, type HeadsetFrame } from "../src/core/headset";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type Inputs } from "../src/core/world";
import { gripFor } from "../src/hands/grips";
import { add, dist, rot, sub } from "../src/hands/math";
import { closedFor, CURLS, graspPose } from "../src/hands/poses";
import { BODY } from "../src/hands/reach";
import { jointsOf } from "../src/hands/skeleton";
import { GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";

const copy = <T>(x: T): T => JSON.parse(JSON.stringify(x));
const rest = stillInputs(0, config), seat = rest.head.p;
const lean = add(seat, [.11, -.06, -.24]);
const start = () => {
  const engine = createEngine({ mode: "live", seed: 2, systems: makeSystems({ playerByHands: true }).systems });
  const mouse = mouseHands(config, tablePort);
  let frame: HeadsetFrame | null = null, count = 0;
  const xr = headsetSource(() => frame, rest);
  const live = sessionInputs({
    name: "mouse",
    at(t, w) {
      if (frame) return xr.at(t, w);
      count++;
      return mouse.at(t, w);
    },
    observe(t, w) { xr.at(t, w); },
  }, () => frame);
  engine.setSource(live);
  engine.step(4);
  const pose = { head: { ...rest.head, p: lean }, left: noHeadsetHand(), right: noHeadsetHand() };
  frame = pose;
  engine.step(1);
  return { engine, w: engine.world, mouse, live, pose, samples: () => count, leave() { frame = null; } };
};

for (const joints of [false, true]) for (const route of ["empty", "held", "dropped"]) {
  it((joints ? "joints" : "controller") + ": explicit desktop break after " + route + " survives save and same-tick load", () => {
    const { engine, w, mouse, pose, live, samples, leave } = start();
    const shape = tablePort.shape(w, "glass.You")!, wrist = graspPose("left", config, shape);
    const grip = { p: sub(wrist.p, rot(wrist.q, GRIP_TO_WRIST)), q: wrist.q };
    const give = (close: boolean) => {
      const fingers = close ? closedFor(gripFor("left", shape)) : { pinch: 0, curl: CURLS.open };
      pose.left = joints ? { ...noHeadsetHand(), joints: jointsOf("left", wrist, fingers.pinch, fingers.curl) }
        : { ...noHeadsetHand(), grip, squeeze: Number(close) };
      engine.step(30);
    };
    give(false);
    give(route !== "empty");
    expect(w.hands.left.holds).toBe(route === "empty" ? null : "glass.You");
    if (route !== "held") {
      pose.left = noHeadsetHand();
      engine.step(20);
      expect(w.hands.left.holds).toBeNull();
    }
    expect(engine.lastInputs).not.toHaveProperty("xrHandoverAt");
    expect(w.hands.more).not.toHaveProperty("xrHandoverAt");
    const stamp = w.tick;
    live.endSession(engine.lastInputs);
    leave();
    // Replay the synthetic break as plain JSON: no object identity survives.
    engine.setSource({ name: "mouse", at: (t, world) => copy(live.at(t, world)) });
    engine.step(1);
    expect(samples()).toBe(4);
    expect(w.hands.more.xrHandoverAt).toBe(stamp);
    expect(w.hands.left.holds).toBeNull();
    expect(w.things.list.find(t => t.id === "glass.You")!.heldBy).toBeNull();
    const saved = copy(mouse.save()), before = copy(w);
    engine.setSource(live);
    engine.step(1);
    expect(samples()).toBe(5);
    expect(w.hands.more).not.toHaveProperty("xrHandoverAt");
    expect(dist(w.hands.head.p, lean)).toBeLessThanOrEqual(.7 / config.clock.tickHz + 1e-6);
    const other = mouseHands(config, tablePort);
    other.push(0, { type: "down" });
    other.at(0, before);
    other.load(saved);
    expect(other.at(stamp + 1, before)).toEqual(engine.lastInputs);
    const aim = mouse.screenOf([0, .78, .09]);
    expect(aim).not.toBeNull();
    const same = mouse.save(), restored = mouseHands(config, tablePort);
    for (let i = 0; i < 2; i++) {
      restored.load(same);
      expect(restored.screenOf([0, .78, .09])).toEqual(aim);
      expect(restored.at(stamp + 1, before)).toEqual(engine.lastInputs);
      expect(restored.save()).toEqual(same);
    }
    engine.step(23);
    expect(dist(w.hands.head.p, seat)).toBeLessThan(1e-6);
    expect(BODY.withHead).toBe(false);
  });
}

for (const route of ["raw", "missing", "stale", "future", "resume", "reused"]) {
  it("a " + route + " sample cannot start or prolong a desktop handover", () => {
    const { engine, w, live, leave, samples } = start();
    engine.step(20);
    if (route !== "raw") live.endSession(engine.lastInputs);
    if (route !== "resume") leave();
    let previous: Inputs | undefined;
    engine.setSource({ name: "mouse", at(t, world) {
      if (route === "reused" && previous) return { ...previous, tick: t };
      const sample = live.at(t, world);
      if (route === "missing") delete sample.xrHandoverAt;
      if (route === "stale") sample.xrHandoverAt = t - 1;
      if (route === "future") sample.xrHandoverAt = t + 1;
      return previous = sample;
    } });
    engine.step(1);
    if (route === "reused") {
      expect(w.hands.more.xrHandoverAt).toBe(w.tick - 1);
      engine.step(1);
    }
    expect(w.hands.more).not.toHaveProperty("xrHandoverAt");
    if (route === "resume" || route === "reused") {
      expect(samples()).toBe(4);
      return;
    }
    if (route !== "raw") { engine.setSource(live); engine.step(1); }
    expect(samples()).toBe(5);
    expect(dist(w.hands.head.p, seat)).toBeLessThan(1e-6);
    expect(BODY.withHead).toBe(false);
  });
}
