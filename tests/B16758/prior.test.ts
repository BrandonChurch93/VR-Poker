import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, noTurn, type Vec3, type World } from "../../src/core/world";
import { gestureAt, gestureFree, stepGesture } from "../../src/scenes/men/gesture";
import { knownNextTick } from "../../src/scenes/men/known";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { notePhysical } from "../../src/scenes/men/physicals";
import { hold, makeThing, release } from "../../src/scenes/table";
import { stepPeanutReplies } from "../../src/scenes/table/peanut";
import { createShopEngine } from "../../src/shop";
import { readTheList } from "../../src/sound/testing/listread";

const clock=clockNumbers(config), k=clock.tickHz/clock.puppetStepHz;
const log=(name:string,data:unknown)=>console.log("B16758 "+name,JSON.stringify(data));
const pose=(w:World)=>linePoseAt(w,"Vince",w.tick,k);
const row=(w:World)=>w.things.peanutActs?.find(a=>a.man==="Vince");

// Only the input recipe is shared with men.lineplay. The three taps below
// inject neither an impact, nor an order, a line, the man's state or a goal id.
function launch(w:World) {
  const eye=w.hands.head.p, target=w.men.Vince.headDrawn!.p;
  const from:Vec3=[eye[0]/2,eye[1]-.2,eye[2]-.35];
  const t=.35;
  const v:Vec3=[(target[0]-from[0])/t,(target[1]-from[1])/t+9.81*t/2,(target[2]-from[2])/t];
  const nut=makeThing(w.things,"peanut",from,{owner:"You"});
  expect(hold(w.things,nut.id,"right",{p:from,q:noTurn()})).toBeTruthy();
  release(w.things,nut.id,v);
  w.hands.more.right.lastHeld=nut.id;
  w.hands.more.right.letGoAt=w.tick;
  log("launch",{tick:w.tick,id:nut.id,from,target,v});
  return nut.id;
}

it("follows accepted contacts and warning selection up to the actual table handoff",async()=>{
  await readTheList();
  const {engine,set}=startNight({preset:"night.later",seed:1987});
  const w=engine.world, s=w.men.Vince;
  const counts:number[]=[], ids:string[]=[], seen=new Set<string>(), selected=new Set<string>();
  const incidents:string[]=[];
  let pre: World|undefined, last="", second=false;
  for(let n=0;n<590;n++) {
    if(w.tick===300 || w.tick===416 || w.tick===532) ids.push(launch(w));
    engine.step(1);
    const hit=w.shop.peanutHit;
    const queued=set.talk.talk()?.talk.linesSetOff() ?? [];
    const vince=w.talk.speaking.filter(l=>l.speaker==="Vince");
    for(const id of [...queued,...vince.map(l=>l.lineId),...w.talk.started.map(l=>l.lineId)]) selected.add(id);
    if(s.gesture) seen.add(s.gesture.id);
    if(hit) {
      counts.push(hit.count);
      if(hit.count===2) second=w.shop.ownWarning?.Vince?.tick===hit.tick;
      log("impact",{image:w.tick,hit,contacts:w.things.happened.filter(h=>h.id===hit.thing),
        temper:w.shop.temper.Vince,warning:w.shop.ownWarning?.Vince,order:w.shop.peanutReplies,
        raised:set.shop.engine().raisedEvents.filter(e=>e.tick===hit.tick)});
      if(hit.count===3) pre=structuredClone(w);
    }
    for(const e of w.game.happenings) if(e.kind==="thing_done" && e.man==="Vince") {
      incidents.push(e.name); log("incident",e);
    }
    const state={action:s.action,line:s.lineId,look:s.lookAt,queued,vince,gesture:s.gesture,
      waiting:s.replies?.waiting,free:gestureFree(s,w.tick),own:w.shop.ownWarning?.Vince};
    if(w.tick>=300 && (JSON.stringify(state)!==last || hit || row(w))) {
      last=JSON.stringify(state);
      log("state",{image:w.tick,...state,stroke:gestureAt(s,w.tick,k),
        next:knownNextTick(w,"Vince",s,w.tick,clock.tickHz,false,true),
        hand:pose(w)?.id,seen:s.replies?.seen});
    }
    if(row(w)) break;
  }
  log("handoff",{image:w.tick,prior:row(w)?.prior??null,act:row(w),selected:[...selected],
    seen:[...seen],incidents,preGesture:pre?.men.Vince.gesture??null,postGesture:s.gesture??null});
  expect(counts).toEqual([1,2,3]);
  expect(row(w)?.id).toBe(ids[2]);
  expect(pre).toBeDefined();
  const saved=structuredClone(pre!);
  stepPeanutReplies(saved,saved.tick,clock);
  expect(row(saved)).toEqual(row(w));
  expect(second).toBe(true);
  expect(incidents).not.toContain("temper.vince.2");
  expect(selected.has("H2.04")).toBe(false);
  expect(seen.has("H2.04")).toBe(false);
  expect(seen.has("C6.09")).toBe(true);
  expect(row(w)?.prior).toBeUndefined();
},45_000);

