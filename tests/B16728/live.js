import { config, clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld } from "../../src/core/world";
import { createLoader } from "../../src/sound/loader";
import { bookFromManifest } from "../../src/sound/manifest";
import { useBook, sounding, resound, quiet } from "../../src/sound/log";
import { createPlayer } from "../../src/sound/player";
import { stepPour, POUR } from "../../src/sound/things";

const button=document.querySelector("button"), status=document.querySelector("pre");
const report={browser:navigator.userAgent,arms:[],failures:[]};
const check=(ok,msg)=>{if(!ok) report.failures.push(msg);};
const clock=clockNumbers(config);
// Read only sums of squares, never raw samples. The worklet's output stays zero.
const meterCode=`
class Meter extends AudioWorkletProcessor {
  process(inputs) {
    const sum=a=>a?a.reduce((s,x)=>s+x*x,0):0;
    const [l,r]=inputs[0];
    this.port.postMessage([currentFrame,sum(l),sum(r)]);
    return true;
  }
}
registerProcessor("energy",Meter);`;

function meter(audio,node) {
  const rows=[];
  const m=new AudioWorkletNode(audio,"energy",{channelCount:2,channelCountMode:"explicit"});
  m.port.onmessage=e=>rows.push(e.data);
  node.connect(m);
  m.connect(audio.destination);
  return (from,to)=>{
    const samples=rows.filter(([f])=>f>=from*audio.sampleRate && f+128<=to*audio.sampleRate);
    const l=samples.reduce((a,s)=>a+s[1],0), r=samples.reduce((a,s)=>a+s[2],0);
    return {blocks:samples.length,rms:Math.sqrt((l+r)/(2*128*samples.length)),share:l+r?(r-l)/(r+l):0};
  };
}

