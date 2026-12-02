// The Blender script of pipeline/blender/room/ reads the room's places from one JSON file. That file is written from
// src/scenes/room/layout.ts, here, and this test fails when the two differ: no place is typed twice.
//   to write it again:  ROOM_WRITE_LAYOUT=1 npx vitest run tests/room.pipeline.test.ts
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { beads, door, fan, floorBoards, lamp, neon, places, shelf, shell, wallRelief } from "../src/scenes/room";

const file = resolve(__dirname, "../pipeline/blender/room/room.layout.json");
const strip = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).filter(([k]) => k !== "read"));
const made = () =>
  JSON.stringify(
    {
      note: "Written from src/scenes/room/layout.ts by tests/room.pipeline.test.ts. Do not edit: change layout.ts and write it again.",
      shell: strip(shell),
      door: strip(door),
      lamp: strip(lamp),
      fan: strip(fan),
      beads: strip(beads),
      neon: strip(neon),
      shelf: strip(shelf),
      wallRelief: { ...strip(wallRelief), marks: wallRelief.marks.map(strip) },
      floorBoards: strip(floorBoards),
      places: places.map((p) => ({ id: p.id, part: p.part, shape: p.shape, axis: p.axis ?? null, at: p.at, size: p.size })),
    },
    null,
    1,
  ) + "\n";

describe("the room's places for the Blender script", () => {
  it("are the ones of layout.ts", () => {
    if (process.env.ROOM_WRITE_LAYOUT === "1") {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, made());
    }
    expect(existsSync(file), "pipeline/blender/room/room.layout.json is missing: write it with ROOM_WRITE_LAYOUT=1").toBe(true);
    expect(readFileSync(file, "utf8")).toBe(made());
  });
});
