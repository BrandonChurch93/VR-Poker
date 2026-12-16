// THE BEER FROM THE CASE, ITS CAP AND THE OPENER (the lead's B8053, batch 4, Dec 15, 2026; the Trigger List's
// block C4). src/scenes/table/beer.ts, acts.ts (sayTaken), bought.ts (a bought beer comes sealed).
// The hands are the table's stand-in grips (a wrist set by hand, a pinch set by hand); the hands unit's own
// closing in the case is not read here. Asserted by ticks, rows and millimetres. Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Quat, type ThingHappening, type Vec3, type World } from "../src/core/world";
import { BEER, HAND, beerCaseAt, beersLeft, capPointOf, kindOf, system, thingById } from "../src/scenes/table";

const clock = clockNumbers();
const night = () => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const rows: (ThingHappening & { tick: number })[] = [];
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
      for (const h of world.things.happened) rows.push({ ...h, tick });
    }
  };
  return { world, things: world.things, step, rows, tick: () => tick };
};
type Night = ReturnType<typeof night>;
const UP: Quat = [0, 0, 0, 1];
const setHand = (world: World, side: HandSide, grip: Vec3, holds: string | null, pinch = holds ? 1 : 0) => {
  const o = HAND.gripOffset;
  world.hands[side].wrist = { p: [grip[0] - o[0], grip[1] - o[1], grip[2] - o[2]], q: UP };
  world.hands[side].holds = holds;
  world.hands[side].pinch = pinch;
};
const cues = (n: Night, cue: string) => n.rows.filter((r) => r.what === "activity" && r.cue === cue);
/** The hand `side`, empty and open, goes into the case's open top, closes, and holds the beer made there. Returns its id, or null when none was made. */
const takeFromCase = (n: Night, side: HandSide, lift: Vec3): string | null => {
  const crate = thingById(n.things, "beer_case")!;
  const top: Vec3 = [crate.p[0], crate.p[1] + kindOf("beer_case").size[1] / 2 + 0.02, crate.p[2]];
  const before = new Set(n.things.list.map((t) => t.id));
  setHand(n.world, side, top, null, 0);
  n.step(3);
  setHand(n.world, side, top, null, 1);
  n.step(1);
  const made = n.things.list.find((t) => t.kind === "beer_bottle" && !before.has(t.id));
  if (!made) {
    setHand(n.world, side, top, null, 0);
    n.step(2);
    return null;
  }
  setHand(n.world, side, top, made.id);
  n.step(2);
  for (let i = 1; i <= 30; i++) {
    setHand(n.world, side, [top[0] + ((lift[0] - top[0]) * i) / 30, top[1] + ((lift[1] - top[1]) * i) / 30, top[2] + ((lift[2] - top[2]) * i) / 30], made.id);
    n.step(1);
  }
  n.step(10);
  return made.id;
};
const HELD: Vec3 = [-0.25, 1.05, 0.75];

describe("a beer is taken from the case (B8053, batch 4; C4.m01)", () => {
  it("an empty hand that closes in the case's open top is given a full beer with its cap on, and its hold of it says beer.take once; a hand that closes beside the case makes none; the case gives twelve a night", () => {
    const n = night();
    n.step(5);
    const crate = thingById(n.things, "beer_case")!;
    expect(beersLeft(n.things)).toBe(BEER.inCase);
    // beside the case, 60 mm outside its wall: none
    const beside: Vec3 = [crate.p[0] + kindOf("beer_case").size[0] / 2 + 0.06, crate.p[1] + 0.1, crate.p[2]];
    expect(beerCaseAt(n.things, beside)).toBeNull();
    setHand(n.world, "right", beside, null, 0);
    n.step(3);
    setHand(n.world, "right", beside, null, 1);
    n.step(2);
    expect(n.things.list.filter((t) => t.kind === "beer_bottle").length).toBe(0);
    setHand(n.world, "right", beside, null, 0);
    n.step(2);
    const id = takeFromCase(n, "right", HELD)!;
    expect(id).not.toBeNull();
    const beer = thingById(n.things, id)!;
    expect(beer.data.sealed).toBe(true);
    expect(beer.data.fill).toBe(1);
    expect(beer.data.from).toBe("beer_case");
    expect(beer.heldBy).toBe("right");
    const took = cues(n, "beer.take");
    expect(took.length).toBe(1);
    expect(took[0]!.id).toBe(id);
    expect(took[0]!.on).toBe("You");
    console.log(`[beercap] the hand closed in the case's top: ${id} made on tick ${beer.data.madeAt}, sealed, fill ${beer.data.fill}; beer.take on tick ${took[0]!.tick}; ${beersLeft(n.things)} left in the case`);
    // set down on the felt and taken again: no second row
    setHand(n.world, "right", [-0.2, beer.p[1], 0.3], id);
    n.step(20);
    setHand(n.world, "right", [-0.2, beer.p[1], 0.3], null);
    n.step(120);
    expect(beer.where).toBe("table");
    setHand(n.world, "right", [beer.p[0], beer.p[1], beer.p[2]], id);
    n.step(5);
    expect(beer.heldBy).toBe("right");
    expect(cues(n, "beer.take").length, "once a bottle").toBe(1);
    setHand(n.world, "right", [beer.p[0], beer.p[1], beer.p[2]], null);
    n.step(60);
    // the rest of the twelve, and then none
    let more = 1;
    for (let i = 0; i < 14; i++) {
      const got = takeFromCase(n, "left", [-0.6 + 0.04 * i, 1.0, 1.25]);
      if (got === null) break;
      more++;
      setHand(n.world, "left", [-0.6 + 0.04 * i, 1.0, 1.25], null, 0);
      n.step(5);
    }
    console.log(`[beercap] beers the case gave in the night: ${more}; left ${beersLeft(n.things)}; beer.take rows ${cues(n, "beer.take").length}`);
    expect(more).toBe(BEER.inCase);
    expect(beersLeft(n.things)).toBe(0);
    expect(cues(n, "beer.take").length).toBe(BEER.inCase);
  });
});

