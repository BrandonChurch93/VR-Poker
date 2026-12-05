#!/usr/bin/env node
// The numbers two tests pin on the list of sound files (the lead's ruling B544 (2), Dec 5, 2026, 1:55 AM MT), read on
// the tree as it stands, with their causes against the list of an earlier commit. No call, nothing written.
//
//   node pipeline/sound/marknumbers.mjs --before <commit> [--json]
//
// tests/talk.wordtimes.test.ts pins: the rows of the list that carry a timing, how many passed, how many of those
// keep word times, and which did not pass. tests/livesound.listread.test.ts pins: the tick seed 2's night ends on
// when the lines last their files' lengths, and its sound rows. Every line that gets its own file moves both.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const args = process.argv.slice(2);
const flag = (name) => (args.indexOf(`--${name}`) >= 0 ? args[args.indexOf(`--${name}`) + 1] ?? true : null);
const before = flag("before");
if (!before || before === true) {
  console.error("Needs --before <commit>: the commit whose list the tests' numbers were last written on.");
  process.exit(2);
}
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
const git = (...a) => spawnSync("git", a, { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 });
const was = git("show", `${before}:public/audio/manifest.json`);
if (was.status !== 0) {
  console.error(`No list at ${before}: ${was.stderr}`);
  process.exit(2);
}
const config = read("config/showcase.json");
const lines = read("script/lines.json");

/** What tests/talk.wordtimes.test.ts reads of a list. Pure. */
export const wordTimesOfList = (list) => {
  const timed = Object.entries(list.items).filter(([, item]) => item.timing);
  const passed = timed.filter(([, item]) => item.timing.passed);
  const kept = passed.filter(([, item]) => Array.isArray(item.timing.words) && item.timing.words.length);
  return { rows: timed.length, passed: passed.length, kept: kept.length, passedWithNoWord: passed.filter(([, item]) => !item.timing.words?.length).map(([id]) => id).sort(), notPassed: timed.filter(([, item]) => !item.timing.passed).map(([id]) => id).sort() };
};

/** The seconds a line lasts with no file (src/talk/captions.ts, silentSeconds). Pure. */
export const silentSeconds = (row, c) => Math.max(c.talk.silentMinimumSeconds, row.spoken.length / c.talk.silentCharactersPerSecond);

/** The lines whose length is not what it was, and the sum of the change. Pure. */
export const lengthsMoved = (listBefore, listNow, rows, c) => {
  const len = (list, row) => (list.items[row.id]?.kind === "line" && list.items[row.id].pieces?.[0]?.seconds !== undefined ? list.items[row.id].pieces[0].seconds : silentSeconds(row, c));
  const moved = [];
  for (const row of rows) {
    if (typeof row.spoken !== "string") continue;
    const a = len(listBefore, row);
    const b = len(listNow, row);
    if (Math.abs(a - b) > 1e-9) moved.push({ id: row.id, before: a, now: b, by: b - a, newFile: !(listBefore.items[row.id]?.pieces?.[0]?.seconds !== undefined) });
  }
  return { moved, sum: moved.reduce((t, m) => t + m.by, 0) };
};

const night = (list) => {
  // As tests/livesound.listread.test.ts does: the guard's night of seed 2, the take only.
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "marknumbers-"));
  const r = spawnSync(process.execPath, [path.join(root, "src/sound/testing/nightguard.mjs"), "--seeds", "2", "--take-only", "--takes-dir", dir], { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 });
  if (r.status !== 0) return { fault: `the guard's night did not run: ${String(r.stderr).slice(-300)}` };
  const a = JSON.parse(fs.readFileSync(path.join(dir, "night.first.s2.take.json"), "utf8"));
  fs.rmSync(dir, { recursive: true, force: true });
  return { endedAt: a.endedAt, rows: a.sound.length, linesTimedFromList: a.linesTimedFromList, first: r.stdout.split("\n")[0] };
};

const isMain = process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname;
if (isMain) {
  const listBefore = JSON.parse(was.stdout);
  const listNow = read("public/audio/manifest.json");
  const out = { before, tip: git("rev-parse", "HEAD").stdout.trim(), wordTimes: { before: wordTimesOfList(listBefore), now: wordTimesOfList(listNow) }, lengths: lengthsMoved(listBefore, listNow, lines, config), night: night(listNow), tickHz: config.clock.tickHz };
  if (flag("json")) console.log(JSON.stringify(out, null, 1));
  else {
    const w = out.wordTimes;
    console.log(`The list at ${before} against the tree at ${out.tip}.`);
    console.log(`tests/talk.wordtimes.test.ts: rows with a timing ${w.before.rows} -> ${w.now.rows}; passed ${w.before.passed} -> ${w.now.passed}; kept (passed, with words) ${w.before.kept} -> ${w.now.kept}; not passed ${w.before.notPassed.join(" ") || "none"} -> ${w.now.notPassed.join(" ") || "none"}; passed with no word ${w.now.passedWithNoWord.join(" ") || "none"}`);
    const l = out.lengths;
    console.log(`Lines whose length moved: ${l.moved.length} (${l.moved.filter((m) => m.newFile).length} with a file where there was none); the sum of the change ${l.sum.toFixed(3)} s (${Math.round(l.sum * out.tickHz)} ticks at ${out.tickHz} a second), each line counted once however often a night says it`);
    console.log(`  longer: ${l.moved.filter((m) => m.by > 0).length} lines, +${l.moved.filter((m) => m.by > 0).reduce((t, m) => t + m.by, 0).toFixed(3)} s; shorter: ${l.moved.filter((m) => m.by < 0).length} lines, ${l.moved.filter((m) => m.by < 0).reduce((t, m) => t + m.by, 0).toFixed(3)} s`);
    console.log(`  ${l.moved.map((m) => `${m.id} ${m.by >= 0 ? "+" : ""}${m.by.toFixed(2)}`).join(", ")}`);
    console.log(out.night.fault ? out.night.fault : `tests/livesound.listread.test.ts, seed 2, the list read: ends in tick ${out.night.endedAt} with ${out.night.rows} sound rows; ${out.night.linesTimedFromList} lines timed from the list`);
  }
}
