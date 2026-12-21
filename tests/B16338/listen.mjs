import {sound} from "../../src/sound/index";
import {createPlayer} from "../../src/sound/player";
import {urlOfFile} from "../../src/sound/manifest";
import {config,clockNumbers} from "../../src/core/config";
import {wordTimesList} from "../../src/capture/wordtimes";
import {LINE} from "../../src/talk/data";
import {useWordTimes} from "../../src/talk/captions";
import {useWordlessStarts} from "../../src/faces/laugh-sound";
import {startNight,TAKE_SLICES} from "../../src/capture/worldtake";
import {createStage} from "../../src/capture/api";
import {TABLE} from "../../src/scenes/table/layout";

const seed=16339,preset="night.first",id="table.fingertap",limit=18000,span=240,rate=48000;
const bytes64=bytes=>{
  let s="";
  for(let n=0;n<bytes.length;n+=8192)s+=String.fromCharCode(...bytes.subarray(n,n+8192));
  return btoa(s);
};
const copy=x=>JSON.parse(JSON.stringify(x));
let take,api;
window.listen=async()=>{
  const list=await sound.prepareList(),clock=clockNumbers();
  if(!list||clock.tickHz!==60)throw Error("missing list or timing");
  const words=wordTimesList(LINE.keys(),k=>sound.lineTiming(k));
  useWordTimes(words);useWordlessStarts(words);
  const night=startNight({preset,seed,mode:"capture",autoplay:true,captions:true});
  const {engine,startTick}=night;
  if(startTick!==0)throw Error("not a fresh night");
  // Same 48 kHz stereo Web Audio destination and tick suspension strategy as
  // src/sound/testing/offline.ts; sync the entire actual world, not bare rows.
  const ctx=new OfflineAudioContext(2,(limit+span+60)*800,rate);
  const buffers=new Map(),files=[],starts=[],taps=[],pans=[];
  let current=0;
  const audio={
    get currentTime(){return ctx.currentTime},sampleRate:ctx.sampleRate,destination:ctx.destination,
    listener:ctx.listener,state:"running",resume:async()=>{},suspend:async()=>{},
    audioWorklet:ctx.audioWorklet,createWorkletNode:(name,options)=>new AudioWorkletNode(ctx,name,options)
  };
  for(const method of ["createGain","createBiquadFilter","createConvolver","createWaveShaper","createAnalyser","createChannelSplitter","createBuffer"])
    audio[method]=ctx[method].bind(ctx);
  const tags=new WeakMap();
  audio.createBufferSource=()=>{
    const node=ctx.createBufferSource(),start=node.start.bind(node);
    node.start=(...args)=>{
      const key=tags.get(node.buffer);
      if(key)starts.push({key,current,now:ctx.currentTime,args});
      return start(...args);
    };
    return node;
  };
  audio.createPanner=()=>{
    const node=ctx.createPanner(),at=[];
    ["X","Y","Z"].forEach((a,j)=>{
      const param=node["position"+a],set=param.setValueAtTime.bind(param);
      param.setValueAtTime=(v,t)=>{
        const r=set(v,t);at[j]=v;
        if(j===2&&taps.at(-1)?.observed===current)pans.push({current,t,at:[...at],model:node.panningModel});
        return r;
      };
    });
    return node;
  };
  const loader={pieces:k=>list.items[k]?.pieces??[],buffer:(k,n)=>buffers.get(k+"#"+n),
    fileState:(k,n)=>buffers.has(k+"#"+n)?"loaded":list.items[k]?"missing":"absent",
    lineTiming:k=>sound.lineTiming(k),want:()=>{},release:()=>{}};
  const player=createPlayer({audio,loader,config,clock});
  await player.limiterReady;
  await player.resume();
  let count=0,first=null;
  const slices=Object.fromEntries(TAKE_SLICES.map(k=>[k,[]])),soundCount=[],hands=[];
  async function sync(){
    const w=engine.world;
    current=w.tick;
    const rows=w.sound.events;
    for(;count<rows.length;count++){
      const row=rows[count];
      if(row.action!=="play")continue;
      if(row.id===id){
        if(first===null)first=row.tick;
        taps.push({row:copy(row),observed:current,action:w.men.Donnie.action,
          since:w.men.Donnie.actionSince,until:w.men.Donnie.actionUntil,
          listener:copy(w.hands.head),radius:row.at?Math.hypot(row.at[0],row.at[2]):null});
      }
      const pieces=loader.pieces(row.id);
      if(!pieces.length)continue;
      const n=((row.take%pieces.length)+pieces.length)%pieces.length,key=row.id+"#"+n;
      if(buffers.has(key))continue;
      const url=urlOfFile(list,"first",pieces[n].file,"audio/manifest.json");
      const f=await fetch(url);
      if(!f.ok)throw Error(url);
      const b=await ctx.decodeAudioData(await f.arrayBuffer());
      buffers.set(key,b); tags.set(b,key);
      files.push({key,url,frames:b.length,channels:b.numberOfChannels});
    }
    player.sync(w);
    if(taps.at(-1)?.observed===current)taps.at(-1).keys=player.sounding();
    if(first===null){
      hands.push([current,copy(w.hands)]);
      if(hands.length>24)hands.shift();
    }else{
      if(!slices.hands.length)slices.hands.push(...hands);
      for(const k of TAKE_SLICES)slices[k].push([current,copy(w[k])]);
      soundCount.push([current,rows.length]);
    }
  }
  await sync();
  let hold=ctx.suspend(1/60);
  const rendering=ctx.startRendering();
  for(let t=1;;t++){
    await hold;
    engine.step(1);
    await sync();
    if(t%600===0||t===first+1&&first!==null)console.log("tick",t,"first",first,"files",files.length);
    if(first!==null?t>=first+span:t>=limit||engine.world.game.over){
      await ctx.resume();break;
    }
    hold=ctx.suspend((t+1)/60);
    await ctx.resume();
  }
  const master=await rendering;
  if(first===null)throw Error("no first tap within limit");
  const lo=first-span,hi=first+span;
  const output=new Float32Array((hi-lo)*800*2);
  for(let c=0;c<2;c++){
    const source=master.getChannelData(c).subarray(lo*800,hi*800);
    for(let i=0;i<source.length;i++)output[i*2+c]=source[i];
  }
  const events=engine.world.sound.events;
  take={format:"vr-poker-world-take",version:1,preset,seed,mode:"capture",startTick,ticks:current,clock,
    autoplay:true,cards:null,line:null,captions:true,script:[],slices,sound:copy(events),soundCount,disturbances:[],standIns:[...night.set.standIns]};
  const targets=taps.filter(t=>t.since===taps[0].since);
  const picks=[targets[0],targets.at(-1)].map(t=>Math.ceil(t.observed/2));
  if(picks[0]===picks[1])picks[1]+=10;
  return {pcm:bytes64(new Uint8Array(output.buffer)),seed,preset,lo,hi,rate,first,picks,
    rail:{y:TABLE.feltY+TABLE.railRise,inner:TABLE.feltRadius,outer:TABLE.radius},
    taps,pans:pans.filter(p=>taps.some(t=>JSON.stringify(t.row.at)===JSON.stringify(p.at))),
    files,starts,stats:player.stats(),eventCount:events.length,windowRows:events.filter(e=>e.tick>=lo&&e.tick<hi)};
};
window.stage=async()=>{
  api=createStage({canvas:document.querySelector("canvas"),mode:"capture",tier:"rough",seed,preset,
    width:1280,height:720,view:"eyes",captions:true,diagnostic:"none"});
  await api.ready;
  await api.loadTake(take);
};
window.still=f=>{
  const png=api.still("eyes",f);
  const {men,format,sceneTier,hashes,plates,plateBoxes,mouths}=api.info();
  return {png,f,tick:f*2,men,format,sceneTier,hashes,plates,plateBoxes,mouths};
};
