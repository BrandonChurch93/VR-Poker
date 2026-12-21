import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld, type World } from "../../src/core/world";
import { stepGesture } from "../../src/scenes/men/gesture";
import { notePhysical, hasPhysical } from "../../src/scenes/men/physicals";

// Isolated booking boundaries, not substitutes for the six paid cases.
function receipt() {
  const w = emptyWorld(config, 1), s = w.men.Donnie;
  // Only the view fields read by this isolated booking check.
  Object.assign(w.game,{view:{handNumber:1,stage:"before_draw",stillIn:["Donnie"],seats:{Donnie:{}}}});
  notePhysical(s,"Donnie",{kind:"thing_done",name:"use.clippers.mullet.donnie",
    tick:101,happenedTick:100,hand:1,man:"Donnie"},104,4);
  s.action="call";
  s.lineId="G5.03"; s.lineSince=128; s.lineUntil=320;
  w.talk.speaking.push({lineId:"G5.03",startTick:128,endTick:320,speaker:"Donnie",cutTick:null,
    what:"line",setOffTick:100,momentId:"G5.m02"});
  const step=(t:number)=>stepGesture(w,"Donnie",t,4);
  const expire=()=>{
    step(132);
    step(316);
    w.talk.speaking=[]; s.lineId=null;
    step(320); step(488);
    expect(hasPhysical(s)).toBe(false);
    s.action="idle";
  };
  return {s,w,step,expire};
}

it("the saved direction is passive, same-hand only and single-use",()=>{
  const {s,w,step,expire}=receipt();
  expire();
  expect(s.clipperCue?.end).toBe(320);
  step(492);
  expect(s.gesture).toMatchObject({since:492,cue:100,id:"G5.03"});
  expect(s.clipperCue).toBeUndefined();
  step(676); step(680);
  expect(s.gesture).toBeUndefined();
  expect(w.talk.started).toEqual([]);
});

for(const block of ["too late","next hand","earlier cut","wrong stamp","new event","wager","serve",
  "queued","held glass","returning glass","held business","carried money","cash due","inbox","busy","started"]) {
  it("declines a clipper retry: "+block,()=>{
    const {w,s,step,expire}=receipt();
    if(block==="earlier cut") w.talk.speaking[0].cutTick=212;
    if(block==="wrong stamp") w.talk.speaking[0].setOffTick=99;
    if(block==="started") {
      step(132); s.action="idle"; step(140);
      expect(s.gesture?.since).toBe(140);
      s.action="call";step(144);
      w.talk.speaking=[]; s.lineId=null; s.action="idle";
    } else expire();
    if(block==="next hand") w.game.view={...w.game.view!,handNumber:2};
    if(block==="new event") notePhysical(s,"Donnie",{kind:"thing_done",name:"hands.pat.donnie",
      tick:490,happenedTick:489,hand:1,man:"Donnie"},492,4);
    if(block==="wager") w.game.pending={what:"turn",actor:"Donnie"} as World["game"]["pending"];
    if(block==="serve") Object.assign(w.shop,{serve:{item:"tonic"}});
    if(block==="queued") s.queue.push({action:"call"} as typeof s.queue[number]);
    if(block==="held glass") s.action="sip";
    if(block==="returning glass") Object.assign(w.things,{list:[{kind:"glass",owner:"Donnie",data:{glassSince:488}}]});
    if(block==="held business") s.heldBusiness={action:"sip",at:480,base:484,until:620,variants:[1,2,3,4]};
    if(block==="carried money") s.carried.push({what:"stack",hand:"R",from:[]});
    if(block==="cash due") Object.assign(w.things,{owed:[{hand:"Donnie",stacks:1}]});
    if(block==="inbox") s.inbox.push({action:"call"});
    if(block==="busy") s.busyUntil=500;
    step(block==="too late"?704:492);
    expect(s.gesture?.id).not.toBe("G5.03");
    expect(w.talk.started).toEqual([]);
  });
}
