// The lines of the Phase 2 gate that read a record or a text (kit/08-BUILD-ORDER.md, Phase 2: "Gate:
// build, tests, `determinism` and `hostcheck` green; a scripted hand plays to its end in `capture` and in
// the emulator; the blockout plays from the deployed address; every part registered; judged list
// written."). tools/gate.mjs runs the commands and hands their records here; each function gives
// { ok, detail } and decides nothing beyond what the record or the text says. A record that is missing or
// cannot be read is a failure, never a pass.
// Tests: tests/tools.gate.test.ts (made-up records and made-up PROGRESS text in a temp folder).
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const short = (s, n = 170) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
const readRecord = (file) => {
  if (!file || !existsSync(file)) return { fault: `${file ?? "the record"} is missing` };
  try {
    return { record: JSON.parse(readFileSync(file, "utf8")) };
  } catch (e) {
    return { fault: `${file} cannot be read as JSON: ${e.message}` };
  }
};
/** A commit as a record writes it, without the mark of uncommitted changes. */
export const bare = (commit) => String(commit ?? "").replace(/\+changes$/, "");
const sameCommit = (a, b) => !!a && !!b && (a.startsWith(b) || b.startsWith(a)) && Math.min(a.length, b.length) >= 7;

/** The text of one "## name" section of kit/PROGRESS.md. */
export const sectionOf = (text, name) => {
  const m = new RegExp(`^## ${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\n([\\s\\S]*?)(?=^## )`, "m").exec(text + "\n## ");
  return m ? m[1] : "";
};

/** A terminal's colours taken out. */
const plain = (s) => String(s ?? "").replace(/\u001b\[[0-9;]*m/g, "");
const cutTo = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);

/**
 * The failed rows of vitest's JSON report, each as "file > the row's name (the first line of why)", and a file
 * that failed with no failed row (it could not be read or run) as "file: the file itself failed (why)". The
 * lead's B1622 (5): MEASURED before this, 83 minutes of phase 0 and its line held vitest's last output line and
 * named no row.
 */
export const failedRowsOf = (report, root = "") => {
  if (!report || !Array.isArray(report.testResults)) return [];
  const base = root ? root.replace(/\/$/, "") + "/" : "";
  const first = (m) => plain(m).split("\n")[0].trim();
  const rows = [];
  for (const f of report.testResults) {
    const file = String(f.name ?? "").replace(base, "");
    const red = (f.assertionResults ?? []).filter((t) => t.status === "failed");
    for (const t of red) {
      const why = first(t.failureMessages?.[0]);
      rows.push(cutTo(`${file} > ${plain(t.fullName || t.title)}${why ? ` (${why})` : ""}`, 200));
    }
    if (f.status === "failed" && !red.length) {
      const why = first(f.message);
      rows.push(cutTo(`${file}: the file itself failed${why ? ` (${why})` : ""}`, 200));
    }
  }
  return rows;
};
/** The first 12 failed rows by name, the rest counted. */
const namedRows = (rows) => `${rows.slice(0, 12).join("; ")}${rows.length > 12 ? `; and ${rows.length - 12} more` : ""}`;
const countsOf = (report) => {
  const notPassed = report.numTotalTests - report.numPassedTests;
  return `${report.numPassedTests} of ${report.numTotalTests} tests passed in ${report.testResults.length} files${notPassed ? ` (${report.numFailedTests} failed, ${notPassed - report.numFailedTests} skipped or not run)` : ""}`;
};

/** c. Every test of the repo (vitest's JSON report) and the typecheck. A red line names its failed rows. */
export const testsLine = (report, vitestExit, typecheckExit, root = "") => {
  if (!report || !Array.isArray(report.testResults)) return { ok: false, detail: `vitest gave no report (exit ${vitestExit}); typecheck exit ${typecheckExit}` };
  const ok = vitestExit === 0 && report.numTotalTests > 0 && report.numFailedTests === 0 && report.numPassedTests === report.numTotalTests && typecheckExit === 0;
  const rows = failedRowsOf(report, root);
  return { ok, detail: `${countsOf(report)}, vitest exit ${vitestExit}; typecheck exit ${typecheckExit}${rows.length ? `; failed: ${namedRows(rows)}` : ""}` };
};

/**
 * Phase 0's tests line. Its bar is what it was: vitest's exit code. What it says is new: the counts, and on a red
 * run the failed rows by name and where the whole report lies, where it gave vitest's last output line.
 */
