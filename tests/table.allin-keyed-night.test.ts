// A KEYED CALL ALL IN, AND THE STACK THE GAME GIVES BACK ON THAT TICK (the lead's B11132, Dec 17, 2026).
//
// MEASURED on 1e9e6f0057 (probe, B11123): the night.first of seed 96 played to its end by the desktop keys
// through the real reader (pokerKeys().press, the press in the next tick's inputs, as main.ts does on a keydown;
// A at the ante, B on a turn, D at the draw, S to show, Y for the keys), every system of the night stepping.
// In hand 5 Donnie bets 2 and the player, holding 1, presses B. On one tick the game says, in this order:
// move You call 1 (allIn), player_all_in, stacks_returned Donnie 1, turn_started Vince. At the end of that tick
// the game counts Donnie 23 and the pot 18; the table counts Donnie 22 and the pot 19. The stack given back
// (stack.Donnie.4) leaves the pot one tick later. On no other tick of the 30,688 is any of the five counts off.
//
// HELD HERE: on every tick of that whole night the table's count of each of the four seats and of the pot is
// the game's. No tick is written here: the night ends on the game's word, and the case is found by its events.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { pokerKeys } from "../src/hands/shortcuts";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { CEILING_TICKS } from "../tools/lib/gate-night";

const SEED = 96;
const KEY: Record<string, string> = { ante: "a", turn: "b", draw: "d", show: "s", push_pot: "s", end_hand: "s", stake_keys: "y" };

describe("the whole night by the keys: the table's counts are the game's on every tick", () => {
  it(`seed ${SEED}: a keyed call all in with a stack given back on the same tick leaves no seat's count and no pot off`, () => {
    const { systems } = makeSystems({ playerByHands: true });
    const engine = createEngine({ seed: SEED, mode: "live", preset: "night.first", systems, autoplay: false });
    const w = engine.world as World;
    w.ui.screen = "seated";
    const keys = pokerKeys();
    const queued: string[] = [];
    engine.setSource({
      name: "keys",
      at: (tick) => {
        const inputs = stillInputs(tick, config);
        inputs.presses.push(...queued.splice(0));
        return inputs;
      },
    });
    const off: string[] = [];
    const cases: string[] = [];
    let asked = "", ended = "";
    for (let i = 0; i < CEILING_TICKS && !w.game.over; i++) {
      const p = w.game.pending;
      if (p && p.actor === "You" && `${w.game.stepNumber}:${p.what}` !== asked && KEY[p.what]) {
        const sent = keys.press(w, KEY[p.what]!);
        if (sent) { queued.push(sent); asked = `${w.game.stepNumber}:${p.what}`; }
      }
      engine.step(1);
      const hs = w.game.happenings as readonly GameEvent[];
      const said = hs.map((h) => `${h.kind}${"seat" in h ? ` ${h.seat}` : ""}${"stacks" in h ? ` ${h.stacks}` : ""}`).join(", ");
      for (const h of hs) if (h.kind === "night_ended") ended = h.reason;
      if (hs.some((h) => h.kind === "move" && h.seat === "You" && h.allIn) && hs.some((h) => h.kind === "stacks_returned")) cases.push(`t${w.tick}: ${said}`);
      const v = w.game.view;
      if (!v) continue;
      const seats = Object.keys(v.seats) as (keyof typeof v.seats)[];
      const game = [...seats.map((s) => v.seats[s].stacks), v.potStacks];
      const table = [...seats.map((s) => worthOf(moneyOf(w.things, s))), worthOf(potOf(w.things))];
      if (table.some((n, k) => n !== game[k])) off.push(`t${w.tick} hand ${v.handNumber} (${seats.join(", ")}, pot): table ${table.join(", ")}; game ${game.join(", ")}; the game said: ${said || "nothing"}`);
    }
    console.log(`B11132 the night by the keys, seed ${SEED}: ended "${ended}" at tick ${w.tick}; keyed calls all in with a stack given back on the tick: ${cases.length}${cases.length ? ` (${cases.join(" | ")})` : ""}; ticks a count is off: ${off.length}${off.length ? `\n  ${off.slice(0, 12).join("\n  ")}` : ""}`);
    expect(w.game.over, "the night ends on the game's word, under the gate's ceiling of ticks").toBe(true);
    expect(cases.length, "the night holds the case: a keyed call all in and stacks_returned on one tick").toBeGreaterThan(0);
    expect(off, "ticks on which the table's count of a seat or of the pot is not the game's").toEqual([]);
  }, 300_000);
});
