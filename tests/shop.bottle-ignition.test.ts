// kit/13:78. First pair: hand/table boundary, not a test of seated reach. The real table
// lowers the stick. Only order presses; never a shop use, lit flag or launch.
import { expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { gamePresets } from "../src/capture/presets";
import { createRandom } from "../src/core/random";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { emptyWorld, stillInputs, type HandSide, type Quat, type Thing, type Vec3, type World } from "../src/core/world";
import { dist, sub } from "../src/hands/math";
import { scriptFor } from "../src/hands/player-script";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { KINDS, TABLE, makeThing, mouthPointOf, qAxis, qTurn } from "../src/scenes/table";
import { rocketBottle } from "../src/scenes/table/rocket-bottle";
import { newWorkMemory, worksHeard } from "../src/shop/hears";
import { rocketPoseAt, shopRocketOf } from "../src/shop/rocket";
import { shopSystem } from "../src/shop/system";
import { heldLitLighterOf, workingEnd } from "../src/shop/things";
import { SERVED_BY_TICKS } from "./shop.collection-helper";

const rocket = "bottle_rocket";
const upright = qAxis([0, 0, 1], Math.PI / 2);
const order = "shop.buy:" + rocket;
const event = "use.bottle_rocket.launch";
const ready = (w: World) => w.game.pending?.actor === "You" && w.game.pending.what === "turn";

function bench(side: HandSide) {
  const set = makeSystems({ config, playerByHands: true });
  let boundary = false, buy = false, pinch = 0;
  const engine = createEngine({
    seed: 1987, config, mode: "capture", preset: "night.later",
    before(world) { world.talk.memory = structuredClone(gamePresets["night.later"].memory!); },
    systems: set.systems.map(s => s.name !== "hands" ? s : {
      ...s, step(...args: Parameters<typeof s.step>) { if (!boundary) s.step(...args); },
    }),
  });
  const w = engine.world, shop = set.shop;
  const fingers = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
  engine.setSource({ name: "scripted", at(t, world) {
    if (!boundary) return fingers.at(t, world);
    const input = stillInputs(t, config);
    if (buy) input.presses.push(order);
    input.hands[side].pinch = pinch;
    return input;
  } });
  const spent: number[] = [], gone: string[] = [];
  const step = (n = 1) => {
    for (let i = 0; i < n; i++) {
      engine.step(1);
      gone.push(...w.shop.gone);
      for (const e of w.game.happenings) if (e.kind === "money_spent") spent.push(e.dollars);
    }
  };
  const wait = (label: string, done: () => boolean, limit = 3000) => {
    for (let i = 0; i < limit && !done(); i++) step();
    expect(done(), label + " at " + w.tick + ": " + JSON.stringify([w.game.pending, w.shop.bought, spent])).toBe(true);
  };
  wait("ante", () => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
  fingers.add(scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  wait("player turn", () => ready(w) && fingers.idle());
  boundary = true;
  const get = (id: string) => w.things.list.find(t => t.id === id)!;
  const purchase = (index: number) => {
    buy = true;
    step();
    buy = false;
    wait("serve " + index, () => !!w.shop.bought[index] && !!get(w.shop.bought[index].uid)?.asleep, SERVED_BY_TICKS);
    const item = get(w.shop.bought[index].uid);
    expect(item.kind).toBe(rocket);
    return item;
  };
  const r = purchase(0), b = w.things.list.find(t => t.kind === "whiskey_bottle")!;
  b.data.fill = 0;
  const [x, lip, z] = mouthPointOf(b);
  const hand = w.hands[side], grip = w.hands.more[side];
  const carry = (thing: Thing, p: Vec3, q: Quat) => {
    hand.tracked = true;
    hand.holds = thing.id;
    hand.gripBlend = 1;
    grip.v = [0, 0, 0];
    grip.w = [0, 0, 0];
    grip.thing = { p, q };
    step();
  };
  for (let mm = 160; mm >= 100; mm -= 5) carry(r, [x, lip + mm / 1000, z], upright);
  grip.lastHeld = hand.holds;
  hand.holds = null;
  grip.thing = null;
  grip.v = [0, -0.12, 0];
  grip.letGoAt = w.tick;
  step(24);
  expect(rocketBottle(w.things, r)).toBe(b);
  const spare = purchase(1);
  expect(rocketBottle(w.things, r)).toBe(b);
  expect(spent).toEqual([30, 30]);
  expect(ready(w)).toBe(true);
  const lighter = get("lighter"), q: Quat = [0, 0, 0, 1];
  const fuse = workingEnd(r)!.at;
  const wick = workingEnd({ ...lighter, p: [0, 0, 0], q })!.at;
  const at = (gap: number): Vec3 => sub([fuse[0] + gap, fuse[1], fuse[2]], wick);
  const lead = (gap: number) => carry(lighter, at(gap), q);
  lead(0.12);
  expect(shopRocketOf(w)).toBeNull();
  pinch = 1;
  step(2);
  pinch = 0;
  step(2);
  expect(heldLitLighterOf(w)).toBe(lighter);
  expect(w.shop.lighterThing).toBe(lighter.id);
  lead(0.041);
  expect(dist(workingEnd(lighter)!.at, fuse)).toBeCloseTo(0.041, 7);
  expect(shopRocketOf(w)).toBeNull();
  return { w, shop, r, b, spare, lighter, at, lead, step, spent, gone };
}

it.each(["left", "right"] as const)("the %s wick lights only the mounted order, once, straight up", side => {
  const { w, shop, r, b, spare, lighter, at, lead, step, spent, gone } = bench(side);
  const other = side === "left" ? "right" : "left";
  const start = [...r.p] as Vec3;
  // Project the real just-lit grip one step closer. Change just one
  // precondition on each private copy, never the live shop or its orders.
  const heard = (change: (v: World, stick: Thing, bottle: Thing, flame: Thing) => void) => {
    const view = { ...w, hands: structuredClone(w.hands), things: structuredClone(w.things), shop: structuredClone(w.shop) };
    const find = (id: string) => view.things.list.find(t => t.id === id)!;
    const flame = find(lighter.id), stick = find(r.id);
    const mem = newWorkMemory(), inputs = stillInputs(w.tick, config);
    worksHeard(w, inputs, mem);
    flame.p = at(0.03);
    view.hands.more[side].thing!.p = flame.p;
    expect(dist(workingEnd(flame)!.at, workingEnd(stick)!.at)).toBeCloseTo(0.03, 7);
    change(view, stick, find(b.id), flame);
    return worksHeard(view, inputs, mem).filter(u => u.item === rocket);
  };
  const denied = (why: string, change: Parameters<typeof heard>[0]) => expect(heard(change), why).toEqual([]);
  const valid = heard(() => {});
  denied("full", (_v, _r, bottle) => { bottle.data.fill = 1; });
  denied("broken", (_v, _r, bottle) => { bottle.data.broken = true; });
  denied("lifted", (_v, _r, bottle) => { bottle.heldBy = other; });
  denied("flat", (_v, stick) => {
    const target = workingEnd(stick)!.at;
    stick.q = [0, 0, 0, 1];
    stick.p = sub(target, workingEnd({ ...stick, p: [0, 0, 0] })!.at);
  });
  denied("untracked", v => { v.hands[side].tracked = false; });
  denied("awaiting open", v => { v.hands.more[side].awaitingOpen = true; });
  denied("unheld", (_v, _r, _b, flame) => { flame.heldBy = null; });
  denied("wrong wick", v => { v.shop.lighterThing = "other"; });
  denied("wrong order", (_v, stick) => { stick.data.bought = spare.id; });
  denied("stale order", v => { v.shop.bought = v.shop.bought.filter(x => x.uid !== r.id); });
  denied("busy other hand", v => { v.hands[other].holds = spare.id; });
  const balance = w.game.view!.seats.You.stacks;
  lead(0.03);
  step(3);
  const flight = shopRocketOf(w);
  const launches = () => shop.dispatchedEvents().filter(e => e.event === event);
  const sounds = () => w.sound.events.filter(s => s.action === "play" && s.id.startsWith("rocket.")).map(s => s.id);
  console.log("ignition", JSON.stringify({ side, tick: w.tick, mounted: r.id, spare: spare.id, start,
    wick: workingEnd(lighter)!.at, flight, spent, launches: launches(), sounds: sounds(), pending: w.game.pending }));
  expect(flight).toMatchObject({ thing: r.id, mounted: true, from: { p: start } });
  expect(valid).toMatchObject([{ thing: r.id, kind: "launch" }]);
  if (!flight) throw Error("no mounted flight");
  let last = start[1];
  for (let i = 1; i <= Math.ceil(0.4 * config.clock.tickHz) && last < start[1] + 0.16; i++) {
    const pose = rocketPoseAt(flight, flight.since + i);
    expect(pose.phase).toBe("flight");
    expect(pose.p[0]).toBeCloseTo(start[0], 7);
    expect(pose.p[2]).toBeCloseTo(start[2], 7);
    expect(pose.p[1]).toBeGreaterThan(last);
    expect(qTurn(pose.q, [1, 0, 0])[1]).toBeCloseTo(1, 7);
    last = pose.p[1];
  }
  expect(last - start[1]).toBeGreaterThanOrEqual(Math.max(0.16, KINDS.bottle_rocket.size[0] / 2));
  step(flight.until - w.tick + 10);
  expect(launches()).toHaveLength(1);
  expect(sounds().filter(id => id === "rocket.launch" || id === "rocket.skitter")).toEqual(["rocket.launch"]);
  expect(gone.filter(id => id === r.id || id === spare.id)).toEqual([r.id]);
  expect(spare.where).toBe("table");
  expect(w.game.view!.seats.You.stacks).toBe(balance);
  expect(spent).toEqual([30, 30]);
  expect(ready(w)).toBe(true);
}, 60000);

// A separate, staged shop boundary. Keep a valid newer order in every case:
// a failed check on an older motor must never spend the spare in its place.
function ordersAtWick() {
  const w = emptyWorld(config, 1987, "live", "night.later");
  const ctx = { config, clock: clockNumbers(config), random: createRandom(w.seed) };
  const sys = shopSystem({ config });
  sys.init(w, ctx);
  const shop = sys.engine(), buy = shop.buying;
  w.tick = 100;
  function deliver(uid: string, x: number) {
    const r = makeThing(w.things, rocket, [x, TABLE.feltY + KINDS.bottle_rocket.size[1] / 2, 0.18], {
      id: uid, owner: "You", data: { bought: uid, item: rocket, on: "felt" },
    });
    buy.boughtThisNight.add(rocket);
    buy.purchaseHistory.push({ uid, itemId: rocket, tick: 99, priceDollars: 30 });
    buy.looseItems.push({ uid, itemId: rocket, spawnedAtTick: 99, inView: true, onTable: true,
      broken: false, confiscatedByVince: false, flags: {} });
    w.shop.bought.push({ uid, item: rocket, tick: 99 });
    return r;
  }
  const r = deliver("bought.1", -0.15), spare = deliver("bought.2", 0.22);
  const b = makeThing(w.things, "whiskey_bottle", [r.p[0], TABLE.feltY + KINDS.whiskey_bottle.size[1] / 2, r.p[2]],
    { owner: "You", data: { fill: 0, sealed: false, on: "felt" } });
  r.q = [...upright];
  r.p = [...mouthPointOf(b)];
  Object.assign(r.data, { on: "bottle", rocketBottle: b.id, rocketX: b.p[0], rocketZ: b.p[2] });
  expect(rocketBottle(w.things, r)).toBe(b);
  const l = makeThing(w.things, "lighter", [0, 0, 0], {
    id: "lighter", where: "hand", owner: "You", data: { open: true },
  });
  l.heldBy = "left";
  l.asleep = false;
  l.p = sub(workingEnd(r)!.at, workingEnd(l)!.at);
  Object.assign(w.hands.left, { tracked: true, holds: l.id, gripBlend: 1 });
  w.hands.more.left.thing = { p: [...l.p], q: [...l.q] };
  shop.recovery.room.lighterLit = w.shop.lighterLit = true;
  w.shop.lighterThing = l.id;
  const step = () => {
    const tick = ++w.tick;
    sys.step(w, stillInputs(tick, config), tick, ctx);
    return {
      flight: shopRocketOf(w), at: shop.recovery.room.rocketLaunchedAtTick,
      events: sys.dispatchedEvents().filter(e => e.event.startsWith("use.bottle_rocket.")).map(e => e.event),
      sounds: shop.sounds.filter(s => s.id.startsWith("rocket.")).map(s => s.id),
      gone: w.shop.gone, used: w.shop.usedUp ?? [],
    };
  };
  return { w, r, buy, spare, step };
}

it("accepts the intact staged order at the wick with a newer spare on the felt", () => {
  const { r, spare, step } = ordersAtWick(), before = structuredClone(spare);
  expect(step()).toMatchObject({ flight: { thing: r.id, mounted: true }, at: 101, events: [event],
    sounds: ["rocket.launch"], gone: [r.id], used: [r.id] });
  expect(spare).toEqual(before);
});

const invalid: Record<string, (row: ReturnType<typeof ordersAtWick>) => void> = {
  "duplicate body first": ({ w, r }) => w.things.list.unshift({ ...structuredClone(r), p: [0.35, r.p[1], 0] }),
  "duplicate body last": ({ w, r }) => w.things.list.push({ ...structuredClone(r), p: [0.35, r.p[1], 0] }),
  "second body claiming the same order": ({ w, r }) => w.things.list.push({ ...structuredClone(r), id: "alias" }),
  "duplicate receipt": ({ buy }) => buy.purchaseHistory.push({ ...buy.purchaseHistory[0] }),
  "duplicate loose item": ({ buy }) => buy.looseItems.push(structuredClone(buy.looseItems[0])),
  "duplicate world order": ({ w }) => w.shop.bought.push({ ...w.shop.bought[0] }),
  "no receipt": ({ buy }) => buy.purchaseHistory.shift(),
  "wrong receipt kind": ({ buy }) => { buy.purchaseHistory[0].itemId = "beer"; },
  "missing loose item": ({ buy }) => buy.looseItems.shift(),
  "wrong loose item kind": ({ buy }) => { buy.looseItems[0] = { ...buy.looseItems[0], itemId: "beer" }; },
  "confiscated": ({ buy }) => { buy.looseItems[0].confiscatedByVince = true; },
  "broken loose item": ({ buy }) => { buy.looseItems[0].broken = true; },
  "mismatched body": ({ r, spare }) => { r.data.bought = spare.id; },
  "wrong owner": ({ r }) => { r.owner = "Sal"; },
};
it.each(Object.entries(invalid))("rejects a mounted order with %s without firing or taking either motor", (_name, change) => {
  const row = ordersAtWick(), before = structuredClone(row.spare);
  change(row);
  expect(row.step()).toEqual({ flight: null, at: null, events: [], sounds: [], gone: [], used: [] });
  expect(row.spare).toEqual(before);
});
