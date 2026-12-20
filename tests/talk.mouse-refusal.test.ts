import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Vec3, SpokenLine } from "../src/core/world";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { isPastLineOf, moneyOf } from "../src/scenes/table/money";

it.each(["open_round","turn"] as const)("real mouse push during %s: refusal, unchanged prompt and Sal's response", phase => {
  const m = mouseHands(config, tablePort);
  const e = createEngine({ seed: 5, mode: "live", autoplay: false,
    systems: makeSystems({playerByHands:true}).systems, source:m });
  const w = e.world;
  const lines: SpokenLine[] = [];
  const nudges: SpokenLine[] = [];
  const refusals: number[] = [];
  const state = () => [w.game.stepNumber, w.game.pending?.actor, w.game.pending?.what,
    w.game.view?.stage, w.game.view?.seats.You.dollars, w.game.view?.potDollars];
  function step(n:number, done=()=>false) {
    for(let j=0;j<n && !done();j++) {
      const tick=w.tick, before=state(), pending=structuredClone(w.game.pending);
      e.step(1);
      if(before[0]!==w.game.stepNumber) console.log("step",tick,state());
      for(const h of w.game.happenings) if(h.kind==="move_refused"){
        console.log("refusal",tick,h,before,state(),w.hands.moves);
        expect(h).toMatchObject({reason:phase==="turn"?"out_of_turn":"not_now", tried:"push_stacks"});
        expect(w.hands.moves).toEqual([{do:"push_stacks",stacks:1}]);
        expect(state()).toEqual(before);
        expect(w.game.pending).toEqual(pending);
        expect(pending?.actor).not.toBe("You");
        expect(pending?.what).toBe(phase);
        refusals.push(tick);
      }
      for(const line of w.talk.started) {
        console.log("line",line.lineId,line.setOffTick,line.startTick,state());
        if(line.what==="line" && line.lineId.startsWith("B6.")) nudges.push({...line});
        if(line.lineId==="B10.01") {
          expect(w.game.pending?.actor).not.toBe("You");
          lines.push({...line});
        }
      }
    }
    expect(w.hands.autoplay).toBe(false);
  }
  function aim(p:Vec3,n:number) {
    const [x,y]=m.screenOf(p)!;
    expect(Math.max(Math.abs(x),Math.abs(y))).toBeLessThanOrEqual(1);
    m.push(w.tick,{type:"move",x,y});
    step(n);
  }
  function push() {
    const t=moneyOf(w.things,"You").filter(t=>t.kind==="stack" && t.where==="table" && !t.data.path)
      .sort((a,b)=>b.p[1]-a.p[1] || a.p[0]-b.p[0])[0];
    aim(t.p,16);
    m.push(w.tick,{type:"down"});
    step(90,()=>!!t.heldBy);
    expect(t.heldBy).toBeTruthy();
    step(12);
    aim([-.065,config.seat.tableHeightM,.074],55);
    m.push(w.tick,{type:"up"});
    step(42,()=>!t.heldBy);
    step(8);
    expect(isPastLineOf("You",[t.p[0],t.p[2]])).toBe(true);
    console.log("cross",t.id,w.tick,state());
    return t;
  }
  step(5000,()=>w.game.pending?.actor==="You");
  step(30);
  push();
  step(5000,()=>w.game.view?.stage==="before_draw" && w.game.pending?.what==="open_round");
  // The reader commits only after the stack has rested. Begin reaching before
  // Donnie acts; assert the real pending prompt AT commitment, not at pickup.
  if(phase==="turn") step(200);
  expect(w.game.pending?.what).toBe("open_round");
  expect(w.game.pending?.actor).not.toBe("You");
  const chip=push();
  step(600);
  expect(refusals).toHaveLength(1);
  if(phase==="turn") {
    expect(lines).toMatchObject([{speaker:"Sal",momentId:"B10.m01",what:"line",setOffTick:refusals[0]}]);
    expect(lines[0].startTick).toBeGreaterThanOrEqual(refusals[0]);
  } else expect(lines).toEqual([]);
  expect(moneyOf(w.things,"You")).toContain(chip);
  expect(isPastLineOf("You",[chip.p[0],chip.p[2]])).toBe(false);
  if(phase==="open_round") {
    expect(w.game.pending).toMatchObject({actor:"You",what:"turn"});
    const prior = state(), pending = structuredClone(w.game.pending);
    step(50 * config.clock.tickHz);
    expect(state()).toEqual(prior);
    expect(w.game.pending).toEqual(pending);
    expect(nudges.map(n=>n.momentId)).toEqual(["B6.m01","B6.m02","B6.m03"]);
    expect(nudges[0].lineId).toBe("B6.01");
    expect(nudges[2].lineId).toBe("B6.08");
    console.log("still waiting",w.tick,state());
    push();
    step(150);
    expect(w.game.view!.seats.You.dollars).toBe(180);
    expect(w.game.stepNumber).toBeGreaterThan(Number(prior[0]));
  }
}, 90000);
