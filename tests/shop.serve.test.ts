// The serve as the world holds it and as it is drawn (kit/13-SHOP.md, section 4): Sal "reaches under his side of
// the table (the sound shop.under) and slides the thing across the felt (the sound shop.slide) to where the player
// can take it". world.shop.serve says what is being served and since when; the table's system makes the thing
// and slides it (the lead's ruling B357), so where it is on the way is not the shop's to say.
import { describe, expect, it } from "vitest";
import { gamePresets } from "../src/capture/presets";
import { makeWorldTake, parseWorldTake, startNight, worldAt, worldTakeText } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { ShopServe } from "../src/core/world";
import { TABLE } from "../src/scenes/table/layout";
import { createBuyingState, enforceMaxLooseOfAKind, headSees, nextOrderUid, orderUid, orderUidOfThing, readLooseFromWorld, thingIdsOfOrder } from "../src/shop/buying";
import { createShopEngine } from "../src/shop/engine";

const HZ = config.clock.tickHz;
const UNDER = Math.max(1, Math.round(config.shop.reachUnderSeconds * HZ));
const SLIDE = Math.max(1, Math.round(config.shop.slideAcrossSeconds * HZ));

describe("the serve", () => {
  // Two tests stood here until the shop stopped placing bought things (the lead's rulings B357 and B367, point 2):
  // "nothing slides while Sal takes the price or reaches under, or when no serve is under way" and "for each of
  // the eighteen places: the thing starts on Sal's side, stays on the felt, never goes back, slows to a stop, and
  // stops where the bought thing then stands". They measured src/shop/serve.ts, the shop's own slide path to its
  // own eighteen places; both are gone with it. The slide is the table's now, and its promises (the way through
  // no thing, a landed thing clear of every other thing) are tested against the table's reader on its branch.
  it("in a night a bought flare is taken through paying, reaching under and sliding by the world, each sound at its phase's first tick, and it is among the bought things from the tick the slide ends", () => {
    const preset = "shop.flare";
    const night = startNight({ preset });
    const w = night.engine.world;
    const seen: { tick: number; phase: string; since: number; uid: string; item: string }[] = [];
    let boughtAt = -1;
    const soundAt: Record<string, number> = {};
    let heard = 0;
    // The price first (the lead's B9264, B9325, B9353): the order is named in world.shop.priceDue while Sal takes
    // its price, and world.shop.serve is null until he has it. The serve is the reach and the slide alone.
    let dueTicks = 0;
    // The reach's own clock (B9290): it stands on a tick his hand is at something else (a step of the game's that
    // is his), and `since` moves on with it. `lastUnder` is the reach's `since` on its last tick; `stood` the ticks
    // the clock stood, and on each of them his action was not the serve.
    let lastUnder = -1;
    let stood = 0;
    for (let i = 0; i < gamePresets[preset].seconds * HZ; i++) {
      night.engine.step(1);
      const s = w.shop.serve;
      const due = (w.shop as { priceDue?: string }).priceDue;
      if (due !== undefined) {
        expect(due, `tick ${w.tick}`).toBe("bought.1");
        expect(s, `tick ${w.tick}: no serve while the price is due`).toBeNull();
        expect(seen.length, `tick ${w.tick}: the price is not due again after the reach began`).toBe(0);
        dueTicks++;
      }
      if (s && s.phase === "reaching_under") {
        if (lastUnder >= 0 && s.since !== lastUnder) {
          stood += s.since - lastUnder;
          expect(w.men.Sal.action, `tick ${w.tick}: the reach's clock stood`).not.toBe("serve");
        }
        lastUnder = s.since;
      }
      if (s && (seen.length === 0 || seen[seen.length - 1].phase !== s.phase)) seen.push({ tick: w.tick, ...s });
      if (boughtAt < 0 && w.shop.bought.some((b) => b.item === "flare")) boughtAt = w.tick;
      for (; heard < w.sound.events.length; heard++) {
        const e = w.sound.events[heard];
        if ((e.id === "shop.under" || e.id === "shop.slide") && soundAt[e.id] === undefined) soundAt[e.id] = e.tick;
      }
      if (boughtAt >= 0 && !s) break;
    }
    const phases = seen.map((s) => s.phase);
    expect(phases).toEqual(["reaching_under", "sliding"]);
    expect(dueTicks, "the price was due before the reach").toBeGreaterThan(0);
    const under = seen[seen.length - 2];
    const slide = seen[seen.length - 1];
    expect(under.item).toBe("flare");
    expect(slide.item).toBe("flare");
    // one name from the first phase to the thing bought: the first order of the night
    expect(seen.map((x) => x.uid)).toEqual(seen.map(() => "bought.1"));
    // the reach runs its own length on its own clock: from its last `since` to the slide, UNDER ticks; from its
    // first tick, UNDER and the ticks the clock stood for a step of the game's that was his
    expect(slide.since - lastUnder).toBe(UNDER);
    expect(slide.since - under.since).toBe(UNDER + stood);
    console.log(`MEASURED shop.flare: the price due ${dueTicks} ticks; reach from ${under.since}, its clock stood ${stood} ticks, slide ${slide.since}, bought ${boughtAt}`);
    // a sound's row carries the tick it was made in; the phase is counted from the state that tick leaves
    expect(under.since - soundAt["shop.under"]).toBeGreaterThanOrEqual(0);
    expect(under.since - soundAt["shop.under"]).toBeLessThanOrEqual(1);
    expect(slide.since - soundAt["shop.slide"]).toBeGreaterThanOrEqual(0);
    expect(slide.since - soundAt["shop.slide"]).toBeLessThanOrEqual(1);
    // the phase is counted from the first state that holds it
    expect(under.tick).toBe(under.since);
    expect(slide.tick).toBe(slide.since);
    // the thing stands among the bought ones at the state the slide would end in, and the serve is over
    expect(boughtAt - slide.since).toBe(SLIDE);
    expect(w.shop.serve).toBeNull();
    expect(w.shop.bought.map((b) => b.item)).toEqual(["flare"]);
    expect(w.shop.bought).toEqual([{ uid: "bought.1", item: "flare", tick: boughtAt }]);
    expect(w.shop.orders).toEqual([]);
    expect(w.shop.gone).toEqual([]);
  });
});

