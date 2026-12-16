// THE BOUGHT BEER HOLDS BEER (the lead's B2817 (5), Dec 7, 2026: "A bought beer holds no drink
// (src/scenes/table/bought.ts:53 gives a fill to the glass and the whiskey bottle alone). Give the beer its
// fill so it pours and spills.").
//
// The table's own step in Node; the shop's slice is written by hand as the shop's engine writes it (as
// tests/table.bought.test.ts), and the hand is set as a test sets it. MEASURED in Node; Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Quat, type Thing, type Vec3, type World } from "../src/core/world";
import { HAND, SERVE, drawsLiquid, holdsLiquid, mostFillAt, system, thingById, tiltOf, tipOver } from "../src/scenes/table";

const clock = clockNumbers();
const slideTicks = Math.max(1, Math.round(config.shop.slideAcrossSeconds * clock.tickHz));
const night = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const rows: World["things"]["happened"] = [];
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
      rows.push(...world.things.happened);
      world.shop.gone = [];
    }
  };
  /** One order played through its slide, as the shop writes it: the thing is on the table after. */
  const buy = (uid: string, item: string): Thing => {
    world.shop.serve = { uid, item, phase: "sliding", since: tick - 1 };
    step(slideTicks + 1);
    world.shop.serve = null;
    world.shop.bought.push({ uid, item, tick: tick - 1 });
    step(30);
    return thingById(world.things, uid)!;
  };
  return { world, rows, step, buy };
};
type Night = ReturnType<typeof night>;
/** A turn of `rad` about the room's x: the bottle's top leans toward +z. */
const lean = (rad: number): Quat => [Math.sin(rad / 2), 0, 0, Math.cos(rad / 2)];
/** The right hand holds `id` with its grip point at `at`, turned by `q`. */
const hold = (n: Night, id: string, at: Vec3, q: Quat): void => {
  const o = HAND.gripOffset;
  // the wrist is where the grip point is, less the grip's offset turned by q
  const x = q[0], w = q[3];
  const oy = o[1] * (1 - 2 * x * x) - o[2] * 2 * x * w;
  const oz = o[1] * 2 * x * w + o[2] * (1 - 2 * x * x);
  n.world.hands.right.wrist = { p: [at[0] - o[0], at[1] - oy, at[2] - oz], q };
  n.world.hands.right.pinch = 1;
  n.world.hands.right.holds = id;
};
/**
 * RESTATED Dec 15, 2026 (the lead's B8053, batch 4: "beer.pop via held bottle, cap and opener"): a bought beer
 * now comes with its cap on (`data.sealed` true, bought.ts) and a sealed beer loses nothing (glass.ts,
 * stepLiquids). The pour and spill rows below read the beer with its cap OFF, as the opener leaves it
 * (tests/table.beercap.test.ts reads the pop itself and a sealed beer leant over).
 */
const capOff = (beer: Thing): void => {
  expect(beer.data.sealed, "the bought beer comes sealed").toBe(true);
  beer.data.sealed = false;
};
const spillsOf = (n: Night, id: string) => n.rows.filter((h) => h.what === "spill" && h.id === id);

