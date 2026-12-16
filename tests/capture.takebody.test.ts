// B8393, B8395: a take's page sets the body's flag from the take's own head, by the rule the mouse's source uses
// at the page (BODY.withHead while the head is off its place over the seat). Counted in ticks and metres.
import { afterEach, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { parseWorldTake, worldAt } from "../src/capture/worldtake";
import { bodyLeftTake, bodyWithTakeHead, headOffSeatM } from "../src/capture/takebody";
import { headLean } from "../src/hands/built";
import { BODY, REACH } from "../src/hands/reach";
import { SLEEVE, shoulderFor, shoulderOf } from "../src/hands/sleeve";
// @ts-expect-error plain JavaScript helper command
import { buildPhase6Take } from "../tools/phase6takes.mjs";

const seat: [number, number, number] = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const headAt = (p: number[]) => ({ hands: { head: { p, q: [0, 0, 0, 1] } } }) as unknown as World;
const far = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;

describe("the body goes with the head in a take (src/capture/takebody.ts)", () => {
  afterEach(() => bodyLeftTake());

  it("leaves the flag off for a head over the seat and for a world with no head", () => {
    expect(headOffSeatM(headAt(seat))).toBe(0);
    expect(bodyWithTakeHead(headAt(seat))).toBe(false);
    expect(BODY.withHead).toBe(false);
    expect(headOffSeatM({} as World)).toBe(0);
    expect(bodyWithTakeHead({} as World)).toBe(false);
    expect(headLean(headAt(seat))).toBeNull();
  });

  it("sets it for a head off the seat, the shoulders then go with the head, and it is off again when the take is left", () => {
    const leaned = headAt([seat[0] + 0.05, seat[1] - 0.02, seat[2] - 0.12]);
    expect(headOffSeatM(leaned)).toBeCloseTo(Math.hypot(0.05, 0.02, 0.12), 9);
    expect(REACH.on).toBe(false); // the page's own state: no query
    expect(bodyWithTakeHead(leaned)).toBe(true);
    const lean = headLean(leaned)!;
    expect(lean[0]).toBeCloseTo(0.05, 9);
    expect(lean[1]).toBeCloseTo(-0.02, 9);
    expect(lean[2]).toBeCloseTo(-0.12, 9);
    const S = shoulderOf("right", config);
    const drawn = shoulderFor("right", { p: [0.2, 0.9, 0.5], q: [0, 0, 0, 1], lean }, config);
    expect(far(drawn, [S[0] + 0.05, S[1] - 0.02, S[2] - 0.12])).toBeLessThan(1e-9);
    bodyLeftTake();
    expect(BODY.withHead).toBe(false);
    expect(headLean(leaned)).toBeNull();
  });

  it("the flare's take: on every tick both wrists are within the arm of the shoulder the page draws; with the flag left off they are not", async () => {
    const { text } = await buildPhase6Take("flare-strike", { seed: 1987 });
    const take = parseWorldTake(text);
    let most = 0;
    let mostOff = 0;
    let leanedTicks = 0;
    for (let t = 0; t <= take.ticks; t++) {
      const world = worldAt(take, t);
      const on = bodyWithTakeHead(world);
      if (on) leanedTicks += 1;
      const lean = headLean(world) ?? undefined;
      for (const side of ["left", "right"] as const) {
        const w = world.hands[side].wrist;
        most = Math.max(most, far(w.p, shoulderFor(side, { ...w, lean }, config)));
        mostOff = Math.max(mostOff, far(w.p, shoulderOf(side, config)));
      }
    }
    expect(leanedTicks).toBeGreaterThan(100);
    expect(most).toBeLessThanOrEqual(ARM_M);
    expect(mostOff).toBeGreaterThan(ARM_M + 0.1); // what the page drew before: a shoulder left over the seat
  }, 60_000);
});
