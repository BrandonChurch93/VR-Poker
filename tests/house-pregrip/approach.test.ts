// B14818: same six default-camera mouse routes as hands.mouse-readhand.
// The spy observes the real pushWith calls and their returned IDs. No
// replacement implementation, made-up grip, authored press or pose.
import { expect, it, vi } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { makeSystems } from "../../src/core/systems";
import { HAND_SIDES, type Vec3 } from "../../src/core/world";
import { dist } from "../../src/hands/math";
import { graspPose } from "../../src/hands/poses";
import { shoulderOf } from "../../src/hands/sleeve";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { kindOf } from "../../src/scenes/table/kinds";
import * as queries from "../../src/scenes/table/queries";
import { halfOf } from "../../src/scenes/table/things";

for (const kind of ["house_card", "ranking_card"] as const)
  for (const after of [null, 0, 6] as const)
    it(kind + (after === null ? " no Tab" : " Tab+" + after) + ": ≤1 mm before pickup", ({task}) => {
      const { systems } = makeSystems({playerByHands:true});
      const engine = createEngine({seed:1987, systems}), w = engine.world;
      const mouse = mouseHands(config, tablePort);
      engine.setSource(mouse);
      const push = (e:MouseEvent) => mouse.push(w.tick,e);
      const key = (code:string) => {
        for (const down of [true,false]) { push({type:"key",code,down}); engine.step(); }
      };
      for (let i=0; i<7200 && w.game.pending?.actor!=="You"; i++) engine.step();
      expect(w.game.pending?.actor).toBe("You");
      const card = w.things.list.find(t=>t.kind===kind)!;
      const shape = tablePort.shape(w,card.id)!;
      const takes = HAND_SIDES.map(s=>dist(graspPose(s,config,shape).p,shoulderOf(s,config)));
      const aim:Vec3 = [...card.p], screen = mouse.screenOf(aim)!;
      for (let i=1; i<=20; i++) {
        push({type:"move",x:screen[0]*i/20,y:-.2+(screen[1]+.2)*i/20});
        engine.step();
      }
      engine.step(20);
      expect(mouse.active()).toBe("right");
      if (after!==null) key("Tab");
      engine.step(after??6);
      const chosen = after===null ? "right" : "left";
      expect(mouse.active()).toBe(chosen);
      const trace = {kind,after,aim,screen,takes,chosen,down:w.tick,origin:[...card.p],
        steps:[] as unknown[],firstPush:-1,firstMovement:-1,maxMm:0,grip:-1,final:""};
      Object.assign(task.meta,{trace});
      const read = vi.spyOn(queries,"pushWith");
      try {
        push({type:"down"});
        for (let i=1; i<=60; i++) {
          const before:Vec3 = [...card.p], wasAsleep = card.asleep;
          const top = before[1]+halfOf(card);
          read.mockClear();
          engine.step();
          if (trace.grip>=0) continue;
          const inputs = engine.lastInputs!;
          const sides = HAND_SIDES.map(side=>{
            const p = w.things.handWas[side].p, raw = inputs.hands[side], h = w.hands[side];
            return {side,p,raw:raw.wrist.p,wrist:h.wrist.p,pinch:raw.pinch,
              pending:raw.pendingPickup,held:h.holds};
          });
          const calls = read.mock.calls.map(([,was,now],n)=>{
            const mx=now[0]-was[0], mz=now[2]-was[2], dx=before[0]-now[0], dz=before[2]-now[2];
            const result=read.mock.results[n]!;
            if (result.type!=="return") throw Error("no push result");
            if (result.value.includes(card.id) && trace.firstPush<0) trace.firstPush=w.tick;
            const size=kindOf(kind).size;
            return {side:sides.find(s=>dist(s.p,now)===0)?.side,was,now,pushed:result.value,
              palmAboveTop:now[1]-queries.HAND.palmBelowM-top,forward:dx*mx+dz*mz,
              distance:Math.hypot(dx,dz),reach:queries.HAND.pushRadiusM+Math.min(size[0],size[2])/2};
          });
          const mm=Math.hypot(card.p[0]-trace.origin[0]!,card.p[2]-trace.origin[2]!)*1000;
          trace.steps.push({tick:w.tick,i,active:mouse.active(),sides,calls,before,wasAsleep,
            p:[...card.p],v:[...card.v],asleep:card.asleep,mm,open:w.shop.cardOpen});
          if (sides.some(s=>s.held===card.id)) trace.grip=w.tick;
          else {
            if (mm>0 && trace.firstMovement<0) trace.firstMovement=w.tick;
            trace.maxMm=Math.max(trace.maxMm,mm);
          }
        }
      } finally { read.mockRestore(); }
      key("KeyF"); engine.step(60);
      trace.final=mouse.active();
      const want = kind==="house_card" ? "right" : chosen;
      expect(w.hands[want].holds).toBe(card.id);
      expect(w.hands[want==="right"?"left":"right"].holds).toBeNull();
      expect(trace.final).toBe(want);
      expect(trace.grip).toBeGreaterThan(trace.down);
      expect(trace.maxMm).toBeLessThanOrEqual(1);
    },60000);
