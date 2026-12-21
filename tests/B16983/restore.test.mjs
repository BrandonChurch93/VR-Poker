// Private playback comparison. No world assignments in the live game,
// cue injection, audio renders, approvals, or changes to the public player.
import { it, vi } from "vitest";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { readFileSync, realpathSync } from "node:fs";
import { startNight, TAKE_SLICES, worldTakeText, parseWorldTake, worldAt } from "../../src/capture/worldtake";
import { reachSound } from "../../src/capture/reachsound";
import { config as cfg, clockNumbers } from "../../src/core/config";
import { ALL_ACTS, giveActFile } from "../../src/faces/acts";
import { faceAt } from "../../src/faces/face";
import { gestureMouth, installGesturePairs, gesturePairReady } from "../../src/faces/gesture-pulse";
import { readPerformance } from "../../src/faces/performance";
import { headDrawnAt as Sal } from "../../src/scenes/sal/built/headdrawn";
import { headDrawnAt as Donnie } from "../../src/scenes/donnie/built/headdrawn";
import { readTheList } from "../../src/sound/testing/listread";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, FakeBuffer, FakeGain, FakePanner } from "../../src/sound/testing/fake-audio";
import { prepareBurstWindows } from "../../src/sound/wordless-bursts";
import { allowedGestures } from "../../src/sound/gesture-approval";
import { TUNING } from "../../src/sound/tuning";
import { firstSpeech } from "../../src/talk/system";
import { decode } from "../../pipeline/sound/lib/files.mjs";
import { publicSound } from "../../tools/lib/gesture-plan.mjs";
import { recordTriggers, receiptReader, receiptPlan, receiptMen } from "../../tools/lib/gesture-receipt.mjs";

// The test worker alone loads the verified visual aliases. Select private
// sound candidates explicitly, except inside the offline verifier's call.
const selection = vi.hoisted(() => ({}));
vi.mock("../../src/sound/gesture-approval", async original => {
  const real = await original(), fs = await import("node:fs");
  const cuts = process.env.B16977_ROOT ? JSON.parse(fs.readFileSync("tests/B16977/selection.json")) : [];
  const aliases = cuts.map(r => ({ id:r.id, cut:r.wav, man:r.id==="F1.43"?"Donnie":"Sal",
    role:r.id==="F1.12"?"breath-only":"wordless" }));
  return { ...real, gestureAliases:() => real.gestureAliases(aliases),
    allowedGestures:(list,cuts) => real.allowedGestures(list,cuts ?? selection.offline) };
});

const clock = clockNumbers(cfg), hash = b => createHash("sha256").update(b).digest("hex");
const ticks = s => Math.round(s*60), frames = s => Math.round(s*48000);
const json = f => JSON.parse(readFileSync(f));
const problems = [], lines = new Map(), data = new Map(), buffers = new Map();
const check = (ok, what) => { if (!ok) problems.push(what); };
const equal = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const codecs = ["opus","mp3"];
const previous = readFileSync("tests/B16977/missing-head.ndjson","utf8").trim().split("\n").map(JSON.parse);
assert.equal(hash(readFileSync("tests/B16977/missing-head.ndjson")),"b5c6b7ada963fdecf15218d72250d96f560b628fbe76f5ae2bb214c1b3fbad2c");
const spoken = ["B1.09","B6.01","A2.07","A6.45","A6.48","A9.07","A11.07","E1.03"];
// B16913/B16936 observations select test intervals only. Nothing below
// passes a future line, interruption, or anticipated result to a reader.
const cases = [
  ["night.first",877,[[4528,"F1.14",72],[8924,"F1.14",8],[14481,"F1.10","EOF","A11.07",120]]],
  ["night.first",96,[[332,"F1.12",29,"E1.03",29],[6468,"F1.11",32,"B1.09",32],
    [7788,"F1.12",40,"B6.01",40],[14483,"F1.43","EOF","A6.45",38]]],
  ["night.later",5,[[5765,"F1.10",0,"A9.07",12],[7700,"F1.12",67,"A2.07",67],
    [8492,"F1.11","EOF"],[9124,"F1.12",72],[10149,"F1.43",0,"A6.48",12]]],
];
let base, list, accepted, windows;

