// B797 (3) / B718 (b): Sal laughs aloud after "push the pot" when he wins a pot.
// Bars over ten seeds (1..10):
//  - Sal laughs aloud in at least 8 nights of 10 and no more than 4 times a night.
//  - No laugh row plays twice inside the lockout (config.talk.betweenCausesSeconds).
//  - With the pool dry (no shipped laugh audio), there is no laugh (no face laughing without its sound).
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { gameSystem } from "../src/game/system";
import { menSystems } from "../src/scenes/sal/puppet/night";
import { laughRowsFor } from "../src/scenes/sal/puppet/system";
import { lineSecondsFrom, readManifest } from "../src/sound/manifest";
import { readTheList } from "../src/sound/testing/listread";
import { talkJoin } from "../src/talk/system";

const { manifest } = readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8")));
const manifestSeconds = lineSecondsFrom(manifest);

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

interface NightLaughReport {
  seed: number;
  salLaughRows: Array<{ lineId: string; startTick: number }>;
  salSilentLaughStarts: number;
  repeatInsideLockout: Array<{ lineId: string; gapTicks: number; lockoutTicks: number }>;
}

const SAL_LAUGH_POOL_IDS = new Set([
  "F1.01", "F1.02", "F1.03", "F1.04", "F1.05",
  "D1.r01", "D1.r03", "B2.r01", "D2.r02", "G5.r01",
]);

function runNight(seed: number, lineSeconds: (id: string) => number | undefined): NightLaughReport {
  const talk = talkJoin({ lineSeconds });
  const game = gameSystem({ hook: talk.hook });
  const cheapMen = menSystems({ places: false });
  let menIdx = 0;
  const systems = makeSystems().systems
    .filter((s) => s.slot === "moves" || s.slot === "game" || s.slot === "talk" || s.slot === "men")
    .map((s) =>
      s.name === "game" ? game : s.slot === "talk" ? talk.system : s.slot === "men" ? cheapMen[menIdx++]! : s,
    );
  const engine = createEngine({
    seed,
    mode: "capture",
    preset: "night.first",
    config,
    systems,
    autoplay: true,
  });
  const world = engine.world;
  const shippedSet = new Set(laughRowsFor(world, "Sal").shipped);
  const seenSpoken = new Set<string>();
  const salLaughRows: Array<{ lineId: string; startTick: number }> = [];
  let salSilentLaughStarts = 0;
  let lastActionSince = -1;

  // Step 6 ticks (0.1 s) at a time until the night finishes; every shipped laugh is >= 0.74 s.
  for (let i = 0; i < 40000; i++) {
    engine.step(6);
    if (world.men.Sal.action === "laugh" && world.men.Sal.actionSince !== lastActionSince) {
      lastActionSince = world.men.Sal.actionSince;
      const salLines = [...world.talk.speaking, ...world.talk.coming].filter((l) => l.speaker === "Sal");
      const hasAnySalLine = salLines.length > 0;
      const hasUnshippedPoolRow = salLines.some((l) => SAL_LAUGH_POOL_IDS.has(l.lineId) && lineSeconds(l.lineId) === undefined);
      if (!hasAnySalLine || hasUnshippedPoolRow) salSilentLaughStarts++;
    }
    for (const l of world.talk.speaking) {
      if (l.speaker === "Sal" && shippedSet.has(l.lineId)) {
        const key = `${l.startTick}:${l.lineId}`;
        if (!seenSpoken.has(key)) {
          seenSpoken.add(key);
          salLaughRows.push({ lineId: l.lineId, startTick: l.startTick });
        }
      }
    }
    if (world.game.over) break;
  }

  const lockoutTicks = Math.round(config.talk.betweenCausesSeconds * config.clock.tickHz);
  const lastByRow = new Map<string, number>();
  const repeatInsideLockout: NightLaughReport["repeatInsideLockout"] = [];
  for (const row of salLaughRows) {
    const prev = lastByRow.get(row.lineId);
    if (prev !== undefined && row.startTick - prev < lockoutTicks) {
      repeatInsideLockout.push({ lineId: row.lineId, gapTicks: row.startTick - prev, lockoutTicks });
    }
    lastByRow.set(row.lineId, row.startTick);
  }

  return { seed, salLaughRows, salSilentLaughStarts, repeatInsideLockout };
}

describe("B797 (3) / B718 (b): Sal laughs after push the pot over 10 seeds (list read)", () => {
  beforeAll(async () => {
    await readTheList();
  });

  it("Sal laughs aloud in >= 8 of 10 nights, <= 4 times per night, with no row repeated inside lockout", () => {
    const reports = SEEDS.map((seed) => runNight(seed, manifestSeconds));
    const nightsWithLaugh = reports.filter((r) => r.salLaughRows.length > 0).length;
    const summary = reports.map((r) => `s${r.seed}:${r.salLaughRows.length}`).join(" ");

    expect(nightsWithLaugh, `Sal laughed in ${nightsWithLaugh}/10 nights (${summary})`).toBeGreaterThanOrEqual(8);
    for (const r of reports) {
      expect(r.salLaughRows.length, `seed ${r.seed} had ${r.salLaughRows.length} Sal laughs (> 4)`).toBeLessThanOrEqual(4);
      expect(r.repeatInsideLockout, `seed ${r.seed} repeated a laugh row inside lockout`).toEqual([]);
      expect(r.salSilentLaughStarts, `seed ${r.seed} started a laugh with no sound`).toBe(0);
    }
  });

  it("with the laugh pool dry, Sal never laughs (no silent laughing face)", () => {
    const dryPoolSeconds = (id: string) => (SAL_LAUGH_POOL_IDS.has(id) ? undefined : manifestSeconds(id));
    const dry = runNight(1, dryPoolSeconds);
    expect(dry.salLaughRows).toEqual([]);
    expect(dry.salSilentLaughStarts).toBe(0);
  });
});
