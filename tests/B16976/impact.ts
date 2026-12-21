// Run via run.mjs; resolved beside the isolated, pinned B16942 modules.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { it, vi, afterAll } from "vitest";
import { startNight } from "../../../src/capture/worldtake";
import { config, clockNumbers } from "../../../src/core/config";
import { getFacesPack } from "../../../src/core/packs";
import { readTheList } from "../../../src/sound/testing/listread";
import { FakeAudio, FakeBuffer } from "../../../src/sound/testing/fake-audio";
import { createPlayer } from "../../../src/sound/player";
import { readManifest } from "../../../src/sound/manifest";
import { liveGestures } from "../../../src/sound/wordless";
import { prepareBurstWindows } from "../../../src/sound/wordless-bursts";
import { allowedGestures } from "../../../src/sound/gesture-approval";
import { readPerformance } from "../../../src/faces/performance";
import { ALL_ACTS, giveActFile } from "../../../src/faces/acts";
import { gestureMouth, gesturePairReady, installGesturePairs } from "../../../src/faces/gesture-pulse";
import { faceAt } from "../../../src/faces/face";
import { scriptedHands } from "../../../src/hands/sources/scripted";
import { tablePort } from "../../../src/hands/table-port";
import { LINE } from "../../../src/talk/data";
import { loadPerformance as stock } from "../../../src/faces/store";
import { loadPerformance } from "./store";
import { verifyGesture } from "./inventory";
import { delta, grant, alias, fixture, face, json, sha } from "./packet";
import ticket from "./ticket.json";

vi.mock("../../../src/core/packs", async original => ({
  ...await original(), getFacesPack: vi.fn(), needsPacks: async () => false,
}));
vi.mock("../../../src/sound/gesture-approval", async original => {
  const real = await original(), {grant} = await import("./packet");
  assert.equal(real.gestureAliases().size,0);
  return {...real, gestureAliases: () => real.gestureAliases([grant])};
});
const {root,catalog,close} = fixture();
afterAll(close);
const {manifest} = readManifest(catalog);
const id = "F1.42", hz = 48000;
const emit = row => console.log("IMPACT " + JSON.stringify(row));
const decode = path => {
  const bytes = execFileSync("ffmpeg",["-v","error","-i",join(root,path),"-ac","1","-ar","48000","-f","f32le","pipe:1"]);
  return new Float32Array(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length));
};

