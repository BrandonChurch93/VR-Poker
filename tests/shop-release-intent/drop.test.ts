// B14806. Mouse itinerary from the B14804 observation (b5525acc5).
// Only the card reader and the ordinary ante are under test, not the
// separate reach/overlap diagnostics. No authored hand, press or pose.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { sub } from "../../src/hands/math";
import { mouseHands, mouseKeys, type MouseEvent } from "../../src/hands/sources/mouse";
import { moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";
import { TOUCH } from "../../src/shop/touch";

beforeAll(async () => { await readTheList(); });
it("releasing a different grip across the print is not an index tap", ({task}) => {
  const seed = 1987, aspect = 16/9, {aim,from} = gameViews["room.v1"];
  const night = startNight({ preset:"night.later", mode:"live", seed, byHands:true, autoplay:false });
  const w=night.engine.world;
  const mouse = mouseHands(config,tablePort,{aspect,ahead:sub(aim,from),fovDegrees:eyesFovDegrees(config,aspect)});
  night.setSource(mouse);
  const rank=w.things.list.find(t=>t.kind==="ranking_card")!;
  const start:Vec3=[...rank.p];
  const trace = {
    seed, start, buttons:[] as unknown[], moves:[] as unknown[], touches:[] as unknown[],
    physical:[] as unknown[], inputPresses:[] as unknown[], visits:[] as unknown[],
    ante:[] as unknown[], opens:[] as number[], purchases:[] as number[],
    firstHold:-1, full:0, release:-1, rest:-1, stamp:-1, stop:-1,
    priorGap:-1, releaseGap:-1, crossing:-1, exit:-1,
  };
  Object.assign(task.meta,{trace});
  let x=0,y=-.2,lastGap=-Infinity,open=false;
  const push=(event:MouseEvent)=>{
    if(event.type!=="move") trace.buttons.push([w.tick,event]);
    mouse.push(w.tick,event);
  };
  function step(count:number) {
    for(let i=0;i<count;i++) {
      night.engine.step(1);
      const t=w.tick, h=w.hands.left, m=moreOf(w).left;
      trace.stop=t;
      const touch=night.set.shop.cardTouch();
      const f=touch.fingers.find(a=>a.side==="left")!;
      const raw=night.engine.lastInputs!;
      if(raw.presses.length || w.hands.presses.length) trace.inputPresses.push([t,raw.presses,w.hands.presses]);
      if(h.holds===rank.id && trace.firstHold<0) trace.firstHold=t;
      if(h.holds===rank.id && h.gripBlend===1) trace.full++;
      if(!h.holds && trace.firstHold>0 && trace.release<0) {
        trace.release=t;
        trace.stamp=m.letGoAt;
        trace.priorGap=lastGap;
        trace.releaseGap=f.gapM;
      }
      if(trace.release>0 && trace.rest<0 && rank.asleep && !rank.heldBy) trace.rest=t;
      if(trace.release>0 && trace.crossing<0 && f.touching) trace.crossing=t;
      if(trace.crossing>0 && trace.exit<0 && f.gapM>=TOUCH.armM) trace.exit=t;
      if(t>=580 && t<=610 || touch.presses.length) {
        trace.physical.push({t,held:h.holds,grip:h.grip,lastHeld:m.lastHeld,letGoAt:m.letGoAt,
          opening:m.openFrom?.at,rawPinch:raw.hands.left.pinch,rawIndex:raw.hands.left.curl[1],
          index:h.curl[1],pinch:h.pinch,tracked:h.tracked,gap:f.gapM,uv:f.uv,tip:f.tip,
          other:touch.fingers.find(a=>a.side==="right")?.gapM,card:touch.pose?.how,
          touching:f.touching,presses:touch.presses,open:w.shop.cardOpen});
      }
      lastGap=f.gapM;
      if(open!==w.shop.cardOpen) { trace.opens.push(t); open=w.shop.cardOpen; }
      if(touch.presses.length) trace.touches.push([t,...touch.presses]);
      if(w.shop.orders.length || w.shop.held.length || w.shop.serve || w.shop.bought.length) trace.purchases.push(t);
      trace.moves.push(...w.hands.moves);
      for(const e of w.game.happenings) {
        if(e.kind==="ante_paid" && e.seat==="You") trace.ante.push([t,e.dollars]);
        if(e.kind==="money_spent" || e.kind==="move_refused" || e.kind==="thing_done" && e.name.startsWith("buy."))
          trace.visits.push(e);
      }
    }
  }
  function point(p:Vec3,ticks:number) {
    const a=x,b=y,q=mouse.screenOf(p);
    if(!q || q.some(c=>Math.abs(c)>1)) throw Error("off screen");
    for(let i=1;i<=ticks;i++) {
      x=a+(q[0]-a)*i/ticks; y=b+(q[1]-b)*i/ticks;
      push({type:"move",x,y}); step(1);
    }
  }
  function key(code:string) {
    for(const down of [true,false]) {push({type:"key",code,down}); step(1);}
  }
  while(w.tick<4800 && w.game.pending?.actor!=="You") step(1);
  expect(w.game.pending?.what).toBe("ante");
  point(start,20); step(20); key("Tab"); step(6);
  push({type:"down"}); step(60);
  expect(w.hands.left.holds).toBe(rank.id);
  key("KeyF"); step(90);
  push({type:"wheel",dy:mouseKeys.numbers.wheelUnitsPerNotch,shift:true}); step(60);
  point([start[0]+.08,start[1],start[2]+.05],40); step(20);
  push({type:"up"}); step(180);
  const felt=tablePort.layout(w).feltY;
  point([...tablePort.shape(w,"stack.You.14")!.p],28); step(18);
  push({type:"down"}); step(90);
  expect(w.hands.left.holds).toBe("stack.You.14");
  point([.115,felt,.19],28); step(18); point([-.04,felt,.09],28); step(18);
  push({type:"up"}); step(360);
  expect([trace.firstHold,trace.release,trace.rest,trace.stop]).toEqual([320,586,596,1338]);
  expect(trace.stamp).toBe(trace.release-1);
  expect(trace.full).toBe(260);
  expect(trace.priorGap).toBeGreaterThan(TOUCH.armM);
  expect(trace.releaseGap).toBeLessThan(TOUCH.armM);
  expect(trace.releaseGap).toBeGreaterThan(TOUCH.touchM);
  expect(trace.crossing).toBe(587);
  expect(trace.exit).toBeGreaterThan(trace.crossing);
  expect(trace.moves).toEqual([{do:"thing",name:"ranking_card.pickup",man:null,happenedTick:319},{do:"push_stacks",stacks:1}]);
  expect(trace.ante).toEqual([[1073,10]]);
  expect(trace.inputPresses).toEqual([]);
  expect(trace.purchases).toEqual([]);
  expect(trace.touches).toEqual([]);
  expect(trace.opens).toEqual([]);
  expect(trace.visits).toEqual([]);
  expect(w.shop.cardOpen).toBe(false);
},120000);
