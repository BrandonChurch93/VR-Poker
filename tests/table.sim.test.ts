// The loose things under 10,000 ticks of scripted knocking, throwing and dropping (kit/03-METHOD.md, Tests).
// The test plays the part of the hands system: it writes world.hands each tick and steps the table's system.
// No wall time: every wait is a count of ticks.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Thing, type Vec3, type World } from "../src/core/world";
import {
  forgetWhatWasSeen, stepFreeThings,
  FAN_ID, HAND, ROOM, SEAT_NAMES, SIM, TABLE, cardsAt, cardsOf, dealHands, deckCards, cardOfThing, groundAt, halfOf, holdPoseOf, insideASolid, isFree, layAt, letFly, makeThing,
  pickUpRow, radiusOf, supportOf, system, thingById, undersideOf,
} from "../src/scenes/table";

const clock = clockNumbers();
const TICKS = 10000;
const QUIET_FROM = 9000;
const EVERY = 25;

interface Run {
  world: World;
  problems: string[];
  counts: Record<string, number>;
  happened: Record<string, number>;
}

const setHand = (world: World, side: HandSide, grip: Vec3, holds: string | null) => {
  const hand = world.hands[side];
  hand.wrist = { p: [grip[0] - HAND.gripOffset[0], grip[1] - HAND.gripOffset[1], grip[2] - HAND.gripOffset[2]], q: [0, 0, 0, 1] };
  hand.holds = holds;
};

