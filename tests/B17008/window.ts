// Capture just the premises and two exact reads from the engine. No patch
// to the live world; every counterfactual is a distinct shallow slice.
import assert from "node:assert/strict";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { ManState } from "../../src/core/world";
import { readTheList } from "../../src/sound/testing/listread";
import { enteredBeforeOf, performanceAt, CLIP_NAMES, TELL, CLIP_STEPS, SWAP } from "../../src/scenes/donnie/built/played";

assert.ok(await readTheList());
const { engine } = startNight({ preset: "night.first", seed:3, mode:"capture", autoplay:true });
const w = engine.world;
const k = config.clock.tickHz / config.clock.puppetStepHz;
let s0: ManState | undefined;
function fields(s: ManState) {
  const { action, variant, actionSince, actionUntil, before, befores, beforesLong, lineAtStart, lineSinceAtStart,
    lineId, lastLineId, lineSince, tellSince, tellUntil, tells, cut, cutOf } = s;
  return { action, variant, actionSince, actionUntil, before, befores, beforesLong, lineAtStart, lineSinceAtStart,
    lineId, lastLineId, lineSince, tellSince, tellUntil, tells, cut, cutOf };
}
console.log("recorded file lengths", CLIP_STEPS[SWAP], CLIP_STEPS[TELL]);
while (!w.game.over && w.tick < 94508) {
  engine.step(1);
  if (w.tick < 94124 || w.tick % k) continue;
  const s = w.men.Donnie;
  const p = performanceAt(s,w.tick,k,CLIP_NAMES);
  if (s.actionSince === w.tick || p.step === 0 || w.tick === 94404) console.log("phase",w.tick,s.action,s.actionSince,p.name,p.step,s.tellSince,s.tellUntil);
  if (w.tick === 94404) s0 = structuredClone(s);
}
assert.ok(s0);
assert.equal(w.tick,94508);
const s1 = w.men.Donnie, pose = performanceAt(s0,94404,k,CLIP_NAMES);
console.log("before",JSON.stringify(fields(s0)));
console.log("after",JSON.stringify(fields(s1)));
console.log("drawn",JSON.stringify(pose));
assert.equal(pose.name,TELL);
assert.equal(pose.step,13);
const pair = s1.beforesLong.slice(0,2);
const read = (long: ManState["beforesLong"]) =>
  enteredBeforeOf({ ...s1, befores: pair, beforesLong: long },k,CLIP_NAMES)?.before;
const got = enteredBeforeOf(s1,k,CLIP_NAMES)?.before;
const dropped = read(pair);
const held = read([...pair,s0.before!]);
console.log(JSON.stringify({ got,dropped,held }));
assert.notDeepEqual(dropped,pose);
assert.deepEqual(held,pose);
assert.deepEqual(got,process.argv.includes("--baseline") ? dropped : pose);
