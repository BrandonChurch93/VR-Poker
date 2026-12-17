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
// A FOLD OR AN END WHILE HIS NEW CARDS WAIT (the lead's B9315), on made worlds: the waiting exchange is forgotten
// and nothing is dealt; still in the hand, it is kept until its tick.
// THE CONTROL: each night again with the wait off (dealerHandsWaitForTest): a step done with his hands, or the
// player's exchange with nothing waiting, falls under his take or his slide.
// PRINTED, NOT ASSERTED: how many ticks a step waited, by what and by whose step (seed 2 has none of a man's).
// NOT READ HERE: his drawn hand, the stamps (tests/talk.dealintake.test.ts reads them), sound. A headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { CLEARING, dealsCards } from "../src/core/dealerwork";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type World } from "../src/core/world";
import { indexOf } from "../src/game/cards";
import type { PlayerInput } from "../src/game/game";
import { DEALER_HANDS_WAIT_MOST_TICKS, DEALER_TAKE_ACTION, dealerHandsBusy, dealerHandsHeld, dealerHandsWaitForTest, needsDealerHands } from "../src/game/dealerhands";
import { SERVE_PUSH_TICKS, servedThingOf } from "../src/scenes/sal/built/serve";
import { CHARACTERS } from "../src/scenes/sal/puppet/api";
import { makeManSystem } from "../src/scenes/sal/puppet/system";
import { serveWayOf } from "../src/scenes/table/bought";
import { cardId, handOf } from "../src/scenes/table/cards";
import { TAKE_ACTIONS } from "../src/scenes/table/handsteps";
import { swapWaiting } from "../src/scenes/table/index";
import { computeServeGate } from "../src/shop/system";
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
    w.things.waitingSwap = { seat: "You", since: 600, hand: 1, freeAt: null, dealt: null };
    expect(dealerHandsBusy(w, DEALER, 640)).toBeNull();
    expect(dealerHandsHeld(w, DEALER, 640)).toEqual({ by: "swap", since: 600 });
    w.things.waitingSwap = null;
    // another man's take of a fine is not the dealer's hands
    Object.assign(w.men.Sal, { action: "idle" });
    Object.assign(w.men.Vince, { action: DEALER_TAKE_ACTION, actionSince: 700, actionUntil: 1000 });
    expect(dealerHandsHeld(w, DEALER, 800)).toBeNull();
  });

  it("B9675: reserve the exact approach/contact boundary for the game, not for an earlier exchange", () => {
    const w = emptyWorld(config, 1);
    w.shop.takeOff = { thing: "bought.7", since: 100 };
    const touch = 100 + CLEARING.touchTicks, rest = 100 + CLEARING.restTicks;
    expect(dealerHandsHeld(w, DEALER, touch - 2)).toBeNull();
    expect(dealerHandsBusy(w, DEALER, touch - 1)).toBeNull();
    expect(dealerHandsHeld(w, DEALER, touch - 1)).toEqual({ by: "clear", since: 100 });
    for (const tick of [touch, touch + 1, rest - 1]) {
      expect(dealerHandsBusy(w, DEALER, tick)).toEqual({ by: "clear", since: 100 });
    }
    expect(dealerHandsHeld(w, DEALER, rest)).toBeNull();
    w.things.waitingSwap = { seat: "You", since: touch, hand: 1, freeAt: null, dealt: null };
    expect(dealerHandsHeld(w, DEALER, rest)).toEqual({ by: "swap", since: touch });
  });

  it("B9675: the inbox, queue and puppet keep the deal reserved across steps, not a stand pat", () => {
    const w = emptyWorld(config, 1);
    const sal = w.men.Sal;
    for (const [action, args, actual] of [
      ["deal", [], true], ["deal the draw", ["You", 2], true], ["dealer draws", [3], true],
      ["deal the draw", ["Vince", 0], false], ["dealer draws", [0], false], ["idle", [], false],
    ] as const) {
      const order = { action, args: [...args], ticks: 4 };
      expect(dealsCards(order)).toBe(actual);
      sal.inbox = [order];
      expect(computeServeGate(w).salDealing).toBe(actual);
      sal.inbox = [];
      sal.queue = [order];
      expect(computeServeGate(w).salDealing).toBe(actual);
      sal.queue = [];
      sal.action = action;
      sal.args = [...args];
      expect(computeServeGate(w).salDealing).toBe(actual);
      sal.action = "idle";
    }
    w.game.pending = { actor: "Sal", what: "deal" };
    w.tick = 200;
    w.game.nextStepTick = 208;
    expect(computeServeGate(w).dealImminent).toBe(true);
    w.game.nextStepTick = 199;
    expect(computeServeGate(w).dealImminent).toBe(false);
  });

  it("every step of the dealer's and a man's exchange need his hands; a man's ante, bet and show do not", () => {
    for (const what of ["start_hand", "shuffle", "deal", "finish_deal", "open_round", "open_draw", "call_for_cards", "name_pot", "push_pot", "end_hand", "end_night", "turn", "draw", "ante"] as const) expect(needsDealerHands(DEALER, what, DEALER)).toBe(true);
    expect(needsDealerHands("Donnie", "draw", DEALER)).toBe(true);
    expect(needsDealerHands("Vince", "draw", DEALER)).toBe(true);
    for (const what of ["ante", "match_keys", "turn", "show"] as const) expect(needsDealerHands("Donnie", what, DEALER)).toBe(false);
  });
});

