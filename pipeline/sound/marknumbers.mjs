#!/usr/bin/env node
// The numbers two tests pin on the list of sound files (the lead's ruling B544 (2), Dec 5, 2026, 1:55 AM MT), read on
// the tree as it stands, with their causes against the list of an earlier commit. No call, nothing written.
//
//   node pipeline/sound/marknumbers.mjs --before <commit> [--json]
//
// tests/talk.wordtimes.test.ts pins: the rows of the list that carry a timing, how many passed, how many of those
// keep word times, and which did not pass. tests/livesound.listread.test.ts pins: the tick seed 2's night ends on
// when the lines last their files' lengths, and its sound rows. Every line that gets its own file moves both.
// It pins a second night too, Node's old one with `--silent-lengths`, where no line takes its length from the list:
// no sound file moves it, only the game's code does (on the join it moved at the faces' merge; the joiner's mail,
// Dec 5, 2026, 8:53 AM MT). `--write` reads that night as well and writes its tick and rows where they moved.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const args = process.argv.slice(2);
const flag = (name) => (args.indexOf(`--${name}`) >= 0 ? args[args.indexOf(`--${name}`) + 1] ?? true : null);
const before = flag("before");
const isMain = process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname;
if (isMain && (!before || before === true)) {
  console.error("Needs --before <commit>: the commit whose list the tests' numbers were last written on.");
  process.exit(2);
}
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
const git = (...a) => spawnSync("git", a, { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 });
const was = isMain ? git("show", `${before}:public/audio/manifest.json`) : null;
if (isMain && was.status !== 0) {
  console.error(`No list at ${before}: ${was.stderr}`);
  process.exit(2);
}
const WORD_TEST = "tests/talk.wordtimes.test.ts";
const LIST_TEST = "tests/livesound.listread.test.ts";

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

const night = (list, silent = false) => {
  // As tests/livesound.listread.test.ts does: the guard's night of seed 2, the take only. `silent`: the night with
  // --silent-lengths, kept under its own name.
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "marknumbers-"));
  const r = spawnSync(process.execPath, [path.join(root, "src/sound/testing/nightguard.mjs"), "--seeds", "2", "--take-only", "--takes-dir", dir, ...(silent ? ["--silent-lengths"] : [])], { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 });
  if (r.status !== 0) return { fault: `the guard's night did not run: ${String(r.stderr).slice(-300)}` };
  const a = JSON.parse(fs.readFileSync(path.join(dir, silent ? "night.first.s2.silent.take.json" : "night.first.s2.take.json"), "utf8"));
  fs.rmSync(dir, { recursive: true, force: true });
  return { endedAt: a.endedAt, rows: a.sound.length, linesTimedFromList: a.linesTimedFromList, first: r.stdout.split("\n")[0] };
};

/** What tests/talk.wordtimes.test.ts counts as a late first word (its `lateBy`). Pure. */
export const lateOfList = (list) => {
  const timed = Object.values(list.items).filter((item) => item.timing);
  const lateBy = (t) => (t.words?.length ? t.words[0].start - t.sound.from : 0);
  return { late: timed.filter((item) => lateBy(item.timing) > 0.1).length, latePassed: timed.filter((item) => item.timing.passed && lateBy(item.timing) > 0.1).length };
};

const commas = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const quoted = (ids) => `[${ids.map((i) => `"${i}"`).join(", ")}]`;
// The passed rows with no word that tests/talk.wordtimes.test.ts names. The five of before the rows of F1 were made
// alone; a row of pipeline/sound/rest/first.json that is kept (a wordless sound of the script, the lead's mails B582
// and B591) joins them by its id. Any other row with no word is not a number to write again.
export const NO_WORD = ["C6.21", "D1.r01", "D1.r03", "D2.r01", "D2.r04"];
/** The passed rows with no word that may not be written: neither one of the five nor a row of `first` (ids). Pure. */
export const noWordStrangers = (passedWithNoWord, first = []) => [...passedWithNoWord.filter((id) => !NO_WORD.includes(id) && !first.includes(id)), ...NO_WORD.filter((id) => !passedWithNoWord.includes(id)).map((id) => `${id} (gone)`)];

