// B11158. A house price has already left the player's pile at the instant of
// collection. Its visible ride in Sal's hand must not swallow the next Call.
import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs } from "../src/core/world";
import { pokerKeys } from "../src/hands/shortcuts";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { owedBackOf } from "../src/scenes/table/owedback";

// The player's turn now opens after the debit but before the pickup. Keep
// the immediate response and exercise the physical overlap in a fresh game.
for (const carrying of [false, true]) it(carrying
  ? "one Call while Sal carries a paid price makes exactly one payment and delivers the lighter"
  : "one immediate Call before pickup makes exactly one payment and delivers the lighter", () => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: 3, mode: "live", preset: "night.first", autoplay: false, systems });
  const w = engine.world;
  w.ui.screen = "seated";
  const keys = pokerKeys(), queue: string[] = [];
  engine.setSource({ name: "keys", at: tick => ({ ...stillInputs(tick, config), presses: queue.splice(0) }) });
  const choices: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s", stake_keys: "y" };
  let step = -1, sent = -1, spent = -1, touch = -1, pay = -1, pushed = 0, call = 0, bank = 0, pot = 0;
  const off: string[] = [];
  const buy = 8572;
  let price = "", priorBank = -1, priorBack = 0;
  const checkRide = () => {
    const stack = w.things.list.find(t => t.id === price);
    expect(stack?.heldBy).toBeNull();
    expect(stack?.data).toMatchObject({ spot: "gone", path: true, pathThen: "away", mvKind: "purchase",
      mvSeat: config.game.dealer, owedKind: "purchase", owedSpent: spent, owedTick: touch, mvFirst: touch });
  };
  const late: number[] = [];
  while (!w.game.over && w.tick <= buy + 30 * config.clock.tickHz) {
    const p = w.game.pending;
    if (w.tick === buy) queue.push("shop.buy:lighter");
    if (p?.actor === "You" && w.game.stepNumber !== step && sent < 0 &&
        (w.tick < buy || !carrying || touch >= 0)) {
      const press = [...(choices[p.what] ?? "")].map(k => keys.press(w, k)).find(Boolean);
      if (press) {
        step = w.game.stepNumber;
        queue.push(press);
        if (w.tick >= buy) {
          const v = w.game.view!;
          sent = w.tick;
          call = v.toCallStacks;
          bank = v.seats.You.stacks;
          pot = v.potStacks;
          expect(p.what).toBe("turn");
          expect(v.turn).toBe("You");
          expect(press.endsWith(":a")).toBe(true);
          expect([call, bank, pot]).toEqual([1, 14, 5]);
          if (carrying) {
            expect(sent).toBe(touch + 1);
            checkRide();
          } else {
            expect(v.turnStartedTick).toBe(sent - 1);
            expect(touch).toBe(-1);
            expect(w.things.owed).toMatchObject([{ kind: "purchase", what: "lighter", hand: config.game.dealer,
              to: "house", stacks: 1, spent }]);
          }
        }
      }
    }
    engine.step();
    const now = w.game.view!;
    for (const e of w.game.happenings) {
      if (e.kind === "money_spent") {
        expect(spent).toBe(-1);
        expect(e).toMatchObject({ what: "lighter", to: "house", stacks: 1, dollars: config.game.stackValue });
        spent = e.tick;
      }
      if (w.tick > buy && e.kind === "move_refused") throw new Error(`Refused ${e.tried}: ${e.reason}`);
      if (sent >= 0 && e.kind === "move" && e.seat === "You") {
        expect(pay).toBe(-1);
        pay = w.tick;
        expect(e).toMatchObject({ tick: sent, dollars: call * config.game.stackValue, stacksSlidBack: 0, allIn: false });
        expect(engine.lastInputs!.presses).toHaveLength(1);
        expect(w.hands.more.reader.afterChange).toBeUndefined();
        expect([e.move, e.stacks, now.seats.You.stacks, now.potStacks]).toEqual(["call", call, bank - call, pot + call]);
      }
    }
    const receipt = w.things.owedTaken;
    if (receipt && receipt.tick === w.tick - 1) {
      expect(touch).toBe(-1);
      expect(receipt).toMatchObject({ kind: "purchase", what: "lighter", hand: config.game.dealer, to: "house", spent, left: 0 });
      expect(receipt.things).toHaveLength(1);
      price = receipt.things[0];
      touch = receipt.tick;
      checkRide();
    }
    if (sent >= 0) pushed += w.hands.moves.filter(m => m.do === "push_stacks").length;
    if (w.tick < buy) continue;
    const back = worthOf(owedBackOf(w));
    for (const seat of ["You", "Sal", "Vince", "Donnie"] as const) {
      const owed = seat === "You" ? (w.things.owed ?? []).reduce((n, r) => n + Math.max(0, r.stacks), 0) : 0;
      const net = worthOf(moneyOf(w.things, seat)) - owed;
      const table = net + (seat === "You" ? back : 0);
      if (table === now.seats[seat].stacks) continue;
      // The shop debit is read by the table one step later (table.owedbooks).
      // No grace for the Call, any other payment, the other seats or the pot.
      if (seat === "You" && w.tick === spent + 1 && net + priorBack === priorBank) late.push(w.tick);
      else off.push(`${w.tick} ${seat}: ${table} vs ${now.seats[seat].stacks}`);
    }
    priorBank = now.seats.You.stacks;
    priorBack = back;
    if (worthOf(potOf(w.things)) !== now.potStacks) off.push(`${w.tick} pot`);
  }
  console.log("Call after purchase", { spent, touch, sent, pay, pushed, delivered: w.shop.bought.length, firstFault: off[0] });
  expect(spent).toBeGreaterThanOrEqual(buy);
  expect(touch).toBeGreaterThan(spent);
  expect(sent).toBeGreaterThan(spent);
  if (carrying) expect(sent).toBeGreaterThan(touch);
  else expect(sent).toBeLessThan(touch);
  expect(pay).toBe(sent + 1);
  expect(pushed).toBe(1);
  expect(late.length).toBeLessThanOrEqual(1);
  expect(w.shop.bought.map(o => o.item)).toEqual(["lighter"]);
  expect(w.things.list.find(t => t.id === price)?.where).toBe("away");
  expect(off).toEqual([]);
}, 60_000);
