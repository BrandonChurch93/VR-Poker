// The search for a bought thing's landing place is spread over the ticks before the slide (ruling B365):
// one slice a tick while Sal takes the price and reaches under, so that no tick spends more than
// config.table.serve.searchTickMsMost on it, the place is known before the slide starts, and the place is
// the place the whole search finds at once.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type World } from "../src/core/world";
import { BOUGHT, boughtIds, kindOf, landingFor, landingQ, orderLandings, orderLandingSteps, serveCarry, servePlanOf, serveWayOf, setPictureT, system, tableNumber, thingById, type Flat, type Landing } from "../src/scenes/table";
import { footprintOf } from "../src/scenes/table/landing";
import { TABLE } from "../src/scenes/table/layout";
import { startNight } from "../src/capture/worldtake";

const clock = clockNumbers();
const reachTicks = Math.max(1, Math.round(config.shop.reachUnderSeconds * clock.tickHz));
const slideTicks = Math.max(1, Math.round(config.shop.slideAcrossSeconds * clock.tickHz));
const LIMIT_MS = config.table.serve.searchTickMsMost;
const ITEMS = Object.keys(BOUGHT);

type Phase = "taking_payment" | "reaching_under" | "sliding";
/** A night at the table whose shop is written by hand, as the shop's engine writes it: one tick behind. */
const night = () => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => { for (let i = 0; i < ticks; i++, tick++) { world.tick = tick; system.step(world, stillInputs(tick, config), tick, ctx); world.shop.gone = []; } };
  const phase = (uid: string, item: string, name: Phase) => { world.shop.serve = { uid, item, phase: name, since: tick - 1 }; };
  return { world, ctx, step, phase, tick: () => tick };
};
const ofOrder = (world: World, uid: string): Thing[] => world.things.list.filter((t) => t.data?.bought === uid);
/** The landings of one order by the whole search at once, as bought.ts did it before the spread. */
const atOnce = (list: readonly Thing[], item: string): Landing[] => {
  const row = BOUGHT[item];
  const kind = kindOf(row.kind);
  const from = serveCarry(kind);
  const out: Landing[] = [];
  const given: Flat[][] = [];
  const standing: Thing[] = [];
  for (let n = 0; n < row.count; n++) {
    const landing = landingFor([...list, ...standing], kind, from, given);
    out.push(landing);
    const onFelt = landing.on === "felt";
    const there: Thing = { id: `${row.kind}.to-come.${n + 1}`, kind: row.kind, p: [landing.at[0], (onFelt ? TABLE.feltY : 0) + kind.size[1] / 2, landing.at[1]], q: landingQ(landing.yaw), v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, owner: "You", where: onFelt ? "table" : "floor", data: {} };
    given.push(footprintOf({ ...there, where: "table" }));
    if (onFelt) standing.push(there);
  }
  return out;
};

describe("the menu the search is measured over", () => {
  it("is every thing the shop sells, with the pair and the triple it sells together", () => {
    expect(ITEMS.length).toBeGreaterThanOrEqual(18);
    const together = ITEMS.filter((i) => BOUGHT[i].count > 1).map((i) => `${i} x${BOUGHT[i].count}`).sort();
    expect(together).toEqual(["darts x3", "dice x2"]);
  });
});

describe("the search in slices finds the places the whole search finds", () => {
  it("for every thing of the menu on T's table: the same place, turn, room, come-down and arc", () => {
    const world = emptyWorld(config, config.seed);
    setPictureT(world.things);
    for (const item of ITEMS) {
      const steps = orderLandingSteps(world.things.list, BOUGHT[item].kind, BOUGHT[item].count);
      let slices = 0;
      let found: Landing[] | null = null;
      for (let r = steps.next(); ; r = steps.next()) { slices++; if (r.done) { found = r.value; break; } }
      expect(found, item).toEqual(atOnce(world.things.list, item));
      expect(slices, `${item}: the search fits the ticks Sal reaches under`).toBeLessThanOrEqual(reachTicks - 2);
    }
  });
});

