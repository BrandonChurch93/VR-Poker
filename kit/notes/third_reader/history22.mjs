#!/usr/bin/env node
// THE HISTORY OF THE 22 UNSPOKEN PERFORMANCES, WRITTEN FROM THE PROOF AND FROM NOTHING ELSE
// (the lead's B8034 (2), Dec 15, 2026, and B9155, Dec 16, 2026).
// B9155: "The performance is its own part, allowed to be non-speaking if and only if it has a real track, is actually
// played in the game with measurable ALL/OFF/ZERO/NONE above the mouth (no fabricated mouth or sound), and is reached
// on an authentic public-event cue. No artificial markers eligible; keep [the] sound rows entirely distinct."
// It reads the record of kit/notes/third_reader/backed22.ts (backed22.json) and the register (parts/PARTS.json),
// and for each of the 22 rows `<unit>.performance.F1.NN` writes down the history entry the proof allows:
//   built      only if the proof ran on a packed route, on a commit it names, and the row is file-backed there on a
//              cue the game gave (a plain night, a night on which the player was waited for, or a real hit made by
//              scripted hands with no event put in and no state written: the lead's B9163);
//   stand-in   otherwise, with the reasons the proof printed.
// It NEVER writes the register. It writes, under the out folder: entries.json, entries.tsv and, with --copy, a
// copy of the register with the 22 entries added (PARTS.proposed.json), for the one who is asked to apply it.
// A row of unit `sound` is never read for change, never written, and is counted only to say so.
// Run: node kit/notes/third_reader/history22.mjs --proof out/third_reader/backed22/backed22.json [--register parts/PARTS.json] [--out out/third_reader/history22] [--copy] [--by NAME]
// Exit 0 when the entries were written; 1 when the proof or the register is not what this reads.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const arg = (name, otherwise = null) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? otherwise : (process.argv[i + 1] ?? otherwise); };
const ROOT = resolve(process.env.REPO ?? ".");
const PROOF = resolve(arg("proof", join(ROOT, "out/third_reader/backed22/backed22.json")));
const REGISTER = resolve(arg("register", join(ROOT, "parts/PARTS.json")));
const OUT = resolve(arg("out", join(ROOT, "out/third_reader/history22")));
const BY = arg("by", "whole_read_third_reader");
const COPY = process.argv.includes("--copy");
const IDS = ["F1.07", "F1.09", "F1.10", "F1.11", "F1.12", "F1.13", "F1.14", "F1.15", "F1.17", "F1.21", "F1.28", "F1.30", "F1.36", "F1.37", "F1.38", "F1.39", "F1.40", "F1.41", "F1.42", "F1.43", "F1.44", "F1.46"];
const GAME_CUES = ["natural", "natural, the player waited for", "a real hit made by scripted hands"];
const SELECTOR = { face: "faceActAdds (src/faces/acts.ts)", witness: "witnessAt (src/faces/witness.ts)", body: "bodyActAt (src/faces/body-act.ts)" };
const stop = (words) => { console.error(`[history22] ${words}`); process.exit(1); };
const git = (...a) => { try { return execFileSync("git", a, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return ""; } };
const lineOf = (path, words) => { if (!existsSync(join(ROOT, path))) return null; const i = readFileSync(join(ROOT, path), "utf8").split("\n").findIndex((l) => l.includes(words)); return i < 0 ? null : i + 1; };

if (!existsSync(PROOF)) stop(`no proof at ${PROOF}: run kit/notes/third_reader/backed22.ts first`);
const proof = JSON.parse(readFileSync(PROOF, "utf8"));
const register = JSON.parse(readFileSync(REGISTER, "utf8"));
if (OUT === resolve(ROOT, "parts") || resolve(OUT, "PARTS.proposed.json") === REGISTER) stop("the out folder is the register's: refused");
if (!proof.answer || !proof.route || IDS.some((id) => !proof.answer[id])) stop("the proof does not answer for all 22 ids");
const commit = proof.commit;
if (!/^[0-9a-f]{40}$/.test(commit ?? "")) stop("the proof names no commit");

// The clock, Mountain Time, read now.
const at = (() => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/Boise", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return `${p.month} ${p.day}, ${p.year}, ${p.hour}:${p.minute} ${p.dayPeriod} MT`;
})();

