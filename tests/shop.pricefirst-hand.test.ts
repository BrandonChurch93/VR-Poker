// SAL'S HAND TAKES THE PRICE BEFORE HE REACHES UNDER (the lead's B9264, B9266 and B9278, Dec 16, 2026).
//
// kit/13-SHOP.md, section 4: "Buy takes the price from the player's money on the table, in stacks ... Sal reaches
// over and takes them, breaks a roll and gives change when he has to, reaches under his side of the table ... and
// slides the thing across the felt".
//
// BEFORE (MEASURED on lead/gameplay 638c02e656, night.first, seed 1987, shop.buy:hairspray pressed on tick 3940):
// the debit on 3942, the reach begun on that same tick, the slide 4091 to 4170, his "take the money" begun 4236,
// his touch on 4356: the thing lay 186 ticks before the money left the felt. Three rules made it so: the table
// gave a held order's price no aim (src/scenes/table/owed.ts, trackOrders), the dealer takes no price in a serve,
// and the shop's reach began on the debit's own tick.
// NOW the paid order stays `taking_payment`, in `held` and in `orders` (B9321: the plate), in no `serve`, until his hand has taken
// the stacks and his take (or his break of a roll) is at its own end; then it begins as any order.
//
// What these rows hold, by ticks only (seconds are printed, never asked):
//   - a night, one thing: every stack of the price is taken by his touch before the reach begins; the reach and
//     the slide have no tick of his take or his break in them; one debit, one thing, the order held throughout
//   - a night, four things, the last paid out of a broken roll: the same for each; the last's price is the one
//     stack that lay and then the change, two touches, both before its reach
//   - the shop alone (the controls): with no hand at the table the reach begins on the debit's tick as before;
//     with a stack lying free it waits, through his body's action, through a line and a deal, and no longer than
//     SHOP_WAIT_LIMIT_SECONDS for a price his hand never comes to; no second debit, no order behind it asked;
//     a night that ends while it waits gives the price back once
// What is NOT here: the way back of stacks already in his hand when a night ends before the thing is handed over
// (the joiner's, B9280); the drawn body; a headset (UNKNOWN: nothing here is called MET).
import { beforeAll, describe, expect, it, vi } from "vitest";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld, type World } from "../src/core/world";
import { createShopEngine } from "../src/shop";
import type { ServeGate } from "../src/shop/buying";
import { SHOP_WAIT_LIMIT_SECONDS } from "../src/shop/cap";
import { computeServeGate } from "../src/shop/system";
import { readTheList } from "../src/sound/testing/listread";

const SEED = 1987;
const TAKE = "take the money";
const BREAK = "break a roll";

interface Bought {
  uid: string;
  what: string;
  stacks: number;
  /** The game's debit. */
  debit: number;
  /** His touches for this price: the tick, the stacks taken, the stacks left. */
  touches: { tick: number; n: number; left: number }[];
  /** The first tick the shop says its reach, its slide, and the tick it is the player's. */
  reach: number | null;
  slide: number | null;
  lies: number | null;
  /** Ticks, debit to reach, on which the order was not held as the contract says. */
  notHeld: number[];
  /** Ticks, reach to lying, on which his body was in a take or a break. */
  handElsewhere: number[];
  /** His body's action on the tick the price was asked (the tick before the game's debit; the shop's gate reads that tick's body). */
  askedIn: string;
}

