// THE WATCH'S BUTTON SOUNDS (src/sound/watch.ts; the sound builder, Dec 15, 2026).
//
// The hands say the press of the watch's own button by name in world.hands.presses on the tick it is read;
// the sound system writes watch.button on that tick at the left wrist, and the words open or close the help
// on the same tick. Asserted by ticks. MEASURED in Node; how it sounds, and a headset: UNKNOWN.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { createRandom } from "../src/core/random";
import { makeSystems } from "../src/core/systems";
import { emptyWorld, stillInputs, type Ctx, type InputSource, type SoundEvent, type World } from "../src/core/world";
import { SOUND } from "../src/sound/book";
import { PLAYED_AHEAD, loadRank } from "../src/sound/loader";
import { gainOfForce, rankedOf } from "../src/sound/log";
import { trimDbOf } from "../src/sound/levels";
import { TUNING } from "../src/sound/tuning";
import { WATCH_PRESS, stepWatch } from "../src/sound/watch";
import { PRESS_HELP } from "../src/ui/system";

const clock = clockNumbers();
const fresh = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  return { world, ctx };
};
const offPlainDb = (e: SoundEvent): number => {
  const plain = Math.min(1, gainOfForce(TUNING.plainForce) * Math.pow(10, trimDbOf(e.id, config.mix) / 20));
  return Math.abs(20 * Math.log10(e.gain / plain));
};

describe("the watch's button sounds (src/sound/watch.ts)", () => {
  it("reads the name the hands and the words use, and names a sound of the list with kept pieces that left the plan and goes ahead", () => {
    expect(WATCH_PRESS).toBe(PRESS_HELP);
    expect(readFileSync("src/hands/system.ts", "utf8")).toContain(`world.hands.presses.push("${WATCH_PRESS}")`);
    expect(SOUND.get("watch.button")).toBeTruthy();
    expect(rankedOf("watch.button").length).toBe(3);
    const planned = (JSON.parse(readFileSync("src/sound/plan.json", "utf8")) as { entries: { id: string }[] }).entries.map((e) => e.id);
    expect(planned).not.toContain("watch.button");
    expect(PLAYED_AHEAD).toContain("watch.button");
    expect(loadRank("watch.button", "sound").ahead).toBe(true);
  });

  it("one row on the tick of the press, at the left wrist, at plain force; none on a tick with no press, none for the help's held items", () => {
    const { world, ctx } = fresh();
    world.tick = 7;
    world.hands.left.wrist = { p: [-0.21, 0.93, 0.37], q: [0, 0, 0, 1] };
    world.hands.presses = [];
    expect(stepWatch(world, ctx)).toBeNull();
    world.hands.presses = ["watch.leave", "watch.setSeat", "shop.buy:beer"];
    expect(stepWatch(world, ctx)).toBeNull();
    expect(world.sound.events.length).toBe(0);
    world.hands.presses = [WATCH_PRESS];
    const row = stepWatch(world, ctx)!;
    expect(world.sound.events.length).toBe(1);
    expect(row).toMatchObject({ id: "watch.button", action: "play", tick: 7 });
    expect(row.at).toEqual([-0.21, 0.93, 0.37]);
    expect(offPlainDb(row)).toBeLessThanOrEqual(TUNING.levelSpreadDb + 0.01);
    // A wrist that is no number (a hand not tracked) is not written as a place: the sound stands at the player's seat.
    world.tick = 90;
    world.hands.left.wrist = { p: [Number.NaN, 0, 0], q: [0, 0, 0, 1] };
    const lost = stepWatch(world, ctx)!;
    expect(lost).toMatchObject({ id: "watch.button", tick: 90 });
    expect(lost.source).toBe("seat:You");
    expect(lost.at!.every(Number.isFinite)).toBe(true);
    console.log(`MEASURED the watch's button: tick ${row.tick} at (${row.at!.join(", ")}), gain ${row.gain.toFixed(3)}, piece ${row.take}; ${offPlainDb(row).toFixed(2)} dB from plain force`);
  });

  it("in a night: the press given on two ticks is heard on those two ticks and no other, and the help opens and closes on them", () => {
    const pressed = [400, 700];
    const source: InputSource = { name: "scripted", at: (tick) => ({ ...stillInputs(tick, config), presses: pressed.includes(tick) ? [WATCH_PRESS] : [] }) };
    const night = (src?: InputSource) => createEngine({ seed: 3, mode: "capture", preset: "night.first", config, systems: makeSystems().systems, autoplay: true, ...(src ? { source: src } : {}) });
    const e = night(source);
    const open: boolean[] = [];
    let w = e.step(pressed[0]! + 1);
    open.push(w.ui.helpOpen);
    expect(w.ui.helpSince).toBe(pressed[0]);
    w = e.step(pressed[1]! - pressed[0]!);
    open.push(w.ui.helpOpen);
    expect(w.ui.helpSince).toBe(pressed[1]);
    w = e.step(300);
    const rows = (w.sound.events as SoundEvent[]).filter((r) => r.id === "watch.button");
    expect(rows.map((r) => r.tick)).toEqual(pressed);
    expect(open).toEqual([true, false]);
    for (const r of rows) expect(r.at!.every(Number.isFinite)).toBe(true);
    // The same night with no press: no such row, and every other row of the log the same.
    const still = night().step(pressed[1]! + 301).sound.events as SoundEvent[];
    expect(still.filter((r) => r.id === "watch.button").length).toBe(0);
    expect(JSON.stringify((w.sound.events as SoundEvent[]).filter((r) => r.id !== "watch.button"))).toBe(JSON.stringify(still));
    console.log(`MEASURED a night, seed 3, the help pressed on ticks ${pressed.join(" and ")}: watch.button on ticks ${rows.map((r) => r.tick).join(" and ")}, gains ${rows.map((r) => r.gain.toFixed(3)).join(" and ")}; the help ${open.map((o) => (o ? "open" : "closed")).join(", then ")}; the other ${still.length} rows of the log the same with and without the presses`);
  });
});
