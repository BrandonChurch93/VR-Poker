import { createPlayer, liveLevelOf } from "../../src/sound/player";
import { soundVisibility } from "../../src/sound/visibility";
import { createLoader } from "../../src/sound/loader";
import { TUNING } from "../../src/sound/tuning";
import { emptyWorld } from "../../src/core/world";
import { config, clockNumbers } from "../../src/core/config";
import { RATE, truePeakDb } from "../../tools/lib/mixer.mjs";
import { takepeakVerdict } from "../../src/sound/testing/peaks.mjs";

const clock = clockNumbers(config);
const frame = tick => Math.round(tick * RATE / clock.tickHz);
const begin=24, freeze=60, ticks=240, length=frame(ticks), wake=frame(freeze);
const floor=10**(-75/20), db=x=>x>0?20*Math.log10(x):null;
const fresh="C14.07";
const clear=wake+Math.round(.65*RATE);

async function shipped(fallback, old, hold) {
  let release;
  const gate = new Promise(resolve => { release=resolve; });
  await freeBytes();
  const decoder = new OfflineAudioContext(2, 128, RATE);
  const fail = new WeakSet(), requests = [];
  const loader = createLoader({
    async fetchBytes(url) {
      requests.push(url);
      if (hold && url.includes("/voice/"+old+".")) await gate;
      const r = await fetch(url);
      if (!r.ok) return null;
      const bytes = await r.arrayBuffer();
      if (fallback && url.endsWith("opus/decode-test.ogg")) fail.add(bytes);
      return bytes;
    },
    async decode(bytes) {
      if (fail.has(bytes)) throw Error("deliberate rejection of first format probe only");
      return decoder.decodeAudioData(bytes);
    },
  });
  const route = await loader.start();
  if (route.state !== "ready") throw Error(JSON.stringify(route));
  await loader.demand(fresh);
  const pending=loader.demand(old);
  if (!hold) await pending;
  return {loader,route,requests, async release() { release(); await pending; }};
}

function graph(ctx, loader, spec, calls) {
  // Channels 0/1: guarded output. Channel 2: parallel voice feed only.
  const merge = ctx.createChannelMerger(3);
  ctx.destination.channelInterpretation = "discrete";
  merge.connect(ctx.destination);
  function pair(node, start) {
    const split = ctx.createChannelSplitter(2);
    node.connect(split);
    split.connect(merge, 0, start);
    split.connect(merge, 1, start + 1);
  }
  const destination = ctx.createGain();
  destination.channelCountMode = "explicit";
  destination.channelCount = 2;
  pair(destination, 0);
  // Offline ticks have native scheduled suspensions. Only the designated
  // suspension is exposed as an owned pause; permission is injected here.
  let state = "running", refused = false;
  const audio = {
    get currentTime() { return ctx.currentTime; },
    get state() { return state; },
    sampleRate: ctx.sampleRate, listener: ctx.listener, destination, audioWorklet: ctx.audioWorklet,
    createWorkletNode: (name, options) => new AudioWorkletNode(ctx, name, options),
    async suspend() {
      if (ctx.state !== "suspended" || ctx.currentTime * RATE !== wake) throw Error("not at native freeze");
      state = "suspended";
      calls.push("hide:suspended");
    },
    async resume() {
      if (!refused) {
        refused = true;
        calls.push("show:rejected");
        throw new DOMException("injected visibility denial", "NotAllowedError");
      }
      calls.push("retry:accepted");
      state = "running";
      // The driver resumes rendering either before or after first sync, per arm.
    },
  };
  for (const key of ["createGain", "createPanner", "createBufferSource", "createBuffer", "createWaveShaper",
    "createConvolver", "createChannelSplitter", "createAnalyser", "createBiquadFilter"]) audio[key] = ctx[key].bind(ctx);
  const owner = soundVisibility(() => audio);
  const player = createPlayer({ audio, loader, clock, config, ownsPause: owner.ownsPause });
  player.room.feeds.voice.connect(merge, 0, 2);
  return { owner, player };
}

function meter(x, start = 0, end = x.length) {
  let peak = 0, sum = 0, peakFrame = -1, first = -1, last = -1;
  for (let i = start; i < end; i++) {
    const v = Math.abs(x[i]);
    if (!Number.isFinite(v)) throw Error("nonfinite PCM");
    sum += v * v;
    if (v > peak) { peak = v; peakFrame = i; }
    if (v > floor) { if (first < 0) first = i; last = i; }
  }
  return { first, last, peakFrame, peak, peakDb: db(peak), rmsDb: db(Math.sqrt(sum / (end - start))) };
}