export const testsRunLine = (report, vitestExit, root = "", reportFile = "") => {
  const head = `\`npx vitest run\` exit ${vitestExit}.`;
  if (!report || !Array.isArray(report.testResults)) return { ok: false, detail: `${head} vitest gave no report` };
  const rows = failedRowsOf(report, root);
  const ok = vitestExit === 0;
  const why = ok ? "" : rows.length ? `; failed: ${namedRows(rows)}` : "; no failed row in the report: an error outside the tests (an unhandled error, or a file that could not be run); read the run's own output";
  return { ok, detail: `${head} ${countsOf(report)}${why}${!ok && reportFile ? `; the whole report: ${reportFile}` : ""}` };
};

/** d. The repeatability proof on one preset: the command's exit and its record, out/work/determinism/determinism.json. */
export const determinismLine = (file, { preset, head, exit }) => {
  const { record, fault } = readRecord(file);
  if (fault) return { ok: false, detail: `exit ${exit}; ${fault}` };
  const checks = Array.isArray(record.checks) ? record.checks : [];
  const red = checks.filter((c) => c.pass !== true);
  const twice = checks.find((c) => /take made twice/.test(c.name ?? ""));
  const faults = [];
  if (exit !== 0) faults.push(`the command's exit was ${exit}`);
  if (record.pass !== true) faults.push("the record does not say pass");
  if (record.preset !== preset) faults.push(`the record is of preset ${record.preset}, not ${preset}`);
  if (!sameCommit(bare(record.commit), head)) faults.push(`the record is of commit ${record.commit}, not ${head}`);
  if (!checks.length) faults.push("the record holds no check");
  if (red.length) faults.push(`failed: ${red.map((c) => c.name).join("; ")}`);
  if (!twice) faults.push("the record has no take made twice");
  return { ok: !faults.length, detail: faults.length ? short(faults.join("; "), 300) : short(`${checks.length} of ${checks.length} checks, the same every time; ${twice.detail}`, 300) };
};

/** The files of the working tree that go into the built site: a change in one of them makes a record of "HEAD+changes" a record of another site. */
export const SITE_SOURCES = /^(src\/|public\/|config\/|index\.html$|vite\.config\.|package\.json$|package-lock\.json$|tools\/build\.mjs$|tools\/hostcheck\.mjs$|tools\/lib\/(facts|paths|reference-setup)\.mjs$)/;

/**
 * e. hostcheck's record, out/work/hostcheck/hostcheck.json: pass, cleanBuild, and the commit HEAD.
 * `changed` is what `git status --porcelain` names now; a record made with uncommitted changes counts as
 * HEAD only when none of them is a source of the site.
 */
export const hostcheckLine = (file, { head, strict, exit, changed = [] }) => {
  const { record, fault } = readRecord(file);
  if (fault) return { ok: false, detail: `exit ${exit}; ${fault}` };
  const faults = [];
  if (exit !== 0) faults.push(`the command's exit was ${exit}`);
  if (record.pass !== true) faults.push("the record does not say pass");
  if (record.cleanBuild !== true) faults.push("the record is not of a clean build");
  if (!sameCommit(bare(record.commit), head)) faults.push(`the record is of commit ${record.commit ?? "none"}, not HEAD ${head}`);
  else if (/\+changes$/.test(String(record.commit))) {
    const site = changed.filter((f) => SITE_SOURCES.test(f));
    if (site.length || !changed.length) faults.push(site.length ? `the record is of ${record.commit}: uncommitted changes in what the site is built from (${short(site.join(", "), 120)})` : `the record is of ${record.commit} and the gate was not told what had changed`);
  }
  const rows = Array.isArray(record.lines) ? record.lines : [];
  const red = rows.filter((l) => l.pass !== true);
  if (red.length) faults.push(`failed: ${red.map((l) => l.name).join("; ")}`);
  const warned = rows.filter((l) => l.warn === true);
  if (strict && warned.length) faults.push(`a warning under --strict: ${warned.map((l) => l.name).join("; ")}`);
  if (faults.length) return { ok: false, detail: short(faults.join("; "), 400) };
  const how = strict ? "run with --strict (public/audio/manifest.json is in the tree)" : "run without --strict (no public/audio/manifest.json in the tree)";
  const warning = warned.length ? ` WARNING, ${warned.length}: ${warned.map((l) => `${l.name}: ${l.detail}`).join("; ")}` : "";
  return { ok: true, detail: short(`${how}; pass, a clean build, commit ${record.commit}; ${rows.length} lines.${warning}`, 520) };
};

