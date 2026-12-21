import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { config, clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type Vec3, type World } from "../../src/core/world";
import { Game } from "../../src/game/game";
import { stepBought } from "../../src/scenes/table/bought";
import { makeThing } from "../../src/scenes/table/things";
import { usePress } from "../../src/shop/gags";
import { keptAt, KEPT } from "../../src/shop/kept";
import { manInStream, SPRAY_EMIT_SECONDS } from "../../src/shop/stream";
import { shopSystem } from "../../src/shop/system";
import { drawnThings, workingEnd } from "../../src/shop/things";
import { usePieces } from "../../src/shop/uses";
import { stillReserved, vinceKeptOf, type VinceBack } from "../../src/shop/vincekeeps";
import { isSounding } from "../../src/sound/log";
import { lineSecondsFrom, readManifest, type Manifest } from "../../src/sound/manifest";
import { createPlayer } from "../../src/sound/player";
import { activePressure } from "../../src/sound/pressurized";
import { FakeAudio, FakeBuffer, FakePanner } from "../../src/sound/testing/fake-audio";
import { TUNING } from "../../src/sound/tuning";
import { talkForANight } from "../../src/talk/adapter";

const key="spray.stream", uid="bought.5", source="thing:"+uid;
const clock=clockNumbers(), hz=clock.tickHz, delay=Math.round(SPRAY_EMIT_SECONDS*hz);
const manifest:Manifest=JSON.parse(readFileSync("public/audio/manifest.json","utf8"));
const log=(name:string,v:unknown)=>console.log("B16773 "+name,JSON.stringify(v));

// Supplied settled inventory, not a buy. Only this can is gripped.
function bench(mode:"live"|"capture",defer:boolean,others:number) {
  const w=emptyWorld(config,16773,mode,"night.later"),ctx={config,clock,random:createRandom(w.seed)};
  const game=new Game({seed:w.seed,nightNumber:4});
  game.startNight();
  const talk=talkForANight({seed:w.seed,config,lineSeconds:lineSecondsFrom(readManifest(manifest).manifest),
    memory:{nightsPlayed:3,lastNightBust:false,heard:[]}});
  talk.tell(game.events[0],game.view());
  const shop=shopSystem({config,...(defer?{shopMomentPending:talk.talk.shopMomentPending}:{})});
  shop.init(w,ctx);
  const engine=shop.engine();
  engine.buying.purchaseHistory.push({itemId:"hairspray",uid,tick:12,priceDollars:20});
  engine.buying.looseItems.push({itemId:"hairspray",uid,spawnedAtTick:60,flags:{},inView:true,onTable:false,broken:false,confiscatedByVince:false});
  w.tick=80;
  engine.syncWorld(w);
  for(let i=1;i<=others;i++) {
    const id="made."+i,t=makeThing(w.things,"firecracker",[(i%10-5)*.04,.76,.05+.05*Math.floor(i/10)],
      {id,where:"table",data:{made:id}});
    t.asleep=true;
  }
  const can=makeThing(w.things,"hairspray",[-.22,.91,.14],{id:uid,owner:"You",where:"table",data:{item:"hairspray",bought:uid}});
  w.men.Vince.handR=[-.55,.79,.17];
  const {at,toward}=workingEnd(can)!;
  for(const man of ["Vince","Sal","Donnie"] as const) {
    const p:Vec3=man==="Vince"?[at[0]+.6*toward[0],at[1]+.6*toward[1],at[2]+.6*toward[2]]:[2,2,2];
    w.men[man].headDrawn={p,q:[0,0,0,1],radiusM:.1,halfM:[.1,.1,.1]};
  }
  function grip(p:Vec3) {
    can.where="hand";can.heldBy="left";can.p=p;can.v=[0,0,0];can.w=[0,0,0];
    Object.assign(w.hands.left,{holds:uid,tracked:true,gripBlend:1});
    w.hands.more.left.thing={p:can.p,q:can.q};
  }
  return {w,ctx,game,talk,shop,engine,can,grip};
}
const mist=(w:World)=>{
  const points:Vec3[]=[];
  usePieces(w,w.tick,(id,x,y,z)=>{if(id.startsWith("shop.hairspray.mist.")) points.push([x,y,z]);});
  return points;
};

