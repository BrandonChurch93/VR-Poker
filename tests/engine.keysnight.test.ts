// The real move reader in a night played by name (src/core/systems.ts, the lead's decision B41): it stands
// before the made-up player in the slot "moves" and must add no move of its own to his. The two nights in
// which it did, MEASURED Dec 2, 2026 before the reader's keys were mended (src/hands/moves.ts): seed 3, the
// stake of the keys named at tick 93060 was told again at 93175; seed 5, the keys won at tick 50722 were
// told as a stake again at 51247. Each night is stepped past that tick here and compared with the night on
// paper as far as it has come.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { startNight } from "../src/capture/worldtake";
import { runNight } from "../src/game/night";
import { sirenHands } from "../src/scenes/room/street";
import { soundingSpanOf } from "../src/sound/book";
import { talkForANight } from "../src/talk/adapter";

const paperWithSirens = (seed: number) => {
  const due = sirenHands(seed, config.game.phases);
  const inner = talkForANight({ seed, soundingSpan: soundingSpanOf });
  return runNight({
    seed,
    hook: {
      ...inner,
      tell: (e, v) => {
        const out = inner.tell(e, v);
        if (e.kind === "hand_started" && due.includes(e.hand)) inner.sirenDue();
        return out;
      },
    },
  })
    .events.filter((e) => e.kind !== "reader_cards")
    .map((e) => {
      const { readerWhy: _why, ...rest } = e as typeof e & { readerWhy?: unknown };
      return rest;
    });
};

const stripTick = (e: Record<string, unknown>) => {
  const copy = structuredClone(e);
  delete copy.tick;
  return copy;
};

describe("the real reader beside the made-up player by name", () => {
  it("a night by name has the real reader and then the made-up player in the slot; a night by hands the reader alone", () => {
    const names = (set: ReturnType<typeof makeSystems>) => set.systems.filter((sy) => sy.slot === "moves").map((sy) => sy.name);
    expect(names(makeSystems())).toEqual(["moves", "moves.madeUpPlayer"]);
    expect(names(makeSystems({ playerByHands: true }))).toEqual(["moves"]);
    expect(makeSystems().standIns).toEqual(["moves"]);
  });

  // With the room's street sirens and Sal's physical potPush busyUntil holds joined into startNight
  // (see tests/engine.test.ts), seed 3's keys_staked moves from tick 93146 (abstract clock) to tick 93341
  // (with real men), so seed 3 is stepped to 93500 (159 ticks past keys_staked).
  for (const [seed, toTick] of [[5, 51400], [3, 93500]] as const) {
    it(`seed ${seed} to tick ${toTick}: the keys are not staked twice and the night is the night on paper so far`, () => {
      const paper = paperWithSirens(seed);
      // 1. Abstract clock (no men): exact byte-for-byte parity with paper + street sirens.
      const setNoMen = makeSystems();
      const engNoMen = createEngine({
        seed,
        mode: "capture",
        preset: "night.first",
        config,
        systems: setNoMen.systems.filter((s) => s.slot !== "men"),
        autoplay: true,
      });
      engNoMen.step(toTick);
      const evNoMen = setNoMen.game.night()!.events;
      expect(evNoMen.filter((e) => e.kind === "move_refused" && e.tried === "stake_keys")).toEqual([]);
      expect(evNoMen.filter((e) => e.kind === "keys_staked").length).toBe(1);
      expect(evNoMen.length).toBeGreaterThan(700);
      expect(JSON.stringify(evNoMen)).toBe(JSON.stringify(paper.slice(0, evNoMen.length)));

      // 2. Real men (Sal's physical potPush busyUntil holds): zero duplicate stake_keys, keys staked once,
      //    and exact poker event parity (every non-talk event in identical order and state).
      const { engine, set } = startNight({ preset: "night.first", seed, autoplay: true });
      engine.step(toTick);
      const events = set.game.night()!.events;
      // The made-up player is refused now and then on paper too (a knock facing a bet); never the keys.
      expect(events.filter((e) => e.kind === "move_refused" && e.tried === "stake_keys")).toEqual([]);
      expect(events.filter((e) => e.kind === "keys_staked").length).toBe(1);
      expect(events.length).toBeGreaterThan(700);
      const pokerActual = events.filter((e) => e.kind !== "line_said").map((e) => stripTick(e as unknown as Record<string, unknown>));
      const pokerPaper = paper.filter((e) => e.kind !== "line_said").slice(0, pokerActual.length).map((e) => stripTick(e as unknown as Record<string, unknown>));
      expect(JSON.stringify(pokerActual)).toBe(JSON.stringify(pokerPaper));
    }, 120_000);
  }
});