// The rows tests/talk.wordtimes.test.ts names as "shared out by characters as before": rows that did not pass, rows
// with no word, and rows with no timing at all (no file). A line that gets its own file with word times that passed
// is no longer one of them (the loop stopped itself on E1.14, Dec 5, 2026, 7:02 AM MT): it leaves the list. If that
// leaves no row with no timing in it, the script's first line with no timing joins; and if it leaves no row that
// did not pass in it, the script's first line whose word times did not pass joins (A5.07 left on Dec 6, 2026, when
// its one word was placed by the file's own envelope, the lead's ruling B1337 (2)): so the list keeps all three
// kinds for as long as the list of files has them. Nothing else of the assertion changes.
const SHARED_RE = /(for \(const id of )\[([^\]]*)\](\) \{\n\s+if \(LINE\.get\(id\)!\.kind !== "line"\) continue;)/;
/** The ids that list names in a text of the test, or null. Pure. */
export const sharedOutIn = (wordText) => { const m = SHARED_RE.exec(wordText); return m ? m[2].split(",").map((x) => x.trim().replace(/^"|"$/g, "")).filter(Boolean) : null; };
/** The list as it must stand on a list of files: `named` the ids it names now, `rows` the script's rows. Pure. */
export const sharedOutOf = (named, list, rows) => {
  const hasWords = (id) => { const t = list.items[id]?.timing; return Boolean(t && t.passed && Array.isArray(t.words) && t.words.length); };
  const noTiming = (id) => !list.items[id]?.timing;
  const stay = named.filter((id) => !hasWords(id));
  if (!stay.some(noTiming)) { const next = rows.find((r) => r.kind === "line" && noTiming(r.id) && !stay.includes(r.id)); if (next) stay.push(next.id); }
  const notPassed = (id) => { const t = list.items[id]?.timing; return Boolean(t && !t.passed && Array.isArray(t.words) && t.words.length); };
  if (!stay.some(notPassed)) { const next = rows.find((r) => r.kind === "line" && notPassed(r.id) && !stay.includes(r.id)); if (next) stay.push(next.id); }
  return stay.sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
};

/**
 * The pinned numbers written into the text of the two tests: each pattern must stand exactly once, and only its
 * numbers (and the ids of the rows not passed) are replaced. No assertion is removed, loosened or skipped
 * (the lead's rulings B544 (2a) and B565 (4)). Returns the two texts, or throws with the pattern not found. Pure.
 */
