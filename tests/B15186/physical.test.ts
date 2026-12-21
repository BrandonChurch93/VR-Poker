import assert from "node:assert/strict";
import { it } from "vitest";
import { PerspectiveCamera } from "three";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { createRandom } from "../../src/core/random";
import { stereoSample } from "../../src/core/stereo";
import { stillInputs, type Pose, type StereoSample, type Vec3 } from "../../src/core/world";
import { add, dist, lerp3, qAxis, rot, sub } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { REACH } from "../../src/hands/reach";
import { shoulderOf } from "../../src/hands/sleeve";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { beyondSeats } from "../../src/scenes/table/hidden-cash";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { cardHands, type CardHandStep } from "../../src/shop/cardhands";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { leaningHead } from "../lean-input";

// As in engine.last-stack: fingertips, not buy presses. As in B15121/draw:
// projected left/right samples for simulation, not a rendered headset claim.
function eyes(head: Pose) {
  const [x,y,z,w] = head.q;
  const transform = ([a,b,c]:Vec3) => ({position:{x:a,y:b,z:c},orientation:{x,y,z,w}});
  const projectionMatrix = new PerspectiveCamera(90,1,.03,12).projectionMatrix.elements;
  const views = ["left","right"].map((eye,i) => ({
    eye,projectionMatrix,transform:transform(add(head.p,rot(head.q,[i ? .032 : -.032,0,0]))),
  }));
  const pair = stereoSample({transform:transform(head.p),views});
  assert(pair);
  return pair;
}

