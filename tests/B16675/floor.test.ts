// Solvent ante held open, no moves or world writes. Finger path from deck-controls/pair.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type Pose, type Vec3 } from "../../src/core/world";
import { add, cross, lerp3, norm, qAxis, qSlerp, rot, sub } from "../../src/hands/math";
import { HAND } from "../../src/hands/skeleton";
import { orderChoice } from "../../src/scenes/table/bought";
import { BOUGHT } from "../../src/scenes/table/kinds";
import { mayTakeOff } from "../../src/scenes/table/takeoff";
import { BOOM_KEYS, keyUnder } from "../../src/shop/boomkeys";
import { capCallWhy, standingOrders } from "../../src/shop/cap";
import { SHOP_ITEMS, type ShopItemId } from "../../src/shop/catalog";
import { deckPlaying } from "../../src/shop/decks";
import { usePress } from "../../src/shop/gags";
import { indexTipOf } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async()=>console.log((await readTheList()).said));
const tape=config.music.tape.id, radio=new Set<string>(config.music.radio.map(r=>r.id));
const g3=["G3.19","G3.20","G3.21","G3.22","G3.23"];
const uid="bought.1";
const plans = ["floor","count","visible","late"] as const;
for (const plan of plans) for (const contact of ["press","finger"] as const) {
  it(plan+" / "+contact,()=>{
    const n=startNight({mode:"live",seed:41,byHands:true,autoplay:false});
    const w=n.engine.world, shop=n.set.shop, engine=shop.engine();
    const room=()=>engine.recovery.room;
    const box=()=>w.things.list.find(t=>t.id===uid);
    const queue:string[]=[], buys:ShopItemId[]=[];
    const trace:unknown[]=[], caps:unknown[]=[];
    const lines:[number,string,number|null|undefined][]=[];
    let wrist:Pose|undefined, head=qAxis([1,0,0],-Math.PI/4);
    let previous="", away=-1, gone=-1, start=-1, off=-1, back=-1, reached=false;
    let initial="", resume="", deadline:number|null=null, phase="serve";
    n.setSource({name:"scripted",at(tick){
      const i=stillInputs(tick,config);
      i.head.q=head;
      if(wrist) i.hands.right.wrist=wrist;
      if(queue.length) i.presses.push(queue.shift()!);
      return i;
    }});
    const seen=new Set<string>();
    const standing=()=>standingOrders(w.things.list,w.hands.head);
    function step(count=1){
      for(let k=0;k<count;k++){
        if(w.tick>=14500 || w.game.over) throw Error("tick or night boundary");
        const t=w.tick;
        n.engine.step(1);
        if(w.game.view?.stage==="keys_offer" || w.game.happenings.some(e=>e.kind==="deal_started"))
          throw Error("not a solvent ante");
        for(const h of w.game.happenings) if(h.kind==="money_spent")trace.push(["debit",h.tick,h.what,h.dollars]);
        for(const b of w.shop.bought) if(!seen.has(b.uid)){
          trace.push(["sold",t,b.uid,b.item,b.tick]); seen.add(b.uid);
        }
        for(const l of w.talk.started) if(g3.includes(l.lineId)) lines.push([t,l.lineId,l.setOffTick]);
        const b=box(), playing=w.shop.boomboxPlaying, station=w.room.radio.pieceId;
        const state=JSON.stringify([b?.where,playing,room().radioDucked,station,w.shop.takeOff?.thing,w.shop.gone]);
        if(state!==previous){trace.push(["state",t,...JSON.parse(state)]);previous=state;}
        if(playing && start<0){start=t;deadline=room().tapeEndsAtTick;}
        if(start>=0 && !playing && off<0)off=t;
        if(start>=0 && b?.where==="away" && away<0)away=t;
        if(w.shop.gone.includes(uid) && gone<0)gone=t;
        if(off>=0 && station && back<0){back=t;resume=station;}
        if(w.shop.takeOff)reached=true;
      }
    }
    function until(pred:()=>boolean,max:number){
      const limit=w.tick+max;
      while(!pred() && w.tick<limit)step();
      if(!pred())throw Error("wait at "+phase+" "+w.tick);
    }
    function order(item:ShopItemId){
      const rows=standing(), list=w.things.list;
      const answer=capCallWhy(rows,BOUGHT[item].count,ids=>
        orderChoice(list.filter(t=>!ids.includes(t.data.bought as string)),item)?.landing.on==="floor");
      caps.push([w.tick,item,orderChoice(list,item)?.landing.on,rows.map(r=>[r.uid,r.things,r.byFloor,r.mayGo]),answer,
        list.filter(t=>t.data.bought && mayTakeOff(list,t)).map(t=>t.id)]);
      buys.push(item);queue.push("shop.buy:"+item);step();
    }
    function waitSold(){
      until(()=>seen.size===buys.length && !w.shop.serve && !w.shop.held.length,4600);
      step(65);
    }
    function turn(){
      const from=head, to=qAxis([0,1,0],-170*Math.PI/180);
      for(let k=1;k<=60;k++){head=qSlerp(from,to,k/60);step();}
    }
    function press(){
      if(contact==="press"){
        queue.push(usePress({item:"boombox",kind:"play"}));step();
      } else {
        const h=w.hands.right, b=box()!;
        const offset=indexTipOf("right",{p:[0,0,0],q:[0,0,0,1]},h.pinch,h.curl);
        const d=norm(offset), q=qAxis(norm(cross(d,[0,-1,0])),Math.acos(-d[1]));
        const reach=(lift:number,count:number)=>{
          const local:Vec3=[BOOM_KEYS.x.play,BOOM_KEYS.topY+BOOM_KEYS.upM+HAND.tipRadius+lift,BOOM_KEYS.z];
          const p=sub(add(b.p,rot(b.q,local)),rot(q,offset)), from=structuredClone(h.wrist);
          for(let k=1;k<=count;k++){
            wrist={p:lerp3(from.p,p,k/count),q:qSlerp(from.q,q,k/count)}; step();
          }
          step(4);
        };
        reach(.08,90);expect(keyUnder(w,"right")).toBeNull();
        reach(0,40);expect(keyUnder(w,"right")).toEqual({thing:uid,key:"play"});
        reach(.08,40);expect(keyUnder(w,"right")).toBeNull();
      }
      step(5);
      expect(deckPlaying(w.shop,uid)).toBe(true);
      expect(room().radioDucked).toBe(true);
      expect(w.room.radio.pieceId).toBeNull();
    }
    const music=()=>w.sound.events.filter(e=>radio.has(e.id)||e.id.startsWith("tape.")||e.id===tape)
      .map(e=>[e.tick,e.id,e.action,e.key,e.source]);
    try{
      step(100);order("boombox");waitSold();
      until(()=>box()?.where==="floor" && !!box()?.asleep && !!w.room.radio.pieceId,1200);
      expect(box()).toMatchObject({owner:"You",kind:"boombox",data:{bought:uid}});
      initial=w.room.radio.pieceId!;
      if(plan!=="late"){phase="play";press();}
      phase="pressure";
      if(plan==="late"){order("darts");waitSold();order("darts");waitSold();}
      if(plan!=="visible")turn();
      if(plan==="late"){
        phase="late-play";initial=w.room.radio.pieceId!;press();
        trace.push(["pending",w.tick,n.set.talk.talk()!.talk.linesSetOff()]);
        phase="pressure";
      }
      for(const item of (plan==="late"?["darts"]:plan==="floor"?["boombox","camera","boombox"]:["darts","darts","darts"]) as ShopItemId[]){
        order(item); waitSold();
      }
      if(plan==="visible"){
        trace.push(["beforeTurn",w.tick,box()?.where,w.shop.boomboxPlaying,room().radioDucked]);
        turn();order("darts");waitSold();
      }
      phase="recovery";step(1000);
      expect(w.game.view!.seats.You.dollars).toBeGreaterThan(0);
      expect(shop.refusedPresses()).toEqual([]);
      expect(engine.buying.purchaseHistory.map(b=>b.itemId)).toEqual(buys);
      expect(buys.reduce((s,id)=>s+SHOP_ITEMS.find(x=>x.id===id)!.price,0)).toBe(200-w.game.view!.seats.You.dollars);
      expect(gone).toBeGreaterThan(start);
      expect(away).toBeGreaterThanOrEqual(gone);
      expect(off).toBeGreaterThanOrEqual(gone);
      expect(off).toBeLessThanOrEqual(away+1);
      expect(off).toBeLessThan(Number(deadline));
      expect(back).toBeGreaterThanOrEqual(off);
      expect(back).toBeLessThanOrEqual(off+2);
      expect(radio.has(resume)).toBe(true); expect(resume).not.toBe(initial);
      expect(w.shop.boomboxPlaying).toBe(false);expect(room().radioDucked).toBe(false);
      expect(room().tapeEndsAtTick).toBeNull();
      expect(w.sound.events.some(s=>s.id===initial&&s.action==="stop"&&s.tick>=start)).toBe(true);
      expect(w.sound.events.some(s=>s.id===resume&&s.action==="play"&&s.tick>=off)).toBe(true);
      for(const [id,key] of [[tape,"boombox.tape"],["tape.hiss","boombox.hiss"]]){
        expect(w.sound.events.filter(e=>e.id===id).map(e=>[e.action,e.key])).toEqual([["play",key],["stop",key]]);
      }
      expect(shop.dispatchedEvents().filter(e=>e.event.startsWith("use.boombox")).map(e=>e.event)).toEqual(["use.boombox.play"]);
      expect(lines.filter(l=>l[0]>off)).toEqual([]);
      expect(n.set.talk.talk()!.talk.linesSetOff().filter(x=>g3.includes(x))).toEqual([]);
      if(plan==="visible")expect(reached).toBe(true);
      phase="passed";
    }finally{
      console.log("FLOOR "+JSON.stringify({plan,contact,phase,tick:w.tick,initial,start,deadline,gone,away,off,back,resume,
        cash:w.game.view?.seats.You.dollars,hand:w.game.view?.handNumber,stage:w.game.view?.stage,
        caps,trace,takeOff:engine.takeOffLog,history:engine.buying.purchaseHistory.map(h=>[h.uid,h.itemId,h.tick]),
        heard:shop.heardByHands().filter(h=>h.what.startsWith("boombox")).map(h=>[h.tick,h.what]),
        uses:shop.dispatchedEvents().filter(e=>e.event.startsWith("use.boombox")).map(e=>[e.event,e.raisedTick,e.dispatchedTick]),
        refused:shop.refusedPresses(),music:music(),lines,reserved:n.set.talk.talk()?.talk.linesSetOff().filter(x=>g3.includes(x))}));
    }
  });
}
