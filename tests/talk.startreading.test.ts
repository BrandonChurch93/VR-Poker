// The reading of a row's sound at its start, and the night's first row (the lead's B2264 and B2286).
//
// The talk asks the sound once, where a row starts, whether the row's files are in, and makes the row's length
// from the answer (src/talk/engine.ts, start()). The game tells the talk of the night's start while the night is
// MADE, so the night's first row starts there, before the first tick is stepped. On the page the night is made
// before any file can be in, and "Sit down" waits for the button's share: by the first tick the first row's
// files are in. So the rows the talk started while the night was made are read once more on the night's first
// step, the reading and the length made again together (B2286 (3), road (i)).
//
// Nothing here waits on wall time: every tick is stepped. Nothing random: the seeds are named.
import { readFileSync } from "node:fs";
import { describe, expect, test, vi } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Mode, SpokenLine, World } from "../src/core/world";
import { gameSystem } from "../src/game/system";
import { lineSecondsFrom, type Manifest } from "../src/sound/manifest";
import { silentSeconds, talkJoin } from "../src/talk";
import { LINES } from "../src/talk/data";

// Whole nights through the engine's real table, men, room, sound and ui: many ticks of work, no waiting.
vi.setConfig({ testTimeout: 600000 });

const hz = config.clock.tickHz;
const text = (v: unknown) => JSON.stringify(v);
const list = JSON.parse(readFileSync("public/audio/manifest.json", "utf8")) as Manifest;
/** A row's length as the shipped list has it, in seconds; undefined for a row with no file. */
const fromList = lineSecondsFrom(list);
const fileTicks = (id: string) => Math.max(1, Math.round((fromList(id) as number) * hz));
const silentTicks = (id: string) => Math.max(1, Math.round(silentSeconds(id) * hz));
const SEEDS = [2, 3, 1987] as const;
/** The row that opens a first night (MEASURED on seeds 2, 3 and 1987). */
const FIRST = "E1.01";

interface Question {
  id: string;
  /** Was the night still being made when the talk asked? */
  making: boolean;
  /** The world's tick when it asked. */
  tick: number;
  answer: boolean;
}

/**
 * A live night in the engine with the talk's own system and its hook in the game, as the page has it; every
 * other system is the engine's own. `filesIn(tick, making)` is what the sound answers for every row.
 */
const liveNight = (seed: number, filesIn: (tick: number, making: boolean) => boolean, mode: Mode = "live", nightsPlayed = 0) => {
  const asked: Question[] = [];
  let world: World | null = null;
  const join = talkJoin({
    lineSeconds: fromList,
    lineReady: (id) => {
      const making = world === null;
      const tick = world?.tick ?? 0;
      const answer = filesIn(tick, making);
      asked.push({ id, making, tick, answer });
      return answer;
    },
  });
  const game = gameSystem({ hook: join.hook });
  const systems = makeSystems().systems.map((s) => (s.name === "game" ? game : s.slot === "talk" ? join.system : s));
  const engine = createEngine({
    seed,
    mode,
    preset: "night.first",
    config,
    systems,
    autoplay: true,
    before: (w) => {
      if (nightsPlayed) w.talk.memory = { ...w.talk.memory, nightsPlayed };
    },
  });
  world = engine.world;
  return { join, engine, world: engine.world, asked };
};
const playRows = (world: World, id: string) => world.sound.events.filter((r) => r.kind === "line" && r.action === "play" && r.id === id);
/** The field the page's mend puts on a started line and on its play row (B2264 (2)); undefined on a tree without it. */
const stamp = (line: SpokenLine) => (line as { notLoaded?: boolean }).notLoaded;
const mark = (row: object) => (row as { silent?: boolean }).silent;