// Files whose track above the mouth is the same, value for value: said in each one's note.
const twins = {};
for (const id of IDS) { const d = proof.answer[id].file?.aboveDigest; if (d) (twins[d] ??= []).push(id); }
const giveLine = lineOf("src/faces/store.ts", "giveActFile(perf)");
const soundRows = register.rows.filter((r) => r.unit === "sound" && IDS.some((id) => r.id.endsWith(`.${id}`)));
const entries = {};
const table = ["row\tstate now\tstate the proof allows\tcue\tbegun\tticks ALL differs from OFF\tfirst named in src/faces by\tfile unchanged since the last entry\twhy not\tordinary use\tbegun on plain nights\tFace.act names it\tFace.act names another"];
const touched = [];
const ordinaryOf = {};
for (const id of IDS) {
  const a = proof.answer[id];
  const unit = String(a.man ?? "").toLowerCase();
  const rows = register.rows.filter((r) => r.id === `${unit}.performance.${id}`);
  if (rows.length !== 1) stop(`${id}: ${rows.length} rows named ${unit}.performance.${id} in the register`);
  const row = rows[0];
  if (row.unit === "sound" || row.group !== "performance") stop(`${row.id}: not a performance row`);
  if (row.files.length !== 1 || row.files[0] !== `public/faces/${id}.json`) stop(`${row.id}: its files are not public/faces/${id}.json alone`);
  const f = a.file ?? {};
  const packed = String(proof.route.route).startsWith("packed");
  const why = [...(a.whyNot ?? [])];
  if (!packed) why.push(`the proof ran on the ${proof.route.route} route, not a packed one`);
  if (!GAME_CUES.includes(a.cue) && !why.some((w) => w.includes("cue"))) why.push(a.cue === "none" ? "no cue of the game began it" : "its cue was set by the script, not by the game");
  if (f.trackedBlob !== f.blob) why.push("the file read is not shown to be the one tracked at the commit");
  const built = a.fileBacked === true && why.length === 0;
  // What changed since the row's last entry: the file's bytes, or only the code that plays it.
  const last = row.history[row.history.length - 1];
  const before = last?.commit ? git("rev-parse", `${last.commit}:public/faces/${id}.json`) : "";
  const unchanged = before ? before === f.blob : null;
  const first = git("log", "--format=%H", "--reverse", `-S"${id}"`, commit, "--", "src/faces/acts.ts", "src/faces/witness.ts", "src/faces/body-act.ts").split("\n")[0] || null;
  const moves = Object.entries(f.movesAboveTheMouth ?? {}).map(([n, v]) => `${n} to ${v}`).join(", ");
  const twin = (twins[f.aboveDigest] ?? []).filter((x) => x !== id);
  const fileWords = `(a) The file: public/faces/${id}.json, blob ${f.blob}${f.trackedBlob === f.blob ? " as tracked at the commit" : ", NOT shown tracked at the commit"}, ${f.bytes} bytes, ${f.frames} frames, silent ${f.silent}; above the mouth it moves ${moves || "nothing"}.`
    + (unchanged === true ? ` Its bytes are those of the entry before this one (${String(last.commit).slice(0, 10)}): the file is not new.` : unchanged === false ? ` Its bytes are not those of the entry before this one (${String(last.commit).slice(0, 10)}).` : "")
    + (twin.length ? ` Its track above the mouth is the same, value for value, as that of ${twin.join(", ")}.` : "");
  const ordinary = (a.begunOnPlainNights ?? 0) > 0 ? `it began ${a.begunOnPlainNights} times on plain nights (the made-up player playing every hand, nothing else set)`
    : (a.begunWithThePlayerWaitedFor ?? 0) > 0 ? `NO PLAIN NIGHT BEGAN IT; it began ${a.begunWithThePlayerWaitedFor} times on nights where the made-up player was stopped and started (the cue is the game's, the stopping is the script's)`
    : (a.begunUnderScriptedHands ?? 0) > 0 ? `NO PLAIN NIGHT BEGAN IT; it began ${a.begunUnderScriptedHands} times under hands this script moved (the hit is the game's)` : "NONE: no run of the game began it";
  const reachWords = `(b) The page: ${a.held ? `src/faces/store.ts:${giveLine} gives it to the registry from ${a.loadedFrom} (route ${proof.route.route}; at the button ${proof.route.button.held.includes(id) ? "held" : "not yet held"} with the later share held back, ${proof.route.refused.held.includes(id) ? "held" : "not held"} with the later share refused)` : "the registry does not hold it"}; `
    + `its selector is ${SELECTOR[a.kind]}${first ? `, and src/faces first names the id in ${first.slice(0, 10)}` : ""}. `
    + `Cue: ${a.cue}${(a.whereBegun ?? []).length ? ` (${a.whereBegun.join("; ")})` : ""}. `
    + `Of ${a.ticks ?? 0} ticks on, the face with every file held differs above the mouth from the face with just this file off on ${a.onDiffers ?? 0}${a.peak ? ` (most ${Number(a.peak).toFixed(3)}, ${a.shape})` : ""}; with its file off it still moves on ${a.offStillMoves ?? 0}; with its curves at nothing the face differs from the file off on ${a.zeroNotOff ?? 0}; over the file's own most on ${a.over ?? 0}; the mouth differs on ${a.mouth ?? 0}; turning it off changed another on ${a.notAlone ?? 0}.`
    + (a.actNamed == null ? "" : ` The face the page draws (faceAt, as the men's own call) differs above the mouth on ${a.faceDiffers}; its act names this id on ${a.actNamed} ticks, another id on ${a.actOther} (a row before it in the order on the same tick; its curves are still added), none on ${a.actNone}, and this id with the file off on ${a.actOffNamed}.`)
    + ` Removal: just this file off, in the same world on the same tick (the registry emptied, every other file given back), and again with its curves at nothing. Ordinary use: ${ordinary}.`;
  const plain = a.begunOnPlainNights ?? 0, waited = a.begunWithThePlayerWaitedFor ?? 0, hands = a.begunUnderScriptedHands ?? 0;
  const ordinaryUse = plain > 0 ? "a plain night" : waited > 0 ? "NOT ON A PLAIN NIGHT: only with the player waited for" : hands > 0 ? "NOT ON A PLAIN NIGHT: only under scripted hands" : "NONE";
  ordinaryOf[id] = { ordinaryUse, begunOnPlainNights: plain, begunWithThePlayerWaitedFor: waited, begunUnderScriptedHands: hands };
  const limits = "Not in this proof: there is no sound of it and the file's mouth is played by nothing (the sound rows are other rows and are not read here); pixels, a browser and a headset are UNKNOWN.";
  const note = built
    ? `Played, not spoken: built as a part of its own (B9155), by two proofs, both by script (B8034 (2)). ${fileWords} ${reachWords} ${limits}`
    : `Not built: ${why.join("; ")}. ${fileWords} ${reachWords} ${limits}`;
  const entry = { state: built ? "built" : "stand-in", at, by: `${BY} on the lead's rulings B8034 (2) and B9155, by kit/notes/third_reader/history22.mjs from the record of kit/notes/third_reader/backed22.ts`, commit, note };
  entries[row.id] = { stateNow: row.state, entry };
  touched.push(row.id);
  table.push([row.id, row.state, entry.state, a.cue, (a.whereBegun ?? []).join("; "), a.onDiffers ?? 0, first ? first.slice(0, 10) : "", unchanged === null ? "unknown" : unchanged ? "yes" : "no", built ? "" : why.join("; "), ordinaryUse, plain, a.actNamed ?? "", a.actOther ?? ""].join("\t"));
}
if (touched.length !== 22 || touched.some((id) => id.startsWith("sound."))) stop("the rows are not the 22 performance rows");

