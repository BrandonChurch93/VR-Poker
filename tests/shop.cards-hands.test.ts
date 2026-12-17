// HIS HANDS ARE THE CARDS' (the lead's B10047, Dec 17, 2026): no take-off and no reach under the table stands in
// his shuffle or his deal, due or begun.
//
// BEFORE (MEASURED on perf/shop-gate-no-room-scan 2e97702d9, the ten-orders night of tests/shop.pricebeforeroom,
// seed 1): a thing was named on tick 11472 with his shuffle due on 11476 and went off the felt through the whole
// shuffle (11480..11708: 220 ticks of both); the boombox's reach began on 11708 with his deal due on 11716 and
// stood through the deal (11720..12008: 288 ticks of both). `salDealing` is false through his shuffle.
// NOW (src/shop/system.ts salShuffles, cardsDueInTicks; src/shop/buying.ts cardsNear; src/shop/engine.ts): a
// shuffle is his hands' as a deal is. A price is asked as ever, no order changes its place, a thing he has touched
// and a reach begun go on.
//
// Rows by ticks; no wall time is asserted.
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, stillInputs, type HandInput, type InputSource, type Thing, type World } from "../src/core/world";
import { palmPointLocal } from "../src/hands/skeleton";
import { setPictureT } from "../src/scenes/table";
import { stepBought } from "../src/scenes/table/bought";
import { stepPaths } from "../src/scenes/table/cards";
import { createBuyingState, placePurchaseOrder, stepServeQueue, type ServeCap, type ServeGate } from "../src/shop/buying";
import { secondsToTicks, type ShopItemId } from "../src/shop/catalog";
import { createShopEngine } from "../src/shop/engine";
import { computeServeGate } from "../src/shop/system";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 300_000 });

// The numbers of the rule, written out: a row fails by its count if the code's numbers move.
const TOUCH = 48;
const REST = 228;
const AWAY = 196;
const WAIT = 600;
/** A reach and its slide: the ticks a reach begun now takes to set the thing down. */
const WHOLE = secondsToTicks(config.shop.reachUnderSeconds, config) + secondsToTicks(config.shop.slideAcrossSeconds, config);

