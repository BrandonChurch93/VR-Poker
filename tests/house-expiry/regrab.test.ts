// B14824: new pickup after return HOME, not resumption of a latched grip.
// Same real approach and HOME setup as rank-arm; then change hands.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { HAND_SIDES, type Vec3 } from "../../src/core/world";
import { add, dist, qAngle, sub } from "../../src/hands/math";
import { headLean, shoulderFor, shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { mouseHands, mouseKeys, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { homeOf } from "../../src/scenes/table/queries";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });
for(const first of HAND_SIDES) it(first+" returns ranking card; fresh other-hand pickup at HOME",({task})=>{
  const n=startNight({preset:"night.later",seed:1987,mode:"live",byHands:true,autoplay:false});
  const {engine}=n, w=engine.world, aspect=16/9, {aim,from}=gameViews["room.v1"];
  const m=mouseHands(config,tablePort,{aspect,ahead:sub(aim,from),fovDegrees:eyesFovDegrees(config,aspect)});
  n.setSource(m);
  const rank=w.things.list.find(o=>o.kind==="ranking_card")!;
  const start:Vec3=[...rank.p], seat:Vec3=[...w.hands.head.p];
  const home=structuredClone(homeOf(w.things,rank)!);
  const next=first==="left"?"right":"left";
  const legs=([first,next] as const).map(side=>({side,down:-1,grip:-1,full:0,maxMm:0,firstMotion:-1,
    origin:[...start] as Vec3,peakArm:0,peakDrawn:0,rows:[] as unknown[]}));
  const t={first,next,start,home,legs,buttons:[] as unknown[],aims:[] as unknown[],faults:{} as Record<string,number>,
    up:-1,release:-1,sleep:-1,awayMm:0,homeMm:-1,peakSpeed:0,peakArm:0,peakDrawn:0};
  Object.assign(task.meta,{trace:t});
  let x=0,y=-.2,leg=legs[0]!;
  const fault=(why:string)=>{t.faults[why]??=w.tick;};
  const push=(e:MouseEvent)=>{
    if(e.type!=="move") t.buttons.push([w.tick,e]);
    m.push(w.tick,e);
  };
  function step(count:number) {
    for(let i=0;i<count;i++){
      const prev=HAND_SIDES.map(s=>w.hands[s].wrist.p.slice() as Vec3);
      engine.step();
      const head=w.hands.head.p, lean=headLean(w);
      const hands=HAND_SIDES.map((s,j)=>{
        const h=w.hands[s], wrist=h.wrist;
        const arm=dist(wrist.p,add(shoulderOf(s),sub(head,seat)));
        const drawn=dist(wrist.p,shoulderFor(s,lean?{...wrist,lean,withHead:true}:wrist));
        const speed=dist(wrist.p,prev[j]!)*config.clock.tickHz;
        t.peakSpeed=Math.max(t.peakSpeed,speed);
        t.peakArm=Math.max(t.peakArm,arm); t.peakDrawn=Math.max(t.peakDrawn,drawn);
        leg.peakArm=Math.max(leg.peakArm,arm); leg.peakDrawn=Math.max(leg.peakDrawn,drawn);
        if(Math.max(arm,drawn)>SLEEVE.upperArmM+SLEEVE.forearmM+1e-6) fault(s+" reach");
        if(speed>2.2+1e-5) fault(s+" speed");
        if(!h.tracked || h.holds!==null && (s!==leg.side || h.holds!==rank.id)) fault(s+" ownership");
        const input=engine.lastInputs!.hands[s];
        return {s,arm,drawn,speed,wrist:[...wrist.p],raw:[...input.wrist.p],pending:input.pendingPickup,held:h.holds};
      });
      if(w.shop.cardOpen || w.shop.orders.length || w.shop.bought.length || n.set.shop.cardTouch().presses.length)
        fault("shop");
      const h=w.hands[leg.side], mm=1000*Math.hypot(rank.p[0]-leg.origin[0],rank.p[2]-leg.origin[2]);
      if(h.holds===rank.id){
        if(leg.grip<0) leg.grip=w.tick;
        if(leg.down<0 || rank.heldBy!==leg.side || m.active()!==leg.side) fault("grip");
        if(h.gripBlend===1) leg.full++;
      } else if(leg.grip<0) {
        leg.maxMm=Math.max(leg.maxMm,mm);
        if(mm>0 && leg.firstMotion<0) leg.firstMotion=w.tick;
        if(mm>1) fault(leg.side+" pre-grip");
      } else if(leg!==legs[0] || t.up<0) fault("lost grip");
      else {
        if(t.release<0) t.release=w.tick;
        if(t.sleep<0 && !rank.heldBy && rank.asleep && rank.where==="table") t.sleep=w.tick;
      }
      if((leg.down>=0 && (leg.grip<0 || leg.grip===w.tick)) || Object.values(t.faults).includes(w.tick))
        leg.rows.push({tick:w.tick,head:[...head],hands,position:[...rank.p],asleep:rank.asleep,mm});
    }
  }
  const point=(p:Vec3,count:number)=>{
    const a=x,b=y,q=m.screenOf(p)!;
    expect(Math.max(...q.map(Math.abs))).toBeLessThanOrEqual(1);
    t.aims.push([w.tick,[...p],q]);
    for(let i=1;i<=count;i++) {
      x=a+(q[0]-a)*i/count; y=b+(q[1]-b)*i/count; push({type:"move",x,y}); step(1);
    }
  };
  const key=(code:string)=>{for(const down of [true,false]) {push({type:"key",code,down});step(1);}};
  function take(){
    expect(m.active()).toBe(leg.side);
    leg.down=w.tick;push({type:"down"});step(60);
    expect(leg.grip).toBeGreaterThan(leg.down);
    expect(w.hands[leg.side].holds).toBe(rank.id);
    expect(leg.full).toBeGreaterThan(0);
  }
  while(w.tick<4800 && w.game.pending?.actor!=="You") step(1);
  expect(w.game.pending?.what).toBe("ante");
  point(start,20);step(20);if(first==="left") key("Tab");else step(2);step(6);
  take();key("KeyF");step(90);
  push({type:"wheel",dy:mouseKeys.numbers.wheelUnitsPerNotch,shift:true});step(60);
  point([start[0]+.08,start[1],start[2]+.05],40);step(20);
  const offset=()=>1000*Math.hypot(rank.p[0]-home.at[0],rank.p[2]-home.at[1]);
  t.awayMm=offset(); t.up=w.tick;push({type:"up"});step(180);
  t.homeMm=offset();
  expect(t.awayMm).toBeGreaterThan(1);
  expect(t.release).toBeGreaterThan(t.up);
  expect(t.sleep).toBeGreaterThanOrEqual(t.release);
  expect(t.homeMm).toBeLessThanOrEqual(config.hands.checks.returnToleranceMm);
  expect(qAngle(rank.q,home.q)).toBeLessThanOrEqual(.001);
  expect([w.hands.left.holds,w.hands.right.holds,rank.heldBy,rank.asleep]).toEqual([null,null,null,true]);
  leg=legs[1]!;leg.origin=[...rank.p];
  point(leg.origin,20);step(20);key("Tab");take();
  expect(w.game.pending).toEqual({actor:"You",what:"ante"});
  expect(t.faults).toEqual({});
},120000);
