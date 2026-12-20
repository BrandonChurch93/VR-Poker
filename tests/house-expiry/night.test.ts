// B14824: page-camera pickups, not the default projection of mouse-readhand.
// Observe the pending tap by save() only. No flag changes, port substitutions,
// world writes, authored hand states, presses or scripted moves.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { HAND_SIDES, type HandSide, type Vec3 } from "../../src/core/world";
import { add, dist, sub } from "../../src/hands/math";
import { headLean, shoulderFor, shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { moneyOf } from "../../src/scenes/table/money";
import { FAN_ID } from "../../src/scenes/table/queries";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });
const limit = SLEEVE.upperArmM + SLEEVE.forearmM;
type Saved = { s:{ feltTap?:{ side:HandSide; start:number; target:string }; lent:HandSide|null } };
const routes = [false,true].flatMap(lean=>[null,0,6].map(delay=>({lean,delay,fan:false})));
routes.push({lean:false,delay:null,fan:true});
for (const {lean,delay,fan} of routes)
  it(fan ? "left takes with right fan" : (lean?"E held":"seated")+(delay===null?" no Tab":" Tab+"+delay), ({task})=>{
    const n=startNight({preset:fan?"night.first":"night.later",mode:"live",seed:1987,byHands:true,autoplay:false});
    const {engine}=n, w=engine.world, aspect=16/9, {aim,from}=gameViews["room.v1"];
    const m=mouseHands(config,tablePort,{aspect,ahead:sub(aim,from),fovDegrees:eyesFovDegrees(config,aspect)});
    n.setSource(m);
    const card=w.things.list.find(o=>o.kind==="house_card")!;
    const seat:Vec3=[0,config.seat.eyeHeightM,config.seat.tableDiameterM/2+.3];
    const target:HandSide=fan?"left":"right";
    const t={lean,delay,fan,target,limit,buttons:[] as unknown[],aims:[] as unknown[],rows:[] as unknown[],
      faults:{} as Record<string,number>,down:-1,pending:-1,expiry:-1,grip:-1,gripBy:null as HandSide|null,
      firstMotion:-1,maxMm:0,firstOpen:-1,presses:[] as unknown[],peakArm:0,peakDrawn:0,speed:0,full:0};
    Object.assign(task.meta,{trace:t});
    const fail=(name:string)=>{ t.faults[name]??=w.tick; };
    let x=0,y=-.2,watch=false,initial:Vec3=[...card.p];
    const push=(e:MouseEvent)=>{
      if (e.type!=="move") t.buttons.push([w.tick,e]);
      m.push(w.tick,e);
    };
    function step(count:number) {
      for(let i=0;i<count;i++) {
        const prev=HAND_SIDES.map(s=>w.hands[s].wrist.p.slice() as Vec3);
        engine.step();
        if(!watch) continue;
        const raw=engine.lastInputs!, head=w.hands.head.p, by=sub(head,seat), drawnLean=headLean(w);
        const hands=HAND_SIDES.map((side,j)=>{
          const h=w.hands[side], at=add(shoulderOf(side,config),by);
          const drawnAt=shoulderFor(side,drawnLean?{...h.wrist,lean:drawnLean,withHead:true}:h.wrist);
          const arm=dist(h.wrist.p,at), drawn=dist(h.wrist.p,drawnAt);
          const speed=dist(prev[j]!,h.wrist.p)*config.clock.tickHz;
          t.peakArm=Math.max(t.peakArm,arm);
          t.peakDrawn=Math.max(t.peakDrawn,drawn);
          t.speed=Math.max(t.speed,speed);
          if(arm>limit+1e-6) fail(side+" arm");
          if(drawn>limit+1e-6) fail(side+" drawn");
          if(speed>2.2+1e-5) fail(side+" speed");
          if(!h.tracked || !raw.hands[side].tracked) fail(side+" input");
          if(side===target && t.down>=0 && w.tick===t.down+1 && raw.hands[side].pendingPickup!==card.id)
            fail("wrong initial target");
          if(side!==target && h.holds!==(fan?FAN_ID:null)) fail(side+" bystander");
          if(side===target && h.holds!==null && h.holds!==card.id) fail(side+" other grip");
          return {side,at,drawnAt,arm,drawn,speed,raw:[...raw.hands[side].wrist.p],wrist:[...h.wrist.p],
            held:h.holds,sourceHold:raw.hands[side].holds,blend:h.gripBlend,pending:raw.hands[side].pendingPickup};
        });
        const held=w.hands[target];
        if(held.holds===card.id) {
          if(t.grip<0) { t.grip=w.tick; t.gripBy=card.heldBy as HandSide; }
          if(t.down<0 || card.heldBy!==target || m.active()!==target) fail("grip owner");
          if(held.gripBlend===1) t.full++;
        } else if(t.grip>=0) fail("lost grip");
        const mm=1000*Math.hypot(card.p[0]-initial[0],card.p[2]-initial[2]);
        if(t.grip<0) {
          if(mm>0 && t.firstMotion<0) t.firstMotion=w.tick;
          t.maxMm=Math.max(t.maxMm,mm);
          if(mm>1) fail("pre-grip");
        }
        if(w.shop.cardOpen && t.firstOpen<0) t.firstOpen=w.tick;
        for(const p of n.set.shop.cardTouch().presses) if(!p.startsWith("shop.hover:")) t.presses.push([w.tick,p]);
        if(raw.presses.length || w.hands.presses.length || w.shop.bought.length || w.shop.orders.length ||
            w.shop.serve || w.game.happenings.some(e=>e.kind==="money_spent")) fail("input or purchase");
        const a=(m.save() as Saved).s;
        if(a.feltTap && t.pending<0) t.pending=w.tick;
        if(!a.feltTap && t.pending>=0 && t.expiry<0) t.expiry=w.tick;
        if(t.down>=0 || Object.values(t.faults).includes(w.tick))
          t.rows.push({tick:w.tick,active:m.active(),lent:a.lent,temporary:a.feltTap,head:[...head],
            card:[...card.p],mm,hands});
      }
    }
    function move(u:number,v:number) {
      const a=x,b=y;
      expect(Math.max(Math.abs(u),Math.abs(v))).toBeLessThanOrEqual(1);
      for(let i=1;i<=20;i++) {
        x=a+(u-a)*i/20; y=b+(v-b)*i/20;
        push({type:"move",x,y}); step(1);
      }
      step(10);
    }
    function point(p:Vec3) {
      const screen=m.screenOf(p)!;
      t.aims.push([w.tick,[...p],screen]);
      move(...screen);
    }
    function waitFor(what:"ante"|"turn") {
      for(let i=0;i<12000 && !(w.game.pending?.actor==="You" && w.game.pending.what===what);i++) step(1);
      expect(w.game.pending).toEqual({actor:"You",what});
      step(120);
    }
    waitFor("ante");
    if(fan) {
      // Ordinary stock desktop route to occupy the nearer hand, before the
      // measured approach. Neither source nor port is swapped for a stub.
      const button=(type:"down"|"up",ticks:number)=>{push({type:"move",x,y});push({type});step(ticks);};
      const key=(code:string)=>{push({type:"key",code,down:true});step(3);push({type:"key",code,down:false});step(2);};
      const stack=moneyOf(w.things,"You").filter(o=>o.kind==="stack").sort((a,b)=>b.p[1]-a.p[1])[0]!;
      point(stack.p); button("down",90);
      expect(w.hands[m.active()].holds).toBe(stack.id);
      point([-.04,tablePort.layout(w).feltY,.09]); button("up",1);
      waitFor("turn");
      move(-.1,.95); button("down",2); move(-.1,.74); button("up",15);
      point(tablePort.shape(w,FAN_ID)!.p); button("down",90);
      expect(w.hands.right.holds).toBe(FAN_ID);
      key("KeyF"); step(60); key("Tab"); button("up",60);
    }
    initial=[...card.p]; watch=true;
    point(initial); step(10);
    if(lean) {
      push({type:"key",code:"KeyE",down:true}); step(60);
      if(dist(w.hands.head.p,seat)<=.01) fail("no manual lean");
      point(initial);
    }
    if(delay!==null) {
      for(const down of [true,false]) { push({type:"key",code:"Tab",down}); step(1); }
      step(delay);
    } else if(!fan) step(6);
    expect(m.active()).toBe(fan||delay!==null?"left":"right");
    t.down=w.tick; push({type:"down"}); step(60);
    expect(t.grip).toBeGreaterThan(t.down);
    expect(t.gripBy).toBe(target);
    expect(t.full).toBeGreaterThan(0);
    expect(t.presses).toEqual([[t.grip,"shop.card.pick"]]);
    expect(t.firstOpen).toBe(t.grip);
    expect(t.faults).toEqual({});
  },120000);
