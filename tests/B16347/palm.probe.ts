import { createHash } from "node:crypto";
import { Vector3 } from "three";
import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { config, clockNumbers } from "../../src/core/config";
import { stillInputs } from "../../src/core/world";
import { TAKE_SLICES } from "../../src/capture/worldtake";
import { GRABS, jacketGrabAt } from "../../src/sound/jacket";
import { createSoundSystem } from "../../src/sound/system";
import { placeOf } from "../../src/sound/places";
import type { Manifest } from "../../src/sound/manifest";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, FakeBuffer, FakePanner } from "../../src/sound/testing/fake-audio";
// @ts-expect-error JavaScript command
import { listenerOf, mixTake, referenceDistanceM, soundLogOf, sourceTrackOf } from "../../tools/mix.mjs";
// @ts-expect-error JavaScript command
import { placeOf as split } from "../../tools/lib/mixer.mjs";
import { createEngine } from "../../src/core/engine";
import { makeSystems } from "../../src/core/systems";
import type { World, Vec3 } from "../../src/core/world";
import { HEAD_SUM as D } from "../../src/scenes/donnie/built/headdrawn";
import { HEAD_SUM as V } from "../../src/scenes/vince/built/headdrawn";
import { headPlanAt, trunkTurnAt } from "../../src/scenes/sal/built/headdrawn";
import { marksOf } from "../../src/scenes/sal/puppet/api";
import { registerSalHandSteps } from "../../src/scenes/sal/built/handsteps";
import type { BuiltSal } from "../../src/scenes/sal/built/man";
import { seatThree, type Man, type SeatedMen } from "../../src/scenes/men/nightwrists.tool";
import { jacketReachAt } from "../../src/scenes/men/jacketreach";
import { REACH, TOP_UP_STEPS } from "../../src/scenes/men/reach";
import { TABLE_GUARD_ROWS } from "../../src/scenes/men/tableguard.rows";
import { drawnOnMove } from "../../src/scenes/table/onmove";
import { readTheList } from "../../src/sound/testing/listread";

const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const up=new Vector3(0,1,0);
const names=["Donnie","Vince","Sal"] as const;
const markSteps={Donnie:5,Vince:6,Sal:10};
const clip=(m:Man)=>m.toLowerCase()+".action.top-up-his-money.1";
const say=(x:unknown)=>console.info("TOP",JSON.stringify(x));

// Only the game event is supplied. Use the normal game init, system order,
// table, stamp writer, real puppet responses, clocks, sound log and list.
function fixture(who:Man, at:number, old:number) {
  const {systems}=makeSystems({config,playerByHands:false});
  const engine=createEngine({seed:17,mode:"capture",config,systems:systems.map(s=>s.name!=="game"?s:{
    ...s,step(w:World,_i:unknown,t:number){
      w.game.happenings=t===at ? [{kind:"man_tops_up",tick:t,hand:1,man:who,
        dollars:config.game.menTopUp,firstTonight:true}]:[];
    },
  })});
  const w=engine.world;
  let n=0;
  w.things.list=w.things.list.filter(t=>t.owner!==who || (t.kind!=="roll" && (t.kind!=="stack" || n++<old)));
  let grab=-1;
  const states:World[]=[];
  while(w.tick<at+130 && (grab<0 || w.tick<=grab)){
    engine.step(1);
    const s=w.men[who];
    if(s.action!=="top up") continue;
    if(grab<0) grab=marksOf(s,who).find(m=>m.mark==="grab")!.tick;
    if(w.tick<=grab) states.push(structuredClone(w));
  }
  const rows=w.sound.events.filter(e=>e.action==="play" && e.id==="money.jacket");
  const f=states.at(-1)!;
  if(!f || !rows.length) throw Error(JSON.stringify({who,at,grab,action:w.men[who].action,rows}));
  const s=f.men[who];
  const group=f.things.list.filter(t=>t.data.mvSeat===who && t.data.mvKind==="top_up" && t.data.mvSince===s.actionSince);
  const stripped=w.sound.events.map(e=>rows.includes(e)?{...e,at:null}:e);
  say({who,at,old,grab,rows,since:s.actionSince,until:s.actionUntil,count:group.length,stamp:group[0]?.data,
    handR:s.handR,nonPosition:hash({...w,sound:{events:stripped}})});
  expect(rows.map(r=>[r.tick,r.source])).toEqual([[grab,"seat:"+who]]);
  expect(group.length).toBe(20);
  expect(f.tick).toBe(grab);
  say({who,grab,look:s.lookAt,target:s.lookPoint,lookSince:s.lookSince,cut:s.cut,action:s.action,
    actor:s.variant,carried:s.carried.length,gesture:s.gesture?.id,stamps:group.map(a=>[a.data.mvNth,a.data.mvFirst])});
  return {who,at,old,states,f,row:rows[0],ctx:engine.ctx};
}

