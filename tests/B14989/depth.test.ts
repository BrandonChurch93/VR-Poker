// B14989: independently read both skinned wrists, simulated vs drawn
// head and every distal pad over the felt. Reuse the B14986 live fixture.
import { TABLE } from "../../src/scenes/table/layout";
import headTable from "../../src/scenes/vince/built/head.json";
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


for (const tier of ["rough","film"] as const) it.each([2043,2074])(
  tier+" post-throw tap: fingertip depth against row and felt (%d)", async interrupt=>{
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
    const head=(actor as unknown as {head:{root:Object3D}}).head.root;
    const trace:unknown[]=[];
    let prior:Vector3[]|undefined, peakR=0,peakL=0,headGap=0,board=Infinity,felt=Infinity;
    let ask=-1,end=-1,air=-1,closest=Infinity,hit=-1,rest=-1,claims=0,played=0;
    const top = row().find(b=>b.data.slot===0)!.p[1]+half.y;
    let cardDepth=Infinity;
    while(w.tick<2190) {
      if(w.tick===interrupt) s.inbox.push({action:"ask for cards",args:[0],must:true});
      engine.step(1);
      const tick=w.tick;
      if(tick<2010) continue;
      const shown=actor.drawAt(w,tick);
      expect(bank()).toBe(before);
      if(s.action==="ask for cards"){
        if(ask<0){ ask=tick; end=s.actionUntil; }
        expect(s.args).toEqual([0]);
        expect(shown.now?.name).toContain("ask-for-cards");
        played++;
      }
      if(w.things.happened.some(e=>e.what==="came_back" && e.id===t.id)) claims++;
      if(claims && t.where==="air" && air<0) air=tick;
      if(air>=0 && t.where==="table" && t.asleep && rest<0) rest=tick;
      const right=pos(bones.R), left=pos(bones.L);
      const dr=prior?right.distanceTo(prior[0]):0, dl=prior?left.distanceTo(prior[1]):0;
      peakR=Math.max(peakR,dr); peakL=Math.max(peakL,dl); prior=[right,left];
      const middle=head.localToWorld(new Vector3().fromArray(headTable.middleOwn));
      const dh=middle.distanceTo(new Vector3(...s.headDrawn!.p));
      headGap=Math.max(headGap,dh);
      const cards=row();
      expect(cards.map(o=>[o.id,o.p,o.q])).toEqual(initial);
      const pad=fingers(cards.find(b=>b.data.slot===0)!,right);
      board=Math.min(board,pad.minY);
      if(air>=0) {
        felt=Math.min(felt,pad.over);
        if(pad.gap<closest){closest=pad.gap;hit=tick;}
        if(pad.gap<.001) cardDepth=Math.min(cardDepth,pad.minY-top);
      }
      trace.push({tick,dr,dl,dh,board:pad.minY,felt:pad.over,gap:pad.gap,surface:pad.minY-top,
        wrist:right.toArray(),action:s.action,clip:shown.now?.name});
    }
    console.log("DEPTH89",JSON.stringify({tier,interrupt,ask,end,played,claims,air,rest,
      closest,hit,peakR,peakL,headGap,board,felt,top,cardDepth,trace}));
    expect.soft([ask,end,played]).toEqual(interrupt===2043?[2044,2140,96]:[2076,2172,96]);
    expect.soft([claims,air,rest]).toEqual([1,2122,2151]);
    expect.soft(Math.max(peakR,peakL)*1000).toBeLessThanOrEqual(BAR_MM);
    expect.soft(headGap).toBeLessThan(.03);
    expect.soft(board).toBeGreaterThanOrEqual(-.0001);
    expect.soft(hit>air && hit<end).toBe(true);
    expect.soft(closest).toBeLessThan(.0001);
    expect.soft(felt).toBeGreaterThanOrEqual(-.0001);
    expect.soft(cardDepth).toBeGreaterThanOrEqual(-.0001);
  } finally { rig.leave(); }
},120000);
