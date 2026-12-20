// Controlled reader samples, not engine play. Alternate which hand drops
// and which hand is still full on the next, deliberate empty-hand stroke.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { rot } from "../../src/hands/math";
import { getHouseCardLayout } from "../../src/shop/card";
import { tapPose } from "../../src/shop/cardhands";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, createCardTouchReader } from "../../src/shop/touch";

for (const side of ["left","right"] as const) for (const plate of ["buy","back"] as const)
  it(side+" release cannot "+plate+"; first fresh stroke can", ({task}) => {
    const {engine}=startNight({preset:"night.later"});
    engine.step(6);
    const w=engine.world, pose=cardPoseOfWorld(w)!;
    const grid=cardStateOfWorld(w);
    const detail={...grid,open:true,view:"detail" as const,selectedItemId:getHouseCardLayout(grid).tiles[0].id};
    const [u,v,r,b]=getHouseCardLayout(detail)[plate]!.uv;
    const point=cardPointOfUv(pose,(u+r)/2,(v+b)/2), normal=rot(pose.q,[0,1,0]);
    const reader=createCardTouchReader(config);
    const trace:unknown[]=[];
    Object.assign(task.meta,{trace});
    let tick=100;
    const read=(off:number, holds:string|null)=>{
      const p=tapPose(side,point,normal,off);
      w.hands[side]={...w.hands[side],wrist:{p:p.p,q:p.q},curl:p.curl,pinch:p.pinch,holds};
      const presses=reader.read(w,tick++,detail);
      const f=reader.last().fingers.find(a=>a.side===side)!;
      trace.push({off,holds,gap:f.gapM,hit:f.hit.press,touching:f.touching,presses});
      return presses;
    };
    const drop=[...read(.05,null),...read(.025,"stack.You.14"),...read(.002,null)];
    expect(reader.last().fingers.find(a=>a.side===side)).toMatchObject({touching:true,hit:{press:"shop."+plate}});
    w.hands[side==="left"?"right":"left"].holds="ranking_card";
    const fresh=[...read(.025,null),...read(.002,null)];
    expect({drop,fresh}).toEqual({drop:[],fresh:["shop."+plate]});
  });
