import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { stillInputs, type Thing, type Vec3 } from "../src/core/world";
import { add, dist, lerp3, sub } from "../src/hands/math";
import { shoulderOf, SLEEVE } from "../src/hands/sleeve";
import { handsTuning } from "../src/hands/tuning";
import { depthBetween, footprintOf, hullOf } from "../src/scenes/table/landing";
import { halfOf } from "../src/scenes/table/things";
import { glassSource } from "./shop.glass-source";

// Clip the tick to the interval where the bottom is below this top. An upright
// glass sweeps the convex hull of its two translated footprints on that interval.
function swept(g:Thing, from:Vec3, top:number) {
  const y=top+halfOf(g)-1e-7, a=from[1]-y, b=g.p[1]-y;
  if(Math.min(a,b)>=0) return null;
  const edge=()=>lerp3(from,g.p,a/(a-b));
  const at=(p:Vec3)=>footprintOf({...g,p});
  return hullOf([...at(a>0?edge():from), ...at(b>0?edge():g.p)]);
}

for(const input of ["controller","joints"]) for(const action of ["open","loss"]) {
  it(input+" bought glass above cash: "+action,()=>{
    const run=glassSource(input==="joints"), {w,uid}=run;
    const find=(id:string)=>w.things.list.find(o=>o.id===id)!;
    const g=find(uid), roll=find("roll.You.0"), hits:string[]=[];
    const fixed=w.things.list.filter(o=>o.where==="table" &&
      (o.id==="glass.You" || ["stack","roll","ashtray","house_card","ranking_card","card"].includes(o.kind)))
      .map(o=>({id:o.id,p:[...o.p] as Vec3,q:[...o.q],top:o.p[1]+halfOf(o),outline:footprintOf(o)}));
    expect(fixed.map(o=>o.id)).toEqual(expect.arrayContaining(["house_card","glass.You","ashtray",roll.id]));
    const eye=stillInputs(0,config).head.p, grips:number[]=[];
    let prev:Vec3=[...g.p], peak=0, quiet=0, held=false;
    if(process.env.GLASS_TRACE) console.log("obstacles",JSON.stringify(fixed));
    run.carry(()=>{
      const step=dist(prev,g.p);
      peak=Math.max(peak,step);quiet=step<1e-7?quiet+1:0;
      const hand=w.hands.right;
      if(!held && hand.holds===uid){
        const shoulder=add(shoulderOf("right"),sub(w.hands.head.p,eye));
        grips.push(dist(shoulder,hand.wrist.p));
        if(step>.005) throw Error("glass jumped into hand at "+w.tick);
      }
      held=hand.holds===uid;
      if(w.game.view?.seats.You.dollars!==190 || w.game.view.potDollars!==30 || w.shop.bought.length!==1)
        throw Error("balance/order changed at "+w.tick);
      for(const o of fixed){
        const t=find(o.id);
        if(t.where!=="table" || dist(o.p,t.p)>1e-7 || o.q.some((q,i)=>Math.abs(t.q[i]-q)>1e-7))
          throw Error(o.id+" moved at "+w.tick);
        const path=swept(g,prev,o.top);
        if(path && depthBetween(path,o.outline)>1e-7) hits.push(w.tick+":"+o.id);
      }
      if(process.env.GLASS_TRACE) console.log(["glass",input,action,w.tick,...g.p,g.p[1]-halfOf(g),g.where,g.heldBy,hand.tracked,step].join(" "));
      prev=[...g.p];
    });
    expect(w.tick).toBe(5005);
    expect(w.hands.right.holds).toBe(uid);
    expect(depthBetween(footprintOf(g),footprintOf(roll))).toBeGreaterThan(0);
    expect(g.p[1]-halfOf(g)).toBeGreaterThanOrEqual(roll.p[1]+halfOf(roll)-1e-7);
    run.release(action==="loss");
    expect(w.hands.right.tracked).toBe(action==="open");
    expect(w.hands.right.holds).toBeNull();
    run.step(90);
    expect(g.where).toBe("table");
    expect(g.asleep).toBe(true);
    expect(quiet).toBeGreaterThanOrEqual(10);
    expect(g.data.fill).toBe(.5);
    const rest:Vec3=[...g.p];
    run.returnOpen();
    expect(w.hands.right.holds).toBeNull();
    expect(dist(rest,g.p)).toBeLessThan(1e-7);
    run.regrip();
    if(process.env.GLASS_TRACE) console.log("result",JSON.stringify({input,action,peak,rest,grips,hits}));
    expect(w.hands.right.holds).toBe(uid);
    expect(grips).toHaveLength(2);
    expect(Math.max(...grips)).toBeLessThanOrEqual(SLEEVE.upperArmM+SLEEVE.forearmM+1e-6);
    expect(peak).toBeLessThanOrEqual(handsTuning.catchUpMetresPerSecond/config.clock.tickHz+1e-6);
    expect(hits).toEqual([]);
  },60000);
}
