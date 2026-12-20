// B14831: no world edits, injected grips or shop presses. Keep measuring
// after opening and through the first independent gesture at the seat.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { HAND_SIDES, type Vec3 } from "../../src/core/world";
import { clearances } from "../../src/hands/bench";
import { add, dist, sub } from "../../src/hands/math";
import { headLean, shoulderFor, shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { mouseHands, mouseKeys, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { getHouseCardLayout } from "../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });
type State = { x:number; y:number; button:boolean; leanTo:Vec3|null; lean:Vec3;
  houseLeanFrom?:string; houseReach?:unknown; rankReach?:unknown; feltTap?:unknown;
  left:{mode:string}; right:{mode:string} };
for (const route of ["tap","abort","back","switch","E-before","E-after","far","house","rank"]) {
  it("withdraw "+route, ({task}) => {
    const n=startNight({preset:"night.later",mode:"live",seed:1987,byHands:true,autoplay:false});
    const {engine}=n, w=engine.world, {aim,from}=gameViews["room.v1"], aspect=16/9;
    const mouse=mouseHands(config,tablePort,{aspect,ahead:sub(aim,from),fovDegrees:eyesFovDegrees(config,aspect)});
    n.setSource(mouse);
    const house=w.things.list.find(t=>t.kind==="house_card")!;
    const rank=w.things.list.find(t=>t.kind==="ranking_card")!;
    const state=()=>(mouse.save() as {s:State}).s;
    const seat:Vec3=[0,config.seat.eyeHeightM,config.seat.tableDiameterM/2+.3];
    const limit=SLEEVE.upperArmM+SLEEVE.forearmM, hz=config.clock.tickHz;
    const t={route,rows:[] as unknown[],inputs:[] as unknown[],faults:{} as Record<string,number>,
      peak:0,drawn:0,speed:0,eyeSpeed:0,head:Infinity,gap:Infinity,travel:0,shift:0,
      presses:[] as string[],rests:[] as unknown[],grips:[] as unknown[]};
    Object.assign(task.meta,{trace:t});
    let x=0,y=-.2,phase="initial",watch=false,allow:string|null=null,had:string|null=null;
    const fail=(why:string)=>{t.faults[why]??=w.tick;};
    const push=(e:MouseEvent)=>{if(e.type!=="move")t.inputs.push([w.tick,phase,e]);mouse.push(w.tick,e);};
    const home:Vec3=[...house.p];
    function step(count=1){
      for(let i=0;i<count;i++){
        const old=HAND_SIDES.map(k=>[...w.hands[k].wrist.p] as Vec3), eye:Vec3=[...w.hands.head.p];
        engine.step();
        if(!watch)continue;
        const h=w.hands,s=state(),lean=headLean(w),delta=sub(h.head.p,seat),g=clearances(w);
        t.head=Math.min(t.head,g.head);t.gap=Math.min(t.gap,g.hands);
        if(g.head<=0)fail("head");if(g.hands<=0)fail("hands");
        t.eyeSpeed=Math.max(t.eyeSpeed,dist(h.head.p,eye)*hz);
        if(t.eyeSpeed>.70001 || dist(h.head.p,seat)>.450001)fail("body");
        const hands=HAND_SIDES.map((k,j)=>{
          const hand=h[k],p=hand.wrist.p,arm=dist(p,add(shoulderOf(k,config),delta));
          const drawn=dist(p,shoulderFor(k,lean?{...hand.wrist,lean,withHead:true}:hand.wrist));
          const speed=dist(p,old[j]!)*hz;
          t.peak=Math.max(t.peak,arm);t.drawn=Math.max(t.drawn,drawn);t.speed=Math.max(t.speed,speed);
          if(Math.max(arm,drawn)>limit+1e-6)fail("reach "+k);
          if(speed>2.20001)fail("speed "+k);
          if(!hand.tracked || !engine.lastInputs!.hands[k].tracked)fail("tracking");
          if(hand.holds && hand.holds!==allow)fail("wrong grip");
          return [hand.holds,s[k].mode,[...p],arm,drawn,speed,engine.lastInputs!.hands[k].pendingPickup];
        });
        const held=h.left.holds??h.right.holds;
        if(held!==had){t.grips.push([w.tick,phase,held,mouse.active()]);had=held;}
        if(h.left.holds&&h.right.holds)fail("double");
        if(house.heldBy)t.travel=Math.max(t.travel,dist(house.p,home));
        if(!t.grips.length){
          t.shift=Math.max(t.shift,Math.hypot(house.p[0]-home[0],house.p[2]-home[2]));
          if(t.shift>.001)fail("shove");
        }
        for(const p of n.set.shop.cardTouch().presses)if(!p.startsWith("shop.hover:"))t.presses.push(p);
        if(h.autoplay||h.presses.length||engine.lastInputs!.presses.length||w.shop.orders.length||
          w.shop.bought.length||w.shop.serve||w.game.happenings.some(e=>e.kind==="money_spent"))fail("action");
        if(Math.hypot(s.x-x,s.y-y)>1e-6)fail("pointer drift");
        t.rows.push([w.tick,phase,mouse.active(),s.x,s.y,[...h.head.p],!!s.houseReach,!!s.rankReach,
          !!s.leanTo,!!s.feltTap,...hands,[...house.p],[...rank.p],g.head,g.hands,w.shop.cardOpen]);
      }
    }
    function point(p:Vec3,count=24){
      const a=x,b=y,[u,v]=mouse.screenOf(p)!;
      if(Math.max(Math.abs(u),Math.abs(v))>1)throw Error("outside view "+phase);
      t.inputs.push([w.tick,phase,"move",[...p],[u,v],count]);
      for(let i=1;i<=count;i++){x=a+(u-a)*i/count;y=b+(v-b)*i/count;push({type:"move",x,y});step();}
      step(20);
    }
    function key(code:string){for(const down of [true,false]){push({type:"key",code,down});step();}}
    function printed(name:string){
      const area=getHouseCardLayout(cardStateOfWorld(w)).regions.find(r=>r.press===name)!;
      const [a,b,c,d]=area.uv;
      return cardPointOfUv(cardPoseOfWorld(w)!,(a+c)/2,(b+d)/2);
    }
    function tap(name:string){
      phase=name;point(printed(name));push({type:"down"});step(8);push({type:"up"});step(120);
    }
    for(let i=0;i<4800&&w.game.pending?.actor!=="You";i++)step();
    expect(w.game.pending?.what).toBe("ante");step(120);
    const projected=mouse.screenOf(home)!;watch=true;
    function rest(){
      phase="rest";step(180);allow=null;
      const s=state(),p=mouse.screenOf(home)!;
      t.rests.push([w.tick,[...w.hands.head.p],s.x,s.y,p,projected,!!s.houseReach,!!s.rankReach]);
      if(s.button||s.leanTo||s.houseLeanFrom||s.houseReach||s.rankReach||s.feltTap||had||
          dist(w.hands.head.p,seat)>1e-6||Math.hypot(p[0]-projected[0],p[1]-projected[1])>1e-6)fail("not seated");
    }
    function take(o:typeof house){
      phase="grip "+o.kind;allow=o.id;push({type:"down"});step(80);
      if(had!==o.id||!o.heldBy)fail("miss "+o.kind);
    }
    const tab="shop.category:Fun and games",expected=["shop.card.pick"];
    if(route==="tap"){tap(tab);rest();}
    else {
      phase="approach";point(home);
      if(route==="abort"){
        expected.length=0;push({type:"down"});step(6);push({type:"cancel"});rest();
      }else{
        if(route.startsWith("E-")){
          push({type:"key",code:"KeyE",down:true});step(60);point(home);key("Tab");step(6);
        }
        take(house);
        if(route==="back"){
          phase="read";key("KeyF");step(90);key("Tab");push({type:"up"});step(60);
          for(const name of [tab,"shop.tile:ball","shop.back"]){
            tap(name);expected.push(name);if(had!==house.id)fail("lost reader");
          }
          if(w.shop.card.view!=="grid")fail("back");
          phase="resume";key("Tab");push({type:"down"});step(60);
          push({type:"wheel",dy:mouseKeys.numbers.wheelUnitsPerNotch,shift:true});step(60);point(home);
        }
        if(route==="far"){
          phase="carry";point([0,home[1],.05],48);point([-.22,home[1],.24],48);
          if(t.travel<=.2)fail("short carry");
        }
        phase="open";
        if(route==="E-before"){push({type:"key",code:"KeyE",down:false});step();}
        push({type:"up"});step();
        if(route==="E-after")push({type:"key",code:"KeyE",down:false});
        if(route==="switch"){
          for(let i=0;i<120&&house.heldBy;i++)step();
          if(!state().houseReach)fail("missed withdrawal");
          key("Tab");
        }
        expected.push("shop.card.put");
        rest();
        if(route==="rank"||route==="house"){
          const o=route==="rank"?rank:house;
          phase="recenter";point([...o.p]);if(had)fail("early grip");
          if(o===house)expected.push("shop.card.pick","shop.card.put");
          take(o);push({type:"up"});rest();
        }
      }
    }
    expect(t.presses).toEqual(expected);
    expect(w.game.pending).toEqual({actor:"You",what:"ante"});
    expect(t.faults).toEqual({});
  },120000);
}
