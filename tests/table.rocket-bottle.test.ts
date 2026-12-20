// kit/13:78. Exercise the real table system at its hand/serve boundaries, not a shop.launch press.
import { expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Quat, type Vec3 } from "../src/core/world";
import { realTablePort } from "../src/hands/table-port";
import { workingEnd } from "../src/shop/things";
import { KINDS, TABLE, makeThing, mouthPointOf, qAxis, qMul, qTurn, system } from "../src/scenes/table";
import { rocketBottle, rocketMouth } from "../src/scenes/table/rocket-bottle";

const clock = clockNumbers();
const noseUp = qAxis([0, 0, 1], Math.PI / 2);
const half = KINDS.bottle_rocket.size[0] / 2;

function night(beer = false) {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  const step = (n = 1) => {
    for (let i = 0; i < n; i++) {
      system.step(world, stillInputs(world.tick, config), world.tick, ctx);
      world.tick++;
    }
  };
  const { things, hands, shop } = world;
  const uid = "bought.1", item = "bottle_rocket";
  shop.serve = { uid, item, phase: "sliding", since: -1 };
  step(Math.round(config.shop.slideAcrossSeconds * clock.tickHz) + 1);
  shop.serve = null;
  shop.bought.push({ uid, item, tick: world.tick - 1 });
  step(30);
  const rocket = things.list.find(t => t.id === uid)!;
  const bottle = beer
    ? makeThing(things, "beer_bottle", [-0.09, TABLE.feltY + KINDS.beer_bottle.size[1] / 2, 0.18],
        { owner: "You", data: { fill: 0, sealed: false, on: "felt" } })
    : things.list.find(t => t.kind === "whiskey_bottle")!;
  bottle.data.fill = 0;
  const [x, y, z] = mouthPointOf(bottle);
  const hand = hands.right, m = hands.more.right;
  const carry = (height: number, dx = 0, q: Quat = noseUp) => {
    hand.tracked = true;
    hand.holds = rocket.id;
    m.thing = { p: [x + dx, y + height, z], q };
    step();
  };
  const lower = (dx = 0) => {
    for (let mm = 160; mm >= 100; mm -= 5) carry(mm / 1000, dx);
  };
  const open = (v: Vec3 = [0, -0.12, 0]) => {
    m.lastHeld = hand.holds;
    hand.holds = null;
    m.thing = null;
    m.v = v;
    m.letGoAt = world.tick;
    step();
  };
  return { world, things, bottle, rocket, hand, m, x, y, z, carry, lower, open, step };
}

it.each(["beer", "whiskey"])("rocketMouth: read-only aim before insertion, not during descent (%s)", kind => {
  const { world, bottle, rocket, carry, lower, open, step } = night(kind === "beer");
  const aim = () => rocketMouth(world, rocket.id, bottle.id);
  expect(aim()).toBeNull();
  carry(0.22, 0.1, [0, 0, 0, 1]); // Still sideways and well away from the lip.
  const before = JSON.stringify(world);
  const target = aim();
  expect(target).toEqual(mouthPointOf(bottle));
  target![0] += 1;
  expect(aim()).toEqual(mouthPointOf(bottle));
  expect(JSON.stringify(world)).toBe(before);
  lower();
  expect(aim()).toEqual(mouthPointOf(bottle));
  open();
  expect(aim()).toBeNull();
  step(20);
  expect(rocketBottle(world.things, rocket)).toBe(bottle);
  expect(aim()).toBeNull();
});

it.each(["lost", "recovering", "released", "other claim", "dual grip", "gone", "spent", "taken", "not paid", "in service",
  "occupied", "broken", "sealed", "tilt", "draining", "invalid fill", "moving", "retiring", "suspended", "end"])
