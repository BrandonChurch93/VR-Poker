// B16720. Additive measurements for the browser, outside game code.
// Encoded-buffer identity: tools/packed-visit.mjs. Parallel first-sample
// meters: src/sound/testing/offline.ts liveFirstPlaced. No return audio.
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
const read=p=>readFileSync(resolve("dist",p));
const json=p=>JSON.parse(read(p));
const index=json(json("packs/manifest.json").audioIndex);
const items=json("audio/manifest.json").items;
export const assets=[];
for(const id of ["catch.palm","darts.board"]){
  for(const [take,piece] of items[id].pieces.entries()){
    for(const [codec,ext] of [["opus","ogg"],["mp3","mp3"]]){
      const path="audio/"+codec+"/"+piece.file+"."+ext;
      const range=index.entries[path];
      const payload=range?read(index.packs[range[0]]).subarray(range[1],range[1]+range[2]):read(path);
      if(!payload.equals(read(path)))throw Error("asset mismatch "+path);
      assets.push({path,id,take,piece:piece.id,pack:range?index.packs[range[0]]:null,
        offset:range?.[1],length:payload.length,sha256:createHash("sha256").update(payload).digest("hex")});
    }
  }
}
export function observe(assets){
  const audit={contexts:[],decodes:[],starts:[],faults:[],totalStarts:0};
  const ids=new WeakMap(), graph=new WeakMap(), writes=new WeakMap(), contexts=new WeakMap(), keep=[];
  Object.defineProperty(window,"__probe16720",{value:audit});
  const stamp=()=>({time:new Date().toISOString(),ms:performance.now()});
  const fault=e=>audit.faults.push({...stamp(),why:String(e)});
  const counter=`registerProcessor("visit16720",class extends AudioWorkletProcessor {
    constructor(){super();this.done=[false,false]}
    process(inputs){
      for(let k=0;k<2;k++){
        if(this.done[k])continue;
        const channels=inputs[k];
        let first=Infinity;
        const peaks=channels.map(ch=>{
          let p=0;
          for(let j=0;j<ch.length;j++){
            const a=Math.abs(ch[j]);
            if(a>0&&Number.isFinite(a)){p=Math.max(p,a);first=Math.min(first,j)}
          }
          return p;
        });
        if(first!==Infinity){
          this.done[k]=true;
          this.port.postMessage({point:k?"postHRTF":"source",frame:currentFrame+first,rate:sampleRate,peaks});
        }
      }
      return !(this.done[0]&&this.done[1]);
    }
  });`;
  function prepare(ctx){
    if(contexts.has(ctx))return;
    const info={...stamp(),rate:ctx.sampleRate,ready:false};contexts.set(ctx,info);audit.contexts.push(info);
    const url=URL.createObjectURL(new Blob([counter],{type:"text/javascript"}));
    ctx.audioWorklet.addModule(url).then(()=>{info.ready=true;info.readyAt=stamp()},fault);
  }
  const decode=BaseAudioContext.prototype.decodeAudioData;
  BaseAudioContext.prototype.decodeAudioData=function(raw,...args){
    let data,rec;
    try{
      prepare(this);
      if(assets.some(a=>a.length===raw.byteLength)){
        data=raw.slice(0);rec={length:data.byteLength,asked:stamp()};audit.decodes.push(rec);
        crypto.subtle.digest("SHA-256",data).then(d=>{
          rec.sha256=Array.from(new Uint8Array(d),n=>n.toString(16).padStart(2,"0")).join("");
          rec.match=assets.find(a=>a.sha256===rec.sha256)?.path??null;
        },fault);
      }
    }catch(e){fault(e)}
    const promise=decode.call(this,raw,...args);
    if(rec)promise.then(b=>{ids.set(b,rec);rec.decoded=stamp();rec.duration=b.duration;rec.channels=b.numberOfChannels;rec.frames=b.length},fault);
    return promise;
  };
  const connect=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(to,...args){
    const result=connect.call(this,to,...args);
    try{
      let edges=graph.get(this);
      if(!edges)graph.set(this,edges=[]);
      edges.push(to);
    }catch(e){fault(e)}
    return result;
  };
  const set=AudioParam.prototype.setValueAtTime;
  AudioParam.prototype.setValueAtTime=function(v,t){
    const result=set.call(this,v,t);
    writes.set(this,{v,t});
    return result;
  };
  function route(source,path=[]){
    if(path.includes(source)||path.length>6)return;
    const next=path.concat(source);
    if(source instanceof PannerNode)return next;
    for(const node of graph.get(source)??[]){
      const found=route(node,next);if(found)return found;
    }
  }
  function attach(src,p,rec){
    const ctx=src.context;
    if(!contexts.get(ctx)?.ready)return;
    const node=new AudioWorkletNode(ctx,"visit16720",{numberOfInputs:2,numberOfOutputs:1,outputChannelCount:[1]});
    const silent=ctx.createGain();silent.gain.value=0;
    node.port.onmessage=e=>rec.meters.push({...e.data,received:stamp()});
    node.onprocessorerror=()=>fault("meter error");
    connect.call(node,silent);connect.call(silent,ctx.destination);
    connect.call(src,node,0,0);if(p)connect.call(p,node,0,1);
    keep.push(node,silent);rec.observing=true;
  }
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
    let rec;
    try{
      const decoded=ids.get(this.buffer);
      if(decoded){
        const ctx=this.context,path=route(this),p=path?.at(-1);
        rec={decode:audit.decodes.indexOf(decoded),when:args[0],offset:args[1]??0,
          contextTime:ctx.currentTime,contextState:ctx.state,rate:ctx.sampleRate,
          chain:path?.map(n=>n.constructor.name),panner:p?.panningModel,
          scheduled:p?[p.positionX,p.positionY,p.positionZ].map(x=>writes.get(x)):null,
          downstream:p?graph.get(p)?.map(n=>n.constructor.name):null,meters:[],...stamp()};
        audit.starts.push(rec);attach(this,p,rec);
      }
    }catch(e){fault(e)}
    const result=start.apply(this,args);audit.totalStarts++;
    if(rec){
      rec.nativeReturned=true;
      try{
        rec.worldTick=window.vrPoker?.state?.()?.tick;
        this.addEventListener("ended",()=>{rec.ended={...stamp(),contextTime:this.context.currentTime}},{once:true});
      }catch(e){fault(e)}
    }
    return result;
  };
}
