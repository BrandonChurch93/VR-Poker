// The work a serve costs the table, tick by tick (rulings B365 and B371, 3 and 4).
//
// The table does nothing for a serve on the ticks before the slide. On the tick the slide begins it looks at
// the places of the order's list (src/scenes/table/serve-places.json), first to last, and takes the first
// that is clear as the world lies on that tick; with none clear the order goes by the floor. The work of that
// tick is counted in places looked at: never more than config.table.serve.placesTriedMost. That count is
// chosen to meet config.table.serve.searchTickMsMost milliseconds on the build machine. Headset: UNKNOWN.
//
// Until ruling B371, 4 the table searched the whole felt in slices while Sal reached under, and this file
// held that search. What each of its tests promised, and what holds it now:
//   "the search in slices finds the places the whole search finds": there are no slices. On T's table the
//      first place of every list is the whole search's place: tests/table.serve.places.test.ts.
//   "no tick spends more than the limit": here, as a count of places and in milliseconds.
//   "the place is known before the slide starts, the search is begun once": nothing is known before the
//      slide and nothing is begun. Held here instead: the things land where `orderLandings` of the world as
//      the slide starts says.
//   "a serve cut before the slide: nothing lands": here.
//   "a serve cut while the thing slides leaves it on its way; the next order is searched afresh": here; the
//      next order lands clear of it.
//   "a thing moved on the felt while Sal reaches under: the place is the moved table's": here, moved on each
//      of the last 76 ticks.
//   "a bet into the pot does not begin the search again; a stack taken out of it does": nothing is begun, so
//      nothing begins again. The arc is measured on the slide's tick over what lies there then: the played
//      night here.
//   "a world that meets the slide with no search done, or copied in the middle of one, lands the same": here,
//      a world cut on the ticks before the slide and on the slide's own tick.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type World } from "../src/core/world";
import {
  BOUGHT, LANDING, footprintOf, gapBetween, hullOf, kindOf, landingQ, layAt, makeThing, orderChoice, orderLandings, servePlacesOf, serveWayOf,
  shapeAt, system, thingById, type Landing,
} from "../src/scenes/table";
import { startNight } from "../src/capture/worldtake";
import { SHOP_WAIT_LIMIT_SECONDS } from "../src/shop/cap";

const clock = clockNumbers();
const reachTicks = Math.max(1, Math.round(config.shop.reachUnderSeconds * clock.tickHz));
const slideTicks = Math.max(1, Math.round(config.shop.slideAcrossSeconds * clock.tickHz));
const LIMIT_MS = config.table.serve.searchTickMsMost;
const COUNT = config.table.serve.placesTriedMost;
const ITEMS = Object.keys(BOUGHT);
/** The ticks before the slide on which a thing is moved by hand (ruling B371, 4). */
const MOVED_TICKS = 76;

type Phase = "taking_payment" | "reaching_under" | "sliding";
/** A night at the table whose shop is written by hand, as the shop's engine writes it: one tick behind. */
const night = (from?: World) => {
  const world = from ?? emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  if (!from) system.init(world, ctx);
  let tick = from ? from.tick + 1 : 0;
  const step = (ticks = 1) => { for (let i = 0; i < ticks; i++, tick++) { world.tick = tick; system.step(world, stillInputs(tick, config), tick, ctx); world.shop.gone = []; } };
  const phase = (uid: string, item: string, name: Phase) => { world.shop.serve = { uid, item, phase: name, since: tick - 1 }; };
  return { world, ctx, step, phase, tick: () => tick };
};
const ofOrder = (world: World, uid: string): Thing[] => world.things.list.filter((t) => t.data?.bought === uid);
/** What one thing of an order sweeps from its come-down to its rest, seen from above. */
const sweptOf = (world: World, t: Thing) => {
  const way = serveWayOf(world.things.list, t)!;
  const yaw = 2 * Math.atan2(way.q[1], way.q[3]);
  const kind = kindOf(t.kind);
  return hullOf([...shapeAt(kind, way.down[0], way.down[2], yaw), ...shapeAt(kind, way.rest[0], way.rest[2], yaw)]);
};
/** The least gap, seen from above, between what an order's things sweep and every other thing on or over the table. */
const leastGapOf = (world: World, uid: string): { gap: number; what: string } => {
  let gap = Infinity;
  let what = "";
  for (const t of ofOrder(world, uid)) {
    const swept = sweptOf(world, t);
    for (const other of world.things.list) {
      if (other.data?.bought === uid || other.where === "away" || other.where === "man" || other.where === "hand" || other.where === "floor" || other.heldBy !== null) continue;
      const g = gapBetween(swept, footprintOf(other));
      if (g < gap) { gap = g; what = other.id; }
    }
  }
  return { gap, what };
};