("rocketMouth: no aim on %s", reason => {
  const { world, hand, m, rocket, bottle, things, carry, open } = night();
  carry(0.1);
  const aim = () => rocketMouth(world, rocket.id, bottle.id);
  expect(aim()).toEqual(mouthPointOf(bottle));
  switch (reason) {
    case "lost": hand.tracked = false; break;
    case "recovering": m.recovering = true; break;
    case "released": hand.holds = null; break;
    case "other claim": world.hands.left.holds = bottle.id; break;
    case "dual grip": world.hands.left.holds = rocket.id; break;
    case "gone": world.shop.gone = [rocket.id]; break;
    case "spent": world.shop.usedUp = [rocket.id]; break;
    case "taken": world.shop.taken = [rocket.id]; break;
    case "not paid": world.shop.bought.length = 0; break;
    case "in service": world.shop.held.push({ uid: rocket.id, item: rocket.kind, stacks: 1 }); break;
    case "occupied": makeThing(things, rocket.kind, [...rocket.p], { data: { rocketBottle: bottle.id } }); break;
    case "broken": bottle.data.broken = true; break;
    case "sealed": bottle.data.sealed = true; break;
    case "tilt": bottle.q = qAxis([0, 0, 1], 0.1); break;
    case "draining": bottle.data.neck = 0.01; break;
    case "invalid fill": bottle.data.fill = NaN; break;
    case "moving": bottle.asleep = false; break;
    case "retiring": world.shop.takeOff = { thing: bottle.id, since: world.tick }; break;
    case "suspended": bottle.p[1] += 0.01; break;
    case "end": world.game.over = true; break;
  }
  expect(aim()).toBeNull();
  if (reason === "other claim") {
    open();
    expect(rocket.data.rocketBottle).toBeUndefined();
  }
});

it.each(["whiskey", "beer"])("a stick lowered through the %s mouth settles without a snap and can be picked up", kind => {
  const { world, bottle, rocket, x, y, z, lower, open, step, carry } = night(kind === "beer");
  lower(0.002);
  const before = [...rocket.p];
  expect(before[1] - half).toBeCloseTo(y - 0.04, 6);
  open();
  expect(rocketBottle(world.things, rocket)).toBeNull(); // Still descending, not available for ignition.
  expect(rocket.p[1]).toBeLessThan(before[1]);
  expect(rocket.p[1]).toBeGreaterThan(before[1] - 0.01);
  for (let i = 0; i < 20; i++) {
    expect(rocket.p[0]).toBeCloseTo(x + 0.002, 6);
    expect(rocket.p[2]).toBeCloseTo(z, 6);
    expect(rocket.p[1]).toBeGreaterThanOrEqual(y - 1e-6);
    step();
  }
  expect(rocket.p[1]).toBeCloseTo(y, 6);
  expect(qTurn(rocket.q, [1, 0, 0])[1]).toBeCloseTo(1, 6);
  expect(rocket).toMatchObject({ where: "table", heldBy: null, asleep: true, data: { rocketBottle: bottle.id } });
  expect(rocketBottle(world.things, rocket)).toBe(bottle);
  expect(workingEnd(rocket)!.at[1]).toBeGreaterThan(y);
  const at = [...rocket.p];
  world.game.happenings.push({ kind: "shuffle_started", tick: world.tick, hand: 2 });
  step();
  world.game.happenings.length = 0;
  step(120);
  expect(rocket.p).toEqual(at);
  expect(rocketBottle(world.things, rocket)).toBe(bottle);
  console.log(kind, { at, q: rocket.q, mouth: mouthPointOf(bottle), fuse: workingEnd(rocket)!.at });
  expect(realTablePort().near(world, rocket.p, 0.01, "right").map(t => t.id)).toContain(rocket.id);
  expect(world.hands.moves).toEqual([]);
  carry(0.2);
  expect(rocket.heldBy).toBe("right");
  expect(rocket.data.rocketBottle).toBeUndefined();
});

