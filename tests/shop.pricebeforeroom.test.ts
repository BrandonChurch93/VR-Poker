// THE PRICE BEFORE THE ROOM, FOR AN ORDER A CALLED ANTE COULD LEAVE SHORT (the lead's B8832 and B8838, Dec 16, 2026).
// "The money on the felt, not the unposted ante, is spendable per kit/13, but an item must not be removed for an
// order left unserved. Prefer authorizing/collecting before an irreversible cap removal over guessing whether an
// ante will arrive."
//
// BEFORE (MEASURED on e98237df, tests/shop.takeoff-table row (6): a full room, the head on the table, a player
// who never puts in his ante, 50 dollars, a boombox at 50): nothing was named for the order, the guard dropped it
// with TABLE'S FULL, no dollar was asked, and the night never came to its keys.
// NOW (src/shop/takeoff.ts "price"; src/shop/buying.ts ServeGate.priceBeforeRoomFor): on the tick a thing would be
// named the price is asked instead. Paid, the take-off runs for an order paid for. Short, or refused by the game,
// the order leaves with nothing gone from the table.
//
// The rows read the queue, the spends asked and the game's own happenings, by ticks. No wall time is asserted.
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { dealsCards } from "../src/core/dealerwork";
import { stillInputs, type HandInput, type InputSource, type World } from "../src/core/world";
import { palmPointLocal } from "../src/hands/skeleton";
import { SHOP_ITEMS } from "../src/shop";
import { createBuyingState, guardClockTicks, placePurchaseOrder, settleTakingPayment, stepServeQueue, type BuyingState, type PlayerWallet, type ServeCap, type ServeGate, type ServeStepOutput } from "../src/shop/buying";
import { capCall, standingOrders } from "../src/shop/cap";
import { TAKE_OFF } from "../src/shop/takeoff";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 300_000 });

const priceOf = (id: string): number => SHOP_ITEMS.find((i) => i.id === id)!.price;

