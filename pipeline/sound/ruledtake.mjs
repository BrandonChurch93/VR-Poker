#!/usr/bin/env node
// The lead's ruling B2143 (2), Dec 6, 2026: "No row is passed over." A row of his list whose two takes both
// missed a check of its words has no cut under audio/voice/cuts/, so the ledger's road ships neither take. He names the
// take ("A6.53 (take 2, the one without the doubled word)", "G4.24 (the better of its two takes by the tools)");
// this copies that take's cut, as its measuring cut it, into audio/voice/cuts/ with a `ruledTake` field.
// `sound.mjs ship --piece <row>` then lets it through (lib/retime.mjs, shipsByRuledTake) and the list names it
// listen-first with what the tools wrote of it (listenfirst.mjs).
//
//   node pipeline/sound/ruledtake.mjs --row A6.53          writes the cut and its record
//   node pipeline/sound/ruledtake.mjs --row A6.53 --look   prints what it would write
//
// No call is made, no credits are spent, and the ledger is only READ: the verdict it holds of the take stands.
// No sample is changed: the cut is the one `scene --rest <row> --measure` made of the take (the work folder,
// not in git; on a machine without it, measure the take again first). Nobody in the build can hear: what a
// hearing "wrote" is the word of a speech-to-text tool (STATED); which words are said is UNKNOWN.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { readLedger } from "./lib/ledger.mjs";
import { RULED_TAKES, FIRST_TAKES, missedOnWords, placedByRuling } from "./lib/retime.mjs";
import { restCutOf } from "./halves.mjs";
import { readData } from "./hear.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const rel = (x) => path.relative(root, x);
const sha = (file) => createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const flag = (n) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? null : process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : true; };
const fail = (m) => { console.error(m); process.exit(1); };

/** The check a take's ledger row says it missed, as written there. Pure. */
export const missedOf = (note) => (/check not passed: ([^;]*)/.exec(note.slice(Math.max(0, note.lastIndexOf("check not passed")))) ?? [])[1]?.trim() ?? null;

