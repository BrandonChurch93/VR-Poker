// THE LIGHTER'S FLAME SOUNDS (stepLighter of src/sound/things.ts; the sound builder, Dec 15, 2026).
//
// The shop says when the lighter's flame is up in one row of its own, world.shop.lighterLit, and gives it no
// sound. The sound system strikes the wheel on the tick the row turns true (lighter.strike) and runs the flame's
// loop while it is true (lighter.flame), both from the lighter itself; the loop ends on the tick the row turns
// false. Asserted by ticks. MEASURED in Node; how it sounds, and a headset: UNKNOWN.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type Inputs, type InputSource, type SoundEvent, type Thing, type World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { litLighterOf } from "../src/shop/uses";
import { SOUND } from "../src/sound/book";
import { PLAYED_AHEAD, PLAYED_BY_A_LOOSE_THING, loadRank } from "../src/sound/loader";
import { isSounding, rankedOf } from "../src/sound/log";
import { LIGHTER_FLAME_KEY, litLighter, stepLighter } from "../src/sound/things";

const clock = clockNumbers();
const fresh = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  return { world, ctx };
};
const lighterAt = (id: string, p: [number, number, number], more: Partial<Thing> = {}): Thing => ({ id, kind: "lighter", p, q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], heldBy: null, where: "table", asleep: true, data: {}, ...more }) as unknown as Thing;
const told = (rows: readonly SoundEvent[]) => rows.map((e) => `${e.tick} ${e.action} ${e.id} key ${e.key} loop ${e.loop} ${e.source}`);

