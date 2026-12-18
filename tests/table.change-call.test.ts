// B11146 / B11154: a real turn starts while Sal is still bringing out the player's change.
// One keydown per prompt, as on the page. Never poll by re-sending a key.
import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs } from "../src/core/world";
import { pokerKeys } from "../src/hands/shortcuts";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";

it.each([
  { seed: 4, key: "a", turn: "ab", bank: 4, action: "call", payment: 2 },
  { seed: 12, key: "b", turn: "b", bank: 3, action: "raise", payment: 3 },
])("accepts the first $action during Sal's change once and shows the payment on the same tick", ({ seed, key, turn, bank, action, payment }) => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed, mode: "live", preset: "night.first", autoplay: false, systems });
  const w = engine.world;
  w.ui.screen = "seated";
  const keys = pokerKeys();
  const queue: string[] = [];
  engine.setSource({ name: "keys", at: tick => {
    const input = stillInputs(tick, config);
    input.presses.push(...queue.splice(0));
    return input;
  } });
  const choices: Record<string, string> = { ante: "a", turn, draw: "d", show: "s", stake_keys: "y" };
  let asked = -1, sent = -1, paid = -1, resumed = false, pushes = 0, before = -1;
  const off: string[] = [];
  const hz = config.clock.tickHz;
  // Keep the payment deadline independent of the other players' responses.
  // The call goes to showdown. The short all-in reopens betting, then wins
  // uncontested. Require the payout in that hand, not a later showdown.
  const replies: string[] = [];
  let foldedOut = false, allIns = 0;
  while (!w.game.over && !resumed && w.tick < 10 * 60 * hz &&
         (sent < 0 || (paid < 0 ? w.tick - sent < 10 * hz : w.tick - paid < 60 * hz))) {
    const p = w.game.pending;
    const v = w.game.view!;
    if (p?.actor === "You" && w.game.stepNumber !== asked) {
      const press = [...(choices[p.what] ?? "")].map(k => keys.press(w, k)).find(Boolean);
      if (press) {
        asked = w.game.stepNumber;
        queue.push(press);
        if (v.handNumber === 5 && p.what === "turn" && v.toCallStacks === 2 && v.seats.You.stacks === bank &&
            (key === "a" ? v.stage === "after_draw" && v.potStacks === 17 : v.raisesLeftThisRound === 1)) {
          expect(sent).toBe(-1);
          sent = w.tick;
          before = v.potStacks;
          expect(v.stage).toBe("after_draw");
          expect(before).toBe(key === "b" ? 18 : 17);
          const stacks = moneyOf(w.things, "You");
          expect(press.endsWith(":" + key)).toBe(true);
          expect(stacks).toHaveLength(bank);
          if (key === "b") {
            const roll = w.things.list.find(t => t.kind === "roll" && t.owner === "You" && t.data.path === true);
            expect(roll?.heldBy).toBeNull();
            expect(roll?.data.brokeAt).toBeTypeOf("number");
            expect(roll?.data).toMatchObject({ spot: "gone", mvKind: "roll_in", mvSeat: config.game.dealer, pathThen: "away" });
            expect(stacks.every(t => t.data.brokeAt === roll?.data.brokeAt)).toBe(true);
          }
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
    expect(now.handNumber).toBe(5);
    pushes += w.hands.moves.filter(m => m.do === "push_stacks").length;
    for (const e of w.game.happenings) {
      if (e.kind === "move" && e.seat !== "You") replies.push(`${e.seat} ${e.move} @${w.tick}`);
      if (e.kind === "move" && e.seat === "You") {
        expect(paid).toBe(-1);
        expect(e.allIn).toBe(bank === payment);
        expect([e.move, e.stacks, now.seats.You.stacks, now.potStacks]).toEqual([action, payment, bank - payment, before + payment]);
        expect(engine.lastInputs!.presses).toEqual([]);
        paid = w.tick;
      }
      if (e.kind === "player_all_in") {
        expect(key).toBe("b");
        expect(e).toMatchObject({ by: "raise", amountStacks: 5 });
        allIns++;
      }
      if (e.kind === "showdown_started") {
        expect(key).toBe("a");
        resumed = true;
      }
      if (e.kind === "pot_ended" && key === "b") {
        expect(foldedOut).toBe(false);
        expect(e).toMatchObject({ endedBy: "everyone_folded", winners: ["You"], potStacks: 21,
          shares: { You: 21 }, lastBetOrRaiseBy: "You", lastBetOrRaiseCalled: false });
        foldedOut = true;
      }
      if (e.kind === "pot_pushed" && key === "b") {
        expect(foldedOut).toBe(true);
        expect(e.to).toEqual(["You"]);
        expect([now.seats.You.stacks, now.potStacks]).toEqual([21, 0]);
        resumed = true;
      }
    }
  }
  console.log("Change on the felt", { seed, sent, before, paid, pushes, replies, resumed, through: w.tick, discrepancies: off.length });
  expect(sent, "the turn fell during the return of change").toBeGreaterThan(0);
  expect(paid, "the original key alone must cover this payment").toBeGreaterThan(sent + 1);
  expect(paid - sent).toBeLessThanOrEqual(10 * hz);
  expect(allIns).toBe(key === "b" ? 1 : 0);
  if (key === "b") expect(replies).toEqual([expect.stringMatching(/^Donnie fold @/u)]);
  expect(pushes).toBe(1);
  expect(resumed).toBe(true);
  expect(off).toEqual([]);
}, 240_000);
