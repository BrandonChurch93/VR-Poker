// Offline report check. From the repo root:
// node tests/responses-matrix/check.mjs /external/path/to/B14779/vitest.json
// Prints the corrected matrix; does not run or change any test or saved data.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { report } from "./report.mjs";

const raw = JSON.parse(readFileSync(process.argv[2], "utf8"));
const measured = "626ba4c19bfdf479abd8af30e520c2fad9c951af";
// Reports use absolute checkout paths; resolve the saved test names here.
const testResults = raw.testResults.map(s => ({ ...s, name: resolve("tests", s.name.split("/tests/").at(-1)) }));
const { md, summary } = report({ ...raw, testResults }, measured);
const cigar = summary.rows.find(r => r.code === "C15");
const hands = summary.rows.find(r => r.code === "hands");
assert.equal(summary.failed, 1); // the unrelated timing failure stays red
for (const driver of ["mouse", "scripted"]) {
  assert.deepEqual(cigar[driver].complete, ["C15.03", "C15.04", "C15.05"]);
  assert.equal(hands[driver].full, "NO");
  const h = hands[driver].matches[0].lines[0];
  assert.deepEqual([h.id, h.ticks, h.end - h.start], ["H1.09", 70, 142]);

  // Counterexamples use in-memory copies only; they never feed the report.
  const suite = testResults.find(s => s.name === resolve(cigar[driver].file));
  const test = suite.assertionResults.find(t => t.title === cigar[driver].matches[0].title);
  const check = change => report({ ...raw, testResults: [{ ...suite,
    assertionResults: [{ ...test, ...change }] }] }, measured).summary.rows.find(r => r.code === "C15")[driver];
  assert.equal(check({ title: test.title + " control" }).start, "NO");
  assert.equal(check({ status: "failed" }).start, "NO");
  const session = test.meta.sessions[0], line = session.lines.find(l => l.id === "C15.03");
  const partial = check({ meta: { sessions: [{ ...session, until: line.start + 1, lines: [{ ...line, ticks: 1 }] }] } });
  assert.deepEqual([partial.start, partial.full], ["YES", "NO"]);
}
process.stdout.write(md);
