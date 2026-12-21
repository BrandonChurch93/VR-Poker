import { expect, it } from "vitest";
import { Vector3 } from "three";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, type World } from "../../src/core/world";
import { gestureAt, gestureStep, stepGesture } from "../../src/scenes/men/gesture";
import { knownNextTick } from "../../src/scenes/men/known";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { BAR_MM, seatThree } from "../../src/scenes/men/nightwrists.tool";
import { hasPhysical, notePhysical } from "../../src/scenes/men/physicals";
import { stepPeanutReplies } from "../../src/scenes/table/peanut";

const clock = clockNumbers(), k = clock.tickHz / clock.puppetStepHz;
const open = 4184, cue = 3629, end = 3990;
// Booking fixture from B120-R-Donnie, NOT a purchase, a replay or a new hand result.
// The remaining wait and one subsequent man's turn sum to the available window.
function gap(ticks = 120, fault = "") {
  const w = emptyWorld(config, 1060), s = w.men.Donnie;
  Object.assign(w.game, {view:{handNumber:1,stage:"after_draw",stillIn:["Vince","Donnie"],
    order:["Vince","Donnie"],seats:{Donnie:{},Vince:{}}}, pending:{what:"turn",actor:"Vince"},
    nextStepTick: open + ticks - 60});
  const step = (t:number) => { w.tick=t; stepGesture(w,"Donnie",t,k); };
  s.cards="held"; s.action="call";
  notePhysical(s,"Donnie",{kind:"thing_done",name:"use.clippers.mullet.donnie",man:"Donnie",
    happenedTick:cue,tick:cue+1,hand:1},3632,k);
  step(3632);
  s.lineId="G5.03"; s.lineSince=3739; s.lineUntil=end;
  w.talk.speaking.push({speaker:"Donnie",lineId:s.lineId,what:"line",momentId:fault==="moment"?"G5.m01":"G5.m02",
    setOffTick:cue+(fault==="stamp"?1:0),startTick:s.lineSince,endTick:end,cutTick:null});
  step(3744);
  if (fault==="cut") w.talk.speaking[0].cutTick=3888;
  if (fault==="gone") w.talk.speaking=[];
  step(3888);
  w.talk.speaking=[]; s.lineId=null; step(3992); step(4016);
  expect(hasPhysical(s)).toBe(false);
  s.action="idle"; s.actionSince=open; s.actionUntil=open+140;
  expect(knownNextTick(w,"Donnie",s,open,clock.tickHz,false,true)-open).toBe(ticks);
  return {w,s,step};
}

for (const fault of ["119","moment","stamp","cut","gone","next hand","own turn","show","no fan","carried",
  "wager","queue","new event","speech expiry","contact expiry","cash","serve","glass","counter","busy","inbox"]) {
  it("refuses: "+fault,()=>{
    const {w,s,step}=gap(fault==="119"?119:120,fault);
    if(fault==="next hand") w.game.view={...w.game.view!,handNumber:2};
    if(fault==="own turn") Object.assign(w.game,{pending:{what:"turn",actor:"Donnie"},nextStepTick:open+120});
    if(fault==="show") Object.assign(w.game,{pending:{what:"show",actor:"Donnie"},nextStepTick:open+120});
    if(fault==="no fan") s.cards="shown";
    if(fault==="carried") s.carried.push({hand:"R",what:"stack",from:[]});
    if(fault==="wager") s.action="push a bet";
    if(fault==="queue") s.queue.push({action:"call"} as typeof s.queue[number]);
    if(fault==="new event") notePhysical(s,"Donnie",{kind:"thing_done",name:"hands.pat.donnie",man:"Donnie",
      tick:open,happenedTick:open-1,hand:1},open,k);
    if(fault==="cash") Object.assign(w.things,{owed:[{hand:"Donnie",stacks:1}]});
    if(fault==="serve") Object.assign(w.shop,{serve:{item:"tonic"}});
    if(fault==="glass") Object.assign(w.things,{list:[{kind:"glass",owner:"Donnie",data:{glassSince:open-1}}]});
    if(fault==="counter") Object.assign(s,{counter:{man:"Donnie"}});
    if(fault==="busy") s.busyUntil=open+1;
    if(fault==="inbox") s.inbox.push({action:"call"});
    if(fault.endsWith("expiry")) w.game.nextStepTick=open+500;
    if(fault==="contact expiry") s.clipperCue!.end=open+180; // isolate the independent contact cap
    step(fault==="speech expiry"?4376:fault==="contact expiry"?4400:open);
    expect(s.gesture?.id).not.toBe("G5.03");
    if(fault.endsWith("expiry")) expect(s.clipperCue).toBeUndefined();
    expect(w.talk.started).toEqual([]);
  });
}

