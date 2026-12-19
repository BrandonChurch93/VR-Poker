// THE LAST TEN DOLLARS AND THE PLAYER'S OWN HAND ON THE STACK (the lead's B12072, B12082, B12085 and B12092,
// Dec 18, 2026: "After debit, no new grip should block the order; pre-debit full grip stays his, with take after
// release or refund on timeout. Leave before delivery must refund. Keep the legit wager before pricing, no
// forcing it.").
//
// THE NIGHT is seed 1's live night of tests/shop.heldback.test.ts: five things for $190 pressed on ticks 200 to
// 204, the lighter for his last $10 on 1,598. The hands are the live page's own mouse source through the table's
// port (pointer, button, Tab to latch), the presses the page's own. Nothing is written on the world. The only
// ticks of the night written here are those presses; every other wait is on what the world says, and the
// lengths of the hand's own doings (20 ticks for the pointer, 40 for the grip and so on) are the script's.
//
// EVERY ROW ALSO HOLDS: on every tick from one stack left on, the ten is in exactly one place (the game's count,
// the price the shop holds, the thing handed over, his own wager), the stack is in the list once, and no stack is
// made or lost.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, Vec3, World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { gameNumbers } from "../src/game/numbers";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { moneyOf, potOf } from "../src/scenes/table/money";

const n = gameNumbers();
const LEAVE = 'move:{"do":"leave"}';
const ANTE = 'move:{"do":"push_stacks","stacks":1}';
const BEFORE_THE_ANTE: Record<number, string> = { 200: "shop.buy:boombox", 201: "shop.buy:camera", 202: "shop.buy:extinguisher", 203: "shop.buy:clippers", 204: "shop.buy:tonic", 1598: "shop.buy:lighter" };
/** The same night with his ante paid and a hand dealt: $180 of things, his last $10 lies before him on his turn. */
const A_HAND_DEALT: Record<number, string> = { 200: "shop.buy:boombox", 201: "shop.buy:camera", 202: "shop.buy:extinguisher", 203: "shop.buy:clippers", 204: "shop.buy:beer", 205: "shop.buy:lighter" };
type Held = { uid: string; item: string; stacks: number };
const heldOf = (w: World): Held[] => (w.shop as unknown as { held?: Held[] }).held ?? [];

interface Seen {
  /** The tick by whose end the game had counted the price; -1: never. */
  debit: number;
  /** Which hand held the stack by the end of that tick. */
  heldAtDebit: string | null;
  /** The tick by whose end the dealer's hand had taken the stack as the price; -1: never. */
  touch: number;
  /** The tick by whose end the hand let the stack go (the row's own release); -1: none. */
  release: number;
  /** The tick by whose end the thing was handed over; -1: never. */
  handed: number;
  heldAtEnd: string | null;
  refused: number;
  keysOffers: number;
  spentOn: string[];
  /** How often the shop turned an order down because the money was not there ("buy.short"). */
  short: number;
  wager: { move: string; dollars: number; allIn: boolean; potBefore: number; potAfter: number } | null;
  left: { dollars: number; givenBack?: number } | null;
  ended: { reason: string; playerDollars: number; givenBack?: number } | null;
  dollarsAtEnd: number;
  notOneTen: string[];
  notOneStack: string[];
}
interface Row {
  dealt?: boolean;
  /** The hand closes on the stack before the price is counted, or 20 ticks after it. */
  grip?: "before" | "after";
  /** What the full hand then does: latched and never let go; let go where it is so many ticks after the price; carried past his line and let go there. */
  then?: "kept" | { letGoAfterThePrice: number } | "past_the_line";
  /** A thing ordered 5 ticks after the game took the stack as his move. */
  orderAfterTheWager?: string;
  /** The leave pressed so many ticks after the hand's part. */
  leaveAfter?: number;
}

