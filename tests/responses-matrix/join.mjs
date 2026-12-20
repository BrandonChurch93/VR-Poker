// Offline only: node tests/responses-matrix/join.mjs B14779/vitest.json B14789/tail.json
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { report } from "./report.mjs";

const load = path => {
  const bytes = readFileSync(path);
  return { hash: createHash("sha256").update(bytes).digest("hex"), raw: JSON.parse(bytes) };
};
const original = load(process.argv[2]), tail = load(process.argv[3]);
assert.equal(original.hash, "48a89d43011d715d35d86172e877f9cc490159881ce4670620a9703bb2fa7b7b");
const raw = original.raw;
const testResults = raw.testResults.map(s => ({ ...s, name: resolve("tests", s.name.split("/tests/").at(-1)) }));
const { summary } = report({ ...raw, testResults }, "626ba4c19bfdf479abd8af30e520c2fad9c951af");
const failure = testResults.flatMap(s => s.assertionResults).filter(t => t.status === "failed");
assert.deepEqual([testResults.length, summary.passed, summary.failed, failure.length], [31,125,1,1]);
assert.match(failure[0].failureMessages[0], /2022 glass\.You bought\.1.*2018 glass\.You bought\.1/);
assert.deepEqual([summary.counts.start.both, summary.counts.full.both], [28,27]);
const drivers = ["mouse","scripted"];
const old = summary.rows.find(r => r.code === "hands");
const suite = tail.raw.testResults[0];
assert.deepEqual([tail.raw.success,tail.raw.testResults.length,tail.raw.numPassedTests,
  tail.raw.numFailedTests,suite.assertionResults.length], [true,1,2,0,2]);
assert.ok(suite.name.endsWith("/tests/responses-matrix/tail.test.ts"));

function verify(driver, test) {
  assert.equal(test.title, driver + " Donnie H1.09 through exit and physical fold");
  assert.equal(test.status,"passed");
  const { trace:t, sessions } = test.meta;
  assert.equal(sessions.length,1);
  const s = sessions[0], prior = old[driver].matches[0], l = prior.lines[0];
  assert.deepEqual([prior.until,l.driver,l.id,l.cause,l.start,l.end,l.ticks,l.full],
    [1558,driver,"H1.09",1416,1488,1630,70,false]);
  assert.deepEqual([s.seed,s.mode,s.sources],[prior.seed,prior.mode,prior.sources]);
  const lines = s.lines.filter(a => a.id === "H1.09");
  const { full, ...prefix } = l;
  assert.deepEqual(lines,[{ ...prefix,ticks:142 }]);
  assert.deepEqual(t.speech,Array.from({length:142},(_,i) => 1488+i));
  assert.deepEqual(t.contacts.map(c => [c.event,c.moment,c.raisedTick]),[["hands.pat.donnie","H1.m09",1416]]);
  assert.deepEqual(t.sound.map(a => [a.id,a.action,a.tick,a.source,!!a.silent]),
    [["hit.pat","play",1416,"Donnie",false],["H1.09","play",1488,"Donnie.mouth",false]]);
  assert.equal(t.driver,driver);
  assert.equal(t.lines[0].cut,null);
  assert.equal(t.lines[0].speakingTicks,142);
  assert.deepEqual(t.dollars,[190,190,190,190,40]);
  assert.deepEqual(t.after,t.dollars);
  assert.ok(t.held > l.end && t.fold > t.held && t.through === t.fold && s.until === t.fold+1);
  assert.deepEqual(t.reads,[[t.fold,"cards_past_line"]]);
  assert.deepEqual([t.turn,t.step,t.next],[11,12,{ actor:"Vince",what:"turn" }]);
  return { id:lines[0].id, driver, held:t.held, fold:t.fold };
}
const additions = drivers.map(d => {
  const test = suite.assertionResults.find(t => t.meta.trace.driver === d);
  const result = verify(d,test);
  // Reject a missing interior tick, a cut, wrong source, failed test or no return.
  for (const corrupt of [
    x => x.meta.trace.speech.splice(80,1), x => x.meta.trace.lines[0].cut = 1600,
    x => x.meta.sessions[0].lines[0].driver = "auto", x => x.status = "failed",
    x => x.meta.trace.fold = -1,
  ]) {
    const copy = structuredClone(test);
    corrupt(copy);
    assert.throws(() => verify(d,copy), assert.AssertionError);
  }
  return result;
});
const rows = summary.rows.map(r => {
  const cells = drivers.map(d => {
    const extra = r.code === "hands" ? additions.filter(a => a.driver === d).map(a => a.id) : [];
    const combined = [...new Set([...r[d].complete,...extra])];
    return { old:r[d].full, ids:combined, start:r[d].start };
  });
  return { code:r.code, subject:r.subject, cells };
});
const joined = rows.filter(r => r.cells.every(c => c.ids.length)).length;
const cell = c => c.start + " / " + c.old + " / " + (c.ids.length ? "YES " + c.ids.join(", ") : "NO");
console.log([
  "# QA 5: original and supplemental observations", "",
  "Original B14779 (" + summary.commit + "): 31 suites, 125 passed, 1 FAILED. Mouse whiskey clink observed 2022, expected 2018 (hands.qa5-whiskey.test.ts:245). Not replayed or waived.",
  "Original raw SHA-256: " + original.hash, "",
  "B14789: one separate suite, 2 passed, 0 failed. Supplemental raw SHA-256: " + tail.hash, "",
  "Original paired starts " + summary.counts.start.both + "/28; original paired full " + summary.counts.full.both +
    "/28 (quoted C15 titles recognized offline). Joined paired full " + joined + "/28. The original run remains red.", "",
  "Each cell: original start / original full / joined full with complete IDs. One representative complete line per driver suffices, not every variant, whole exchange, decoded sound or human play.", "",
  "| Block | Action | Mouse | Scripted |", "| --- | --- | --- | --- |",
  ...rows.map(r => "| " + [r.code,r.subject,...r.cells.map(cell)].join(" | ") + " |"), "",
  "Only hands is supplemented. The old cases stopped at 1558 after 70/142 samples. Separate continuous runs observed all 142, not a splice or a projection.", "",
  ...additions.map(a => "- " + a.driver + ": hands.pat.donnie 1416, " + a.id +
    " 1488–1629 inclusive, absent 1630; fan held at " + a.held + ", fold " + a.fold +
    ", step 11 to 12, Vince next. Four $190 seats and $40 pot unchanged."),
].join("\n"));
