// VINCE'S FLAT "HM" (F1.18), HEARD IN A WHOLE NIGHT ON THE LEAD'S JOINED GAMEPLAY (the lead's word of Dec 15, 2026:
// "add a separate F1.18 probe from joined gameplay and move that row when verified").
//
// WHAT IS ASKED: one night of the page's own systems (night.first, seed 9, the list read, the made-up player playing
// on, to world.game.over) writes at least one play row of world.sound.events for F1.18, from Vince's mouth, under
// his wordless key, kind "line", no more often than the faces' row allows, and the row's two files are on disk and
// not empty. Nothing is handed to the night: the check that brings it is the game's own.
//
// WHAT THIS DOES NOT SHOW: the page, a speaker, how it sounds, or how long it is left to sound: the next row under
// the same key or mouth is printed as a measure (the faces' builder reports a man's own move line can cut it short).
// The ticks are printed and not pinned: the night is the lead's to pin. Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { existsSync, statSync } from "node:fs";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { ROWS } from "../src/faces/wordless";
import { readTheList } from "../src/sound/testing/listread";

describe("Vince's flat hm in a whole night", () => {
  it("night.first seed 9 starts F1.18 from Vince's mouth, with its files", async () => {
    const list = await readTheList();
    expect(list.timed, "the shipped list was read").toBe("the list read");
    const night = startNight({ preset: "night.first" as never, seed: 9, mode: "capture", autoplay: true });
    const world = night.engine.world as World;
    for (let n = 0; n < 400000 && !world.game.over; n += 200) night.engine.step(200);
    expect(world.game.over, "the night ran to its end").toBeTruthy();
    const row = ROWS.find((r) => r.id === "F1.18")!;
    expect({ man: row.man, on: row.on }).toEqual({ man: "Vince", on: "move: You check, Vince still in the hand" });
    const events = world.sound.events;
    const mine = events.filter((e) => e.id === "F1.18" && e.action === "play");
    const after = mine.map((p) => {
      const next = events.find((e) => e !== p && e.tick >= p.tick && events.indexOf(e) > events.indexOf(p) && (e.key === p.key || e.source === p.source));
      return next ? `${next.action} ${next.id} ${next.tick - p.tick} ticks on` : "none";
    });
    console.log(`MEASURED night.first seed 9, the list read, ended on tick ${world.tick}: F1.18 play at ${mine.map((e) => e.tick).join(", ") || "none"}; the next row at Vince's mouth or key: ${after.join("; ")}; the file is stated ${row.seconds} s`);
    expect(mine.length, `F1.18 (${row.text}; on ${row.on})`).toBeGreaterThan(0);
    expect(mine.length, `F1.18, at most ${row.most} a night`).toBeLessThanOrEqual(row.most);
    for (const e of mine) expect({ kind: e.kind, source: e.source, key: e.key }).toEqual({ kind: "line", source: "Vince.mouth", key: "wordless:Vince" });
    for (const f of ["public/audio/mp3/voice/F1.18.mp3", "public/audio/opus/voice/F1.18.ogg"]) {
      expect(existsSync(f), f).toBe(true);
      expect(statSync(f).size, f).toBeGreaterThan(1000);
    }
  }, 600000);
});