const play = (row: Row): Seen => {
  const night = startNight({ mode: "live", seed: 1, byHands: true });
  const w: World = night.engine.world;
  const mouse = mouseHands(config, tablePort);
  const waiting: string[] = [];
  night.setSource({ name: "mouse", at(tick, world) { const input = mouse.at(tick, world); input.presses.push(...waiting.splice(0)); return input; } });
  const presses = row.dealt ? A_HAND_DEALT : BEFORE_THE_ANTE;
  const seen: Seen = { debit: -1, heldAtDebit: null, touch: -1, release: -1, handed: -1, heldAtEnd: null, refused: 0, keysOffers: 0, spentOn: [], short: 0, wager: null, left: null, ended: null, dollarsAtEnd: -1, notOneTen: [], notOneStack: [] };
  let stack: Thing | null = null;
  let anteAsked = false, bought0 = 0, all0 = 0, wagered = 0;
  const dollars = () => w.game.view?.seats.You.dollars ?? 0;
  const step = (k: number) => {
    for (let i = 0; i < k && !w.game.over; i++) {
      if (presses[w.tick]) waiting.push(presses[w.tick]);
      // His ante by the page's press, once the three men have put theirs in.
      if (row.dealt && !anteAsked && w.game.view?.potDollars === 3 * n.anteStacks * n.stackValue) { waiting.push(ANTE); anteAsked = true; }
      const potBefore = w.game.view?.potDollars ?? 0;
      night.engine.step(1);
      if (!stack) continue;
      for (const e of w.game.happenings as readonly GameEvent[]) {
        const h = e as unknown as { kind: string; seat?: string; move?: string; dollars?: number; allIn?: boolean; what?: string; name?: string; tried?: string; reason?: string; playerDollars?: number; givenBack?: number };
        if (h.kind === "money_spent") seen.spentOn.push(String(h.what));
        if (h.kind === "thing_done" && h.name === "buy.short") seen.short += 1;
        if (h.kind === "move_refused" && h.tried === "push_stacks") seen.refused += 1;
        if (h.kind === "keys_offered") seen.keysOffers += 1;
        if (h.kind === "move" && h.seat === "You" && (h.dollars ?? 0) > 0) { wagered += (h.dollars ?? 0) / n.stackValue; seen.wager = { move: String(h.move), dollars: h.dollars ?? 0, allIn: h.allIn === true, potBefore, potAfter: w.game.view?.potDollars ?? 0 }; }
        if (h.kind === "player_left") seen.left = { dollars: h.dollars ?? -1, ...(h.givenBack !== undefined ? { givenBack: h.givenBack } : {}) };
        if (h.kind === "night_ended") seen.ended = { reason: String(h.reason), playerDollars: h.playerDollars ?? -1, ...(h.givenBack !== undefined ? { givenBack: h.givenBack } : {}) };
      }
      const game = dollars() / n.stackValue;
      const held = heldOf(w).reduce((a, h) => a + h.stacks, 0);
      const handed = w.shop.bought.length - bought0;
      if (seen.debit < 0 && seen.spentOn.length > 0) { seen.debit = w.tick; seen.heldAtDebit = stack.heldBy; }
      if (seen.touch < 0 && stack.data.owedKind === "purchase") seen.touch = w.tick;
      if (seen.handed < 0 && handed > 0) seen.handed = w.tick;
      if (game + held + handed + wagered !== 1) seen.notOneTen.push(w.tick + ": game " + game + ", shop " + held + ", handed over " + handed + ", wagered " + wagered);
      const listed = w.things.list.filter((t) => t.id === stack!.id).length, all = w.things.list.filter((t) => t.kind === "stack").length;
      if (listed !== 1 || all !== all0) seen.notOneStack.push(w.tick + ": listed " + listed + ", stacks " + all + " of " + all0);
    }
  };
  const push = (e: MouseEvent) => mouse.push(w.tick, e);
  const pointTo = (p: Vec3) => { const at = mouse.screenOf(p); expect(at, "the point is in the picture").not.toBeNull(); return at as [number, number]; };
  const stepUntil = (what: string, most: number, done: () => boolean) => { for (let i = 0; i < most && !w.game.over && !done(); i++) step(1); expect(done(), what).toBe(true); };

  // To the tick on which one stack is left, the things before the last are handed over and nothing is under way.
  const thingsBefore = Object.keys(presses).length - (row.dealt ? 0 : 1);
  for (let i = 0; i < 14000 && !w.game.over && !(moneyOf(w.things, "You").length === 1 && w.shop.bought.length === thingsBefore && heldOf(w).length === 0 && !w.shop.serve); i++) step(1);
  const mine = moneyOf(w.things, "You");
  expect(mine.map((t) => t.kind), "one stack left").toEqual(["stack"]);
  expect(dollars(), "the game counts that stack").toBe(n.stackValue);
  stack = mine[0];
  bought0 = w.shop.bought.length;
  all0 = w.things.list.filter((t) => t.kind === "stack").length;
  const lay: Vec3 = [...stack.p] as Vec3;
  const debited = () => seen.debit >= 0;

  if (row.grip === "after") { stepUntil("the price is counted", 3000, debited); step(20); }
  if (row.grip) {
    const at = pointTo(lay);
    push({ type: "move", x: at[0], y: at[1] });
    step(20);
    push({ type: "down" });
    step(40);
    if (row.then === "kept") {
      // Latched (Tab with the button down), so the hand stays closed with the button let go.
      step(50);
      push({ type: "key", code: "Tab", down: true });
      step(3);
      push({ type: "key", code: "Tab", down: false });
      push({ type: "up" });
    } else if (row.then === "past_the_line") {
      const to = pointTo(potOf(w.things)[0].p);
      for (let k = 1; k <= 30; k++) { push({ type: "move", x: at[0] + ((to[0] - at[0]) * k) / 30, y: at[1] + ((to[1] - at[1]) * k) / 30 }); step(2); }
      step(20);
      push({ type: "up" });
      seen.release = w.tick;
      if (row.orderAfterTheWager) {
        stepUntil("the stack lies past his line", 200, () => tablePort.pastTheLine(w).money.some((m) => m.id === stack!.id));
        stepUntil("the game took it as his move or refused it", 400, () => seen.wager !== null || seen.refused > 0);
        step(5);
        waiting.push("shop.buy:" + row.orderAfterTheWager);
      }
    } else if (row.then) {
      stepUntil("the price is counted", 3000, debited);
      step(row.then.letGoAfterThePrice);
      push({ type: "up" });
      seen.release = w.tick;
    }
  } else stepUntil("the price is counted", 3000, debited);
  if (row.leaveAfter !== undefined) { step(row.leaveAfter); waiting.push(LEAVE); }
  step(row.dealt ? 1500 : 3200);
  seen.heldAtEnd = stack.heldBy;
  seen.dollarsAtEnd = dollars();
  return seen;
};

