// A STACK LET FALL WITH A CORNER OVER A DIE DOES NOT COME TO REST IN THE DIE (the lead's B4927 (2), B4977 (4)
// and B4988 (2), Dec 9, 2026: "put form (ii) apart on the standing tree, the mend and its row in a file of its
// own"). A stack is not one of letgo.ts's kinds, so the hand's let-go of it is a bare fall (queries.ts,
// dropFree). MEASURED on 26d2d379 by the first row below: the player's own stack, held still with 5 mm of its
// end over a die and let go with no speed, comes to rest with its underside on the felt, in the die's outline,
// the die not moved.
//
// What is read, on a table as it is set up (no pot pushed, the hand the only thing that moves):
//   the die's row: the stack as the hand holds it shares outline with the die and is 10 mm clear of every
//   other thing; from the let-go to its rest no step in one tick is over 60 mm; at rest it does not share the
//   die's outline at a height both have.
//   the free place's row: the same stack let go over a free place (the put-down's own answer near the same
//   die, with 5 mm of room more) is on no way one tick after the let-go and lies where it was held.
// The floor of both reads is the outlines' own (gapBetween, 0 where they share). No bar of another file is
// touched: a stack let fall into a glass, a bottle or any other standing thing still falls into it, which
// tests/table.freeplace's control asks.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3, type World } from "../src/core/world";
import { HAND, footprintOf, freePlaceNear, gapBetween, kindOf, system, yawOf } from "../src/scenes/table";
import { TABLE } from "../src/scenes/table/layout";

type Flat = [number, number];
const TALL = kindOf("stack").size[1];