it("a physical roll across the ante line must not pull payment directly off the rear floor", async () => {
  console.log((await readTheList()).said);
  const n = startNight({mode:"live",preset:"night.first",seed:1987,byHands:true,autoplay:false});
  const w = n.engine.world;
  const order = ["boombox","boombox","camera"];
  const steps: CardHandStep[] = [{do:"wait",seconds:.5}];
  const tap = (press:string) => steps.push({do:"tap",press},{do:"wait",seconds:.35});
  tap("shop.card.pick");
  let category = "Buy it again";
  for (const id of order) {
    const next = config.shop.items.find(item => item.id === id)!.category;
    if (category !== next) tap("shop.category:"+next);
    category = next;
    tap("shop.tile:"+id);
    tap("shop.buy");
    tap("shop.back");
  }
  steps.push({do:"rest",hand:"right"});
  const card = cardHands(steps,tablePort,config,0);
  n.setSource(card);
  const mine = () => moneyOf(w.things,"You");
  const cash = () => [w.game.view!.seats.You.dollars,worthOf(mine())*10,w.game.view!.potDollars,worthOf(potOf(w.things))*10];
  while (w.tick < 12000 && (!card.idle() || w.shop.bought.length < 3 || w.shop.serve ||
    w.game.pending?.actor !== "You" || w.game.pending.what !== "ante" || w.game.view?.potDollars !== 30)) {
    n.engine.step(1);
    assert(!n.engine.lastInputs!.presses.length);
  }
  console.log("ready",w.tick,w.game.pending,cash(),mine().map(t=>[t.id,t.p]),card.skipped);
  assert.deepEqual(w.shop.bought.map(o=>o.item),order);
  assert.deepEqual(cash(),[60,60,30,30]);
  assert.equal(w.game.pending?.what,"ante");
  const lost = mine().find(t=>t.kind==="stack")!, roll = mine().find(t=>t.kind==="roll")!;
  const first = stillInputs(0,config), lean = leaningHead();
  const script = scriptedHands(config,tablePort,createRandom(w.seed),[],{fingersOnly:true});
  let shift:Vec3 = [0,0,0], open = false, previous:StereoSample|undefined;
  let arm = 0, headTravel = 0, last:Vec3|undefined, speed = 0;
  const ctl = headsetSource((tick,world) => {
    const a = script.at(tick,world);
    a.hands.left.wrist.p = add(a.hands.left.wrist.p,shift);
    const head = {...lean(a),q:qAxis([1,0,0],-.62)};
    const by = sub(head.p,first.head.p);
    headTravel = Math.max(headTravel,dist(head.p,first.head.p));
    for (const s of ["left","right"] as const)
      arm = Math.max(arm,dist(add(shoulderOf(s),by),a.hands[s].wrist.p));
    if (last) speed = Math.max(speed,dist(last,a.hands.left.wrist.p)*config.clock.tickHz);
    last = [...a.hands.left.wrist.p];
    const left = emulatedController(a.hands.left), right = emulatedController(a.hands.right);
    if (open) left.trigger = left.squeeze = 0;
    return {head,left:{...left,joints:null},right:{...right,joints:null}};
  },first);
  n.setSource({name:"controllers",at(tick,world) {
    const input = ctl.at(tick,world), pair = eyes(input.head);
    input.stereoView = previous ? {...pair,tick,previous} : null;
    previous = pair;
    return input;
  }});
  let floor = -1, held = -1, across = -1, pulled = -1, landed = -1, home = -1;
  let paid = 0, pushes = 0, breaks = 0, maxJump = 0;
  const log = () => JSON.stringify({tick:w.tick,arm,headTravel,speed,floor,held,across,pulled,landed,home,
    paid,pushes,breaks,maxJump,cash:cash(),pending:w.game.pending,skipped:script.skipped,
    lost:[lost.where,lost.p,lost.owner,lost.data.spot],roll:[roll.where,roll.p,roll.owner,roll.heldBy]});
  const step = () => {
    const tick = w.tick, was = lost.where, prior:Vec3 = [...lost.p], owned = lost.owner;
    n.engine.step(1);
    assert(!n.engine.lastInputs!.presses.length && !w.hands.autoplay);
    assert(ctl.kinds().left === "controller" && ctl.kinds().right === "controller");
    if (lost.where === "floor" && lost.asleep && floor < 0) {
      floor = tick;
      console.log("rest",log());
      assert(beyondSeats(lost.p));
    }
    if (roll.heldBy === "left" && held < 0) held = tick;
    if (held >= 0 && across < 0 && tablePort.pastTheLine(w).money.some(m=>m.id===roll.id)) across = tick;
    for (const m of w.hands.moves) if (m.do==="push_stacks") {
      ++pushes;
      console.log("push",tick,m,was,prior,log());
    }
    for (const e of w.game.happenings) {
      if (e.kind==="ante_paid" && e.seat==="You") paid += e.dollars;
      if (e.kind==="roll_broken") ++breaks;
    }
    if (was==="floor" && owned==="You" && lost.data.spot==="pot") {
      pulled = tick;
      console.log("direct",tick,prior,lost.data.pathFly,lost.data.pathSlide,log());
    }
    if (floor>=0) maxJump = Math.max(maxJump,dist(prior,lost.p));
    if (floor>=0 && lost.where==="table" && !lost.data.path && lost.asleep && landed<0) landed=tick;
    if (across>=0 && roll.where==="table" && roll.asleep && !roll.data.path &&
      !tablePort.pastTheLine(w).money.some(m=>m.id===roll.id) && home<0) home=tick;
  };
  const wait = (done:()=>boolean,limit:number) => {
    while (!done() && limit-->0) step();
    assert(done(),log());
  };
  const play = (...actions:ScriptStep[]) => {
    script.add(actions);
    step();
    wait(()=>script.idle(),650);
    assert.deepEqual(script.skipped,[]);
  };
  play({do:"take",hand:"left",thing:lost.id});
  assert.equal(lost.heldBy,"left",log());
  const move = (to:Vec3,count:number) => {
    const from = shift;
    for (let i=1;i<=count;i++) { shift=lerp3(from,to,i/count); step(); }
  };
  const carry = (p:Vec3,count:number) => move(add(shift,sub(p,lost.p)),count);
  carry([-.32,.968,.39],14);
  carry([-.342,.968,.52],10);
  carry([-.342,.94,.82],14);
  carry([-.342,.835,1.052],12);
  carry([-.342,.835,1.198],6);
  console.log("release",log());
  assert.equal(lost.heldBy,"left");
  open=true;
  move(add(shift,[0,0,.024]),1);
  move(add(shift,[0,.09,-.09]),12);
  move([0,0,0],52);
  play({do:"rest",hand:"left"});
  wait(()=>floor>=0,150);
  assert.equal(lost.where,"floor",log());
  assert.deepEqual(cash(),[60,60,30,30]);
  open=false;
  // Only script the movement. The reader must see an actual grip and a
  // settled roll; there is no move press or keyboard payment in this night.
  const path = scriptFor(config,tablePort,w,{do:"push_stacks",stacks:5},false)!;
  console.log("gesture",path);
  assert(path.some(a=>a.do==="take" && a.thing===roll.id));
  play(...path);
  for (let i=0;i<440;i++) step();
  console.log("final",log());
  assert(floor<held && held<across && across>=0,log());
  assert(arm<=REACH.stretchM+1e-6 && headTravel<=REACH.leanMostM+1e-6,log());
  assert(pushes<=1 && (paid===0 || paid===10),log());
  assert.deepEqual(cash(),[60-paid,60-paid,30+paid,30+paid]);
  assert.equal(pulled,-1,"An unreturned floor ten entered the pot: "+log());
});