export const writePins = (wordText, listText, n) => {
  const once = (text, re, to, what) => {
    const hits = text.match(new RegExp(re.source, re.flags.includes("g") ? re.flags : `${re.flags}g`));
    if (!hits || hits.length !== 1) throw new Error(`the pinned text is not found exactly once (${hits?.length ?? 0}): ${what}`);
    return text.replace(re, to);
  };
  const np = n.notPassed;
  let w = wordText;
  w = once(w, /reads the timing of the \d+ voice rows and keeps the \d+ spoken lines that passed; \d+ did not pass/, `reads the timing of the ${n.rows} voice rows and keeps the ${n.kept} spoken lines that passed; ${np.length} did not pass`, "the title");
  // The title names the rows not passed in words; it named "A5.07 and D1.13 among them" after both had been placed
  // (D1.13 on Dec 5, 2026, A5.07 on Dec 6, 2026). The ids are the list's, written with the number beside them.
  w = once(w, /( did not pass) \([^)]*\)(, and C6\.21 has no word to keep)/, `$1 (${np.length ? np.join(", ") : "none"})$2`, "the title's rows not passed");
  w = once(w, /\/\/ \d+ rows passed\. \d+ of them have no word to time:/, `// ${n.passed} rows passed. ${(n.passedWithNoWord ?? NO_WORD).length} of them have no word to time:`, "the comment of the rows passed");
  if (n.noWordKinds) w = once(w, /(\.map\(\(\[id\]\) => `\$\{id\} \$\{LINE\.get\(id\)!\.kind\}`\)\.sort\(\)\)\.toEqual\()\[[^\]]*\](\);)/, `$1${quoted(n.noWordKinds)}$2`, "the passed rows with no word");
  w = once(w, /\(its caption is shared out by characters\)\. \d+ are kept\./, `(its caption is shared out by characters). ${n.kept} are kept.`, "the comment of the rows kept");
  w = once(w, /expect\(passed\.length\)\.toBe\(\d+\);/, `expect(passed.length).toBe(${n.passed});`, "passed");
  w = once(w, /expect\(read\)\.toEqual\(\{ rows: \d+, kept: \d+ \}\);/, `expect(read).toEqual({ rows: ${n.rows}, kept: ${n.kept} });`, "rows and kept");
  w = once(w, /(expect\(timed\.filter\(\(\[, item\]\) => !item\.timing!\.passed\)\.map\(\(\[id\]\) => id\)\.sort\(\)\)\.toEqual\()\[[^\]]*\](\);)/, `$1${quoted(np)}$2`, "the rows not passed");
  w = once(w, /(for \(const id of )\[[^\]]*\](\) expect\(wordTimesOf\(id\)\)\.toBeNull\(\);)/, `$1${quoted([...np, "C6.21"].sort())}$2`, "the rows with no word times");
  if (n.sharedOut) w = once(w, SHARED_RE, `$1${quoted(n.sharedOut)}$3`, "the rows shared out by characters as before");
  w = once(w, /on \d+ of the \d+ rows, \d+ of them among the \d+ that passed\./, `on ${n.late} of the ${n.rows} rows, ${n.latePassed} of them among the ${n.passed} that passed.`, "the comment of the late first words");
  w = once(w, /(lateBy\(item\.timing!\) > 0\.1\)\.length\)\.toBe\()\d+(\);\n\s+expect\(timed\.filter\(\(\[, item\]\) => item\.timing!\.passed && lateBy\(item\.timing!\) > 0\.1\)\.length\)\.toBe\()\d+(\);)/, `$1${n.late}$2${n.latePassed}$3`, "the late first words");
  let l = listText;
  l = once(l, /\(seed 2 ends in tick [\d,]+\)/, `(seed 2 ends in tick ${commas(n.tick)})`, "the head comment's tick");
  l = once(l, /seed 2: the list read ends in tick [\d,]+ with [\d,]+ sound rows;/, `seed 2: the list read ends in tick ${commas(n.tick)} with ${commas(n.soundRows)} sound rows;`, "the title");
  l = once(l, /expect\(first\(list\)\)\.toContain\("ends in tick \d+"\);/, `expect(first(list)).toContain("ends in tick ${n.tick}");`, "the first line's tick");
  l = once(l, /(\.toEqual\(\{ endedAt: )\d+(, over: true, linesTimed: "the list read", linesTimedFromList: timedOnDisk, lines: lines\.length, rows: )\d+( \}\);)/, `$1${n.tick}$2${n.soundRows}$3`, "the take's tick and rows");
  // The night with silent lengths: written only where it is handed in (`n.silent`: { tick, rows }).
  if (n.silent) {
    l = once(l, /with `--silent-lengths` \(tick [\d,]+\)/, `with \`--silent-lengths\` (tick ${commas(n.silent.tick)})`, "the head comment's tick with silent lengths");
    l = once(l, /silent lengths in tick [\d,]+ with [\d,]+;/, `silent lengths in tick ${commas(n.silent.tick)} with ${commas(n.silent.rows)};`, "the title's night with silent lengths");
    l = once(l, /expect\(first\(silent\)\)\.toContain\("ends in tick \d+"\);/, `expect(first(silent)).toContain("ends in tick ${n.silent.tick}");`, "the first line's tick with silent lengths");
    l = once(l, /(\.toEqual\(\{ endedAt: )\d+(, over: true, linesTimed: "silent lengths", linesTimedFromList: 0, lines: lines\.length, rows: )\d+( \}\);)/, `$1${n.silent.tick}$2${n.silent.rows}$3`, "the take's tick and rows with silent lengths");
  }
  return { wordText: w, listText: l };
};