describe("the player's waiting exchange is forgotten when he is no longer in that hand (B9315)", () => {
  const clock = clockNumbers(config);
  const seatOf = (o: object) => ({ name: "You", isMan: false, inHand: true, folded: false, cards: [], ...o });
  const made = (view: object | null) => {
    const w = emptyWorld(config, 1) as World;
    w.game.view = view as never;
    // his hands free and no puppet's "deal the draw": what would deal the new cards two puppet steps on
    w.things.waitingSwap = { seat: "You", since: 100, hand: 4, freeAt: 100, dealt: null };
    const cards = w.things.list.length;
    swapWaiting(w, 100 + 2 * (clock.tickHz / clock.puppetStepHz), clock);
    return { w, moved: w.things.list.length - cards + w.things.list.filter((t) => t.data.path === true).length };
  };
  for (const [name, view] of [
    ["he folded", { handNumber: 4, nightOver: false, seats: { You: seatOf({ inHand: false, folded: true }) } }],
    ["another hand is on", { handNumber: 5, nightOver: false, seats: { You: seatOf({}) } }],
    ["the night is over", { handNumber: 4, nightOver: true, seats: { You: seatOf({}) } }],
    ["no view", null],
  ] as const) {
    it(`${name}: forgotten, nothing dealt`, () => {
      const m = made(view);
      expect(m.w.things.waitingSwap).toBeNull();
      expect(m.moved).toBe(0);
    });
  }
  it("THE CONTROL: still in that hand, the same tick deals (the wait is over) and it is forgotten as dealt", () => {
    const m = made({ handNumber: 4, nightOver: false, seats: { You: seatOf({}) } });
    // no card of the game's to deal in this made world: the deal was reached (nothing left waiting), with nothing to move
    expect(m.w.things.waitingSwap).toBeNull();
    const still = emptyWorld(config, 1) as World;
    still.game.view = { handNumber: 4, nightOver: false, seats: { You: seatOf({}) } } as never;
    still.things.waitingSwap = { seat: "You", since: 100, hand: 4, freeAt: 100, dealt: null };
    swapWaiting(still, 101, clock);
    expect(still.things.waitingSwap).toEqual({ seat: "You", since: 100, hand: 4, freeAt: 100, dealt: null });
  });
});

const buy = (id: string, tick: number) => ({ tick, presses: [`shop.buy:${id}`] });

