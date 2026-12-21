// Native capture of full chat sequences; the only forced time is first decode admission.
import {clockNumbers,config} from "../../src/core/config";
import {addSound,emptyWorld} from "../../src/core/world";
import {soundingSpanOf} from "../../src/sound/book";
import {createLoader,MANIFEST_URL} from "../../src/sound/loader";
import {createPlayer} from "../../src/sound/player";
import {placeOf,setPlaces} from "../../src/sound/places";
import {soundPlaces} from "../../src/scenes/sal/puppet/rest";
import {lineKey} from "../../src/sound/system";
import {MOMENT} from "../../src/talk/data";
import {createBench} from "../../src/talk/bench";

const rate=48000,clock=clockNumbers(config),hz=clock.tickHz;
const transcripts=new Map();
const frame=ctx=>Math.round(ctx.currentTime*rate);
const tickFrames=rate/hz;
const stash=new Map();
globalThis.readPCM=(key,off,n)=>{
  const floats=stash.get(key).subarray(off,off+n);
  return btoa(String.fromCharCode(...new Uint8Array(floats.buffer,floats.byteOffset,floats.byteLength)));
};
// Warm native HRTF tables without rendering any other sounds.
const warm=new OfflineAudioContext(2,128,rate);
const pin=warm.createPanner();
pin.panningModel="HRTF";
globalThis.chatReady=async()=>{
  globalThis.tablePin=[warm,pin];
  setPlaces(soundPlaces(config));
  await new Promise(done=>setTimeout(done,4000));
};
function chat(moment,lineSeconds){
  if(transcripts.has(moment))return transcripts.get(moment);
  for(let seed=16786;seed<17286;seed++){
    const b=createBench({seed,soundingSpan:soundingSpanOf,lineSeconds});
    if(moment==="B2.m01"){
      b.dealHand(1);b.settle();b.endHand({winners:["You"]});
    }else if(moment==="B12.m01"){
      b.tell("player.broke");
    }else{
      b.tell("hand.start",{hand:1});b.run(1);b.tell("ante.paid");b.settle();
      b.tell("shuffle.start");
    }
    b.run(1);b.settle();
    // Bench.settle only waits for levels 1 and 2, not a level-3 chat.
    if(moment==="D1.m07")b.run(15);
    const said=b.said.filter(s=>s.moment===moment);
    if(said.filter(s=>s.what==="line").length!==MOMENT.get(moment).entries.length)continue;
    const result={seed,happenings:b.happenings,said};
    transcripts.set(moment,result);
    return result;
  }
  throw Error("No complete script for "+moment);
}
globalThis.arm=async ({moment,mode,codec})=>{
  stash.clear();
  const ids=MOMENT.get(moment).entries.map(e=>e.id);
  const hold=mode==="direct"?0:moment==="B12.m01"?90:72;
  const zero=60,admit=hold?zero+hold:0;
  const seconds=moment==="D1.m07"?14:moment==="B12.m01"?21:12;
  const ctx=new OfflineAudioContext(2,seconds*rate,rate);
  const starts=[],decodes=[],lines=[],waiting=[],changes=[],fetched=[];
  const names=new WeakMap(),chunks=new Map(),pending=[];
  const bytesKey=data=>{
    const view=new Uint8Array(data);
    let key="";
    for(let i=0;i<view.length;i+=8192)key+=String.fromCharCode(...view.subarray(i,i+8192));
    return key;
  };
  let gate,tick=0;
  const deps={
    now:()=>ctx.currentTime,
    async fetchBytes(url){
      // The loader's normal second-set path; only the first probe is absent.
      if(codec==="mp3"&&url==="audio/opus/decode-test.ogg")return null;
      const reply=await fetch(url);
      if(!reply.ok)throw Error(url);
      fetched.push(url);
      if(url===MANIFEST_URL){
        const {version,sets,items}=await reply.json();
        return new TextEncoder().encode(JSON.stringify({version,sets,items:Object.fromEntries(ids.map(id=>[id,items[id]]))})).buffer;
      }
      const bytes=await reply.arrayBuffer();
      const id=ids.find(id=>url.endsWith('/'+id+(codec==='opus'?'.ogg':'.mp3')));
      if(id)chunks.set(bytesKey(bytes),id);
      return bytes;
    },
    async decode(data){
      const id=chunks.get(bytesKey(data));
      if(!id)return ctx.decodeAudioData(data); // format probe
      const row={id,asked:tick};
      decodes.push(row);
      // Delay entry to the actual native decoder, not the script, graph or source.
      if(id===ids[0]&&tick<admit)await new Promise(done=>{gate=done;});
      row.submitted=tick;
      const job=ctx.decodeAudioData(data);
      pending.push(job);
      const buf=await job;
      names.set(buf,id);
      row.tick=tick; row.frames=buf.length; row.channels=buf.numberOfChannels;
      stash.set(id,buf.getChannelData(0).slice());
      return buf;
    }
  };
  const loader=createLoader(deps,{decodedLinesMb:0});
  const decision=await loader.start(),set=decision.set;
  loader.begin(); await loader.idle();
  const initial=ids.map(id=>loader.fileState(id));
  // Offline adapter like src/sound/testing/offline.ts; all actual nodes are native.
  const audio={get currentTime(){return ctx.currentTime;},sampleRate:rate,destination:ctx.destination,
    listener:ctx.listener,state:"running",resume:async()=>{},suspend:async()=>{},
    audioWorklet:ctx.audioWorklet,createWorkletNode:(name,options)=>new AudioWorkletNode(ctx,name,options)};
  for(const name of ["Gain","Panner","BiquadFilter","Convolver","WaveShaper","Analyser","ChannelSplitter","Buffer"])
    audio["create"+name]=ctx["create"+name].bind(ctx);
  audio.createBufferSource=()=>{
    const s=ctx.createBufferSource(),start=s.start.bind(s),stop=s.stop.bind(s);
    let receipt;
    s.start=(...args)=>{
      const id=names.get(s.buffer);
      if(id){
        receipt={id,tick,frame:frame(ctx),call:ctx.currentTime,
          effective:Math.round(rate*Math.max(ctx.currentTime,args[0]??0)),args,rate:s.playbackRate.value,loop:s.loop};
        starts.push(receipt);
      }
      start(...args);
    };
    s.stop=(...args)=>{if(receipt)receipt.stop=args;stop(...args);};
    return s;
  };
  const player=createPlayer({audio,loader,config,clock,guard:true});
  await player.limiterReady;await player.resume();
  const transcript=chat(moment,loader.lineSeconds);
  const world=emptyWorld(config,transcript.seed,"live");
  const original=transcript.said.filter(s=>s.what==="line");
  const origin=original[0].tick;
  for(const [i,s] of original.entries()){
    lines.push({what:"line",speaker:s.speaker,lineId:s.lineId,momentId:s.moment,startTick:s.tick,endTick:s.endTick,
      setOffTick:s.setOffTick+Number(mode==="other"&&i===2),cutTick:null});
  }
  const settle=async()=>{
    for(let j=0;j<8;j++)await Promise.resolve();
    while(pending.length)await Promise.all(pending.splice(0));
    for(let j=0;j<8;j++)await Promise.resolve();
  };
  // Existing files fetched, no decoded preload. Keep all future ids
  // wanted equally; only the first line's native decode can be gated.
  loader.want(ids);await settle();
  async function step(t){
    tick=t;
    if(tick===admit&&gate){gate();await settle();}
    world.tick=origin+t-zero;
    const talk=world.talk;
    talk.started=lines.filter(l=>l.startTick===world.tick);
    talk.speaking=lines.filter(l=>l.startTick<=world.tick&&l.endTick>world.tick);
    for(const l of talk.started){
      const source=l.speaker+".mouth";
      addSound(world,{id:l.lineId,kind:"line",key:lineKey(l.speaker),source,at:placeOf(source,world,config)});
    }
    world.tick++;
    if(t%hz===0)loader.want(lines.filter(l=>l.startTick>=world.tick).map(l=>l.lineId));
    player.sync(world);
    const stats=player.stats();
    if(stats.waitingForFile||stats.waitingForLine)waiting.push([t-zero,stats.waitingForFile,stats.waitingForLine]);
    const state=ids.map(id=>loader.fileState(id)).join("/");
    if(state!==changes.at(-1)?.state)changes.push({tick,state});
    await settle();
  }
  await step(0);
  let fail;
  const aborted=new Promise((_,reject)=>{fail=reject;});
  for(let t=1;t<seconds*hz;t++)ctx.suspend(t/hz).then(async()=>{await step(t);await ctx.resume();}).catch(fail);
  const out=await Promise.race([ctx.startRendering(),aborted]);
  for(let c=0;c<2;c++)stash.set("out"+c,out.getChannelData(c).slice());
  return {moment,mode,codec,hold,zero,transcript,decision,set,fetched,initial,origin,lines,events:world.sound.events,
    decodes,starts,changes,waiting,stats:player.stats(),frames:out.length,hz,rate};
};
