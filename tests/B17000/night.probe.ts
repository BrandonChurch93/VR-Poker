import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { faceActsAt, faceActAdds, forgetActFiles, giveActFile } from "../../src/faces/acts";
import { bodyActClock, bodyActAt } from "../../src/faces/body-act";
import { gesturesAt } from "../../src/faces/gesture-cue";
import { readPerformance } from "../../src/faces/performance";
import { ownDrawnAt } from "../../src/scenes/vince/built/played";
import { allowedGestures } from "../../src/sound/gesture-approval";

const json = (name: string) => JSON.parse(readFileSync(name,"utf8"));
const ids = ["F1.15","F1.17","F1.21","F1.28","F1.30"];
const items = json("public/audio/manifest.json");
const parts = json("parts/PARTS.json").rows;
it("no recorded performance credited for a separate physical effect", () => {
  expect(allowedGestures(items)).toEqual([]);
  for (const id of ids) {
    const part = parts.find((p:{id:string}) => p.id==="sound.voice."+id);
    expect(part).toMatchObject({state:"stand-in",files:[]});
    expect(items.items[id]).toBeUndefined();
    expect(json("public/faces/"+id+".json")).toMatchObject({id,silent:true,seconds:1.2,frames:73,hz:60});
    console.log("UNIT",id,part.state,"silent",part.files.length);
  }
  for (const id of ["glass.down_felt","cards.riffle","cards.overhand","D2.r04"]) {
    expect(items.items[id]).toBeDefined();
    console.log("OTHER",id,items.items[id].pieces.length);
  }
});

type Window = {id:string; since:number; first:number; last:number; positive:number[]; candidate:number[];
  state:object; cut?:number};
for (const [seed,ticks] of [[1987,21600],[2,54000]] as const)
it("autopilot, observe actual published clocks "+seed, () => {
  forgetActFiles();
  for (const id of ids) giveActFile(readPerformance(json("public/faces/"+id+".json"),m=>{throw Error(m);})!);
  const {engine} = startNight({seed,mode:"autopilot"}), w=engine.world;
  const windows = new Map<string,Window>();
  const begin=w.tick;
  for (let i=0;i<ticks;i++) {
    engine.step(1);
    const t=w.tick;
    for (const man of ["Sal","Vince"] as const) {
      const s=w.men[man], body=bodyActClock(w,man,t,config);
      const cues = [...(body ? [body] : []), ...(man==="Vince"?faceActsAt(w,man,t,config):[])];
      for (const a of cues) {
        if (!ids.includes(a.id)) continue;
        const key=a.id+":"+a.since;
        let win=windows.get(key);
        if (!win) {
          const shown=w.game.view?.showdown;
          const state={action:s.action,args:s.args,variant:s.variant,from:s.actionSince,until:s.actionUntil,
            line:s.lineId,faceLine:s.faceLineId,speaking:w.talk.speaking.map(l=>[l.startTick,l.endTick]),
            drawn:man==="Vince"?ownDrawnAt(w.men.Vince,t,4):undefined,
            wait:a.id==="F1.21"?[w.game.waitingSince,w.game.pending?.what,w.game.view?.stage,
              shown?.endedBy,shown?.winners,shown?.shown.map(x=>[x.seat,x.handKind])]:undefined};
          win={id:a.id,since:a.since,first:t,last:t,positive:[],candidate:[],state};
          windows.set(key,win);
        }
        win.last=t;
        if ("cut" in a && typeof a.cut==="number" && isFinite(a.cut)) win.cut=a.cut;
        const layer=body?.id===a.id?bodyActAt(w,man,t,config):faceActAdds(w,man,t,config);
        if (layer?.id===a.id && Object.values(layer.values).some(x=>x>0)) win.positive.push(t);
        if (gesturesAt(w,man,config).some(g=>g.id===a.id&&g.since===a.since)) win.candidate.push(t);
      }
    }
  }
  const plays=w.sound.events.filter(e=>e.action==="play");
  const range=(arr:number[])=>[arr[0],arr.at(-1),arr.length];
  for (const r of windows.values()) {
    const effects=plays.filter(e=>e.tick>=r.first-2 && e.tick<=r.last+80 &&
      /^(cards\.(riffle|overhand)|glass\.|D2\.r04|F1\.)/.test(e.id)).map(e=>[e.tick,e.id,e.source]);
    console.log("CLOCK "+JSON.stringify({seed,...r,positive:range(r.positive),candidate:range(r.candidate),effects}));
  }
  console.log("RUN",JSON.stringify({seed,begin,end:w.tick,windows:windows.size,
    count:ids.map(id=>[id,[...windows.values()].filter(r=>r.id===id).length]),
    effects:plays.filter(e=>/^(cards\.(riffle|overhand)|glass\.down_felt|D2\.r04)$/.test(e.id)).map(e=>[e.tick,e.id,e.source])}));
  expect(plays.filter(e=>ids.includes(e.id))).toEqual([]);
  expect(w.tick-begin).toBe(ticks);
  forgetActFiles();
},430000);
