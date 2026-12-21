import { createPlayer as A } from "original-player";
import { createPlayer as B } from "../../src/sound/player";
import { config,clockNumbers } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { createRandom } from "../../src/core/random";
import { createLoader } from "../../src/sound/loader";
import { bookFromManifest } from "../../src/sound/manifest";
import { useBook,sounding,resound,quiet } from "../../src/sound/log";
import { stepPour,POUR } from "../../src/sound/things";

const report={browser:navigator.userAgent,codecs:[],trials:[],pairs:[],failures:[]};
const button=document.querySelector("button"), status=document.querySelector("pre");
const sr=48000, clock=clockNumbers(config);
const check=(ok,label)=>{if(!ok) report.failures.push(label);};
// Four independent passive taps in one processor. No samples leave the
// audio thread; only per-block energies and sample peaks. Output is zero.
const code=`
class Meter extends AudioWorkletProcessor {
  process(inputs) {
    const energy=a=>a?a.reduce((s,v)=>s+v*v,0):0;
    const peak=a=>a?a.reduce((s,v)=>Math.max(s,Math.abs(v)),0):0;
    this.port.postMessage([currentFrame,...inputs.map(([l,r])=>[energy(l),energy(r),Math.max(peak(l),peak(r))])]);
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
  for(const id of ["pour.stream","ext.blast"]) {
    await loader.demand(id);
    const b=loader.buffer(id);
    if(!b || b.numberOfChannels!==2 || b.length!==(id==="pour.stream"?396000:432000)) throw Error("invalid "+id);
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
async function trial(audio,loader,forced,version,kind) {
  const fixed=typeof kind==="number",pour=kind!=="blast",id=pour?"pour.stream":"ext.blast";
  const codec=forced?"mp3":"opus", tag=[codec,version,kind].join("/");
  status.textContent=tag;
  const out={codec,version,kind,starts:[],stops:[],windows:[]};
  report.trials.push(out);
  const test=(ok,msg)=>check(ok,tag+": "+msg);
  const player=(version==="A"?A:B)({audio,loader,config,clock});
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
    const p=pan.call(this);pans.push(p);return p;
  };
  const w=emptyWorld(config,16728,"live"),ctx={config,clock,random:createRandom(w.seed)};
  w.hands.head={p:[0,1.1,.7],q:[0,0,0,1]};
  const [a,b]=w.things.list=["left","right"].map((side,i)=>({
    id:pour?"bottle."+i:"bought."+(i+1),p:[i?.6:-.6,1.1,.45],
    kind:pour?(i?"beer_bottle":"whiskey_bottle"):"extinguisher",data:{},heldBy:side,where:"hand",
  }));
  for(const t of [a,b]) w.hands[t.heldBy].holds=t.id;
  const live={...w,sound:{...w.sound,events:[]}};
  let owner=null,cursor=0;
  const tick=t=>{
    if(pour) {
      if(t) t.data.pourTick=w.tick;
      stepPour(w,ctx);
    } else if(t!==owner) {
      if(!t) quiet(w,ctx,id);
      else if(!owner) sounding(w,ctx,{id,key:id,source:"thing:"+t.id,force:1});
      else resound(w,ctx,id,{source:"thing:"+t.id});
    }
    owner=t;
    for(const event of w.sound.events.slice(cursor)) if(event.id===id) live.sound.events.push(event);
    cursor=w.sound.events.length;live.tick=++w.tick;player.sync(live);
  };
  const until=async t=>{
    while(audio.currentTime<t) {
      if(audio.state!=="running") throw Error("audio clock stopped");
      await new Promise(resolve=>setTimeout(resolve,6));
    }
  };
  const index=f=>rows.filter(([k])=>k>=f && k<f+78*128);
  const targetBlock=(forced?508:507)+68;
  function measure(label,origin,block,x) {
    const start=origin+block*128;
    const slice=index(start);
    const result={label,frames:[24000+block*128,24000+(block+78)*128],x,blocks:slice.length};
    for(const [i,name] of ["source","dry","room","master"].entries()) result[name]=compact(energy(slice,i+1));
    out.windows.push(result);
    test(slice.length===78 && result.dry.rms>1e-7 && result.master.rms>1e-7,label+" coverage");
    const sign=Math.sign(x);
    if(sign && (version==="B" || !pour || label!=="target"))
      test(result.dry.share*sign>.05 && result.master.share*sign>0,label+" direction");
    if(version==="A" && pour && label==="target" && x>0)
      test(result.dry.share<0 && result.master.share<0,"baseline does not reproduce");
  }
  if(fixed) b.p[0]=kind;
  tick(fixed?b:a);
  const t0=out.starts[0].args[0],f=Math.round(t0*sr);
  test(f%128===0 && out.starts[0].args[1]===.5,"onset alignment");
  if(!fixed) {
    await until(t0+.45);a.p[0]=.55;tick(a);
    await until(t0+.9);b.p[0]=-.58;tick(b);
    await until(t0+1.35);a.p[0]=-.55;b.p[0]=.57;tick(b);
  }
  await until(t0+(kind===.57?7.5:2.35));
  const p=pans[0];
  out.panner=[p.panningModel,p.channelCount,p.channelCountMode,p.channelInterpretation,p.positionX.value];
  test(p.panningModel==="HRTF" && p.channelCount===(version==="B" && pour?1:2) &&
    p.channelCountMode===(version==="B" && pour?"explicit":"clamped-max") && p.channelInterpretation==="speakers","HRTF input");
  test(Math.abs(p.positionX.value-b.p[0])<1e-5 && pans.length===1 && out.starts.length===1 &&
    !out.stops.length && player.sounding().join()===id,"one continuing source");
  measure("early",f,68,fixed?kind:-.6);
  if(!fixed) {
    measure("move",f,237,.55);
    measure("SET",f,406,-.58);
  }
  measure("target",f,targetBlock,b.p[0]);
  measure("later",f,targetBlock+169,b.p[0]);
  if(kind===.57) {
    const full=rows.filter(([k])=>k>=f && k+128<=f+348000);
    out.loop={blocks:full.length};
    test(full.length===2718,"loop coverage");
    for(const [i,name] of ["source","dry","room","master"].entries()) out.loop[name]=compact(energy(full,i+1));
    // All 200 ms windows, 100 ms hop, after the initial rise.
    const shares=[];
    for(let i=75;i+75<=full.length;i+=37.5) shares.push(energy(full.slice(Math.floor(i),Math.floor(i)+75),2).share);
    out.loop.spread={count:shares.length,min:Math.min(...shares),max:Math.max(...shares),wrong:shares.filter(s=>s<=0).length};
    if(version==="B") test(out.loop.spread.wrong===0,"right loop spread");
  }
  if(!fixed) {
    const stop=async t=>{
      if(pour) for(let j=1;j<Math.round(POUR.holdSeconds*clock.tickHz);j++) {
        tick(null);test(player.sounding().includes(id),"hold");await until(audio.currentTime+1/60);
      }
      t.p[0]*=-1;
      tick(null);test(!player.sounding().length,"stop");
    };
    await stop(b);
    a.p[0]=-.51;tick(a);
    const again=out.starts[1].args[0];
    test(again<out.stops[0].args[0],"overlap");
    await until(again+.5);
    measure("restart",Math.round(again*sr),68,-.51);
    await stop(a);
    const end=audio.currentTime;
    await until(end+1.35);
    player.sync(live);
    out.frozen=pans.map(p=>p.positionX.value);
    test(pans.length===2 && Math.abs(out.frozen[0]-.57)<1e-5 && Math.abs(out.frozen[1]+.51)<1e-5,"frozen fades");
    out.tail=compact(energy(index(Math.ceil((end+1)*sr/128)*128),2));
    test(out.tail.rms===0 && player.stats().playing===0 && out.starts.length===2,"restart tail");
  }
  out.events=live.sound.events;
  out.limiter=player.stats().limiter;
  test(out.events.map(r=>r.action).join()===(fixed?"play":"play,set,stop,play,stop"),"rows");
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
  const watchdog=setTimeout(()=>audio.close(),180000);
  try{
    await audio.resume();
    report.sampleRate=audio.sampleRate;
    await audio.audioWorklet.addModule(URL.createObjectURL(new Blob([code],{type:"text/javascript"})));
    for(const forced of [false,true]) {
      const loader=await load(audio,forced);
      for(const kind of [.57,-.57,0,"pour","blast"]) {
        const a=await trial(audio,loader,forced,"A",kind);
        const b=await trial(audio,loader,forced,"B",kind);
        const maxDelta=(field,key)=>Math.max(...a.windows.map((v,i)=>Math.abs(v[field][key]-b.windows[i][field][key])));
        const pair={codec:a.codec,kind,sameEvents:JSON.stringify(a.events)===JSON.stringify(b.events),
          sourceDelta:maxDelta("source","share"),roomDelta:maxDelta("room","share"),
          roomRmsDelta:maxDelta("room","rms"),dryDelta:maxDelta("dry","share")};
        if(a.loop) pair.loopDb=20*Math.log10(b.loop.dry.rms/a.loop.dry.rms);
        report.pairs.push(pair);
        check(pair.sameEvents,"event identity "+kind);
        check(pair.sourceDelta<.01 && pair.roomDelta<.01 && pair.roomRmsDelta<.001,"source/room comparison "+kind);
        if(kind==="blast") check(pair.dryDelta<.05,"extinguisher comparison");
      }
    }
  } catch(e){report.failures.push(String(e)+" "+e.stack);}
  finally{
    clearTimeout(watchdog);
    if(audio.state!=="closed") await audio.close();
    report.pass=!report.failures.length && report.trials.length===20;
    await fetch("/result",{method:"POST",body:JSON.stringify(report)});
    status.textContent="Finished: "+(report.pass?"PASS":JSON.stringify(report.failures));
  }
};