describe("the menu the work is measured over", () => {
  it("is every thing the shop sells, with the pair and the triple it sells together", () => {
    expect(ITEMS.length).toBeGreaterThanOrEqual(18);
    const together = ITEMS.filter((i) => BOUGHT[i].count > 1).map((i) => `${i} x${BOUGHT[i].count}`).sort();
    expect(together).toEqual(["darts x3", "dice x2"]);
  });
});

describe("the count of places a tick may look at (config.table.serve.placesTriedMost)", () => {
  it("is a whole number in the config, no list is longer, and the milliseconds it is chosen to meet are a number too", () => {
    expect(Number.isInteger(COUNT)).toBe(true);
    expect(COUNT).toBeGreaterThanOrEqual(1);
    for (const item of ITEMS) expect(servePlacesOf(item).length, item).toBeLessThanOrEqual(COUNT);
    expect(LIMIT_MS).toBeGreaterThan(0);
    expect(LIMIT_MS).toBeLessThanOrEqual(4);
  });

  it("with a thing lying on every place of its list an order looks at every place and no more, and goes by the floor", () => {
    const tried: string[] = [];
    for (const item of ITEMS) {
      const n = night();
      n.step(3);
      const places = servePlacesOf(item);
      places.forEach((place, k) => {
        const t = makeThing(n.world.things, "die", [0, 0, 0], { id: `in-the-way.${k}`, owner: "You" });
        layAt(n.world.things, t, place.at[0], place.at[1], landingQ(0));
      });
      const choice = orderChoice(n.world.things.list, item)!;
      tried.push(`${item} ${choice.tried}`);
      expect(choice.tried, item).toBe(places.length);
      expect(choice.tried, item).toBeLessThanOrEqual(COUNT);
      expect(choice.landing.on, item).toBe("floor");
    }
    console.log(`MEASURED, places looked at with every place of the list taken (the most a tick can look at; the count allowed is ${COUNT}): ${tried.join(", ")}`);
  });
});

describe("the worst tick of a serve (config.table.serve.searchTickMsMost)", () => {
  // The table's whole step is timed, tick by tick, from the first tick of the order to the ticks after the
  // things are made; the least of several plays of the same tick is taken, so that a pause of the machine
  // is not counted as the table's.
  it("every order of the menu: no tick from the first tick of the order to the ticks after the things are made is over the limit, and the slide's tick looks at no more places than the count", { timeout: 120_000 }, () => {
    const PLAYS = 5;
    const PAY = 4;
    const worstOf: Record<string, number> = {};
    const triedOf: Record<string, number> = {};
    for (const item of ITEMS) {
      const least: number[] = [];
      for (let play = 0; play < PLAYS; play++) {
        const n = night();
        n.step(3);
        const uid = "bought.1";
        const times: number[] = [];
        const timed = (ticks: number) => {
          for (let i = 0; i < ticks; i++) {
            const t0 = performance.now();
            n.step(1);
            times.push(performance.now() - t0);
          }
        };
        n.phase(uid, item, "taking_payment");
        timed(PAY);
        n.phase(uid, item, "reaching_under");
        timed(reachTicks);
        // Nothing is made, and nothing is kept, before the slide.
        expect(ofOrder(n.world, uid).length, item).toBe(0);
        n.phase(uid, item, "sliding");
        triedOf[item] = orderChoice(n.world.things.list, item)!.tried;
        timed(3);
        expect(ofOrder(n.world, uid).length, item).toBe(BOUGHT[item].count);
        times.forEach((ms, i) => { least[i] = Math.min(least[i] ?? Infinity, ms); });
      }
      worstOf[item] = Math.max(...least);
    }
    const worst = Object.entries(worstOf).sort((a, b) => b[1] - a[1]);
    console.log(`MEASURED on the build machine (Headset: UNKNOWN), the worst tick of a serve, ms: ${worst.map(([k, v]) => `${k} ${v.toFixed(2)}`).join(", ")}`);
    console.log(`MEASURED, places looked at on the slide's tick at the start of a night: ${Object.entries(triedOf).map(([k, v]) => `${k} ${v}`).join(", ")}`);
    for (const item of ITEMS) expect(triedOf[item], item).toBeLessThanOrEqual(COUNT);
    for (const [item, ms] of worst) expect(ms, `${item}: worst tick ${ms.toFixed(2)} ms`).toBeLessThanOrEqual(LIMIT_MS);
  });
});

