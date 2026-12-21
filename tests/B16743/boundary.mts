// Live desktop input only. No draw/render, preset skip, direct move or world mutation.
import assert from "node:assert/strict";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config } from "../../src/core/config";
import type { Thing, Vec3 } from "../../src/core/world";
import { sub } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { mouseHands, mouseTakesKey } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { cardIdOf, cardsOf, handOf } from "../../src/scenes/table/cards";
import { rowPlace } from "../../src/scenes/table/layout";
import { FAN_ID } from "../../src/scenes/table/queries";
import { readTheList } from "../../src/sound/testing/listread";

console.log((await readTheList()).said);
function observe(marked:number[]) {
  const n=startNight({mode:"live",preset:"night.first",seed:2,byHands:true,autoplay:false});
  const w=n.engine.world, game=()=>w.game.view!, keys=pokerKeys(), queue:string[]=[];
  const {aim,from}=gameViews["room.v1"], aspect=16/9;
  const mouse=mouseHands(config,tablePort,{ahead:sub(aim,from),aspect,fovDegrees:eyesFovDegrees(config,aspect)});
  n.setSource({name:"mouse",at(tick,world){
    const input=mouse.at(tick,world);
    return queue.length ? {...input,presses:[...input.presses,...queue.splice(0)]} : input;
  }});
  const mine=()=>handOf(w.things,"You"), ids=()=>mine().map(t=>t.id);
  const poker=()=>game().seats.You.cards.map(cardIdOf);
  const at=(s:string)=>w.game.pending?.actor==="You" && w.game.pending.what===s;
  const log=(what:string,data:unknown)=>console.log(what, JSON.stringify({marked,t:w.tick,data}));
  const describe=(t:Thing)=>({id:t.id,spot:t.data.spot,slot:t.data.slot,where:t.where,owner:t.owner,held:t.heldBy,
    path:t.data.path,progress:[t.data.homeK,t.data.homeN],p:t.p});
  const onWay=(t:Thing)=>t.where==="air" && t.data.path && typeof t.data.homeN==="number";
  const back=(t:Thing)=>{
    const [x,z]=rowPlace("You",Number(t.data.slot));
    return t.data.spot==="row" && t.where==="table" && t.asleep && !t.heldBy && !t.data.faceUp &&
      t.owner==="You" && !t.data.path && Math.hypot(x-t.p[0],z-t.p[2])<.001;
  };
  const thrown=new Set<string>(), hits=new Set<string>(), swaps:number[]=[], dealt:string[]=[];
  const decisions:unknown[]=[], events:unknown[]=[], home=new Map<string,number>();
  let watch=false, released=-1, before:string[]=[], decision=-1, seen=0;
  const step=(count=1)=>{
    for(let i=0;i<count;i++){
      assert(w.tick<15000 && !w.game.over && !w.game.view?.nightOver,"bounded first draw");
      n.engine.step();
      if(!watch)continue;
      for(;seen<w.sound.events.length;seen++)log("SOUND",w.sound.events[seen]);
      for(const r of w.talk.started)log("TALK",{line:r.lineId,start:r.startTick,end:r.endTick});
      const deck=cardsOf(w.things);
      assert.equal(deck.length,52); assert.equal(new Set(deck.map(t=>t.id)).size,52);
      assert.equal(new Set(deck.map(t=>t.data.rank+":"+t.data.suit)).size,52);
      assert(!w.hands.autoplay && game().handNumber===1);
      for(const r of w.things.cardThrows??[]){
        if(released<0)released=r.tick;
        thrown.add(r.id);
      }
      for(const e of w.things.happened){
        if(e.what==="hit" && before.includes(e.id)){hits.add(e.on);log("HIT",e)}
        if(e.what==="dealt" && e.seat==="You")dealt.push(e.id);
      }
      for(const m of w.hands.moves)if(m.do!=="thing"){decisions.push(m); log("READER",m)}
      for(const e of w.game.happenings){
        if(e.kind==="cards_swapped" && e.seat==="You"){swaps.push(e.count);log("SWAP",e)}
        if(e.kind==="move_refused" || e.kind==="hand_ended" || (e.kind==="move" && e.seat==="You"))events.push(e);
      }
      if(released>=0)for(const t of mine())if(back(t)&&!home.has(t.id))home.set(t.id,w.tick);
    }
  };
  const wait=(ok:()=>boolean,limit:number,label:string)=>{
    const stop=w.tick+limit;
    while(!ok() && w.tick<stop)step();
    if(!ok())log("BOUND",{label,pending:w.game.pending,stage:game().stage,holds:[w.hands.left.holds,w.hands.right.holds],cards:mine().map(describe)});
    assert(ok(),label);
  };
  const key=(code:string,shift=false)=>{
    assert(mouseTakesKey(w,code,false),code);
    for(const down of [true,false])mouse.push(w.tick,{type:"key",code,shift,down});
  };
  const press=(letter:string)=>{
    const code=/[0-9]/.test(letter)?"Digit"+letter:"Key"+letter.toUpperCase();
    assert(!mouseTakesKey(w,code,false));
    const stamp=keys.press(w,letter);
    if(stamp)queue.push(stamp);
    log("KEY",{letter,stamp,marks:keys.marks(w),returning:mine().filter(onWay).map(t=>t.id)});
  };
  let x=0,y=-.2;
  const move=(a:number,b:number)=>{
    const x0=x,y0=y;
    for(let i=1;i<=28;i++){
      x=x0+(a-x0)*i/28;y=y0+(b-y0)*i/28;
      mouse.push(w.tick,{type:"move",x,y});step();
    }
    step(18);
  };
  const point=(p:Vec3)=>{
    const xy=mouse.screenOf(p);log("AIM",{p,xy});
    assert(xy && xy.every(v=>Math.abs(v)<=1));move(xy[0],xy[1]);
  };
  wait(()=>at("ante"),5000,"ante");press("a");step();
  wait(()=>at("turn"),3000,"your turn");step(90);assert.equal(game().toCallStacks,0);
  key("Space");step();
  wait(()=>at("draw"),3500,"draw");step(120);
  assert.equal(game().handNumber,1);
  const money=()=>[game().seats.You.dollars,game().potDollars,game().totalDollars];
  const baseline=money();
  move(-.1,.95);mouse.push(w.tick,{type:"down"});step(2);move(-.1,.74);
  mouse.push(w.tick,{type:"up"});step(15);
  before=ids();assert.equal(before.length,5);assert.deepEqual(before,poker());
  point(tablePort.shape(w,FAN_ID)!.p);mouse.push(w.tick,{type:"down"});step(90);
  assert.equal(w.hands[mouse.active()].holds,FAN_ID);
  point(w.men.Vince.headDrawn!.p);
  assert(mine().every(t=>t.heldBy===mouse.active()));
  log("GRIP",{before,pending:w.game.pending,money:baseline,side:mouse.active()});
  seen=w.sound.events.length;watch=true;key("KeyT",true);mouse.push(w.tick,{type:"up"});
  wait(()=>mine().every(onWay),210,"whole fan on return");
  log("RETURN",{released,thrown:[...thrown],hits:[...hits],cards:mine().map(describe)});
  assert.deepEqual([...thrown].sort(),[...before].sort());
  assert(hits.has("Vince"));
  for(const digit of marked){press(String(digit));step(2)}
  assert(at("draw") && mine().every(onWay));
  assert.deepEqual(ids(),before);assert.deepEqual(poker(),before);
  decision=w.tick;press("d");step();
  log("AFTER_D",{decision,physical:mine().map(describe),poker:poker()});
  step(180);
  const departed=marked.map(d=>before[d-1]);
  const old=before.map(id=>cardsOf(w.things).find(c=>c.id===id)!);
  const fresh=ids().filter(id=>!before.includes(id));
  log("REACTIONS",n.set.shop.dispatchedEvents().filter(e=>e.event.startsWith("hands.cards.")));
  log("END",{released,decision,home:[...home],money:money(),before,departed,fresh,swaps,decisions,events,dealt,
    cards:mine().map(describe),old:old.map(describe),pending:w.game.pending,throws:w.things.cardThrows});
  assert.deepEqual(swaps,[marked.length]);assert.deepEqual(events,[]);assert.deepEqual(money(),baseline);
  assert.deepEqual(decisions,marked.length?[{do:"cards_past_line",cards:marked.map(d=>d-1)}]:[{do:"knock"}]);
  assert.deepEqual(ids(),poker());assert.equal(ids().length,5);assert(mine().every(back));
  assert.deepEqual(dealt.sort(),fresh.sort());assert.equal(fresh.length,marked.length);
  assert(!w.things.cardThrows?.length);
  for(const [i,t] of old.entries()){
    assert(!t.data.path && t.data.homeN===undefined && t.data.passK===undefined && !t.heldBy);
    if(departed.includes(t.id)){
      assert.equal(t.data.spot,"discards");assert.equal(t.owner,null);assert(!home.has(t.id));
    }else{
      assert.equal(ids()[i],t.id);assert.equal(t.data.slot,i);assert(back(t));
      assert(home.has(t.id) && home.get(t.id)!-released<=config.shop.returnSeconds*config.clock.tickHz);
    }
  }
}
let failed=0;
for(const marks of [[2,4],[]]){
  try{observe(marks);console.log("PASS",marks)}
  catch(e){failed++;console.error("FAIL",marks,e)}
}
process.exitCode=failed?1:0;
