// B11146: a real turn starts while Sal is still bringing out the player's change.
// One keydown per prompt, as on the page. Never poll by re-sending a key.
import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs } from "../src/core/world";
import { pokerKeys } from "../src/hands/shortcuts";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";

it("accepts the first Call during Sal's change once and shows the payment on the same tick", () => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: 4, mode: "live", preset: "night.first", autoplay: false, systems });
  const w = engine.world;
  w.ui.screen = "seated";
  const keys = pokerKeys();
  const queue: string[] = [];
  engine.setSource({ name: "keys", at: tick => {
    const input = stillInputs(tick, config);
    input.presses.push(...queue.splice(0));
    return input;
  } });
  const choices: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s", stake_keys: "y" };
  let asked = -1, sent = -1, paid = -1, resumed = false, pushes = 0;
  const off: string[] = [];
  const hz = config.clock.tickHz;
  while (!w.game.over && !resumed && w.tick < 10 * 60 * hz && (sent < 0 || w.tick - sent < 10 * hz)) {
    const p = w.game.pending;
    const v = w.game.view!;
    if (p?.actor === "You" && w.game.stepNumber !== asked) {
      const press = [...(choices[p.what] ?? "")].map(k => keys.press(w, k)).find(Boolean);
      if (press) {
        asked = w.game.stepNumber;
        queue.push(press);
        if (v.handNumber === 5 && p.what === "turn" && v.stage === "after_draw" && v.toCallStacks === 2 &&
            v.seats.You.stacks === 4 && v.potStacks === 17) {
          sent = w.tick;
          const stacks = moneyOf(w.things, "You");
          expect(press.endsWith(":a")).toBe(true);
          expect(stacks).toHaveLength(4);
          expect(stacks.every(t => t.data.path === true && t.data.mvFromHand === true &&
            t.data.mvKind === "change_out" && t.data.mvSeat === config.game.dealer)).toBe(true);
        }
      }
    }
    engine.step();
    const now = w.game.view!;
    for (const seat of ["You", "Sal", "Vince", "Donnie"] as const) {
      const table = worthOf(moneyOf(w.things, seat));
      if (table !== now.seats[seat].stacks) off.push(`${w.tick} ${seat}: ${table} vs ${now.seats[seat].stacks}`);
    }
    const pot = worthOf(potOf(w.things));
    if (pot !== now.potStacks) off.push(`${w.tick} pot: ${pot} vs ${now.potStacks}`);
    if (sent < 0) continue;
    pushes += w.hands.moves.filter(m => m.do === "push_stacks").length;
    for (const e of w.game.happenings) {
      if (e.kind === "move" && e.seat === "You") {
        expect(paid).toBe(-1);
        expect([e.move, e.stacks, now.seats.You.stacks, now.potStacks]).toEqual(["call", 2, 2, 19]);
        expect(engine.lastInputs!.presses).toEqual([]);
        paid = w.tick;
      }
      if (e.kind === "showdown_started") resumed = true;
    }
  }
  expect(sent, "the turn fell during the return of change").toBeGreaterThan(0);
  expect(paid, "the original key alone must cover this call").toBeGreaterThan(sent + 1);
  expect(pushes).toBe(1);
  expect(resumed).toBe(true);
  expect(off).toEqual([]);
}, 240_000);
