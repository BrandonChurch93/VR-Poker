// THE WALK SHARED (the lead's B8813, B8838, B8848, B8880, Dec 16, 2026): "sharing the walk to and back with the
// adjacent paid order", "make service one walk", "prove adjacent paid orders, total service limit and money".
//
// BEFORE (MEASURED on 891391c3, the price first, night.later seed 4, a press every 300 ticks): each order its own
// take of 300 ticks and its own serve; the ninth order handed over 5,729 ticks after its press.
// NOW (src/shop/buying.ts, ServeGate.priceRoomStacks; src/shop/system.ts): while a price lies owed to his hand and
// wholly untaken, the order right behind the paid ones is paid for too, when the table says the same touch can take
// its stacks, the dollars less a called ante cover it, and the room holds its things with theirs with nothing to go.
// Any of these not so: it waits its turn as before. Nothing else in the queue is changed.
//
// WHICH ORDERS (the lead's B8877): only an order that is already in the queue right behind an order paid for whose
// price still lies. A press that comes later is a new wait: it is paid for ahead only if it comes while that price
// still lies untaken (before his take begins); after that it waits its turn.
//
// The rows read the queue, the spends asked, the game's happenings and the table's rows of money owed, by ticks.
// The one upper limit is the night rows' own 5,400 ticks from press to thing. No wall time is asserted.
import { beforeAll, describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { SHOP_ITEMS } from "../src/shop";
import { createBuyingState, placePurchaseOrder, stepServeQueue, type BuyingState, type PlayerWallet, type ServeCap, type ServeGate, type ServeStepOutput } from "../src/shop/buying";
import { OWED } from "../src/scenes/table/owed";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 300_000 });

const PRESS_TO_THING_TICKS = 5400;
const TAKE = "take the money";
const LEAVE = 'move:{"do":"leave"}';
const priceOf = (id: string): number => SHOP_ITEMS.find((i) => i.id === id)!.price;
const stacksOf = (id: string): number => priceOf(id) / config.game.stackValue;

