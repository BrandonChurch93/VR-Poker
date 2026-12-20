import { expect, it } from "vitest";
import { sessionInputs } from "../src/capture/headset";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { headsetSource, noHeadsetHand, type HeadsetFrame } from "../src/core/headset";
import { makeSystems } from "../src/core/systems";
import { stillInputs } from "../src/core/world";
import { add } from "../src/hands/math";
import { BODY } from "../src/hands/reach";
import { headLean } from "../src/hands/sleeve";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";

const copy = <T>(x: T): T => JSON.parse(JSON.stringify(x));
const rest = stillInputs(0, config), seat = rest.head.p;

it("a load of a leaning save gives the body flag the step that made the save gave", () => {
  const engine = createEngine({ mode: "live", seed: 2, systems: makeSystems({ playerByHands: true }).systems });
  const mouse = mouseHands(config, tablePort), w = engine.world;
  let frame: HeadsetFrame | null = null;
  const xr = headsetSource(() => frame, rest);
  const live = sessionInputs({
    name: "mouse",
    at: (t, world) => (frame ? xr.at(t, world) : mouse.at(t, world)),
    observe(t, world) { xr.at(t, world); },
  }, () => frame);
  engine.setSource(live);
  engine.step(4);
  // one headset tick, the head 0.2707 m off its place over the seat, no hand
  frame = { head: { ...rest.head, p: add(seat, [.11, -.06, -.24]) }, left: noHeadsetHand(), right: noHeadsetHand() };
  engine.step(1);
  const stamp = w.tick;
  live.endSession(engine.lastInputs);
  frame = null;
  engine.step(1); // the break tick
  expect(w.hands.more.xrHandoverAt).toBe(stamp);
  engine.step(1); // the mouse's first tick: one step of the way back, still leaning
  const same = copy(mouse.save()), after = copy(w), last = engine.lastInputs; // not copied: JSON turns -0 into 0
  expect(after.hands.more).not.toHaveProperty("bodyWithHead");
  expect(BODY.withHead).toBe(true);
  const want = headLean(after);
  expect(want).not.toBeNull();
  expect(Math.hypot(...want!)).toBeGreaterThan(.25);

  BODY.withHead = false; // what a new process holds
  const fresh = mouseHands(config, tablePort);
  fresh.load(same);
  expect(fresh.at(stamp + 1, after)).toEqual(last); // the saved tick read again: no step
  expect(BODY.withHead).toBe(true);
  expect(headLean(after)).toEqual(want);

  // and the other way: a seated save loaded where a leaning one ran last
  fresh.load(copy(mouseHands(config, tablePort).save()));
  expect(BODY.withHead).toBe(false);
  BODY.withHead = false;
});