it("checks the ticket, measures decoded starts and rejects non-onsets",async()=>{
  assert.equal(ticket.action,"inspect-local-only");
  assert.equal(ticket.credits,0);
  assert.equal(ticket.alias,alias);
  assert.equal(ticket.stem,delta.item.pieces[0].file);
  assert.equal(ticket.raw,grant.cut);
  assert.deepEqual(allowedGestures(manifest),[]);
  assert.equal(liveGestures(manifest,config,()=>true),undefined);
  assert.equal(liveGestures(manifest,config,()=>true,[grant,grant]),undefined);
  const pcm = verifyGesture(root,grant);
  assert.equal(pcm.soundSha,ticket.packet.pcm);
  assert.equal(delta.voice.gainDb,ticket.packet.gainDb);
  const windows = await prepareBurstWindows([grant],delta.receipt.output,p=>readFileSync(join(root,p)));
  assert.deepEqual(windows[alias],{seconds:.64,endFrame:15360});
  const baked = json(join(root,face)), sidecars = {};
  for(const file of Object.values(delta.voice.files)){
    assert.equal(sha(join(root,file.timing)),ticket.packet.timing);
    const side = json(join(root,file.timing));
    assert.deepEqual(side.bursts,[[.05,.32]]);
    sidecars[file.timing.slice(7)] = side;
  }
  vi.mocked(getFacesPack).mockResolvedValue({v:1,rows:{[alias]:baked},index:null,sidecars});
  assert.equal(await stock("/faces",alias),null);
  const lines = new Map();
  for(const act of ALL_ACTS){
    const p = readPerformance(json("public/faces/"+act.id+".json"));
    assert.ok(p?.silent); giveActFile(p); lines.set(act.id,p);
  }
  const pulse = await loadPerformance("/faces",alias);
  assert.equal(pulse?.frames,ticket.packet.frames);
  lines.set(alias,pulse);
  installGesturePairs(lines);
  assert.ok(gesturePairReady(id));
  emit({alias,stock:null,verified:ticket.packet,timing:(await readTheList({root})).said});
  const ref = decode(delta.voice.source);
  assert.equal(ref.length,30720);
  const decoded = new Map();
  for(const [codec,set] of [["opus","first"],["mp3","second"]]){
    const perf = await loadPerformance("/faces",alias,{manifest,set});
    assert.ok(perf?.sound?.bursts.length);
    const data = decode(delta.voice.files[codec].file);
    assert.equal(data.length,ref.length);
    let xx=0,xy=0,yy=0;
    for(let i=2400;i<15360;i++){
      xx+=ref[i]**2; xy+=ref[i]*data[i]; yy+=data[i]**2;
    }
    const corr=xy/Math.sqrt(xx*yy), db=10*Math.log10(yy/12960);
    emit({codec,frames:data.length,corr,db,referenceDb:10*Math.log10(xx/12960)});
    assert.ok(corr>.9 && db>-45);
    const buffer = new FakeBuffer(1,data.length,hz,codec);
    buffer.getChannelData(0).set(data); decoded.set(codec,buffer);
  }
  const speechId=[...LINE.values()].find(l=>l.kind==="line"&&l.speaker==="Donnie").id;
  const results=[];
  for(const action of ["throw","drop"]){
    const night = startNight({preset:"night.later",seed:1987,mode:"live",autoplay:false,byHands:true});
    const {engine}=night,w=engine.world;
    const hands=scriptedHands(config,tablePort,engine.ctx.random,[]);
    night.setSource(hands);
    const sound=engine.systems.find(s=>s.name==="sound"),old=sound.step;
    const hits=[],landings=[],speech=[],jaw=[[],[]];
    const runs=[];
    for(const [codec,buffer] of decoded){
      for(const mode of action==="drop"?["ordinary"]:["ordinary","duplicate","skip","noHit","wrongTarget","stale","speech","reserved","cold","wrongFile","interrupt"]){
        const audio=new FakeAudio(),buffers=new Map();
        const loader={
          pieces:key=>key===id && mode==="wrongFile"?[{...manifest.items[key].pieces[0],file:"voice/"+id+"."+ticket.packet.pcm}]:manifest.items[key]?.pieces??[],
          fileState:key=>manifest.items[key]?"loaded":"absent",
          buffer(key,index=0){
            if(key===id)return buffer;
            const p=manifest.items[key]?.pieces[index];
            if(!p)return;
            if(!buffers.has(p.file))buffers.set(p.file,{duration:p.seconds,length:Math.round(hz*p.seconds),
              sampleRate:hz,numberOfChannels:1,getChannelData(){throw Error("timing only");}});
            return buffers.get(p.file);
          },
          want(){},release(){},lineTiming:key=>manifest.items[key]?.timing,
        };
        const gate=liveGestures(manifest,config,key=>mode!=="cold"&&gesturePairReady(key),[grant],windows,"table");
        const player=createPlayer({audio,config,clock:clockNumbers(config),loader,canResumeBed:()=>true});
        await player.resume();
        player.sync(w,gate);
        runs.push({mode,codec,audio,gate,player,buffer,pending:new Set(),starts:[]});
      }
    }
    sound.step=(world,inputs,tick,ctx)=>{
      const events=world.things.happened;
      const hit=events.find(e=>e.what==="hit"&&e.on==="Donnie");
      if(hit)hits.push({tick,id:hit.id,speed:hit.speed,startled:world.men.Donnie.startledAt});
      for(const e of events)if(e.id==="dice.0"&&e.what==="landed"&&tick>=230)landings.push([tick,e.on]);
      for(const {mode,gate} of runs){
        let view=world;
        if(hit && ["noHit","wrongTarget"].includes(mode))
          view={...world,things:{...world.things,happened:mode==="noHit"?[]:[{...hit,on:"Sal"}]}};
        if(hit && mode==="stale")view={...world,men:{...world.men,Donnie:{...world.men.Donnie,startledAt:tick-1}}};
        gate.step(view);
      }
      return old.call(sound,world,inputs,tick,ctx);
    };
    try{
      while(w.tick<380){
        const hand="left";
        if(w.tick===30)hands.add([{do:"take",hand,thing:"dice.0"}]);
        if(w.tick===230){
          assert.equal(w.hands.left.holds,"dice.0");
          const p=tablePort.layout(w).menEyes.Donnie;
          hands.add([action==="drop"?{do:"drop",hand}:{do:"toss",hand,toward:[p[0],p[2]]},{do:"rest",hand}]);
        }
        engine.step(1);
        const t=w.tick,age=t-(hits[0]?.tick??Infinity)-1;
        if(w.talk.started.length)speech.push([t,w.talk.started[0].lineId]);
        if(age>=0 && age<39)for(const stepped of [false,true]){
          const base=faceAt({man:"Donnie",world:w,tick:t,config,stepped});
          const next=gestureMouth(w,t,base,config,lines,stepped);
          if((next.shapes.jawOpen??0)>(base.shapes.jawOpen??0))jaw[+stepped].push(age);
        }
        for(const r of runs){
          const {audio,gate,player,mode,buffer,pending}=r;
          audio.currentTime=t/60;
          for(const s of pending){
            const end=Math.min(s.stopped??Infinity,s.loop?Infinity:s.started.when+(s.buffer.duration-s.started.offset)/s.playbackRate.value);
            if(end<=audio.currentTime+1e-9){pending.delete(s);s.onended?.call(s);}
          }
          const prev=audio.starts.length;
          // Negative views are never written back to the engine.
          let draw=w;
          const line={what:"line",lineId:speechId,speaker:"Donnie",startTick:t,endTick:t+60,cutTick:null};
          if((mode==="speech"&&age===0)||(mode==="interrupt"&&age===1))
            draw={...w,talk:{...w.talk,started:[line]}};
          if(mode==="reserved"&&age===0)draw={...w,talk:{...w.talk,coming:[...w.talk.coming,line]}};
          if(mode!=="skip"||age!==0)player.sync(draw,gate);
          if(mode==="duplicate"&&age===0)player.sync(draw,gate);
          for(const s of audio.starts.slice(prev)){
            pending.add(s);
            if(s.buffer===buffer)r.starts.push({s,t,reach:s.reaches(audio.destination)});
          }
        }
      }
    }finally{sound.step=old;}
    const rows=runs.map(({codec,mode,starts})=>({codec,mode,starts:starts.map(({s,t,reach})=>({
      t,reach,delayFrames:Math.round((s.started.when-t/60)*hz),offset:s.started.offset,rate:s.playbackRate.value,
      frames:Math.min(s.buffer.length,Math.round(((s.stopped??Infinity)-s.started.when)*hz))
    }))}));
    emit({action,hits,landings,speech,jaw,rows});
    assert.ok(!w.sound.events.some(e=>e.id===id||e.key?.startsWith("gesture:")));
    assert.notEqual(w.hands.left.holds,"dice.0");
    results.push({action,hits,landings,jaw,rows,speech});
  }
  for(const {action,hits,landings,jaw,rows,speech} of results){
    if(action==="throw"){
      assert.equal(hits.length,1);
      assert.equal(hits[0].id,"dice.0");
      assert.equal(hits[0].tick,hits[0].startled);
      assert.ok(hits[0].speed>0);
      assert.equal(hits[0].tick,296);
      assert.deepEqual(speech.find(([t])=>t>296),[331,"C7.09"]);
      assert.deepEqual(jaw.map(a=>[a[0],a.at(-1)]),[[9,17],[7,18]]);
    }else {
      assert.equal(hits.length,0);
      assert.deepEqual(landings,[[232,"felt"]]);
    }
    for(const {mode,starts} of rows){
      const yes=action==="throw"&&["ordinary","duplicate","interrupt"].includes(mode);
      assert.equal(starts.length,+yes,mode);
      if(!yes)continue;
      const s=starts[0];
      assert.ok(s.reach&&s.offset===0&&s.rate===1&&s.t===hits[0].tick+1);
      assert.equal(s.delayFrames,0);
      assert.equal(s.frames,mode==="interrupt"?1040:27440);
      assert.ok(mode==="interrupt"?s.frames>0&&s.frames<2400:s.frames>=15360);
    }
  }
},180000);
