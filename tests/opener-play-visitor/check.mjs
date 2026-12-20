// Offline verification. Constants from beer.ts, kinds.ts and showcase.json on 3945ac780.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const load=name=>JSON.parse(readFileSync(new URL("../../deliver/looks/B14859/"+name,import.meta.url)));
for(const hand of ["left","right"]){
const r=load(hand+"/receipt.json");
assert.deepEqual(r.stamp,load("dist.stamp.json"));
assert(r.stamp.commit==="c07cb2e9fd10097cd07ad30d1755777b05129a38" && !r.stamp.changes && r.cleanAtEnd && r.complete);
const mark=name=>r.marks.find(m=>m.label===name);
const ready=mark("ready"), opened=mark("02-open"), deal=mark("deal");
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
assert.equal(r.hand,hand);
assert.deepEqual(r.shopFaults,[]);
assert(r.dom.length && r.dom.every(e=>e[1]));
assert.deepEqual(r.errors,[]);
assert(r.changes.every(([, ,q])=>!q.open && !q.orders && !q.bought));
const held=mark("03-retake"),end=mark("04-check");
const first=mark("laid"),back=mark("returned");
const withoutTool=({label,tick,tool,...rest})=>rest;
assert.deepEqual(withoutTool(back),withoutTool(first));
assert.deepEqual(back.head.p,ready.head.p);
assert(!back.left && !back.right && back.pot===30 && back.cash===200 && !back.dealt);
assert(back.pending.actor==="You" && back.pending.what==="ante");
assert(back.beer.asleep && back.beer.data.fill===1 && back.beer.data.on==="felt");
assert(back.beer.q[0]===0 && back.beer.q[2]===0 && back.tool.data.on==="felt");
assert.equal(back.caps.filter(c=>c.data.from===id).length,1);
assert.deepEqual(end.tool,back.tool);
assert.deepEqual(end.beer,back.beer);
assert.deepEqual(end.caps,back.caps);
const path=r.poses.filter(p=>p[0]>first.tick && p[0]<=back.tick);
assert.equal(path.length,back.tick-first.tick);
const grab=path.findIndex(p=>p[7]===hand);
const free=path.findIndex((p,i)=>i>grab && !p[7]);
const sleep=path.findIndex((p,i)=>i>=free && p[11]);
assert(grab>0 && free>grab && sleep>=free);
assert.deepEqual(path[grab][8],first.tool.p);
assert(path.every((p,i)=>p[0]===first.tick+i+1 && p[7]===(i>=grab && i<free?hand:null)));
assert(path.slice(free).every(p=>p[8][0]===back.tool.p[0] && p[8][2]===back.tool.p[2]));
assert(path.slice(sleep).every(p=>p[11]));
assert(!r.console.some(s=>/^(warning|error):/.test(s)));
console.log({hand,grab:path[grab][0],free:path[free][0],asleep:path[sleep][0],at:back.tool.p});
assert.equal(held[hand],opened.tool.id);
assert.equal(held.tool.held,hand);
for(const m of [mark("laid"),mark("returned")]) {
  assert(m.tool.id===opened.tool.id && !m.tool.held && m.tool.asleep && m.tool.where==="table");
  assert(m.beer.id===id && !m.beer.data.sealed && m.cash===200 && m.pot===30);
}
const events=r.events.filter(([,k])=>k==="game").map(([, ,e])=>e);
assert(!events.some(e=>["money_spent","move_refused"].includes(e.kind)));
assert.deepEqual(events.filter(e=>e.kind==="ante_paid" && e.seat==="You").map(e=>e.dollars),[10]);
assert.deepEqual(events.filter(e=>e.kind==="move" && e.seat==="You").map(e=>e.move),["check"]);
assert.equal(end.beer.id,id);assert.equal(end.made,1);
console.log({hand,retake:held.tick,checked:end.tick,ticks:r.ticks});
}
