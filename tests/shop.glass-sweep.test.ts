import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { stillInputs, type Thing, type Vec3 } from "../src/core/world";
import { add, dist, lerp3, sub } from "../src/hands/math";
import { armEnd, headLean, shoulderOf, SLEEVE, type ArmPose } from "../src/hands/sleeve";
import { HAND, handPoints } from "../src/hands/skeleton";
import { handsTuning } from "../src/hands/tuning";
import { depthBetween, footprintOf, hullOf } from "../src/scenes/table/landing";
import { halfOf, radiusOf } from "../src/scenes/table/things";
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

// Independent of the planner's balls: sample the physical cylinder against the
// drawn sleeve axis every 2 mm, including chords cutting across the path bends.
function closestAxis(g:Thing, prev:Vec3, wrist:Vec3, elbow:Vec3) {
  const n=Math.max(1,Math.ceil(dist(prev,g.p)/.002)), r=radiusOf(g), h=halfOf(g);
  let least=Infinity;
  for(let i=0;i<=n;i++) {
    const p=lerp3(prev,g.p,i/n);
    for(let j=0;j<=130;j++) {
      const q=lerp3(wrist,elbow,j/130);
      const x=q[0]-p[0],z=q[2]-p[2];
      const dr=Math.max(0,Math.sqrt(x*x+z*z)-r), dy=Math.max(0,Math.abs(q[1]-p[1])-h);
      least=Math.min(least,dr*dr+dy*dy);
    }
  }
  return Math.sqrt(least);
}

for(const grip of ["right","left"] as const) for(const input of ["controller","joints"]) for(const action of ["open","loss"]) {
  it(input+" bought glass "+(grip==="right"?"above cash":"over the opposite sleeve")+": "+action,()=>{
    const run=glassSource(input==="joints",grip), {w,uid}=run;
    const find=(id:string)=>w.things.list.find(o=>o.id===id)!;
    const g=find(uid), roll=find("roll.You.0"), hits:string[]=[];
    const fixed=w.things.list.filter(o=>o.where==="table" &&
      (o.id==="glass.You" || ["stack","roll","ashtray","house_card","ranking_card","card"].includes(o.kind)))
      .map(o=>({id:o.id,p:[...o.p] as Vec3,q:[...o.q],top:o.p[1]+halfOf(o),outline:footprintOf(o)}));
    expect(fixed.map(o=>o.id)).toEqual(expect.arrayContaining(["house_card","glass.You","ashtray",roll.id]));
    const eye=stillInputs(0,config).head.p, grips:number[]=[];
    const history:{left:ArmPose[],right:ArmPose[]}={left:[],right:[]};
    const clearance={left:Infinity,right:Infinity};
    let spare=Infinity;
    let dropping=false;
    let prev:Vec3=[...g.p], peak=0, quiet=0, held=false;
    if(process.env.GLASS_TRACE) console.log("obstacles",JSON.stringify(fixed));
    run.carry(()=>{
      for(const side of ["left","right"] as const) {
        const shown=w.hands.more?.[side]?.shown ?? w.hands[side].wrist;
        const wrist={p:[...shown.p] as Vec3,q:[...shown.q] as ArmPose["q"]};
        const lean=headLean(w);
        if(dropping || (side!==grip && g.heldBy===grip)){
          const pose=lean?{...wrist,lean}:wrist;
          const before=lean?history[side].map(p=>({...p,lean,withHead:true})):history[side];
          const {elbow}=armEnd(side,pose,undefined,0,undefined,before);
          const gap=closestAxis(g,prev,wrist.p,elbow);
          if(process.env.GLASS_TRACE && gap<clearance[side]) console.log("sleeve",input,action,w.tick,side,gap);
          clearance[side]=Math.min(clearance[side],gap);
          if(side!==grip){
            const hand=w.hands[side];
            const {knuckles,tips,palmPoint}=handPoints(side,wrist,hand.pinch,hand.curl,w.hands.more[side].around);
            const check=(p:Vec3,r:number)=>{
              const dr=Math.max(0,Math.hypot(g.p[0]-p[0],g.p[2]-p[2])-radiusOf(g));
              spare=Math.min(spare,Math.hypot(dr,Math.max(0,Math.abs(g.p[1]-p[1])-halfOf(g)))-r);
            };
            check(palmPoint,HAND.palmRadius);
            for(const p of knuckles) check(p,HAND.knuckleRadius);
            for(const p of tips) check(p,HAND.tipRadius);
          }
        }
        history[side].unshift(wrist);
        if(history[side].length>=SLEEVE.easeTicks) history[side].pop();
      }
      const step=dist(prev,g.p);
      peak=Math.max(peak,step);quiet=step<1e-7?quiet+1:0;
      const hand=w.hands[grip];
      if(!held && hand.holds===uid){
        const shoulder=add(shoulderOf(grip),sub(w.hands.head.p,eye));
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
    expect(w.hands[grip].holds).toBe(uid);
    if(grip==="right"){
      expect(depthBetween(footprintOf(g),footprintOf(roll))).toBeGreaterThan(0);
      expect(g.p[1]-halfOf(g)).toBeGreaterThanOrEqual(roll.p[1]+halfOf(roll)-1e-7);
    } else {
      expect(Math.hypot(g.p[0]-.18,g.p[2]-.50)).toBeLessThan(.01);
    }
    dropping=true;
    run.release(action==="loss");
    expect(w.hands[grip].tracked).toBe(action==="open");
    expect(w.hands[grip].holds).toBeNull();
    run.step(90);
    expect(g.where).toBe("table");
    expect(g.asleep).toBe(true);
    expect(quiet).toBeGreaterThanOrEqual(10);
    expect(g.data.fill).toBe(.5);
    const rest:Vec3=[...g.p];
    dropping=false;
    run.returnOpen();
    expect(w.hands[grip].holds).toBeNull();
    expect(dist(rest,g.p)).toBeLessThan(1e-7);
    run.regrip();
    if(process.env.GLASS_TRACE) console.log("result",JSON.stringify({grip,input,action,peak,rest,grips,hits,clearance,spare}));
    expect(w.hands[grip].holds).toBe(uid);
    expect(grips).toHaveLength(2);
    expect(Math.max(...grips)).toBeLessThanOrEqual(SLEEVE.upperArmM+SLEEVE.forearmM+1e-6);
    expect(peak).toBeLessThanOrEqual(handsTuning.catchUpMetresPerSecond/config.clock.tickHz+1e-6);
    expect(hits).toEqual([]);
    expect(clearance.left).toBeGreaterThanOrEqual(.050);
    expect(clearance.right).toBeGreaterThanOrEqual(.050);
    // On the open left hand the skin projects 3.13 mm past the index sphere.
    expect(spare).toBeGreaterThanOrEqual(.004);
  },60000);
}
