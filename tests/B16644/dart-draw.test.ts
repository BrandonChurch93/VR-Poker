import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, type Thing, type Vec3 } from "../../src/core/world";
import { shell } from "../../src/scenes/room/index";
import { serveOrder, stepBought } from "../../src/scenes/table/bought";
import { makeThing } from "../../src/scenes/table/things";
import { standingOrders } from "../../src/shop/cap";
import { createShopEngine } from "../../src/shop/engine";
import { headSees } from "../../src/shop/loose";
import {
  askCatch, CATCH, dartsHeldOf, newStickMemory, placeDartsHeldInList, placeStuckInList,
  STICK, sticksStep, stuckDartsOf, type DartHeld, type StuckDart,
} from "../../src/shop/stuck";
import { drawnThings, MAX_DRAWN_THINGS as cap } from "../../src/shop/things";

const clock = clockNumbers();
const hz = clock.tickHz;
const ids = (rows: readonly { id: string }[]) => rows.map(t => t.id);

// B16613 inventory, but spend the remaining $20 on ONE three-dart order.
// Supply resting poses, player grip/release and contact, not headset tracking or a physics replay.
function crowd(count: number) {
  const e = createShopEngine();
  const w = emptyWorld(config, 1987);
  const all = w.things.list;
  const head = w.hands.head;
  head.p = [0, 1.1, .9];
  head.q = [0, 0, 0, 1];
  for (let i = 0; i < 4; i++) {
    e.buyDirect("firecrackers");
    e.advanceTicks(10 * hz);
  }
  w.tick = e.tick;
  e.syncWorld(w);
  const packs = w.shop.bought.map(({ uid }, i) => makeThing(w.things, "firecrackers",
    [(i - 1.5) * .15, .76, .28], { id: uid, where: "table", data: { bought: uid } }));
  e.readWorld(w);
  for (let i = 0; i < count; i++) {
    e.useItem({ item: "firecrackers", kind: "pull_single" },
      { uid: packs[Math.floor(i / 11)]!.id, kind: "firecrackers" });
    e.advanceTicks(1);
    w.tick = e.tick;
    e.syncWorld(w);
    stepBought(w, w.tick, clock);
  }
  const singles = all.filter(t => t.kind === "firecracker");
  expect(singles).toHaveLength(count);
  singles.forEach((t, i) => {
    t.where = "table";
    t.asleep = true;
    t.p = [(i % 11 - 10) * .04, .76, .04 + Math.floor(i / 11) * .05];
    expect(headSees(head, t.p) && e.hasLooseCracker(t.id)).toBe(true);
  });
  e.readWorld(w);
  e.advanceTicks(1);
  w.tick = e.tick;
  e.readWorld(w);
  e.buyDirect("darts");
  e.advanceTicks(10 * hz);
  w.tick = e.tick;
  e.syncWorld(w);
  const order = e.buying.purchaseHistory.at(-1)!;
  expect(order.itemId).toBe("darts");
  expect(e.buying.purchaseHistory.map(o => o.priceDollars)).toEqual([20, 20, 20, 20, 20]);
  const darts = serveOrder(w.things, order.uid, "darts", e.tick, e.tick, clock);
  expect(ids(darts)).toEqual([order.uid, order.uid + ".2", order.uid + ".3"]);
  darts.forEach((t, i) => {
    expect(t.data.bought).toBe(order.uid);
    t.data.path = false;
    t.where = i === 2 ? "floor" : "table";
    t.asleep = true;
    t.p = [.2 + .05 * i, i === 2 ? .01 : .76, i === 2 ? .9 : .2];
  });
  expect(standingOrders(all, head).map(o => o.things)).toEqual([1, 1, 1, 1, 3]);
  const mem = newStickMemory();
  const step = () => {
    w.tick++;
    stepBought(w, w.tick, clock);
    const result = sticksStep(w, w.tick, hz, mem);
    e.dartsOfTick(result.ask, result.stuck, STICK.most);
    e.dartsHeldOfTick(mem.held);
    e.syncWorld(w);
    return result;
  };
  return { w, all, packs, singles, first: darts[0]!, target: darts[1]!, floor: darts[2]!, mem, step };
}

function catchSecond(count: number, man: "Sal" | "Vince", wall: boolean) {
  const c = crowd(count);
  const { w, all, first, target, mem, step } = c;
  if (wall) {
    first.where = "air";
    first.asleep = false;
    first.p = [shell.xLeft + .06, 1, 0];
    step();
    first.p = [shell.xLeft - .02, 1, 0];
    expect(step().ask).toEqual([first.id]);
    expect(step().stuck[0]).toMatchObject({ id: first.id, on: "wall" });
  }
  target.where = "hand";
  target.heldBy = "right";
  target.asleep = false;
  w.hands.right.holds = target.id;
  expect(drawnThings(all)).toContain(target);
  askCatch(mem, target.id, man);
  expect(step().missed).toEqual([{ id: target.id, man }]);
  w.hands.right.holds = target.heldBy = null;
  target.where = "air";
  const from: Vec3 = man === "Vince" ? [-.95, 1.25, -.35] : [0, 1.25, -.9];
  target.p = from;
  askCatch(mem, target.id, man);
  expect(step().ask).toEqual([target.id]);
  expect(w.shop.usedUp).toEqual([target.id]);
  expect(step().caught).toEqual([{ id: target.id, man }]);
  expect(target.where).toBe("away");
  return { ...c, from, since: w.tick };
}

