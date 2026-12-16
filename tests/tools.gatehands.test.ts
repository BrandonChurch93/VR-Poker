// The gate's reading of "the bench holds the thing at the table's own size" (tools/lib/gate-hands.ts). The
// table's port gives a thing's radius as half of its smaller side seen from above and caps a flat thing's half
// height (src/hands/table-port.ts, shapeOf; src/scenes/table/kinds.ts, plainRadius): the gate reads the same.
// Before (the third reader's finding, Dec 15, 2026): the gate took size[0] / 2 and size[1] / 2, so a thing that
// is not as deep as it is wide could never read as the table's own.
import { describe, expect, it } from "vitest";
import { asThePortReads, isTablesOwn, measureGrip } from "../tools/lib/gate-hands";
import { measureChain, measureFan } from "../tools/lib/grip-routes";
import { config } from "../src/core/config";
import { HAND_SIDES } from "../src/core/world";
// @ts-expect-error the report reader is plain JavaScript
import { gripLine } from "../tools/lib/gate3.mjs";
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

describe("grips that do not have a single thing on the bench", () => {
  const check = config.hands.checks;
  for (const side of HAND_SIDES) {
    it(`the ${side} hand picks up, reads and returns the same five dealt cards`, () => {
      const row = side === "right" ? measureGrip("card fan") : measureFan(side);
      const n = row.numbers;
      expect(row.why).toEqual([]);
      expect(row.measured && row.pass).toBe(true);
      expect(n.cardsMeasured).toBe(5 * Number(n.ticksHeld));
      expect(n.ticksRaised).toBeGreaterThanOrEqual(config.clock.tickHz);
      expect(n.cardsReturned).toBe(5);
      expect(n.deepestMm).toBeLessThanOrEqual(check.skinDeepMm);
      expect(n.padGapMm).toBeLessThanOrEqual(check.thumbSeatMm);
      expect(n.restFromAimMm).toBeLessThanOrEqual(check.returnToleranceMm);
      expect(gripLine({ grips: [row] }, row.grip).status).toBe("pass");
      expect(gripLine({ grips: [{ ...row, numbers: { ...n, cardsReturned: 4 } }] }, row.grip).status).toBe("fail");
    });
    it(`the ${side} mouse hand takes the hanging handle and leaves the poker choice alone`, () => {
      const row = side === "right" ? measureGrip("lamp chain") : measureChain(side);
      const n = row.numbers;
      expect(row.why).toEqual([]);
      expect(row.measured && row.pass).toBe(true);
      expect(n.pulls).toBe(1);
      expect(n.pending).toBe("unchanged");
      expect(n.blendTicks).toBeLessThanOrEqual(Math.round(check.blendInSeconds * config.clock.tickHz));
      expect(n.restFromAimMm).toBeLessThanOrEqual(check.returnToleranceMm);
      const line = gripLine({ grips: [row] }, row.grip);
      expect(line.status).toBe("pass");
      expect(line.detail).toContain("after release");
      expect(gripLine({ grips: [{ ...row, numbers: { ...n, pulls: 0 } }] }, row.grip).status).toBe("fail");
    });
  }
});
