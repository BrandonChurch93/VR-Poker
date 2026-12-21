import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { Mesh, Triangle, Vector3 } from "three";
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { makeSystems } from "../../src/core/systems";
import { stillInputs, type World, type Vec3 } from "../../src/core/world";
import { marksOf } from "../../src/scenes/sal/puppet/api";
import { headPlanAt } from "../../src/scenes/sal/built/headdrawn";
import { PLAN_BLEND_STEPS } from "../../src/scenes/sal/built/plan";
import { TRANSITION_BLEND_STEPS, type BuiltSal } from "../../src/scenes/sal/built/man";
import { registerSalHandSteps } from "../../src/scenes/sal/built/handsteps";
import { ownDrawnAt as donnie } from "../../src/scenes/donnie/built/played";
import { ownDrawnAt as vince } from "../../src/scenes/vince/built/played";
import { seatThree, type Man, type SeatedMen } from "../../src/scenes/men/nightwrists.tool";
import { drawnOnMove } from "../../src/scenes/table/onmove";
import { GRABS, jacketGrabAt } from "../../src/sound/jacket";
import { stampMen } from "../../src/scenes/table/handsteps";
import { REACH, TOP_UP_STEPS } from "../../src/scenes/men/reach";
import { createSoundSystem } from "../../src/sound/system";
import { placeOf } from "../../src/sound/places";
import { verifyStereo } from "./stereo";
import { readTheList } from "../../src/sound/testing/listread";

const names=["Sal","Vince","Donnie"] as const;
type Prior="idle"|"lean back"|"sip"|"puff his cigar";
const say=(data:object)=>console.info("HISTORY",JSON.stringify(data));
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const gap=(v:Vector3,p:Vec3)=>1000*v.distanceTo(new Vector3(...p));
const snapshot=(w:World):World=>JSON.parse(JSON.stringify(w));
const save=(key:string,x:object)=>{
  if(process.env.B16349_SAVE!=="1") return;
  mkdirSync("out/work/B16349-settled",{recursive:true});
  writeFileSync("out/work/B16349-settled/"+key+".json.gz",gzipSync(JSON.stringify(x),{level:9}));
};

// Same time/seed, different inbox at the preceding step. The puppet writes
// starts/variant/duration, before, cutOf and the two histories. No fake flags.
function pair(who:Man,old:number,prior:Prior,begin=60){
  const key=[who,old,prior.replaceAll(" ","-"),begin].join("-");
  const seed=31+old;
  const {systems}=makeSystems({config,playerByHands:false});
  const engine=createEngine({seed,config,mode:"capture",systems:systems.map(system=>system.name!=="game"?system:{
    ...system,step(w:World,_:unknown,t:number){
      w.game.happenings=t===begin-2?[{kind:"man_tops_up",man:who,dollars:config.game.menTopUp,firstTonight:true,hand:1,tick:t}]:[];
    },
  })});
  const w=engine.world;
  let piles=0;
  w.things.list=w.things.list.filter(a=>a.owner!==who || (a.kind!=="roll" && (a.kind!=="stack" || piles++<old)));
  w.men[who].nextBusinessAt=1000;
  const frames:World[]=[];
  let grab=begin+44,pre:World|undefined;
  while(w.tick<=grab){
    if(w.tick===8 && prior!=="idle")
      w.men[who].inbox.push({action:prior,args:prior==="lean back"?["pleased"]:[]});
    // The puppet writes T=tick+1 (system.ts:1034); at tick T the new
    // action has ALREADY begun. Keep the complete last world before it.
    if(w.tick===begin-1) pre=snapshot(w);
    if(w.tick>=begin-4) frames.push(snapshot(w));
    engine.step();
    const s=w.men[who];
    if(s.action==="top up") grab=marksOf(s,who).find(m=>m.mark==="grab")!.tick;
  }
  const f=frames.at(-1)!,s=f.men[who],p=pre!.men[who];
  const rows=w.sound.events.filter(e=>e.id==="money.jacket" && e.action==="play");
  const stacks=f.things.list.filter(a=>a.data.mvSeat===who && a.data.mvKind==="top_up" && a.data.mvSince===begin);
  const clean=w.sound.events.map(e=>rows.includes(e)?{...e,at:null}:e);
  const digest=hash({...w,sound:{...w.sound,events:clean}});
  say({key,seed,old,grab,pre:hash(pre),digest,prior:[p.action,p.variant,p.args,p.actionSince,p.actionUntil],
    start:[s.action,s.actionSince,s.actionUntil,s.lookAt,s.lookSince],cut:s.cut,cutOf:s.cutOf,before:s.before,
    short:s.befores,long:s.beforesLong,homing:s.homing,carried:s.carried,stacks:stacks.length,mvCut:stacks[0]?.data.mvCut,rows});
  save(key,{key,seed,prior,pre,start:frames[4],grabWorld:f,rows,digest});
  expect.soft(pre!.tick,key).toBe(begin-1);
  if(prior==="lean back") expect.soft(p.args,key).toEqual(["pleased"]);
  expect.soft(frames[4].men[who].action,key).toBe("top up");
  expect.soft(p.action,key).toBe(prior);
  expect.soft(s.actionSince,key).toBe(begin);
  expect.soft(s.cut,key).toBe(prior!=="idle");
  if(s.cut) expect.soft(s.cutOf,key).toEqual({action:p.action,variant:p.variant,since:p.actionSince,line:p.lineAtStart,lineSince:p.lineSinceAtStart});
  expect.soft(stacks.length,key).toBe(20);
  expect.soft(rows.map(e=>[e.tick,e.source]),key).toEqual([[grab,"seat:"+who]]);
  return {key,who,prior,old,pre:pre!,frames,f,row:rows[0],ctx:engine.ctx};
}
type Run=ReturnType<typeof pair>;

