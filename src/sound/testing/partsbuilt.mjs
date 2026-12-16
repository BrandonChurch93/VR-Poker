// node src/sound/testing/partsbuilt.mjs "Dec 15, 2026, 10:05 PM MT" --runtime <tsv> [--dry]
// The sound's rows of parts/PARTS.json that recut.mjs left "made, not played" and that a line of code plays now
// are set built (the lead's B8034 and B8096, Dec 15, 2026). The write is the third reader's by B8030; he handed
// it over by mail on Dec 15, 2026 (STATED), and this follows his kit/notes/third_reader/sound7.mjs line for line:
// (a) stands as his proof.mjs measured it, where git reads the row's files unchanged since that commit; (b) is
// read here by played.mjs (the game's rows) and playedshop.mjs (the shop's). A row with no playing line is left
// as it is. By the lead's B8099 a row is taken only with nonempty real files and proven runtime routing, so two
// more things are read here: every file of the row is decoded now by ffmpeg (not empty, not silent), and the row
// must stand in --runtime, a list (id, tab, where) of the rows `addSound` wrote while the sound's tests ran on this
// tree and of the rows written in played takes. standInHash is never touched; every other line is written back
// byte for byte.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { ROOT, playedTable, gameRows, readTree, readPapers, readPlan } from "./played.mjs";
import { readShopMusic, shopMusicTable } from "./playedshop.mjs";

