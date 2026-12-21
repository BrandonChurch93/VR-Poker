// B15909: real physical Buy, changing only XRSession visibility. Browser-shaped
// device and frames in Node, no hardware, render, injected presses or world writes.
// Controller geometry follows hands.controller-price-loss; session follows B15901.
import assert from "node:assert/strict";
import type { WebGLRenderer } from "three";
import { afterEach, vi } from "vitest";
import { sessionInputs, startHeadsetSession } from "../../src/capture/headset";
import { desktopEyesInput } from "../../src/capture/views";
import { headsetSource } from "../../src/core/headset";
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { HAND_SIDES, stillInputs, type HandSide, type Pose } from "../../src/core/world";
import { add, lerp3, qSlerp, rot, scale, sub } from "../../src/hands/math";
import { graspPose } from "../../src/hands/poses";
import { HAND, handPoints } from "../../src/hands/skeleton";
import { GRIP_TO_WRIST, controllerHand, type ControllerState } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { getHouseCardLayout } from "../../src/shop/card";
import { readingPose, tapPose } from "../../src/shop/cardhands";
import { TOUCH, cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";
import { SERVED_BY_TICKS } from "../shop.collection-helper";

beforeAll(async () => { await readTheList(); });


afterEach(()=>vi.unstubAllGlobals());
const pose=({p:[x,y,z],q}:Pose)=>({
  transform:{position:{x,y,z},orientation:{x:q[0],y:q[1],z:q[2],w:q[3]}},
});
for(const [scenario,holder] of [
  ["visible","left"],["accepted","right"],["hidden","left"],
  ["visible-blurred","right"],["first visible","left"],
] as const) it(scenario+" with card in "+holder,async()=>{
  const free = holder === "left" ? "right" : "left";
  const n = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world;
  const head: Pose = { p: [0, 1.2, 0.9], q: [0, 0, 0, 1] };
  const rest = (s: HandSide): Pose => ({ p: [s === "left" ? -0.3 : 0.3, 0.95, 0.6], q: [0, 0, 0, 1] });
  const wrist = { left: rest("left"), right: rest("right") };
  let held = false;
  const state = (s: HandSide): ControllerState => {
    const { p, q } = wrist[s];
    return { grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q },
      trigger: 0, squeeze: held && s === holder ? 1 : 0 };
  };
  const first = stillInputs(0, config);

  const device=Object.assign(new EventTarget(),{
    visibilityState:"visible",inputSources:HAND_SIDES.map(handedness=>({
      handedness,gripSpace:{handedness},gamepad:{buttons:[{value:0},{value:0}]},
    })),
  });
  let space:unknown={getOffsetReferenceSpace:()=>new EventTarget()}, current:unknown;
  const renderer={xr:{
    enabled:false,isPresenting:true,setSession:async()=>{},setReferenceSpaceType(){},
    getReferenceSpace:()=>space,setReferenceSpace:(s:unknown)=>{space=s;},getFrame:()=>current,
  }} as unknown as WebGLRenderer;
  vi.stubGlobal("XRRigidTransform",class {});
  const xr=await startHeadsetSession({xr:{requestSession:async()=>device},renderer,config,
    onEnd(){throw Error("unexpected end");}});
  const source=headsetSource(()=>xr.latest(),first);
  n.setSource(sessionInputs({get name(){return source.name;},at(tick,world){
    const s=desktopEyesInput(source.at(tick,world),tick,1280,720,false);
    s.stereoView=xr.stereoAt(s,tick);
    return s;
  }},()=>xr.latest()));
  const frame=()=>{
    for(const s of device.inputSources) s.gamepad.buttons[1].value=state(s.handedness).squeeze;
    current={session:device,getViewerPose:()=>pose(head),
      getPose:({handedness:s}:{handedness:HandSide})=>pose(state(s).grip!)};
    return xr.frame(current);
  };
  assert.equal(frame(),false);
  const visibility=(s:string)=>{
    device.visibilityState=s;
    device.dispatchEvent(Object.assign(new Event("visibilitychange"),{session:device}));
  };
  const open=controllerHand(free,state(free),first.hands[free]).curl;
  const advance=()=>{
    assert(frame());
    assert.equal(engine.follow(1000/config.clock.tickHz),1);
    xr.discardView();current=null;
    const input=engine.lastInputs!;
    assert(!input.xrViewerGap && !input.presses.length && input.xrHandoverAt===undefined);
    assert(input.hands.left.tracked && input.hands.right.tracked);
  };
  for(let i=0;i<1800 && w.game.pending?.actor!=="You";i++) advance();
  expect(w.game.pending).toEqual({actor:"You",what:"ante"});
  const card=w.things.list.find(t=>t.kind==="house_card")!;
  let watching=false;
  const presses:string[]=[], buys:number[]=[], debits:number[]=[], debitedAt:number[]=[];
  const ids=new Set<string>();
  const finger=()=>n.set.shop.cardTouch().fingers.find(f=>f.side===free)!;
  const trace=(label:string)=>console.log(JSON.stringify({scenario,holder,label,tick:w.tick,
    visibility:device.visibilityState,blocked:!!engine.lastInputs?.xrWatchBlocked,
    grip:w.hands[holder].holds,gap:finger()?.gapM,hit:finger()?.hit.press,touch:finger()?.touching,
    presses,buys,debits,debitedAt,ids:[...ids],dollars:w.game.view!.seats.You.dollars,
    orders:w.shop.orders,serve:w.shop.serve,bought:w.shop.bought,pending:w.game.pending}));
  const step=()=>{
    advance();
    if(watching) {
      assert.equal(w.hands[holder].holds,card.id);
      assert.equal(w.things.list.find(t=>t.id===card.id)?.heldBy,holder);
      assert(!w.hands.more[free].recoveryStep && w.hands[free].tracked);
    }
    for(const p of n.set.shop.cardTouch().presses) if(!p.startsWith("shop.hover:")){
      presses.push(p);
      if(p==="shop.buy") buys.push(w.tick);
    }
    for(const o of n.set.shop.engine().buying.queue) ids.add(o.uid);
    for(const e of w.game.happenings) if(e.kind==="money_spent"){
      debits.push(e.dollars);debitedAt.push(w.tick);trace("debit");
    }
  };
  const move = (s: HandSide, to: Pose, ticks: number) => {
    const from = wrist[s];
    for (let i = 1; i <= ticks; i++) {
      wrist[s] = { p: lerp3(from.p, to.p, i / ticks), q: qSlerp(from.q, to.q, i / ticks) };
      step();
    }
  };
  const g = graspPose(holder, config, tablePort.shape(w, card.id)!);
  move(holder, { p: add(g.p, [0, 0.1, 0]), q: g.q }, 30);
  move(holder, g, 20);
  held = true;
  move(holder, g, 20);
  expect(w.hands[holder].holds).toBe(card.id);
  watching = true;
  move(holder, readingPose(holder, config, tablePort, w, head.p)!, 50);
  move(holder, wrist[holder], 20);
  const target = (press: string) => {
    const [a, b, x, y] = getHouseCardLayout(cardStateOfWorld(w), config).regions.find(r => r.press === press)!.uv;
    const cp = cardPoseOfWorld(w)!;
    const point = cardPointOfUv(cp, (a + x) / 2, (b + y) / 2), normal = rot(cp.q, [0, 1, 0]);
    return (off: number): Pose => {
      const q = tapPose(free, point, normal, off).q;
      const tip = handPoints(free, { p: [0, 0, 0], q }, 0, open).tips[1];
      return { p: sub(add(point, scale(normal, HAND.tipRadius + off)), tip), q };
    };
  };
  const tap = (at: ReturnType<typeof target>) => {
    move(free, at(-0.002), 9);
    move(free, at(-0.002), 6);
    move(free, at(0.06), 15);
  };
  for (const key of ["shop.category:Bad ideas", "shop.tile:flare"]) {
    const at = target(key);
    move(free, at(0.05), 27);
    tap(at);
    expect(presses.at(-1)).toBe(key);
  }
  const buy = target("shop.buy");
  move(free, buy(0.05), 27);

  const money=w.game.view!.seats.You.dollars;
  const base=presses.slice();
  assert.equal(w.shop.card.selected,"flare");
  assert.equal(w.shop.card.view,"detail");
  assert.equal(w.shop.orders.length,0); assert(!buys.length && !debits.length);
  assert(finger().gapM>=TOUCH.armM);
  trace("armed");
  // Move to just above contact while the card stays in the same grip.
  const rebound=(TOUCH.touchM+TOUCH.armM)/2;
  move(free,buy(rebound),8);
  assert(finger().gapM>TOUCH.touchM && finger().gapM<TOUCH.armM);
  trace("above Buy");
  const interrupted=scenario!=="visible" && scenario!=="accepted";
  if(scenario==="first visible"){visibility("hidden");visibility("visible-blurred");visibility("visible");}
  else if(interrupted) visibility(scenario);
  move(free,buy(-.002),1);
  trace("crossing");
  assert.equal(!!engine.lastInputs!.xrWatchBlocked,interrupted);
  assert(finger().touching && finger().hit.press==="shop.buy");
  const delivery=()=>{
    const until=buys[0]+SERVED_BY_TICKS;
    while(!w.shop.bought.length && w.tick<until) step();
    trace("delivery");
    assert.equal(buys.length,1);
    assert.deepEqual(presses,[...base,"shop.buy"]);
    assert.deepEqual(debits,[20]);
    assert.equal(w.game.view!.seats.You.dollars,money-20);
    assert.deepEqual(w.shop.bought.map(b=>b.item),["flare"]);
    assert.deepEqual([...ids],[w.shop.bought[0].uid]);
    assert(w.tick<=until);
    assert.deepEqual(w.game.pending,{actor:"You",what:"ante"});
  };
  if(!interrupted){
    assert.deepEqual(buys,[w.tick]);assert.equal(ids.size,1);assert(!debits.length);
    if(scenario==="accepted") visibility("visible-blurred");
    step();
    assert.equal(!!engine.lastInputs!.xrWatchBlocked,scenario==="accepted");
    if(scenario==="accepted"){visibility("hidden");step();visibility("visible");step();}
    move(free,buy(.06),15);
    delivery();
    return;
  }
  if(scenario!=="first visible") {
    for(let i=0;i<16;i++) step();
    visibility("visible");step();
    assert(engine.lastInputs!.xrWatchBlocked);
  }
  for(let i=0;i<35;i++) step();
  trace("continued contact");
  if(buys.length) delivery(); // preserve the outcome of an erroneous order before failing
  const noSale=()=>{
    assert.deepEqual(buys,[]);assert.deepEqual(presses,base);assert.equal(ids.size,0);
    assert(!debits.length && !w.shop.orders.length && !w.shop.serve && !w.shop.bought.length);
    assert.equal(w.game.view!.seats.You.dollars,money);
    assert.equal(w.shop.card.selected,"flare");
  };
  noSale();
  move(free,buy(rebound),5);
  assert(finger().gapM>TOUCH.touchM && finger().gapM<TOUCH.armM);
  move(free,buy(-.002),5);
  assert(finger().touching);noSale();trace("short rebound");
  move(free,buy(.06),15);
  assert(finger().gapM>TOUCH.armM);noSale();trace("clear");
  tap(buy);
  assert.equal(buys.length,1);
  delivery();
},65_000);
