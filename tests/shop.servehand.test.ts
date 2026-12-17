// NO THING COMES OUT WITHOUT HIS HAND ON IT (the lead's B9290, Dec 16, 2026: "pair real serve action to order,
// refuse to make progress without the matching hand ... Don't break an active transaction/slide; no blanket buy
// blackout for a stage ... Check end/refund, no softlock, delays").
//
// The men's puppet begins "serve" for the shop's order when his body is free and lets a step of the game's cut it
// on any tick. BEFORE (MEASURED on this branch's parent 8f3e5518, night.later, seed 2, autoplay, the ball, darts,
// dice, peanuts and beer pressed on 104, 830, 1556, 2282, 3008): of 395 ticks of sliding, 104 had his body in
// another action (the darts' whole slide 1676 to 1754 inside his "deal"; the beer's last 25 inside "deal the
// draw"). NOW the shop reads the uid his "serve" is for (world.men.Sal.action and args[0], read only, never his
// inbox): the reach's clock stands while it is not this order's, and the slide does not begin in front of a step
// of the game's that has its tick and would cut it. A slide once begun is never held.
//
// What these rows hold, by ticks and by state only (seconds are printed, never asked):
//   - a night, five things: no tick of any slide without his "serve" for that order; five debits, five things,
//     all five his within a bound of the night's own (the last press + PER_ORDER_TICKS each), nothing left owed
//   - the shop alone: no body at his seat, the serve runs on its clock as before; his hand away or at another
//     order, the reach's clock stands, for any length, and the slide begins no sooner than a re-grip after it is
//     back; a dated step holds the slide
//     under the table; a slide begun goes to its end with his hand away; the night's end in a held reach gives
//     the price back once and serves nothing
// What is NOT here: a step of the player's own (no tick of its own) that cuts a slide under way; the cards of a
// draw that leave the deck while his hand takes money (the table's, B9290 b); the drawn body; a headset (UNKNOWN:
// nothing here is called MET).
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { scriptedSource } from "../src/core/inputs";
import { emptyWorld, type World } from "../src/core/world";
import { createShopEngine } from "../src/shop";
import { SERVE_HAND_COMES_TICKS, SERVE_REGRIP_TICKS, SERVE_STEP_HOLD_MOST_TICKS, type ServeGate } from "../src/shop/buying";
import { computeServeGate } from "../src/shop/system";
import { readTheList } from "../src/sound/testing/listread";

const REACH = Math.round(config.shop.reachUnderSeconds * config.clock.tickHz);
const SLIDE = Math.round(config.shop.slideAcrossSeconds * config.clock.tickHz);

describe("shop.servehand: a night of five things (night.later, seed 2, autoplay; the lead's B9287 night)", () => {
  beforeAll(async () => { await readTheList(); });

  it("no tick of any slide without his serve for that order; five debits, five things, each his inside the bound", () => {
    const BUYS: [number, string][] = [[104, "ball"], [830, "darts"], [1556, "dice"], [2282, "peanuts"], [3008, "beer"]];
    /** A bound of state: the night goes on until all five are his, at most this many ticks an order after the last press. */
    const PER_ORDER_TICKS = 1800;
    const BOUND = BUYS[BUYS.length - 1]![0] + BUYS.length * PER_ORDER_TICKS;
    const night = startNight({ preset: "night.later", seed: 2, mode: "capture", autoplay: true } as Parameters<typeof startNight>[0]);
    night.setSource(scriptedSource(BUYS.map(([tick, id]) => ({ tick, presses: [`shop.buy:${id}`] })) as Parameters<typeof scriptedSource>[0], config));
    const w = night.engine.world as World;
    const debits: { what: string; tick: number }[] = [];
    const rows = new Map<string, { item: string; reach: number | null; slide: number | null; lies: number | null; held: number; away: string[] }>();
    while (w.tick < BOUND && !w.game.over && !((w.shop.bought ?? []).length === BUYS.length && !w.shop.serve)) {
      night.engine.step(1);
      for (const h of w.game.happenings as readonly { kind: string; to?: string; what?: string }[]) if (h.kind === "money_spent" && h.to === "house") debits.push({ what: String(h.what), tick: w.tick });
      const serve = w.shop.serve;
      if (serve) {
        const sal = w.men.Sal;
        const on = sal.action === "serve" && sal.args[0] === serve.uid;
        const row = rows.get(serve.uid) ?? { item: serve.item, reach: null, slide: null, lies: null, held: 0, away: [] };
        rows.set(serve.uid, row);
        if (serve.phase === "reaching_under" && row.reach === null) row.reach = w.tick;
        if (serve.phase === "reaching_under" && !on) row.held++;
        if (serve.phase === "sliding") {
          if (row.slide === null) row.slide = w.tick;
          if (!on) row.away.push(`${w.tick}: ${sal.action}`);
        }
      }
      for (const b of w.shop.bought ?? []) { const row = rows.get(b.uid); if (row && row.lies === null) row.lies = w.tick; }
    }
    for (const [uid, r] of rows) {
      const debit = debits.find((d) => d.what === r.item)!.tick;
      console.log(`[servehand] ${r.item} (${uid}): debit ${debit}, reach ${r.reach}, ${r.held} ticks of it with his hand elsewhere, slide ${r.slide}, lies ${r.lies} (${(((r.lies ?? w.tick) - debit) / config.clock.tickHz).toFixed(2)} s after the debit, a measure)`);
    }
    expect(debits.map((d) => d.what), "one debit for each thing, in the order pressed").toEqual(BUYS.map(([, id]) => id));
    expect([...rows.values()].map((r) => r.item)).toEqual(BUYS.map(([, id]) => id));
    for (const r of rows.values()) {
      expect(r.slide, `${r.item}: it slid`).not.toBeNull();
      expect(r.lies, `${r.item}: it is the player's before tick ${BOUND}`).not.toBeNull();
      expect(r.away, `${r.item}: ticks of its slide with his body in another action or at another order`).toEqual([]);
    }
    expect((w.shop.held ?? []).length + (w.shop.orders ?? []).length, "nothing is left held or in line").toBe(0);
    expect((w.things.owed ?? []).filter((x) => x.kind === "purchase").reduce((n, x) => n + x.stacks, 0), "no price is left owed").toBe(0);
  }, 900000);
});