// Paired differences retain signed samples. Correlations are normalized dot
// products, with no best-lag search, pitch correction or level matching.
const minus = (x, y) => x.map((v, i) => v - y[i]);
function compare(x, y, start, end) {
  let xy = 0, xx = 0, yy = 0, residual = 0;
  for (let i = start; i < end; i++) {
    xy += x[i] * y[i]; xx += x[i] ** 2; yy += y[i] ** 2;
    residual = Math.max(residual, Math.abs(x[i] - y[i]));
  }
  return { start, end, correlation: xx && yy ? xy / Math.sqrt(xx * yy) : null,
    gainDb: yy ? db(Math.sqrt(xx / yy)) : null, residual };
}

function donor(loader, row, at, offset) {
  const id=row.id, end=length;
  const buffer = loader.buffer(id, 0);
  const gainDb = liveLevelOf(row, loader.pieces(id)[0], config.mix).gainDb;
  const expected = new Float32Array(length);
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const src = buffer.getChannelData(ch);
    for (let i = at; i < end && i - at + offset < src.length; i++)
      expected[i] += src[i - at + offset] * row.gain * 10 ** (gainDb / 20) / buffer.numberOfChannels;
  }
  return expected;
}

// Observe only the current sync stack in the isolated module realm. Preserve native
// Map results and source scheduling. Nothing stays installed between calls.
function sync(player,world,ctx,r) {
  const proto=AudioBufferSourceNode.prototype;
  const set=Map.prototype.set, start=proto.start, stop=proto.stop;
  const startDescriptor=Object.getOwnPropertyDescriptor(proto,"start");
  const stopDescriptor=Object.getOwnPropertyDescriptor(proto,"stop");
  const starts=new WeakMap();
  try {
    proto.start=function(...args){
      const result=Reflect.apply(start,this,args);
      starts.set(this,args);
      return result;
    };
    proto.stop=function(...args){
      const result=Reflect.apply(stop,this,args);
      const voice=r.observed.get(this);
      if(voice) voice.stop={calledAt:Math.round(ctx.currentTime*RATE),end:Math.round(args[0]*RATE)};
      return result;
    };
    Map.prototype.set=function(key,v){
      const result=Reflect.apply(set,this,[key,v]);
      if(typeof key==="string" && key.startsWith("line:") && v?.row?.kind==="line" &&
          typeof v.behindTicks==="number" && starts.has(v.source)) {
        const [when,offset]=starts.get(v.source);
        r.voices.push({key,id:v.row.id,tick:world.tick,frame:Math.round(ctx.currentTime*RATE),
          behindTicks:v.behindTicks,startedAt:v.startedAt,into:v.into,when,offset});
        r.observed.set(v.source,r.voices.at(-1));
      }
      return result;
    };
    player.sync(world);
  } finally {
    Map.prototype.set=set;
    if(startDescriptor) Object.defineProperty(proto,"start",startDescriptor); else Reflect.deleteProperty(proto,"start");
    if(stopDescriptor) Object.defineProperty(proto,"stop",stopDescriptor); else Reflect.deleteProperty(proto,"stop");
  }
}

async function render(input,media,spec) {
  const [old,cut,reply]=input.rows.map(x=>x.row);
  const free=await freeBytes(), ctx=new OfflineAudioContext(3,length,RATE);
  const world=emptyWorld(config,input.seed);
  const origin=old.tick+1-begin;
  const resumeAt=spec.prompt?cut.tick+1:input.tick;
  const gap=resumeAt-(origin+freeze);
  const r={name:spec.name,free,origin,resumeAt,gap,calls:[],voices:[],indices:[]};
  Object.defineProperty(r,"observed",{value:new WeakMap()});
  const {loader}=media;
  const {player,owner}=graph(ctx,loader,spec,r.calls);
  const vis=owner.visibility;
  await player.limiterReady;
  const opened=player.resume();
  owner.start(opened,player.resume);
  await opened;
  const snap=()=>({world:world.tick,frame:Math.round(ctx.currentTime*RATE),state:ctx.state,
    owned:owner.ownsPause(),refused:owner.ownsPause.refusedWake(),gesture:vis.needsGesture(),
    keys:player.sounding(),waiting:player.stats().waitingForFile,starts:player.stats().started});
  function step(t,draw=true) {
    world.tick=t;
    for(const x of input.rows) {
      if(x.row.tick!==t-1 || (spec.natural && x.row!==old) || (spec.solo && x.row!==reply)) continue;
      world.sound.events.push(x.row);
      r.indices.push(x.i);
    }
    if(draw) sync(player,world,ctx,r);
  }
  step(origin);
  const jobs=[];
  let error;
  for(let t=1;t<ticks;t++) jobs.push(ctx.suspend(t/clock.tickHz).then(async()=>{
    try {
      if(!error) {
        if(spec.held && t===begin+12) {
          r.wait=snap();
          await media.release();
          if(!loader.buffer(old.id,0)) throw Error("held file not decoded");
        }
        step(origin+t+(t>freeze?gap:0),!spec.delay || t<=freeze || t>=freeze+6);
        if(t===freeze) {
          r.before=snap();
          r.hide=await vis(true);
          r.show=await vis(false);
          r.refusal=snap();
          for(let n=origin+freeze+1;n<=resumeAt;n++)step(n);
          r.waiting=snap();
          r.accepted=await vis.retryStart();
          r.recovered=snap();
          if(!spec.delay){sync(player,world,ctx,r);r.draw=snap();}
        }
        if(spec.delay && t===freeze+6)r.draw=snap();
      }
    } catch(e) { error=e; }
    await ctx.resume();
  }));
  const buffer=await ctx.startRendering();
  await Promise.all(jobs);
  if(error) throw error;
  const pcm=[0,1,2].map(i=>buffer.getChannelData(i));
  const {started,late,notLoaded,unknown,skipped,limiter,limiterWhy}=player.stats();
  r.stats={started,late,notLoaded,unknown,skipped,limiter,limiterWhy,final:player.sounding()};
  r.peaks=pcm.map(x=>meter(x));
  r.truePeakDb=truePeakDb(pcm.slice(0,2));
  r.guard=takepeakVerdict({guard:true,truePeakDb:r.truePeakDb,topSampleDb:Math.max(...r.peaks.slice(0,2).map(m=>m.peakDb)),
    takeMaxDb:config.mix.truePeakMaxDb,pageTruePeakMaxDb:TUNING.pageTruePeakMaxDb,hairDb:TUNING.pageSampleHairDb});
  return {r,pcm};
}