if (import.meta.url === `file://${process.argv[1]}`) {
  const id = flag("row");
  if (!id || id === true) fail("Needs --row <row id>.");
  const cutsDir0 = path.join(root, "audio/voice/cuts");
  // The lead's ruling B2143 (4): a first take bought on his (3) that missed on its words and on nothing else.
  // The ledger names it: one row of the unit, made on B2143 (3), not passed; the unit's cut of this row is in the
  // work folder. A row with a cut in audio/voice/cuts/ already is left alone.
  const firstOf = () => {
    const rows = readLedger(path.join(root, "audio/LEDGER.csv")).filter((r) => r.kind === "voice" && r.note.includes(FIRST_TAKES.ledgerReason) && /\bkept \S+\.take1\.wav/.test(r.note));
    const row = rows.find((r) => fs.existsSync(restCutOf(`${r.row_id}.take1`, id)));
    if (!row) return null;
    const unit = row.row_id;
    const stem = `${unit}.take1`;
    const all = readLedger(path.join(root, "audio/LEDGER.csv")).filter((r) => r.kind === "voice" && r.row_id === unit);
    if (all.length !== 1) fail(`${id}: the ledger holds ${all.length} rows of its unit ${unit}; the ruling is of a unit with one take. Nothing was done.`);
    const missed = missedOf(row.note);
    if (!missed) fail(`${id}: the ledger does not say the take ${stem} missed a check: the ledger's road ships it. Nothing was done.`);
    if (!missedOnWords(missed)) fail(`${id}: the take ${stem} missed "${missed}", which is not a miss on its words alone (${FIRST_TAKES.wordsChecks.join("; ")}): it ships nothing and is named to the lead. Nothing was done.`);
    if (fs.existsSync(path.join(cutsDir0, `${id}.json`)) && !JSON.parse(fs.readFileSync(path.join(cutsDir0, `${id}.json`), "utf8")).ruledTake) fail(`${id} has a cut in audio/voice/cuts/ that this road did not write. Nothing was done.`);
    const from = restCutOf(stem, id);
    if (!fs.existsSync(from.replace(/\.json$/, ".wav"))) fail(`${id}: the cut of its take ${stem} has no sound file in the work folder (${rel(from)}). Nothing was done.`);
    const cut = JSON.parse(fs.readFileSync(from, "utf8"));
    if (cut.id !== id || cut.take !== stem) fail(`${id}: the cut in the work folder is not of the take ${stem}. Nothing was done.`);
    const data = readData();
    const key = sha(from.replace(/\.json$/, ".wav"));
    const wrote = ["small.en", "medium.en"].map((m) => ({ model: m, text: data.heard[`${key}:${m}`]?.text ?? null }));
    const scriptRow = JSON.parse(fs.readFileSync(path.join(root, "script/lines.json"), "utf8")).find((l) => l.id === id);
    const heard = `The row "${scriptRow.spoken ?? scriptRow.text}"; ${wrote.map((w) => (w.text === null ? `${w.model}'s hearing of these bytes is not kept` : `${w.model} wrote "${w.text}"`)).join("; ")}`;
    const why = unit === id ? "the one take of this line, made alone" : `the one take of the scene ${unit}, which holds this row`;
    const record = { ...cut, ruledTake: { rule: FIRST_TAKES.rule, take: stem, why, missed, heard, ledgerRow: row.time_mt ?? null, sha256: key.slice(0, 16), note: "The one take of this row's call missed a check of its words (the ledger's verdict of the take stands as written). The lead's ruling ships it listen-first with no second take now; nothing was charged by the placing. Nobody in the build has heard it: UNKNOWN which words are said." } };
    return { record, from, key, stem, missed, heard };
  };
  if (!RULED_TAKES.rows[id]) {
    const f = firstOf();
    if (!f) fail(`${id} is not a row the lead's ruling names a take for (${Object.keys(RULED_TAKES.rows).join(", ")}; ${RULED_TAKES.rule}), and no first take made on ${FIRST_TAKES.ledgerReason} holds a cut of it in the work folder (${FIRST_TAKES.rule}). Nothing was done.`);
    if (flag("look")) { console.log(JSON.stringify({ ...f.record, characters: undefined }, null, 1)); process.exit(0); }
    fs.copyFileSync(f.from.replace(/\.json$/, ".wav"), path.join(cutsDir0, `${id}.wav`));
    fs.writeFileSync(path.join(cutsDir0, `${id}.json`), JSON.stringify(f.record, null, 1) + "\n");
    console.log(`${id}: the cut of its first take ${f.stem} (${f.record.seconds} s, sha256 ${f.key.slice(0, 16)}) lies in ${rel(cutsDir0)}/ with the ruling beside it (${FIRST_TAKES.rule}). Missed, as the ledger says: ${f.missed}. ${f.heard} (STATED by tools). No call, no credits, the ledger not written. Next: node pipeline/sound/sound.mjs ship --piece ${f.record.piece}`);
    process.exit(0);
  }
  const named = RULED_TAKES.rows[id];
  if (!placedByRuling(id) || !named) fail(`${id} is not a row the lead's ruling names a take for (${Object.keys(RULED_TAKES.rows).join(", ")}; ${RULED_TAKES.rule}). Nothing was done.`);
  const cutsDir = path.join(root, "audio/voice/cuts");
  const from = restCutOf(named.take, id);
  if (!fs.existsSync(from) || !fs.existsSync(from.replace(/\.json$/, ".wav"))) fail(`${id}: the cut of its take ${named.take} is not in the work folder (${rel(from)}); the work folder is made on the machine that measured the take and is not in git. Nothing was done.`);
  const row = readLedger(path.join(root, "audio/LEDGER.csv")).find((r) => r.row_id === id && r.kind === "voice" && new RegExp(`\\bkept ${named.take.replace(/\./g, "\\.")}\\.wav`).test(r.note));
  if (!row) fail(`${id}: the ledger holds no row of the take ${named.take}. Nothing was done.`);
  const missed = missedOf(row.note);
  if (!missed) fail(`${id}: the ledger does not say its take ${named.take} missed a check: the ledger's road ships it. Nothing was done.`);
  const cut = JSON.parse(fs.readFileSync(from, "utf8"));
  if (cut.id !== id || cut.take !== named.take || cut.made !== "one line alone") fail(`${id}: the cut in the work folder is not the take ${named.take} of this line made alone. Nothing was done.`);
  const take = JSON.parse(fs.readFileSync(path.join(root, "audio/voice/source", `${named.take}.json`), "utf8"));
  // What each hearing wrote of this cut, read off the kept hearings by the cut's own bytes (no tool is run here).
  const data = readData();
  const key = sha(from.replace(/\.json$/, ".wav"));
  const wrote = ["small.en", "medium.en"].map((m) => ({ model: m, text: data.heard[`${key}:${m}`]?.text ?? null }));
  const scriptRow = JSON.parse(fs.readFileSync(path.join(root, "script/lines.json"), "utf8")).find((l) => l.id === id);
  const heard = `The row "${scriptRow.spoken ?? scriptRow.text}"; ${wrote.map((w) => (w.text === null ? `${w.model}'s hearing of these bytes is not kept` : `${w.model} wrote "${w.text}"`)).join("; ")}`;
  const record = {
    ...cut,
    ruledTake: { rule: RULED_TAKES.rule, take: named.take, why: named.why, missed, heard, ledgerRow: row.time_mt ?? null, sha256: key.slice(0, 16), note: "Both takes of this row missed a check of its words and no third take is bought. The lead placed the row from this take, listen-first; the ledger's verdict of the take stands as written and nothing was charged. Nobody in the build has heard it: UNKNOWN which words are said." },
    ...(take.settings_sent ? { madeWith: { rule: "the lead's mails B766 (1) and B777 (2), Dec 5, 2026", settings: take.settings_sent, readBack: take.settingsReadBack?.historyItemSettings ?? null, same: take.settingsReadBack?.same ?? null } } : {}),
  };
  if (flag("look")) { console.log(JSON.stringify({ ...record, characters: undefined }, null, 1)); process.exit(0); }
  fs.copyFileSync(from.replace(/\.json$/, ".wav"), path.join(cutsDir, `${id}.wav`));
  fs.writeFileSync(path.join(cutsDir, `${id}.json`), JSON.stringify(record, null, 1) + "\n");
  console.log(`${id}: the cut of its take ${named.take} (${cut.seconds} s, sha256 ${key.slice(0, 16)}) lies in ${rel(cutsDir)}/ with the ruling beside it. Missed, as the ledger says: ${missed}. ${heard} (STATED by tools). No call, no credits, the ledger not written. Next: node pipeline/sound/sound.mjs ship --piece ${id}`);
}
