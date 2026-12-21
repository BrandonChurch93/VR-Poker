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
  },async finish(){
    const stop=frame()+153600;
    await wait(Math.ceil((stop-blocks[0].frame)/128));
    await switchRun(false);
    const meta=inspect();
    if(meta.channels["128/128"]!==meta.count||meta.gaps.length||meta.broken)return {meta};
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
    return {meta,pair,controls,stats};
  }};
}

// Entire analysis runs in the renderer. Compare equal-length searches in
// bed and event. FFT implements linear correlation with a reversed template.
export async function score(before,after){
  const {meta,pair,controls,stats}=await this.finish();
  if(!pair)return {meta};
  const n=144000,step=before-meta.begin;
  const width=Math.max(n,after-before+24000);
  if(step<width||step+width>pair[0].length)throw Error("unequal search room");
  function fft(r,j,inv=false){
    const size=r.length;
    for(let i=1,k=0;i<size;i++){
      let m=size>>1;
      for(;k&m;m>>=1)k^=m;
      k^=m;
      if(i<k){[r[i],r[k]]=[r[k],r[i]];[j[i],j[k]]=[j[k],j[i]];}
    }
    for(let len=2;len<=size;len*=2){
      const angle=(inv?2:-2)*Math.PI/len,C=Math.cos(angle),S=Math.sin(angle);
      for(let i=0;i<size;i+=len){
        let c=1,s=0;
        for(let k=i;k<i+len/2;k++){
          const h=k+len/2,x=c*r[h]-s*j[h],y=s*r[h]+c*j[h];
          r[h]=r[k]-x;r[k]+=x;j[h]=j[k]-y;j[k]+=y;
          const next=c*C-s*S;s=c*S+s*C;c=next;
        }
      }
    }
    if(inv)for(let k=0;k<size;k++){r[k]/=size;j[k]/=size;}
  }
  function match(x,t,origin){
    const m=t.length,size=2**Math.ceil(Math.log2(x.length+m));
    const blank=()=>new Float64Array(size);
    const a=blank(),b=blank(),c=blank(),d=blank();
    a.set(x);c.set(t.slice().reverse());
    fft(a,b);fft(c,d);
    for(let i=0;i<size;i++){
      const real=a[i]*c[i]-b[i]*d[i];
      b[i]=a[i]*d[i]+b[i]*c[i];a[i]=real;
    }
    fft(a,b,true);
    const power=new Float64Array(x.length+1);
    for(let i=0;i<x.length;i++)power[i+1]=power[i]+x[i]*x[i];
    const energy=t.reduce((sum,v)=>sum+v*v,0);
    let best=0,at=0;
    for(let i=0;i<=x.length-m;i++){
      const denom=Math.sqrt(energy*(power[i+m]-power[i]));
      const rho=denom>0?a[i+m-1]/denom:0;
      if(Math.abs(rho)>Math.abs(best)){best=rho;at=i;}
    }
    let dot=0;
    for(let i=0;i<m;i++)dot+=t[i]*x[at+i];
    const denom=Math.sqrt(energy*(power[at+m]-power[at]));
    const direct=denom>0?dot/denom:0;
    if(Math.abs(best-direct)>1e-7)throw Error("correlation arithmetic");
    return {rho:direct,frame:origin+at,fromBracket:origin+at-before,checks:x.length-m+1};
  }
  const diff=x=>Float64Array.from(x.subarray(1),(y,i)=>y-x[i]);
  const windows=[["bed",step-width],["event",step]];
  const sides=pair.map(x=>windows.map(([label,start])=>{
    const y=x.slice(start,start+width),origin=meta.begin+start;
    return {label,origin,...stats(y),bins:Array.from({length:10},(_,i)=>
      stats(y.slice(i*width/10,(i+1)*width/10)).rms),
      matches:controls.map(({mono,file})=>({file,raw:match(y,mono,origin),
        difference:match(diff(y),diff(mono),origin)}))};
  }));
  return {meta,before,after,width,controls:controls.map(({mono,...info})=>info),sides};
}
