// The real move reader in a night played by name (src/core/systems.ts, the lead's decision B41): it stands
// before the made-up player in the slot "moves" and must add no move of its own to his. The two nights in
// which it did, MEASURED Dec 2, 2026 before the reader's keys were mended (src/hands/moves.ts): seed 3, the
// stake of the keys named at tick 93060 was told again at 93175; seed 5, the keys won at tick 50722 were
// told as a stake again at 51247. Each night is stepped past that tick here and compared with the night on
// paper as far as it has come.
//
// THE ROOM'S STREET (src/scenes/room/street.ts; the lead's ruling of Dec 2, 2026, 6:35 PM MT). The rule held
// here is the reader's alone and the street has no part in it, so the two nights above are played with the
// street off (`streetOff`), at the ticks they were measured at. The same rule is held with the street on
// beside them: the same two seeds with the room's sirens, against the night on paper with the same sirens
// (`paperNight`, src/capture/testing/papernight.ts). With the street on, seed 3 stakes the keys at tick 93432
// (93123 with it off) and seed 5 wins them at 50335 (50721), MEASURED Dec 2, 2026, 7:17 PM MT.
import { describe, expect, it } from "vitest";
import { makeSystems } from "../src/core/systems";
import { startNight } from "../src/capture/worldtake";
import { paperNight } from "../src/capture/testing/papernight";
import { streetOff } from "../src/scenes/room";
import { sirensOf } from "../src/talk";

describe("the real reader beside the made-up player by name", () => {
  it("a night by name has the real reader and then the made-up player in the slot; a night by hands the reader alone", () => {
    const names = (set: ReturnType<typeof makeSystems>) => set.systems.filter((sy) => sy.slot === "moves").map((sy) => sy.name);
    expect(names(makeSystems())).toEqual(["moves", "moves.madeUpPlayer"]);
    expect(names(makeSystems({ playerByHands: true }))).toEqual(["moves"]);
    expect(makeSystems().standIns).toEqual(["moves"]);
  });

  for (const [seed, toTick, street] of [[5, 51400, false], [3, 93300, false], [5, 51400, true], [3, 93700, true]] as const) {
    it(`seed ${seed} to tick ${toTick}, the street ${street ? "on" : "off"}: the keys are not staked twice and the night is the night on paper so far`, () => {
      const { engine, set } = startNight({ preset: "night.first", seed, autoplay: true });
      if (!street) streetOff(engine.world);
      engine.step(toTick);
      const events = set.game.night()!.events;
      // The made-up player is refused now and then on paper too (a knock facing a bet); never the keys.
      expect(events.filter((e) => e.kind === "move_refused" && e.tried === "stake_keys")).toEqual([]);
      expect(events.some((e) => e.kind === "keys_staked")).toBe(true);
      const onPaper = paperNight(seed, { street });
      const paper = onPaper.result.events.filter((e) => e.kind !== "reader_cards").map((e) => { const { readerWhy: _why, ...rest } = e as typeof e & { readerWhy?: unknown }; return rest; });
      expect(events.length).toBeGreaterThan(700);
      expect(JSON.stringify(events)).toBe(JSON.stringify(paper.slice(0, events.length)));
      // The street is in the night it is said to be in: the room's sirens have started by this tick, or none has.
      const started = sirensOf(engine.world).map((s) => s.startTick);
      expect(started, `seed ${seed}: the engine's sirens by tick ${toTick} are the paper's`).toEqual(onPaper.sirens.map((s) => s.startTick).filter((t) => t <= toTick));
      expect(started.length > 0, `seed ${seed}: a siren has started`).toBe(street);
    }, 120_000);
  }
});
