// Invoked on the one-element CDP query result. The returned object stays in
// this page via its CDP objectId. No global bindings, source hooks or files.
export async function install(code){
  if(this.length!==1)throw Error("guard not unique");
  const guard=this[0],ctx=guard.context;
  if(ctx.sampleRate!==48000||ctx.state!=="running")throw Error("wrong clock");
  const url=URL.createObjectURL(new Blob([code],{type:"text/javascript"}));
  await ctx.audioWorklet.addModule(url);
  const meter=new AudioWorkletNode(ctx,"b16645",{numberOfInputs:1,numberOfOutputs:0});
  guard.connect(meter);
  const blocks=[],frame=()=>Math.round(ctx.currentTime*ctx.sampleRate);
  let ack,broken=false;
  meter.onprocessorerror=()=>broken=true;
  meter.port.onmessage=({data:m})=>{
    if("flag" in m)ack(m.at);
    else blocks.push(m);
  };
  const switchRun=flag=>new Promise(resolve=>{
    ack=resolve;
    meter.port.postMessage(flag);
  });
  const wait=async count=>{
    const start=performance.now();
    while(blocks.length<count){
      if(broken||performance.now()-start>15000)throw Error("missing meter blocks");
      await new Promise(resolve=>setTimeout(resolve,20));
    }
  };
  function stats(x){
    let peak=0,sum=0,zeros=0;
    for(let i=0;i<x.length;i+=128){
      let p=0;
      for(let j=i;j<Math.min(x.length,i+128);j++){
        p=Math.max(p,Math.abs(x[j]));
        sum+=x[j]*x[j];
      }
      peak=Math.max(peak,p);
      if(p===0)zeros++;
    }
    return {n:x.length,rms:Math.sqrt(sum/x.length),peak,zeroChunks:zeros};
  }
  function inspect(){
    const begin=blocks[0].frame,end=blocks.at(-1).frame+128;
    const channels={},gaps=[];
    for(let i=0;i<blocks.length;i++){
      const b=blocks[i],want=i?blocks[i-1].frame+128:begin;
      if(b.frame!==want)gaps.push([want,b.frame]);
      const key=b.pair.map(a=>a.length).join("/")||"empty";
      channels[key]=(channels[key]??0)+1;
    }
    return {begin,end,count:blocks.length,channels,gaps,broken,tick:window.vrPoker.state().tick,
      state:ctx.state,rate:ctx.sampleRate,inputs:meter.numberOfInputs,outputs:meter.numberOfOutputs};
  }
  const stereo=()=>[0,1].map(side=>{
    const x=new Float32Array(blocks.length*128);
    blocks.forEach((b,i)=>x.set(b.pair[side],i*128));
    return x;
  });
  return {frame,async quiet(){
    await switchRun(true);await wait(120);await switchRun(false);
    const meta=inspect();
    if(meta.channels["128/128"]===meta.count)meta.sides=stereo().map(stats);
    blocks.length=0;
    return meta;
  },async arm(){
    await switchRun(true);await wait(1600);
    return inspect();
  },async acquire(before){
    const stop=frame()+153600;
    await wait(Math.ceil((stop-blocks[0].frame)/128));
    await switchRun(false);
    const meta=inspect();
    if(meta.channels["128/128"]!==meta.count||meta.broken)return {full:{meta}};
    const equal=[0,0],silent=[0,0],bad=[];
    for(let i=0;i<blocks.length;i++){
      const b=blocks[i],prev=blocks[i-1];
      const same=b.pair.map((side,k)=>Boolean(prev)&&side.every((v,j)=>v===prev.pair[k][j]));
      const zero=b.pair.map(side=>side.every(v=>v===0));
      for(let k=0;k<2;k++){if(same[k])equal[k]++;if(zero[k])silent[k]++;}
      if(prev&&b.frame!==prev.frame+128)bad.push({ordinal:i,frame:b.frame,same,zero});
    }
    meta.blockChecks={equal,silent,bad};
    const start=before-48000,stopFrame=before+48000;
    const at=blocks.findIndex(b=>b.frame===start);
    const local=blocks.filter(b=>b.frame>=start&&b.frame<stopFrame);
    const partialOK=at>=0&&local.length===750&&local.every((b,i)=>
      b===blocks[at+i]&&b.frame===start+128*i);
    const pair=stereo();
    blocks.length=0;
    const controls=[];
    // Decode local references only after the meter has stopped. Nothing is
    // played; these never reach an AudioNode. No PCM returned to the runner.
    for(const index of [2,1]){
      const file="audio/opus/sfx/coins.single."+index+".ogg";
      const response=await fetch(file);
      if(!response.ok)throw Error("missing reference");
      const data=await response.arrayBuffer();
      const sha256=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",data)),
        x=>x.toString(16).padStart(2,"0")).join("");
      const ref=await ctx.decodeAudioData(data);
      const mono=new Float64Array(ref.length);
      for(let c=0;c<ref.numberOfChannels;c++){
        const a=ref.getChannelData(c);
        for(let i=0;i<a.length;i++)mono[i]+=a[i]/ref.numberOfChannels;
      }
      controls.push({file,sha256,length:ref.length,rate:ref.sampleRate,channels:ref.numberOfChannels,mono});
    }
    const full=meta.gaps.length?{meta}:{meta,pair,controls,stats};
    const partial=partialOK?{meta:{begin:start,end:stopFrame,count:750,gaps:[],tick:meta.tick},
      pair:pair.map(x=>x.slice(at*128,at*128+96000)),controls,stats}:null;
    return {full,partial};
  }};
}
