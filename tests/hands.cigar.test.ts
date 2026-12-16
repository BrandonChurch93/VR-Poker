// THE CIGAR BETWEEN THE PADS (the lead's B8045 and his mail of Dec 15, 2026, 11:57 PM MT: the cigar's own grip,
// "through both tiers"). PAD_GRIPS.cigar of src/hands/grips.ts: the table's cigar (a box of 18 x 18 x 130 mm) between
// the pad of the thumb and the pad of the forefinger by two opposite sides, the kit's core grip "cigar". The clay of
// both tiers and both hands is read at the grip against that box. Its take, look and put down at every tick inside
// hands.checks are held by tests/hands.padgrips.test.ts (the case "cigar").
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { HAND_SIDES, type Quat, type Vec3 } from "../src/core/world";
import { PAD_FOUND, PAD_GRIPS, gripFor } from "../src/hands/grips";
import type { ThingShape } from "../src/hands/port";
import { KINDS, plainRadius } from "../src/scenes/table/kinds";
import { readCard } from "../pipeline/look/bench/hands_tools/card_fit";
import { loadClay } from "../pipeline/look/bench/hands_tools/hold_fit";

describe("the cigar between the pads", () => {
  it("the grip is the kit's core grip: 0 points of the clay inside the cigar's box, the thumb's pad on one side and the index and the middle finger on the other, both hands, both tiers", async () => {
    const k = KINDS.cigar!;
    expect(k.grip).toBe("cigar");
    expect(config.hands.coreGrips).toContain("cigar");
    expect(PAD_GRIPS.cigar?.core).toBe("cigar");
    const half = k.size[1] / 2;
    // the thing as the hands' port gives it (src/hands/table-port.ts, shapeOf)
    const shape = { id: "x", kind: "cigar", p: [0, 0, 0] as Vec3, q: [0, 0, 0, 1] as Quat, radius: plainRadius(k), halfHeight: half, flat: false, where: "table", boxHalf: [k.size[0] / 2, half, k.size[2] / 2] as Vec3 } as ThingShape;
    expect(PAD_FOUND.cigar?.half).toEqual(shape.boxHalf);
    for (const side of HAND_SIDES) {
      const grip = gripFor(side, shape);
      expect(grip.core, side).toBe("cigar");
      for (const tier of ["rough", "film"] as const) {
        const r = readCard(await loadClay(side, tier), "cigar", grip.thingInHand, grip.curl, grip.pinch, grip.around ?? 0);
        // (the box's own y runs from the thumb's side to the fingers' side)
        const thumb = -half - r.hi["thumb pad"], index = r.lo.index - half, middle = r.lo.middle - half;
        console.log(`the cigar's grip, MEASURED (${side}, ${tier}): points of the clay inside its box ${r.betweenAll}; through ${r.through.join(", ") || "none"}; thumb's pad ${(thumb * 1000).toFixed(2)} mm off one side, ${r.over["thumb pad"]} of its points over the box; index ${(index * 1000).toFixed(2)} and middle ${(middle * 1000).toFixed(2)} mm off the other`);
        expect(r.betweenAll, `${side} ${tier}`).toBe(0);
        expect(r.through, `${side} ${tier}`).toEqual([]);
        expect(r.over["thumb pad"], `${side} ${tier}`).toBeGreaterThan(0);
        expect(r.over.index, `${side} ${tier}`).toBeGreaterThan(0);
        expect(thumb, `${side} ${tier}`).toBeGreaterThan(0);
        expect(thumb, `${side} ${tier}`).toBeLessThan(0.0015);
        expect(index, `${side} ${tier}`).toBeGreaterThan(0);
        expect(index, `${side} ${tier}`).toBeLessThan(0.003);
      }
    }
  }, 120_000);
});
