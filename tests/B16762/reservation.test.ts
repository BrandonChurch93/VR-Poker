import { it, expect } from "vitest";
import { Vector3 } from "three";
import { clockNumbers, config } from "../../src/core/config";
import { isVinceMiss } from "../../src/core/dart-miss";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type Vec3 } from "../../src/core/world";
import { Game } from "../../src/game/game";
import type { ThingDone } from "../../src/game/events";
import { gestureFree } from "../../src/scenes/men/gesture";
import { joinHeld } from "../../src/scenes/men/holds.tool";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { stepBought } from "../../src/scenes/table/bought";
import { headsOf, letFly, makeThing, stepFreeThings } from "../../src/scenes/table/things";
import { system as vince } from "../../src/scenes/vince";
import { reachVince, type BuiltVince } from "../../src/scenes/vince/built/man";
import { ownDrawnAt } from "../../src/scenes/vince/built/played";
import { dartReach, incomingAtPick } from "../../src/shop/dartApproach";
import { heldBallsOf } from "../../src/shop/ballback";
import { dartsHeldOf, stuckDartsOf } from "../../src/shop/stuck";
import { shopSystem, vinceDartReserved } from "../../src/shop/system";
import { sound } from "../../src/sound";
import { readTheList } from "../../src/sound/testing/listread";
import { talkForANight } from "../../src/talk/adapter";

const seed=1060, clock=clockNumbers(), hz=clock.tickHz, k=hz/clock.puppetStepHz;
const cuffs="shoot his cuffs", dart="use.darts.hit.vince";
const log=(name:string,value:unknown)=>console.log("B16762 "+name,JSON.stringify(value));
// First post-release samples from 325776c1 tests/B15966/raw.log (B15650 release).
type Flight={id:string,t:number,side:"left"|"right",p:Vec3,v:Vec3};
const ball:Flight={id:"bought.2",t:2903,side:"left",p:[-.26996204001961865,1.0128941500000004,.409219876225601],v:[-2.8324083278042416,.6765,-1.967747420177875]};
const first:Flight={id:"bought.1.3",t:2917,side:"right",p:[-.030102685324604653,1.0664392500000004,.4315596413637],v:[-3.0590721543025587,.6765,-1.5926847723226614]};
const last:Flight={id:"bought.1.2",t:3209,side:"left",p:[-.21494940533284249,1.0364392500000004,.43019051394892255],v:[-2.8679232865244306,.6765,-1.9156155018292835]};

// No table, purchases or deal are replayed into this scheduler. Supply the
// real night-start envelope, otherwise talk ignores every thing_done.
// The only removed identity (comparison arm) is the first dart's miss.
function speech(rows:ThingDone[],until:number,old=false) {
  const talk=talkForANight({seed,config,lineSeconds:sound.lineSeconds,
    memory:{nightsPlayed:3,lastNightBust:false,heard:[]}});
  const game=new Game({seed,nightNumber:4});
  game.startNight();
  const view=game.view();
  talk.tell(game.events[0],view);
  talk.step(2899,view);
  talk.takeSaid();
  for(let t=2900;t<=until;t++) {
    for(const e of rows) if(e.tick===t) talk.tell(old&&e.name===dart?{...e}:e,view);
    talk.step(t,view);
  }
  return talk.takeSaid().map(({what,lineId,tick,endTick,setOffTick,lands})=>({what,lineId,tick,endTick,setOffTick,lands}));
}