function marks(w:World,r:Run){
  const copy=snapshot(w);
  createSoundSystem({gameSounds:false}).step(copy,stillInputs(w.tick,config),w.tick,r.ctx);
  return copy.sound.events.filter(e=>e.id==="money.jacket" && e.action==="play" && e.tick===w.tick);
}

const accepted=(r:Run)=>r.prior==="idle" || (r.who==="Sal" && r.prior==="lean back");
function controls(r:Run){
  const {who,prior,key,f,row}=r,source="seat:"+who;
  const seat=placeOf(source,f,config)!;
  const read=(w:World)=>jacketGrabAt(w,source,config,4);
  const direct=read(f),before=hash(f);
  expect.soft(direct,key).toEqual(accepted(r)?row.at:null);
  expect.soft(marks(f,r).map(e=>[e.source,e.at]),key).toEqual([[source,accepted(r)?row.at:seat]]);
  expect.soft(hash(f),key).toBe(before);
  for(const delta of [-1,1]) expect.soft(read({...f,tick:f.tick+delta}),key).toBeNull();
  expect.soft(jacketGrabAt(f,"seat:You",config,4),key).toBeNull();
  expect.soft(jacketGrabAt(f,source,config,3),key).toBeNull();
  if(!accepted(r)){
    expect.soft(row.at,key).toEqual(seat);
    return;
  }
  const rejected=(w:World,why:string)=>{
    expect.soft(read(w),key+why).toBeNull();
    expect.soft(marks(w,r).map(e=>[e.source,e.at]),key+why).toEqual([[source,seat]]);
  };
  // A regular subsequent game order queues behind a top-up. Deliberately
  // splice a replacement before grab into the recorded frame and let the
  // actual stamp writer mark that interruption. Restoring the actor alone
  // must not revive the earlier move's anchor.
  const replaced=snapshot(r.frames.at(-3)!);
  replaced.men[who]=snapshot(r.pre).men[who];
  stampMen(replaced.things.list,replaced.men,replaced.tick,60,4);
  const cuts=replaced.things.list.filter(a=>a.data.mvSeat===who && a.data.mvKind==="top_up" && a.data.mvCut===replaced.tick);
  expect.soft(cuts.length,key).toBe(20);
  replaced.tick=f.tick;
  expect.soft(read(replaced),key).toBeNull();
  expect.soft(marks(replaced,r),key).toHaveLength(0);
  const stale=snapshot(f);
  stale.things.list=replaced.things.list;
  rejected(stale," stamp after a replacement");
  const damages=[{mvFirst:1},{mvKnown:0},{mvCut:f.tick-2},{mvVariant:1},{mvAction:"call"},
    {mvSeat:"You"},{mvArgs:"[1]"},{mvFromHand:false},{mvKind:"ante"},{mvSince:1},{mvUntil:1},
    {mvAlone:true},{mvNth:1},{mvOf:19}];
  for(const patch of damages){
    const w=snapshot(f);
    const a=w.things.list.find(a=>a.data.mvSeat===who && a.data.mvKind==="top_up" && a.data.mvNth===0)!;
    Object.assign(a.data,patch);
    rejected(w,JSON.stringify(patch));
  }
  for(const patch of [{gesture:{cue:f.tick,until:f.tick+4,id:"probe"}},{cut:true,cutOf:null},
    {carried:[{what:"glass",hand:"R",from:seat}]}]){
    const w=snapshot(f);
    Object.assign(w.men[who],patch);
    rejected(w,JSON.stringify(patch));
  }
  if(who==="Sal" && prior==="lean back"){
    const s=f.men.Sal;
    for(const patch of [{cutOf:null},{cut:false},{cut:false,cutOf:null},{before:null},
      {befores:[]},{beforesLong:[]},{befores:[s.before,s.before]},{before:{...s.before,span:4}},
      {cutOf:{...s.cutOf,since:0}},{cutOf:{...s.cutOf,variant:1}},{cutOf:{...s.cutOf,line:"H1.04"}},
      {beforesLong:[{...s.before,span:92}]},{homing:{...s.before,action:"sip",cutAt:s.actionSince}},
      {lookAt:"You"},{lookPoint:[1,1,-.55]},{lookSince:f.tick},{lineAtStart:"H1.04"}]){
      const w=snapshot(f);
      Object.assign(w.men.Sal,patch);
      rejected(w,JSON.stringify(patch));
    }
  }
  say({key,controls:"replacement",at:f.tick-2,cutStamps:cuts.length,corruptStamps:damages.length});
}