/** One night of 10,000 ticks: the same script from the same seed. `watch` is called after every tick. */
const play = (seed: number, ticks = TICKS, forget = false): Run => {
  const world = emptyWorld(config, seed);
  const ctx: Ctx = { config, random: createRandom(seed), clock };
  system.init(world, ctx);
  const things = world.things;
  // Things of the buy menu and of the evening that the start of a night does not set out: thin and fast ones among them.
  for (let i = 0; i < 3; i++) makeThing(things, "dart", [0.3 + i * 0.03, 1.2, 0.3], { where: "air" });
  for (let i = 0; i < 6; i++) makeThing(things, "bill", [-0.1 + i * 0.04, 1.0 + i * 0.01, 0.1], { where: "air" });
  for (let i = 0; i < 2; i++) layAt(things, makeThing(things, "beer_bottle", [0, 0, 0]), -0.3 + i * 0.5, 0.25, [0, 0, 0, 1]);
  for (let i = 0; i < 8; i++) makeThing(things, "peanut", [0.05 * i - 0.2, 1.1, -0.1], { where: "air" });
  for (const t of things.list) if (t.where === "air") letFly(t, [0, 0, 0]);
  // The deal, as the game would name it: the top cards of the deck, one at a time round the table.
  const top = deckCards(things).reverse().map(cardOfThing);
  const hands = Object.fromEntries(SEAT_NAMES.map((seat, s) => [seat, [0, 1, 2, 3, 4].map((n) => top[n * SEAT_NAMES.length + s])]));
  dealHands(things, hands, SEAT_NAMES, 0, clock);

  const rnd = ctx.random.stream("things.script");
  const between = (a: number, b: number) => a + (b - a) * rnd.next();
  const problems: string[] = [];
  const counts: Record<string, number> = {};
  const happened: Record<string, number> = {};
  const rest: Vec3 = [0.18, TABLE.feltY + 0.25, 0.75];
  let grip: Record<HandSide, Vec3> = { left: [-rest[0], rest[1], rest[2]], right: [rest[0], rest[1], rest[2]] };
  let act: { kind: string; side: HandSide; from: number; id: string | null; v: Vec3 } | null = null;
  const pick = (): Thing | null => {
    const free = things.list.filter((t) => (isFree(t) || t.data.path) && t.where !== "away" && t.where !== "man");
    return free.length ? free[Math.floor(rnd.next() * free.length)] : null;
  };

  for (let tick = 0; tick < ticks; tick++) {
    world.tick = tick;
    if (tick === 400) for (const seat of SEAT_NAMES) if (seat !== "You") pickUpRow(things, seat, holdPoseOf(seat));
    if (tick < QUIET_FROM && tick >= 60 && tick % EVERY === 0) {
      const roll = rnd.next();
      const kind = roll < 0.3 ? "throw" : roll < 0.5 ? "drop" : roll < 0.65 ? "knock" : roll < 0.8 ? "slam" : roll < 0.9 ? "push" : "fan";
      counts[kind] = (counts[kind] ?? 0) + 1;
      const t = pick();
      if (kind === "throw" && t) {
        const speed = between(1, 16);
        const turn = between(0, Math.PI * 2);
        const lift = between(-1, 1);
        const flat = Math.sqrt(1 - lift * lift);
        act = { kind, side: "right", from: tick, id: t.id, v: [Math.cos(turn) * flat * speed, lift * speed, Math.sin(turn) * flat * speed] };
        grip.right = [between(-0.5, 0.5), between(0.85, 1.3), between(0.1, 0.7)];
      } else if (kind === "drop" && t) {
        act = { kind, side: "left", from: tick, id: t.id, v: [0, 0, 0] };
        grip.left = [between(ROOM.x0, ROOM.x1), between(0.05, 2.2), between(ROOM.z0, ROOM.z1)];
      } else if (kind === "knock") {
        const turn = between(0, Math.PI * 2);
        const far = between(0, 0.5);
        act = { kind, side: "right", from: tick, id: null, v: [0, -between(0.8, 3), 0] };
        const at: [number, number] = [Math.cos(turn) * far, Math.sin(turn) * far];
        grip.right = [at[0], groundAt(at[0], at[1]).y + 0.2, at[1]];
      } else if (kind === "slam") {
        // A thin thing straight down at the table as fast as anything goes: it may not be found under the top.
        const thin = things.list.filter((x) => ["card", "bill", "cap", "dart"].includes(x.kind) && isFree(x));
        const x = thin[Math.floor(rnd.next() * thin.length)];
        if (x) {
          const turn = between(0, Math.PI * 2);
          const far = between(0, 0.58);
          x.p = [Math.cos(turn) * far, TABLE.feltY + between(0.03, 0.4), Math.sin(turn) * far];
          letFly(x, [between(-3, 3), -SIM.maxSpeed, between(-3, 3)], [between(-9, 9), 0, between(-9, 9)]);
        }
        act = null;
      } else if (kind === "push") {
        act = { kind, side: "left", from: tick, id: null, v: [between(0.1, 0.5), 0, -between(0.3, 1.2)] };
        grip.left = [between(-0.42, -0.2), TABLE.feltY + 0.02, between(0.3, 0.45)];
      } else if (kind === "fan" && cardsAt(things, "row", "You").some((c) => !c.data.path)) {
        const speed = between(0, 6);
        act = { kind, side: "right", from: tick, id: FAN_ID, v: [between(-1, 1) * speed, between(-0.5, 1) * speed, -speed] };
        grip.right = [between(-0.1, 0.1), TABLE.feltY + 0.25, between(0.3, 0.5)];
      } else act = null;
    }
    // The hands of this tick.
    for (const side of ["left", "right"] as const) {
      const mine = act && act.side === side ? act : null;
      const age = mine ? tick - mine.from : 0;
      const long = mine ? (mine.kind === "push" ? 18 : mine.kind === "knock" ? 12 : 6) : 0;
      if (mine && age < long) {
        if (age > 0) grip[side] = [grip[side][0] + mine.v[0] / clock.tickHz, grip[side][1] + mine.v[1] / clock.tickHz, grip[side][2] + mine.v[2] / clock.tickHz];
        setHand(world, side, grip[side], mine.id);
      } else {
        // The hand lets go where it is and goes back to rest over the player's edge.
        grip[side] = [side === "left" ? -rest[0] : rest[0], rest[1], rest[2]];
        setHand(world, side, mine && age === long ? world.things.handWas[side].p : grip[side], null);
      }
    }
    if (forget) forgetWhatWasSeen(things);
    system.step(world, stillInputs(tick, config), tick, ctx);
    for (const h of things.happened) happened[h.what] = (happened[h.what] ?? 0) + 1;

    // After every tick: nothing is inside the table, a wall, a man or the floor, and nothing rests in the air.
    for (const t of things.list) {
      if (t.where === "away") continue;
      if (!t.p.every(Number.isFinite)) problems.push(`tick ${tick}: ${t.id} has no place`);
      const inside = insideASolid(t.p, halfOf(t), radiusOf(t));
      if (inside !== null && problems.length < 20) problems.push(`tick ${tick}: ${t.id} is in ${inside} at ${t.p.map((n) => n.toFixed(3))} (${t.where}${t.heldBy ? ", held" : ""}${t.data.path ? ", on a path" : ""})`);
      if (isFree(t) && t.asleep) {
        const gap = undersideOf(t) - supportOf(things.list, t);
        if (Math.abs(gap) > 1e-6 && problems.length < 20) problems.push(`tick ${tick}: ${t.id} rests ${gap.toFixed(4)} m off what is under it at ${t.p.map((n) => n.toFixed(3))}`);
        if ((t.v[0] !== 0 || t.v[1] !== 0 || t.v[2] !== 0) && problems.length < 20) problems.push(`tick ${tick}: ${t.id} sleeps while moving`);
      }
    }
  }
  return { world, problems, counts, happened };
};