describe("no tick spends more than the limit on the search (config.table.serve.searchTickMsMost)", () => {
  it("the limit is a number in the config", () => {
    expect(LIMIT_MS).toBeGreaterThan(0);
    expect(LIMIT_MS).toBeLessThanOrEqual(4);
  });

  // The table's whole step is timed, tick by tick, from the first tick of the order to the ticks after the
  // things are made; the least of several plays of the same tick is taken, so that a pause of the machine
  // is not counted as the search's.
  it("every thing of the menu, the pair of dice and the three darts: the worst tick, from the first tick of the order to the tick the things are made", { timeout: 120_000 }, () => {
    const PLAYS = 5;
    const PAY = 4;
    const worstOf: Record<string, number> = {};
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
        expect(servePlanOf(n.world.things), item).toMatchObject({ uid, ready: true, begun: 1 });
        n.phase(uid, item, "sliding");
        timed(3);
        expect(ofOrder(n.world, uid).length, item).toBe(BOUGHT[item].count);
        times.forEach((ms, i) => { least[i] = Math.min(least[i] ?? Infinity, ms); });
      }
      worstOf[item] = Math.max(...least);
    }
    const worst = Object.entries(worstOf).sort((a, b) => b[1] - a[1]);
    console.log(`the search's worst tick, ms: ${worst.map(([k, v]) => `${k} ${v.toFixed(2)}`).join(", ")}`);
    for (const [item, ms] of worst) expect(ms, `${item}: worst tick ${ms.toFixed(2)} ms`).toBeLessThanOrEqual(LIMIT_MS);
  });
});

describe("the place is known before the slide starts", () => {
  for (const item of ITEMS) {
    it(`${item}: the search ends while Sal reaches under, is begun once, and the things land where the whole search says`, () => {
      const n = night();
      n.step(3);
      const want = atOnce(n.world.things.list, item);
      const uid = "bought.1";
      n.phase(uid, item, "taking_payment");
      n.step(1);
      n.phase(uid, item, "reaching_under");
      let readyAt = -1;
      for (let i = 0; i < reachTicks; i++) {
        n.step(1);
        expect(ofOrder(n.world, uid).length).toBe(0);
        if (readyAt < 0 && servePlanOf(n.world.things)?.ready) readyAt = i + 1;
      }
      expect(readyAt, "ready before the slide").toBeGreaterThan(0);
      expect(readyAt).toBeLessThanOrEqual(reachTicks - 2);
      expect(servePlanOf(n.world.things)).toMatchObject({ uid, ready: true, begun: 1 });
      n.phase(uid, item, "sliding");
      n.step(1);
      expect(servePlanOf(n.world.things)).toBeNull();
      const ids = boughtIds(uid, BOUGHT[item].count);
      expect(ofOrder(n.world, uid).map((t) => t.id)).toEqual(ids);
      ids.forEach((id, k) => {
        const way = serveWayOf(n.world.things.list, thingById(n.world.things, id)!)!;
        expect(way.byFloor, id).toBe(want[k].on === "floor");
        expect([way.rest[0], way.rest[2]], id).toEqual([want[k].at[0], want[k].at[1]]);
        if (want[k].on === "felt") expect(way.arc, id).toBeCloseTo(want[k].arc, 12);
      });
    });
  }
});

