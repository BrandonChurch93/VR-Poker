// THE SHOP'S LOOPS CARRY loop AND A KEY WHILE THEY RUN, AND A STOP ROW AT THE END (the lead's B3517 (5), Dec 8, 2026,
// by the sound's owner's finding of 3:40 AM MT: "ext.blast and tape.hiss are loops written with a key and no loop").
// sound/sounds.json names both of kind `loop`. A row of the sound's log without loop plays its file once and ends
// (src/core/world.ts, SoundEvent.loop: "True: it loops until a stop with the same key"), so a blast held longer than
// its file, or a tape longer than the hiss, went on in silence.
//
// The rows read the sound's log itself (world.sound.events), in a night: the use is given to the shop's engine as
// its system gives it (useItem), and the log is read after the tick has run.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { ItemUseAction } from "../src/shop/items";

const RUN_TICKS = 60;
const ROWS: readonly (readonly [string, string, readonly ItemUseAction[], ItemUseAction])[] = [
  ["tape.hiss", "the boombox plays, and is stopped", [{ item: "boombox", kind: "play" }], { item: "boombox", kind: "stop" }],
  ["ext.blast", "the extinguisher's pin is pulled, it is squeezed, and let go", [{ item: "extinguisher", kind: "pull_pin" }, { item: "extinguisher", kind: "squeeze", men: [] }], { item: "extinguisher", kind: "release" }],
];

