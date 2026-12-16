// VINCE'S OWN BOWL, PUSHED ACROSS THE FELT OR HELD OUT (script E4.08; the lead's B8226 and B8246, Dec 15, 2026; the
// table's src/scenes/table/vincebowl.ts; the sound's line { cue "shop.slide" } of ACTIVITY_SOUNDS, src/sound/things.ts).
//
// WHAT IS ASKED:
//   1. The table's own step and the sound's own step, tick by tick. With a clear place at the player's left the table
//      says its row once, on the tick the bowl comes down, and the sound writes ONE play of shop.slide on that tick, at
//      the row's own place; its six files are on disk and not empty. The room is made as the table's own test makes it
//      (the keys and Vince's piles sent away: this test's doing, the night's first layout leaves none), and the talk's
//      entry of E4.08 is written as the talk writes it (the talk's unit is not stepped here).
//   2. With no clear place he holds it out and takes it back: no row, and NO shop.slide. The sound is not played from
//      the line E4.08 itself.
//   3. A whole night of the page's own systems (night.first, seed 9, the list read, the made-up player playing on, to
//      past the line): Vince says E4.08 by the talk's own trigger, and the plays of shop.slide at the bowl are as many
//      as the bowl's slides (the way's `slid`): one or none, whichever the night makes. Printed, not pinned.
//
// WHAT THIS DOES NOT SHOW: the page, a speaker, how it sounds. The bowl taken out of his hand has no sound of its
// own (no row of the table, no file): reported as a gap, not filled. MEASURED in Node; Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { existsSync, statSync } from "node:fs";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type SpokenLine, type World } from "../src/core/world";
import { system as tableSystem } from "../src/scenes/table";
import { VINCE_BOWL, vinceBowlWay } from "../src/scenes/table/vincebowl";
import { createSoundSystem } from "../src/sound/system";
import { ACTIVITY_SOUNDS } from "../src/sound/things";
import { readTheList } from "../src/sound/testing/listread";

const clock = clockNumbers();
const tableAndSound = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  const sound = createSoundSystem({ gameSounds: false });
  tableSystem.init(world, ctx);
  sound.init?.(world, ctx);
  const n = {
    world,
    tick: 0,
    rowTicks: [] as number[],
    step: (ticks = 1) => {
      for (let i = 0; i < ticks; i++, n.tick++) {
        world.tick = n.tick;
        const inputs = stillInputs(n.tick, config);
        tableSystem.step(world, inputs, n.tick, ctx);
        if (world.things.happened.some((r) => (r as { cue?: string }).cue === "shop.slide")) n.rowTicks.push(n.tick);
        sound.step(world, inputs, n.tick, ctx);
      }
    },
  };
  return n;
};
const line = (startTick: number): SpokenLine => ({ lineId: "E4.08", speaker: "Vince", what: "line", startTick, endTick: startTick + 240, cutTick: null, momentId: "E4.m02" });
const slides = (world: World) => world.sound.events.filter((e) => e.id === "shop.slide" && e.action === "play");

describe("Vince's own bowl", () => {
  it("the sound's table has one line for the cue, with no once-rule", () => {
    expect(ACTIVITY_SOUNDS.filter((l) => l.cue === "shop.slide")).toEqual([{ cue: "shop.slide", id: "shop.slide" }]);
  });

  it("pushed to a clear place: one play of shop.slide, on the tick it comes down, at the row's place; the files are real", () => {
    const n = tableAndSound();
    n.step(40);
    for (const t of n.world.things.list) if (t.kind === "keys" || ((t.kind === "stack" || t.kind === "roll") && t.owner === "Vince")) t.where = "away";
    n.world.talk.speaking = [line(40)];
    n.step(260);
    const way = vinceBowlWay(n.world)!;
    expect({ held: way.held, slid: way.slid }).toEqual({ held: false, slid: true });
    expect(n.rowTicks).toEqual([way.downTick]);
    const plays = slides(n.world);
    console.log(`MEASURED table and sound stepped alone: E4.08 written on tick 40, the bowl made on ${way.madeTick}, down on ${way.downTick}, at rest on ${way.restTick}; shop.slide play on ${plays.map((e) => e.tick).join(", ")}`);
    expect(plays.map((e) => e.tick)).toEqual([way.downTick]);
    expect(plays[0]!.kind).toBe("sound");
    expect(plays[0]!.at).toEqual([way.down[0], way.down[1], way.down[2]]);
    expect(way.downTick, "not on the line's own tick").toBeGreaterThan(41);
    for (const k of [1, 2, 3]) {
      for (const f of [`public/audio/mp3/sfx/shop.slide.${k}.mp3`, `public/audio/opus/sfx/shop.slide.${k}.ogg`]) {
        expect(existsSync(f), f).toBe(true);
        expect(statSync(f).size, f).toBeGreaterThan(1000);
      }
    }
  });

  it("held out with no clear place and taken back: no row and no shop.slide", () => {
    const n = tableAndSound();
    n.step(40);
    n.world.talk.speaking = [line(40)];
    n.step(1400);
    const way = vinceBowlWay(n.world)!;
    expect({ held: way.held, slid: way.slid, back: way.back, given: way.given }).toEqual({ held: true, slid: false, back: true, given: false });
    expect(n.tick, "stepped past the way's end").toBeGreaterThan(way.restTick + (way.downTick - way.madeTick));
    expect(n.rowTicks).toEqual([]);
    expect(slides(n.world)).toEqual([]);
  });

  it("a whole night: Vince says E4.08 by the talk's own trigger; shop.slide at the bowl as often as the bowl slid", async () => {
    const list = await readTheList();
    expect(list.timed, "the shipped list was read").toBe("the list read");
    const night = startNight({ preset: "night.first" as never, seed: 9, mode: "capture", autoplay: true });
    const world = night.engine.world as World;
    const said = () => world.sound.events.find((e) => e.id === "E4.08" && e.action === "play");
    for (let n = 0; n < 400000 && !world.game.over && !said(); n += 200) night.engine.step(200);
    const e = said();
    expect(e, "E4.08 was said in this night").toBeDefined();
    expect(e!.source).toBe("Vince.mouth");
    night.engine.step(2000);
    const way = vinceBowlWay(world)!;
    expect(way, "the table made the bowl's way").toBeTruthy();
    expect(world.tick, "stepped past the way's end").toBeGreaterThan(way.restTick + (way.downTick - way.madeTick));
    const bowl = world.things.list.find((t) => t.id === VINCE_BOWL.id);
    // The shop's own slide of a bought thing is another event (source "Sal"): only plays after the bowl was made, at no man.
    const plays = slides(world).filter((p) => p.tick >= way.madeTick && p.source !== "Sal");
    console.log(`MEASURED night.first seed 9, the list read: E4.08 play on tick ${e!.tick}; the bowl made on ${way.madeTick}, held out ${way.held}, slid ${way.slid}, taken back ${way.back}, given ${way.given}, now ${bowl?.where}; shop.slide plays at the bowl: ${plays.map((p) => p.tick).join(", ") || "none"}`);
    expect(plays.length).toBe(way.slid ? 1 : 0);
    if (way.slid) expect(plays[0]!.tick).toBe(way.downTick);
  }, 600000);
});
