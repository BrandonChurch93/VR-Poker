// Local browser integration test only. Run from / with Vite; no audio export.
import {startNight} from "../../src/capture/worldtake";
import {sound,createSound} from "../../src/sound/index";
import {useWordTimes} from "../../src/talk/captions";
import {LINE} from "../../src/talk/data";
import {wordTimesList} from "../../src/capture/wordtimes";
import {giveActFile} from "../../src/faces/acts";
import {readPerformance} from "../../src/faces/performance";

const ids=["cigar.draw","table.fingertap"];
const check=(ok,msg)=>{if(!ok) throw Error(msg)};
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const db=x=>x?+(20*Math.log10(x)).toFixed(2):null;
const peak=a=>a.reduce((m,x)=>Math.max(m,Math.abs(x)),0);

async function run(){
  const denied=createSound({makeAudio:()=>null});
  const failed=await denied.prepare();
  check(failed.state==="cannot-decode"&&!denied.sitDown()&&!denied.parts().player,"device");
  await sound.prepareList();
  useWordTimes(wordTimesList(LINE.keys(),id=>sound.lineTiming(id)));
  for(const id of ["F1.13","F1.44"]){
    const f=readPerformance(await (await fetch("/faces/"+id+".json")).json());
    check(f.silent,id);
    giveActFile(f);
  }
  const reports=[];
  for(const format of ["opus","mp3"]) for(const absent of [false,true]){
    const omitted=[];
    const page=createSound({async fetchBytes(url){
      if(format==="mp3"&&url.includes("opus/decode-test")) return null;
      if(absent&&ids.some(id=>url.includes("/sfx/"+id))){omitted.push(url);return null}
      const r=await fetch(url);
      if(!r.ok) return null;
      return r.arrayBuffer();
    }});
    const edges=new Map(),connect=AudioNode.prototype.connect,begin=AudioBufferSourceNode.prototype.start;
    AudioNode.prototype.connect=function(to,...rest){
      if(!edges.has(this)) edges.set(this,[]);
      edges.get(this).push(to);
      return connect.call(this,to,...rest);
    };
    const start=await page.prepare();
    check(start.set===(format==="opus"?"first":"second"),JSON.stringify(start));
    const {loader,audio,player}=page.parts();
    await loader.idle();
    const targets=new Map(),files=[];
    for(const id of ids){
      check(loader.pieces(id).length>0,id);
      for(const index of loader.pieces(id).keys()){
        const state=loader.fileState(id,index),buffer=loader.buffer(id,index);
        files.push([id,index,state]);
        check(state===(absent?"missing":"loaded")&&!!buffer!==absent,JSON.stringify(files));
        if(buffer) targets.set(buffer,{id,index});
      }
    }
    const {engine}=startNight({mode:"live",autoplay:true,preset:"night.first",seed:2});
    const w=engine.world,hits=[],events=[],meters=[];
    // Observe native nodes without replacing a signal path or altering any gain.
    const misses=[],paths=[];
    const find=(n,T,seen=new Set())=>{
      if(seen.has(n)) return;
      seen.add(n);
      if(n instanceof T) return n;
      for(const x of edges.get(n)??[]){
        const match=find(x,T,seen);
        if(match) return match;
      }
    };
    AudioBufferSourceNode.prototype.start=function(...args){
      const physical=targets.get(this.buffer);
      if(physical){
        const pan=find(this,PannerNode);
        check(pan?.panningModel==="HRTF","unplaced");
        const room=find(this,ConvolverNode);
        paths.push([find(pan,AudioDestinationNode)===audio.destination,
          !!room?.buffer&&find(room,AudioDestinationNode)===audio.destination]);
        const meter=audio.createAnalyser();
        meter.fftSize=16384;
        connect.call(pan,meter);
        const hit={...physical,tick:w.tick,offset:args[1]??0,
          input:db(peak(this.buffer.getChannelData(0))),dry:null};
        hits.push(hit);
        meters.push({hit,meter});
      }
      return begin.apply(this,args);
    };
    const scratch=new Float32Array(16384);
    function sample(){
      for(const {meter,hit} of meters){
        meter.getFloatTimeDomainData(scratch);
        const value=db(peak(scratch));
        if(value!==null) hit.dry=Math.max(value,hit.dry??-Infinity);
      }
    }
    try{
      const draw=()=>page.system.draw(w,{frame:-1});
      draw();
      check(audio.state==="suspended"&&!hits.length,"pre-seat");
      check(page.sitDown(),"seat");
      for(let i=0;i<100&&audio.state!=="running";i++) await wait(20);
      check(audio.state==="running","resume: "+audio.state);
      while(w.tick<11100&&!w.game.over){
        const n=w.sound.events.length;
        engine.step();
        for(const e of w.sound.events.slice(n)){
          check(!["F1.13","F1.44"].includes(e.id),"voice");
          if(ids.includes(e.id)) events.push([e.id,e.take,e.tick+1]);
        }
        const target=events.at(-1)?.[2]===w.tick;
        const before=target?player.stats().notLoaded:0;
        draw(); draw();
        if(target) misses.push(player.stats().notLoaded-before);
        // Step unrelated play rapidly. Give each genuine target its live time.
        if(!absent&&events.length&&w.tick-events.at(-1)[2]<100){
          await wait(17);
          if(w.tick%4===0) sample();
        } else if(w.tick%200===0) await wait(1);
      }
      sample();
      const {limiter,skipped,notLoaded}=player.stats();
      const row={format,absent,files,omitted,limiter,notLoaded,misses,paths,skipped:skipped.filter(x=>ids.includes(x.id)),events,hits};
      reports.push(row);
      document.body.textContent=JSON.stringify(reports);
      // B16997 scoped its counts to .13 and .44; this probe also observes a
      // standalone cigar.draw outside either .13 action. Require it separately.
      const expected=[
        [7249,7258,7267,7276,7285,7293],
        [9720],
        [10506,10529,10557,10880,10901,10929],
      ];
      check(JSON.stringify(events.map(e=>e[2]))===JSON.stringify(expected.flat())&&
        events.every(([id],i)=>id===ids[i<6?1:0]),"physical event schedule");
      check(JSON.stringify(hits.map(h=>[h.id,h.index,h.tick]))===JSON.stringify(absent?[]:events),"start parity");
      check(hits.every(h=>!h.offset&&h.dry!==null),"dry path");
      check(limiter==="on"&&paths.every(([dry,room])=>dry&&room),"graph");
      check(!absent||omitted.length>=files.length&&misses.every(n=>n>=1),"absent files");
    }finally{
      AudioNode.prototype.connect=connect;
      AudioBufferSourceNode.prototype.start=begin;
      page.standUp();
      await audio.close();
    }
  }
  document.body.textContent="PASS "+JSON.stringify({device:failed.state,reports});
}
document.body.innerHTML="<button>Run B17013</button>";
document.querySelector("button").onclick=()=>{
  document.body.textContent="Running";
  run().catch(e=>document.body.textContent="FAIL "+e.stack+" "+document.body.textContent);
};