describe("a stack the player lets fall onto a die", () => {
  const clock = clockNumbers();
  const FELT = TABLE.feltY;
  const setUp = () => {
    const world: World = emptyWorld(config, 7);
    const ctx: Ctx = { config, random: createRandom(7), clock };
    system.init(world, ctx);
    let tick = 0;
    const step = (n = 1) => {
      for (let i = 0; i < n; i++, tick++) {
        world.tick = tick;
        system.step(world, stillInputs(tick, config), tick, ctx);
      }
    };
    const things = world.things;
    /** The right hand holds `t` still with its middle at `at`, then lets go, holding still, and goes away. */
    const carryAndLetGo = (t: Thing, at: Vec3) => {
      const o = HAND.gripOffset;
      const hand = world.hands.right;
      const set = (grip: Vec3, holds: string | null) => {
        hand.wrist = { p: [grip[0] - o[0], grip[1] - o[1], grip[2] - o[2]], q: [0, 0, 0, 1] };
        hand.holds = holds;
      };
      let grip: Vec3 = [at[0], at[1], at[2]];
      for (let i = 0; i < 3; i++) {
        set(grip, t.id);
        step(i === 0 ? 3 : 1);
        grip = [grip[0] + at[0] - t.p[0], grip[1] + at[1] - t.p[1], grip[2] + at[2] - t.p[2]];
      }
      set(grip, t.id);
      step(8);
      expect(t.heldBy, `${t.id} is in his right hand`).toBe("right");
      expect(Math.hypot(t.p[0] - at[0], t.p[1] - at[1], t.p[2] - at[2]), `${t.id}'s middle from where the hand holds it, metres`).toBeLessThan(0.001);
      set(grip, null);
      step();
      set([-0.6, FELT + 0.5, 0.9], null);
    };
    step(5);
    return { world, things, step, tick: () => tick, carryAndLetGo };
  };

  it("the player's own stack, in no pot, let go at rest with 5 mm of its end over a die: at rest it does not lie in the die", () => {
    const n = setUp();
    const mm = (m: number) => (m * 1000).toFixed(1);
    const t = (n.things.list as Thing[]).filter((o) => o && o.kind === "stack" && o.owner === "You" && o.where === "table" && o.data.spot !== "pot").sort((a, b) => b.p[1] - a.p[1])[0]!;
    const dieTall = kindOf("die").size[1];
    const [hx, hz] = [kindOf("stack").size[0] / 2, kindOf("stack").size[2] / 2];
    const lying = (o: Thing) => o && o !== t && o.where === "table" && o.heldBy === null;
    // The hand holds the stack turned 0: its long side along x. Its end 5 mm over a die's side, at the first
    // die and side where the held stack is 10 mm clear of every other thing on the table.
    let die: Thing | null = null;
    let at: Vec3 = [0, 0, 0];
    for (const d of (n.things.list as Thing[]).filter((o) => lying(o) && o.kind === "die").sort((a, b) => (a.id < b.id ? -1 : 1))) {
      const xs = (footprintOf(d) as Flat[]).map((c) => c[0]);
      for (const side of [1, -1]) {
        const x = side > 0 ? Math.max(...xs) - 0.005 + hx : Math.min(...xs) + 0.005 - hx;
        const poly: Flat[] = [[x - hx, d.p[2] - hz], [x + hx, d.p[2] - hz], [x + hx, d.p[2] + hz], [x - hx, d.p[2] + hz]];
        const clear = (n.things.list as Thing[]).filter((o) => lying(o) && o !== d).every((o) => { const fp = footprintOf(o) as Flat[]; return fp.length === 0 || gapBetween(poly, fp) >= 0.01; });
        if (!die && clear) { die = d; at = [x, FELT + dieTall + 0.01 + TALL / 2, d.p[2]]; }
      }
    }
    expect(t, "a stack of the player's on the table").toBeTruthy();
    expect(die, "a die with a place beside it 10 mm clear of every other thing").not.toBeNull();
    if (!die) return;
    // The stack as the hand holds it (turned 0, its middle within 1 mm of `at`: carryAndLetGo reads that), read
    // before the let-go: with the mend the tick after it is a tick of the stack's way to the free place.
    const heldPoly: Flat[] = [[at[0] - hx, at[2] - hz], [at[0] + hx, at[2] - hz], [at[0] + hx, at[2] + hz], [at[0] - hx, at[2] + hz]];
    n.carryAndLetGo(t, at);
    const shares = () => gapBetween(footprintOf(t) as Flat[], footprintOf(die) as Flat[]) <= 0 && t.p[1] - TALL / 2 < die.p[1] + dieTall / 2 - 1e-6 && t.p[1] + TALL / 2 > die.p[1] - dieTall / 2 + 1e-6;
    const others = (n.things.list as Thing[]).filter((o) => lying(o) && o !== die).map((o) => ({ id: o.id, fp: footprintOf(o) as Flat[] })).filter((o) => o.fp.length > 0);
    const near = others.reduce((m, o) => { const g = gapBetween(heldPoly, o.fp); return g < m.g ? { g, id: o.id } : m; }, { g: Infinity, id: "" });
    const held = `held at (${mm(at[0])}, ${mm(at[2])}) mm with its underside ${mm(at[1] - TALL / 2 - FELT)} mm over the felt; one tick after the let-go its underside ${mm(t.p[1] - TALL / 2 - FELT)} mm over the felt and the die's top ${mm(die.p[1] + dieTall / 2 - FELT)} mm; as held from the die's outline ${mm(gapBetween(heldPoly, footprintOf(die) as Flat[]))} mm, one tick after the let-go ${mm(gapBetween(footprintOf(t) as Flat[], footprintOf(die) as Flat[]))} mm; the nearest other thing, as held, ${near.id} ${mm(near.g)} mm off`;
    expect(gapBetween(heldPoly, footprintOf(die) as Flat[]), "the held stack's outline from the die's, metres").toBe(0);
    expect(near.g, `the held stack from the nearest other thing (${near.id}), metres`).toBeGreaterThanOrEqual(0.01);
    let ticks = 0, inDie = 0;
    // The first tick after the let-go is counted from where the hand held it.
    let most = Math.hypot(t.p[0] - at[0], t.p[1] - at[1], t.p[2] - at[2]);
    let was: Vec3 = [t.p[0], t.p[1], t.p[2]];
    for (; ticks < 600 && !(t.asleep && die.asleep && t.heldBy === null && t.data.path !== true); ticks++) {
      n.step();
      if (shares()) inDie++;
      most = Math.max(most, Math.hypot(t.p[0] - was[0], t.p[1] - was[1], t.p[2] - was[2]));
      was = [t.p[0], t.p[1], t.p[2]];
    }
    n.step(60);
    const gap = gapBetween(footprintOf(t) as Flat[], footprintOf(die) as Flat[]);
    const nearNow = others.reduce((m, o) => { const g = gapBetween(footprintOf(t) as Flat[], o.fp); return g < m.g ? { g, id: o.id } : m; }, { g: Infinity, id: "" });
    console.log(`MEASURED the same stack from the let-go to its rest: its greatest step in one tick ${(most * 1000).toFixed(2)} mm; it lies ${(Math.hypot(t.p[0] - at[0], t.p[2] - at[2]) * 1000).toFixed(1)} mm from where it was held, turned ${((yawOf(t.q) * 180) / Math.PI).toFixed(1)} degrees, ${mm(nearNow.g)} mm from the nearest other thing (${nearNow.id})`);
    expect(most, "its greatest step in one tick from the let-go to its rest, metres").toBeLessThanOrEqual(0.06);
    console.log(`MEASURED ${t.id} (the player's, spot ${String(t.data.spot)}) ${held}; let go with no speed; asleep after ${ticks} ticks, on ${inDie} of them sharing the die's outline and height; read 60 ticks later: it lies at (${mm(t.p[0])}, ${mm(t.p[2])}) mm, ${t.where}, underside ${((t.p[1] - TALL / 2 - FELT) * 1000).toFixed(2)} mm over the felt; ${die.id} at (${mm(die.p[0])}, ${mm(die.p[2])}) mm, underside ${((die.p[1] - dieTall / 2 - FELT) * 1000).toFixed(2)} mm; their outlines ${mm(gap)} mm apart; sharing outline and height: ${String(shares())}`);
    expect(t.asleep && die.asleep, "the stack and the die are at rest").toBe(true);
    expect(shares(), "at rest the stack shares the die's outline at a height both have").toBe(false);
  });

  it("the same stack let go at rest over a free place (the put-down's own answer near the same die, with 5 mm of room more): it is on no way, and lies where it was held", () => {
    const n = setUp();
    const mm = (m: number) => (m * 1000).toFixed(1);
    const t = (n.things.list as Thing[]).filter((o) => o && o.kind === "stack" && o.owner === "You" && o.where === "table" && o.data.spot !== "pot").sort((a, b) => b.p[1] - a.p[1])[0]!;
    const dieTall = kindOf("die").size[1];
    const die = (n.things.list as Thing[]).filter((o) => o && o.kind === "die" && o.where === "table" && o.heldBy === null).sort((a, b) => (a.id < b.id ? -1 : 1))[0]!;
    expect(die, "a die on the table").toBeTruthy();
    const free = freePlaceNear(n.things, t.id, [die.p[0], die.p[2]], 0.005);
    expect(free, "a free place for the stack near the die, with 5 mm of room more").not.toBeNull();
    if (!free) return;
    const at: Vec3 = [free[0], FELT + dieTall + 0.01 + TALL / 2, free[1]];
    n.carryAndLetGo(t, at);
    const onAWay = t.data.path === true;
    let ticks = 0;
    for (; ticks < 600 && !(t.asleep && t.heldBy === null && t.data.path !== true); ticks++) n.step();
    n.step(60);
    const off = Math.hypot(t.p[0] - at[0], t.p[2] - at[2]);
    console.log(`MEASURED ${t.id} held at (${mm(at[0])}, ${mm(at[2])}) mm, a free place with 5 mm of room more, ${(Math.hypot(at[0] - die.p[0], at[2] - die.p[2]) * 1000).toFixed(1)} mm from ${die.id}'s middle, let go with no speed: on a way one tick after the let-go: ${String(onAWay)}; asleep after ${ticks} ticks, ${(off * 1000).toFixed(3)} mm from where it was held, underside ${((t.p[1] - TALL / 2 - FELT) * 1000).toFixed(2)} mm over the felt`);
    expect(onAWay, "one tick after the let-go it is on a way").toBe(false);
    expect(t.asleep, "the stack is at rest").toBe(true);
    expect(off, "it lies this far from where it was held, metres").toBeLessThan(0.001);
  });
});
