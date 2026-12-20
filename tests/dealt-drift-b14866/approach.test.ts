// B14866: B14861 through the first house-card pickup, before any order.
// Same mouse events as 18969b4078. Only the hover control omits the button.
import { it } from "vitest";
import assert from "node:assert/strict";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { sub, dist, qAngle } from "../../src/hands/math";
import { shoulderOf } from "../../src/hands/sleeve";
import { mouseHands, mouseKeys, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { cardsAt, cardsOf } from "../../src/scenes/table/cards";
import { kindOf } from "../../src/scenes/table/kinds";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { HAND, homeOf } from "../../src/scenes/table/queries";

function run(press: boolean) {
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const w = night.engine.world, v = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, { aspect: 16/9, fovDegrees: eyesFovDegrees(config,16/9), ahead: sub(v.aim,v.from) });

  night.setSource(mouse);
  const send = (e: MouseEvent) => mouse.push(w.tick, e);
  const row = () => cardsAt(w.things, "row", "You");
  const house = w.things.list.find(t => t.id === "house_card")!;
  let paid = 0, inspect = () => {};
  function step(n: number, done = () => false) {
    for (let i=0; i<n && !done(); i++) {
      night.engine.step(1);
      assert(!w.hands.autoplay && !w.hands.presses.some(p => p.includes("light_string") || p.startsWith("shop.buy:")));
      for (const e of w.game.happenings) {
        assert.notEqual(e.kind, "money_spent");
        if (e.kind === "ante_paid" && e.seat === "You") paid++;
      }
      inspect();
    }
  }
  let x=0, y=-.2;
  function point(p: Vec3, n=24, rest=10, smooth=false) {
    const [a,b] = mouse.screenOf(p)!;
    assert(Math.max(Math.abs(a), Math.abs(b)) <= 1);
    const x0=x, y0=y;
    for (let i=1; i<=n; i++) {
      const u=i/n, k=smooth ? u*u*(3-2*u) : u;
      x=x0+(a-x0)*k; y=y0+(b-y0)*k;
      send({type:"move", x, y}); step(1);
    }
    step(rest);
  }
  function switchHand(rest=10) {
    const code = mouseKeys.keys.find(k => k.do==="switch")!.codes[0]!;
    send({type:"key", code, down:true}); step(2);
    send({type:"key", code, down:false}); step(rest);
  }
  function wait(what: "ante" | "turn") {
    const ready = () => w.game.pending?.actor==="You" && w.game.pending.what===what;
    step(12000,ready);
    assert(ready()); assert.equal(w.game.view!.handNumber,1); step(60);
  }
  function verify() {
    const deck = cardsOf(w.things), view = w.game.view!;
    assert.equal(new Set(deck.map(t => t.id)).size,52);
    assert.equal(new Set(deck.map(t => String(t.data.rank)+t.data.suit)).size,52);
    for (const s of ["You","Donnie","Vince","Sal"] as const) {
      assert.equal(worthOf(moneyOf(w.things,s)),view.seats[s].stacks);
      assert.equal(deck.filter(t => t.owner===s).length,5);
    }
    assert.equal(worthOf(potOf(w.things)),view.potStacks);
    assert.deepEqual(row().map(t => String(t.data.rank)+t.data.suit).sort(),view.seats.You.cards.map(c => c.rank+c.suit).sort());
    for (const t of row()) assert.deepEqual([t.asleep,t.where,t.data.faceUp,t.heldBy],[true,"table",false,null]);
    assert.equal(paid,1);
  }

  wait("ante");
  const stack = moneyOf(w.things,"You").filter(t => t.kind==="stack" && t.where==="table" && !t.data.path)
    .sort((a,b) => b.p[1]-a.p[1] || a.p[0]-b.p[0])[0]!;
  if (mouse.active()!=="left") switchHand(12);
  point(stack.p,60,50,true); send({type:"down"}); step(130,() => w.hands.left.holds===stack.id);
  assert.equal(w.hands.left.holds,stack.id);
  step(70); point([-.065,config.seat.tableHeightM,.074],85,50,true);
  send({type:"up"}); step(160,() => !w.hands.left.holds); step(100);
  wait("turn"); verify();

  const before=w.tick;
  const initial=structuredClone(w.game.view!);
  const start=structuredClone(house.p);
  const deal=row().map(t => ({id:t.id, p:[...t.p], home:homeOf(w.things,t)!.at, peak:0}));
  assert.equal(deal.length,5);
  const [width,height,length]=kindOf("card").size;
  const reach=HAND.pushRadiusM+Math.min(width,length)/2;
  const pushes: string[]=[];
  const actions:string[]=[];
  const approach: {tick:number; grip:Vec3; speed:number; turn:number; reach:number}[]=[];
  const knocks:number[]=[];
  let freePeak=0, freeStep=0, stepPeak=0, turnPeak=0, held=0, drift=0;
  let was=structuredClone(w.things.handWas.right);
  let wrist=structuredClone(w.hands.right.wrist);
  let input=structuredClone(night.engine.lastInputs!.hands.right.wrist);
  const startEvents=night.set.shop.dispatchedEvents().length;
  inspect=()=>{
    const hand=w.hands.right, grip=w.things.handWas.right;
    const raw=night.engine.lastInputs!.hands.right;
    if (hand.holds && !held) held=w.tick;
    assert.equal(hand.holds,held ? "house_card" : null);
    assert.equal(w.hands.left.holds,null);
    if (raw.pendingPickup) assert.equal(raw.pendingPickup,"house_card");
    const speed=config.clock.tickHz*Math.max(dist(input.p,raw.wrist.p),dist(wrist.p,hand.wrist.p));
    stepPeak=Math.max(stepPeak,speed);
    if (!held) {
      assert.equal(night.set.shop.dispatchedEvents().length,startEvents);
      drift=Math.max(drift,dist(house.p,start));
      freeStep=Math.max(freeStep,speed);
      const extent=Math.max(dist(shoulderOf("right",config),raw.wrist.p),dist(shoulderOf("right",config),hand.wrist.p));
      const turn=Math.max(qAngle(input.q,raw.wrist.q),qAngle(wrist.q,hand.wrist.q));
      freePeak=Math.max(freePeak,extent);
      turnPeak=Math.max(turnPeak,turn);
      if (raw.pendingPickup) approach.push({tick:w.tick,grip:[...grip.p],speed,turn,reach:extent});
    }
    if (w.things.happened.some(e=>e.what==="knock")) knocks.push(w.tick);
    for (const p of w.hands.presses) if (p.startsWith("shop.")) actions.push(p);
    for (const e of w.game.happenings) assert.notEqual(e.kind,"move");
    assert.equal(row().length,5);
    for (const t of row()) {
      const r=deal.find(d=>d.id===t.id)!;
      const [a,b]=r.home;
      r.peak=Math.max(r.peak,Math.hypot(t.p[0]-a,t.p[2]-b));
      // Independent check against the resting row. A real vertical descent
      // has no inward lateral travel while the hand is at card height.
      const [x,y,z]=grip.p, dx=r.p[0]-x, dz=r.p[2]-z;
      const mx=x-was.p[0], mz=z-was.p[2];
      if (!held && Math.hypot(mx,mz)>=1e-6 && dx*mx+dz*mz>0 && Math.hypot(dx,dz)<=reach &&
          Math.abs(y-r.p[1])<=HAND.palmBelowM+height/2) pushes.push(t.id+"@"+w.tick);
    }
    input=structuredClone(raw.wrist); wrist=structuredClone(hand.wrist); was=structuredClone(grip);
  };
  if (mouse.active()!=="right") switchHand();
  point([...house.p]);
  const button=w.tick;
  if (press) send({type:"down"});
  step(2); step(100);
  const events=night.set.shop.dispatchedEvents().slice(startEvents).map(e=>e.event);
  console.log(JSON.stringify({press,before,button,held,end:w.tick,freeStep,freePeak,turnPeak,stepPeak,drift,actions,events,pushes,deal,knocks,approach}));
  verify();
  assert.equal(held,press ? button+16 : 0);
  assert.equal(w.hands.right.holds,press ? "house_card" : null);
  assert.equal(mouse.active(),"right");
  assert.deepEqual(w.game.pending,{actor:"You",what:"turn"});
  assert.equal(w.game.view!.potDollars,initial.potDollars);
  assert.equal(w.game.view!.seats.You.dollars,initial.seats.You.dollars);
  assert.deepEqual(actions,[]);
  // shop.menu: the first pickup opens the menu; it does not place an order.
  assert.deepEqual(events,press ? ["buy.card"] : []);
  assert(freePeak<=.56);
  assert(stepPeak<=2.2);
  assert(drift<=.001);
  for (const r of deal) assert(r.peak<=.001,r.id+" displaced "+r.peak+" m");
  assert.deepEqual(pushes,[]);
  assert.deepEqual(knocks,[]);
  assert.equal(approach.length,press ? held-button-1 : 0);
}
it("hovering over the house card leaves all five dealt cards undisturbed",()=>run(false),60000);
it("taking the house card crosses above the dealt row without a shove or a wager",()=>run(true),60000);
