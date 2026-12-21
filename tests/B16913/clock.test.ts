// Natural engine dispatch only. No assignment into a world, no event/cue
// injection, no changes to the registry outside this isolated test module.
import assert from "node:assert/strict";
import { readFileSync, realpathSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { it, vi } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config, clockNumbers } from "../../src/core/config";
import { readTheList } from "../../src/sound/testing/listread";
import { FakeAudio } from "../../src/sound/testing/fake-audio";
import { createPlayer } from "../../src/sound/player";
import { readManifest } from "../../src/sound/manifest";
import { liveGestures } from "../../src/sound/wordless";
import { allowedGestures } from "../../src/sound/gesture-approval";
import { readPerformance } from "../../src/faces/performance";
import { ALL_ACTS, giveActFile, faceActsAt, BAD_BEAT_KINDS } from "../../src/faces/acts";
import { bodyActClock } from "../../src/faces/body-act";
import { gestureMouth, gesturePairReady, installGesturePairs } from "../../src/faces/gesture-pulse";
import { faceAt } from "../../src/faces/face";
import { ticksToFiller, linesSetOff, sirenStartTick } from "../../src/talk/system";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";

vi.mock("../../src/sound/gesture-approval", async original=>{
  const real=await original<typeof import("../../src/sound/gesture-approval")>();
  const {readFileSync}=await import("node:fs");
  const p=JSON.parse(readFileSync("out/work/B16905-stage/capsule.json","utf8")).proposals;
  return {...real,gestureAliases:()=>real.gestureAliases(p)};
});
const stage=resolve("out/work/B16905-stage");
const bytes=(f:string)=>{assert.equal(realpathSync(f),resolve(f));return readFileSync(f);};
const json=(f:string)=>JSON.parse(bytes(f).toString());
const digest=(f:string)=>createHash("sha256").update(bytes(f)).digest("hex");
const emit=(record:unknown)=>console.log("CLOCK913 "+JSON.stringify(record));
const owners=["Sal","Donnie"] as const;
const windows:Record<string,[number,number]>={
  first:[1987,32000], second:[2,32000], third:[877,32000], fourth:[96,32000],
  later1:[1,114000],later3:[3,114000],later5:[5,114000],later7:[7,114000],
  die:[1987,650],lighter:[3,950],
};
const group=process.env.B16913_GROUP??"";

