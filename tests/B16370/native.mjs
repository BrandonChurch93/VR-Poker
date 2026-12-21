// One real browser document per arm. No fake clock, sound event, line or decoder.
import {sound} from "../../src/sound/index";
import {startNight} from "../../src/capture/worldtake";
import {config} from "../../src/core/config";
import {stillInputs} from "../../src/core/world";
import {pokerKeys} from "../../src/hands/shortcuts";
import {wordTimesList} from "../../src/capture/wordtimes";
import {useWordTimes} from "../../src/talk/captions";
import {useWordlessStarts} from "../../src/faces/laugh-sound";
import {LINE} from "../../src/talk/data";
import {prefetchDeferredPacks,isPackedAudioReady,resetPackCaches,getRetainedAudioPackCount,getWatchedAudioTransfers,packsGeneration} from "../../src/core/packs";

const {arm,hashes}=window.meta, status=document.querySelector("#status"),button=document.querySelector("button");
const seed=16363, total=5400, hz=config.clock.tickHz;
const targets=["D1.08","D1.09","D1.10","A6.23","B6.01"];
const out={arm,seed,total,hz,browser:navigator.userAgent,first:{},checks:{},speeches:[],starts:[],b6:[],resident:[],errors:[]};
const byBuffer=new WeakMap(),history=[],digests=[],meters=[],buf=new Float32Array(1024);
const hex=data=>Array.from(new Uint8Array(data),x=>x.toString(16).padStart(2,"0")).join("");
const sha=async data=>hex(await crypto.subtle.digest("SHA-256",data));
const hash=val=>sha(new TextEncoder().encode(JSON.stringify(val)));
let tick=0, t0=performance.now(),active=0,peak=0,submitted=false;
const now=()=>Math.round(100*(performance.now()-t0))/100;
const report=async err=>{
  if(submitted)return;
  submitted=true;
  if(err)out.errors.push(String(err.stack??err).slice(0,800));
  status.textContent="Recording "+arm;
  await fetch("./receipt",{method:"POST",body:JSON.stringify(out)});
  status.textContent="Recorded "+arm+" "+(out.errors.length?"with errors":"complete");
};
window.addEventListener("error",e=>out.errors.push(String(e.message).slice(0,250)));
window.addEventListener("unhandledrejection",e=>out.errors.push(String(e.reason).slice(0,250)));

// Associate native AudioBuffers with verified packed slices. Hashing runs beside
// native decode; neither its result nor observation delays a normal return.
const decode=AudioContext.prototype.decodeAudioData;
AudioContext.prototype.decodeAudioData=function(data,...args){
  const rec={tick,t:now(),bytes:data.byteLength};
  history.push(rec);peak=Math.max(peak,++active);
  digests.push(sha(data).then(key=>Object.assign(rec,{sha:key},hashes[key])));
  const decline=arm==="mp3"&&history.length===1;
  return decode.call(this,data,...args).then(b=>{
    active--;rec.end=tick;rec.ms=now()-rec.t;rec.frames=b.length;rec.rate=b.sampleRate;
    rec.channels=b.numberOfChannels;
    if(decline){rec.syntheticDecline=true;throw new DOMException("MP3 control: decline only first probe","EncodingError");}
    byBuffer.set(b,rec);
    return b;
  },err=>{active--;rec.error=String(err);throw err;});
};
const start=AudioBufferSourceNode.prototype.start;
AudioBufferSourceNode.prototype.start=function(...args){
  const decoded=byBuffer.get(this.buffer);
  if(!decoded)return start.apply(this,args);
  const row={tick,ms:now(),ac:this.context.currentTime,state:this.context.state,when:args[0]??0,offset:args[1]??0,decoded,max:0};
  // No new path to destination. Sample an unconnected analysis tap at the source.
  const meter=this.context.createAnalyser();meter.fftSize=buf.length;
  this.connect(meter);
  const ok=start.apply(this,args);
  meters.push({row,meter});
  this.addEventListener("ended",()=>{row.ended=tick;},{once:true});
  return ok;
};
function sample(){
  for(const {row,meter} of meters){
    if(row.ended!==undefined||row.max>0.002)continue;
    meter.getFloatTimeDomainData(buf);
    for(const x of buf)row.max=Math.max(row.max,Math.abs(x));
    if(row.max>0.002)row.signal=tick;
  }
}

