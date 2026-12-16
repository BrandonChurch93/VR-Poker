// FIVE MORE OF THE MEN'S WORDLESS SOUNDS, HEARD IN WHOLE NIGHTS (src/faces/wordless.ts, the faces'; the lead's mail
// of Dec 16, 2026, 12:01 AM MT: "run the register proof across your measured nights for the file-backed performance
// rows"; his B8096 and B8099: a row is taken only with proven runtime routing and nonempty real files).
//
// WHAT IS ASKED: on the lead's joined gameplay 0fb961bf5483 (the faces' new wants, windows and holds, and the row
// F1.27), two nights of the page's own systems (night.first, the list read, the made-up player playing on, each to
// its end) write a play row of world.sound.events for five rows of F1 that ship a voice file and that no night of
// the tree before started: seed 8 for F1.06, F1.27 and F1.45, seed 7 for F1.19 and F1.20. Each from its man's mouth,
// under his wordless key, no more often than the row's `most`; at least one start of each is not cut short (no stop
// row of his key before the file's stated length has run); the face's own log (wordlessOf) holds the same row for
// that tick; each row's two voice files are on disk and not empty, and its face file names the same row and length. Nothing is handed to a night: every happening is the
// game's own.
//
// THE NIGHTS NAMED ANEW, Dec 16, 2026 (the lead's B8468: "finish the two wordless reds"). Since the lead's exact
// holds of the wordless sounds (86e4fc421: a sound is held where the next line or step is due inside it) seed 7 no
// longer starts F1.20 (MEASURED: held at 17,312 by the line due then, at 17,313 by the happening) and seed 9 no
// longer starts F1.29 (tests/sound.wordlessnight.test.ts asked it there). Both are still heard in whole nights of
// the same rules (MEASURED, seeds 1 to 12, each to its end: F1.20 in 2 nights, seeds 1 and 5; F1.29 in 7 nights, 11
// times; F1.19 in seeds 1, 7 and 9). So seed 1 is named for F1.19 and F1.20, and F1.29 is asked here of seed 8, the
// night this file already plays. Every bar stands as it stood; no rule of the faces' is changed.
//
// This checks the event log and the files, not the page, speakers or listening quality.
// The ticks are printed as measures and not pinned: the nights are the lead's to pin. Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, statSync } from "node:fs";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { ROWS, wordlessOf } from "../src/faces/wordless";
import { readTheList } from "../src/sound/testing/listread";

const hz = config.clock.tickHz;
const NIGHTS: readonly { seed: number; ids: readonly string[] }[] = [
  { seed: 8, ids: ["F1.06", "F1.27", "F1.45", "F1.29"] },
  { seed: 1, ids: ["F1.19", "F1.20"] },
];

describe("five more wordless sounds, each in a whole night", () => {
  for (const want of NIGHTS) {
    it(`night.first seed ${want.seed} starts ${want.ids.join(", ")}, each from its man's mouth, each with its files`, async () => {
      const list = await readTheList();
      expect(list.timed, "the shipped list was read").toBe("the list read");
      const night = startNight({ preset: "night.first" as never, seed: want.seed, mode: "capture", autoplay: true });
      const world = night.engine.world as World;
      for (let n = 0; n < 400000 && !world.game.over; n += 200) night.engine.step(200);
      expect(world.game.over, "a complete night, not a sample stopped by the time limit").toBeTruthy();
      const events = world.sound.events;
      const faced = new Set(wordlessOf(world).map((r) => `${r.id} ${r.man} ${r.tick - 1}`));
      const said: string[] = [];
      for (const id of want.ids) {
        const row = ROWS.find((r) => r.id === id)!;
        const key = `wordless:${row.man}`;
        const mine = events.filter((e) => e.id === id && e.action === "play");
        expect(mine.length, `${id} (${row.man}: ${row.text}; on ${row.on})`).toBeGreaterThan(0);
        expect(mine.length, `${id}, at most ${row.most} a night`).toBeLessThanOrEqual(row.most);
        let whole = 0;
        const ran: string[] = [];
        for (const e of mine) {
          expect({ kind: e.kind, source: e.source, key: e.key }).toEqual({ kind: "line", source: `${row.man}.mouth`, key });
          expect(faced.has(`${id} ${row.man} ${e.tick}`), `${id} on tick ${e.tick}: the face's log holds it`).toBe(true);
          const stop = events.find((x) => x.key === key && x.action === "stop" && x.tick >= e.tick && x.tick < e.tick + Math.ceil(row.seconds * hz));
          if (!stop) whole++;
          ran.push(`${e.tick}${stop ? ` (cut ${stop.tick - e.tick} ticks in)` : ""}`);
        }
        expect(whole, `${id}: a start that runs its stated ${row.seconds} s with no stop row`).toBeGreaterThan(0);
        for (const f of [`public/audio/mp3/voice/${id}.mp3`, `public/audio/opus/voice/${id}.ogg`]) {
          expect(existsSync(f), f).toBe(true);
          expect(statSync(f).size, f).toBeGreaterThan(1000);
        }
        // The face's own file of the row (the men's; a short sound's is a few hundred bytes): it names the row, his
        // man and frames for the same length.
        const face = JSON.parse(readFileSync(`public/faces/${id}.json`, "utf8")) as { id: string; man: string; frames: number; seconds: number };
        expect({ id: face.id, man: face.man, seconds: face.seconds }).toEqual({ id, man: row.man, seconds: row.seconds });
        expect(face.frames).toBeGreaterThan(0);
        said.push(`${id} at ${ran.join(", ")}`);
      }
      console.log(`MEASURED night.first seed ${want.seed}, the list read, over by tick ${world.tick}: ${said.join("; ")}`);
    }, 600000);
  }
});
