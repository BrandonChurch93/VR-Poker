// THE LIGHTER STRUCK (stepLighter of src/sound/things.ts; the sound builder, Dec 15, 2026).
//
// The shop says when the lighter's flame is up in one row of its own, world.shop.lighterLit, and gives it no
// sound. The sound system strikes the wheel on the tick the row turns true (lighter.strike), at the lighter
// itself, and not again until the flame has been down.
// THE FLAME AND THE LID SHUT (later that day): until the shop shut the lighter the flame's loop was not played
// (a loop needs its stop row, tests/livesound.looprows.test.ts, and nothing put the flame out). The shop's row
// now turns false when the hand that held the lighter lit lets go of it (the shop builder's ce8a77b9;
// tests/shop.lightershut.test.ts). So lighter.flame loops while the flame is up and a hand holds that lighter,
// and lighter.close sounds on the tick the row turns false, unless the extinguisher put the flame out.
// Asserted by ticks. MEASURED in Node; how it sounds, and a headset: UNKNOWN.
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
import { rankedOf } from "../src/sound/log";
import { FLAME_FADE_SECONDS, FLAME_KEY, litLighter, stepLighter } from "../src/sound/things";

const clock = clockNumbers();
const fresh = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  return { world, ctx };
};
const lighterAt = (id: string, p: [number, number, number], more: Partial<Thing> = {}): Thing => ({ id, kind: "lighter", p, q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], heldBy: null, where: "table", asleep: true, data: {}, ...more }) as unknown as Thing;
const told = (rows: readonly SoundEvent[]) => rows.map((e) => `${e.tick} ${e.action} ${e.id} key ${e.key} loop ${e.loop} ${e.source}`);

