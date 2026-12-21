// B14996: new board disturbances, not the previous nudge or ask cases.
// B14977 joint lead-in; measured distal skin and both actual wrists.
import { clockNumbers } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { bringBackStrays, grabNear, hold, carry } from "../../src/scenes/table/queries";
import { makeThing, wake, stepFreeThings } from "../../src/scenes/table/things";
import { sidePose } from "../../src/scenes/table/side-reach";
import { potOf } from "../../src/scenes/table/money";
import { TABLE } from "../../src/scenes/table/layout";
import headTable from "../../src/scenes/vince/built/head.json";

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
  return (t:Pick<Thing,"p"|"q">,wrist:Vector3)=>{
    const v=new Vector3(), p=new Vector3(...t.p), q=new Quaternion(...t.q).invert();
    let inside=0,minY=Infinity,longest=0,gap=Infinity, over=Infinity;
    for(const {mesh,i} of points){
      mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
      minY=Math.min(minY,v.y);
      if(Math.hypot(v.x,v.z)<=TABLE.radius) over=Math.min(over,v.y-TABLE.feltY);
      longest=Math.max(longest,v.distanceTo(wrist));
      v.sub(p).applyQuaternion(q);
      const d=Math.hypot(Math.max(0,Math.abs(v.x)-half.x),Math.max(0,Math.abs(v.y)-half.y),Math.max(0,Math.abs(v.z)-half.z));
      if(!d) inside++;
      gap=Math.min(gap,d);
    }
    return {inside,minY,longest,gap,over};
  };
}


for (const tier of ["rough","film"] as const) it.each([.57,-.94])(
  tier+" unattended ten skids past the reservation boundary (%s m/s)", async speed=>{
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
    const bank=()=>JSON.stringify([w.game.stepNumber,w.game.pending,w.game.view?.potStacks,w.game.view?.seats.You.stacks,worthOf(moneyOf(w.things,"You")),worthOf(potOf(w.things))]);
    const before=bank();
    engine.step(570);
    hands.add([{do:"take",hand:"left",thing:t.id},{do:"toss",hand:"left",toward:[-.69,.44]},{do:"rest",hand:"left"}]);


    const head=(actor as unknown as {head:{root:Object3D}}).head.root;
    let exit=-1,held=-1,floor=-1,interrupt=-1,claim=-1,air=-1,rest=-1,cancel=-1;
    let missed=0,contacts=0,claims=0,peakR=0,peakL=0,peakCash=0,headGap=0,board=Infinity;
    let first=-1,atClaim=-1,shift=0,minX=Infinity,anchor=0;
    let prior:Vector3[]|undefined;
    const trace:unknown[]=[];
    while(w.tick<2180){
      if(interrupt<0 && w.tick-Number(t.data.sideSince)-1===30){
        expect(t.where).toBe("floor");
        expect(t.heldBy).toBeNull();
        interrupt=w.tick;anchor=t.p[0];wake(t);t.v=[speed,0,0];
      }
      const last=new Vector3(...t.p);
      engine.step(1);
      const tick=w.tick;
      if(t.heldBy==="left" && held<0) held=tick;
      if(held>0 && exit<0 && Math.hypot(t.p[0],t.p[2])>TABLE.radius) exit=tick;
      if(exit<0) continue;
      if(t.where==="floor" && floor<0) floor=tick;
      if(floor<0) continue;
      expect(bank()).toBe(before);
      expect(t.owner).toBe("You");
      expect(w.things.list.filter(o=>o?.id===t.id)).toHaveLength(1);
      if(t.where==="floor" && interrupt>=0){
        shift=Math.max(shift,Math.abs(t.p[0]-anchor)); minX=Math.min(minX,t.p[0]);
        expect(t.data.path).not.toBe(true);
      }
      if(cancel<0 && t.data.sideCancel!=null) cancel=tick;
      for(const e of w.things.happened)if(e.what==="came_back" && e.id===t.id){
        claim=tick;claims++;expect(e.on).toBe("Vince");
      }
      if(claim>0 && t.where==="air" && air<0) air=tick;
      if(air>0 && t.where==="table" && t.asleep && rest<0) rest=tick;
      actor.drawAt(w,tick);
      const right=pos(bones.R),left=pos(bones.L);
      const dr=prior?right.distanceTo(prior[0]):0,dl=prior?left.distanceTo(prior[1]):0;
      prior=[right,left];peakR=Math.max(peakR,dr);peakL=Math.max(peakL,dl);
      const headAt=head.localToWorld(new Vector3().fromArray(headTable.middleOwn));
      const dh=headAt.distanceTo(new Vector3(...w.men.Vince.headDrawn!.p));
      headGap=Math.max(headGap,dh);
      const touch=fingers(t,right);
      board=Math.min(board,touch.minY);
      if(tick>floor) peakCash=Math.max(peakCash,last.distanceTo(new Vector3(...t.p)));
      if(touch.inside && first<0) first=tick;
      if(tick===claim) atClaim=touch.inside;
      if(claim>0 && air<0) { if(touch.inside)contacts++;else missed++; }
      trace.push({tick,where:t.where,p:[...t.p],sleep:t.asleep,held:t.heldBy,exit:t.data.stackExit,
        since:t.data.sideSince,cancel:t.data.sideCancel,leave:t.data.sideLeave,path:t.data.pathT0,
        right:right.toArray(),dr,dl,dh,inside:touch.inside,gap:touch.gap,board:touch.minY});
    }
    console.log("SLIDE96",JSON.stringify({tier,speed,exit,floor,interrupt,shift,minX,cancel,claim,first,
      atClaim,contacts,missed,claims,air,rest,peakR,peakL,peakCash,headGap,board,before,trace}));
    expect.soft(hands.skipped).toEqual([]);
    expect.soft(exit>held && floor>exit && interrupt>floor && claim>interrupt && air>claim && rest>air).toBe(true);
    expect.soft(shift).toBeGreaterThan(.012);
    if(speed<0) expect.soft(minX).toBeLessThan(-1.009);
    expect.soft(claims).toBe(1);
    expect.soft(rest-exit).toBeLessThanOrEqual(config.shop.returnSeconds*config.clock.tickHz);
    expect.soft(peakCash).toBeLessThanOrEqual(.05);
    expect.soft(Math.max(peakR,peakL)*1000).toBeLessThanOrEqual(BAR_MM);
    expect.soft(headGap).toBeLessThan(.03);
    expect.soft(board).toBeGreaterThanOrEqual(-.0001);
    expect.soft(first>=floor && first<=claim).toBe(true);
    expect.soft(atClaim).toBeGreaterThan(0);
    expect.soft(missed).toBe(0);
  } finally { rig.leave(); }
},120000);

