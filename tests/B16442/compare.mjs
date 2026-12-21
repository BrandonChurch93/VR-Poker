// Run from this directory: node compare.mjs. The raw Vitest reports
// include one EXIT record per draw, plus the unchanged stock tests.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const rows = file => readFileSync(file, "utf8").split("\n").filter(x => x.includes("EXIT {"))
  .map(x => JSON.parse(x.split("EXIT ")[1]));
const before = rows("red.log"), after = rows("trial.log");
assert.equal(before.length, after.length);
const fields = ["tier", "scenario", "tick", "action", "step", "answering", "where", "leaves",
  "share", "stack", "L", "left", "dl", "jointL", "tipL"];
const motion = ["dp", "jointR", "tipR", "dr", "jointL", "tipL", "dl"];
const peak = (a, key) => a.reduce((best, r) => r[key] > best[key] ? r : best);
const maxima = a => Object.fromEntries(motion.map(key => {
  const r = peak(a, key);
  return [key, { mm: +(r[key] * 1000).toFixed(3), tick: r.tick }];
}));
let checked = 0;
for (const scenario of ["MOUSE", "ALONE", "RUNNING"]) for (const tier of ["rough", "film"]) {
  const select = r => r.tier === tier && r.scenario === scenario;
  const red = before.filter(select), green = after.filter(select);
  assert.equal(red.length, green.length);
  assert.equal(red.at(-1).action, "idle");
  const changed = [];
  for (const [i, a] of red.entries()) {
    const b = green[i];
    if (i) assert.equal(a.tick, red[i-1].tick+1);
    for (const key of fields) assert.deepEqual(b[key], a[key], key + " at " + a.tick);
    if (a.R !== b.R) {
      assert(a.answering && a.step >= 25 && a.step < 29 && a.where === "air" && a.tick > a.leaves + 1);
      changed.push(a.tick);
    } else {
      for (const key of ["right", "gap", "sep", "money", "glass", "p", "wrist"]) assert.deepEqual(b[key], a[key]);
    }
  }
  assert.equal(changed.length, 16);
  checked += red.length;
  const outgoing = r => r.answering && r.tick > r.leaves + 1;
  const back = green.filter(outgoing);
  const summary = { scenario, tier, first: red[0].tick, last: red.at(-1).tick, frames: red.length,
    changed: [changed[0], changed.at(-1)], before: maxima(red.filter(outgoing)), after: maxima(back),
    byActionAfterAnswer: {} };
  for (const key of ["dp", "jointR", "tipR", "dr", "dl"]) assert(peak(back, key)[key] <= .060, key);
  const rest = green.filter(r => r.tick > back.at(-1).tick);
  for (const action of new Set(rest.map(r => r.action))) {
    summary.byActionAfterAnswer[action] = maxima(rest.filter(r => r.action === action));
  }
  console.log(JSON.stringify(summary));
}
assert.equal(checked, before.length);
console.log("Verified " + checked + " matched frames including subsequent actions through idle.");
