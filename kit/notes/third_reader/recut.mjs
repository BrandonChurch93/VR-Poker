// recut.mjs AT: the register edit of the lead's B8034, as one change to parts/PARTS.json. Run from the repo root.
// A row is written built only with both proofs: (a) the file is real (proof.mjs), (b) the page reaches it
// (sounds of the game: src/sound/testing/played.mjs; voice and faces: reach.ts). A row with (a) and not (b) stays
// stand-in with one entry, made, not played, and the unit that owns the wiring. The shop's sounds and the music are
// read from playedshop.json, the --json of the sound builder's src/sound/testing/playedshop.mjs run at the commit
// playedshop.lines.json names; each line of code it stands on must read the same in this tree, or the row is
// UNKNOWN and stays stand-in. standInHash is never touched.
// Every other line is written back byte for byte. The counts are then made again by node parts/make-parts.mjs.
import { readFileSync, writeFileSync } from "node:fs";
import { playedTable, gameRows, readTree, readPapers, readPlan } from "../../../src/sound/testing/played.mjs";
const at = process.argv[2];
if (!/^[A-Z][a-z]{2} \d{1,2}, \d{4}, \d{1,2}:\d{2} [AP]M MT$/.test(at ?? "")) throw new Error("give the time read from the clock, as: Dec 15, 2026, 12:40 AM MT");
const here = "kit/notes/third_reader/";
const proof = JSON.parse(readFileSync(here + "proof.pass.json", "utf8"));
const reach = JSON.parse(readFileSync(here + "reach.json", "utf8"));
const tsv = (f) => readFileSync(f, "utf8").trim().split("\n").slice(1).map((l) => l.split("\t"));
const sound = new Map(), faces = new Map();
for (const c of tsv(here + "proof.sound.tsv")) (sound.get(c[0]) ?? sound.set(c[0], []).get(c[0])).push(c);
for (const c of tsv(here + "proof.faces.tsv")) faces.set(c[0], c);
const table = playedTable(gameRows(), readTree(), readPapers(), readPlan());
const game = new Map(table.rows.map((r) => ["sound." + r.id, r]));
const shop = JSON.parse(readFileSync(here + "playedshop.json", "utf8"));
const shopLines = JSON.parse(readFileSync(here + "playedshop.lines.json", "utf8"));
const shopRow = new Map(shop.rows.map((r) => [r.part, r]));
const sameHere = (s) => { const m = /^(.*):(\d+)$/.exec(s); try { return m && readFileSync(m[1], "utf8").split("\n")[m[2] - 1] === shopLines.lines[s] && shopLines.lines[s] != null; } catch { return false; } };
const speaker = new Map(JSON.parse(readFileSync("script/lines.json", "utf8")).map((l) => [l.id, String(l.speaker).toLowerCase()]));
const by = "whole_read_third_reader on the lead's ruling B8034 (2) to (5), by kit/notes/third_reader/recut.mjs: proof (a) from proof.mjs, proof (b) from src/sound/testing/played.mjs and kit/notes/third_reader/reach.ts";
const fileNote = (row) => {
  if (row.unit === "sound") {
    const c = sound.get(row.id); const peaks = c.map((x) => Number(x[4]));
    return `the row's item of public/audio/manifest.json ships ${c.length} files (each piece as .ogg and .mp3); each is tracked at the commit, decodes by ffmpeg (${c.reduce((s, x) => s + Number(x[2]), 0).toFixed(2)} s in all) and is not silent (peaks ${Math.min(...peaks).toFixed(1)} to ${Math.max(...peaks).toFixed(1)} dBFS)`;
  }
  const c = faces.get(row.id);
  return `${c[1]} is tracked at the commit, parses, holds ${c[2]} frames and ${c[3]} curves, ${c[4]} of them moving`;
};
const lines = readFileSync("parts/PARTS.json", "utf8").split("\n");
const out = ["id\tunit\tgroup\tanswer\towner\treading"];
const count = {};
let n = 0;
for (const [i, line] of lines.entries()) {
  if (!line.startsWith('  {"id":')) continue;
  const comma = line.endsWith(",") ? "," : "";
  const body = line.slice(2, line.length - comma.length);
  const row = JSON.parse(body);
  if (JSON.stringify(row) !== body) throw new Error(`row ${row.id} is not in the register's own form`);
  const files = proof.rows[row.id];
  if (!files) continue;
  if (row.state !== "stand-in" || row.files.length) throw new Error(`row ${row.id} is not an untouched stand-in`);
  let answer, owner, reading;
  if (game.has(row.id)) {
    const g = game.get(row.id);
    if (g.plays.length) { answer = "built"; owner = row.unit; reading = `a line of code plays it: ${g.plays.map((p) => `${p.file}:${p.line} (${p.how})`).join("; ")}, as npm run sound:played reads the code`; }
    else if (g.plan) { answer = "made, not played"; owner = g.plan.unit ?? g.plan.units.join("+"); reading = `no line of code plays it (npm run sound:played: planned). src/sound/plan.json gives the wiring to: ${g.will}`; }
    else { answer = "made, not played"; owner = "UNKNOWN"; reading = "no line of code plays it and src/sound/plan.json names no unit for it"; }
  } else if (row.unit === "sound" && row.group === "voice") {
    const ok = reach.pass[row.id]; answer = ok ? "built" : "made, not played"; reading = ok ?? reach.fail[row.id];
    owner = ok ? row.unit : (speaker.get(row.id.slice("sound.voice.".length)) ?? "UNKNOWN");
    if (!reading) throw new Error(`reach.ts has no answer for ${row.id}`);
  } else if (row.unit === "sound") {
    const g = shopRow.get(row.id); owner = row.group === "music" ? "sound" : "shop";
    const tool = `src/sound/testing/playedshop.mjs of the sound builder, run at ${shopLines.commit.slice(0, 10)} (agent/sound-finish; the tool is not on this line yet)`;
    if (!g) { answer = "unknown"; reading = `${tool} has no row for it`; }
    else if (g.verdict === "PLAYED" && g.plays.length && g.plays.every(sameHere)) { answer = "built"; reading = `a line of code plays it: ${g.plays.join(", ")}, as ${tool} reads the code; each of those lines reads the same in this tree`; }
    else if (g.verdict === "PLAYED") { answer = "unknown"; reading = `${tool} names ${g.plays.join(", ")}, but not every one of those lines reads the same in this tree`; }
    else if (g.verdict === "MADE, NOT PLAYED") { answer = "made, not played"; reading = `no line of code plays it, as ${tool} reads the code`; }
    else { answer = "unknown"; reading = `${tool} says ${g.verdict}, which the files here do not bear out`; }
  } else {
    const ok = reach.pass[row.id]; answer = ok ? "built" : "made, not played"; owner = row.unit; reading = ok ?? reach.fail[row.id];
    if (!reading) throw new Error(`reach.ts has no answer for ${row.id}`);
  }
  const a = fileNote(row);
  let note;
  if (answer === "built") note = `Built by two proofs, both by script. (a) The file is real: ${a}. (b) The page reaches it: ${reading}. READ in code, not heard and not seen in a night.`;
  else if (answer === "made, not played") note = `Made, not played; stays a stand-in. (a) The file is real: ${a}. (b) The page does not reach it: ${reading}. The wiring is owed by: ${owner}.`;
  else note = `Made, reach UNKNOWN; stays a stand-in. (a) The file is real: ${a}. (b) UNKNOWN: ${reading}.`;
  row.state = answer === "built" ? "built" : "stand-in"; row.files = [...files].sort();
  row.history.push({ state: row.state, at, by, commit: proof.commit, note });
  lines[i] = "  " + JSON.stringify(row) + comma; n++;
  const k = row.unit; (count[k] ??= {})[answer] = (count[k][answer] ?? 0) + 1;
  out.push([row.id, row.unit, row.group, answer, owner, reading].join("\t"));
}
if (n !== Object.keys(proof.rows).length) throw new Error(`${n} rows written, ${Object.keys(proof.rows).length} proven`);
writeFileSync("parts/PARTS.json", lines.join("\n"));
writeFileSync(here + "recut.tsv", out.join("\n") + "\n");
console.log(JSON.stringify({ rows: n, count }));