describe("a full table while Sal takes a price (B9598)", () => {
  const setup = () => {
    const buying = createBuyingState();
    const wallet = { looseStacks: 8, rolls: 0, potDollars: 0 };
    const order = placePurchaseOrder(buying, wallet, "camera", 1).order!;
    const head = { p: [0, 1, 2], q: [0, 1, 0, 0] };
    const room = Array.from({ length: 8 }, (_, i) => {
      const id = "bought." + (i + 10);
      return { id, data: { bought: id, path: i === 4 }, p: [0, 1, 0], heldBy: i === 0 ? "left" : null,
        where: i === 1 ? "man" : i === 2 ? "air" : "table", asleep: i !== 3 };
    });
    const cap: ServeCap = (_, ignoreHead) => {
      expect(ignoreHead).not.toBe(true);
      return capCall(standingOrders(room, head), 1, () => false);
    };
    const handTakes = { busy: false, owed: false, room: true, rollBroken: false, priceOwed: false };
    const free = { handTakes, salDealing: false, level1TalkActive: false, deferSpendToGame: true };
    const paid = { ...free, gameMoneySpent: [{ to: "house", stacks: 4, what: "camera" }] };
    const collecting = { ...free, collectingPrice: true, handTakes: { ...handTakes, busy: true, owed: true, priceOwed: true } };
    const step = (tick: number, gate: ServeGate) => stepServeQueue(buying, tick, gate, config, wallet, cap);
    const settle = (tick: number, gate: ServeGate) => settleTakingPayment(buying, tick, gate, cap);
    const lookBack = () => { head.q = [0, 0, 0, 1]; };
    expect(step(2, free).spends).toEqual([{ to: "house", stacks: 4, what: "camera" }]);
    return { order, buying, paid, free, collecting, room, step, settle, lookBack };
  };

  it("only a live collection can clear space; two settlements in one tick name the oldest unseen resting order once, without reaching early", () => {
    const k = setup();
    expect(k.step(3, k.paid).evictedUids).toEqual([]);
    expect(k.step(4, { ...k.collecting, collectingPrice: false }).evictedUids).toEqual([]);
    expect(k.settle(5, k.collecting).evictedUids).toEqual(["bought.15"]);
    const same = k.step(5, k.collecting);
    expect([same.evictedUids, same.sounds, same.spends, k.order.phase]).toEqual([[], [], [], "taking_payment"]);
    k.room.splice(5, 1); // the table acts on the one-tick gone row
    k.lookBack();
    expect(k.step(6, k.collecting).evictedUids).toEqual([]);
    expect(k.step(7, { ...k.free, salDealing: true }).sounds).toEqual([]);
    expect(k.step(8, { ...k.free, level1TalkActive: true }).sounds).toEqual([]);
    expect(k.step(9, k.free).sounds.map(s => s.id)).toEqual(["shop.under"]);
    expect(k.order.phase).toBe("reaching_under");
  });

  it("a glance at the price request cannot evict anything in view; the night refunds the $40 once", () => {
    const k = setup();
    k.lookBack();
    expect(k.step(3, k.paid).evictedUids).toEqual([]);
    expect(k.step(4, k.collecting).evictedUids).toEqual([]);
    expect(k.step(5, k.free).evictedUids).toEqual([]);
    expect([k.order.phase, k.order.paid]).toEqual(["waiting", true]);
    const end = { ...k.free, nightOver: true };
    expect(k.step(6, end).givenBack?.map(g => g.dollars)).toEqual([40]);
    expect(k.step(7, end).givenBack ?? []).toEqual([]);
    expect(k.buying.queue).toEqual([]);
  });

  it("a refused spend or a night ending with the debit never makes room", () => {
    const refused = setup();
    const no = refused.step(3, { ...refused.collecting, gameSpendRefused: true });
    expect([no.evictedUids, no.events, refused.buying.queue]).toEqual([[], ["buy.short"], []]);
    const last = setup();
    const end = last.step(3, { ...last.paid, nightOver: true });
    expect([end.evictedUids, end.givenBack?.map(g => g.dollars), last.buying.queue]).toEqual([[], [40], []]);
  });
});

