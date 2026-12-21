import { expect, it } from "vitest";
import { SkinnedMesh, Vector3 } from "three";
import { config, clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type Vec3, type World } from "../../src/core/world";
import { joinHeld } from "../../src/scenes/men/holds.tool";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { reachVince, type BuiltVince } from "../../src/scenes/vince/built/man";
import { system as vince } from "../../src/scenes/vince";
import { stepBought } from "../../src/scenes/table/bought";
import { groundAt, headsOf, letFly, makeThing, stepFreeThings } from "../../src/scenes/table/things";
import { dartReach, incomingAtPick } from "../../src/shop/dartApproach";
import { shopSystem } from "../../src/shop/system";
import { stuckDartsOf } from "../../src/shop/stuck";

const clock = clockNumbers(), k = clock.tickHz / clock.puppetStepHz;
const grip = 40, launch = grip+1, uid = "bought.7", id = uid+".2";
// Independent hand receipt and delivered inventory fixture, NOT a buyer
// or a poker night. The shop, all free flight, table acknowledgment,
// clock, hold, throw, and sounds below are production code.
function bench(high = true, paid = true, witnessed = true, pair = false) {
  const w = emptyWorld(config,711), shop = shopSystem();
  const ctx = {config, clock, random:createRandom(w.seed)};
  w.tick = grip;
  shop.init!(w,ctx);
  const buying = shop.engine().buying;
  if (paid) {
    buying.purchaseHistory.push({itemId:"darts", tick:12, priceDollars:20, uid});
    buying.looseItems.push({itemId:"darts",uid:id,spawnedAtTick:12,flags:{},inView:true,onTable:false,broken:false,confiscatedByVince:false});
  }
  const p:Vec3 = high ? [-.215,1.036,.430] : [-.45,.901,.225];
  const v:Vec3 = high ? [-2.87,.676,-1.916] : [-.967,.69,-.511];
  const d = makeThing(w.things,"dart",p,{id,owner:"You",where:"hand",data:{takenTick:grip,bought:uid}});
  d.heldBy = "left";
  w.hands.left.tracked = true;
  w.hands.left.holds = witnessed ? id : null;
  const more = w.hands.more.left;
  more.grabbedAt = grip;
  const other = pair && makeThing(w.things,"dart",[-.215,1.036,.51],
    {id:uid,owner:"You",where:"hand",data:{takenTick:grip,bought:uid}});
  if(other) {
    buying.looseItems.push({...buying.looseItems[0],uid});
    other.heldBy="right";
    w.hands.right.tracked=true;
    w.hands.right.holds=other.id;
    w.hands.more.right.grabbedAt=grip;
  }
  const shopTick = () => {
    shop.step(w,stillInputs(w.tick,config),w.tick,ctx);
    w.tick++;
  };
  shopTick();
  w.hands.left.holds = null;
  more.lastHeld = id;
  more.letGoAt = launch;
  more.v = [...v];
  d.heldBy = null;
  letFly(d,v);
  if(other) {
    w.hands.right.holds=null;
    Object.assign(w.hands.more.right,{lastHeld:other.id,letGoAt:launch,v:[...v]});
    letFly(other,v);
  }
  // p and v are the first post-release sample. Each subsequent sample
  // comes directly from the table, including its remainder after impact.
  function step(accept = true, beforeShop?: () => void) {
    w.things.happened = [];
    if(w.tick > launch) {
      if (accept) stepBought(w,w.tick,clock);
      stepFreeThings(w.things,clock,w.tick,headsOf(w.men));
    }
    const veto = incomingAtPick(w,w.tick,clock);
    beforeShop?.();
    shopTick();
    return veto;
  }
  return {w,d,step,shop};
}
const pose = (w:World) => linePoseAt(w,"Vince",w.tick,k);