/** One walk through a night: what each debit of the house's came to. */
const readNight = (presses: readonly (readonly [number, string])[], ticks: number): { bought: Bought[]; debits: number; rollBroken: number[]; breaks: [number, number][]; owedLeft: number; out: number } => {
  const take = makeWorldTake({ preset: "night.first", seed: SEED, ticks, script: presses.map(([tick, id]) => ({ tick, presses: [`shop.buy:${id}`] })) } as Parameters<typeof makeWorldTake>[0]);
  const bought: Bought[] = [];
  const rollBroken: number[] = [];
  const breaks: [number, number][] = [];
  let debits = 0;
  let lastTouch = -1;
  let last: World | null = null;
  const acts: string[] = [];
  for (let t = 0; t <= ticks; t++) {
    const w = worldAt(take, t) as World;
    last = w;
    const sal = w.men.Sal;
    acts.push(sal.action);
    const inTake = (sal.action === TAKE || sal.action === BREAK) && t < sal.actionUntil;
    if (sal.action === BREAK && !breaks.some(([a]) => a === sal.actionSince)) breaks.push([sal.actionSince, sal.actionUntil]);
    else if (sal.action === BREAK) breaks.find(([a]) => a === sal.actionSince)![1] = sal.actionUntil;
    for (const h of w.game.happenings as readonly { kind: string; to?: string; what?: string; stacks?: number }[]) {
      if (h.kind === "roll_broken") rollBroken.push(t);
      if (h.kind !== "money_spent" || h.to !== "house") continue;
      debits++;
      const held = (w.shop.held ?? []).find((o) => o.item === h.what && !bought.some((b) => b.uid === o.uid));
      bought.push({ uid: held?.uid ?? "", what: String(h.what), stacks: Number(h.stacks), debit: t, touches: [], reach: null, slide: null, lies: null, notHeld: [], handElsewhere: [], askedIn: acts[t - 1] ?? "" });
    }
    // A touch is said on its own tick only; the oldest price of that thing not yet taken whole is the one it pays.
    for (const taken of w.things.owedTakes ?? []) {
      if (taken.kind !== "purchase" || taken.tick <= lastTouch) continue;
      const b = bought.find((x) => x.what === taken.what && x.touches.reduce((n, y) => n + y.n, 0) < x.stacks);
      if (b) b.touches.push({ tick: taken.tick, n: taken.things.length, left: taken.left });
    }
    for (const taken of w.things.owedTakes ?? []) lastTouch = Math.max(lastTouch, taken.tick);
    for (const b of bought) {
      const serve = w.shop.serve?.uid === b.uid ? w.shop.serve : null;
      if (b.reach === null && serve?.phase === "reaching_under") b.reach = t;
      if (b.slide === null && serve?.phase === "sliding") b.slide = t;
      if (b.lies === null && (w.shop.bought ?? []).some((o) => o.uid === b.uid)) b.lies = t;
      if (b.reach === null && t > b.debit) {
        const held = (w.shop.held ?? []).some((o) => o.uid === b.uid);
        const inLine = (w.shop.orders ?? []).some((o) => o.uid === b.uid);
        if (!held || !inLine || w.shop.serve?.uid === b.uid) b.notHeld.push(t);
      }
      if (b.reach !== null && b.lies === null && inTake) b.handElsewhere.push(t);
    }
  }
  const things = last!.things;
  return { bought, debits, rollBroken, breaks, owedLeft: (things.owed ?? []).reduce((n, r) => n + r.stacks, 0), out: things.list.filter((x) => x.kind === "stack" && x.data.owedKind === "purchase").length };
};

const sayOf = (b: Bought): string =>
  `${b.what} (${b.uid}): debit ${b.debit}, touches ${b.touches.map((x) => `${x.tick} (${x.n}, ${x.left} left)`).join(", ") || "none"}, reach ${b.reach}, slide ${b.slide}, lies ${b.lies}` +
  `, asked with his body in "${b.askedIn}"` +
  (b.lies !== null ? ` (${((b.lies - b.debit) / config.clock.tickHz).toFixed(2)} s after the debit, a measure)` : "");