/** The systems that are the player's hands (src/core/systems.ts): the hands and the reader of their moves. */
export const HAND_SYSTEMS = ["hands", "moves"];

/** f. A take of the whole hand made in capture: its happenings hold hand_ended, and the player's hands are no stand-in. */
export const captureLine = (file, { preset, seed, exit = 0 } = {}) => {
  const { record: take, fault } = readRecord(file);
  if (fault) return { ok: false, detail: `the take was not made (exit ${exit}): ${fault}` };
  const game = take.slices && Array.isArray(take.slices.game) ? take.slices.game : null;
  const faults = [];
  if (exit !== 0) faults.push(`the command's exit was ${exit}`);
  if (preset !== undefined && take.preset !== preset) faults.push(`the take is of preset ${take.preset}, not ${preset}`);
  if (seed !== undefined && take.seed !== seed) faults.push(`the take is of seed ${take.seed}, not ${seed}`);
  if (take.mode !== undefined && take.mode !== "capture") faults.push(`the take was made in ${take.mode}, not in capture`);
  let ended = -1;
  let count = 0;
  if (!game) faults.push("the take holds no game slices, so no happening can be read");
  else
    for (const [tick, slice] of game)
      for (const e of slice.happenings ?? []) {
        count++;
        if (e.kind === "hand_ended" && ended < 0) ended = tick;
      }
  if (game && ended < 0) faults.push(`no hand_ended among the ${count} happenings of its ${take.ticks} ticks`);
  if (!Array.isArray(take.standIns)) faults.push("the take does not say which systems are stand-ins");
  else {
    const hands = take.standIns.filter((s) => HAND_SYSTEMS.includes(s));
    if (hands.length) faults.push(`the player's hands are a stand-in (systems ${hands.join(", ")})`);
  }
  if (faults.length) return { ok: false, detail: short(faults.join("; "), 320) };
  return { ok: true, detail: `preset ${take.preset}, seed ${take.seed}: hand_ended at tick ${ended} of ${take.ticks}, ${count} happenings; the player's hands are the real system (stand-ins left: ${take.standIns.join(", ") || "none"})` };
};

/** g. Is the emulator's record of this commit, so that it can be read without a new run? */
export const emulatorFresh = (file, head) => {
  const { record } = readRecord(file);
  return !!record && sameCommit(bare(record.commit), head);
};
/**
 * Runs a command that writes a tracked file, keeps what it wrote at `kept` (under out/work/) and puts the
 * tracked file back byte for byte as it was (or takes it away if it was not there), also when the run throws.
 * Gives back what `run` gave.
 */
export const asItWas = (tracked, kept, run) => {
  const before = existsSync(tracked) ? readFileSync(tracked) : null;
  rmSync(kept, { force: true });
  try {
    return run();
  } finally {
    const after = existsSync(tracked) ? readFileSync(tracked) : null;
    if (after && !(before && before.equals(after))) {
      mkdirSync(dirname(kept), { recursive: true });
      writeFileSync(kept, after);
    }
    if (before) {
      if (!after || !before.equals(after)) writeFileSync(tracked, before);
    } else rmSync(tracked, { force: true });
  }
};
/** g. Report the input actually used, including the separate controller replay. */
export const emulatorLine = (file, { head, ran, exit = 0 }) => {
  const { record, fault } = readRecord(file);
  const controller = record?.emulator?.input === "controller";
  const by = controller ? "emulated controllers" : "emulated tracked hands";
  const how = ran ? `node tools/emulator/hands-play.mjs${controller ? " --input controller" : ""} exit ${exit}` : "the record read, not run again";
  if (fault) return { ok: false, detail: `emulator, not a headset. ${how}; ${fault}` };
  const hands = Array.isArray(record.hands) ? record.hands : [];
  const ended = hands.filter((h) => h.handEnded === true && Number.isInteger(h.endedAtTick) && h.endedAtTick >= 0 && h.xrFramesStepped > 0);
  const lost = ended.filter((h) => h.everyTick && h.everyTick.ticksWithoutJoints > 0);
  const faults = [];
  if (!sameCommit(bare(record.commit), head)) faults.push(`the record is of commit ${record.commit ?? "none"}, not HEAD ${head}`);
  if (!record.emulator || !(record.emulator.xrFrames > 0)) faults.push("the record names no emulator that stepped a frame");
  if (!hands.length) faults.push("the record holds no hand");
  else if (!ended.length) faults.push(`no hand reached its end (${hands.length} played: ${hands.map((h) => `seed ${h.seed}${h.error ? ` failed: ${h.error}` : ` stopped at tick ${h.ticks}`}`).join("; ")})`);
  const notEnded = hands.filter((h) => !ended.includes(h));
  const fake = /fake table/i.test(String(record.what ?? "")) ? " The record says the table was the FAKE one of src/hands/fake-table.ts." : "";
  if (faults.length) return { ok: false, detail: short(`emulator, not a headset. ${how}; ${faults.join("; ")}`, 420) };
  return {
    ok: true,
    detail: short(`emulator, not a headset (${record.emulator.profile ?? "profile not named"}). ${how}; ${ended.length} of ${hands.length} hands reached their end by ${by} (${ended.map((h) => `seed ${h.seed} at tick ${h.endedAtTick}`).join(", ")})${notEnded.length ? `; NOT ended: seeds ${notEnded.map((h) => h.seed).join(", ")}` : ""}${lost.length ? `; ticks without joints in seeds ${lost.map((h) => h.seed).join(", ")}` : ""}; commit ${record.commit}.${fake}`, 520),
  };
};

