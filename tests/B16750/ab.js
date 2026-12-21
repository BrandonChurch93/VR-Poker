import { createPlayer } from "../../src/sound/player";
import { config,clockNumbers } from "../../src/core/config";
import { emptyWorld,stillInputs } from "../../src/core/world";
import { createRandom } from "../../src/core/random";
import { createLoader } from "../../src/sound/loader";
import { bookFromManifest } from "../../src/sound/manifest";
import { useBook } from "../../src/sound/log";
import { makeThing } from "../../src/scenes/table/things";
import { shopSystem } from "../../src/shop/system";
import { SPRAY_EMIT_SECONDS } from "../../src/shop/stream";
const id="spray.stream";

const report={browser:navigator.userAgent,codecs:[],trials:[],failures:[]};
const button=document.querySelector("button"), status=document.querySelector("pre");
const sr=48000, clock=clockNumbers(config);
const check=(ok,label)=>{if(!ok) report.failures.push(label);};
// Four independent passive taps in one processor. No samples leave the
// audio thread; only per-block energies and peaks. Output is zero.
const code=`
// tools/lib/mixer.mjs:183–216, four-times peak estimate. Evaluate all
// phases, without skipping quiet pairs. Carry 12 samples over each seam.
const phases=[1,2,3].map(p=>Float64Array.from({length:12},(_,i)=>{
  const t=i-5-p/4;
  return Math.sin(Math.PI*t)/(Math.PI*t)*(.5+.5*Math.cos(Math.PI*t/6));
}));
class Meter extends AudioWorkletProcessor {
  constructor(){
    super();
    this.buffers=Array.from({length:8},()=>new Float32Array(140));
  }
  tp(a,n){
    const buf=this.buffers[n];
    buf.copyWithin(0,128);
    if(a)buf.set(a,12);else buf.fill(0,12);
    let top=0;
    for(let i=0;i<128;i++){
      top=Math.max(top,Math.abs(buf[i+12]));
      for(let j=0;j<3;j++){
        let sum=0;
        for(let k=0;k<12;k++)sum+=buf[i+1+k]*phases[j][k];
        top=Math.max(top,Math.abs(sum));
      }
    }
    return top;
  }
  process(inputs) {
    const energy=a=>a?a.reduce((s,v)=>s+v*v,0):0;
    const peak=a=>a?a.reduce((s,v)=>Math.max(s,Math.abs(v)),0):0;
    this.port.postMessage([currentFrame,...inputs.map(([l,r],i)=>[energy(l),energy(r),Math.max(peak(l),peak(r)),
      Math.max(this.tp(l,2*i),this.tp(r,2*i+1))])]);
    return true;
  }
}
registerProcessor("point-meter",Meter);`;

async function load(audio,forced) {
  const read={forced,files:[],decodes:[]};
  report.codecs.push(read);
  const urls=new WeakMap();
  const loader=createLoader({
    async fetchBytes(url) {
      const r=await fetch(url);
      if(!r.ok) throw Error(url+" HTTP "+r.status);
      const bytes=await r.arrayBuffer();
      urls.set(bytes,url);read.files.push(url);
      return bytes;
    },
    async decode(data) {
      const path=urls.get(data),b=await audio.decodeAudioData(data);
      const decline=forced && path.endsWith("opus/decode-test.ogg");
      read.decodes.push({path,decline,channels:b.numberOfChannels,frames:b.length});
      if(decline) throw Error("induced fallback after successful native probe");
      return b;
    },
  },{config});
  const ready=await loader.start();
  read.probes=ready.probes;
  if(ready.set!==(forced?"second":"first")) throw Error(ready.reason);
   {
    await loader.demand(id);
    const b=loader.buffer(id);
    if(!b || b.numberOfChannels!==2 || b.length!==240000) throw Error("invalid "+id);
  }
  useBook(bookFromManifest(loader.manifest()));
  return loader;
}

