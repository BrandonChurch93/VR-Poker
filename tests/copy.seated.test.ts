// The words of the note under the picture are the same, letter for letter, after their move from
// src/capture/pagewords.ts to src/copy.ts (kit/05-ARCHITECTURE.md: every word the page shows lives in
// src/copy.ts; the lead, Dec 2, 2026, 6:59 AM MT). The strings below were written out by the tree before
// the move (agent/core 8435ded): the fixed sentences, and the line that says where the game stands at six
// ticks of the whole hand of the gate (hand.whole, the config's seed; cards 1 and 4 marked at tick 4200).
import { describe, expect, it } from "vitest";
import { tableLine } from "../src/capture/pagewords";
import { startNight } from "../src/capture/worldtake";
import { copy } from "../src/copy";
import { config } from "../src/core/config";

const BEFORE = {
  gameNote: "VR Poker: Phase 2. The whole game on plain stand-in shapes.",
  keys: "Mouse hands: move the mouse to aim a hand, press on a thing to take it, let go to put it down; the keys are under How to play. For now, beside the hands: A ante or call, B bet or raise, 1 to 5 mark cards, D draw, S show, Y stake the keys.",
  noSession: "The headset session did not start; the game plays on the page.",
  autopilot: "A made-up player is playing.",
  stub: "mode=film is not built yet (it comes in a later phase). Showing the game instead.",
  over: "The night is over.",
  lines: {
    1: "Hand 1, ante | pot $0 | you $200 | Donnie: ante",
    600: "Hand 1, ante | pot $0 | you $200 | Donnie: ante | Donnie: Yeah, the last guy touched the pot.",
    // Tick 2400 changed with rulings B112, B133, B162 and B163 (Dec 2, 2026): the cards get their names at
    // `deal_done`, Sal deals them from there, the twenty cards' time is waited after the names and not before
    // them, and the line names no card until the player's fifth card lies still.
    // Before: "Hand 1, deal | pot $40 | you $190 | Sal: finish deal". The other five lines are as they were.
    2400: "Hand 1, deal | pot $40 | you $190 | Sal: open round",
    4200: "Hand 1, draw | pot $40 | you $190 | [7h] 4h 2s [3h] 5h | You: draw",
    6000: "Hand 1, showdown | pot $80 | you $190 | 7h 4h 10d 3h 5h | Donnie: show | Sal: Show 'em.",
    9000: "Hand 2, before draw | pot $60 | you $170 | 4h Jh 10d 2c 7h | Sal: turn | Vince: Not this one.",
  } as Record<number, string>,
};

describe("the note's words after their move to src/copy.ts", () => {
  it("the fixed sentences are the same letter for letter", () => {
    const s = copy.seated;
    expect({ gameNote: s.gameNote, keys: s.keys, noSession: s.noSession, autopilot: s.autopilot, stub: s.stub("film"), over: s.over }).toEqual({
      gameNote: BEFORE.gameNote,
      keys: BEFORE.keys,
      noSession: BEFORE.noSession,
      autopilot: BEFORE.autopilot,
      stub: BEFORE.stub,
      over: BEFORE.over,
    });
  });

  it("the line that says where the game stands is the same at six ticks of hand.whole", () => {
    const night = startNight({ preset: "hand.whole", seed: config.seed });
    const got: Record<number, string> = {};
    for (let t = 1; t <= 9000; t++) {
      night.engine.step(1);
      if (t in BEFORE.lines) got[t] = tableLine(night.engine.world, config.game.stackValue, t === 4200 ? [0, 3] : []);
    }
    expect(got).toEqual(BEFORE.lines);
  }, 120000);

  it("the line names the player's cards only from the tick his fifth card has come to rest (B163)", () => {
    for (const seed of [config.seed, 2, 27]) {
      const night = startNight({ preset: seed === 27 ? "review.hand" : "hand.whole", seed });
      const world = night.engine.world;
      let named = -1; // the first tick the game's view holds his five cards
      let rest = -1; // the first tick after it with all five lying still in his row
      let opened = -1;
      const names = (line: string) => / (\[?(10|[2-9JQKA])[cdhs]\]? ?){5}/.test(line);
      for (let t = 1; t <= 9000 && opened < 0; t++) {
        night.engine.step(1);
        const mine = world.things.list.filter((x) => x.kind === "card" && x.data.spot === "row" && x.data.seat === "You");
        if (named < 0 && world.game.view?.seats.You.cards.length === 5) named = t;
        if (named < 0) continue;
        if (rest < 0 && mine.length === 5 && mine.every((x) => x.data.path !== true)) rest = t;
        const line = tableLine(world, config.game.stackValue);
        if (rest < 0) {
          expect(line, `seed ${seed}, tick ${t}`).toContain(", deal | ");
          expect(names(line), `seed ${seed}, tick ${t}: ${line}`).toBe(false);
        } else {
          expect(line, `seed ${seed}, tick ${t}`).toContain(", before draw | ");
          expect(names(line), `seed ${seed}, tick ${t}: ${line}`).toBe(true);
        }
        if (world.game.happenings.some((e) => e.kind === "betting_round_started")) opened = t;
      }
      expect(named, `seed ${seed}`).toBeGreaterThan(0);
      // The cards are named by the game well before they lie still, and they lie still before the round opens.
      expect(rest - named, `seed ${seed}`).toBeGreaterThan(60);
      expect(opened, `seed ${seed}`).toBeGreaterThan(rest);
      console.log(`The note, MEASURED (seed ${seed}): the game names his cards at step ${named}, his fifth card lies still at step ${rest}, the round opens at step ${opened}; the line reads as the deal for ${rest - named} steps.`);
    }
  }, 120000);
});
