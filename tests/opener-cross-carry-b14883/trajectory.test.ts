// B14883: independent trace of the clear second lay in B14873. No seeded
// poses or state assignments. Only mouse events and the live game clock.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { add, sub, dist, rot } from "../../src/hands/math";
import { mouseHands, MOUSE_LEAN, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";
import { clearances } from "../../src/hands/bench";
import { moreOf } from "../../src/hands/system";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { freePlaceNear } from "../../src/scenes/table/queries";

beforeAll(async () => { await readTheList(); });
const seat: Vec3 = [0,config.seat.eyeHeightM,config.seat.tableDiameterM/2+.3];
const hz=config.clock.tickHz, maxArm=SLEEVE.upperArmM+SLEEVE.forearmM;
const sides=["left","right"] as const;
it.each(sides)("clear opener drag, %s retake: sightline, arm and landing", side=>{
  const night=startNight({preset:"night.later",seed:1987,mode:"live",byHands:true,autoplay:false});
  const w=night.engine.world, v=gameViews["room.v1"];
  const mouse=mouseHands(config,tablePort,{aspect:16/9,fovDegrees:eyesFovDegrees(config,16/9),ahead:sub(v.aim,v.from)});
  night.setSource(mouse);
  const send=(event:MouseEvent)=>mouse.push(w.tick,event);
  const item=(kind:string)=>w.things.list.find(t=>t.kind===kind && t.where!=="away")!;
  const felt=config.seat.tableHeightM, goal:Vec3=[.155,felt,.275];
  const failures:Record<string,number>={},rows:number[][]=[];
  const check=(ok:boolean,name:string)=>{ if(!ok)failures[name]??=w.tick; };
  let x=0,y=-.2,observe=false,up=-1,release=-1,sleep=-1;
  function step(count:number){
    for(let i=0;i<count;i++){
      const last=sides.map(k=>[...w.hands[k].wrist.p] as Vec3),eye=[...w.hands.head.p] as Vec3;
      night.engine.step(1);
      if(!observe)continue;
      const h=w.hands,o=item("bottle_opener"),delta=sub(h.head.p,seat),gap=clearances(w);
      const arm=sides.map(k=>dist(h[k].wrist.p,add(shoulderOf(k,config),delta)));
      const speed=sides.map((k,j)=>hz*dist(h[k].wrist.p,last[j]));
      const headSpeed=hz*dist(eye,h.head.p),lean=dist(h.head.p,seat);
      const projection=mouse.screenOf(goal)!;
      const px=Math.hypot(640*(projection[0]-x),360*(projection[1]-y));
      const offset=moreOf(w)[side].thingInHand?.p;
      const gripError=offset?dist(o.p,add(h[side].wrist.p,rot(h[side].wrist.q,offset))):0;
      if(release<0 && !o.heldBy)release=w.tick;
      if(release>=0 && sleep<0 && o.asleep)sleep=w.tick;
      check(arm.every(n=>n<=maxArm+1e-6),"arm");
      check(speed.every(n=>n<=2.2+1e-5),"speed");
      check(headSpeed<=MOUSE_LEAN.mPerSecond+1e-5 && lean<=MOUSE_LEAN.mostM,"lean");
      check(gap.hands>0 && gap.head>0,"clearance");
      check(!h.autoplay && !h.presses.length && !w.shop.cardOpen && !w.shop.bought.length,"unwanted input");
      if(release<0)check(!!offset && h[side].holds===o.id && o.heldBy===side && gripError<1e-6,"grip");
      else check(up>=0 && !h.left.holds && !h.right.holds && !o.heldBy,"release");
      rows.push([w.tick,...arm,...speed,headSpeed,lean,gap.hands,gap.head,px,gripError,...o.p]);
    }
  }
  function move(a:number,b:number,n:number){
    const u=x,v=y;
    for(let i=1;i<=n;i++){x=u+(a-u)*i/n;y=v+(b-v)*i/n;send({type:"move",x,y});step(1);}
  }
  function point(p:Vec3,n:number){
    const xy=mouse.screenOf(p);
    assert(xy && xy.every(a=>Math.abs(a)<=1));move(...xy,n);
  }
  function button(down:boolean,n:number){send({type:down?"down":"up"});step(n);}
  function lean(down:boolean){send({type:"key",code:"KeyE",down});step(60);}
  function tab(){send({type:"key",code:"Tab",down:true});step(2);send({type:"key",code:"Tab",down:false});step(10);}
  function see(p:Vec3){
    for(let n=0;n<6;n++){
      const [a,b]=mouse.screenOf(p)!;
      if(Math.max(Math.abs(a),Math.abs(b))<.85)return;
      const dx=a>.85?.75:a<-.85?-.75:0,dy=b<-.85?-.5:b>.85?.5:0;
      move(-dx/2-.1,dy<0?.95:dy>0?0:.9,20);step(5);button(true,2);
      move(x+dx,y+dy,40);step(5);button(false,20);
    }
  }
  function take(){
    const o=item("bottle_opener");
    see(o.p);point(o.p,24);step(10);lean(true);point(o.p,10);step(5);button(true,150);
    assert.equal(w.hands[mouse.active()].holds,o.id);
  }
  function carry(p:Vec3){point(p,60);step(60);}
  for(let i=0;i<7200 && w.game.pending?.actor!=="You";i++)step(1);
  assert.equal(w.game.pending?.what,"ante");tab();
  const crate=item("beer_case"),[a,b,c]=crate.p,d=Math.hypot(a,seat[2]-c);
  const top:Vec3=[a-a*.07/d,b+tablePort.shape(w,crate.id)!.halfHeight,c+(seat[2]-c)*.07/d];
  see(top);point(top,24);step(10);button(true,120);button(false,30);
  assert(!item("beer_bottle"));
  point(top,24);step(10);lean(true);point(top,10);step(5);button(true,1);
  for(let i=1;i<240&&!w.hands.left.holds;i++)step(1);
  const beer=item("beer_bottle");assert.equal(w.hands.left.holds,beer.id);
  step(40);lean(false);carry([-.15,felt,.38]);button(false,120);take();lean(false);
  point(beer.p,40);
  for(let i=0;i<180&&beer.data.sealed;i++)step(1);
  assert.equal(beer.data.sealed,false);step(30);carry([-.025,felt,.405]);button(false,120);
  if(side==="right")tab();
  take();lean(false);
  const o=item("bottle_opener");
  assert.equal(o.heldBy,side);assert(dist(w.hands.head.p,seat)<1e-6);
  observe=true;carry(goal);up=w.tick;
  const answer=freePlaceNear(w.things,o.id,[goal[0],goal[2]]);
  button(false,120);observe=false;
  const fixed=rows.filter(r=>r[0]>=up-59 && r[0]<=up);
  const landing=rows.filter(r=>r[0]>=release);
  const drift=Math.max(...landing.map(r=>Math.hypot(r[11]-landing[0][11],r[13]-landing[0][13])));
  const aimError=Math.max(...fixed.map(r=>r[9]));
  const off=Math.hypot(o.p[0]-goal[0],o.p[2]-goal[2]);
  console.log("CROSS",JSON.stringify({side,up,release,sleep,answer,aimError,drift,off,failures,rows}));
  assert.deepEqual(failures,{});
  assert(aimError<.01 && dist(w.hands.head.p,seat)<1e-6);
  assert(answer && Math.hypot(answer[0]-goal[0],answer[1]-goal[2])<1e-6);
  assert(sleep>=release && release>up && drift<1e-6 && off<1e-6 && o.asleep);
  assert.equal(w.game.view!.seats.You.dollars,200);assert.equal(w.game.view!.potDollars,30);
  take();assert.equal(o.heldBy,side);
},90000);