type Case="pair"|"free"|"pick"|"prior"|"expired"|"no throw";
function trial(label:Case,man:BuiltVince) {
  const w=emptyWorld(config,seed),shop=shopSystem(),ctx={config,clock,random:createRandom(seed)};
  const game=new Game({seed}); game.startNight();
  vince.init!(w,ctx); shop.init!(w,ctx);
  const s=w.men.Vince, pair=label==="pair";
  // Isolated action boundary: supply the due tick, NOT the pick, variant,
  // hold length, action or hit. Empty-room earlier business opportunities
  // consume normal rolls up to a cuff choice; inspect a COPY of the stream.
  const due=label==="pick"||label==="no throw"?3216:label==="prior"?3204:label==="expired"?3156:4000;
  const before=pair?2900:3152;
  s.nextBusinessAt=4000;
  if(!pair) for(let t=0;t<before;t++){
    if(t%320===0&&s.action==="idle"){
      const read=createRandom(seed).stream("vince.business");
      read.load(ctx.random.stream("vince.business").save());
      if(read.next()<3/8) break;
      s.nextBusinessAt=t+4;
    }
    w.tick=t;
    vince.step(w,stillInputs(t,config),t,ctx);
  }
  s.nextBusinessAt=due;
  w.tick=before;
  const buying=shop.engine().buying;
  buying.purchaseHistory.push({itemId:"darts",tick:421,priceDollars:20,uid:"bought.1"},{itemId:"ball",tick:1068,priceDollars:10,uid:ball.id});
  const flights=pair?[ball,first]:label==="no throw"?[]:[last];
  if(!pair) {
    makeThing(w.things,"ball",[-.10567885520602065,.77,.08007770686959188],{id:ball.id,where:"table",owner:"You",data:{bought:ball.id}});
    makeThing(w.things,"dart",[-.5146929597118312,.758,.17926100414213722],{id:first.id,where:"table",owner:"You",data:{bought:"bought.1"}});
  }
  const hits:number[]=[],held:number[]=[],poses:number[]=[],asked:number[]=[],frames:unknown[]=[],starts:unknown[]=[];
  const wrist=man.root.getObjectByName("hand_R")!,index=man.root.getObjectByName("index_3_R")!;
  let previous:Vector3|undefined,peak=0,miss=0,reserved=false,ballR=false,pre=false;
  for(;w.tick<=(pair?2963:3260);){
    const t=w.tick,T=t+1,input=stillInputs(t,config);
    w.hands.moves.length=0;
    shop.gives.step(w,input,t,ctx);
    game.tick=t;
    for(const move of w.hands.moves) if(move.do==="thing") game.player(move);
    w.things.happened=[];
    stepBought(w,t,clock);
    stepFreeThings(w.things,clock,t,headsOf(w.men));
    for(const f of flights) {
      const hand=w.hands[f.side],more=w.hands.more[f.side],b=f===ball;
      if(t===f.t-1) {
        buying.looseItems.push({itemId:b?"ball":"darts",uid:f.id,spawnedAtTick:b?1655:1007,flags:{},inView:true,onTable:false,broken:false,confiscatedByVince:false});
        const item=makeThing(w.things,b?"ball":"dart",[...f.p],{id:f.id,owner:"You",where:"hand",data:{takenTick:t,bought:b?ball.id:"bought.1"}});
        item.heldBy=f.side; hand.holds=f.id; hand.tracked=true; more.grabbedAt=t;
      }
      if(t===f.t) {
        const d=w.things.list.find(o=>o.id===f.id)!;
        hand.holds=null; more.lastHeld=f.id; more.letGoAt=t; more.v=[...f.v];
        d.heldBy=null; letFly(d,[...f.v]);
      }
    }
    const veto=incomingAtPick(w,t,clock),old=s.action;
    vince.step(w,input,t,ctx);
    if(old!==s.action) starts.push({T,action:s.action,since:s.actionSince,until:s.actionUntil});
    const hit=w.things.happened.find(r=>r.what==="hit"&&r.on==="Vince"&&flights.some(f=>f.id===r.id));
    if(hit) {
      hits.push(t);
      reserved=vinceDartReserved(w,T,hz); // public predicate without private memories
      ballR=heldBallsOf(w).some(b=>b.man==="Vince"&&b.carry?.side==="handR");
      log(label+" contact",{t,hit,reserved,ballR,action:s.action,since:s.actionSince,until:s.actionUntil,free:gestureFree(s,T)});
    }
    shop.step(w,input,t,ctx); w.tick++;
    if(T===3216) pre=veto;
    const h=dartsHeldOf(w)[0],p=linePoseAt(w,"Vince",T,k);
    if(h) held.push(t);
    if(h&&T%k===0&&p?.id==="G3.05"&&p.R.share>0) poses.push(T);
    if(w.shop.usedUp?.includes(pair?first.id:last.id)) asked.push(t);
    if(!pair&&T<3196) continue;
    man.drawAt(w,T);
    const point=wrist.getWorldPosition(new Vector3()),tip=index.getWorldPosition(new Vector3());
    if(previous&&T<=3244) peak=Math.max(peak,point.distanceTo(previous)*1000);
    previous=point;
    if(h) miss=Math.max(miss,tip.distanceTo(new Vector3(...h.from))*1000);
    if(T%k===0||hit||t===3220||t===2931) frames.push({t,T,action:s.action,clip:ownDrawnAt(s,T,k).name,
      R:s.handR&&[...s.handR],wrist:point.toArray(),tip:tip.toArray(),held:h?.id,pose:p?.id,phase:dartReach(w.shop)?.phase,veto});
  }
  const rows=game.events.filter((e):e is ThingDone=>e.kind==="thing_done");
  const cues=shop.engine().sounds.filter(s=>["catch.palm","darts.bounce","darts.board"].includes(s.id)).map(s=>[s.id,s.tick]);
  const board=stuckDartsOf(w).map(s=>[s.id,s.fromTick,s.tick]);
  const talk=speech(rows,3400),legacy=pair?speech(rows,3400,true):undefined;
  const marker=rows.filter(e=>e.name===dart).map(isVinceMiss);
  const stream=ctx.random.stream("vince.business").save();
  log(label,{due,starts,hits,pre,held,poses,asked,peak,miss,cues,board,rows,marker,talk,legacy,stream,frames});
  return {hits,pre,held,poses,asked,peak,miss,cues,board,marker,talk,legacy,reserved,ballR,stream,starts,rows};
}

