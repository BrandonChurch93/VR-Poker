import { config, clockNumbers } from "../../src/core/config";
import { emptyWorld, addSound } from "../../src/core/world";
import { createPlayer } from "../../src/sound/player";
import { createLoader } from "../../src/sound/loader";
import { liveGestures } from "../../src/sound/wordless";
import { gainDbOf } from "../../src/sound/levels";
import { gestureAliases } from "../../src/sound/gesture-approval";
import { readPerformance } from "../../src/faces/performance";
import { giveActFile } from "../../src/faces/acts";
import { gesturePairReady, gestureMouth, installGesturePairs, testGrant } from "../../src/faces/gesture-pulse";

const rate = 48000, start = 12288, length = rate * 4;
const at = age => Math.floor((start + age * 800) / 128) * 128;
const ensure = (ok,msg) => { if (!ok) throw Error(msg); };
const fetchFile = async url => { const r = await fetch(url); ensure(r.ok,url); return r; };
const peak = (data,from=0,to=data.length) => {
  let high=0;
  for(let i=from;i<to;i++) high=Math.max(high,Math.abs(data[i]));
  return high;
};
const same = (a,b) => JSON.stringify(a)===JSON.stringify(b);
const playable = ([,kind,action]) => action==="play" && ["line","sound"].includes(kind);
async function prepare(raw, codec, proposal, item, cases, mode) {
  const {id,cut} = proposal, alias = id+"."+cut;
  const set = Object.values(raw.sets).find(s=>s.dir===codec);
  const ids = [...new Set(cases.flatMap(t=>t.frames.flatMap(f=>f.cues.filter(playable).map(c=>c[0]))))];
  const items = Object.fromEntries(ids.map(key=>[key,raw.items[key]]));
  if(mode!=="absent") items[id]=item;
  const list = {version:raw.version,sets:{first:set},items};
  const ctx = new OfflineAudioContext(1,1,rate);
  const grant = mode==="empty" ? undefined : [proposal];
  const loader = createLoader({
    fetchBytes: async url => url==="audio/manifest.json" ? new TextEncoder().encode(JSON.stringify(list)).buffer :
      (await fetchFile(url)).arrayBuffer(), decode: bytes=>ctx.decodeAudioData(bytes),
  },{gestureCuts:grant,decodedLineBytesPerSecond:rate*4});
  ensure((await loader.start()).state==="ready","decode probe");
  loader.begin();
  await loader.idle();
  for (const key of ids) if (items[key].kind==="line") await loader.demand(key,0);
  await loader.idle();
  loader.readBlockedPrefix(true);
  await loader.idle();
  const faces = new Map();
  for (const key of mode==="absent" ? [id] : [id,alias])
    faces.set(key,readPerformance(await (await fetchFile("faces/"+key+".json")).json()));
  giveActFile(faces.get(id));
  installGesturePairs();
  testGrant(grant);
  installGesturePairs(faces);
  ensure(gesturePairReady(id)===(mode==="ready"),"visual gate "+mode);
  if (mode==="ready") ensure(loader.isLineLoaded(id),"idle load "+id+" "+loader.fileState(id));
  if (mode==="absent") ensure(loader.fileState(id)==="absent","absent");
  const buffers = new Map();
  for (const key of Object.keys(items)) {
    const b = loader.buffer(key,0);
    if (b) buffers.set(b,key);
  }
  return {loader,faces,grant,buffers,mode};
}

