// B2779 (3) & B2819 (3): THE MADE CAP OF THE SHIRT'S TOP DOES NOT SHOW BESIDE THE JAW.
//
// The shirt's top is closed by a made thing: a level piece (every point of it at one height in the file) that
// lies beside the neck. At the lean of tick 124 of night.later (seed 1987, line D2.10) the collar's camera
// looks onto it beside the jaw at his left, and it is drawn as a pale piece standing free of the collar.
// Both readers of the sheet c73 put "the cap alone, 20 mm down" before the cap as it stood in the two rows
// where the three kinds differ (the rough tier at 1x and 3x), and the lead carried it (B2819 (3)): the cap
// is put lower in public/assets/men/sal-body.rough.glb, by scripts/lower-sal-shirt-cap.mts, at the depth
// made for the tree's rough head (see below; 19 mm for Merge 30's head, 1 mm above the kind the readers read,
// with the same 1 ray).
//
// THE ROWS. On both tiers, with the list read as the page reads it, the man is posed in Node at rest and at
// ticks 58 and 124; through every px of the box beside the jaw (x=[0.60..0.68], y=[0.25..0.44] of the
// 512x384 still of tests/scene.sal.collar.browser.test.ts, the same camera, moved with the jaw's drawn place
// as B2779 (2) has it) a ray is cast, and the rays whose first surface is a level face of the shirt's top
// are counted (src/scenes/sal/built/cap.ts has the reading and what a level face is).
//
// THE BAR: 0 rays of the box's 2,952, at each of the three ticks (B5101 (1): the stricter reading, given
// when the rough cap went from 34 mm to 36 mm). Until then the bar was 2 at most, fewer than 1 ray in 1,000.
// MEASURED on the rough tier at tick 124 with Merge 30's head: 113 as the cap stood (all at 1.045 m
// in the file); 3 at 18 mm; 1 at 19 mm and at 20 mm, the kind the readers read; 0 from 21 mm down on. The bar
// of 2 was written after those three readings were seen; a bar of 0 wanted a cap 1 mm lower than the one read.
// Film reads 0 at all three ticks, before and after.
//
// THE DEPTH IS MADE FOR THE HEAD (B2895 (2), B2909 (1)). With the next rough head pair the same 20 mm read
// 65 rays: how much of the cap is seen hangs on the head. So the depth is found by `npm run sal:capdepth`
// from the rough head the tree binds (the least whole mm within the bar at each tick with no point through
// the jacket, and never deeper than the deepest kind the readers were shown) and written with the head's
// sha256 to src/scenes/sal/built/rough.cap.json. The second row holds that file to the tree: it is red when
// the rough head or the rough body is not the one the depth was found for, or the body's cap does not lie
// at the made depth. After a new rough head: `npm run sal:cap`, and commit what it wrote.
import { existsSync, readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { readTheList } from "../src/sound/testing/listread";
import { CAP_FILE, CAP_RAYS_MOST, capOfGlb, capReader, leastDepth, putCapInGlb, sha256Of, type CapMade, type CapRead, type CapStep } from "../src/scenes/sal/built/cap";
import { builtOnDisk, builtPaths } from "../src/scenes/sal/built/testing";

async function readCap(tier: "rough" | "film"): Promise<CapRead[]> {
  const reader = await capReader(tier);
  try {
    return reader.read();
  } finally {
    reader.dispose();
  }
}

describe.skipIf(!builtOnDisk("rough") || !builtOnDisk("film"))("B2779 (3) & B2819 (3): the made cap of Sal's shirt's top beside the jaw", () => {
  const read: Partial<Record<"rough" | "film", CapRead[]>> = {};

  beforeAll(async () => {
    await readTheList();
    for (const tier of ["rough", "film"] as const) read[tier] = await readCap(tier);
  }, 180_000);

  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: of the rays through the box beside the jaw, ${CAP_RAYS_MOST} at most land first on a level face of the shirt's top, at rest and at ticks 58 and 124`, () => {
      const reads = read[tier]!;
      for (const r of reads) {
        console.log(
          `B2819 (3) ${tier} tick ${r.tick}: box moved ${r.shift[0]},${r.shift[1]} px with the jaw; ${r.rays} rays; on a level face of the shirt's top ${r.level} (${r.levelHeights}); first surfaces: ${r.first}`,
        );
      }
      for (const r of reads) expect(r.level, `${tier} tick ${r.tick}: rays landing first on a level face of the shirt's top (${r.levelHeights})`).toBeLessThanOrEqual(CAP_RAYS_MOST);
    });
  }
  it("rough: the cap lies at the depth made for the rough head and the rough body of the tree (rough.cap.json)", () => {
    expect(existsSync(CAP_FILE), "src/scenes/sal/built/rough.cap.json is there (npm run sal:capdepth)").toBe(true);
    const made = JSON.parse(readFileSync(CAP_FILE, "utf8")) as CapMade;
    const paths = builtPaths("rough");
    const headSha = sha256Of(readFileSync(paths.head));
    const body = Buffer.from(readFileSync(paths.body));
    const inFile = capOfGlb(body, "the rough body").depthMm;
    const stood = Buffer.from(body);
    putCapInGlb(stood, 0, "the rough body");
    console.log(
      `B2909 (1) rough: made depth ${made.depthMm} mm for the head ${made.head.sha256.slice(0, 12)} (blob ${made.head.blob.slice(0, 8)}); the tree's head ${headSha.slice(0, 12)}; the body's cap lies ${inFile} mm down; rays at the made depth at ticks ${made.bar.ticks.join(", ")}: ${made.steps.find((s) => s.mm === made.depthMm)?.rays.join(", ")}; deepest allowed ${made.bar.deepestMm} mm`,
    );
    expect(made.head.sha256, "the rough head the depth was found for is the tree's (after a new head: npm run sal:cap)").toBe(headSha);
    expect(made.body.sha256CapAsItStood, "the rough body the depth was found for is the tree's, the cap's depth aside (npm run sal:cap)").toBe(sha256Of(stood));
    expect(inFile, "the body's cap lies at the made depth (npx tsx scripts/lower-sal-shirt-cap.mts)").toBe(made.depthMm);
    expect(made.bar.raysMost, "the made file's bar is the row's").toBe(CAP_RAYS_MOST);
    expect(made.depthMm, "the made depth is the least of its own steps within the bar").toBe(leastDepth(made.steps, CAP_RAYS_MOST));
    expect(made.depthMm, "no depth over the deepest kind the readers were shown").toBeLessThanOrEqual(made.bar.deepestMm);
    expect(made.steps.map((s) => s.mm), "every whole mm from 0 to the deepest was read, the levels that hold other points aside").toEqual(
      Array.from({ length: made.bar.deepestMm + 1 }, (_, mm) => mm).filter((mm) => !made.taken.includes(mm)),
    );
    // The rays the tool wrote for the made depth are the rays the row reads from the file.
    const now = read.rough!.map((r) => r.level);
    expect(made.steps.find((s) => s.mm === made.depthMm)?.rays, "the rays written for the made depth are the row's own").toEqual(now);
  });

  it("the least depth: the first whole mm with every tick within the bar and no point through the jacket; none when no step is", () => {
    const step = (mm: number, at124: number, throughJacket = 0, atRest = 0): CapStep => ({ mm, rays: [atRest, 0, at124], throughJacket });
    expect(leastDepth([step(0, 139), step(34, 3), step(35, 1), step(36, 0)], 2)).toBe(35);
    expect(leastDepth([step(20, 1, 1), step(21, 0, 1), step(22, 0)], 2), "a point through the jacket is no depth").toBe(22);
    expect(leastDepth([step(7, 0, 0, 3), step(8, 2, 0, 2)], 2), "the rays at rest count as those at tick 124").toBe(8);
    expect(leastDepth([step(0, 139), step(40, 3)], 2), "no step within the bar: the tool refuses").toBeNull();
  });
});
