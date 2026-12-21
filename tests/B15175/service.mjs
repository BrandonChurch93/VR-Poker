// B15188: no recorder. A service need not change orders OR bought on this tick.
import assert from "node:assert/strict";
import { finishPhase6VoiceTail } from "../../tools/phase6takes.mjs";

const faults = [];
let cases = 0;
function probe(at, change) {
  let tick = 100;
  const events = [{ event:"buy.quarters" }];
  const stable = { orders:[], bought:[{ uid:"bought.1", item:"quarters", tick:65 }] };
  const tail = finishPhase6VoiceTail({
    ticks:100, startTick:0, clock:{tickHz:60,captureFps:30},
    talk:[[1,{ started:[{ lineId:"A1.11",startTick:0,endTick:138,what:"line" }] }]],
    secondsOf:()=>2.3, roomReverbSeconds:0.5, duckSeconds:0.08,
    step:()=>{ tick++; },
    shopState:()=>{
      const state = { shop:{...stable,serve:null,held:[],spends:[]}, events, happenings:[], owed:[] };
      if (tick===at) change(state);
      return state;
    },
  });
  return { tick,tail };
}
const clear = probe(-1);
assert.equal(clear.tick,174);
assert.deepEqual(clear.tail.faults,[]);
const blocks = {
  reaching_under:s=>{s.shop.serve={uid:"bought.2",phase:"reaching_under",since:93};},
  sliding:s=>{s.shop.serve={uid:"bought.2",phase:"sliding",since:99};},
  order:s=>{s.shop.orders=[{uid:"bought.2"}];},
  priceDue:s=>{s.shop.priceDue="bought.2";},
  held:s=>{s.shop.held=[{uid:"bought.2",stacks:2}];},
  spends:s=>{s.shop.spends=[{to:"house",stacks:1}];},
  owed:s=>{s.owed=[{kind:"purchase"}];},
  paid:s=>{s.happenings=[{kind:"money_spent",to:"house",dollars:10}];},
  action:s=>{s.happenings=[{kind:"thing_done",name:"hands.slap.vince"}];},
};
for (const at of [100,101,102]) {
  const extra = at===100 ? {} : { dispatch:s=>s.events.push({event:"hands.slap.vince"}) };
  for (const [name,change] of Object.entries({...blocks,...extra})) {
    const {tick,tail} = probe(at,change);
    cases++;
    if (tick!==(at===100 ? 100 : 102) || !tail.faults.some(f=>f.includes("tick "+at+": unexpected"))) faults.push(name+"@"+at);
  }
}
assert.deepEqual(faults,[], "unprotected entry/tick: "+faults.join(", "));
console.log(cases,"service, order, payment and action guards; clear control finished at 174");