describe("10,000 ticks of scripted knocking, throwing and dropping", () => {
  const first = play(config.seed);
  it("really knocks, throws, drops, slams, pushes and throws the fan, hundreds of times", () => {
    const total = Object.values(first.counts).reduce((a, b) => a + b, 0);
    expect(total).toBeGreaterThan(300);
    for (const kind of ["throw", "drop", "knock", "slam", "push", "fan"]) expect(first.counts[kind], kind).toBeGreaterThan(10);
    expect(first.happened.knock, "knocks read on the felt").toBeGreaterThan(10);
    expect(first.happened.landed, "landings").toBeGreaterThan(100);
    expect(first.happened.left_table, "things that left the table").toBeGreaterThan(10);
    expect(first.happened.came_back, "things put back").toBeGreaterThan(10);
  });
  it("lets nothing pass through the table, a wall, a man or the floor, and nothing rest in the air, on any tick", () => {
    expect(first.problems).toEqual([]);
  });
  it("ends with everything at rest and asleep, on something", () => {
    const things = first.world.things;
    for (const t of things.list) {
      if (t.where === "away" || t.where === "man") continue;
      expect(t.asleep, `${t.id} asleep (${t.where}, v ${t.v})`).toBe(true);
      expect(Math.abs(undersideOf(t) - supportOf(things.list, t)), `${t.id} on something`).toBeLessThan(1e-6);
      // A broken vessel at rest lies as its shards on its ground (ThingPlace "shards", B10256A). Only a breakable vessel
      // (a glass, a whiskey bottle, a beer bottle: things.ts BREAK_CUE) that is broken may; it was asked asleep and on
      // something above like every other thing (B10291, B10297).
      if (t.where === "shards") {
        expect(["glass", "whiskey_bottle", "beer_bottle"], `${t.id} lies as shards`).toContain(t.kind);
        expect(t.data.broken, `${t.id} lies as shards, so it is broken`).toBe(true);
        continue;
      }
      expect(["table", "floor"], t.id).toContain(t.where);
    }
  });
  it("still holds exactly 52 cards, each one once", () => {
    const cards = cardsOf(first.world.things);
    expect(cards.length).toBe(52);
    expect(new Set(cards.map((t) => t.data.index)).size).toBe(52);
  });
  it("gives the same end state from the same seed twice, and another from another seed", () => {
    const again = play(config.seed);
    expect(JSON.stringify(again.world.things)).toBe(JSON.stringify(first.world.things));
    expect(again.counts).toEqual(first.counts);
    const other = play(config.seed + 1, 2000);
    const short = play(config.seed, 2000);
    expect(JSON.stringify(other.world.things)).not.toBe(JSON.stringify(short.world.things));
  }, 120000);
});

describe("what a tick skips", () => {
  it("changes nothing: 3,000 ticks of the script come out the same when every tick looks at every thing", () => {
    const quick = play(config.seed, 3000);
    const whole = play(config.seed, 3000, true);
    expect(JSON.stringify(quick.world.things)).toBe(JSON.stringify(whole.world.things));
    expect(quick.happened).toEqual(whole.happened);
    expect(quick.problems).toEqual([]);
  }, 120000);

  it("looks at nothing when every thing sleeps and nothing was touched (counted, not timed)", () => {
    const world = emptyWorld(config, config.seed);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock };
    system.init(world, ctx);
    for (let tick = 0; tick < 600; tick++) system.step(world, stillInputs(tick, config), tick, ctx);
    const things = world.things;
    expect(things.list.every((t) => t.asleep || !isFree(t))).toBe(true);
    // Every read of a thing's place is counted through a proxy of the list: a still tick reads each thing
    // a small fixed number of times, not once for every other thing.
    let reads = 0;
    const real = things.list;
    things.list = real.map((t) => new Proxy(t, { get: (o, k) => { if (k === "p") reads++; return Reflect.get(o, k); } }));
    forgetWhatWasSeen(things);
    stepFreeThings(things, clock);
    const first = reads;
    reads = 0;
    stepFreeThings(things, clock);
    things.list = real;
    expect(first).toBeGreaterThan(real.length * 10);
    expect(reads).toBeLessThanOrEqual(real.length * 3);
  });
});

