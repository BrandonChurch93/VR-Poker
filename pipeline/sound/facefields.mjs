#!/usr/bin/env node
// node pipeline/sound/facefields.mjs [--write]
// The two fields the faces read beside a row with no word: `bursts` and `level30` (the lead's mails B612 (5) and
// B622 (5), Dec 5, 2026). No call, no credit: each is MEASURED from the cut under audio/voice/cuts/.
// For every row whose record says it has no spoken word (timing.state "no words"), the fields are written into
// audio/voice/cuts/<id>.json and, where the row is in the list of what ships, into the `.json` beside its file in
// each set (public/audio/<set>/voice/<id>.json), which is that record's copy. Nothing else of a record changes.
// Without --write it says what it would write. `ship` calls `writeFaceFields` for each row it ships, so a wordless
// row cut from now on carries them too.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { decode } from "./lib/files.mjs";
import { faceFields, isWordlessRecord } from "./lib/noword.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const cutsDir = path.join(root, "audio/voice/cuts");
const shipDir = path.join(root, "public/audio");

/** The ids of the rows with no word that have a cut, in the script's order of ids. */
export const wordlessIds = (dir = cutsDir) =>
  fs.readdirSync(dir).filter((n) => n.endsWith(".json")).map((n) => n.slice(0, -5))
    .filter((id) => fs.existsSync(path.join(dir, `${id}.wav`)) && isWordlessRecord(JSON.parse(fs.readFileSync(path.join(dir, `${id}.json`), "utf8"))))
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));

const sets = (ship) => (fs.existsSync(ship) ? fs.readdirSync(ship).filter((n) => fs.existsSync(path.join(ship, n, "voice"))) : []);

/**
 * Writes the two fields into one row's record and its copies. Returns { id, wordless, changed: [files], bursts, numbers }.
 * A row with words is left alone. `write` false changes nothing.
 */
export const writeFaceFields = (id, { write = true, dir = cutsDir, ship = shipDir } = {}) => {
  const file = path.join(dir, `${id}.json`);
  const record = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!isWordlessRecord(record)) return { id, wordless: false, changed: [] };
  const cut = decode(path.join(dir, `${id}.wav`));
  const fields = faceFields(cut.mono, cut.rate);
  const changed = [];
  const put = (f) => {
    const before = fs.readFileSync(f, "utf8");
    const after = JSON.stringify({ ...JSON.parse(before), ...fields }, null, 1);
    if (after !== before) { changed.push(path.relative(root, f)); if (write) fs.writeFileSync(f, after); }
  };
  put(file);
  for (const set of sets(ship)) { const f = path.join(ship, set, "voice", `${id}.json`); if (fs.existsSync(f)) put(f); }
  return { id, wordless: true, changed, seconds: cut.seconds, bursts: fields.bursts.length, numbers: fields.level30.length };
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const write = process.argv.includes("--write");
  for (const id of wordlessIds()) {
    const r = writeFaceFields(id, { write });
    console.log(`${id}: ${r.seconds.toFixed(2)} s, ${r.bursts} burst${r.bursts === 1 ? "" : "s"}, ${r.numbers} numbers of level30; ${r.changed.length ? `${write ? "written" : "would write"}: ${r.changed.join(", ")}` : "as it stands"}`);
  }
}
