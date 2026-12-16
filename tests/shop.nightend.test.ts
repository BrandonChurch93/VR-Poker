// THE NIGHT'S END AND A PRICE ALREADY TAKEN (the lead's ruling B1345, 2).
//
// "A price taken for a thing that is not yet in world.shop.bought when the night ends is given back on the tick the
// night ends, once, and the serve's row is cleared; an order still waiting with no money taken is dropped, as today.
// The night's end is whichever comes first of view.nightOver and world.game.over. The dollars shown and kept at the
// night's end are the dollars after the giving back."
//
// The first night here is the row MEASURED on the desktop page (pipeline/look/bench/shop_pass59, scratch 4df21247):
// seed 1, live play, Buy of the lighter ($10) pressed at tick 200, "leave" pressed at tick 260. The page stood up at
// tick 264 with 190 dollars, no row in world.shop.bought and the serve still "reaching_under": the $10 was gone and
// the lighter never came, since the page steps no further.
//
// THE SHOP'S SIDE is read here: world.shop (its card's dollars, serve, orders, bought, gone) and the shop's own
// list of what it gave back. The game's own count (world.game.view.seats.You, player_left, night_ended) is not
// written by the shop. Since B1379 the game gives back itself what the shop holds (world.shop.held), so that count
// reads the card's number: the two rows here that said 190 "as it stands today" say 200 (tests/shop.heldback.test.ts
// holds that road's own rows).
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type InputSource, type World } from "../src/core/world";
import { createShopEngine } from "../src/shop";

const HZ = config.clock.tickHz;
const REACH = Math.round(config.shop.reachUnderSeconds * HZ);
const SLIDE = Math.round(config.shop.slideAcrossSeconds * HZ);
const LEAVE = 'move:{"do":"leave"}';

interface Seen {
  tick: number;
  kind: string;
  dollars?: number;
}
/** Seed 1's live night on the stepped clock: a press is given while the world stands at a tick, as the page's keys give it. */
const play = (presses: Record<number, string>, upTo: number) => {
  const night = startNight({ mode: "live", seed: 1, byHands: true });
  const w: World = night.engine.world;
  const waiting: string[] = [];
  const source: InputSource = { name: "keys", at: (tick) => ({ ...stillInputs(tick, config), presses: waiting.splice(0) }) };
  night.setSource(source);
  const seen: Seen[] = [];
  const gone: { tick: number; uid: string }[] = [];
  const serve: { tick: number; phase: string }[] = [];
  let phase = "";
  let endTick: number | null = null;
  const step = (to: number) => {
    while (w.tick < to) {
      if (presses[w.tick]) waiting.push(presses[w.tick]);
      night.engine.step(1);
      for (const h of w.game.happenings) if (h.kind === "money_spent" || h.kind === "player_left" || h.kind === "night_ended") seen.push({ tick: w.tick, kind: h.kind, dollars: "dollars" in h ? h.dollars : undefined });
      for (const uid of w.shop.gone) gone.push({ tick: w.tick, uid });
      const p = w.shop.serve ? w.shop.serve.phase : "none";
      if (p !== phase) serve.push({ tick: w.tick, phase: (phase = p) });
      if (endTick === null && (w.game.over || w.game.view?.nightOver)) endTick = w.tick;
    }
  };
  step(upTo);
  const shop = night.set.shop;
  const read = () => ({
    tick: w.tick,
    cardDollars: w.shop.card.dollars,
    gameDollars: w.game.view!.seats.You.dollars,
    bought: w.shop.bought.map((b) => `${b.uid} ${b.item}`),
    serve: w.shop.serve,
    orders: w.shop.orders.length,
    queue: shop.engine().buying.queue.filter((o) => o.phase !== "delivered").length,
    givenBack: shop.engine().givenBack.map((g) => ({ ...g })),
    thing: w.things.list.filter((t) => t.id === "bought.1" || t.id.startsWith("bought.1.")).map((t) => t.where),
  });
  return { night, w, step, read, seen, gone, serve, end: () => endTick };
};

