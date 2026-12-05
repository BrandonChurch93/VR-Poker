// The seated frame's draws on the rough tier (the lead's ruling B967 (5)(i), Dec 5, 2026): on hand.before-draw,
// frame 33, the table draws 6 times or fewer into the lamp's shadow picture (8 before B1045 (1) took the peanut
// bowls and the cigar box at rest out of it) and the whole frame is 100 draws or fewer. MEASURED on the join
// 4a1e7ed3 before the change: 19 and 106 (the budget is 100).
//
// The counts are the renderer's own (vrPoker.stats().calls for one drawing), as
// pipeline/look/bench/table_pack/far_count.mjs takes them: the frame is the drawing with every shape of the game
// shown, less the drawing with none shown; the table's lamp's pass is the drawing with only the table's shapes,
// less the same with none of them casting.
//
// Opens the page (headless Chromium): the file belongs in the `browser` list of vite.config.ts.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
// @ts-expect-error plain JavaScript helper command
import { openPage } from "../tools/lib/page.mjs";

interface Counted {
  frame: number;
  tableLamp: number;
  tableMain: number;
  caster: boolean;
}
const TAKE = "hand.before-draw";
const FRAME = 33;

const counted = async (query: Record<string, string> = {}): Promise<Counted> => {
  const { page, close } = await openPage({ width: 320, height: 180, tier: "rough", seed: config.seed, query: { preset: TAKE, ...query } });
  try {
    return (await page.evaluate(
      async ({ seed, take, frame }: { seed: number; take: string; frame: number }) => {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const game = (window as any).vrPoker;
        const made = await game.makeTake({ preset: take, seed });
        await game.loadTake(made.text);
        game.still("room.v1", frame);
        let scene = (window as any).vrPokerWorld.lights.group;
        while (scene.parent) scene = scene.parent;
        const all = scene.getObjectByName("the game");
        const shapes: { o: any; mask: number; table: boolean; casts: boolean }[] = [];
        const walk = (o: any, table: boolean, seen: boolean): void => {
          const here = seen && o.visible;
          // The caster hangs beside the table's group and is the table's.
          if (here && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) shapes.push({ o, mask: o.layers.mask, table: table || o.name === "table.caster", casts: !!o.castShadow });
          for (const c of o.children) walk(c, table, here);
        };
        for (const c of all.children) walk(c, c.name === "table", all.visible);
        const draws = (keep: (s: { table: boolean }) => boolean): number => {
          for (const s of shapes) s.o.layers.mask = keep(s) ? s.mask : 0;
          game.still("room.v1", frame);
          return game.stats().calls;
        };
        draws(() => true);
        const whole = draws(() => true);
        const empty = draws(() => false);
        const tableOnly = draws((s) => s.table);
        for (const s of shapes) if (s.table) s.o.castShadow = false;
        const tableNoShadow = draws((s) => s.table);
        for (const s of shapes) {
          s.o.castShadow = s.casts;
          s.o.layers.mask = s.mask;
        }
        return { frame: whole - empty, tableLamp: tableOnly - tableNoShadow, tableMain: tableNoShadow - empty, caster: !!scene.getObjectByName("table.caster") };
        /* eslint-enable @typescript-eslint/no-explicit-any */
      },
      { seed: config.seed, take: TAKE, frame: FRAME },
    )) as Counted;
  } finally {
    await close();
  }
};

describe("the seated frame on the rough tier: the table's lamp's pass and the frame's draws (B967)", () => {
  it("as it stands: the table's lamp's pass is 6 draws or fewer and the frame 100 or fewer", async () => {
    const r = await counted();
    console.log(`MEASURED rough, ${TAKE} frame ${FRAME}, room.v1, 320 by 180: the frame ${r.frame} draws; the table ${r.tableMain} in the main pass and ${r.tableLamp} in the lamp's pass`);
    expect(r.caster).toBe(true);
    expect(r.tableLamp).toBeLessThanOrEqual(6);
    expect(r.frame).toBeLessThanOrEqual(100);
  }, 180000);

  it("with both asked off the lamp's pass is over 8 and the frame over 100: what the change takes away", async () => {
    const r = await counted({ tableOneCaster: "0", tableRestNoShadow: "none" });
    console.log(`MEASURED rough, both asked off: the frame ${r.frame} draws; the table ${r.tableMain} in the main pass and ${r.tableLamp} in the lamp's pass`);
    expect(r.caster).toBe(false);
    expect(r.tableLamp).toBeGreaterThan(8);
    expect(r.frame).toBeGreaterThan(100);
  }, 180000);
});
