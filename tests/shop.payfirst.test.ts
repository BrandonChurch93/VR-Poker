// THE PRICE BEFORE THE THING (the lead's B8774 and B8777, Dec 16, 2026). kit/13-SHOP.md, section 4: "Buy takes the
// price from the player's money on the table, in stacks. Sal reaches over and takes them, breaks a roll and gives
// change when he has to, reaches under his side of the table ... and slides the thing across the felt."
//
// BEFORE (MEASURED on first table's ceefeb712e, seed 1987, an extinguisher): spent on tick 6144, served 6147 to
// 6375, his take begun on 6379, the price touched on 6500 (3 stacks) and 6800 (1): the thing lay across the felt
// before he took a dollar for it.
// NOW (src/shop/buying.ts, ServeGate.priceFirst; src/shop/system.ts): on the tick the game takes the price the
// order stands `waiting`, paid, with no serve; his hand takes every column of the price; then the reach begins.
//
// The rows read the game's own happenings, the table's rows of money owed and the shop's serve, by ticks. The
// upper limits are the kit's own numbers (the guard's 30 s; the night rows' 5,400 ticks from press to thing); the
// ticks measured are printed, and no wall time is asserted.
import { beforeAll, describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { secondsToTicks, SHOP_ITEMS } from "../src/shop";
import { createBuyingState, placePurchaseOrder, stepServeQueue, type BuyingState, type PlayerWallet, type ServeGate, type ServeStepOutput } from "../src/shop/buying";
import { SHOP_CAP, SHOP_WAIT_LIMIT_SECONDS } from "../src/shop/cap";
import { plateFromWorld } from "../src/shop/plate";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 300_000 });

/** The guard's limit (kit/13-SHOP.md, B907): 30 s of ticks. Here: the most ticks a paid-for thing is on its way. */
const LIMIT = secondsToTicks(SHOP_WAIT_LIMIT_SECONDS, config);
/** From the press to the thing on the felt: the night rows' bar (tests/shop.takeoff-table.test.ts, the ten nights). */
const PRESS_TO_THING_TICKS = 5400;
const STACK = config.game.stackValue;
const TAKE = "take the money";
const LEAVE = 'move:{"do":"leave"}';
const priceOf = (id: string): number => SHOP_ITEMS.find((i) => i.id === id)!.price;

interface Order {
  item: string;
  pressed: number;
  spent: number;
  touches: { tick: number; stacks: number; left: number }[];
  reach: number;
  down: number;
  /** Ticks from the spend to the reach on which the order stood paid and nothing kept Sal from it. */
  free: number;
}
interface Played {
  orders: Order[];
  spends: { tick: number; what: string; stacks: number; dollarsBefore: number; dollarsAfter: number }[];
  /** Ticks on which a serve reached or slid while a price lay untaken or his body was in a take. */
  overlap: number[];
  full: { tick: number; item: string; dollarsBefore: number; dollarsAfter: number; plate: string }[];
  givenBack: { uid: string; item: string; stacks: number; dollars: number; tick: number; phase: string }[];
  bought: string[];
  dollars: number;
  cardDollars: number;
  ended: number | null;
  ticks: number;
  queue: number;
  serve: unknown;
}

/** The eye of the seated player (tests/shop.takeoff-table.test.ts) and a head turned by yaw and pitch, in degrees. */
const EYE: [number, number, number] = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const headQ = (yawDeg: number, pitchDeg: number): [number, number, number, number] => {
  const y = (yawDeg * Math.PI) / 360;
  const x = (pitchDeg * Math.PI) / 360;
  return [Math.cos(y) * Math.sin(x), Math.sin(y) * Math.cos(x), -Math.sin(y) * Math.sin(x), Math.cos(y) * Math.cos(x)];
};