describe("no reach begins in front of his shuffle or deal (src/shop/buying.ts cardsNear)", () => {
  const handTakes = { busy: false, owed: false, rollBroken: false, priceOwed: false };
  const free: ServeGate = { handTakes, salDealing: false, level1TalkActive: false, deferSpendToGame: true };
  const setup = () => {
    const buying = createBuyingState();
    const wallet = { looseStacks: 8, rolls: 0, potDollars: 0 };
    const order = placePurchaseOrder(buying, wallet, "camera", 1).order!;
    const room = { full: false };
    const cap: ServeCap = () => ({ go: [], waits: room.full });
    const step = (tick: number, gate: ServeGate) => stepServeQueue(buying, tick, gate, config, wallet, cap);
    return { buying, order, room, step };
  };
  const paidGate: ServeGate = { ...free, gameMoneySpent: [{ to: "house", stacks: 4, what: "camera" }] };

  it(`a reach and its slide are ${WHOLE} ticks`, () => {
    expect(WHOLE).toBe(228);
  });

  it("the price is asked with his shuffle running and his deal due: no price waits for the cards", () => {
    const k = setup();
    const out = k.step(2, { ...free, salShuffles: true, cardsDueInTicks: 0 });
    expect(out.spends).toEqual([{ to: "house", stacks: 4, what: "camera" }]);
    expect(k.order.phase).toBe("taking_payment");
  });

  it(`paid, his hand free: close (${WHOLE - 1}) and equal (${WHOLE}) begin no reach, one past (${WHOLE + 1}) begins it`, () => {
    const k = setup();
    k.step(2, free);
    k.step(3, paidGate);
    expect([k.order.phase, k.order.paid]).toEqual(["taking_payment", true]);
    for (const [tick, gate] of [[4, { cardsDueInTicks: 0 }], [5, { cardsDueInTicks: WHOLE - 1 }], [6, { cardsDueInTicks: WHOLE }], [7, { salShuffles: true }], [8, { salShuffles: true, cardsDueInTicks: 1_000 }]] as [number, Partial<ServeGate>][]) {
      const out = k.step(tick, { ...free, ...gate });
      expect([out.sounds, out.spends, out.events, k.order.phase, k.order.paid, k.buying.queue.length], `tick ${tick}`).toEqual([[], [], [], "taking_payment", true, 1]);
    }
    const out = k.step(9, { ...free, cardsDueInTicks: WHOLE + 1 });
    expect(out.sounds.map((s) => s.id)).toEqual(["shop.under"]);
    expect(k.order.phase).toBe("reaching_under");
  });

  it("variant O2: paid, his shuffle or deal stands past its tick (cardsLate): no reach begins, the price is still asked, and it begins on the tick the step is gone", () => {
    const k = setup();
    expect(k.step(2, { ...free, cardsLate: true }).spends).toEqual([{ to: "house", stacks: 4, what: "camera" }]);
    k.step(3, { ...paidGate, cardsLate: true });
    expect([k.order.phase, k.order.paid]).toEqual(["taking_payment", true]);
    for (let tick = 4; tick < 4 + 400; tick++) {
      const out = k.step(tick, { ...free, cardsLate: true });
      expect([out.sounds, out.spends, out.events, k.order.phase, k.order.paid, k.buying.queue.length], `tick ${tick}`).toEqual([[], [], [], "taking_payment", true, 1]);
    }
    expect(k.step(404, { ...free, cardsLate: false }).sounds.map((s) => s.id)).toEqual(["shop.under"]);
    expect(k.order.phase).toBe("reaching_under");
  });

  it("paid, far or none in wait: the reach begins as it did", () => {
    for (const gate of [{}, { cardsDueInTicks: null }, { cardsDueInTicks: 5_000 }, { salShuffles: false }] as Partial<ServeGate>[]) {
      const k = setup();
      k.step(2, free);
      k.step(3, paidGate);
      expect(k.step(4, { ...free, ...gate }).sounds.map((s) => s.id), JSON.stringify(gate)).toEqual(["shop.under"]);
      expect(k.order.phase).toBe("reaching_under");
    }
  });

  it("paid and waiting for room, the room then there: the same boundary, nothing sent away, its place kept", () => {
    const k = setup();
    placePurchaseOrder(k.buying, { looseStacks: 8, rolls: 0, potDollars: 0 }, "glass", 1);
    k.step(2, free);
    k.step(3, paidGate);
    k.room.full = true;
    k.step(4, free);
    expect([k.order.phase, k.order.paid]).toEqual(["waiting", true]);
    k.room.full = false;
    for (const [tick, gate] of [[5, { cardsDueInTicks: WHOLE - 1 }], [6, { cardsDueInTicks: WHOLE }], [7, { salShuffles: true }]] as [number, Partial<ServeGate>][]) {
      const out = k.step(tick, { ...free, ...gate });
      expect([out.sounds, out.spends, out.events, out.evictedUids ?? [], k.order.phase], `tick ${tick}`).toEqual([[], [], [], [], "waiting"]);
      expect(k.buying.queue.map((o) => [o.itemId, o.phase]), `tick ${tick}: the line`).toEqual([["camera", "waiting"], ["glass", "queued"]]);
    }
    const out = k.step(8, { ...free, cardsDueInTicks: WHOLE + 1 });
    expect(out.sounds.map((s) => s.id)).toEqual(["shop.under"]);
    expect(k.buying.queue.map((o) => [o.itemId, o.phase])).toEqual([["camera", "reaching_under"], ["glass", "queued"]]);
  });

  it("a reach begun is not held: his shuffle and deal come, the reach's clock runs and it slides", () => {
    const k = setup();
    k.step(2, free);
    k.step(3, paidGate);
    k.step(4, free);
    expect(k.order.phase).toBe("reaching_under");
    const reach = secondsToTicks(config.shop.reachUnderSeconds, config);
    for (let t = 5; t < 4 + reach; t++) {
      k.step(t, { ...free, salShuffles: true, cardsDueInTicks: 0 });
      expect([k.order.phase, k.order.phaseSinceTick], `tick ${t}`).toEqual(["reaching_under", 4]);
    }
    expect(k.step(4 + reach, { ...free, salShuffles: true, cardsDueInTicks: 0 }).sounds.map((s) => s.id)).toEqual(["shop.slide"]);
  });
});

// ---- the take-off, through the shop's engine (the night of eight of tests/shop.takeoff.test.ts, its table a stand-in) ----

