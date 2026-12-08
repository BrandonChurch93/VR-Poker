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
});