function energy(rows,index) {
  const left=rows.reduce((s,v)=>s+v[index][0],0),right=rows.reduce((s,v)=>s+v[index][1],0);
  const peak=rows.reduce((s,v)=>Math.max(s,v[index][2]),0);
  return {rms:Math.sqrt((left+right)/(256*rows.length)),share:left+right?(right-left)/(right+left):0,peak};
}
const compact=e=>Object.fromEntries(Object.entries(e).map(([k,v])=>[k,Number(v.toPrecision(8))]));
async function trial(audio,loader,forced,x,mono) {
  const codec=forced?"mp3":"opus",tag=codec+"/"+x+(mono?"/mono":"/control");
  status.textContent=tag;
  const out={codec,x,mono,starts:[],stops:[],windows:[]};
  report.trials.push(out);
  const test=(ok,msg)=>check(ok,tag+": "+msg);
  const player=createPlayer({audio,loader,config,clock});
  await player.limiterReady;
  await player.resume();
  const rows=[];
  const tap=new AudioWorkletNode(audio,"point-meter",{numberOfInputs:4,channelCount:2,channelCountMode:"explicit"});
  tap.port.onmessage=e=>rows.push(e.data);
  tap.connect(audio.destination);
  // Signal before HRTF, dry after HRTF, stereo send before the convolver
  // folds it, and pre-guard master. One isolated loop per trial.
  player.buses.effects.connect(tap,0,1);
  player.room.feeds.effects.connect(tap,0,2);
  player.master.connect(tap,0,3);
  const source=audio.createBufferSource, pan=audio.createPanner, pans=[];
  audio.createBufferSource=function(){
    const s=source.call(this),start=s.start,stop=s.stop;
    s.start=function(...args){
      if(s.buffer===loader.buffer(id)){
        s.connect(tap,0,0);
        out.starts.push({args,loop:s.loop,from:s.loopStart,to:s.loopEnd});
      }
      return start.apply(this,args);
    };
    s.stop=function(...args){
      out.stops.push({args,time:audio.currentTime});
      return stop.apply(this,args);
    };
    return s;
  };
  audio.createPanner=function(){
    const p=pan.call(this);
    // Only spray events enter this fixture. Never alter the upstream
    // source, common gain or send; no compensation.
    if(mono)Object.assign(p,{channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers"});
    pans.push(p);return p;
  };
  // Same input model as tests/B16688, but use the real browser audio graph.
  // Real shop step for both presses. Isolate only the sustained key.
  const w=emptyWorld(config,16400,"live","night.later"),shop=shopSystem({config});
  const ctx={config,clock,random:createRandom(w.seed)},hz=clock.tickHz;
  shop.init(w,ctx);
  const engine=shop.engine();
  for(let n=0;n<2;n++){engine.buyDirect("hairspray");engine.advanceTicks(10*hz);}
  w.tick=engine.tick;engine.syncWorld(w);
  w.hands.head={p:[0,1.1,.7],q:[0,0,0,1]};
  const first=x<0?"left":"right",second=x<0?"right":"left";
  function grip(side,pos){
    const uid=w.shop.bought[side==="left"?0:1].uid;
    const t=makeThing(w.things,"hairspray",[pos,1.1,.45],{
      id:uid,owner:"You",where:"hand",data:{bought:uid,item:"hairspray"}});
    t.heldBy=side;
    Object.assign(w.hands[side],{tracked:true,holds:uid,gripBlend:1});
    w.hands.more[side].thing={p:t.p,q:t.q};
    return t;
  }
  const a=grip(first,x),b=grip(second,-x),live={...w,sound:{...w.sound,events:[]}};
  const delay=Math.round(SPRAY_EMIT_SECONDS*hz), swap=delay+Math.round(4.4*hz), off=swap+hz;
  const start=w.tick+1;
  function simulate(i){
    const input=stillInputs(w.tick,config);
    input.hands[first].tracked=input.hands[second].tracked=true;
    input.hands[first].pinch=Number(i>=0&&i<swap);
    input.hands[second].pinch=Number(i>=swap-delay-2&&i<off);
    shop.step(w,input,w.tick,ctx);
    w.tick++;
  }
  // Replay only the produced boundaries at real time, not the shop's other cues.
  for(let i=-1;i<=off;i++)simulate(i);
  const events=out.events=w.sound.events.filter(r=>r.id===id);
  const expect=[[delay,"play",a.id],[swap,"stop",a.id],[swap,"play",b.id],[off,"stop",b.id]];
  test(events.length===4&&events.every((e,i)=>e.tick===start+expect[i][0]&&
    e.action===expect[i][1]&&e.source==="thing:"+expect[i][2]&&e.key===id),"shop boundaries");
  function sync(...rows){
    live.sound.events.push(...rows);
    if(rows.length)live.tick=rows.at(-1).tick+1;
    player.sync(live);
  }
  const until=async t=>{
    while(audio.currentTime<t) {
      if(audio.state!=="running") throw Error("audio clock stopped");
      await new Promise(resolve=>setTimeout(resolve,6));
    }
  };
  const point=(p,x)=>Math.abs(p.positionX.value-x)<1e-5;
  const stats=slice=>Object.fromEntries(["source","dry","room","master"].map((n,i)=>[n,compact(energy(slice,i+1))]));
  function measure(label,f,block,pos){
    const slice=rows.filter(([k])=>k>=f+block*128 && k<f+(block+75)*128);
    const r={label,block,pos,...stats(slice)};
    out.windows.push(r);
    test(slice.length===75&&r.master.rms>1e-7&&r.dry.rms>1e-7&&r.room.rms>0,label+" coverage");
    return r;
  }
  sync(events[0]);
  const t0=out.starts[0].args[0],f=Math.round(t0*sr);
  await until(t0+(swap-delay)/hz);
  const p=pans[0];
  out.panner=[p.panningModel,p.channelCount,p.channelCountMode,p.channelInterpretation,p.positionX.value];
  test(point(p,x)&&p.panningModel==="HRTF"&&pans.length===1&&player.sounding().join()===id,"held");
  sync(events[1],events[2]);
  const again=out.starts[1].args[0];
  test(again<out.stops[0].args[0]&&player.sounding().join()===id,"overlap");
  a.p[0]=.31;sync();
  await until(again+1);
  sync(events[3]);b.p[0]=-.31;sync();
  const end=audio.currentTime;
  await until(end+1.35);
  live.tick+=2*hz;sync();
  out.frozen=pans.map(p=>p.positionX.value);
  test(pans.every(p=>p.channelCount===(mono?1:2)&&p.channelCountMode===(mono?"explicit":"clamped-max")&&
    p.channelInterpretation==="speakers"&&p.panningModel==="HRTF"),"panner setup");
  out.truePeakDb=Object.fromEntries(["source","dry","room","master"].map((name,i)=>
    [name,20*Math.log10(rows.reduce((peak,row)=>Math.max(peak,row[i+1][3]),0))]));
  test(Object.values(out.truePeakDb).every(Number.isFinite),"true peaks");
  test(pans.length===2&&point(p,x)&&point(pans[1],-x),"frozen fades");
  test(out.starts.length===2&&out.stops.length===2&&out.starts.every(s=>
    s.loop&&s.from===.5&&s.to===4.5&&s.args[1]===.5),"loop timing");
  const tail=rows.filter(([k])=>k>=(end+1)*sr&&k<(end+1.2)*sr);
  out.tail=stats(tail);
  test(tail.length>=74&&out.tail.dry.rms===0&&player.stats().playing===0,"release");
  const full=rows.filter(([k])=>k>=f&&k<f+192000);
  out.loop=stats(full);
  test(f%128===0&&full.length===1500,"full loop coverage");
  // 200 ms bins with 100 ms nominal hop over one complete four-second cycle.
  for(let i=0;i<=38;i++)measure(i===0?"first":i===38?"last before wrap":"loop",f,Math.floor(i*37.5),x);
  measure("across wrap",f,1462,x);
  measure("before switch",f,1570,x);
  const g=Math.round(again*sr);
  measure("restart settled",g,100,-x);
  measure("before release",g,298,-x);
  for(const field of ["dry","master"]){
    const wrong=out.windows.filter(v=>v.pos!==0&&v[field].share*v.pos<=0);
    const drift=out.windows.filter(v=>v.pos===0&&Math.abs(v[field].share)>.1);
    out[field+"Guard"]={wrong:wrong.length,offCentre:drift.length,
      min:Math.min(...out.windows.map(v=>v[field].share)),max:Math.max(...out.windows.map(v=>v[field].share))};
    test(!wrong.length,field+" wrong side");
    test(!drift.length,field+" centre |share| > 0.1");
  }
  out.limiter=player.stats().limiter;
  test(out.limiter==="on","limiter");
  player.standUp();
  await until(audio.currentTime+.32);
  audio.createBufferSource=source;audio.createPanner=pan;
  tap.port.close();tap.disconnect();
  return out;
}

button.disabled=false;status.textContent="Ready";
button.onclick=async()=>{
  button.disabled=true;
  const audio=new AudioContext({sampleRate:sr});
  const watchdog=setTimeout(()=>audio.close(),240000);
  try{
    await audio.resume();
    report.sampleRate=audio.sampleRate;
    await audio.audioWorklet.addModule(URL.createObjectURL(new Blob([code],{type:"text/javascript"})));
    report.pairs=[];
    for(const forced of [false,true]) {
      const loader=await load(audio,forced);
      for(const x of [.57,-.57,0]){
        const a=await trial(audio,loader,forced,x,false),b=await trial(audio,loader,forced,x,true);
        const sameEvents=JSON.stringify(a.events)===JSON.stringify(b.events);
        check(sameEvents,"event mismatch");
        const pair={codec:a.codec,x,sameEvents};
        for(const name of ["source","dry","room","master"]){
          const db=(v,w)=>20*Math.log10(w[name].rms/v[name].rms);
          const deltas=a.windows.map((v,i)=>db(v,b.windows[i]));
          pair[name]={loopDb:db(a.loop,b.loop),minDb:Math.min(...deltas),maxDb:Math.max(...deltas),
            maxShareDelta:Math.max(...a.windows.map((v,i)=>Math.abs(v[name].share-b.windows[i][name].share)))};
        }
        report.pairs.push(pair);
      }
    }
  } catch(e){report.failures.push(String(e)+" "+e.stack);}
  finally{
    clearTimeout(watchdog);
    if(audio.state!=="closed") await audio.close();
    report.pass=!report.failures.length && report.trials.length===12;
    await fetch("/result",{method:"POST",body:JSON.stringify(report)});
    status.textContent="Finished: "+(report.pass?"PASS":JSON.stringify(report.failures));
  }
};