const play = (seed: number, presses: Record<number, string>, upTo: number, stopWhen?: (p: Played) => boolean, pitchDeg = 0): Played => {
  const night = startNight({ preset: "night.later", seed, autoplay: true });
  const w = night.engine.world;
  const shop = night.set.shop.engine();
  night.setSource({
    name: "scripted",
    at: (tick: number) => {
      const inputs = stillInputs(tick, config);
      if (pitchDeg !== 0) inputs.head = { p: EYE, q: headQ(0, pitchDeg) };
      const p = presses[tick - night.startTick];
      if (p) inputs.presses.push(p);
      return inputs;
    },
  } as never);
  // The gate of each tick, as the shop's system gives it to the engine.
  let kept = false;
  const stepWas = shop.step.bind(shop);
  shop.step = (gate) => {
    kept = !!gate && (gate.level1TalkActive === true || gate.salDealing === true || gate.salTakesMoney === true || gate.tableWaitsOnSal === true || gate.takeOffRuns === true);
    return stepWas(gate);
  };
  const out: Played = { orders: [], spends: [], overlap: [], full: [], givenBack: [], bought: [], dollars: 0, cardDollars: 0, ended: null, ticks: 0, queue: 0, serve: null };
  const pressed = Object.entries(presses).filter(([, p]) => p.startsWith("shop.buy:")).map(([t, p]) => ({ tick: Number(t), item: p.slice("shop.buy:".length) }));
  let phaseWas = "";
  let touchWas = -1;
  let boughtWas = 0;
  let dollarsWas = w.game.view?.seats?.You?.dollars ?? 0;
  const open = (): Order | undefined => out.orders.find((o) => o.down < 0);
  for (let i = 0; i < upTo; i++) {
    night.engine.step(1);
    const t = w.tick - night.startTick;
    const dollars = w.game.view?.seats?.You?.dollars ?? 0;
    for (const h of w.game.happenings as readonly { kind: string; to?: string; what?: string; stacks?: number }[]) {
      if (h.kind !== "money_spent" || h.to !== "house") continue;
      out.spends.push({ tick: t, what: String(h.what), stacks: Number(h.stacks), dollarsBefore: dollarsWas, dollarsAfter: dollars });
      const press = pressed[out.orders.length];
      out.orders.push({ item: String(h.what), pressed: press ? press.tick : -1, spent: t, touches: [], reach: -1, down: -1, free: 0 });
    }
    const taken = w.things.owedTaken;
    if (taken && taken.tick !== touchWas && taken.hand === "Sal") {
      touchWas = taken.tick;
      for (const k of w.things.owedTakes ?? [taken]) {
        // The table's row carries the tick the spend was asked on; the game's `money_spent` is heard one tick later.
        const o = out.orders.find((x) => x.spent === k.spent - night.startTick + 1 && x.item === k.what);
        if (o) o.touches.push({ tick: t, stacks: k.things.length, left: k.left });
      }
    }
    const s = w.shop.serve;
    const phase = s ? `${s.item}:${s.phase}` : "";
    const cur = open();
    if (phase !== phaseWas) {
      if (s && s.phase === "reaching_under" && cur && cur.reach < 0) cur.reach = t;
      phaseWas = phase;
    }
    if (cur && cur.reach < 0 && t > cur.spent && !kept) cur.free += 1;
    if (s && (s.phase === "reaching_under" || s.phase === "sliding")) {
      const lies = (w.things.owed ?? []).some((r) => r.kind === "purchase" && r.stacks > 0);
      if (lies || w.men.Sal.action === TAKE) out.overlap.push(t);
    }
    if (w.shop.bought.length !== boughtWas) {
      boughtWas = w.shop.bought.length;
      if (cur) cur.down = t;
    }
    for (const f of w.shop.full ?? []) if (f.tick === w.tick) out.full.push({ tick: t, item: f.item, dollarsBefore: dollarsWas, dollarsAfter: dollars, plate: plateFromWorld(w.shop, f.item).word });
    if (out.ended === null && (w.game.over || w.game.view?.nightOver === true)) out.ended = t;
    dollarsWas = dollars;
    out.ticks = t;
    out.bought = w.shop.bought.map((b) => b.item);
    out.dollars = dollars;
    out.cardDollars = w.shop.card.dollars;
    out.givenBack = shop.givenBack.map((g) => ({ ...g, tick: g.tick - night.startTick }));
    out.queue = shop.buying.queue.filter((o) => o.phase !== "delivered").length;
    out.serve = w.shop.serve;
    if (stopWhen && stopWhen(out)) break;
  }
  return out;
};

const said = (seed: number, p: Played): string =>
  `MEASURED seed ${seed}: ` +
  p.orders.map((o) => `${o.item} pressed ${o.pressed}, spent ${o.spent}, touched ${o.touches.map((k) => `${k.tick} (${k.stacks})`).join(" and ")}, reach ${o.reach}, on the felt ${o.down}: paid to thing ${o.down - o.spent} ticks (${((o.down - o.spent) / LIMIT).toFixed(2)} of the guard's ${LIMIT}), press to thing ${o.down - o.pressed}`).join("; ") +
  ".";