/**
 * h. The line "- Live address:" under Status: the words "Phase 2 blockout" and "MEASURED", and "commit "
 * with a commit whose site is the site of HEAD. `siteOf(commit)` answers for a commit: { ok, why }.
 */
export const liveLine = (progress, siteOf) => {
  const line = /^- Live address:.*$/m.exec(sectionOf(progress, "Status"));
  if (!line) return { ok: false, detail: 'no line that starts "- Live address:" under "Status"' };
  const text = line[0];
  const faults = [];
  if (!/https?:\/\/\S+/.test(text)) faults.push("it holds no address");
  if (!/Phase 2 blockout/.test(text)) faults.push('it does not hold the words "Phase 2 blockout"');
  if (!/MEASURED/.test(text)) faults.push('it does not hold the word "MEASURED"');
  const commits = [...text.matchAll(/commit `?([0-9a-f]{7,40})\b/g)].map((m) => m[1]);
  let good = null;
  const whys = [];
  for (const c of commits) {
    const r = siteOf(c);
    if (r.ok) {
      good = { c, why: r.why };
      break;
    }
    whys.push(`${c.slice(0, 7)}: ${r.why}`);
  }
  if (!commits.length) faults.push('it names no commit (the word "commit " and at least seven characters of the hash)');
  else if (!good) faults.push(`no commit it names has the site of HEAD (${whys.join("; ")})`);
  if (faults.length) return { ok: false, detail: short(`the "Live address" line: ${faults.join("; ")}`, 420) };
  return { ok: true, detail: short(`logged, not opened by the gate (a bot check answers a headless browser): Phase 2 blockout, MEASURED, commit ${good.c.slice(0, 7)} (${good.why}): ${text.replace(/\s+/g, " ")}`, 420) };
};

/** i. The register is what its sources give, every stand-in flag in src names a row, every row has a state. */
export const partsLine = ({ checkExit, checkTail = "", partsRecordFile, registerFile, states = ["stand-in", "built", "fallback"] }) => {
  const faults = [];
  if (checkExit !== 0) faults.push(`node parts/make-parts.mjs --check exit ${checkExit}${checkTail ? ` (${short(checkTail, 120)})` : ""}`);
  const reg = readRecord(registerFile);
  const rows = reg.record && Array.isArray(reg.record.rows) ? reg.record.rows : null;
  if (!rows) faults.push(reg.fault ?? `${registerFile} holds no rows`);
  else if (!rows.length) faults.push("the register holds no row");
  const stateless = rows ? rows.filter((r) => !states.includes(r.state)) : [];
  if (stateless.length) faults.push(`${stateless.length} rows with no state among ${states.join(", ")}: ${short(stateless.slice(0, 5).map((r) => `${r.id} (${r.state ?? "none"})`).join(", "), 140)}`);
  const parts = readRecord(partsRecordFile);
  if (parts.fault) faults.push(`the flags were not checked: ${parts.fault}`);
  else {
    const p = parts.record;
    if (!p.register || p.register.found !== true || typeof p.flags !== "number" || !Array.isArray(p.strays)) faults.push(`the record of tools/parts.mjs holds no flags line${p.register && p.register.faults ? ` (${short(p.register.faults.join("; "), 120)})` : ""}`);
    else if (p.strays.length) faults.push(`${p.strays.length} stand-in flags in src with an id the register does not have: ${short(p.strays.slice(0, 5).map((f) => `${f.id} (${f.file})`).join(", "), 160)}`);
    else if (rows && p.register.rows !== rows.length) faults.push(`tools/parts.mjs read ${p.register.rows} rows, the register has ${rows.length}`);
  }
  if (faults.length) return { ok: false, detail: short(faults.join("; "), 460) };
  const by = {};
  for (const r of rows) by[r.state] = (by[r.state] ?? 0) + 1;
  return { ok: true, detail: `node parts/make-parts.mjs --check exit 0; ${parts.record.flags} stand-in flags in src, each names a row; ${rows.length} of ${rows.length} rows have a state (${Object.entries(by).map(([s, n]) => `${n} ${s}`).join(", ")})` };
};

/**
 * The judged views, read from the section "Judged views" of kit/07-QUALITY-BAR.md: the first name of
 * every cell after the unit in its table, the whole product and the measure named under it.
 */
export const judgedViews = (qualityBar) => {
  const text = sectionOf(qualityBar, "Judged views");
  const views = [];
  for (const row of text.split("\n")) {
    if (!/^\|\s*`[a-z]+`\s*\|/.test(row)) continue;
    for (const cell of row.split("|").slice(2)) {
      const m = /^\s*`([a-z0-9]+\.[a-z0-9.-]+)`/.exec(cell);
      if (m) views.push(m[1]);
    }
  }
  for (const pattern of [/^- The whole product: `([^`]+)`/m, /^- A measure, not one of the four: `([^`]+)`/m]) {
    const m = pattern.exec(text);
    if (m) views.push(m[1]);
  }
  return [...new Set(views)];
};

/** j. The section "Judged list" of kit/PROGRESS.md holds a table row for each judged view. */
export const judgedLine = (progress, qualityBar, must = ["whole.hand", "men.lineup"]) => {
  const views = judgedViews(qualityBar);
  const unread = must.filter((v) => !views.includes(v));
  if (views.length < must.length + 1 || unread.length) return { ok: false, detail: `the judged views could not be read from kit/07-QUALITY-BAR.md, section "Judged views" (${views.length} read${unread.length ? `, without ${unread.join(", ")}` : ""})` };
  const rows = sectionOf(progress, "Judged list")
    .split("\n")
    .filter((l) => /^\|/.test(l.trim()))
    .map((l) => l.trim().split("|").slice(1, -1).map((c) => c.trim()));
  const has = (view) => rows.some((cells) => cells.some((c) => c.replace(/`/g, "") === view) && cells.filter((c) => c).length >= 2);
  const absent = views.filter((v) => !has(v));
  if (absent.length) return { ok: false, detail: short(`"Judged list" has no row for ${absent.length} of the ${views.length} judged views: ${absent.join(", ")}`, 420) };
  return { ok: true, detail: `"Judged list" has a row for each of the ${views.length} judged views of kit/07-QUALITY-BAR.md, ${must.join(" and ")} among them` };
};

/** k. The Phases row of Phase 2 names the status that carried the live address, the screenshots and the preview of one hand. */
export const statusLine = (progress) => {
  const row = /^\| 2 \|.*$/m.exec(sectionOf(progress, "Phases"));
  if (!row) return { ok: false, detail: 'no row "| 2 |" under "Phases"' };
  const cells = row[0].split("|").slice(1, -1).map((c) => c.trim());
  const state = cells[cells.length - 1] ?? "";
  const faults = [];
  if (cells.length < 4) faults.push("the row has fewer than four cells");
  if (!/\bStatus \d+\b/.test(state)) faults.push('its last cell names no status ("Status N")');
  if (!/live address/i.test(state)) faults.push('its last cell does not say the status carried the "live address"');
  if (!/screenshots?/i.test(state)) faults.push('its last cell does not say the status carried the "screenshots"');
  if (!/preview of one hand/i.test(state)) faults.push('its last cell does not say the status carried the "preview of one hand"');
  if (faults.length) return { ok: false, detail: short(`the Phase 2 row: ${faults.join("; ")}`, 420) };
  return { ok: true, detail: short(`logged under "Phases": ${state.replace(/\s+/g, " ")}`, 320) };
};