describe("the night's first row is read once more on the night's first step (B2286 (3))", () => {
  test("the row's own two lengths differ, so the rows below can tell them apart", () => {
    expect(fromList(FIRST)).toBeDefined();
    expect(fileTicks(FIRST)).not.toBe(silentTicks(FIRST));
    console.log(`MEASURED ${FIRST}: the file's length ${fileTicks(FIRST)} ticks, the silent length ${silentTicks(FIRST)} ticks`);
  });

  for (const seed of SEEDS) {
    test(`seed ${seed}, the page's order (night made with no file in, every file in, first tick): ${FIRST} is not stamped, its play row is not marked, its length is the file's`, () => {
      // Not in while the night is made; in from then on, before the first tick is stepped.
      const n = liveNight(seed, (_tick, making) => !making);
      // The night is made: the talk has started the row and read it as not in. Nothing is in the world yet.
      const atMaking = n.asked.filter((q) => q.id === FIRST);
      expect(atMaking.length).toBeGreaterThan(0);
      expect(atMaking.every((q) => q.making && !q.answer)).toBe(true);
      expect(n.world.talk.started.length).toBe(0);
      const saidAtMaking = n.join.talk()!.talk.saying().find((v) => v.lineId === FIRST)!;
      expect(saidAtMaking.endTick - saidAtMaking.startTick).toBe(silentTicks(FIRST));

      n.engine.step(1);
      const started = n.world.talk.started;
      expect(started.map((l) => l.lineId)).toEqual([FIRST]);
      const line = started[0];
      expect(line.startTick).toBe(0);
      expect(line.endTick - line.startTick).toBe(fileTicks(FIRST));
      expect(stamp(line)).toBeUndefined();
      expect("notLoaded" in line).toBe(false);
      // The talk's own count of the row agrees with the world's.
      const saying = n.join.talk()!.talk.saying().find((v) => v.lineId === FIRST)!;
      expect(saying.endTick).toBe(line.endTick);
      // Its play row is written once, on the row's tick, and is not marked.
      const rows = playRows(n.world, FIRST);
      expect(rows.length).toBe(1);
      expect(rows[0].tick).toBe(0);
      expect(mark(rows[0])).toBeUndefined();
      // Read once more, and once only: one question about the row after the making, answered "in".
      const after = n.asked.filter((q) => q.id === FIRST && !q.making);
      expect(after.length).toBe(1);
      expect(after[0].answer).toBe(true);
      expect(after[0].tick).toBe(0);
      // And never a third time for a row begun: the question is not asked of it again while it is said.
      n.engine.step(fileTicks(FIRST) - 1);
      expect(n.asked.filter((q) => q.id === FIRST && !q.making).length).toBe(1);
    });
  }

  for (const seed of SEEDS) {
    const ticks = seed === 2 ? Infinity : 12000;
    test(`seed ${seed}: the page's order gives the night whose files were in from the making, word for word, world.talk and world.game (${ticks === Infinity ? "the whole night" : `the first ${ticks} ticks`})`, () => {
      const page = liveNight(seed, (_tick, making) => !making);
      const allIn = liveNight(seed, () => true);
      let stepped = 0;
      while (!allIn.world.game.over && stepped < ticks) {
        page.engine.step(500);
        allIn.engine.step(500);
        stepped += 500;
        expect(text(page.world.talk), `seed ${seed}, world.talk by tick ${page.world.tick}`).toBe(text(allIn.world.talk));
        expect(text(page.world.game), `seed ${seed}, world.game by tick ${page.world.tick}`).toBe(text(allIn.world.game));
      }
      expect(page.world.talk.said).toBeGreaterThan(20);
      expect(page.world.game.over).toBe(allIn.world.game.over);
      console.log(`MEASURED seed ${seed}: the page's order and files in from the making are the same world.talk and world.game through tick ${page.world.tick}; ${page.world.talk.said} rows said; night over ${page.world.game.over}`);
    });
  }

  test("a row whose files are still not in on the first step stays as it started: its silent length, and a file that comes in later changes nothing of it", () => {
    for (const seed of SEEDS) {
      // In from the world's tick 5 on: after the first step, inside the row's length.
      const n = liveNight(seed, (tick, making) => !making && tick >= 5);
      n.engine.step(1);
      const line = n.world.talk.started.find((l) => l.lineId === FIRST) as SpokenLine;
      expect(line).toBeDefined();
      expect(line.endTick - line.startTick).toBe(silentTicks(FIRST));
      const after = n.asked.filter((q) => q.id === FIRST && !q.making);
      expect(after.length).toBe(1);
      expect(after[0].answer).toBe(false);
      n.engine.step(60);
      const still = n.world.talk.speaking.find((l) => l.lineId === FIRST) as SpokenLine;
      expect(still.endTick - still.startTick).toBe(silentTicks(FIRST));
      expect(n.join.talk()!.talk.saying().find((v) => v.lineId === FIRST)!.endTick).toBe(still.endTick);
      expect(n.asked.filter((q) => q.id === FIRST && !q.making).length).toBe(1);
      expect(playRows(n.world, FIRST).length).toBe(1);
    }
  });

  test("a later night (one night played before): whatever the talk starts while the night is made is read once more too, and the night is the one whose files were in from the making", () => {
    for (const seed of SEEDS) {
      const page = liveNight(seed, (_tick, making) => !making, "live", 1);
      const allIn = liveNight(seed, () => true, "live", 1);
      const begun = page.join
        .talk()!
        .talk.saying()
        .map((v) => v.lineId);
      page.engine.step(1);
      allIn.engine.step(1);
      for (const line of page.world.talk.started) {
        if (fromList(line.lineId) !== undefined) expect(line.endTick - line.startTick, `${line.lineId}`).toBe(fileTicks(line.lineId));
        expect(stamp(line)).toBeUndefined();
      }
      for (let i = 0; i < 12; i++) {
        page.engine.step(500);
        allIn.engine.step(500);
        expect(text(page.world.talk), `seed ${seed}, world.talk by tick ${page.world.tick}`).toBe(text(allIn.world.talk));
        expect(text(page.world.game), `seed ${seed}, world.game by tick ${page.world.tick}`).toBe(text(allIn.world.game));
      }
      console.log(`MEASURED seed ${seed}, a second night: rows begun while the night was made: ${begun.join(", ") || "none"}; the same as files in from the making through tick ${page.world.tick}`);
    }
  });

  test("in a capture nothing is asked of the sound, at the making or on the first step", () => {
    const n = liveNight(2, () => false, "capture");
    n.engine.step(300);
    expect(n.asked.length).toBe(0);
    const line = n.world.talk.speaking.find((l) => l.lineId === FIRST) ?? n.world.talk.started.find((l) => l.lineId === FIRST);
    expect(playRows(n.world, FIRST).length).toBe(1);
    void line;
  });
});

describe("the reading is of the row's own name (B2286 (5))", () => {
  // src/talk/system.ts: a wordless row (a cue or a sound) with no file of its own would play the file of its
  // `sound_id` in its place. The talk's reading at the start is of the row's own name, not of the name that
  // plays. No row takes that road today. This row counts them and fails the day the count leaves 0: on that
  // day the reading must be made of the name that plays.
  test("no wordless row plays its sound_id in place of its own name: 0 of the wordless rows", () => {
    const wordless = LINES.filter((l) => l.kind === "cue" || l.kind === "sound");
    const own = wordless.filter((l) => fromList(l.id) !== undefined);
    const named = wordless.filter((l) => fromList(l.id) === undefined && !!l.sound_id && fromList(l.sound_id) !== undefined);
    const none = wordless.length - own.length - named.length;
    console.log(`MEASURED wordless rows ${wordless.length}: ${own.length} with a file of their own, ${named.length} that would play their sound_id's file, ${none} with no file`);
    expect(wordless.length).toBeGreaterThan(0);
    expect(named.map((l) => `${l.id} -> ${l.sound_id}`)).toEqual([]);
  });
});
