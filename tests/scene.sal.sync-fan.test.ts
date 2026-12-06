// Point 3(g) (M194): proves `syncSalFan` in `src/scenes/table/index.ts` leaves hands dealt, bets,
// and pots identical over the scripted nights with and without it.
import { describe, expect, it } from "vitest";
import { gamePresets } from "../src/capture/presets";
type GamePresetName = keyof typeof gamePresets;
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { syncSalFanForTest } from "../src/scenes/table";

interface NightSummary {
  handsDealt: number;
  pots: Array<[number, number]>;
  bets: Array<[number, number, number]>;
  moves: string[];
  finalSeats: Record<string, { dollars: number; cards: string[] }>;
}

const runPreset = (preset: GamePresetName, seed: number, ticks: number, withSyncSalFan: boolean): NightSummary => {
  syncSalFanForTest.enabled = withSyncSalFan;
  try {
    const night = startNight({ preset, seed });
    const pots: Array<[number, number]> = [];
    const bets: Array<[number, number, number]> = [];
    const moves: string[] = [];
    let lastPot = -1;
    let lastBet = "";
    let lastMove = "";
    let maxHand = 0;
    for (let i = 0; i < ticks; i++) {
      night.engine.step(1);
      const v = night.engine.world.game.view;
      if (!v) continue;
      if (v.handNumber > maxHand) maxHand = v.handNumber;
      if (v.potDollars !== lastPot) {
        lastPot = v.potDollars;
        pots.push([v.tick, v.potDollars]);
      }
      const betKey = `${v.betStacks}:${v.toCallDollars}`;
      if (betKey !== lastBet) {
        lastBet = betKey;
        bets.push([v.tick, v.betStacks, v.toCallDollars]);
      }
      if (v.lastMove) {
        const mKey = `${v.lastMove.tick}:${v.lastMove.seat}:${v.lastMove.move}:${v.lastMove.stacks}`;
        if (mKey !== lastMove) {
          lastMove = mKey;
          moves.push(mKey);
        }
      }
    }
    const finalSeats: NightSummary["finalSeats"] = {};
    const fv = night.engine.world.game.view;
    if (fv) {
      for (const [name, seat] of Object.entries(fv.seats)) {
        finalSeats[name] = {
          dollars: seat.dollars,
          cards: seat.cards.map((c) => `${c.rank}${c.suit}`),
        };
      }
    }
    return { handsDealt: maxHand, pots, bets, moves, finalSeats };
  } finally {
    syncSalFanForTest.enabled = true;
  }
};

describe("syncSalFan gameplay parity (M194 3g)", () => {
  const cases: Array<{ preset: GamePresetName; ticks: number }> = [
    { preset: "hand.whole", ticks: Math.round(gamePresets["hand.whole"].seconds * config.clock.tickHz) },
    { preset: "night.first", ticks: 9000 },
  ];

  for (const { preset, ticks } of cases) {
    it(
      `leaves hands dealt, bets, and pots identical over scripted night "${preset}" (${ticks} ticks) with and without syncSalFan`,
      () => {
        const withFan = runPreset(preset, config.seed, ticks, true);
        const withoutFan = runPreset(preset, config.seed, ticks, false);
        expect(withFan.handsDealt).toBeGreaterThan(0);
        expect(withFan).toEqual(withoutFan);
        console.log(
          `MEASURED ${preset} (seed ${config.seed}, ${ticks} ticks): handsDealt=${withFan.handsDealt}, potChanges=${withFan.pots.length}, betChanges=${withFan.bets.length}, moves=${withFan.moves.length} — identical with and without syncSalFan`,
        );
      },
      30_000,
    );
  }
});
