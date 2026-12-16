// The 22 rows of "The product" in kit/09-QA-GAUNTLET.md, each with what this machine measured on one commit.
// Run it as: node tools/lib/qa-rows.mjs --gate tools/lib/gate-runs/<top>/phase8.txt [--nightsheet FILE] [--captions FILE,FILE] [--reading DIR] [--emulator FILE,FILE] [--page FILE,FILE] [--visitor DIR] [--no-browser] [--out DIR]
//
// It measures nothing by eye and nothing at the live address. For a row it gathers:
//   - the lines of a Phase 8 gate run that are the row's own check (given with --gate, read by their names);
//   - the repo's test files that bear on the row, run here (`npx vitest run`), with their counts;
//   - what the row asks that no tool of the repo measures, named.
// The verdict of a row is PASS only where a tool measured the whole row as the kit words it; FAIL where a
// measure was red; else NOT MEASURED, which counts as not passed. kit/PROGRESS.md is not written by this tool:
// the file it makes is what "QA results" would be filled from.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { emulatorEvidence, CONTROLLERS_LACK, SEAT_LACK } from "./qa-emulator.mjs";
import { pageEvidence, rowOf, PAGE_ROWS, MODES_LACK, SLOW_LACK } from "./qa-page.mjs";
import { visitorEvidence, CLIP_LACK, STATE_LACK } from "./qa-visitor.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const LIVE = "not measured at the live address";

/**
 * The rows. `path` is the kit's own words for the row. `gate`: patterns of gate line names that are the row's
 * own check. `tests`: files that bear on the row. `whole`: the gate lines alone are the whole row (the row says
 * where it runs and a tool runs it there). `lacks`: what the row asks that nothing here measures.
 */
