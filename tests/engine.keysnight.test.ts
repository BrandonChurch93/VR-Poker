// The real move reader in a night played by name (src/core/systems.ts, the lead's decision B41): it stands
// before the made-up player in the slot "moves" and must add no move of its own to his. The two nights in
// which it did, MEASURED Dec 2, 2026 before the reader's keys were mended (src/hands/moves.ts): seed 3, the
// stake of the keys named at tick 93060 was told again at 93175; seed 5, the keys won at tick 50722 were
// told as a stake again at 51247. Each night is stepped past that tick here and compared with the night on
// paper as far as it has come.
//
// THE ROOM'S STREET (src/scenes/room/street.ts; the lead's B2382 (2), Dec 7, 2026): the engine's night has the
// room's sirens, so "the night on paper" here is the paper with the same sirens (`paperNight`,
// src/capture/testing/papernight.ts). MEASURED Dec 7 on c4161835 against the plain paper, which has no siren:
// seed 5 parted at index 446 of 756 (the engine says D1.164 at tick 32,020, the paper E4.04 at 31,919) and seed 3
// at index 319 of 1,342 (D1.164 at 22,361 against E4.04 at 22,333); with the street off both were the plain paper.
import { describe, expect, it } from "vitest";
import { makeSystems } from "../src/core/systems";
import { startNight } from "../src/capture/worldtake";
import { paperNight } from "../src/capture/testing/papernight";

describe("the real reader beside the made-up player by name", () => {
  it("a night by name has the real reader and then the made-up player in the slot; a night by hands the reader alone", () => {
    const names = (set: ReturnType<typeof makeSystems>) => set.systems.filter((sy) => sy.slot === "moves").map((sy) => sy.name);
    expect(names(makeSystems())).toEqual(["moves", "moves.madeUpPlayer"]);
    expect(names(makeSystems({ playerByHands: true }))).toEqual(["moves"]);
    expect(makeSystems().standIns).toEqual(["moves"]);
  });

  for (const [seed, toTick] of [[5, 51400], [3, 93300]] as const) {
    it(`seed ${seed} to tick ${toTick}: the keys are not staked twice and the night is the night on paper so far`, () => {
      const { engine, set } = startNight({ preset: "night.first", seed, autoplay: true });
      engine.step(toTick);
      const events = set.game.night()!.events;
      // The made-up player is refused now and then on paper too (a knock facing a bet); never the keys.
      expect(events.filter((e) => e.kind === "move_refused" && e.tried === "stake_keys")).toEqual([]);
      expect(events.some((e) => e.kind === "keys_staked")).toBe(true);
      const paper = paperNight(seed).result.events.filter((e) => e.kind !== "reader_cards").map((e) => { const { readerWhy: _why, ...rest } = e as typeof e & { readerWhy?: unknown }; return rest; });
      expect(events.length).toBeGreaterThan(700);
      expect(JSON.stringify(events)).toBe(JSON.stringify(paper.slice(0, events.length)));
    }, 120_000);
  }
});
