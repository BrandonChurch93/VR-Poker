// Offline verification. Constants from beer.ts, kinds.ts and showcase.json on 3945ac780.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const load=name=>JSON.parse(readFileSync(new URL("../../deliver/looks/B14850/"+name,import.meta.url)));
const r=load("receipt.json");
assert.deepEqual(r.stamp,load("dist.stamp.json"));
assert(r.stamp.commit==="3945ac780970a5a8082a4b05b853f97428f1dbdf" && !r.stamp.changes && r.cleanAtEnd && r.complete);
const mark=name=>r.marks.find(m=>m.label===name);
const ready=mark("ready"), opened=mark("03-open"), deal=mark("04-deal");
const id=deal.beer.id;
assert.deepEqual([...new Set(r.changes.map(([, ,q])=>12-q.made))],[12,11]);
assert(!ready.beer && !ready.dealt && deal.dealt===5 && deal.pending.actor==="You" && deal.pending.what==="turn");
assert(r.poses.every(row=>row[1]===id));
const cues=r.events.filter(([,k,e])=>k==="activity" && e.cue?.startsWith("beer."));
assert.deepEqual(cues.map(([, ,e])=>[e.cue,e.id]),[["beer.take",id],["beer.pop",id]]);
const pop=cues[1][0], at=r.poses.filter(row=>row[0]>pop-15 && row[0]<=pop);
assert.equal(at.length,15);
const distances=at.map(([t,,where,,sealed,b,q,held,o,blend],i)=>{
  assert(t===pop-14+i && where==="table" && held==="left" && blend===1 && sealed===(t<pop));
  assert(q[0]===0 && q[2]===0); // standing straight, cap at +half height
  return 1000*Math.hypot(o[0]-b[0],o[1]-b[1]-.115,o[2]-b[2]);
});
assert(Math.max(...distances)<=55);
const caps=opened.caps.filter(c=>c.data.from===id && c.data.madeAt===pop-1);
assert.equal(caps.length,1);
assert(deal.beer.data.from===ready.crate.id && !deal.beer.data.sealed && deal.beer.asleep);
assert(mark("unpaid").cash===200 && mark("right-ante").right==="stack.You.14");
assert(deal.cash===190 && deal.pot===40);
console.log({id,pop,cap:caps[0].id,contactTicks:at.length,maxGapMM:Math.max(...distances),lastGapMM:distances.at(-1)});
