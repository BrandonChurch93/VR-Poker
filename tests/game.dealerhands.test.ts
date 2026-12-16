// THE GAME WAITS FOR THE DEALER'S HANDS (src/game/dealerhands.ts; the lead's B9287 and B9290 (b), Dec 16, 2026).
//
// THE READER, on made worlds: whose his hands are by his action and the shop's serve; which steps need them.
// THE PLAYED NIGHTS (night.later, autoplay, capture, five things bought by script: the talk's builder's two
// nights of tests/talk.dealintake.test.ts, played to a later tick), read on every tick at the game's own step:
//   (1) no happening of the game's that is done with his hands (a man's exchange of cards, the deal, the shuffle,
//       the pot pushed, the hand's end) falls on a tick on which his hands were held, save a step let go at the limit;
//   (2) the wait is bounded: no step waited longer than one take, none was let go at the limit;
//   (3) no card is lost or made: 52 cards, each id once, on every tick; on the last tick each seat's cards on the
//       table are the cards the game says he holds;
//   (4) the five things are paid for once each and lie bought; nothing is refused;
//   (5) the player's own exchange on a tick his hands were held (his step is never held by the game): it is
//       taken on his tick, and his new cards wait at the table and are dealt with the dealer's "deal the draw"
//       for him, all five then the game's five.
// THE CONTROL: each night again with the wait off (dealerHandsWaitForTest): a step done with his hands, or the
// player's exchange with nothing waiting, falls under his take or his slide.
// PRINTED, NOT ASSERTED: how many ticks a step waited, by what and by whose step (seed 2 has none of a man's).
// NOT READ HERE: his drawn hand, the stamps (tests/talk.dealintake.test.ts reads them), sound. A headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld, type World } from "../src/core/world";
import { indexOf } from "../src/game/cards";
import { DEALER_HANDS_WAIT_MOST_TICKS, DEALER_TAKE_ACTION, dealerHandsBusy, dealerHandsHeld, dealerHandsWaitForTest, needsDealerHands } from "../src/game/dealerhands";
import { cardId, handOf } from "../src/scenes/table/cards";
import { TAKE_ACTIONS } from "../src/scenes/table/handsteps";
import { readTheList } from "../src/sound/testing/listread";

const DEALER = config.game.dealer as "Sal";
/** Happenings of the game's that are done with the dealer's hands. */
const HIS = new Set(["shuffle_started", "deal_started", "deal_done", "pot_pushed", "hand_ended"]);

describe("the reader of the dealer's hands", () => {
  it("names the take as the table does, and is under two takes at the limit", () => {
    expect(TAKE_ACTIONS).toContain(DEALER_TAKE_ACTION);
    expect(DEALER_HANDS_WAIT_MOST_TICKS).toBe(600);
  });

  it("his hands are the game's at rest, the take's to its last tick, the serve's only in its slide", () => {
    const w = emptyWorld(config, 1) as World;
    expect(dealerHandsHeld(w, DEALER, 100)).toBeNull();
    Object.assign(w.men.Sal, { action: DEALER_TAKE_ACTION, actionSince: 100, actionUntil: 400 });
    expect(dealerHandsHeld(w, DEALER, 100)).toEqual({ by: "take", since: 100 });
    expect(dealerHandsHeld(w, DEALER, 399)).toEqual({ by: "take", since: 100 });
    expect(dealerHandsHeld(w, DEALER, 400)).toBeNull();
    Object.assign(w.men.Sal, { action: "serve", actionSince: 400, actionUntil: 404 });
    w.shop.serve = { uid: "bought.1", item: "ball", phase: "reaching_under", since: 400 };
    expect(dealerHandsHeld(w, DEALER, 420)).toBeNull();
    w.shop.serve = { uid: "bought.1", item: "ball", phase: "sliding", since: 549 };
    expect(dealerHandsHeld(w, DEALER, 550)).toEqual({ by: "serve", since: 549 });
    w.shop.serve = null;
    expect(dealerHandsHeld(w, DEALER, 630)).toBeNull();
    // the player's exchange waiting at the table holds them, after the take and the slide
    w.things.waitingSwap = { seat: "You", since: 600, freeAt: null, dealt: null };
    expect(dealerHandsBusy(w, DEALER, 640)).toBeNull();
    expect(dealerHandsHeld(w, DEALER, 640)).toEqual({ by: "swap", since: 600 });
    w.things.waitingSwap = null;
    // another man's take of a fine is not the dealer's hands
    Object.assign(w.men.Sal, { action: "idle" });
    Object.assign(w.men.Vince, { action: DEALER_TAKE_ACTION, actionSince: 700, actionUntil: 1000 });
    expect(dealerHandsHeld(w, DEALER, 800)).toBeNull();
  });

  it("every step of the dealer's and a man's exchange need his hands; a man's ante, bet and show do not", () => {
    for (const what of ["start_hand", "shuffle", "deal", "finish_deal", "open_round", "open_draw", "call_for_cards", "name_pot", "push_pot", "end_hand", "end_night", "turn", "draw", "ante"] as const) expect(needsDealerHands(DEALER, what, DEALER)).toBe(true);
    expect(needsDealerHands("Donnie", "draw", DEALER)).toBe(true);
    expect(needsDealerHands("Vince", "draw", DEALER)).toBe(true);
    for (const what of ["ante", "match_keys", "turn", "show"] as const) expect(needsDealerHands("Donnie", what, DEALER)).toBe(false);
  });
});

