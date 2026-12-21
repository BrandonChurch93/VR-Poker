import { expect, it } from "vitest";
import { Vector3 } from "three";
import { config, clockNumbers } from "../../src/core/config";
import { emptyWorld, type World, type Vec3 } from "../../src/core/world";
import { stepCatch } from "../../src/scenes/men/catch";
import { joinHeld } from "../../src/scenes/men/holds.tool";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { stepBought } from "../../src/scenes/table/bought";
import { TABLE } from "../../src/scenes/table/layout";
import { makeThing } from "../../src/scenes/table/things";
import { reachVince, type BuiltVince } from "../../src/scenes/vince/built/man";
import { askBallCatch, ballCatchHand, ballStep, newBallMemory } from "../../src/shop/ballback";
import { askCatch, newStickMemory, sticksStep, type StuckDart } from "../../src/shop/stuck";
import { vinceBallBlockedByDart, vinceDartReserved } from "../../src/shop/system";

const clock = clockNumbers(), hz = clock.tickHz, k = hz / clock.puppetStepHz;
const L: Vec3 = [-.50,.865,0], R: Vec3 = [-.55,.79,.169];
const pose = (w: World) => linePoseAt(w,"Vince",w.tick,k);
const copy = (w: World): World => JSON.parse(JSON.stringify(w));
const ballOnly = (w: World) => {
  const b = copy(w);
  delete b.shop.dartHeld;
  delete (b.shop as {stuck?: StuckDart[]}).stuck;
  return b;
};
const dartOnly = (w: World) => {
  const d = copy(w);
  delete d.shop.ballHeld;
  delete d.men.Vince.catchMotion;
  return d;
};

// Supplied boundary states, not a buyer, flight or an action scheduler.
// Both requests use production admission and the actual table acknowledgement.
function frames(ask: number, left = true) {
  const w = emptyWorld(config,16747), s = w.men.Vince;
  const balls = newBallMemory(), darts = newStickMemory();
  s.handL = [...L]; s.handR = [...R];
  expect(ballCatchHand(w,"Vince",L)).toEqual(R);
  if (left) s.carried = [{what:"glass",hand:"R",from:[...R]}];
  const hand = ballCatchHand(w,"Vince",L)!;
  expect(hand).toEqual(left ? L : R);
  expect(vinceBallBlockedByDart(w,hand,101,darts)).toBe(false);
  const b = makeThing(w.things,"ball",hand,{id:"bought.1",where:"air",owner:"You",data:{bought:"bought.1"}});
  askBallCatch(balls,b.id,"Vince",hand);
  const rows: World[] = [];
  for(let t=100;t<=ask+82;t++) {
    w.tick=t;
    stepBought(w,t,clock);
    if(t===112) s.carried=[]; // supplied second boundary, R free again
    stepCatch(w,"Vince",t+1,k);
    if(t===ask) {
      const blocked = vinceDartReserved(w,t+1,hz,darts,balls);
      expect(blocked).toBe(!left && t+1<149);
      if(!blocked) {
        const d = makeThing(w.things,"dart",[-.59,.94,.153],{id:"bought.2",where:"air",owner:"You",data:{bought:"bought.2"}});
        askCatch(darts,d.id,"Vince");
      }
    }
    const ball = ballStep(w,t,hz,balls,TABLE.feltY,TABLE.feltRadius);
    const dart = sticksStep(w,t,hz,darts);
    if(t===101) expect(ball.caught.map(c=>c.id)).toEqual([b.id]);
    if(t===102) expect(balls.held[0].carry?.side).toBe(left ? "handL" : "handR");
    if(t===149) expect(ball.back[0]?.id).toBe(b.id);
    if(t===150) expect(b.where).toBe("air");
    Object.assign(w.shop,{usedUp:[...ball.ask,...dart.ask],back:ball.back,
      ballHeld:balls.held,dartHeld:darts.held});
    if(dart.stuck.length) Object.assign(w.shop,{stuck:dart.stuck});
    w.tick=t+1;
    if(t>=ask) rows.push(copy(w));
  }
  return rows;
}

