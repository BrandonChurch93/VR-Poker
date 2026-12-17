// THE MONEY ON THE FELT AT THE START IS THE NIGHT'S OWN (the lead's B9736, Dec 16, 2026, 10:21 PM MT: "pass the
// engine's configured starting rolls/stacks from ctx into setTable for real nights, retaining the module config
// for setPictureT/default callers ... prove default and custom physical values match logical seats. No mocks or
// replacements for the real setup").
//
// THE FIXTURE: the real setup and nothing in its place. `makeSystems()` and `createEngine` with preset
// night.first, the game's autoplay and a `config` whose `game` start numbers are the shipped ones or changed
// ones. No module is mocked; no thing is made or moved by the test.
//
// WHAT IS HELD, for the shipped numbers and for each changed set
//   1. AT THE START (tick 0, after the engine's init): each seat's stacks and rolls on the felt are worth what the
//      game counts for that seat; the player has exactly the rolls and the loose stacks the night's config names.
//      A man: the player's split when it is worth his own money, else 15 stacks and the one roll (setup.ts).
//   2. ON EVERY TICK from there to the first quiet tick of the first hand's draw: each seat's money on the felt
//      and the pot's are the game's, with no tick off (ante, a roll broken for it, and the first bets included).
//   3. EVERY ROLL LIES IN A PLACE: inside the felt and clear of every other thing on the table that is not money
//      of its own seat.
//   4. A CALLER THAT NAMES NO NUMBERS (setTable(things), as setPictureT, warm.ts and the tools call it) has the
//      shipped 15 stacks and 1 roll for every seat, whatever a night was configured with.
//
// RED BEFORE THE FIX (MEASURED on 88d5283055): the felt held 15 stacks and 1 roll for every seat whatever the
// night's config said; with 0 rolls and 20 stacks the player's split was wrong at tick 0, and with 1 roll and 0 or
// 30 stacks the felt's worth (20) was not the game's (5, 35).
//
// NOT HELD, and why: more than ONE roll in front of a seat. The rolls are laid in a row 70 mm apart from T's one
// roll place (money.ts, makeMoney), and the felt has no measured place for a second: MEASURED with the fix, the
// player's second roll touches the house card and from the ninth they lie off the table's top. The books of such
// a night are right (MEASURED 2, 3 and 20 rolls: no tick off in 9000); its rolls' places are not. A rich player is
// configured here as loose stacks (1 roll and 30 stacks). A headset: nothing here is about one.
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Thing, World } from "../src/core/world";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";
import { SEAT_NAMES, TABLE } from "../src/scenes/table/layout";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { setTable } from "../src/scenes/table/setup";

vi.setConfig({ testTimeout: 300_000 });

type View = { seats: Record<string, { stacks: number; dollars: number }>; potStacks: number; stage: string };
const viewOf = (w: World): View => w.game.view as unknown as View;
const split = (w: World, seat: (typeof SEAT_NAMES)[number]): [stacks: number, rolls: number] => {
  const mine = moneyOf(w.things, seat);
  return [mine.filter((t) => t.kind === "stack").length, mine.filter((t) => t.kind === "roll").length];
};

const night = (startRolls: number, startStacks: number) => {
  const g = config.game;
  const made = { ...config, game: { ...g, startRolls, startStacks, startMoney: startRolls * g.rollValue + startStacks * g.stackValue } };
  const set = makeSystems();
  const engine = createEngine({ seed: 1987, mode: "capture", preset: "night.first", config: made, systems: set.systems, autoplay: true });
  return { engine, w: engine.world };
};

const PER_ROLL = config.game.rollValue / config.game.stackValue;
const MEN = config.game.menStartMoney / config.game.stackValue;

describe("the money on the felt at the start is the night's own (B9736)", () => {
  it.each([
    ["the shipped numbers", config.game.startRolls, config.game.startStacks, [15, 1]],
    ["no roll, 20 loose stacks", 0, 20, [20, 0]],
    ["one roll and no loose stack", 1, 0, [15, 1]],
    ["one roll and 30 loose stacks", 1, 30, [15, 1]],
  ] as const)("%s: every seat's felt is the game's count at the start and on every tick to the first draw", (_name, rolls, stacks, man) => {
    const { engine, w } = night(rolls, stacks);
    // 1. at the start
    expect(w.tick).toBe(0);
    expect(split(w, "You"), "the player's loose stacks and rolls are the config's").toEqual([stacks, rolls]);
    expect(viewOf(w).seats.You!.stacks, "the game's count of the player").toBe(rolls * PER_ROLL + stacks);
    for (const seat of SEAT_NAMES) {
      expect(worthOf(moneyOf(w.things, seat)), `${seat}'s felt is the game's count at the start`).toBe(viewOf(w).seats[seat]!.stacks);
      if (seat !== "You") {
        expect(viewOf(w).seats[seat]!.stacks, `the game's count of ${seat}`).toBe(MEN);
        expect(split(w, seat), `${seat}'s loose stacks and rolls`).toEqual([...man]);
      }
    }
    expect(worthOf(potOf(w.things))).toBe(0);
    // 3. every roll lies in a place
    const lying = w.things.list.filter((t): t is Thing => !!t && t.where === "table");
    for (const roll of lying.filter((t) => t.kind === "roll")) {
      expect(Math.hypot(roll.p[0], roll.p[2]), `${roll.id} lies inside the felt`).toBeLessThan(TABLE.feltRadius);
      for (const other of lying) {
        if (other === roll || ((other.kind === "stack" || other.kind === "roll") && other.owner === roll.owner)) continue;
        expect(gapBetween(footprintOf(roll), footprintOf(other)), `${roll.id} is clear of ${other.id}`).toBeGreaterThan(0);
      }
    }
    // 2. on every tick to the first quiet tick of the first hand's draw
    const off: number[] = [];
    let quiet = false;
    for (let i = 0; i < 9000 && !quiet; i++) {
      engine.step(1);
      const v = viewOf(w);
      if (SEAT_NAMES.some((s) => worthOf(moneyOf(w.things, s)) !== v.seats[s]!.stacks) || worthOf(potOf(w.things)) !== v.potStacks) off.push(w.tick - 1);
      quiet = v.stage === "before_draw";
    }
    expect(quiet, "the first hand is dealt").toBe(true);
    expect(viewOf(w).potStacks, "four antes in the pot").toBe(4 * config.game.anteStacks);
    expect(off, "ticks on which a seat's felt or the pot's is not the game's").toEqual([]);
  });

  it("a caller that names no numbers has the shipped 15 stacks and 1 roll for every seat", () => {
    const { w } = night(0, 20);
    w.things.list = [];
    w.things.made = {};
    setTable(w.things);
    for (const seat of SEAT_NAMES) expect(split(w, seat), `${seat}`).toEqual([config.game.startStacks, config.game.startRolls]);
    expect([config.game.startStacks, config.game.startRolls]).toEqual([15, 1]);
  });
});
