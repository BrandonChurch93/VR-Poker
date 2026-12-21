// Controller path adapted from seated-tape/controller. No game-state writes,
// buy/use presses, tracking-loss fixture or pre-staged cassette.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource, readHeadsetFrame } from "../../src/core/headset";
import { stillInputs, type Pose, type Vec3 } from "../../src/core/world";
import { cardOf } from "../../src/game/cards";
import type { GameEvent } from "../../src/game/events";
import { paceSeconds } from "../../src/game/gaps";
import { add, dist, lerp3, qAxis, qMul, qSlerp, rot, sub, toRoom } from "../../src/hands/math";
import { restPose } from "../../src/hands/poses";
import { pokerKeys } from "../../src/hands/shortcuts";
import { HAND } from "../../src/hands/skeleton";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { BOOM_DOOR, doorShareOf } from "../../src/shop/boomdoor";
import { BOOM_KEYS, keyUnder, type BoomKey } from "../../src/shop/boomkeys";
import { getHouseCardLayout } from "../../src/shop/card";
import { SHOP_ITEMS } from "../../src/shop/catalog";
import { deckPlaying } from "../../src/shop/decks";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, fingerOnCard, indexTipOf } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";
import { waitForBoombox } from "../helpers/wait-for-boombox";

beforeAll(async () => { await readTheList(); });
const seats = ["You","Sal","Vince","Donnie"] as const;
const deck = Array.from({length:52},(_,i)=>cardOf(i));
const price = SHOP_ITEMS.find(i=>i.id==="boombox")!.price;
const choices: Record<string,string> = {ante:"a",turn:"ab",draw:"d",show:"s"};
const hz = config.clock.tickHz, duration = Math.round(config.music.tape.seconds*hz);
const pose = ({ p: [x, y, z], q }: Pose) => ({
  transform: { position: { x, y, z }, orientation: { x: q[0], y: q[1], z: q[2], w: q[3] } },
});