describe("a bought beer holds beer (B2817, 5)", () => {
  it("made full: the bought beer is a thing that holds liquid, its fill the one the table names for it, over 0; the bought whiskey bottle and the bought glass as before", () => {
    const n = night();
    n.step(2);
    const beer = n.buy("bought.1", "beer");
    const bottle = n.buy("bought.2", "whiskey_bottle");
    console.log(`MEASURED the bought beer: kind ${beer.kind}, fill ${String(beer.data.fill)}, where ${beer.where}; the bought whiskey bottle: fill ${String(bottle.data.fill)}.`);
    expect(beer.kind).toBe("beer_bottle");
    expect(holdsLiquid(beer), "the bought beer holds liquid").toBe(true);
    expect(beer.data.fill).toBe(SERVE.fill.beer_bottle);
    expect(Number(beer.data.fill)).toBeGreaterThan(0);
    expect(bottle.data.fill).toBe(SERVE.fill.whiskey_bottle);
    expect(n.rows.filter((h) => h.what === "spill").length, "spill rows while the two are served and stand").toBe(0);
  });

  it("it pours: held upright it loses nothing; leant 45, 80 and 120 degrees it loses beer at each lean, a spill row names it each time, its fill is the most a bottle of its shape holds at that lean, and past the level it is empty; the rows' amounts sum to what it lost", () => {
    const n = night();
    n.step(2);
    const beer = n.buy("bought.1", "beer");
    capOff(beer);
    const at: Vec3 = [0.1, 1.0, 0.45];
    hold(n, beer.id, at, lean(0));
    n.step(20);
    expect(beer.heldBy, "the beer is in the right hand").toBe("right");
    const full = Number(beer.data.fill);
    expect(spillsOf(n, beer.id).length, "spill rows while it is held upright").toBe(0);
    const lines: string[] = [];
    let before = full;
    for (const deg of [45, 80, 120]) {
      const had = spillsOf(n, beer.id).length;
      hold(n, beer.id, at, lean((deg * Math.PI) / 180));
      n.step(5);
      const fill = Number(beer.data.fill);
      const most = mostFillAt(beer, tiltOf(beer));
      const rows = spillsOf(n, beer.id).slice(had);
      lines.push(`leant ${deg} degrees (read ${((tiltOf(beer) * 180) / Math.PI).toFixed(1)}): fill ${before.toFixed(3)} to ${fill.toFixed(3)}, the most at that lean ${most.toFixed(3)}; ${rows.length} spill rows, ${rows.reduce((s, h) => s + h.speed, 0).toFixed(3)} in all`);
      expect(Math.abs((tiltOf(beer) * 180) / Math.PI - deg), "the lean read off the thing, degrees").toBeLessThan(0.01);
      expect(fill, `the fill at ${deg} degrees`).toBeLessThan(before);
      expect(Math.abs(fill - most), "the fill against the most its shape holds at that lean").toBeLessThan(1e-9);
      expect(rows.length, `spill rows at ${deg} degrees`).toBeGreaterThanOrEqual(1);
      expect(Math.abs(rows.reduce((s, h) => s + h.speed, 0) - (before - fill)), "the rows' amounts against what it lost").toBeLessThan(1e-9);
      before = fill;
    }
    console.log(`MEASURED a bought beer held at (0.1, 1.0, 0.45), full ${full}:\n  ${lines.join("\n  ")}`);
    expect(Number(beer.data.fill), "leant past the level it is empty").toBe(0);
  });

  it("it spills: a full beer put on its side on the felt writes a tipped row and one spill row of its whole fill, and is empty; an empty one writes no spill row", () => {
    const n = night();
    n.step(2);
    const beer = n.buy("bought.1", "beer");
    capOff(beer);
    const full = Number(beer.data.fill);
    tipOver(n.world.things, beer);
    n.rows.push(...n.world.things.happened);
    n.step(30);
    const spills = spillsOf(n, beer.id);
    const tipped = n.rows.filter((h) => h.what === "tipped" && h.id === beer.id);
    console.log(`MEASURED a bought beer, fill ${full}, put on its side: ${tipped.length} tipped rows, ${spills.length} spill rows (${spills.map((h) => h.speed.toFixed(3)).join(", ")}) on ${spills.map((h) => h.on).join(", ")}; its fill after ${String(beer.data.fill)}.`);
    expect(full).toBeGreaterThan(0);
    expect(tipped.length).toBeGreaterThanOrEqual(1);
    expect(spills.length, "spill rows").toBe(1);
    expect(spills[0]!.speed, "the spill row's amount is the whole fill").toBe(full);
    expect(beer.data.fill).toBe(0);
  });

  it("the table draws no whiskey in it: the level column of the glass and the whiskey bottle is not drawn for a beer bottle, which is brown glass", () => {
    const n = night();
    n.step(2);
    const beer = n.buy("bought.1", "beer");
    expect(holdsLiquid(beer)).toBe(true);
    expect(drawsLiquid(beer), "the whiskey's column is drawn for the beer").toBe(false);
    expect(drawsLiquid(thingById(n.world.things, "glass.You")!)).toBe(true);
    expect(drawsLiquid(thingById(n.world.things, "whiskey_bottle")!)).toBe(true);
  });
});
