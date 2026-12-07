// B1744 (7): u1 FIRM — the head takes half of the upward angle to the seat.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { HEAD_NUMBERS_STATED, lookAtTick, UPWARD_HEAD_SHARE } from "../src/faces/live";
import { frameOf, plainSeatedHead } from "../src/scenes/sal/puppet/pose";
import { worldWith } from "./faces.helpers";

const SEAT_EYE: [number, number, number] = [0, 1.32, 0.85];
const DEG = 180 / Math.PI;

describe("B1744 (7): u1 FIRM upward head share", () => {
  it("UPWARD_HEAD_SHARE is 0.5", () => {
    expect(UPWARD_HEAD_SHARE).toBe(0.5);
  });

  it("Sal looking up at the seat takes half of the upward angle in his head", () => {
    const seat = { eyes: plainSeatedHead("Sal", config), forward: frameOf("Sal", config).f, up: [0, 1, 0] as [number, number, number] };
    const world = worldWith(1987, "Sal", null, 100);
    world.men.Sal.lookPoint = SEAT_EYE;
    world.men.Sal.lookFromPoint = SEAT_EYE;
    const look = lookAtTick(world, "Sal", 200, config, seat, HEAD_NUMBERS_STATED);
    const dx = SEAT_EYE[0] - seat.eyes[0];
    const dy = SEAT_EYE[1] - seat.eyes[1];
    const dz = SEAT_EYE[2] - seat.eyes[2];
    const totalUpDeg = Math.atan2(dy, Math.hypot(dx, dz)) * DEG;
    expect(totalUpDeg).toBeGreaterThan(3);
    // head.pitch is negative when pitched upward; magnitude is half of totalUpDeg.
    expect(-look.head.pitch * DEG).toBeCloseTo(0.5 * totalUpDeg, 2);
  });

  it("downward pitch keeps config faces.live.headShare (0.6)", () => {
    const seat = { eyes: plainSeatedHead("Sal", config), forward: frameOf("Sal", config).f, up: [0, 1, 0] as [number, number, number] };
    const pt: [number, number, number] = [0, 0.75, 0.0];
    const world = worldWith(1987, "Sal", null, 100);
    world.men.Sal.lookPoint = pt;
    world.men.Sal.lookFromPoint = pt;
    const look = lookAtTick(world, "Sal", 200, config, seat, HEAD_NUMBERS_STATED);
    const dx = pt[0] - seat.eyes[0];
    const dy = pt[1] - seat.eyes[1];
    const dz = pt[2] - seat.eyes[2];
    const totalDownDeg = Math.atan2(-dy, Math.hypot(dx, dz)) * DEG;
    expect(look.head.pitch * DEG).toBeGreaterThan(0.55 * totalDownDeg);
  });
});
