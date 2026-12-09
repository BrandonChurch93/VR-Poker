#!/usr/bin/env node
// The record of the read of B1906 (3). Run when the table and the three sheets are made. The time is read from the clock at the write.
import { readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import { execSync } from "node:child_process";
import { createHash } from "node:crypto";
const S = "/tmp/look/send/b1906", D = "/tmp/look/mend/b1906", T = "/tmp/look/heads31";
const sh = (c, cwd = T) => execSync(c, { cwd, encoding: "utf8" }).trim();
const sha = (f) => createHash("sha256").update(readFileSync(f)).digest("hex");
const t = JSON.parse(readFileSync(`${D}/table.json`, "utf8"));
const worst = {};
for (const man of ["Sal", "Vince", "Donnie"]) {
  const row = t.byMan[man].worst, clip = `${S}/${row} ${man} whole row.mp4`, rec = `${S}/${row} ${man} whole row.record.json`, sheet = `${S}/${row} ${man} sheet of 36.jpg`;
  const R = JSON.parse(readFileSync(rec, "utf8"));
  const m = JSON.parse(readFileSync(`${D}/logs/worst-${row}.mouth.log`, "utf8").trim().split("\n").pop());
  const s = JSON.parse(readFileSync(`${D}/logs/worst-${row}.sheet.log`, "utf8").trim().split("\n").pop());
  worst[man] = { row, wholeRow: { file: clip.split("/").pop(), sha256: sha(clip), bytes: statSync(clip).size, frames: R.frames, format: R.format, tier: R.tier, commit: R.commit, soundsSeconds: m.soundsSeconds, restWhileSoundsSeconds: m.restWhileSoundsSeconds, longestRestWhileSoundsSeconds: m.longestRestWhileSoundsSeconds, correlation: m.correlation, words: R.words, captions: R.captions }, sheet: { file: sheet.split("/").pop(), sha256: sha(sheet), frames: s.frames, tilesSounding: s.sounding, tilesSoundingWithJawAtRest: s.soundingAtRest, what: "36 frames evenly spread over the whole row; under each picture, outside it, a strip with the row, the man, the frame's number, the jaw of the drawn mesh in that frame and whether the tool counts the frame as sounding and the jaw at rest" } };
}
const out = {
  what: "The mouth against the sound over 30 voiced rows a man, by lot (the lead's B1906 (3)). It says nothing about how a row sounds.",
  writtenAt: sh("TZ=America/Boise date '+%-I:%M %p MT, %b %-d, %Y'"),
  tree: { inWords: "a scratch, never pushed, on no branch, not merged with main: the heads' merge 31 with the sound's clip tool and the page's two patches (info().plateBoxes, info().mouths) laid on it", base: "b09bcdfe52a3adfe6f39c46996284419596c6aed", scratchCommits: ["ad265607f4b17d31daef1d3f6512195b3d9ce7f2", "df1ca9885a6ca2fc0c4263878d3e7410642b8c07"], drawnAt: sh("git rev-parse HEAD"), changesInTree: sh("git status --porcelain") === "" ? "none" : "some" },
  heads: ["sal", "vince", "donnie"].map((m) => ({ man: m, path: `public/assets/men/${m}-head.rough.glb`, blob: sh(`git rev-parse HEAD:public/assets/men/${m}-head.rough.glb`) })),
  tools: { clip: { path: "tools/_scratch_clip21.mjs", blob: sh("git rev-parse HEAD:tools/_scratch_clip21.mjs"), what: "tools/clip.mjs as it stood on agent/pipeline-sound at e3734860 (the words owed, B1870 (i)), with a free camera for the framing" }, mouthsound: { path: "pipeline/sound/mouthsound.mjs", blob: sh("git rev-parse HEAD:pipeline/sound/mouthsound.mjs") }, take: { path: "tools/_scratch_take_line.mjs", blob: sh("git rev-parse HEAD:tools/_scratch_take_line.mjs"), what: "one row said on request at the start of the preset night.later, seed 1987; the take as long as the row's voice file" } },
  lot: { seed: t.seed, rule: t.rule, pool: t.pool, rows: t.rows.length, kinds: t.rows.reduce((m, r) => ((m[r.kind] = (m[r.kind] || 0) + 1), m), {}) },
  draw: { tier: "rough", format: "160x90", why: "the jaw is read from the drawn mesh, not from px: the first 15 frames of D2.10 gave the same 15 jaw values at 160x90, 320x180 and 1280x720", camera: { place: [0, 1.25, 0.898], fieldOfViewDegreesUpright: 26.3, aim: { Sal: [0.039, 1.192, -0.859], Vince: [-0.839, 1.292, -0.016], Donnie: [0.871, 1.261, 0.012] } }, captionsAsked: "on", plates: "not the subject of this read: at 26.3 degrees on the mouth the frame cuts the plate, so the rows' records say words not shown whole (82 rows) or none in the row (8 rows)", alone: "one draw at a time; unit files and tsc of the sound's branch ran beside rows among the first 11 (5:12 to 5:19 PM MT); the batch was held between two rows for the three one-frame draws of B1906 (2)", frames: t.rows.reduce((s, r) => s + r.framesDrawn, 0) },
  reading: "pipeline/sound/mouthsound.mjs as it stands: one step is one frame (1/30 s); a step sounds when the row's voice file is within 30 dB of its loudest step; the jaw is at rest when it is within 5 of 255 of the lowest jaw of the row's frames (0 in all 90 rows); the correlation is of the jaw with the linear loudness, step by step. For each row: the seconds sounding, the seconds sounding with the jaw at rest, the longest such rest, the correlation.",
  order: t.order,
  byMan: t.byMan,
  rows: t.rows.map((r, i) => ({ place: i + 1, row: r.row, man: r.man, kind: r.kind, frames: r.framesDrawn, steps: r.steps, soundsSeconds: r.soundsSeconds, restWhileSoundsSeconds: r.restWhileSoundsSeconds, longestRestWhileSoundsSeconds: r.longestRestWhileSoundsSeconds, correlation: r.correlation, jawRest: r.jawRest, widest: r.widest, commit: r.commit })),
  failed: t.failed,
  worst,
  heard: "UNKNOWN: nobody in the build can hear. These numbers say where the drawn jaw rests while a file sounds; they say nothing about how a row sounds or how a mouth looks.",
  credits: "22,974 of 25,000 before and after; no paid call",
};
writeFileSync(`${S}/mouth read of 90 rows - record.json`, JSON.stringify(out, null, 1));
console.log(out.writtenAt, Object.values(worst).map((w) => `${w.row} ${w.wholeRow.frames}f rest ${w.wholeRow.restWhileSoundsSeconds}/${w.wholeRow.soundsSeconds} longest ${w.wholeRow.longestRestWhileSoundsSeconds} corr ${w.wholeRow.correlation} tiles ${w.sheet.tilesSoundingWithJawAtRest}/${w.sheet.tilesSounding}`).join(" | "));