describe("shop.sharedwalk: the queue alone (src/shop/buying.ts), the gate, the cap and the game given by hand", () => {
  const gate = (g: Partial<ServeGate> = {}): ServeGate => ({ level1TalkActive: false, salDealing: false, deferSpendToGame: true, priceFirst: true, ...g });
  interface Kit {
    buying: BuyingState;
    wallet: PlayerWallet;
    spends: string[];
    capAsked: string[];
    capSays: (item: string, ahead: readonly string[]) => { go: string[]; waits: boolean };
    /** One tick: the game takes what was asked on the tick before (unless `refuse`), then the queue steps. */
    step: (tick: number, g?: Partial<ServeGate>, refuse?: boolean) => ServeStepOutput;
  }
  const begin = (items: readonly string[], stacks = 15): Kit => {
    const buying = createBuyingState();
    const wallet: PlayerWallet = { looseStacks: stacks, rolls: 0, potDollars: 0 };
    for (const item of items) expect(placePurchaseOrder(buying, wallet, item as never, 10).order, item).not.toBeNull();
    let asked: ServeStepOutput["spends"] = [];
    const k: Kit = {
      buying,
      wallet,
      spends: [],
      capAsked: [],
      capSays: () => ({ go: [], waits: false }),
      step: (tick, g = {}, refuse = false) => {
        // the game's step comes first in a tick: it takes the spend asked on the tick before, or refuses it
        const took = refuse ? [] : asked;
        for (const s of took) wallet.looseStacks -= s.stacks;
        const cap: ServeCap = (item, _head, ahead) => {
          if (ahead) k.capAsked.push(`${tick} ${item} ahead ${ahead.join(",")}`);
          return k.capSays(item, ahead ?? []);
        };
        const out = stepServeQueue(buying, tick, gate({ gameMoneySpent: took.map((s) => ({ to: s.to, stacks: s.stacks, what: s.what })), gameSpendRefused: refuse && asked.length > 0, ...g }), config, wallet, cap);
        asked = out.spends;
        for (const s of out.spends) k.spends.push(`${tick} ${s.what} ${s.stacks}`);
        return out;
      },
    };
    return k;
  };
  const phases = (k: Kit): string[] => k.buying.queue.map((o) => `${o.itemId}:${o.phase}:${o.paid ? "paid" : "unpaid"}`);
  /** Steps to the end of every serve; says the ticks of each reach and each thing handed over. */
  const serveOut = (k: Kit, from: number, upTo: number, g: Partial<ServeGate> = {}): { reaches: number[]; handed: string[] } => {
    const reaches: number[] = [];
    const handed: string[] = [];
    for (let t = from; t < upTo; t++) {
      const out = k.step(t, g);
      if (out.sounds.some((s) => s.id === "shop.under")) reaches.push(t);
      for (const d of out.delivered) handed.push(`${t} ${d.itemId}`);
    }
    return { reaches, handed };
  };

  it("two orders in the queue: the first is paid for in its turn; on the tick the game takes it the second's price is asked, once; both wait while his hand takes the money; then two reaches one after the other with no spend between, and two things handed over", () => {
    const k = begin(["glass", "beer"]);
    k.step(11);
    expect(k.spends).toEqual(["11 glass 1"]);
    // tick 12: the game took the glass's price; the table has not read it yet, but its own count of a column's room is given
    k.step(12, { priceRoomStacks: 4 });
    expect(k.spends).toEqual(["11 glass 1", "12 beer 1"]);
    expect(phases(k)).toEqual(["glass:waiting:paid", "beer:taking_payment:unpaid"]);
    expect(k.capAsked, "the cap was asked for the beer with the glass counted as standing").toEqual(["12 beer ahead glass"]);
    k.step(13, { salTakesMoney: true, priceRoomStacks: 3 });
    expect(phases(k)).toEqual(["glass:waiting:paid", "beer:waiting:paid"]);
    expect(k.buying.queue[1]).toMatchObject({ paidAhead: true, paidAtTick: 13 });
    // his one take: 300 ticks, no room for a new price once it is on its way
    for (let t = 14; t < 314; t++) {
      const out = k.step(t, { salTakesMoney: true, priceRoomStacks: 0 });
      expect(out.sounds, `tick ${t}`).toEqual([]);
      expect(out.spends, `tick ${t}`).toEqual([]);
    }
    const served = serveOut(k, 314, 1000);
    expect(served.handed.map((h) => h.split(" ")[1])).toEqual(["glass", "beer"]);
    expect(served.reaches.length).toBe(2);
    expect(served.reaches[0]).toBe(314);
    // the second reach begins on the tick the first thing is handed over or the tick after: no walk for money between
    expect(served.reaches[1]! - Number(served.handed[0]!.split(" ")[0])).toBeLessThanOrEqual(1);
    expect(k.spends, "each price asked once").toEqual(["11 glass 1", "12 beer 1"]);
    expect(k.wallet.looseStacks, "15 stacks less two prices of one").toBe(13);
  });

  it("three orders of one stack and a column's room: paid for on three ticks one after the other, the cap asked with those before counted; a fourth of four stacks finds no room in the column and waits its turn, paid for after the three are handed over", () => {
    const k = begin(["glass", "beer", "dice", "camera"]);
    k.step(11);
    k.step(12, { priceRoomStacks: 4 });
    k.step(13, { salTakesMoney: true, priceRoomStacks: 3 });
    k.step(14, { salTakesMoney: true, priceRoomStacks: 2 });
    expect(k.spends).toEqual(["11 glass 1", "12 beer 1", "13 dice 1"]);
    expect(k.capAsked).toEqual(["12 beer ahead glass", "13 dice ahead glass,beer"]);
    for (let t = 15; t < 40; t++) k.step(t, { salTakesMoney: true, priceRoomStacks: 2 });
    expect(phases(k)).toEqual(["glass:waiting:paid", "beer:waiting:paid", "dice:waiting:paid", "camera:queued:unpaid"]);
    expect(k.spends.length, "the camera's four stacks are over the column's two: not asked").toBe(3);
    for (let t = 40; t < 340; t++) k.step(t, { salTakesMoney: true, priceRoomStacks: 0 });
    const served = serveOut(k, 340, 1200);
    expect(served.handed.map((h) => h.split(" ")[1])).toEqual(["glass", "beer", "dice"]);
    const camera = k.spends.find((s) => s.includes("camera"));
    expect(camera, "the camera is paid for in its own turn").toBeDefined();
    expect(Number(camera!.split(" ")[0]), "after the third thing was handed over").toBeGreaterThanOrEqual(Number(served.handed[2]!.split(" ")[0]));
    expect(k.spends.length).toBe(4);
  });

  const notAhead: [string, Partial<ServeGate>, ((k: Kit) => void) | null, number][] = [
    ["the table says no stack of a new price can go with his touch (0)", { priceRoomStacks: 0 }, null, 15],
    ["the gate has no count of the table's at all", {}, null, 15],
    ["a line of level 1 is being said", { priceRoomStacks: 4, level1TalkActive: true }, null, 15],
    ["he deals", { priceRoomStacks: 4, salDealing: true }, null, 15],
    ["a thing is being taken off the table", { priceRoomStacks: 4, takeOffRuns: true, takeOffFor: "order_9" }, null, 15],
    ["the room would not hold its thing with the first's (the cap waits)", { priceRoomStacks: 4 }, (k) => { k.capSays = (_i, ahead) => ({ go: [], waits: ahead.length > 0 }); }, 15],
    ["a thing would have to go for it (the cap names one)", { priceRoomStacks: 4 }, (k) => { k.capSays = (_i, ahead) => ({ go: ahead.length > 0 ? ["bought.1"] : [], waits: false }); }, 15],
    ["an ante is called and his dollars less the ante are under its price (20 dollars, the glass 10, the beer 10, the ante 10)", { priceRoomStacks: 4, anteOwedDollars: 10 }, null, 2],
  ];
  for (const [name, g, set, stacks] of notAhead) {
    it(`not paid for ahead when ${name}: no spend is asked for the second, it stays queued and is not dropped; it is paid for once in its own turn and handed over`, () => {
      const k = begin(["glass", "beer"], stacks);
      if (set) set(k);
      k.step(11, g.anteOwedDollars ? { anteOwedDollars: g.anteOwedDollars } : {});
      for (let t = 12; t < 60; t++) {
        const out = k.step(t, { ...g, ...(t > 12 ? { salTakesMoney: true } : {}) });
        expect(out.events, `tick ${t}`).toEqual([]);
      }
      expect(k.spends).toEqual(["11 glass 1"]);
      expect(phases(k)).toEqual(["glass:waiting:paid", "beer:queued:unpaid"]);
      for (let t = 60; t < 312; t++) k.step(t, { salTakesMoney: true });
      // his take is done; the ante, where one was called, is put in by the game's own money and no longer owed
      k.capSays = () => ({ go: [], waits: false });
      const served = serveOut(k, 312, 1400);
      expect(served.handed.map((h) => h.split(" ")[1])).toEqual(["glass", "beer"]);
      expect(k.spends.map((s) => s.split(" ").slice(1).join(" "))).toEqual(["glass 1", "beer 1"]);
      expect(k.wallet.looseStacks).toBe(stacks - 2);
    });
  }

  it("the game refuses the second's price: the second leaves with buy.short, not paid; the first is not touched and is handed over; one price taken", () => {
    const k = begin(["glass", "beer"]);
    k.step(11);
    k.step(12, { priceRoomStacks: 4 });
    const out = k.step(13, { salTakesMoney: true }, true);
    expect(out.events).toEqual(["buy.short"]);
    expect(phases(k)).toEqual(["glass:waiting:paid"]);
    for (let t = 14; t < 314; t++) k.step(t, { salTakesMoney: true });
    expect(serveOut(k, 314, 700).handed.map((h) => h.split(" ")[1])).toEqual(["glass"]);
    expect(k.wallet.looseStacks).toBe(14);
  });

  it("the night ends with both paid for and neither handed over: each price is given back once, the two orders leave, and nothing is given back or served on any later tick", () => {
    const k = begin(["glass", "beer"]);
    k.step(11);
    k.step(12, { priceRoomStacks: 4 });
    k.step(13, { salTakesMoney: true, priceRoomStacks: 3 });
    for (let t = 14; t < 100; t++) k.step(t, { salTakesMoney: true });
    const end = k.step(100, { salTakesMoney: true, nightOver: true });
    expect((end.givenBack ?? []).map((g) => `${g.uid} ${g.itemId} ${g.stacks} ${g.dollars} ${g.phase}`)).toEqual(["bought.1 glass 1 10 waiting", "bought.2 beer 1 10 waiting"]);
    expect(k.buying.queue).toEqual([]);
    for (let t = 101; t < 500; t++) {
      const out = k.step(t, { nightOver: true });
      expect(out.givenBack, `tick ${t}`).toBeUndefined();
      expect(out.sounds, `tick ${t}`).toEqual([]);
      expect(out.delivered, `tick ${t}`).toEqual([]);
      expect(out.spends, `tick ${t}`).toEqual([]);
    }
    expect(k.spends.length).toBe(2);
  });

  it("the night ends on the tick the second's price was asked, before the game took it: the first is given back once, the second leaves unpaid with nothing asked again", () => {
    const k = begin(["glass", "beer"]);
    k.step(11);
    k.step(12, { priceRoomStacks: 4 });
    const end = k.step(13, { nightOver: true }, true);
    expect((end.givenBack ?? []).map((g) => `${g.uid} ${g.itemId} ${g.dollars}`)).toEqual(["bought.1 glass 10"]);
    expect(k.buying.queue).toEqual([]);
    expect(end.events, "no NO MONEY for a night that ended").toEqual([]);
    expect(k.wallet.looseStacks, "the game took one price").toBe(14);
  });
});

