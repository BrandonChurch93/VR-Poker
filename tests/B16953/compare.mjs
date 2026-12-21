// No simulation here. Reconcile an existing Vitest JSON run with both exact test blobs.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const git = (...args) => execFileSync("git",["--no-lazy-fetch",...args],{encoding:"utf8"});
const baseline = "3efb1b5e531f026d23da41048d087ba473c17039";
const overlay = "06fb78413600d9413e780da9d531eb185defea2f";
const before = git("cat-file","blob",baseline);
const after = git("cat-file","blob",overlay);
const manual = text => text.slice(text.indexOf('  it("waits the settle, starts,'))
  .split("\n").filter(line=>!line.trimStart().startsWith("//")).join("\n");
assert.ok(manual(before).length>10000);
assert.equal(manual(before),manual(after),"manual test logic changed");
const locations = [282,850,906,936,977,1059,1083,1130,1164,1266,1354];
const names = locations.map(line=>before.split("\n")[line-1].match(/^  it\("(.+)", async/)[1]);
const trigger = after.indexOf('  it("makes each sound in a real gap,');
const gap = after.slice(trigger,after.indexOf("  }, 600000);",trigger));
const expectations = s=>s.split("\n").map(x=>x.trim()).filter(x=>x.includes("expect("));
const prior = expectations(before.slice(before.indexOf('  it("makes each sound in a real gap,'),before.indexOf("  }, 600000);",before.indexOf('  it("makes each sound in a real gap,'))));
for (const old of prior) {
  const check=old.replace(', "night.first seed 2 has no story Donnie starts with no cue"',"");
  assert.ok(expectations(gap).includes(check),old);
}
assert.ok(gap.includes('if (m.id === "F1.27")'));
assert.ok(gap.includes("expect(row.under).toBe(true)"));
assert.ok(gap.includes("expect(trigger!.alone!.has(t)"));
const run=readFileSync(new URL("./result.json",import.meta.url));
const report=JSON.parse(run);
assert.equal(report.testResults.length,1);
assert.equal(report.numFailedTests,0);
const cases=report.testResults[0].assertionResults.filter(x=>x.status==="passed");
assert.deepEqual(cases.map(x=>x.title).sort(),[...names].sort());
console.log(JSON.stringify({baseline,overlay,locations,names,manualExpectLines:expectations(manual(before)).length,
  manualCodeSha256:createHash("sha256").update(manual(before)).digest("hex"),
  gapExpectLines:[prior.length,expectations(gap).length],passed:cases.length,unselected:report.numPendingTests,
  resultSha256:createHash("sha256").update(run).digest("hex")},null,2));
