import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { add, dist, rot, sub } from "../../src/hands/math";
import { shoulderOf } from "../../src/hands/sleeve";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { mouthPointOf } from "../../src/scenes/table/pour";
import { getHouseCardLayout } from "../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

// All inputs are mouse and keyboard. No direct buy, preloaded bottle or target.
for (const item of ["original", "beer", "whiskey_bottle"] as const)
for (const side of ["right", "left"] as const)
for (const away of [false, true]) {
  const man = side === "right" ? "Donnie" : "Vince";
  it([item, side, away ? "felt" : man].join(" "), () => {
    const night = startNight({ preset:"night.later", seed:1987, mode:"live", byHands:true, autoplay:false });
    const w = night.engine.world, v = gameViews["room.v1"], aspect = 16/9;
    const mouse = mouseHands(config, tablePort, { aspect, fovDegrees:eyesFovDegrees(config, aspect), ahead:sub(v.aim,v.from) });
    night.setSource(mouse);
    const get = (id:string) => w.things.list.find(t => t.id === id)!;
    const hand = () => w.hands[side];
    let x = 0, y = -.2;
    const step = (n=1) => night.engine.step(n);
    const move = (a:number,b:number,n=20) => {
      for (let i=1;i<=n;i++) {
        mouse.push(w.tick,{type:"move",x:x+(a-x)*i/n,y:y+(b-y)*i/n});
        step();
      }
      x=a; y=b;
    };
    const point = (p:Vec3,n=20) => {
      const q = mouse.screenOf(p);
      expect(q && Math.max(Math.abs(q[0]),Math.abs(q[1])), "visible at "+w.tick).toBeLessThanOrEqual(1);
      move(...q!,n);
    };
    const press = (down:boolean,n=1) => { mouse.push(w.tick,{type:down?"down":"up"}); step(n); };
    const key = (code:string,down:boolean,n=1) => { mouse.push(w.tick,{type:"key",code,down}); step(n); };
    const tap = (code:string,n:number) => { key(code,true); key(code,false,n); };
    const wait = (label:string,ready:()=>boolean) => {
      for (let i=0;i<3000 && !ready();i++) step();
      expect(ready(),label+" at "+w.tick).toBe(true);
    };
    const grab = (id:string,which:"left"|"right") => {
      point(get(id).p); step(10); key("KeyE",true,60);
      for (let i=0;i<4;i++) { point(get(id).p,6); step(8); }
      press(true);
      for (let i=0;i<120 && !w.hands[which].holds;i++) step();
      expect(w.hands[which].holds, "grip "+id+" at "+w.tick).toBe(id);
    };
    step(60);
    let id = "whiskey_bottle";
    if (item !== "original") {
      // Clear the original for replacement by an ordinary throw (B14415).
      if (item === "whiskey_bottle") {
        grab(id,"right"); step(60); move(.98,.1,10); press(false,31); key("KeyE",false);
        wait("released",()=>get(id).asleep && get(id).heldBy===null); step(240);
        expect(get(id).where).toBe("shards");
      }
      const lay:Vec3 = [...get("house_card").p];
      point(lay); step(20); press(true,60); tap("KeyF",60); tap("Tab",10); press(false,30);
      for (const name of ["shop.tile:"+item,"shop.buy","shop.back"]) {
        const [l,t,r,b] = getHouseCardLayout(cardStateOfWorld(w),config).regions.find(a=>a.press===name)!.uv;
        point(cardPointOfUv(cardPoseOfWorld(w)!, (l+r)/2,(t+b)/2));
        step(10); press(true,8); press(false,90);
      }
      tap("Tab",10); press(true,30); point([lay[0],.745,lay[2]],40); step(20); press(false,90);
      id="bought.1";
      wait("delivery",()=>get(id)?.asleep===true); step(60);
      expect(w.shop.bought.map(b=>[b.uid,b.item])).toEqual([[id,item]]);
    }
    if (side==="left") tap("Tab",12);
    grab(id,side);
    key("KeyE",false,90);
    const t=get(id), head=()=>w.men[man].headDrawn!.p;
    const target=():Vec3=>away?[0,.74,.12]:head();
    const rows=()=>night.set.shop.dispatchedEvents().map(d=>d.event).filter(e=>e.startsWith("hands.drink."));
    const fill=Number(t.data.fill);
    expect(fill).toBeGreaterThan(0);
    point(target()); step(10);
    const seat:Vec3=[0,config.seat.eyeHeightM,config.seat.tableDiameterM/2+.3];
    let arm=0, stride=0, visible=0, out=0, hits=0, litres=0, near=Infinity;
    let first:unknown;
    const run=(n:number,follow=true)=>{
      for(let i=0;i<n;i++){
        const tick=w.tick, p:Vec3=[...hand().wrist.p], xy=mouse.screenOf(target());
        if(follow && xy && Math.max(Math.abs(xy[0]),Math.abs(xy[1]))<=1) {
          mouse.push(tick,{type:"move",x:xy[0],y:xy[1]}); visible++;
        }
        step();
        expect(hand().holds).toBe(id);
        const S=add(shoulderOf(side,config),sub(w.hands.head.p,seat));
        arm=Math.max(arm,dist(S,hand().wrist.p)); stride=Math.max(stride,dist(p,hand().wrist.p));
        if(t.data.pourTick!==tick) continue;
        out++;
        const d=sub(mouthPointOf(t),head()), a=rot(t.q,[0,1,0]);
        near=Math.min(near,dist(t.p,head()));
        first??={tick,d,a,q:t.q,dot:-d[0]*a[0]-d[2]*a[2]};
        if(t.data.deliveryTick===tick && Number(t.data.deliveryL)>0){
          expect(t.data.deliveryMan).toBe(man);
          hits++; litres+=Number(t.data.deliveryL);
        }
      }
    };
    mouse.push(w.tick,{type:"key",code:"KeyE",down:true}); run(120);
    expect(Number(t.data.fill)).toBe(fill); expect(rows()).toEqual([]);
    mouse.push(w.tick,{type:"key",code:"KeyT",down:true}); run(60);
    mouse.push(w.tick,{type:"key",code:"KeyT",down:false}); run(40);
    mouse.push(w.tick,{type:"key",code:"KeyE",down:false}); run(90,false);
    console.log(JSON.stringify({item,side,away,man,visible,fill,end:t.data.fill,arm,stride,out,hits,litres,near,first,rows:rows()}));
    expect(arm).toBeLessThanOrEqual(.560);
    expect(stride).toBeLessThanOrEqual(.055);
    expect(out).toBeGreaterThan(0);
    expect(hits>0).toBe(!away);
    expect(rows()).toEqual(away?[]:["hands.drink."+man.toLowerCase()]);
  },120000);
}
