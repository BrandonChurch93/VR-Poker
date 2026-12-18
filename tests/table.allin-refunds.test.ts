// Constructed table inputs. A full night by the keyboard is a separate test.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { showsSystem, system } from "../src/scenes/table";
import { moneyOf, potOf, pushToPot, worthOf } from "../src/scenes/table/money";

const at = { tick: 150, hand: 1 };
const unit = config.game.stackValue;
const call = {
  ...at, kind: "move", seat: "You", round: "after_draw", move: "call", stacks: 1, dollars: unit,
  lastRaiseAllowed: false, allIn: true, raisedWhose: null, foldedWhenCheckWasFree: false, stacksSlidBack: 0, why: null,
} as const satisfies GameEvent;
const allIn = { ...at, kind: "player_all_in", by: "call", amountStacks: 1, firstTonight: true } as const satisfies GameEvent;
const extra = { ...at, kind: "stacks_returned", seat: "Donnie", stacks: 1, dollars: unit } as const satisfies GameEvent;
const tell = { ...at, kind: "tell_stops", man: "Sal", tell: "sal_puffs_faster" } as const satisfies GameEvent;
const barrier = { ...at, kind: "betting_round_ended", round: "after_draw", potStacks: 3, potDollars: 3 * unit, stillIn: ["Sal", "You", "Donnie"] } satisfies GameEvent;

const table = (list: GameEvent[], paid = true) => {
  const w = emptyWorld(config, 96);
  const ctx = { clock: clockNumbers(), config, random: createRandom(96) };
  system.init(w, ctx);
  const { things } = w;
  const count = () => [worthOf(moneyOf(things, "You")), worthOf(moneyOf(things, "Donnie")),
    worthOf(moneyOf(things, "Sal")), worthOf(potOf(things))];
  const start = count();
  for (const man of ["Donnie", "Sal"] as const) pushToPot(things, man, 2, 1, ctx.clock);
  const step = (t: number) => system.step(w, stillInputs(t, config), w.tick = t, ctx);
  for (let t = 2; t <= at.tick; t++) step(t);
  w.game.happenings = list;
  w.hands.moves = [{ do: "push_stacks", stacks: 1 }];
  const inputs = stillInputs(w.tick, config);
  if (paid) inputs.presses.push("shortcut:fixture");
  showsSystem.step(w, inputs, w.tick, ctx);
  const delta = () => count().map((n, i) => n - start[i]!);
  return { prefix: things.shownEarly?.n ?? 0, delta, next: () => {
    step(at.tick + 1);
    return things.list.filter(t => t.kind === "stack").map(t => [t.id, t.owner, t.p, t.data]);
  } };
};

describe("a short all-in call and the other seats' excess", () => {
  it("credits both seats in order, but next tick's stack identities, positions and paths are unchanged", () => {
    const list = [call, tell, allIn, extra, { ...extra, seat: "Sal" } as const, barrier];
    const now = table(list);
    expect(now.prefix).toBe(5);
    expect(now.delta()).toEqual([-1, -1, -1, 3]);
    const next = now.next();
    expect(now.delta()).toEqual([-1, -1, -1, 3]);
    // Defer the whole list for comparison, as when a push did not originate in the input reader.
    const deferred = table(list, false);
    expect(deferred.prefix).toBe(0);
    expect(deferred.next()).toEqual(next);
  });

  it("does not advance a return without the matching accepted call, or across a state change", () => {
    for (const rows of [
      [call, extra], [call, allIn], [call, barrier, allIn, extra], [call, allIn, barrier, extra],
      [{ ...call, allIn: false }, allIn, extra], [call, { ...allIn, by: "spending" }, extra],
      [call, allIn, { ...extra, seat: "You" }], [call, allIn, { ...extra, tick: at.tick + 1 }],
      [call, { ...tell, tick: at.tick - 1 }, allIn, extra], [call, { ...allIn, hand: at.hand + 1 }, extra],
      [call, { ...allIn, amountStacks: 0 }, extra], [call, { ...allIn, amountStacks: 1.5 }, extra],
      [call, allIn, { ...extra, stacks: 0 }], [call, allIn, { ...extra, stacks: 0.5 }],
      [call, allIn, extra, extra], [call, allIn, extra, { ...extra, seat: "Sal", hand: at.hand + 1 }],
    ] satisfies GameEvent[][]) {
      const move = table(rows);
      expect(move.prefix, JSON.stringify(rows)).toBe(1);
      expect(move.delta()).toEqual([-1, -2, -2, 5]);
    }
  });
});
