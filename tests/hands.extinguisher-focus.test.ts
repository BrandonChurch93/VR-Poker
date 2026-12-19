// Headless event targets; execute the seated event handlers from main.ts, not an imitation.
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {transformSync} from "esbuild";
import {beforeAll, expect, it} from "vitest";
import {startNight} from "../src/capture/worldtake";
import {eyesFovDegrees, gameViews} from "../src/capture/views";
import {config} from "../src/core/config";
import type {Vec3,World} from "../src/core/world";
import {dist, sub} from "../src/hands/math";
import {fingerChain, shownCurls} from "../src/hands/skeleton";
import {mouseHands, mouseKeys, mouseTakesKey, type MouseDo, type MouseEvent} from "../src/hands/sources/mouse";
import {moreOf} from "../src/hands/system";
import {tablePort} from "../src/hands/table-port";
import {readTheList} from "../src/sound/testing/listread";
import {extinguisherSkin} from "./helpers/extinguisher-skin";
import {handOf} from "../src/scenes/table/cards";
import {FAN_ID} from "../src/scenes/table/queries";
import {usePieces} from "../src/shop/uses";
import {roomBlastShare} from "../src/scenes/room/effects";

function bind(world:World,send:(e:MouseEvent)=>void){
 const main=readFileSync(new URL("../src/main.ts",import.meta.url),"utf8");
 const start=main.indexOf("const focused = () =>"),end=main.indexOf('canvas.style.touchAction = "none";',start);
 expect(start).toBeGreaterThan(0);expect(end).toBeGreaterThan(start);
 const js=transformSync(main.slice(start,end)+"}",{loader:"ts",target:"es2022"}).code;
 const window=new EventTarget(),document=Object.assign(new EventTarget(),{hidden:false,activeElement:null});
 const canvas=Object.assign(new EventTarget(),{focus(){},getBoundingClientRect:()=>({left:0,top:0,width:1280,height:720})});
 const rows:MouseEvent[]=[];
 const api={seated:()=>true,headset:{state:()=>({on:false})},mouse(e:MouseEvent){if(e.type!=="move")rows.push({...e});send(e);return true}};
 runInNewContext(js,{window,document,canvas,api,world,mouseKeys,mouseTakesKey,livePage:true});
 const fire=(obj:EventTarget,type:string,data={})=>obj.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),data));
 const key=(what:MouseDo,down:boolean,repeat=false)=>fire(window,down?"keydown":"keyup",{code:mouseKeys.keys.find(k=>k.do===what)!.codes[0],repeat,shiftKey:false});
 const visible=(v:boolean)=>{document.hidden=!v;fire(document,"visibilitychange")};
 const blur=()=>fire(window,"blur"),focus=()=>fire(window,"focus");
 let button=0;
 const pointer=(type:string,x:number,y:number)=>{
   if(type==="down")button=1;
   if(type==="up")button=0;
   fire(canvas,"pointer"+type,{button:0,buttons:button,pointerId:1,clientX:(x+1)*640,clientY:(1-y)*360,isPrimary:true,shiftKey:false});
 };
 return {rows,key,blur,focus,visible,pointer};
}
beforeAll(async()=>{await readTheList()});
for(const loss of ["both","hidden","blur"] as const)
for(const side of ["right","left"] as const)it("mouse focus "+side+" "+loss,()=>{
 const fan=side==="right"?"left":"right";
 const night=startNight({preset:"hand.before-draw",seed:1987,byHands:true,autoplay:false});
 const w=night.engine.world, view=gameViews["room.v1"];
 const mouse=mouseHands(config,tablePort,{aspect:16/9,fovDegrees:eyesFovDegrees(config,16/9),ahead:sub(view.aim,view.from)});
 const {key,blur,focus,visible,pointer,rows}=bind(w,e=>mouse.push(w.tick,e));
 let buy=false,pinch=0,guard=false,stop=0,since=0,expected=1;
 let requireOpen=false, restingIndex:Vec3=[0,0,0];
 const moves:string[]=[];
 const index=()=>fingerChain(side,1,shownCurls(hand().pinch,hand().curl)[1])[3]!;
 const cards=()=>handOf(w.things,"You"),ids=()=>cards().map(c=>c.id);
 const original=ids(),measure=extinguisherSkin(false);
 const hand=()=>w.hands[side],item=()=>w.things.list.find(t=>t.kind==="extinguisher"&&t.id.startsWith("bought"));
 const uses=()=>night.set.shop.dispatchedEvents().map(x=>x.event).filter(e=>e.startsWith("use.extinguisher"));
 const event="use.extinguisher.blast.vince";
 const note=(stage:string)=>console.log("FOCUS "+JSON.stringify({stage,side,tick:w.tick,pend:w.game.pending?.actor+":"+w.game.pending?.what,screen:w.ui.screen,pinch,holds:[w.hands.left.holds,w.hands.right.holds],cards:cards().map(c=>[c.id,c.heldBy,c.data.spot]),tank:item()?.where,blast:w.shop.blast,uses:uses(),rows:rows.splice(0)}));
 night.setSource({name:mouse.name,at(t,world){
   const a=mouse.at(t,world);
   if(buy){a.presses.push("shop.buy:extinguisher");buy=false}
   pinch=a.hands[side]!.pinch;return a;
 }});
 const step=(n=1)=>{
   for(let j=0;j<n;j++){
    night.engine.step(1);
    for(const e of w.game.happenings)if(e.kind==="move"&&e.seat==="You")moves.push(e.move);
    if(requireOpen){
      expect(pinch).toBe(0);
      expect(hand().holds).toBe(item()!.id);
      expect(dist(index(),restingIndex)).toBeLessThan(1e-5);
    }
    if(guard){
      expect(w.hands[fan].holds).toBe(FAN_ID);
      expect(ids()).toEqual(original);
      expect(cards().every(c=>c.heldBy===fan&&c.data.spot==="fan")).toBe(true);
    }
    if(stop){
      const fade=Math.max(0,1-(w.tick-stop)/180),shown=usePieces(w,w.tick,()=>{});
      expect(w.shop.blast).toEqual(fade>0?{since,until:stop}:null);
      expect(shown.blast).toBe(false);expect(shown.cloud).toBeCloseTo((stop-since)/72*fade*fade,8);
      expect(roomBlastShare(w,w.tick)).toBeCloseTo(fade,8);
      expect(uses()).toEqual(Array(expected).fill(event));
    }
   }
 };
 const wait=(ok:()=>boolean,stage:string,n=2000)=>{for(let j=0;j<n&&!ok();j++)step();note(stage);expect(ok(),stage).toBe(true)};
 let x=0,y=-.2;
 const point=(p:Vec3,n:number)=>{
    const s=mouse.screenOf(p)!,a=x,b=y;
    for(let i=1;i<=n;i++){x=a+(s[0]-a)*i/n;y=b+(s[1]-b)*i/n;pointer("move",x,y);step()}
 };
 const down=()=>pointer("down",x,y),up=()=>pointer("up",x,y);
 const tab=()=>{key("switch",true);step(2);key("switch",false);step(10)};
 const tip=(on:boolean,n:number)=>{key("tip",on);step(n)};
 const aim=(man:"Sal"|"Vince")=>{point(w.men[man].headDrawn!.p,30);step(40);point(w.men[man].headDrawn!.p,4);step(20)};
 const probe=(stage:string)=>{
   expect(hand().holds).toBe(item()!.id);
   const curls=shownCurls(hand().pinch,hand().curl),p=measure(side,curls,moreOf(w)[side].thingInHand!);
   console.log("CONTACT "+JSON.stringify({stage,side,tick:w.tick,pinch,depth:p.deepest,lever:p.pads[1].lever}));
   expect(p.deepest).toBeLessThanOrEqual(.0001);
   return {gap:p.pads[1].lever,index:fingerChain(side,1,curls[1])[3]!};
 };
 try{
 wait(()=>w.game.pending?.actor==="You"&&w.game.pending.what==="turn","first turn");
 expect(original).toHaveLength(5);step(30);
 if(fan==="left")tab();
 point(cards()[2].p,24);step(10);down();wait(()=>w.hands[fan].holds===FAN_ID,"take cards",160);step(65);tab();up();step(24);
 guard=true;buy=true;wait(()=>!!item()?.asleep,"served");step(120);
 point(item()!.p,24);step(10);key("lean",true);step(60);
 point(item()!.p,18);step(10);point(item()!.p,6);step(10);
 down();wait(()=>hand().holds===item()!.id,"take tank",120);key("lean",false);step(90);
 aim("Sal");tip(true,12);note("pin");expect(w.shop.blast).toBeNull();expect(uses()).toHaveLength(0);
 tip(false,20);aim("Vince");const open=probe("ready");restingIndex=open.index;expect(open.gap).toBeGreaterThan(.004);
 tip(true,12);note("spray");expect(probe("pressed").gap).toBeLessThan(.001);
 expect(uses()).toEqual([event]);expect(w.shop.blast?.until).toBeNull();expect(usePieces(w,w.tick,()=>{}).blast).toBe(true);
 since=w.shop.blast!.since;stop=w.tick+1;requireOpen=true;
 if(loss!=="hidden")blur();
 if(loss!=="blur")visible(false);
 expect(rows).toEqual([{type:"key",code:"KeyT",down:false},{type:"cancel"},...(loss==="both"?[{type:"cancel"}]:[])]);
 if(loss==="both"){step();note("blur and hidden");step(12);}
 if(loss!=="blur")visible(true);
 focus();up();key("tip",true,true);
 // With a suspended frame loop the first resumed tick can receive cancel, repeat
 // and either a physical key-up or a fresh mouse-down together.
 if(loss==="hidden")down();
 if(loss==="blur")key("tip",false);
 step();note("resumed "+loss);expect(probe("latched").gap).toBeGreaterThan(.004);
 step(29);note("return");
 if(loss!=="hidden")down();
 step(45);if(loss!=="blur")key("tip",true,true);step(24);note("pointer retake");
 if(loss!=="blur")key("tip",false);step(20);note("after physical lift");
 expect(dist(probe("lift").index,open.index)).toBeLessThan(1e-5);
 aim("Vince");expect(w.shop.blast).toBeNull();stop=0;requireOpen=false;
 tip(true,12);note("fresh press");expect(probe("fresh").gap).toBeLessThan(.001);
 expect(w.shop.blast?.until).toBeNull();expect(uses()).toEqual([event,event]);
 since=w.shop.blast!.since;stop=w.tick+1;expected=2;
 requireOpen=true;tip(false,18);note("fresh release");expect(dist(probe("released").index,open.index)).toBeLessThan(1e-5);requireOpen=false;
 up();step(185);note("set down");expect(hand().holds).toBeNull();expect(item()?.where).toBe("table");
 expect(moves).toEqual([]);
 key("knock",true);step(2);key("knock",false);wait(()=>w.game.pending?.actor==="You"&&w.game.pending.what==="draw","draw");
 expect(moves).toEqual(["check"]);expect(ids()).toEqual(original);
 }finally{note("end")}
},90000);
