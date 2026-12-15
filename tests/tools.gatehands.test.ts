// The gate's reading of "the bench holds the thing at the table's own size" (tools/lib/gate-hands.ts). The
// table's port gives a thing's radius as half of its smaller side seen from above and caps a flat thing's half
// height (src/hands/table-port.ts, shapeOf; src/scenes/table/kinds.ts, plainRadius): the gate reads the same.
// Before (the third reader's finding, Dec 15, 2026): the gate took size[0] / 2 and size[1] / 2, so a thing that
// is not as deep as it is wide could never read as the table's own.
import { describe, expect, it } from "vitest";
import { asThePortReads, isTablesOwn } from "../tools/lib/gate-hands";
import { KINDS, plainRadius } from "../src/scenes/table/kinds";

describe("the gate's reading of the table's own size", () => {
  it("a thing wider than it is deep reads as the table's own at the port's radius, half of its smaller side", () => {
    for (const kind of ["stack", "bottle_opener", "cigar_cutter", "house_card"]) {
      const k = KINDS[kind];
      expect(k.size[0], kind).not.toBeCloseTo(k.size[2], 4);
      const port = asThePortReads(k);
      expect(port.radius, kind).toBeCloseTo(plainRadius(k), 9);
      expect(isTablesOwn(port, k), kind).toBe(true);
    }
  });
  it("a flat thing's half height is the port's, capped at 4 mm; a thing that stands keeps half its height", () => {
    expect(asThePortReads(KINDS.stack).halfHeight).toBeCloseTo(Math.min(KINDS.stack.size[1] / 2, 0.004), 9);
    expect(asThePortReads(KINDS.roll).halfHeight).toBeCloseTo(KINDS.roll.size[1] / 2, 9);
  });
  it("the bench's 20 mm stand-in is not the table's own, and a size 2 mm off is not either", () => {
    expect(isTablesOwn({ radius: 0.01, halfHeight: 0.01 }, KINDS.stack)).toBe(false);
    const port = asThePortReads(KINDS.roll);
    expect(isTablesOwn({ radius: port.radius + 0.002, halfHeight: port.halfHeight }, KINDS.roll)).toBe(false);
    expect(isTablesOwn({ radius: port.radius, halfHeight: port.halfHeight - 0.002 }, KINDS.roll)).toBe(false);
  });
});