describe("a serve cut short, a table moved, a world taken up in the middle", () => {
  it("a serve cut in each phase before the slide: nothing lands and the search is dropped", () => {
    for (const cutIn of ["taking_payment", "reaching_under"] as const) {
      const n = night();
      n.step(3);
      const before = n.world.things.list.length;
      n.phase("bought.1", "dice", "taking_payment");
      n.step(2);
      if (cutIn === "reaching_under") { n.phase("bought.1", "dice", "reaching_under"); n.step(20); }
      expect(servePlanOf(n.world.things)).not.toBeNull();
      n.world.shop.serve = null;
      n.step(reachTicks + slideTicks);
      expect(servePlanOf(n.world.things), cutIn).toBeNull();
      expect(n.world.things.list.length, cutIn).toBe(before);
      expect(ofOrder(n.world, "bought.1").length, cutIn).toBe(0);
    }
  });

  it("a serve cut while the thing slides leaves the thing on its way, and the next order is searched afresh", () => {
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
    expect(servePlanOf(n.world.things)).toMatchObject({ uid: "bought.2", ready: true, begun: 1 });
    n.phase("bought.2", "glass", "sliding");
    n.step(slideTicks + 30);
    const second = thingById(n.world.things, "bought.2")!;
    expect(second.where).toBe("table");
    expect(Math.hypot(second.p[0] - glass.p[0], second.p[2] - glass.p[2])).toBeGreaterThan(kindOf("glass").size[0]);
  });

  it("a thing moved on the felt while Sal reaches under: the search begins again and the place is the moved table's", () => {
    const n = night();
    n.step(3);
    n.phase("bought.1", "lighter", "reaching_under");
    n.step(40);
    expect(servePlanOf(n.world.things)).toMatchObject({ ready: true, begun: 1 });
    const first = atOnce(n.world.things.list, "lighter")[0];
    // The player's own lighter is put down on the place found.
    const own = n.world.things.list.find((t) => t.kind === "lighter" && t.where === "table")!;
    own.p = [first.at[0], own.p[1], first.at[1]];
    const number = tableNumber(n.world.things.list);
    n.step(1);
    expect(tableNumber(n.world.things.list)).toBe(number);
    expect(servePlanOf(n.world.things)).toMatchObject({ ready: false, begun: 2 });
    n.step(reachTicks - 41);
    expect(servePlanOf(n.world.things)).toMatchObject({ ready: true, begun: 2 });
    const want = atOnce(n.world.things.list, "lighter")[0];
    expect(want.at).not.toEqual(first.at);
    n.phase("bought.1", "lighter", "sliding");
    n.step(1);
    const way = serveWayOf(n.world.things.list, thingById(n.world.things, "bought.1")!)!;
    expect([way.rest[0], way.rest[2]]).toEqual([want.at[0], want.at[1]]);
  });

  it("a bet that falls into the pot while Sal reaches under does not begin the search again; the arcs are measured again and the tick of the slide stays under the limit", () => {
    for (const item of ["flare", "clippers", "darts", "bottle_rocket", "glass"]) {
      let least = Infinity;
      for (let play = 0; play < 3; play++) {
        const n = night();
        n.step(3);
        n.phase("bought.1", item, "reaching_under");
        n.step(reachTicks - 30);
        expect(servePlanOf(n.world.things), item).toMatchObject({ ready: true, begun: 1 });
        // A banded stack comes to lie in the pot, flat on the felt, as a bet does.
        const stack = n.world.things.list.find((t) => t.id.startsWith("stack.") && t.where === "table")!;
        n.world.things.list.push({ ...stack, id: "stack.bet.1", p: [0.03, TABLE.feltY + 0.003, 0.02], q: [...stack.q], v: [0, 0, 0], w: [0, 0, 0], data: { ...stack.data } });
        n.step(30);
        expect(servePlanOf(n.world.things), item).toMatchObject({ ready: true, begun: 1 });
        const want = orderLandings(n.world.things.list, item);
        n.phase("bought.1", item, "sliding");
        const t0 = performance.now();
        n.step(1);
        least = Math.min(least, performance.now() - t0);
        const made = ofOrder(n.world, "bought.1");
        expect(made.length, item).toBe(BOUGHT[item].count);
        made.forEach((thing, k) => {
          const way = serveWayOf(n.world.things.list, thing)!;
          expect(way.byFloor, thing.id).toBe(want[k].on === "floor");
          expect([way.rest[0], way.rest[2]], thing.id).toEqual([want[k].at[0], want[k].at[1]]);
          if (want[k].on === "felt") expect(way.arc, thing.id).toBeCloseTo(want[k].arc, 12);
        });
      }
      expect(least, `${item}: the tick of the slide, ${least.toFixed(2)} ms`).toBeLessThanOrEqual(LIMIT_MS);
    }
  });

  it("a thing taken out of the pot while Sal reaches under begins the search again: an arc may fall", () => {
    const n = night();
    n.step(3);
    const stack = n.world.things.list.find((t) => t.id.startsWith("stack.") && t.where === "table")!;
    n.world.things.list.push({ ...stack, id: "stack.bet.1", p: [0.03, TABLE.feltY + 0.003, 0.02], q: [...stack.q], v: [0, 0, 0], w: [0, 0, 0], data: { ...stack.data } });
    n.step(1);
    n.phase("bought.1", "flare", "reaching_under");
    n.step(60);
    expect(servePlanOf(n.world.things)).toMatchObject({ ready: true, begun: 1 });
    n.world.things.list.splice(n.world.things.list.findIndex((t) => t.id === "stack.bet.1"), 1);
    n.step(1);
    expect(servePlanOf(n.world.things)).toMatchObject({ ready: false, begun: 2 });
  });

  it("a world that meets the slide with no search done (taken up from a take at that tick) makes the same things at the same places", () => {
    for (const item of ["dice", "darts", "camera", "boombox"]) {
      const spread = night();
      spread.step(3);
      spread.phase("bought.1", item, "taking_payment");
      spread.step(2);
      spread.phase("bought.1", item, "reaching_under");
      spread.step(reachTicks);
      spread.phase("bought.1", item, "sliding");
      spread.step(1);
      const cold = night();
      cold.step(3 + 2 + reachTicks);
      cold.phase("bought.1", item, "sliding");
      cold.world.shop.serve!.since = spread.world.shop.serve!.since;
      cold.step(1);
      expect(ofOrder(cold.world, "bought.1"), item).toEqual(ofOrder(spread.world, "bought.1"));
      expect(ofOrder(cold.world, "bought.1").length, item).toBe(BOUGHT[item].count);
    }
  });
});

