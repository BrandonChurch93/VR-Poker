import { Vector3 } from "three";
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld, type Vec3 } from "../../src/core/world";
import { stroke } from "../../src/scenes/men/gesture";
import { joinHeld } from "../../src/scenes/men/holds.tool";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { makeThing } from "../../src/scenes/table/things";
import { reachVince, type BuiltVince } from "../../src/scenes/vince/built/man";
import type { DartHeld, StuckDart } from "../../src/shop/stuck";

// The B16713 receipt supplies a reachable centre and the two clocks, not
// another buyer run. Only the independent last-held image is under repair.
const since=1127, release=1151, k=4;
const centre:Vec3=[-0.6615370031776489,0.860240675,0.11451650344008206];
function sample() {
  const w=emptyWorld(config,1987);
  const dart=makeThing(w.things,"dart",centre,{id:"bought.1",where:"away"});
  const held:DartHeld={id:dart.id,man:"Vince",from:[...centre],q:[0,0,0,1],since,throwTick:release};
  const stuck:StuckDart={id:dart.id,by:"Vince",on:"dartboard",fromTick:release,tick:release+12,
    p:[-.47,1.73,-1.91],from:[...centre],q:[0,0,0,1]};
  w.shop.dartHeld=[held];
  const at=(tick:number)=>{
    w.tick=tick;
    return linePoseAt(w,"Vince",tick,k);
  };
  const send=(row:StuckDart=stuck)=>Object.assign(w.shop,{stuck:[row]});
  return {w,dart,held,stuck,at,send};
}

it("leaves every earlier share alone, holds the last step once, and never borrows a tick from the return",()=>{
  const {w,at,send}=sample();
  expect(at(since-1)).toBeNull();
  for(let t=since;t<=release;t++){
    const step=t===release?5:Math.floor((t-since)/k);
    expect(at(t)).toEqual({id:"G3.05",step,R:{at:centre,along:[.78,.15,-.57],lift:.015,share:stroke((step+1)/6)}});
  }
  const before=structuredClone(w);
  expect(at(release)).toMatchObject({step:5,R:{share:1}});
  expect(w).toEqual(before);
  expect(at(release+1)).toBeNull(); // stale held row, no throw
  delete w.shop.dartHeld;
  expect(at(release)).toBeNull();
  send();
  for(let dt=0;dt<14*k;dt++){
    const step=Math.floor(dt/k), s=stroke(step/5);
    expect(at(release+dt)).toEqual({id:"G3.05",step,R:{
      at:[centre[0]+.06*s,centre[1]+.06*s,centre[2]-.14*s],
      along:[.78-.35*s,.15+.12*s,-.57-.51*s],share:1-stroke((step-5)/9),lift:0}});
  }
  expect(at(release+14*k)).toBeNull();
});

it("a released dart or another current throw wins over a stale hold; old unrelated board entries do not",()=>{
  for(const id of ["bought.1","other"]){
    const {at,stuck,send}=sample();
    send({...stuck,id,from:[-.5,.9,.1]});
    expect(at(release)).toMatchObject({step:0,R:{at:[-.5,.9,.1],lift:0}});
  }
  const {at,stuck,send}=sample();
  send({...stuck,id:"old",fromTick:release-200,tick:release-188});
  expect(at(release)).toMatchObject({step:5,R:{at:centre,share:1}});
  send({...stuck,fromTick:release-200,tick:release-188});
  expect(at(release)).toBeNull();
});

it("does not seize a busy right hand, reuse an invalid row, or apply Vince's pose to another man",()=>{
  for(const edit of [
    ({w})=>{w.men.Vince.busyUntil=release+1;},
    ({w})=>{w.men.Vince.carried.push({hand:"R",what:"stack",from:[0,0,0]});},
    ({w})=>{w.men.Vince.action="call";},
    ({held})=>{held.from[1]=NaN;},
    ({held})=>{held.man="Sal";},
    ({held})=>{held.id="gone";},
    ({held})=>{held.since=release;},
    ({held})=>{held.since=-1;},
    ({held})=>{held.awayTick=release;},
    ({dart})=>{dart.where="table";},
    ({dart})=>{dart.heldBy="left";},
    ({dart})=>{dart.kind="stack";},
    ({w})=>{w.shop.dartHeld=[];},
  ] satisfies Array<(s:ReturnType<typeof sample>)=>void>){
    const s=sample();
    edit(s);
    expect(s.at(release)).toBeNull();
  }
  const {w,at}=sample();
  w.men.Vince.cards="held"; // the fan belongs to L
  expect(at(release)).toMatchObject({step:5,R:{share:1}});
  for(const man of ["Sal","Donnie"] as const) expect(linePoseAt(w,man,release,k)?.id).not.toBe("G3.05");
});

for(const tier of ["rough","film"] as const) it(tier+": posed index stays on the middle through the last image and first flight origin",async()=>{
  const man=await joinHeld("Vince",tier,true) as unknown as BuiltVince;
  try {
    reachVince(man,config);
    const {w,send}=sample(), pad=man.root.getObjectByName("index_3_R")!;
    const p=new Vector3(...centre), trace:number[]=[];
    for(let image=since+1;image<=release+1;image++){
      w.tick=image;
      if(image===release+1){delete w.shop.dartHeld;send();}
      const draw=man.drawAt(w,image);
      expect(draw.order).toContain("line");
      trace.push(pad.getWorldPosition(new Vector3()).distanceTo(p)*1000);
    }
    console.info("INDEX_MM",tier,since+1,release+1,JSON.stringify(trace));
    expect(trace).toHaveLength(25);
    expect(Math.max(...trace.slice(-3))).toBeLessThan(.001);
    expect(trace.every(Number.isFinite)).toBe(true);
  } finally {man.dispose();}
});
