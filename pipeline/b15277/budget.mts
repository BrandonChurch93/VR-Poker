// Offline geometry only. No engine, world step, release, animation export or game input.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { Vector3 } from "three";
import { config } from "../../src/core/config";
import { emptyWorld, type Vec3 } from "../../src/core/world";
import { headOf } from "../../src/faces/head";
import { parseGlb, repoPath } from "../../src/scenes/sal/built/testing";
import { joinVince, seatVince } from "../../src/scenes/vince/built/man";
import { arm, linePoseAt } from "../../src/scenes/men/lineplay";
import { stroke } from "../../src/scenes/men/gesture";
import { CATCH } from "../../src/shop/stuck";

const r=JSON.parse(readFileSync(new URL("./record.json",import.meta.url),"utf8"));
const {hit,caughtBy:h}=r;
const v=(a:number[])=>new Vector3().fromArray(a);
const rest=v(r.frames.find((f:{tick:number})=>f.tick===hit.tick).R), target=v(h.from);
const hz=config.clock.tickHz,k=hz/config.clock.puppetStepHz;
const flight=Math.round(CATCH.flySeconds*hz),line=r.reply[0].startTick;
const latest=line-1-flight,first=Math.ceil((h.since+1)/k)*k;
const airborne=Math.ceil((r.launch+1)/k)*k;
const held=(start:number,end:number)=>Array.from({length:Math.ceil((end-start)/k)},(_,j)=>start+k*j);
const slots=held(first,h.throwTick),long=held(first,latest);
const touchBy=slots[5],cap=.060,bar=.008;
assert.equal(h.id,hit.id);assert.equal(hit.on,"Vince");assert.equal(h.since,hit.tick+1);
assert.equal(h.throwTick-h.since,CATCH.holdSeconds*hz);
assert.equal(r.path[0][0],r.launch);assert.equal(r.path.at(-1)[0],hit.tick);
assert.ok(h.throwTick+flight<line);
assert.equal(touchBy,long[5]);
console.log("clock",JSON.stringify({hz,k,launch:r.launch,airborne,hit:hit.tick,accepted:h.since,first,slots,
  throwTick:h.throwTick,board:h.throwTick+flight,line,latest,long,touchBy,rest,target,gap:rest.distanceTo(target)}));

for(const tier of ["rough","film"] as const){
  const load=(part:string)=>parseGlb(repoPath("public","assets","men","vince-"+part+"."+tier+".glb"));
  const body=await load("body"),head=await load("head");
  const m=joinVince({config,body:body.scene,animations:body.animations,tier,head:headOf("Vince",tier,head.scene)});
  seatVince(m,config);
  const w=emptyWorld(config,1060),s=w.men.Vince;
  // The legal pending look between deal_done and fifth-card landing.
  // Only the measured slice is available. No claim to a full serialized take.
  s.action="idle";s.actionSince=0;s.cards="none";
  s.awaits=[{action:"look at his cards",args:[],cards:"held",since:first}];
  s.busyUntil=first+k;
  w.shop.dartHeld=[h];
  w.tick=first;
  const read=(name:string)=>m.root.getObjectByName(name)!.getWorldPosition(new Vector3());
  const draw=()=>m.drawAt(w,first);
  const {now}=draw();
  const base=read("hand_R"),span=base.distanceTo(read("index_3_R"));
  const observed=linePoseAt(w,"Vince",first,k);
  const R=arm(m.root,"R")!;
  const dir:Vec3=[.78,.15,-.57];
  const stockGoal=target.clone().addScaledVector(v(dir).normalize(),-span);
  const minimum=rest.distanceTo(target)-span-bar;
  const need=Math.ceil(minimum/cap);
  const stockNeed=Math.ceil((stockGoal.distanceTo(rest)-bar)/cap);
  const earliestFull=first+(need-1)*k;
  console.log("limits",JSON.stringify({tier,clip:now.name,base,restMismatch:rest.distanceTo(base),span,
    observed,minimum,need,stockGoal,stockNeed,earliestFull,stockDistance:stockGoal.distanceTo(rest),
    originalCapacity:slots.length*cap,latestCapacity:long.length*cap,
    approachSlots:held(airborne,touchBy+1),lastPossibleFirst:touchBy-(need-1)*k,
    currentPossible:minimum<slots.length*cap,lateMeetsFull:earliestFull<=long[5]}));
  assert.equal(observed,null);
  // Counterfactual endpoints only, from the same static base, never an enabled gameplay pose.
  // The stock six samples, then the optimistic straight-line floor and first-airborne upper bound.
  for(const [name,n,along] of [
    ["stock",slots.length,dir],
    ["optimistic",need,target.clone().sub(rest).normalize().toArray() as Vec3],
    ["airborne-stock-axis",held(airborne,touchBy+1).length,dir],
  ] as const){
    let previous=base,peak=0;
    const samples=[];
    for(let j=1;j<=n;j++){
      draw();
      const share=name==="stock"?stroke(j/n):j/n;
      R({at:h.from,along,share,lift:name==="stock"?.015:0});
      const wrist=read("hand_R"),pad=read("index_3_R"),step=wrist.distanceTo(previous);
      peak=Math.max(peak,step);
      samples.push({j,wrist,pad,step,error:pad.distanceTo(target)});
      previous=wrist;
    }
    const error=samples.at(-1)!.error;
    console.log("geometry",JSON.stringify({tier,name,peak,error,within:peak<=cap&&error<bar,samples}));
  }
  m.dispose();
}
