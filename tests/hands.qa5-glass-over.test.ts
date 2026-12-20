// B13909: free the whiskey bottle in motion. Require a glass physically tipped,
// a matching activity report and a started line; a mere knock on felt does not count.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { Vec3, SpokenLine } from "../src/core/world";
import { sub } from "../src/hands/math";
import { mouseHands } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";
beforeAll(async () => { console.log((await readTheList()).said); });

for (const mode of ["mouse","scripted"] as const)
it.each(["impact","miss"])("before dealing: "+mode+" bottle %s", action=>{
  const miss=action==="miss";
  const n=startNight({preset:"night.later",seed:1987,mode:"live",byHands:true,autoplay:false});
  const {engine}=n,w=engine.world,{aim,from}=gameViews["room.v1"];
  const mouse=mouseHands(config,tablePort,{aspect:16/9,ahead:sub(aim,from),fovDegrees:eyesFovDegrees(config,16/9)});
  const script=scriptedHands(config,tablePort,engine.ctx.random);
  n.setSource(mode==="mouse"?mouse:script);
  while(w.tick<7200 && w.game.pending?.actor!=="You")engine.step(1);
  expect(w.game.pending).toMatchObject({actor:"You",what:"ante"});
  const wager=()=>JSON.stringify([w.game.pending,w.game.stepNumber,w.game.view!.seats.You.dollars,w.game.view!.potDollars]);
  const before=wager(), b=w.things.list.find(t=>t.id==="whiskey_bottle")!;
  const tips:[string,number][]=[], news:unknown[]=[], trace:unknown[]=[], lines:SpokenLine[]=[];
  let sent=Infinity, release=Infinity;
  function step(k:number) {
    for(let i=0;i<k;i++){
      const t=w.tick, held=b.heldBy;
      engine.step(1);
      if(wager()!==before || w.game.happenings.some(e=>e.kind==="move"&&e.seat==="You"))throw Error("wager "+t);
      if(held && !b.heldBy) release=t;
      if(t>=sent && t<=release+36 && (t%3===0 || t===release))trace.push([t,b.where,...b.p,...b.v]);
      for(const h of w.things.happened){
        if(h.what==="tipped" && h.id.startsWith("glass."))tips.push([h.id,t]);
        if((h.what==="hit"&&(h.id===b.id||h.on===b.id))||h.what==="tipped")trace.push([t,h.what,h.id,h.on,h.speed]);
      }
      for(const e of w.game.happenings)if(e.kind==="thing_done"&&e.name==="glass.over")news.push([e.man,e.happenedTick,t]);
      for(const l of w.talk.started)if(l.lineId.startsWith("C5."))lines.push(l);
    }
  }
  let x=0,y=-.2;
  function point(v:Vec3,k:number){
    const q=mouse.screenOf(v)!;
    expect(Math.max(...q.map(Math.abs))).toBeLessThanOrEqual(1);
    const a=x,d=y;
    for(let i=1;i<=k;i++){
      x=a+(q[0]-a)*i/k;y=d+(q[1]-d)*i/k;
      mouse.push(w.tick,{type:"move",x,y});step(1);
    }
  }
  try{
    if(mode==="mouse"){
      point(b.p,24);step(10);
      mouse.push(w.tick,{type:"key",code:"KeyE",down:true});step(60);
      point(b.p,18);step(10);mouse.push(w.tick,{type:"down"});
      for(let i=0;i<150&&!b.heldBy;i++)step(1);
      step(20);mouse.push(w.tick,{type:"key",code:"KeyE",down:false});step(90);
      point([-.12,config.seat.tableHeightM,.34],35);step(60);
    }else{
      script.add([{do:"take",hand:"right",thing:b.id}]);step(180);
    }
    console.log(mode,"held",w.tick,b.p,b.heldBy,before);
    expect(b.heldBy).toBe("right");
    expect([tips,news,lines]).toEqual([[],[],[]]);
    sent=w.tick;
    if(mode==="mouse"){
      point([.40,config.seat.tableHeightM,miss ? .10 : .32],6);
      mouse.push(w.tick,{type:"up"});
    }else script.add([{do:"toss",hand:"right",toward:miss ? [.02,-.2] : [.219,-.38]}]);
    step(600);
    expect(script.skipped).toEqual([]);
    expect(release).toBeLessThan(w.tick);
    if(miss){
      expect([tips,news,lines]).toEqual([[],[],[]]);
      expect(trace.some(row=>Array.isArray(row)&&row[1]==="hit"&&row.some(v=>String(v).startsWith("glass.")))).toBe(false);
      return;
    }
    expect(tips).toHaveLength(1);
    const [id,tick]=tips[0]!, who=mode==="mouse"?"You":"Sal";
    expect(id).toBe("glass."+who);
    expect(tick).toBeGreaterThanOrEqual(release);
    expect(trace.some(row=>Array.isArray(row)&&row[0]===tick&&row[1]==="hit"&&row.includes(id)&&row.includes(b.id))).toBe(true);
    expect(news).toEqual([[who==="You"?null:who,tick,tick]]);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({lineId:who==="You"?"C5.02":"C5.04",speaker:who==="You"?"Donnie":"Sal",momentId:who==="You"?"C5.m01":"C5.m02",setOffTick:tick});
    expect(lines[0]!.startTick).toBeGreaterThanOrEqual(tick);
  }finally{
    console.log(JSON.stringify({mode,action,sent,release,wager:wager(),trace,tips,news,lines:lines.map(l=>[l.lineId,l.speaker,l.momentId,l.setOffTick,l.startTick])}));
  }
},90000);
