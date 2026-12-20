import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { probe, result } from "../../tools/actor-grip/probe";

it("does not certify an absent sweep", () => {
  expect(result([]).status).toBe("NOT MEASURED");
});

// Test the reader, not the persistence of a defect. The check CLI, unlike
// this integration test, must return nonzero for the actual crossings.
for (const tier of ["rough","film"] as const) {
  it(`uses the shipped ${tier} hands, fans and three sip variants on every tick`, async () => {
    const run = await probe(tier,config.seed,0,["sip","look at his cards"]);
    const { cases, rows, ticks, crossingTicks } = run.bench;
    expect(ticks).toEqual(cases.reduce((n,c) => n+c.length,0));
    expect(run.autoplay.ticks).toBe(0);
    expect(run.cardThicknessMm).toBeGreaterThan(0);
    for (const man of ["Sal","Vince","Donnie"] as const) {
      const sips = cases.filter(c => c.action === "sip");
      expect(new Set(sips.map(c => c.selected[man].name)).size).toBe(config.acting.actionVariantsMin);
      const glass = rows.find(r => r.man === man && r.role === "carry");
      const fan = rows.find(r => r.man === man && r.role === "fan");
      expect(glass?.side).toBe(man === "Sal" ? "L" : "R");
      expect(fan?.side).toBe("L");
      expect(glass?.pairs).toBeGreaterThan(0);
      expect(fan?.pairs).toBeGreaterThan(0);
      expect(fan?.pairs).toEqual(fan!.pad!.ticks * 5);
      expect(glass?.pairs).toEqual(glass!.pad!.ticks);
      for (const side of ["L","R"] as const)
        expect(run.skin[man][side].some(p => p.bones.includes("index_3_" + side) && p.triangles > 0)).toBe(true);
    }
    for (const row of rows) {
      expect(row.crossingPairs).toBeLessThanOrEqual(row.pairs);
      expect(row.bothFacesPairs).toBeLessThanOrEqual(row.crossingPairs);
      expect(!!row.first).toBe(row.crossingPairs > 0);
      expect(!!row.through).toBe(row.bothFacesPairs > 0);
      if (row.through) {
        const { hit, opposite } = row.through.crossing;
        expect(row.kind).toBe("card");
        expect(hit.ids).toEqual(opposite!.ids);
        expect(Math.abs(hit.start[1] - opposite!.start[1])).toBeCloseTo(run.cardThicknessMm,5);
      }
    }
    expect(result([run]).status).toBe(crossingTicks ? "FAIL" : "NOT MEASURED");
  },120_000);
}
