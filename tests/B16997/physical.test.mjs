// Existing physical rows only. No synthetic registration or voice approvals.
import {it} from "vitest";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {startNight} from "../../src/capture/worldtake";
import {config,clockNumbers} from "../../src/core/config";
import {bodyActClock} from "../../src/faces/body-act";
import {giveActFile} from "../../src/faces/acts";
import {readPerformance} from "../../src/faces/performance";
import {actionMarks} from "../../src/scenes/sal/puppet/api";
import {performanceAt,TELL_ACTION,TELL_PERFORMANCE} from "../../src/scenes/sal/built/played";
import {builtPuffAt,puffTold} from "../../src/scenes/sal/built/man";
import puff from "../../src/scenes/sal/built/puff.json";
import {drummingAt} from "../../src/scenes/donnie/built/drum-cue";
import {soundsOfMarks,STEP_TICKS} from "../../src/sound/system";
import {readTheList} from "../../src/sound/testing/listread";
import {createPlayer} from "../../src/sound/player";
import {FakeAudio,FakeBuffer} from "../../src/sound/testing/fake-audio";
import {decode} from "../../pipeline/sound/lib/files.mjs";

const manifest=JSON.parse(readFileSync("public/audio/manifest.json"));
const taps="table.fingertap", draws="cigar.draw";
const faces=["F1.13","F1.44"], codecs=["opus","mp3"];
const names=new Set(Object.keys(puff.performances)), k=STEP_TICKS;
const target=id=>id===taps||id===draws;
const offsets=(rows,start)=>rows.map(e=>e.tick-start);

async function listen(codec) {
  const audio=new FakeAudio(), hits=[], buffers=new Map(), pending=new Set();
  for(const id of [draws,taps]) for(const p of manifest.items[id].pieces) {
    const f=manifest.record.sfx.find(s=>s.id===p.id).files[codec];
    assert.ok(createHash("sha256").update(readFileSync(f.file)).digest("hex").startsWith(f.sha256));
    const pcm=decode(f.file);
    assert.equal(pcm.rate,48000);
    assert.ok(pcm.mono.some(x=>Math.abs(x)>.001));
    const b=new FakeBuffer(1,pcm.mono.length,48000);
    b.getChannelData(0).set(pcm.mono);
    Object.assign(b,{id,index:p.index});
    buffers.set(p.file,b);
  }
  const loader={
    pieces:id=>manifest.items[id]?.pieces??[],
    fileState:id=>manifest.items[id]?"loaded":"absent",
    buffer(id,i=0) {
      const p=manifest.items[id]?.pieces[i];
      if(!p) return;
      return buffers.get(p.file)??{duration:p.seconds,length:Math.round(p.seconds*48000),sampleRate:48000,
        numberOfChannels:1,getChannelData(){throw Error("duration only");}};
    },
    want(){},release(){},lineTiming:id=>manifest.items[id]?.timing,
  };
  const player=createPlayer({audio,config,clock:clockNumbers(config),loader,canResumeBed:()=>true});
  await player.resume();
  return {hits,draw(w) {
    audio.currentTime=w.tick/60;
    for(const n of pending) if(Math.min(n.stopped??Infinity,n.loop?Infinity:
      n.started.when+(n.buffer.duration-n.started.offset)/n.playbackRate.value)<=audio.currentTime+1e-9) {
      pending.delete(n); n.onended?.call(n);
    }
    const start=audio.starts.length;
    player.sync(w); player.sync(w);
    for(const n of audio.starts.slice(start)) {
      pending.add(n);
      if(!target(n.buffer?.id)) continue;
      hits.push([n.buffer.id,w.tick,n.buffer.index,Math.round((n.started.when-audio.currentTime)*48000),
        Math.round(n.started.offset*48000),n.buffer.length]);
    }
  }};
}

