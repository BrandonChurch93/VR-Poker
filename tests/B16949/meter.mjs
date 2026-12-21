// Observe decode and source calls, forwarding arguments and return values unchanged.
// The three taps fan out into a zero-output worklet. Samples never leave the tab.
export function install(files){
  const decode=BaseAudioContext.prototype.decodeAudioData,connect=AudioNode.prototype.connect;
  const source=AudioBufferSourceNode.prototype,start=source.start,stop=source.stop;
  const decoded=new WeakMap(),edges=new WeakMap(),voices=new WeakMap(),chunks=[];
  const report=window.__report={decoded:[],starts:[],clocks:[],inputs:[],faults:[]};
  let output,ctx,meter,target,reference;
  const tick=()=>window.vrPoker?.state?.()?.tick;
  const hex=a=>Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,"0")).join("");
  for(const type of ["pointermove","pointerdown","pointerup","keydown","keyup"])
    addEventListener(type,e=>{if(e.target.id==="view")report.inputs.push([tick(),type,e.isTrusted,e.code??e.buttons])},true);
  BaseAudioContext.prototype.decodeAudioData=function(bytes,...rest){
    const n=bytes.byteLength,hash=files.some(f=>f.bytes===n)&&crypto.subtle.digest("SHA-256",bytes);
    const p=decode.call(this,bytes,...rest);
    if(hash)p.then(b=>{
      const r={bytes:n,tick:tick(),clock:this.currentTime,duration:b.duration,samples:b.length,rate:b.sampleRate};
      decoded.set(b,r);report.decoded.push(r);
      hash.then(h=>{r.sha256=hex(h);r.file=files.find(f=>f.sha256===r.sha256)?.file});
    },()=>{});
    return p;
  };
  AudioNode.prototype.connect=function(to,...args){
    const result=connect.call(this,to,...args);
    if(!edges.has(this))edges.set(this,[]);
    edges.get(this).push(to);
    if(to===this.context.destination&&this instanceof WaveShaperNode){output=this;ctx=this.context}
    return result;
  };
  const disconnect=AudioNode.prototype.disconnect;
  AudioNode.prototype.disconnect=function(...args){
    const result=disconnect.apply(this,args);
    if(!args.length)edges.delete(this);
    else if(typeof args[0]==="object")edges.set(this,(edges.get(this)||[]).filter(n=>n!==args[0]));
    return result;
  };
  function route(node,seen=new Set()){
    if(!node||seen.has(node))return null;
    seen.add(node);
    if(node===output)return [node,"destination"];
    for(const n of edges.get(node)||[]){
      const path=route(n,seen);if(path)return [node,...path];
    }
    return null;
  }
  source.start=function(...args){
    const info=decoded.get(this.buffer);
    if(info){
      const row={info,call:ctx.currentTime,tick:tick(),args,state:ctx.state,rate:this.playbackRate.value,loop:this.loop,stops:[]};
      voices.set(this,row);report.starts.push(row);
      this.addEventListener("ended",()=>{row.ended=ctx.currentTime;row.endTick=tick();row.endState=ctx.state},{once:true});
      if(meter&&!target&&files.some(f=>f.voice&&f.bytes===info.bytes)&&Math.abs(info.duration-4.62)<.05){
        try{
          const path=route(this);
          row.path=path?.map(n=>typeof n==="string"?n:n.constructor.name);
          const pan=path?.find(n=>n instanceof PannerNode);
          if(!pan)throw Error("no panner");
          reference=this.buffer.getChannelData(0).slice();
          connect.call(this,meter,0,0);connect.call(pan,meter,0,1);
          target=row;
        }catch(e){report.faults.push(String(e))}
      }
      row.forward=ctx.currentTime;
    }
    return start.apply(this,args);
  };
  source.stop=function(...args){
    voices.get(this)?.stops.push({args,clock:ctx.currentTime,tick:tick()});
    return stop.apply(this,args);
  };
  window.__arm=async()=>{
    if(!ctx||ctx.state!=="running")throw Error("not running");
    report.sampleRate=ctx.sampleRate;
    const code=`class Read extends AudioWorkletProcessor {
      process(inputs){
        const planes=inputs.map(ch=>{
          const mono=new Float32Array(128);
          for(const side of ch)for(let i=0;i<128;i++)mono[i]+=side[i]/ch.length;
          return mono;
        });
        this.port.postMessage([currentFrame,...planes]);
        return true;
      }
    } registerProcessor("read-only",Read);`;
    const url=URL.createObjectURL(new Blob([code],{type:"text/javascript"}));
    try{await ctx.audioWorklet.addModule(url)}finally{URL.revokeObjectURL(url)}
    meter=new AudioWorkletNode(ctx,"read-only",{numberOfInputs:3,numberOfOutputs:0});
    meter.port.onmessage=e=>chunks.push(e.data);
    meter.onprocessorerror=()=>report.faults.push("processor error");
    connect.call(output,meter,0,2);
    return {time:ctx.currentTime,state:ctx.state,rate:ctx.sampleRate,decoded:report.decoded};
  };
  let epoch;
  window.__advance=async([until,draw])=>{
    const v=window.vrPoker,w=v.state(),begin=w.tick;
    if(begin>until)throw Error("clock ahead");
    if(epoch!==undefined){
      const want=epoch+(until-6434)/60;
      while(ctx.currentTime<want){
        if(ctx.state!=="running")throw Error(ctx.state);
        await new Promise(done=>setTimeout(done,Math.max(1,(want-ctx.currentTime)*1000-2)));
      }
    }
    if(begin!==until)v.step(until-begin);
    if(w.tick!==until||w.seed!==877||w.mode!=="live"||w.hands.autoplay)throw Error("route diverged");
    if(until===6434)epoch=ctx.currentTime;
    if(draw){
      const r={until,wall:performance.now(),at:ctx.currentTime,state:ctx.state,bald:w.shop.hair.salBald,
        right:w.hands.right.holds,orders:w.shop.bought.map(o=>o.item)};
      if(epoch!==undefined)r.drift=r.at-epoch-(until-6434)/60;
      r.frames=window.__pump.step();r.after=ctx.currentTime;
      r.started=!!target;r.chunks=chunks.length;report.clocks.push(r);return r;
    }
  };
  window.__measure=()=>{
    const rate=ctx.sampleRate;
    report.finish={at:ctx.currentTime,state:ctx.state,blocks:chunks.length,tick:tick()};
    if(!target||!chunks.length)return report.finish;
    const first=chunks[0][0],n=chunks.at(-1)[0]+128-first;
    const [raw,pan,mix]=[0,1,2].map(()=>new Float32Array(n));
    const gaps=[];
    let next=first;
    for(const [at,a,b,c] of chunks){
      if(at!==next)gaps.push([next,at]);next=at+128;
      raw.set(a,at-first);pan.set(b,at-first);mix.set(c,at-first);
    }
    const nz=a=>a.findIndex(v=>Math.abs(v)>1e-6);
    const offset=nz(raw)-nz(reference);
    const count=reference.length;
    if(offset<0||offset+count>n||nz(raw)<0)throw Error("missing or truncated worklet input");
    const rms=(a,l,h)=>{
      let s=0;for(let i=l;i<h;i++)s+=a[i]*a[i];return Math.sqrt(s/(h-l));
    };
    const corr=(a,b,l,h,d,stride=1)=>{
      let aa=0,bb=0,ab=0;
      for(let i=l;i<h;i+=stride){aa+=a[i]*a[i];bb+=b[i+d]*b[i+d];ab+=a[i]*b[i+d]}
      return ab/Math.sqrt(aa*bb||1);
    };
    const end=offset+count;
    let lag=0,peak=-1;
    for(let d=0;d<=Math.round(rate*.015);d++){
      const c=corr(pan,mix,offset,end,d,12);
      if(c>peak){peak=c;lag=d}
    }
    const slice=(l,h)=>({from:(l-offset)/rate,to:(h-offset)/rate,source:rms(raw,l,h),panner:rms(pan,l,h),
      output:rms(mix,l+lag,h+lag),correlation:corr(pan,mix,l,h,lag)});
    const windows=[];
    for(let i=offset;i<end;i+=Math.round(rate*.5))windows.push(slice(i,Math.min(end,i+Math.round(rate*.5))));
    const sampleStart=(first+offset)/rate;
    report.metrics={gaps,first,blocks:chunks.length,rate,count,sampleStart,sampleEnd:sampleStart+count/rate,
      decodedCorrelation:corr(reference,raw,0,count,offset),lagSamples:lag,lagSeconds:lag/rate,
      mismatchedLag:corr(pan,mix,offset,end,Math.round(rate*.08)),overall:slice(offset,end),windows};
    return report.metrics;
  };
}