describe("shop.servehand: the first night's opening talk, a step of his due behind it (night.first, seed 1987, autoplay)", () => {
  beforeAll(async () => { await readTheList(); });

  it("two beers pressed on 200 and 230 both lie inside the bound: no thing stands under the table behind a step the talk holds", () => {
    const PRESSED = [200, 230];
    /** A bound of state: until both lie, at most 1,800 ticks an order after the last press. */
    const BOUND = PRESSED[1]! + 2 * 1800;
    const night = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: true } as Parameters<typeof startNight>[0]);
    night.setSource(scriptedSource(PRESSED.map((tick) => ({ tick, presses: ["shop.buy:beer"] })) as Parameters<typeof scriptedSource>[0], config));
    const w = night.engine.world as World;
    const rows = new Map<string, { reach: number; slide: number | null; lies: number | null; atEnd: number }>();
    while (w.tick < BOUND && !w.game.over && (w.shop.bought ?? []).length < PRESSED.length) {
      night.engine.step(1);
      const serve = w.shop.serve;
      if (serve) {
        const row = rows.get(serve.uid) ?? { reach: w.tick, slide: null, lies: null, atEnd: 0 };
        rows.set(serve.uid, row);
        if (serve.phase === "reaching_under" && w.tick - serve.since >= REACH - 1) row.atEnd++;
        if (serve.phase === "sliding" && row.slide === null) row.slide = w.tick;
      }
      for (const b of w.shop.bought ?? []) { const row = rows.get(b.uid); if (row && row.lies === null) row.lies = w.tick; }
    }
    console.log(`[servehand] night.first seed 1987: ${[...rows].map(([uid, r]) => `${uid} reach ${r.reach}, ${r.atEnd} ticks at the reach's end, slide ${r.slide}, lies ${r.lies}`).join("; ")}; run to ${w.tick}`);
    expect((w.shop.bought ?? []).map((b) => b.item)).toEqual(["beer", "beer"]);
    for (const [uid, r] of rows) {
      expect(r.atEnd, `${uid}: ticks held at the reach's end`).toBeLessThanOrEqual(SERVE_STEP_HOLD_MOST_TICKS + 1);
      expect(r.lies! - r.reach, `${uid}: from the reach to the thing lying`).toBeLessThanOrEqual(REACH + SLIDE + SERVE_STEP_HOLD_MOST_TICKS + 1);
    }
  }, 240_000);
});

