// THE REACH AS IT IS SHOWN WHEN HIS HAND IS CALLED AWAY (the lead's B10078, Dec 17, 2026).
//
// A hand called away from a reach sets the ORDER'S clock back to a re-grip from the reach's end (B9290,
// src/shop/buying.ts). Sal's arm is drawn from `world.shop.serve.since`; on the parent 2e97702d96 that field is
// the order's clock, so on the cut's own tick the drawn reach went back up to 16 ticks at once (MEASURED there on
// the 18 things night, tests/talk.serveseam.test.ts: 9 such cuts, the left wrist 140 to 310 mm in that one tick).
// NOW the field shows the reach where it stood on the tick before the cut, for as long as the order's clock
// stands, and the order's clock again on the tick it runs.
//
// What these rows hold, by ticks and by state only, on the shop alone (no body, no talk, no drawn man):
//   - RED on the parent: called away past the re-grip mark, the shown reach stands where it was the tick before
//   - the order's own clock, the tick the slide begins, the tick it is delivered and the debits are what they
//     were (asked here tick for tick against the rule in src/shop/buying.ts, green on the parent too)
//   - controls: called away at the mark (equal), one tick under it (close) and far under it: shown = the order's
//   - a second call away inside the re-grip; the next order's reach shows its own clock from its first tick
// What is NOT here: the drawn arm (src/scenes/sal, its owner's rows and tests/talk.serveseam.test.ts); a night
// restored inside such a cut (the shown clock is not saved: it shows the order's clock); a headset (UNKNOWN).
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type World } from "../src/core/world";
import { createShopEngine } from "../src/shop";
import { SERVE_REGRIP_TICKS, type ServeGate } from "../src/shop/buying";
import { computeServeGate } from "../src/shop/system";

const REACH = Math.round(config.shop.reachUnderSeconds * config.clock.tickHz);
const SLIDE = Math.round(config.shop.slideAcrossSeconds * config.clock.tickHz);
/** The clock a called-away reach is set back to: a re-grip and one tick from the reach's end. */
const MARK = REACH - SERVE_REGRIP_TICKS - 1;

/** The shop alone with a glass paid for and its reach begun on tick 2; every step is shown to a world. */
const bench = () => {
  const world: World = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  const idle = (tick: number): ServeGate => {
    const w: World = emptyWorld(config, config.seed, "capture", "hand.before-draw");
    w.tick = tick;
    return computeServeGate(w, config);
  };
  const shop = createShopEngine({ wallet: { looseStacks: 10, rolls: 0, potDollars: 0 } });
  shop.buyDirect("glass");
  const spends: string[] = [];
  let delivered = 0;
  const step = (tick: number, gate: Partial<ServeGate>) => {
    const out = shop.step({ ...idle(tick), ...gate });
    for (const sp of out.serve.spends) spends.push(sp.what);
    delivered += out.serve.delivered.length;
    world.tick = tick;
    shop.syncWorld(world);
    const serve = world.shop.serve;
    const order = shop.buying.queue.find((o) => o.phase === "reaching_under" || o.phase === "sliding");
    return {
      phase: serve?.phase ?? null,
      /** The reach as shown, and the order's own clock, in ticks into the phase. */
      shown: serve ? tick - serve.since : null,
      clock: order ? tick - order.phaseSinceTick : null,
    };
  };
  step(1, {});
  step(2, { gameMoneySpent: [{ to: "house", stacks: 1, what: "glass" }], handTakes: undefined });
  const order = shop.buying.queue[0]!;
  expect([order.phase, order.phaseSinceTick, order.paid]).toEqual(["reaching_under", 2, true]);
  /** His hand at the order until its clock reads `to`; the last tick stepped is returned. */
  const reachTo = (from: number, to: number): number => {
    let t = from;
    for (; ; t++) {
      const now = step(t, { salServes: order.uid });
      expect(now.shown, `tick ${t}: his hand at it, the shown reach is the order's clock`).toBe(now.clock);
      if (now.clock === to) return t;
      expect(now.phase, `tick ${t}`).toBe("reaching_under");
    }
  };
  return { shop, order, spends, step, reachTo, delivered: () => delivered };
};

