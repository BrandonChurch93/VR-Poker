// Single paid flare. Controller tap and pickup adapted from flare-during-blast;
// no extinguisher, lighter, supplied use, pre-staged props or state writes.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type HandSide, type Pose, type Vec3 } from "../../src/core/world";
import { add, lerp3, qMul, qSlerp, rot, sub } from "../../src/hands/math";
import { graspPose, restPose } from "../../src/hands/poses";
import { HAND } from "../../src/hands/skeleton";
import { controllerHand, controllerHands, GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { getHouseCardLayout } from "../../src/shop/card";
import { tapPose } from "../../src/shop/cardhands";
import { flareLight, flareSmoke, FLARE_SMOKE_CLEAR_SECONDS } from "../../src/shop/flare";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, indexTipOf } from "../../src/shop/touch";


import { beforeAll } from "vitest";
import { readTheList } from "../../src/sound/testing/listread";
import { pokerKeys } from "../../src/hands/shortcuts";
import { cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { cardOf } from "../../src/game/cards";
import type { GameEvent } from "../../src/game/events";

beforeAll(async()=>{await readTheList()});
const seats=["You","Donnie","Vince","Sal"] as const;
const deck=Array.from({length:52},(_,i)=>cardOf(i));
const choices: Record<string,string>={ante:"a",turn:"ab",draw:"d",show:"s"};
const hz=config.clock.tickHz, burn=hz*config.shop.flareBurnSeconds, clear=hz*FLARE_SMOKE_CLEAR_SECONDS;
for(const phase of ["ante","deal","before_draw","draw","after_draw","showdown","pot"] as const)
it("paid flare "+phase,()=>{
  const night = startNight({ preset: "night.later", seed: 1987, mode:"live", byHands: true, autoplay: false });
  const w = night.engine.world, shop = night.set.shop, first = stillInputs(0, config);
  const pose: Record<HandSide, Pose> = { left: restPose("left", config), right: restPose("right", config) };
  const squeeze = { left: 0, right: 0 }, trigger = { left: 0, right: 0 };
  const pad = (s: HandSide) => {
    const { p, q } = pose[s];
    return { grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, trigger: trigger[s], squeeze: squeeze[s] };
  };

  const control=controllerHands(() => ({ head:first.head,left:pad("left"),right:pad("right") }), first);
  const keys=pokerKeys(), events:GameEvent[]=[], shortcuts:[number,string][]=[];
  let play=false, asked=-1;
  night.setSource({name:control.name,at(tick,world){
    const input=control.at(tick,world);
    const {pending,stepNumber}=world.game;
    if(play && pending?.actor==="You" && stepNumber!==asked){
      const k=[...(choices[pending.what]??"")].map(c=>keys.press(world,c)).find(Boolean);
      if(k){asked=stepNumber;input.presses.push(k);shortcuts.push([tick,k]);}
    }
    return input;
  }});
  const taps:string[]=[], costs:number[]=[];
  const lines:{id:string;tick:number;cause?:number;stage?:string}[]=[];
  const exposures:{tick:number;stage?:string;state:string}[]=[];
  const failures:[number,string][]=[];
  let checked=0,light=0,smoke=0,visible=0,fullSmoke=0,prior="",uid="",strike=-1;
  const step=(n=1)=>{
    for(let i=0;i<n;i++){
      const tick=w.tick,stage=w.game.view?.stage;
      night.engine.step(1);
      events.push(...w.game.happenings);
      if(w.hands.autoplay) throw Error("autoplay");
      for (const p of shop.cardTouch().presses) if (!p.startsWith("shop.hover")) taps.push(p);
      for (const e of w.game.happenings) if (e.kind === "money_spent") costs.push(e.dollars);
      for(const l of w.talk.started) if(l.lineId.startsWith("G4."))
        lines.push({id:l.lineId,tick,cause:l.setOffTick,stage});
      const cards=cardsOf(w.things);
      if(cards.length!==52||new Set(cards.map(c=>c.id)).size!==52||cards.some(c=>{
        const j=Number(c.data.index),face=deck[j];
        return !face||c.id!=="card."+j||c.data.rank!==face.rank||c.data.suit!==face.suit;
      })) throw Error("deck "+tick);
      checked++;
      const f=w.shop.flare,room=shop.engine().recovery.room;
      const l=flareLight(f,w.tick),s=flareSmoke(f,w.tick);
      if(l>0)light++;
      if(s>0)smoke++;
      if(s===1)fullSmoke++;
      if(f)visible++;
      const state=JSON.stringify([f,room.flareLitUntilTick,room.flareBurnSounding,l>0,s>0,s===1]);
      if(prior!==state)exposures.push({tick,stage,state});
      prior=state;
      // system.ts applies the held action at input T before engine.step;
      // the first published sample is T+1. Shop expiry is based on T.
      const age=w.tick-strike,on=strike>=0 && age<burn,shown=strike>=0&&age<burn+clear;
      if(w.tick!==tick+1||!!f!==shown||room.flareLitUntilTick!==(on?strike+burn:null)||room.flareBurnSounding!==on||
          (f&&(f.thing!==uid||f.since!==strike||f.until!==strike+burn))||
          (l>0)!==(age>0&&on)||(s>0)!==(age>0&&shown)||
          (shown&&(!w.hands.left.tracked||w.hands.left.holds!==uid||w.hands.more.left.recoveryStep))){
        if(failures.length<6)failures.push([tick,state]);
      }
    }
  };
  const wait = (done: () => boolean) => {
    for (let i = 0; !done() && i < 12000; i++) step();
    expect(done(), JSON.stringify({ taps, costs, tick: w.tick })).toBe(true);
  };
  const go = (s: HandSide, to: Pose, n: number) => {
    const from = pose[s];
    for (let i = 1; i <= n; i++) {
      pose[s] = { p: lerp3(from.p, to.p, i/n), q: qSlerp(from.q, to.q, i/n) };
      step();
    }
  };
  const tap = (press: string) => {
    const face = cardPoseOfWorld(w)!;
    const [x, y, a, b] = press === "shop.card.pick" ? [0, 0, 1, 1] :
      getHouseCardLayout(cardStateOfWorld(w), config).regions.find(r => r.press === press)!.uv;
    const p = cardPointOfUv(face, (x + a) / 2, (y + b) / 2);
    const q = qMul(face.q, tapPose("left", p, [0, 1, 0], 0).q);
    const curl = controllerHand("left", pad("left"), first.hands.left).curl;
    const tip = indexTipOf("left", { p: [0, 0, 0], q }, 0, curl);
    const at = (h: number): Pose => ({ p: sub(add(p, rot(face.q, [0, HAND.tipRadius + h, 0])), tip), q });
    go("left", at(.065), 36); step(10);
    go("left", at(-.003), 12); step(5);
    expect(taps.at(-1), taps.join(",")).toBe(press);
    go("left", at(.065), 16); step(12);
  };
  wait(() => w.game.pending?.actor === "You");

  const opening=w.game.view!;
  tap("shop.card.pick"); tap("shop.category:Bad ideas");
  tap("shop.tile:flare"); tap("shop.buy"); tap("shop.back");
  wait(()=>w.shop.bought.some(b=>b.item==="flare"));
  uid=w.shop.bought[0].uid;
  const served=w.tick;
  go("left",restPose("left",config),40);
  const take = (s: HandSide, id: string, p: Vec3) => {
    const grab = graspPose(s, config, tablePort.shape(w, id)!);
    const over = { p: add(grab.p, [0,.17,0]), q: grab.q };
    go(s, { p: [pose[s].p[0], over.p[1], pose[s].p[2]], q: grab.q }, 30);
    go(s, over, 36); go(s, grab, 24);
    squeeze[s] = 1; step(45);
    expect(w.hands[s].holds, JSON.stringify({ grab, wrist: w.hands[s].wrist, id })).toBe(id);
    go(s, over, 24); go(s, { p, q: grab.q }, 36); step(15);
  };

  take("left",uid,[-.29,1.12,.54]);
  const ready=w.tick;
  play=true;
  wait(()=>w.game.view?.stage===phase);
  const hand=w.hands.left;
  const grip={held:hand.holds,tracked:hand.tracked,blend:hand.gripBlend,wrist:hand.wrist.p,stage:w.game.view?.stage};
  expect(grip).toMatchObject({held:uid,tracked:true,blend:1,stage:phase});
  expect(w.shop.flare).toBeNull();
  strike=w.tick;
  trigger.left=1;step(8);trigger.left=0;
  wait(()=>events.some(e=>e.kind==="hand_ended"));
  play=false;
  const end=events.find(e=>e.kind==="hand_ended")!,pot=events.find(e=>e.kind==="pot_ended")!;
  const push=events.find(e=>e.kind==="pot_pushed")!,paid=events.filter(e=>e.kind==="money_spent");
  const ledger=seats.every(s=>end.dollarsAfter[s]===opening.seats[s].dollars-(s==="You"?20:0)+
    (opening.seats[s].putInThisHandStacks+(pot.shares[s]??0)-pot.putInStacks[s])*config.game.stackValue);
  const view=w.game.view!;
  const money=worthOf(potOf(w.things))===view.potStacks&&seats.every(s=>worthOf(moneyOf(w.things,s))===view.seats[s].stacks);
  const atEnd={tick:w.tick,flare:w.shop.flare};
  wait(()=>w.tick>strike+1+burn+clear);
  const held=w.hands.left.holds;
  squeeze.left=0;step(30);
  const released=w.hands.left.holds;
  const heard=shop.heardByHands().filter(e=>e.what==="flare.strike");
  const sent=shop.dispatchedEvents().filter(e=>e.event==="use.flare.strike");
  const told=events.filter(e=>e.kind==="thing_done"&&e.name==="use.flare.strike");
  const sounds=w.sound.events.filter(e=>e.id.startsWith("flare.")&&e.action!=="set")
    .map(({id,tick,action,source})=>({id,tick,action,source}));
  console.log("B15101",JSON.stringify({phase,uid,taps,paid,served,ready,grip,strike,heard,sent,told,lines,exposures,
    sounds,light,smoke,fullSmoke,visible,failures,atEnd,checked,held,released,ledger,money,shortcuts,pot,
    pushed:push.tick,end:end.tick,dollars:end.dollarsAfter}));
  expect(costs).toEqual([20]);
  expect(paid).toMatchObject([{what:"flare",dollars:20,to:"house"}]);
  expect(heard).toMatchObject([{tick:strike,by:"work"}]);
  expect(sent).toMatchObject([{dispatchedTick:strike,givenTick:strike+1,moment:"G4.m08"}]);
  expect(told).toMatchObject([{happenedTick:strike,tick:strike+1}]);
  expect(lines.filter(l=>l.id==="G4.12"&&l.cause===strike)).toHaveLength(1);
  expect(failures).toEqual([]);
  expect([light,smoke,visible]).toEqual([burn-1,burn+clear-1,burn+clear-1]);
  expect(fullSmoke).toBe(burn-9*hz+1);
  expect(sounds.filter(e=>e.id==="flare.strike")).toMatchObject([{tick:strike,action:"play"}]);
  expect(sounds.filter(e=>e.id==="flare.burn")).toMatchObject([
    {tick:strike,action:"play",source:"thing:"+uid},{tick:strike+burn-1,action:"stop",source:"thing:"+uid}]);
  expect([held,released,w.shop.flare]).toEqual([uid,null,null]);
  expect(shop.refusedPresses()).toEqual([]);
  expect(events.filter(e=>e.kind==="move_refused")).toEqual([]);
  if(phase==="pot")expect(strike).toBeGreaterThanOrEqual(pot.tick);
  expect(strike).toBeLessThan(push.tick);
  expect(push.to).toEqual(pot.winners);
  expect([ledger,money,end.tick>push.tick]).toEqual([true,true,true]);
},60000);