describe("a world copied in the middle of a search (ruling B371, 2)", () => {
  // `servePlans` holds work done early and nothing else. The copy has the world and no plan: it begins the
  // search again from the tick of the copy, does what is left of it on the slide's tick if the ticks run
  // out, and lands the same things at the same places as the world it was copied from.
  it.each(ITEMS)("%s: copied at three ticks of the search and played on beside the original, the copy lands the same", (item) => {
    for (const at of [1, Math.floor(reachTicks / 2), reachTicks - 1]) {
      const first = night();
      first.step(3);
      first.phase("bought.1", item, "taking_payment");
      first.step(2);
      first.phase("bought.1", item, "reaching_under");
      first.step(at);
      // The copy is the world alone, as a take holds it.
      const world: World = structuredClone(first.world);
      const ctx: Ctx = { config, random: createRandom(config.seed), clock };
      expect(servePlanOf(first.world.things)).not.toBeNull();
      expect(servePlanOf(world.things)).toBeNull();
      let tick = first.tick();
      const both = (ticks: number) => {
        for (let i = 0; i < ticks; i++, tick++) {
          first.step(1);
          world.tick = tick;
          system.step(world, stillInputs(tick, config), tick, ctx);
          world.shop.gone = [];
        }
      };
      both(reachTicks - at);
      first.phase("bought.1", item, "sliding");
      world.shop.serve = structuredClone(first.world.shop.serve);
      both(1);
      expect(ofOrder(world, "bought.1").length, `${item} copied at ${at}`).toBe(BOUGHT[item].count);
      expect(ofOrder(world, "bought.1"), `${item} copied at ${at}`).toEqual(ofOrder(first.world, "bought.1"));
      both(slideTicks + 2);
      expect(world.things.list, `${item} copied at ${at}: the whole table at rest`).toEqual(first.world.things.list);
    }
  });
});

