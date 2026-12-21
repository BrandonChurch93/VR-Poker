import {measure,plan,runs} from "./math.mjs";
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
async function inspect(){
  const context=new OfflineAudioContext(2,240000,48000);
  const result={ua:navigator.userAgent,codecs:{}};
  let reference;
  for(const file of ["master.wav","proof.ogg","proof.mp3"]){
    const res=await fetch("./"+file,{cache:"no-store"});
    check(res.ok,"unavailable "+file);
    const buffer=await context.decodeAudioData(await res.arrayBuffer());
    const meta={rate:buffer.sampleRate,channels:buffer.numberOfChannels,frames:buffer.length};
    result.codecs[file]=meta;
    if(meta.rate!==48000||meta.channels!==2||meta.frames!==81600){
      meta.error="unexpected native framing, no trimming";continue;
    }
    const pair=[buffer.getChannelData(0),buffer.getChannelData(1)];
    if(!reference && file==="master.wav")reference=pair;
    check(reference,"no PCM reference");
    const {byView,diag,cuts}=measure(pair,reference);
    Object.assign(meta,{spread:byView.map(x=>x.spread),fold:byView[2],diag,cuts,scheduled:0,disconnected:0});
    for(const rows of Object.values(runs)){
      // Two parallel dry paths into native stereo and explicit speaker fold.
      // Destination clock never advances. Inspect accepted scheduling calls,
      // not their output. Disconnect before the next isolated scenario.
      const bus=context.createGain(),mono=context.createGain();
      mono.channelCount=1;mono.channelCountMode="explicit";mono.channelInterpretation="speakers";
      const sink=context.createChannelMerger(2);
      const split=context.createChannelSplitter(2);
      bus.connect(split);
      split.connect(sink,0,0);split.connect(sink,1,1);
      sink.connect(context.destination);bus.connect(mono);
      const nodes=[];
      for(const v of plan(rows)){
        const s=context.createBufferSource(),g=context.createGain();
        s.buffer=buffer;s.connect(g);g.connect(bus);
        check(s.playbackRate.value===1 && g.gain.value===1 && !s.loop,"unity/native");
        s.start(v.start/48000,v.offset/48000,v.length/48000);
        if(v.release<v.end){
          g.gain.setValueAtTime(1,v.release/48000);
          g.gain.linearRampToValueAtTime(0,(v.release+v.ramp)/48000);
          s.stop(v.end/48000);
        }
        nodes.push(s,g);meta.scheduled++;
      }
      for(const n of [...nodes,bus,split,sink,mono])n.disconnect();
      meta.disconnected+=nodes.length/2;
    }
  }
  check(context.state==="suspended" && context.currentTime===0,"no render allowed");
  return {...result,state:context.state,time:context.currentTime};
}
const out=document.querySelector("pre");
inspect().then(report=>{out.textContent=JSON.stringify(report,(_,v)=>typeof v==="number"?Number(v.toFixed(7)):v)})
  .catch(e=>{out.textContent="ERROR "+String(e)});