describe("a replacement deal already first in Sal's queue", () => {
  const setup = () => {
    const clock = clockNumbers(config), k = clock.tickHz / clock.puppetStepHz;
    const ctx = { config, clock, random: createRandom(18), mode: "capture" as const };
    const w = emptyWorld(config, 18);
    const sys = makeManSystem(CHARACTERS.Sal, { places: false, businessMayBegin: () => false });
    sys.init(w, ctx);
    const sal = w.men.Sal;
    sal.actionUntil = k;
    sal.queue.push({ action: "deal the draw", args: ["You", 3], ticks: 20 * k });
    // The slide was announced; the table has not created its path yet.
    w.shop.serve = { uid: "bought.1", item: "lighter", phase: "sliding", since: 0 };
    const step = (at: number) => {
      w.tick = at - 1;
      sys.step(w, stillInputs(w.tick, config), w.tick, ctx);
    };
    return { w, sal, step, k };
  };

  it.each(["during", "at release"])("retains an order received %s without displacing the draw", when => {
    const { w, sal, step, k } = setup();
    const order = { action: "call for the cards", must: true };
    if (when === "during") sal.inbox.push(order);
    step(k);
    expect(sal.action).not.toBe("deal the draw");
    expect(sal.queue[0].action).toBe("deal the draw");
    w.shop.serve = null;
    if (when === "at release") sal.inbox.push(order);
    step(2 * k);
    expect([sal.action, sal.args, sal.actionSince]).toEqual(["deal the draw", ["You", 3], 2 * k]);
    expect(sal.queue.map(r => r.action)).toEqual(["call for the cards"]);
    step(sal.actionUntil);
    expect([sal.action, sal.queue]).toEqual(["call for the cards", []]);
  });

  it("drops only the departed player's queued replacement, not the next order", () => {
    const { w, sal, step, k } = setup();
    sal.queue.push({ action: "call for the cards", args: [], ticks: 13 * k });
    w.game.view = { order: [], seats: { You: { folded: true, inHand: false } } } as never;
    step(k);
    expect([sal.action, sal.queue]).toEqual(["call for the cards", []]);
  });

  it("does not need the visitor's seat to keep an unrelated order in a partial view", () => {
    const { w, sal, step, k } = setup();
    w.shop.serve = null;
    w.game.view = { order: [], seats: {} } as never;
    sal.queue = [{ action: "call for the cards", args: [], ticks: 13 * k }];
    step(k);
    expect([sal.action, sal.queue]).toEqual(["call for the cards", []]);
  });
});

