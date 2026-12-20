import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config } from "../../src/core/config";
import { sub } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { sight } from "../../src/scenes/table/acts";
import { kindOf } from "../../src/scenes/table/kinds";
import { readTheList } from "../../src/sound/testing/listread";

// B14872's three printed targets in 1120 x 630. Reproject the served
// die and Sal from current poses. Real mouse source, no writes to world.
it("paid pair off Sal: only the floor companion leaves in an unseen hand gap", async () => {
  await readTheList();
  const n = startNight({preset:"night.first",seed:1987,mode:"live",byHands:true,autoplay:false});
  const {engine} = n, w = engine.world, v = gameViews["room.v1"], aspect = 16/9;
  const fovDegrees = eyesFovDegrees(config,aspect);
  const mouse = mouseHands(config,tablePort,{aspect,fovDegrees,ahead:sub(v.aim,v.from)});
  const keys = pokerKeys(), queue:string[] = [];
  const uid = "bought.1", pair = () => w.things.list.filter(t=>t.id===uid || t.id===uid+".2");
  const paid:string[]=[], hits:string[]=[], rests:string[]=[], antes:number[]=[];
  let swept=-1, hidden=-1, grip=-1, launch=-1, gaps=0;
  const radius=Math.hypot(...kindOf("die").size)/2;
  n.setSource({name:"mouse",at(tick,world){
    const i=mouse.at(tick,world);
    i.presses.push(...queue.splice(0));
    // A deliberate look up after both rests. Only change input pose, never the table.
    if(launch>=0 && tick>launch+600) i.head.q=[Math.sin(.26),0,0,Math.cos(.26)];
    return i;
  }});
  const report=()=>({tick:w.tick,stage:w.game.view?.stage,pending:w.game.pending,paid,hits,rests,
    antes,grip,launch,gaps,hidden,swept,pair:pair().map(d=>[d.id,d.where,d.p,d.data]),
    orders:w.shop.bought,loose:n.set.shop.engine().buying.looseItems.map(b=>b.uid),
    replied:n.set.shop.dispatchedEvents().filter(e=>e.event.startsWith("hands.throw."))});
  const step=(count:number)=>{
    for(let j=0;j<count;j++){
      const tick=w.tick, view=w.game.view, gap=view?.stage==="none" && view.handNumber>0;
      engine.step(1);
      for(const e of w.game.happenings){
        if(e.kind==="money_spent") paid.push(e.what);
        if(e.kind==="ante_paid" && e.seat==="You") antes.push(tick);
      }
      const [a,b]=pair();
      if(!b) continue;
      if(grip<0 && a.heldBy==="right" && b.heldBy==="right" && b.data.with===a.id) grip=tick;
      if(launch<0 && a.data.throwTick===tick && b.data.throwTick===tick) launch=tick;
      for(const e of w.things.happened) if(e.id===a.id || e.id===b.id){
        if(e.what==="activity" && e.cue==="die.rest") rests.push(e.id);
        if(e.what==="hit" && e.on==="Sal") hits.push(e.id);
      }
      if(gap){
        gaps++;
        if(hidden<0 && sight(engine.lastInputs?.head,fovDegrees)?.outside(...b.p,radius) &&
          sight(w.hands.head,fovDegrees)?.outside(...b.p,radius)) hidden=tick;
      }
      if(b.where==="away" && swept<0) swept=tick;
      if(swept>=0 && b.where!=="away") throw Error("revived "+tick);
    }
  };
  const until=(ready:()=>boolean,max=5000)=>{
    for(let j=0;j<max && !ready();j++) step(1);
    if(!ready()) throw Error("stalled "+JSON.stringify(report()));
  };
  const point=(x:number,y:number,count:number)=>{mouse.push(w.tick,{type:"move",x,y});step(count);};
  until(()=>w.game.pending?.what==="ante" && w.game.pending.actor==="You");
  step(120);
  for(const [x,y] of [[563,521],[560,514],[580,508]]){
    point(x/560-1,1-y/315,30); mouse.push(w.tick,{type:"down"}); step(8);
    mouse.push(w.tick,{type:"up"}); step(120);
  }
  until(()=>pair().length===2 && pair().every(t=>t.asleep));
  step(120);
  const [a,b]=pair();
  point(...mouse.screenOf(a.p)!,34);
  mouse.push(w.tick,{type:"key",code:"KeyE",down:true}); step(60);
  point(...mouse.screenOf(a.p)!,28); point(...mouse.screenOf(a.p)!,16);
  mouse.push(w.tick,{type:"down"}); until(()=>grip>=0,150);
  mouse.push(w.tick,{type:"key",code:"KeyE",down:false}); step(90);
  point(...mouse.screenOf(w.men.Sal!.headDrawn!.p)!,44);
  mouse.push(w.tick,{type:"up"}); until(()=>launch>=0,130); step(607);
  console.log("LAND",JSON.stringify(report()));
  expect([a.where,b.where]).toEqual(["table","floor"]);
  expect([a.data.on,b.data.on]).toEqual(["felt","floor"]);
  const face=a.data.face;
  const play=(what:string,key:string)=>{
    until(()=>w.game.pending?.actor==="You" && w.game.pending.what===what);
    queue.push(keys.press(w,key)!); step(1);
  };
  play("ante","a"); play("turn","x"); until(()=>gaps>10);
  play("ante","a"); until(()=>w.game.pending?.actor==="You" && w.game.pending.what==="turn");
  console.log("NEXT",JSON.stringify(report()));
  expect([paid,antes.length,w.game.view!.handNumber]).toEqual([["dice"],2,2]);
  expect([hits.sort(),rests.sort()]).toEqual([[a.id,b.id],[a.id,b.id]]);
  expect(report().replied.map(e=>e.event)).toEqual(["hands.throw.sal"]);
  expect([report().loose,a.where,a.data.face]).toEqual([[uid],"table",face]);
  expect(hidden).toBeGreaterThan(launch);
  expect(swept).toBe(hidden);
  expect(b.where).toBe("away");
},120000);