async function physical(defer:boolean,others:number) {
  const {w,ctx,game,talk,shop,engine,can,grip}=bench("live",defer,others);
  grip([...can.p]);
  expect.soft(drawnThings(w.things.list).map(t=>t.id)).toContain(uid);
  // Real player/sound log, modeled WebAudio graph and loaded buffers.
  const audio=new FakeAudio(),loop=new FakeBuffer(1,5*48000,48000),shot=new FakeBuffer(1,48000,48000);
  const player=createPlayer({audio,config,clock,loader:{want(){},release(){},fileState:()=>"loaded",
    pieces:id=>manifest.items[id]?.pieces??[],buffer:id=>id===key?loop:shot}});
  await player.resume();
  const voices=()=>audio.starts.filter(s=>s.buffer===loop);
  const pan=(n:number)=>audio.made.find((p):p is FakePanner=>p instanceof FakePanner&&voices()[n].reaches(p))!.at;
  const press=461,cross=510,when=cross+Number(defer),end=when+160,fresh=end+25,off=fresh+46;
  const samples:unknown[]=[],taken:number[]=[],away:number[]=[],tail:unknown[]=[],effect:unknown[]=[];
  let last:Vec3|undefined,back:VinceBack|undefined;
  try {
    for(;w.tick<=off+6;){
      const t=w.tick,inp=stillInputs(t,config);
      w.hands.moves.length=0;
      shop.gives.step(w,inp,t,ctx);
      game.tick=t;
      const n=game.events.length;
      for(const m of w.hands.moves) if(m.do==="thing") game.player(m);
      w.game.happenings=game.events.slice(n);
      for(const e of w.game.happenings) talk.tell(e,game.view());
      talk.step(t,game.view());
      if(t===end) w.game.happenings.push({kind:"hand_ended",tick:t,hand:1,dollarsAfter:{You:200,Sal:200,Vince:200,Donnie:200}});
      stepBought(w,t,clock);
      // Even one stale hand id at table acceptance cannot own an away can.
      if(t===when+2) w.hands.left.holds=null;
      if(t===end+1) {
        expect.soft(can.where).toBe("air");
        expect.soft(can.p).toEqual(back?.p);
      }
      if(t===end+2) grip([.21,.95,.14]);
      if(can.where==="hand") {
        if(t>=press&&t<cross) can.p[0]+=.001;
        if(t>fresh&&t<=off) can.p[0]-=.002;
        can.q=t<press||t>=cross&&t<=when?[0,0,0,1]:[0,1,0,0];
        w.hands.more.left.thing={p:can.p,q:can.q};
        if(t===cross||t===cross-1) expect.soft(manInStream(w,can)).toBe(t===cross?"Vince":null);
      }
      w.hands.left.wrist.p[0]=.18*Math.sin(t/10);
      inp.hands.left.tracked=true;
      // Two short aimed taps. Third squeeze reaches steady state away
      // from Vince; only the later turn crosses him. Stay closed across
      // return and regrip for longer than the entire burst-to-loop delay.
      inp.hands.left.pinch=Number(t===101||t===281||(t>=press&&t<fresh-1)||(t>=fresh&&t<off));
      shop.step(w,inp,t,ctx);w.tick++;
      audio.advance(1/hz);player.sync(w);
      const row=vinceKeptOf(w)[0],playing=player.sounding().includes(key),points=mist(w);
      const plays=w.sound.events.filter(r=>r.id===key&&r.action==="play");
      if(w.shop.taken?.includes(uid)) taken.push(t);
      if(t===end) back=(w.shop as {back?:VinceBack[]}).back?.find(b=>b.id===uid);
      if(can.where==="away") away.push(t);
      const open=(t>=press+delay&&t<=when)||(t>=fresh+delay&&t<off);
      const count=Number(t>=press+delay)+Number(t>=fresh+delay);
      if([press,press+delay,cross,when,when+1,when+KEPT.catchTicks,when+KEPT.restTicks,end,end+1,end+2,fresh-2,fresh,fresh+delay,off].includes(t))
        samples.push({t,where:can.where,held:can.heldBy,can:[...can.p],taken:w.shop.taken?.slice(),overflow:row?.overflow,
          kept:row?keptAt(row,t):null,back,playing,stream:w.shop.sprayStream,mist:points.length,voices:voices().length,
          pan:playing?[...pan(voices().length-1)]:null});
      expect.soft(playing,"voice "+t).toBe(open);
      expect.soft(isSounding(w,key),"log "+t).toBe(open);
      expect.soft(w.shop.sprayStream?.thing,"shop "+t).toBe(open?uid:undefined);
      expect.soft(voices()).toHaveLength(count);
      expect.soft(plays.map(r=>activePressure(r,w))).toEqual(plays.map((_,i)=>open&&i===count-1));
      if(t>when&&t<end) {
        expect.soft(row?.id).toBe(uid);
        expect.soft(row?.away).toBe(true);
        expect.soft(stillReserved(w,row!)).toBe(others===48);
        if(t===when+KEPT.catchTicks) expect.soft(keptAt(row!,t)).toEqual(KEPT.catchAt);
      }
      if(t>when&&t<=end) expect.soft(can.heldBy).toBeNull();
      if(t>when&&t<fresh) expect.soft(points,"mist "+t).toEqual([]);
      if(open) {
        expect.soft(points.length).toBeGreaterThan(0);
        expect.soft(pan(count-1)).toEqual(can.p);
        last=[...can.p];
      }
      if(t===when+1||t===off) {
        const i=voices().length-1;
        expect.soft(voices()[i]?.stopped).toBeCloseTo(audio.currentTime+TUNING.stopFadeSeconds,9);
      }
      if(!open&&count&&audio.currentTime<voices()[count-1]?.stopped!-1e-8) {
        expect.soft(pan(count-1)).toEqual(last);
        tail.push([t,[...pan(count-1)]]);
      }
      if(t===press+delay+3||t===fresh+delay+3) {
        // Same image, translated can only. All puffs move with the
        // working end, independently of the controller and saved play.
        const fork=structuredClone(w),other=fork.things.list.find(x=>x.id===uid)!;
        other.p[0]+=.08;
        const moved=mist(fork),from=workingEnd(can)!.at,to=workingEnd(other)!.at;
        expect.soft(to[0]-from[0]).toBeCloseTo(.08,9);
        expect.soft(moved).toHaveLength(points.length);
        points.forEach((p,i)=>expect.soft(moved[i][0]-p[0]).toBeCloseTo(.08,9));
        effect.push({t,from,to,first:points[0],moved:moved[0],puffs:points.length});
      }
    }
  } finally {
    log("physical",{defer,others,taken,away:[away[0],away.at(-1),away.length],samples,tail,effect,
      hooks:engine.sounds.filter(r=>r.id.startsWith("spray.")),rows:w.sound.events.filter(r=>r.id.startsWith("spray.")),
      answers:shop.dispatchedEvents(),hands:shop.heardByHands()});
    player.standUp();
  }
  expect.soft(taken).toEqual([when]);
  expect.soft(away).toHaveLength(160);
  expect.soft(away[0]).toBe(when+1);
  expect.soft(away.at(-1)).toBe(end);
  expect.soft(back?.id).toBe(uid);
  expect.soft(!!back?.overflow).toBe(others===48);
  expect.soft(tail.length).toBeGreaterThanOrEqual(4);
  expect.soft(effect).toHaveLength(2);
  expect.soft(shop.dispatchedEvents().filter(e=>e.event==="use.hairspray.spray.vince").map(e=>e.raisedTick)).toEqual([101,281,cross]);
  const rows=w.sound.events.filter(r=>r.id===key||r.id==="spray.burst");
  expect.soft(rows.every(r=>r.source===source)).toBe(true);
  expect.soft(rows.filter(r=>r.id===key&&r.action==="stop").map(r=>r.fadeTicks)).toEqual([3,3]);
  expect.soft(rows.filter(r=>r.id==="spray.burst").map(r=>r.tick)).toEqual([101,281,press,fresh]);
  expect.soft(rows.filter(r=>r.id===key).map(r=>[r.tick,r.action,r.key])).toEqual([
    [press+delay,"play",key],[when+1,"stop",key],[fresh+delay,"play",key],[off,"stop",key]]);
  return rows;
}