describe("shop.payfirst: his hand has the whole price before the thing comes (kit/13-SHOP.md:37; B8777)", () => {
  beforeAll(async () => {
    await readTheList();
  });

  for (const seed of [93, 1987]) {
    it(`night.later, seed ${seed}: two boomboxes, a camera and an extinguisher, one pressed every 600 ticks. Each price is spent once, taken by his hand in every column (a boombox in two; the extinguisher out of a broken roll), and only then does the reach begin; no serve runs with a price lying or his body in a take`, () => {
      const things = ["boombox", "boombox", "camera", "extinguisher"];
      const presses: Record<number, string> = {};
      things.forEach((item, n) => (presses[30 + 600 * n] = `shop.buy:${item}`));
      const p = play(seed, presses, 9000, (x) => x.bought.length === things.length);
      console.log(said(seed, p));
      expect(p.bought, "the things handed over, in the order pressed").toEqual(things);
      // ONE SPEND FOR EACH SERVE: the game took each price once, whole, and the player's dollars fell by it once.
      expect(p.spends.map((s) => `${s.what} ${s.stacks}`), "the prices the game took").toEqual(things.map((item) => `${item} ${priceOf(item) / STACK}`));
      for (const s of p.spends) expect(s.dollarsBefore - s.dollarsAfter, `tick ${s.tick}: the dollars the ${s.what} cost on the tick of its spend`).toBe(priceOf(s.what));
      expect(p.givenBack, "nothing given back").toEqual([]);
      // THE KIT'S ORDER, for each thing: spent, then every column touched, then the reach, then the thing.
      for (const o of p.orders) {
        const at = `the ${o.item} spent on tick ${o.spent}`;
        expect(o.touches.length, `${at}: touches of his hand`).toBeGreaterThanOrEqual(1);
        expect(o.touches.reduce((n, k) => n + k.stacks, 0), `${at}: the stacks his hand took before the reach`).toBe(priceOf(o.item) / STACK);
        expect(o.touches[o.touches.length - 1]!.left, `${at}: left of the price after his last touch`).toBe(0);
        expect(o.touches[0]!.tick, `${at}: his first touch comes after the spend`).toBeGreaterThan(o.spent);
        expect(o.reach, `${at}: the reach begins after his last touch (${o.touches[o.touches.length - 1]!.tick})`).toBeGreaterThan(o.touches[o.touches.length - 1]!.tick);
        expect(o.down, `${at}: the thing comes after the reach`).toBeGreaterThan(o.reach);
        // No tick is lost: paid, the order begins its reach on the first tick nothing keeps him (the tick of the
        // spend itself is the one tick the table has not read it yet).
        expect(o.free, `${at}: ticks it stood paid with nothing keeping Sal`).toBeLessThanOrEqual(1);
        // The upper limits, the kit's own: a paid-for thing is on the felt within the guard's 30 s, and from the
        // press within the night rows' 5,400 ticks.
        expect(o.down - o.spent, `${at}: ticks from the price to the thing`).toBeLessThanOrEqual(LIMIT);
        expect(o.down - o.pressed, `${at}: ticks from the press to the thing`).toBeLessThanOrEqual(PRESS_TO_THING_TICKS);
      }
      expect(p.orders.some((o) => o.touches.length >= 2), "a price taken in two columns or more").toBe(true);
      expect(p.overlap, "ticks a serve reached or slid with a price lying or his body in a take").toEqual([]);
    });
  }

  // The head looks 50 degrees down, so it sees the three by the floor (MEASURED: with the still head it sees none,
  // and with 40 dollars left after the third the fourth leaves with NO MONEY, never asked of the floor's room).
  it(`night.later, seed 93, four boomboxes pressed on ticks 30 to 33: three are paid for, once each, and handed over; the fourth finds no room by the floor (${SHOP_CAP.floorOrders} orders), is never paid for and leaves by the guard with TABLE'S FULL, the balance as it stood`, () => {
    const p = play(93, { 30: "shop.buy:boombox", 31: "shop.buy:boombox", 32: "shop.buy:boombox", 33: "shop.buy:boombox" }, 14000, (x) => x.full.length > 0 && x.ticks > x.full[0]!.tick + 200, -50);
    console.log(said(93, p) + ` The fourth left on tick ${p.full[0]?.tick}; ${p.dollars} dollars at tick ${p.ticks}.`);
    expect(p.bought).toEqual(["boombox", "boombox", "boombox"]);
    expect(p.spends.map((s) => `${s.what} ${s.stacks}`), "the prices the game took").toEqual(["boombox 5", "boombox 5", "boombox 5"]);
    expect(p.full.map((f) => f.item), "dropped by the guard").toEqual(["boombox"]);
    const f = p.full[0]!;
    expect(f.plate, "its plate on the tick it left").toBe("TABLE'S FULL");
    expect(f.dollarsAfter, "the player's dollars across the tick it left").toBe(f.dollarsBefore);
    expect(f.tick, "it left after the third was on the felt").toBeGreaterThan(p.orders[2]!.down);
    expect(p.givenBack, "nothing was taken for it, so nothing is given back").toEqual([]);
    expect(p.queue, "no order left in the queue").toBe(0);
    expect(p.overlap).toEqual([]);
  });

  describe("the night ends between the price and the thing: given back once, never twice, never served", () => {
    // Seed 93, a boombox pressed on tick 30 (MEASURED: spent on 32, his take from 40, touched on 161, the reach on 368).
    for (const [name, leaveAt] of [["before his hand has touched it", 100], ["after his hand has it, before the reach", 250]] as const) {
      it(`the player leaves on tick ${leaveAt}, ${name}: one giving back of the boombox's 50 dollars, the game's count and the card's as before the press, no thing, no serve after`, () => {
        const before = play(93, {}, 20).dollars;
        const p = play(93, { 30: "shop.buy:boombox", [leaveAt]: LEAVE }, leaveAt + LIMIT);
        expect(p.spends.map((s) => `${s.tick} ${s.what} ${s.stacks}`)).toEqual(["32 boombox 5"]);
        expect(p.ended, "the night's end").toBe(leaveAt + 1);
        // MEASURED, and the table's and the men's to mend, not asserted here: the table's row of the price stands
        // after the giving back, and his hand, begun on tick 36, still takes the 5 stacks on tick 157 with the
        // night over (the game's count is right: 200 dollars; the pile shows 10 of 15 stacks). Reported, Dec 16.
        console.log(`MEASURED seed 93, leave on tick ${leaveAt}: his hand touched on ${p.orders[0]!.touches.map((k) => `${k.tick} (${k.stacks})`).join(", ") || "no tick"}; given back on ${p.givenBack.map((g) => g.tick).join(", ")}.`);
        expect(p.orders[0]!.touches.map((k) => k.stacks), "his hand takes the price once at most").toEqual([5]);
        expect(p.orders[0]!.reach, "no reach began").toBe(-1);
        expect(p.givenBack).toEqual([{ uid: "bought.1", item: "boombox", stacks: 5, dollars: 50, tick: leaveAt + 1, phase: "waiting" }]);
        expect(p.bought).toEqual([]);
        expect(p.serve).toBeNull();
        expect(p.queue).toBe(0);
        expect(p.dollars, "the game's count of the player's dollars").toBe(before);
        expect(p.cardDollars, "the card's dollars").toBe(before);
      });
    }
  });

  describe("the engine's queue alone (src/shop/buying.ts), the gate given by hand", () => {
    const gate = (g: Partial<ServeGate> = {}): ServeGate => ({ level1TalkActive: false, salDealing: false, deferSpendToGame: true, priceFirst: true, ...g });
    const cameraSpent = { gameMoneySpent: [{ to: "house", stacks: 4, what: "camera" }] };
    const begin = (): { buying: BuyingState; wallet: PlayerWallet; step: (tick: number, g?: Partial<ServeGate>) => ServeStepOutput; spends: number } => {
      const buying = createBuyingState();
      const wallet: PlayerWallet = { looseStacks: 20, rolls: 0, potDollars: 0 };
      const made = placePurchaseOrder(buying, wallet, "camera", 10);
      expect(made.order).not.toBeNull();
      const k = { buying, wallet, spends: 0, step: (tick: number, g: Partial<ServeGate> = {}) => {
        const out = stepServeQueue(buying, tick, gate(g), config, wallet);
        k.spends += out.spends.length;
        return out;
      } };
      // Tick 11: he comes to it, the spend is asked of the game. Tick 12: the game took it.
      expect(k.step(11).spends).toEqual([{ stacks: 4, to: "house", what: "camera" }]);
      expect(buying.queue[0]!.phase).toBe("taking_payment");
      const paid = k.step(12, cameraSpent);
      expect(paid.sounds, "no reach on the tick of the spend").toEqual([]);
      expect(buying.queue[0]).toMatchObject({ phase: "waiting", paid: true, paidAtTick: 12 });
      return k;
    };

    it("paid, the order waits while his hand takes the price (two columns, 600 ticks), asks nothing more of the game, and its reach begins on the first tick his hand has it all", () => {
      const k = begin();
      for (let t = 13; t < 613; t++) {
        const out = k.step(t, { salTakesMoney: true });
        expect(out.sounds, `tick ${t}`).toEqual([]);
        expect(k.buying.queue[0]!.phase, `tick ${t}`).toBe("waiting");
      }
      const out = k.step(613);
      expect(out.sounds.map((s) => s.id)).toEqual(["shop.under"]);
      expect(k.buying.queue[0]).toMatchObject({ phase: "reaching_under", paid: true, phaseSinceTick: 613 });
      expect(k.spends, "spends asked of the game for this order").toBe(1);
    });

    it("a step of the game's that came due in his take goes first (the deal): no reach while he deals, no second spend, then the reach", () => {
      const k = begin();
      for (let t = 13; t < 313; t++) k.step(t, { salTakesMoney: true });
      for (let t = 313; t < 320; t++) expect(k.step(t, { tableWaitsOnSal: true }).sounds).toEqual([]);
      for (let t = 320; t < 700; t++) expect(k.step(t, { salDealing: true }).sounds).toEqual([]);
      expect(k.buying.queue[0]!.phase).toBe("waiting");
      expect(k.step(700).sounds.map((s) => s.id)).toEqual(["shop.under"]);
      expect(k.spends).toBe(1);
    });

    it("the night ends while his hand takes the price: the price is given back once, the order leaves, and nothing is given back or served on any later tick", () => {
      const k = begin();
      for (let t = 13; t < 100; t++) k.step(t, { salTakesMoney: true });
      const end = k.step(100, { salTakesMoney: true, nightOver: true });
      expect(end.givenBack).toEqual([{ orderId: k.buying.queue[0]?.orderId ?? expect.any(String), uid: "bought.1", itemId: "camera", stacks: 4, dollars: 40, phase: "waiting" }]);
      expect(k.buying.queue).toEqual([]);
      for (let t = 101; t < 400; t++) {
        const out = k.step(t, { nightOver: true });
        expect(out.givenBack, `tick ${t}`).toBeUndefined();
        expect(out.sounds, `tick ${t}`).toEqual([]);
        expect(out.delivered, `tick ${t}`).toEqual([]);
      }
      expect(k.spends).toBe(1);
    });

    it("the game refuses the spend: the order leaves with buy.short, not paid, and no price waits for his hand", () => {
      const buying = createBuyingState();
      const wallet: PlayerWallet = { looseStacks: 20, rolls: 0, potDollars: 0 };
      placePurchaseOrder(buying, wallet, "camera", 10);
      expect(stepServeQueue(buying, 11, gate(), config, wallet).spends.length).toBe(1);
      const out = stepServeQueue(buying, 12, gate({ gameSpendRefused: true }), config, wallet);
      expect(out.events).toEqual(["buy.short"]);
      expect(buying.queue).toEqual([]);
    });

    it("without the gate's word (no table that shows a price: the engine by itself) the reach begins with the payment, as before", () => {
      const buying = createBuyingState();
      const wallet: PlayerWallet = { looseStacks: 20, rolls: 0, potDollars: 0 };
      placePurchaseOrder(buying, wallet, "camera", 10);
      stepServeQueue(buying, 11, gate({ priceFirst: false }), config, wallet);
      const out = stepServeQueue(buying, 12, gate({ priceFirst: false, ...cameraSpent }), config, wallet);
      expect(out.sounds.map((s) => s.id)).toEqual(["shop.under"]);
      expect(buying.queue[0]).toMatchObject({ phase: "reaching_under", paid: true });
      expect(buying.queue[0]!.paidAtTick).toBeUndefined();
    });
  });
});
