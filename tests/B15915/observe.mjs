import {config} from "../../src/core/config";
import {emptyWorld} from "../../src/core/world";
import {createLoader} from "../../src/sound/loader";
import {createPlayer,liveLevelOf} from "../../src/sound/player";
import {TUNING} from "../../src/sound/tuning";
import {takepeakVerdict} from "../../src/sound/testing/peaks.mjs";
import {truePeakDb,kWeighted} from "../../tools/lib/mixer.mjs";
import {clock,ids,insist,itinerary} from "./schedule.mjs";

const rate=48000, stride=rate/clock.tickHz;
let plan, warm, base;
export async function prepare() {
  plan=itinerary();
  warm=new OfflineAudioContext(2,128,rate).createPanner();
  warm.panningModel="HRTF";
  await new Promise(resolve=>setTimeout(resolve,950));
  return plan;
}
function graph(ctx) {
  const out=ctx.createChannelMerger(10), sources=[];
  out.connect(ctx.destination);
  function tap(node,n) {
    const stereo=ctx.createGain(), split=ctx.createChannelSplitter(2);
    stereo.channelCount=2;
    stereo.channelCountMode="explicit";
    node.connect(stereo); stereo.connect(split);
    split.connect(out,0,n); split.connect(out,1,n+1);
  }
  const destination=ctx.createGain();
  destination.channelCount=2;
  destination.channelCountMode="explicit";
  tap(destination,0);
  const audio={destination,state:"running",sampleRate:rate,listener:ctx.listener,
    get currentTime(){return ctx.currentTime;},audioWorklet:ctx.audioWorklet,
    createWorkletNode:(...args)=>new AudioWorkletNode(ctx,...args),
    createBufferSource(){
      const s=ctx.createBufferSource(), trace={s,starts:[]};
      sources.push(trace);
      const connect=s.connect.bind(s), start=s.start.bind(s);
      s.connect=(gain,...args)=>{trace.gain=gain; return connect(gain,...args);};
      s.start=(when,offset,...args)=>{
        trace.starts.push({when,offset,now:ctx.currentTime});
        start(when,offset,...args);
      };
      return s;
    },
    createPanner(){
      const p=ctx.createPanner();
      if(sources.length) sources.at(-1).p=p;
      return p;
    }
  };
  for(const key of ["createGain","createBuffer","createConvolver","createAnalyser",
      "createChannelSplitter","createWaveShaper","createBiquadFilter"]) audio[key]=ctx[key].bind(ctx);
  return {audio,sources,tap};
}
function ear(x) {
  let first=null,peak=0,top=0,sq=0,end=0;
  for(let i=0;i<x.length;i++){
    const a=Math.abs(x[i]);
    if(a>1e-8) first??=i;
    if(a>peak) {peak=a;top=i;}
    sq+=a*a;
    if(i>=x.length-128) end=Math.max(end,a);
  }
  return {first,peak,top,rms:Math.sqrt(sq/x.length),end};
}
const db=x=>20*Math.log10(x);
const measure=pair=>({tp:truePeakDb(pair),ears:pair.map(ear)});
function margin(pre,dry,wet,master,from,len) {
  const parts=[0,0];
  for(let i=0;i<2;i++) {
    const line=new Float32Array(len), rest=new Float32Array(len);
    for(let j=0;j<len;j++) {
      const k=j+from;
      line[j]=master*(dry[i][k]+wet[i][k]);
      rest[j]=pre[i][k]-line[j];
    }
    for(const [p,signal] of [line,rest].entries()) {
      for(const x of kWeighted(signal)) parts[p]+=x*x;
    }
  }
  return {from,len,parts,db:10*Math.log10(parts[0]/parts[1]),min:config.mix.voiceOverRestMinDb};
}