describe("a thing moved by hand on each of the last 76 ticks before the slide (ruling B371, 4)", () => {
  // A lighter that is not Sal's is put down on a place of the order's own list on each of those ticks, a
  // different place each tick, the last of them the list's first place: where the order would have landed.
  const PLAYS = 3;
  /** Plays one order with the moved thing; `cutAt` (a tick of the moved ticks, or MOVED_TICKS for the slide's own tick) cuts the world there and plays the copy on. */
  const play = (item: string, cutAt: number | null, times?: number[]) => {
    let n = night();
    n.step(3);
    const places = servePlacesOf(item);
    const mover = () => thingById(n.world.things, "moved.1")!;
    makeThing(n.world.things, "lighter", [0, 0, 0], { id: "moved.1", owner: "You" });
    layAt(n.world.things, mover(), 0.3, 0.3, landingQ(0));
    const uid = "bought.1";
    n.phase(uid, item, "taking_payment");
    n.step(2);
    n.phase(uid, item, "reaching_under");
    n.step(reachTicks - MOVED_TICKS);
    const cut = () => { n = night(structuredClone(n.world)); };
    for (let i = 0; i < MOVED_TICKS; i++) {
      if (cutAt === i) cut();
      if (places.length > 0) {
        const place = places[(MOVED_TICKS - 1 - i) % places.length];
        layAt(n.world.things, mover(), place.at[0], place.at[1], landingQ(0));
      }
      const t0 = performance.now();
      n.step(1);
      times?.push(performance.now() - t0);
    }
    n.phase(uid, item, "sliding");
    if (cutAt === MOVED_TICKS) cut();
    const tried = orderChoice(n.world.things.list, item)!.tried;
    const want = orderLandings(n.world.things.list, item);
    for (let i = 0; i < 3; i++) {
      const t0 = performance.now();
      n.step(1);
      times?.push(performance.now() - t0);
    }
    return { world: n.world, tried, want, made: ofOrder(n.world, uid) };
  };

  it.each(ITEMS)("%s: the things are made on the slide's tick, where `orderLandings` of the world of that tick says", (item) => {
    const played = play(item, null);
    expect(played.made.length).toBe(BOUGHT[item].count);
    played.made.forEach((t, k) => {
      const way = serveWayOf(played.world.things.list, t)!;
      expect([way.rest[0], way.rest[2]], t.id).toEqual([played.want[k].at[0], played.want[k].at[1]]);
    });
  });

  /** One play of each order, and the least time of each of its ticks over PLAYS plays: made once, read by the three tests. */
  const plays = new Map<string, { played: ReturnType<typeof play>; worst: number }>();
  const playedOf = (item: string) => {
    let got = plays.get(item);
    if (!got) {
      const least: number[] = [];
      let first: ReturnType<typeof play> | null = null;
      for (let p = 0; p < PLAYS; p++) {
        const times: number[] = [];
        const played = play(item, null, times);
        first ??= played;
        times.forEach((ms, i) => { least[i] = Math.min(least[i] ?? Infinity, ms); });
      }
      got = { played: first!, worst: Math.max(...least) };
      plays.set(item, got);
    }
    return got;
  };

  it.each(ITEMS)("%s: the worst tick is under the limit, and the slide's tick looks at no more places than the count", (item) => {
    const { played, worst } = playedOf(item);
    // Headset: UNKNOWN.
    expect(played.tried).toBeLessThanOrEqual(COUNT);
    expect(worst, `worst tick ${worst.toFixed(2)} ms`).toBeLessThanOrEqual(LIMIT_MS);
    if (item === ITEMS[0]) console.log(`MEASURED on the build machine (Headset: UNKNOWN), ${item} with a thing moved on each of the last ${MOVED_TICKS} ticks: worst tick ${worst.toFixed(2)} ms, ${played.tried} place(s) looked at, on the ${played.want[0].on}`);
  });

  it.each(ITEMS)("%s: the landing is clear of everything, the moved thing among them", (item) => {
    const { played } = playedOf(item);
    expect(played.made.length).toBe(BOUGHT[item].count);
    if (played.made.some((t) => serveWayOf(played.world.things.list, t)!.byFloor)) {
      // By the floor: no place of its list was clear, or it has none.
      expect(orderChoice(played.world.things.list.filter((t) => t.data?.bought !== "bought.1"), item)!.landing.on).toBe("floor");
      return;
    }
    const clear = leastGapOf(played.world, "bought.1");
    expect(clear.gap, `${clear.gap.toFixed(4)} m from ${clear.what}`).toBeGreaterThanOrEqual(LANDING.clearLeastM - 1e-9);
    // The moved thing lies on the first place of the list, and the order is not there.
    const firstPlace = servePlacesOf(item)[0];
    const moved = thingById(played.world.things, "moved.1")!;
    expect([moved.p[0], moved.p[2]]).toEqual([firstPlace.at[0], firstPlace.at[1]]);
    const way = serveWayOf(played.world.things.list, played.made[0])!;
    expect(Math.hypot(way.rest[0] - firstPlace.at[0], way.rest[2] - firstPlace.at[1])).toBeGreaterThan(0.01);
  });

  it.each(ITEMS)("%s: a world cut on any of those ticks, or on the slide's own tick, and played on makes the same things at the same places", (item) => {
    const { played } = playedOf(item);
    const cuts = [...Array.from({ length: Math.ceil(MOVED_TICKS / 5) }, (_, k) => k * 5), MOVED_TICKS - 2, MOVED_TICKS - 1, MOVED_TICKS];
    for (const cutAt of cuts) expect(play(item, cutAt).made, `cut at ${cutAt}`).toEqual(played.made);
    expect(cuts.length).toBeGreaterThanOrEqual(19);
  });
});

