import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type HandSide, type Pose, type Vec3 } from "../../src/core/world";
import { add, dist, lerp3, qSlerp, rot, sub } from "../../src/hands/math";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { controllerHands, GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";

// Buy presses and the two initial reach-and-take scripts only. Thereafter
// controller grip/trigger samples, including release, free fall and catch.
// No game mutation, scripted uses, directed pickup on catch or reaction cues.
it("a catch of the open tonic is not a second man's repair", async () => {
  await readTheList();
  const n = startNight({preset:"night.later",mode:"live",seed:41,byHands:true,autoplay:false});
  const e=n.engine, w=e.world, shop=n.set.shop, hands=scriptedHands(config,tablePort,e.ctx.random,[]);
  const bank=()=>w.game.view!.seats.You.dollars;
  const goods=["clippers","tonic"];
  const pair="bought.1", bottle="bought.2";
  let buy=0, start=0, live=false, seen=0;
  const say=(s:string, data:unknown)=>console.log(s,JSON.stringify(data));
  const orders=()=>shop.engine().buying.purchaseHistory.map(p=>[p.uid,p.itemId,p.priceDollars]);
  const thing=(id:string)=>w.things.list.find(t=>t.id===id)!;
  type Who="Vince"|"Donnie";
  const head=(m:Who)=>w.men[m].headDrawn!;
  const cuts=()=>[w.shop.hair.vinceHairCut,w.shop.hair.donnieMulletCut];
  const uses=()=>shop.dispatchedEvents().filter(r=>/^use\.(clippers|tonic)\./.test(r.event));
  const words:{id:string;who:string;cue?:number;at:number}[]=[];
  const gestures=new Map<string,{who:string;event?:string;cue:number;at:number}>();
  const moves:{event:string;man:unknown;cue?:number}[]=[];
  const cards=new Set<string>();
  n.setSource({name:"scripted",at(tick,world) {
    const input=hands.at(tick,world);
    if (buy<2 && world.game.pending?.actor==="You" && world.game.pending.what==="ante") {
      if (!buy) start=bank();
      input.presses.push("shop.buy:"+goods[buy++]);
    }
    return input;
  }});
  function step(count=1) {
    for (let i=0;i<count;i++) {
      e.step(1);
      if (live && (e.lastInputs!.presses.length || w.hands.autoplay ||
          e.lastInputs!.hands.right.holds!==undefined || e.lastInputs!.hands.left.holds!==undefined)) throw Error("not controllers");
      const events=shop.dispatchedEvents();
      for (;seen<events.length;seen++) {
        const r=events[seen];
        const t=thing(r.event.includes("tonic")?bottle:pair);
        const m=r.man==="Vince" || r.man==="Donnie" ? r.man : null;
        say("dispatch",{r,bank:bank(),hair:w.shop.hair,t:t&&[t.id,t.kind,t.data.bought,t.heldBy,t.p],
          head:m&&head(m).p,blend:t?.heldBy&&w.hands[t.heldBy].gripBlend,
          triggers:[e.lastInputs!.hands.left.pinch,e.lastInputs!.hands.right.pinch]});
      }
      for (const h of w.game.happenings) if (h.kind==="thing_done" && /^use\.(clippers|tonic)\./.test(h.name))
        moves.push({event:h.name,man:h.man,cue:h.happenedTick});
      for (const l of w.talk.started) if (l.lineId.startsWith("G5.")) {
        words.push({id:l.lineId,who:l.speaker,cue:l.setOffTick,at:l.startTick});
        say("spoken",{...words.at(-1),end:l.endTick,hair:cuts(),notLoaded:l.notLoaded});
      }
      for(const cap of w.ui.captions) if(cap.lineId.startsWith("G5.") && !cards.has(cap.lineId+cap.text)) {
        cards.add(cap.lineId+cap.text);
        say("caption",{tick:w.tick-1,id:cap.lineId,who:cap.speaker,text:cap.text,hair:cuts(),p:cap.place?.p});
      }
      for (const who of ["Donnie","Vince"] as const) {
        const g=w.men[who].gesture;
        if (g?.id.startsWith("G5.") && g.since!==undefined && !gestures.has(g.id)) {
          gestures.set(g.id,{who,event:g.event,cue:g.cue,at:w.tick-1});
          say("act",{who,g,now:w.tick-1,action:w.men[who].action});
        }
      }
    }
  }
  function until(ok:()=>boolean, limit:number) {
    while(!ok() && limit-->0) step();
    if(!ok()) throw Error(JSON.stringify({tick:w.tick,orders:orders(),bank:bank(),uses:uses(),words}));
  }
  until(()=>!!thing(pair)?.asleep && !!thing(bottle)?.asleep && w.shop.bought.length===2,5500);
  step(120);
  expect(orders()).toEqual([[pair,"clippers",30],[bottle,"tonic",30]]);
  expect(bank()).toBe(start-60);
  for (const [hand,id] of [["left",pair],["right",bottle]] as const) {
    hands.add([{do:"take",hand,thing:id}]);
    step(160);
    say("take",{hand,id,bank:bank(),p:thing(id).p,held:w.hands[hand].holds,owner:thing(id).owner});
    expect(w.hands[hand].holds).toBe(id);
    expect(thing(id).data.bought).toBe(id);
    expect(thing(id).owner).toBe("You");
  }
  const wrist={left:w.hands.left.wrist,right:w.hands.right.wrist};
  const trigger={left:0,right:0};
  let squeeze=1;
  const grip=({p,q}:Pose)=>({p:sub(p,rot(q,GRIP_TO_WRIST)),q});
  const initial=stillInputs(w.tick,config);
  n.setSource(controllerHands(()=>({head:initial.head,
    left:{grip:grip(wrist.left),trigger:trigger.left,squeeze:1},
    right:{grip:grip(wrist.right),trigger:trigger.right,squeeze}}),initial));
  live=true; step(8);
  function lead(side:HandSide,to:Vec3,ticks:number, q=wrist[side].q) {
    const from=wrist[side];
    for(let k=1;k<=ticks;k++) {
      wrist[side]={p:lerp3(from.p,to,k/ticks),q:qSlerp(from.q,q,k/ticks)};
      step();
    }
  }
  const press=(side:HandSide)=>{trigger[side]=1;step();trigger[side]=0;step();};
  function cut(who:Who) {
    const h=head(who);
    lead("left",add(h.p,[0,.44,0]),55);
    const top=head(who);
    lead("left",add(top.p,rot(top.q,[0,top.halfM[1],0])),20);
    say("at hair",{who,blade:thing(pair).p,head:head(who),grip:w.hands.left.holds});
    press("left");
    for (let j=0;j<30 && !uses().some(r=>r.man===who);j++) {
      const d=head(who);
      const aim=add(d.p,rot(d.q,[0,d.halfM[1]+.014,0]));
      lead("left",add(wrist.left.p,sub(aim,thing(pair).p)),3);
    }
    press("left");
    lead("left",add(head(who).p,[0,.44,0]),20);
    expect.soft(who==="Vince"?w.shop.hair.vinceHairCut:w.shop.hair.donnieMulletCut).toBe(true);
  }
  cut("Vince"); cut("Donnie");
  lead("left",[-.25,1,.45],48);
  expect.soft(cuts()).toEqual([true,true]);
  const t=thing(bottle);
  const steer=(at:Vec3,k:number)=>lead("right",add(wrist.right.p,sub(at,t.p)),k);
  lead("right",[.22,1.25,.37],25,[0,0,0,1]);
  press("right");
  steer(add(head("Donnie").p,[0,.28,0]),40);
  step(15);
  expect.soft(cuts()).toEqual([true,false]);
  steer(add(head("Donnie").p,[0,.55,0]),18);
  steer(add(head("Vince").p,[0,.55,0]),65);
  step(90);
  const distance=()=>dist(t.p,head("Vince").p);
  const report=(s:string)=>say(s,{tick:w.tick-1,p:t.p,v:t.v,where:t.where,held:t.heldBy,
    blend:w.hands.right.gripBlend,trigger:e.lastInputs!.hands.right.pinch,real:w.hands.more.right.real.p,
    head:head("Vince").p,distance:distance(),hair:cuts()});
  steer(add(head("Vince").p,[0,.414,0]),18);
  step(7);report("above");
  expect(distance()).toBeGreaterThan(.4);
  expect(distance()).toBeLessThan(.438);
  const before=uses().length;
  squeeze=0;
  // Trial 2: 130 mm palm gap, outside the 80+42 mm grip. Follow the
  // falling glass for two ticks only while empty, then stop before closing.
  for(let i=0;i<8;i++){
    if(i===1 || i===2) {
      expect(t.heldBy).toBeNull();
      expect(w.hands.right.holds).toBeNull();
      wrist.right={...wrist.right,p:add(wrist.right.p,[0,-.0325,0])};
    }
    step();report("fall");
    if(distance()<.391 && i>=3) break;
  }
  expect(t.where).toBe("air");
  expect(distance()).toBeLessThan(.4);
  const heldAt=w.hands.more.right.real.p.slice();
  expect(w.hands.more.right.v).toEqual([0,0,0]);
  squeeze=1;
  step();report("catch");
  expect(t.heldBy).toBe("right");
  expect(w.hands.right.gripBlend).toBeLessThan(1);
  for(let i=0;i<32;i++){
    expect(w.hands.more.right.real.p).toEqual(heldAt);
    expect(w.hands.more.right.v).toEqual([0,0,0]);
    expect(e.lastInputs!.hands.right.pinch).toBe(0);
    step();
  }
  report("seated");
  expect(w.hands.more.right.real.p).toEqual(heldAt);
  expect(w.hands.right.gripBlend).toBe(1);
  expect.soft(cuts(),"gravity never repairs").toEqual([true,false]);
  expect.soft(uses().slice(before),"no use at catch").toEqual([]);
  const intended=w.tick;
  steer(add(head("Vince").p,[0,.28,0]),15);
  step(1000);
  say("audio events",w.sound.events.filter(s=>s.id.startsWith("G5.") || s.id.startsWith("tonic.")));
  say("captions enabled",w.ui.captionsOn);
  say("result",{start,bank:bank(),orders:orders(),intended,uses:uses(),moves,words,acts:[...gestures]});
  expect.soft(uses().at(-1)!.dispatchedTick).toBeGreaterThanOrEqual(intended);
  expect.soft(cuts()).toEqual([false,false]);
  expect.soft(bank()).toBe(start-60);
  expect.soft(shop.refusedPresses()).toEqual([]);
  expect.soft(uses().map(r=>r.event)).toEqual(["use.clippers.hair.vince","use.clippers.mullet.donnie",
    "use.tonic.grow.donnie","use.tonic.grow.vince"]);
  expect.soft(moves).toEqual(uses().map(r=>({event:r.event,man:r.man,cue:r.dispatchedTick})));
  for(const [who,id,event] of [["Vince","G5.06","use.clippers.hair.vince"],
      ["Donnie","G5.03","use.clippers.mullet.donnie"],["Donnie","G5.11","use.tonic.grow.donnie"],
      ["Vince","G5.12","use.tonic.grow.vince"]] as const) {
    const row=uses().find(r=>r.event===event)!;
    expect.soft(gestures.get(id)).toMatchObject({who,event,cue:row?.dispatchedTick});
    expect.soft(words.filter(l=>l.id===id).map(l=>[l.who,l.cue])).toEqual([[who,row?.dispatchedTick]]);
  }
},120000);