for(const defer of [true,false]) it((defer?"joined answer":"immediate shop")+": normal and overflow keep the same two named loop lifetimes",async()=>{
  const ordinary=await physical(defer,47);
  expect.soft(await physical(defer,48)).toEqual(ordinary);
});

it("scripted stream asks are not a live hand press or a physical loop receipt",()=>{
  const {w,ctx,shop,engine}=bench("capture",false,0);
  for(let i=0;i<4;i++){
    const input=stillInputs(w.tick,config);
    // The gag parser requires a man, unlike the physical reader which
    // may legitimately start a stream pointed away from everybody.
    if(i<2) input.presses.push(usePress({item:"hairspray",kind:"spray",stream:true,men:i===0?[]:["Sal"]}));
    shop.step(w,input,w.tick,ctx);w.tick++;
    if(i===0) expect.soft(w.sound.events.filter(e=>e.id===key)).toHaveLength(0);
    if(i===1) {
      expect.soft(w.shop.sprayStream?.thing).toBeNull();
      expect.soft(w.sound.events.some(e=>e.id===key&&activePressure(e,w))).toBe(false);
    }
  }
  const rows=w.sound.events.filter(e=>e.id===key);
  const hooks=engine.sounds.filter(e=>e.id===key);
  log("scripted",{rows,hooks,heard:shop.heardByHands(),refused:shop.refusedPresses()});
  expect.soft(shop.refusedPresses().map(r=>r.why)).toEqual(["not a use"]);
  expect.soft(rows.map(e=>[e.tick,e.action])).toEqual([[81,"play"],[82,"stop"]]);
  expect.soft(hooks.map(h=>h.source)).toEqual(["hairspray","hairspray"]);
  expect.soft(shop.heardByHands()).toHaveLength(0);
});
