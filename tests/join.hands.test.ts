// The whole-game join: what the built clay hands are posed with (src/hands/built.ts, builtHandPose).
// The hands unit's poser takes `around`, the thumb's way round a thing held across the palm (state.ts,
// clay-pose.ts). The join's drawer of the built hands left it out (the lead, 4:22 PM MT, Dec 4, 2026), so a
// whole-hand grip showed the thumb where an open hold has it. It is now read from world.hands.more as the hands'
// own drawing of the bones reads it (src/hands/draw.ts). No browser: the reading alone is tested here; the
// poser's use of it is the hands unit's own (tests/hands.wrap.test.ts, tests/hands.forearm.test.ts).
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, HAND_SIDES } from "../src/core/world";
import { builtHandPose } from "../src/hands/built";

describe("the built clay hands are posed from the world, the thumb's way round a held thing with them", () => {
  it("gives 0 for both hands where the hands unit has said nothing", () => {
    const world = emptyWorld(config, config.seed);
    for (const side of HAND_SIDES) expect(builtHandPose(world, side).around).toBe(0);
  });

  it("passes on each hand's own `around` from world.hands.more, and the wrist, pinch and curls as they stand", () => {
    const world = emptyWorld(config, config.seed);
    world.hands.more.right.around = 0.6;
    world.hands.right.pinch = 0.25;
    world.hands.right.curl = [0.1, 0.2, 0.3, 0.4, 0.5];
    const right = builtHandPose(world, "right");
    expect(right.around).toBe(0.6);
    expect(right.pinch).toBe(0.25);
    expect(right.curl).toEqual([0.1, 0.2, 0.3, 0.4, 0.5]);
    expect(right.wrist).toBe(world.hands.right.wrist);
    expect(builtHandPose(world, "left").around).toBe(0);
    world.hands.more.left.around = 1;
    expect(builtHandPose(world, "left").around).toBe(1);
    expect(builtHandPose(world, "right").around).toBe(0.6);
  });

  it("keeps the number inside 0 to 1 and reads a number that is no number as 0", () => {
    const world = emptyWorld(config, config.seed);
    world.hands.more.right.around = 1.7;
    expect(builtHandPose(world, "right").around).toBe(1);
    world.hands.more.right.around = -0.4;
    expect(builtHandPose(world, "right").around).toBe(0);
    world.hands.more.right.around = Number.NaN;
    expect(builtHandPose(world, "right").around).toBe(0);
    world.hands.more.right.around = undefined;
    expect(builtHandPose(world, "right").around).toBe(0);
  });
});