describe("the cap (B8053, batch 4; C4.m02, C4.m03)", () => {
  it("the struggle: the beer in the right hand and the left hand, empty and closed, at its cap: no row before 4 s, one beer.struggle row at 4 s, none after; the cap stays on, and leant over it pours nothing", () => {
    const n = night();
    n.step(5);
    const id = takeFromCase(n, "right", HELD)!;
    const beer = thingById(n.things, id)!;
    const cap = capPointOf(beer);
    const struggleTicks = Math.round(BEER.struggleSeconds * clock.tickHz);
    // the left hand at the cap for 2 s, away, then at the cap again: the count starts anew
    setHand(n.world, "left", cap, null, 1);
    n.step(120);
    expect(cues(n, "beer.struggle").length).toBe(0);
    setHand(n.world, "left", [cap[0] - 0.3, cap[1], cap[2]], null, 0);
    n.step(10);
    setHand(n.world, "left", cap, null, 1);
    const from = n.tick();
    n.step(struggleTicks - 1);
    expect(cues(n, "beer.struggle").length, "one tick short of 4 s").toBe(0);
    n.step(1);
    const said = cues(n, "beer.struggle");
    expect(said.length).toBe(1);
    expect(said[0]!.tick - from).toBe(struggleTicks - 1);
    expect(said[0]!.id).toBe(id);
    expect(Math.hypot(said[0]!.at[0] - cap[0], said[0]!.at[1] - cap[1], said[0]!.at[2] - cap[2]) * 1000).toBeLessThan(1);
    n.step(600);
    expect(cues(n, "beer.struggle").length, "once a bottle").toBe(1);
    expect(beer.data.sealed).toBe(true);
    expect(cues(n, "beer.pop").length).toBe(0);
    // leant 120 degrees with its cap on: nothing leaves it
    setHand(n.world, "left", [cap[0] - 0.3, cap[1], cap[2]], null, 0);
    const s = Math.sin(Math.PI / 3), c = Math.cos(Math.PI / 3);
    n.world.hands.right.wrist.q = [s, 0, 0, c];
    n.step(60);
    expect(n.rows.filter((r) => r.what === "spill" && r.id === id)).toEqual([]);
    expect(beer.data.fill).toBe(1);
    console.log(`[beercap] the left hand at the cap: beer.struggle on tick ${said[0]!.tick}, ${said[0]!.tick - from + 1} ticks after it closed there; the cap on; leant 120 degrees sealed: fill ${beer.data.fill}, no spill row`);
  });

  it("the pop: the opener in the left hand at the cap of the beer in the right hand for 0.25 s: one beer.pop row, the cap off, a cap thing leaves the mouth upward and comes to rest; the opened beer leant over pours; the opener 150 mm from the cap pops nothing", () => {
    const n = night();
    n.step(5);
    const id = takeFromCase(n, "right", HELD)!;
    const beer = thingById(n.things, id)!;
    const cap = capPointOf(beer);
    const opener = thingById(n.things, "bottle_opener")!;
    const capsBefore = n.things.list.filter((t) => t.kind === "cap").length;
    setHand(n.world, "left", [opener.p[0], opener.p[1], opener.p[2]], null, 0);
    n.step(2);
    setHand(n.world, "left", [opener.p[0], opener.p[1], opener.p[2]], "bottle_opener");
    n.step(2);
    expect(opener.heldBy).toBe("left");
    // 150 mm to the side of the cap for a second: nothing
    setHand(n.world, "left", [cap[0] - 0.15, cap[1], cap[2]], "bottle_opener");
    n.step(60);
    expect(cues(n, "beer.pop").length).toBe(0);
    expect(beer.data.sealed).toBe(true);
    // at the cap, 20 mm to its left
    setHand(n.world, "left", [cap[0] - 0.02, cap[1], cap[2]], "bottle_opener");
    const from = n.tick();
    const popTicks = Math.round(BEER.popSeconds * clock.tickHz);
    n.step(popTicks - 1);
    expect(cues(n, "beer.pop").length, "one tick short").toBe(0);
    n.step(1);
    const pop = cues(n, "beer.pop");
    expect(pop.length).toBe(1);
    expect(pop[0]!.id).toBe(id);
    expect(pop[0]!.on).toBe("You");
    expect(beer.data.sealed).toBe(false);
    const made = n.things.list.filter((t) => t.kind === "cap" && t.data.from === id);
    expect(made.length).toBe(1);
    const capThing = made[0]!;
    expect(capThing.v[1], "it leaves upward").toBeGreaterThan(0.5);
    expect(capThing.v[0], "and away from the opener's side").toBeGreaterThan(0);
    n.step(600);
    expect(cues(n, "beer.pop").length, "once").toBe(1);
    expect(n.things.list.filter((t) => t.kind === "cap").length).toBe(capsBefore + 1);
    expect(capThing.asleep).toBe(true);
    expect(capThing.p.every(Number.isFinite)).toBe(true);
    console.log(`[beercap] the opener at the cap: beer.pop on tick ${pop[0]!.tick}, ${pop[0]!.tick - from + 1} ticks after it came there; the cap ${capThing.id} came to rest where "${capThing.where}" on "${String(capThing.data.on)}" at (${capThing.p.map((x) => x.toFixed(3)).join(", ")}), ${(Math.hypot(capThing.p[0] - cap[0], capThing.p[2] - cap[2]) * 1000).toFixed(0)} mm from the mouth in plan`);
    // the opened beer leant 120 degrees: it pours
    const s = Math.sin(Math.PI / 3), c = Math.cos(Math.PI / 3);
    n.world.hands.right.wrist.q = [s, 0, 0, c];
    n.step(120);
    const spilt = n.rows.filter((r) => r.what === "spill" && r.id === id && r.tick > pop[0]!.tick);
    console.log(`[beercap] the opened beer leant 120 degrees for 2 s: fill ${Number(beer.data.fill).toFixed(3)}; rows of it: ${[...new Set(n.rows.filter((r) => r.id === id && r.tick > pop[0]!.tick).map((r) => r.what))].join(", ") || "none"}`);
    expect(Number(beer.data.fill)).toBeLessThan(1);
    expect(spilt.length).toBeGreaterThan(0);
  });

  it("a sealed beer standing on the felt is opened by the opener held at its cap, and a beer whose cap is off says no struggle", () => {
    const n = night();
    n.step(5);
    const id = takeFromCase(n, "right", HELD)!;
    const beer = thingById(n.things, id)!;
    const h = kindOf("beer_bottle").size[1] / 2;
    const stand: Vec3 = [-0.15, beer.p[1], 0.3];
    setHand(n.world, "right", stand, id);
    n.step(20);
    setHand(n.world, "right", stand, null, 0);
    n.step(180);
    expect(beer.where).toBe("table");
    expect(beer.asleep).toBe(true);
    const cap = capPointOf(beer);
    expect(Math.abs(cap[1] - beer.p[1] - h) * 1000).toBeLessThan(1);
    const opener = thingById(n.things, "bottle_opener")!;
    setHand(n.world, "left", [opener.p[0], opener.p[1], opener.p[2]], null, 0);
    n.step(2);
    setHand(n.world, "left", [opener.p[0], opener.p[1], opener.p[2]], "bottle_opener");
    n.step(2);
    setHand(n.world, "left", [cap[0] - 0.02, cap[1] + 0.01, cap[2]], "bottle_opener");
    n.step(40);
    expect(cues(n, "beer.pop").length).toBe(1);
    expect(beer.data.sealed).toBe(false);
    // taken up open, the other hand closed at its mouth for 5 s: no struggle
    setHand(n.world, "left", [cap[0] - 0.3, cap[1], cap[2]], null, 0);
    n.step(60);
    setHand(n.world, "right", [beer.p[0], beer.p[1], beer.p[2]], id);
    n.step(5);
    const mouth = capPointOf(beer);
    setHand(n.world, "left", mouth, null, 1);
    n.step(300);
    expect(cues(n, "beer.struggle").length).toBe(0);
    console.log(`[beercap] standing on the felt: popped by the held opener, beer.pop rows ${cues(n, "beer.pop").length}; open, the other hand at its mouth 5 s: beer.struggle rows ${cues(n, "beer.struggle").length}`);
  });
});