function bare(seat:SeatedMen,who:Man){
  const m=seat.men[who],root=m.root,step={Sal:10,Donnie:5,Vince:6}[who];
  const name=who.toLowerCase()+".action.top-up-his-money.1";
  (m as unknown as {pose(n:string,i:number):void}).pose(name,step);
  root.updateMatrixWorld(true);
  const local=(id:string)=>root.worldToLocal(root.getObjectByName(id)!.getWorldPosition(new Vector3()));
  const wrist=local("hand_R");
  expect(wrist.clone().sub(local("chest")).distanceTo(new Vector3(...GRABS[who].arm))).toBeLessThan(1e-7);
  expect(local("middle_1_R").sub(wrist).multiplyScalar(.5).distanceTo(new Vector3(...GRABS[who].half))).toBeLessThan(1e-7);
  expect(GRABS[who].step).toBe(step);
  expect(GRABS[who].share).toBe(who==="Sal"?0:1-(TOP_UP_STEPS[name][0]-step)/REACH.easeSteps);
}

// Separate measure, not the cue target. Closest point on the skinned
// garment triangles to the *midpoint*, not fabric vs skin penetration.
function cloth(seat:SeatedMen,who:Man,p:Vector3){
  const root=seat.men[who].root,tri=new Triangle(),point=new Vector3();
  const meshes:string[]=[];
  let mm=Infinity;
  root.traverse(o=>{
    if(!(o instanceof Mesh) || !/jacket|sleeves/i.test(o.name)) return;
    meshes.push(o.name);
    const a=o.geometry.getAttribute("position"),idx=o.geometry.index;
    const points=Array.from({length:a.count},(_,i)=>o.getVertexPosition(i,new Vector3()).applyMatrix4(o.matrixWorld));
    const v=(i:number)=>points[idx?idx.getX(i):i];
    for(let i=0;i<(idx?.count??a.count);i+=3){
      tri.set(v(i),v(i+1),v(i+2)).closestPointToPoint(p,point);
      mm=Math.min(mm,point.distanceTo(p)*1000);
    }
  });
  return {meshes,mm};
}

function draw(seat:SeatedMen,who:Man,w:World){
  const m=seat.men[who],s=w.men[who],t=w.tick;
  const shown=m.drawAt(w,t) as {now:{name:string;step:number;from?:unknown};mix?:unknown;drawn?:{from?:unknown}};
  m.root.updateMatrixWorld(true);
  const pos=(id:string)=>m.root.getObjectByName(id)!.getWorldPosition(new Vector3());
  const palm=pos("hand_R").lerp(pos("middle_1_R"),.5);
  const plan=who==="Sal"?headPlanAt(s,t,config):null;
  const other=who==="Sal"?null:(who==="Donnie"?donnie:vince)(s,t,4);
  const active=!!(shown.mix || shown.now.from || shown.drawn?.from);
  expect.soft(active).toBe(!!(plan?.chain.length || other?.from));
  return {palm,active,name:shown.now.name,step:shown.now.step,held:plan?.carryingCutSip,chain:plan?.chain.length};
}

