// Isolated puppet fixtures, not evidence of a purchase or settlement.
import { expect, it } from "vitest";
import { Vector3 } from "three";
import { config, clockNumbers } from "../../src/core/config";
import { emptyWorld, type World } from "../../src/core/world";
import { gestureAt, gestureStep, stepGesture } from "../../src/scenes/men/gesture";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { BAR_MM, seatThree } from "../../src/scenes/men/nightwrists.tool";
import { notePhysical } from "../../src/scenes/men/physicals";
import { stepPeanutReplies } from "../../src/scenes/table/peanut";

const clock = clockNumbers(), k = clock.tickHz / clock.puppetStepHz;
const copy = (w: World): World => JSON.parse(JSON.stringify(w));
type Man = "Vince" | "Donnie";
function receive(man: Man, cue: number) {
  const w = emptyWorld(config,1060), s = w.men[man], name = "use.lighter.flame." + man.toLowerCase();
  Object.assign(w.game, { view:{handNumber:1, stage:"before_draw", stillIn:[man], order:[man], seats:{[man]:{}}} });
  s.cards = "held";
  notePhysical(s,man,{kind:"thing_done",name,man,hand:1,tick:cue+1,happenedTick:cue},cue+2,k);
  return {w,s,name};
}
const start = 4276;
function short(room = 110) {
  const {w,s,name} = receive("Donnie",start-k);
  w.game.view = {...w.game.view!,stage:"showdown"};
  Object.assign(w.game,{pending:{what:"show",actor:"Donnie"},nextStepTick:start+room});
  Object.assign(s,{action:"lean back", actionSince:start, actionUntil:start+116, variant:1, args:[name]});
  return {w,s};
}
const run = (w: World,t: number,man: Man = "Donnie") => {
  w.tick = t;
  stepGesture(w,man,t,k);
};
for (const [man,cue,turn,room] of [
  ["Vince",1424,1816,255],["Vince",1430,1816,255],["Donnie",1510,1900,197]
] as const) it(man+" first turn after reading his cards, stamp "+cue,()=>{
  const {w,s} = receive(man,cue);
  const expiry = cue+2+96*k;
  Object.assign(s,{action:"idle",before:{action:"look at his cards",since:turn-100}});
  Object.assign(w.game,{pending:{what:"open_round",actor:"Sal"},nextStepTick:turn-2});
  run(w,turn-24,man);
  expect(s.gesture?.until).toBe(expiry);
  run(w,turn-k,man);
  expect(s.gesture?.since).toBeUndefined();
  const seek = copy(w);
  for (const game of [w,seek]) {
    Object.assign(game.game,{pending:{what:"turn",actor:man},waitingSince:turn-2,nextStepTick:turn+room});
    run(game,turn,man);
    expect(game.men[man].gesture).toMatchObject({cue,since:turn,until:expiry});
    expect(gestureAt(game.men[man],turn,k)?.hold).toBe(man === "Vince" ? 9 : 10);
  }
});

for (const mode of ["expiry","short"] as const) for (const reason of
  ["no room","busy","queued","carrying","money","glass","serve","fan","inbox","stale","other event","line",
   "held business","clipper","wrong beat","wrong phase","counter","darts","coin","peanut","late"]) {
  it(mode+" declines "+reason,()=>{
    const late = mode === "expiry", t = late ? 1900 : start;
    const {w,s} = late ? receive("Donnie",1510) : short();
    if (late) {
      Object.assign(s,{action:"idle",before:{action:"look at his cards",since:t-100}});
      Object.assign(w.game,{pending:{what:"open_round",actor:"Sal"},nextStepTick:t-1});
      run(w,t-24);
      run(w,t-k);
      expect(s.gesture).toMatchObject({id:"heat.donnie",cue:1510,until:t-k});
      Object.assign(w.game,{pending:{what:"turn",actor:"Donnie"},waitingSince:t-2,nextStepTick:t+197});
    }
    if (reason==="no room") w.game.nextStepTick=t+(late?147:103);
    if (reason==="busy") s.busyUntil=t+1;
    if (reason==="queued") s.queue.push({action:"call"} as typeof s.queue[number]);
    if (reason==="carrying") s.carried.push({hand:"R",what:"stack",from:[]});
    if (reason==="money") Object.assign(w.things,{owed:[{hand:"Donnie",stacks:1}]});
    if (reason==="glass") Object.assign(w.things,{list:[{kind:"glass",owner:"Donnie",data:{glassSince:t-1}}]});
    if (reason==="serve") Object.assign(w.shop,{serve:{item:"tonic"}});
    if (reason==="fan") s.cards="shown";
    if (reason==="inbox") s.inbox.push({action:"call"});
    if (reason==="stale") s.replies!.seen["heat.donnie"]=t-1;
    if (reason==="other event") notePhysical(s,"Donnie",{kind:"thing_done",name:"hands.pat.donnie",man:"Donnie",hand:1,tick:t-1,happenedTick:t-2},t,k);
    if (reason==="line") s.lineId="A6.23";
    if (reason==="held business") Object.assign(s,{heldBusiness:{action:"sip"}});
    if (reason==="clipper") s.clipperCue={id:"G5.03",event:"use.clippers.mullet.donnie",hand:1,cue:t-6};
    if (reason==="wrong beat") {s.before=null; s.args=[];}
    if (reason==="wrong phase") w.game.view={...w.game.view!,stage:"draw"};
    if (reason==="counter") Object.assign(s,{counter:{man:"Donnie"}});
    if (reason==="darts") Object.assign(w.shop,{dartHeld:[{man:"Donnie"}]});
    if (reason==="coin") Object.assign(w.shop,{coinReach:{since:t}});
    if (reason==="peanut") Object.assign(w.things,{peanutActs:[{man:"Donnie"}]});
    run(w,t+(reason==="late"?k:0));
    expect(s.gesture?.since).toBeUndefined();
    if (late) expect(s.gesture).toBeUndefined();
  });
}

