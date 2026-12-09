p='tests/tools.gate.test.ts'
s=open(p).read()
old='liveLine, partsLine, sectionOf, statusLine, testsLine } from'
assert s.count(old)==1
s=s.replace(old,'liveLine, partsLine, sectionOf, statusLine, testsLine, testsRunLine, failedRowsOf } from')
mark='''    expect(testsLine(report(661, 0), 1, 0).ok).toBe(false);
  });
});
'''
assert s.count(mark)==1
new=mark[:-4]+'''  // The lead's B1622 (5): a red tests line names its rows. (MEASURED before this: 83 minutes of the gate, and its line held vitest's last output line and no row.)
  const row = (fullName: string, status = "failed", message = "AssertionError: expected 1801 to be less than or equal to 1800\\n    at somewhere") => ({ fullName, status, failureMessages: status === "failed" ? [message] : [] });
  const made = {
    numTotalTests: 6, numPassedTests: 2, numFailedTests: 3,
    testResults: [
      { name: "/repo/tests/shop.guard.test.ts", status: "failed", assertionResults: [row("the guard a whole night"), row("the guard another", "passed")] },
      { name: "/repo/tests/pipeline-faces.test.ts", status: "failed", assertionResults: [row("the checks no check fails", "failed", "AssertionError: expected [ Array(1) ] to deeply equal []"), row("the checks the bytes", "failed", ""), row("the checks one skipped", "skipped")] },
      { name: "/repo/tests/fine.test.ts", status: "passed", assertionResults: [row("fine", "passed")] },
      { name: "/repo/tests/broken.test.ts", status: "failed", message: "SyntaxError: Unexpected token\\n at x", assertionResults: [] },
    ],
  };
  it("failedRowsOf: every failed row by its file and name with its first line, and a file that failed with no row", () => {
    expect(failedRowsOf(made, "/repo")).toEqual([
      "tests/shop.guard.test.ts > the guard a whole night (AssertionError: expected 1801 to be less than or equal to 1800)",
      "tests/pipeline-faces.test.ts > the checks no check fails (AssertionError: expected [ Array(1) ] to deeply equal [])",
      "tests/pipeline-faces.test.ts > the checks the bytes",
      "tests/broken.test.ts: the file itself failed (SyntaxError: Unexpected token)",
    ]);
    expect(failedRowsOf(report(661, 0), "/repo")).toEqual([]);
    expect(failedRowsOf(null, "/repo")).toEqual([]);
    // A long first line is cut, and the colours of a terminal are taken out.
    const long = failedRowsOf({ testResults: [{ name: "/repo/tests/a.test.ts", status: "failed", assertionResults: [row("a", "failed", "\\u001b[31mAssertionError\\u001b[39m: " + "x".repeat(400))] }] }, "/repo")[0];
    expect(long.length).toBeLessThanOrEqual(200);
    expect(long).not.toContain("\\u001b");
  });
  it("the line of phases 2 and 7 names the failed rows", () => {
    const r: Line = testsLine(made, 1, 0, "/repo");
    expect(r.ok).toBe(false);
    expect(r.detail).toContain("2 of 6 tests passed in 4 files (3 failed, 1 skipped or not run), vitest exit 1; typecheck exit 0");
    expect(r.detail).toContain("failed: tests/shop.guard.test.ts > the guard a whole night (AssertionError: expected 1801 to be less than or equal to 1800); tests/pipeline-faces.test.ts > the checks no check fails");
    expect(r.detail).toContain("tests/broken.test.ts: the file itself failed");
    expect(testsLine(report(661, 0), 0, 0, "/repo").detail).not.toContain("failed:");
  });
  it("phase 0's line: the bar stays vitest's exit code, and a red run names its rows where it gave vitest's last line", () => {
    const green: Line = testsRunLine({ numTotalTests: 10, numPassedTests: 9, numFailedTests: 0, testResults: [{}, {}] }, 0, "/repo");
    expect(green).toEqual({ ok: true, detail: "`npx vitest run` exit 0. 9 of 10 tests passed in 2 files (0 failed, 1 skipped or not run)" });
    const red: Line = testsRunLine(made, 1, "/repo", "out/work/gate-phase0.vitest.json");
    expect(red.ok).toBe(false);
    expect(red.detail).toContain("`npx vitest run` exit 1. 2 of 6 tests passed in 4 files (3 failed, 1 skipped or not run); failed: tests/shop.guard.test.ts > the guard a whole night");
    expect(red.detail).toContain("tests/pipeline-faces.test.ts > the checks the bytes");
    expect(red.detail).toContain("the whole report: out/work/gate-phase0.vitest.json");
    // Vitest gave 1 and the report holds no failed row: an error outside the tests. It fails and says so.
    const outside: Line = testsRunLine({ numTotalTests: 10, numPassedTests: 10, numFailedTests: 0, testResults: [{ name: "/repo/tests/a.test.ts", status: "passed", assertionResults: [] }] }, 1, "/repo");
    expect(outside.ok).toBe(false);
    expect(outside.detail).toContain("no failed row in the report: an error outside the tests");
    expect(testsRunLine(null, 1, "/repo")).toEqual({ ok: false, detail: "`npx vitest run` exit 1. vitest gave no report" });
    // More rows than the line holds: the first 12 named, the rest counted.
    const many = { numTotalTests: 20, numPassedTests: 0, numFailedTests: 20, testResults: [{ name: "/repo/tests/m.test.ts", status: "failed", assertionResults: Array.from({ length: 20 }, (_, i) => row(`row ${i}`, "failed", "")) }] };
    const m = testsRunLine(many, 1, "/repo").detail;
    expect(m).toContain("tests/m.test.ts > row 11");
    expect(m).not.toContain("tests/m.test.ts > row 12");
    expect(m).toContain("and 8 more");
  });
});
'''
s=s.replace(mark,new)
open(p,'w').write(s)
