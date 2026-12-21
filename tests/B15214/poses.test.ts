import { expect, it } from "vitest";
import { Vector3 } from "three";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { gestureAt, stepGesture } from "../../src/scenes/men/gesture";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { BAR_MM, seatThree } from "../../src/scenes/men/nightwrists.tool";
import { notePhysical } from "../../src/scenes/men/physicals";

// Isolate the booking boundaries from B120-R-Sal and B120-R-Donnie.
// The view supplies the measured room, not a reconstruction of the hand.
const k=config.clock.tickHz/config.clock.puppetStepHz;
const cases=[
  ["Sal",1785,1831,2018,2272,220],["Sal",1786,1831,2018,2272,220],
  ["Donnie",1785,1831,2082,2292,197],["Donnie",1786,1831,2082,2292,197],
  ["Donnie",4542,4681,4932,5036,Infinity]
] as const;

for(const [man,cue,start,end,at,room] of cases) it("keeps the long booking for "+man+" cue "+cue,()=>{
  const w=emptyWorld(config,1060), s=w.men[man], sal=man==="Sal", shown=room===Infinity;
  const id=sal?"G5.07":"G5.03";
  Object.assign(w.game,{view:{handNumber:1,stage:shown?"showdown":"before_draw",stillIn:[man],seats:{[man]:{}}}});
  const step=(t:number)=>stepGesture(w,man,t,k);
  const first=Math.ceil((cue+2)/k)*k;
  notePhysical(s,man,{kind:"thing_done",name:sal?"use.clippers.sides.sal":"use.clippers.mullet.donnie",
    man,hand:1,tick:cue+1,happenedTick:cue},first,k);
  s.action=sal?"deal":"call";
  step(first);
  s.lineSince=start; s.lineUntil=end; s.lineId=id;
  w.talk.speaking.push({speaker:man,lineId:id,startTick:start,endTick:end,setOffTick:cue,what:"line",
    momentId:sal?"G5.m05":"G5.m02",cutTick:null});
  step(Math.ceil((start+2)/k)*k);
  w.talk.speaking=[]; s.lineId=null;
  step(Math.ceil(end/k)*k);
  if(!sal&&!shown) {
    s.action="idle"; s.cards="held";
    Object.assign(w.game,{pending:{actor:man,what:"turn"},nextStepTick:2234});
    step(2140); step(2172);
    expect(s.gesture).toBeUndefined();
  }
  if(shown) {
    s.action="show his cards"; s.lineUntil=4999; step(5000);
  }
  s.action="idle"; s.cards=shown?"shown":"held";
  if(!shown) Object.assign(w.game,{pending:{actor:man,what:"turn"},nextStepTick:at+room});
  step(at);
  expect(s.gesture).toMatchObject({id,since:at,cue});
  expect(s.gesture?.fanCheck).toBeUndefined();
  const g=gestureAt(s,at,k)!;
  expect([g.rise,g.hold,g.fall]).toEqual(sal?[12,12,12]:[17,12,17]);
  const p=linePoseAt(w,man,at+g.rise*k,k);
  expect(p?.R.share).toBe(1);
  expect(p?.L?.share).toBe(shown?1:undefined);
});

// Separate pose stress, not a game event. Look past the table in both
// directions and test the clock through the start of another spoken line.
for(const tier of ["rough","film"] as const) it(tier+" moving head with the fan and a later line",async()=>{
  const cast=await seatThree(tier,true);
  try {
    const model=cast.men.Donnie, wrist=cast.bones.Donnie.R, pad=model.root.getObjectByName("index_3_R")!;
    for(const side of [-1,1]) {
      const w=emptyWorld(config,1060), s=w.men.Donnie;
      s.cards="held"; s.actionSince=4184;
      s.gesture={id:"G5.03",event:"use.clippers.mullet.donnie",cue:3629,since:4184,until:4188,fanCheck:true};
      s.lookAt="You"; s.lookSince=4184; s.lookUntil=4304;
      s.lookPoint=[0,1.42,side*0.8]; s.lookFromPoint=[0,1.22,-side*0.8];
      let prior:Vector3|undefined, max=0, error=0, contact=0;
      for(let t=4184;t<=4304;t+=k) {
        w.tick=t;
        if(t===4284) {s.lineId="A6.27";s.lineSince=4282;s.lineUntil=4428;}
        stepGesture(w,"Donnie",t,k);
        model.drawAt(w,t);
        const point=wrist.getWorldPosition(new Vector3()), pose=linePoseAt(w,"Donnie",t,k);
        if(prior) max=Math.max(max,1000*point.distanceTo(prior));
        prior=point;
        expect(pose?.L).toBeUndefined();
        if(pose?.R.share===1) {
          contact++;
          error=Math.max(error,pad.getWorldPosition(new Vector3()).distanceTo(new Vector3(...pose.R.at)));
        }
        if(t>=4300) expect(s.gesture).toBeUndefined();
      }
      console.log("B15214 turn",JSON.stringify({tier,side,max,contact,error}));
      expect(max).toBeLessThanOrEqual(BAR_MM);
      expect(error).toBeLessThan(0.012);
      expect(contact).toBeGreaterThanOrEqual(6);
    }
  } finally {cast.leave();}
});