it("roll owns R until release; a new R dart never displaces same-side recovery",()=>{
  expect(frames(120,false).some(w=>w.shop.dartHeld?.length)).toBe(false);
  const held=frames(148,false).filter(w=>w.shop.dartHeld?.length);
  expect(held).toHaveLength(24);
  for(const w of held) expect(pose(w)).toEqual(pose(ballOnly(w)));
});

it("a request, a stale object, an occupied wrist and a cuff are not spare-hand permission",()=>{
  const [req,w]=frames(120);
  expect(pose(req)).toEqual(pose(ballOnly(req)));
  expect(w.shop.dartHeld?.[0].id).toBe("bought.2");
  const stale=copy(w);
  stale.things.list.find(t=>t.id==="bought.2")!.where="air";
  expect(pose(stale)).toEqual(pose(ballOnly(w)));
  const busy=copy(w);
  busy.men.Vince.carried=[{what:"glass",hand:"R",from:[...R]}];
  expect(pose(busy)).toBeNull();
  busy.men.Vince.carried=[];
  busy.men.Vince.action="shoot his cuffs";
  expect(pose(busy)).toBeNull();
});

for(const ask of [120,156]) it("two independent channels through hold, throw and roll recovery at "+ask,()=>{
  let held=0, paired=0, missing=0;
  for(const w of frames(ask)) {
    const left=pose(ballOnly(w)), right=pose(dartOnly(w)), both=pose(w);
    expect(pose(copy(w))).toEqual(both);
    if(w.shop.dartHeld?.length) held++;
    if(!left || !right) {
      expect(both).toEqual(left ?? right);
      continue;
    }
    expect(left.L?.share).toBeGreaterThan(0);
    expect(right.id).toBe("G3.05");
    expect(both?.L).toEqual(left.L);
    paired++;
    if(JSON.stringify(both?.R)!==JSON.stringify(right.R)) missing++;
  }
  console.log("B16747 channels",JSON.stringify({ask,held,paired,missing}));
  expect(held).toBe(24);
  expect(paired).toBeGreaterThan(24);
  expect(missing).toBe(0);
});

for(const tier of ["rough","film"] as const) it(tier+" built arms match isolated solves on identical ticks",async()=>{
  const man=await joinHeld("Vince",tier,true) as unknown as BuiltVince;
  try {
    reachVince(man,config);
    const read = (w: World) => {
      man.drawAt(w,w.tick);
      const result = new Map<string,number[]>();
      man.root.traverse(o=>{
        if(o.type==="Bone") {
          o.updateWorldMatrix(true,false);
          result.set(o.name,o.matrixWorld.toArray());
        }
      });
      return result;
    };
    let maxL=0,maxR=0,shared=0,count=0,peak=0,prev: Vector3|undefined;
    for(const w of frames(120)) {
      const l=read(ballOnly(w)), r=read(dartOnly(w)), both=read(w);
      const wrist=new Vector3().fromArray(both.get("hand_R")!,12);
      if(prev) peak=Math.max(peak,1000*wrist.distanceTo(prev));
      prev=wrist;
      if(!pose(ballOnly(w)) || !pose(dartOnly(w))) continue;
      count++;
      for(const [name,a] of both) {
        const arm=/^(shoulder|upper_arm|forearm|hand)_[LR]$/.test(name);
        const right=arm && name.endsWith("_R");
        const other=(right?r:l).get(name)!;
        const diff=Math.max(...a.map((v,i)=>Math.abs(v-other[i])));
        if(right) maxR=Math.max(maxR,diff);
        else if(arm) maxL=Math.max(maxL,diff);
        else if(!/_[LR]$/.test(name)) shared=Math.max(shared,diff);
      }
    }
    console.log("B16747 matrices",JSON.stringify({tier,count,maxL,maxR,shared,peak}));
    expect(count).toBeGreaterThan(24);
    expect(maxL).toBeLessThan(1e-7);
    expect(shared).toBeLessThan(1e-7);
    expect(maxR).toBeLessThan(1e-7);
    expect(peak).toBeLessThanOrEqual(60);
  } finally {man.dispose();}
});
