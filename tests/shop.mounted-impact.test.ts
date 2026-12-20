// kit/13:78,111–117. Stage a delivered order and an ordinary loose prop;
// don't manufacture either in the production path. This is not a reach test.
import { expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Pose, type Thing, type Vec3, type World } from "../src/core/world";
import { Game } from "../src/game/game";
import { HAND, system as table } from "../src/scenes/table";
import { KINDS, qAxis } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { applyMountedImpact, restoreMountedProps } from "../src/scenes/table/mounted";
import { mouthPointOf } from "../src/scenes/table/pour";
import { rocketBottle } from "../src/scenes/table/rocket-bottle";
import { insideASolid, makeThing, stepFreeThings } from "../src/scenes/table/things";
import { stepMountedImpact } from "../src/shop/impacts/flight";
import { sweptContact } from "../src/shop/impacts/sweep";
import { rocketJolt } from "../src/shop/jolt";
import { rocketHeading, rocketPoseAt, shopRocketOf, type ShopRocket } from "../src/shop/rocket";
import { shopSystem } from "../src/shop/system";
import { workingEnd } from "../src/shop/things";

const hz = config.clock.tickHz, start = 101, end = start + 3 * hz;
const launch = (): ShopRocket => ({
  thing: "bought.1", mounted: true, since: start, until: end,
  from: { p: [0, TABLE.feltY + 0.29, 0.18], q: qAxis([0, 0, 1], Math.PI / 2) },
});
const apart = (p: Vec3, q: Vec3) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
function rest(w: World, r: ShopRocket, kind = "die", offset = 0) {
  const [x, , z] = rocketPoseAt(r, end).p;
  return makeThing(w.things, kind, [x + offset, KINDS[kind].size[1] / 2, z], { where: "floor", owner: "You" });
}
function rig(kind = "die") {
  const w = emptyWorld(config, 1987), r = launch(), t = rest(w, r, kind);
  Object.assign(w.shop, { rocket: r });
  const home = structuredClone(t);
  function contact() {
    for (let tick = start; tick <= end; tick++) {
      w.tick = tick;
      stepMountedImpact(w, tick, hz);
      if (w.shop.mountedImpact?.pending.length) return tick;
    }
    return -1;
  }
  return { w, t, r, home, contact };
}
const seed = 1987;
it("real launch, descent and next step: displaces a legal resting die once, misses the other, keeps spent", () => {
  const ctx = { config, random: createRandom(seed), clock: clockNumbers() };
  const w = emptyWorld(config, seed, "live", "night.later"), shop = shopSystem({ config });
  table.init(w, ctx);
  shop.init(w, ctx);
  const e = shop.engine(), buy = e.buying;
  const order = (uid: string, itemId: "bottle_rocket" | "dice") => {
    buy.boughtThisNight.add(itemId);
    buy.purchaseHistory.push({ uid, itemId, tick: start - 1, priceDollars: 30 });
    buy.looseItems.push({ uid, itemId, spawnedAtTick: start - 1, inView: true, onTable: true,
      broken: false, confiscatedByVince: false, flags: {} });
    w.shop.bought.push({ uid, item: itemId, tick: start - 1 });
  };
  order("bought.1", "bottle_rocket");
  order("bought.2", "dice");
  const bottle = makeThing(w.things, "whiskey_bottle", [0, TABLE.feltY + KINDS.whiskey_bottle.size[1] / 2, 0.18],
    { owner: "You", data: { fill: 0, sealed: false } });
  const motor = makeThing(w.things, "bottle_rocket", mouthPointOf(bottle),
    { id: "bought.1", owner: "You", q: launch().from.q, data: { item: "bottle_rocket", bought: "bought.1",
      on: "bottle", rocketBottle: bottle.id, rocketX: bottle.p[0], rocketZ: bottle.p[2] } });
  expect(rocketBottle(w.things, motor)).toBe(bottle);
  const lighter = makeThing(w.things, "lighter", [0, 0, 0], { where: "hand", owner: "You", data: { open: true } });
  lighter.heldBy = "left";
  lighter.asleep = false;
  const wick = workingEnd(motor)!.at, tip = workingEnd(lighter)!.at;
  lighter.p = [wick[0] - tip[0], wick[1] - tip[1], wick[2] - tip[2]];
  Object.assign(w.hands.left, { tracked: true, holds: lighter.id, gripBlend: 1 });
  w.hands.more.left.thing = { p: [...lighter.p], q: [...lighter.q] };
  e.recovery.room.lighterLit = w.shop.lighterLit = true;
  w.shop.lighterThing = lighter.id;
  const die = rest(w, launch()), miss = rest(w, launch(), "die", -0.25);
  for (const [i, t] of [die, miss].entries()) {
    t.id = i ? "bought.2.2" : "bought.2";
    Object.assign(t.data, { bought: "bought.2", item: "dice", orderN: i, orderOf: 2 });
  }
  expect(insideASolid(die.p, 0.008, 0.008)).toBeNull();
  const home: Vec3 = [...die.p], away: Vec3 = [...miss.p];
  w.tick = start;
  shop.step(w, stillInputs(start, config), start, ctx);
  const r = shopRocketOf(w)!;
  expect(r?.mounted).toBe(true);
  expect(r.until).toBe(end);
  expect(e.sounds.some(x => x.id === "rocket.skitter")).toBe(false);
  Object.assign(w.hands.left, { tracked: false, holds: null, gripBlend: 0 });
  w.hands.more.left.thing = null;
  lighter.heldBy = null;
  lighter.where = "away";
  const hits: number[] = [];
  let movement = 0, missMovement = 0, speed = 0;
  for (let tick = start + 1; tick <= end + 8; tick++) {
    w.tick = tick;
    const input = stillInputs(tick, config);
    table.step(w, input, tick, ctx);
    if (hits.length === 0) expect(die.p).toEqual(home);
    if (tick === hits[0] + 1) {
      speed = Math.hypot(...die.v);
      expect(apart(home, die.p)).toBeGreaterThan(0);
      expect(w.things.mountedReturns?.[0].p).toEqual(home);
    }
    movement = Math.max(movement, apart(home, die.p));
    missMovement = Math.max(missMovement, apart(away, miss.p));
    const before = structuredClone(die);
    shop.step(w, input, tick, ctx);
    expect(die).toEqual(before);
    expect(w.shop.jolt?.length ?? 0).toBe(0);
    for (const hit of w.shop.mountedImpact?.pending ?? []) {
      expect(hit.home.id).toBe(die.id);
      hits.push(tick);
    }
  }
  expect(hits).toHaveLength(1);
  expect(hits[0]).toBeLessThan(end);
  expect(hits[0]).toBeGreaterThan(end - 10);
  expect(speed).toBeGreaterThan(0);
  expect(movement).toBeGreaterThan(0.01);
  expect(missMovement).toBe(0);
  expect(shop.dispatchedEvents().filter(x => x.event === "use.bottle_rocket.spent").map(x => x.raisedTick)).toEqual([end]);
  console.log("mounted die", { home, afterLaunch: hits[0] - start, speed, movement, missMovement });
});

