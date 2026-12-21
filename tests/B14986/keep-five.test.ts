// B14977 tracked joint lead-in and independent distal-skin reader, with
// the five oriented card boxes as the target rather than the ten.
import { spotOf } from "../../src/scenes/table/cards";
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
const half=new Vector3(...kindOf("card").size).multiplyScalar(.5);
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


for (const tier of ["rough","film"] as const) it.each([2043,2074])(
  tier+" keeps all five: the busy hand taps the cards after the throw (%d)", async interrupt=>{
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

    // A forced inbox request during You's turn is not Vince's turn_started.
    // Verify the same five unmoved card boxes, not a hypothetical held fan.
    const row = () => w.things.list.filter(o=>o?.kind==="card" && o.data.seat==="Vince" &&
      spotOf(o)==="row" && o.where==="table" && !o.data.path);
    const initial = row().map(o=>[o.id,[...o.p],[...o.q]]);
    expect(initial.length).toBe(5);
    const s = w.men.Vince;
    let applied=-1, end=-1, air=-1, closest=Infinity, at=-1, peak=0, prior:Vector3|undefined;
    let above=0, after=0, steps=0;
    const trace:unknown[]=[];
    while(w.tick<2190) {
      if(w.tick===interrupt) s.inbox.push({action:"ask for cards",args:[0],must:true});
      engine.step(1);
      if(w.tick<=interrupt) continue;
      const drawn=actor.drawAt(w,w.tick);
      if(s.action==="ask for cards"){
        if(applied<0){ applied=w.tick; end=s.actionUntil; }
        expect(s.args).toEqual([0]);
        expect(drawn.now?.name).toContain("ask-for-cards");
        steps++;
      }
      expect(bank()).toBe(before);
      const wrist=pos(bones.R);
      if(prior) peak=Math.max(peak,prior.distanceTo(wrist));
      prior=wrist;
      if(t.where==="man") above++;
      if(above && t.where==="air" && air<0) air=w.tick;
      if(air<0) continue;
      const cards=row();
      expect(cards.length).toBe(5);
      expect(cards.map(o=>[o.id,o.p,o.q])).toEqual(initial);
      const gaps=cards.map(b=>fingers(b,wrist).gap);
      const gap=Math.min(...gaps);
      if(gap<closest){ closest=gap; at=w.tick; }
      after=gap;
      trace.push([w.tick,s.action,drawn.now?.step,gap,wrist.toArray(),cards[gaps.indexOf(gap)].id]);
    }
    console.log("TAP86",JSON.stringify({tier,interrupt,applied,end,air,closest,at,peak,after,steps,initial,trace}));
    expect.soft(applied).toBeGreaterThan(interrupt);
    expect.soft(steps).toBe(end-applied);
    expect.soft(air).toBeGreaterThan(applied);
    expect.soft(at).toBeGreaterThan(air);
    expect.soft(at).toBeLessThan(end);
    expect.soft(closest).toBeLessThan(.001);
    expect.soft(after).toBeGreaterThan(.01);
    expect.soft(peak*1000).toBeLessThanOrEqual(BAR_MM);
  } finally { rig.leave(); }
},120000);