// Observe native source start/stop calls, not a replacement clock or audio
// implementation. The proxy only makes offline suspensions look like draws.
async function replay(trace,{loader,faces,grant,buffers,mode}) {
  const ctx = new OfflineAudioContext(4,length,rate);
  const output = ctx.createGain(), split=ctx.createChannelSplitter(2), merge=ctx.createChannelMerger(4);
  output.channelCount=2;
  output.channelCountMode="explicit";
  output.connect(split);
  split.connect(merge,0,0); split.connect(merge,1,1);
  merge.connect(ctx.destination);
  const starts=[], stops=[];
  const audio = new Proxy(ctx,{ get(target,k) {
    if(k==="state") return "running";
    if(k==="destination") return output;
    if(k==="createWorkletNode") return (name,opts)=>new AudioWorkletNode(target,name,opts);
    if(k==="createBufferSource") return () => {
      const node = target.createBufferSource();
      for (const [name,log] of [["start",starts],["stop",stops]]) {
        const original = node[name].bind(node);
        node[name] = (...args) => {
          log.push([buffers.get(node.buffer) ?? "unknown", Math.round(args[0]*rate),Math.round(target.currentTime*rate),args[1]??0]);
          return original(...args);
        };
      }
      return node;
    };
    const x = Reflect.get(target,k,target);
    return typeof x==="function" ? x.bind(target) : x;
  }});
  const w = emptyWorld(config,trace.seed,trace.mode), s=w.men.Sal;
  w.ui.screen=trace.screen; w.game.started=true;
  const gate = liveGestures(loader.manifest(),config,key=>gesturePairReady(key)&&loader.isLineLoaded(key),grant);
  const p = createPlayer({audio,config,clock:clockNumbers(config),canResumeBed:()=>true,loader});
  await p.limiterReady;
  await p.resume();
  p.room.feeds.voice.connect(merge,0,2);
  p.room.feeds.effects.connect(merge,0,3);
  w.tick=trace.tick-1;
  p.sync(w,gate);
  const waits=trace.frames.map((_,i)=>ctx.suspend((at(i)+.1)/rate));
  const rendered=ctx.startRendering();
  const motion=[[],[]], delta=[[],[]], keyed=[];
  for (const [age,f] of trace.frames.entries()) {
    await waits[age];
    ensure(Math.round(ctx.currentTime*rate)===at(age),"draw quantum");
    const {base,mouth,talk,cues,...state}=f;
    Object.assign(s,{witness:null,witnessRelease:null},state);
    s.headDrawn={mouth,p:mouth,q:[0,0,0,1],radiusM:.1,halfM:[.1,.1,.1]};
    w.talk.speaking=talk;
    w.tick=trace.tick+age-1;
    for (const [id,kind,action,offsetTicks] of cues.filter(playable)) {
      if (kind==="line") {
        const {speaker}=talk.find(l=>l.lineId===id);
        addSound(w,{id,kind,action,offsetTicks,key:"line:"+speaker,source:speaker+".mouth",
          at:speaker==="Sal"?mouth:[.55,1,-.4]});
      } else addSound(w,{id,kind,action,offsetTicks,at:[.1,.85,-.3]});
    }
    w.tick++;
    for (const [j,face] of base.entries()) {
      const before=face.shapes.jawOpen;
      const after=gestureMouth(w,w.tick,face,config,faces,j===1).shapes.jawOpen;
      motion[j].push(Math.round(255*after));
      delta[j].push(Math.round(255*(after-before)));
    }
    const original=JSON.stringify([w.sound.events,w.talk.speaking]);
    p.sync(w,gate);
    if (!age) p.sync(w,gate);
    ensure(JSON.stringify([w.sound.events,w.talk.speaking])===original,"player rewrote public log");
    keyed.push(p.sounding().includes("gesture:Sal"));
    await ctx.resume();
  }
  const b=await rendered;
  ensure(p.stats().limiter==="on","limiter");
  return {starts,stops,mode,keyed,motion,delta,events:w.sound.events,state:loader.fileState(trace.id),
    feed:b.getChannelData(2),effect:peak(b.getChannelData(3)),output:Math.max(peak(b.getChannelData(0)),peak(b.getChannelData(1)))};
}
window.measure = async ({proposal,item,codec,cases}) => {
  ensure(!gestureAliases().size,"production approval present");
  const raw=await (await fetchFile("audio/manifest.json")).json();
  const {id,cut}=proposal, rows=cases.map(()=>[]);
  ensure(!raw.items[id],"public item");
  let pcm,baked;
  for (const mode of ["ready","empty","absent"]) {
    const env=await prepare(raw,codec,proposal,item,cases,mode);
    if (mode==="ready") {
      pcm=env.loader.buffer(id,0).getChannelData(0).slice();
      const alias=env.faces.get(id+"."+cut);
      const jaw=alias.curves.jawOpen;
      baked=typeof jaw==="number"?Array(alias.frames).fill(jaw):[...jaw];
    }
    for(const [i,t] of cases.entries()) rows[i].push(await replay(t,env));
  }
  const gainDb=gainDbOf("voice",item.pieces[0],config.mix).gainDb, gain=10**(gainDb/20);
  return cases.map(({seed,tick,frames},i)=>{
    const all=rows[i], [yes,no,absent]=all;
    const reply=frames.findIndex(f=>f.talk.length);
    const stop=yes.stops.find(([key])=>key===id);
    const end=stop?.[1]??(start+pcm.length), fall=stop?.[2]??end;
    const diff=yes.feed.map((x,i)=>x-no.feed[i]);
    let error=0, controlsEqual=true;
    for(let k=0;k<length;k++) {
      const expected=k<start || k>=end ? 0 : (pcm[k-start]??0)*gain*(k<fall ? 1 : (end-k)/(end-fall));
      error=Math.max(error,Math.abs(diff[k]-expected));
      if(no.feed[k]!==absent.feed[k]) controlsEqual=false;
    }
    const ordinary = r=>r.starts.filter(([key])=>key!==id);
    const actualReply=frames[reply]?.talk[0]?.lineId;
    return {id,codec,seed,tick,reply,actualReply,states:all.map(r=>r.state),
      privateStarts:all.map(r=>r.starts.filter(([key])=>key===id).length),starts:yes.starts,stop,
      ordinaryIdentical:all.every(r=>same(ordinary(r),ordinary(no))),
      eventsIdentical:all.every(r=>same(r.events,no.events)),controlsEqual,
      replyStarted:reply>=0 && yes.starts.some(([key,f])=>key===actualReply&&f===at(reply)),
      keyRetired:reply>=0 && yes.keyed[reply-1] && !yes.keyed.slice(reply).some(Boolean),
      release:end-fall,stopAge:(fall-start)/800,level:peak(diff),error,after:peak(diff,end),
      gainDb,adjustedSampleDb:20*Math.log10(peak(pcm)*gain),speech:peak(no.feed),effect:yes.effect,output:yes.output,
      noGestureDelta:Math.max(...no.delta.flat(),...absent.delta.flat()),
      maxAdded:yes.delta.map(v=>Math.max(...v)),firstAdded:yes.delta.map(v=>v.findIndex(x=>x>0)),
      baked:baked.slice(8,14),smooth:yes.motion[0].slice(8,14),stepped:yes.motion[1].slice(8,14),
      base:no.motion[0].slice(8,14)};
  });
};
