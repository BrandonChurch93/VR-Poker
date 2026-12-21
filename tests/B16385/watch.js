// Diagnostics only. No game inputs, explicit frames, clocks or page state changes.
(()=>{
  const ids=window.clipIds,wanted=new Set(Object.values(ids)),buffers=new WeakMap(),meters=[],images=new Set();
  const r={browser:navigator.userAgent,errors:[],inputs:[],decoded:[],starts:[],speech:{},frames:[],trace:[],gap:[],blocks:0,draws:0};
  let context,tap,posted=Promise.resolve(),ending=false,nextProgress=0,queued=false,lastDraw=null;
  const game=()=>window.vrPoker;
  const world=()=>game()?.state?.();
  const stamp=()=>({tick:world()?.tick??null,ac:context?.currentTime??null,ms:performance.now()});
  const post=async (what,body)=>{
    const response=await fetch("/witness/"+what,{method:"POST",body});
    if(!response.ok)throw Error(what+" "+response.status);
  };
  const fault=err=>{
    const message=String(err?.message||err).slice(0,280);
    if(r.errors.length<16){r.errors.push(message);void post("fault",JSON.stringify({message})).catch(()=>{});}
  };
  addEventListener("error",e=>fault(e.message));
  addEventListener("unhandledrejection",e=>fault(e.reason));
  addEventListener("webglcontextlost",()=>fault("webglcontextlost"),true);
  addEventListener("click",e=>r.inputs.push({target:e.target.id,trusted:e.isTrusted,activation:navigator.userActivation.isActive,...stamp()}),true);
  addEventListener("keydown",e=>{if(e.code==="KeyA")r.inputs.push({code:e.code,trusted:e.isTrusted,...stamp(),pending:world()?.game.pending?.what});},true);
  const connect=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(dest,...args){
    const answer=connect.call(this,dest,...args);
    if(!context&&dest===this.context.destination&&this instanceof WaveShaperNode){
      context=this.context;
      r.audio={name:this.constructor.name,stage:"branch parallel to AudioDestinationNode",rate:context.sampleRate,dest:dest.channelCount};
      context.audioWorklet.addModule("/tap.js").then(()=>{
        tap=new AudioWorkletNode(context,"witness",{numberOfInputs:1,numberOfOutputs:0,channelCountMode:"explicit",channelCount:2});
        tap.onprocessorerror=()=>fault("processorerror");
        tap.port.onmessage=({data:x})=>{
          if(ending)return;
          if(x.gap){r.gap.push(x.gap);return;}
          if(!r.blocks)r.firstFrame=x.first;
          r.blocks++;r.endFrame=x.first+x.data.byteLength/8;
          posted=posted.then(()=>post("pcm-"+x.first+".raw",x.data)).catch(fault);
        };
        connect.call(this,tap);
        r.tap=stamp();
      }).catch(fault);
    }
    return answer;
  };
  const decode=AudioContext.prototype.decodeAudioData;
  AudioContext.prototype.decodeAudioData=function(data,...args){
    const row={...stamp(),bytes:data.byteLength};
    const digest=crypto.subtle.digest("SHA-256",data).then(b=>{
      const sha=Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,"0")).join("");
      if(ids[sha]){row.sha=sha;row.id=ids[sha];r.decoded.push(row);}
    });
    return decode.call(this,data,...args).then(b=>{
      row.ready=stamp();row.samples=b.length;row.channels=b.numberOfChannels;
      buffers.set(b,{row,digest});return b;
    });
  };
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
    const hit=buffers.get(this.buffer),at=stamp();
    const answer=start.apply(this,args);
    if(hit)void hit.digest.then(()=>{
      if(!hit.row.id)return;
      const meter=this.context.createAnalyser();meter.fftSize=4096;
      const row={id:hit.row.id,...at,state:this.context.state,when:args[0]??0,offset:args[1]??0,peak:0};
      r.starts.push(row);connect.call(this,meter);meters.push({meter,row});
      this.addEventListener("ended",()=>{row.ended=stamp();},{once:true});
    });
    return answer;
  };
  const data=new Float32Array(4096);
  function measure(){
    for(const {meter,row} of meters){
      if(row.ended||row.signal)continue;
      meter.getFloatTimeDomainData(data);
      for(const sample of data)row.peak=Math.max(row.peak,Math.abs(sample));
      if(row.peak>.001)row.signal=stamp();
    }
  }
  function picture(canvas){
    const w=world();
    if(!w||!game().seated())return;
    r.draws++;lastDraw=stamp();
    const spoken=w.talk.speaking.find(s=>wanted.has(s.lineId));
    if(!spoken||w.tick-spoken.startTick<8||images.has(spoken.lineId))return;
    images.add(spoken.lineId);
    const pic={...lastDraw,line:spoken.lineId,spoken:{...spoken},size:[canvas.width,canvas.height],cost:game().stats()};
    r.frames.push(pic);
    canvas.toBlob(blob=>{if(blob)void post("pic-"+pic.tick+".png",blob).catch(fault);else fault("missing canvas");},"image/png");
  }
  for(const method of ["drawArrays","drawElements","drawElementsInstanced","drawArraysInstanced"]){
    const real=WebGL2RenderingContext.prototype[method];
    WebGL2RenderingContext.prototype[method]=function(...args){
      const value=real.apply(this,args);
      if(!queued&&!ending&&this.canvas.id==="view"){
        queued=true;queueMicrotask(()=>{queued=false;picture(this.canvas);});
      }
      return value;
    };
  }
  async function finish(){
    ending=true;
    const w=world();
    r.end={...stamp(),pot:w.game.view?.potDollars,seed:w.seed,mode:w.mode,seated:game().seated(),lastDraw};
    r.built=game().drawn();
    r.events=game().events().filter(x=>x.kind==="line"&&x.action==="play");
    await posted;
    await post("receipt",JSON.stringify(r));
    document.body.dataset.receipt="done";
  }
  const poll=()=>{
    if(ending)return;
    requestAnimationFrame(poll);
    const v=game();
    if(!v?.seated?.())return;
    const w=world();
    measure();
    for(const s of w.talk.speaking)if(wanted.has(s.lineId)&&!r.speech[s.lineId])r.speech[s.lineId]={...s,seen:stamp()};
    if(!r.ante&&w.game.pending?.what==="ante"&&w.game.pending.actor==="You"){
      r.ante=stamp();document.body.dataset.ante="yes";
    }
    if(w.tick>=nextProgress){
      const log={...stamp(),draws:r.draws,blocks:r.blocks,lines:r.starts.map(x=>x.id),lastDraw};
      r.trace.push(log);nextProgress+=300;void post("progress",JSON.stringify(log)).catch(fault);
    }
    if(w.tick>=5550)void finish().catch(fault);
  };
  requestAnimationFrame(poll);
})();