async function run(audio,forced,id) {
  const pour=id==="pour.stream", codec=forced?"mp3":"opus";
  const arm={id,codec,forced,fetches:[],decodes:[],windows:[],starts:[],stops:[]};
  report.arms.push(arm);
  const test=(ok,msg)=>check(ok,id+"/"+codec+": "+msg);
  const paths=new WeakMap();
  const loader=createLoader({
    async fetchBytes(url) {
      const r=await fetch(url);
      if(!r.ok) throw Error(url+" HTTP "+r.status);
      const bytes=await r.arrayBuffer();
      paths.set(bytes,url);
      arm.fetches.push(url);
      return bytes;
    },
    async decode(bytes) {
      const path=paths.get(bytes), b=await audio.decodeAudioData(bytes);
      const decline=forced && path?.endsWith("opus/decode-test.ogg");
      arm.decodes.push({path,frames:b.length,channels:b.numberOfChannels,decline});
      if(decline) throw Error("fixture declines successfully decoded first probe");
      return b;
    },
  },{config});
  const ready=await loader.start();
  arm.probes=ready.probes;
  if(ready.set!==(forced?"second":"first")) throw Error(ready.reason);
  await loader.demand(id);
  const buffer=loader.buffer(id);
  if(!buffer) throw Error("no loaded "+id);
  test(buffer.numberOfChannels===2 && buffer.length===(pour?396000:432000),"decoded stereo frames");
  test(arm.decodes.some(d=>d.path?.endsWith(codec+"/sfx/"+id+(forced?".mp3":".ogg"))),"target decode");
  useBook(bookFromManifest(loader.manifest()));
  const player=createPlayer({audio,loader,config,clock});
  await player.limiterReady;
  await player.resume();
  const direct=meter(audio,player.buses.effects), master=meter(audio,player.master);
  const w=emptyWorld(config,16728,"live"), ctx={clock,config,random:createRandom(w.seed)};
  w.hands.head={p:[0,1.1,.7],q:[0,0,0,1]};
  const things=["left","right"].map((side,i)=>({
    id:pour?"bottle."+i:"bought."+(i+1),p:[i?.6:-.6,1.1,.45],heldBy:side,where:"hand",
    kind:pour?(i?"beer_bottle":"whiskey_bottle"):"extinguisher",data:{},
  }));
  w.things.list=things;
  for(const t of things) w.hands[t.heldBy].holds=t.id;
  const [a,b]=things;
  // Mirror only this loop to the player. The pour writer can also emit a
  // one-shot pour.end. Neither it nor another bed should enter the meter.
  const live={...w,sound:{...w.sound,events:[]}};
  const nativeSource=audio.createBufferSource, nativePanner=audio.createPanner;
  const pans=[], voices=[];
  audio.createPanner=function(){
    const p=nativePanner.call(this);
    pans.push(p);
    return p;
  };
  audio.createBufferSource=function(){
    const s=nativeSource.call(this), start=s.start, stop=s.stop;
    s.start=function(...args){
      if(this.buffer===buffer) {
        voices.push(s);
        const row={args,time:audio.currentTime,loop:s.loop,from:s.loopStart,to:s.loopEnd};
        arm.starts.push(row);
        s.addEventListener("ended",()=>row.ended=audio.currentTime);
      }
      return start.apply(this,args);
    };
    s.stop=function(...args){
      if(this.buffer===buffer) arm.stops.push({args,time:audio.currentTime});
      return stop.apply(this,args);
    };
    return s;
  };
  const wait=async seconds=>{
    const goal=audio.currentTime+seconds;
    while(audio.currentTime<goal) await new Promise(resolve=>setTimeout(resolve,10));
  };
  let cursor=0,owner=null;
  function tick(t) {
    if(pour) {
      if(t) t.data.pourTick=w.tick;
      stepPour(w,ctx);
    } else if(t!==owner) {
      const source=t?"thing:"+t.id:null;
      if(!t) quiet(w,ctx,id);
      else if(!owner) sounding(w,ctx,{id,key:id,source,force:1});
      else resound(w,ctx,id,{source});
    }
    owner=t;
    for(const e of w.sound.events.slice(cursor)) if(e.id===id) live.sound.events.push(e);
    cursor=w.sound.events.length;
    live.tick=++w.tick;
    player.sync(live);
  }
  async function windowAt(label,t,sign,index) {
    tick(t);
    const from=audio.currentTime;
    await wait(.45);
    const x=pans[index]?.positionX.value;
    const dry=direct(from+.18,from+.39), bus=master(from+.18,from+.39);
    arm.windows.push({label,tick:w.tick-1,from,x,dry,bus});
    test(dry.blocks>=65 && bus.blocks>=65 && dry.rms>1e-7 && bus.rms>1e-7,label+" energy");
    test(sign*dry.share>.05 && sign*bus.share>0,label+" direction");
    test(Math.abs(x-t.p[0])<1e-5 && pans[index]?.panningModel==="HRTF",label+" position");
    test(voices.length===index+1 && pans.length===index+1 && player.sounding().join()===id,label+" single loop");
  }
  await windowAt("original",a,-1,0);
  a.p[0]=.55;
  await windowAt("original moves",a,1,0);
  b.p[0]=-.58;
  await windowAt("SET",b,-1,0);
  b.p[0]=.57; a.p[0]=-.55;
  await windowAt("new owner moves",b,1,0);
  test(!arm.stops.length,"no early stop");
  const hold=Math.round(POUR.holdSeconds*clock.tickHz);
  async function stop(t,index) {
    if(pour) for(let k=1;k<hold;k++) {
      tick(null);
      test(player.sounding().includes(id),"premature stop in hold "+k);
      await wait(1/clock.tickHz);
    }
    const last=t.p[0];
    t.p[0]=-last;
    tick(null);
    test(!player.sounding().includes(id),"stop clears key");
    const p=pans[index], stop=arm.stops[index];
    const fade=stop?.args[0]-stop?.time;
    test(Math.abs(fade-.05)<.012,"50 ms stop");
    const frozen={index,last,retired:t.p[0],fade};
    (arm.frozen??=[]).push(frozen);
    return ()=>{
      frozen.old=p?.positionX.value;
      test(Math.abs(frozen.old-last)<1e-5,"old panner frozen");
    };
  }
  const old=await stop(b,0);
  // Immediately following simulation tick, inside the previous fade.
  a.p[0]=-.51; b.p[0]=-.31;
  await windowAt("restart",a,-1,1);
  old();
  test(arm.starts[1]?.time<arm.stops[0]?.args[0],"restart overlapped old fade");
  const end=await stop(a,1);
  const off=audio.currentTime;
  await wait(1.4);
  end();
  player.sync(live);
  arm.tail={dry:direct(off+1,off+1.3),bus:master(off+1,off+1.3)};
  for(const v of Object.values(arm.tail)) test(v.blocks>=95 && v.rms<1e-7,"silent tail");
  arm.events=live.sound.events;
  arm.stats=player.stats();
  test(arm.events.map(r=>r.action).join()==="play,set,stop,play,stop","event sequence");
  test(voices.length===2 && voices[0]!==voices[1] && arm.starts.every(r=>r.ended && r.loop && r.from===.5 && r.to===(pour?7.75:8.5)),"two completed loops");
  test(arm.stats.playing===0 && arm.stats.started===2 && !arm.stats.notLoaded,"player counts");
  player.standUp();
  audio.createBufferSource=nativeSource;
  audio.createPanner=nativePanner;
}

button.disabled=false;
status.textContent="Ready";
button.onclick=async()=>{
  button.disabled=true;
  const audio=new AudioContext({sampleRate:48000});
  const watchdog=setTimeout(()=>audio.close(),90000);
  try {
    await audio.resume();
    report.sampleRate=audio.sampleRate;
    await audio.audioWorklet.addModule(URL.createObjectURL(new Blob([meterCode],{type:"text/javascript"})));
    for(const forced of [false,true]) for(const id of ["ext.blast","pour.stream"]) {
      status.textContent=id+(forced?" induced MP3":" native Opus");
      await run(audio,forced,id);
    }
  } catch(e) {report.failures.push(String(e)+" "+e.stack);}
  finally {
    clearTimeout(watchdog);
    await audio.close();
    report.pass=report.arms.length===4 && report.failures.length===0;
    await fetch("/result",{method:"POST",body:JSON.stringify(report)});
    status.textContent="Finished: "+(report.pass?"PASS":JSON.stringify(report.failures));
  }
};