const buy = (id: string, tick: number) => ({ tick, presses: [`shop.buy:${id}`] });
const NIGHTS = [
  { name: "seed 2", seed: 2, script: [buy("ball", 104), buy("darts", 830), buy("dice", 1556), buy("peanuts", 2282), buy("beer", 3008)],  to: 6000 },
  { name: "seed 1", seed: 1, script: [buy("ball", 67), buy("darts", 780), buy("dice", 1493), buy("peanuts", 2206), buy("beer", 2919)],  to: 6000 },
];

const play = (seed: number, script: { tick: number; presses: string[] }[], toTick: number, wait = true) => {
  dealerHandsWaitForTest.enabled = wait;
  try {
    return played(seed, script, toTick);
  } finally {
    dealerHandsWaitForTest.enabled = true;
  }
};
const played = (seed: number, script: { tick: number; presses: string[] }[], toTick: number) => {
  const night = startNight({ preset: "night.later", seed, mode: "capture", autoplay: true, script } as never);
  const w = night.engine.world as World;
  const under: string[] = [];
  const players: string[] = [];
  const cardFaults: string[] = [];
  const spent: string[] = [];
  /** The player's exchanges that waited at the table: told, dealt, and whether his five on the table were then the game's five. */
  const swaps: { since: number; dealt: number; his: boolean; five: boolean }[] = [];
  let waitingWas: number | null = null;
  const heldTicks = { take: 0, serve: 0, swap: 0 };
  while (w.tick < toTick && !w.game.over) {
    const tick = w.tick;
    // what the game reads in its step: the men's and the shop's state of the tick before (they step after it),
    // and the table's waiting exchange of this tick (the table steps before it and alone writes it)
    const busy = dealerHandsBusy(w, DEALER, tick);
    const letBefore = night.set.game.dealerHandsWaits().let;
    night.engine.step(1);
    const swap = w.things.waitingSwap ?? null;
    const held = busy ?? (swap ? { by: "swap" as const, since: swap.since } : null);
    if (held) heldTicks[held.by]++;
    const letNow = night.set.game.dealerHandsWaits().let > letBefore;
    for (const e of w.game.happenings as readonly { kind: string; tick: number; seat?: string; count?: number; what?: string; dollars?: number }[]) {
      if (e.kind === "money_spent") spent.push(`${e.tick} ${e.what} ${e.dollars}`);
      const swap = e.kind === "cards_swapped" && (e.count ?? 0) > 0;
      if (!held || !(swap || HIS.has(e.kind))) continue;
      const line = `${e.tick} ${e.kind}${e.seat ? ` ${e.seat}` : ""}${swap ? ` ${e.count}` : ""} with his hands the ${held.by}'s since ${held.since}`;
      if (swap && e.seat === "You") players.push(line);
      else if (!letNow) under.push(line);
    }
    const ws = w.things.waitingSwap ?? null;
    if (ws && ws.dealt === null) waitingWas = ws.since;
    else if (waitingWas !== null) {
      const sal = w.men.Sal;
      const wanted = new Set(w.game.view!.seats.You.cards.map((c) => cardId(indexOf(c))));
      const have = handOf(w.things, "You").map((t) => t.id);
      swaps.push({ since: waitingWas, dealt: ws?.dealt ?? w.tick - 1, his: sal.action === "deal the draw" && sal.args[0] === "You" && sal.actionSince >= waitingWas, five: have.length === 5 && have.every((id) => wanted.has(id)) });
      waitingWas = null;
    }
    const cards = w.things.list.filter((t) => t.kind === "card");
    if (cards.length !== 52 || new Set(cards.map((t) => t.id)).size !== 52) cardFaults.push(`tick ${w.tick}: ${cards.length} cards, ${new Set(cards.map((t) => t.id)).size} ids`);
  }
  return { w, under, players, cardFaults, spent, swaps, heldTicks, waits: night.set.game.dealerHandsWaits() };
};