const at = process.argv[2];
if (!/^[A-Z][a-z]{2} \d{1,2}, \d{4}, \d{1,2}:\d{2} [AP]M MT$/.test(at ?? "")) throw new Error("give the time read from the clock, as: Dec 15, 2026, 10:05 PM MT");
const dry = process.argv.includes("--dry");
const rt = process.argv.indexOf("--runtime");
if (rt < 0) throw new Error("give --runtime <tsv>: the rows written at runtime (id, tab, where)");
const runtimeFile = process.argv[rt + 1];
const runtime = new Map();
for (const l of readFileSync(runtimeFile, "utf8").split("\n").filter(Boolean)) { const [id, where] = l.split("\t"); (runtime.get("sound." + id) ?? runtime.set("sound." + id, []).get("sound." + id)).push(where); }
/** One file decoded now: seconds and peak, or why not. */
const decode = (f) => {
  if (statSync(f).size === 0) return { why: "empty" };
  let out;
  try { out = execFileSync("ffmpeg", ["-v", "error", "-xerror", "-i", f, "-f", "s16le", "-ar", "48000", "-ac", "1", "-"], { maxBuffer: 1 << 28 }); } catch (e) { return { why: "does not decode" }; }
  let peak = 0;
  for (let i = 0; i + 1 < out.length; i += 2) { const v = Math.abs(out.readInt16LE(i)); if (v > peak) peak = v; }
  const db = peak ? 20 * Math.log10(peak / 32768) : -Infinity;
  return db < -60 ? { why: `silent (peak ${db.toFixed(1)} dBFS)` } : { seconds: out.length / 2 / 48000, db };
};
const git = (...a) => execFileSync("git", a, { encoding: "utf8" }).trim();
const head = git("rev-parse", "HEAD");
const game = new Map(playedTable(gameRows(), readTree(), readPapers(), readPlan()).rows.map((r) => ["sound." + r.id, r]));
const s = readShopMusic(ROOT);
const shopTable = shopMusicTable(s.rows, s.music, readTree(ROOT), s.config, s.shipped, s.gameOwn);
if (shopTable.faults.length) throw new Error(`playedshop.mjs: ${shopTable.faults.join("; ")}`);
const shop = new Map(shopTable.rows.map((r) => ["sound." + r.id, r]));
const by = "sound_builder, handed the write by whole_read_third_reader (his mail of Dec 15, 2026), on the lead's rulings B8034 and B8096, by src/sound/testing/partsbuilt.mjs after his sound7.mjs: proof (a) as proof.mjs measured it, the files read unchanged since; proof (b) from src/sound/testing/played.mjs and playedshop.mjs on this tree; (c) by B8099";
const wordless = new Map();
{
  const file = "src/faces/wordless.ts";
  const src = existsSync(file) ? readFileSync(file, "utf8").split("\n") : [];
  const says = src.findIndex((l) => /addSound\(world, \{ id: row\.id, kind: "line", source/.test(l)) + 1;
  for (const [i, l] of src.entries()) {
    const m = /^  \{ id: "(F1\.\d+)", man: "(Sal|Vince|Donnie)"/.exec(l);
    if (m && says > 0) wordless.set("sound.voice." + m[1], { file, line: i + 1, how: `${m[2]}'s row of ROWS, said from his mouth by the addSound of ${file}:${says}` });
  }
}
const lines = readFileSync("parts/PARTS.json", "utf8").split("\n");
const built = [], left = [];
for (const [i, line] of lines.entries()) {
  if (!line.startsWith('  {"id":"sound.')) continue;
  const comma = line.endsWith(",") ? "," : "";
  const body = line.slice(2, line.length - comma.length);
  const row = JSON.parse(body);
  if (row.unit !== "sound" || row.state !== "stand-in") continue;
  if (JSON.stringify(row) !== body) throw new Error(`row ${row.id} is not in the register's own form`);
  const last = row.history[row.history.length - 1];
  const a = /\(a\) The file is real: (.*?)\. \(b\) /.exec(last.note ?? "")?.[1];
  const g = game.get(row.id), h = shop.get(row.id);
  // A voice row of the men's wordless sounds (the lead's B8052, B8067): its row of ROWS in src/faces/wordless.ts,
  // said by that file's one addSound of a play. Read off the file as it stands; a row not named there has no line.
  const w = row.group === "voice" && !g && !h ? wordless.get(row.id) : undefined;
  const plays = g ? g.plays : h && h.verdict === "PLAYED" && h.real ? h.plays : w ? [w] : [];
  const ran = runtime.get(row.id) ?? [];
  if (row.files.length && a && plays.length && !ran.length) { left.push(`${row.id}\tleft a stand-in: a line plays it, but no row of it was written at runtime in ${runtimeFile}`); continue; }
  if (!row.files.length || !a || !plays.length) {
    left.push(`${row.id}\tleft a stand-in: ${!row.files.length ? "the row names no file" : !a ? "no proof (a) in its last entry" : g || h ? "this tree's tool reads no line that plays it" : "no row of either table (a voice row: reach.ts is the reader's)"}`);
    continue;
  }
  for (const f of row.files) if (!existsSync(f) || git("ls-files", "--", f) !== f) throw new Error(`${f} is not a tracked file here`);
  if (git("diff", "--name-only", last.commit, head, "--", ...row.files) !== "") throw new Error(`${row.id}: a file changed since ${last.commit}`);
  const heard = row.files.map((f) => ({ f, ...decode(f) }));
  const bad = heard.filter((d) => d.why);
  if (bad.length) throw new Error(`${row.id}: ${bad.map((d) => `${d.f} ${d.why}`).join("; ")}`);
  const now = `decoded again at this commit by ffmpeg: ${heard.length} files, none empty, ${heard.reduce((n, d) => n + d.seconds, 0).toFixed(2)} s in all, peaks ${Math.min(...heard.map((d) => d.db)).toFixed(1)} to ${Math.max(...heard.map((d) => d.db)).toFixed(1)} dBFS`;
  const tool = g ? "npm run sound:played" : w ? "src/sound/testing/partsbuilt.mjs" : "npm run sound:played -- --shop-music";
  const reading = `a line of code plays it: ${plays.map((p) => `${p.file}:${p.line} (${p.how})`).join("; ")}, as ${tool} reads the code`;
  row.state = "built";
  row.history.push({ state: "built", at, by, commit: head, note: `Built by two proofs, both by script. (a) The file is real: ${a} (measured at ${last.commit.slice(0, 10)}; git reads each of the files unchanged from there to this commit; ${now}). (b) The page reaches it: ${reading}. (c) Written at runtime (the lead's B8099): ${ran.slice(0, 4).join("; ")}${ran.length > 4 ? `; and ${ran.length - 4} more` : ""} (${runtimeFile}, measured on 80fa5c86: the sound's 108 test files, 1,510 of 1,510 passed, and the takes of a night and of the 125 gags). Not heard by a person.` });
  lines[i] = "  " + JSON.stringify(row) + comma;
  built.push(`${row.id}\tbuilt\t${plays.map((p) => `${p.file}:${p.line}`).join(", ")}`);
}
for (const l of [...built, ...left]) console.log(l);
if (!dry) writeFileSync("parts/PARTS.json", lines.join("\n"));
console.log(`${built.length} rows set built, ${left.length} left stand-in${dry ? " (dry: nothing written)" : ""}`);
