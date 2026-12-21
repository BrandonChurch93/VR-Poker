// Find real cue windows without giving the player any opt-in. Clocks only:
// this is not evidence that a recording was heard, played or approved.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { startNight } from "../../src/capture/worldtake.ts";
import { config } from "../../src/core/config.ts";
import { readTheList } from "../../src/sound/testing/listread.ts";
import { ALL_ACTS, giveActFile } from "../../src/faces/acts.ts";
import { gesturesAt, gestureOwners } from "../../src/faces/gesture-cue.ts";
import { gesturePairReady } from "../../src/faces/gesture-pulse.ts";
import { gestureAliases } from "../../src/sound/gesture-approval.ts";
import { readPerformance } from "../../src/faces/performance.ts";
const read = f=>JSON.parse(readFileSync(f));
const ids=new Set(read("tests/B16894/selection.json").map(r=>r.id));
assert.equal(ids.size,12);
assert.ok(!ids.has("F1.41") && !gestureAliases().size);
console.log((await readTheList()).said);
for (const {id} of ALL_ACTS) giveActFile(readPerformance(read("public/faces/"+id+".json")));
for (const id of [...ids,"F1.41"]) assert.ok(!gesturePairReady(id));
function scan(options,through) {
  const {engine}=startNight(options), w=engine.world;
  const live=new Map(), seen=[];
  while(w.tick<through && !w.game.over) {
    engine.step(1);
    for(const man of ["Sal","Donnie"]) {
      const s=w.men[man], acts=gesturesAt(w,man,config);
      const talk=w.talk.speaking[0]??w.talk.started[0];
      for (const [id,r] of live) {
        if (r.man!==man) continue;
        if (talk || s.lineId || s.faceLineId || !acts.some(a=>a.id===id && a.since===r.tick)) {
          r.window=w.tick-r.tick;
          r.reason=talk?.lineId??s.lineId??s.faceLineId??("clock:"+s.action);
          live.delete(id);
        }
      }
      if (talk || s.lineId || s.faceLineId || !s.headDrawn?.mouth) continue;
      for(const {id,since} of acts) {
        if(!ids.has(id) || since!==w.tick || live.has(id)) continue;
        assert.equal(gestureOwners.get(id),man);
        const r={seed:options.seed,mode:w.mode,id,man,tick:w.tick,action:s.action};
        seen.push(r);
        live.set(id,r);
      }
    }
  }
  const falseStarts=w.sound.events.filter(r=>ids.has(r.id)||r.id==="F1.41"||r.key?.startsWith("gesture:"));
  assert.deepEqual(falseStarts,[]);
  console.log(JSON.stringify({seed:options.seed,mode:w.mode,ticks:w.tick,falseStarts:falseStarts.length,seen}));
}
for (const seed of [1987,2,877]) scan({preset:"night.first",mode:"live",autoplay:true,seed},19000);
// Named public-move inputs for a new timed window; no world overrides.
scan({preset:"night.later",mode:"capture",seed:3,autoplay:false,script:[
  {tick:290,moves:[{do:"push_stacks",stacks:1}]},
  {tick:1312,moves:[{do:"push_stacks",stacks:2}]},
]},1510);
