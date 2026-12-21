import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {it,expect} from "vitest";
import {config,clockNumbers} from "../../src/core/config";
import {emptyWorld,type Vec3,type World,type SoundEvent} from "../../src/core/world";
import type {SeatName,GameEvent} from "../../src/game/events";
import {makeMoney,pushToPot,potTo,potOf} from "../../src/scenes/table/money";
import {stepPaths} from "../../src/scenes/table/cards";
import {stampMen,registerHandSteps,forgetSteps,forgetNoSteps} from "../../src/scenes/table/handsteps";
import {drawnOnMove} from "../../src/scenes/table/onmove";
import {seatSal,type BuiltSal} from "../../src/scenes/sal/built/man";
import {joinFromDisk} from "../../src/scenes/sal/built/testing";
import {registerSalHandSteps} from "../../src/scenes/sal/built/handsteps";
import {stepRake} from "../../src/sound/system";
import {createPlayer} from "../../src/sound/player";
import {createLoader} from "../../src/sound/loader";
import {FakeAudio,FakePanner,fakeFile,settle} from "../../src/sound/testing/fake-audio";
import {ctxOf,madeUpSite} from "../../src/sound/testing/night";
// @ts-expect-error command JS
import {soundLogOf,sourceTrackOf} from "../../tools/mix.mjs";
// @ts-expect-error command JS
import {voicesOf} from "../../tools/lib/mixer.mjs";