export async function render(choice,mode) {
  const ctx=new OfflineAudioContext(10,plan.ticks*stride,rate);
  const files=[], buffers=new Map(), faults=[];
  const real=createLoader({async fetchBytes(url) {
    if(choice==="second" && url.endsWith("opus/decode-test.ogg")) return null;
    const res=await fetch(url);
    if(!res.ok) return null;
    files.push(new URL(url,location.href).pathname.split("/audio/").pop());
    return res.arrayBuffer();
  },decode:bytes=>ctx.decodeAudioData(bytes)},{config});
  const codec=await real.start();
  insist(codec.state==="ready" && codec.set===choice,"codec selection "+choice);
  for(const id of ids) for(const [take,piece] of real.pieces(id).entries()) {
    await real.demand(id,take);
    const buffer=real.buffer(id,take);
    insist(buffer && real.fileState(id,take)==="loaded","decode "+id+take);
    buffers.set(buffer,{id,take,file:piece.file,frames:buffer.length});
  }
  let block=false;
  const loader={...real,
    buffer:(id,n)=>block && id==="tape.buttons"?null:real.buffer(id,n),
    fileState:(id,n)=>block && id==="tape.buttons"?"waiting":real.fileState(id,n)};
  const {audio,tap,sources}=graph(ctx);
  const player=createPlayer({audio,loader,config,clock});
  await player.limiterReady;
  await player.resume();
  insist(player.stats().limiter==="on","limiter");
  player.master.gain.cancelScheduledValues(0);
  player.master.gain.setValueAtTime(player.masterLevel,0);
  tap(player.master,2); tap(player.room.back,4); tap(player.buses.voice,6);
  const wet=ctx.createConvolver();
  wet.channelCount=1; wet.channelCountMode="explicit"; wet.channelInterpretation="speakers";
  wet.normalize=false; wet.buffer=player.room.node.buffer;
  player.room.feeds.voice.connect(wet); tap(wet,8);
  insist(player.room.back.gain.value===1,"room gain");
  const w=emptyWorld(config,1987,"live","night.later");
  const queue=plan.windows.flatMap(win=>win.events.map(e=>mode==="legacy" && e.kind==="sound"?
    {...e,take:0,gain:1}:e));
  const pending=plan.windows.find(win=>win.blocked)?.events[0].tick;
  let cursor=0;
  const guard=[],waiting=[];
  const boundaries=new Set(plan.windows.map(win=>win.start));
  function step(t) {
    block=t>=pending && t<pending+2;
    w.tick=t+1;
    while(queue[cursor]?.tick===t) w.sound.events.push(queue[cursor++]);
    player.sync(w);
    const s=player.stats();
    if(boundaries.has(t)) guard.push(s.guardHolds);
    if(t>=pending && t<=pending+2) waiting.push({t,block,waiting:s.waitingForFile,started:s.started});
  }
  step(0);
  for(let t=1;t<plan.ticks;t++) {
    void ctx.suspend(t/clock.tickHz).then(()=>{
      try { step(t); } catch(e) { if(!faults.length) faults.push(e.message); }
      finally { void ctx.resume(); }
    });
  }
  const out=await ctx.startRendering(), stats=player.stats();
  guard.push(stats.guardHolds);
  if(stats.started!==queue.length || stats.unknown || stats.late || stats.notLoaded ||
     stats.waitingForFile || !stats.guardWatched || stats.guardUnseenSeconds>0 || stats.limiter!=="on") faults.push("stats");
  const unmatched=queue.slice();
  const nodes=sources.map(({s,p,gain,starts})=>{
    const piece=buffers.get(s.buffer), pos=p && [p.positionX.value,p.positionY.value,p.positionZ.value];
    const idx=unmatched.findIndex(r=>r.id===piece?.id && r.take===piece?.take);
    if(idx<0){ faults.push("unexpected buffer");return {piece,starts}; }
    const [row]=unmatched.splice(idx,1);
    const target=row.gain*10**(liveLevelOf(row,real.pieces(row.id)[row.take],config.mix).gainDb/20);
    const expected=row.tick===pending?pending+2:row.tick;
    const frame=Math.round(starts[0]?.when*rate), level=gain?.gain.value;
    const error=frame-expected*stride;
    if(!p || p.panningModel!=="HRTF" || p.distanceModel!=="inverse" ||
       !pos.every((v,i)=>v===Math.fround(row.at[i])) || !(Math.abs(target-level)<1e-5) ||
       starts.length!==1 || starts[0]?.offset!==0 || s.playbackRate.value!==row.rate ||
       !(Math.abs(error)<128)) faults.push([row.tick,row.id,"node"]);
    return {...piece,tick:row.tick,starts,pos,level,target,frame,error,rate:s.playbackRate.value,
      panning:p?.panningModel,rolloff:p?.rolloffFactor};
  });
  if(unmatched.length) faults.push("missing starts");
  if(mode==="legacy") base=[out.getChannelData(0).slice(),out.getChannelData(1).slice()];
  const windows=plan.windows.map(({name,start,span,challenge},index)=>{
    const a=start*stride,b=a+span*stride;
    const pair=n=>[n,n+1].map(i=>out.getChannelData(i).subarray(a,b));
    const post=measure(pair(0)), pre=measure(pair(2)), room=measure(pair(4));
    const delta=pair(0).map((x,i)=>ear(x.map((v,j)=>v-base[i][a+j])));
    const verdict=takepeakVerdict({guard:true,truePeakDb:post.tp,topSampleDb:db(Math.max(...post.ears.map(e=>e.peak))),
      takeMaxDb:config.mix.truePeakMaxDb,pageTruePeakMaxDb:TUNING.pageTruePeakMaxDb,hairDb:TUNING.pageSampleHairDb});
    if(verdict.exit || [post,pre,room].some(t=>t.ears.some(e=>!(e.peak>1e-6) || e.end>1e-6)))
      faults.push([name,"peak/energy/tail"]);
    const line=nodes.find(n=>n.id==="C14.07" && n.frame>=a && n.frame<b);
    const voice=challenge && line?margin(pair(2),pair(6),pair(8),player.masterLevel,line.frame-a,line.frames):null;
    if(challenge && !(voice?.db>=voice?.min)) faults.push([name,"voice"]);
    return {name,post,pre,room,delta,voice,holds:guard[index+1]-guard[index],verdict};
  });
  return {choice,mode,files,stats,master:player.masterLevel,ir:wet.buffer.length,waiting,nodes,windows,faults};
}