describe("the shop's loops in the sound's log (B3517 (5))", () => {
  it.each(ROWS)("%s (%s): one play row with loop and a key while it runs, a stop row under that key at the end, none left open", (id, _name, starts, end) => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world;
    night.engine.step(30);
    const shop = night.set.shop.engine();
    const logBefore = world.sound.events.length;
    const tickBefore = world.tick;
    const rowsNow = () => world.sound.events.slice(logBefore).filter((e) => e.id === id).map((e) => ({ action: e.action, tick: e.tick - tickBefore, loop: e.loop, key: e.key }));
    const tell = (rows: ReturnType<typeof rowsNow>) => rows.map((r) => `${id} ${r.action} on tick ${r.tick}, loop ${r.loop}, key ${r.key}`).join("; ") || `no ${id} row`;
    for (const use of starts) shop.useItem(use);
    night.engine.step(RUN_TICKS);
    const running = rowsNow();
    const toldRunning = `${RUN_TICKS} ticks after it began, in the sound's log: ${tell(running)}`;
    console.log(`MEASURED ${toldRunning}`);
    expect(running.map((r) => r.action), toldRunning).toEqual(["play"]);
    expect(running[0]!.loop, toldRunning).toBe(true);
    expect(typeof running[0]!.key, toldRunning).toBe("string");
    shop.useItem(end);
    night.engine.step(RUN_TICKS);
    const ended = rowsNow();
    const toldEnded = `${RUN_TICKS} ticks after it ended, in the sound's log: ${tell(ended)}`;
    console.log(`MEASURED ${toldEnded}`);
    expect(ended.map((r) => r.action), toldEnded).toEqual(["play", "stop"]);
    expect(ended[1]!.key, toldEnded).toBe(ended[0]!.key);
    expect(ended[1]!.tick, toldEnded).toBeGreaterThan(ended[0]!.tick);
  });

  // THE FLARE'S BURN (the lead's B3537 (3): "what the list names a loop is one looped voice with a key, and a stop row
  // when its source stops"; sound/sounds.json, flare.burn: kind loop, "while the flare burns").
  const FLARE_ENDS = [
    ["it burns out (config.shop.flareBurnSeconds)", "out"],
    ["the extinguisher puts it out", "blast"],
    ["the night begins anew (the engine's onNewNight)", "night"],
  ] as const;
  it.each(FLARE_ENDS)("flare.burn: one play row with loop and a key while the flare burns, and a stop row under that key when %s", (_name, way) => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world;
    night.engine.step(30);
    const shop = night.set.shop.engine();
    const logBefore = world.sound.events.length;
    const tickBefore = world.tick;
    const rowsNow = () => world.sound.events.slice(logBefore).filter((e) => e.id === "flare.burn").map((e) => ({ action: e.action, tick: e.tick - tickBefore, loop: e.loop, key: e.key }));
    const tell = (rows: ReturnType<typeof rowsNow>) => rows.map((r) => `flare.burn ${r.action} on tick ${r.tick}, loop ${r.loop}, key ${r.key}`).join("; ") || "no flare.burn row";
    shop.useItem({ item: "flare", kind: "strike" });
    night.engine.step(RUN_TICKS);
    const running = rowsNow();
    const toldRunning = `${RUN_TICKS} ticks after the strike, in the sound's log: ${tell(running)}`;
    expect(running.map((r) => r.action), toldRunning).toEqual(["play"]);
    expect(running[0]!.loop, toldRunning).toBe(true);
    expect(typeof running[0]!.key, toldRunning).toBe("string");
    const burnTicks = Math.round(night.engine.ctx.config.shop.flareBurnSeconds * night.engine.ctx.config.clock.tickHz);
    if (way === "out") night.engine.step(burnTicks);
    else if (way === "blast") {
      shop.useItem({ item: "extinguisher", kind: "pull_pin" });
      shop.useItem({ item: "extinguisher", kind: "squeeze", men: [] });
      shop.useItem({ item: "extinguisher", kind: "release" });
      night.engine.step(RUN_TICKS);
    } else {
      shop.onNewNight();
      night.engine.step(RUN_TICKS);
    }
    const ended = rowsNow();
    const toldEnded = `after ${way === "out" ? `${burnTicks} ticks more (the burn's whole time)` : way === "blast" ? "the extinguisher's squeeze" : "onNewNight"}, in the sound's log: ${tell(ended)}`;
    console.log(`MEASURED (${way}) ${toldEnded}`);
    expect(ended.map((r) => r.action), toldEnded).toEqual(["play", "stop"]);
    expect(ended[1]!.key, toldEnded).toBe(ended[0]!.key);
    if (way === "out") expect(ended[1]!.tick, `${toldEnded}; the burn's time is ${burnTicks} ticks`).toBeLessThanOrEqual(burnTicks + 2);
  });

  // THE SPRAY'S STREAM (B3537 (3); sound/sounds.json, spray.stream: kind loop, "while the nozzle is held down"). The
  // shop's use of the hairspray carries `stream` and no word for the nozzle let go, so "held down" is read as: the
  // stream is asked for again on every tick it is held. The voice begins at the first asking and ends on the first
  // tick with none, so it cannot outlive its source.
  it("spray.stream: one play row with loop and a key while the stream is asked for on every tick, and a stop row under that key on the first tick it is not", () => {
    const HELD_TICKS = 30;
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world;
    night.engine.step(30);
    const shop = night.set.shop.engine();
    const logBefore = world.sound.events.length;
    const tickBefore = world.tick;
    const rowsNow = () => world.sound.events.slice(logBefore).filter((e) => e.id === "spray.stream").map((e) => ({ action: e.action, tick: e.tick - tickBefore, loop: e.loop, key: e.key }));
    const tell = (rows: ReturnType<typeof rowsNow>) => rows.map((r) => `spray.stream ${r.action} on tick ${r.tick}, loop ${r.loop}, key ${r.key}`).join("; ") || "no spray.stream row";
    for (let i = 0; i < HELD_TICKS; i++) {
      shop.useItem({ item: "hairspray", kind: "spray", men: [], stream: true });
      night.engine.step(1);
    }
    const running = rowsNow();
    const toldRunning = `the stream asked for on each of ${HELD_TICKS} ticks, in the sound's log: ${tell(running)}`;
    console.log(`MEASURED ${toldRunning}`);
    expect(running.map((r) => r.action), toldRunning).toEqual(["play"]);
    expect(running[0]!.loop, toldRunning).toBe(true);
    expect(typeof running[0]!.key, toldRunning).toBe("string");
    night.engine.step(RUN_TICKS);
    const ended = rowsNow();
    const toldEnded = `${RUN_TICKS} ticks after the last asking, in the sound's log: ${tell(ended)}`;
    console.log(`MEASURED ${toldEnded}`);
    expect(ended.map((r) => r.action), toldEnded).toEqual(["play", "stop"]);
    expect(ended[1]!.key, toldEnded).toBe(ended[0]!.key);
    expect(ended[1]!.tick, toldEnded).toBeLessThanOrEqual(HELD_TICKS + 2);
  });

  // A CUT ASKED OF CLIPPERS THAT DO NOT RUN (B3537 (1), (3)). The shop's use `cut` can be given with no switch-on
  // before it (a press, a row). Its voice is the list's loop all the same, and its source (running clippers in
  // hair) is not there: the stop row follows on the engine's next step.
  it("clip.cut asked of clippers that were never switched on: a play row with loop and a key, and a stop row under that key on the engine's next step", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world;
    night.engine.step(30);
    const shop = night.set.shop.engine();
    const logBefore = world.sound.events.length;
    const tickBefore = world.tick;
    shop.useItem({ item: "clippers", kind: "cut", man: "Vince", zone: "hair" });
    night.engine.step(RUN_TICKS);
    const rows = world.sound.events.slice(logBefore).filter((e) => e.id === "clip.cut").map((e) => ({ action: e.action, tick: e.tick - tickBefore, loop: e.loop, key: e.key }));
    const told = `${RUN_TICKS} ticks after a cut of Vince's hair with no switch-on, in the sound's log: ${rows.map((r) => `clip.cut ${r.action} on tick ${r.tick}, loop ${r.loop}, key ${r.key}`).join("; ") || "no clip.cut row"}`;
    console.log(`MEASURED ${told}`);
    expect(rows.map((r) => r.action), told).toEqual(["play", "stop"]);
    expect(rows[0]!.loop, told).toBe(true);
    expect(typeof rows[0]!.key, told).toBe("string");
    expect(rows[1]!.key, told).toBe(rows[0]!.key);
    expect(rows[1]!.tick - rows[0]!.tick, told).toBeLessThanOrEqual(2);
  });
});
