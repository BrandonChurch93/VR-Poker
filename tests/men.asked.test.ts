// The two fields the face player asked of the men's slices (src/faces/CONTRACT.md, section 10, point 6;
// kit/REQUESTS.md, row 3): `startledAt`, the tick a thing hit him, and `lastLineId`, the line he said
// last. Both are optional in the type and null until they happen. No test here waits on wall time.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type ThingHappening } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { menSystems, playMenNight } from "../src/scenes/sal/puppet/night";

const MEN: ManName[] = ["Sal", "Vince", "Donnie"];

describe("the men's slices: startledAt and lastLineId", () => {
  it("startledAt is null until a thing hits him, then it is the tick of the hit, his alone", () => {
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers(config) };
    const world = emptyWorld(config, config.seed);
    const systems = menSystems();
    for (const s of systems) s.init(world, ctx);
    const hits: Record<number, ThingHappening[]> = {
      // A landing on him and a hit on the felt are not a hit on him.
      3: [{ what: "landed", id: "chip:1", at: [0, 1, 0], speed: 2, on: "Sal" }, { what: "hit", id: "chip:2", at: [0, 0.8, 0], speed: 2, on: "felt" }],
      7: [{ what: "hit", id: "chip:3", at: [0, 1, 0], speed: 2, on: "Vince" }],
      12: [{ what: "hit", id: "chip:4", at: [0, 1, 0], speed: 2, on: "Vince" }, { what: "hit", id: "chip:5", at: [0, 1, 0], speed: 2, on: "Donnie" }],
    };
    const seen: string[] = [];
    for (let tick = 0; tick < 20; tick++) {
      world.things.happened = hits[tick] ?? [];
      for (const s of systems) s.step(world, stillInputs(tick, config), tick, ctx);
      world.tick = tick + 1;
      if (tick === 6 || tick === 7 || tick === 19) seen.push(`${tick}: ${MEN.map((m) => `${m} ${world.men[m].startledAt === null ? "none" : world.men[m].startledAt}`).join(", ")}`);
    }
    expect(seen).toEqual(["6: Sal none, Vince none, Donnie none", "7: Sal none, Vince 7, Donnie none", "19: Sal none, Vince 12, Donnie 12"]);
    expect(world.men.Sal.startledAt).toBe(null);
  });

  it("lastLineId is null until he speaks, is the line he is saying while he says it, and stays when it ends", () => {
    const last: Record<string, string | undefined> = {};
    const counts = { ticks: 0, saying: 0, keptAfter: 0, wrong: 0, early: 0 };
    playMenNight({
      seed: config.seed,
      places: false,
      maxTicks: 40000,
      each: (world) => {
        counts.ticks++;
        for (const m of MEN) {
          const s = world.men[m];
          if (s.lineId !== null) {
            counts.saying++;
            if (s.lastLineId !== s.lineId) counts.wrong++;
            last[m] = s.lineId;
          } else if (last[m] === undefined) {
            if (s.lastLineId !== null) counts.early++;
          } else {
            counts.keptAfter++;
            if (s.lastLineId !== last[m]) counts.wrong++;
          }
        }
      },
    });
    expect(counts.ticks).toBe(40000);
    expect(counts.wrong).toBe(0);
    expect(counts.early).toBe(0);
    // All three men spoke, and each was read between lines too.
    expect(MEN.filter((m) => last[m] !== undefined)).toEqual(MEN);
    expect(counts.saying).toBeGreaterThan(1000);
    expect(counts.keptAfter).toBeGreaterThan(1000);
    console.log(`MEASURED ${JSON.stringify(counts)} last ${JSON.stringify(last)}`);
  });
});