// B9869: the player can act during a purchase even when no man's move
// would be allowed. In this hand the lighter is still in the air when
// he changes three. The earlier take-off cases alone never exercise this.
describe("a three-card draw while Sal slides the lighter", () => {
  it.each(["stay", "leave"] as const)("%s after discarding during the carry", async (choice) => {
    await readTheList();
    const n = startNight({ preset: "night.later", seed: 18, autoplay: true });
    const w = n.engine.world, first = n.startTick;
    const onTable = () => handOf(w.things, "You").map(c => c.id).sort();
    const inGame = () => w.game.view!.seats.You.cards.map(c => cardId(indexOf(c))).sort();
    const k = config.clock.tickHz / config.clock.puppetStepHz;
    let swap = -1, down = -1, slide = -1, due = -1, firstFive = -1;
    let original: string[] = [], wanted: string[] = [];
    const deals = new Set<number>(), told: number[] = [], left: number[] = [], ended: string[] = [];
    const costs: string[] = [];
    n.setSource({ name: "scripted", at(tick) {
      const i = stillInputs(tick, config);
      if (tick === first + 30) i.presses.push("shop.buy:glass");
      if (tick === first + 3330) i.presses.push("shop.buy:lighter");
      if (choice === "leave" && swap >= 0 && tick === swap + 10) i.presses.push('move:{"do":"leave"}');
      return i;
    } });
    // Leaving folds at once; the night closes after Sal's goodbye.
    while (!w.game.over && w.tick < first + (choice === "leave" ? 5700 : 4200)) {
      const tick = w.tick;
      n.engine.step(1);
      const s = w.men.Sal;
      for (const e of w.game.happenings) {
        if (e.kind === "money_spent") costs.push(e.what);
        if (e.kind === "player_left") left.push(tick);
        if (e.kind === "night_ended") ended.push(e.reason);
        if (e.kind !== "cards_swapped" || e.seat !== "You") continue;
        told.push(e.count);
        swap = tick;
        original = onTable();
        wanted = inGame();
        expect(w.shop.serve).toMatchObject({ item: "lighter", phase: "sliding" });
        const lighter = servedThingOf(w.things.list, w.shop.serve);
        const way = lighter && serveWayOf(w.things.list, lighter);
        if (!way || way.byFloor) throw Error("The lighter never crossed the table");
        slide = way.fromTick;
        down = way.downTick;
        due = w.game.nextStepTick ?? -1;
      }
      if (swap < 0) continue;
      const cards = w.things.list.filter(t => t.kind === "card");
      if (cards.length !== 52 || new Set(cards.map(t => t.id)).size !== 52) throw Error(`Broken deck at ${tick}`);
      if (s.action === "deal the draw" && s.args[0] === "You" && dealsCards(s)) deals.add(s.actionSince);
      const have = onTable();
      if (tick === swap + 1) {
        expect(have).toEqual(original.filter(id => wanted.includes(id)));
        expect(w.things.waitingSwap).toMatchObject({ since: tick, dealt: null });
      }
      if (firstFive < 0 && have.some(id => !original.includes(id))) {
        firstFive = tick;
        expect(have).toEqual(wanted);
      }
    }
    expect(told).toEqual([3]);
    expect(costs).toEqual(["glass", "lighter"]);
    expect(original).toHaveLength(5);
    expect(wanted.filter(id => !original.includes(id))).toHaveLength(3);
    expect(slide).toBeLessThan(swap);
    expect(swap + 10).toBeLessThan(down);
    expect(w.things.waitingSwap == null).toBe(true);
    expect(n.set.game.dealerHandsWaits().let).toBe(0);
    const release = down + SERVE_PUSH_TICKS;
    console.log("MEASURED draw during delivery", { choice, slide, swap, down, release, deals: [...deals], firstFive, due, left });
    if (choice === "leave") {
      expect(left).toEqual([swap + 10]);
      expect(ended).toEqual(["left"]);
      expect(w.game.over).toBe(true);
      expect(deals.size).toBe(0);
      expect(firstFive).toBe(-1);
    } else {
      expect(left).toEqual([]);
      expect([...deals]).toEqual([Math.ceil((release + 1) / k) * k]);
      expect(firstFive).toBe([...deals][0]);
      expect(firstFive).toBeLessThan(due);
      expect(onTable()).toEqual(wanted);
      expect(w.shop.bought.map(b => b.item)).toEqual(costs);
    }
  }, 60_000);
});

