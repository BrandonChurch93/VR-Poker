// node tests/B15175/tail.mjs — saved bookings only; no game, recording, mix or render.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fromSrc } from "../../tools/lib/src.mjs";
import { finishPhase6VoiceTail, phase6TimingOf } from "../../tools/phase6takes.mjs";

// All 41 starts from 54aa36ca3c:deliver/looks/B15163/lines.tsv, grouped by take.
// The expected old ends and predicted clear edges below are fixed independently
// of the implementation. No prediction about what a future live tick will say.
const common = [["E3.04",12,130],["A1.02",130,212],["E3.07",220,347],["G1.01",347,723]];
const saved = [
  ["M",1800,1800,null,[["A1.10",1083,1223],["A1.11",1623,1761]]],
  ["Q",1636,1796,["A1.11",1761],[["G3.11",1015,1180],["A1.10",1180,1320],["A1.11",1623,1761]]],
  ["E",2122,2122,null,[["G4.21",1015,1239],["A1.10",1239,1379],["G4.22",1527,1694],
    ["A1.11",1694,1832],["C11.01",1832,1889]]],
  ["H",2012,2012,null,[["G4.01",1048,1198],["A1.10",1198,1338],["G4.02",1338,1405],
    ["C11.06",1579,1629],["A1.11",1669,1807]]],
  ["Fla",3198,3362,["D5.08",3327],[["A1.10",1083,1223],["G4.12",1308,1518],["G4.13",1563,1724],
    ["A1.11",1724,1862],["G4.14",1862,1980],["D5.08",3180,3327]]],
];
const load = path => JSON.parse(readFileSync(new URL("../../" + path,import.meta.url),"utf8"));
const { items } = load("public/audio/manifest.json");
const secondsOf = id => items[id]?.pieces[0]?.seconds;
const { TUNING } = await fromSrc("sound","tuning.ts");
const clock = { tickHz:60, captureFps:30 };
const timing = { read:{ timed:"the list read" }, unavailable:[], secondsOf };
const row = (lineId,startTick,endTick) => [startTick+1,{ started:[{ lineId,startTick,endTick,what:"line" }] }];
function check(ticks, talk, onTick = () => {}, startTick = 0) {
  const old = structuredClone(talk);
  const state = { shop:{orders:[],bought:[{uid:"bought.1"}],spends:[]},events:[{event:"buy.card"}],happenings:[] };
  const measure = () => phase6TimingOf({ticks,startTick,clock,slices:{talk}}, timing);
  const before = measure();
  const tail = finishPhase6VoiceTail({
    ticks, startTick, clock, talk, secondsOf,
    roomReverbSeconds:load("config/showcase.json").mix.roomReverbSeconds, duckSeconds:TUNING.duckSeconds,
    shopState:() => state,
    step:() => {
      assert(++ticks <= 4000, "fixture overran independent limit");
      onTick(ticks,talk,state);
    },
  });
  assert.deepEqual(talk.slice(0,old.length),old);
  return {before,tail,ticks,after:measure()};
}
for (const [name,oldEnd,expected,cut,lines] of saved) {
  const {before,tail,ticks,after} = check(oldEnd,[...common,...lines].map(args=>row(...args)));
  assert.deepEqual(before.faults,[]);
  assert.deepEqual(before.lineTiming.beyondTake,cut ? [{id:cut[0],fileEnd:cut[1],takeEnd:oldEnd}] : []);
  assert.equal(ticks,expected);
  assert.deepEqual(after.lineTiming.beyondTake,[]);
  assert.deepEqual(after.faults,[]);
  assert.equal(after.lineTiming.fromFiles,common.length+lines.length);
  if (!cut) assert.equal(tail,null);
  else assert.deepEqual(tail,{originalEnd:oldEnd,waitedTicks:expected-oldEnd,fileEnd:cut[1],cushion:35,cap:360,capHit:false,faults:[]});
  console.log(name,oldEnd,"->",ticks,"if no additional starts");
}
// Fractional spill despite rounded worldEnd, on a nonzero night origin.
const fractional = check(168,[row("G4.22",101,268)],undefined,100);
assert.equal(fractional.ticks,204); // 1 + 167.4 + 35
assert.equal(fractional.before.lineTiming.beyondTake.length,1);
// A new start on the very last alignment step must extend the same window.
const sample = () => [row("A1.11",0,138)];
const again = check(100,sample(),(k,talk)=>{
  if (k===174) talk.push(row("C11.01",173,230));
});
assert.equal(again.ticks,266);
assert.deepEqual(again.after.faults,[]);
assert.deepEqual(again.after.lineTiming.beyondTake,[]);
// No reset of the budget when speech keeps starting. Fail if the allowance
// alone overruns, too; the ordinary beyondTake check cannot see that case.
const chain = check(100,sample(),(k,talk)=>{
  if (k%100===1) talk.push(row("A1.11",k-1,k+137));
});
assert.equal(chain.ticks,460);
assert(chain.tail.capHit && chain.after.lineTiming.beyondTake.length);
assert.match(chain.tail.faults.join(),/cap reached/);
const cushion = check(100,sample(),(k,talk)=>{
  if ([151,301].includes(k)) talk.push(row("A1.11",k-1,k+137));
});
assert.equal(cushion.ticks,460);
assert.deepEqual(cushion.after.lineTiming.beyondTake,[]);
assert(cushion.tail.capHit && cushion.tail.faults.length);
for (const mutate of [
  s=>s.events.push({event:"use.flare.strike"}), s=>s.events.push({event:"buy.quarters"}),
  s=>s.shop.orders.push({uid:"extra"}), s=>s.shop.bought.push({uid:"extra"}),
  s=>s.shop.spends.push({stacks:1}), s=>s.happenings.push({kind:"money_spent"}),
]) {
  const extra = check(100,sample(),(k,_,s)=>{ if (k===101) mutate(s); });
  assert.equal(extra.ticks,102);
  assert.match(extra.tail.faults.join(),/unexpected/);
}
const silent = finishPhase6VoiceTail({ticks:100,startTick:0,clock,talk:sample(),secondsOf:()=>undefined});
assert.equal(silent,null);
assert.match(phase6TimingOf({ticks:100,startTick:0,clock,slices:{talk:sample()}},
  {...timing,secondsOf:()=>undefined}).faults.join(),/missing file duration/);
console.log("41 original starts; fractional, new start, cap, transaction and missing-file guards passed");