describe("the lighter's flame sounds (stepLighter, src/sound/things.ts)", () => {
  it("names two sounds of the list with kept takes, the flame a loop; both left the plan, three of the lighter's stay in it, and neither goes ahead", () => {
    expect(SOUND.get("lighter.strike")?.loop).toBe(false);
    expect(SOUND.get("lighter.flame")?.loop).toBe(true);
    expect([rankedOf("lighter.strike").length, rankedOf("lighter.flame").length]).toEqual([3, 1]);
    expect(LIGHTER_FLAME_KEY).toBe("lighter.flame");
    const planned = (JSON.parse(readFileSync("src/sound/plan.json", "utf8")) as { entries: { id: string }[] }).entries.map((e) => e.id);
    expect(planned.filter((id) => id.startsWith("lighter.")).sort()).toEqual(["lighter.close", "lighter.miss", "lighter.open"]);
    for (const id of ["lighter.strike", "lighter.flame"]) {
      expect(PLAYED_BY_A_LOOSE_THING, id).toContain(id);
      expect(PLAYED_AHEAD, id).not.toContain(id);
      expect(loadRank(id, "sound").ahead, id).toBeUndefined();
    }
    // The shop gives the flame no sound of its own: no hook of src/shop names a row of the lighter's.
    for (const file of ["src/shop/items.ts", "src/shop/engine.ts", "src/shop/hears.ts"]) expect(readFileSync(file, "utf8"), file).not.toMatch(/["'`]lighter\.(open|strike|miss|flame|close)["'`]/);
  });

  it("which lighter: the one the shop shows the flame on (the one a hand holds, else the first in the room; none while the flame is down or the lighter is away)", () => {
    const { world } = fresh();
    const a = lighterAt("lighter", [0.3, 0.8, 0.4]);
    const b = lighterAt("bought.lighter.1", [-0.2, 0.8, 0.5]);
    world.things.list = [lighterAt("gone", [0, 0, 0], { where: "away" } as Partial<Thing>), a, b];
    expect(litLighter(world)).toBeNull();
    expect(litLighterOf(world)).toBeNull();
    world.shop.lighterLit = true;
    expect(litLighter(world)?.id).toBe("lighter");
    expect(litLighterOf(world)?.id).toBe("lighter");
    b.heldBy = "right";
    expect(litLighter(world)?.id).toBe("bought.lighter.1");
    expect(litLighterOf(world)?.id).toBe("bought.lighter.1");
    world.things.list = [lighterAt("gone", [0, 0, 0], { where: "away" } as Partial<Thing>)];
    expect(litLighter(world)).toBeNull();
    expect(litLighterOf(world)).toBeNull();
  });

  it("the reading alone: nothing while the flame is down; on the tick it comes up, the loop starts and the wheel is struck once, both from the lighter; nothing more while it burns; on the tick it goes down the loop is stopped; lit again, struck again", () => {
    const { world, ctx } = fresh();
    const lighter = lighterAt("lighter", [0.3, 0.8, 0.4], { heldBy: "left" } as Partial<Thing>);
    world.things.list = [lighter];
    const lit = (tick: number) => (tick >= 10 && tick < 50) || tick >= 70;
    for (let tick = 0; tick < 90; tick++) {
      world.tick = tick;
      world.shop.lighterLit = lit(tick);
      lighter.p = [0.3 + tick * 0.001, 0.8, 0.4];
      stepLighter(world, ctx);
      expect(isSounding(world, LIGHTER_FLAME_KEY), `tick ${tick}`).toBe(lit(tick));
    }
    expect(told(world.sound.events)).toEqual([
      "10 play lighter.flame key lighter.flame loop true thing:lighter",
      "10 play lighter.strike key null loop false thing:lighter",
      "50 stop lighter.flame key lighter.flame loop false null",
      "70 play lighter.flame key lighter.flame loop true thing:lighter",
      "70 play lighter.strike key null loop false thing:lighter",
    ]);
    // Written at the lighter's own place on that tick; the named source lets the mix follow it after.
    expect(world.sound.events[0].at).toEqual([0.31, 0.8, 0.4]);
    expect(world.sound.events[1].at).toEqual([0.31, 0.8, 0.4]);
    // With no lighter in the room the flame is at the player's place, and is still struck once.
    const bare = fresh();
    bare.world.shop.lighterLit = true;
    for (let tick = 0; tick < 5; tick++) {
      bare.world.tick = tick;
      stepLighter(bare.world, bare.ctx);
    }
    expect(told(bare.world.sound.events)).toEqual(["0 play lighter.flame key lighter.flame loop true seat:You", "0 play lighter.strike key null loop false seat:You"]);
  });

  it("in the whole game, by the hands' own scripted source (night.later, seed 1987): the left hand takes the room's lighter and works it; on the tick the shop's row turns true the flame's loop starts and the wheel is struck, at the lighter in the hand, and never again while it burns", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world;
    const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
    let n = 0;
    let workFrom = -1;
    const WORK = 60;
    const source = {
      name: "scripted",
      gripBlend: 1,
      at(tick: number, w: Readonly<World>): Inputs {
        const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
        // The index finger open, closed, open, closed where the hand holds the lighter (the shop's own way of working a thing).
        if (workFrom >= 0 && n >= workFrom && n < workFrom + WORK) inputs.hands.left.pinch = Math.floor(((n - workFrom) / WORK) * 9) % 2 === 1 ? 1 : 0;
        n++;
        return inputs;
      },
    } as unknown as InputSource;
    night.setSource(source);
    night.engine.step(120);
    hands.add([{ do: "take", hand: "left", thing: "lighter" }]);
    night.engine.step(150);
    expect(world.hands.left.holds).toBe("lighter");
    expect(world.shop.lighterLit).toBe(false);
    expect(world.sound.events.filter((e) => e.id.startsWith("lighter."))).toEqual([]);
    workFrom = n;
    let litAt = -1;
    for (let i = 0; i < 200; i++) {
      night.engine.step(1);
      if (litAt < 0 && world.shop.lighterLit) litAt = world.tick - 1;
    }
    expect(litAt).toBeGreaterThan(0);
    const rows = world.sound.events.filter((e) => e.id.startsWith("lighter."));
    expect(told(rows)).toEqual([`${rows[0].tick} play lighter.flame key lighter.flame loop true thing:lighter`, `${rows[0].tick} play lighter.strike key null loop false thing:lighter`]);
    // On the very tick the shop's row turned true: the sound steps after the shop in a tick (SYSTEM_ORDER of src/core/world.ts).
    expect(rows[0].tick).toBe(litAt);
    const at = rows[0].at as number[];
    const wrist = world.hands.left.wrist.p;
    expect(Math.hypot(at[0] - wrist[0], at[1] - wrist[1], at[2] - wrist[2])).toBeLessThan(0.3);
    expect(isSounding(world, LIGHTER_FLAME_KEY)).toBe(true);
    console.log(`MEASURED, night.later seed 1987: the shop's row true on tick ${litAt}; lighter.flame and lighter.strike on tick ${rows[0].tick}, gains ${rows.map((e) => e.gain.toFixed(3)).join(" and ")}, at (${at.map((v) => v.toFixed(2)).join(", ")}), ${Math.hypot(at[0] - wrist[0], at[1] - wrist[1], at[2] - wrist[2]).toFixed(3)} m from the left wrist`);
  }, 120000);
});
