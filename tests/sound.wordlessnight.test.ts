// THE MEN'S WORDLESS SOUNDS, HEARD IN A WHOLE NIGHT (src/faces/wordless.ts, the faces'; the lead's B8052, B8067 and
// his word of Dec 15, 2026: "separate true missing audio from silent actions").
//
// WHAT IS ASKED: one night of the page's own systems (night.first, seed 9, the list read, the made-up player playing
// on, to its end) writes a play row of world.sound.events for each of five rows of F1 that ship a voice file:
// F1.08, F1.16, F1.22, F1.23, F1.25; each from its man's mouth, under his wordless key, and each row's two
// files are on disk and not empty. Nothing is handed to the night: every happening is the game's own.
// F1.29 was the sixth until Dec 16, 2026: since the lead's exact holds (86e4fc421) this night holds it each time
// Vince raises with a quiet (MEASURED: at 14,629 and 53,724 the next man's step is due inside its 61 ticks), and no
// night of seeds 1 to 12 starts all six. It is asked of seed 8, to the same bars and more, in
// tests/sound.wordlessmore.test.ts (the lead's B8468).
//
// This checks the event log and the files, not the page, speakers or listening quality.
// Other reactions can start as well: their opportunities depend on the hand and the gaps in speech.
// The ticks are printed as measures and not pinned: the night is the lead's to pin. Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { existsSync, statSync } from "node:fs";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { ROWS } from "../src/faces/wordless";
import { readTheList } from "../src/sound/testing/listread";

describe("a whole night's wordless sounds", () => {
  it("night.first seed 9 starts F1.08, F1.16, F1.22, F1.23 and F1.25, each from its man's mouth, each with its files", async () => {
    const list = await readTheList();
    expect(list.timed, "the shipped list was read").toBe("the list read");
    const night = startNight({ preset: "night.first" as never, seed: 9, mode: "capture", autoplay: true });
    const world = night.engine.world as World;
    for (let n = 0; n < 400000 && !world.game.over; n += 200) night.engine.step(200);
    expect(world.game.over, "a complete night, not a sample stopped by the time limit").toBeTruthy();
    const ids = new Set(ROWS.map((r) => r.id));
    const plays = world.sound.events.filter((e) => ids.has(e.id) && e.action === "play");
    const by = new Map<string, number[]>();
    for (const e of plays) by.set(e.id, [...(by.get(e.id) ?? []), e.tick]);
    console.log(`MEASURED night.first seed 9, the list read, over by tick ${world.tick}: ${[...by].sort().map(([id, t]) => `${id} at ${t.join(", ")}`).join("; ")}`);
    for (const id of ["F1.08", "F1.16", "F1.22", "F1.23", "F1.25"]) {
      const row = ROWS.find((r) => r.id === id)!;
      const mine = plays.filter((e) => e.id === id);
      expect(mine.length, `${id} (${row.man}: ${row.text}; on ${row.on})`).toBeGreaterThan(0);
      expect(mine.length, `${id}, at most ${row.most} a night`).toBeLessThanOrEqual(row.most);
      for (const e of mine) expect({ kind: e.kind, source: e.source, key: e.key }).toEqual({ kind: "line", source: `${row.man}.mouth`, key: `wordless:${row.man}` });
      for (const f of [`public/audio/mp3/voice/${id}.mp3`, `public/audio/opus/voice/${id}.ogg`]) {
        expect(existsSync(f), f).toBe(true);
        expect(statSync(f).size, f).toBeGreaterThan(1000);
      }
    }
    // No row of F1 outside the faces' own list is started by this key: a row with no file is never said.
    expect(world.sound.events.filter((e) => String(e.key).startsWith("wordless:") && !ids.has(e.id))).toEqual([]);
  }, 600000);
});