describe("the night's end and a price already taken (B1345, 2)", () => {
  it("the row as it was measured on the page: the buy at tick 200, the price taken, the leave at 260 in the reach; at the page's last tick 200 dollars on the shop's card, no row in bought, no serve, and one giving back of $10; nothing comes after", () => {
    const n = play({ 200: "shop.buy:lighter", 260: LEAVE }, 264);
    // the night as the page had it: the order waits, the price is taken, the reach begins, the player leaves in it
    expect(n.seen).toEqual([
      { tick: 243, kind: "money_spent", dollars: 10 },
      { tick: 261, kind: "player_left", dollars: 200 },
    ]);
    expect(n.serve.slice(0, 3)).toEqual([
      { tick: 1, phase: "none" },
      { tick: 242, phase: "taking_payment" },
      { tick: 243, phase: "reaching_under" },
    ]);
    // the night's end, by the view; the game's own `over` has not come (the step waited on is Sal's end_night)
    expect(n.end()).toBe(261);
    expect(n.w.game.view!.nightOver).toBe(true);
    expect(n.w.game.over).toBe(false);
    // THE PAGE'S LAST TICK
    const at = n.read();
    expect(at.tick).toBe(264);
    expect(at.cardDollars).toBe(200);
    expect(at.bought).toEqual([]);
    expect(at.serve).toBeNull();
    expect(at.orders).toBe(0);
    expect(at.queue).toBe(0);
    // given back on the tick the night ends, once
    expect(at.givenBack).toEqual([{ uid: "bought.1", item: "lighter", stacks: 1, dollars: 10, tick: 261, phase: "reaching_under" }]);
    // the serve's row went on that tick, and nothing was made to be taken away
    expect(n.serve).toEqual([
      { tick: 1, phase: "none" },
      { tick: 242, phase: "taking_payment" },
      { tick: 243, phase: "reaching_under" },
      { tick: 261, phase: "none" },
    ]);
    expect(n.gone).toEqual([]);
    // the game's own count: given back by the game itself inside the leave (B1379), so it is the card's number
    expect(at.gameDollars).toBe(200);
    // stepped on, as a headset's night may be: past the reach's and the slide's whole length nothing is served,
    // nothing is given back again
    n.step(264 + REACH + SLIDE + 120);
    const later = n.read();
    expect({ ...later, tick: 0 }).toEqual({ ...at, tick: 0 });
    expect(n.serve.length).toBe(4);
    expect(n.seen.filter((s) => s.kind === "money_spent").length).toBe(1);
  });

  it("the thing handed over before the leave: the price stays taken and the row stays in bought", () => {
    const delivered = 243 + REACH + SLIDE;
    const n = play({ 200: "shop.buy:lighter", [delivered + 10]: LEAVE }, delivered + 14);
    expect(n.serve).toEqual([
      { tick: 1, phase: "none" },
      { tick: 242, phase: "taking_payment" },
      { tick: 243, phase: "reaching_under" },
      { tick: 243 + REACH, phase: "sliding" },
      { tick: delivered, phase: "none" },
    ]);
    expect(n.end()).toBe(delivered + 11);
    const at = n.read();
    expect(at.cardDollars).toBe(190);
    expect(at.gameDollars).toBe(190);
    expect(at.bought).toEqual(["bought.1 lighter"]);
    expect(at.serve).toBeNull();
    expect(at.givenBack).toEqual([]);
    expect(n.gone).toEqual([]);
    expect(at.thing).toEqual(["table"]);
    n.step(delivered + 400);
    expect({ ...n.read(), tick: 0 }).toEqual({ ...at, tick: 0 });
  });

  it("an order still waiting with no money taken is dropped, as before: nothing is taken and nothing is given back", () => {
    const n = play({ 200: "shop.buy:lighter", 220: LEAVE }, 224);
    expect(n.seen).toEqual([{ tick: 221, kind: "player_left", dollars: 200 }]);
    const at = n.read();
    expect(at.cardDollars).toBe(200);
    expect(at.gameDollars).toBe(200);
    expect(at.bought).toEqual([]);
    expect(at.serve).toBeNull();
    expect(at.orders).toBe(0);
    expect(at.queue).toBe(0);
    expect(at.givenBack).toEqual([]);
    n.step(224 + REACH + SLIDE + 120);
    expect({ ...n.read(), tick: 0 }).toEqual({ ...at, tick: 0 });
    expect(n.seen.filter((s) => s.kind === "money_spent")).toEqual([]);
  });

  it("the leave while the thing slides: the price is given back and the thing the table made is sent away on that tick", () => {
    const slideFrom = 243 + REACH;
    const n = play({ 200: "shop.buy:lighter", [slideFrom + 30]: LEAVE }, slideFrom + 34);
    expect(n.end()).toBe(slideFrom + 31);
    const at = n.read();
    expect(at.cardDollars).toBe(200);
    expect(at.bought).toEqual([]);
    expect(at.serve).toBeNull();
    expect(at.givenBack).toEqual([{ uid: "bought.1", item: "lighter", stacks: 1, dollars: 10, tick: slideFrom + 31, phase: "sliding" }]);
    expect(n.gone).toEqual([{ tick: slideFrom + 31, uid: "bought.1" }]);
    expect(at.thing).toEqual(["away"]);
    n.step(slideFrom + 34 + SLIDE + 120);
    expect({ ...n.read(), tick: 0 }).toEqual({ ...at, tick: 0 });
  });

  describe("leaving at the price or during the serve in the first night's opening talk (B8593)", () => {
    // The first night's opening talk holds the first hand to about tick 2,078 (MEASURED, tests/shop.buying-fair.test.ts);
    // the lighter pressed on 200 is taken in its gap on 242 and spent on 243. A leave is pressed on each tick from
    // six before the taking to six after the spend (the spend asked and not yet counted is among them), in the
    // reach, in the slide, and after the thing is down.
    const delivered = 243 + REACH + SLIDE;
    const leaves = [...Array.from({ length: 14 }, (_, i) => 236 + i), 260, 243 + REACH - 1, 243 + REACH, 243 + REACH + 30, delivered - 2, delivered - 1, delivered, delivered + 10];
    // Each night is independent. Report the exact failing press, and give
    // each run to tick 2,600 the ordinary single-test time limit.
    it.each(leaves)("leaving at %i keeps the lighter or the price exactly once", (leave) => {
      const n = play({ 200: "shop.buy:lighter", [leave]: LEAVE }, leave + 4);
      const at = n.read();
      const spends = n.seen.filter((x) => x.kind === "money_spent");
      const left = n.seen.filter((x) => x.kind === "player_left");
      const say = `leave pressed on ${leave}: spent ${spends.map((x) => x.tick).join(",") || "never"}, given back ${at.givenBack.map((g) => `${g.dollars} on ${g.tick} (${g.phase})`).join(",") || "nothing"}, bought [${at.bought.join(",")}], the card ${at.cardDollars}, the game ${at.gameDollars}`;
      console.log("MEASURED lighter pressed on 200,", say);
      expect(left.length, say).toBe(1);
      expect(n.end(), say).toBe(leave + 1);
      expect(spends.length, say).toBeLessThanOrEqual(1);
      expect(at.givenBack.length, say).toBeLessThanOrEqual(spends.length);
      expect(at.serve, say).toBeNull();
      expect(at.queue, say).toBe(0);
      expect(at.cardDollars, say).toBe(at.gameDollars);
      // the thing or the money, never both and never neither
      const has = at.bought.length === 1;
      expect(has ? { dollars: 190, back: 0, spends: 1, thing: ["table"] } : { dollars: 200, back: spends.length, spends: spends.length, thing: at.thing }, say).toEqual({ dollars: at.gameDollars, back: at.givenBack.length, spends: spends.length, thing: at.thing });
      if (!has) expect(at.thing.every((where) => where === "away"), say).toBe(true);
      // past the opening talk's end: nothing is spent, served or given back after the night
      n.step(2_600);
      expect({ ...n.read(), tick: 0 }, say).toEqual({ ...at, tick: 0 });
      expect(n.seen.filter((x) => x.kind === "money_spent").length, say).toBe(spends.length);
      // Check both endpoints against the actual state, not the log format.
      if (leave === leaves[0]) {
        expect(spends, say).toHaveLength(0);
        expect(at.givenBack, say).toEqual([]);
        expect(at.bought, say).toEqual([]);
        expect(at.gameDollars, say).toBe(200);
      }
      if (leave === leaves[leaves.length - 1]) {
        expect(at.bought, say).toEqual(["bought.1 lighter"]);
        expect(at.gameDollars, say).toBe(190);
      }
    });
  });

  it("the engine alone, the night's end given by the gate: a paid order in the reach is given back once and its stacks are the player's again; a second order not yet paid is dropped with nothing given", () => {
    const engine = createShopEngine({ config, startTick: 0, wallet: { looseStacks: 20, rolls: 0, potDollars: 0 } });
    const open = { level1TalkActive: false, salDealing: false };
    const before = engine.availableDollars;
    engine.buyDirect("lighter");
    engine.step(open);
    engine.buyDirect("lighter");
    for (let i = 0; i < 20; i++) engine.step(open);
    expect(engine.buying.queue.map((o) => `${o.phase} ${o.paid}`)).toEqual(["reaching_under true", "queued false"]);
    expect(engine.wallet.looseStacks).toBe(19);
    engine.step({ ...open, nightOver: true });
    expect(engine.buying.queue).toEqual([]);
    expect(engine.givenBack.map((g) => `${g.uid} ${g.item} ${g.stacks} ${g.dollars} ${g.phase}`)).toEqual(["bought.1 lighter 1 10 reaching_under"]);
    expect(engine.wallet.looseStacks).toBe(20);
    expect(engine.availableDollars).toBe(before);
    for (let i = 0; i < REACH + SLIDE + 60; i++) engine.step({ ...open, nightOver: true });
    expect(engine.givenBack.length).toBe(1);
    expect(engine.wallet.looseStacks).toBe(20);
    expect(engine.buying.purchaseHistory).toEqual([]);
  });

  it("a new night begun in the same world after a giving back: on the tick it begins the list is empty and the card reads the game's count alone, with no stacks of the night before", () => {
    const p = play({ 200: "shop.buy:lighter", 260: LEAVE }, 300);
    const shop = p.night.set.shop;
    expect(shop.engine().givenBack.length).toBe(1);
    expect(p.w.shop.card.dollars).toBe(200);
    const games = p.w.game.view!.seats.You.dollars;
    expect(games).toBe(200);
    // The rollover as the shop's other files give it (tests/shop.engine-integration.test.ts): night_started on a tick past 0, through the system's own step.
    const tick = p.w.tick + 1;
    p.w.game.happenings = [{ kind: "night_started", tick, hand: 0, nightNumber: 2, seed: 2, startDollars: 200, lastNightBust: false }];
    shop.step(p.w, stillInputs(tick, config), tick, p.night.engine.ctx);
    expect(shop.engine().givenBack).toEqual([]);
    expect(shop.engine().availableDollars, "the shop's dollars on the tick the new night begins").toBe(games);
    expect(p.w.shop.card.dollars, "the card on the tick the new night begins").toBe(games);
  });

  it("the engine alone: an order paid for and held \"waiting\" is given back at the night's end as one in the reach is, and no reach begins for it after the night", () => {
    // Paid and "waiting" is where the cap leaves an order whose price was taken on a tick it then let nothing go
    // (src/shop/buying.ts, settleTakingPayment; a night of it is in tests/shop.cap.test.ts). That state is set here
    // by hand on a paid order, so that this row reads the night's end alone.
    const engine = createShopEngine({ config, startTick: 0, wallet: { looseStacks: 20, rolls: 0, potDollars: 0 } });
    const open = { level1TalkActive: false, salDealing: false };
    engine.buyDirect("lighter");
    for (let i = 0; i < 20; i++) engine.step(open);
    expect(engine.buying.queue.map((o) => `${o.phase} ${o.paid}`)).toEqual(["reaching_under true"]);
    (engine.buying.queue[0] as { phase: string }).phase = "waiting";
    expect(engine.wallet.looseStacks).toBe(19);
    engine.step({ ...open, nightOver: true });
    expect(engine.buying.queue).toEqual([]);
    expect(engine.givenBack.map((g) => `${g.uid} ${g.item} ${g.stacks} ${g.dollars} ${g.phase}`)).toEqual(["bought.1 lighter 1 10 waiting"]);
    expect(engine.wallet.looseStacks).toBe(20);
    for (let i = 0; i < REACH + SLIDE + 60; i++) {
      engine.step({ ...open, nightOver: true });
      // world.shop.serve is the queue's order in hand (engine.syncWorld): an empty queue is no serve.
      expect(engine.buying.queue.length, `step ${i}: no order after the night`).toBe(0);
    }
    expect(engine.givenBack.length).toBe(1);
    expect(engine.wallet.looseStacks).toBe(20);
    expect(engine.buying.purchaseHistory).toEqual([]);
  });
});
