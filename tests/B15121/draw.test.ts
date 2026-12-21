import assert from "node:assert/strict";
import { it } from "vitest";
import { Euler, PerspectiveCamera, Quaternion } from "three";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { createRandom } from "../../src/core/random";
import { stereoSample } from "../../src/core/stereo";
import { stillInputs, type Pose, type StereoSample, type Vec3 } from "../../src/core/world";
import { add, dist, lerp3, rot, sub } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { REACH } from "../../src/hands/reach";
import { shoulderOf } from "../../src/hands/sleeve";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { cardsOf, handOf } from "../../src/scenes/table/cards";
import { kindOf } from "../../src/scenes/table/kinds";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { homeOf } from "../../src/scenes/table/queries";
import { layAt } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { leaningHead } from "../lean-input";

// A projection fixture per engine step, not a recorded headset frame.
const projectionMatrix = new PerspectiveCamera(85,1,.03,12).projectionMatrix.elements;
function stereo(head: Pose){
  const [x,y,z,w] = head.q;
  const transform = ([a,b,c]:Vec3) => ({position:{x:a,y:b,z:c},orientation:{x,y,z,w}});
  const views=["left","right"].map((eye,i)=>({
    eye,projectionMatrix,transform:transform(add(head.p,rot(head.q,[i?.032:-.032,0,0]))),
  }));
  const pair=stereoSample({transform:transform(head.p),views});
  assert(pair);
  return pair;
}