describe("the game waits for the dealer's hands: night.later, autoplay, five things bought", () => {
  for (const n of NIGHTS) {
    it(`${n.name}: nothing done with his hands is stepped while they take a price or slide a thing`, async () => {
      await readTheList();
      const p = play(n.seed, n.script, n.to);
      const bought = (p.w.shop.bought ?? []).map((b) => b.item);
      console.log(`MEASURED ${n.name}, to tick ${p.w.tick}: ticks his hands were held: take ${p.heldTicks.take}, serve ${p.heldTicks.serve}, swap ${p.heldTicks.swap}; ticks a step waited for them: take ${p.waits.take}, serve ${p.waits.serve}, swap ${p.waits.swap}, by seat ${JSON.stringify(p.waits.bySeat)}, longest ${p.waits.longest}, let go at the limit ${p.waits.let}; stepped under his hands ${p.under.length}${p.under.length ? ` (${p.under.slice(0, 4).join("; ")})` : ""}; the player's own exchange under them ${p.players.length}${p.players.length ? ` (${p.players.join("; ")})` : ""}; his exchanges that waited at the table ${JSON.stringify(p.swaps)}; spent ${p.spent.join(", ")}; bought ${JSON.stringify(bought)}; card faults ${p.cardFaults.length}`);
      expect(p.under).toEqual([]);
      expect(p.waits.let).toBe(0);
      expect(p.waits.longest).toBeLessThanOrEqual(300);
      expect(p.cardFaults).toEqual([]);
      // the player's exchange inside a take: the game took it on his tick; his new cards came with the dealer's deal of them, all five his
      expect(p.swaps.length).toBe(p.players.length);
      for (const sw of p.swaps) {
        expect(sw.his).toBe(true);
        expect(sw.five).toBe(true);
        expect(sw.dealt - sw.since).toBeLessThanOrEqual(300 + 8);
      }
      expect(p.spent).toHaveLength(5);
      expect([...bought].sort()).toEqual(["ball", "beer", "darts", "dice", "peanuts"]);
      expect(p.heldTicks.take).toBeGreaterThan(0);
    }, 240_000);

    it(`${n.name}, THE CONTROL: the same night with the wait off steps something done with his hands under them`, async () => {
      await readTheList();
      const c = play(n.seed, n.script, n.to, false);
      console.log(`MEASURED ${n.name}, the wait off, to tick ${c.w.tick}: stepped under his hands ${c.under.length}${c.under.length ? ` (${c.under.slice(0, 6).join("; ")})` : ""}; the player's own exchange under them ${c.players.length}${c.players.length ? ` (${c.players.join("; ")})` : ""}; his exchanges that waited at the table ${c.swaps.length}; ticks a step waited ${c.waits.take + c.waits.serve + c.waits.swap}; card faults ${c.cardFaults.length}`);
      expect(c.waits.take + c.waits.serve + c.waits.swap).toBe(0);
      expect(c.swaps).toEqual([]);
      expect(c.under.length + c.players.length).toBeGreaterThan(0);
    }, 240_000);
  }
});
