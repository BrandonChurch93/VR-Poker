// Run from the P repository root with its locked tsx. Not collected by any suite.
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { build } from "esbuild";
import { chromium } from "playwright";
import { startNight } from "../../../src/capture/worldtake";
import { readTheList } from "../../../src/sound/testing/listread";
import { config } from "../../../src/core/config";
import { tablePort } from "../../../src/hands/table-port";
import { cardHands, type CardHandStep } from "../../../src/shop/cardhands";
import { cardStateOfWorld } from "../../../src/shop/touch";
import { plateFromWorld } from "../../../src/shop/plate";
import { moneyOf, worthOf, potOf } from "../../../src/scenes/table/money";
import { getExpandedDetailView } from "../../../src/shop/menu";
import { getHouseCardLayout, uvBoxToCanvasRect } from "../../../src/shop/card";

const log = (tag:string, row:unknown) => console.log(tag, JSON.stringify(row));
console.log((await readTheList()).said);
// Only the card texture is rendered, in a single Chromium page. Fonts are packed from P.
const bundle = await build({stdin:{contents:`
  import { renderHouseCardCanvas } from "./src/shop/draw3d";
  import { loadShopFaces, shopFacesFailed } from "./src/shop/type";
  import { config } from "./src/core/config";
  window.paint = async ({state,dollars,plate,ownedCounts}) => {
    await loadShopFaces();
    if (shopFacesFailed()) throw Error("font load");
    const c = document.createElement("canvas");
    c.width=1024; c.height=674;
    renderHouseCardCanvas(c,state,dollars,config,{plate,ownedCounts});
    return c.toDataURL();
  };`,resolveDir:process.cwd()},loader:{".ttf":"dataurl"},bundle:true,write:false,format:"iife",platform:"browser"});
