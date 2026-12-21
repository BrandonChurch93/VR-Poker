// Isolation controls only. The paid route and all cut evidence are in rigid.test.ts.
import assert from "node:assert/strict";
import { it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs } from "../../src/core/world";
import { fakeTable } from "../../src/hands/fake-table";
import { carryPose } from "../../src/hands/poses";
import { bodied } from "../../src/hands/reach";
import { handsSystem } from "../../src/hands/system";

function sample(kind:string, xr:boolean, installed:boolean, desktop=true) {
  const w=emptyWorld(config,880,"live");
  const ctx={config,clock:clockNumbers(),random:createRandom(880)};
  const table=fakeTable(config);
  let calls=0;
  if(installed)table.port.clearClippers=(_w,_shape,p)=>{ calls++; return p; };
  const hands=handsSystem(table.port);
  hands.init(w,ctx);
  table.system.init(w,ctx);
  const item=table.put(w,kind,.18,.45);
  const pose=carryPose("right",config,table.port.shape(w,item.id)!,item.p);
  const frames=[];
  let settled=0;
  for(let tick=0;tick<90;tick++){
    const input=stillInputs(tick,config);
    if(desktop)input.desktopFovYDegrees=70;
    const hand=input.hands.right;
    if(xr)bodied(hand);
    hand.wrist={p:[pose.p[0],pose.p[1]+Math.min(.09,Math.max(0,tick-45)*.004),pose.p[2]],q:pose.q};
    if(tick>=20 && tick<80){
      hand.holds=item.id;
      hand.pinch=pose.pinch;
      hand.curl=pose.curl;
    }else hand.holds=null;
    const prior=calls;
    hands.step(w,input,tick,ctx);
    table.system.step(w,input,tick,ctx);
    if(w.hands.right.holds===item.id && w.hands.right.gripBlend===1)settled++;
    else assert.equal(calls,prior);
    frames.push(JSON.stringify([w.hands.right,w.hands.more.right,item]));
    w.tick++;
  }
  assert(settled>10 && !w.hands.right.holds);
  return {frames,calls,settled};
}
it("no preview on a source without desktop projection",()=>{
  const plain=sample("clippers",false,false,false),checked=sample("clippers",false,true,false);
  assert.equal(checked.calls,0);
  assert.deepEqual(checked.frames,plain.frames);
});
for(const [kind,xr] of [["glass",false],["tonic",false],["keys",false],["clippers",true],["clippers",false]] as const){
  it(kind+" "+(xr?"bodied":"desktop")+" scope, including opening and release",()=>{
    const plain=sample(kind,xr,false), checked=sample(kind,xr,true);
    assert.equal(checked.calls>0,kind==="clippers"&&!xr);
    assert.deepEqual(checked.frames,plain.frames);
    console.log("SCOPE",{kind,xr,calls:checked.calls,settled:checked.settled});
  });
}
