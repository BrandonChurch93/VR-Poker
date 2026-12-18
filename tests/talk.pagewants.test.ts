// THE PAGE'S WANTS, ONE HELPER (the lead's B11161 and B11170, Dec 17, 2026): src/sound/wants.ts, `pageWants`.
// What the page asks of the loader on each draw is said in one place, used by the live page (src/sound/index.ts),
// by the model of a night's held lines and by tests/talk.wordcut-night.test.ts. Held to here, with a made-up
// world and a made-up word on each file (no loader, no audio):
//   - the two wants the page has always made are made as before (set beside the old lines of the draw, copied
//     here once as the measure);
//   - the third: the first line of a play that is set off, asked for on the same condition as a line that is
//     coming (its file fetched and not decoded), after the others, and never twice;
//   - with no reader handed in, the third is not made;
//   - the sound reaches the talk by no import: the reader is handed in where the night is put together.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, type SpokenLine, type World } from "../src/core/world";
import type { FileState } from "../src/sound/loader";
import { radioAt } from "../src/sound/radio";
import { TUNING } from "../src/sound/tuning";
import { pageWants } from "../src/sound/wants";

const clock = clockNumbers(config);
const PIECES = config.music.radio.map((p) => p.id);
const coming = (lineId: string, startTick: number): SpokenLine => ({ lineId, speaker: "Sal", what: "line", startTick, setOffTick: startTick - 30, endTick: startTick + 200, cutTick: null, momentId: null });
const worldAt = (tick: number, lines: SpokenLine[] = []): World => {
  const world = emptyWorld(config, 7, "live");
  world.tick = tick;
  world.room.radio = radioAt(7, tick, clock, config);
  world.talk.coming = lines;
  return world;
};
const states = (of: Record<string, FileState>) => (id: string): FileState => of[id] ?? "loaded";

/** The draw's own lines as they stood before the helper (src/sound/index.ts at 5550eed4ac), the measure for the first two wants. */
const before = (world: Readonly<World>, fileState: (id: string) => FileState): string[] => {
  const now = world.room.radio.pieceId;
  const ahead = Math.round(TUNING.musicAheadSeconds * clock.tickHz);
  const queue = world.room.radioQueue;
  const soon = queue?.order.length ? (queue.endsAt - world.tick <= ahead ? (queue.order[queue.index + 1] ?? null) : null) : radioAt(world.seed, world.tick + ahead, clock, config).pieceId;
  const wanted = [now, soon].filter((id): id is string => id !== null && fileState(id) === "waiting");
  for (const line of world.talk.coming ?? []) if (fileState(line.lineId) === "fetched") wanted.push(line.lineId);
  return wanted;
};

describe("the page's wants, one helper", () => {
  test("with no reader handed in: the two wants as the draw made them, for every word a file can have, on many ticks of the radio", () => {
    let asked = 0;
    for (const word of ["waiting", "fetched", "loaded", "absent", "missing"] as FileState[]) {
      for (let tick = 1; tick < 60 * 60 * 20; tick += 997) {
        const world = worldAt(tick, [coming("D2.70", tick + 9), coming("B1.09", tick + 40)]);
        const fileState = states({ ...Object.fromEntries(PIECES.map((id) => [id, word])), "D2.70": word, "B1.09": "fetched" });
        const got = pageWants(world, { fileState, clock, config });
        expect(got, `${word} at tick ${tick}`).toEqual(before(world, fileState));
        expect(pageWants(world, { fileState, clock, config, linesSetOff: null }), `${word} at tick ${tick}, null`).toEqual(got);
        expect(pageWants(world, { fileState, clock, config, linesSetOff: () => [] }), `${word} at tick ${tick}, none set off`).toEqual(got);
        asked += got.length;
      }
    }
    // The measure is not empty: pieces of the radio and lines were asked for.
    expect(asked).toBeGreaterThan(100);
  });

  test("a line that is coming: asked for while its file is fetched and not decoded, and for no other word", () => {
    const world = worldAt(500, [coming("D2.70", 530)]);
    for (const word of ["waiting", "fetched", "loaded", "absent", "missing", "undecodable", "failed"] as FileState[])
      expect(pageWants(world, { fileState: states({ "D2.70": word }), clock, config }).includes("D2.70"), word).toBe(word === "fetched");
  });

  test("the first line of a play that is set off: asked for on the same condition, after the others, and never twice", () => {
    const world = worldAt(500, [coming("B1.09", 530)]);
    const read = { calls: 0 };
    const linesSetOff = (w: Readonly<World>) => {
      expect(w).toBe(world);
      read.calls++;
      return ["D2.70", "B1.09", "E2.01", "D2.70"];
    };
    for (const word of ["waiting", "fetched", "loaded", "absent", "missing", "undecodable", "failed"] as FileState[]) {
      const got = pageWants(world, { fileState: states({ "D2.70": word, "B1.09": "fetched", "E2.01": "loaded" }), clock, config, linesSetOff });
      // B1.09 is coming and set off: once, in its place among the lines that are coming. E2.01 is decoded: not asked for.
      expect(got, word).toEqual(word === "fetched" ? ["B1.09", "D2.70"] : ["B1.09"]);
    }
    expect(read.calls).toBe(7);
    // What it is handed is not changed: the same world, the same lines coming.
    expect(world.talk.coming.map((l) => l.lineId)).toEqual(["B1.09"]);
  });

  test("the sound reaches the talk by no import: no file of src/sound imports the talk's system or its index, and the night's maker hands the reader in", () => {
    const root = join(__dirname, "..");
    for (const name of readdirSync(join(root, "src/sound")).filter((f) => f.endsWith(".ts"))) {
      const text = readFileSync(join(root, "src/sound", name), "utf8");
      const imports = [...text.matchAll(/from\s+"(\.\.\/talk[^"]*)"/g)].map((m) => m[1]);
      // The two that stand: the script's own tables (src/talk/data), which import nothing of the talk's engine.
      for (const from of imports) expect(from, `src/sound/${name}`).toBe("../talk/data");
    }
    expect(readFileSync(join(root, "src/sound/wants.ts"), "utf8")).not.toMatch(/from\s+"\.\.\/talk/);
    const systems = readFileSync(join(root, "src/core/systems.ts"), "utf8");
    expect(systems).toContain("pageSound.setLinesSetOff(linesSetOff);");
  });
});
