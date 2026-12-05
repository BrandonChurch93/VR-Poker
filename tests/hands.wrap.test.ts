// The whole-hand grips of the things that stand (the roll, the whiskey glass, the two bottles): the thing lies across
// the palm, the four fingers close onto its far side, the thumb comes round to its near side, and no skin is in it.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { HandSide, Vec3 } from "../src/core/world";
import { depthInHeld, gripFor, isWrapped, WRAP_GRIPS } from "../src/hands/grips";
import type { ThingShape } from "../src/hands/port";
import { HAND, THUMB_SIDE, thumbChain, thumbJointAngles } from "../src/hands/skeleton";
import { KINDS } from "../src/scenes/table/kinds";

const checks = config.hands.checks;
const KINDS_HELD = ["roll", "glass", "whiskey_bottle", "beer_bottle"] as const;
const shapeOf = (kind: string): ThingShape => {
  const k = KINDS[kind]!;
  return { id: `${kind}.0`, kind, p: [0, 0, 0], q: [0, 0, 0, 1], radius: k.size[0] / 2, halfHeight: k.size[1] / 2, flat: k.flat, where: "hand" };
};
const rotBy = (q: readonly number[], v: Vec3): Vec3 => {
  const [x, y, z, w] = q as [number, number, number, number];
  const tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};

describe("the whole hand round a thing that stands", () => {
  for (const side of ["left", "right"] as HandSide[]) {
    for (const kind of KINDS_HELD) {
      it(`${side} hand, ${kind}: across the palm, top to the thumb's side, fingers and thumb on its wall, no skin in it`, () => {
        const shape = shapeOf(kind);
        expect(isWrapped(shape)).toBe(true);
        const grip = gripFor(side, shape);
        expect(grip.reach).toBe("side");
        expect(grip.around).toBe(1);
        expect(config.hands.coreGrips).toContain(grip.core);
        expect(grip.core).toBe(WRAP_GRIPS[kind]);
        // the thing's own axis lies along the hand's x, its top to the thumb's side
        const axis = rotBy(grip.thingInHand.q, [0, 1, 0]);
        expect(axis[0] * THUMB_SIDE(side)).toBeGreaterThan(0.999);
        // it is in front of the palm, not in it
        expect(grip.thingInHand.p[1]).toBeLessThan(-shape.radius);
        // no skin of a finger or of the thumb is deeper in it than hands.checks allows
        expect(depthInHeld(side, grip.curl, grip.thingInHand, shape, true, 1) * 1000).toBeLessThanOrEqual(checks.skinDeepMm);
        // at least three fingers have closed onto it
        expect(grip.curl.slice(1).filter((c) => c > 0.1).length).toBeGreaterThanOrEqual(3);
        // the pad of the thumb rests on its skin
        const tip = thumbChain(side, grip.curl[0], 1)[3]!;
        const seat = grip.thumbSeat!;
        expect((Math.hypot(tip[0] - seat[0], tip[1] - seat[1], tip[2] - seat[2]) - HAND.tipRadius) * 1000).toBeLessThanOrEqual(checks.thumbSeatMm);
        // the thumb is on the other side of the thing from the fingers: nearer the wrist than the thing's axis
        expect(tip[2]).toBeGreaterThan(grip.thingInHand.p[2]);
      });
    }
  }

  it("the left hand's grip is the right hand's, mirrored", () => {
    for (const kind of KINDS_HELD) {
      const l = gripFor("left", shapeOf(kind)), r = gripFor("right", shapeOf(kind));
      expect(l.thingInHand.p[0]).toBeCloseTo(-r.thingInHand.p[0], 9);
      expect(l.thingInHand.p[1]).toBeCloseTo(r.thingInHand.p[1], 9);
      expect(l.thingInHand.p[2]).toBeCloseTo(r.thingInHand.p[2], 9);
      for (let f = 0; f < 5; f++) expect(l.curl[f]).toBeCloseTo(r.curl[f]!, 9);
    }
  });

  it("a thing with no whole-hand grip keeps its generic grip, and a free thumb is as it was", () => {
    const die = gripFor("right", shapeOf("die"));
    expect(die.reach).toBe("over");
    expect(die.around ?? 0).toBe(0);
    for (const c of [0, 0.3, 0.7, 1]) expect(thumbJointAngles(c, 0)).toEqual(thumbJointAngles(c));
  });
});