describe("shop.servehand: the shop alone (controls)", () => {
  const idle = (tick: number): ServeGate => {
    const world: World = emptyWorld(config, config.seed, "capture", "hand.before-draw");
    world.tick = tick;
    return computeServeGate(world, config);
  };
  /** A glass paid for and its reach begun on tick 2 (no hand takes a price here: tests/shop.pricefirst-hand.test.ts). */
  const reaching = () => {
    const shop = createShopEngine({ wallet: { looseStacks: 5, rolls: 0, potDollars: 0 } });
    shop.buyDirect("glass");
    const spends: string[] = [];
    const step = (tick: number, gate: Partial<ServeGate>) => {
      const out = shop.step({ ...idle(tick), ...gate });
      for (const sp of out.serve.spends) spends.push(sp.what);
      return out;
    };
    step(1, {});
    // No table on this bench (`handTakes` taken out of the gate): with one, no reach begins on the debit's tick (B9353).
    step(2, { gameMoneySpent: [{ to: "house", stacks: 1, what: "glass" }], handTakes: undefined });
    const order = shop.buying.queue[0]!;
    expect([order.phase, order.phaseSinceTick, order.paid]).toEqual(["reaching_under", 2, true]);
    return { shop, order, spends, step };
  };

  it("the gate of a world with no body at his seat names no hand and no dated step", () => {
    const gate = idle(5);
    expect("salServes" in gate).toBe(false);
    expect(gate.gameStepDueInTicks).toBeNull();
  });

  it("no body at his seat: the reach and the slide run on their own clocks, as before", () => {
    const { order, step } = reaching();
    for (let t = 3; t < 2 + REACH; t++) { step(t, {}); expect(order.phase, `tick ${t}`).toBe("reaching_under"); }
    step(2 + REACH, {});
    expect([order.phase, order.phaseSinceTick]).toEqual(["sliding", 2 + REACH]);
    for (let t = 3 + REACH; t < 2 + REACH + SLIDE; t++) step(t, {});
    expect(order.phase).toBe("sliding");
    step(2 + REACH + SLIDE, {});
    expect(order.phase).toBe("delivered");
  });

  it("his hand comes on time: the same ticks as with no body", () => {
    const { order, step } = reaching();
    for (let t = 3; t < 2 + REACH; t++) step(t, { salServes: t - 2 >= SERVE_HAND_COMES_TICKS ? order.uid : null });
    expect(order.phase).toBe("reaching_under");
    step(2 + REACH, { salServes: order.uid });
    expect([order.phase, order.phaseSinceTick]).toEqual(["sliding", 2 + REACH]);
  });

  it("his hand elsewhere, or at another order, from the start: the reach's clock stands for as long as it is, and the whole reach is made when it is back; one debit", () => {
    for (const elsewhere of [null, "bought.99"]) {
      const { order, spends, step } = reaching();
      const AWAY = 5000;
      let t = 3;
      for (; t < 3 + AWAY; t++) { step(t, { salServes: elsewhere }); expect(order.phase, `${elsewhere}, tick ${t}`).toBe("reaching_under"); }
      const back = t;
      // The clock counted the ticks his body has to come in, one more on the first tick it was missed, and no more.
      const left = REACH - (SERVE_HAND_COMES_TICKS + 1);
      for (; t < back + left; t++) { step(t, { salServes: order.uid }); expect(order.phase, `his hand back on ${back}, tick ${t}`).toBe("reaching_under"); }
      step(t, { salServes: order.uid });
      expect([order.phase, order.phaseSinceTick], `${elsewhere}`).toEqual(["sliding", back + left]);
      expect(spends).toEqual(["glass"]);
    }
  });

  it("his hand taken from a reach all but made: the slide begins a re-grip after it is back, not on the tick it is", () => {
    const { order, step } = reaching();
    let t = 3;
    for (; t < REACH - 1; t++) step(t, { salServes: order.uid });
    for (; t < 3000; t++) { step(t, { salServes: null }); expect(order.phase, `tick ${t}`).toBe("reaching_under"); }
    const back = t;
    for (; t < back + SERVE_REGRIP_TICKS; t++) { step(t, { salServes: order.uid }); expect(order.phase, `his hand back on ${back}, tick ${t}`).toBe("reaching_under"); }
    step(t, { salServes: order.uid });
    expect([order.phase, order.phaseSinceTick]).toEqual(["sliding", back + SERVE_REGRIP_TICKS]);
  });

  it("a step of the game's dated inside the slide: the thing waits under the table and comes out when no step is that near", () => {
    const { order, step } = reaching();
    let t = 3;
    for (; t < 2 + REACH; t++) step(t, { salServes: order.uid });
    for (let due = SLIDE; due >= 0; due--, t++) { step(t, { salServes: order.uid, gameStepDueInTicks: due }); expect(order.phase, `a step due in ${due}`).toBe("reaching_under"); }
    step(t, { salServes: order.uid, gameStepDueInTicks: SLIDE + 1 });
    expect([order.phase, order.phaseSinceTick], "a step farther off than the slide is long holds nothing").toEqual(["sliding", t]);
  });

  it("step after step dated inside the slide holds one order no longer than the shop's own most: then it slides, and the game waits for the slide", () => {
    const { order, spends, step } = reaching();
    let t = 3;
    for (; t < 2 + REACH; t++) step(t, { salServes: order.uid });
    const from = t;
    for (; t < from + SERVE_STEP_HOLD_MOST_TICKS; t++) { step(t, { salServes: order.uid, gameStepDueInTicks: 1 }); expect(order.phase, `held, tick ${t}`).toBe("reaching_under"); }
    step(t, { salServes: order.uid, gameStepDueInTicks: 1 });
    expect([order.phase, order.phaseSinceTick, order.stepHeldTicks], "the hold's last tick is its 240th").toEqual(["sliding", from + SERVE_STEP_HOLD_MOST_TICKS, SERVE_STEP_HOLD_MOST_TICKS]);
    expect(spends).toEqual(["glass"]);
  });

  it("a step that stands past its tick has no date: the gate names none, and one just come due or just taken is due now", () => {
    const at = (tick: number, dueTick: number | null, waitingSince: number): ServeGate => {
      const world: World = emptyWorld(config, config.seed, "capture", "hand.before-draw");
      world.tick = tick;
      (world.game as { pending: unknown }).pending = { actor: "Sal", what: "start_hand" };
      (world.game as { nextStepTick: number | null }).nextStepTick = dueTick;
      (world.game as { waitingSince: number }).waitingSince = waitingSince;
      return computeServeGate(world, config);
    };
    expect(at(1000, 1050, 0).gameStepDueInTicks, "dated 50 ticks on").toBe(50);
    expect(at(1000, 1000, 0).gameStepDueInTicks, "due on this tick").toBe(0);
    expect(at(1000, 997, 0).gameStepDueInTicks, "due 3 ticks ago: his body has yet to follow").toBe(0);
    expect(at(1000, 996, 0).gameStepDueInTicks, "4 ticks past its tick: held by what has no tick").toBeNull();
    expect(at(1000, 100, 0).gameStepDueInTicks, "900 ticks past its tick (the opening talk)").toBeNull();
    expect(at(1000, 100, 998).gameStepDueInTicks, "a step taken 2 ticks ago").toBe(0);
    expect(at(1000, null, 0).gameStepDueInTicks, "the player's own step, no tick").toBeNull();
  });

  it("B9375, his body still in the serve of the thing before and no order in hand: the next order is not asked, for any length, and stays in the queue unpaid; it is asked on the first tick his body is out of it; no body at his seat, at once", () => {
    for (const away of [1, 59, 5 * 1800]) {
      const shop = createShopEngine({ wallet: { looseStacks: 5, rolls: 0, potDollars: 0 } });
      shop.buyDirect("glass");
      const spends: number[] = [];
      const step = (tick: number, gate: Partial<ServeGate>) => { if (shop.step({ ...idle(tick), ...gate }).serve.spends.length > 0) spends.push(tick); };
      let t = 1;
      for (; t <= away; t++) {
        step(t, { salServes: "bought.99" });
        expect([shop.buying.queue.map((o) => [o.itemId, o.phase, o.paid === true]), spends], `tick ${t} of ${away}`).toEqual([[["glass", "queued", false]], []]);
      }
      step(t, { salServes: null });
      expect([shop.buying.queue[0]!.phase, spends], `his body home on ${t}`).toEqual(["taking_payment", [t]]);
    }
    const shop = createShopEngine({ wallet: { looseStacks: 5, rolls: 0, potDollars: 0 } });
    shop.buyDirect("glass");
    expect(shop.step(idle(1)).serve.spends.length, "no body: asked on the first tick").toBe(1);
  });

  it("B9375, an order in hand is not kept by it: his body in this order's serve, the reach and the slide go on", () => {
    const { order, step } = reaching();
    for (let t = 3; t <= 2 + REACH + SLIDE; t++) step(t, { salServes: order.uid });
    expect(order.phase).toBe("delivered");
  });

  it("a slide once begun is never held: his hand away and a step due, it lies on its own tick", () => {
    const { shop, order, step } = reaching();
    let t = 3;
    for (; t <= 2 + REACH; t++) step(t, { salServes: order.uid });
    expect(order.phase).toBe("sliding");
    for (; t < 2 + REACH + SLIDE; t++) { step(t, { salServes: null, gameStepDueInTicks: 0 }); expect(order.phase, `tick ${t}`).toBe("sliding"); }
    step(t, { salServes: null, gameStepDueInTicks: 0 });
    expect(order.phase).toBe("delivered");
    expect(shop.buying.purchaseHistory.length).toBe(1);
  });

  it("the night ends in a reach held for his hand: the price is given back once, nothing is served, the order is gone", () => {
    const { shop, step } = reaching();
    for (let t = 3; t < 400; t++) step(t, { salServes: null });
    step(400, { salServes: null, nightOver: true });
    step(401, { salServes: null, nightOver: true });
    expect(shop.buying.queue).toEqual([]);
    expect(shop.givenBack.map((g) => [g.item, g.stacks, g.phase])).toEqual([["glass", 1, "reaching_under"]]);
    expect(shop.buying.purchaseHistory).toEqual([]);
  });
});