describe("a serve cut short", () => {
  it("a serve cut in each phase before the slide: nothing lands", () => {
    for (const cutIn of ["taking_payment", "reaching_under"] as const) {
      const n = night();
      n.step(3);
      const before = n.world.things.list.length;
      n.phase("bought.1", "dice", "taking_payment");
      n.step(2);
      if (cutIn === "reaching_under") { n.phase("bought.1", "dice", "reaching_under"); n.step(20); }
      n.world.shop.serve = null;
      n.step(reachTicks + slideTicks);
      expect(n.world.things.list.length, cutIn).toBe(before);
      expect(ofOrder(n.world, "bought.1").length, cutIn).toBe(0);
    }
  });

  it("a serve cut while the thing slides leaves the thing on its way, and the next order lands clear of it", () => {
    const n = night();
    n.step(3);
    n.phase("bought.1", "glass", "reaching_under");
    n.step(reachTicks);
    n.phase("bought.1", "glass", "sliding");
    n.step(5);
    n.world.shop.serve = null;
    n.step(slideTicks + 30);
    const glass = thingById(n.world.things, "bought.1")!;
    expect(glass.where).toBe("table");
    n.phase("bought.2", "glass", "reaching_under");
    n.step(reachTicks);
    n.phase("bought.2", "glass", "sliding");
    n.step(2);
    expect(leastGapOf(n.world, "bought.2").gap).toBeGreaterThanOrEqual(LANDING.clearLeastM - 1e-9);
    n.step(slideTicks + 30);
    const second = thingById(n.world.things, "bought.2")!;
    expect(second.where).toBe("table");
    expect(Math.hypot(second.p[0] - glass.p[0], second.p[2] - glass.p[2])).toBeGreaterThan(kindOf("glass").size[0]);
  });
});

