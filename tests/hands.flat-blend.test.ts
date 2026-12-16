// A flat thing on the felt is taken in two stages (kit/03-METHOD.md, Grabbing: "Flat things on the table use two
// stages"), and the grip is in within hands.checks.blendInSeconds of the grab all the same: both stages together, not
// each. Counted in ticks from the tick the hand has the thing to the last tick the grip is not wholly in, as
// tests/hands.grips.test.ts counts it for a thing that is not flat.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { handsBench } from "../src/hands/bench";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { moreOf } from "../src/hands/system";

const BLEND_TICKS = Math.round(
  config.hands.checks.blendInSeconds * config.clock.tickHz,
);

const take = (kind: string, hand: "left" | "right") => {
  const bench = handsBench({ seed: 11 });
  if (kind === "fan") bench.table.dealRow(bench.world);
  const id =
    kind === "fan"
      ? "fan.You"
      : bench.table.put(bench.world, kind, hand === "right" ? 0.2 : -0.2, 0.3)
          .id;
  const script: ScriptStep[] = [
    { do: "take", hand, thing: id },
    { do: "look", hand },
    { do: "wait", seconds: 0.5 },
  ];
  const source = scriptedHands(
    config,
    bench.table.port,
    createRandom(11),
    script,
  );
  bench.engine.setSource(source);
  const seen = {
    grabbedAt: -1,
    blendTicks: 0,
    stages: [] as number[],
    blends: [] as number[],
    held: 0,
  };
  let ticks = 0;
  while (!source.idle() && ticks < 3000) {
    const world = bench.tick();
    ticks++;
    const h = world.hands[hand];
    if (h.holds !== id) continue;
    seen.held++;
    if (seen.grabbedAt < 0) seen.grabbedAt = world.tick;
    if (h.gripBlend < 1) {
      seen.blendTicks = world.tick - seen.grabbedAt + 1;
      seen.blends.push(h.gripBlend);
      const stage = moreOf(world)[hand].stage;
      if (seen.stages[seen.stages.length - 1] !== stage)
        seen.stages.push(stage);
    }
  }
  return { seen, skipped: source.skipped };
};

describe("a flat thing's two stages, by scripted hands", () => {
  for (const kind of ["card", "ranking_card", "house_card", "fan"]) {
    for (const hand of ["right", "left"] as const) {
      it(`${kind}, ${hand} hand: both stages together are in within hands.checks.blendInSeconds`, () => {
        const { seen, skipped } = take(kind, hand);
        expect(skipped).toEqual([]);
        expect(seen.held).toBeGreaterThan(30);
        // it is still taken in two stages: the slide up off the felt (to half the blend), then the close
        expect(seen.stages.slice(0, 2)).toEqual([1, 2]);
        expect(seen.blends.some((b) => b > 0 && b <= 0.5)).toBe(true);
        expect(seen.blends.some((b) => b > 0.5)).toBe(true);
        // the blend only ever goes on
        for (let i = 1; i < seen.blends.length; i++)
          expect(seen.blends[i]!).toBeGreaterThan(seen.blends[i - 1]!);
        // and the grip is in within blendInSeconds of the grab
        expect(seen.blendTicks).toBeLessThanOrEqual(BLEND_TICKS);
      });
    }
  }
});