// B9675: keep the live game at the player's draw while a seventh order needs
// room. Send ordinary scripted moves, not a made hand or an injected take-off.
// The table sees the move one tick after the game, including at exact contact.
describe("the player's draw while Sal clears the table", () => {
  const items = ["darts", "lighter", "glass", "beer", "peanuts", "ball", "hairspray"];
  const { touchTicks: touch, restTicks: rest } = CLEARING;
  const cases = [
    { age: touch - 3, move: "draw", deferred: false },
    { age: touch - 1, move: "draw", deferred: true },
    { age: touch, move: "draw", deferred: true },
    { age: rest - 3, move: "draw", deferred: true },
    { age: touch, move: "pat", deferred: false },
    { age: touch, move: "leave", deferred: true },
  ] as const;

  it.each(cases)("$move at clearance age $age", async ({ age, move, deferred }) => {
    await readTheList();
    const night = startNight({ mode: "live", preset: "night.later", seed: 1, byHands: true });
    const w = night.engine.world, shop = night.set.shop.engine();
    const down = -35 * Math.PI / 360;
    const tableCards = () => handOf(w.things, "You").map(t => t.id).sort();
    const playerCards = () => w.game.view!.seats.You.cards.map(c => cardId(indexOf(c))).sort();
    let issued = -1, sent = -1, since = -1;
    let initial: string[] = [];
    night.setSource({
      name: "scripted",
      at(tick) {
        const input = stillInputs(tick, config);
        input.head = {
          p: [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3],
          q: [Math.sin(down), 0, 0, Math.cos(down)],
        };
        if (tick >= 30 && tick < 30 + items.length) input.presses.push(...buy(items[tick - 30], tick).presses);
        const play = (action: PlayerInput) => input.presses.push("move:" + JSON.stringify(action));
        const { pending, view, stepNumber } = w.game;
        if (sent >= 0) {
          if (move === "leave" && tick === sent + 10) play({ do: "leave" });
        } else if (pending?.actor === "You" && view && issued !== stepNumber) {
          if (pending.what === "ante" || pending.what === "turn") {
            const stacks = pending.what === "ante" ? config.game.anteStacks : view.toCallDollars / config.game.stackValue;
            play(stacks ? { do: "push_stacks", stacks } : { do: "knock" });
            issued = stepNumber;
          } else if (pending.what === "draw" && w.shop.takeOff && tick - w.shop.takeOff.since === age) {
            since = w.shop.takeOff.since;
            sent = tick;
            initial = tableCards();
            play(move === "pat" ? { do: "knock" } : { do: "cards_past_line", cards: [0, 2] });
          }
        }
        return input;
      },
    });

    const swaps: [number, number][] = [], deals = new Set<number>(), left: number[] = [], charges: string[] = [];
    let total = 0, firstFive = -1, waited = false;
    while (!w.game.over && w.tick < (sent < 0 ? 13_000 : sent + 1800)) {
      night.engine.step(1);
      const { tick, things, men: { Sal } } = w;
      const cards = things.list.filter(t => t.kind === "card");
      if (cards.length !== 52 || new Set(cards.map(t => t.id)).size !== 52) throw Error(`Deck changed at ${tick}`);
      if (w.shop.takeOff && dealsCards(Sal)) throw Error(`Dealing during removal at ${tick}`);
      for (const e of w.game.happenings) {
        if (e.kind === "move_refused") throw Error(JSON.stringify(e));
        if (e.kind === "cards_swapped" && e.seat === "You") swaps.push([e.tick, e.count]);
        if (e.kind === "player_left") left.push(e.tick);
        if (e.kind === "money_spent") { charges.push(e.what); total += e.dollars; }
      }
      if (sent < 0) continue;
      if (things.waitingSwap) waited = true;
      if (Sal.action === "deal the draw" && Sal.args[0] === "You" && dealsCards(Sal)) deals.add(Sal.actionSince);
      const held = tableCards();
      if (firstFive < 0 && held.length === 5 && held.join() === playerCards().join()) firstFive = tick;
      if (move === "leave" && held.some(id => !initial.includes(id))) throw Error(`Late replacement at ${tick}`);
    }

    expect(since).toBeGreaterThan(0);
    expect(initial).toHaveLength(5);
    expect(swaps).toEqual([[sent, move === "pat" ? 0 : 2]]);
    expect(waited).toBe(deferred);
    expect(w.things.waitingSwap ?? null).toBeNull();
    expect(night.set.game.dealerHandsWaits().let).toBe(0);
    expect(shop.takeOffLog[0]).toMatchObject({ tick: since, did: "named" });
    if (age + 1 < touch) {
      expect(shop.takeOffLog[1]).toMatchObject({ tick: sent + 1, did: "called_off" });
      expect(shop.takeOffLog.some(e => e.did === "done" && e.thing === shop.takeOffLog[0].thing)).toBe(true);
    } else {
      expect(shop.takeOffLog[1]).toMatchObject({ tick: since + rest, did: "done" });
    }
    if (move === "leave") {
      expect(left).toEqual([sent + 10]);
      expect(w.game.over).toBe(true);
      expect(deals.size).toBe(0);
      expect(firstFive).toBe(-1);
      expect(charges).toEqual(items.slice(0, -1));
      expect(total).toBe(70);
      return;
    }
    expect(left).toEqual([]);
    expect(charges).toEqual(items);
    expect(total).toBe(90);
    expect(w.shop.bought).toHaveLength(items.length);
    expect(tableCards()).toEqual(playerCards());
    if (move === "pat") {
      expect(deals.size).toBe(0);
      expect(firstFive).toBe(sent + 1);
      expect(tableCards()).toEqual(initial);
    } else {
      expect(deals.size).toBe(1);
      expect(tableCards().filter(id => !initial.includes(id))).toHaveLength(2);
      if (deferred) {
        expect([...deals]).toEqual([since + rest]);
        expect(firstFive).toBe(since + rest + 1);
      } else {
        expect([...deals][0]).toBeLessThan(since + rest);
        expect(firstFive).toBe(sent + 2);
      }
    }
  });
});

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
  const heldTicks = { take: 0, serve: 0, swap: 0, clear: 0 };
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

