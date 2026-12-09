// A BUSINESS'S MARK STARTS A THING'S SOUND. The lead's mail B4173 (7), Dec 8, 2026: "The line in
// src/sound/system.ts that starts a sound on a business's mark is yours, on your branch, a row seen red first";
// "For F1.44 my default: one tap of 0.5 s played on each of the six knock marks, its level by a fixed list, in
// place of one take of six taps." The men's engine gives every key of an action that names a mark its tick
// (`actionMarks`, src/scenes/sal/puppet/api.ts); the sound system plays the row its table names on that very
// tick, at the man's seat (`MARK_SOUNDS`, `soundsOfMarks`, src/sound/system.ts). sound/sounds.json is the lead's
// alone: until it holds the table's id the game asks for it and nothing starts (kit/12-SOUND.md, section 3: "A
// sound the game turns out to need that is not on the list is asked for from the manager, who writes its row.
// Until then the event is silent."). Nobody has heard a tap; this file holds ticks, places and levels only.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { SoundEvent, System, World } from "../src/core/world";
import { actionMarks } from "../src/scenes/sal/puppet/api";
import { SOUND } from "../src/sound/book";
import { gainOfForce, unknownSoundIds } from "../src/sound/log";
import { MARK_SOUNDS, createSoundSystem, soundsOfMarks, type MarkSound } from "../src/sound/system";
import { TUNING } from "../src/sound/tuning";

const BUSINESS = "drum the rail";
const TICKS = 6000;
const SEED = 3;
const dbOf = (gain: number) => 20 * Math.log10(gain);
/** A row of the list that nothing in a night plays at Donnie's seat: the keys are staked at the player's alone. */
const STAND_IN = "keys.drop";
const FORCES = [1, 0.8, 0.6, 0.45, 0.3, 0.2];

/** A night with the sound system given, and every start of the business as the men's engine holds it on its first tick. */
const night = (sound: System) => {
  const starts: { man: string; since: number; marks: number[] }[] = [];
  const rec: System = {
    name: "test.rec",
    slot: "room",
    init() {},
    step(world, _inputs, tick) {
      for (const man of ["Sal", "Vince", "Donnie"] as const) {
        const s = world.men[man];
        if (s.action === BUSINESS && s.actionSince === tick) starts.push({ man, since: tick, marks: actionMarks(world, man).filter((m) => m.mark === "knock").map((m) => m.tick) });
      }
    },
  };
  const systems = makeSystems().systems.flatMap((s) => (s.slot === "sound" ? [sound] : s.slot === "room" ? [rec, s] : [s]));
  const world = createEngine({ seed: SEED, mode: "capture", preset: "night.first", config, systems, autoplay: true }).step(TICKS);
  return { world, starts, rows: world.sound.events as SoundEvent[] };
};

describe("a business's mark starts a thing's sound (B4173 (7))", () => {
  it("the table names the drumming's six knocks, and its id is not on the lead's list yet: the game asks and nothing starts", () => {
    expect(MARK_SOUNDS.map((r) => [r.action, r.mark, r.id])).toEqual([[BUSINESS, "knock", "table.fingertap"]]);
    // The day sound/sounds.json holds the id this line fails, and the row below it is the one to read.
    expect(SOUND.has("table.fingertap")).toBe(false);
    const plain = night(createSoundSystem({ markSounds: [] }));
    const mine = night(createSoundSystem());
    expect(mine.starts.length).toBeGreaterThanOrEqual(2);
    expect(mine.starts.every((s) => s.man === "Donnie" && s.marks.length === 6)).toBe(true);
    expect(JSON.stringify(mine.rows)).toBe(JSON.stringify(plain.rows));
    expect(unknownSoundIds()).toContain("table.fingertap");
  }, 30000);

  it("with a row that is on the list: one start on the tick of each knock, at the man's seat, each at its own level by the fixed list", () => {
    const table: MarkSound[] = [{ action: BUSINESS, mark: "knock", id: STAND_IN, forces: FORCES }];
    const plain = night(createSoundSystem({ markSounds: [] }));
    const mine = night(createSoundSystem({ markSounds: table }));
    const taps = mine.rows.filter((e) => e.id === STAND_IN && e.source === "seat:Donnie");
    expect(plain.rows.filter((e) => e.id === STAND_IN && e.source === "seat:Donnie")).toEqual([]);
    expect(mine.starts.length).toBeGreaterThanOrEqual(2);
    expect(taps.map((e) => e.tick)).toEqual(mine.starts.flatMap((s) => s.marks));
    expect(taps.every((e) => e.action === "play" && e.kind === "sound")).toBe(true);
    taps.forEach((e, i) => {
      const over = dbOf(e.gain) - dbOf(gainOfForce(FORCES[i % 6]));
      expect(Math.abs(over), `tap ${i} at tick ${e.tick}`).toBeLessThanOrEqual(TUNING.levelSpreadDb + 1e-4);
    });
    // every other row of the night is the night's own: the taps are added and nothing else moves
    expect(JSON.stringify(mine.rows.filter((e) => !taps.includes(e)))).toBe(JSON.stringify(plain.rows));
    // the men's night is not timed by the sound
    expect(mine.starts).toEqual(plain.starts);
  }, 30000);

  it("the reading alone: a man in the business on the tick of its third knock gives one sound; a tick off, an idle man, another action's knock, a list too short: by rule", () => {
    const still = { action: "idle", variant: 0, args: [], actionSince: 0, actionUntil: 0 };
    const drum = { action: BUSINESS, variant: 0, args: [], actionSince: 100, actionUntil: 172 };
    const men = (donnie: object, tick: number) => ({ tick, men: { Sal: still, Vince: still, Donnie: donnie } }) as unknown as World;
    const marks = actionMarks(men(drum, 100), "Donnie").map((m) => m.tick);
    expect(marks).toEqual([109, 118, 127, 137, 146, 155]);
    const table: MarkSound[] = [{ action: BUSINESS, mark: "knock", id: STAND_IN, forces: [0.9, 0.7] }];
    expect(soundsOfMarks(men(drum, 127), table)).toEqual([{ id: STAND_IN, source: "seat:Donnie", force: TUNING.plainForce }]);
    expect(soundsOfMarks(men(drum, 118), table)).toEqual([{ id: STAND_IN, source: "seat:Donnie", force: 0.7 }]);
    expect(soundsOfMarks(men(drum, 128), table)).toEqual([]);
    expect(soundsOfMarks(men(still, 127), table)).toEqual([]);
    expect(soundsOfMarks(men(drum, 127), [{ action: "play with his chain", mark: "knock", id: STAND_IN }])).toEqual([]);
    expect(soundsOfMarks(men(drum, 127), [{ action: BUSINESS, mark: "grab", id: STAND_IN }])).toEqual([]);
    expect(soundsOfMarks(men(drum, 127), [])).toEqual([]);
  });
});
