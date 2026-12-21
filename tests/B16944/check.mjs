// Private evidence test: no mutation of any approval, event, game clock or source file.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import "../../src/capture/worldtake.ts";
import {config} from "../../src/core/config.ts";
import {emptyWorld} from "../../src/core/world.ts";
import {giveActFile} from "../../src/faces/acts.ts";
import {readPerformance} from "../../src/faces/performance.ts";
import {LINE} from "../../src/talk/data.ts";
import {liveGestures} from "../../src/sound/wordless.ts";
import {speechReserved} from "../../src/sound/wordless-reservation.ts";
import {prepareBurstWindows} from "../../src/sound/wordless-bursts.ts";
import {readManifest} from "../../src/sound/manifest.ts";
const sha=b=>createHash("sha256").update(b).digest("hex");
const blob=(rev,file,hash)=>{
  const b=execFileSync("git",["show",rev+":"+file]);
  assert.equal(sha(b),hash,file);
  return b.toString();
};
const receipt=JSON.parse(blob("8527da032ad912b87b9dccc2558c32fa98f994ec","tests/B16918/capsule-receipt.json",
  "9e3016863bb66d88d0bd8acbf35f2747ea0ebb99d18f0971090ce6be54e6af83"));
const packet="8e9c338827acdd516d1521b6add11df9f8ead89a", base="tests/B16933/private/";
const delta=JSON.parse(blob(packet,base+"delta.json","31fe0dcb87002a6d512bd1241ffdfce5d5a8d3299eb2c603580cd81a7cc7a1e3"));
const [impact]=delta.receipt.proposals, alias=impact.id+"."+impact.cut;
const face="public/faces/"+alias+".json";
const baked=JSON.parse(blob(packet,base+face,delta.receipt.output[face]));
assert.equal(baked.made.pcmSha256,"8711da5f7c31ee4166d3c6ac8cd50ed6da4bc3000777023b8c1f8118ec77050a");
assert.equal(baked.made.sound,baked.made.pcmSha256.slice(0,16));
assert.notEqual(baked.made.sound,impact.cut.slice(0,16));
const read=p=>readFileSync(process.env.B16944_ROOT?process.env.B16944_ROOT+"/"+p:
  p.replace("public/audio/","out/work/B16944/").replace("/voice/","/"));
const packetRead=p=>Buffer.from(blob(packet,base+p,delta.receipt.output[p]));
for(const codec of ["opus","mp3"]){
  const p="public/audio/"+codec+"/voice/"+alias+".json";
  assert.deepEqual(packetRead(p),read(p));
  assert.equal(sha(read(p)).slice(0,16),baked.timing.sha);
}
const cuts=receipt.proposals;
const windows=await prepareBurstWindows(cuts,receipt.output,read);
assert.equal(Object.keys(windows).length,13);
assert.ok(Object.isFrozen(windows));
const control=emptyWorld(config,1,"live");
control.tick=100;
for(const {id,cut,man} of cuts){
  const win=windows[id+"."+cut];
  assert.ok(Object.isFrozen(win));
  const frames=win.endFrame, safe=Math.ceil(frames/800);
  for(const off of [safe-1,safe,safe+1]){
    const lineId=man==="Sal"?"B1.09":"A6.54", due=control.tick+off-1;
    const expected=off*800<frames;
    assert.equal(speechReserved(control,man,config,[{lineId,due}],frames),expected);
    assert.equal(speechReserved(control,man,config,[{lineId:man==="Sal"?"A6.54":"B1.09",due}],frames),false);
    control.talk.coming=[{lineId,speaker:man,what:"line",startTick:due,endTick:due+30,cutTick:null}];
    assert.equal(speechReserved(control,man,config,[],frames),expected);
    control.talk.coming=[];
  }
  console.log(id,frames,"first safe draw",safe,"exact",frames===safe*800);
}
const final=await prepareBurstWindows([impact],delta.receipt.output,packetRead);
assert.deepEqual(final[alias],windows[alias]);
assert.equal(final[alias].endFrame,15360);
const bad=await prepareBurstWindows([impact],delta.receipt.output,p=>p.includes("/opus/")?packetRead(p):undefined);
const tamper=p=>Buffer.concat([packetRead(p),Buffer.from(" ")]);
for(const fetch of [tamper,p=>p.includes("/opus/")?packetRead(p):tamper(p),()=>{throw Error("unavailable")}])
  assert.deepEqual(Object.keys(await prepareBurstWindows([impact],delta.receipt.output,fetch)),[]);
