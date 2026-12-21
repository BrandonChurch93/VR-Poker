import assert from "node:assert/strict";
import { it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld, type Thing } from "../../src/core/world";
import { KINDS } from "../../src/scenes/table/kinds";
import { TABLE } from "../../src/scenes/table/layout";
import { isFree, makeThing, stacksMeet, supportOf, undersideOf, wakeUnsupported } from "../../src/scenes/table/things";

// Isolated boundary: two released offers overlap but neither covers the other's
// centre. No engine step, return path, hand input, randomness or simulation replay.
for (const after of [false, true])
for (const first of ["upper", "lower"])
for (const lost of [false, true])
it([after ? "afterReturns" : "free", first + " first", lost ? "support lost" : "supported"].join(", "), () => {
  const things = emptyWorld(config, config.seed).things;
  const [length, height] = KINDS.stack!.size;
  const x = 0.045;
  assert(2 * x > length / 2 && stacksMeet(-x, 0, 0, x, 0, 0));
  const put = (id: string, dx: number, level: number) =>
    makeThing(things, "stack", [dx, TABLE.feltY + (level + 0.5) * height, 0],
      { id, owner: "You", data: { spot: "pile" } });
  const lower = put("lower", -x, 0), upper = put("upper", x, 1);
  if (first === "upper") things.list.reverse();
  const gap = (t: Thing) => undersideOf(t) - supportOf(things.list, t);
  const state = () => things.list.map(t => ({ id: t.id, asleep: t.asleep, gapMm: gap(t) * 1000 }));
  assert.equal(things.list.length, 2);
  assert(things.list.every(t => t.asleep && isFree(t) && Math.abs(gap(t)) <= 1e-6));
  wakeUnsupported(things); // prime the cache with valid support in this order
  assert(lower.asleep && upper.asleep);
  // Both cases change position. Only the raised pair lacks its base.
  for (const t of things.list) {
    t.p[2] += 0.005;
    if (lost) t.p[1] += 0.001;
  }
  assert(Math.abs(gap(lower) - (lost ? 0.001 : 0)) <= 1e-6);
  assert(Math.abs(gap(upper)) <= 1e-6);
  const before = state(), poses = things.list.map(t => [...t.p]);
  wakeUnsupported(things, after);
  console.log(JSON.stringify({ after, first, lost, before, afterWake: state() }));
  assert.deepEqual(things.list.map(t => [...t.p]), poses);
  assert.equal(lower.asleep, !lost);
  assert.equal(upper.asleep, !lost, "upper asleep=" + upper.asleep + " gap mm=" + gap(upper) * 1000);
  assert(things.list.every(t => !t.asleep || Math.abs(gap(t)) <= 1e-6));
});
