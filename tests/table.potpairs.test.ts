/**
 * SCRATCH, OF NO RECORD (the lead's B7763 3 (ii), Dec 13, 2026). Not a bar: it counts and prints.
 * The men push fifteen stacks as tests/table.potfree does (setUp and layHis are that file's, word for word).
 * Counted: the pairs of stacks at one level whose outlines cross (gap 0 or under), summed as each piece comes
 * to lie, and again after all lie. A stack of the player's laid in the ring is counted with the fifteen.
 */
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type World } from "../src/core/world";
import type { SeatName } from "../src/game/events";
import { SEAT_NAMES, footprintOf, gapBetween, groundAt, halfOf, pushToPot, qLying, stacksWorth, system, takeWhereItLies } from "../src/scenes/table";

const clock = clockNumbers();
const MEN = (SEAT_NAMES as readonly SeatName[]).filter((s) => s !== "You");
const setUp = (seed: number) => {
  const world: World = emptyWorld(config, seed);
  const ctx: Ctx = { config, random: createRandom(seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
    }
  };
  return { world, things: world.things, step, tick: () => tick };
};
const layHis = (n: ReturnType<typeof setUp>, x: number, z: number, yaw: number): Thing => {
  const his = n.things.list.filter((t) => t.kind === "stack" && t.owner === "You" && t.where === "table").sort((a, b) => b.p[1] - a.p[1] || (a.id < b.id ? -1 : 1))[0]!;
  his.q = qLying(yaw);
  his.p = [x, groundAt(x, z).y + halfOf(his), z];
  his.v = [0, 0, 0];
  his.w = [0, 0, 0];
  return his;
};
/** The level a stack lies at: 1 on the felt, one more for each stack's thickness under it. */
const levelOf = (t: Thing): number => Math.round((t.p[1] - halfOf(t) - groundAt(t.p[0], t.p[2]).y) / (2 * halfOf(t))) + 1;
const crosses = (a: Thing, b: Thing): boolean => levelOf(a) === levelOf(b) && gapBetween(footprintOf(a), footprintOf(b)) <= 0;
const pairsOf = (list: Thing[]): number => list.reduce((sum, a, i) => sum + list.slice(0, i).filter((b) => crosses(a, b)).length, 0);
const ROWS: { at: [number, number] | null; taken: boolean }[] = [
  { at: null, taken: false },
  { at: [0, 0.09], taken: false },
  { at: [0, 0.09], taken: true },
  { at: [0.11, 0.045], taken: false },
  { at: [0.11, 0.045], taken: true },
];

describe("SCRATCH, of no record: pairs crossing at one level in the pot's heap, the men's fifteen pushed on one tick", () => {
  for (const row of ROWS) {
    const where = row.at ? `his stack at (${row.at[0]}, ${row.at[1]})${row.taken ? ", taken where it lies" : ", his own"}` : "nothing in the ring";
    it(`counts them with ${where}`, () => {
      const n = setUp(7);
      n.step(5);
      const lying: Thing[] = [];
      if (row.at) {
        const his = layHis(n, row.at[0], row.at[1], 0);
        if (row.taken) expect(takeWhereItLies(n.things, "You", stacksWorth(his)), "his stack taken where it lies").toBe(stacksWorth(his));
        lying.push(his);
      }
      const sent: Thing[] = [];
      for (const man of MEN) sent.push(...pushToPot(n.things, man, 5, n.tick(), clock));
      expect(sent.length).toBe(15);
      let asTheyCome = 0;
      for (let i = 0; i < 600 && sent.some((t) => t.data.path === true); i++) {
        n.step();
        for (const t of sent) {
          if (t.data.path === true || lying.includes(t)) continue;
          asTheyCome += lying.filter((b) => crosses(t, b)).length;
          lying.push(t);
        }
      }
      expect(sent.some((t) => t.data.path === true), "a piece still on its way after 600 ticks").toBe(false);
      n.step(30);
      const levels = Math.max(...sent.map(levelOf));
      console.log(`[potpairs] ${where}: pairs crossing at one level as the fifteen come to lie ${asTheyCome}, after all lie ${pairsOf(lying)}; levels ${levels}, ${levels * 6} mm`);
    });
  }
});