it.skipIf(!group)("B16913: trace real scheduled offers through the player on a virtual sample clock",async()=>{
  const file=stage+"/capsule.json";
  assert.equal(digest(file),"9f5d71d8b552a36b952f5a8f9587f86337039250c22dac49c2b2750f6a581f81");
  const {proposals,output}=json(file);
  for(const [name,sha] of Object.entries(output)) assert.equal(digest(stage+"/"+name),sha);
  const raw=json(stage+"/public/audio/manifest.json");
  const {manifest,problems}=readManifest(raw);
  assert.deepEqual(problems,[]);
  assert.deepEqual(allowedGestures(manifest),[]);
  assert.deepEqual(allowedGestures(manifest,proposals),proposals);
  const lines=new Map(), prepared=new Map();
  for(const {id} of ALL_ACTS) {
    const p=readPerformance(json("public/faces/"+id+".json"));
    assert.ok(p?.silent); giveActFile(p); lines.set(id,p);
  }
  for(const p of proposals) {
    const alias=p.id+"."+p.cut;
    const pulse=readPerformance(json(stage+"/public/faces/"+alias+".json"));
    assert.ok(pulse && pulse.man===p.man);
    lines.set(alias,pulse);
    const side=json(stage+"/public/audio/opus/voice/"+alias+".json");
    assert.ok(side.bursts.length);
    prepared.set(p.id,{...p,burst:side.bursts[0],seconds:pulse.seconds});
  }
  installGesturePairs(lines);
  assert.ok(!gesturePairReady("F1.41") && prepared.size===12);
  for(const id of prepared.keys()) assert.ok(gesturePairReady(id));
  const timed=await readTheList({root:stage});
  const [seed,through]=windows[group]!;
  const handsOnly=group==="die" || group==="lighter";
  const preset=handsOnly || group.startsWith("later")?"night.later":"night.first";
  const night=startNight({preset,seed,mode:"live",autoplay:!handsOnly,byHands:handsOnly});
  const {engine}=night, w=engine.world;
  const hands=handsOnly?scriptedHands(config,tablePort,engine.ctx.random,[]):null;
  if(hands) night.setSource(hands);
  const sound=engine.systems.find(s=>s.name==="sound")!;
  assert.ok(sound);
  const audio=new FakeAudio(), buffers=new Map();
  // Only the measured lengths are needed. The graph clock never reads
  // samples, synthesizes a take, or renders audio. All media are resident.
  const loader={
    pieces:(id:string)=>manifest.items[id]?.pieces??[],
    fileState:(id:string)=>manifest.items[id]?"loaded" as const:"absent" as const,
    buffer(id:string,index=0){
      const p=manifest.items[id]?.pieces[index];
      if(!p) return;
      if(!buffers.has(p.file)) buffers.set(p.file,{id, duration:p.seconds,length:Math.round(48000*p.seconds),
        sampleRate:48000,numberOfChannels:1,getChannelData(){throw Error("clock only");}});
      return buffers.get(p.file);
    },
    want(){},release(){},lineTiming:(id:string)=>manifest.items[id]?.timing,
  };
  const gate=liveGestures(manifest,config,id=>gesturePairReady(id) && !!loader.buffer(id,0),proposals)!;
  const player=createPlayer({audio,config,clock:clockNumbers(config),loader,canResumeBed:()=>true});
  await player.resume();
  const start=performance.now(), tally:Record<string,number>={};
  const count=(k:string)=>tally[k]=(tally[k]??0)+1;
  let offered:string|undefined;
  const monitored={...gate, read(...args:Parameters<typeof gate.read>){
    const row=gate.read(...args);
    offered=row?.id;
    if(row) count("offer:"+row.id);
    return row;
  }};
  const old=sound.step;
  // Observe immediately before sound's real step, as observeReach does.
  // Keep no spy history of an entire late night. Restore the system at exit.
  sound.step=(world,inputs,tick,ctx)=>{
    gate.step(world);
    return old.call(sound,world,inputs,tick,ctx);
  };
  emit({group,seed,through,timing:timed.said});
  const active=new Map(), pending=new Set<any>();
  const close=(r:any,reason:string,frames:number,tail:number)=>{
    active.delete(r.id);
    const first=Math.round(r.burst[0]*48000), last=Math.round(r.burst[1]*48000);
    emit({...r,source:undefined,reason,stopTick:w.tick,frames,tail,
      before:frames<=first,beforeWithTail:frames+tail<=first,firstBurstComplete:frames>=last});
  };
  const snapshot=(man:"Sal"|"Donnie")=>{
    const s=w.men[man];
    return {action:s.action,until:s.actionUntil,busy:s.busyUntil,
      hand:w.game.view?.handNumber,stage:w.game.view?.stage,phase:w.game.view?.phase,
      pending:w.game.pending?.what,coming:w.talk.coming.map(l=>[l.lineId,l.startTick,l.setOffTick]),
      setOff:linesSetOff(w),toFiller:ticksToFiller(w)};
  };
  try{
    player.sync(w,monitored);
    while(w.tick<through && !w.game.over){
      if(hands && w.tick===30)
        hands.add([{do:"take",hand:group==="die"?"left":"right",thing:group==="die"?"dice.0":"lighter"}]);
      if(hands && w.tick===(group==="die"?230:530)){
        const eyes=tablePort.layout(w).menEyes.Donnie, hand=group==="die"?"left":"right";
        hands.add([{do:"toss",hand,toward:[eyes[0],eyes[2]]},{do:"rest",hand}]);
      }
      engine.step(1);
      audio.currentTime=w.tick/60;
      for(const s of pending) {
        const expiry=Math.min(s.stopped??Infinity,s.loop?Infinity:s.started.when+(s.buffer.duration-s.started.offset)/s.playbackRate.value);
        if(expiry<=audio.currentTime+1e-9){pending.delete(s);s.onended?.call(s);}
      }
      const t=w.tick, d=w.men.Donnie, game=w.game;
      const talk=w.talk.speaking[0]??w.talk.started[0];
      const result=game.view?.showdown;
      if(result && game.waitingSince+1===t && game.view?.stage==="pot" &&
        result.endedBy==="showdown" && result.winners.length===1 && !result.shown.some(x=>x.seat==="Donnie")){
        const won=result.shown.find(x=>x.seat===result.winners[0]);
        const lost=result.shown.filter(x=>x.seat!==result.winners[0]);
        if(won && lost.length){
          const bad=lost.some(x=>BAD_BEAT_KINDS.includes(x.handKind));
          const strong=won.handKind!=="two_pair" && BAD_BEAT_KINDS.includes(won.handKind);
          const candidate=bad?"F1.37":strong?"F1.38":
            result.potStacks*config.game.stackValue>=config.game.smallPotUnder?"F1.36":null;
          if(candidate && game.pending?.what===(candidate==="F1.36"?"end_hand":"push_pot")){
            count("pot:"+candidate);
            emit({seed,pot:candidate,t,event:game.happenings.map(e=>e.kind),...snapshot("Donnie"),
              witness:d.witness?.id,talk:talk?.lineId,cards:d.cards,quiet:d.tells.includes("donnie_goes_quiet")});
          }
        }
      }
      if(game.view?.phase==="late") {
        count("lateTicks");
        if(ticksToFiller(w)===72) count("lateFillerEdge");
      }
      if(w.things.happened.some(e=>e.what==="hit" && e.on==="Donnie")) {
        count("physicalHit");
        emit({seed,group,t,physicalHit:d.startledAt,talk:talk?.lineId,...snapshot("Donnie")});
      }
      for(const man of owners){
        const s=w.men[man];
        const acts=[...faceActsAt(w,man,t,config),s.witness,bodyActClock(w,man,t,config)];
        for(const a of acts) if(a && prepared.has(a.id) && a.since===t-(a.id==="F1.42"?1:0))
          count("clock:"+a.id);
      }
      const prev=audio.starts.length;
      offered=undefined;
      player.sync(w,monitored);
      for(let n=prev;n<audio.starts.length;n++){
        const source=audio.starts[n]!, id=(source.buffer as any)?.id;
        pending.add(source);
        if(!prepared.has(id)) continue;
        assert.equal(offered,id);
        assert.ok(!active.has(id));
        const {man,burst,seconds}=prepared.get(id);
        assert.equal(source.started?.offset,0);
        assert.equal(source.buffer!.duration,seconds);
        count("play:"+id);
        active.set(id,{id,seed,man,burst,seconds,tick:t,...snapshot(man),source,smooth:null,stepped:null});
      }
      if(offered && !active.has(offered)) emit({seed,t,refused:offered,talk:talk?.lineId});
      for(const r of active.values()){
        const src=r.source, age=t-r.tick,s=w.men[r.man as "Sal"|"Donnie"];
        const frames=Math.round(48000*(audio.currentTime-src.started.when));
        if(frames>=src.buffer.length){close(r,"EOF",src.buffer.length,0);continue;}
        if(src.stopped!==null){
          const tail=Math.round((src.stopped-audio.currentTime)*48000);
          const reason=talk?.lineId??s.lineId??s.faceLineId??(sirenStartTick(w)!==null?"siren":"clock:"+s.action);
          close(r,reason,frames,tail);continue;
        }
        const name=r.id==="F1.38"?"mouthPucker":"jawOpen";
        for(const stepped of [false,true]){
          const key=stepped?"stepped":"smooth";
          if(r[key]!==null) continue;
          const base=faceAt({man:r.man,world:w,tick:t,config,stepped});
          const next=gestureMouth(w,t,base,config,lines,stepped);
          if((next.shapes[name]??0)>(base.shapes[name]??0)) r[key]=age;
        }
      }
    }
    for(const r of active.values()) emit({seed,censored:r.id,tick:r.tick,through:w.tick});
    assert.ok(!w.sound.events.some(e=>prepared.has(e.id) || e.id==="F1.41" || e.key?.startsWith("gesture:")));
    emit({seed,group,ticks:w.tick,over:w.game.over,seconds:(performance.now()-start)/1000,tally});
  } finally {sound.step=old;}
},430_000);
