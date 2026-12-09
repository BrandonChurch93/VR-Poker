p='tools/lib/gate2.mjs'
s=open(p).read()
i=s.index('/** c. Every test of the repo (vitest\'s JSON report) and the typecheck. */')
j=s.index('/** d. The repeatability proof')
new='''/** A terminal's colours taken out. */
const plain = (s) => String(s ?? "").replace(/\\u001b\\[[0-9;]*m/g, "");
const cutTo = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);

/**
 * The failed rows of vitest's JSON report, each as "file > the row's name (the first line of why)", and a file
 * that failed with no failed row (it could not be read or run) as "file: the file itself failed (why)". The
 * lead's B1622 (5): MEASURED before this, 83 minutes of phase 0 and its line held vitest's last output line and
 * named no row.
 */
export const failedRowsOf = (report, root = "") => {
  if (!report || !Array.isArray(report.testResults)) return [];
  const base = root ? root.replace(/\\/$/, "") + "/" : "";
  const first = (m) => plain(m).split("\\n")[0].trim();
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
  const head = `\\`npx vitest run\\` exit ${vitestExit}.`;
  if (!report || !Array.isArray(report.testResults)) return { ok: false, detail: `${head} vitest gave no report` };
  const rows = failedRowsOf(report, root);
  const ok = vitestExit === 0;
  const why = ok ? "" : rows.length ? `; failed: ${namedRows(rows)}` : "; no failed row in the report: an error outside the tests (an unhandled error, or a file that could not be run); read the run's own output";
  return { ok, detail: `${head} ${countsOf(report)}${why}${!ok && reportFile ? `; the whole report: ${reportFile}` : ""}` };
};

'''
s=s[:i]+new+s[j:]
open(p,'w').write(s)

p='tools/gate.mjs'
s=open(p).read()
def rep(old,new,n=1):
    global s
    assert s.count(old)==n,(s.count(old),old[:70])
    s=s.replace(old,new)
rep('import { testsLine, determinismLine,','import { testsLine, testsRunLine, failedRowsOf, determinismLine,')
rep('import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";','import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";')
rep('''  run("the tests, with config validation and its failure cases", "npx", ["vitest", "run"]);
''','''  // The tests: the bar is vitest's exit code, as it was; a red run names its failed rows (the lead's B1622 (5)).
  {
    const reportFile = at("out", "work", "gate-phase0.vitest.json");
    mkdirSync(at("out", "work"), { recursive: true });
    rmSync(reportFile, { force: true });
    const r = spawnSync("npx", ["vitest", "run", "--reporter=default", "--reporter=json", `--outputFile=${reportFile}`], { cwd: root, encoding: "utf8", maxBuffer: 256 * 2 ** 20 });
    writeFileSync(at("out", "work", "gate-phase0.vitest.log"), (r.stdout || "") + (r.stderr || ""));
    let report = null;
    try {
      report = JSON.parse(readFileSync(reportFile, "utf8"));
    } catch {
      report = null;
    }
    const l = testsRunLine(report, r.status, root, "out/work/gate-phase0.vitest.json (the run's own output: out/work/gate-phase0.vitest.log)");
    say(l.ok, "the tests, with config validation and its failure cases", l.detail);
  }
''')
rep('''`${report.numPassedTests} of ${report.numTotalTests} passed in ${report.testResults.length} files` : `vitest gave no report (exit ${r.status})`);''','''`${report.numPassedTests} of ${report.numTotalTests} passed in ${report.testResults.length} files${failedRowsOf(report, root).length ? `; failed: ${short(failedRowsOf(report, root).slice(0, 12).join("; "), 2400)}` : ""}` : `vitest gave no report (exit ${r.status})`);''')
rep('''testsLine(report, tests.exit, quiet("npx", ["tsc", "--noEmit"]).exit));''','''testsLine(report, tests.exit, quiet("npx", ["tsc", "--noEmit"]).exit, root));''',2)
open(p,'w').write(s)
