// Separate from passive.test.ts: keep that witness unchanged. Measure the
// entire approach and return, including the three ticks between body steps.
import { it, expect } from "vitest";
import { Vector3, type SkinnedMesh } from "three";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type Vec3, type World } from "../../src/core/world";
import { controllerHands, GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { add, clamp01, lerp3, scale, sub, toRoom } from "../../src/hands/math";
import { HAND, handPoints, shownCurls } from "../../src/hands/skeleton";
import { skinPoints } from "../../src/hands/grips";
import { seatThree, BAR_MM } from "../../src/scenes/men/nightwrists.tool";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import type { ShownDonnie } from "../../src/scenes/donnie/built/man";

function record() {
  const n = startNight({preset:"hand.ante",seed:1987,mode:"live",byHands:true});
  const {engine} = n, w = engine.world, start = stillInputs(0,config);
  for (let i=0;i<6000 && !(w.game.pending?.actor==="You" && w.game.pending.what==="ante");i++) engine.step(1);
  engine.step(45);
  const from=w.tick, close=from+75, glass=w.things.list.find(t=>t.id==="glass.Donnie")!;
  const pinch=add(glass.p,[-.01,.095,.116]), away=add(glass.p,[.107,.128,.124]);
  n.setSource(controllerHands(t=>{
    const u=clamp01((t-from-9)/55);
    const p=lerp3(start.hands.right.wrist.p,pinch,u);
    p[1]+=.335*Math.min(1,(1-u)/.4)*clamp01((t-from)/9);
    const hover=lerp3(p,away,clamp01((t-close-4)/12));
    return {
      head:{...start.head,p:add(start.head.p,scale([.14,-.074,-.419],u))},
      left:{grip:{p:sub(start.hands.left.wrist.p,GRIP_TO_WRIST),q:[0,0,0,1]},trigger:0,squeeze:0},
      right:{grip:{p:sub(hover,GRIP_TO_WRIST),q:[0,0,0,1]},trigger:Number(t>=close && t<close+4),squeeze:0},
    };
  },start));
  const samples:World[]=[];
  while(w.tick<close+136) {
    engine.step(1);
    if(w.tick>=close) samples.push(structuredClone(w));
  }
  return samples;
}

function spheres(w:World) {
  const side="right", h=w.hands[side], m=w.hands.more[side], pose=m.shown??h.wrist;
  const pts=handPoints(side,pose,h.pinch,h.curl,m.around??0);
  const ball=(p:Vec3,r:number)=>({c:new Vector3(...p),r});
  return [ball(pose.p,HAND.wristRadius),ball(toRoom(pose,HAND.palmCollider),HAND.palmRadius),
    ...pts.tips.map(t=>ball(t,HAND.tipRadius)), ...pts.knuckles.map(t=>ball(t,HAND.knuckleRadius)),
    ...shownCurls(h.pinch,h.curl).flatMap((v,i)=>skinPoints(side,i,v,m.around??0).map(s=>ball(toRoom(pose,s.at),s.skin)))];
}

it("keeps the original cover, seeks, and fits the entire stroke around a passive hand",async()=>{
  const samples=record(), k=config.clock.tickHz/config.clock.puppetStepHz;
  for (const tier of ["rough","film"] as const) {
    const seat=await seatThree(tier,true);
    try {
      const man=seat.men.Donnie, root=man.root;
      const tips=["index","middle","ring","pinky","thumb"].map(f=>f+"_3_R");
      const bones=["hand_R","forearm_R",...tips].map(name=>root.getObjectByName(name)!);
      const read=(w:World)=>{
        const begin=performance.now();
        const view=man.drawAt(w,w.tick) as unknown as ShownDonnie;
        const cost=performance.now()-begin;
        const points=bones.map(b=>b.getWorldPosition(new Vector3()));
        return {points,cost,applied:view.order.includes("line"),lane:view.glassLane??"none"};
      };
      const parts:{mesh:SkinnedMesh;indices:number[]}[]=[];
      root.traverseVisible(o=>{
        const mesh=o as SkinnedMesh;
        if(!mesh.isSkinnedMesh)return;
        const {skinIndex:ix,skinWeight:wt}=mesh.geometry.attributes;
        const indices:number[]=[];
        for(let i=0;i<ix.count;i++){
          let j=0;
          for(let f=1;f<4;f++)if(wt.getComponent(i,f)>wt.getComponent(i,j))j=f;
          if(/^(hand|forearm|(?:thumb|index|middle|ring|pinky|little)_\d+)_R$/.test(mesh.skeleton.bones[ix.getComponent(i,j)].name))indices.push(i);
        }
        if(indices.length)parts.push({mesh,indices});
      });
      const trace=samples.map(w=>{
        const pose=linePoseAt(w,"Donnie",w.tick,k);
        const s=read(w);
        const line=s.applied && pose?.id==="glass.donnie";
        const share=line?pose!.R.share:0;
        const pad=share===1?s.points[2].distanceTo(new Vector3(...pose!.R.at)):0;
        let clearance=Infinity;
        const balls=spheres(w), v=new Vector3();
        for(const {mesh,indices} of parts)for(const i of indices) {
          mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
          for(const {c,r} of balls) {
            if(Math.abs(v.x-c.x)>r+Math.max(0,clearance))continue;
            clearance=Math.min(clearance,v.distanceTo(c)-r);
          }
        }
        return {...s,tick:w.tick,line,share,pad,clearance};
      });
      const active=trace.filter(s=>s.line), full=active.filter(s=>s.share===1);
      const refused=active.filter(s=>s.lane!=="outside").map(s=>[s.tick,s.lane]);
      const max=(a:number[])=>Math.max(...a), min=(a:number[])=>Math.min(...a);
      const strides=bones.map((b,j)=>{
        const step=trace.slice(1).map((s,i)=>s.points[j].distanceTo(trace[i].points[j]));
        return [b.name,max(step),trace[step.indexOf(max(step))+1].tick] as const;
      });
      const error=max(full.map(s=>s.pad)), gap=min(trace.map(s=>s.clearance));
      let seek=0, clearMismatch=0, nonGuard=0, disabled=0, controlCount=0;
      const diff=(a:Vector3[],b:Vector3[])=>max(a.map((v,i)=>v.distanceTo(b[i])));
      for(let i=samples.length-1;i>=0;i--){
        const w=samples[i], s=trace[i], again=read(w);
        seek=Math.max(seek,diff(again.points,s.points));
        if(w.tick%k)continue;
        const control=structuredClone(w);
        for(const h of [control.hands.left,control.hands.right]) {
          h.wrist={p:[-.25,1,.52],q:[0,Math.SQRT1_2,0,Math.SQRT1_2]};
        }
        const far=read(control);
        control.hands.left.tracked=false;
        control.hands.right.tracked=false;
        const off=read(control);
        if(off.lane!=="none" || far.lane!=="none")disabled++;
        if(diff(far.points,off.points)!==0)clearMismatch++;
        if(!s.line && (s.lane!=="none" || diff(s.points,off.points)!==0))nonGuard++;
        controlCount++;
      }
      const hold=structuredClone(samples.find(s=>s.tick===full[0].tick)!);
      const rim=linePoseAt(hold,"Donnie",hold.tick,k)!.R.at;
      hold.hands.left.wrist={p:[...rim],q:[0,Math.SQRT1_2,0,Math.SQRT1_2]};
      const impossible=read(hold);
      hold.hands.left.tracked=hold.hands.right.tracked=false;
      const restored=diff(impossible.points,read(hold).points);
      console.log("STROKE",JSON.stringify({tier,first:active[0]?.tick,last:active.at(-1)?.tick,
        count:active.length,full:full.length,refused,peakDrawMs:max(active.map(s=>s.cost)),
        meanDrawMs:active.reduce((a,b)=>a+b.cost,0)/active.length,strides,seek,error,gap,
        clearMismatch,nonGuard,disabled,controlCount,impossible:impossible.lane,restored,
        columns:["tick","share","lane","wristM","indexM","skinGapM","targetErrorM","ms"],
        rows:trace.map((s,i)=>[s.tick,s.share,s.lane,s.points[0].distanceTo(trace[Math.max(0,i-1)].points[0]),
          s.points[2].distanceTo(trace[Math.max(0,i-1)].points[2]),s.clearance,s.pad,s.cost])}));
      expect.soft([active[0]?.tick,active.at(-1)?.tick,active.length,full.length]).toEqual([3552,3671,120,32]);
      expect.soft(refused).toEqual([]);
      expect.soft(error).toBeLessThan(.003);
      expect.soft(gap).toBeGreaterThanOrEqual(0);
      expect.soft(strides[0][1]).toBeLessThanOrEqual(BAR_MM/1000);
      expect.soft(seek).toBeLessThan(.00001);
      expect.soft([clearMismatch,nonGuard,disabled,restored]).toEqual([0,0,0,0]);
      expect.soft(impossible.lane).toBe("occupied");
    } finally {seat.leave();}
  }
});
