// B3664 (2): the perf rows under rule (B). A call of a piece whose event is not "one sound" is read by the kit's
// checkOne (checkPiece of pipeline/sound/lib/pieces.mjs). Every kept file of such a piece (and every other call's file
// of the row that is on the machine) is read by checkOne as it stood before the rule (tools/lib/audiochecks.mjs of
// 6ac1b333) and as it stands. No call; nothing of the tree is written.
import fs from "node:fs";
import path from "node:path";
const root = "/home/user/workspace/VR-Poker";
const now = await import(`${root}/tools/lib/audiochecks.mjs`);
const was = await import("/tmp/look/mend/b3641/audiochecks.before.mjs");
const { decode } = await import(`${root}/pipeline/sound/lib/files.mjs`);
const { eventKind, pieceWords } = await import(`${root}/pipeline/sound/lib/pieces.mjs`);
const { keptPieceFile } = await import(`${root}/pipeline/sound/lib/ship.mjs`);
const cfg = JSON.parse(fs.readFileSync(`${root}/config/showcase.json`, "utf8")).elevenlabs.checks;
const sounds = JSON.parse(fs.readFileSync(`${root}/sound/sounds.json`, "utf8")).sounds;
const list = JSON.parse(fs.readFileSync(`${root}/public/audio/manifest.json`, "utf8"));
const src = `${root}/audio/sfx/source`;
const shipped = new Set(list.record.sfx.map((e) => `${e.row}/${e.take_file}`));
const out = [];
const perf = sounds.filter((s) => s.kind === "perf");
let oneSound = 0;
for (const row of perf) {
  const ek = eventKind(row);
  const files = fs.readdirSync(src).filter((f) => f.startsWith(`${row.id}.piece`) && f.endsWith(".wav"));
  if (ek.kind === "one sound") { oneSound++; continue; }
  for (const f of files.sort()) {
    const n = Number(/\.piece(\d+)/.exec(f)[1]);
    const kept = keptPieceFile(src, row.id, n);
    const d = decode(path.join(src, f));
    const a = was.checkOne(d.mono, d.rate, cfg)[0];
    const b = now.checkOne(d.mono, d.rate, cfg)[0];
    out.push({ row: row.id, eventKind: ek.kind, file: f, piece: n, kept: kept !== null && path.basename(kept) === f, ships: shipped.has(`${row.id}/${f}`), seconds: d.seconds, before: { pass: a.pass, detail: a.detail }, after: { pass: b.pass, detail: b.detail }, turned: a.pass !== b.pass, moved: a.detail !== b.detail });
  }
}
fs.writeFileSync("/tmp/look/mend/b3641/perf-under-B.json", JSON.stringify(out, null, 1));
const rows = [...new Set(out.map((o) => o.row))];
const L = [];
L.push(`perf rows on the list of sounds: ${perf.length}; read as "one sound" (checked by "one event", not by checkOne): ${oneSound}; read by checkOne (two events or several sounds): ${rows.length} (${rows.join(", ")})`);
L.push(`files of their calls on the machine: ${out.length}; kept: ${out.filter((o) => o.kept).length}; named by the game's list as a shipped piece's take: ${out.filter((o) => o.ships).length}`);
L.push(`TURNED (pass to fail or fail to pass): ${out.filter((o) => o.turned).length}; kept files turned: ${out.filter((o) => o.kept && o.turned).length}; read with other words or another longest silence: ${out.filter((o) => o.moved).length}`);
L.push("");
L.push("| row | file | kept | ships | before | after |");
L.push("| --- | --- | --- | --- | --- | --- |");
const short = (x) => `${x.pass ? "PASS" : "FAIL"} ${/(\d+\.\d+) s \(allowed/.exec(x.detail)?.[1] ?? "?"} s${/(\d+) sounding parts? counts?; (\d+) sliver/.test(x.detail) ? ` (${/(\d+) sounding parts? counts?; (\d+) sliver/.exec(x.detail).slice(1).join(" count, ")} slivers)` : ` (${/(\d+) sounding parts/.exec(x.detail)?.[1] ?? "?"} parts)`}`;
for (const o of out) L.push(`| ${o.row} | ${o.file} | ${o.kept ? "kept" : "not kept"} | ${o.ships ? "ships" : "no"} | ${short(o.before)} | ${short(o.after)}${o.turned ? " TURNED" : ""} |`);
fs.writeFileSync("/tmp/look/mend/b3641/perf-under-B.md", L.join("\n") + "\n");
console.log(L.slice(0, 3).join("\n"));
for (const o of out.filter((x) => x.turned || (x.kept && x.moved))) console.log(`${o.row} ${o.file} ${o.kept ? "kept" : "not kept"}: ${short(o.before)} -> ${short(o.after)}${o.turned ? " TURNED" : ""}`);