async function prepare() {
  base = realpathSync(process.env.B16977_ROOT);
  assert.ok(base.startsWith(realpathSync("out/work")+"/"));
  const read = p => readFileSync(join(base,p)), bytes = read("capsule.json");
  assert.equal(hash(bytes),"3d498807de2804e46ef36fd91e0f5bd281cce008853f35d2d4565eae081d0e6f");
  const cap = JSON.parse(bytes);
  for (const [file,sha] of Object.entries(cap.output)) assert.equal(hash(read(file)),sha,file);
  accepted = cap.proposals;
  assert.deepEqual(cap.inputs.selected,json("tests/B16977/selection.json"));
  windows = await prepareBurstWindows(accepted,cap.output,read);
  assert.equal(Object.keys(windows).length,5);
  const raw = JSON.parse(read("public/audio/manifest.json"));
  list = {items:raw.items,sets:raw.sets,facts:new Map(raw.record.voice.map(r => [r.id,r]))};
  assert.deepEqual(allowedGestures(list),[]);
  assert.deepEqual(allowedGestures(list,accepted),accepted);
  for (const {id} of ALL_ACTS) {
    const act = readPerformance(json("public/faces/"+id+".json"));
    assert.ok(act?.silent);
    lines.set(id,act);
    giveActFile(act);
  }
  for (const p of accepted) {
    const alias = p.id+"."+p.cut;
    assert.equal(hash(read("audio/voice/cuts/"+p.id+".wav")),p.cut);
    const face = JSON.parse(read("public/faces/"+alias+".json"));
    assert.equal(face.made.sound,p.cut.slice(0,16));
    assert.equal(face.timing.from,"pulses");
    assert.equal(face.id,alias);
    assert.equal(face.man,p.man);
    assert.equal(Object.keys(JSON.parse(read("public/faces/index.json")).rows).filter(k=>k.startsWith(p.id+".")).length,1);
    const pulse = readPerformance(face);
    lines.set(alias,pulse);
    const side = JSON.parse(read("public/audio/opus/voice/"+alias+".json"));
    assert.equal(side.bursts.length,1);
    data.set(p.id,{...p,alias,burst:side.bursts[0],seconds:pulse.seconds});
  }
  installGesturePairs(lines);
  for (const id of data.keys()) assert.ok(gesturePairReady(id));
  for (const codec of codecs) for (const id of [...data.keys(),...spoken]) {
    const item = list.facts.get(id).files[codec];
    const path = join(data.has(id)?base:process.cwd(),item.file);
    assert.ok(hash(readFileSync(path)).startsWith(item.sha256),path);
    const pcm = decode(path);
    assert.equal(pcm.rate,48000);
    assert.equal(pcm.channels,1);
    const b = new FakeBuffer(1,pcm.mono.length,48000);
    b.getChannelData(0).set(pcm.mono);
    Object.assign(b,{id,path});
    if (data.has(id)) {
      const {burst,seconds} = data.get(id);
      assert.equal(b.length,frames(seconds));
      assert.ok(pcm.mono.subarray(...burst.map(frames)).some(x=>Math.abs(x)>.01));
    }
    buffers.set(codec+id,b);
  }
  await readTheList({root:base});
}