it("keeps full motion when it fits, even if the clock later changes",()=>{
  const {w,s}=short(144);
  run(w,start); w.game.nextStepTick=start+k;
  run(w,start+k);
  expect(gestureAt(s,start+k,k)).toMatchObject({rise:13,hold:10,fall:13});
});
it("peanut interruption uses the saved short pose exactly once",()=>{
  const {w,s}=short(104);
  run(w,start);
  expect(s.gesture?.heatFan).toBe(true);
  const t=start+8*k, old=gestureAt(s,t,k);
  w.shop.peanutReplies=[{man:"Donnie",thing:null,tick:t-2}];
  stepPeanutReplies(w,t-1,clock);
  const prior=copy(w).things.peanutActs![0].prior;
  expect(gestureStep(prior,t,k)).toEqual(old);
  run(w,t); w.things.peanutActs=[]; run(w,t+k);
  expect(s.gesture).toBeUndefined();
});

for (const tier of ["rough","film"] as const) it(tier+" lean with fan, seek, free wrist and return",async()=>{
  const cast=await seatThree(tier,true);
  try {
    const model=cast.men.Donnie, bones=cast.bones.Donnie, tip=model.root.getObjectByName("index_3_R")!;
    const {w,s}=short();
    let peak=0, wrist=0, error=0, left=0, settle=0, seek=0, contact=0, prev:Vector3|undefined;
    for(let t=start;t<=start+104;t+=k) {
      run(w,t);
      const bare=copy(w), saved=copy(w);
      delete bare.men.Donnie.gesture;
      model.drawAt(bare,t);
      const baseL=bones.L.getWorldPosition(new Vector3()), baseR=bones.R.getWorldPosition(new Vector3());
      const draw=model.drawAt(w,t) as {order:string[]};
      const pos=bones.R.getWorldPosition(new Vector3()), pose=linePoseAt(w,"Donnie",t,k);
      left=Math.max(left,baseL.distanceTo(bones.L.getWorldPosition(new Vector3())));
      if(prev) wrist=Math.max(wrist,pos.distanceTo(prev)*1000);
      prev=pos;
      peak=Math.max(peak,pos.distanceTo(baseR));
      if(t>=start+100) {
        expect(s.gesture).toBeUndefined();
        settle=Math.max(settle,pos.distanceTo(baseR));
      }
      if(pose) {
        expect(draw.order).toContain("line");
        expect(pose.L).toBeUndefined();
        if(pose.R.share===1) {
          ++contact;
          error=Math.max(error,tip.getWorldPosition(new Vector3()).distanceTo(new Vector3(...pose.R.at)));
        }
      }
      model.drawAt(saved,t);
      seek=Math.max(seek,pos.distanceTo(bones.R.getWorldPosition(new Vector3())));
      run(saved,t+k);
      expect(gestureAt(saved.men.Donnie,t+k,k)).toEqual(t+k>=start+100?null:gestureAt(s,t+k,k));
    }
    console.log("B15222 isolated",JSON.stringify({tier,wrist,error,peak,left,settle,seek,contact}));
    expect(wrist).toBeLessThanOrEqual(BAR_MM);
    expect(error).toBeLessThan(.012);
    expect(peak).toBeGreaterThan(.1);
    expect(contact).toBe(6);
    expect(Math.max(left,settle,seek)).toBeLessThan(.00001);
  } finally {cast.leave();}
});