function compare(seat:SeatedMen,r:Run){
  const {who,key,frames,f,row}=r,t=f.tick,s=f.men[who],tier=seat.tier;
  const d=draw(seat,who,f),{palm}=d;
  const material=cloth(seat,who,palm);
  expect.soft(Number.isFinite(material.mm),key).toBe(true);
  const hidden=f.things.list.filter(a=>a.data.mvSeat===who && a.data.mvKind==="top_up" && drawnOnMove(f,a,t)?.hidden).length;
  const anchor=jacketGrabAt(f,"seat:"+who,config,4);
  const entry=draw(seat,who,frames[5]);
  draw(seat,who,frames.at(-3)!);
  draw(seat,who,r.pre);
  const seek=1000*palm.distanceTo(draw(seat,who,f).palm);
  const blends:number[]=[];
  let along:Vector3|undefined;
  for(const state of frames){
    const seen=draw(seat,who,state);
    if(seen.active && state.tick>s.actionSince) blends.push(state.tick);
    along=seen.palm;
  }
  const forward=1000*palm.distanceTo(along!);
  say({key,tier,entry:entry.active,blends,grab:t,draw:d,anchor,mm:anchor?gap(palm,anchor):null,
    publicMm:row?.at?gap(palm,row.at):null,seek,forward,hidden,material});
  expect.soft(seek,key).toBeLessThan(.01);
  expect.soft(forward,key).toBeLessThan(.01);
  if(d.active || d.held) expect.soft(anchor,key).toBeNull();
  if(r.prior==="sip" && s.actionSince===60) expect.soft(d.active,key).toBe(true);
  if(r.prior==="lean back"){
    expect.soft(entry.active,key).toBe(true);
    expect.soft(d.active,key).toBe(false);
    expect.soft(s.cut,key).toBe(true);
    if(who==="Sal") expect.soft(blends.at(-1),key).toBe(s.actionSince+PLAN_BLEND_STEPS*4-1);
  }
  if(accepted(r)){
    expect.soft(d.active,key).toBe(false);
    expect.soft(d.name,key).toBe(who.toLowerCase()+".action.top-up-his-money.1");
    expect.soft(hidden,key).toBe(20);
    expect.soft(row?.at?gap(palm,row.at):Infinity,key).toBeLessThan(5);
    expect.soft(marks(f,r).map(e=>[e.source,e.at]),key).toEqual([[row.source,row.at]]);
    for(const sign of [-1,1]){
      const w=snapshot(f),actor=w.men[who];
      actor.lookAt=null; actor.lookSince=0; actor.lookUntil=t+12;
      actor.lookFromEyes=actor.lookFromShoulders=actor.lookFromStand=null;
      actor.lookPoint=actor.lookFromPoint=who==="Sal"?[sign,1,-.55]:[who==="Donnie"?.6:-.6,1,sign];
      const moved=draw(seat,who,w),a=jacketGrabAt(w,"seat:"+who,config,4);
      const expected=who==="Sal"?placeOf("seat:Sal",w,config):a;
      const mm=a?gap(moved.palm,a):null;
      say({key,tier,sign,mm,expected,aim:actor.lookPoint,observed:moved.palm});
      expect.soft(marks(w,r).map(e=>[e.source,e.at]),key).toEqual([[row.source,expected]]);
      if(who==="Sal") expect.soft(a,key).toBeNull();
      else expect.soft(mm??Infinity,key).toBeLessThan(5);
    }
  }
}

it("distinguishes interrupted entry, residual blend and settled jacket grabs on paired histories",async()=>{
  await readTheList();
  expect(PLAN_BLEND_STEPS).toBe(TRANSITION_BLEND_STEPS);
  const runs=names.flatMap(who=>[0,1,2].flatMap(n=>[pair(who,n,"idle"),pair(who,n,"lean back")]));
  runs.push(pair("Sal",1,"sip",24),pair("Sal",1,"sip"),pair("Sal",0,"puff his cigar",24));
  for(const r of runs) controls(r);
  for(const tier of ["rough","film"] as const){
    const seat=await seatThree(tier),off=registerSalHandSteps(seat.men.Sal as unknown as BuiltSal,config);
    try{
      for(const who of names) bare(seat,who);
      for(const r of runs.slice().reverse()) compare(seat,r);
    }
    finally{off();seat.leave();}
  }
  for(const r of runs) await verifyStereo(r.key,r.f,r.row);
},180000);