mkdirSync(OUT, { recursive: true });
const record = { at, commit, proof: PROOF, register: REGISTER, route: proof.route.route, worlds: proof.worlds ?? null, soundRowsOfTheseIdsLeftAlone: soundRows.map((r) => r.id), built: touched.filter((id) => entries[id].entry.state === "built"), standIn: touched.filter((id) => entries[id].entry.state !== "built"), noPlainNight: IDS.filter((id) => ordinaryOf[id].begunOnPlainNights === 0), ordinaryOf, entries };
writeFileSync(join(OUT, "entries.json"), JSON.stringify(record, null, 1) + "\n");
writeFileSync(join(OUT, "entries.tsv"), table.join("\n") + "\n");
if (COPY) {
  const copy = JSON.parse(JSON.stringify(register));
  for (const r of copy.rows) if (entries[r.id]) { r.state = entries[r.id].entry.state; r.history.push(entries[r.id].entry); }
  const changedOthers = copy.rows.filter((r, i) => !entries[r.id] && JSON.stringify(r) !== JSON.stringify(register.rows[i])).length;
  if (changedOthers) stop(`${changedOthers} other rows would change: refused`);
  writeFileSync(join(OUT, "PARTS.proposed.json"), JSON.stringify(copy, null, 1) + "\n");
}
console.log(table.join("\n"));
console.log(`[history22] no plain night began: ${record.noPlainNight.map((id) => `${id} (${ordinaryOf[id].ordinaryUse.replace("NOT ON A PLAIN NIGHT: ", "")})`).join("; ") || "none"}`);
console.log(`[history22] at ${at}; commit ${commit}; route ${proof.route.route}; the proof allows built for ${record.built.length} of 22: ${record.built.map((x) => x.split(".").slice(-2).join(".")).join(" ") || "none"}`);
console.log(`[history22] stand-in ${record.standIn.length}: ${record.standIn.map((x) => x.split(".").slice(-2).join(".")).join(" ") || "none"}`);
console.log(`[history22] voice rows of these ids in unit sound, not read for change and not written: ${soundRows.length}; no other sound row is looked at; the register was not written${COPY ? `; a copy with the entries is ${join(OUT, "PARTS.proposed.json")}` : ""}`);