describe("shop.reachshown: his hand called away from a reach (the shop alone)", () => {
  it(`called away past the mark (clock ${MARK + 8}, ${MARK + 12}, ${REACH - 1}): the order's clock goes back to ${MARK}, the shown reach stands where it was the tick before, on the cut's own tick and every tick away`, () => {
    for (const at of [MARK + 8, MARK + 12, REACH - 1]) {
      const { order, step, reachTo } = bench();
      const last = reachTo(3, at);
      for (let t = last + 1; t <= last + 300; t++) {
        const now = step(t, { salServes: null });
        expect(now.phase, `away at ${at}, tick ${t}`).toBe("reaching_under");
        expect(now.clock, `away at ${at}, tick ${t}: the order's clock stands at the mark`).toBe(MARK);
        expect(now.shown, `away at ${at}, tick ${t}: the shown reach stands where it was`).toBe(at);
      }
      expect(order.paid).toBe(true);
    }
  });

  it("his hand back: the shown reach is the order's clock from the first tick it runs, and the slide, the thing and the debit come on the ticks of the order's clock", () => {
    for (const at of [MARK + 8, REACH - 1]) {
      const { order, spends, step, reachTo, delivered } = bench();
      const last = reachTo(3, at);
      const AWAY = 77;
      for (let t = last + 1; t <= last + AWAY; t++) step(t, { salServes: null });
      const back = last + AWAY + 1;
      for (let t = back; t < back + SERVE_REGRIP_TICKS; t++) {
        const now = step(t, { salServes: order.uid });
        expect([now.phase, now.clock, now.shown], `back on ${back}, tick ${t}`).toEqual(["reaching_under", MARK + 1 + (t - back), MARK + 1 + (t - back)]);
      }
      const slides = back + SERVE_REGRIP_TICKS;
      expect(step(slides, { salServes: order.uid }), "the slide begins a re-grip and one tick after his hand is back").toEqual({ phase: "sliding", shown: 0, clock: 0 });
      expect(order.phaseSinceTick).toBe(slides);
      for (let t = slides + 1; t < slides + SLIDE; t++) expect(step(t, { salServes: order.uid }).shown, `tick ${t}: a slide shows its own clock`).toBe(t - slides);
      expect(delivered()).toBe(0);
      step(slides + SLIDE, { salServes: order.uid });
      expect([order.phase, delivered(), spends], "one thing, on the slide's last tick, one debit").toEqual(["delivered", 1, ["glass"]]);
    }
  });

  it(`controls, called away at the mark (equal), one tick under it (close) and far under it: nothing is set back and the shown reach is the order's clock on every tick`, () => {
    for (const at of [MARK, MARK - 1, 40]) {
      const { order, step, reachTo } = bench();
      const last = reachTo(3, at);
      for (let t = last + 1; t <= last + 300; t++) {
        const now = step(t, { salServes: "bought.99" });
        expect([now.phase, now.clock, now.shown], `away at ${at}, tick ${t}`).toEqual(["reaching_under", at, at]);
      }
      const now = step(last + 301, { salServes: order.uid });
      expect([now.clock, now.shown], `away at ${at}: back`).toEqual([at + 1, at + 1]);
    }
  });

  it("called away a second time inside the re-grip: the shown reach stands where that second cut found it", () => {
    const { order, step, reachTo } = bench();
    const last = reachTo(3, REACH - 1);
    let t = last + 1;
    for (; t <= last + 20; t++) expect(step(t, { salServes: null }).shown).toBe(REACH - 1);
    for (let i = 0; i < 5; i++, t++) expect(step(t, { salServes: order.uid }).shown, `tick ${t}`).toBe(MARK + 1 + i);
    for (let i = 0; i < 40; i++, t++) {
      const now = step(t, { salServes: null });
      expect([now.clock, now.shown], `tick ${t}: away again`).toEqual([MARK, MARK + 5]);
    }
    expect(step(t, { salServes: order.uid }).shown).toBe(MARK + 1);
  });

  it("the next order's reach shows its own clock from its first tick, with the first one's cut still the last thing shown of a reach", () => {
    const { shop, order, step, reachTo } = bench();
    shop.buyDirect("glass");
    const last = reachTo(3, REACH - 1);
    let t = last + 1;
    for (; t <= last + 30; t++) step(t, { salServes: null });
    for (; order.phase !== "delivered"; t++) step(t, { salServes: order.uid });
    const second = shop.buying.queue.find((o) => o.uid !== order.uid)!;
    for (let i = 0; i < 4 && second.phase !== "reaching_under"; i++, t++) step(t, { gameMoneySpent: [{ to: "house", stacks: 1, what: "glass" }], handTakes: undefined });
    expect(second.phase, "the second glass is in his hand").toBe("reaching_under");
    for (let i = 0; i < 60; i++, t++) {
      const now = step(t, { salServes: second.uid });
      expect(now.shown, `tick ${t}: the second reach`).toBe(now.clock);
    }
  });
});