it("a real warning stroke transfers its existing clock to a table reply",()=>{
  // Isolated boundary control. Two null-moment shop incidents generate the
  // actual warning event. No H2 id, prior or gesture is installed. The game
  // envelope, idle world and subsequent physical reply order are supplied.
  const w=emptyWorld(config,16758), s=w.men.Vince;
  const shop=createShopEngine({wallet:{looseStacks:3,rolls:0,potDollars:0}});
  shop.handOnMan({kind:"throw_other",man:"Vince"});
  shop.advanceTicks(116);
  shop.handOnMan({kind:"throw_other",man:"Vince"});
  const event=shop.raisedEvents.find(e=>e.event==="temper.vince.2");
  expect(event).toBeDefined();
  const cue=event!.tick;
  notePhysical(s,"Vince",{kind:"thing_done",name:event!.event,man:event!.man,
    tick:cue+1,happenedTick:cue,hand:1},cue+2,k);
  const start=Math.ceil((cue+2)/k)*k;
  for(let t=start;t<=start+12*k;t+=k) stepGesture(w,"Vince",t,k);
  w.tick=start+12*k;
  const stroke=gestureAt(s,w.tick,k);
  expect(stroke).toMatchObject({id:"H2.04",step:12,share:1});
  const nut=makeThing(w.things,"peanut",[-.55,1.13,.04],{where:"air",owner:"You"});
  w.shop.peanutReplies=[{thing:nut.id,man:"Vince",tick:w.tick-1}];
  const frozen=structuredClone(w);
  stepPeanutReplies(w,w.tick,clock);
  w.tick++;
  const a=row(w)!;
  expect(a.prior).toEqual({id:stroke!.id,since:start});
  for(let t=w.tick;t<=a.since+3*k;t++) {
    if(t%k===0) stepGesture(w,"Vince",t,k);
    w.tick=t;
  }
  const lead=pose(w)?.leadIn;
  log("active",{raised:shop.raisedEvents,stroke,prior:a.prior,since:a.since,image:w.tick,
    gesture:s.gesture??null,lead,order:frozen.shop.peanutReplies});
  expect(lead?.share).toBeGreaterThan(0);
  expect(pose(structuredClone(w))).toEqual(pose(w));
  const stopped=structuredClone(frozen);
  stopped.men.Vince.carried.push({what:"glass",from:[0,1,0],hand:"R"});
  stepGesture(stopped,"Vince",stopped.tick,k);
  stepPeanutReplies(stopped,stopped.tick,clock);
  log("cut",{image:stopped.tick+1,gesture:stopped.men.Vince.gesture??null,act:row(stopped)});
  expect(row(stopped)?.id).toBe(nut.id);
  expect(row(stopped)?.prior).toBeUndefined();
});