it.each([
  { count: 44, man: "Sal", wall: false, base: 48 },
  { count: 44, man: "Vince", wall: true, base: 48 },
  { count: 42, man: "Vince", wall: true, base: 47 },
  { count: 41, man: "Sal", wall: false, base: 47 },
  { count: 4, man: "Vince", wall: true, base: 9 },
] as const)("$man at $base rows, $count singles: from hand to release without losing siblings", ({ count, man, wall, base }) => {
  const { w, all, packs, singles, first, target, floor, step, from, since } = catchSecond(count, man, wall);
  const release = since + Math.round(hz * (man === "Sal" ? CATCH.salShowSeconds : CATCH.holdSeconds));
  const land = release + Math.round(hz * CATCH.flySeconds);
  const end = (man === "Sal" ? release : land) + 2;
  for (let tick = since; tick <= end; tick++) {
    if (tick > since) {
      const result = step();
      expect(ids(result.landed)).toEqual(man === "Vince" && tick === land ? [target.id] : []);
    }
    const held = dartsHeldOf(w), stuck = stuckDartsOf(w);
    const showing = man === "Vince" || tick < release;
    expect(ids(held)).toEqual(tick < release ? [target.id] : []);
    if (held.length) expect(held[0]!.awayTick ?? held[0]!.throwTick).toBe(release);
    expect(ids(stuck)).toEqual([...(wall ? [first.id] : []), ...(man === "Vince" && tick >= release ? [target.id] : [])]);
    const before = structuredClone({ all, stuck, held });
    const list = drawnThings(all);
    expect(list).toHaveLength(base);
    // syncThings order; no rocket, shared bowl, shards or other overlays here.
    expect(placeStuckInList(list, stuck, all, tick), "stuck at " + tick).toBe(stuck.length);
    expect(placeDartsHeldInList(list, held, all), "held at " + tick).toBe(held.length);
    const tail = [...(wall ? [] : [first.id]), floor.id, ...ids(stuck), ...ids(held)];
    expect(ids(list)).toEqual([...ids(packs), ...ids(singles.slice(0, cap - packs.length - tail.length)), ...tail]);
    expect(new Set(ids(list)).size).toBe(list.length);
    expect(list.length).toBeLessThanOrEqual(48);
    expect(list).toContain(floor);
    const drawn = list.find(t => t.id === target.id);
    expect(Boolean(drawn)).toBe(showing);
    if (tick < release) {
      expect(drawn).toMatchObject({ p: from, q: target.q });
    } else if (man === "Vince") {
      const row = stuck.at(-1)!;
      expect(row).toMatchObject({ on: "dartboard", fromTick: release, tick: land, by: "Vince" });
      const u = Math.min(1, (tick - release) / (land - release));
      from.forEach((x, i) => expect(drawn!.p[i]).toBeCloseTo(x + u * (row.p[i]! - x), 10));
      expect(drawn!.q).toEqual(row.q);
    }
    if (wall) expect(list.find(t => t.id === first.id)).toMatchObject({ p: stuck[0]!.p, q: stuck[0]!.q });
    expect(placeStuckInList(list, stuck, all, tick) + placeDartsHeldInList(list, held, all)).toBe(0);
    expect({ all, stuck, held }).toEqual(before);
  }
});

it("refuses missing or invalid sources, duplicates and a full list of equal or higher priorities", () => {
  const { w, first, target, all } = catchSecond(44, "Vince", true);
  const held: readonly DartHeld[] = dartsHeldOf(w);
  const stuck: readonly StuckDart[] = stuckDartsOf(w);
  const refuse = (list: Thing[], source: Thing[]) => {
    const before = structuredClone(list);
    expect(placeStuckInList(list, stuck, source, w.tick)).toBe(0);
    expect(placeDartsHeldInList(list, held, source)).toBe(0);
    expect(list).toEqual(before);
  };
  const pair = [first, target];
  refuse(drawnThings(all), []);
  refuse(drawnThings(all), pair.map(t => ({ ...t, kind: "ball" })));
  refuse(drawnThings(all), pair.map(t => ({ ...t, data: {} })));
  refuse(drawnThings(all), pair.map(t => ({ ...t, where: "air" })));
  const protectedRows = drawnThings(all);
  for (const row of protectedRows) if (row.data.made) row.kind = "print";
  protectedRows[0]!.heldBy = "left";
  refuse(protectedRows, all);
  const small: Thing[] = [];
  expect(placeStuckInList(small, [...stuck, ...stuck], all, w.tick)).toBe(1);
  expect(placeDartsHeldInList(small, [...held, ...held], all)).toBe(1);
  expect(ids(small)).toEqual(ids(pair));
  refuse(small, all);
});

it("drawing does not extend the shop's independent nine-dart history", () => {
  const e = createShopEngine();
  const w = emptyWorld(config, 1987);
  expect(STICK.most).toBe(9);
  for (let i = 0; i < 10; i++) {
    const id = "bought." + (i + 1);
    const dart = makeThing(w.things, "dart", [0, 1, 0], { id, where: "away", data: { bought: id } });
    e.dartsOfTick([], [{ id, on: "wall", p: [i / 10, 1, -2], q: dart.q, tick: i }], STICK.most);
    e.syncWorld(w);
  }
  const list = drawnThings(w.things.list);
  expect(placeStuckInList(list, stuckDartsOf(w), w.things.list, 10)).toBe(9);
  expect(ids(list)).toEqual(ids(w.things.list.slice(1)));
});