type Run=ReturnType<typeof fixture>;
const publicMark=(w:World,run:Run)=>{
  const copy=structuredClone(w);
  createSoundSystem({gameSounds:false}).step(copy,stillInputs(copy.tick,config),copy.tick,run.ctx);
  return copy.sound.events.filter(e=>e.tick===copy.tick && e.id==="money.jacket" && e.action==="play");
};

function controls(run:Run){
  const {f,row,who}=run,seat=placeOf(row.source,f,config);
  const direct=(w:World)=>jacketGrabAt(w,"seat:"+who,config,4);
  expect.soft(direct(f)).toEqual(row.at);
  expect.soft(direct({...f,tick:f.tick-1})).toBeNull();
  expect.soft(direct({...f,tick:f.tick+1})).toBeNull();
  expect.soft(jacketGrabAt(f,"seat:You",config,4)).toBeNull();
  expect.soft(jacketGrabAt(f,"seat:"+who,config,3)).toBeNull();
  const bad=[{mvCut:f.tick},{mvSince:f.tick},{mvFirst:0},{mvKnown:0},{mvKind:"push"},
    {mvAction:"idle"},{mvSeat:"You"},{mvUntil:f.tick},{mvVariant:1},{mvArgs:"[1]"},
    {mvFromHand:false},{mvNth:1},{mvOf:19},{mvAlone:true}];
  for(const patch of bad) {
    const w=structuredClone(f);
    const a=w.things.list.find(t=>t.data.mvSeat===who && t.data.mvKind==="top_up" && t.data.mvNth===0)!;
    Object.assign(a.data,patch);
    expect.soft(direct(w)).toBeNull();
    expect.soft(publicMark(w,run).map(e=>[e.source,e.at])).toEqual([[row.source,seat]]);
  }
  for(const patch of [{cut:true},{gesture:{cue:f.tick,until:f.tick+1,id:"test"}},{variant:1},
    {action:"idle"},{actionUntil:f.tick},{args:[1]}]){
    const w=structuredClone(f);
    Object.assign(w.men[who],patch);
    expect.soft(direct(w)).toBeNull();
  }
  if(who==="Sal"){
    const w=structuredClone(f);
    w.men.Sal.lookPoint=[1,1,-.55];
    expect.soft(direct(w)).toBeNull();
  }
}

