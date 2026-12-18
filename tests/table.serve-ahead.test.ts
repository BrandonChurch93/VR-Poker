// A lighter followed by a replacement bottle. Exercise the real slide as well as the
// choice: a dry run by the shop must not reserve a place, or move anything already there.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, type World } from "../src/core/world";
import { LANDING, insideReach, landingQ, layAt, makeThing, orderChoice, servePlacesOf, setPictureT } from "../src/scenes/table";
import { stepBought } from "../src/scenes/table/bought";
import { stepPaths } from "../src/scenes/table/cards";
import { aheadFileText, makeAheadFile } from "../src/scenes/table/serve-list";
import file from "../src/scenes/table/serve-ahead.json";

const bottle = "whiskey_bottle";
const clock = clockNumbers();
const { placesTriedMost, searchTickMsMost } = config.table.serve;
const table = () => {
  const world = emptyWorld(config, config.seed);
  setPictureT(world.things);
  const list = world.things.list;
  const old = list.find((t) => t.kind === bottle && t.owner === "You")!;
  return { world, list, old };
};
const slide = (world: World, uid: string, item: string, since: number) => {
  world.shop.serve = { uid, item, phase: "sliding", since };
  const queued = structuredClone(world.shop.orders);
  const start = performance.now();
  stepBought(world, since + 1, clock);
  const ms = performance.now() - start;
  expect(world.shop.orders).toEqual(queued);
  const made = world.things.list.filter((t) => t.data.bought === uid);
  expect(made).toHaveLength(1);
  const thing = made[0];
  expect(thing.data.path).toBeTruthy();
  let tick = since + 1;
  while (tick < since + 2 * clock.tickHz && thing.data.path) stepPaths(world.things, ++tick);
  expect([thing.where, thing.data.path]).toEqual(["table", false]);
  expect(world.shop.orders).toEqual(queued);
  return { at: [thing.p[0], thing.p[2]], ms, tick };
};
const serve = (world: World, queue: string[]) => {
  world.shop.orders = queue.map((item, i) => ({ item, uid: "order_" + (i + 2), tick: 0 }));
  return slide(world, "order_1", "lighter", 0);
};

