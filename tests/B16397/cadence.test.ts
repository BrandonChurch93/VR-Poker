import {readFileSync} from "node:fs";
import {it,expect} from "vitest";
import {config,clockNumbers} from "../../src/core/config";
import {createEngine} from "../../src/core/engine";
import {makeSystems} from "../../src/core/systems";
import type {System,World,Vec3,Thing} from "../../src/core/world";
import type {GameEvent,SeatName} from "../../src/game/events";
import {showsSystem} from "../../src/scenes/table";
import {makeMoney,pushToPot,potOf} from "../../src/scenes/table/money";
import {stampMen,forgetSteps,forgetNoSteps} from "../../src/scenes/table/handsteps";
import {stepPaths} from "../../src/scenes/table/cards";
import {drawnOnMove} from "../../src/scenes/table/onmove";
import {joinFromDisk} from "../../src/scenes/sal/built/testing";
import {seatSal} from "../../src/scenes/sal/built/man";
import {registerSalHandSteps} from "../../src/scenes/sal/built/handsteps";
import {createPlayer} from "../../src/sound/player";
import {followedRake} from "../../src/sound/rake-follow";
import {FakeAudio,FakePanner,fakeFile} from "../../src/sound/testing/fake-audio";
import type {Manifest} from "../../src/sound/manifest";

const clock=clockNumbers(),hz=clock.tickHz, first=200, since=first+3, id="money.rake";
const pieces=(JSON.parse(readFileSync("public/audio/manifest.json","utf8")) as Manifest).items[id].pieces;
const dist=(a:Vec3,b:Vec3)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const center:Vec3=[0,config.seat.tableHeightM,0];
async function ear(delay:number) {
  const audio=new FakeAudio(),startPositions:(Vec3|undefined)[]=[];
  const source=audio.createBufferSource.bind(audio);
  audio.createBufferSource=()=>{
    const s=source(),start=s.start.bind(s);
    s.start=(when=0,offset=0)=>{
      startPositions.push(audio.made.find((p):p is FakePanner=>p instanceof FakePanner&&s.reaches(p))?.at);
      start(when,offset);
    };
    return s;
  };
  let release!:()=>void,requests=0,decoded=false;
  const gate=new Promise<void>(r=>{release=r;});
  const buffers=Promise.all(pieces.map(async piece=>{
    await gate;
    return audio.decodeAudioData(fakeFile("opus",piece.seconds,2));
  }));
  const ready:Awaited<typeof buffers>=[];
  const finish=async()=>{release();ready.push(...await buffers);decoded=true;};
  if(!delay)await finish();
  const player=createPlayer({audio,clock,config,loader:{
    want(){},release(){},async demand(name){if(name===id){requests++;await buffers;}},
    fileState:name=>name===id?(decoded?"loaded":"waiting"):"absent",
    pieces:name=>name===id?pieces:[],
    buffer:(name,n=0)=>name===id?ready[n]:undefined,
  }});
  await player.resume();
  return {audio,player,finish,startPositions,requests:()=>requests,
    at:()=>audio.made.find((p):p is FakePanner=>p instanceof FakePanner && !!audio.starts[0] &&
      audio.starts[0].reaches(p)&&p.reaches(audio.destination))?.at};
}