it.each([1,3,6])("player takes the same free ten %d ticks into a skid", elapsed=>{
  // Table contract test: query a real grabbable and call the table's hold.
  // This does not assert a seated headset can reach Vince's boards.
  const w=emptyWorld(config,1987), clock=clockNumbers();
  const t=makeThing(w.things,"stack",[-.972,.003,.403],{
    where:"floor",owner:"You",data:{spot:"pile",pile:0,stackExit:0},
  });
  const before=worthOf(moneyOf(w.things,"You"));
  const trace:unknown[]=[];
  let previous=0,peak=0;
  for(let tick=48;tick<=155;tick++){
    if(tick===78){ expect(t.data.sideSince).toBe(48); wake(t); t.v=[.57,0,0]; }
    if(tick===78+elapsed){
      expect(t.where).toBe("floor");expect(t.heldBy).toBeNull();
      expect(grabNear(w.things,t.p)).toBe(t.id);
      expect(hold(w.things,t.id,"left",{p:[...t.p],q:[...t.q]})).toBe(true);
    }
    if(tick>=78+elapsed) carry(w.things,t.id,"left",{p:[-.961,Math.min(.21,.015+.012*(tick-78-elapsed)),.403],q:[0,0,0,1]});
    stepFreeThings(w.things,clock,tick);
    expect(bringBackStrays(w.things,tick,clock,"floor",w.men.Vince)).toEqual([]);
    expect(w.things.list.filter(o=>o?.id===t.id)).toHaveLength(1);
    expect(worthOf(moneyOf(w.things,"You"))).toBe(before);
    expect(t.data.path).not.toBe(true);
    const pose=sidePose(w,tick+1),share=pose?.share??0;
    if(tick>=78+elapsed){
      expect(t.heldBy).toBe("left");expect(t.where).toBe("hand");
      expect(share).toBeLessThanOrEqual(previous);
      if(pose)expect(pose.at[1]).toBe(.003);
    }
    peak=Math.max(peak,Math.abs(share-previous));previous=share;
    trace.push({tick,where:t.where,held:t.heldBy,p:[...t.p],share,cancel:t.data.sideCancel});
  }
  console.log("RECLAIM96",JSON.stringify({elapsed,before,peak,trace}));
  expect(t.data.sideSince).toBeUndefined();expect(previous).toBe(0);expect(peak).toBeLessThan(.04);
  expect(w.things.happened.filter(e=>e.what==="came_back")).toEqual([]);
});