it.skipIf(!process.env.B16997)("B16997: one physical source per played puff and alternating knock",async()=>{
  await readTheList();
  for(const id of faces) {
    assert.equal(manifest.items[id],undefined);
    const file=readPerformance(JSON.parse(readFileSync("public/faces/"+id+".json")));
    assert.ok(file.silent);
    giveActFile(file);
  }
  assert.equal(k,4);
  const complete=new Set(), problems=[];
  for(const seed of [2,5]) {
    const {engine}=startNight({preset:"night.first",seed,mode:"live",autoplay:true});
    const w=engine.world, attempts=new Map(), players=await Promise.all(codecs.map(listen));
    const note=(man,id,f,marks=[])=>{
      const s=w.men[man], start=s.actionSince, key=id+":"+start;
      if(!attempts.has(key)) attempts.set(key,{seed,id,start,end:s.actionUntil,variant:s.variant,
        marks,peaks:[],active:[],gates:[],forces:[],events:[]});
      const a=attempts.get(key);
      a.last=w.tick;
      if(bodyActClock(w,man,w.tick,config)?.id===id) a.face??=w.tick;
      f(a);
    };
    while(w.tick<34000&&!w.game.over) {
      const t=w.tick, from=w.sound.events.length;
      engine.step();
      const s=w.men.Sal,d=w.men.Donnie;
      if(s.action===TELL_ACTION&&w.tick>=s.actionSince&&w.tick<s.actionUntil) {
        const pose=performanceAt(s,w.tick,k,names);
        if(pose.name===TELL_PERFORMANCE) note("Sal",faces[0],a=>{
          const heat=builtPuffAt(pose);
          assert.equal(puffTold(1,pose),heat);
          if(heat===1&&a.heat!==1) a.peaks.push([w.tick-a.start,pose.step]);
          a.heat=heat;
        });
      }
      if(d.action==="drum the rail"&&w.tick>=d.actionSince&&w.tick<d.actionUntil) {
        const ticks=actionMarks(w,"Donnie").filter(m=>m.mark==="knock").map(m=>m.tick);
        note("Donnie",faces[1],a=>{
          if(ticks.includes(w.tick)) {
            const on=drummingAt(w,w.tick);
            a.gates.push([w.tick-a.start,on,d.lineId,d.faceLineId]);
            if(on) a.active.push(w.tick-a.start);
            a.forces.push(...soundsOfMarks(w).filter(e=>e.id===taps).map(e=>e.force));
          }
        },ticks.map(t=>t-d.actionSince));
      }
      for(const e of w.sound.events.slice(from)) {
        assert.ok(!faces.includes(e.id));
        if(!target(e.id)) continue;
        assert.equal(e.tick,t);
        const man=e.id===draws?"Sal":"Donnie";
        const a=attempts.get((e.id===draws?faces[0]:faces[1])+":"+w.men[man].actionSince);
        if(!a) continue;
        assert.equal(e.source,"seat:"+man);
        assert.equal(e.kind,"sound");
        assert.equal(e.action,"play");
        assert.ok(!e.loop&&e.rate===1&&e.offsetTicks===0&&e.gain>0&&e.at.every(Number.isFinite));
        a.events.push(e);
      }
      for(const p of players) p.draw(w);
      if(complete.size===2) break;
      for(const a of attempts.values()) {
        if(a.reported||w.tick<=a.end+3) continue;
        a.reported=true;
        const puff=a.id===faces[0], elapsed=a.end-a.start;
        const expected=puff?[Math.round(.05*elapsed),8*k,15*k].filter(n=>n+a.start<=a.last):a.active;
        const actual=offsets(a.events,a.start);
        const sink=players.map(p=>p.hits.filter(([id,t])=>id===(puff?draws:taps)&&t>a.start&&t<=a.end));
        const out={...a,actual,expected,sink};
        console.log("PHYSICAL97 "+JSON.stringify(out));
        try {
          assert.deepEqual(actual,expected);
          for(const hits of sink) assert.deepEqual(hits.map(h=>h.slice(0,5)),a.events.map(e=>[e.id,e.tick+1,e.take,0,0]));
          if(a.last<a.end-1) continue;
          assert.ok(a.face!==undefined);
          if(puff) {
            assert.deepEqual(a.peaks,[[16,4],[44,11],[72,25]]);
            assert.ok(actual.every((v,i)=>v<a.peaks[i][0]&&v>=(i?i===1?32:60:0)));
          } else {
            assert.equal(a.marks.length,6);
            assert.deepEqual(a.active,a.marks);
            assert.deepEqual(a.forces,[.4,.5,.45,.55,.45,.35]);
          }
          complete.add(a.id);
        } catch(e) { problems.push([seed,a.id,a.start,e.message]); }
      }
    }
    console.log("END97 "+JSON.stringify({seed,tick:w.tick,complete:[...complete],problems}));
    if(complete.size===2) break;
  }
  assert.deepEqual(problems,[]);
  assert.equal(complete.size,2);
},230000);