it("one witnessed paid sibling reaches through impact, not an early catch; a seek gets the same grip",()=>{
  const {w,d,step,shop} = bench();
  step();
  const a = dartReach(w.shop)!;
  expect(a).toMatchObject({id,launch,hit:launch+10,phase:"incoming"});
  for(let i=0;i<10;i++) {
    expect(step()).toBe(true);
    expect(w.shop.dartHeld).toBeUndefined();
    expect(shop.engine().sounds.filter(s=>s.id==="catch.palm")).toHaveLength(0);
    expect(pose(w)?.id).toBe("G3.05");
    expect(pose(JSON.parse(JSON.stringify(w)))).toEqual(pose(w));
  }
  expect(dartReach(w.shop)?.phase).toBe("asked");
  expect(w.shop.usedUp).toEqual([id]);
  expect(d.p).toEqual(a.at);
  expect(step()).toBe(true);
  expect(d.where).toBe("away");
  expect(dartReach(w.shop)?.phase).toBe("held");
  const hold = w.shop.dartHeld![0];
  expect(hold).toMatchObject({id,man:"Vince",since:a.hit+1,throwTick:a.hit+25});
  expect(shop.engine().sounds.filter(s=>s.id==="catch.palm")).toMatchObject([{tick:a.hit+1}]);
  for(let i=0;i<23;i++) step();
  expect(pose(w)).toMatchObject({id:"G3.05",step:5,R:{at:a.at,share:1,along:[.78,.15,-.57]}});
  step();
  expect(dartReach(w.shop)).toBeUndefined();
  expect(stuckDartsOf(w)).toMatchObject([{id,by:"Vince",fromTick:a.hit+25,tick:a.hit+37}]);
  expect(pose(w)).toMatchObject({step:0,R:{at:a.at,share:1,lift:0}});
});

it("only a live approach vetoes a new cuff pick on the actual puppet step, without drawing another roll",()=>{
  // A separate test stream chooses a fixture whose first business is
  // cuffs. The actual world's streams run unmodified in both arms.
  const seed=Array.from({length:32},(_,i)=>710+i).find(n=>{
    const r=createRandom(n).stream("vince.business");
    r.next(); // initial wait
    return r.next()<3/8;
  })!;
  expect(seed).toBeDefined();
  function pick(witness:boolean) {
    const {w,step}=bench(true,true,witness);
    const ctx={config,clock,random:createRandom(seed)};
    vince.init!(w,ctx);
    w.men.Vince.nextBusinessAt=48;
    for(let i=0;i<7;i++) step(true,()=>vince.step(w,stillInputs(w.tick,config),w.tick,ctx));
    expect(w.tick).toBe(48);
    return {action:w.men.Vince.action,stream:ctx.random.stream("vince.business").save()};
  }
  const free=pick(false),watching=pick(true);
  expect(free.action).toBe("shoot his cuffs");
  expect(watching.action).toBe("idle");
  expect(watching.stream).toEqual(free.stream);
});

it("no prepose without a receipt, exact order, unoccupied arm and clear first contact",()=>{
  for(const edit of [
    ({d})=>{d.v=[1,0,.25];},
    ({d})=>{d.data.bought="bought.8";},
    ({d})=>{d.data.takenTick=grip-1;},
    ({w})=>{w.men.Vince.action="shoot his cuffs";w.men.Vince.actionUntil=grip+100;},
    ({w})=>{w.men.Vince.busyUntil=launch+10;},
    ({w})=>{w.men.Vince.carried.push({hand:"R",what:"stack",from:[0,0,0]});},
    ({w})=>{w.men.Vince.catchMotion={kind:"roll",side:"R",since:grip,id:"ball"};},
    ({w})=>{makeThing(w.things,"beer_bottle",[-.414,1.01,.30],{where:"table"});},
  ] satisfies Array<(b:ReturnType<typeof bench>)=>void>) {
    const b=bench();
    edit(b);
    b.step();
    expect(dartReach(b.w.shop)).toBeUndefined();
    expect(b.step()).toBe(false);
  }
  for(const b of [bench(true,false),bench(true,true,false),bench(true,true,true,true)]) {
    b.step();
    expect(dartReach(b.w.shop)).toBeUndefined();
  }
});

it("a stale shop stamp cannot veto an action or replay a reach; regripping invalidates the live cue",()=>{
  const {w,d,step}=bench();
  step();
  expect(pose(w)?.id).toBe("G3.05");
  const stale=structuredClone(w);
  stale.tick+=k;
  expect(pose(stale)).toBeNull();
  expect(incomingAtPick(stale,stale.tick,clock)).toBe(false);
  d.heldBy="right";
  d.where="hand";
  d.data.takenTick=w.tick;
  expect(pose(w)).toBeNull();
  expect(step()).toBe(false);
  expect(dartReach(w.shop)?.phase).toBe("return");
});