describe("a played night", () => {
  // The whole game with the shop's own engine: three things bought on a later night, while the men bet.
  // Bets fall into the pot while Sal reaches under. Each order lands where the table as the slide starts
  // says, its arc measured over what lies there then.
  it("each serve of the night lands on the place of the table as the slide starts, looking at no more places than the count", { timeout: 60_000 }, () => {
    const script = [
      { tick: 30, presses: ["shop.buy:flare"] },
      { tick: 31, presses: ["shop.buy:darts"] },
      { tick: 32, presses: ["shop.buy:dice"] },
    ];
    const played = startNight({ preset: "night.later", script });
    const w = played.engine.world;
    const seen: Record<string, { item: string; tried: number; on: string; made: number; betsWhileSalReached: number }> = {};
    const want: Record<string, Landing[]> = {};
    /** The things seen on their way into the pot while Sal took the price or reached under, by order. */
    const bets: Record<string, Set<string>> = {};
    // Played until the three orders are bought, not for a number of seconds (the lead's B10415). The search ends
    // at the most the shop's own guard lets three orders take: each may wait SHOP_WAIT_LIMIT_SECONDS for Sal, then
    // his reach under and the slide. Every tick to the last order's landing is read as before; none is passed over.
    const UIDS = script.map((_, i) => `bought.${i + 1}`);
    const PLAYED_MOST = UIDS.length * (Math.round(SHOP_WAIT_LIMIT_SECONDS * clock.tickHz) + reachTicks + slideTicks);
    /** Each order by the world's own ticks: ordered, its price held, Sal reaching under, the slide begun, bought. */
    const when: Record<string, { item: string; ordered: number; paid: number; reach: number; slide: number; bought: number }> = {};
    /** The orders the shop let go unserved (TABLE'S FULL, NO MONEY), by item and tick. */
    const denied: string[] = [];
    /** Each thing's price: the times the shop asked the game for it, and the times the game said it was spent. */
    const asked: Record<string, number> = {};
    const spent: Record<string, number> = {};
    /**
     * What a reading of the three orders is faulted for (the lead's B10428): an order not ordered, paid for,
     * reached for, slid and bought in that order, or bought out of the order pressed. None when all three came.
     */
    const faultsOf = (r: typeof when): string[] => {
      const out: string[] = [];
      for (const uid of UIDS) {
        const o = r[uid];
        if (!o) { out.push(`${uid} was never ordered`); continue; }
        if (!(o.paid > o.ordered)) out.push(`${uid} (${o.item}): its price was not held after its order`);
        if (!(o.reach > o.paid && o.paid > 0)) out.push(`${uid} (${o.item}): Sal did not reach under after its price was held`);
        if (!(o.slide > o.reach && o.reach > 0)) out.push(`${uid} (${o.item}): no slide began after his reach`);
        if (!(o.bought > o.slide && o.slide > 0)) out.push(`${uid} (${o.item}): it was not bought after its slide`);
      }
      for (let i = 1; i < UIDS.length; i++) {
        const a = r[UIDS[i - 1]];
        const b = r[UIDS[i]];
        if (a && b && a.bought > 0 && b.bought > 0 && !(b.bought > a.bought)) out.push(`${UIDS[i]} was bought on tick ${b.bought}, no later than ${UIDS[i - 1]} on ${a.bought}`);
      }
      return out;
    };
    const copyOf = (r: typeof when): typeof when => JSON.parse(JSON.stringify(r)) as typeof when;
    /** The reading as it stood on the tick the second order was bought, and at the row's old end of 1,800 ticks. */
    let atSecond: typeof when | null = null;
    let atOldEnd: typeof when | null = null;
    const OLD_END = 30 * clock.tickHz;
    let allBoughtAt = -1;
    for (let t = 1; t <= PLAYED_MOST && allBoughtAt < 0; t++) {
      played.engine.step(1);
      for (const o of w.shop.orders) when[o.uid] ??= { item: o.item, ordered: o.tick, paid: -1, reach: -1, slide: -1, bought: -1 };
      for (const h of w.shop.held) if (when[h.uid] && when[h.uid].paid < 0) when[h.uid].paid = t;
      if (w.shop.serve && when[w.shop.serve.uid]) {
        const o = when[w.shop.serve.uid];
        if (w.shop.serve.phase === "reaching_under" && o.reach < 0) o.reach = t;
        if (w.shop.serve.phase === "sliding" && o.slide < 0) o.slide = t;
      }
      for (const b of w.shop.bought) if (when[b.uid] && when[b.uid].bought < 0) when[b.uid].bought = t;
      for (const sp of w.shop.spends) asked[sp.what] = (asked[sp.what] ?? 0) + 1;
      for (const h of w.game.happenings) if (h.kind === "money_spent") spent[h.what] = (spent[h.what] ?? 0) + 1;
      if (atSecond === null && (when[UIDS[1]]?.bought ?? -1) > 0) atSecond = copyOf(when);
      if (t === OLD_END) atOldEnd = copyOf(when);
      for (const d of [...w.shop.full.map((x) => `${x.item} left for want of room on tick ${x.tick}`), ...w.shop.short.map((x) => `${x.item} left for want of dollars on tick ${x.tick}`)]) if (!denied.includes(d)) denied.push(d);
      const s = w.shop.serve;
      if (s && s.phase !== "sliding") {
        for (const th of w.things.list) if (th.data.path === true && Math.hypot(Number(th.data.toX), Number(th.data.toZ)) < 0.1) (bets[s.uid] ??= new Set()).add(th.id);
      }
      if (s && s.phase === "sliding" && !seen[s.uid] && ofOrder(w, s.uid).length === 0) {
        // The shop has just written `sliding`; the table reads it on the next tick, from this table.
        const choice = orderChoice(w.things.list, s.item)!;
        seen[s.uid] = { item: s.item, tried: choice.tried, on: choice.landing.on, made: 0, betsWhileSalReached: bets[s.uid]?.size ?? 0 };
        want[s.uid] = orderLandings(w.things.list, s.item);
      }
      for (const uid of Object.keys(seen)) {
        const made = ofOrder(w, uid);
        if (seen[uid].made === 0 && made.length > 0) {
          made.forEach((thing, k) => {
            const way = serveWayOf(w.things.list, thing)!;
            expect([way.rest[0], way.rest[2]], thing.id).toEqual([want[uid][k].at[0], want[uid][k].at[1]]);
            expect(way.arc, thing.id).toBeCloseTo(want[uid][k].arc, 12);
          });
          if (want[uid][0].on === "felt") expect(leastGapOf(w, uid).gap, uid).toBeGreaterThanOrEqual(LANDING.clearLeastM - 1e-9);
        }
        seen[uid].made = made.length;
      }
      if (UIDS.every((uid) => (when[uid]?.bought ?? -1) > 0)) allBoughtAt = t;
    }
    const items = script.map((line) => line.presses[0].slice("shop.buy:".length));
    console.log(`MEASURED, a played night's serves: ${JSON.stringify(seen)}; by tick ${JSON.stringify(when)}; all bought on tick ${allBoughtAt} of at most ${PLAYED_MOST}; prices asked ${JSON.stringify(asked)}, spent ${JSON.stringify(spent)}; at the row's old end, tick ${OLD_END}: ${atOldEnd ? JSON.stringify(atOldEnd) : "not reached"}, faulted for ${JSON.stringify(atOldEnd ? faultsOf(atOldEnd) : [])}`);
    expect(denied, "orders the shop let go unserved").toEqual([]);
    expect(UIDS.map((uid) => `${uid} ${when[uid]?.item}`), "the three orders, as pressed").toEqual(items.map((item, i) => `bought.${i + 1} ${item}`));
    expect(faultsOf(when), `the three orders by tick: ${JSON.stringify(when)}`).toEqual([]);
    expect(allBoughtAt, `the three were not all bought by tick ${PLAYED_MOST}: ${JSON.stringify(when)}`).toBeGreaterThan(0);
    expect(w.shop.bought.map((b) => `${b.uid} ${b.item}`), "the night's bought things, in the order they came").toEqual(items.map((item, i) => `bought.${i + 1} ${item}`));
    // Each price asked of the game once and taken by the game once (B10428).
    expect(asked, "the times the shop asked the game for each price").toEqual(Object.fromEntries(items.map((item) => [item, 1])));
    expect(spent, "the times the game said each price was spent").toEqual(Object.fromEntries(items.map((item) => [item, 1])));
    // THE OTHER SIDE (B10428): the same reading with the third delivery missing is faulted. It is this night's own,
    // as it stood on the tick the second order was bought: the third had then not come.
    expect(atSecond, "the reading on the tick the second order was bought").not.toBeNull();
    const missing = faultsOf(atSecond!);
    expect(missing.length, `with the third delivery missing the reading is faulted: ${JSON.stringify(atSecond)}`).toBeGreaterThan(0);
    expect(missing.every((f) => f.startsWith(`${UIDS[2]} `)), `only the third is faulted: ${missing.join("; ")}`).toBe(true);
    expect(missing, "the third was not bought").toContain(`${UIDS[2]} (${items[2]}): it was not bought after its slide`);
    expect(Object.keys(seen).sort()).toEqual(["bought.1", "bought.2", "bought.3"]);
    expect(seen["bought.1"].made).toBe(1);
    expect(seen["bought.2"].made).toBe(3);
    expect(seen["bought.3"].made).toBe(2);
    for (const uid of Object.keys(seen)) expect(seen[uid].tried, uid).toBeLessThanOrEqual(COUNT);
    // The night is one in which bets fell while Sal reached under, or the test says nothing.
    expect(Math.max(...Object.values(seen).map((x) => x.betsWhileSalReached))).toBeGreaterThan(0);
  });
});
