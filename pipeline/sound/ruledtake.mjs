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
import { RULED_TAKES, placedByRuling } from "./lib/retime.mjs";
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