const clock=clockNumbers(), hz=clock.tickHz, first=400, id="money.rake";
const dist=(a:Vec3,b:Vec3)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const mean=(ps:Vec3[])=>[0,1,2].map(i=>ps.reduce((s,p)=>s+p[i],0)/ps.length) as Vec3;
const pieces=JSON.parse(readFileSync("public/audio/manifest.json","utf8")).items[id].pieces;
function pcm(file:string){
  const b=execFileSync("ffmpeg",["-v","error","-i",file,"-ac","1","-ar","48000","-f","f32le","pipe:1"]);
  return new Float32Array(b.buffer,b.byteOffset,b.length/4);
}
function level(pcm:Float32Array,t:number){
  const a=pcm.subarray(Math.floor(t*48000/hz),Math.floor((t+1)*48000/hz));
  return 10*Math.log10(a.reduce((s,x)=>s+x*x,0)/a.length);
}
async function live(){
  const site=madeUpSite({sounds:[id],lines:[],music:[]});
  const audio=new FakeAudio();
  site.manifest.items[id].pieces=pieces;
  site.files["audio/manifest.json"]=JSON.stringify(site.manifest);
  for(const p of pieces)for(const format of ["mp3","opus"])
    site.files["audio/"+format+"/"+p.file+(format==="mp3"?".mp3":".ogg")]=fakeFile(format,p.seconds,2);
  const loader=createLoader({fetchBytes:site.fetchBytes,decode:b=>audio.decodeAudioData(b),log:()=>{},now:()=>0});
  loader.begin();
  for(let i=0;i<40;i++)await settle();
  await loader.demand(id);
  const player=createPlayer({audio,loader,config,clock});
  await player.resume();
  return (w:World)=>{
    audio.advance(1/hz); player.sync(w);
    const r=w.sound.events[0];
    if(!r)return null;
    const s=audio.starts.find(x=>x.buffer===loader.buffer(id,r.take));
    const pan=audio.made.find(x=>x instanceof FakePanner && s?.reaches(x)) as FakePanner|undefined;
    if(s && !pan)throw Error("no connected panner");
    return pan?.at??null;
  };
}
type Frame={tick:number,active:string[],center:Vec3|null,live:Vec3|null,late:Vec3|null,poses:Record<string,Vec3>};
async function run(name:string,winners:SeatName[],sal:BuiltSal,decoded:Float32Array[]){
  forgetSteps();forgetNoSteps();
  const off=name==="mixed"?registerHandSteps("Vince",()=>null):registerSalHandSteps(sal,config);
  try{
    const w=emptyWorld(config,1987),ctx=ctxOf(w.seed),things=w.things;
    const now=await live(),late=await live();
    for(const seat of ["You","Vince","Donnie","Sal"] as const){
      makeMoney(things,seat,6,0);
      if(name!=="empty")pushToPot(things,seat,2,1,clock);
    }
    for(let t=1;t<first;t++)stepPaths(things,t);
    const pot=potOf(things);
    expect(pot.length).toBe(name==="empty"?0:8);
    expect(pot.every(t=>!t.data.path)).toBe(true);
    const seen=new Map<string,Vec3>(),frames:Frame[]=[],slices:unknown[]=[];
    let row:SoundEvent|undefined;
    for(let tick=first-1;tick<first+4*hz;tick++){
      w.tick=tick;
      w.game.happenings=tick===first-1?[{kind:"pot_pushed",tick,hand:1,to:winners} as GameEvent]:[];
      if(tick===first && pot.length){
        for(const seat of winners)potTo(things,seat,pot.length/winners.length,tick,clock,{seat:"Sal",kind:"pot"});
        if(name!=="alone")Object.assign(w.men.Sal,{action:winners.includes("Sal")?"pull in the pot":"push the pot",
          args:winners.includes("Sal")?[]:winners,actionSince:first,actionUntil:first+160,variant:0});
      }
      if(name==="cut"&&tick===first+12)Object.assign(w.men.Sal,{action:"idle",actionSince:tick});
      stampMen(things.list,w.men,tick,hz,hz/clock.puppetStepHz);
      stepPaths(things,tick);
      stepRake(w,ctx);
      row=w.sound.events[0];
      if(name==="detached" && row && tick===row.tick+9){
        pot[0].heldBy="left";pot[0].where="hand";pot[0].p=[-0.7,1,0.4];
      }
      const poses:Record<string,Vec3>={},active:string[]=[];
      for(const t of pot){
        if(t.heldBy!==null||t.where==="away")continue;
        const d=drawnOnMove(w,t,tick);
        if(d?.hidden)continue;
        const p:Vec3=[...(d?.p??t.p)],prev=seen.get(t.id);
        if(prev && dist(prev,p)>1e-6)active.push(t.id);
        poses[t.id]=p;seen.set(t.id,p);
      }
      w.tick=tick+1;
      const a=now(w),b=!row||tick>=row.tick+12?late(w):null;
      slices.push([tick-first+1,structuredClone(things)]);
      if(!row)continue;
      if(tick===row.tick)console.log(JSON.stringify({name,row,stamps:pot.map(t=>[t.id,t.owner,t.data])}));
      frames.push({tick,active,center:active.length?mean(active.map(k=>poses[k])):null,live:a,late:b,poses});
      if(tick-row.tick+1>=pieces[row.take].seconds*hz)break;
    }
    expect(w.sound.events).toHaveLength(1);
    if(!row)throw Error("no rake");
    const take={format:"vr-poker-world-take",clock,ticks:slices.length-1,startTick:first,sound:[row],slices:{things:slices}};
    const voice=voicesOf(soundLogOf(take),take.ticks,sourceTrackOf(take,config)).voices[0];
    const samples=decoded[row.take];
    expect(row.rate).toBe(1);expect(row.offsetTicks).toBe(0);
    expect(samples.length/48000).toBe(pieces[row.take].seconds);
    let moving=0,red=0,maxM=0,lateRed=0,liveFrames=0;
    for(const f of frames){
      const offAt=voice.track?.at(f.tick+1-first,voice.endTick)??voice.changes[0].at;
      const db=level(samples,f.tick-row.tick);
      if(f.live)liveFrames++;
      if(!f.center)continue;
      const error=dist(offAt,f.center);
      const both=f.live && dist(f.live,f.center)>.15 && error>.15;
      if(db>=-45){
        moving++;maxM=Math.max(error,maxM);
        if(both)red++;
        if(both && f.late && dist(f.late,f.center)>.15)lateRed++;
      }
      console.log(JSON.stringify({name,...f,offAt,db,error}));
    }
    console.log("RESULT",JSON.stringify({name,hz,clipFrames:frames.length,liveFrames,moving,red,lateRed,maxM}));
    expect(liveFrames).toBeGreaterThan(0);
    if(name==="empty")expect(moving).toBe(0);
    if(name==="cut")expect(pot.some(t=>t.data.mvCut===first+12)).toBe(true);
    if(name==="alone")expect(pot.some(t=>t.data.mvAlone===true)).toBe(true);
    if(name==="push"||name==="pull")expect.soft(red,"both players >150 mm away for at least 100 ms of moving, >= -45 dBFS frames").toBeLessThan(Math.ceil(hz*.1));
  }finally{off();}
}
it("compares only while the shipped piece plays",async()=>{
  const sal=await joinFromDisk("rough");seatSal(sal,config);
  const decoded=pieces.map((p:{file:string})=>pcm("public/audio/opus/"+p.file+".ogg"));
  console.log("seconds",decoded.map((x:Float32Array)=>x.length/48000));
  for(const name of ["push","pull","cut","split","detached","alone","mixed","empty"])
    await run(name,name==="pull"?["Sal"]:name==="split"?["You","Vince"]:["You"],sal as BuiltSal,decoded);
},90000);