describe("shop.pricebeforeroom: the queue alone (src/shop/buying.ts), the gate and the cap given by hand", () => {
  const gate = (g: Partial<ServeGate> = {}): ServeGate => ({ level1TalkActive: false, salDealing: false, deferSpendToGame: true, anteOwedDollars: 10, ...g });
  const cameraSpent = { gameMoneySpent: [{ to: "house", stacks: 4, what: "camera" }] };
  /** A camera at 40 dollars, the player's dollars at 40, the room full: the cap waits until `room` is set. */
  const begin = (stacks = 4) => {
    const buying: BuyingState = createBuyingState();
    const wallet: PlayerWallet = { looseStacks: stacks, rolls: 0, potDollars: 0 };
    const made = placePurchaseOrder(buying, wallet, "camera", 10);
    expect(made.order).not.toBeNull();
    const k = {
      buying,
      wallet,
      room: false,
      spends: [] as ServeStepOutput["spends"][number][],
      gone: [] as string[],
      orderId: made.order!.orderId,
      step: (tick: number, g: Partial<ServeGate> = {}): ServeStepOutput => {
        const cap: ServeCap = () => ({ go: [], waits: !k.room });
        const out = stepServeQueue(buying, tick, gate(g), config, wallet, cap);
        k.spends.push(...out.spends);
        k.gone.push(...out.evictedUids, ...out.delivered.flatMap((d) => d.evictedUids));
        return out;
      },
    };
    // It waits for room from tick 11, unpaid, nothing asked of the game.
    for (let t = 11; t < 611; t++) k.step(t);
    expect(buying.queue.map((o) => `${o.phase}:${o.paid}:${o.phaseSinceTick}`)).toEqual(["waiting:false:11"]);
    expect(k.spends).toEqual([]);
    return k;
  };

  it("the price is asked once on the tick the take-off says so; the game takes it; paid, the order waits for room since the tick it first waited; no second spend however long; the reach begins when the room is made, and one thing is handed over", () => {
    const k = begin();
    const asked = k.step(611, { priceBeforeRoomFor: k.orderId });
    expect(asked.spends).toEqual([{ stacks: 4, to: "house", what: "camera" }]);
    expect(k.buying.queue[0]!.phase).toBe("taking_payment");
    const paid = k.step(612, cameraSpent);
    expect(paid.sounds, "no reach: the room is not made").toEqual([]);
    expect(k.buying.queue.map((o) => `${o.phase}:${o.paid}:${o.phaseSinceTick}`)).toEqual(["waiting:true:11"]);
    // the take-off runs for it (228 ticks and more): the gate may say the price again, nothing is asked twice
    for (let t = 613; t < 913; t++) {
      const out = k.step(t, t % 2 === 0 ? { priceBeforeRoomFor: k.orderId } : { takeOffRuns: true, takeOffFor: k.orderId });
      expect(out.spends, `tick ${t}`).toEqual([]);
      expect(out.sounds, `tick ${t}`).toEqual([]);
    }
    k.room = true;
    expect(k.step(913).sounds.map((s) => s.id)).toEqual(["shop.under"]);
    let delivered = 0;
    for (let t = 914; t < 1300; t++) delivered += k.step(t).delivered.length;
    expect(delivered, "one thing handed over").toBe(1);
    expect(k.spends, "the price asked once").toEqual([{ stacks: 4, to: "house", what: "camera" }]);
    expect(k.gone, "nothing sent away").toEqual([]);
  });

  it("keeps the first room wait, but not the time Sal is collecting the price, on the 1,800-tick guard", () => {
    const k = begin();
    const order = k.buying.queue[0]!;
    const handTakes = { busy: false, owed: false, room: true, rollBroken: false, priceOwed: false };
    k.step(611, { priceBeforeRoomFor: k.orderId, handTakes });
    expect(guardClockTicks(order, 611)).toBe(601);
    k.step(612, { ...cameraSpent, handTakes });
    for (let tick = 613; tick <= 2611; tick++) {
      k.step(tick, { handTakes: { ...handTakes, priceOwed: true } });
      expect(guardClockTicks(order, tick)).toBe(601);
    }
    expect(order.phase).toBe("taking_payment");
    k.step(2612, { handTakes });
    expect([order.phase, order.phaseSinceTick, order.paid]).toEqual(["waiting", 11, true]);
    expect(guardClockTicks(order, 2612)).toBe(602);
    expect(k.gone).toEqual([]);
    expect(k.spends).toHaveLength(1);
  });

  it("the game refuses the spend (the ante took the dollars first): the order leaves with buy.short, not paid, nothing gone, nothing given back, and nothing is served after", () => {
    const k = begin();
    expect(k.step(611, { priceBeforeRoomFor: k.orderId }).spends).toHaveLength(1);
    const refused = k.step(612, { gameSpendRefused: true, anteOwedDollars: 0 });
    expect(refused.events).toEqual(["buy.short"]);
    expect(refused.short?.map((s) => s.itemId)).toEqual(["camera"]);
    expect(refused.givenBack ?? []).toEqual([]);
    expect(k.buying.queue).toEqual([]);
    k.room = true;
    for (let t = 613; t < 1300; t++) {
      const out = k.step(t);
      expect(out.sounds, `tick ${t}`).toEqual([]);
      expect(out.delivered, `tick ${t}`).toEqual([]);
    }
    expect(k.gone).toEqual([]);
  });

  it("the ante was put in before the tick: the dollars are under the price when the price would be asked; no spend is asked, the order leaves with buy.short and nothing has gone", () => {
    const k = begin();
    k.wallet.looseStacks = 3;
    const out = k.step(611, { priceBeforeRoomFor: k.orderId, anteOwedDollars: 0 });
    expect(out.spends).toEqual([]);
    expect(out.events).toEqual(["buy.short"]);
    expect(k.buying.queue).toEqual([]);
    expect(k.gone).toEqual([]);
  });

  it("the night ends with the price taken and the room not yet made: the price is given back once, the order leaves, and nothing is given back or served on any later tick", () => {
    const k = begin();
    k.step(611, { priceBeforeRoomFor: k.orderId });
    k.step(612, cameraSpent);
    const end = k.step(700, { nightOver: true });
    expect(end.givenBack?.map((g) => `${g.itemId} ${g.stacks} ${g.dollars} ${g.phase}`)).toEqual(["camera 4 40 waiting"]);
    expect(k.buying.queue).toEqual([]);
    for (let t = 701; t < 900; t++) {
      const out = k.step(t, { nightOver: true });
      expect(out.givenBack ?? [], `tick ${t}`).toEqual([]);
      expect(out.sounds, `tick ${t}`).toEqual([]);
    }
    expect(k.spends).toHaveLength(1);
  });

  it("with no word from the take-off the order waits unpaid, as before: nothing is asked while the cap has no room", () => {
    const k = begin();
    for (let t = 611; t < 1500; t++) expect(k.step(t).spends, `tick ${t}`).toEqual([]);
    expect(k.buying.queue.map((o) => `${o.phase}:${o.paid}`)).toEqual(["waiting:false"]);
  });
});