const paidBeforeReach = (b: Bought): void => {
  const lastTouch = b.touches[b.touches.length - 1];
  expect(b.uid, `${b.what}: the debit's order is in world.shop.held on the debit's tick`).not.toBe("");
  expect(b.touches.reduce((n, x) => n + x.n, 0), `${b.what}: every stack of the price was taken by his touch: ${sayOf(b)}`).toBe(b.stacks);
  expect(lastTouch?.left, `${b.what}: nothing of the price is left after his last touch`).toBe(0);
  expect(b.reach, `${b.what}: he reached for it`).not.toBeNull();
  expect(lastTouch!.tick, `${b.what}: the money left the felt before the reach began: ${sayOf(b)}`).toBeLessThan(b.reach!);
  expect(b.slide, `${b.what}: it slid`).not.toBeNull();
  expect(b.lies, `${b.what}: it is the player's`).not.toBeNull();
  expect(b.notHeld, `${b.what}: from the debit to the reach it is held and an order still (the plate's ORDERED), in no serve`).toEqual([]);
  expect(b.handElsewhere, `${b.what}: no tick of the reach or the slide has his body in a take or a break`).toEqual([]);
  // B9375: no price is asked while his body is still in the "serve" of the thing before.
  expect(b.askedIn, `${b.what}: asked with his body out of any serve: ${sayOf(b)}`).not.toBe("serve");
};

describe("shop.pricefirst-hand: a night, one thing bought from the seat (night.first, seed 1987, the hairspray on tick 3940)", () => {
  vi.setConfig({ testTimeout: 900_000 });
  beforeAll(async () => { await readTheList(); });
  it("his hand takes both stacks, his take ends, and only then he reaches under and slides it; one debit, one thing", () => {
    const night = readNight([[3940, "hairspray"]], 4700);
    for (const b of night.bought) console.log(`[pricefirst] ${sayOf(b)}`);
    expect(night.debits, "one debit").toBe(1);
    expect(night.bought.map((b) => b.what)).toEqual(["hairspray"]);
    paidBeforeReach(night.bought[0]!);
    expect(night.owedLeft, "no money is owed to his hand at the end").toBe(0);
    expect(night.out, "the stacks his hand took for a price: the price, no more").toBe(night.bought[0]!.stacks);
  });
});

describe("shop.pricefirst-hand: a night, four things, the last paid out of a broken roll (night.first, seed 1987)", () => {
  vi.setConfig({ testTimeout: 900_000 });
  beforeAll(async () => { await readTheList(); });
  it("each price is taken whole before its own reach, one debit at a time; the last waits for the change and takes it too", () => {
    const night = readNight([[3940, "camera"], [3941, "boombox"], [3942, "boombox"], [3943, "extinguisher"]], 7800);
    for (const b of night.bought) console.log(`[pricefirst] ${sayOf(b)}`);
    console.log(`[pricefirst] roll broken on ${night.rollBroken.join(", ") || "no tick"}; his breaks ${night.breaks.map(([a, b]) => `${a} to ${b}`).join(", ") || "none"}`);
    expect(night.bought.map((b) => b.what), "four debits, in the order pressed").toEqual(["camera", "boombox", "boombox", "extinguisher"]);
    expect(night.debits).toBe(4);
    for (const b of night.bought) paidBeforeReach(b);
    // One debit at a time: no price is asked before the thing before it lies.
    for (let i = 1; i < night.bought.length; i++) expect(night.bought[i]!.debit, `${night.bought[i]!.what}: asked after ${night.bought[i - 1]!.what} lay`).toBeGreaterThanOrEqual(night.bought[i - 1]!.lies!);
    const last = night.bought[3]!;
    expect(night.rollBroken, "the roll is broken for the last price, on its debit's tick").toContain(last.debit);
    expect(last.touches.length, "the stack that lay and the change that came were two touches, both before the reach").toBeGreaterThanOrEqual(2);
    // B9375: his "break a roll" is made for the roll the game broke (BEFORE, MEASURED on 13440104: the last price was
    // asked with his body still in the serve of the thing before, roll broken on 5970, "his breaks none").
    expect(night.breaks.length, "his body breaks the roll: one break of his, begun after the game's").toBe(1);
    expect(night.breaks[0]![0]).toBeGreaterThanOrEqual(last.debit);
    // That break has no tick of any reach or slide in it.
    for (const [a, b] of night.breaks) for (const x of night.bought) expect(x.reach! >= b || x.lies! <= a, `${x.what}: reach ${x.reach} to ${x.lies} against his break ${a} to ${b}`).toBe(true);
    expect(night.owedLeft).toBe(0);
    expect(night.out).toBe(night.bought.reduce((n, b) => n + b.stacks, 0));
  });
});

