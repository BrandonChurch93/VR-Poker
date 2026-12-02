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
