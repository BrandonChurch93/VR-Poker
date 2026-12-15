// edit.mjs AT: writes built the rows of proof.pass.json in parts/PARTS.json (the lead's B8029, 2). Run from the repo root.
// Only those rows' lines change: state, files (sorted), one history entry; standInHash is not touched.
// Every other line is written back byte for byte. The counts are then made again by node parts/make-parts.mjs.
import { readFileSync, writeFileSync } from "node:fs";
const at = process.argv[2];
if (!/^[A-Z][a-z]{2} \d{1,2}, \d{4}, \d{1,2}:\d{2} [AP]M MT$/.test(at ?? "")) throw new Error("give the time read from the clock, as: Dec 15, 2026, 12:40 AM MT");
const proof = JSON.parse(readFileSync("kit/notes/third_reader/proof.pass.json", "utf8"));
const tsv = (f) => readFileSync(f, "utf8").trim().split("\n").slice(1).map((l) => l.split("\t"));
const sound = new Map(), faces = new Map();
for (const c of tsv("kit/notes/third_reader/proof.sound.tsv")) (sound.get(c[0]) ?? sound.set(c[0], []).get(c[0])).push(c);
for (const c of tsv("kit/notes/third_reader/proof.faces.tsv")) faces.set(c[0], c);
const by = "whole_read_third_reader on the lead's ruling B8029 (2), by kit/notes/third_reader/edit.mjs from the proof of kit/notes/third_reader/proof.mjs";
const lines = readFileSync("parts/PARTS.json", "utf8").split("\n");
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
  let note;
  if (row.unit === "sound") {
    const c = sound.get(row.id); const peaks = c.map((x) => Number(x[4]));
    note = `Proven by file, not by ear and not in a night: the row's item of public/audio/manifest.json ships ${c.length} files (each piece as .ogg and .mp3); each is tracked at the commit, decodes by ffmpeg (${c.reduce((s, x) => s + Number(x[2]), 0).toFixed(2)} s in all) and is not silent (peaks ${Math.min(...peaks).toFixed(1)} to ${Math.max(...peaks).toFixed(1)} dBFS). Whether a line of the code plays it is not measured here (src/sound/PLAYED.md).`;
  } else {
    const c = faces.get(row.id);
    note = `Proven by file, not by eye and not in a night: ${c[1]} is tracked at the commit, parses, holds ${c[2]} frames and ${c[3]} curves, ${c[4]} of them moving. That the head plays it in a night is not measured here.`;
  }
  row.state = "built"; row.files = [...files].sort();
  row.history.push({ state: "built", at, by, commit: proof.commit, note });
  lines[i] = "  " + JSON.stringify(row) + comma; n++;
}
if (n !== Object.keys(proof.rows).length) throw new Error(`${n} rows written, ${Object.keys(proof.rows).length} proven`);
writeFileSync("parts/PARTS.json", lines.join("\n"));
console.log(`${n} rows written built`);