describe("things at rest", () => {
  it("sleep and do not creep: 600 ticks on, every one is exactly where it was", () => {
    const world = emptyWorld(config, config.seed);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock };
    system.init(world, ctx);
    for (let tick = 0; tick < 5; tick++) system.step(world, stillInputs(tick, config), tick, ctx);
    const before = JSON.stringify(world.things.list);
    expect(world.things.list.every((t) => t.asleep)).toBe(true);
    for (let tick = 5; tick < 605; tick++) system.step(world, stillInputs(tick, config), tick, ctx);
    expect(JSON.stringify(world.things.list)).toBe(before);
  });
  it("a sleeper over a card that comes to be held up by the ranking card is woken on that tick, with the step's memory as without it (B1206)", () => {
    // MEASURED Dec 6, 2026 in the 10,000 ticks above, with a stack turned aside 300 ticks before: a card of the
    // player's row, laid from its way with its middle on the ranking card's edge, lay on the card as on a pile
    // for one tick and was held up by it from the next, at the same place and the same height; a bill that lay
    // on another bill beside it, its middle over that card, slept on 0.2 mm inside it ("tick 7692: bill.4 rests
    // -0.0002 m off what is under it"), because the step's memory saw nothing change.
    const off = (forget: boolean): string[] => {
      const world = emptyWorld(config, config.seed);
      const ctx: Ctx = { config, random: createRandom(config.seed), clock };
      system.init(world, ctx);
      const things = world.things;
      const card = cardsOf(things)[0]!;
      // The house card was not at its place on that tick of the night; here it is put away.
      thingById(things, "house_card")!.where = "away";
      const under = makeThing(things, "bill", [0.03, 1, 0.262], { where: "air" });
      const over = makeThing(things, "bill", [0.0326, 1, 0.2591], { where: "air" });
      layAt(things, under, 0.03, 0.262, [0, 0, 0, 1]);
      layAt(things, over, 0.0326, 0.2591, [0, 0, 0, 1]);
      for (let tick = 0; tick < 3; tick++) stepFreeThings(things, clock, tick);
      expect(over.asleep && undersideOf(over) - (TABLE.feltY + 2 * halfOf(under)) < 1e-9).toBe(true);
      layAt(things, card, 0.0474, 0.2225, [0, 0, 0, 1]);
      const problems: string[] = [];
      for (let tick = 3; tick < 33; tick++) {
        if (forget) forgetWhatWasSeen(things);
        stepFreeThings(things, clock, tick);
        for (const t of things.list) {
          if (!isFree(t) || !t.asleep) continue;
          const gap = undersideOf(t) - supportOf(things.list, t);
          if (Math.abs(gap) > 1e-6) problems.push(`tick ${tick}: ${t.id} rests ${(gap * 1000).toFixed(2)} mm off what is under it`);
        }
      }
      // The bill is at rest again at the end, on the card: the bar above was read of it.
      expect(over.asleep).toBe(true);
      expect(undersideOf(over) - supportOf(things.list, card)).toBeGreaterThan(2 * halfOf(card) - 1e-9);
      return problems;
    };
    expect(off(false)).toEqual([]);
    expect(off(true)).toEqual([]);
  });
  it("a thing that leaves the table lands on the floor and stays there", () => {
    const world = emptyWorld(config, config.seed);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock };
    system.init(world, ctx);
    // RESTATED Dec 15, 2026: the thing is the lighter, not the player's glass. A glass that comes down on the
    // floor from the table's height breaks and is brought back whole (the lead's B8053, batch 5;
    // tests/table.breaks), so it does not stay; the lighter does not break and is not brought back.
    // The lighter lies low and near the rail (the glass stood higher and farther in): it is let fly from 0.08 m
    // over its own place, so that it goes over the rail as the glass did and not into its side.
    const glass = thingById(world.things, "lighter")!;
    glass.p[1] += 0.08;
    letFly(glass, [2.5, 1.5, 1.0], [3, 0, 2]);
    let left = false;
    let at = "";
    for (let tick = 0; tick < 900; tick++) {
      system.step(world, stillInputs(tick, config), tick, ctx);
      if (world.things.happened.some((h) => h.what === "left_table" && h.id === glass.id)) left = true;
      expect(insideASolid(glass.p, halfOf(glass), radiusOf(glass)), `tick ${tick}`).toBeNull();
      if (tick === 600) at = JSON.stringify(glass.p);
    }
    expect(left).toBe(true);
    expect(glass.where).toBe("floor");
    expect(glass.asleep).toBe(true);
    expect(undersideOf(glass)).toBeCloseTo(0, 9);
    expect(JSON.stringify(glass.p)).toBe(at);
  });
  it("a dart thrown at a wall at full speed stops at the wall and comes to rest on the floor under it", () => {
    const world = emptyWorld(config, config.seed);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock };
    system.init(world, ctx);
    const dart = makeThing(world.things, "dart", [0, 1.4, 0.2], { where: "air" });
    letFly(dart, [0, 2, -SIM.maxSpeed]);
    let hitWall = false;
    for (let tick = 0; tick < 600; tick++) {
      system.step(world, stillInputs(tick, config), tick, ctx);
      if (world.things.happened.some((h) => h.what === "hit" && h.id === dart.id && h.on === "wall")) hitWall = true;
      expect(insideASolid(dart.p, halfOf(dart), radiusOf(dart)), `tick ${tick}`).toBeNull();
    }
    expect(hitWall).toBe(true);
    expect(dart.where).toBe("floor");
    expect(dart.asleep).toBe(true);
    expect(dart.p[2]).toBeGreaterThanOrEqual(ROOM.z0);
  });
});