const isBought = (t: Thing): boolean => !!t && t.where !== "away" && typeof t.data?.bought === "string";
const headQ = (yawDeg: number, pitchDeg: number): [number, number, number, number] => {
  const y = (yawDeg * Math.PI) / 360;
  const p = (pitchDeg * Math.PI) / 360;
  return [Math.cos(y) * Math.sin(p), Math.sin(y) * Math.cos(p), -Math.sin(y) * Math.sin(p), Math.cos(y) * Math.cos(p)];
};
const EIGHT: readonly ShopItemId[] = ["lighter", "glass", "whiskey_bottle", "peanuts", "hairspray", "beer", "ball", "quarters"];
const nightOfEight = () => {
  const shop = createShopEngine({ wallet: { looseStacks: 4_000, rolls: 0, potDollars: 0 } });
  shop.mayTakeOff = () => true;
  const w: World = emptyWorld(config, config.seed);
  setPictureT(w.things);
  const clock = clockNumbers();
  const seeing = { p: [0.1, 2.6, 2.4], q: headQ(0, -47.7) };
  let tick = 0;
  let heard = 0;
  const step = (gate?: ServeGate): void => {
    tick += 1;
    w.sound.events.length = 0;
    w.things.happened.length = 0;
    stepBought(w, tick, clock);
    stepPaths(w.things, tick);
    const named = w.shop.takeOff;
    if (named && tick >= named.since + AWAY) {
      const t = w.things.list.find((x) => x.id === named.thing);
      if (t && t.where !== "away") t.where = "away";
    }
    w.hands.head = seeing as World["hands"]["head"];
    shop.readWorld(w);
    shop.step(gate);
    heard = shop.syncWorld(w, heard);
  };
  const idle = (): boolean => w.shop.serve === null && w.shop.orders.length === 0 && shop.buying.queue.length === 0;
  for (const item of EIGHT) {
    expect(shop.buyDirect(item).order, item).not.toBeNull();
    let ran = 0;
    do { step(); ran += 1; } while (!idle() && ran < 4000);
    expect(idle(), `${item} is served`).toBe(true);
  }
  for (let i = 0; i < 400; i++) step();
  expect(w.things.list.filter(isBought)).toHaveLength(8);
  const thing = (id: string): Thing => w.things.list.find((t) => t.id === id)!;
  return { shop, w, step, thing, get tick() { return tick; } };
};

describe("the take-off and his shuffle (src/shop/engine.ts stepTheTakeOff)", () => {
  const open: ServeGate = { level1TalkActive: false, salDealing: false };
  const shuffling: ServeGate = { ...open, salShuffles: true };

  it(`in his shuffle no thing is named; one named and not yet touched is called off by it, the thing stays and the order keeps its place`, () => {
    const night = nightOfEight();
    const { shop, w, step } = night;
    shop.buyDirect("lighter");
    step();
    const waitFrom = night.tick;
    expect(shop.buying.queue[0].phase).toBe("waiting");
    for (let i = 1; i < WAIT + 100; i++) { step(shuffling); expect(w.shop.takeOff, `tick ${night.tick}: he shuffles`).toBeNull(); }
    step();
    const since = night.tick;
    expect(since).toBe(waitFrom + WAIT + 100);
    expect(w.shop.takeOff).toEqual({ thing: "bought.1", since });
    for (let age = 1; age < TOUCH - 1; age++) step();
    expect(w.shop.takeOff).toEqual({ thing: "bought.1", since });
    step(shuffling); // age TOUCH - 1: the last tick before his hand is on it
    expect(w.shop.takeOff).toBeNull();
    expect(night.thing("bought.1").where).toBe("table");
    expect(shop.takeOffLog.map((l) => [l.did, l.tick - since])).toEqual([["named", 0], ["called_off", TOUCH - 1]]);
    expect(shop.buying.queue.map((o) => [o.itemId, o.phase])).toEqual([["lighter", "waiting"]]);
    for (let i = 0; i < 50; i++) { step(shuffling); expect(w.shop.takeOff).toBeNull(); }
    step();
    expect(w.shop.takeOff).toEqual({ thing: "bought.1", since: night.tick });
  }, 120_000);

  it(`from the touch (${TOUCH} ticks) his shuffle holds nothing: the thing is away after ${REST} and the order is served`, () => {
    const night = nightOfEight();
    const { shop, w, step } = night;
    shop.buyDirect("lighter");
    step();
    for (let i = 1; i < WAIT; i++) step();
    step();
    const since = night.tick;
    expect(w.shop.takeOff).toEqual({ thing: "bought.1", since });
    for (let age = 1; age < TOUCH; age++) step();
    for (let age = TOUCH; age < REST; age++) { step(shuffling); expect(w.shop.takeOff, `age ${age}`).toEqual({ thing: "bought.1", since }); }
    step(shuffling);
    expect(w.shop.takeOff).toBeNull();
    expect(night.thing("bought.1").where).toBe("away");
    expect(shop.takeOffLog.map((l) => [l.did, l.tick - since])).toEqual([["named", 0], ["done", REST]]);
  }, 120_000);

  it("a shuffle or a deal dated before the touch: no thing is named (dealImminent), and it is named on the tick the gate opens", () => {
    const night = nightOfEight();
    const { shop, w, step } = night;
    shop.buyDirect("lighter");
    step();
    for (let i = 1; i < WAIT + 30; i++) { step({ ...open, dealImminent: true }); expect(w.shop.takeOff).toBeNull(); }
    step();
    expect(w.shop.takeOff).toEqual({ thing: "bought.1", since: night.tick });
  }, 120_000);
});

