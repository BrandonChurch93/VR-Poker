// THE RADIO'S FIRST ROW, ON THE WAY THE GAME PLAYS IT (the manager's call 191, M101, Dec 2, 2026).
// The night's first piece is on before the player sits down, so its row starts part way into the file.
// The row's place is the room's own place in the piece and nothing more. Until this mend the sound
// system added the room's place twice (src/sound/system.ts, stepRadio): in every night the first piece
// started at twice its place, and in some nights past the file's end, where the player starts nothing.
// No test held it: the engine's test held the number against itself, and the room's tests run the room
// alone, which writes a row of its own. Here the night is the engine's own (startNight of
// src/capture/worldtake.ts, the night a take and the page's capture run), and the row is the one the
// sound system writes. Nobody here can hear: these are numbers, never a word on how it sounds.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { startNight } from "../src/capture/worldtake";
import { RADIO_KEY } from "../src/sound/index";

const hz = config.clock.tickHz;
const FOUR = config.music.radio.map((p) => p.id);
/** The file's length by the shipped list (public/audio/manifest.json), in seconds. */
const list = JSON.parse(readFileSync(new URL("../public/audio/manifest.json", import.meta.url), "utf8")) as { items: Record<string, { pieces: { seconds: number }[] }> };
const listSeconds = (id: string) => list.items[id].pieces[0].seconds;

/** The three nights' seeds, and seeds 1 to 200. */
const SEEDS = [1987, ...Array.from({ length: 200 }, (_, i) => i + 1)];

const firstOf = (seed: number) => {
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  night.engine.step(2);
  const world = night.engine.world;
  const plays = world.sound.events.filter((e) => e.kind === "music" && e.action === "play");
  return { world, plays, row: plays[0] };
};

describe("the radio's first row in the engine's own night", () => {
  it("has the four pieces on the shipped list, each with a length", () => {
    expect(FOUR.length).toBe(4);
    for (const id of FOUR) expect(listSeconds(id), id).toBeGreaterThan(60);
  });

  it(`starts at the room's own place in the piece, inside its file's length by the list, for ${SEEDS.length} seeds`, () => {
    expect(SEEDS).toContain(2);
    expect(SEEDS).toContain(3);
    expect(SEEDS).toContain(1987);
    const pastTheEnd: number[] = [];
    for (const seed of SEEDS) {
      const { world, plays, row } = firstOf(seed);
      // One row of music at the night's start, the sound system's own, on the night's first tick.
      expect(plays.length, `seed ${seed}`).toBe(1);
      expect(row.tick, `seed ${seed}`).toBe(0);
      expect(row.key, `seed ${seed}`).toBe(RADIO_KEY);
      expect(row.source, `seed ${seed}`).toBe("radio");
      expect(row.id, `seed ${seed}`).toBe(world.room.radio.pieceId);
      expect(FOUR, `seed ${seed}`).toContain(row.id);
      // The room's own place in the piece on the row's tick: the tick less the tick the piece's first
      // sample would have sounded (`since`, before tick 0), which is the place the room's queue keeps.
      const room = row.tick - world.room.radio.since;
      expect(world.room.radioQueue.index, `seed ${seed}`).toBe(0);
      expect(room, `seed ${seed}`).toBe(world.room.radioQueue.offsetTicks);
      expect(room, `seed ${seed}`).toBeGreaterThan(0);
      // The row's place is that place, and nothing more.
      expect(row.offsetTicks, `seed ${seed}`).toBe(room);
      // It lies inside the file's length by the list (and by the config): the player has something to start.
      if (room / hz >= listSeconds(row.id)) pastTheEnd.push(seed);
      expect(row.offsetTicks / hz, `seed ${seed}: ${row.id}`).toBeLessThan(listSeconds(row.id));
      expect(row.offsetTicks / hz, `seed ${seed}: ${row.id}`).toBeLessThan(config.music.radio.find((p) => p.id === row.id)?.seconds ?? 0);
    }
    // A second fault, if it ever shows: the room's own place past its file's end.
    expect(pastTheEnd).toEqual([]);
  }, 120000);

  it("holds the three nights' own numbers (the room's place, MEASURED on Dec 2, 2026)", () => {
    // Before the mend the rows held 4,038, 2,780 and 10,486: twice these. Seed 1987's lay past the end
    // of its file (10,486 ticks into a file of 168.751 s, 10,125 ticks): no music from sitting down.
    const held: [number, string, number][] = [
      [2, "radio.apero_hour", 2019],
      [3, "radio.last_kiss_goodnight", 1390],
      [1987, "radio.in_your_arms", 5243],
    ];
    for (const [seed, id, place] of held) {
      const { row } = firstOf(seed);
      expect(row.id, `seed ${seed}`).toBe(id);
      expect(row.offsetTicks, `seed ${seed}`).toBe(place);
    }
  });

  it("starts every later piece of the night at its first sample", () => {
    const night = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: true });
    night.engine.step(9000);
    const plays = night.engine.world.sound.events.filter((e) => e.kind === "music" && e.action === "play");
    expect(plays.length).toBeGreaterThan(1);
    expect(plays[0].offsetTicks).toBe(5243);
    for (const p of plays.slice(1)) expect(p.offsetTicks, `tick ${p.tick} ${p.id}`).toBe(0);
  });
});