async function sink(codec,gate) {
  const audio = new FakeAudio(), issued = [], pending = new Set();
  const loader = {
    pieces:k => list.items[k]?.pieces ?? [],
    fileState:k => list.items[k] ? "loaded" : "absent",
    buffer(k,i=0) {
      const p = list.items[k]?.pieces[i];
      if (!p) return;
      return buffers.get(codec+k) ?? {id:k,duration:p.seconds,length:frames(p.seconds),
        sampleRate:48000,numberOfChannels:1,getChannelData(){throw Error("unrelated clock only");}};
    },
    want(){}, release(){}, lineTiming:k=>list.items[k]?.timing,
  };
  const player = createPlayer({audio,config:cfg,clock,loader,canResumeBed:()=>true});
  await player.resume();
  // Last eight shared gains before creating a voice: four buses, room
  // return, three feeds. Effects dry bus and room send must move together.
  const shared = audio.made.filter(n=>n instanceof FakeGain).slice(-8);
  const duck = n => n.gain.calls.filter(c=>c.kind==="ramp").map(c=>
    [ticks(c.time-TUNING.duckSeconds),Math.round(c.value*1e6)]);
  return {gate, draw(w) {
    audio.currentTime = w.tick/60;
    for (const s of pending) {
      const end = Math.min(s.stopped??Infinity,s.loop?Infinity:s.started.when+(s.buffer.duration-s.started.offset)/s.playbackRate.value);
      if (end<=audio.currentTime+1e-9) { pending.delete(s); s.onended?.call(s); }
    }
    const n = audio.starts.length;
    player.sync(w,gate);
    player.sync(w,gate);
    for (const node of audio.starts.slice(n)) {
      pending.add(node);
      const id = node.buffer?.id;
      if (!id) continue;
      issued.push({id,t:w.tick,node});
      if (data.has(id)) {
        check(node.started.offset===0 && frames(node.started.when-audio.currentTime)===0 && node.playbackRate.value===1,
          [codec,id,w.tick,"not first sample"]);
        const pans = audio.made.filter(n=>n instanceof FakePanner && node.reaches(n));
        check(pans.length===1 && pans[0].reaches(audio.destination),[codec,id,w.tick,"position"]);
        issued.at(-1).at = pans[0]?.at;
      }
    }
  }, result() {
    const dry = duck(shared[1]), send = duck(shared[6]);
    check(equal(dry,send),[codec,"bus/feed differ",dry,send]);
    const hits = issued.filter(r=>data.has(r.id));
    const words = issued.filter(r=>!data.has(r.id) && list.items[r.id]?.kind==="line")
      .map(({id,t,node})=>[id,t,frames(node.started.when),frames(node.started.offset)]);
    return {hits,words,dry};
  }};
}

async function record(engine,onset,end) {
  const w=engine.world, startTick=onset-5;
  engine.step(startTick-w.tick);
  const observer=recordTriggers({list,cfg,accepted,windows,loaded:gesturePairReady});
  const player=await sink("opus",observer.reader);
  const sound=engine.systems.find(s=>s.name==="sound"), old=sound.step;
  const slices=Object.fromEntries(TAKE_SLICES.map(k=>[k,[]])), soundCount=[];
  sound.step=function(world,...args) {
    observer.reader.step(world);
    return old.call(this,world,...args);
  };
  let queue;
  try {
    for (let t=0;t<=end-startTick;t++) {
      if (t) engine.step();
      assert.equal(w.tick,startTick+t);
      if (w.tick===onset) queue=firstSpeech(w);
      for (const key of TAKE_SLICES) slices[key].push([t,JSON.parse(JSON.stringify(w[key]))]);
      if (soundCount.at(-1)?.[1]!==w.sound.events.length) soundCount.push([t,w.sound.events.length]);
      observer.observe(w);
      player.draw(w);
    }
  } finally { sound.step=old; }
  const take=parseWorldTake(worldTakeText({format:"vr-poker-world-take",version:1,mode:"capture",
    preset:w.preset,seed:w.seed,clock,startTick,ticks:end-startTick,slices,soundCount,sound:w.sound.events}));
  const receipt=observer.finish(take);
  return {take,queue,receipt,original:player.result()};
}

