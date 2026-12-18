import { expect, it } from "vitest";
import type { Vec3 } from "../src/core/world";
import { glassLift, heldGlassPush, type GlassArms } from "../src/hands/glass-arms";

// Dyadic values keep an exact touch distinct from a crossing.
const r = 1/32, h = 3/64, s = 1/64;
const guard = (x: number, y: number, z = 0) => ({ p: [x, y, z] as Vec3, radius: s });
const start: Vec3 = [0, 1, 0], end: Vec3 = [.5, .75, 0];
const lift = (arms: GlassArms) => glassLift(arms, start, end, start[1], r, h);

it("rechecks the upper finger if a later obstruction raises the horizontal leg into it", () => {
  const high = guard(.125, 1 + 7/64), low = guard(.25, 1 + 1/64);
  expect(lift([high])).toBe(1);
  expect(lift([low])).toBeCloseTo(low.p[1] + h + s + .002, 9);
  for (const order of [[high, low], [low, high]]) {
    expect(lift(order)).toBeCloseTo(high.p[1] + h + s + .002, 9);
    // Neither end of the path can be lifted through a stationary hand.
    for (const x of [0, .5]) expect(lift([guard(x, 1 + 5/32), ...order])).toBeNull();
  }
});

it("a straight drop cannot cross a finger even when it starts or ends exactly tangent", () => {
  const arm = [guard(0, 1)];
  const straight = (a: number, b: number) =>
    glassLift(arm, [0, a, 0], [0, b, 0], Math.max(a, b), r, h);
  expect(straight(1+h+s, .75)).toBeNull();
  expect(straight(1.25, 1-h-s)).toBeNull();
  expect(straight(.75, 1+h+s)).toBeNull();
  expect(straight(1.25, 1+h+s)).toBe(1.25);
  expect(straight(1-h-s, .75)).toBe(1-h-s);
  expect(straight(1, .75)).toBeNull();
});

it("allows room by a rounded rim and rejects descent into the near corner", () => {
  const rim = end[1] - h;
  expect(lift([guard(.5, rim - s * .8, r + s * .8)])).toBe(1);
  expect(lift([guard(.5, rim - s * .6, r + s * .6)])).toBeNull();
  expect(lift([guard(.5, .875)])).toBeNull();
  expect(lift([guard(0, 1.25), guard(.25, .75)])).toBe(1);
});

it("blocks a swept finger even when both endpoints of the held step are clear", () => {
  const arm = [guard(.125, 1)];
  const push = heldGlassPush(arm, start, end, r, h);
  expect(push).not.toBeNull();
  expect(end[0] + push![0]).toBeLessThanOrEqual(.125 - r - s);
  expect(heldGlassPush(arm, start, [-.125, 1, 0], r, h)).toBeNull();
  expect(heldGlassPush(arm, [0, 1.25, 0], [.5, 1.25, 0], r, h)).toBeNull();
});