assert.deepEqual(Object.keys(await prepareBurstWindows([impact,impact],delta.receipt.output,packetRead)),[]);
assert.deepEqual(Object.keys(bad),[]);
const stock=JSON.parse(readFileSync("public/audio/manifest.json"));
assert.ok(!stock.items[impact.id]);
stock.items[impact.id]=delta.item;
const {manifest,problems}=readManifest(stock);
assert.deepEqual(problems,[]);
assert.equal(liveGestures(manifest,config,()=>true,undefined,final),undefined);
giveActFile(readPerformance(JSON.parse(readFileSync("public/faces/F1.42.json"))));
// A direct impact snapshot for the admission boundary only. Real die/lighter
// clocks below come exclusively from the prior natural sample.
const trial=(proof,due,expected,late=false)=>{
  const w=emptyWorld(config,1,"live");
  w.game.started=true; w.ui.screen="seated"; w.tick=99;
  w.men.Donnie.headDrawn={mouth:[0,1,0]};
  let asks=0;
  const reader=liveGestures(manifest,config,()=>{asks++;return true},[impact],proof);
  reader.read(w,true);
  w.men.Donnie.startledAt=++w.tick;
  const evidence=[{lineId:"A6.54",due}];
  const before=JSON.stringify(w);
  const row=reader.read(w,true,late?[]:evidence);
  assert.equal(JSON.stringify(w),before);
  assert.equal(!!row,expected);
  assert.equal(asks,Number(expected));
  if(row){
    if(late) w.talk.coming=[{lineId:"A6.54",what:"line",speaker:"Donnie",startTick:due,endTick:due+60,cutTick:null}];
    assert.equal(!!reader.claim(w,row),!late);
    assert.equal(reader.claim(w,row),undefined);
  }
  w.tick++;
  assert.equal(reader.read(w,true),undefined);
};
trial(final,118,false); // 19 draws, 15200 samples
trial(final,119,true);  // 20 draws, 16000 samples
trial(final,118,true,true);
trial(undefined,118,true);
trial(bad,119,false);
trial({...final},119,false);
const parse=s=>s.trim().split("\n").map(JSON.parse);
const observations=parse(blob("ff8f8c4977d737b917239a0978a1bce24a260f4b","tests/B16936/evidence.ndjson",
  "2da52cb651075b10dc1673fac367b54fa78b233d27f1535fef7e137e0ab11fed"));
const old=parse(blob("3d7f12dbf5785e529d809c4a0cb6c73166dd8c80","tests/B16913/trace.ndjson",
  "c26000894c05592c6258a1d9f08f72be4653f1edfefa7f66d8fc0d1ec5a67b8f"));
let group;
const rows=[];
for(const r of old){
  if(r.group&&r.through)group=r.group;
  if(!r.id)continue;
  const obs=observations.find(q=>q.id===r.id&&q.t===r.tick&&q.group===group);
  const stop=observations.find(q=>q.stop===r.id&&q.t===r.stopTick&&q.group===group);
  assert.deepEqual(obs.diff,[]);
  const cut=cuts.find(c=>c.id===r.id).cut;
  const frames=windows[r.id+"."+cut].endFrame;
  assert.equal(frames,Math.round(r.burst[1]*48000));
  control.tick=r.tick;
  assert.equal(speechReserved(control,r.man,config,obs.queue),obs.veto);
  // Admission sees only the contemporaneous evidence. The observed result
  // and speaking owner are joined afterwards, never passed to the rule.
  const veto=speechReserved(control,r.man,config,obs.queue,frames);
  const any=veto||obs.queue.some(q=>LINE.get(q.lineId)?.kind==="line"&&(q.due+1-r.tick)*800<frames);
  assert.ok(!r.firstBurstComplete||!any);
  rows.push({...r,veto,any,owner:stop.owner,queue:obs.queue,old:obs.veto});
}
assert.equal(rows.length,169);
for(const mode of ["old","veto","any"]){
  const kept=rows.filter(r=>!r[mode]),lost=kept.filter(r=>!r.firstBurstComplete);
  assert.equal(kept.filter(r=>r.firstBurstComplete).length,59);
  assert.equal(kept.filter(r=>r.reason==="EOF").length,26);
  if(mode==="any")assert.ok(lost.every(r=>!r.queue.length));
  console.log(mode,JSON.stringify({starts:kept.length,whole:kept.length-lost.length,EOF:kept.filter(r=>r.reason==="EOF").length,
    suppressed:rows.length-kept.length,interrupted:lost.length,same:lost.filter(r=>r.man===r.owner).length,
    other:lost.filter(r=>r.owner&&r.owner!==r.man).length,action:lost.filter(r=>!r.owner).length}));
  if(mode!=="old"){
    const byLine={};
    for(const r of rows.filter(r=>mode==="any"?r.any&&!r.veto:r.veto)){
      const k=r.reason+"/"+(r.owner??"action");
      byLine[k]=(byLine[k]??0)+1;
    }
    console.log("filtered by actual cause",byLine);
  }
  if(mode==="any")for(const r of lost)console.log("residual",r.id,r.seed,r.tick,r.reason,r.queue);
}
for(const id of cuts.map(c=>c.id)){
  const sample=rows.filter(r=>r.id===id);
  const count=key=>sample.filter(r=>!r[key]).length;
  console.log("coverage",id,sample.length,count("old"),count("veto"),count("any"),sample.filter(r=>r.firstBurstComplete).length);
}