it("deflection and table refusal release the cuff veto immediately and retire without credit",()=>{
  for(const refused of [false,true]) {
    const {w,d,step,shop}=bench();
    for(let i=0;i<(refused?11:6);i++) step();
    expect(dartReach(w.shop)?.phase).toBe(refused?"asked":"incoming");
    if(!refused) d.v=[2,1,0];
    let share=pose(w)!.R.share;
    for(let i=0;i<17;i++) {
      expect(step(!refused)).toBe(false);
      const next=pose(w)?.R.share??0;
      expect(next).toBeLessThanOrEqual(share);
      expect(share-next).toBeLessThanOrEqual(.25);
      share=next;
    }
    expect(dartReach(w.shop)).toBeUndefined();
    expect(shop.engine().sounds.filter(s=>s.id==="catch.palm")).toHaveLength(0);
  }
});

// Sample the whole dominant right-hand skin over the table, not just
// its wrist. Miss is the posed index bone to the actual dart centre.
function handPoints(man:BuiltVince) {
  const points:{m:SkinnedMesh;i:number}[]=[];
  man.root.traverse(o=>{
    const m=o as SkinnedMesh;
    if(!m.isSkinnedMesh) return;
    const index=m.geometry.getAttribute("skinIndex"), weight=m.geometry.getAttribute("skinWeight");
    for(let i=0;i<index.count;i++){
      let j=0;
      for(let a=1;a<4;a++) if(weight.getComponent(i,a)>weight.getComponent(i,j)) j=a;
      const name=m.skeleton.bones[index.getComponent(i,j)].name;
      if(/^(hand|thumb_\d|index_\d|middle_\d|ring_\d|little_\d|pinky_\d)_R$/.test(name)) points.push({m,i});
    }
  });
  expect(points.length).toBeGreaterThan(0);
  const p=new Vector3();
  return () => {
    let low=Infinity;
    for(const {m,i} of points) {
      m.getVertexPosition(i,p).applyMatrix4(m.matrixWorld);
      low=Math.min(low,p.y-groundAt(p.x,p.z).y);
    }
    return low*1000;
  };
}

for(const tier of ["rough","film"] as const) it(tier+" right wrist, held index and skin clearance through release",async()=>{
  const man=await joinHeld("Vince",tier,true) as unknown as BuiltVince;
  try {
    reachVince(man,config);
    const clearance=handPoints(man);
    const wrist=man.root.getObjectByName("hand_R")!, pad=man.root.getObjectByName("index_3_R")!;
    for(const height of ["high","low","middle"]) {
      const {w,d,step}=bench(height==="high");
      if(height==="middle") d.p[1]+=.075;
      man.drawAt(w,w.tick);
      let prev=wrist.getWorldPosition(new Vector3()),held=0,peak=0,miss=0,low=Infinity;
      const trace:number[][]=[];
      for(let n=0;n<48;n++){
        step();
        man.drawAt(w,w.tick);
        const now=wrist.getWorldPosition(new Vector3()), r=dartReach(w.shop);
        const travel=1000*prev.distanceTo(now);
        peak=Math.max(peak,travel);
        low=Math.min(low,clearance());
        const h=w.shop.dartHeld?.[0];
        if(h) {
          held++;
          miss=Math.max(miss,1000*pad.getWorldPosition(new Vector3()).distanceTo(new Vector3(...h.from)));
        }
        if(travel>1 || held===1) trace.push([n,r?.share??0,travel,low,miss].map(v=>+v.toFixed(3)));
        prev=now;
        if(stuckDartsOf(w).length) break;
      }
      console.info("B16723_MM",{tier,height,held,peak,low,miss},JSON.stringify(trace));
      expect.soft(held).toBe(24);
      expect.soft(peak).toBeLessThanOrEqual(60);
      expect.soft(low).toBeGreaterThanOrEqual(0);
      expect.soft(miss).toBeLessThan(8);
    }
  } finally {man.dispose();}
});