interface Order { item: string; pressed: number; spent: number; touch: number; touchStacks: number; reach: number; down: number }
interface Played {
  orders: Order[];
  /** Each touch of his hand at a price: its tick and what each row paid by it gave. */
  touches: { tick: number; rows: string[] }[];
  /** Ticks on which a serve reached or slid while a price lay untaken or his body was in a take. */
  overlap: number[];
  givenBack: string[];
  bought: string[];
  dollars: number;
  /** The player's dollars put in the pot in the hand being played (his ante, his calls): the game's own count. */
  putInDollars: number;
  /** The dollars of every spend the game took for the house, summed. */
  houseDollars: number;
  cardDollars: number;
  ended: number | null;
  queue: number;
  serve: unknown;
  feltLying: number;
}

const play = (seed: number, presses: Record<number, string>, upTo: number, stopWhen?: (p: Played) => boolean): Played => {
  const night = startNight({ preset: "night.later", seed, autoplay: true });
  const w = night.engine.world;
  const shop = night.set.shop.engine();
  night.setSource({
    name: "scripted",
    at: (tick: number) => {
      const inputs = stillInputs(tick, config);
      const p = presses[tick - night.startTick];
      if (p) inputs.presses.push(p);
      return inputs;
    },
  } as never);
  const out: Played = { orders: [], touches: [], overlap: [], givenBack: [], bought: [], dollars: 0, putInDollars: 0, houseDollars: 0, cardDollars: 0, ended: null, queue: 0, serve: null, feltLying: 0 };
  const pressed = Object.entries(presses).filter(([, p]) => p.startsWith("shop.buy:")).map(([t, p]) => ({ tick: Number(t), item: p.slice("shop.buy:".length) }));
  let phaseWas = "";
  let touchWas = -1;
  let boughtWas = 0;
  for (let i = 0; i < upTo; i++) {
    night.engine.step(1);
    const t = w.tick - night.startTick;
    for (const h of w.game.happenings as readonly { kind: string; to?: string; what?: string; dollars?: number }[]) {
      if (h.kind !== "money_spent" || h.to !== "house") continue;
      out.houseDollars += h.dollars ?? 0;
      const press = pressed[out.orders.length];
      out.orders.push({ item: String(h.what), pressed: press ? press.tick : -1, spent: t, touch: -1, touchStacks: 0, reach: -1, down: -1 });
    }
    const taken = w.things.owedTaken;
    if (taken && taken.tick !== touchWas && taken.hand === "Sal") {
      touchWas = taken.tick;
      const rows: string[] = [];
      for (const k of w.things.owedTakes ?? [taken]) {
        // The table's row carries the tick the spend was asked on; the game's `money_spent` is heard one tick later.
        const o = out.orders.find((x) => x.spent === k.spent - night.startTick + 1 && x.item === k.what);
        if (o) {
          o.touch = t;
          o.touchStacks += k.things.length;
        }
        rows.push(`${k.what} ${k.things.length}`);
      }
      out.touches.push({ tick: t, rows });
    }
    const s = w.shop.serve;
    const phase = s ? `${s.item}:${s.phase}` : "";
    const cur = out.orders.find((o) => o.down < 0);
    if (phase !== phaseWas) {
      if (s && s.phase === "reaching_under" && cur && cur.reach < 0) cur.reach = t;
      phaseWas = phase;
    }
    if (s && (s.phase === "reaching_under" || s.phase === "sliding")) {
      const lies = (w.things.owed ?? []).some((r) => r.kind === "purchase" && r.stacks > 0);
      if (lies || w.men.Sal.action === TAKE) out.overlap.push(t);
    }
    if (w.shop.bought.length !== boughtWas) {
      boughtWas = w.shop.bought.length;
      if (cur) cur.down = t;
    }
    if (out.ended === null && (w.game.over || w.game.view?.nightOver === true)) out.ended = t;
    out.bought = w.shop.bought.map((b) => b.item);
    out.dollars = w.game.view?.seats?.You?.dollars ?? 0;
    out.putInDollars = (w.game.view?.seats?.You?.putInThisHandStacks ?? 0) * config.game.stackValue;
    out.cardDollars = w.shop.card.dollars;
    out.givenBack = shop.givenBack.map((g) => `${g.tick - night.startTick} ${g.item} ${g.dollars}`);
    out.queue = shop.buying.queue.filter((o) => o.phase !== "delivered").length;
    out.serve = w.shop.serve;
    out.feltLying = (w.things.list as unknown as { kind: string; owner?: string; data: Record<string, unknown> }[]).filter((x) => x.kind === "stack" && x.owner === "You" && x.data.spot === "pile" && x.data.path !== true).length;
    if (stopWhen && stopWhen(out)) break;
  }
  return out;
};