describe("shop.pricefirst-hand: the shop alone (controls)", () => {
  const idleWorld = (tick: number): World => {
    const world: World = emptyWorld(config, config.seed, "capture", "hand.before-draw");
    world.tick = tick;
    return world;
  };
  const idle = (tick: number): ServeGate => computeServeGate(idleWorld(tick), config);
  const hand = (over: Partial<NonNullable<ServeGate["handTakes"]>>): NonNullable<ServeGate["handTakes"]> => ({ owed: false, room: false, busy: false, rollBroken: false, ...over });
  const LIMIT = Math.round(SHOP_WAIT_LIMIT_SECONDS * config.clock.tickHz);
  /** A glass ordered, its price asked on the first step: the shop at the tick the game answers. */
  const asked = (second?: "beer") => {
    const shop = createShopEngine({ wallet: { looseStacks: 5, rolls: 0, potDollars: 0 } });
    shop.buyDirect("glass");
    if (second) shop.buyDirect(second);
    const spends: string[] = [];
    const first = shop.step(idle(1));
    for (const sp of first.serve.spends) spends.push(sp.what);
    expect(spends).toEqual(["glass"]);
    expect(shop.buying.queue[0]!.phase).toBe("taking_payment");
    const step = (tick: number, gate: Partial<ServeGate>): void => {
      const out = shop.step({ ...idle(tick), ...gate });
      for (const sp of out.serve.spends) spends.push(sp.what);
    };
    return { shop, spends, step, paid: { gameMoneySpent: [{ to: "house", stacks: 1, what: "glass" }] } as Partial<ServeGate> };
  };

  it("the gate of a table with no stack and no man's hand at work says nothing can be taken", () => {
    expect(idle(5).handTakes).toEqual({ owed: false, room: false, busy: false, rollBroken: false, priceOwed: false });
  });

  it("no table at all (a bench): the reach begins on the debit's own tick, as before", () => {
    const { shop, step, paid } = asked();
    step(2, { ...paid, handTakes: undefined });
    expect([shop.buying.queue[0]!.phase, shop.buying.queue[0]!.paid, shop.buying.queue[0]!.priceDueSince]).toEqual(["reaching_under", true, undefined]);
  });

  it("B9353, a table with no room for the price on the debit's tick (nothing aimed, no room, no roll broken, his body free or not): no reach on that tick; the reach waits for the row the table writes, for as long as a stack of it is owed, and begins on the first tick none is; one debit", () => {
    for (const first of [hand({}), hand({ busy: true }), hand({ priceOwed: false })]) {
      const { shop, spends, step, paid } = asked();
      const order = shop.buying.queue[0]!;
      step(2, { ...paid, handTakes: first });
      expect([order.phase, order.paid, order.priceDueSince], `the debit's tick, ${JSON.stringify(first)}`).toEqual(["taking_payment", true, 2]);
      expect(shop.buying.queue.some((o) => o.phase === "reaching_under" || o.phase === "sliding"), "nothing is reached for").toBe(false);
      // The table's row of the next tick: no aim, no room (a fine before it, a plate of things on his money).
      let t = 3;
      for (; t < 3 + 2 * LIMIT; t++) {
        step(t, { handTakes: hand({ priceOwed: true }) });
        if (order.phase !== "taking_payment") break;
      }
      expect([t, order.phase, order.paid], "held past any count while a stack of the price is owed").toEqual([3 + 2 * LIMIT, "taking_payment", true]);
      step(t, { handTakes: hand({}) });
      expect([order.phase, order.phaseSinceTick], "his hand has it: the reach, on that tick").toEqual(["reaching_under", t]);
      expect(spends).toEqual(["glass"]);
    }
    // No row of a price at all on the next tick (a bench with a table and nothing on it): one tick, then the reach.
    const { shop, step, paid } = asked();
    step(2, { ...paid, handTakes: hand({}) });
    step(3, { handTakes: hand({}) });
    expect([shop.buying.queue[0]!.phase, shop.buying.queue[0]!.phaseSinceTick]).toEqual(["reaching_under", 3]);
  });

  it("a stack lies free for it: paid once, no reach while it is owed, while his body is at work, while a line is said or he deals; then the reach, and never a second debit", () => {
    const { shop, spends, step, paid } = asked("beer");
    const order = shop.buying.queue[0]!;
    step(2, { ...paid, handTakes: hand({ room: true }) });
    expect([order.phase, order.paid, order.priceDueSince]).toEqual(["taking_payment", true, 2]);
    let t = 3;
    for (; t < 20; t++) { step(t, { handTakes: hand({ owed: true }) }); expect(order.phase, `owed, tick ${t}`).toBe("taking_payment"); }
    for (; t < 40; t++) { step(t, { handTakes: hand({ busy: true }) }); expect(order.phase, `his body at work, tick ${t}`).toBe("taking_payment"); }
    for (; t < 50; t++) { step(t, { handTakes: hand({}), level1TalkActive: true }); expect(order.phase, `a line, tick ${t}`).toBe("taking_payment"); }
    for (; t < 60; t++) { step(t, { handTakes: hand({}), salDealing: true }); expect(order.phase, `a deal, tick ${t}`).toBe("taking_payment"); }
    for (; t < 70; t++) { step(t, { handTakes: hand({}), tableWaitsOnSal: true }); expect(order.phase, `the table's step, tick ${t}`).toBe("taking_payment"); }
    expect(shop.buying.queue.map((o) => [o.itemId, o.phase, o.paid === true]), "the order behind it is not asked").toEqual([["glass", "taking_payment", true], ["beer", "queued", false]]);
    step(t, { handTakes: hand({}) });
    expect([order.phase, order.phaseSinceTick]).toEqual(["reaching_under", t]);
    expect(spends, "one debit for the glass, none yet for the beer").toEqual(["glass"]);
  });

  it("change on its way (a roll broken on the debit's tick): it waits for a stack to lie free, then for his hand, though nothing lay free at the debit", () => {
    const { shop, step, paid } = asked();
    const order = shop.buying.queue[0]!;
    step(2, { ...paid, handTakes: hand({ rollBroken: true }) });
    expect([order.phase, order.changeDue]).toEqual(["taking_payment", true]);
    let t = 3;
    for (; t < 10; t++) { step(t, { handTakes: hand({}) }); expect(order.phase, `the break not yet begun, tick ${t}`).toBe("taking_payment"); }
    for (; t < 30; t++) { step(t, { handTakes: hand({ busy: true }) }); expect(order.phase, `the break, tick ${t}`).toBe("taking_payment"); }
    for (; t < 40; t++) { step(t, { handTakes: hand({}) }); expect(order.phase, `the change not yet lying, tick ${t}`).toBe("taking_payment"); }
    step(t++, { handTakes: hand({ owed: true }) });
    expect([order.phase, order.changeDue]).toEqual(["taking_payment", false]);
    step(t, { handTakes: hand({}) });
    expect(order.phase).toBe("reaching_under");
  });

  it("NO COUNT SERVES A THING WHOSE PRICE IS NOT HIS (B9348): stacks of the price lying untaken, or kept from him with a spent roll in the player's hand, hold it past the limit; one debit; then the reach", () => {
    for (const shape of ["lying" , "kept in the player's hand"] as const) {
      const { shop, spends, step, paid } = asked("beer");
      const order = shop.buying.queue[0]!;
      step(2, { ...paid, handTakes: hand(shape === "lying" ? { room: true } : { rollBroken: true }) });
      expect([order.phase, order.paid, order.priceDueSince]).toEqual(["taking_payment", true, 2]);
      // lying: a row with its aim; kept: a row of the price with no aim (no stack of it lies for his hand).
      const owing = shape === "lying" ? hand({ owed: true, priceOwed: true }) : hand({ priceOwed: true });
      let t = 3;
      for (; t < 2 + 3 * LIMIT; t++) { step(t, { handTakes: owing }); if (order.phase !== "taking_payment") break; }
      expect([t, order.phase, order.paid], `${shape}: still held, paid, three limits on`).toEqual([2 + 3 * LIMIT, "taking_payment", true]);
      expect(shop.buying.queue.map((o) => [o.itemId, o.phase, o.paid === true]), "the order behind it is not asked").toEqual([["glass", "taking_payment", true], ["beer", "queued", false]]);
      // the player lets go, the change lies, his hand takes it: then, and only then, the reach
      step(t++, { handTakes: hand({ owed: true, priceOwed: true }) });
      step(t++, { handTakes: hand({ owed: true, priceOwed: true, busy: true }) });
      expect(order.phase).toBe("taking_payment");
      step(t, { handTakes: hand({}) });
      expect([order.phase, order.phaseSinceTick], shape).toEqual(["reaching_under", t]);
      expect(spends, "one debit").toEqual(["glass"]);
    }
  });

  it("B9348, the night ends with the price still not his, long past the limit: given back once, nothing served", () => {
    const { shop, step, paid } = asked();
    step(2, { ...paid, handTakes: hand({ rollBroken: true }) });
    let t = 3;
    for (; t < 2 + 2 * LIMIT; t++) step(t, { handTakes: hand({ priceOwed: true }) });
    expect(shop.buying.queue[0]!.phase).toBe("taking_payment");
    step(t++, { handTakes: hand({ priceOwed: true }), nightOver: true });
    step(t, { handTakes: hand({ priceOwed: true }), nightOver: true });
    expect(shop.buying.queue).toEqual([]);
    expect(shop.givenBack.map((g) => [g.item, g.stacks, g.phase])).toEqual([["glass", 1, "taking_payment"]]);
    expect(shop.buying.purchaseHistory).toEqual([]);
  });

  it("other money owed him (no price of a thing) that his hand never comes to holds the thing no longer than the shop's own limit: the reach begins on that tick", () => {
    const { shop, step, paid } = asked();
    const order = shop.buying.queue[0]!;
    step(2, { ...paid, handTakes: hand({ owed: true, room: true }) });
    let t = 3;
    for (; t < 2 + LIMIT; t++) { step(t, { handTakes: hand({ owed: true }) }); if (order.phase !== "taking_payment") break; }
    expect([t, order.phase], "still held on the last tick inside the limit").toEqual([2 + LIMIT, "taking_payment"]);
    step(t, { handTakes: hand({ owed: true }) });
    expect([order.phase, order.phaseSinceTick]).toEqual(["reaching_under", 2 + LIMIT]);
  });

  it("the night ends while it waits for his hand: the price is given back once, nothing is served, the order is gone", () => {
    const { shop, step, paid } = asked();
    step(2, { ...paid, handTakes: hand({ room: true }) });
    step(3, { handTakes: hand({ owed: true }) });
    step(4, { handTakes: hand({ owed: true }), nightOver: true });
    step(5, { handTakes: hand({}), nightOver: true });
    expect(shop.buying.queue).toEqual([]);
    expect(shop.givenBack.map((g) => [g.item, g.stacks, g.phase])).toEqual([["glass", 1, "taking_payment"]]);
    expect(shop.buying.purchaseHistory).toEqual([]);
  });
});