/** The numbers of a list as the two tests pin them. `night`: { endedAt, rows }. Pure. */
export const pinsOf = (list, night) => {
  const w = wordTimesOfList(list);
  return { rows: w.rows, passed: w.passed, kept: w.kept, notPassed: w.notPassed, passedWithNoWord: w.passedWithNoWord, ...lateOfList(list), tick: night.endedAt, soundRows: night.rows };
};

/** One line for a commit's message: every pinned number that moved, before and after, with the cause. Pure. */
export const pinsLine = (a, b, lengths, cause) => {
  const moved = [];
  const num = (name, x, y) => { if (x !== y) moved.push(`${name} ${commas(x)} -> ${commas(y)}`); };
  num("rows with a timing", a.rows, b.rows);
  num("passed", a.passed, b.passed);
  num("kept", a.kept, b.kept);
  if (a.notPassed.join(" ") !== b.notPassed.join(" ")) moved.push(`not passed [${a.notPassed.join(" ")}] -> [${b.notPassed.join(" ")}]`);
  if (a.passedWithNoWord && b.passedWithNoWord && a.passedWithNoWord.join(" ") !== b.passedWithNoWord.join(" ")) moved.push(`passed with no word [${a.passedWithNoWord.join(" ")}] -> [${b.passedWithNoWord.join(" ")}]`);
  if (a.sharedOut && b.sharedOut && a.sharedOut.join(" ") !== b.sharedOut.join(" ")) moved.push(`the rows named as shared out by characters [${a.sharedOut.join(" ")}] -> [${b.sharedOut.join(" ")}] (a row that got word times that passed leaves that list; the script's first line of a kind the list no longer holds joins it)`);
  num("late first words", a.late, b.late);
  num("late among the passed", a.latePassed, b.latePassed);
  num("seed 2's last tick", a.tick, b.tick);
  num("seed 2's sound rows", a.soundRows, b.soundRows);
  const listMoved = moved.length;
  if (a.silent && b.silent) {
    num("seed 2's last tick with silent lengths", a.silent.tick, b.silent.tick);
    num("seed 2's sound rows with silent lengths", a.silent.rows, b.silent.rows);
  }
  const silentMoved = moved.length > listMoved;
  if (!moved.length) return "Pinned numbers (B565 (4)): none moved.";
  const l = lengths.moved;
  return `Pinned numbers (B565 (4)), before -> after: ${moved.join("; ")}. Cause: ${cause ? `${cause}; ` : ""}${l.length} line${l.length === 1 ? "" : "s"} changed length (${l.map((m) => `${m.id} ${m.by >= 0 ? "+" : ""}${m.by.toFixed(3)} s${m.newFile ? ", its own file where there was none" : ""}`).slice(0, 12).join("; ")}${l.length > 12 ? `; and ${l.length - 12} more` : ""}), ${lengths.sum >= 0 ? "+" : ""}${lengths.sum.toFixed(3)} s in all.${silentMoved ? " The night with silent lengths takes no line's length from the list: no sound file moves it, only the game's code." : ""}`;
};

/** The tick and the sound rows a text of tests/livesound.listread.test.ts pins for seed 2 with silent lengths. Pure. */
export const pinnedSilentNight = (listText) => {
  const m = /\.toEqual\(\{ endedAt: (\d+), over: true, linesTimed: "silent lengths", linesTimedFromList: 0, lines: lines\.length, rows: (\d+) \}\);/.exec(listText);
  return m ? { endedAt: Number(m[1]), rows: Number(m[2]) } : null;
};