describe("shop.pricebeforeroom: a live night, the table's own mayTakeOff (the night of tests/shop.takeoff-table row (6): his left hand holds a dart of the first order)", () => {
  const EYE = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
  const down = (-35 * Math.PI) / 360;
  const head = { p: EYE, q: [Math.sin(down), 0, 0, Math.cos(down)] };

  it("seed 1, ten orders for $200: Sal takes the last $50, deals the keys hand, makes room once and brings the boombox", async () => {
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
        // the left hand takes a dart of the first order once it is handed over and never lets go (row (6))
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
    let ante = 0;
    const stepWas = shop.step.bind(shop);
    shop.step = (gate) => {
      ante = gate?.anteOwedDollars ?? 0;
      return stepWas(gate);
    };
    const seen: string[] = [];
    const spent: { tick: number; what: string; dollars: number; anteOwed: number; dollarsBefore: number; standing: number; named: number }[] = [];
    let dollarsWas = w.game.view?.seats?.You?.dollars ?? 0;
    let anteWas = 0;
    let namedWas = 0;
    let handed = -1;
    let physicalPrice = 0, lastTouch = -1, reach = -1;
    let dealFrom = -1, dealUntil = -1;
    const overlap: number[] = [];
    while (w.tick < 16_000 && !w.game.over && handed < 0) {
      if (presses[w.tick]) waiting.push(presses[w.tick]!);
      night.engine.step(1);
      const sal = w.men.Sal;
      if (sal.action === "deal") {
        dealFrom = sal.actionSince;
        dealUntil = sal.actionUntil;
      }
      if (w.shop.takeOff && (dealsCards(sal) || sal.inbox.some(dealsCards) || sal.queue.some(dealsCards) ||
          w.game.happenings.some(h => h.kind === "deal_started" || h.kind === "deal_done"))) overlap.push(w.tick);
      for (const take of w.things.owedTakes ?? []) {
        if (take.kind !== "purchase" || take.what !== "boombox" || take.tick <= lastTouch) continue;
        expect(take.hand).toBe("Sal");
        lastTouch = take.tick;
        physicalPrice += take.things.length * config.game.stackValue;
      }
      if (w.shop.serve?.item === "boombox" && w.shop.serve.phase === "reaching_under" && reach < 0) reach = w.tick;
      for (const h of w.game.happenings as readonly { kind: string; to?: string; what?: string; dollars?: number }[]) {
        if (h.kind === "money_spent" && h.to === "house") {
          seen.push(`money_spent ${h.what}`);
          spent.push({ tick: w.tick, what: String(h.what), dollars: Number(h.dollars), anteOwed: anteWas, dollarsBefore: dollarsWas, standing: w.things.list.filter((t) => t.where !== "away" && typeof t.data?.bought === "string").length, named: namedWas });
        } else if (h.kind === "out_of_money" || h.kind === "keys_offered" || h.kind === "keys_staked") seen.push(h.kind);
      }
      dollarsWas = w.game.view?.seats?.You?.dollars ?? 0;
      namedWas = shop.takeOffLog.filter((l) => l.did === "named").length; // named up to the tick before the game takes the price (the game steps before the shop: on the price's own tick the shop names after it)
      anteWas = ante; // the ante the shop was told on the tick the price was asked (the game takes it one tick later)
      if (w.shop.bought.length === order.length) handed = w.tick;
    }
    const last = spent[spent.length - 1]!;
    const namedForIt = shop.takeOffLog.filter((l) => l.did === "named" && l.tick >= last.tick);
    console.log(`MEASURED seed 1, live, the ante never put in: ${spent.map((s) => `${s.what} ${s.dollars} on ${s.tick} (ante owed ${s.anteOwed}, ${s.dollarsBefore} dollars before, ${s.standing} standing)`).join("; ")}. The boombox: a thing named on ${namedForIt.map((l) => `${l.tick} ${l.thing}`).join(", ")}, handed over on ${handed}. The take-off: ${shop.takeOffLog.map((l) => `${l.tick} ${l.did} ${l.thing}`).join("; ")}.`);
    expect(seen).toEqual([...order.map((item) => `money_spent ${item}`), "out_of_money", "keys_offered", "keys_staked"]);
    expect(spent.map((s) => s.dollars)).toEqual(order.map(priceOf));
    // THE TENTH: an ante called and not put in, the dollars at the price, the room full on the tick of its price
    expect(last.what).toBe("boombox");
    expect(last.anteOwed, "the ante the game has called, not put in").toBe(config.game.anteStacks * config.game.stackValue);
    expect(last.dollarsBefore, "his dollars before the price").toBe(priceOf("boombox"));
    expect(last.standing, "all eight stand on the tick the price is taken: nothing went for an order not paid for").toBe(8);
    expect(physicalPrice).toBe(priceOf("boombox"));
    expect(lastTouch).toBeGreaterThan(last.tick);
    expect(namedForIt, "one thing makes room for the paid order").toHaveLength(1);
    const named = namedForIt[0]!;
    expect(dealFrom).toBeGreaterThan(lastTouch);
    expect(dealUntil).toBeGreaterThan(dealFrom);
    expect(overlap, "neither the request nor the actual deal can share the reaching arm").toEqual([]);
    expect(named.tick).toBeGreaterThanOrEqual(dealUntil);
    expect(named.tick, "he takes the money before taking a thing off").toBeGreaterThan(lastTouch);
    expect(named.thing, "the player keeps the dart").not.toBe(has);
    expect(w.hands.left.holds).toBe(has);
    const removed = shop.takeOffLog.find(l => l.did === "done" && l.thing === named.thing && l.orderId === named.orderId);
    expect(removed?.tick, "a real take-off, not a visible disappearance").toBe(named.tick + TAKE_OFF.restTicks);
    expect(reach).toBeGreaterThanOrEqual(removed!.tick);
    expect(handed).toBeGreaterThan(reach);
    expect(shop.takeOffLog.filter((l) => l.did === "named").length - namedForIt.length, "things named before its price were named for the orders before it").toBe(last.named);
    expect(handed, "the boombox is handed over").toBeGreaterThan(last.tick);
    expect(w.shop.bought.map((b) => b.item)).toEqual(order);
    expect(shop.fullOrders, "dropped by the guard").toEqual([]);
    expect(shop.shortOrders, "left for want of dollars").toEqual([]);
    expect(shop.givenBack, "given back").toEqual([]);
    expect(w.game.view?.seats?.You?.dollars, "the game's count of his dollars").toBe(0);
    expect(w.shop.card.dollars, "the card's dollars").toBe(0);
    expect(shop.takeOffLog.filter((l) => l.did !== "named" && l.did !== "done"), "take-offs that ended any way but done").toEqual([]);
  });
});