it("only the live sweep counts, not the low spent model, nor flat skitter", () => {
  const { w, t, r } = rig();
  expect(sweptContact(r, end, t)).toBe(true);
  expect(sweptContact(r, end + 1, t)).toBe(false);
  const flat = { ...r, mounted: false, from: { ...r.from, p: [0, TABLE.feltY + 0.02, 0.18] as Vec3 } };
  const jolt = (row: ShopRocket) => rocketJolt(row, start + 6, TABLE.feltY, TABLE.feltRadius);
  expect(jolt(r)).toBeNull();
  expect(jolt(flat)).not.toBeNull();
  for (const tick of [start - 1, start, end + 1, end + 100]) {
    stepMountedImpact(w, tick, hz);
    expect(w.shop.mountedImpact).toBeUndefined();
  }
  const spentOnly = rest(w, r), h = rocketHeading(r);
  spentOnly.p[0] += h[0] * 0.12;
  spentOnly.p[2] += h[2] * 0.12;
  expect(sweptContact(r, end, spentOnly)).toBe(false);
  stepMountedImpact(w, end, hz);
  expect(w.shop.mountedImpact?.pending.map(x => x.home.id)).toEqual([t.id]);
  applyMountedImpact(w, end + 1);
  expect(Math.hypot(...t.v)).toBeGreaterThan(0);
  expect(spentOnly.v).toEqual([0, 0, 0]);
});