it("reserves the puppet image at shop entry, never an expired or future cuff",()=>{
  const w=emptyWorld(config,seed),s=w.men.Vince;
  const at=(hit:number)=>vinceDartReserved(w,hit+1,hz);
  s.action=cuffs; s.actionSince=3216; s.actionUntil=3252;
  const values=[3214,3215,3216,3217,3219,3228,3250,3251,3252].map(hit=>[hit,at(hit)]);
  log("H to reservation",values);
  expect(values.map(r=>r[1])).toEqual([false,true,true,true,true,true,true,false,false]);
  s.action="idle";
  expect(at(3219)).toBe(false);
});

it("separate R occupancy, new cuff, live cuff, expiration and no-dart controls",async()=>{
  console.log((await readTheList()).said);
  const man=await joinHeld("Vince","rough",true) as unknown as BuiltVince;
  try {
    reachVince(man,config);
    const [pair,free,pick,prior,expired,none]=(["pair","free","pick","prior","expired","no throw"] as const).map(name=>trial(name,man));
    log("scheduler only",{live:speech([...pair.rows,...free.rows],3500),
      firstIdentityLost:speech([...pair.rows,...free.rows],3500,true)});
    expect.soft(pair.hits).toEqual([2912,2930]);
    expect.soft(pair.ballR).toBe(true);
    expect.soft(pair.cues).toEqual([["catch.palm",2913],["darts.bounce",2931]]);
    expect.soft(prior.reserved).toBe(true);
    expect.soft(prior.starts).toContainEqual({T:3204,action:cuffs,since:3204,until:3240});
    expect.soft(expired.starts).toContainEqual({T:3156,action:cuffs,since:3156,until:3192});
    expect.soft(prior.cues).toEqual([["darts.bounce",3220]]);
    for(const r of [pair,prior]){
      expect.soft(r.marker).toEqual([true]);
      expect.soft([r.asked,r.held,r.board,r.talk.filter(l=>l.lineId==="G3.05")]).toEqual([[],[],[],[]]);
    }
    expect.soft(none.starts).toContainEqual({T:3216,action:cuffs,since:3216,until:3252});
    expect.soft(pick.stream).toEqual(none.stream);
    expect.soft(pick.pre).toBe(true);
    for(const r of [free,pick,expired]){
      expect.soft(r.hits).toEqual([3219]);
      expect.soft(r.reserved).toBe(false);
      expect.soft(r.marker).toEqual([false]);
      expect.soft(r.asked).toEqual([3219]);
      expect.soft(r.held).toHaveLength(24);
      expect.soft(r.poses).toEqual([3224,3228,3232,3236,3240,3244]);
      expect.soft(r.board).toEqual([[last.id,3244,3256]]);
      expect.soft(r.cues).toEqual([["catch.palm",3220],["darts.board",3256]]);
      expect.soft(r.talk.some(l=>l.lineId==="G3.05")).toBe(true);
      expect.soft(r.miss).toBeLessThan(8);
      expect.soft(r.peak).toBeLessThanOrEqual(60);
    }
  } finally {man.dispose();}
},45_000);