// ---- a live night: the ten orders of tests/shop.pricebeforeroom.test.ts ----

describe("a live night, seed 1, ten orders for $200 (the night of tests/shop.pricebeforeroom.test.ts)", () => {
  const EYE = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
  const down = (-35 * Math.PI) / 360;
  const head = { p: EYE, q: [Math.sin(down), 0, 0, Math.cos(down)] };

  it("no tick of a take-off or of a reach under the table in his shuffle or deal, due or begun; the gate's boundary by ticks; the same ten things for the same dollars", async () => {
    await readTheList();
    const night = startNight({ mode: "live", seed: 1, byHands: true });
    const w: World = night.engine.world;
    const shop = night.set.shop.engine();
    const order = ["darts", "lighter", "glass", "beer", "peanuts", "ball", "hairspray", "tonic", "bottle_rocket", "boombox"];
    const presses: Record<number, string> = Object.fromEntries(order.map((item, i) => [30 + i, `shop.buy:${item}`]));
    const waiting: string[] = [];
    let has: string | null = null;
    const source: InputSource = {
      name: "keys",
      at: (tick) => {
        const inputs = { ...stillInputs(tick, config), presses: waiting.splice(0) };
        inputs.head = head as typeof inputs.head;
        const rows = w.things.list as unknown as { id: string; p: number[]; where: string; data?: { bought?: string } }[];
        const first = rows.find((t) => t.data?.bought === "bought.1" && t.where !== "away");
        if (has === null && first && shop.buying.queue.every((o) => o.uid !== "bought.1" || o.phase === "delivered")) has = first.id;
        if (has) {
          const t = rows.find((x) => x.id === has);
          const palm = palmPointLocal("left");
          const closed = { pinch: 1, curl: [1, 1, 1, 1, 1], holds: has };
          const left = (t && w.hands.left.holds !== has ? { ...closed, wrist: { p: [t.p[0]! - palm[0], t.p[1]! - palm[1], t.p[2]! - palm[2]], q: [0, 0, 0, 1] } } : closed) as Partial<HandInput>;
          inputs.hands.left = { ...inputs.hands.left, ...left };
        }
        const pending = w.game.pending as { actor?: string; what?: string } | null;
        if (pending?.actor === "You" && pending.what === "stake_keys") inputs.presses.push('move:{"do":"stake_keys"}');
        return inputs;
      },
    };
    night.setSource(source);

    // Ticks of both, and what began in front of a dated shuffle or deal.
    const both = { takeOffInShuffle: [] as number[], takeOffInDeal: [] as number[], reachInShuffle: [] as number[], reachInDeal: [] as number[] };
    const began: string[] = [];
    const wrongGate: string[] = [];
    const dueSeen = { shuffle: new Set<number>(), deal: new Set<number>() };
    let shuffleTicks = 0, dealTicks = 0, dealingInShuffle = 0, notSaidInShuffle = 0;
    let logN = 0, reachWas = false, handed = -1;
    const spent: string[] = [];
    while (w.tick < 16_000 && !w.game.over && handed < 0) {
      if (presses[w.tick]) waiting.push(presses[w.tick]!);
      night.engine.step(1);
      const t = w.tick;
      const sal = w.men.Sal;
      const gate = computeServeGate(w);
      const pending = w.game.pending as { what?: string } | null;
      const due = w.game.nextStepTick;
      const cards = pending !== null && (pending.what === "shuffle" || pending.what === "deal");
      const dueIn = cards && typeof due === "number" && due >= t ? due - t : null;
      // the gate's own rows on this tick, by its ticks to the step
      if (cards && typeof due === "number") {
        if (dueIn !== null) dueSeen[pending!.what as "shuffle" | "deal"].add(dueIn);
        if (gate.dealImminent !== (dueIn !== null && dueIn < TOUCH)) wrongGate.push(`${t} ${pending!.what} in ${due - t}: dealImminent ${gate.dealImminent}`);
        if ((gate.cardsDueInTicks ?? null) !== dueIn) wrongGate.push(`${t} ${pending!.what} in ${due - t}: cardsDueInTicks ${gate.cardsDueInTicks}`);
      } else if (gate.dealImminent || typeof gate.cardsDueInTicks === "number") wrongGate.push(`${t} no shuffle or deal in wait: ${gate.dealImminent} ${gate.cardsDueInTicks}`);
      const shuffles = sal.action === "shuffle" && t < sal.actionUntil;
      const deals = sal.action === "deal" && t < sal.actionUntil;
      if (shuffles) {
        shuffleTicks++;
        if (gate.salDealing) dealingInShuffle++;
        if (gate.salShuffles !== true) notSaidInShuffle++;
      }
      if (deals) dealTicks++;
      const said = shuffles || deals || gate.salShuffles === true || w.game.happenings.some((h) => h.kind === "shuffle_started" || h.kind === "deal_started");
      const inShuffle = shuffles || gate.salShuffles === true;
      const reach = w.shop.serve?.phase === "reaching_under";
      if (w.shop.takeOff && inShuffle) both.takeOffInShuffle.push(t);
      if (w.shop.takeOff && deals) both.takeOffInDeal.push(t);
      if (reach && inShuffle) both.reachInShuffle.push(t);
      if (reach && deals) both.reachInDeal.push(t);
      for (; logN < shop.takeOffLog.length; logN++) {
        const l = shop.takeOffLog[logN]!;
        if (l.did === "named" && (said || (dueIn !== null && dueIn < TOUCH))) began.push(`${t} named ${l.thing}: ${pending?.what} in ${dueIn}, his cards ${said}`);
      }
      if (reach && !reachWas && (said || (dueIn !== null && dueIn <= WHOLE))) began.push(`${t} reach ${w.shop.serve?.item}: ${pending?.what} in ${dueIn}, his cards ${said}`);
      reachWas = reach;
      for (const h of w.game.happenings as readonly { kind: string; to?: string; what?: string; dollars?: number }[]) if (h.kind === "money_spent" && h.to === "house") spent.push(`${h.what} ${h.dollars}`);
      if (w.shop.bought.length === order.length) handed = t;
    }
    console.log(`MEASURED seed 1: ticks of both ${JSON.stringify(Object.fromEntries(Object.entries(both).map(([k, v]) => [k, v.length])))}; began in front of his cards ${JSON.stringify(began)}; his shuffle ${shuffleTicks} ticks (salDealing on ${dealingInShuffle}, salShuffles not said on ${notSaidInShuffle}), his deal ${dealTicks}; take-offs ${JSON.stringify(shop.takeOffLog.filter((l) => l.tick > 10_000).map((l) => `${l.did} ${l.tick}`))}; handed ${handed}`);
    // the night came to its cards: he shuffled and dealt, and the boundary's ticks were all there
    expect(shuffleTicks).toBeGreaterThan(0);
    expect(dealTicks).toBeGreaterThan(0);
    for (const what of ["shuffle", "deal"] as const) for (const n of [0, TOUCH - 1, TOUCH, TOUCH + 1]) expect(dueSeen[what].has(n), `a tick with his ${what} in ${n}`).toBe(true);
    expect(wrongGate.slice(0, 5), "the gate's dealImminent and cardsDueInTicks, by the ticks to his shuffle or deal").toEqual([]);
    expect(dealingInShuffle, "salDealing through his shuffle: it deals no card").toBe(0);
    expect(notSaidInShuffle, "ticks of his shuffle the gate did not say").toBe(0);
    // THE RULE
    expect(both.takeOffInShuffle.length, "ticks of a take-off in his shuffle").toBe(0);
    expect(both.takeOffInDeal.length, "ticks of a take-off in his deal").toBe(0);
    expect(both.reachInShuffle.length, "ticks of a reach under the table in his shuffle").toBe(0);
    expect(both.reachInDeal.length, "ticks of a reach under the table in his deal").toBe(0);
    expect(began, "named or reached in front of a dated shuffle or deal").toEqual([]);
    // the same things for the same dollars, none left, none given back
    expect(handed, "the boombox is handed over").toBeGreaterThan(0);
    expect(spent).toEqual(order.map((item) => `${item} ${shop.buying.purchaseHistory.find((p) => p.itemId === item)!.priceDollars}`));
    expect(spent.reduce((sum, s) => sum + Number(s.split(" ")[1]), 0)).toBe(200);
    expect(w.shop.bought.map((b) => b.item)).toEqual(order);
    expect(shop.fullOrders, "dropped by the guard").toEqual([]);
    expect(shop.shortOrders, "left for want of dollars").toEqual([]);
    expect(shop.givenBack, "given back").toEqual([]);
    expect(w.game.view?.seats?.You?.dollars).toBe(0);
    expect(shop.takeOffLog.filter((l) => l.did !== "named" && l.did !== "done"), "take-offs that ended any way but done").toEqual([]);
  });
});
