// THE STACKS OF A MAN'S TWO PILES (the lead's B4425 (2)). T draws a seat's money as two banded stacks, the second
// turned and lying over a corner of the first. The night lays a PILE on each of T's two places, and both piles
// begin on the felt: so at every level the stack of one pile and the stack of the other share their height and
// their outlines lie in one another. The drawn stack is not narrower than its outline (the built mesh's bounds
// are 134.97 by 6.35 by 63.28 mm on film, the outline 134 by 6 by 63 mm), so the drawn bills pass through one
// another. This row holds that no two stacks on the table do: where two stacks share height, their outlines are
// apart. The bar is the row's own: 0 mm in one another (to 0.001 mm).
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type Thing } from "../src/core/world";
import { footprintOf, kindOf, system } from "../src/scenes/table";

type Flat = readonly [number, number];
/** How far two convex outlines lie in one another: the least push that parts them; 0 when they are apart. */
const inOneAnother = (a: readonly Flat[], b: readonly Flat[]): number => {
  let least = Infinity;
  for (const poly of [a, b]) {
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i];
      const q = poly[(i + 1) % poly.length];
      const nx = -(q[1] - p[1]);
      const nz = q[0] - p[0];
      const len = Math.hypot(nx, nz);
      if (len === 0) continue;
      const along = (pts: readonly Flat[]) => pts.map((v) => (v[0] * nx + v[1] * nz) / len);
      const pa = along(a);
      const pb = along(b);
      const over = Math.min(Math.max(...pa), Math.max(...pb)) - Math.max(Math.min(...pa), Math.min(...pb));
      if (over <= 0) return 0;
      least = Math.min(least, over);
    }
  }
  return least;
};

describe("the stacks of a man's two piles do not lie in one another (B4425 (2))", () => {
  it("at the night's start no two stacks that share height have outlines in one another", () => {
    const world = emptyWorld(config, config.seed);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    system.init(world, ctx);
    const stacks = world.things.list.filter((t): t is Thing => Boolean(t) && t.kind === "stack" && t.where === "table" && t.heldBy === null);
    expect(stacks.length, "stacks on the table at the night's start").toBeGreaterThan(0);
    const tall = kindOf("stack").size[1];
    const through: string[] = [];
    const bySeat: Record<string, number> = {};
    let worst = 0;
    for (let i = 0; i < stacks.length; i++) {
      for (let j = i + 1; j < stacks.length; j++) {
        const a = stacks[i];
        const b = stacks[j];
        const shared = tall - Math.abs(a.p[1] - b.p[1]);
        if (shared <= 1e-6) continue;
        const deep = inOneAnother(footprintOf(a) as readonly Flat[], footprintOf(b) as readonly Flat[]);
        if (deep <= 1e-6) continue;
        worst = Math.max(worst, deep);
        const seat = String(a.owner ?? "none");
        bySeat[seat] = (bySeat[seat] ?? 0) + 1;
        through.push(`${a.id} (pile ${String(a.data.pile)}) and ${b.id} (pile ${String(b.data.pile)}): outlines ${(deep * 1000).toFixed(2)} mm in one another, ${(shared * 1000).toFixed(2)} mm of height shared`);
      }
    }
    console.log(`  STACKS IN ONE ANOTHER at the night's start: ${through.length} pairs of ${stacks.length} stacks; by seat ${JSON.stringify(bySeat)}; the deepest ${(worst * 1000).toFixed(2)} mm\n${through.map((l) => `  ${l}`).join("\n")}`);
    expect(through.length, `pairs of stacks that share height with outlines in one another (the deepest ${(worst * 1000).toFixed(2)} mm): ${through.slice(0, 4).join("; ")}`).toBe(0);
  });
});
