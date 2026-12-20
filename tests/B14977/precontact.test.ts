import { expect, it } from "vitest";
import { Quaternion, SkinnedMesh, Vector3, type Object3D } from "three";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Thing, Vec3 } from "../../src/core/world";
import { scriptFor } from "../../src/hands/player-script";
import { shoulderOf } from "../../src/hands/sleeve";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { trackedHand } from "../../src/hands/sources/tracked";
import { tablePort } from "../../src/hands/table-port";
import { BAR_MM, seatThree } from "../../src/scenes/men/nightwrists.tool";
import { kindOf } from "../../src/scenes/table/kinds";
import { TABLE } from "../../src/scenes/table/layout";
import { moneyOf, worthOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";

const pos=(o:Object3D)=>o.getWorldPosition(new Vector3());
const half=new Vector3(...kindOf("stack").size).multiplyScalar(.5);
function pads(root:Object3D) {
  const points:{mesh:SkinnedMesh;i:number}[]=[];
  root.traverseVisible(o=>{
    if(!(o instanceof SkinnedMesh)) return;
    const {skinIndex,skinWeight}=o.geometry.attributes;
    for(let i=0;i<skinIndex.count;i++) {
      let strongest=0;
      for(let j=1;j<4;j++) if(skinWeight.getComponent(i,j)>skinWeight.getComponent(i,strongest)) strongest=j;
      if(/^(thumb|index|middle|ring|little|pinky)_3_R$/.test(o.skeleton.bones[skinIndex.getComponent(i,strongest)]?.name))
        points.push({mesh:o,i});
    }
  });
  expect(points.length).toBeGreaterThan(0);
  return (t:Thing,wrist:Vector3)=>{
    const v=new Vector3(), p=new Vector3(...t.p), q=new Quaternion(...t.q).invert();
    let inside=0,minY=Infinity,longest=0,gap=Infinity;
    for(const {mesh,i} of points){
      mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
      minY=Math.min(minY,v.y);
      longest=Math.max(longest,v.distanceTo(wrist));
      v.sub(p).applyQuaternion(q);
      const d=Math.hypot(Math.max(0,Math.abs(v.x)-half.x),Math.max(0,Math.abs(v.y)-half.y),Math.max(0,Math.abs(v.z)-half.z));
      if(!d) inside++;
      gap=Math.min(gap,d);
    }
    return {inside,minY,longest,gap};
  };
}

// Near only, no preceding far throw. The two hands are joint inputs.
it.each(["rough","film"] as const)("Vince actually picks up the ten before it rises: %s",async tier=>{
  await readTheList();
  const rig=await seatThree(tier);
  try{
    const {engine,setSource}=startNight({preset:"night.later",seed:1987,mode:"live",byHands:true,autoplay:false});
    const w=engine.world, hands=scriptedHands(config,tablePort,engine.ctx.random,[],{fingersOnly:true});
    const actor=rig.men.Vince, fingers=pads(actor.root), bones=rig.bones.Vince;
    setSource({name:"tracked",at(tick,world){
      const raw=hands.at(tick,world), {left,right}=raw.hands;
      if(raw.presses.length || left.holds!==undefined || right.holds!==undefined) throw Error("unexpected grip or press");
      const delta=new Vector3(...left.wrist.p).sub(new Vector3(...shoulderOf("left")));
      delta.setLength(Math.min(.33,Math.max(0,delta.length()-.49)));
      const p:Vec3=[delta.x,config.seat.eyeHeightM+delta.y,.9+delta.z];
      return {tick,presses:[],head:{...raw.head,p},hands:{
        left:trackedHand("left",left.joints,left),right:trackedHand("right",right.joints,right)}};
    }});
    const wait=(ready:()=>boolean)=>{while(w.tick<4000&&!ready()) engine.step(1); expect(ready()).toBe(true);};
    wait(()=>w.game.pending?.actor==="You"&&w.game.pending.what==="ante");
    hands.add(scriptFor(config,tablePort,w,{do:"push_stacks",stacks:config.game.anteStacks},false)!);
    wait(()=>hands.idle()&&w.game.pending?.actor==="You"&&w.game.pending.what==="turn");
    const t=moneyOf(w.things,"You").filter(o=>o.kind==="stack"&&o.where==="table"&&o.asleep).sort((a,b)=>b.p[1]-a.p[1])[0]!;
    const bank=()=>JSON.stringify([w.game.stepNumber,w.game.pending,w.game.view?.potStacks,w.game.view?.seats.You.stacks,worthOf(moneyOf(w.things,"You"))]);
    const before=bank();
    engine.step(570);
    hands.add([{do:"take",hand:"left",thing:t.id},{do:"toss",hand:"left",toward:[-.69,.44]},{do:"rest",hand:"left"}]);
    let held=-1,exit=-1,floor=-1,pick=-1,air=-1,rest=-1,prior:Vector3[]|undefined,origin:Vec3|undefined;
    let peakR=0,peakL=0,miss=0,minY=Infinity,peakCash=0,firstTouch=-1,pickups=0;
    const trace:unknown[]=[];
    for(let n=0;n<420;n++){
      const last=new Vector3(...t.p);
      engine.step(1);
      const tick=w.tick;
      expect(bank()).toBe(before);
      if(t.heldBy==="left" && held<0) held=tick;
      if(held>=0 && exit<0 && Math.hypot(t.p[0],t.p[2])>TABLE.radius) exit=tick;
      if(exit<0) continue;
      if(t.where==="floor"&&floor<0) floor=tick;
      for(const e of w.things.happened) if(e.what==="came_back"&&e.id===t.id){
        expect(e.on).toBe("Vince"); pick=tick; pickups++; origin=[...t.p];
      }
      if(pick>=0 && air<0 && t.where==="air") air=tick;
      if(air>=0 && rest<0 && t.where==="table"&&t.asleep) rest=tick;
      actor.drawAt(w,tick);
      const right=pos(bones.R),left=pos(bones.L);
      const dr=prior?right.distanceTo(prior[0]):0,dl=prior?left.distanceTo(prior[1]):0;
      peakR=Math.max(peakR,dr); peakL=Math.max(peakL,dl);
      prior=[right,left];
      if(floor>=0 && air<0){
        const touch=fingers(t,right);
        if(touch.inside && firstTouch<0) firstTouch=tick;
        minY=Math.min(minY,touch.minY);
        if(pick>=0){
          if(!touch.inside) miss++;
          peakCash=Math.max(peakCash,last.distanceTo(new Vector3(...t.p)));
        }
        if(tick===pick || tick===floor || tick%5===0 || dr>.06 || dl>.06)
          trace.push({tick,p:t.p.slice(),where:t.where,s:w.men.Vince.action,line:w.men.Vince.lineId,dr,dl,
            right:right.toArray(),left:left.toArray(),shoulder:pos(bones.R.parent!.parent!).toArray(),...touch});
      }
      if(rest>=0 && tick>rest+20) break;
    }
    console.log("SUMMARY77",JSON.stringify({tier,held,exit,floor,pick,origin,pickups,firstTouch,air,rest,peakCash,peakR,peakL,miss,minY,before,skipped:hands.skipped}));
    for(const row of trace) console.log("GRIP77",JSON.stringify(row));
    expect(hands.skipped).toEqual([]);
    expect(held>0 && exit>held && floor>exit && pick>=floor && air>pick && rest>air).toBe(true);
    expect(pickups).toBe(1);
    expect(rest-exit).toBeLessThanOrEqual(config.shop.returnSeconds*config.clock.tickHz);
    expect(peakCash).toBeLessThanOrEqual(.05);
    expect(Math.max(peakR,peakL)*1000).toBeLessThanOrEqual(BAR_MM);
    expect(firstTouch>=0 && firstTouch<=pick).toBe(true);
    expect(miss).toBe(0);
    expect(minY).toBeGreaterThanOrEqual(-.0001);
  }finally{rig.leave();}
},120000);
