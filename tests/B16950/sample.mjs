// First classify from the onset observations. Read outcomes only after
// decisions have been frozen. The reader uses neither ids of replacements
// nor special cases for Sal, Donnie, any gesture, seed, or action.
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import "../../src/capture/worldtake.ts";
import {config} from "../../src/core/config.ts";
import {emptyWorld} from "../../src/core/world.ts";
import {prepareBurstWindows} from "../../src/sound/wordless-bursts.ts";
import {speechReserved, recordedVetoes} from "../../src/sound/wordless-reservation.ts";
const read=(path,hash)=>{
  const b=execFileSync("git",["show",path]);
  assert.equal(createHash("sha256").update(b).digest("hex"),hash);
  return b.toString();
};
const receipt=JSON.parse(read("8527da032ad912b87b9dccc2558c32fa98f994ec:tests/B16918/capsule-receipt.json",
  "9e3016863bb66d88d0bd8acbf35f2747ea0ebb99d18f0971090ce6be54e6af83"));
const windows=await prepareBurstWindows(receipt.proposals,receipt.output,p=>readFileSync(
  process.env.B16944_ROOT?process.env.B16944_ROOT+"/"+p:p.replace("public/audio/","out/work/B16944/").replace("/voice/","/")));
assert.equal(Object.keys(windows).length,13);
const frames=id=>windows[id+"."+receipt.proposals.find(c=>c.id===id).cut].endFrame;
const w=emptyWorld(config,7,"live");
const snapshot=(tick,queue)=>recordedVetoes({startTick:tick,ticks:0,speechReservations:[[0,0,queue]]},config,"table").at(0);
const classify=({group,t,id,man,queue})=>{
  w.tick=t;
  const q=snapshot(t,queue),end=frames(id);
  const stock=speechReserved(w,man,config,q);
  const same=speechReserved(w,man,config,q,end);
  const table=speechReserved(w,man,config,q,end,"table");
  assert.ok(!stock||same);
  assert.ok(!same||table);
  return Object.freeze({group,t,id,man,stock,same,table,q});
};
const parse=s=>s.trim().split("\n").map(JSON.parse);
const log=parse(read("ff8f8c4977d737b917239a0978a1bce24a260f4b:tests/B16936/evidence.ndjson",
  "2da52cb651075b10dc1673fac367b54fa78b233d27f1535fef7e137e0ab11fed"));
const input=log.filter(r=>r.id&&!r.refused).map(({group,t,id,man,queue})=>({group,t,id,man,queue}));
const choices=Object.freeze(input.map(classify));
assert.deepEqual(input.toReversed().map(classify).reverse(),choices);
const results=[];
let group;
for(const r of parse(read("3d7f12dbf5785e529d809c4a0cb6c73166dd8c80:tests/B16913/trace.ndjson",
  "c26000894c05592c6258a1d9f08f72be4653f1edfefa7f66d8fc0d1ec5a67b8f"))){
  if(r.group&&r.through) group=r.group;
  if(!r.id)continue;
  const d=choices.find(c=>c.group===group&&c.t===r.tick&&c.id===r.id);
  const stop=log.find(s=>s.stop===r.id&&s.group===group&&s.t===r.stopTick);
  assert.equal(d.man,r.man);
  assert.deepEqual(r.coming,[]);
  assert.equal(r.firstBurstComplete,r.frames>=frames(r.id));
  if(r.firstBurstComplete)assert.ok(!d.table);
  if(d.table&&!d.same){
    assert.equal(stop.owner,"Sal");
    assert.equal(r.id,"F1.43");
    assert.equal(stop.line,r.reason);
    assert.ok(d.q.some(o=>o.lineId===stop.line&&o.due===stop.at&&o.due+1===stop.t));
    console.log("additional",group,d.t,stop.line,"draw +"+(stop.t-d.t));
  }
  if(!d.table&&!r.firstBurstComplete){
    assert.equal(d.q.length,0);
    console.log("unexpected",group,r.tick,r.id,r.reason,r.frames/800);
  }
  results.push({...d,whole:r.firstBurstComplete,eof:r.reason==="EOF",signal:!r.beforeWithTail,tail:r.tail>0,
    visible:r.smooth!==null&&r.stepped!==null});
}
for(const key of ["stock","same","table"]){
  const kept=results.filter(r=>!r[key]);
  const counts=["signal","whole","eof","tail","visible"].map(k=>kept.filter(r=>r[k]).length);
  console.log(key,kept.length,...counts);
  assert.equal(counts[1],59);
  assert.equal(counts[2],26);
}
assert.equal(results.length,169);
assert.equal(results.filter(r=>!r.same).length,95);
assert.equal(results.filter(r=>r.table&&!r.same).length,17);
// Exercise both evidence paths at the two ticks bracketing each real
// burst end. One pair per gesture, independent of whether it fired.
for(const {id,man} of receipt.proposals){
  const end=frames(id),safe=Math.ceil(end/800),other=man==="Sal"?"Donnie":"Sal";
  const lineId=other==="Sal"?"A6.45":"A6.54";
  w.tick=500;
  for(const age of [-1,0,1,safe-1,safe,safe+1]){
    const due=w.tick+age-1, expected=age>0&&age*800<end;
    const q=snapshot(w.tick,[{lineId,due}]);
    assert.equal(speechReserved(w,man,config,q,end),false);
    assert.equal(speechReserved(w,man,config,q,end,"table"),expected);
    const line={lineId,what:"line",speaker:other,cutTick:null,startTick:due,endTick:due+90};
    w.talk.coming=[line];
    assert.equal(speechReserved(w,man,config,[],end,"table"),expected);
    for(const change of [{speaker:man},{what:"cue"},{cutTick:due},{endTick:due},{lineId:"F1.42"}]){
      w.talk.coming=[{...line,...change}];
      assert.equal(speechReserved(w,man,config,[],end,"table"),false);
    }
    w.talk.coming=[];
  }
}
assert.equal(recordedVetoes({ticks:0,startTick:0},config,"table"),null);
const take={startTick:500,ticks:2,speechReservations:[[0,2,[{lineId:"A6.45",due:599}]]]};
const evidence=recordedVetoes(take,config,"table"),q=evidence.at(0);
evidence.at(1);
assert.equal(speechReserved(w,"Donnie",config,q,20640,"table"),false);
assert.equal(speechReserved(w,"Donnie",config,evidence.at(1),20640,"table"),true);
assert.equal(speechReserved(w,"Donnie",config,[...q],20640,"table"),true);
assert.equal(Object.isFrozen(q[0]),true);
