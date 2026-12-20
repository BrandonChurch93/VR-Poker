// Run in a checkout with the B14820 evidence commit available locally.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const before = "91aff87c20f85ed9a24bd28d0691cc33f695840e:deliver/looks/B14820/";
const old = file => execFileSync("git", ["show", before + file], {encoding:"utf8"});
const now = file => readFileSync(new URL(file, import.meta.url), "utf8");
const read = s => s.trim().split("\n").map(l => JSON.parse(l));
const baseline = read(old("results.ndjson"));
const results = read(now("results.ndjson"));
assert.equal(results.length,14);
assert.deepEqual(results.map(r => r.tag).sort(), baseline.map(r => r.tag).sort());
let n=0, prior=0, current=0;
console.log("case,frames,priorBad,newBad,priorHeadMm,newHeadMm,newLatchedMinMm,eyeDriftMm,wristDriftMm,timingEqual,holdIdsEqual");
for (const r of results) {
  const b=baseline.find(t => t.tag===r.tag);
  const file="ticks/"+r.tag.replace("/","-")+".ndjson";
  const a=read(old(file)), c=read(now(file));
  assert.equal(c.length,r.stop);
  assert.deepEqual(r.first,{});
  assert.deepEqual(r.shop,[]);
  assert(c.every((v,i)=>v.length===21 && v[0]===i+1));
  const timingEqual=["grasp","interrupted","resume","up","release","home","disarm","wager","stop","moves","ante"]
    .every(k=>JSON.stringify(r[k])===JSON.stringify(b[k]));
  const holdIdsEqual=c.length===a.length && c.every((v,i)=>v[17]===a[i][17] && v[18]===a[i][18]);
  const pre=a.filter(v=>v[16]<=0).length, post=c.filter(v=>v[16]<=0).length;
  n+=c.length; prior+=pre; current+=post;
  console.log([r.tag,c.length,pre,post,b.minHead,r.minHead,r.spans.latched?.head,r.eyeDrift,r.latchDrift,timingEqual,holdIdsEqual].join(","));
}
console.error({ticks:n,priorBad:prior,newBad:current});
assert.equal(current,0);