it("a swept box really crosses between two disjoint endpoint bounds", () => {
  // Geometry alone at a coarse sample interval: even the two bounding
  // spheres at the endpoints can't touch. Not a production airborne target.
  const { t, r } = rig();
  r.until = start + 6;
  t.p = rocketPoseAt(r, start + 4.5).p;
  const bound = (Math.hypot(...KINDS.die.size) + Math.hypot(...KINDS.bottle_rocket.size)) / 2;
  for (const at of [4, 5]) expect(apart(t.p, rocketPoseAt(r, start + at).p)).toBeGreaterThan(bound);
  expect(sweptContact(r, start + 5, t)).toBe(true);
});

it("distinguishes height at the same x,z, a turned box and an actual sphere", () => {
  for (const kind of ["die", "ball", "camera", "clippers", "boombox"]) {
    const { t, r } = rig(kind);
    t.q = qAxis([0, 1, 0], 0.6);
    expect(sweptContact(r, end - 1, t), kind).toBe(true);
    t.p[1] += 0.6;
    expect(sweptContact(r, end - 1, t), kind).toBe(false);
  }
});

const disallow: Record<string, (w: World, t: Thing, r: ShopRocket) => void> = {
  "left grip": (w, t) => { w.hands.left.holds = t.id; },
  "right grip": (w, t) => { w.hands.right.holds = t.id; },
  "held": (_, t) => { t.heldBy = "right"; },
  "actor": (_, t) => { t.owner = "Sal"; },
  "path": (_, t) => { t.data.path = true; },
  "script": (_, t) => { t.data.scripted = true; },
  "take": (_, t) => { t.data.takeSince = 0; },
  "away": (_, t) => { t.where = "away"; },
  "wrong support": (_, t) => { t.where = "table"; },
  "wrong height": (_, t) => { t.p[1] += 0.4; },
  "outside room": (_, t) => { t.p[0] = 3; },
  "airborne": (_, t) => { t.where = "air"; },
  "awake": (_, t) => { t.asleep = false; },
  "invalid pose": (_, t) => { t.q[0] = NaN; },
  "gone": (w, t) => { w.shop.gone.push(t.id); },
  "used": (w, t) => { w.shop.usedUp = [t.id]; },
  "taken": (w, t) => { w.shop.taken = [t.id]; },
  "duplicate": (w, t) => { w.things.list.push(structuredClone(t)); },
  "lost order": (_, t) => { t.data.bought = t.id; t.data.item = "dice"; },
  "night over": w => { w.game.over = true; },
  "flat": (_, __, r) => { r.mounted = false; },
  "stale": (_, __, r) => { r.until -= 1; },
  "impossible origin": (_, __, r) => { r.from.p[1] = 0; },
  "another launch": (_, __, r) => { r.from.p[0] += 0.3; },
};
it.each(Object.keys(disallow))("scheduling and delayed application both refuse %s", label => {
  for (const after of [false, true]) {
    const { w, t, r, contact } = rig();
    const tick = after ? contact() : 0;
    disallow[label](w, t, r);
    if (after) {
      expect(tick).toBeGreaterThan(start);
      applyMountedImpact(w, tick + 1);
    } else expect(contact()).toBe(-1);
    expect(t.v).toEqual([0, 0, 0]);
    expect(w.things.mountedReturns).toBeUndefined();
  }
});