/** The tick and the sound rows a text of tests/livesound.listread.test.ts pins for seed 2, the list read. Pure. */
export const pinnedNight = (listText) => {
  const m = /\.toEqual\(\{ endedAt: (\d+), over: true, linesTimed: "the list read", linesTimedFromList: timedOnDisk, lines: lines\.length, rows: (\d+) \}\);/.exec(listText);
  return m ? { endedAt: Number(m[1]), rows: Number(m[2]) } : null;
};

if (isMain) {
  const config = read("config/showcase.json");
  const lines = read("script/lines.json");
  const listBefore = JSON.parse(was.stdout);
  const listNow = read("public/audio/manifest.json");
  if (flag("write")) {
    // B565 (4): the pinned numbers written in the same commit as the list's change, with one line for its message.
    const nightBefore = pinnedNight(git("show", `${before}:${LIST_TEST}`).stdout);
    if (!nightBefore) { console.error(`No pinned night in ${LIST_TEST} at ${before}.`); process.exit(2); }
    const nightNow = night(listNow);
    if (nightNow.fault) { console.error(nightNow.fault); process.exit(3); }
    const a = pinsOf(listBefore, nightBefore);
    const b = pinsOf(listNow, nightNow);
    // The night with silent lengths: pinned in the same test, moved by the game's code and never by the list.
    const silentBefore = pinnedSilentNight(git("show", `${before}:${LIST_TEST}`).stdout);
    if (!silentBefore) { console.error(`No pinned night with silent lengths in ${LIST_TEST} at ${before}.`); process.exit(2); }
    const silentNow = night(listNow, true);
    if (silentNow.fault) { console.error(silentNow.fault); process.exit(3); }
    a.silent = { tick: silentBefore.endedAt, rows: silentBefore.rows };
    b.silent = { tick: silentNow.endedAt, rows: silentNow.rows };
    // A row of first.json, or a row with no word kept from inside a scene of Job 3 (its record says `noWord.inScene`;
    // the stop-start check read it and did not name it: lib/noword.mjs, `sceneKeep`).
    const inSceneIds = b.passedWithNoWord.filter((id) => { const file = path.join(root, "audio/voice/cuts", `${id}.json`); return fs.existsSync(file) && JSON.parse(fs.readFileSync(file, "utf8")).noWord?.inScene === true; });
    const firstIds = [...read("pipeline/sound/rest/first.json").rows.map((r) => r.id), ...inSceneIds];
    const strangers = noWordStrangers(b.passedWithNoWord, firstIds);
    if (strangers.length) { console.error(`The passed rows with no word are not the five the test names and rows of pipeline/sound/rest/first.json (${strangers.join(" ")}): that is not a number to write again. Nothing written.`); process.exit(4); }
    const kindOf = new Map(lines.map((l) => [l.id, l.kind]));
    b.noWordKinds = b.passedWithNoWord.map((id) => `${id} ${kindOf.get(id)}`).sort();
    const namedShared = sharedOutIn(fs.readFileSync(path.join(root, WORD_TEST), "utf8"));
    if (!namedShared) { console.error(`The rows shared out by characters are not found in ${WORD_TEST}. Nothing written.`); process.exit(5); }
    a.sharedOut = namedShared;
    b.sharedOut = sharedOutOf(namedShared, listNow, lines);
    let texts;
    try { texts = writePins(fs.readFileSync(path.join(root, WORD_TEST), "utf8"), fs.readFileSync(path.join(root, LIST_TEST), "utf8"), b); } catch (e) { console.error(`${e.message}. Nothing written.`); process.exit(5); }
    fs.writeFileSync(path.join(root, WORD_TEST), texts.wordText);
    fs.writeFileSync(path.join(root, LIST_TEST), texts.listText);
    console.log(`PINS: ${pinsLine(a, b, lengthsMoved(listBefore, listNow, lines, config), typeof flag("cause") === "string" ? flag("cause") : "")}`);
    process.exit(0);
  }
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