for (const phase of ["ante","deal","before_draw","draw","after_draw","showdown","pot"] as const)
it("paid tape play " + phase, () => {
  const side = "right";
  const night = startNight({ preset:"night.later", seed:1060, mode:"live", byHands:true, autoplay:false });
  const {engine} = night, w = engine.world, first = stillInputs(0, config), shop = night.set.shop;
  let wrist: Pose = restPose(side,config), lean: Vec3 = [0,0,0];
  const other = restPose("left",config);
  const grip = ({ p, q }: Pose) => pose({ p: sub(p, rot(q, GRIP_TO_WRIST)), q });
  const sources = ["left", "right"].map(handedness => ({
    handedness, gripSpace: handedness, gamepad: { buttons: [{ value: 0 }, { value: 0 }] },
  }));
  const xr = headsetSource(() => readHeadsetFrame({
    getViewerPose: () => pose({ p: add(first.head.p, lean), q: first.head.q }),
    getPose: space => space !== side ? grip(other) : grip(wrist),
  }, sources, null), first);

  const keys = pokerKeys(), events: GameEvent[] = [], presses: [number,string][] = [];
  let play = false, asked = -1;
  night.setSource({name:xr.name,at(tick,world) {
    const input = xr.at(tick,world);
    const {pending, stepNumber} = world.game;
    if (play && pending?.actor==="You" && stepNumber!==asked) {
      const key = [...(choices[pending.what]??"")].map(k=>keys.press(world,k)).find(Boolean);
      if (key) { asked=stepNumber; input.presses.push(key); presses.push([tick,key]); }
    }
    return input;
  }});
  const room = () => shop.engine().recovery.room;
  const touches: { tick:number; key:BoomKey; id:string; stage?:string; tip:Vec3 }[] = [];
  const changes: { tick:number; playing:boolean; duck:boolean; ends:number|null; door:boolean }[] = [];
  const lines: { tick:number; id:string; cause?:number }[] = [];
  const violations: [number,string][] = [];
  let previous = "", last: BoomKey|null = null, checked = 0, live = 0;
  function step(n=1) {
    for (let i=0;i<n;i++) {
      const tick = w.tick, stage = w.game.view?.stage;
      engine.step(1);
      events.push(...w.game.happenings);
      const cards = cardsOf(w.things);
      if (cards.length!==52 || new Set(cards.map(c=>c.id)).size!==52 || cards.some(c=>{
        const j=Number(c.data.index),face=deck[j];
        return !face || c.id!=="card."+j || face.rank!==c.data.rank || face.suit!==c.data.suit;
      })) throw Error("deck identity at "+tick);
      checked++;
      const under=keyUnder(w,side), h=w.hands[side];
      if (under && under.key!==last) {
        if (!h.tracked || h.holds || w.hands.more.right.recoveryStep) throw Error("not a free tracked press");
        touches.push({tick,key:under.key,id:under.thing,stage,tip:indexTipOf(side,h.wrist,h.pinch,h.curl)});
      }
      last=under?.key??null;
      const r=room(), playing=w.shop.boomboxPlaying, duck=r.radioDucked, ends=r.tapeEndsAtTick, door=w.shop.tapeDoorOpen;
      const state=JSON.stringify([playing,duck,ends,door]);
      if (state!==previous) changes.push({tick,playing,duck,ends,door});
      previous=state;
      const expected = touches.at(-1)?.key==="play";
      if (playing) live++;
      if (playing!==expected || duck!==expected || r.boomboxPlaying!==expected ||
          (expected ? !deckPlaying(w.shop,touches[0].id) || ends!==touches[0].tick+1+duration : ends!==null)) {
        if (violations.length<5) violations.push([tick,state]);
      }
      for (const line of w.talk.started) if (line.lineId.startsWith("G3."))
        lines.push({tick,id:line.lineId,cause:line.setOffTick});
    }
  }
  const wait = (ok:()=>boolean) => {
    for(let i=0;i<12000 && !ok() && !w.game.over;i++)step();
    expect(ok(),"wait at "+w.tick).toBe(true);
  };
  const move = (to: Pose, n: number, body = lean) => {
    const from = wrist, start = lean;
    for (let i = 1; i <= n; i++) {
      wrist = { p: lerp3(from.p, to.p, i / n), q: qSlerp(from.q, to.q, i / n) };
      lean = lerp3(start, body, i / n);
      step(1);
    }
  };
  const point = (at: Vec3, q: Pose["q"]) => ({
    p: sub(at, indexTipOf(side, { p: [0, 0, 0], q }, 0, [0.3, 0.25, 0.3, 0.3, 0.3])), q,
  });
  wait(() => w.game.pending?.what === "ante" && w.game.pending.actor === "You");
  const opening = w.game.view!;
  move(wrist, 30, [0, 0, -0.26]);
  for (const goal of ["open", "Fun and games", "boombox", "buy", "back"]) {
    const face = cardPoseOfWorld(w)!, state = cardStateOfWorld(w);
    const uv = goal === "open" ? [0.5, 0.5, 0.5, 0.5] : getHouseCardLayout(state).regions.find(r => r.id === goal || r.kind === goal)!.uv;
    const center = cardPointOfUv(face, (uv[0] + uv[2]) / 2, (uv[1] + uv[3]) / 2);
    const q = qMul(qAxis([0, 0, 1], 0.63), qAxis([1, 0, 0], -0.70));
    const at = (y: number) => point(add(center, rot(face.q, [0, HAND.tipRadius + y, 0])), q);
    move(at(0.055), Math.max(10, Math.ceil(dist(wrist.p, at(0.055).p) / 0.02)));
    move(at(0.0002), 8);
    expect(fingerOnCard(w, side, face, state).touching, goal).toBe(true);
    move(at(0.055), 8);
  }
  waitForBoombox(w, step);
  const box = w.things.list.find(t => t.kind === "boombox")!;
  expect(box.where).toBe("floor");
  expect(box.data?.bought).toBe(w.shop.bought[0].uid);
  const keyPose = (key: BoomKey, height: number, dx = 0) => point(toRoom(box, [
    BOOM_KEYS.x[key] + dx, BOOM_KEYS.topY + BOOM_KEYS.upM + HAND.tipRadius + height, BOOM_KEYS.z,
  ]), qAxis([1, 0, 0], -1.25));
  const reach = () => {
    move({ p: [0.42, 0.88, 0.81], q: wrist.q }, 45, [0, 0, 0]);
    move(keyPose("play", 0.075), 40, [0.1, -0.26, 0]);
  };

  const served=w.tick-1, uid=box.id;
  // Move to a neutral position before the poker controls advance.
  move({p:[.42,.88,.81],q:wrist.q},45,[0,0,0]);
  move(restPose(side,config),40);
  play=true;
  if (phase==="deal") {
    wait(()=>w.game.pending?.what==="deal");
    const begin=w.tick+Math.round(paceSeconds.shuffle*hz)-92;
    wait(()=>w.tick===begin);
  } else wait(()=>w.game.view?.stage===phase);
  play=false;
  const start=w.tick;
  reach();
  let hover: {from:number; until:number; gapM:number; stage?:string} | undefined;
  const down = (key:BoomKey) => {
    expect(keyUnder(w,side)).toBeNull();
    if (phase==="deal" && key==="play") {
      // The purchase exchange can outlast the nominal shuffle. Keep the
      // last of the same eight downward samples for the actual deal.
      const gapM=.075/8;
      move(keyPose(key,gapM),7);
      const from=w.tick;
      wait(()=>w.game.view?.stage==="deal");
      hover={from,until:w.tick,gapM,stage:w.game.view?.stage};
      expect(touches).toEqual([]);
      expect(keyUnder(w,side)).toBeNull();
      move(keyPose(key,0),1);
    } else move(keyPose(key,0),8);
    expect(keyUnder(w,side)).toEqual({key,thing:uid});
    step(5);
    move(keyPose(key,.075),8);
    expect(keyUnder(w,side)).toBeNull();
  };
  down("play");
  move({p:[.42,.88,.81],q:wrist.q},40,[0,0,0]);
  move(restPose(side,config),40);
  play=true;
  wait(()=>events.some(e=>e.kind==="hand_ended"));
  play=false;
  const end=events.find(e=>e.kind==="hand_ended")!,pot=events.find(e=>e.kind==="pot_ended")!;
  const push=events.find(e=>e.kind==="pot_pushed")!,paid=events.filter(e=>e.kind==="money_spent");
  const ledger=seats.every(s=>end.dollarsAfter[s]===opening.seats[s].dollars-(s==="You"?price:0)+
    (opening.seats[s].putInThisHandStacks+(pot.shares[s]??0)-pot.putInStacks[s])*config.game.stackValue);
  const view=w.game.view!;
  const money=worthOf(potOf(w.things))===view.potStacks && seats.every(s=>worthOf(moneyOf(w.things,s))===view.seats[s].stacks);
  const atEnd={playing:w.shop.boomboxPlaying,duck:room().radioDucked,ends:room().tapeEndsAtTick,live,checked};
  // Keep Play uninterrupted through hand end in every trial. Only then
  // operate the physical Stop or Eject key in two independent nights.
  const finish = phase==="ante" ? "stop" : phase==="pot" ? "eject" : null;
  if(finish) {
    reach();
    move(keyPose(finish,.075),12);
    down(finish);
    step(BOOM_DOOR.openTicks+1);
  }
  const heard=shop.heardByHands().filter(e=>e.what.startsWith("boombox."));
  const sent=shop.dispatchedEvents().filter(e=>e.event.startsWith("use.boombox."));
  const told=events.filter(e=>e.kind==="thing_done" && e.name.startsWith("use.boombox."));
  const sounds=w.sound.events.filter(e=>e.id.startsWith("tape.")).map(e=>({tick:e.tick,id:e.id,action:e.action,source:e.source}));
  const door=doorShareOf(w);
  console.log("B15088",JSON.stringify({phase,uid,served,start,hover,touches,heard,sent,told,changes,sounds,lines,atEnd,
    finish,door,live,checked,violations,paid,ledger,money,presses,pot,pushed:push.tick,end:end.tick,dollars:end.dollarsAfter}));
  expect(touches.map(t=>t.key)).toEqual(finish?["play",finish]:["play"]);
  expect(touches[0].stage).toBe(phase);
  expect(touches[0].tick).toBeLessThan(push.tick);
  if (phase==="pot") expect(touches[0].tick).toBeGreaterThanOrEqual(pot.tick);
  expect(heard.map(e=>[e.tick,e.what])).toEqual(touches.map(t=>[t.tick,"boombox."+t.key]));
  expect(sent).toHaveLength(touches.length);
  expect(told).toHaveLength(touches.length);
  for (const [i,t] of touches.entries()) {
    expect(t.id).toBe(uid);
    const name="use.boombox."+(t.key==="play"?"play":"stop");
    expect(sent[i]).toMatchObject({event:name,dispatchedTick:t.tick,givenTick:t.tick+1});
    expect(told[i]).toMatchObject({name,happenedTick:t.tick,tick:t.tick+1});
  }
  expect(atEnd).toMatchObject({playing:true,duck:true,live:end.tick-touches[0].tick+1});
  expect(violations).toEqual([]);
  expect(sounds.every(e=>e.source==="thing:"+uid)).toBe(true);
  expect(sounds.filter(e=>e.id==="tape.buttons").map(e=>e.tick)).toEqual(touches.map(t=>t.tick));
  expect(sounds.some(e=>e.id==="tape.load")).toBe(false);
  for(const id of [config.music.tape.id,"tape.hiss"])
    expect(sounds.filter(e=>e.id===id).map(e=>[e.tick,e.action])).toEqual(touches.map(t=>[t.tick,t.key==="play"?"play":"stop"]));
  expect(door).toBe(finish==="eject"?1:0);
  expect(paid).toMatchObject([{what:"boombox",dollars:price,to:"house"}]);
  expect(shop.refusedPresses()).toEqual([]);
  expect(events.filter(e=>e.kind==="move_refused")).toEqual([]);
  expect(push.to).toEqual(pot.winners);
  expect([ledger,money,end.tick>push.tick]).toEqual([true,true,true]);
},60000);
