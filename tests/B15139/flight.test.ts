import assert from "node:assert/strict";
import { it } from "vitest";
import { desktopEyesInput, desktopSubmissions, eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { beyondSeats } from "../../src/scenes/table/hidden-cash";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";

it("measure an actual opening ten released by the mouse without placing anything",async()=>{
  await readTheList();
  const n=startNight({preset:"night.later",seed:15138,mode:"live",byHands:true,autoplay:false});
  const w=n.engine.world, submitted=desktopSubmissions(), aspect=6/5;
  const {aim,from}=gameViews["room.v1"];
  const mouse=mouseHands(config,tablePort,{aspect,fovDegrees:eyesFovDegrees(config,aspect),
    ahead:[aim[0]-from[0],aim[1]-from[1],aim[2]-from[2]]});
  n.setSource({name:"mouse",at(tick,world){
    const input=desktopEyesInput(mouse.at(tick,world),tick,600,500,true);
    assert.equal(input.desktopView,undefined);
    return {...input,desktopView:submitted.at(input,tick)};
  }});
  function advance(count=1){
    for(let i=0;i<count;i++){
      n.engine.step(1);
      const input=n.engine.lastInputs!;
      if(w.tick>1) assert(input.desktopView?.previous);
      submitted.submitted({head:w.hands.head,fovXDegrees:input.desktopFovXDegrees!,fovYDegrees:input.desktopFovYDegrees!});
    }
  }
  const send=(event:MouseEvent)=>mouse.push(w.tick,event);
  function move([x,y]:[number,number]){
    console.log("move",w.tick,x,y);
    assert(Math.max(Math.abs(x),Math.abs(y))<1);
    send({type:"move",x,y});
  }
  while(w.tick<3900&&w.game.pending?.actor!=="You") advance();
  advance(108);
  assert.equal(w.game.pending?.what,"ante");
  const ledger=()=>[w.game.stepNumber,w.game.view!.seats.You.stacks,worthOf(moneyOf(w.things,"You")),w.game.view!.potStacks,worthOf(potOf(w.things))];
  const before=ledger();
  move([.61,.91]); send({type:"down"}); advance(2);
  move([.61,-.23]); send({type:"up"}); advance(32);
  send({type:"key",code:"KeyQ",down:true}); send({type:"key",code:"KeyQ",down:false}); advance();
  const t=moneyOf(w.things,"You").filter(t=>t.kind==="stack"&&t.asleep&&t.where==="table")
    .sort((a,b)=>b.p[1]-a.p[1]||b.p[2]-a.p[2])[0]!;
  console.log("opening",w.tick,t.id,t.p,before);
  move(mouse.screenOf(t.p)!); advance(31); send({type:"down"}); advance(94);
  assert.equal(w.hands.left.holds,t.id);
  send({type:"wheel",dy:-170}); advance(18);
  move(mouse.screenOf([-.111,.74,.268])!); advance(48);
  function observe(){
    console.log(JSON.stringify([w.tick,t.where,t.p,t.v,w.hands.more?.left.v,t.asleep,beyondSeats(t.p)]));
    assert.equal(t.owner,"You");
    assert.equal(w.things.list.filter(o=>o.id===t.id).length,1);
    assert.deepEqual(ledger(),before);
    assert(!w.hands.moves.length);
  }
  observe();
  send({type:"wheel",dy:-218});
  move(mouse.screenOf([-.106,.74,.558])!);
  for(let i=0;i<4;i++){advance();observe();}
  send({type:"up"});
  let air=0, floor=0, rear=0;
  for(let i=0;i<255;i++){
    advance();
    if(i<48||i===254)observe();
    if(t.where==="air") air++;
    if(t.where==="floor"){floor++;if(beyondSeats(t.p))rear++;}
  }
  console.log({air,floor,rear});
  assert(air>0 && floor>0);
});