function overlap(old,answer,start,end) {
  let frames=0, first=null, last=null;
  for(let i=start;i<end;i++) if(Math.abs(old[i])>.001 && Math.abs(answer[i])>.001) {
    first??=i; last=i; frames++;
  }
  return {threshold:.001,frames,first,last};
}

async function pair(input,fallback) {
  const [old,cut,reply]=input.rows.map(x=>x.row);
  const media=await shipped(fallback,old.id,false), {loader,route,requests}=media;
  const faults=[],data={},results={},assets={};
  const check=(ok,msg)=>{ if(!ok) faults.push(msg); };
  const exact=c=>c.correlation>.999 && c.gainDb!==null && Math.abs(c.gainDb)<.1;
  const mapped=(m,ids)=>{
    check(m.route.set===(fallback?"second":"first") && m.route.probes.at(-1).result==="decoded" &&
      (!fallback || m.route.probes[0].result==="not decoded"),"probe path");
    for(const id of ids){
      const b=m.loader.buffer(id,0);
      const file=m.loader.pieces(id)[0].file;
      const url="audio/"+(fallback?"mp3/":"opus/")+file+(fallback?".mp3":".ogg");
      check(b && b.sampleRate===RATE && m.requests.includes(url),"asset "+id);
      assets[id]={file,url,frames:b.length,channels:b.numberOfChannels,rate:b.sampleRate};
    }
  };
  mapped(media,[old.id,fresh]);
  const specs=[{name:"natural",natural:true}];
  for(const name of ["prompt","expired","delayed"]){
    const flags={prompt:name==="prompt",delay:name==="delayed"};
    specs.push({name,...flags},{name:name+"Solo",solo:true,...flags});
  }
  if(cut.atWord)specs.push({name:"held",held:true});
  for(const spec of specs) {
    const m=spec.held?await shipped(fallback,old.id,true):media;
    const {r,pcm}=data[spec.name]=await render(input,m,spec);
    const test=(ok,msg)=>check(ok,spec.name+" "+msg);
    if(spec.held){
      mapped(m,[old.id,fresh]); r.heldRequests=m.requests;r.heldRoute=m.route;
      test(r.wait.waiting===1 && r.wait.starts===0,"real file wait");
    }
    test(r.calls.join(",")==="hide:suspended,show:rejected,retry:accepted" && r.hide && !r.show &&
      r.refusal.owned && r.refusal.refused && r.waiting.refused && r.waiting.gesture && r.accepted &&
      !r.recovered.owned && !r.recovered.gesture && !r.recovered.refused,"ownership");
    test([r.before,r.refusal,r.waiting,r.recovered].every(s=>s.frame===wake && s.state==="suspended") &&
      r.waiting.world===r.resumeAt && r.before.starts===r.waiting.starts,"pause clock");
    test(Math.abs(r.draw.frame-wake-(spec.delay?4800:0))<128 && r.draw.world===r.resumeAt+(spec.delay?6:0),"draw");
    test(r.stats.started===(spec.solo||spec.natural?1:2) && r.voices.length===r.stats.started &&
      !r.stats.late && !r.stats.notLoaded && !r.stats.unknown && !r.stats.skipped.length && !r.stats.final.length,"starts");
    test(r.stats.limiter==="on" && !r.guard.exit,"guard");
    test(r.voices.every(v=>v.startedAt===v.when && v.into===v.offset && Math.round(v.when*RATE)===v.frame),"native start");
    if(!spec.solo) {
      const v=r.voices.find(v=>v.id===old.id), hold=spec.held?12:0;
      test(v && v.behindTicks===hold && v.frame===frame(begin+hold) && v.tick===old.tick+1+hold &&
        v.offset===0 && r.before.keys.includes(old.key),"old start / behindTicks");
      r.pre=compare(pcm[2],donor(loader,old,frame(begin+hold),0),frame(begin+hold)+4800,wake);
      test(exact(r.pre) && meter(pcm[2],0,wake).peak>.001,"old donor");
    }
    if(!spec.natural) {
      const v=r.voices.find(v=>v.id===fresh);
      const age=r.draw.world-reply.tick-1;
      test(v && v.behindTicks===0 && v.frame===r.draw.frame && Math.abs(v.offset-age/60)<1e-7,"answer start");
    } else test(meter(pcm[2],wake).peak<floor,"natural feed");
  }
  for(const spec of specs.filter(s=>!s.natural && !s.solo)) {
    const {name,held,prompt}=spec;
    const a=data[name], solo=data[(held?"expired":name)+"Solo"];
    const draw=a.r.draw.frame, age=a.r.draw.world-reply.tick-1;
    const tail=held?frame(21):0, fall=draw+tail, end=fall+frame(cut.fadeTicks);
    const expected=donor(loader,old,frame(begin+(held?12:0)),0);
    const faded=expected.map((v,i)=>v*Math.max(0,Math.min(1,(end-i)/3200)));
    const vc=donor(loader,reply,draw,frame(age));
    const delta=minus(a.pcm[2],solo.pcm[2]);
    const e=results[name]={draw,age,fall,end,actualFirstSample:delta[wake],frozenDonor:expected[wake],
      old:meter(delta,wake),preDraw:draw>wake?compare(delta,expected,wake,draw):null,
      word:held?compare(delta,expected,draw,fall):null,
      fade:compare(delta,faded,fall,end),after:meter(delta,end),firstQuantum:meter(delta,wake,wake+128),
      answerDuringFall:meter(solo.pcm[2],fall,end), simultaneous:overlap(delta,solo.pcm[2],wake,end),
      answerAfter:meter(solo.pcm[2],end),answerDonor:compare(solo.pcm[2],vc,draw+4800,length),
      pairDonor:compare(a.pcm[2],vc,Math.max(end,draw+4800),length),ears:[]};
    check(exact(e.answerDonor)&&exact(e.pairDonor)&&e.answerAfter.peak>.001 && e.after.peak<floor,name+" Vince or tail");
    e.nativeStop=a.r.voices.find(v=>v.id===old.id)?.stop;
    if(held || prompt)check(exact(e.fade) && e.old.peak>.001 && (!held||exact(e.word)) &&
      e.nativeStop?.end===end,name+" required completion");
    else check(e.old.peak<floor,name+" expired direct");
    for(const ch of [0,1]) {
      const iso=minus(a.pcm[ch],data.natural.pcm[ch]);
      const diff=minus(iso,solo.pcm[ch]);
      const ear={early:meter(diff,wake,clear),late:meter(diff,clear),answer:meter(solo.pcm[ch],draw),
        comparison:compare(iso,solo.pcm[ch],clear,length),postWord:meter(diff,clear+tail),
        postWordComparison:compare(iso,solo.pcm[ch],clear+tail,length)};
      e.ears.push(ear);
      check(ear.answer.peak>.001,name+" missing stereo reply "+ch);
      if(held || prompt)check(ear.early.peak>.001,name+" missing required stereo "+ch);
      else check(ear.early.peak<floor,name+" expired stereo "+ch);
      if(!held) check(ear.late.peak<floor && ear.comparison.correlation>.99 &&
        ear.comparison.gainDb!==null && Math.abs(ear.comparison.gainDb)<.1,name+" late stereo "+ch);
      else check(ear.postWord.peak<floor && ear.postWordComparison.correlation>.99 &&
        ear.postWordComparison.gainDb!==null && Math.abs(ear.postWordComparison.gainDb)<.1,name+" post-word stereo "+ch);
    }
  }
  return {id:old.id,set:route.set,route,requests,assets,rows:input.rows,arms:Object.values(data).map(a=>a.r),
    results,faults,hz:clock.tickHz,rate:RATE,wake,length,floor,clear};
}

export async function run(routes) {
  const sets=[];
  for(const fallback of [false,true]) for(const input of routes) sets.push(await pair(input,fallback));
  return sets;
}