describe("the last ten dollars and his own hand on the stack", () => {
  const whole = (s: Seen) => { expect(s.notOneStack, "one stack, none made or lost").toEqual([]); expect(s.notOneTen, "the ten is in one place on every tick").toEqual([]); };
  const paidAndServed = (s: Seen) => {
    expect(s.touch, "the dealer's hand took the price").toBeGreaterThan(s.debit);
    expect(s.handed, "the thing was handed over after his take").toBeGreaterThan(s.touch);
    expect(s.ended, "the night ended with nothing left and nothing given back").toEqual({ reason: "kept_keys", playerDollars: 0 });
  };

  it("with no hand on it the price is taken and the thing handed over (the control)", () => {
    const s = play({});
    whole(s);
    expect(s.heldAtDebit).toBeNull();
    paidAndServed(s);
  }, 120_000);

  it("a new grip after the price is counted does not hold the order up", () => {
    const s = play({ grip: "after", then: "kept" });
    whole(s);
    paidAndServed(s);
  }, 120_000);

  it("a leave before the thing is handed over gives the ten back, also after his hand went for the stack", () => {
    const s = play({ grip: "after", then: "past_the_line", leaveAfter: 130 });
    whole(s);
    expect(s.handed, "no thing").toBe(-1);
    expect(s.left).toEqual({ dollars: n.stackValue, givenBack: n.stackValue });
    expect(s.ended).toEqual({ reason: "left", playerDollars: n.stackValue, givenBack: n.stackValue });
    expect(s.wager, "a spent stack is no wager").toBeNull();
  }, 120_000);

  it("a hand full before the price keeps the stack; let go on his felt, the dealer takes it and the thing comes", () => {
    const s = play({ grip: "before", then: { letGoAfterThePrice: 120 } });
    whole(s);
    expect(s.heldAtDebit, "his hand had it when the price was counted").not.toBeNull();
    expect(s.touch, "the take came only after he let go").toBeGreaterThan(s.release);
    paidAndServed(s);
  }, 120_000);

  it("a hand full before the price and never opened: no thing, and the ten comes back when the keys are kept", () => {
    const s = play({ grip: "before", then: "kept" });
    whole(s);
    expect(s.heldAtDebit, "his hand had it when the price was counted").not.toBeNull();
    expect(s.heldAtEnd, "and has it still").toBe(s.heldAtDebit);
    expect(s.touch, "the dealer's hand never took it").toBe(-1);
    expect(s.handed, "no thing").toBe(-1);
    expect(s.ended).toEqual({ reason: "kept_keys", playerDollars: n.stackValue, givenBack: n.stackValue });
  }, 120_000);

  it("his last stack put past the line on his turn is his bet, and a thing ordered after it is not paid with it", () => {
    const s = play({ dealt: true, grip: "before", then: "past_the_line", orderAfterTheWager: "dice" });
    whole(s);
    expect(s.wager, "the game took the stack as his move").not.toBeNull();
    expect({ dollars: s.wager!.dollars, allIn: s.wager!.allIn, potGrew: s.wager!.potAfter - s.wager!.potBefore }).toEqual({ dollars: n.stackValue, allIn: true, potGrew: n.stackValue });
    expect(s.short, "the shop turned the later order down, the money not being there").toBe(1);
    expect(s.spentOn, "and no price was counted for it").toEqual([]);
    expect(s.handed, "no thing").toBe(-1);
    expect(s.refused, "and the move was not refused").toBe(0);
    expect(s.dollarsAtEnd).toBe(0);
  }, 120_000);
});