// The lead's ruling B357 (Dec 4, 2026): the table makes, slides and takes away every bought thing, and reads what
// and when from world.shop alone. So the serve, the orders that wait and the names of the things bought are in the
// world as plain data, and a take cut anywhere in a serve holds all of it.
describe("the serve in the world (B357)", () => {
  // Three things bought in three ticks, on a later night: the first is served while the other two wait.
  const script = [
    { tick: 30, presses: ["shop.buy:flare"] },
    { tick: 31, presses: ["shop.buy:darts"] },
    { tick: 32, presses: ["shop.buy:ball"] },
  ];
  // The three were bought inside 30 seconds while no price was taken by hand. Now Sal takes each price in his
  // hand before he reaches (B9264, B9353), a take of 300 ticks each (src/scenes/sal/built/PLAYED.md): the night
  // is read until the third is bought, and that must be inside the old 30 seconds and the three takes.
  const MOST = 30 * HZ + 3 * 300;
  const boughtAll = (() => {
    const night = startNight({ preset: "night.later", script });
    let t = 0;
    while (t < MOST && night.engine.world.shop.bought.length < 3) { night.engine.step(1); t++; }
    return { ticks: t, bought: night.engine.world.shop.bought.length };
  })();
  const TICKS = boughtAll.ticks;
  // world.shop.serve holds the reach and the slide; the paying is world.shop.priceDue with no serve (B9325)
  const PHASES = ["taking_payment", "reaching_under", "sliding"] as const;
  const dueOf = (shop: unknown): string | undefined => (shop as { priceDue?: string }).priceDue;

  it("the three are bought before the old 30 seconds and three takes of a price are over", () => {
    console.log(`MEASURED night.later, three bought on 30, 31, 32: the third is bought after ${boughtAll.ticks} ticks (bar ${MOST})`);
    expect(boughtAll.bought).toBe(3);
    expect(boughtAll.ticks).toBeLessThan(MOST);
  });

  it("a take cut in each of the three live phases gives the same serve back, with the orders that wait and the things bought", () => {
    const take = parseWorldTake(worldTakeText(makeWorldTake({ preset: "night.later", script, ticks: TICKS })));
    const night = startNight({ preset: "night.later", script });
    const w = night.engine.world;
    /** For each order and phase: the first and the last tick into the take on which the live world held it. */
    const span: Record<string, { first: number; last: number }> = {};
    const cutAt: number[] = [];
    for (let t = 1; t <= TICKS; t++) {
      night.engine.step(1);
      const s = w.shop.serve;
      const due = dueOf(w.shop);
      // never both: the price is due, or he serves
      expect(s !== null && due !== undefined, `tick ${t}`).toBe(false);
      if (s) expect(s.phase, `tick ${t}`).not.toBe("taking_payment");
      if (!s && due === undefined) continue;
      const key = s ? `${s.uid} ${s.phase}` : `${due} taking_payment`;
      if (!span[key]) span[key] = { first: t, last: t };
      span[key].last = t;
    }
    for (const uid of ["bought.1", "bought.2", "bought.3"]) for (const phase of PHASES) expect(span[`${uid} ${phase}`], `${uid} ${phase} was seen in the world`).toBeDefined();
    for (const k of Object.keys(span)) cutAt.push(span[k].first, Math.floor((span[k].first + span[k].last) / 2), span[k].last);

    // The same night again, read tick by tick against the take.
    const again = startNight({ preset: "night.later", script });
    const live = again.engine.world;
    const cuts = new Set(cutAt);
    let checked = 0;
    let paying = 0;
    for (let t = 1; t <= TICKS; t++) {
      again.engine.step(1);
      if (!cuts.has(t)) continue;
      const back = worldAt(take, t);
      expect(back.shop.serve, `tick ${t}`).toEqual(live.shop.serve);
      expect(dueOf(back.shop), `tick ${t}`).toBe(dueOf(live.shop));
      expect(back.shop.orders, `tick ${t}`).toEqual(live.shop.orders);
      expect(back.shop.bought, `tick ${t}`).toEqual(live.shop.bought);
      expect(back.shop.gone, `tick ${t}`).toEqual(live.shop.gone);
      if (live.shop.serve === null) {
        // a cut in the paying: the order's name is given back, it still waits among the orders, no serve
        expect(dueOf(back.shop), `tick ${t}`).toBeDefined();
        expect(back.shop.orders.map((o) => o.uid), `tick ${t}`).toContain(dueOf(back.shop));
        checked++;
        paying++;
        continue;
      }
      expect(Object.keys(back.shop.serve!).sort(), `tick ${t}`).toEqual(["item", "phase", "since", "uid"]);
      // From the row alone: which phase, since when, and so when it ends.
      const s = back.shop.serve!;
      expect(s.since, `tick ${t}`).toBeLessThanOrEqual(back.tick);
      if (s.phase === "reaching_under") expect(back.tick - s.since, `tick ${t}`).toBeLessThan(UNDER);
      if (s.phase === "sliding") expect(back.tick - s.since, `tick ${t}`).toBeLessThan(SLIDE);
      checked++;
    }
    expect(checked).toBe(cuts.size);
    expect(checked).toBeGreaterThanOrEqual(9);
    // a cut in the paying of each of the three, at the least
    expect(paying).toBeGreaterThanOrEqual(3);
  });

  it("an order keeps one name from the Buy tap to the thing bought; the orders that wait are in the world, oldest first; no order is in two places", () => {
    const night = startNight({ preset: "night.later", script });
    const w = night.engine.world;
    const where: Record<string, string[]> = {};
    let sawTwoWaiting = false;
    for (let t = 1; t <= TICKS; t++) {
      night.engine.step(1);
      const names = [...w.shop.orders.map((o) => o.uid), ...(w.shop.serve ? [w.shop.serve.uid] : []), ...w.shop.bought.map((b) => b.uid)];
      expect(new Set(names).size, `tick ${w.tick}`).toBe(names.length);
      for (const o of w.shop.orders) (where[o.uid] ??= []).at(-1) === "orders" || where[o.uid].push("orders");
      if (w.shop.serve) (where[w.shop.serve.uid] ??= []).at(-1) === "serve" || where[w.shop.serve.uid].push("serve");
      for (const b of w.shop.bought) (where[b.uid] ??= []).at(-1) === "bought" || where[b.uid].push("bought");
      // Oldest first: by the tick Buy was pressed, and so by the order's number.
      for (let i = 1; i < w.shop.orders.length; i++) {
        expect(w.shop.orders[i - 1].tick, `tick ${w.tick}`).toBeLessThanOrEqual(w.shop.orders[i].tick);
        expect(Number(w.shop.orders[i - 1].uid.slice(7)), `tick ${w.tick}`).toBeLessThan(Number(w.shop.orders[i].uid.slice(7)));
      }
      // The one serve is always of an order older than every one that waits.
      if (w.shop.serve) for (const o of w.shop.orders) expect(Number(w.shop.serve.uid.slice(7)), `tick ${w.tick}`).toBeLessThan(Number(o.uid.slice(7)));
      if (w.shop.serve && w.shop.orders.length === 2) {
        sawTwoWaiting = true;
        expect(w.shop.orders.map((o) => [o.uid, o.item])).toEqual([["bought.2", "darts"], ["bought.3", "ball"]]);
        expect(w.shop.serve.uid).toBe("bought.1");
      }
    }
    expect(sawTwoWaiting).toBe(true);
    expect(w.shop.bought.map((b) => [b.uid, b.item])).toEqual([["bought.1", "flare"], ["bought.2", "darts"], ["bought.3", "ball"]]);
    // Each waits (the first may wait behind the deal or the talk), is served, is bought; never back.
    expect(where["bought.1"].slice(-2)).toEqual(["serve", "bought"]);
    expect(where["bought.1"].length).toBeLessThanOrEqual(3);
    expect(where["bought.2"]).toEqual(["orders", "serve", "bought"]);
    expect(where["bought.3"]).toEqual(["orders", "serve", "bought"]);
    expect(w.shop.serve).toBeNull();
    expect(w.shop.orders).toEqual([]);
  });

  it("names: the n-th order is bought.<n>, the things of one order are the name and then .2, .3, and a thing's id gives its order back", () => {
    expect(orderUid(1)).toBe("bought.1");
    expect(thingIdsOfOrder("bought.4", 1)).toEqual(["bought.4"]);
    expect(thingIdsOfOrder("bought.4", 3)).toEqual(["bought.4", "bought.4.2", "bought.4.3"]);
    for (const id of thingIdsOfOrder("bought.12", config.shop.dartsPerBuy)) expect(orderUidOfThing(id)).toBe("bought.12");
    for (const id of ["card.3", "lighter.1", "bought", "bought.", "bought.x", "bought.1.2.3", "xbought.1", ""]) expect(orderUidOfThing(id), id).toBeNull();
    const buying = createBuyingState();
    expect(nextOrderUid(buying)).toBe("bought.1");
    buying.purchaseHistory.push({ itemId: "ball", tick: 1, priceDollars: 10, uid: "bought.2" });
    expect(nextOrderUid(buying)).toBe("bought.3");
  });

  it("the rule of shop.maxLooseOfAKind reads the things' places from world.things and the head from world.hands.head, and names what it sends away in world.shop.gone for one tick", () => {
    const shop = createShopEngine({ wallet: { looseStacks: 50, rolls: 10, potDollars: 0 } });
    const w = startNight({ preset: "night.later" }).engine.world;
    const cap = config.shop.maxLooseOfAKind;
    // More balls than the rule allows, served one after another with nothing in the way.
    for (let i = 0; i <= cap; i++) {
      shop.buyDirect("ball");
      shop.advanceTicks(UNDER + SLIDE + 4);
    }
    const loose = shop.buying.looseItems.filter((l) => l.itemId === "ball");
    expect(loose.map((l) => l.uid)).toEqual(Array.from({ length: cap + 1 }, (_, i) => orderUid(i + 1)));
    // The table's things, as its reader will make them: one a ball, under the order's name. All in front of the head.
    const head = w.hands.head;
    const ahead = [head.p[0], head.p[1] - 0.4, head.p[2] - 0.6];
    const behind = [head.p[0], head.p[1], head.p[2] + 2];
    expect(headSees(head, ahead)).toBe(true);
    expect(headSees(head, behind)).toBe(false);
    const things = loose.map((l) => ({ id: l.uid, kind: "ball", p: [...ahead], where: "table" }));
    w.things.list.push(...(things as never[]));
    shop.readWorld(w);
    shop.step();
    shop.syncWorld(w);
    // Every ball is in view: none goes, though there is one too many.
    expect(w.shop.gone).toEqual([]);
    expect(shop.buying.looseItems.filter((l) => l.itemId === "ball")).toHaveLength(cap + 1);
    // The second and the third roll out of view: the older of the two goes, on this tick only.
    things[1].p = [...behind];
    things[2].p = [...behind];
    things[2].where = "floor";
    shop.readWorld(w);
    shop.step();
    shop.syncWorld(w);
    expect(w.shop.gone).toEqual([orderUid(2)]);
    expect(shop.buying.looseItems.some((l) => l.uid === orderUid(2))).toBe(false);
    expect(shop.buying.looseItems.find((l) => l.uid === orderUid(3))).toMatchObject({ inView: false, onTable: false });
    shop.readWorld(w);
    shop.step();
    shop.syncWorld(w);
    expect(w.shop.gone).toEqual([]);
    // A thing the table has put away has left the room: it is not counted any more.
    things[0].where = "away";
    shop.readWorld(w);
    expect(shop.buying.looseItems.some((l) => l.uid === orderUid(1))).toBe(false);
    // The rule itself, on its own list: never one in view.
    const list = [1, 2, 3].map((n) => ({ uid: orderUid(n), itemId: "ball" as const, spawnedAtTick: n, inView: true, onTable: true, confiscatedByVince: false, broken: false, flags: {} }));
    expect(enforceMaxLooseOfAKind(list, "ball", 1)).toEqual([]);
    readLooseFromWorld({ ...createBuyingState(), looseItems: list }, [], head);
    expect(list.every((l) => l.inView)).toBe(true);
  });
});
