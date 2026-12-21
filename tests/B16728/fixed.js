// No handoff or movement in these controls. Replay identical content from
// loopStart; index windows relative to the actual native source.start().
import { config, clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld } from "../../src/core/world";
import { createLoader } from "../../src/sound/loader";
import { bookFromManifest } from "../../src/sound/manifest";
import { useBook } from "../../src/sound/log";
import { createPlayer } from "../../src/sound/player";
import { stepPour } from "../../src/sound/things";

const report={browser:navigator.userAgent,arms:[],failures:[]};
const id="pour.stream", clock=clockNumbers(config);
const button=document.querySelector("button"), status=document.querySelector("pre");
const code=`
class Power extends AudioWorkletProcessor {
  process(inputs) {
    const energy=a=>a?a.reduce((s,x)=>s+x*x,0):0;
    const [l,r]=inputs[0];
    this.port.postMessage([currentFrame,energy(l),energy(r)]);
    return true;
  }
}
registerProcessor("power",Power);`;
function meter(audio,node) {
  const m=new AudioWorkletNode(audio,"power",{channelCountMode:"explicit",channelCount:2});
  const rows=[];
  m.port.onmessage=e=>rows.push(e.data);
  node.connect(m);
  m.connect(audio.destination);
  return rows;
}
function summary(rows) {
  const l=rows.reduce((sum,row)=>sum+row[1],0),r=rows.reduce((sum,row)=>sum+row[2],0);
  return {blocks:rows.length,left:l,right:r,share:(r-l)/(r+l)};
}
async function fixed(audio,mp3,x) {
  const arm={x,forced:mp3,codec:mp3?"mp3":"opus",decoded:[],windows:[]};
  report.arms.push(arm);
  const check=(ok,what)=>{if(!ok) report.failures.push([arm.codec,x,what]);};
  const paths=new WeakMap();
  const loader=createLoader({
    async fetchBytes(url) {
      const res=await fetch(url);
      if(!res.ok) throw Error(url);
      const data=await res.arrayBuffer();
      paths.set(data,url);
      return data;
    },
    async decode(data) {
      const path=paths.get(data),buffer=await audio.decodeAudioData(data);
      const decline=mp3 && path.endsWith("opus/decode-test.ogg");
      arm.decoded.push({path,decline,frames:buffer.length,channels:buffer.numberOfChannels});
      if(decline) throw Error("deliberate decline of decoded first probe");
      return buffer;
    },
  },{config});
  const ready=await loader.start();
  if(ready.set!==(mp3?"second":"first")) throw Error(ready.reason);
  await loader.demand(id);
  const buffer=loader.buffer(id);
  if(!buffer || buffer.length!==396000 || buffer.numberOfChannels!==2) throw Error("expected stereo 8.25s");
  useBook(bookFromManifest(loader.manifest()));
  const player=createPlayer({audio,loader,config,clock});
  await player.limiterReady;
  await player.resume();
  const direct=meter(audio,player.buses.effects),master=meter(audio,player.master);
  const native=audio.createBufferSource,makePan=audio.createPanner,pans=[],starts=[];
  audio.createPanner=function(){
    const p=makePan.call(this);
    pans.push(p);
    return p;
  };
  audio.createBufferSource=function(){
    const s=native.call(this),start=s.start;
    s.start=function(...args){
      if(this.buffer===buffer) starts.push(args);
      return start.apply(this,args);
    };
    return s;
  };
  const w=emptyWorld(config,16728,"live");
  w.hands.head={p:[0,1.1,.7],q:[0,0,0,1]};
  w.hands.right.holds="bottle.1";
  w.things.list=[{id:"bottle.1",p:[x,1.1,.45],heldBy:"right",where:"hand",kind:"beer_bottle",data:{pourTick:0}}];
  stepPour(w,{config,clock,random:createRandom(w.seed)});
  w.tick++;
  player.sync(w);
  const [start,offset]=starts[0];
  const sr=audio.sampleRate;
  const p=pans[0];
  const begin=Math.round(start*sr);
  check(offset===.5 && begin%128===0,"start alignment");
  while(audio.currentTime<start+2.38) {
    if(audio.state!=="running") throw Error("context not running");
    await new Promise(resolve=>setTimeout(resolve,10));
  }
  arm.start=starts;
  arm.event=w.sound.events[0];
  arm.limiter=player.stats().limiter;
  arm.pan=Object.fromEntries(["panningModel","distanceModel","channelCount","channelCountMode","channelInterpretation","refDistance","rolloffFactor","maxDistance"].map(k=>[k,p[k]]));
  arm.pan.xyz=[p.positionX.value,p.positionY.value,p.positionZ.value];
  check(Math.abs(arm.pan.xyz[0]-x)<1e-5 && p.panningModel==="HRTF","panner");
  check(pans.length===1 && starts.length===1 && w.sound.events.length===1 && player.sounding().join()===id,"one voice");
  // Start 2's actual time difference between window 4 and source start:
  // Opus 1.352s (64,896 frames), MP3 1.354666...s (65,024 frames).
  // Use only whole 128-frame blocks, just as live.js does. The failed
  // windows start 180ms after the observed motion and last 210ms.
  const motion=mp3?508*128:507*128;
  for(const [label,at] of [["early",0],["target",motion],["later",motion+21600]]) {
    const first=Math.ceil((at+.18*sr)/128)*128;
    const end=Math.floor((at+.39*sr)/128)*128;
    const content=[offset*sr+first,offset*sr+end];
    const raw=[];
    for(let i=content[0];i<content[1];i+=128) {
      const power=ch=>buffer.getChannelData(ch).subarray(i,i+128).reduce((s,v)=>s+v*v,0);
      raw.push([i,power(0),power(1)]);
    }
    const read=rows=>summary(rows.filter(([f])=>f>=begin+first && f<begin+end));
    const dry=read(direct),bus=read(master),decoded=summary(raw);
    arm.windows.push({label,content,dry,bus,decoded});
    check([dry,bus,decoded].every(s=>s.blocks===78 && Number.isFinite(s.share)),label+" coverage");
    if(x!==0) check(Math.sign(dry.share)===Math.sign(x) && Math.sign(bus.share)===Math.sign(x),label+" direction");
  }
  player.standUp();
  audio.createBufferSource=native;
  audio.createPanner=makePan;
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
    await audio.audioWorklet.addModule(URL.createObjectURL(new Blob([code],{type:"text/javascript"})));
    for(const forced of [false,true]) for(const x of [.57,-.57,0]) {
      status.textContent=(forced?"induced MP3":"native Opus")+" x="+x;
      await fixed(audio,forced,x);
    }
  } catch(e) {report.failures.push(String(e)+" "+e.stack);}
  finally {
    clearTimeout(watchdog);
    if(audio.state!=="closed") await audio.close();
    report.pass=report.arms.length===6 && report.failures.length===0;
    await fetch("/result",{method:"POST",body:JSON.stringify(report)});
    status.textContent="Finished: "+(report.pass?"PASS":JSON.stringify(report.failures));
  }
};