const n = startNight({preset:"night.later",mode:"live",seed:15235,byHands:true,autoplay:false});
const w=n.engine.world, shop=n.set.shop;
const steps:CardHandStep[]=[];
const hands=cardHands(steps,tablePort,config,w.tick);
n.setSource(hands);
const snapshot=()=>structuredClone({
  pending:w.game.pending,step:w.game.stepNumber,hand:w.game.view!.handNumber,over:w.game.over,
  wallet:w.game.view!.seats.You.dollars,card:w.shop.card.dollars,
  physical:worthOf(moneyOf(w.things,"You"))*config.game.stackValue,
  pot:w.game.view!.potDollars,physicalPot:worthOf(potOf(w.things))*config.game.stackValue,
  queue:shop.engine().buying.queue.length,bought:w.shop.bought.map(b=>b.uid),spends:w.shop.spends.length
});
let before:ReturnType<typeof snapshot>|undefined, tapTick=-1, shortFace:any;
const taps:string[]=[],charges:number[]=[],replies:any[]=[],things:any[]=[];
const face=()=>{
  const state=cardStateOfWorld(w);
  const ownedCounts:Record<string,number>={};
  for(const b of w.shop.bought) ownedCounts[b.item]=(ownedCounts[b.item]??0)+1;
  return {state,dollars:w.shop.card.dollars,plate:plateFromWorld(w.shop,"camera"),ownedCounts};
};
function advance(){
  const tick=w.tick;
  n.engine.step(1);
  assert.deepEqual(n.engine.lastInputs!.presses,[]);
  const read=shop.cardTouch();
  for(const p of read.presses.filter(p=>!p.startsWith("shop.hover:"))){
    taps.push(p);
    log("contact",{tick,p});
    if(before && p==="shop.buy"){
      assert.equal(tapTick,-1);
      tapTick=tick;
      const finger=read.fingers.find(f=>f.side==="right" && f.touching && f.hit.press===p);
      log("finger",finger);
      assert.ok(finger);
      assert.equal(cardStateOfWorld(w).selectedItemId,"camera");
    }
  }
  for(const e of w.game.happenings){
    if(e.kind==="money_spent"){log("charge",e);charges.push(e.dollars);}
    if(e.kind==="thing_done" && e.name==="buy.short"){log("game",e);things.push(structuredClone(e));}
  }
  for(const s of w.talk.started) if(s.lineId==="G1.02" || s.momentId==="G1.m02"){
    log("voice",s);replies.push(structuredClone(s));
  }
  if(before){
    assert.deepEqual(snapshot(),before);
    if(!shortFace && plateFromWorld(w.shop,"camera").word==="NO MONEY"){
      shortFace=face();log("visible reason state",{tick,...shortFace});
    }
  }
}
function until(done:()=>boolean,limit:number){
  const end=w.tick+limit;
  while(!done() && !w.game.over && w.tick<end)advance();
  assert.ok(done(),String(done));
}
function tap(press:string){
  const count=taps.length;
  // These identifiers locate UV targets in cardHands, never an Inputs.press.
  steps.push({do:"wait",seconds:0.6},{do:"tap",hand:"right",press});
  until(hands.idle,500);
  assert.deepEqual(hands.skipped,[]);
  assert.deepEqual(taps.slice(count),[press]);
}
try{
  until(()=>w.game.pending?.actor==="You" && w.game.pending.what==="ante",5400);
  log("setup",snapshot());
  tap("shop.card.pick");tap("shop.category:Fun and games");tap("shop.tile:boombox");
  for(let i=1;i<=4;i++){
    if(i===4){tap("shop.back");tap("shop.tile:darts");}
    tap("shop.buy");
    until(()=>w.shop.bought.length===i,5400);
    log("delivery",w.shop.bought[i-1]);
  }
  tap("shop.back");tap("shop.tile:camera");
  assert.deepEqual(charges,[50,50,50,20]);
  before=snapshot();log("before",before);
  assert.deepEqual([before.wallet,before.card,before.physical,before.queue],[30,30,30,0]);
  assert.equal(before.pending?.actor,"You");assert.equal(before.pending?.what,"ante");
  const visible=face();log("visible",visible);
  assert.ok(visible.state.open && visible.state.selectedItemId==="camera");
  const detail=getExpandedDetailView(visible.state,visible.dollars)!;
  assert.ok(detail.price===40 && detail.buyStruckThrough && !detail.canBuy);
  assert.equal(visible.plate.word,"BUY");
  const box=uvBoxToCanvasRect(getHouseCardLayout(visible.state).buy!.uv,1024,674);
  const browser=await chromium.launch({headless:true});
  try{
    const page=await browser.newPage();
    await page.addScriptTag({content:bundle.outputFiles[0].text});
    async function paint(data:typeof visible,name:string){
      const png=await page.evaluate(async d=>await (window as any).paint(d),data);
      writeFileSync(new URL(name+".png",import.meta.url),Buffer.from(png.split(",")[1],"base64"));
      return png;
    }
    const png=await paint(visible,"before");
    const stripe=await page.evaluate(async ({png,box})=>{
      const img=new Image();img.src=png;await img.decode();
      const c=document.createElement("canvas");c.width=img.width;c.height=img.height;
      const ctx=c.getContext("2d")!;ctx.drawImage(img,0,0);
      return Array.from({length:21},(_,i)=>{
        const x=box.x+box.w*(.10+.80*i/20),y=box.y+box.h*(.54-.08*(x-box.x-.08*box.w)/(.84*box.w));
        return Array.from(ctx.getImageData(x,y,1,1).data).join(",");
      });
    },{png,box});
    log("stripe",{box,samples:stripe.length,colors:[...new Set(stripe)]});
    assert.ok(stripe.every(c=>c==="132,23,21,255"));
    assert.equal(replies.length+things.length,0);
    tap("shop.buy");
    until(()=>replies.length>0,5400);
    const last=replies[0].endTick;
    until(()=>w.tick>last+90,5400);
    if(shortFace)await paint(shortFace,"denied");
    log("after",{through:w.tick-1,...snapshot()});
    const events=shop.dispatchedEvents().filter(e=>e.event==="buy.short");
    log("request",events);
    assert.equal(events.length,1);
    const e=events[0];
    assert.deepEqual([e.raisedTick,e.dispatchedTick,e.givenTick],[tapTick,tapTick,tapTick+1]);
    assert.deepEqual(things.map(t=>t.happenedTick),[tapTick]);
    assert.deepEqual(replies.map(s=>[s.speaker,s.lineId,s.momentId,s.setOffTick]),[["Sal","G1.02","G1.m02",tapTick]]);
    assert.ok(replies[0].startTick>=e.givenTick!);
    assert.equal(charges.length,4);
    console.log("PASS");
  } finally{await browser.close();}
}finally{
  log("stop",{tick:w.tick,card:w.shop.card,skipped:hands.skipped,events:shop.dispatchedEvents().filter(e=>e.event==="buy.short")});
}