describe("a played night", () => {
  // The whole game with the shop's own engine: three things bought on a later night, while the men bet.
  // Bets fall into the pot while Sal reaches under; they lie inside a fixed place, so the search is not
  // begun again for them, and the things land where the whole search on the slide's own table says.
  it("each serve of the night has its place before the slide starts, and it is the place of the table as the slide starts", { timeout: 60_000 }, () => {
    const script = [
      { tick: 30, presses: ["shop.buy:flare"] },
      { tick: 31, presses: ["shop.buy:darts"] },
      { tick: 32, presses: ["shop.buy:dice"] },
    ];
    const played = startNight({ preset: "night.later", script });
    const w = played.engine.world;
    const seen: Record<string, { begun: number; readyBeforeSlide: boolean; made: number; betsWhileSalReached: number }> = {};
    const want: Record<string, Landing[]> = {};
    let last: { uid: string; ready: boolean; begun: number } | null = null;
    /** The things seen on their way into the pot while Sal took the price or reached under, by order. */
    const bets: Record<string, Set<string>> = {};
    for (let t = 1; t <= 30 * clock.tickHz; t++) {
      played.engine.step(1);
      const s = w.shop.serve;
      const plan = servePlanOf(w.things);
      if (plan) last = plan;
      if (s && s.phase !== "sliding") {
        for (const th of w.things.list) if (th.data.path === true && Math.hypot(Number(th.data.toX), Number(th.data.toZ)) < 0.1) (bets[s.uid] ??= new Set()).add(th.id);
      }
      if (s && s.phase === "sliding" && !seen[s.uid] && last && last.uid === s.uid) {
        seen[s.uid] = { begun: last.begun, readyBeforeSlide: last.ready, made: 0, betsWhileSalReached: bets[s.uid]?.size ?? 0 };
        // The shop has just written `sliding`; the table reads it on the next tick, from this table.
        if (ofOrder(w, s.uid).length === 0) want[s.uid] = orderLandings(w.things.list, s.item);
      }
      for (const uid of Object.keys(seen)) {
        const made = ofOrder(w, uid);
        if (seen[uid].made === 0 && made.length > 0 && want[uid]) {
          made.forEach((thing, k) => {
            const way = serveWayOf(w.things.list, thing)!;
            expect([way.rest[0], way.rest[2]], thing.id).toEqual([want[uid][k].at[0], want[uid][k].at[1]]);
            expect(way.arc, thing.id).toBeCloseTo(want[uid][k].arc, 12);
          });
        }
        seen[uid].made = made.length;
      }
    }
    console.log(`a played night's serves: ${JSON.stringify(seen)}`);
    expect(Object.keys(seen).sort()).toEqual(["bought.1", "bought.2", "bought.3"]);
    expect(Object.keys(want).sort()).toEqual(["bought.1", "bought.2", "bought.3"]);
    expect(seen["bought.1"].made).toBe(1);
    expect(seen["bought.2"].made).toBe(3);
    expect(seen["bought.3"].made).toBe(2);
    for (const uid of Object.keys(seen)) expect(seen[uid].readyBeforeSlide, uid).toBe(true);
    // A bet lands inside the pot's disc and does not begin the search again; the stack it is taken from
    // stood on the felt, and its leaving does, once. One stack left its pile while Sal reached under for the dice.
    expect(seen["bought.1"].begun).toBe(1);
    expect(seen["bought.2"].begun).toBe(1);
    expect(seen["bought.3"]).toMatchObject({ begun: 2, betsWhileSalReached: 2 });
    // The night is one in which bets fell while Sal reached under, or the test says nothing.
    expect(Math.max(...Object.values(seen).map((x) => x.betsWhileSalReached))).toBeGreaterThan(0);
  });
});
