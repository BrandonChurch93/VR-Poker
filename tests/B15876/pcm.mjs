import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { shopSystem } from "../../src/shop/system";
import { createLoader } from "../../src/sound/loader";
import { createPlayer, liveLevelOf } from "../../src/sound/player";

const rate = 48000, length = 4 * rate;
const ids = ["camera.shot","camera.print","camera.charge","clip.on","clip.off"];
const insist = (ok, note) => { if (!ok) throw Error(note); };
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const clock = clockNumbers(config);

// Expected points come from the grip schedule, never from sound events.
function capture(kind, side) {
  const camera = kind === "camera";
  const w = emptyWorld(config,1987,"live","night.later");
  const sys = shopSystem({config}), ctx = {config,clock,random:createRandom(w.seed)};
  sys.init(w,ctx);
  const shop = sys.engine();
  for (let i=0;i<2;i++) {
    shop.buyDirect(kind);
    shop.advanceTicks(10*clock.tickHz);
  }
  w.tick = shop.tick;
  shop.syncWorld(w);
  insist(same(w.shop.bought.map(b => b.item), [kind,kind]), "deliveries");
  const grips = [side === "right" ? "left" : "right",side].map((hand,i) => {
    const id = w.shop.bought[i].uid;
    const point = [hand==="left" ? -.37 : .37,1,.47];
    const t = makeThing(w.things,kind,[...point],{id,owner:"You",where:"hand",data:{bought:id,item:kind}});
    t.heldBy = hand;
    Object.assign(w.hands[hand],{holds:id,tracked:true,gripBlend:1});
    w.hands.more[hand].thing = {p:t.p,q:t.q};
    w.hands.more[hand].real.p = [...point];
    return {hand,id,point};
  });
  insist(w.things.list.find(t=>t.kind===kind).id === grips[0].id,"spare first");
  const step = pressed => {
    const input = stillInputs(w.tick,config);
    for (const {hand} of grips) {
      input.hands[hand].tracked = true;
      input.hands[hand].pinch = Number(pressed && hand === side);
    }
    sys.step(w,input,w.tick,ctx);
    w.tick++;
  };
  step(false); step(true);
  if (!camera) { step(false); step(true); }
  const rows = w.sound.events.filter(e=>ids.includes(e.id));
  insist(same(rows.map(e=>e.id),camera ? ids.slice(0,3) : ids.slice(3)),JSON.stringify(rows));
  return rows.map(e => {
    insist(e.source===kind && !e.loop && !e.key && e.action==="play" && e.at &&
      e.offsetTicks===0 && e.rate===1 && e.gain>0 && !e.fadeTicks,JSON.stringify(e));
    return {w,grips,row:Object.freeze({...e,at:Object.freeze([...e.at])})};
  });
}

// One context, one module registration, five distinct worklet nodes and graphs.
// Each 6-channel group = guarded stereo, direct stereo, room-return stereo.
function graph(ctx,merge,index,audioWorklet) {
  function stereo(node, pair) {
    const split = ctx.createChannelSplitter(2);
    node.connect(split);
    for (let i=0;i<2;i++) split.connect(merge,i,6*index+pair*2+i);
  }
  const destination = ctx.createGain();
  destination.channelCountMode = "explicit";
  destination.channelCount = 2;
  stereo(destination,0);
  const sources = [];
  const audio = {
    destination,listener:ctx.listener,sampleRate:rate,audioWorklet,
    state:"running", get currentTime(){return ctx.currentTime;},
    createWorkletNode:(...args) => new AudioWorkletNode(ctx,...args),
    createBufferSource() {
      const s = ctx.createBufferSource(), info = {s,starts:[]};
      sources.push(info);
      const connect = s.connect.bind(s), start = s.start.bind(s);
      s.connect = (node,...args) => { info.gain=node; return connect(node,...args); };
      s.start = (...args) => { info.starts.push(args); start(...args); };
      return s;
    },
    createPanner() {
      const p = ctx.createPanner();
      if (sources.length) { sources.at(-1).p=p; stereo(p,1); }
      return p;
    },
  };
  for (const key of ["createGain","createBuffer","createConvolver","createAnalyser",
    "createChannelSplitter","createWaveShaper","createBiquadFilter"]) audio[key]=ctx[key].bind(ctx);
  return {audio,sources,stereo};
}

