// Real, unmodified live-engine nights. Keep only the windows we can replay.
import { writeFileSync, readFileSync } from "node:fs";
import { startNight } from "../../src/capture/worldtake.ts";
import { config } from "../../src/core/config.ts";
import { readTheList } from "../../src/sound/testing/listread.ts";
import { ALL_ACTS, giveActFile } from "../../src/faces/acts.ts";
import { gesturesAt } from "../../src/faces/gesture-cue.ts";
import { readPerformance } from "../../src/faces/performance.ts";
import { faceAt } from "../../src/faces/face.ts";

console.log((await readTheList()).said);
for (const {id} of ALL_ACTS) giveActFile(readPerformance(JSON.parse(readFileSync("public/faces/"+id+".json"))));
const targets = new Set(["F1.07","F1.09","F1.11","F1.12","F1.14"]);
const traces = [];
for (const seed of [1987,2,877]) {
  const {engine} = startNight({preset:"night.first",mode:"live",seed,autoplay:true});
  const w = engine.world, s = w.men.Sal;
  let window;
  while (w.tick < 19000 && !w.game.over) {
    engine.step(1);
    const cue = gesturesAt(w,"Sal",config).find(g=>g.since===w.tick && targets.has(g.id));
    if (cue && !window && !w.talk.started.length && !w.talk.speaking.length && !s.lineId && !s.faceLineId) {
      window = {seed,id:cue.id,tick:w.tick,screen:w.ui.screen,mode:w.mode,hand:w.game.view?.handNumber,
        edge:w.game.happenings.map(e=>e.kind),frames:[]};
      traces.push(window);
    }
    if (!window) continue;
    const face = stepped => {
      const f = faceAt({world:w, tick:w.tick, man:"Sal", config, stepped});
      return {man:"Sal",layers:{mouth:f.layers.mouth},shapes:{jawOpen:f.shapes.jawOpen ?? 0},act:f.act && {id:f.act.id}};
    };
    const {action,actionSince,actionUntil,variant,witness,witnessRelease,lineId,faceLineId,lineSince,lineUntil,startledAt} = s;
    window.frames.push(structuredClone({mouth:s.headDrawn?.mouth,action,actionSince,actionUntil,variant,
      witness,witnessRelease,lineId,faceLineId,lineSince,lineUntil,startledAt,base:[face(false),face(true)],
      talk:w.talk.speaking.map(({speaker,lineId,startTick,endTick,cutTick})=>({speaker,lineId,startTick,endTick,cutTick})),
      cues:w.sound.events.filter(e=>e.tick===w.tick-1).map(e=>[e.id,e.kind,e.action,e.offsetTicks])}));
    if (window.frames.length >= 85) {
      const {frames,...info} = window;
      console.log(JSON.stringify({...info,mouth:frames[0].mouth,action:frames[0].action,
        reply:frames.findIndex(f=>f.talk.length),cues:frames.flatMap((f,i)=>f.cues.map(c=>[i,...c]))}));
      window = null;
    }
  }
  console.log("through",seed,w.tick,w.ui.screen);
}
writeFileSync("out/work/B16876-night.json",JSON.stringify(traces.filter(t=>t.frames.length===85)),{flag:"wx"});