async function replay(take,receipt,codec,id) {
  const {text,pin}=receipt;
  const options={take,list,cfg,accepted,windows,loaded:gesturePairReady};
  const active=await sink(codec,receiptReader(options,text,pin));
  const cold=await sink(codec,receiptReader({...options,loaded:()=>false},text,pin));
  const stock=await sink(codec,undefined);
  const absent=await sink(codec,receiptReader(options,text,pin));
  const wrong=await sink(codec,receiptReader(options,text,pin));
  const log=[], w={}, mouth=[null,null], man=data.get(id).man;
  const owner=new Set([man]), other=new Set([man==="Sal"?"Donnie":"Sal"]);
  const unavailable={}, foreign={};
  const missing=new Map(lines);
  missing.delete(data.get(id).alias);
  const before=hash(worldTakeText(take));
  for (let t=0;t<=take.ticks;t++) {
    const state=worldAt(take,t);
    while(log.length<state.sound.events.length) log.push(state.sound.events[log.length]);
    const view = {mode:"live",sound:{events:log}};
    Object.assign(w,state,view,{men:receiptMen(state,cfg,owner)});
    Object.assign(unavailable,state,view);
    Object.assign(foreign,state,view,{men:receiptMen(state,cfg,other)});
    if(t===5) {
      assert.ok(w.men[man].headDrawn?.mouth);
      assert.ok(!unavailable.men[man].headDrawn&&!foreign.men[man].headDrawn);
      assert.ok(foreign.men[[...other][0]].headDrawn?.mouth);
    }
    if(t) {
      w.tick--;
      active.gate?.step(w);
      cold.gate?.step(w);
      w.tick++;
      for(const [s,world] of [[absent,unavailable],[wrong,foreign]]) {
        world.tick--;
        s.gate?.step(world);
        world.tick++;
      }
    }
    for(const s of [stock,active,cold]) s.draw(w);
    absent.draw(unavailable);
    wrong.draw(foreign);
    if (t<5 || t>78 || codec!=="opus") continue;
    for(const stepped of [false,true]) {
      const face=faceAt({man,world:w,tick:w.tick,config:cfg,stepped});
      const next=gestureMouth(w,w.tick,face,cfg,lines,stepped);
      const absent=gestureMouth(w,w.tick,face,cfg,missing,stepped);
      check(absent===face,[id,w.tick,"missing alias affected mouth"]);
      if (w.men[man].lineId || w.men[man].faceLineId) check(next===face,[id,w.tick,"speech face"]);
      if((next.shapes.jawOpen??0)>(face.shapes.jawOpen??0)) mouth[Number(stepped)]??=t-5;
    }
  }
  const a=active.result(), c=cold.result(), b=stock.result();
  for (const n of [absent.result(),wrong.result()]) {
    check(!n.hits.length && equal(n.dry,b.dry) && equal(n.words,b.words),[codec,id,"head control"]);
  }
  check(!c.hits.length && !b.hits.length && equal(c.dry,b.dry),[codec,id,"negative starts or duck"]);
  check(equal(a.words,b.words)&&equal(c.words,b.words),[codec,id,"changed words",a.words,b.words]);
  const sets=codec==="opus"?list.sets:{first:list.sets.second,second:list.sets.first};
  const events=reachSound(take).map(r=>({...r,tick:r.tick-take.startTick}));
  assert.ok(events.every(r=>publicSound(r,list)));
  let planned;
  try {
    selection.offline=accepted.filter(p=>p.id===id);
    planned=receiptPlan({take,cfg,list:{...list,sets},base,events,windows,shipped:true,
      history:t=>t.mode==="capture"&&t.soundCount[0][0]===0&&t.soundCount.at(-1)[1]===t.sound.length&&
        TAKE_SLICES.every(k=>t.slices[k].length===t.ticks+1&&t.slices[k].every(([i],j)=>i===j)),
      drawnHead:{Sal,Donnie}, inputOf:r=>{
        const b=buffers.get(codec+r.id);
        return {file:b.path,road:{road:"shipped"},samples:b.getChannelData(0)};
      }},text,pin);
  } finally { selection.offline=undefined; }
  check(hash(worldTakeText(take))===before,[id,codec,"take changed"]);
  return {...a,mouth,baseline:b.dry,planAt:planned[0]?.row.at,planned:planned.map(v=>[v.row.id,take.startTick+v.startTick+1,
    v.endTick===null?null:take.startTick+v.endTick+1,v.releaseFrames??0])};
}

