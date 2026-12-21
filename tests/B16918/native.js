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
  const w = emptyWorld(config,trace.seed,trace.mode), s=w.men[trace.man];
  w.ui.screen=trace.screen; w.game.started=true;
  // A direct public showdown snapshot, not a manufactured sound event.
  // Losing and winning differ only in who is recorded as the winner.
  if(trace.id==="F1.41"){
    w.game.view={stage:"pot",handNumber:1,showdown:{endedBy:"showdown",
      winners:[trace.won?"Donnie":"You"],shown:[{seat:"Donnie"},{seat:"You"}]}};
    w.game.waitingSince=trace.tick-1;
    w.game.pending={actor:"Sal",what:"push_pot"};
  }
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
      const before=face.shapes[trace.shape];
      const after=gestureMouth(w,w.tick,face,config,faces,j===1).shapes[trace.shape];
      motion[j].push(Math.round(255*after));
      delta[j].push(Math.round(255*(after-before)));
    }
    const original=JSON.stringify([w.sound.events,w.talk.speaking]);
    p.sync(w,gate);
    if (!age) p.sync(w,gate);
    ensure(JSON.stringify([w.sound.events,w.talk.speaking])===original,"player rewrote public log");
    keyed.push(p.sounding().includes("gesture:"+trace.man));
    await ctx.resume();
  }
  const b=await rendered;
  ensure(p.stats().limiter==="on","limiter");
  return {starts,stops,mode,keyed,motion,delta,events:w.sound.events,state:loader.fileState(trace.id),
    feed:b.getChannelData(2),effect:peak(b.getChannelData(3)),output:Math.max(peak(b.getChannelData(0)),peak(b.getChannelData(1)))};
}

// Clock fixtures only. No new game events are manufactured on the live path.
// A held direct witness snapshot exercises the common reader in isolation;
// F1.42 instead uses the raw impact clock. No claim these are natural nights.
function fixture({id,man},age) {
  const tick=1000, mouth=[.05,1,-.5], shape=id==="F1.38"?"mouthPucker":"jawOpen";
  const frames=Array.from({length:Math.max(35,(age??0)+3)},(_,i)=>{
    const replacing=age!==null && i>=age;
    const clock=id==="F1.41"?{}:id==="F1.42"?{startledAt:tick}:{witness:{id,since:tick,cut:null}};
    const talk=replacing?[{speaker:"Donnie",lineId:"A6.54",what:"line",startTick:tick+age-1,
      endTick:tick+age+80,cutTick:null,momentId:null}]:[];
    const cues=i===age?[["A6.54","line","play",0]]:[];
    const base=[0,1].map(()=>({man,layers:{mouth:"live"},shapes:{[shape]:0}}));
    return {...clock,talk,cues,base,mouth};
  });
  return {tick,id,man,shape,seed:1987,screen:"seated",mode:"live",frames};
}
window.measure = async ({proposal,item,codec})=>{
  ensure(!gestureAliases().size,"production approval present");
  const raw=await (await fetchFile("audio/manifest.json")).json();
  const {id}=proposal;
  ensure(!raw.items[id] && !raw.items["F1.41"],"public item");
  const cases=[null,12,3].map(age=>fixture(proposal,age));
  const ready=await prepare(raw,codec,proposal,item,cases,"ready");
  const pcm=ready.loader.buffer(id,0).getChannelData(0).slice();
  const yes=[];
  for(const t of cases) yes.push(await replay(t,ready));
  let winnerOk=true;
  if(id==="F1.41"){
    const winner=await replay({...cases[0],won:true},ready);
    winnerOk=winner.starts.length===0 && peak(winner.feed)===0 && !winner.motion.some(values=>values.some(Boolean));
  }
  const empty=await prepare(raw,codec,proposal,item,cases,"empty");
  const no=[];
  for(const t of cases) no.push(await replay(t,empty));
  const absent=await prepare(raw,codec,proposal,item,cases,"absent");
  const baseline=await replay(cases[1],absent);
  const gain=10**(gainDbOf("voice",item.pieces[0],config.mix).gainDb/20);
  const starts=x=>x.starts.filter(([key])=>key===id);
  const ordinary=x=>x.starts.filter(([key])=>key!==id);
  const rows=yes.map((x,j)=>{
    const control=no[j], age=[null,12,3][j], until=age===null?start+pcm.length:at(age);
    const tail=age===null?0:240, end=until+tail;
    const diff=x.feed.map((v,i)=>v-control.feed[i]);
    let error=0;
    for(let i=0;i<length;i++) {
      const expected=i<start||i>=end?0:pcm[i-start]*gain*(i<until?1:(end-i)/tail);
      error=Math.max(error,Math.abs(diff[i]-expected));
    }
    const stop=x.stops.find(([key])=>key===id);
    const privateStarts=starts(x);
    const ordinarySame=same(ordinary(x),ordinary(control)) && same(control.events,x.events);
    const first=x.motion.map(curve=>curve.findIndex(v=>v>0));
    const zeroAfter=age===null || x.motion.every(curve=>curve.slice(age).every(v=>v===0));
    const early=peak(diff,0,start), spill=peak(diff,end), speech=peak(control.feed,until);
    const ok=privateStarts.length===1 && privateStarts[0][1]===start && starts(control).length===0 &&
      !control.motion.some(curve=>curve.some(Boolean)) && ordinarySame && zeroAfter &&
      error<1e-5 && early===0 && spill===0 && x.output>0 && x.output<1 &&
      (age===null ? first.every(v=>v>0) && peak(control.feed)===0 :
        speech>0 && !x.keyed[age] && stop?.[1]===end && stop[2]===until && ordinary(x).length===1);
    return {age,first,ordinarySame,zeroAfter,early,spill,error,speech,output:x.output,ok,
      starts:privateStarts.length,empty:starts(control).length,stop:stop?.slice(1,3)};
  });
  const absentOk=starts(baseline).length===0 && same(baseline.starts,no[1].starts) &&
    baseline.feed.every((v,i)=>v===no[1].feed[i]);
  return {id,codec,frames:pcm.length,expected:Math.round(rate*item.pieces[0].seconds),
    adjustedDb:20*Math.log10(peak(pcm)*gain),winnerOk,absentOk,rows};
};