// THE PLAYED LEAVE WHILE HIS NEW CARDS WAIT (the lead's B9315). The night is found, not pinned: seed 2 with its
// five buys is played once; where the player's own exchange waited at the table (told since S, his new cards
// dealt at D), the same night is played again with the leave pressed at S + 10. Read every tick from the press
// on: 52 cards, the waiting exchange forgotten from the tick the game has him out of the hand, and no card
// comes into his hand that was not in it at the press. THE CONTROL is the first play: without the leave the
// same reader sees his new cards come (so it can see a deal). On a base where no exchange of his waits in this
// night (no pay-first: the take is over before his draw), the row says so and asserts only that.
describe("a leave while the player's new cards wait: nothing is dealt to him after it (B9315)", () => {
  const LEAVE = 'move:{"do":"leave"}';
  const N = NIGHTS[0];
  const run = (leaveAt: number | null, from: number, to: number) => {
    const script = leaveAt === null ? N.script : [...N.script, { tick: leaveAt, presses: [LEAVE] }];
    const night = startNight({ preset: "night.later", seed: N.seed, mode: "capture", autoplay: true, script } as never);
    const w = night.engine.world as World;
    night.engine.step(from - w.tick);
    const had = new Set(handOf(w.things, "You").map((t) => t.id));
    const came: string[] = [];
    const faults: string[] = [];
    const seen: string[] = [];
    let out: number | null = null;
    let waitingAfterOut = 0;
    while (w.tick < to) {
      night.engine.step(1);
      for (const h of w.game.happenings as readonly { kind: string; tick: number }[]) if (h.kind === "player_left" || h.kind === "night_ended" || h.kind === "hand_ended") seen.push(`${h.tick} ${h.kind}`);
      const seat = w.game.view!.seats.You;
      if (out === null && (!seat.inHand || seat.folded || w.game.view!.nightOver)) out = w.tick - 1;
      else if (out !== null && w.things.waitingSwap) waitingAfterOut++;
      for (const t of handOf(w.things, "You")) if (!had.has(t.id)) { had.add(t.id); came.push(`${w.tick - 1} ${t.id}`); }
      const cards = w.things.list.filter((t) => t.kind === "card");
      if (cards.length !== 52 || new Set(cards.map((t) => t.id)).size !== 52) faults.push(`tick ${w.tick}: ${cards.length}`);
    }
    return { came, faults, seen, out, waitingAfterOut, waitingAtEnd: w.things.waitingSwap ?? null };
  };
  it("seed 2: the leave pressed 10 ticks after his exchange is told", async () => {
    await readTheList();
    const p = play(N.seed, N.script, N.to);
    if (p.swaps.length === 0) {
      console.log("MEASURED the leave row: no exchange of the player's waited at the table in seed 2 on this base; the row has no night here");
      expect(p.players).toEqual([]);
      return;
    }
    const { since, dealt } = p.swaps[0];
    expect(dealt - since).toBeGreaterThan(20);
    const control = run(null, since + 10, since + 710);
    const left = run(since + 10, since + 10, since + 710);
    console.log(`MEASURED the leave row, seed 2: his exchange told ${since}, dealt ${dealt} without a leave; THE CONTROL (no leave) from ${since + 10}: cards come into his hand ${control.came.length} (${control.came.join(", ")}); THE LEAVE pressed ${since + 10}: ${left.seen.join("; ")}; out of the hand at ${left.out}; cards come into his hand ${left.came.length}${left.came.length ? ` (${left.came.join(", ")})` : ""}; ticks a waiting exchange was still kept after it ${left.waitingAfterOut}; card faults ${left.faults.length}`);
    expect(control.came.length).toBeGreaterThan(0);
    expect(left.out).not.toBeNull();
    expect(left.came).toEqual([]);
    expect(left.waitingAfterOut).toBeLessThanOrEqual(1);
    expect(left.waitingAtEnd).toBeNull();
    expect(left.faults).toEqual([]);
  });
});