async function run(event){
  button.hidden=true;
  out.trusted=event.isTrusted&&navigator.userActivation.isActive;
  if(!out.trusted||!sound.sitDown())throw Error("No user activation or sitDown rejected");
  const {loader,audio}=sound.parts();
  out.click=now();
  const blocks=["D1","A6"].map(k=>Object.keys(loader.manifest().items).filter(id=>id.startsWith(k+".")));
  const ready=()=>blocks.map(ids=>ids.filter(id=>loader.isLineLoaded(id)).length);
  const read=sound.lineReady;
  sound.lineReady=id=>{
    const k=id.split(".")[0];
    if(["D1","A6","B6"].includes(k)&&!out.checks[k])out.checks[k]={id,tick,ms:now(),loaded:ready(),state:loader.fileState(id)};
    return read(id);
  };
  const table=startNight({mode:"live",preset:"night.first",seed,byHands:true,autoplay:false,captions:true});
  const w=table.engine.world,keys=pokerKeys();
  table.setSource({name:"scripted",at(at){
    const input=stillInputs(at,config);
    if(!out.ante&&w.game.pending?.actor==="You"&&w.game.pending.what==="ante"){
      const press=keys.press(w,"a");
      if(!press)throw Error("ante unavailable");
      input.presses.push(press);out.ante={at,ms:now(),loaded:ready()};
    }
    return input;
  }});
  const voice=out.choice.set==="first"?"audio/opus/voice/D1.08.ogg":"audio/mp3/voice/D1.08.mp3";
  const game=[],stateRows=[],order=[2,1,4,3];
  let draw=0,pcm=0,retained=0,lastB6,lastResident;
  const observe=()=>{
    const stats=loader.stats();
    pcm=Math.max(pcm,stats.decodedLineMegabytes);
    retained=Math.max(retained,getRetainedAudioPackCount());
    const resident=isPackedAudioReady(voice);
    if(lastResident!==resident){out.resident.push([tick,now(),resident]);lastResident=resident;}
    const b=loader.fileState("B6.01");
    if(lastB6!==b){out.b6.push([tick,now(),b]);lastB6=b;}
    for(const id of targets)if(!out.first[id]&&loader.isLineLoaded(id))out.first[id]=[tick,now()];
    if(!out.pool&&ready().every((n,i)=>n===blocks[i].length))out.pool=[tick,now()];
    sample();
  };
  observe();
  const wall=performance.now();
  out.engineMs=now();
  while(w.tick<total){
    const span=order[draw%4];
    // The original cadence at the live tick rate. A late frame never discards
    // or inserts a game tick and no readiness signal paces this loop.
    await new Promise(go=>setTimeout(go,Math.max(0,wall+1000*(w.tick+span)/hz-performance.now())));
    for(let i=0;i<span;i++){
      tick=w.tick;table.engine.step(1);
      game.push(JSON.stringify(w.game));
      stateRows.push(JSON.stringify([table.engine.lastInputs,w.hands,w.talk,w.ui.captions]));
      for(const l of w.talk.started)out.speeches.push([l.lineId,l.startTick,l.endTick,!!l.notLoaded]);
    }
    tick=w.tick;draw++;
    sound.system.draw(w,{tick,seed,frame:-1,shutter:0,next:null,tier:"rough",diagnostic:"none",captions:true});
    observe();
    if(draw%120===0)status.textContent=arm+" tick "+tick;
  }
  out.finish={tick,draw,ms:now(),currentTime:audio.currentTime,state:audio.state,rate:audio.sampleRate,
    loader:loader.stats(),retained:getRetainedAudioPackCount(),transfers:getWatchedAudioTransfers(),peakRetained:retained,peakPCM:pcm,
    pot:w.game.view.potDollars,peakDecode:peak,totalDecode:history.length,active};
  const streams=["deal","pace","player","man.Sal","man.Vince","man.Donnie"].map(k=>[k,table.engine.ctx.random.stream(k).save()]);
  const traces={events:table.set.game.night().events,sound:w.sound.events,seats:w.game.view.seats,streams};
  const generation=packsGeneration();
  sound.standUp();resetPackCaches();
  await new Promise(resolve=>setTimeout(resolve,350));
  out.reset={generation:generation+1===packsGeneration(),retained:getRetainedAudioPackCount(),
    watched:getWatchedAudioTransfers(),extraDecodes:history.length-out.finish.totalDecode,active,state:audio.state};
  await Promise.all(digests);
  out.decoded=history.filter(x=>targets.includes(x.id)||x.id==="decode-test");
  out.starts=meters.map(x=>x.row).filter(r=>targets.includes(r.decoded.id));
  out.decodeErrors=history.filter(x=>x.error||!x.id).length;
  out.ordered=await hash(history.map(r=>[r.id,r.n]));
  out.byPack={};
  for(const d of history){
    const g=out.byPack[d.n]??={count:0,first:[d.id,d.tick],encoded:0};
    g.count++;g.encoded+=d.bytes;g.last=[d.id,d.tick];
  }
  out.game=await sha(new TextEncoder().encode(game.join("")));
  out.observable=await sha(new TextEncoder().encode(stateRows.join("")));
  for(const [k,v] of Object.entries(traces))out[k]=await hash(v);
  await audio.close();
  await report();
}
async function prepare(){
  out.choice=await sound.prepare({deferLoad:true});
  if(out.choice.state!=="ready")throw Error(JSON.stringify(out.choice));
  const list=wordTimesList(LINE.keys(),id=>sound.lineTiming(id));
  useWordTimes(list);useWordlessStarts(list);
  void prefetchDeferredPacks("./","first-night",out.choice.set);
  sound.beginLoading();await sound.buttonReady();
  out.button=now();out.atButton=sound.parts().loader.stats();
  status.textContent="Ready "+arm;
  button.onclick=e=>run(e).catch(report);button.hidden=false;
}
prepare().catch(report);