describe("serving ahead of a replacement, not an extra (B11360)", () => {
  it("the offline maker reproduces the complete priority file", { timeout: 60_000 }, () => {
    expect(JSON.parse(aheadFileText(makeAheadFile()))).toEqual(file);
    expect(file.ahead.lighter.when).toEqual([bottle]);
  });

  it.each(["intact", "partly full", "left", "right"] as const)("keeps the ordinary place with usable whiskey: %s", (state) => {
    const { world, list, old } = table();
    if (state === "partly full") old.data.fill = 0.01;
    if (state === "left" || state === "right") {
      old.where = "hand";
      old.heldBy = state;
      old.p[2] = -0.19;
      expect(insideReach([old.p[0], old.p[2]])).toBe(false);
    }
    const own = orderChoice(list, "lighter")!;
    expect(orderChoice(list, "lighter", [bottle])).toEqual(own);
    expect(serve(world, [bottle]).at).toEqual(own.landing.at);
  });

  it.each(["empty", "broken", "out of reach", "floor", "away", "another seat", "absent"] as const)("saves the last patch of felt when the bottle is %s", (state) => {
    const { world, list, old } = table();
    if (state === "absent") list.splice(list.indexOf(old), 1);
    if (state === "empty") old.data.fill = 0;
    if (state === "broken") old.data.broken = true;
    if (state === "another seat") old.owner = "Vince";
    if (state === "away" || state === "floor") old.where = state;
    if (state === "out of reach") {
      old.p[2] = -0.19;
      expect(insideReach([old.p[0], old.p[2]])).toBe(false);
    }
    const before = structuredClone(list);
    const own = orderChoice(list, "lighter")!;
    const pair = orderChoice(list, "lighter", [bottle])!;
    expect(pair.landing.at).not.toEqual(own.landing.at);
    expect(pair.landing.room).toBeGreaterThanOrEqual(LANDING.clearLeastM);
    expect(pair.tried).toBe(own.tried + servePlacesOf(bottle).length + 1 + 1);
    expect(pair.tried).toBeLessThanOrEqual(placesTriedMost);
    expect(list).toEqual(before);
    const control = structuredClone(world);
    expect(serve(control, []).at).toEqual(own.landing.at);
    expect(orderChoice(control.things.list, bottle)!.landing.on).toBe("floor");
    const first = serve(world, [bottle, "beer"]);
    expect(first.at).toEqual(pair.landing.at);
    const next = orderChoice(list, bottle)!.landing;
    expect(next.on).toBe("felt");
    // Advance the queue as the shop does. The table must neither reorder nor consume it.
    const [second, ...rest] = world.shop.orders;
    world.shop.orders = rest;
    expect(slide(world, second.uid, second.item, first.tick + 1).at).toEqual(next.at);
    expect(world.shop.orders).toEqual([{ uid: "order_3", item: "beer", tick: 0 }]);
    expect(list.filter((t) => t.data.bought).map((t) => [t.data.bought, t.kind, t.where])).toEqual([
      ["order_1", "lighter", "table"], ["order_2", bottle, "table"],
    ]);
  });

  it("counts both complete searches at the limit, and skips the look ahead one probe beyond it", () => {
    const { world, list, old } = table();
    old.where = "away";
    const reserved = 2 * servePlacesOf(bottle).length + 1;
    const places = servePlacesOf("lighter");
    for (let i = 0; i < 3; i++) {
      const die = makeThing(world.things, "die", [0, 0, 0], { id: "block." + i, owner: "You" });
      const [x, z] = places[i].at;
      layAt(world.things, die, x, z, landingQ(0));
      if (i === 0) continue;
      const own = orderChoice(list, "lighter")!;
      const pair = orderChoice(list, "lighter", [bottle])!;
      expect(own.tried + reserved).toBe(placesTriedMost + (i - 1));
      expect(pair.landing).toEqual(own.landing);
      expect(pair.tried).toBe(i === 1 ? placesTriedMost : own.tried);
      expect(serve(structuredClone(world), [bottle]).at).toEqual(own.landing.at);
    }
  });

  it("does not read past the first order or reserve a patch before the slide", () => {
    const { world, list, old } = table();
    old.where = "away";
    const own = orderChoice(list, "lighter")!;
    expect(orderChoice(list, "lighter", ["glass", bottle])).toEqual(own);
    world.shop.serve = { uid: "order_1", item: "lighter", phase: "reaching_under", since: 0 };
    world.shop.orders = [{ uid: "order_2", item: bottle, tick: 0 }];
    stepBought(world, 0, clock);
    expect(list.some((t) => t.data.bought)).toBe(false);
    expect(serve(world, ["glass", bottle]).at).toEqual(own.landing.at);
  });

  it("keeps the ordinary place on a bare table where the next bottle already fits", () => {
    const own = orderChoice([], "lighter")!;
    const pair = orderChoice([], "lighter", [bottle])!;
    expect(pair.landing).toEqual(own.landing);
    expect(pair.tried).toBeGreaterThan(own.tried);
    expect(pair.tried).toBeLessThanOrEqual(placesTriedMost);
  });

  it.each(["alternative occupied", "both routes blocked"])("%s: no futile move, even at the top of the probe budget", (state) => {
    const { world, list, old } = table();
    old.where = "away";
    const blocker = list.find((t) => t.kind === "lighter")!;
    const [x, z] = state === "alternative occupied" ? file.ahead.lighter.place : orderChoice(list, "lighter")!.landing.at;
    layAt(world.things, blocker, x, z, landingQ(0));
    const own = orderChoice(list, "lighter")!;
    const pair = orderChoice(list, "lighter", [bottle])!;
    expect(pair.landing).toEqual(own.landing);
    const probes = own.tried + servePlacesOf(bottle).length * (state === "alternative occupied" ? 1 : 2) + 1;
    expect(pair.tried).toBe(probes);
    expect(pair.tried).toBeLessThanOrEqual(placesTriedMost);
    // As in table.bought.spread: fastest of five replays of an identical tick, never a runtime cutoff.
    const runs = Array.from({ length: 5 }, () => serve(structuredClone(world), [bottle]));
    for (const run of runs) expect(run.at).toEqual(own.landing.at);
    const ms = Math.min(...runs.map((r) => r.ms));
    console.log("MEASURED build machine, queued slide:", state, probes, "probes,", ms.toFixed(3), "ms; headset UNKNOWN");
    expect(ms).toBeLessThanOrEqual(searchTickMsMost);
  });
});