it("prefers the original 46-step performance when it fits and never retimes it",()=>{
  const {w,s,step}=gap(184);
  step(open); w.game.nextStepTick=open;
  step(open+k);
  expect(gestureAt(s,open+k,k)).toMatchObject({rise:17,hold:12,fall:17,step:1});
});

for (const stop of ["money","cards","action","peanut"]) it("does not resume after "+stop,()=>{
  const {w,s,step}=gap();
  step(open);
  expect(s.gesture?.fanCheck).toBe(true);
  const hit=open+8*k, before=gestureAt(s,hit,k);
  if(stop==="money") s.carried.push({hand:"R",what:"stack",from:[]});
  if(stop==="cards") s.cards="shown";
  if(stop==="action") s.action="call";
  if(stop==="peanut") {
    w.shop.peanutReplies=[{man:"Donnie",thing:null,tick:hit-2}];
    stepPeanutReplies(w,hit-1,clock);
    const prior=w.things.peanutActs![0].prior;
    expect(gestureStep(prior,hit,k)).toEqual(before);
    expect(linePoseAt(w,"Donnie",hit,k)?.R.share).toBe(before?.share);
  }
  step(hit);
  expect(s.gesture).toBeUndefined();
  s.carried=[]; s.cards="held"; s.action="idle"; w.things.peanutActs=[];
  step(hit+k);
  expect(s.clipperCue).toBeUndefined();
  expect(s.gesture).toBeUndefined();
});

for (const tier of ["rough","film"] as const) it(tier+" held fan: reach, six contacts, settle and seek",async()=>{
  const cast=await seatThree(tier,true);
  try {
    const m=cast.men.Donnie, bones=cast.bones.Donnie, tip=m.root.getObjectByName("index_3_R")!;
    const {w,s,step}=gap();
    let prev:Vector3|undefined, peak=0, contact=0, error=0, left=0, settle=0, seek=0;
    const motion:number[]=[];
    for(let t=open;t<=open+120;t+=k) {
      step(t);
      if(t===open) expect(s.gesture).toMatchObject({id:"G5.03",cue,since:open,fanCheck:true});
      const bare:World=JSON.parse(JSON.stringify(w));
      delete bare.men.Donnie.gesture;
      m.drawAt(bare,t);
      const baseL=bones.L.getWorldPosition(new Vector3()),baseR=bones.R.getWorldPosition(new Vector3());
      const draw=m.drawAt(w,t) as {order:string[]};
      const now=bones.R.getWorldPosition(new Vector3());
      left=Math.max(left,bones.L.getWorldPosition(new Vector3()).distanceTo(baseL));
      if(prev) motion.push(1000*prev.distanceTo(now));
      prev=now;
      const g=gestureAt(s,t,k), pose=linePoseAt(w,"Donnie",t,k);
      peak=Math.max(peak,now.distanceTo(baseR));
      if (t>=open+116) {
        expect(g).toBeNull(); expect(hasPhysical(s)).toBe(false);
        settle=Math.max(settle,now.distanceTo(baseR));
      }
      if (!g?.share) continue;
      expect(draw.order).toContain("line");
      expect(pose?.id).toBe("G5.03"); expect(pose?.L).toBeUndefined();
      if (g.share===1) {
        contact++;
        const p=tip.getWorldPosition(new Vector3());
        error=Math.max(error,p.distanceTo(new Vector3(...pose!.R.at)));
        const saved=JSON.stringify(w), copy=JSON.parse(saved);
        m.drawAt(copy,t);
        seek=Math.max(seek,p.distanceTo(tip.getWorldPosition(new Vector3())));
        expect(JSON.stringify(copy)).toBe(saved);
      }
    }
    console.log("B15214",JSON.stringify({tier,contact,peak,error,left,settle,seek,motion}));
    expect(Math.max(...motion)).toBeLessThanOrEqual(BAR_MM);
    expect(contact).toBeGreaterThanOrEqual(6);
    expect(error).toBeLessThan(0.012);
    expect(peak).toBeGreaterThan(0.4);
    expect(Math.max(left,settle,seek)).toBeLessThan(0.00001);
    expect(s.cards).toBe("held"); expect(w.talk.started).toEqual([]);
  } finally { cast.leave(); }
});