it("refuses protected kinds, even loose and on the trajectory", () => {
  for (const kind of ["card", "house_card", "ranking_card", "roll", "stack", "quarter", "quarters",
    "keys", "whiskey_bottle", "beer_bottle", "glass", "bottle_rocket"]) expect(rig(kind).contact(), kind).toBe(-1);
});

it("one id per flight across snapshots; rejects stale, moved and replayed rows", () => {
  const { w, t, home, contact } = rig(), tick = contact();
  expect(tick).toBeGreaterThan(start);
  for (const at of [tick, tick + 2]) applyMountedImpact(w, at);
  expect(t).toEqual(home);
  const copy: World = JSON.parse(JSON.stringify(w));
  copy.things.list[0].p[0] += 0.001;
  applyMountedImpact(copy, tick + 1);
  expect(copy.things.mountedReturns).toBeUndefined();
  const old = structuredClone(w.shop);
  applyMountedImpact(w, tick + 1);
  expect(w.shop).toEqual(old);
  expect(Math.hypot(...t.v)).toBeGreaterThan(0);
  Object.assign(t, structuredClone(home));
  applyMountedImpact(w, tick + 1);
  expect(t).toEqual(home);
  for (let at = tick + 1; at <= end; at++) {
    stepMountedImpact(w, at, hz);
    expect(w.shop.mountedImpact?.pending).toEqual([]);
  }
});

const between = (w: World, handNumber = 1, stage = "none") => {
  w.game.view = { stage, handNumber } as NonNullable<World["game"]["view"]>;
};
it("waits for the real solver, the hand break, clear destination and both views missing both poses", () => {
  const { w, t, home, contact } = rig(), tick = contact();
  applyMountedImpact(w, tick + 1);
  const input = stillInputs(tick + 2, config);
  const hidden: Pose = { p: [0, 1.5, 0], q: qAxis([0, 1, 0], Math.PI) };
  const visible: Pose = { p: [0, 1.5, 0], q: [0, 0, 0, 1] };
  w.hands.head = input.head = hidden;
  const tidy = () => restoreMountedProps(w, input, input.tick++);
  between(w);
  tidy();
  expect(t.asleep).toBe(false);
  expect(w.things.mountedReturns).toHaveLength(1);
  const clock = clockNumbers();
  for (let i = 0; i < 600 && !t.asleep; i++) stepFreeThings(w.things, clock, tick + 1 + i);
  expect(t.asleep).toBe(true);
  const moved: Vec3 = [...t.p];
  expect(apart(moved, home.p)).toBeGreaterThan(0.01);
  between(w, 0); tidy();
  between(w, 1, "draw"); tidy();
  between(w);
  input.head = visible; tidy();
  input.head = hidden; w.hands.head = visible; tidy();
  w.hands.head = hidden;
  const blocker = makeThing(w.things, "die", home.p, { where: "floor" });
  tidy();
  expect(t.p).toEqual(moved);
  blocker.where = "away";
  tidy();
  expect(t.p).toEqual(home.p);
  expect(t.q).toEqual(home.q);
  expect(t.where).toBe("floor");
  expect(w.things.mountedReturns).toBeUndefined();
  console.log("mounted return", { moved, displacement: apart(moved, home.p), error: apart(home.p, t.p) });
});

it("a later grip cancels the return instead of stealing the prop back", () => {
  const { w, t, contact } = rig(), tick = contact();
  applyMountedImpact(w, tick + 1);
  w.hands.right.holds = t.id;
  restoreMountedProps(w, stillInputs(tick + 2, config), tick + 2);
  expect(w.things.mountedReturns).toBeUndefined();
});

