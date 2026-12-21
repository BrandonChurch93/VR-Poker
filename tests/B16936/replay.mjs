// Node --import tsx. Read the original measured rows from their immutable commit.
// No selected audio, grant, approval, readiness change or replacement player.
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {readFileSync, writeFileSync} from "node:fs";
import {startNight} from "../../src/capture/worldtake.ts";
import {config} from "../../src/core/config.ts";
import {readTheList} from "../../src/sound/testing/listread.ts";
import {ALL_ACTS,giveActFile} from "../../src/faces/acts.ts";
import {readPerformance} from "../../src/faces/performance.ts";
import {gesturesAt} from "../../src/faces/gesture-cue.ts";
import {firstSpeech,linesSetOff,ticksToFiller,sirenStartTick} from "../../src/talk/system.ts";
import {speechReserved} from "../../src/sound/wordless-reservation.ts";
import {scriptedHands} from "../../src/hands/sources/scripted.ts";
import {tablePort} from "../../src/hands/table-port.ts";
const bytes=execFileSync("git",["show","3d7f12dbf5785e529d809c4a0cb6c73166dd8c80:tests/B16913/trace.ndjson"]);
assert.equal(createHash("sha256").update(bytes).digest("hex"),"c26000894c05592c6258a1d9f08f72be4653f1edfefa7f66d8fc0d1ec5a67b8f");
const runs=[];
for(const r of bytes.toString().trim().split("\n").map(JSON.parse)){
  if(r.through && r.group) runs.push({...r,events:[]});
  if(r.id||r.refused) runs.at(-1).events.push(r);
  if(r.tally) runs.at(-1).limit=r.ticks;
}
assert.equal(runs.length,10);
for(const {id} of ALL_ACTS){
  const file=readPerformance(JSON.parse(readFileSync("public/faces/"+id+".json")));
  assert.ok(file?.silent);
  giveActFile(file);
}
console.log((await readTheList()).said);
for(const {group,seed,limit,events} of runs){
  const physical=["die","lighter"].includes(group);
  const preset=physical||group.startsWith("later")?"night.later":"night.first";
  const night=startNight({preset,seed,mode:"live",autoplay:!physical,byHands:physical});
  const {engine}=night,w=engine.world;
  const hands=physical?scriptedHands(config,tablePort,engine.ctx.random,[]):null;
  if(hands) night.setSource(hands);
  const out=[],starts=new Map(events.map(r=>[r.tick??r.t,r]));
  const stops=new Map(events.filter(r=>r.id).map(r=>[r.stopTick,r]));
  assert.equal(starts.size,events.length);
  const ids=new Set(["07","09","10","11","12","14","36","37","38","41","42","43","46"].map(x=>"F1."+x));
  const clocks=()=>["Sal","Donnie"].flatMap(man=>gesturesAt(w,man,config))
    .filter(a=>ids.has(a.id)&&a.since===w.tick-(a.id==="F1.42"?1:0));
  let activeUntil=-1;
  while(w.tick<limit&&!w.game.over){
    if(hands && w.tick===30) hands.add([{do:"take",hand:group==="die"?"left":"right",thing:group==="die"?"dice.0":"lighter"}]);
    if(hands && w.tick===(group==="die"?230:530)){
      const eyes=tablePort.layout(w).menEyes.Donnie,hand=group==="die"?"left":"right";
      hands.add([{do:"toss",hand,toward:[eyes[0],eyes[2]]},{do:"rest",hand}]);
    }
    engine.step(1);
    const t=w.tick,r=starts.get(t),stop=stops.get(t);
    if(r){
      const id=r.id??r.refused, man=r.man??(Number(id.slice(3))<30?"Sal":"Donnie");
      const s=w.men[man],a=clocks();
      const snap={action:s.action,until:s.actionUntil,busy:s.busyUntil,hand:w.game.view?.handNumber,
        stage:w.game.view?.stage,phase:w.game.view?.phase,pending:w.game.pending?.what,
        coming:w.talk.coming.map(l=>[l.lineId,l.startTick,l.setOffTick]),setOff:linesSetOff(w),toFiller:ticksToFiller(w)};
      const diff=r.id?Object.keys(snap).filter(k=>JSON.stringify(snap[k])!==JSON.stringify(r[k])):[];
      if(!a.some(c=>c.id===id&&c.man===man)) diff.push("clock");
      if(w.talk.started.length||w.talk.speaking.length||sirenStartTick(w)!==null||s.lineId||s.faceLineId)diff.push("occupied");
      if(id==="F1.42"&&!w.things.happened.some(e=>e.what==="hit"&&e.on==="Donnie"))diff.push("impact");
      const veto=speechReserved(w,man,config);
      if(veto&&r.id)activeUntil=r.stopTick;
      out.push({group,t,id,man,refused:!!r.refused,diff,veto,queue:firstSpeech(w),clocks:a.map(c=>c.id),...(diff.length?{snap}:{})});
    }
    if(stop){
      const s=w.men[stop.man],talk=w.talk.speaking[0]??w.talk.started[0];
      const why=talk?.lineId??s.lineId??s.faceLineId??(sirenStartTick(w)!==null?"siren":"clock:"+s.action);
      out.push({group,t,stop:stop.id,why,line:talk?.lineId,owner:talk?.speaker,at:talk?.startTick});
    }
    if(t<activeUntil&&!r){
      const a=clocks();
      if(a.length)out.push({group,t,other:a.map(c=>c.id)});
    }
    if(w.men.Donnie.witness?.id==="F1.41"||w.game.view?.stage==="pot"&&w.game.waitingSince+1===t){
      if(clocks().some(c=>c.id==="F1.41"))out.push({group,t,control:"F1.41"});
    }
  }
  console.log(group,w.tick,limit,events.length,out.filter(x=>x.id).length,out.filter(x=>x.diff?.length).length,out.filter(x=>x.veto).length);
  writeFileSync("out/work/B16936/"+group+".ndjson",out.map(r=>JSON.stringify(r)+"\n").join(""));
}