describe("the lighter struck (stepLighter, src/sound/things.ts)", () => {
  it("names sounds of the list with their kept takes; the wheel, the flame, the lid shut and the lid opening left the plan, the miss stays in it, and none goes ahead", () => {
    expect(SOUND.get("lighter.strike")?.loop).toBe(false);
    expect(SOUND.get("lighter.flame")?.loop).toBe(true);
    expect(rankedOf("lighter.strike").length).toBe(3);
    const planned = (JSON.parse(readFileSync("src/sound/plan.json", "utf8")) as { entries: { id: string }[] }).entries.map((e) => e.id);
    // Four of the lighter's stayed in the plan until the shop shut the lighter (Dec 15, 2026); two until the shop said
    // the lid opened (`lighter.open`, src/shop/engine.ts; tests/sound.cigarsays.test.ts); the miss alone until the
    // shop said a flick in the extinguisher's blast (Dec 16, 2026; tests/sound.lightermiss.test.ts). None since.
    expect(planned.filter((id) => id.startsWith("lighter.")).sort()).toEqual([]);
    expect(rankedOf("lighter.flame").length).toBe(1);
    expect(rankedOf("lighter.close").length).toBe(3);
    expect(SOUND.get("lighter.close")?.loop).toBe(false);
    for (const id of ["lighter.strike", "lighter.flame", "lighter.close"]) {
      expect(PLAYED_BY_A_LOOSE_THING, id).toContain(id);
      expect(PLAYED_AHEAD, id).not.toContain(id);
      expect(loadRank(id, "sound").ahead, id).toBeUndefined();
    }
    // One line of the sound's own names the flame's loop, and it carries the loop's key.
    expect(readFileSync("src/sound/things.ts", "utf8").match(/id: "lighter\.flame"/g)?.length).toBe(1);
    expect(readFileSync("src/sound/things.ts", "utf8")).toMatch(/id: "lighter\.flame", key: FLAME_KEY/);
    expect(FLAME_KEY).toBe("lighter.flame");
    // The shop gives the flame no sound of its own: no hook of src/shop names the wheel, the flame or the lid shut.
    // The lid opening and the miss it does say, as actions for the sound to hear (the lead's B8127 and his line of
    // Dec 16, 2026; engine.ts, one call that says the one or the other).
    for (const file of ["src/shop/items.ts", "src/shop/engine.ts", "src/shop/hears.ts"]) expect(readFileSync(file, "utf8"), file).not.toMatch(/["'`]lighter\.(strike|flame|close)["'`]/);
    // (one call with a choice of the two, or two calls: each cue is named once, in a call of `activity(`.)
    const engineSays = readFileSync("src/shop/engine.ts", "utf8").split("\n").filter((l) => /"lighter\.(open|miss)"/.test(l));
    for (const l of engineSays) expect(l, l).toMatch(/activity\(/);
    for (const cue of ["lighter.open", "lighter.miss"]) expect(engineSays.join("\n").split(`"${cue}"`).length - 1, cue).toBe(1);
    for (const file of ["src/shop/items.ts", "src/shop/hears.ts"]) expect(readFileSync(file, "utf8"), file).not.toMatch(/["'`]lighter\.(open|miss)["'`]/);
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

  it("the reading alone, a lighter in a hand: nothing while the flame is down; on the tick it comes up the wheel is struck once and the flame's loop starts, both at the lighter; nothing more while it burns; on the tick it goes down a stop row under the loop's key and the lid's shut; lit again, struck again", () => {
    const { world, ctx } = fresh();
    const lighter = lighterAt("lighter", [0.3, 0.8, 0.4], { heldBy: "left" } as Partial<Thing>);
    world.things.list = [lighter];
    const lit = (tick: number) => (tick >= 10 && tick < 50) || tick >= 70;
    for (let tick = 0; tick < 90; tick++) {
      world.tick = tick;
      world.shop.lighterLit = lit(tick);
      lighter.p = [0.3 + tick * 0.001, 0.8, 0.4];
      const row = stepLighter(world, ctx);
      expect(row !== null, `tick ${tick}`).toBe(tick === 10 || tick === 70);
    }
    expect(told(world.sound.events)).toEqual([
      "10 play lighter.strike key null loop false thing:lighter",
      "10 play lighter.flame key lighter.flame loop true thing:lighter",
      "50 stop lighter.flame key lighter.flame loop false null",
      "50 play lighter.close key null loop false thing:lighter",
      "70 play lighter.strike key null loop false thing:lighter",
      "70 play lighter.flame key lighter.flame loop true thing:lighter",
    ]);
    // Written at the lighter's own place on that tick; the named source lets the mix follow it after.
    expect(world.sound.events[0].at).toEqual([0.31, 0.8, 0.4]);
    expect(world.sound.events[1].at).toEqual([0.31, 0.8, 0.4]);
    expect(world.sound.events[3].at).toEqual([0.35, 0.8, 0.4]);
    // The loop: its file's own level less the level's spread (never over 1), and the stop's fade both ways.
    const fade = Math.max(1, Math.round(FLAME_FADE_SECONDS * clock.tickHz));
    expect(world.sound.events[1].gain).toBeGreaterThan(Math.pow(10, -1.5 / 20) - 1e-6);
    expect(world.sound.events[1].gain).toBeLessThanOrEqual(1);
    expect(world.sound.events[1].fadeTicks).toBe(fade);
    expect(world.sound.events[2].fadeTicks).toBe(fade);
    // With no lighter in the room the wheel is struck at the player's place, once, and no loop is written:
    // no hand holds a lighter. When that flame goes down the lid shuts at the same place.
    const bare = fresh();
    for (let tick = 0; tick < 8; tick++) {
      bare.world.tick = tick;
      bare.world.shop.lighterLit = tick < 5;
      stepLighter(bare.world, bare.ctx);
    }
    expect(told(bare.world.sound.events)).toEqual(["0 play lighter.strike key null loop false seat:You", "5 play lighter.close key null loop false seat:You"]);
  });

  it("the flame's loop is the held lighter's: a flame up with the lighter on the table has no loop; taken into a hand the loop starts; let go, a stop row on that tick while the shop's row is still true, and the lid's shut on the tick the row turns false; one loop however long it burns", () => {
    const { world, ctx } = fresh();
    const lighter = lighterAt("lighter", [0.3, 0.8, 0.4]);
    world.things.list = [lighter];
    for (let tick = 0; tick < 200; tick++) {
      world.tick = tick;
      world.shop.lighterLit = tick >= 10 && tick < 121; // the shop shuts it one tick after the hand lets go
      lighter.heldBy = tick >= 40 && tick < 80 ? "left" : tick >= 80 && tick < 120 ? "right" : null; // passed from hand to hand
      stepLighter(world, ctx);
    }
    expect(told(world.sound.events)).toEqual([
      "10 play lighter.strike key null loop false thing:lighter",
      "40 play lighter.flame key lighter.flame loop true thing:lighter",
      "120 stop lighter.flame key lighter.flame loop false null",
      "121 play lighter.close key null loop false thing:lighter",
    ]);
  });

  it("the extinguisher puts the flame out and shuts no lid: on the tick the row turns false with the blast held, a stop row and no lighter.close", () => {
    const { world, ctx } = fresh();
    const lighter = lighterAt("lighter", [0.3, 0.8, 0.4], { heldBy: "left" } as Partial<Thing>);
    world.things.list = [lighter];
    for (let tick = 0; tick < 60; tick++) {
      world.tick = tick;
      world.shop.lighterLit = tick >= 10 && tick < 30;
      world.shop.blast = tick >= 30 && tick < 45 ? { since: 30, until: null } : tick >= 45 ? { since: 30, until: 45 } : null;
      stepLighter(world, ctx);
    }
    expect(told(world.sound.events)).toEqual([
      "10 play lighter.strike key null loop false thing:lighter",
      "10 play lighter.flame key lighter.flame loop true thing:lighter",
      "30 stop lighter.flame key lighter.flame loop false null",
    ]);
    // A blast that has ended (its cloud still clearing) is no blast: a flame let go then shuts its lid.
    const b = fresh();
    b.world.things.list = [lighterAt("lighter", [0.3, 0.8, 0.4], { heldBy: "left" } as Partial<Thing>)];
    b.world.shop.blast = { since: 0, until: 5 };
    for (let tick = 10; tick < 30; tick++) {
      b.world.tick = tick;
      b.world.shop.lighterLit = tick < 20;
      stepLighter(b.world, b.ctx);
    }
    expect(told(b.world.sound.events).slice(2)).toEqual(["20 stop lighter.flame key lighter.flame loop false null", "20 play lighter.close key null loop false thing:lighter"]);
  });

  it("in the whole game, by the hands' own scripted source (night.later, seed 1987): the left hand takes the room's lighter and works it; on the tick the shop's row turns true the wheel is struck, at the lighter in the hand, and never again while it burns; the flame's loop starts with it; dropped, the loop is stopped by a stop row no later than the tick the shop's row turns false, and the lid shuts on that tick", () => {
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
    // The lid first since Dec 16, 2026: the shop says `lighter.open` for the lighter a hand holds, bought or the room's own.
    expect(told(rows)).toEqual([`${litAt} play lighter.open key null loop false null`, `${litAt} play lighter.strike key null loop false thing:lighter`, `${litAt} play lighter.flame key lighter.flame loop true thing:lighter`]);
    // On the very tick the shop's row turned true: the sound steps after the shop in a tick (SYSTEM_ORDER of src/core/world.ts).
    const struck = rows.find((e) => e.id === "lighter.strike")!;
    expect(struck.tick).toBe(litAt);
    const at = struck.at as number[];
    const wrist = world.hands.left.wrist.p;
    expect(Math.hypot(at[0] - wrist[0], at[1] - wrist[1], at[2] - wrist[2])).toBeLessThan(0.3);
    expect(world.shop.lighterLit).toBe(true);
    console.log(`MEASURED, night.later seed 1987: the shop's row true on tick ${litAt}; lighter.strike on tick ${struck.tick}, gain ${struck.gain.toFixed(3)}, piece ${struck.take}, at (${at.map((v) => v.toFixed(2)).join(", ")}), ${Math.hypot(at[0] - wrist[0], at[1] - wrist[1], at[2] - wrist[2]).toFixed(3)} m from the left wrist`);
    // DROPPED WITH THE FLAME UP: the shop shuts the lid (its row turns false), the loop has its stop row, the lid sounds.
    hands.add([{ do: "drop", hand: "left" }]);
    let letGoAt = -1;
    let outAt = -1;
    for (let i = 0; i < 300 && outAt < 0; i++) {
      const tick = world.tick; // the tick this step is
      night.engine.step(1);
      if (letGoAt < 0 && world.hands.left.holds !== "lighter") letGoAt = tick;
      if (world.shop.lighterLit !== true) outAt = tick;
    }
    expect(letGoAt).toBeGreaterThan(litAt);
    expect(outAt).toBeGreaterThanOrEqual(letGoAt);
    night.engine.step(120);
    const later = world.sound.events.filter((e) => e.id.startsWith("lighter.")).slice(rows.length);
    expect(later.map((e) => `${e.action} ${e.id} key ${e.key} ${e.source}`)).toEqual(["stop lighter.flame key lighter.flame null", "play lighter.close key null thing:lighter"]);
    expect(later[0].tick).toBeGreaterThanOrEqual(letGoAt);
    expect(later[0].tick).toBeLessThanOrEqual(outAt);
    expect(later[1].tick).toBe(outAt);
    expect(world.shop.lighterLit).toBe(false);
    console.log(`MEASURED, the same night: the hand let go on tick ${letGoAt}; the flame's stop row on tick ${later[0].tick}; the shop's row false and lighter.close on tick ${outAt}, gain ${later[1].gain.toFixed(3)}; the loop sounded ${later[0].tick - litAt} ticks (${((later[0].tick - litAt) / clock.tickHz).toFixed(2)} s on the clock), gain ${rows[1].gain.toFixed(3)}`);
  }, 120000);
});
