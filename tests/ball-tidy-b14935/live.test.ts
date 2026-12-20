// Live systems, scripted purchase and poker keys, no named grip or world writes.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { add, sub, scale, smooth } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { sight } from "../../src/scenes/table/acts";
import { kindOf } from "../../src/scenes/table/kinds";
import { moneyOf, worthOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";

it("one paid and picked-up pink ball: a free drop, no contact, hidden gap, second ante", async () => {
  await readTheList();
  const night = startNight({ preset:"night.later",seed:1987,mode:"live",byHands:true,autoplay:false });
  const {engine} = night, w = engine.world;
  const hands = scriptedHands(config,tablePort,engine.ctx.random,[],{fingersOnly:true});
  const keys = pokerKeys(), queue: string[] = [];
  const id = "bought.1", ball = () => w.things.list.find(t=>t.id===id);
  let side: "left"|"right" = "right", carry = -1, offset: Vec3 = [0,0,0];
  let grip=-1, released=-1, floor=-1, still=-1, hidden=-1, swept=-1, gaps=0;
  const paid: string[] = [], antes: number[] = [], folds: number[] = [], contacts: string[] = [];
  const radius = Math.hypot(...kindOf("ball").size)/2;
  night.setSource({name:"scripted",at(tick,world) {
    const input = hands.at(tick,world);
    if (tick===30) input.presses.push("shop.buy:ball");
    input.presses.push(...queue.splice(0));
    if (carry>=0) {
      // Carry over the near edge, pause, open the fingers and return empty.
      const dt=tick-carry, h=input.hands[side];
      const blend=(n:number)=>smooth(Math.min(1,Math.max(0,n/60)));
      h.wrist.p=add(h.wrist.p,scale(offset,blend(dt)-blend(dt-100)));
      h.joints=jointsOf(side,h.wrist,h.pinch,h.curl);
      input.head.q=[-Math.sin(.14),0,0,Math.cos(.14)];
      input.desktopFovYDegrees=70;
    }
    return input;
  }});
  const step=()=>{
    const tick=w.tick, before=w.game.view;
    const gap=before?.stage==="none" && before.handNumber>0;
    if(gap) gaps++;
    engine.step(1);
    for(const e of w.game.happenings) {
      if(e.kind==="money_spent") paid.push(e.what);
      if(e.kind==="ante_paid" && e.seat==="You") antes.push(tick);
      if(e.kind==="move" && e.seat==="You" && e.move==="fold") folds.push(tick);
    }
    const t=ball();
    if(!t) return;
    for(const e of w.things.happened) if(e.id===id) {
      if(e.what==="hit" || e.what==="came_back") contacts.push(e.what+":"+e.on);
      if(e.what==="landed" && e.on==="floor" && floor<0) floor=tick;
    }
    if(w.shop.ballHeld?.some(b=>b.id===id)) contacts.push("caught");
    if(grip<0 && t.heldBy===side && w.hands[side].holds===id) grip=tick;
    if(grip>=0 && released<0 && t.heldBy===null) released=tick;
    if(floor>=0 && still<0 && t.where==="floor" && t.asleep) still=tick;
    if(still>=0 && gap && hidden<0 && sight(w.hands.head,70)?.outside(...t.p,radius)) hidden=tick;
    if(t.where==="away" && swept<0) swept=tick;
    if(swept>=0 && t.where!=="away") throw Error("revived "+tick);
  };
  const report=()=>({tick:w.tick,grip,released,floor,still,hidden,swept,gaps,paid,antes,folds,contacts,
    where:ball()?.where,p:ball()?.p,velocity:ball()?.v,spin:ball()?.w,owner:ball()?.owner,data:ball()?.data,
    orders:w.shop.bought,loose:night.set.shop.engine().buying.looseItems.map(b=>b.uid),
    hand:w.game.view?.handNumber,pending:w.game.pending,bank:w.game.view?.seats.You.dollars,
    physical:worthOf(moneyOf(w.things,"You")),skipped:hands.skipped});
  const wait=(ok:()=>boolean)=>{
    for(let i=0;i<5000 && !ok();i++) step();
    if(!ok()) throw Error("stalled "+JSON.stringify(report()));
  };
  const key=(what:string,k:string)=>{
    wait(()=>w.game.pending?.actor==="You" && w.game.pending.what===what);
    queue.push(keys.press(w,k)!); step();
  };
  wait(()=>ball()?.where==="table" && !!ball()?.asleep);
  const b=ball()!;
  expect(paid).toEqual(["ball"]);
  expect(b.kind).toBe("ball");
  side=b.p[0]<0?"left":"right";
  hands.add([{do:"take",hand:side,thing:id}]);
  wait(()=>hands.idle() && b.heldBy===side);
  carry=w.tick;
  offset=sub([side==="left"?-.34:.34,.92,.86],b.p);
  wait(()=>w.tick===carry+75);
  hands.add([{do:"drop",hand:side}]);
  wait(()=>w.tick===carry+165);
  hands.add([{do:"rest",hand:side}]);
  wait(()=>still>=0 && hands.idle());
  key("ante","a");
  wait(()=>w.game.pending?.what==="turn" && w.game.pending.actor==="You");
  expect(b.where).toBe("floor");
  key("turn","x");
  wait(()=>gaps>10);
  key("ante","a");
  wait(()=>w.game.pending?.what==="turn" && w.game.pending.actor==="You");
  console.log("BALL35",JSON.stringify(report()));
  expect(contacts).toEqual([]);
  expect(hands.skipped).toEqual([]);
  expect(grip>0 && grip<released && released<floor && floor<=still && still<hidden).toBe(true);
  expect([antes.length,folds.length,w.game.view!.handNumber]).toEqual([2,1,2]);
  expect(paid).toEqual(["ball"]);
  expect(w.shop.bought.map(b=>[b.uid,b.item])).toEqual([[id,"ball"]]);
  expect([w.game.view!.seats.You.dollars,worthOf(moneyOf(w.things,"You"))]).toEqual([170,17]);
  expect(swept).toBe(hidden);
  expect(b.where).toBe("away");
  expect(night.set.shop.engine().buying.looseItems.some(o=>o.uid===id)).toBe(false);
},120000);