function measure(info,recorded,r,codec) {
  const [onset,id,expected,word,delay]=info, {take,receipt,original}=recorded;
  const label=[take.seed,onset,id,codec];
  const {man,seconds,burst}=data.get(id), count=expected===0?0:1;
  const starts=JSON.parse(receipt.text).starts;
  const {node,t}=r.hits[0]??{};
  check(starts.length===count&&original.hits.length===count&&r.hits.length===count&&
    (!count||starts[0][0]===onset&&starts[0][1]===id&&t===onset&&node?.buffer.id===id),[...label,"starts",starts]);
  check(equal(original.words,r.words)&&equal(original.dry,r.dry),[...label,"record/replay schedule"]);
  if(count) {
    const at=original.hits[0]?.at;
    const near=p=>at&&p&&p.length===3&&p.every((x,i)=>Math.abs(x-at[i])<1e-8);
    check(near(r.hits[0]?.at)&&near(r.planAt),[...label,"panner",at,r.hits[0]?.at,r.planAt]);
  }
  const stopped=node?.stopped;
  const elapsed=node?Math.min(frames(seconds),stopped==null?Infinity:frames(stopped-node.started.when)):0;
  const tail=stopped==null?0:frames(stopped-ticks(stopped)/60);
  const full=elapsed-tail;
  check(full===(expected==="EOF"?frames(seconds):expected*800),[...label,"frames",full,expected]);
  const planned=count?[[id,onset,expected==="EOF"?null:onset+expected,tail]]:[];
  check(equal(r.planned,planned),[...label,"offline",r.planned,planned]);
  const down=Math.round(1e6*Math.pow(10,-cfg.mix.voiceOverRestMinDb/20));
  const handoff=onset+Math.ceil(full/800);
  const downAt=r.dry.filter(([tick,v])=>tick>=onset&&tick<handoff&&v===down);
  // A preceding line can leave the bus already ducked on the previous
  // draw. In that case a second down-ramp would itself be a duplicate.
  const held = r.baseline.filter(([tick])=>tick<onset).at(-1)?.[1]===down;
  const expectedDown = count&&!held?1:0;
  check(downAt.length===expectedDown&&(!expectedDown||downAt[0][0]===onset)&&
    (!count||r.dry.filter(([tick])=>tick<=onset).at(-1)?.[1]===down)&&
    !r.dry.some(([tick,v])=>tick>=onset&&tick<handoff&&v!==down),[...label,"duck",r.dry,r.baseline]);
  if(!count) check(equal(r.dry,r.baseline),[...label,"veto duck"]);
  const overlap={};
  if (word) {
    const line=r.words.filter(row=>row[0]===word&&row[1]>=onset);
    check(equal(line,[[word,onset+delay,(onset+delay)*800,0]]),[...label,"replacement",line]);
    const samples=buffers.get(codec+word).getChannelData(0);
    const threshold=10**(-45/20);
    const raw=samples.findIndex(x=>x!==0), meter=samples.findIndex(x=>Math.abs(x)>=threshold);
    const extent=Math.max(0,elapsed-delay*800);
    const same=list.facts.get(word).speaker===man;
    const old=buffers.get(codec+id).getChannelData(0);
    let peak=0,both=0;
    for(let i=0;i<extent;i++) {
      const x=Math.abs(old[delay*800+i])*(1-i/extent);
      peak=Math.max(peak,x);
      if(x>=threshold&&Math.abs(samples[i])>=threshold) both++;
    }
    Object.assign(overlap,{word,same,raw,meter,extent,both,tailPeak:peak?+(20*Math.log10(peak)).toFixed(2):null});
    check(extent===(count&&expected!=="EOF"?240:0),[...label,"unexpected overlap",extent]);
    if(extent) check(!r.dry.some(([tick])=>tick===onset+delay),[...label,"extra duck on transfer"]);
  } else check(tail===0,[...label,"non-speech tail"]);
  const whole=full>=frames(burst[1]);
  if(whole&&codec==="opus") check(r.mouth.every(v=>v!==null&&v*800<full),[...label,"face",r.mouth]);
  return {codec,full,tail,whole,duck:r.dry,stock:r.baseline,plan:r.planned,at:r.hits[0]?.at,overlap};
}

it.skipIf(!process.env.B16977_ROOT)("B16983: recover only the recorded speaker's derived head on both codecs",async()=>{
  await prepare();
  let completed=0;
  for(const [preset,seed,rows] of cases) {
    const {engine}=startNight({preset,mode:"live",seed,autoplay:true});
    for(const info of rows) {
      const [onset,id,,,delay]=info;
      try {
        const end=onset+Math.max(85,(delay??0)+5);
        const saved=await record(engine,onset,end);
        const prior=previous.find(r=>r.seed===seed&&r.onset===onset);
        assert.equal(saved.receipt.pin,prior.pin,"different live window or trigger evidence");
        const report={seed,onset,id,queue:saved.queue,pin:saved.receipt.pin};
        for(const codec of codecs) {
          const actual=await replay(saved.take,saved.receipt,codec,id);
          if(codec==="opus") report.mouth=actual.mouth;
          report[codec]=measure(info,saved,actual,codec);
          check(equal(report[codec].plan,prior[codec].plan),[seed,onset,codec,"plan changed"]);
        }
        console.log("RESTORE83 "+JSON.stringify(report));
        completed++;
      } catch(e) { problems.push([seed,onset,id,String(e),e.stack?.split("\n").slice(0,4)]); }
    }
  }
  console.log("CHECK83 "+JSON.stringify({completed,problems}));
  assert.deepEqual(allowedGestures(list),[]);
  assert.deepEqual(problems,[]);
  assert.equal(completed,12);
},330000);
