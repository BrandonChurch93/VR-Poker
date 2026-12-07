// THE HAND AGAINST HIS STANDING GLASS WHEN ANOTHER ACTION CUTS A SIP (the lead's B2577 (3) and B2590, Dec 7, 2026:
// "the row first (the unit count for his own actions, in the reader of record, local while it fails)").
//
// MEASURED by the holds' builder on the nights (seeds 2, 1987 and 3, Donnie, rough, lines from the list): his right
// hand more than 2 mm inside his standing glass on 20 ticks, every one in the drawn steps after "laugh" or "lean
// back" cut a sip (seed 1987 tick 56344: 28.5 mm, the second drawn step after the sip's step `back`). The hand
// walks the sip's own steps to the glass's place and no further (`wayHomeOf`, src/scenes/men/sip.ts), the glass is
// let go there, and the action's poses are mixed in from the hand still closed round it.
//
// The nights hold three such cuts in three seeds, so the bar is read on every cut there can be: the reader of
// record, `npx tsx src/scenes/men/sipyaw.tool.ts --cuts --write`, cuts every sip after each of its steps by every
// action of the list and each variant, at the look nearest a shoulders' yaw of 0, and reads 24 drawn steps after
// each cut (src/scenes/men/sipcuts.rows.json, held to the tree by `--cuts --check`). These rows read the file and
// walk nothing.
//
// The bar (B1161): 0 cuts with a point of the hand more than 2 mm inside the glass, its wall or its hollow, for the
// actions that can cut a sip: kind "game" and kind "react" (src/scenes/sal/puppet/system.ts: a start "by the game,
// by a reaction, by a line of his"). His idle business starts only when he is free; its count is in the file and is
// printed by the tool, apart, and has no row here.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

interface CutCount { cuts: number; cutsInside: number; drawnStepsInside: number; drawnStepsInWall: number; drawnStepsInHollow: number; deepestMm: number; deepestAt: string }
interface CutRow { man: string; tier: string; yawAtRest: number; gameAndReact: CutCount; business: CutCount; byAction: Record<string, { kind: string; cuts: number; cutsInside: number; deepestMm: number }>; reads0: boolean }
const file = JSON.parse(readFileSync(new URL("../src/scenes/men/sipcuts.rows.json", import.meta.url), "utf8")) as { insideMm: number; drawnStepsRead: number; bodies: Record<string, string>; rows: CutRow[] };

describe("a sip cut by another action: the hand against his standing glass (src/scenes/men/sipcuts.rows.json)", () => {
  it("the record is of the tree's own body files, both men on both tiers, 2 mm and 24 drawn steps", () => {
    expect(file.insideMm).toBe(2);
    expect(file.drawnStepsRead).toBe(24);
    expect(file.rows.map((r) => `${r.man} ${r.tier}`).sort()).toEqual(["Donnie film", "Donnie rough", "Vince film", "Vince rough"]);
    for (const [name, sha] of Object.entries(file.bodies)) {
      const now = createHash("sha256").update(readFileSync(new URL(`../public/assets/men/${name}`, import.meta.url))).digest("hex");
      expect(`${name} ${now}`).toBe(`${name} ${sha}`);
    }
    expect(Object.keys(file.bodies).sort()).toEqual(["donnie-body.film.glb", "donnie-body.rough.glb", "vince-body.film.glb", "vince-body.rough.glb"]);
  });
  for (const man of ["Vince", "Donnie"]) for (const tier of ["rough", "film"]) {
    it(`${man}, ${tier}: no cut by an action of the game or a reaction leaves a point of his hand more than 2 mm inside the glass`, () => {
      const row = file.rows.find((r) => r.man === man && r.tier === tier)!;
      const kinds = Object.values(row.byAction).filter((a) => a.kind === "game" || a.kind === "react");
      expect(kinds.length).toBe(36);
      expect(row.gameAndReact.cuts).toBeGreaterThan(5000);
      const reading = Object.entries(row.byAction).filter(([, a]) => a.kind !== "business" && a.cutsInside > 0);
      expect(reading.map(([name, a]) => `${name}: ${a.cutsInside} of ${a.cuts} cuts, deepest ${a.deepestMm} mm`)).toEqual([]);
      expect(`${row.gameAndReact.cutsInside} cuts, ${row.gameAndReact.drawnStepsInWall} drawn steps in the wall, ${row.gameAndReact.drawnStepsInHollow} in the hollow, deepest ${row.gameAndReact.deepestMm} mm`).toBe("0 cuts, 0 drawn steps in the wall, 0 in the hollow, deepest 0 mm");
    });
  }
});