export const ROWS = [
  { n: 1, path: "Open the live address signed out, in a fresh browser", gate: [/opens from the deployed address signed out/, /hostcheck --strict/], tests: ["tests/page.test.ts", "tests/copy.credits.test.ts", "tests/copy.note.test.ts"], lacks: ["a still of the first view at the live address", "the first load's bytes at the live address (the hostcheck figure is of a build served from this machine)"] },
  { n: 2, path: "\"Sit down\" at a desktop, first night ever", gate: [], tests: ["tests/talk-moments.test.ts", "tests/talk-system.test.ts", "tests/engine.captions.test.ts", "tests/page.seatpress.test.ts"], lacks: ["a clip of the first night from \"Sit down\"", "the line ids played, read from a first night at the live address"] },
  { n: 3, path: "One whole hand by mouse hands", gate: [/desktop browser with mouse hands/, /hand played at the live address/], tests: ["tests/hands.mouse.test.ts", "tests/hands.moves.test.ts", "tests/engine.mousecards.test.ts", "tests/game.rules.test.ts"], lacks: ["a clip of one whole hand by mouse hands", "`state()` before and after, from the page"] },
  { n: 4, path: "Out of turn, too many stacks, too few, taking too long", gate: [], tests: ["tests/game.rules.test.ts", "tests/game.sim.test.ts", "tests/hands.player.test.ts"], lacks: ["a test report with the line ids of the answers, from the page"] },
  { n: 5, path: "Every row of \"What the player can do, and what they notice\"", gate: [], tests: ["tests/hands.moves.test.ts", "tests/hands.mouse.test.ts", "tests/talk-moments.test.ts"], lacks: ["a report of every row done once by scripted hands and once by mouse hands with the line id that answered"] },
  { n: 6, path: "The help", gate: [], tests: ["tests/ui.help-card.test.ts", "tests/ui.watch-seat.test.ts", "tests/ui.watch-time.test.ts", "tests/ui.ranking-card.test.ts", "tests/ui.ranking.held.test.ts"], lacks: ["stills of the card open, the name of the hand under the fan, the two held presses, the ranking card held"] },
  { n: 7, path: "Running out", gate: [], tests: ["tests/engine.keysnight.test.ts", "tests/engine.keysread.test.ts", "tests/game.night.test.ts"], lacks: ["three kept takes (keys won, keys lost, keys kept) with `state()`"] },
  { n: 8, path: "The end of a night, and sitting down again", gate: [], tests: ["tests/table.twonights.test.ts", "tests/game.night.test.ts", "tests/talk-system.test.ts"], lacks: ["a clip of the lamp going down, the page's one offer and the next night's welcome back"] },
  { n: 9, path: "Coming back after closing the browser", gate: [], tests: ["tests/engine.test.ts"], lacks: ["a report of a real browser closed and opened again; of storage removed and of storage broken"] },
  { n: 10, path: "A whole night by the scripted player, three seeds, in `capture` and in `autopilot`", gate: [/scripted whole night plays to its end in `capture`/, /scripted whole night plays to its end in `autopilot`/], tests: [], whole: true, lacks: [] },
  { n: 11, path: "The buy menu", gate: [], tests: ["tests/shop.wiring.test.ts", "tests/shop.comeback.test.ts", "tests/shop.economy-stress.test.ts", "tests/shop.onestill.test.ts"], lacks: ["one still for each of the eighteen things, bought, slid over and used"] },
  { n: 12, path: "Hands on the men", gate: [], tests: ["tests/hands.mans-thing.test.ts", "tests/shop.wiring.test.ts"], lacks: ["a report of every row of kit/13-SHOP.md, section 6, for each man", "three clips"] },
  { n: 13, path: "Captions", gate: [], tests: ["tests/ui.captions.clear.test.ts", "tests/engine.captions.test.ts", "tests/ui.lettering.test.ts", "tests/ui.caption-first-place.test.ts"], lacks: ["the caption measure over a whole scripted night", "the reading test's answers (kit/07, R8)"] },
  { n: 14, path: "The headset emulator", gate: [/visitor pass in the headset emulator/], tests: ["tests/emulator.hands.test.ts", "tests/engine.headset.test.ts", "tests/hands.xr-switch.test.ts"], lacks: ["a whole hand played with controllers in the emulator", "stills of the session and the seat's height read against `seat.eyeAboveTableM`"] },
  { n: 15, path: "The page permission for a headset", gate: [/hostcheck --strict/], tests: [], lacks: ["`host.xrCheck` read at the address given for headsets (the hostcheck record is of the build served as its own page from this machine)"] },
  { n: 16, path: "A phone-width window; a browser without WebGL", gate: [], tests: ["tests/page.test.ts", "tests/page.contextlost.test.ts"], lacks: ["two stills: a phone-width window, a browser without WebGL"] },
  { n: 17, path: "The page by keyboard only", gate: [], tests: ["tests/page.test.ts", "tests/ui.lettering.test.ts", "tests/copy.credits.test.ts", "tests/copy.seated.test.ts", "tests/copy.note.test.ts"], lacks: ["a report of every control reached and worked by keyboard only in a real browser"] },
  { n: 18, path: "The review menu", gate: [/README\.md` lists every review parameter/, /every event it names plays from an address/], tests: ["tests/engine.test.ts"], lacks: ["each README example opened in a browser, and a bad value's console note read there"] },
  { n: 19, path: "`?mode=probe` and `?mode=face`", gate: [], tests: ["tests/ui.faceview.test.ts"], lacks: [MODES_LACK] },
  { n: 20, path: "Loading", gate: [], tests: ["tests/page.defer-load.test.ts", "tests/livesound.loader.test.ts", "tests/talk.startreading.test.ts"], lacks: [SLOW_LACK] },
  { n: 21, path: "Comfort", gate: [/game in a real headset/], tests: [], lacks: ["frame runs of the fireball, the flare and the lamp", "a check that nothing moves the player or the horizon"] },
  { n: 22, path: "Words", gate: [], tests: ["tests/ui.words3d.test.ts", "tests/ui.lettering.test.ts"], lacks: ["a sheet of frames from a whole night", "the reading test of row 13"] },
];

/** The lines of a gate's printed output: { status: "PASS" | "FAIL" | "NOT MEASURED", name, detail }. Pure. */
export const gateLines = (text) =>
  String(text)
    .split("\n")
    .map((l) => /^(PASS|FAIL|NOT MEASURED)\s{2}(.*)$/.exec(l))
    .filter(Boolean)
    .map((m) => {
      // A name ends at the first ": " that is followed by the detail; names hold colons of their own, so the
      // whole line is kept as `line` and matched by pattern.
      return { status: m[1], line: m[2] };
    });

/** One row's verdict from what was gathered. Pure. `gate`: matched lines; `tests`: [{ file, passed, failed, ran }]. */
export const verdictOf = (row, gate, tests) => {
  const red = gate.some((g) => g.status === "FAIL") || tests.some((t) => t.failed > 0);
  if (red) return "FAIL";
  const allGate = row.gate.length > 0 && gate.length >= row.gate.length && gate.every((g) => g.status === "PASS");
  if (row.whole && allGate && !row.lacks.length) return "PASS";
  return "NOT MEASURED";
};

/**
 * Row 22's evidence, "A sheet of frames from a whole night", from the record of tools/nightsheet.mjs. Pure.
 * A whole record of this commit is named, and what the row then lacks is the reading by eye; the row is not
 * passed by it. Any other record leaves the row lacking its sheet.
 */
export const sheetEvidence = (record, head) => {
  const lacksSheet = { made: false, line: "", lacks: ["a sheet of frames from a whole night"] };
  if (!record || record.what !== "nightsheet") return lacksSheet;
  const of = String(record.commit ?? "").replace(/\+changes$/, "");
  if (!(of.length >= 7 && head && (String(head).startsWith(of) || of.startsWith(String(head))))) return { ...lacksSheet, line: `a night sheet of commit ${record.commit ?? "none"} was given: not of this commit, not read` };
  const w = record.words ?? {};
  const sheets = Array.isArray(record.sheets) ? record.sheets : [];
  const line = `\`node tools/nightsheet.mjs\`: ${w.frames ?? 0} frames of a whole night, seed ${record.seed}, on ${sheets.length} sheet${sheets.length === 1 ? "" : "s"}; by the game's own state a drawn caption in ${w.captions ?? 0} frames, the help with the name of the hand in ${w.helpWithHandName ?? 0}, the house card in ${w.card ?? 0}; ${(record.pageErrors ?? []).length} page errors${record.ended === true ? "" : "; the night did NOT end"}${record.failed ? `; it stopped: ${record.failed}` : ""}`;
  if (record.passed !== true || record.ended !== true || !sheets.length) return { ...lacksSheet, line };
  return { made: true, line, lacks: [`the sheet of frames is made (${sheets.join(", ")}) but nobody has read it by eye`] };
};

/**
 * Row 13's evidence, "The caption measure over a scripted night", from records of tools/lib/caption-night.ts. Pure.
 * The measure is whole when records of this commit hold a night with captions on and a night with the capture
 * switch. `red`: a night the tool did not pass (its own `ok`), which fails the row. A green measure does not pass
 * the row: the reading test's answers are a reader's.
 */
export const captionEvidence = (records, head) => {
  const LACK = "the caption measure over a whole scripted night";
  const mine = [];
  const lines = [];
  for (const r of records ?? []) {
    if (!r || r.what !== "caption-night") continue;
    const of = String(r.commit ?? "").replace(/\+changes$/, "");
    if (of.length >= 7 && head && (String(head).startsWith(of) || of.startsWith(String(head)))) mine.push(r);
    else lines.push(`a caption measure of commit ${r.commit ?? "none"} was given: not of this commit, not read`);
  }
  const nightsOf = (off) => mine.filter((r) => (r.switchedOff === true) === off).flatMap((r) => (Array.isArray(r.nights) ? r.nights : []));
  const on = nightsOf(false);
  const off = nightsOf(true);
  if (!on.length && !off.length) return { made: false, red: false, lines, lacks: [LACK] };
  for (const n of [...on, ...off]) lines.push(`\`npx tsx tools/lib/caption-night.ts\`: ${n.line ?? `seed ${n.seed}: no line`}`);
  const red = [...on, ...off].some((n) => n.ok !== true);
  const lacks = [];
  if (!on.length) lacks.push(`${LACK} with captions on: not run`);
  if (!off.length) lacks.push("the caption measure with the capture switch (`captions.captureSwitch`): not run");
  return { made: lacks.length === 0, red, lines, lacks };
};

/** The words a row lacks while nobody has given the reading test's answers (rows 13 and 22). */
export const READING_LACKS = ["the reading test's answers (kit/07, R8)", "the reading test of row 13"];
/**
 * Rows 13 and 22's evidence of the reading test (kit/07, R8), from the records of tools/reading.mjs. Pure.
 * `key`: reading.key.json (what: "reading"); `reads`: the reading.read.*.json records of that key.
 * A fresh reviewer's answers alone count: `red` when one holds a wrong or missing word ("a severe fault");
 * `read` when a fresh reviewer read every frame right. Frames with no fresh reader, a machine's reading, a
 * record of another commit or a key that is not whole leave the row lacking the answers.
 */
export const readingEvidence = (key, reads, head) => {
  const none = { made: false, read: false, red: false, lines: [], lack: "the reading test's answers (kit/07, R8): no frames of this commit were given" };
  if (!key || key.what !== "reading") return none;
  const same = (commit) => {
    const of = String(commit ?? "");
    // A record of a tree with changes ("…+changes") is of no commit: its frames may be of other code.
    return /^[0-9a-f]{7,40}$/.test(of) && Boolean(head) && (String(head).startsWith(of) || of.startsWith(String(head)));
  };
  if (!same(key.commit)) return { ...none, lines: [`the reading test's frames of commit ${key.commit ?? "none"} were given: not of this commit, not read`] };
  const frames = Array.isArray(key.frames) ? key.frames : [];
  const lines = [`\`node tools/reading.mjs\`: ${frames.length} frame${frames.length === 1 ? "" : "s"} from the seat at the ${key.tier ?? "?"} tier, ${key.pixelsPerDegree ?? "?"} pixels to a degree in the middle (${frames.map((f) => f.what).join("; ")})`];
  if (key.whole !== true || !frames.length) return { made: false, read: false, red: false, lines, lack: "the reading test's answers (kit/07, R8): the frames are not whole" };
  const mine = (reads ?? []).filter((r) => r && r.what === "reading.read" && same(r.keyCommit) && Array.isArray(r.lines));
  const count = (r, v) => r.lines.filter((l) => l.verdict === v).length;
  for (const r of mine) lines.push(`read by ${r.reader}${r.fresh === true ? ", who says it is fresh (STATED)" : ", not a fresh reviewer: a measure only"}${r.fresh === true ? `: ${count(r, "PASS")} of ${r.lines.length} frames read right, ${count(r, "FAIL")} with a wrong or missing word` : ""}`);
  const fresh = mine.filter((r) => r.fresh === true);
  const red = fresh.some((r) => count(r, "FAIL") > 0);
  const read = !red && fresh.some((r) => r.lines.length === frames.length && count(r, "PASS") === frames.length);
  return { made: true, read, red, lines, lack: read ? "" : red ? "the reading test (kit/07, R8): a fresh reviewer read a wrong or missing word" : `the reading test's frames are made (${frames.length}) but no fresh reviewer has written down what each says (kit/07, R8)` };
};

const short = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

/** Runs test files in one vitest project; gives { file: { passed, failed, ran } }. */
const runTests = (files, project, work) => {
  const out = {};
  if (!files.length) return out;
  const report = `${work}/qa-rows.${project}.json`;
  rmSync(report, { force: true });
  const r = spawnSync("npx", ["vitest", "run", "--project", project, ...files, "--reporter=json", `--outputFile=${report}`], { cwd: root, encoding: "utf8", maxBuffer: 1 << 28, timeout: 3 * 60 * 60 * 1000 });
  let data = null;
  try {
    data = JSON.parse(readFileSync(report, "utf8"));
  } catch {
    data = null;
  }
  for (const f of files) out[f] = { ran: false, passed: 0, failed: 0, why: data ? "vitest gave no result for the file" : `vitest wrote no report (exit ${r.status})` };
  for (const t of data?.testResults ?? []) {
    const file = String(t.name).replace(`${root}/`, "");
    if (!(file in out)) continue;
    const rows = t.assertionResults ?? [];
    const failed = rows.filter((a) => a.status === "failed").length + (t.status === "failed" && !rows.some((a) => a.status === "failed") ? 1 : 0);
    out[file] = { ran: true, passed: rows.filter((a) => a.status === "passed").length, failed, failedNames: rows.filter((a) => a.status === "failed").map((a) => a.fullName ?? a.title) };
  }
  return out;
};

const run = () => {
  const args = process.argv.slice(2);
  const value = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : "");
  const gateFile = value("--gate");
  if (!gateFile || !existsSync(resolve(root, gateFile))) {
    console.error("Usage: node tools/lib/qa-rows.mjs --gate <the printed output of `npm run gate -- --phase 8`> [--nightsheet <nightsheet.json>] [--captions <caption-night records, with commas>] [--reading <the folder of tools/reading.mjs>] [--emulator <records of tools/emulator/hands-play.mjs --input controller and tools/emulator/seat.mjs, with commas>] [--page <records of tools/pagestills.mjs, tools/keyboardpass.mjs and tools/reviewmenu.mjs, with commas>] [--visitor <the folder of tools/visitor.mjs>] [--no-browser] [--out DIR]");
    return 2;
  }
  const noBrowser = args.includes("--no-browser");
  const sh = (c, a) => (spawnSync(c, a, { cwd: root, encoding: "utf8" }).stdout || "").trim();
  const head = sh("git", ["rev-parse", "--short=8", "HEAD"]);
  const dirty = sh("git", ["status", "--porcelain", "--", "src", "public", "config", "script", "tests"]) ? "+changes" : "";
  const outDir = resolve(root, value("--out") || dirname(gateFile));
  const work = resolve(root, "out", "work", "gate");
  mkdirSync(outDir, { recursive: true });
  mkdirSync(work, { recursive: true });
  const lines = gateLines(readFileSync(resolve(root, gateFile), "utf8"));
  let sheetRecord = null;
  try {
    if (value("--nightsheet")) sheetRecord = JSON.parse(readFileSync(resolve(root, value("--nightsheet")), "utf8"));
  } catch {
    sheetRecord = null;
  }
  // --captions FILE[,FILE]: records of tools/lib/caption-night.ts (captions on; with the capture switch).
  const captionRecords = value("--captions").split(",").filter(Boolean).map((f) => {
    try {
      return JSON.parse(readFileSync(resolve(root, f), "utf8"));
    } catch {
      return null;
    }
  });
  // --reading DIR: the folder of tools/reading.mjs (reading.key.json and its reading.read.*.json).
  const readJson = (f) => {
    try {
      return JSON.parse(readFileSync(f, "utf8"));
    } catch {
      return null;
    }
  };
  const readingDir = value("--reading") ? resolve(root, value("--reading")) : "";
  const readingKey = readingDir ? readJson(join(readingDir, "reading.key.json")) : null;
  const readingReads = readingDir && existsSync(readingDir) ? readdirSync(readingDir).filter((f) => /^reading\.read\..+\.json$/.test(f)).sort().map((f) => readJson(join(readingDir, f))) : [];
  // --emulator FILE[,FILE]: the records of the emulator runs for row 14 (again with controllers; the seat).
  const emulatorRecords = value("--emulator").split(",").filter(Boolean).map((f) => readJson(resolve(root, f))).filter(Boolean);
  const emuControllers = emulatorRecords.find((r) => r.emulator?.input === "controller") ?? null;
  const emuSeat = emulatorRecords.find((r) => Array.isArray(r.sessions)) ?? null;
  // --page FILE[,FILE]: the records of tools/pagestills.mjs (row 16), tools/keyboardpass.mjs (row 17) and
  // tools/reviewmenu.mjs (row 18).
  const pageRecords = value("--page").split(",").filter(Boolean).map((f) => ({ file: f, record: readJson(resolve(root, f)) })).filter((x) => x.record);
  // --visitor DIR: the folder of tools/visitor.mjs (visitor.json, hand.mp4, state.before.json, state.after.json)
  // for row 3.
  const visitorDir = value("--visitor") ? resolve(root, value("--visitor")) : "";
  const visitorRecord = visitorDir ? readJson(join(visitorDir, "visitor.json")) : null;
  const visitorFiles = visitorDir
    ? {
        clip: existsSync(join(visitorDir, "hand.mp4")) ? { path: `${value("--visitor").replace(/\/$/, "")}/hand.mp4`, bytes: statSync(join(visitorDir, "hand.mp4")).size } : null,
        before: readJson(join(visitorDir, "state.before.json")),
        after: readJson(join(visitorDir, "state.after.json")),
        beforePath: `${value("--visitor").replace(/\/$/, "")}/state.before.json`,
        afterPath: `${value("--visitor").replace(/\/$/, "")}/state.after.json`,
      }
    : {};
  // A record made on an earlier commit is read as this commit's only when git says the game's own files (src,
  // public, config, script) are the same in both: then only papers and tools were committed since.
  const sameGameAs = (commit) => {
    const of = String(commit ?? "").replace(/\+changes$/, "");
    return /^[0-9a-f]{7,40}$/.test(of) && of === String(commit ?? "") && spawnSync("git", ["diff", "--quiet", of, "HEAD", "--", "src", "public", "config", "script"], { cwd: root }).status === 0;
  };
  const config = readFileSync(resolve(root, "vite.config.ts"), "utf8");
  const all = [...new Set(ROWS.flatMap((r) => r.tests))];
  const gone = all.filter((f) => !existsSync(resolve(root, f)));
  const browser = all.filter((f) => !gone.includes(f) && config.includes(`"${f}"`));
  const unit = all.filter((f) => !gone.includes(f) && !browser.includes(f));
  const began = Date.now();
  const results = { ...runTests(unit, "unit", work), ...(noBrowser ? {} : runTests(browser, "browser", work)) };
  for (const f of gone) results[f] = { ran: false, passed: 0, failed: 0, why: "the file is not in this tree" };
  if (noBrowser) for (const f of browser) results[f] = { ran: false, passed: 0, failed: 0, why: "opens a browser; not run (--no-browser)" };
  const seconds = Math.round((Date.now() - began) / 1000);

  const rows = ROWS.map((row) => {
    const gate = row.gate.map((re) => lines.find((l) => re.test(l.line))).filter(Boolean);
    const tests = row.tests.map((file) => ({ file, ...results[file] }));
    const out = { n: row.n, path: row.path, verdict: verdictOf(row, gate, tests), gate, tests, lacks: [...(row.whole ? [] : [LIVE]), ...row.lacks] };
    if (row.n === 22) {
      // A sheet made on an earlier commit is read as this commit's only when git says the game's own files
      // (src, public, config, script) are the same in both: then only papers and tools were committed since.
      const of = String(sheetRecord?.commit ?? "").replace(/\+changes$/, "");
      const sameGame = /^[0-9a-f]{7,40}$/.test(of) && spawnSync("git", ["diff", "--quiet", of, "HEAD", "--", "src", "public", "config", "script"], { cwd: root }).status === 0;
      const e = sheetEvidence(sheetRecord, sameGame ? of : head);
      out.lacks = [...out.lacks.filter((l) => l !== "a sheet of frames from a whole night"), ...e.lacks];
      if (e.line) out.evidence = [sameGame && !head.startsWith(of) && !of.startsWith(head) ? `${e.line}; made on commit ${of}, whose src, public, config and script are the same as this commit's` : e.line];
    }
    if (row.n === 3) {
      const given = visitorRecord && sameGameAs(visitorRecord.commit) ? { ...visitorRecord, commit: head } : visitorRecord;
      const e = visitorEvidence(given, visitorFiles, head);
      out.lacks = [...out.lacks.filter((l) => l !== CLIP_LACK && l !== STATE_LACK), ...e.lacks];
      const older = visitorRecord && sameGameAs(visitorRecord.commit) && !head.startsWith(visitorRecord.commit) && !String(visitorRecord.commit).startsWith(head);
      if (e.lines.length) out.evidence = [...e.lines.map((l) => short(l, 700)), ...(older ? [`the record was made on commit ${visitorRecord.commit}, whose src, public, config and script are the same as this commit's`] : [])];
      if (e.red) out.verdict = "FAIL";
    }
    if (row.n === 13) {
      const e = captionEvidence(captionRecords.map((r) => (sameGameAs(r?.commit) ? { ...r, commit: head } : r)), head);
      out.lacks = [...out.lacks.filter((l) => l !== "the caption measure over a whole scripted night"), ...e.lacks];
      if (e.lines.length) out.evidence = e.lines.map((l) => short(l, 700));
      if (e.red) out.verdict = "FAIL";
    }
    if (row.n === 13 || row.n === 22) {
      const as = (c) => (sameGameAs(c) ? head : c);
      const e = readingEvidence(readingKey ? { ...readingKey, commit: as(readingKey.commit) } : null, readingReads.map((r) => (r ? { ...r, keyCommit: as(r.keyCommit) } : r)), head);
      out.lacks = [...out.lacks.filter((l) => !READING_LACKS.includes(l)), ...(e.lack ? [e.lack] : [])];
      if (e.lines.length) out.evidence = [...(out.evidence ?? []), ...e.lines.map((l) => short(l, 700))];
      if (e.red) out.verdict = "FAIL";
    }
    if (row.n === 14) {
      const as = (r) => (r && sameGameAs(r.commit) ? { ...r, madeOn: r.commit, commit: head } : r);
      const e = emulatorEvidence({ controllers: as(emuControllers), seat: as(emuSeat) }, head);
      out.lacks = [...out.lacks.filter((l) => l !== CONTROLLERS_LACK && l !== SEAT_LACK), ...e.lacks];
      const of = [emuControllers, emuSeat].filter((r) => r && sameGameAs(r.commit) && !head.startsWith(r.commit) && !String(r.commit).startsWith(head)).map((r) => r.commit);
      if (e.lines.length) out.evidence = [...e.lines.map((l) => short(l, 700)), ...(of.length ? [`the emulator's records were made on commit ${[...new Set(of)].join(" and ")}, whose src, public, config and script are the same as this commit's`] : [])];
      if (e.red) out.verdict = "FAIL";
    }
    if (PAGE_ROWS[row.n]) {
      const kept = pageRecords.find((x) => rowOf(x.record) === row.n) ?? null;
      const given = kept ? kept.record : null;
      const e = pageEvidence(row.n, given && sameGameAs(given.commit) ? { ...given, commit: head } : given, head, kept ? kept.file : "");
      out.lacks = [...out.lacks.filter((l) => l !== PAGE_ROWS[row.n].lack), ...e.lacks];
      const older = given && sameGameAs(given.commit) && !head.startsWith(given.commit) && !String(given.commit).startsWith(head);
      if (e.lines.length) out.evidence = [...e.lines.map((l) => short(l, 700)), ...(older ? [`the record was made on commit ${given.commit}, whose src, public, config and script are the same as this commit's`] : [])];
      if (e.red) out.verdict = "FAIL";
    }
    return out;
  });
  const count = (v) => rows.filter((r) => r.verdict === v).length;
  const made = sh("env", ["TZ=America/Denver", "date", "+%b %-d, %Y, %-I:%M %p MT"]);
  const md = [];
  md.push(`# QA rows, commit ${head}${dirty}`);
  md.push("");
  md.push(`The 22 rows of "The product" in \`kit/09-QA-GAUNTLET.md\`, as measured by \`node tools/lib/qa-rows.mjs --gate ${gateFile}\` on ${made} (${seconds} s of tests). The build is not frozen: this is a reading of one commit, not the gauntlet's pass.`);
  md.push("");
  md.push(`**${count("PASS")} PASS, ${count("FAIL")} FAIL, ${count("NOT MEASURED")} NOT MEASURED of ${rows.length}.** NOT MEASURED counts as not passed. Nothing here was run at the live address, in a real headset, by eye or by ear. A test file "bears on" a row: its green does not prove the row.`);
  md.push("");
  for (const r of rows) {
    md.push(`## ${r.n}. ${r.path}: ${r.verdict}`);
    md.push("");
    for (const g of r.gate) md.push(`- Gate, ${g.status}: ${short(g.line, 420)}`);
    for (const t of r.tests) md.push(`- Test, bears on the row: \`${t.file}\`: ${t.ran ? `${t.passed} passed, ${t.failed} failed${t.failed ? ` (${short((t.failedNames || []).join(" | "), 300)})` : ""}` : `not run: ${t.why}`}`);
    // A red measure fails its row (the caption measure, row 13); a green one never passes a row by itself.
    for (const e of r.evidence ?? []) md.push(`- ${/: FAIL\s/.test(e) ? "Measure, fails the row" : "Evidence, not a verdict"}: ${e}`);
    for (const l of r.lacks) md.push(`- Not measured: ${l}`);
    md.push("");
  }
  writeFileSync(`${outDir}/qa-rows.md`, md.join("\n"));
  writeFileSync(`${outDir}/qa-rows.json`, `${JSON.stringify({ made, commit: `${head}${dirty}`, gate: gateFile, seconds, pass: count("PASS"), fail: count("FAIL"), notMeasured: count("NOT MEASURED"), rows }, null, 2)}\n`);
  for (const r of rows) console.log(`${r.verdict}  row ${r.n}, ${r.path}: ${r.gate.length} gate line(s); tests ${r.tests.filter((t) => t.ran).reduce((s, t) => s + t.passed, 0)} passed, ${r.tests.reduce((s, t) => s + (t.failed || 0), 0)} failed, ${r.tests.filter((t) => !t.ran).length} file(s) not run`);
  console.log(`QA rows: ${count("PASS")} PASS, ${count("FAIL")} FAIL, ${count("NOT MEASURED")} NOT MEASURED of ${rows.length}. File: ${`${outDir}/qa-rows.md`.replace(`${root}/`, "")}`);
  return count("PASS") === rows.length ? 0 : 1;
};

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) process.exit(run());