it("a low right-hand release at the draw waits for both pairs and does not wager, swap or gift",async()=>{
  await readTheList();
  const n=startNight({preset:"night.later",seed:1987,mode:"live",byHands:true,autoplay:false});
  const w=n.engine.world, initial=stillInputs(0,config);
  const script=scriptedHands(config,tablePort,createRandom(w.seed),[],{fingersOnly:true});
  const lean=leaningHead();
  let last:StereoSample|undefined, shift:Vec3=[0,0,0], yaw=0, open=false, measuring=false;
  let arm=0, headTravel=0, peak=0, prior:Vec3|undefined;
  const ctl=headsetSource((tick,world)=>{
    const a=script.at(tick,world);
    a.hands.right.wrist.p=add(a.hands.right.wrist.p,shift);
    const head=lean(a);
    if(measuring){
      head.q=new Quaternion().setFromEuler(new Euler(-.55+.55*yaw/1.54,-yaw,0,"YXZ")).toArray();
      const move=sub(head.p,initial.head.p);
      headTravel=Math.max(headTravel,dist(head.p,initial.head.p));
      for(const s of ["left","right"] as const) arm=Math.max(arm,dist(add(shoulderOf(s),move),a.hands[s].wrist.p));
      if(prior) peak=Math.max(peak,dist(prior,a.hands.right.wrist.p)*config.clock.tickHz);
      prior=[...a.hands.right.wrist.p];
    }
    const left=emulatedController(a.hands.left),right=emulatedController(a.hands.right);
    if(open) right.trigger=right.squeeze=0;
    return {head,left:{...left,joints:null},right:{...right,joints:null}};
  },initial);
  n.setSource({name:"controllers",at(tick,world){
    const input=ctl.at(tick,world), pair=stereo(input.head);
    input.stereoView=last?{...pair,tick,previous:last}:null;
    last=pair;
    return input;
  }});
  const prompt=(what:string)=>w.game.pending?.actor==="You"&&w.game.pending.what===what;
  let inspect:(()=>void)|undefined;
  const log=()=>JSON.stringify({tick:w.tick,pending:w.game.pending,skipped:script.skipped,holds:[w.hands.left.holds,w.hands.right.holds],arm,headTravel,peak});
  const step=()=>{
    n.engine.step(1);
    assert(ctl.kinds().left==="controller"&&ctl.kinds().right==="controller"&&!n.engine.lastInputs!.presses.length);
    inspect?.();
  };
  const until=(done:()=>boolean,limit=4800)=>{
    while(!done()&&limit-->0)step();
    assert(done(),log());
  };
  const play=(...actions:ScriptStep[])=>{
    script.add(actions);step();until(()=>script.idle());assert.deepEqual(script.skipped,[]);
  };
  until(()=>prompt("ante"));
  play(...scriptFor(config,tablePort,w,{do:"push_stacks",stacks:config.game.anteStacks},false)!);
  until(()=>prompt("turn"));
  play({do:"knock",hand:"left"},{do:"rest",hand:"left"});
  until(()=>prompt("draw"));
  const lost=moneyOf(w.things,"You").filter(t=>t.kind==="stack"&&t.where==="table"&&t.asleep&&t.data.pile===1)
    .sort((a,b)=>b.p[1]-a.p[1])[0]!;
  const state=()=>JSON.stringify([w.game.stepNumber,w.game.pending,w.game.view!.seats.You.cards,
    handOf(w.things,"You").map(t=>[t.id,t.data.slot]),w.game.view!.potStacks,worthOf(potOf(w.things)),
    ...(["You","Vince","Donnie","Sal"] as const).map(s=>[w.game.view!.seats[s].stacks,worthOf(moneyOf(w.things,s))])]);
  const before=state(), start=w.tick, home=homeOf(w.things,lost)!, radius=Math.hypot(...kindOf("stack").size)/2;
  const marks:Record<string,number>={};
  let position:Vec3|undefined, target:Vec3|undefined, receipts=0;
  const clear=(s:StereoSample,p:Vec3)=>[s.left,s.right].every(eye=>
    eye.some(([x,y,z,d])=>x*p[0]+y*p[1]+z*p[2]+d < -radius-1e-6));
  console.log("draw",start,lost.id,lost.p,before);
  inspect=()=>{
    const tick=w.tick-1;
    assert.equal(state(),before);
    assert(!w.hands.reading.length&&!w.hands.moves.some(m=>m.do!=="thing"));
    assert(!w.game.happenings.some(h=>h.kind==="money_spent"||h.kind==="cards_swapped"||h.kind==="move_refused"));
    assert.equal(new Set(cardsOf(w.things).map(t=>t.id)).size,52);
    assert.equal(w.things.list.filter(t=>t.id===lost.id).length,1);
    assert(lost.owner==="You"&&lost.data.spot==="pile"&&!lost.data.path&&lost.where!=="man");
    assert(!Object.values(w.men).some(m=>m.handback?.id===lost.id||m.catchMotion?.id===lost.id));
    assert(!w.things.happened.some(e=>e.id===lost.id&&e.what==="came_back"));
    if(lost.heldBy==="right"&&w.hands.right.holds===lost.id) marks.held??=tick;
    if(marks.held&&!lost.heldBy)marks.release??=tick;
    if(marks.release)assert(!w.hands.right.holds&&!w.hands.left.holds&&!lost.heldBy);
    if(lost.where==="floor")marks.floor??=tick;
    if(!position&&lost.where==="floor"&&lost.asleep){
      marks.still=tick;position=[...lost.p];
      const trial={...lost,data:{...lost.data}};
      layAt(w.things,trial,...home.at,home.q);target=trial.p;
      console.log("settled",marks,position,target,log());
      assert(position[0]>0&&position[2]>1.35);
    }
    if(position&&target){
      const view=n.engine.lastInputs!.stereoView!;
      if([position,target].every(p=>clear(view,p)&&clear(view.previous,p)))marks.hidden??=tick;
      if(lost.where==="table")marks.return??=tick;
      receipts+=w.things.happened.filter(e=>e.id===lost.id&&e.what==="landed"&&e.speed===0&&e.on==="felt").length;
      assert.equal(marks.return,marks.hidden,JSON.stringify({marks,p:lost.p,data:lost.data}));
      assert(dist(lost.p,marks.return?target:position)<1e-6);
    }
  };
  measuring=true;
  play({do:"take",hand:"right",thing:lost.id});
  assert.equal(w.hands.right.holds,lost.id,log());
  const move=(to:Vec3,count:number)=>{
    const from=shift;
    for(let i=1;i<=count;i++){shift=lerp3(from,to,i/count);step();}
  };
  const carry=(p:Vec3,count:number)=>move(add(shift,sub(p,lost.p)),count);
  carry([-.24,.968,.39],10);
  carry([.342,.968,.52],26);
  carry([.342,.94,.82],14);
  carry([.342,.835,1.052],12);
  carry([.342,.835,1.198],6);
  console.log("release",lost.p,w.hands.right.wrist.p,log());
  assert.equal(lost.heldBy,"right");
  open=true;
  move(add(shift,[0,0,.024]),1);
  move(add(shift,[0,.09,-.09]),12);
  move([0,0,0],47);
  until(()=>!!position,100);
  for(let i=0;i<193;i++)step();
  assert(!marks.return);
  for(let i=1;i<=65;i++){yaw=i*1.54/65;step();}
  for(let i=0;i<60;i++)step();
  console.log("finish",marks,receipts,log());
  assert(start<marks.held&&marks.held<marks.release&&marks.release<marks.floor&&marks.floor<=marks.still&&marks.still+193<marks.return);
  assert(arm<=REACH.stretchM+1e-6 && headTravel<=REACH.leanMostM+1e-6 && peak<3.5);
  assert.equal(receipts,1);
  assert(lost.where==="table"&&lost.asleep);
});