it("final open segment through table.step: both views, a new hand claim and shop retirements", () => {
  const ctx = { config, random: createRandom(seed), clock: clockNumbers() };
  const w = emptyWorld(config, seed), r = launch();
  table.init(w, ctx);
  Object.assign(w.shop, { rocket: r });
  const die = rest(w, r);
  die.id = "bought.2";
  Object.assign(die.data, { bought: die.id, item: "dice", orderN: 0, orderOf: 2 });
  w.shop.bought.push({ uid: die.id, item: "dice", tick: start - 1 });
  const home = structuredClone(die);
  const hidden: Pose = { p: [0, 1.5, 0], q: qAxis([0, 1, 0], Math.PI) };
  const step = (world: World, inputEye = hidden, handsEye = hidden) => {
    const input = stillInputs(++world.tick, config);
    input.head = structuredClone(inputEye);
    world.hands.head = structuredClone(handsEye);
    table.step(world, input, world.tick, ctx);
    stepMountedImpact(world, world.tick, hz);
  };
  // Start at the last segment, not a second launch. The normal whole flight
  // above has already hit the die earlier; this independently tests the seam.
  w.tick = end;
  stepMountedImpact(w, end, hz);
  expect(w.shop.mountedImpact?.pending.map(x => x.home.id)).toEqual([die.id]);
  expect(die).toEqual(home);
  step(w);
  expect(w.things.mountedReadTick).toBe(end);
  expect(w.shop.mountedImpact).toBeUndefined();
  expect(Math.hypot(...die.v)).toBeGreaterThan(0);
  for (let i = 0; i < 600 && !die.asleep; i++) step(w);
  expect(die.asleep).toBe(true);
  expect(die.where).toBe("floor");
  const moved: Vec3 = [...die.p], settledAt = w.tick;
  expect(home.p[2] - moved[2]).toBeGreaterThan(0.16);
  const view = new Game({ seed }).view();
  w.game.view = { ...view, handNumber: 1, stage: "draw" };
  step(w);
  expect(die.p).toEqual(moved);
  w.game.view = { ...view, handNumber: 1, stage: "none" };
  // Two opposite half-spaces between the poses: one sees just the
  // destination, one just the displaced die. Both recorded views can veto.
  const p: Vec3 = [0, 1.5, (home.p[2] + moved[2]) / 2];
  const eyes: Pose[] = [{ p, q: hidden.q }, { p, q: [0, 0, 0, 1] }];
  for (const eye of eyes) {
    step(w, eye, hidden);
    expect(die.p).toEqual(moved);
    step(w, hidden, eye);
    expect(die.p).toEqual(moved);
  }
  expect(w.things.mountedReturns).toHaveLength(1);
  const find = (world: World) => world.things.list.find(t => t.id === die.id)!;
  for (const field of ["gone", "usedUp", "taken"] as const) {
    const retired = structuredClone(w);
    retired.shop[field] = [die.id];
    step(retired);
    expect(find(retired).where, field).toBe("away");
    expect(retired.things.mountedReturns, field).toBeUndefined();
    retired.shop[field] = [];
    step(retired);
    expect(find(retired).where, field).toBe("away");
  }
  // Table's stand-in wrist (as in table.dice); not a claim of player reach.
  const picked = structuredClone(w), hand = picked.hands.right, held = find(picked);
  const o = HAND.gripOffset;
  hand.wrist = { p: [moved[0] - o[0], moved[1] - o[1], moved[2] - o[2]], q: [0, 0, 0, 1] };
  hand.tracked = true;
  hand.holds = die.id;
  step(picked);
  expect(held.heldBy).toBe("right");
  expect(picked.things.mountedReturns).toBeUndefined();
  for (let i = 0; i < 8; i++) step(picked);
  hand.holds = null;
  step(picked);
  for (let i = 0; i < 180 && !held.asleep; i++) step(picked);
  expect(held.heldBy).toBeNull();
  expect(held.asleep).toBe(true);
  expect(apart(held.p, home.p)).toBeGreaterThan(0.1);
  expect(picked.things.mountedReturns).toBeUndefined();
  const game = structuredClone(w.game);
  step(w);
  expect(w.game).toEqual(game);
  expect(die.p).toEqual(home.p);
  expect(die.q).toEqual(home.q);
  expect(w.things.mountedReturns).toBeUndefined();
  console.log("table recovery", { settledAfterEnd: settledAt - end, moved, restored: die.p,
    release: held.p, afterReleaseM: apart(held.p, home.p), error: apart(home.p, die.p) });
});