it.each(["lift", "gone", "moved", "refilled", "retired"])("no stale support after %s", action => {
  const { world, things, bottle, rocket, lower, open, step } = night();
  lower(); open(); step(20);
  expect(rocketBottle(things, rocket)).toBe(bottle);
  if (action === "lift") {
    world.hands.left.tracked = true;
    world.hands.left.holds = bottle.id;
    world.hands.more.left.thing = { p: [-0.2, 1.2, 0.2], q: bottle.q };
  } else if (action === "gone") {
    world.shop.gone = [rocket.id];
    world.shop.usedUp = [rocket.id];
  } else if (action === "moved") bottle.p[0] += 0.15;
  else if (action === "refilled") bottle.data.fill = 0.5;
  else bottle.where = "away";
  const height = rocket.p[1];
  step();
  expect(rocket.data.rocketBottle).toBeUndefined();
  expect(rocketBottle(things, rocket)).toBeNull();
  if (action === "gone") {
    expect(rocket.where).toBe("away");
    expect(things.list.filter(t => t.kind === "bottle_rocket")).toEqual([rocket]);
    expect(realTablePort().shape(world, rocket.id)).toBeNull();
  } else {
    step(60);
    expect(rocket.p[1]).toBeLessThan(height);
  }
});

it("preserves a slight tilt and arbitrary roll, and the same mouth cannot accept two sticks", () => {
  const { world, things, hand, m, bottle, rocket, x, y, z, carry, open, step } = night();
  const q = qMul(qAxis([0, 0, 1], Math.PI / 2 + 0.02), qAxis([1, 0, 0], 1.4));
  for (let mm = 160; mm >= 100; mm -= 5) carry(mm / 1000, 0, q);
  const turn = [...rocket.q];
  open(); step(20);
  expect(rocketBottle(things, rocket)).toBe(bottle);
  expect(rocket.q).toEqual(turn);
  const item = "bottle_rocket", uid = "bought.2";
  const other = makeThing(things, item, [0, 1.2, 0], { id: uid, owner: "You", data: { item, bought: uid } });
  world.shop.bought.push({ item, uid, tick: world.tick });
  hand.holds = uid;
  for (let mm = 160; mm >= 100; mm -= 5) {
    m.thing = { p: [x, y + mm / 1000, z], q: noseUp };
    step();
  }
  open();
  expect(other.data.rocketBottle).toBeUndefined();
  expect(rocketBottle(things, rocket)).toBe(bottle);
});

it.each(["liquid", "neck", "sealed", "tipped", "absent", "held", "broken", "unpaid", "miss", "above", "flat",
  "fast", "jump", "loss", "recovery", "undelivered", "withdrawal", "spin", "end", "floor"])("no seating on %s", reason => {
  const { bottle, rocket, hand, world, m, carry, lower, open, step } = night(reason === "sealed");
  lower(reason === "miss" ? 0.02 : 0);
  switch (reason) {
    case "liquid": bottle.data.fill = 0.01; break;
    case "neck": bottle.data.neck = 0.003; break;
    case "sealed": bottle.data.sealed = true; break;
    case "tipped": bottle.q = qAxis([1, 0, 0], Math.PI / 2); break;
    case "absent": bottle.where = "away"; break;
    case "held": bottle.heldBy = "left"; bottle.where = "hand"; break;
    case "broken": bottle.data.broken = true; break;
    case "unpaid": world.shop.bought.length = 0; break;
    case "undelivered": world.shop.held.push({ uid: rocket.id, item: rocket.kind, stacks: 1 }); break;
    case "spin": m.w = [0, 0, 8]; break;
    case "end": world.game.over = true; break;
    case "floor": bottle.where = "floor"; break;
    case "above": carry(half + 0.001); break;
    case "flat": carry(0.1, 0, [0, 0, 0, 1]); break;
    case "loss": hand.tracked = false; break;
    case "recovery": m.recoveryStep = true; break;
  }
  open([reason === "jump" ? 100 : reason === "fast" ? 3 : 0, reason === "withdrawal" ? 0.1 : 0, 0]);
  expect(rocket.data.rocketBottle).toBeUndefined();
  step(20);
  expect(rocket.data.rocketBottle).toBeUndefined();
  expect(rocket.heldBy).toBeNull();
});
