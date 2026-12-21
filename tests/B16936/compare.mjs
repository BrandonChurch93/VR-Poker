// No gameplay. Join only the original offers and their observed outcomes.
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
const history=(file,digest)=>{
  const data=execFileSync("git",["show","3d7f12dbf5785e529d809c4a0cb6c73166dd8c80:tests/B16913/"+file+".ndjson"]);
  assert.equal(createHash("sha256").update(data).digest("hex"),digest);
  return data.toString().trim().split("\n").map(JSON.parse);
};
const old=history("trace","c26000894c05592c6258a1d9f08f72be4653f1edfefa7f66d8fc0d1ec5a67b8f");
const energy=history("energy","779af21d3b75da2ab45d21c050900c74dbc096a9234cff11e336403bbc2e873c");
const ids=["07","09","10","11","12","14","36","37","38","41","42","43","46"].map(x=>"F1."+x);
const lines=JSON.parse(readFileSync("script/lines.json"));
const own=new Map((lines.lines??lines).filter(l=>l.kind==="line").map(l=>[l.id,l.speaker]));
const file="tests/B16936/evidence.ndjson";
if(process.argv.includes("--collect")){
  const chunks=old.filter(r=>r.group&&r.through).map(r=>readFileSync("out/work/B16936/"+r.group+".ndjson","utf8"));
  writeFileSync(file,chunks.join(""));
}
const evidence=readFileSync(file,"utf8").trim().split("\n").map(JSON.parse);
const matched=[],rejected=[];
let group;
for(const row of old){
  if(row.group&&row.through) group=row.group;
  if(!row.id&&!row.refused)continue;
  const r=evidence.find(e=>e.group===group&&e.id===(row.id??row.refused)&&e.t===(row.tick??row.t));
  assert.ok(r,JSON.stringify(row));
  assert.deepEqual(r.diff,[],JSON.stringify(r));
  if(row.refused){rejected.push(r);continue;}
  const s=evidence.find(e=>e.group===group&&e.stop===row.id&&e.t===row.stopTick);
  assert.ok(s);
  if(row.reason!=="EOF")assert.equal(s.why,row.reason,JSON.stringify([s,row]));
  assert.equal(r.man,row.man);
  assert.ok(row.frames>0&&ids.includes(row.id)&&row.id!=="F1.41");
  assert.deepEqual(row.coming,[]);
  assert.equal(r.veto,r.queue.some(q=>own.get(q.lineId)===row.man&&q.due+1<=row.tick+4));
  if(row.tail){
    assert.equal(row.tail,240);
    assert.equal(s.line,row.reason);
    assert.equal(s.at+1,row.stopTick);
  }
  assert.equal(row.frames,row.reason==="EOF"?Math.round(row.seconds*48000):(row.stopTick-row.tick)*800);
  if(row.firstBurstComplete)for(const t of [row.smooth,row.stepped]){
    assert.ok(t!==null&&t>=60*row.burst[0]&&t<60*row.burst[1]);
  }
  assert.equal(row.firstBurstComplete,row.frames>=Math.round(row.burst[1]*48000));
  if(!row.firstBurstComplete){
    const e=energy.find(e=>e.tick===row.tick&&e.seed===row.seed&&e.id===row.id);
    assert.equal(e.reason,row.reason);
    for(const codec of ["mp3","opus"]){
      assert.equal(e[codec].retainedPct>0,!row.beforeWithTail);
      assert.ok(Number.isFinite(e[codec].peak));
    }
  }
  const inside=r.queue.filter(q=>(q.due+1-row.tick)*800<Math.round(row.burst[1]*48000));
  const risk=inside.some(q=>own.get(q.lineId)===row.man);
  const any=inside.length>0;
  matched.push({...row,group,veto:r.veto,queue:r.queue,risk,any,owner:s.owner,line:s.line,at:s.at});
}
assert.equal(matched.length,169);
assert.equal(rejected.length,13);
const stats=rows=>[rows.length,rows.filter(r=>!r.beforeWithTail).length,rows.filter(r=>r.firstBurstComplete).length,
  rows.filter(r=>r.reason==="EOF").length,rows.filter(r=>r.tail>0).length,rows.filter(r=>r.smooth!==null).length,
  rows.filter(r=>r.stepped!==null).length];
console.log("ID | starts, burst signal, first whole, EOF, tail, smooth, stepped | guarded | mouth ticks / burst s");
for(const id of [...ids,"ALL"]){
  const m=matched.filter(r=>r.id===id||id==="ALL");
  console.log(id,stats(m).join("/"),stats(m.filter(r=>!r.veto)).join("/"),
    [...new Set(m.map(r=>[r.smooth,r.stepped,...r.burst].join("/")))].join(","));
}
const count=(rows,f)=>{const totals={};for(const r of rows){const k=f(r);totals[k]=(totals[k]??0)+1}return totals;};
const kept=matched.filter(r=>!r.veto);
assert.equal(evidence.filter(r=>r.id).length,matched.length+rejected.length);
assert.equal(evidence.filter(r=>r.stop).length,matched.length);
assert.deepEqual(evidence.filter(r=>r.other),[]);
for(const r of evidence.filter(r=>r.veto))assert.deepEqual(r.clocks,[r.id]);
for(const label of ["risk","any"]){
  const retained=kept.filter(r=>!r[label]);
  console.log("alternative",label,stats(retained),count(retained.filter(r=>!r.firstBurstComplete),r=>r.id));
}
for(const id of ids){
  const m=kept.filter(r=>r.id===id);
  const bySpeaker=m.filter(r=>r.risk),byAny=m.filter(r=>r.any);
  console.log(id,"same/any hypothetically removed, measured releases",stats(bySpeaker).slice(0,4),stats(byAny).slice(0,4),
    count(m.filter(r=>r.tail),r=>r.owner===r.man?"same":"different"),
    "full with both openings inside first burst",m.filter(r=>r.firstBurstComplete&&[r.smooth,r.stepped].every(t=>t!==null&&t>=60*r.burst[0]&&t<60*r.burst[1])).length);
}
console.log("negative clocks",evidence.filter(r=>r.control).length,"other",evidence.filter(r=>r.other));
console.log("refused",count(rejected,r=>r.id),rejected.filter(r=>r.veto));
console.log("vetoed",matched.filter(r=>r.veto));
for(const rows of [matched,kept]){
  console.log("releases",count(rows,r=>!r.tail?"no tail":!r.line?"other":r.man===r.owner?"same":"different"),
    count(rows.filter(r=>r.tail),r=>[r.tail,r.stopTick-r.at]));
  console.log("incomplete causes",count(rows.filter(r=>!r.firstBurstComplete),r=>!r.tail?"action":r.owner===r.man?"same":"different"));
  console.log("no pulse",rows.filter(r=>r.smooth===null||r.stepped===null).map(r=>[r.id,r.tick]));
  console.log("hypothetical due-in-burst removals same / any",stats(rows.filter(r=>r.risk)),stats(rows.filter(r=>r.any)));
  console.log("F1.10 cuts",count(rows.filter(r=>r.id==="F1.10"&&!r.firstBurstComplete),r=>r.reason));
  console.log("first whole + both visible",count(rows.filter(r=>r.firstBurstComplete&&r.smooth!==null&&r.stepped!==null),r=>r.id));
  console.log("complete bursts incorrectly vetoed by length alone",rows.filter(r=>r.risk&&r.firstBurstComplete).map(r=>[r.id,r.tick,r.reason]));
  console.log("F1.10 room",count(rows.filter(r=>r.id==="F1.10"),r=>r.frames/800));
}
