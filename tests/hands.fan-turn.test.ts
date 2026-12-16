import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { HAND_SIDES, type Pose, type Vec3 } from "../src/core/world";
import { FAN_HOLD_STEP, FAN_HOLD_WIDE_STEP, gripFor, heldAs, turnedUp } from "../src/hands/grips";
import { dist, qAxis, qMul, rot } from "../src/hands/math";
import { HAND, shownCurls, thumbChain } from "../src/hands/skeleton";
import { keepOut as keepWristOut } from "../src/hands/system";
import { TABLE, cardHalfUp, keepOut, kindOf } from "../src/scenes/table";
import { cardsAt } from "../pipeline/look/bench/hands_tools/hold_fit";
import { fanContact } from "../tools/lib/grip-routes";

const checks = config.hands.checks;
const dims = kindOf("card").size;
const corners: Vec3[] = [];
for (const a of [-0.5, 0.5]) for (const b of [-0.5, 0.5]) for (const c of [-0.5, 0.5])
  corners.push([a * dims[0], b * dims[1], c * dims[2]]);

describe("the flat pickup through the turn to read and back", () => {
  for (const side of HAND_SIDES) for (const step of [FAN_HOLD_STEP, FAN_HOLD_WIDE_STEP]) {
    it(`${side}, ${step} radians: every finger against every leaf of one to five cards, in either turn of the palm`, () => {
      let skin = -Infinity, pad = -Infinity, seat = -Infinity, jump = 0, sampled = 0;
      for (let count = 1; count <= 5; count++) {
        const g = gripFor(side, { id: "fan.You", kind: "fan", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.06, halfHeight: 0.002, flat: true, where: "hand", count, step });
        expect(g.core).toBe("card fan");
        for (const up of [false, true]) {
          let last: Pose | undefined;
          let lastTurn = -1;
          // Both blends are driven by the wrist's actual orientation, not a hand-made
          // interpolation. Start and finish outside the blend on either side.
          for (let i = 0; i <= 200; i++) {
            const y = up ? -0.975 + i * 0.0003 : 0.985 - i * 0.001;
            const q = qAxis([1, 0, 0], Math.acos(y));
            const held = heldAs(g, q);
            const u = turnedUp(q);
            if (!i) expect(held).toBe(g);
            if (i === 200) expect(held).toBe(g.up);
            if (u < lastTurn) throw Error("the fan reversed in the hand");
            lastTurn = u;
            if (last) jump = Math.max(jump, dist(last.p, held.thingInHand.p));
            last = held.thingInHand;
            const curls = shownCurls(g.pinch, held.curl);
            const contact = fanContact(side, curls, cardsAt(held.thingInHand, count, step));
            skin = Math.max(skin, contact.deepest);
            pad = Math.max(pad, contact.thumb);
            seat = Math.max(seat, dist(thumbChain(side, curls[0])[3], held.thumbSeat) - HAND.tipRadius);
            sampled++;
          }
        }
      }
      console.log(side, step, sampled, "poses; mm (deepest, pad, seat, largest translation step)", [skin, pad, seat, jump].map(x => +(x * 1000).toFixed(4)));
      expect(skin * 1000).toBeLessThanOrEqual(checks.skinDeepMm);
      expect(pad * 1000).toBeLessThanOrEqual(checks.thumbSeatMm);
      expect(seat * 1000).toBeLessThanOrEqual(checks.thumbSeatMm);
      expect(jump).toBeLessThan(0.002);
    });
  }

  it("the felt uses the height of the tilted rectangle, never the standing height of a flat card", () => {
    const half = dims[2] / 2;
    for (const theta of [0, 0.1, 0.45, 0.93, Math.PI / 2, Math.PI]) {
      const q = qMul(qAxis([1, 0, 0], theta), qAxis([0, 0, 1], theta / 2));
      const height = Math.max(...corners.map(c => rot(q, c)[1]));
      expect(cardHalfUp(q)).toBeCloseTo(height, 10);
      const at: Vec3 = [0, TABLE.feltY + height - 0.0001, 0.33];
      const p = keepOut(at, half, half, undefined, undefined, cardHalfUp(q));
      expect(p[1]).toBeCloseTo(TABLE.feltY + height, 10);
      if (!theta) expect(p[1]).toBeCloseTo(TABLE.feltY + dims[1] / 2, 10);
    }
  });

  it("when a corner goes over the rail it lifts the wrist, without adding a new head collider", () => {
    const wrist: Vec3 = [0, TABLE.feltY + 0.006, TABLE.feltRadius - 0.02];
    const edge: Vec3 = [0, -0.006, 0.04];
    const point = { d: edge, r: 0.00002, floorOnly: true as const };
    const at = keepWristOut(wrist, [point], TABLE.feltY, TABLE.radius, [], TABLE);
    expect(at.p[1] + edge[1] - point.r).toBeCloseTo(TABLE.feltY + TABLE.railRise, 9);
    const air: Vec3 = [0, wrist[1] + 0.25, wrist[2]];
    const ball = { kind: "ball" as const, c: [0.01, air[1], air[2] + edge[2]] as Vec3, r: 0.08, name: "head" };
    expect(keepWristOut(air, [point], TABLE.feltY, TABLE.radius, [ball], TABLE).moved).toBe(false);
    expect(keepWristOut(air, [{ d: edge, r: point.r }], TABLE.feltY, TABLE.radius, [ball], TABLE).moved).toBe(true);
  });
});