async function audioCheck({f,row,who}:Run){
  const clock=clockNumbers(),audio=new FakeAudio();
  const list:Manifest=JSON.parse(readFileSync("public/audio/manifest.json","utf8"));
  const player=createPlayer({audio,clock,config,loader:{
    want(){},release(){},pieces:id=>list.items[id]?.pieces??[],fileState:()=>"loaded",
    buffer(id,i=0){return new FakeBuffer(1,Math.round(48000*list.items[id].pieces[i].seconds),48000,"opus");},
  }});
  await player.resume();
  const live:World={...f,mode:"live",tick:f.tick+1,sound:{events:[row]}};
  player.sync(live);
  const pan=audio.made.find((n):n is FakePanner=>n instanceof FakePanner && audio.starts[0]?.reaches(n));
  expect.soft(pan?.at).toEqual(row.at);
  audio.currentTime=.1;
  player.sync({...live,tick:live.tick+6});
  expect.soft(pan?.at).toEqual(row.at);
  const slices=Object.fromEntries(TAKE_SLICES.map(s=>[s,[[0,f[s]]]]));
  const take={format:"vr-poker-world-take",version:1,mode:"capture",preset:"night.first",seed:f.seed,clock,
    ticks:36,startTick:f.tick,sound:[row],soundCount:[[0,0],[1,1]],slices,autoplay:true,cards:null,
    line:null,captions:true,script:[],disturbances:[],standIns:[]};
  const [heard]=soundLogOf(take);
  expect.soft(heard).toEqual({...row,tick:0});
  expect.soft(sourceTrackOf(take,config)(heard)).toBeNull();
  const mix=mixTake(take,config,{shipped:true,reverb:false});
  const h=listenerOf(take,config,true)(0),a=split(row.at,h.p,referenceDistanceM,"page",h.q);
  let err=0,samples=0;
  for(let i=0;i<mix.left.length;i++){
    const l=mix.left[i],r=mix.right[i],power=Math.hypot(l,r);
    if(power<=1e-6) continue;
    err=Math.max(err,Math.abs(l*a.right-r*a.left)/power);
    samples++;
  }
  say({who,grab:f.tick,live:pan?.at,offline:heard.at,samples,err,used:mix.used});
  expect.soft(samples).toBeGreaterThan(500);
  expect.soft(err).toBeLessThan(3e-7);
  expect.soft(mix.played).toHaveLength(1);
}

function readRig(seated:SeatedMen,who:Man) {
  const m=seated.men[who], root=m.root;
  const xyz=(name:string)=>root.getObjectByName(name)!.getWorldPosition(new Vector3());
  const palm=()=>xyz("hand_R").lerp(xyz("middle_1_R"),.5);
  (m as unknown as {pose(name:string,step:number):void}).pose(clip(who),markSteps[who]);
  root.updateMatrixWorld(true);
  const local=(v:Vector3)=>root.worldToLocal(v.clone());
  const c=local(xyz("chest")),w=local(xyz("hand_R")),p=local(palm());
  const arm=w.clone().sub(c),half=p.clone().sub(w);
  expect.soft(arm.distanceTo(new Vector3(...GRABS[who].arm))).toBeLessThan(1e-7);
  expect.soft(half.distanceTo(new Vector3(...GRABS[who].half))).toBeLessThan(1e-7);
  say({who,tier:seated.tier,arm:arm.toArray(),half:half.toArray(),raw:palm().toArray()});
  return {m,root,palm,arm,half};
}

