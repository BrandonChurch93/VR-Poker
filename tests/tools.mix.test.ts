// THE LIST'S LOUDNESS AGAINST THE MIXER'S OWN MEASURE (the manager's call M31; step 7 of the tools' hand-over).
// A bed and a loop are levelled by the loudness the list gives their piece. The list's maker measures it once,
// at ship. Here the mixer measures each shipped file of the first set again, by its own measure (`levelLufs`),
// and the two must stand under 1.5 dB apart, row by row.
// What is measured is what the number says it is (the manager's call M42, the lead's ruling B115):
//   - a piece without `lufsChannels`: one channel of the file, the fold, as the mixer loads it;
//   - a piece that says `lufsChannels: 2`: both channels of the file; and its `foldLufs` against the fold.
// Nobody in the build can hear: these are numbers read off the shipped files.
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript helper command
import { levelLufs } from "../tools/lib/mixer.mjs";
// @ts-expect-error plain JavaScript helper command
import { bedIdsOf, decode } from "../tools/lib/loader.mjs";
// @ts-expect-error plain JavaScript helper command
import { twoChannels } from "../tools/lib/cardvideo.mjs";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
/** The manager's bound of M31, in dB: the list against the mixer's own measure. */
const MAX_APART_DB = 1.5;
type Piece = { file: string; id: string; lufs?: number; lufsChannels?: number; foldLufs?: number; loop?: object | null };
type List = { sets: { first: { dir: string; ext: string } }; items: Record<string, { kind: string; pieces: Piece[] }> };

describe("the list's loudness of beds and loops against the mixer's own measure (M31)", () => {
  it("stands under 1.5 dB from what the mixer measures on the shipped file, each number read as it says it was", () => {
    const list: List = JSON.parse(readFileSync(join(repo, "public", "audio", "manifest.json"), "utf8"));
    const beds: Set<string> = bedIdsOf(repo);
    const { dir, ext } = list.sets.first;
    const rows: { id: string; what: string; listLufs: number; mixerLufs: number; apartDb: number }[] = [];
    const noNumber: string[] = [];
    let pieces = 0;
    for (const [id, item] of Object.entries(list.items)) {
      if (item.kind === "line" || item.kind === "music") continue;
      for (const p of item.pieces) {
        if (!beds.has(id) && !p.loop) continue;
        pieces++;
        if (typeof p.lufs !== "number") {
          noNumber.push(p.id);
          continue;
        }
        const file = join(repo, "public", "audio", dir, `${p.file}.${ext}`);
        expect(existsSync(file), `${p.id}: ${file} is on the list and not on disk`).toBe(true);
        const fold: number = levelLufs([decode(file)]).lufs;
        if (p.lufsChannels === undefined) {
          expect(p.foldLufs, `${p.id}: foldLufs without lufsChannels`).toBeUndefined();
          rows.push({ id: p.id, what: "one channel (the fold)", listLufs: p.lufs, mixerLufs: fold, apartDb: p.lufs - fold });
        } else {
          expect(p.lufsChannels, p.id).toBe(2);
          const both: number = levelLufs(twoChannels(file)).lufs;
          rows.push({ id: p.id, what: "both channels (lufsChannels 2)", listLufs: p.lufs, mixerLufs: both, apartDb: p.lufs - both });
          expect(typeof p.foldLufs, `${p.id}: a piece read over both channels keeps the fold's number beside it`).toBe("number");
          rows.push({ id: p.id, what: "foldLufs against the fold", listLufs: p.foldLufs as number, mixerLufs: fold, apartDb: (p.foldLufs as number) - fold });
        }
      }
    }
    expect(rows.length).toBeGreaterThan(0);
    const widest = rows.reduce((a, b) => (Math.abs(b.apartDb) > Math.abs(a.apartDb) ? b : a));
    const marked = rows.filter((r) => r.what.startsWith("both"));
    console.log(`M31, MEASURED on the shipped files of the first set: ${pieces} pieces of beds and loops on the list; ${rows.length} numbers compared, ${noNumber.length} pieces with no loudness on the list${noNumber.length ? ` (${noNumber.join(", ")})` : ""}; the widest ${Math.abs(widest.apartDb).toFixed(2)} dB apart (${widest.id}, ${widest.what}: the list ${widest.listLufs}, the mixer ${widest.mixerLufs.toFixed(2)}); read over both channels: ${marked.length ? marked.map((r) => `${r.id} (the list ${r.listLufs}, the mixer ${r.mixerLufs.toFixed(2)})`).join(", ") : "none"}.`);
    for (const r of rows) expect(Math.abs(r.apartDb), `${r.id}, ${r.what}: the list ${r.listLufs}, the mixer ${r.mixerLufs.toFixed(2)}`).toBeLessThan(MAX_APART_DB);
    // A bed with no loudness on the list would be measured by each player for itself: every bed has one.
    for (const id of noNumber) expect(beds.has(id.replace(/\.\d+$/, "")) || beds.has(id), `${id} is a bed with no loudness on the list`).toBe(false);
  }, 120_000);
});

