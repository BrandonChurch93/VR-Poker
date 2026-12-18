// src/shop/hairmap.json IS WHAT src/shop/hairmap.tool.ts MAKES FROM THE FILM HEADS (the lead's B11140, Dec 17, 2026:
// "Measure against the actual masks by tier"). The shop reads where a man has hair from this file on a machine
// that holds no head (src/shop/clipzone.ts, hairAt). A head's file or mask that changes without the tool being run
// again leaves the shop cutting the old hair: this row is red until `npx tsx src/shop/hairmap.tool.ts` is run.
// The rough heads are measured against it and the cells that differ are counted and told, not held to a bar.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Vec3 } from "../src/core/world";
import donnieHead from "../src/scenes/donnie/built/head.json";
import salSteps from "../src/scenes/sal/built/headsteps.json";
import { builtOnDisk } from "../src/scenes/sal/built/testing";
import vinceHead from "../src/scenes/vince/built/head.json";
import { hairAt } from "../src/shop/clipzone";
import { HAIR_MAP_FILE, hairMapOnDisk, hairMapText } from "../src/shop/hairmap.tool";

const half = (t: unknown): Vec3 => (t as { halfM: number[] }).halfM as unknown as Vec3;
describe("where each man has hair, by the direction from the middle of his head as drawn (src/shop/hairmap.json)", () => {
  const sal = half(salSteps);
  const vince = half(vinceHead);
  const donnie = half(donnieHead);
  it.each([
    ["Sal's grey, behind his left ear", "Sal", "grey", [sal[0] * 0.7, 0.08, -sal[2] * 0.7], true],
    ["Sal's grey, behind his right ear", "Sal", "grey", [-sal[0] * 0.7, 0.08, -sal[2] * 0.7], true],
    ["Sal's grey, at the back of his head", "Sal", "grey", [0, 0.08, -sal[2]], true],
    ["Sal's grey, on the top of his head", "Sal", "grey", [0, sal[1], 0], false],
    ["Sal's grey, at his cheek", "Sal", "grey", [0.08, -0.02, sal[2] * 0.85], false],
    ["Sal's grey, at his brow", "Sal", "grey", [0, 0.12, sal[2] * 0.85], false],
    ["Sal's grey, under his chin", "Sal", "grey", [0, -sal[1], 0.03], false],
    ["the hair the tonic grew on Sal, on the top of his head", "Sal", "grown", [0, sal[1], 0], true],
    ["the hair the tonic grew on Sal, behind his left ear", "Sal", "grown", [sal[0] * 0.7, 0.08, -sal[2] * 0.7], true],
    ["the hair the tonic grew on Sal, at his cheek", "Sal", "grown", [0.08, -0.02, sal[2] * 0.85], false],
    ["Vince's hair, on the top of his head", "Vince", "hair", [0, vince[1], 0], true],
    ["Vince's hair, at the back of his head", "Vince", "hair", [0, 0.03, -vince[2]], true],
    ["Vince's hair, at his cheek", "Vince", "hair", [0.06, -0.05, vince[2] * 0.85], false],
    ["Vince's hair, at his nose", "Vince", "hair", [0, -0.02, vince[2]], false],
    ["Donnie's hair, on the top of his head", "Donnie", "hair", [0, donnie[1], 0], true],
    ["Donnie's hair, at the back of his head", "Donnie", "hair", [0, 0.03, -donnie[2]], true],
    ["Donnie's hair, at his forehead", "Donnie", "hair", [0, 0.06, donnie[2] * 0.9], false],
    ["Donnie's hair, at his cheek", "Donnie", "hair", [0.08, -0.03, donnie[2] * 0.8], false],
  ] as const)("%s: %s %s %j is hair: %s", (_where, man, kind, own, is) => {
    expect(hairAt(man, kind, own as unknown as Vec3, man === "Sal" ? sal : man === "Vince" ? vince : donnie)).toBe(is);
  });
  describe.skipIf(!builtOnDisk("film") || !builtOnDisk("rough"))("against the heads on this machine", () => {
    it("film: hairmap.json is byte for byte what the tool makes", async () => {
      const made = hairMapText((await hairMapOnDisk("film")).map);
      expect(made === readFileSync(HAIR_MAP_FILE, "utf8"), "src/shop/hairmap.json is not what src/shop/hairmap.tool.ts makes from the film heads on this machine. THE CURE: run `npx tsx src/shop/hairmap.tool.ts` and commit the file.").toBe(true);
    });
    it("rough: the cells that differ from the film heads' are counted and told (MEASURED, no bar: Donnie's rough head has no mesh `hair`)", async () => {
      const film = (await hairMapOnDisk("film")).map;
      const rough = await hairMapOnDisk("rough");
      const told: string[] = [];
      for (const [man, kinds] of Object.entries(film.men)) {
        for (const [kind, rows] of Object.entries(kinds)) {
          let differ = 0;
          rows.forEach((row, u) => [...row].forEach((c, k) => { if ((c === "#") !== (rough.map.men[man]![kind]![u]![k] === "#")) differ++; }));
          told.push(`${man}.${kind}: ${differ} of ${rows.length * rows[0]!.length} cells differ (rough: ${rough.counts[`${man}.${kind}`]!.hair} hair points)`);
        }
      }
      console.log(`MEASURED the rough heads against src/shop/hairmap.json: ${told.join("; ")}`);
      expect(told.length).toBe(4);
    }, 60000);
  });
});