function probe(seated:SeatedMen,rig:ReturnType<typeof readRig>,run:ReturnType<typeof fixture>,look:number) {
  const {who,f,row}=run, {m,root,palm,arm,half}=rig;
  const world=structuredClone(f),s=world.men[who],t=f.tick;
  const sum=who==="Vince"?V:D;
  if(look!==0) {
    const aim:Vec3=who==="Sal"?[look,1,-.55]:[who==="Donnie"?.6:-.6,1,look];
    s.lookAt=null; s.lookSince=0; s.lookUntil=t+12;
    s.lookFromEyes=s.lookFromShoulders=s.lookFromStand=null;
    s.lookPoint=s.lookFromPoint=aim;
  }
  const draw=m.drawAt(world,t);
  root.updateMatrixWorld(true);
  const actual=palm();
  const {chest,yaw,riseM}=who==="Sal"?trunkTurnAt(world,t,config):sum.trunkAt(world,t,config);
  const plan=who==="Sal"?headPlanAt(s,t,config):null;
  const laid=plan?plan.now:sum.laidAt(world,t,config);
  const name=clip(who),step=markSteps[who];
  const share=who==="Sal"?0:1-(TOP_UP_STEPS[name][0]-step)/REACH.easeSteps;
  const guard=TABLE_GUARD_ROWS[name]?.steps[step] ?? [0,0,0];
  const into=jacketReachAt(name,step) ?? [0,0,0];
  const angle=root.rotation.y;
  const lift=who==="Donnie"?Math.max(0,riseM):riseM;
  const start=arm.clone().applyAxisAngle(up,yaw).addScaledVector(up,lift);
  const end=arm.clone().add(new Vector3().fromArray(into));
  const expected=start.lerp(end,share).add(new Vector3().fromArray(guard))
    .add(half.clone().applyAxisAngle(up,yaw*(1-share))).applyAxisAngle(up,angle).add(new Vector3(...chest));
  const error=expected.distanceTo(actual)*1000;
  const group=world.things.list.filter(a=>a.data.mvKind==="top_up" && a.data.mvSeat===who && a.data.mvSince===s.actionSince);
  const hidden=group.filter(a=>drawnOnMove(world,a,t)?.hidden).length;
  say({who,tier:seated.tier,t,old:run.old,look,step:draw.now?.step,laid:laid.step,base:plan?.base?.name,chain:plan?.chain.length,
    yaw,riseM,share,hidden,actual:actual.toArray(),calibrationMm:error,cueMm:actual.distanceTo(new Vector3(...row.at!))*1000});
  expect.soft(draw.now?.name).toBe(name);
  expect.soft(draw.now?.step).toBe(step);
  expect.soft(laid.step).toBe(step);
  expect.soft(hidden).toBe(20);
  const before=hash(world),anchor=jacketGrabAt(world,"seat:"+who,config,4);
  expect.soft(hash(world)).toBe(before);
  const rows=publicMark(world,run);
  const fallback=who==="Sal" && look!==0;
  const target=fallback?placeOf("seat:Sal",world,config):anchor;
  expect.soft(rows.map(e=>[e.source,e.at])).toEqual([[row.source,target]]);
  expect.soft(share).toBe(GRABS[who].share);
  const cueError=anchor?actual.distanceTo(new Vector3(...anchor))*1000:null;
  say({who,tier:seated.tier,t,look,anchor,fallback,target,cueError});
  if(fallback){
    expect.soft(anchor).toBeNull();
    expect.soft(target?.[1]).toBe(config.seat.tableHeightM);
    // Keep the red: both t60 side looks missed by >11mm on each tier.
    if(t===60) expect.soft(error).toBeGreaterThan(10);
    else expect.soft(error).toBeLessThan(5);
  } else {
    expect.soft(error).toBeLessThan(5);
    expect.soft(cueError??Infinity).toBeLessThan(5);
    if(look===0) expect.soft(anchor).toEqual(row.at);
  }
  if(look===0) expect.soft(actual.distanceTo(new Vector3(...row.at!))*1000).toBeLessThan(5);
  return actual;
}

it("checks the single grab against both built tiers on fresh, irregular and sequential draws",async()=>{
  await readTheList();
  const runs=names.flatMap(who=>[fixture(who,18,0),fixture(who,134,2)]);
  for(const r of runs) controls(r);
  for(const tier of ["rough","film"] as const){
    const seated=await seatThree(tier);
    const off=registerSalHandSteps(seated.men.Sal as unknown as BuiltSal,config);
    try {
      for(const who of names) {
        const rig=readRig(seated,who);
        for(const r of runs.filter(a=>a.who===who).reverse()){
          const direct=probe(seated,rig,r,0);
          for(const aim of [-1,1]) probe(seated,rig,r,aim);
          for(const f of r.states) rig.m.drawAt(f,f.tick);
          rig.root.updateMatrixWorld(true);
          const seekMm=direct.distanceTo(rig.palm())*1000;
          say({who,tier,t:r.f.tick,seekMm});
          expect.soft(seekMm).toBeLessThan(.01);
        }
      }
    } finally { off(); seated.leave(); }
  }
  for(const r of runs) await audioCheck(r);
},150000);
