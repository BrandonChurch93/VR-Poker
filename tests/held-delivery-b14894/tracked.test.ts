// Joint frames, not a physical headset. Menu and ante via the existing finger
// script; trackedHands from before reaching for the paid glass through the pour.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type Vec3 } from "../../src/core/world";
import { gripFor } from "../../src/hands/grips";
import { add, cross, lerp3, norm, qAxis, qConj, qMul, qSlerp, rot, scale, sub, toRoom } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { closedFor, graspPose, restPose, wristFor, type HandPose } from "../../src/hands/poses";
import { jointsOf, palmPointLocal } from "../../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { trackedHands } from "../../src/hands/sources/tracked";
import { tablePort } from "../../src/hands/table-port";
import { mouthPointOf } from "../../src/scenes/table/pour";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

it.each(["toward","away"])("paid glass still held, tracked joints tip %s", direction => {
  const n = startNight({ mode:"live",preset:"night.later",seed:1987,byHands:true,autoplay:false });
  const {engine}=n, w=engine.world;
  const hands=scriptedHands(config,tablePort,engine.ctx.random,[],{fingersOnly:true});
  n.setSource(hands);
  const wait=(done:()=>boolean) => {
    for(let i=0;i<6000 && !done();i++) engine.step(1);
    expect(done()).toBe(true);
  };
  const act=(...steps:ScriptStep[])=>{
    hands.add(steps);
    wait(()=>hands.idle());
    expect(hands.skipped).toEqual([]);
  };
  const tap=(target:Extract<ScriptStep,{do:"tap_card"}>["target"]):ScriptStep=>({do:"tap_card",hand:"right",target});
  wait(()=>w.game.pending?.what==="ante" && w.game.pending.actor==="You");
  act(tap("open"),tap({category:"Buy it again"}),tap({item:"glass"}),tap("buy"),tap("back"));
  wait(()=>w.shop.bought.length===1);
  const id=w.shop.bought[0].uid;
  act(...scriptFor(config,tablePort,w,{do:"push_stacks",stacks:config.game.anteStacks},false)!);
  const glass=()=>w.things.list.find(t=>t.id===id)!;
  wait(()=>w.game.pending?.what==="turn" && w.game.pending.actor==="You" && glass().asleep);
  expect(glass().data.bought).toBe(id);
  expect(w.things.list.some(t=>t.id==="glass.You" && !t.heldBy)).toBe(true);

  const first=stillInputs(0,config), right=restPose("right",config);
  let left=restPose("left",config);
  const head={...first.head,p:add(first.head.p,[-.20,0,-.32])};
  n.setSource(trackedHands(()=>({head,
    left:jointsOf("left",left,left.pinch,left.curl),
    right:jointsOf("right",right,right.pinch,right.curl),
  }),first));
  const rows:{tick:number;man:unknown;litres:unknown;rim:Vec3;axis:Vec3;wet:unknown;spill:boolean}[]=[];
  let grip:number|undefined;
  const go=(goal:HandPose,count:number)=>{
    const start=left;
    for(let i=1;i<=count;i++){
      left={...goal,p:lerp3(start.p,goal.p,i/count),q:qSlerp(start.q,goal.q,i/count)};
      const tick=w.tick;
      engine.step(1);
      const t=glass();
      if(grip!==undefined) {
        expect([w.hands.left.holds,t.heldBy,w.hands.more?.left?.grabbedAt]).toEqual([id,"left",grip]);
      }
      if(t.data.deliveryTick!==tick) continue;
      rows.push({tick,man:t.data.deliveryMan,litres:t.data.deliveryL,rim:mouthPointOf(t),
        axis:rot(t.q,[0,1,0]),wet:t.data.wetTick===tick?t.data.wetOn:null,
        spill:w.things.happened.some(r=>r.id===id&&r.what==="spill")});
    }
  };
  go(left,20);
  const shape=tablePort.shape(w,id)!;
  const grasp=graspPose("left",config,shape), palm=toRoom(grasp,palmPointLocal("left"));
  const x=palm[0]-shape.p[0],z=palm[2]-shape.p[2],r=shape.radius/Math.hypot(x,z);
  grasp.p=wristFor(grasp.q,palmPointLocal("left"),add(shape.p,[x*r,shape.halfHeight,z*r]));
  go({...grasp,p:add(grasp.p,[0,.13,0])},24);
  go(grasp,15);
  go(grasp,8);
  go({...grasp,...closedFor(gripFor("left",shape))},26);
  expect(w.hands.left.holds).toBe(id);
  grip=w.hands.more?.left?.grabbedAt;
  expect(grip).toBeGreaterThan(0);
  go({...left,p:add(left.p,[0,.165,0])},17);
  const wrist=w.hands.left.wrist;
  const offset=rot(qConj(wrist.q),sub(glass().p,wrist.p));
  const mid=w.men.Vince.headDrawn!.p;
  const outward=norm([head.p[0]-mid[0],0,head.p[2]-mid[2]]);
  const center=add(add(mid,scale(outward,.25)),[0,.09,0]);
  const over={...left,p:wristFor(wrist.q,offset,center),q:wrist.q};
  go(over,40);
  go(over,60);
  const axis=cross([0,1,0],scale(outward,direction==="toward"?-1:1));
  const q=qMul(qAxis(axis,2*Math.PI/3),over.q);
  go({...over,q,p:wristFor(q,offset,center)},12);
  go(over,12);
  console.log("TRACK94",JSON.stringify({direction,id,grip,mid,rows}));
  expect(rows.some(r=>r.spill)).toBe(true);
  if(direction==="toward") {
    expect(rows.some(r=>r.spill && r.man==="Vince" && Number(r.litres)>0 && !r.wet)).toBe(true);
  } else {
    expect(rows.every(r=>r.man==="" && r.litres===0 && !!r.wet)).toBe(true);
  }
},120_000);
