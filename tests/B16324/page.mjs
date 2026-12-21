import {Quaternion} from "three";
import {startNight,worldAt} from "../../src/capture/worldtake";
import {config,clockNumbers} from "../../src/core/config";
import {scriptedHands} from "../../src/hands/sources/scripted";
import {tablePort} from "../../src/hands/table-port";
import {qFacing} from "../../src/hands/skeleton";
import {norm,sub} from "../../src/hands/math";
import {sound} from "../../src/sound/index";
import {createPlayer} from "../../src/sound/player";
import {wordTimesList} from "../../src/capture/wordtimes";
import {captionParts,useWordTimes} from "../../src/talk/captions";
import {LINE} from "../../src/talk/data";
import {createStage} from "../../src/capture/api";

const names={"E1.19":"Vince","E1.20":"Donnie","E1.21":"Sal"};
const ids=Object.keys(names);
const axes=["X","Y","Z"];
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const mm=(a,b)=>1000*Math.hypot(...a.map((x,i)=>x-b[i]));
const wait=ms=>new Promise(done=>setTimeout(done,ms));
const turn=(q,first)=>new Quaternion(...q).angleTo(new Quaternion(...first))*180/Math.PI;
let api,take;
window.observe=async r=>{
  take=r;
  const list=await sound.prepareList();
  if(!list) throw Error("missing list");
  useWordTimes(wordTimesList(LINE.keys(),id=>sound.lineTiming(id)));
  const clock=clockNumbers(), night=startNight({preset:"hand.whole",seed:1987,mode:"capture",autoplay:false});
  const {engine,startTick}=night;
  if(startTick!==2078||startTick!==r.startTick||clock.tickHz!==60) throw Error("unexpected clock or opening");
  const scripted=scriptedHands(config,tablePort,engine.ctx.random,[]);
  // phase7take --call-through --ranks opening only; no reach yet.
  night.setSource({name:"phase7.real-hands",gripBlend:1,at(tick,w){
    const inputs=scripted.at(tick,w), t=tick-startTick+1;
    const who=t<150?"Sal":t<300?"cash":t<428?"Vince":t<582?"Donnie":"Sal";
    const point=who==="cash"?w.things.list.find(x=>x.id==="stack.You.13").p:w.men[who].headDrawn.p;
    const target=new Quaternion(...qFacing(norm(sub(point,inputs.head.p)),[0,-1,0.0001])).normalize();
    if(["showdown","pot","none"].includes(w.game.view.stage)) target.setFromAxisAngle({x:1,y:0,z:0},-0.235);
    inputs.head={...inputs.head,q:new Quaternion(...w.hands.head.q).normalize().rotateTowards(target,Math.PI/100).toArray()};
    return inputs;
  }});
  const rows=r.sound.filter(e=>ids.includes(e.id));
  const captions=rows.map(({id})=>{
    const l=r.slices.talk.flatMap(([,t])=>t.started).find(x=>x.lineId===id);
    return {id,start:l.startTick,end:l.endTick,text:LINE.get(id).spoken,parts:captionParts(id,l.startTick,l.endTick)};
  });
  const mismatches={head:[],men:[],events:[]};
  const seenUI=[];
  function check(){
    const w=engine.world,original=worldAt(r,w.tick-startTick);
    if(!equal(w.hands.head,original.hands.head)) mismatches.head.push(w.tick);
    if(!equal(w.men,original.men)) mismatches.men.push(w.tick);
    if(!equal(w.sound.events.filter(e=>ids.includes(e.id)),original.sound.events.filter(e=>ids.includes(e.id)))) mismatches.events.push(w.tick);
    if(w.tick>=2397&&!equal(seenUI.at(-1)?.rows,original.ui.captions)) seenUI.push({tick:w.tick,on:original.ui.captionsOn,rows:original.ui.captions});
  }
  check();
  while(engine.world.tick<2397){ engine.step(1); check(); }
  const audio=new AudioContext({sampleRate:48000});
  const buffers={},starts=[],panners=[],events=[],ticks=[];
  for(const id of ids) {
    const response=await fetch("/audio/opus/"+list.items[id].pieces[0].file+".ogg");
    if(!response.ok) throw Error(id);
    buffers[id]=await audio.decodeAudioData(await response.arrayBuffer());
  }
  const loader={pieces:id=>list.items[id]?.pieces??[],buffer:id=>buffers[id]??null,
    fileState:id=>buffers[id]?"loaded":"absent",want:()=>{},lineTiming:id=>sound.lineTiming(id)};
  const make=audio.createPanner.bind(audio),source=audio.createBufferSource.bind(audio);
  audio.createPanner=()=>{
    const node=make(),log={node,values:[],times:[],writes:0};
    panners.push(log);
    axes.forEach((axis,i)=>{
      const param=node["position"+axis],set=param.setValueAtTime.bind(param);
      param.setValueAtTime=(v,t)=>{
        const answer=set(v,t);
        log.values[i]=v; log.times[i]=t; log.tick=engine.world.tick; log.writes++;
        return answer;
      };
    });
    return node;
  };
  audio.createBufferSource=()=>{
    const node=source(),start=node.start.bind(node);
    node.start=(...args)=>{
      const id=ids.find(k=>buffers[k]===node.buffer);
      if(id){
        const rec={id,tick:engine.world.tick,now:audio.currentTime,args,frames:node.buffer.length,channels:node.buffer.numberOfChannels};
        starts.push(rec);
        node.addEventListener("ended",()=>rec.ended=audio.currentTime);
      }
      return start(...args);
    };
    return node;
  };
  const player=createPlayer({audio,loader,config,clock});
  await player.resume();
  await player.limiterReady;
  if(audio.state!=="running") throw Error(audio.state);
  const origin=audio.currentTime;
  for(let tick=2397;tick<=2795;tick++){
    if(tick>2397){ engine.step(1); check(); }
    const w=engine.world;
    for(const row of w.sound.events) if(ids.includes(row.id)&&!events.some(e=>e.id===row.id)) events.push(row);
    player.sync({...w,sound:{events}});
    const now=audio.currentTime;
    const deadline=origin+(tick-2396)/60;
    while(audio.currentTime<deadline) await wait(Math.max(1,1000*(deadline-audio.currentTime)-1));
    const row=events.at(-1),index=panners.findLastIndex(p=>p.tick===tick);
    if(!row||index<0) continue;
    const {id}=row,head=w.men[names[id]].headDrawn;
    const {node,values,times}=panners[index];
    const read=axes.map(axis=>node["position"+axis].value);
    ticks.push({id,tick,index,now,write:[...values],times:[...times],read,readTime:audio.currentTime,
      mouth:[...head.mouth],q:[...head.q],center:[...head.p],ears:[...w.hands.head.q],
      forward:axes.map(axis=>audio.listener["forward"+axis].value)});
  }
  await wait(150);
  const stats=player.stats(),rate=audio.sampleRate;
  await audio.close();
  const results=ids.map(id=>{
    const series=ticks.filter(x=>x.id===id),first=series[0],row=rows.find(x=>x.id===id);
    const max=f=>series.length?Math.max(...series.map(f)):null;
    return {id,count:series.length,first:first?.tick,last:series.at(-1)?.tick,
      commandGapMm:max(x=>mm(x.write,x.mouth)),nativeGapMm:max(x=>mm(x.read,x.mouth)),
      nativeWithinOneMicron:series.filter(x=>mm(x.read,x.mouth)<0.001).length,
      fixedGapMm:max(x=>mm(row.at,x.mouth)),mouthTravelMm:max(x=>mm(x.mouth,first.mouth)),
      centerTravelMm:max(x=>mm(x.center,first.center)),turnDeg:max(x=>turn(x.q,first.q)),
      listenerDeg:max(x=>turn(x.ears,first.ears))};
  });
  return {ticks,results,stats,rate,starts,events,match:equal(events,rows),captions,seenUI,mismatches,
    nodes:panners.map(({node,writes})=>({type:node.constructor.name,model:node.panningModel,writes}))};
};
window.prepare=async()=>{
  api=createStage({canvas:document.querySelector("canvas"),mode:"capture",tier:"rough",seed:1987,
    preset:"hand.whole",width:1280,height:720,view:"eyes",captions:false,diagnostic:"none"});
  await api.ready;
  await api.loadTake(take);
};
window.picture=(man,tick)=>{
  const frame=(tick-take.startTick)/2,view=man+".close";
  const png=api.still(view,frame);
  const {men,sceneTier,format,mouths,plates,hashes}=api.info();
  return {png,frame,tick,view,men,sceneTier,format,mouths,plates,hashes};
};