// The real engine publishes T+1, including on the draws we deliberately omit.
// Controlled game announcement, delayed action and transient identity faults.
// Real table payout (showsSystem), paths, stamps, sound system, player and giver.
async function check(name:string,delay:number) {
  forgetSteps();forgetNoSteps();
  const winners:SeatName[]=name==="pull"?["Sal"]:name==="split"?["You","Vince"]:["You"];
  const cue=since+(name==="pull"?6:11)*hz/clock.puppetStepHz;
  const live=await ear(delay);
  let stacks:Thing[]=[],last:Vec3=[...center],seal=false;
  const prev=new Map<string,Vec3>();
  const setup:System={slot:"game",name:"fixture",
    init(w){
      for(const s of ["You","Sal","Donnie","Vince"] as const){
        makeMoney(w.things,s,6,0);
        pushToPot(w.things,s,2,1,clock);
      }
      stacks=potOf(w.things);
    },
    step(w,_input,t){
      w.game.happenings=t===first-1?[{kind:"pot_pushed",tick:t,hand:1,to:winners} as GameEvent]:[];
      if(t===since)Object.assign(w.men.Sal,{action:name==="pull"?"pull in the pot":"push the pot",actionSince:t,
        variant:0,args:name==="pull"?[]:winners,actionUntil:t+160});
      if(name==="cut"&&t===cue+7)Object.assign(w.men.Sal,{action:"idle",actionSince:t});
      stampMen(w.things.list,w.men,t,hz,hz/clock.puppetStepHz);
      stepPaths(w.things,t);
      if(name==="detach"&&t===cue+7)stacks[0].heldBy="left";
      if(name==="detach"&&t===cue+8)stacks[0].heldBy=null;
      if(name==="sealed"&&t===cue+25)stacks[0].heldBy="left";
      if(name==="sealed"&&t===cue+26)stacks[0].heldBy=null;
      if(name==="stamp"&&t===cue+7)stacks[0].data.mvSince=since-1;
      if(name==="stamp"&&t===cue+8)stacks[0].data.mvSince=since;
    }};
  const sound=makeSystems().systems.find(s=>s.name==="sound")!;
  const engine=createEngine({mode:"live",seed:1987,config,systems:[setup,showsSystem,sound],after(w){
    if(w.tick<cue)return;
    const now=w.tick-1;
    if(name==="split"||(["cut","detach","stamp"].includes(name)&&now>=cue+7)||
        (name==="sealed"&&now>=cue+25))seal=true;
    if(seal)return;
    const active:Vec3[]=[];
    for(const t of stacks){
      const d=drawnOnMove(w,t,w.tick);
      if(d?.hidden||t.heldBy!==null||t.where==="away")continue;
      const p:Vec3=[...(d?.p??t.p)],before=prev.get(t.id);
      if(before&&dist(before,p)>1e-6)active.push(p);
      prev.set(t.id,p);
    }
    if(now>=cue&&active.length)last=[0,1,2].map(i=>active.reduce((sum,p)=>sum+p[i],0)/active.length) as Vec3;
  }});
  const w=engine.world;
  const rows=()=>w.sound.events.filter(r=>r.id===id);
  const draw=(steps:number)=>{
    engine.step(steps);live.audio.advance(steps/hz);live.player.sync(w);
  };
  draw(cue);
  expect(rows()).toHaveLength(0);
  expect(stacks).toHaveLength(8);
  expect(stacks.every(t=>t.data.mvFirst===first && t.data.mvSince===since)).toBe(true);
  draw(1);
  expect(rows()).toHaveLength(1);
  const row=rows()[0],original=JSON.stringify(row);
  expect(row).toMatchObject({tick:cue,id,source:"table",at:center,key:null,loop:false,rate:1,offsetTicks:0});
  if(delay){
    expect(live.audio.starts).toHaveLength(0);
    expect(live.requests()).toBeGreaterThan(0);
    engine.step(delay);
    live.audio.advance(delay/hz);
    await live.finish();
    live.player.sync(w);
  }
  const start=live.audio.starts[0];
  console.log("START",JSON.stringify({name,delay,first,since,row,now:w.tick,requests:live.requests(),decoded:live.audio.decoded,
    started:start?.started,initial:live.startPositions[0],expected:last}));
  if(delay>15){
    expect(live.audio.starts).toHaveLength(0);draw(20);expect(live.audio.starts).toHaveLength(0);return;
  }
  expect(start.started?.offset).toBe(0);
  expect(start.buffer?.duration).toBe(pieces[row.take].seconds);
  const initial=live.startPositions[0]!;
  let worst=dist(initial,last),checked=0;
  const sample=()=>{
    const p=live.at()!,e=dist(p,last);
    const copied=followedRake(row,w);
    if(copied){
      const original=[...copied];
      copied[0]=123;
      expect(followedRake(row,w)).toEqual(original);
    }
    expect(followedRake({...row},w)).toBeUndefined();
    expect(followedRake(row,{...w,tick:w.tick-1})).toBeUndefined();
    expect(followedRake(row,{...w,sound:{events:[row]}})).toBeUndefined();
    console.log("PAN",JSON.stringify({name,tick:w.tick,expected:last,actual:p,e,seal}));
    worst=Math.max(worst,e);checked++;
  };
  sample();
  for(const n of [0,1,2,4,3,5,2,1,6,4,3,6,1,8,10]){
    draw(n);sample();
  }
  const duration=Math.round(start.buffer!.duration*hz);
  draw(cue+1+delay+duration-1-w.tick);sample();
  draw(2);
  expect(live.at()).toBeUndefined();
  expect(followedRake(row,w)).toBeUndefined();
  expect(live.audio.starts).toHaveLength(1);
  expect(rows().map(r=>JSON.stringify(r))).toEqual([original]);
  console.log("RESULT",JSON.stringify({name,delay,checked,worst,droppedAt:w.tick,seal}));
  expect.soft(worst,name+" pre-start and sync error in m").toBeLessThan(1e-9);
  return {original,checked,worst,initial,last};
}

it("follows through skipped draws and decoder waits without reviving stopped cohorts",async()=>{
  const sal=await joinFromDisk("rough");seatSal(sal,config);
  const off=registerSalHandSteps(sal,config);
  try{
    const push=await check("push",0);
    for(const [name,delay] of [["pull",12],["edge",15],["expired",16],["split",12],["detach",12],
      ["stamp",12],["cut",12],["sealed",0]] as const)await check(name,delay);
    expect(await check("push",0)).toEqual(push);
  }finally{off();}
},60000);
