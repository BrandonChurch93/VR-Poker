// Evidence-only check. Reads the tick records, never starts another night.
import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
const log = readFileSync(process.argv[2] ?? new URL("./approach.log", import.meta.url), "utf8");
const rows = tag => log.split("\n").filter(line => line.startsWith(tag + " ")).map(line => JSON.parse(line.slice(tag.length + 1)));
const runs = rows("B15035");
assert.deepEqual(runs.map(r => r.side).sort(), ["left", "right"]);
const contacts = rows("FREE_CONTACT");
for (const r of runs) {
  assert.ok(r.grab > r.start && r.release < r.end);
  for (const die of r.stats) {
    for (const [field, phase] of [["before", "approach"], ["after", "withdrawal"]]) {
      const at = contacts.filter(x => x.side === r.side && x.id === die.id && x.phase === phase);
      assert.equal(Math.max(0, ...at.map(x => x.deepest)), Math.max(0, die[field]));
    }
  }
}
for (const r of contacts)
  console.log(r.side, r.tier, r.tick, r.phase, r.id, "finger", r.worst.finger, "mm", r.deepest);
// hands.checks: no part of the hand inside another thing. The mate is
// still resting, not held. No use of the held object's 4 mm allowance.
assert.equal(contacts.length, 0, "free hand entered a served die before pickup or after release");
