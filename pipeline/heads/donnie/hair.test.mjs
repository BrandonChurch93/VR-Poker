// DONNIE'S HAIR, FRINGE AND BROWS AGAINST THEIR BUDGET (the lead's mail of Dec 5, 7:53 AM MT).
// Reads pipeline/look/bench/donnie_hair/counts.json, written by pipeline/look/bench/donnie_hair/tools/counts.py from
// the two head files that tools/try_build.py builds with hair_build.py in place. Prints every count beside its
// limit and fails when one is over. No browser, no Blender.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const FILE = "pipeline/look/bench/donnie_hair/counts.json";
const BUDGET = {
  film: { hairPlusFringePoints: 10895, browsPoints: 540, filePoints: 30000, fileBytes: 9.5 * 1000 * 1000, draws: 11 },
  rough: { points: 1487, triangles: 2465, draws: 4 },
};

describe("Donnie's hair, fringe and brows against their budget", () => {
  const c = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : null;

  it("the counts are there", () => {
    expect(c, FILE).toBeTruthy();
    console.log(`donnie hair: counts of ${c.builtFrom}`);
  });

  it("film: hair plus fringe, the two brows, the file's points, bytes and draws", () => {
    const p = c.film.parts;
    const rows = [
      ["hair plus fringe, points", p.hair.points + p.fringe.points, BUDGET.film.hairPlusFringePoints],
      ["the two brows, points", p.brow_L.points + p.brow_R.points, BUDGET.film.browsPoints],
      ["the film file, points", c.film.points, BUDGET.film.filePoints],
      ["the film file, bytes", c.film.bytes, BUDGET.film.fileBytes],
      ["the film file, draws", c.film.draws, BUDGET.film.draws],
    ];
    for (const [what, got, most] of rows) console.log(`donnie hair film: ${what}: ${got} of ${most} (hair ${p.hair.points}, fringe ${p.fringe.points}, brow ${p.brow_L.points} and ${p.brow_R.points})`);
    for (const [what, got, most] of rows) expect(got, what).toBeLessThanOrEqual(most);
  });

  it("rough: hair plus fringe plus brows, points and triangles, and the draws", () => {
    const p = c.rough.parts;
    const names = ["hair", "fringe", "brow_L", "brow_R"];
    const points = names.reduce((n, k) => n + p[k].points, 0);
    const triangles = names.reduce((n, k) => n + p[k].triangles, 0);
    const rows = [
      ["hair plus fringe plus brows, points", points, BUDGET.rough.points],
      ["hair plus fringe plus brows, triangles", triangles, BUDGET.rough.triangles],
      ["the rough file, draws", c.rough.draws, BUDGET.rough.draws],
    ];
    for (const [what, got, most] of rows) console.log(`donnie hair rough: ${what}: ${got} of ${most} (${names.map((k) => `${k} ${p[k].points}/${p[k].triangles}`).join(", ")})`);
    for (const [what, got, most] of rows) expect(got, what).toBeLessThanOrEqual(most);
  });
});
