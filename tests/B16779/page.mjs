// B16763's hand-5 bench -> native Chromium graph. Only the decoder gate changes.
import {clockNumbers,config} from "../../src/core/config";
import {addSound,emptyWorld} from "../../src/core/world";
import {soundingSpanOf} from "../../src/sound/book";
import {createLoader,MANIFEST_URL} from "../../src/sound/loader";
import {createPlayer} from "../../src/sound/player";
import {placeOf,setPlaces} from "../../src/sound/places";
import {soundPlaces} from "../../src/scenes/sal/puppet/rest";
import {lineKey} from "../../src/sound/system";
import {pageWants} from "../../src/sound/wants";
import {createBench} from "../../src/talk/bench";

const rate=48000,clock=clockNumbers(config),hz=clock.tickHz;
const ids=["D1.164","D1.165","D1.166"];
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
globalThis.sirenReady=async()=>{
  globalThis.tablePin=[warm,pin];
  setPlaces(soundPlaces(config));
  await new Promise(done=>setTimeout(done,4000));
};
globalThis.arm=async ({late,codec})=>{
  const ctx=new OfflineAudioContext(2,18*rate,rate);
  const starts=[],decodes=[],lines=[],waiting=[],changes=[],fetched=[];
  const names=new WeakMap(),chunks=new Map(),pending=[];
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
      if(id)chunks.set(bytes.byteLength,id);
      return bytes;
    },
    async decode(data){
      const id=chunks.get(data.byteLength);
      if(!id)return ctx.decodeAudioData(data); // format probe
      const row={id,asked:tick};
      decodes.push(row);
      // Delay entry to the actual native decoder, not the script, graph or source.
      if(late&&id===ids[1]&&tick<736)await new Promise(done=>{gate=done;});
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
  const world=emptyWorld(config,16763,"live");
  const b=createBench({seed:world.seed,soundingSpan:soundingSpanOf,lineSeconds:loader.lineSeconds});
  b.tell("hand.start",{hand:5});b.run(1);b.tell("ante.paid");b.settle();
  let cursor=b.said.length;
  b.tell("siren.pass");b.run(1/hz);
  const origin=b.tick(),cue=b.talk.sirens().at(-1);
  const settle=async()=>{
    for(let j=0;j<8;j++)await Promise.resolve();
    while(pending.length)await Promise.all(pending.splice(0));
    for(let j=0;j<8;j++)await Promise.resolve();
  };
  async function step(t){
    tick=t;
    if(tick===736&&gate){gate();await settle();}
    if(tick)b.run(1/hz);
    world.tick=b.tick();
    const talk=world.talk;
    for(const s of b.said.slice(cursor)){
      if(s.moment!=="D1.m15")continue;
      const line={what:"line",speaker:s.speaker,lineId:s.lineId,momentId:s.moment,
        startTick:s.tick,endTick:s.endTick,setOffTick:s.setOffTick,cutTick:null};
      lines.push(line);talk.coming.push(line);
    }
    cursor=b.said.length;
    talk.started=talk.coming.filter(l=>l.startTick<=world.tick);
    talk.coming=talk.coming.filter(l=>l.startTick>world.tick);
    talk.speaking=[...talk.speaking.filter(l=>l.endTick>world.tick),...talk.started];
    for(const l of talk.started){
      const source=l.speaker+".mouth";
      addSound(world,{id:l.lineId,kind:"line",key:lineKey(l.speaker),source,at:placeOf(source,world,config)});
    }
    world.tick++;
    loader.want(pageWants(world,{config,clock,fileState:loader.fileState,linesSetOff:()=>b.talk.linesSetOff()}));
    player.sync(world);
    const stats=player.stats();
    if(stats.waitingForFile)waiting.push(tick);
    const state=ids.map(id=>loader.fileState(id)).join("/");
    if(state!==changes.at(-1)?.state)changes.push({tick,state});
    await settle();
  }
  await step(0);
  let fail;
  const aborted=new Promise((_,reject)=>{fail=reject;});
  for(let t=1;t<18*hz;t++)ctx.suspend(t/hz).then(async()=>{await step(t);await ctx.resume();}).catch(fail);
  const out=await Promise.race([ctx.startRendering(),aborted]);
  for(let c=0;c<2;c++)stash.set("out"+c,out.getChannelData(c).slice(400*tickFrames,1000*tickFrames));
  return {late,codec,decision,set,fetched,initial,origin,cue,lines,events:world.sound.events,decodes,starts,changes,waiting,stats:player.stats(),
    firstTick:400,frames:600*tickFrames,hz,rate};
};