const said = (p: Played): string =>
  p.orders.map((o) => `${o.item} pressed ${o.pressed}, spent ${o.spent}, touched ${o.touch} (${o.touchStacks}), reach ${o.reach}, on the felt ${o.down} (press to thing ${o.down - o.pressed})`).join("; ") +
  `; his touches: ${p.touches.map((k) => `${k.tick} [${k.rows.join(", ")}]`).join("; ")}`;

describe("shop.sharedwalk: a live night (night.later), the game, the table, the men and the shop together", () => {
  beforeAll(async () => {
    await readTheList();
  });

  it("the shop's column is the table's: a new price is paid for ahead only inside the table's own column", () => {
    expect(OWED.columnMost).toBe(5);
    expect(stacksOf("glass") + stacksOf("beer") + stacksOf("dice")).toBeLessThanOrEqual(OWED.columnMost);
  });

  // Seed 93, MEASURED: a thing pressed on tick 30 is spent on 32, his take begins on 36, his touch 157.
  it("seed 93, a glass, a beer and a dice pressed on ticks 30, 31 and 32: three prices, once each, on three ticks one after the other; ONE touch of his hand takes all three; then three things one after the other with no take between; no serve while a price lies or his hand takes; the dollars are 200 less 30", () => {
    const before = play(93, {}, 20).dollars;
    const p = play(93, { 30: "shop.buy:glass", 31: "shop.buy:beer", 32: "shop.buy:dice" }, 6000, (x) => x.bought.length === 3);
    console.log(`MEASURED seed 93, three in the queue: ${said(p)}.`);
    expect(p.orders.map((o) => o.item)).toEqual(["glass", "beer", "dice"]);
    // The second is asked on the tick the table shows the first as money owed (two ticks after it was asked: the
    // game, then the table); the third on the tick after. All three before his hand comes down.
    expect(p.orders[0]!.spent).toBeLessThan(p.orders[1]!.spent);
    expect(p.orders[1]!.spent).toBeLessThan(p.orders[2]!.spent);
    expect(p.touches.length, "one touch of his hand").toBe(1);
    expect(p.touches[0]!.rows).toEqual(["glass 1", "beer 1", "dice 1"]);
    expect(p.orders[2]!.spent, "the third price taken by the game before his touch").toBeLessThan(p.touches[0]!.tick);
    for (const o of p.orders) {
      expect(o.reach, `${o.item}: its reach after his touch`).toBeGreaterThan(o.touch);
      expect(o.down - o.pressed, `${o.item}: press to thing`).toBeLessThanOrEqual(PRESS_TO_THING_TICKS);
    }
    expect(p.orders[1]!.reach).toBeGreaterThanOrEqual(p.orders[0]!.down);
    expect(p.orders[2]!.reach).toBeGreaterThanOrEqual(p.orders[1]!.down);
    expect(p.overlap, "ticks of a serve with a price untaken or his hand in a take").toEqual([]);
    expect(p.bought).toEqual(["glass", "beer", "dice"]);
    expect(p.houseDollars, "the house got three prices, once each").toBe(30);
    expect(p.dollars + p.putInDollars, "the game's count, with what he put in the pot of the hand being played").toBe(before - 30);
    expect(p.cardDollars, "the card's is the game's").toBe(p.dollars);
    expect(p.givenBack).toEqual([]);
  });

  it("seed 93, the same three, and a fourth (a lighter) pressed on tick 600, a new wait after his take began: it is not paid for until the three are handed over; then its own price, its own touch, its thing; four prices once each", () => {
    const before = play(93, {}, 20).dollars;
    const p = play(93, { 30: "shop.buy:glass", 31: "shop.buy:beer", 32: "shop.buy:dice", 600: "shop.buy:lighter" }, 9000, (x) => x.bought.length === 4);
    console.log(`MEASURED seed 93, a fourth pressed on 600: ${said(p)}.`);
    expect(p.orders.map((o) => o.item)).toEqual(["glass", "beer", "dice", "lighter"]);
    expect(p.orders[3]!.spent, "paid for after the third was handed over").toBeGreaterThanOrEqual(p.orders[2]!.down);
    expect(p.touches.map((k) => k.rows)).toEqual([["glass 1", "beer 1", "dice 1"], ["lighter 1"]]);
    for (const o of p.orders) expect(o.down - o.pressed, `${o.item}: press to thing`).toBeLessThanOrEqual(PRESS_TO_THING_TICKS);
    expect(p.overlap).toEqual([]);
    expect(p.houseDollars, "the house got four prices, once each").toBe(40);
    expect(p.dollars + p.putInDollars).toBe(before - 40);
    expect(p.cardDollars).toBe(p.dollars);
  });

  for (const [name, leaveAt] of [["before his hand has touched them", 100], ["after his one touch, before any reach", 250]] as const) {
    it(`seed 93, a glass and a beer pressed on 30 and 31, the player leaves on tick ${leaveAt}, ${name}: each price given back once, the game's count and the card's as before the presses, no thing, no serve after`, () => {
      const before = play(93, {}, 20).dollars;
      const p = play(93, { 30: "shop.buy:glass", 31: "shop.buy:beer", [leaveAt]: LEAVE }, leaveAt + 900);
      // The felt is the table's and the men's: read, not asserted here (the table's f314912d79 and c5cba27559 bring
      // a given-back price back to his piles; on a tree without them his hand may still take it).
      console.log(`MEASURED seed 93, two paid for, leave on ${leaveAt}: ${said(p)}; given back ${p.givenBack.join(", ")}; the house got ${p.houseDollars}; the game ${p.dollars}, the card ${p.cardDollars}, stacks lying on the felt ${p.feltLying}.`);
      expect(p.orders.map((o) => `${o.item} ${o.spent}`)).toEqual(["glass 32", "beer 34"]);
      expect(p.ended, "the night's end").toBe(leaveAt + 1);
      expect(p.givenBack).toEqual([`${leaveAt + 1} glass 10`, `${leaveAt + 1} beer 10`]);
      expect(p.orders.every((o) => o.reach === -1), "no reach began").toBe(true);
      expect(p.bought).toEqual([]);
      expect(p.serve).toBeNull();
      expect(p.queue).toBe(0);
      expect(p.dollars, "the game's count of the player's dollars").toBe(before);
      expect(p.cardDollars, "the card's dollars").toBe(before);
    });
  }
});