function metrics(x) {
  let first=null, peak=0, power=0;
  for(let n=0;n<x.length;n++){
    const z=Math.abs(x[n]);
    if(z>1e-8) first ??= n;
    peak=Math.max(peak,z);
    power+=z*z;
  }
  return {first,peak,rms:Math.sqrt(power/x.length)};
}
function diff(x,y) {
  let peak=0,power=0;
  for(let n=0;n<x.length;n++){
    const d=x[n]-y[n];
    peak=Math.max(peak,Math.abs(d)); power+=d*d;
  }
  return {peak,rms:Math.sqrt(power/x.length)};
}
let cases, baseline;
export async function measure(choice,mode) {
  cases ??= [...capture("camera","right"),...capture("clippers","left")];
  const ctx = new OfflineAudioContext(30,length,rate);
  const loader = createLoader({
    async fetchBytes(url) {
      if(choice==="second" && url.endsWith("opus/decode-test.ogg")) return null;
      const res = await fetch(url);
      insist(res.ok,"missing local blob: "+url);
      return res.arrayBuffer();
    },
    decode: bytes=>ctx.decodeAudioData(bytes),
  },{config});
  const selected = await loader.start();
  insist(selected.set===choice && selected.state==="ready",JSON.stringify(selected));
  for (const id of ids) {
    await loader.demand(id);
    insist(loader.fileState(id)==="loaded","missing "+id);
  }
  let loaded;
  const worklet = {addModule:url=>loaded ??= ctx.audioWorklet.addModule(url)};
  const merge = ctx.createChannelMerger(30);
  merge.connect(ctx.destination);
  const voices = [];
  for(const [i,{w,row,grips}] of cases.entries()){
    const {audio,sources,stereo} = graph(ctx,merge,i,worklet);
    const player = createPlayer({audio,loader,config,clock});
    await player.limiterReady;
    await player.resume();
    insist(player.stats().limiter==="on","no limiter");
    stereo(player.room.back,2);
    const at = mode==="mirror" ? grips[0].point : grips[1].point;
    const event = mode==="actual" ? row : Object.freeze({...row,at:Object.freeze([...at])});
    player.sync({...w,tick:event.tick+1,sound:{events:[event]}});
    insist(sources.length===1,event.id+" not isolated");
    voices.push({player,source:sources[0],at,event,grips,head:w.hands.head});
  }
  const out = await ctx.startRendering();
  const failures=[];
  const channels=Array.from({length:30},(_,i)=>out.getChannelData(i));
  if(mode==="actual") baseline=channels;
  const results=voices.map(({player,source,at,event,grips,head},i)=>{
    const {s,p,gain,starts}=source, id=event.id;
    const check=(ok,note)=>{ if(!ok) failures.push([choice,mode,id,note]); };
    const stats=player.stats();
    check(stats.started===1 && stats.limiter==="on" && !stats.unknown && !stats.late &&
      !stats.notLoaded && !stats.waitingForFile,"player");
    const pieces=loader.pieces(id), n=event.take%pieces.length, piece=pieces[n];
    const target=event.gain * 10**(liveLevelOf(event,piece,config.mix).gainDb/20);
    const position=[p.positionX.value,p.positionY.value,p.positionZ.value];
    check(same(event.at,at) && same(position,at.map(Math.fround)) &&
      p.panningModel==="HRTF" && p.distanceModel==="inverse","placement");
    check(s.buffer===loader.buffer(id,n) && starts.length===1 && starts[0][0]===0 &&
      starts[0][1]===0 && s.playbackRate.value===event.rate &&
      Math.abs(gain.gain.value-target)<1e-6,"buffer/time/level/rate");
    const taps = ["final","direct","room"].map((name,j)=>{
      const h=6*i+2*j;
      const ears=[channels[h],channels[h+1]].map(metrics);
      const delta=ears.map((_,k)=>diff(channels[h+k],baseline[h+k]));
      const biasDb=20*Math.log10(ears[1].rms/ears[0].rms);
      check(ears.every(e=>e.first!==null && e.peak>1e-6 && e.rms>1e-8 && Number.isFinite(e.rms)),name+" energy");
      if(j<2) {
        check(Math.sign(at[0])*biasDb>.1,name+" bias");
        if(mode==="mirror") check(delta.every(d=>d.rms>1e-6),name+" mirror residual");
      }
      if(mode==="matched" || j===2) check(delta.every(d=>d.peak===0),name+" exact");
      return {name,ears,biasDb,delta};
    });
    return {event,grips,head,position,file:piece.file,starts,target,gain:gain.gain.value,
      rate:s.playbackRate.value,limiter:stats.limiter,taps};
  });
  return {choice,mode,results,failures};
}