// THE MIXER'S BAND FOLLOWS THE GAME'S (Decision B173, the lead, Dec 2, 2026, 10:45 AM MT; its word of 10:56 AM MT
// for the row's `source`). The game's rule is `bandOf` of src/sound/player.ts. It is read here, never copied: for
// every row of sound/sounds.json and every item of the list, as each kind the log can give it and from each
// source, the mixer's `speakerBand` gives the band the game gives.
// @ts-expect-error plain JavaScript helper command
import { speakerBand, isTape } from "../tools/mix.mjs";
import { bandOf as gameBandOf } from "../src/sound/player";
import { TUNING as GAME_TUNING } from "../src/sound/tuning";

describe("the mixer's band is the game's, row by row and source by source (B173)", () => {
  const sounds = JSON.parse(readFileSync(join(repo, "sound", "sounds.json"), "utf8")).sounds as { id: string; kind: string; group: string }[];
  const list: List = JSON.parse(readFileSync(join(repo, "public", "audio", "manifest.json"), "utf8"));
  const SOURCES = [null, "radio", "thing:boombox", "thing:radio", "man:sal"];
  const KINDS = ["sound", "loop", "music", "line"];
  type Row = Parameters<typeof gameBandOf>[0];
  const game = (id: string, kind: string, source: string | null) => gameBandOf({ id, kind, source } as Row);

  it("gives the game's answer for every row of sound/sounds.json and every item of the list, from every source", () => {
    expect(sounds.length).toBeGreaterThan(100);
    const ids = new Set([...sounds.map((s) => s.id), ...Object.keys(list.items), "radio.made_up", "tape.made_up"]);
    let asked = 0;
    let banded = 0;
    for (const id of ids) {
      const own = [sounds.find((s) => s.id === id)?.kind, list.items[id]?.kind].filter((k): k is string => typeof k === "string");
      for (const kind of new Set([...own, ...KINDS])) {
        for (const source of SOURCES) {
          const mixers = speakerBand({ id, kind, source });
          expect(mixers, `${id} as ${kind} from ${source}`).toEqual(game(id, kind, source));
          asked++;
          if (mixers) banded++;
        }
        // A row of the log with no `source` at all (a log written before the field) is a row with none.
        expect(speakerBand({ id, kind }), `${id} as ${kind}, no source`).toEqual(game(id, kind, null));
      }
    }
    expect(asked).toBeGreaterThan(ids.size * SOURCES.length * 3);
    expect(banded).toBeGreaterThan(0);
  });

  it("the tape's band is for the tape's rows on the radio's bus; a hand on the machine gets none", () => {
    // Music played from a thing is the tape (Donnie's tape in the boombox): the tape's band, as in the game.
    const fromAThing = { id: "radio.apero_hour", kind: "music", source: "thing:boombox" };
    expect(isTape(fromAThing)).toBe(true);
    expect(speakerBand(fromAThing)).toEqual(GAME_TUNING.tapeBandHz);
    expect(speakerBand({ ...fromAThing, source: "radio" })).toEqual(GAME_TUNING.radioBandHz);
    expect(speakerBand({ ...fromAThing, source: null })).toEqual(GAME_TUNING.radioBandHz);
    expect(speakerBand({ id: "tape.donnie", kind: "music", source: null })).toEqual(GAME_TUNING.tapeBandHz);
    expect(speakerBand({ id: "tape.hiss", kind: "loop", source: null })).toEqual(GAME_TUNING.tapeBandHz);
    expect(speakerBand({ id: "bed.radio_static", kind: "loop", source: "radio" })).toEqual(GAME_TUNING.radioBandHz);
    // What the shop showed: these two are in the room, through no speaker, from any source.
    for (const id of ["tape.buttons", "tape.load"]) for (const source of SOURCES) expect(speakerBand({ id, kind: "sound", source }), `${id} from ${source}`).toBeNull();
    // Every row whose id starts `tape.` is of the group `shop`: no sampler of the other seven groups holds one.
    expect(sounds.filter((s) => s.id.startsWith("tape.")).map((s) => s.group)).toEqual(["shop", "shop", "shop"]);
  });
});
