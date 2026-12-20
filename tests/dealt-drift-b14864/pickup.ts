// B14864: strict standalone probe. Run: node --import tsx tests/dealt-drift-b14864/pickup.ts
// B14861 at 18969b4078690d7543cae372980b5bdd996238a1, through the first press only.
// Compare against a separate hover-only night. No commands after the button, not even a turn.
import assert from "node:assert/strict";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { sub } from "../../src/hands/math";
import { graspPose } from "../../src/hands/poses";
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
  // Pass through each original sample once, unchanged. Input tick N produces world tick N+1.
  let pending: string | undefined, previousPending: string | undefined;
  let mouseWrist: Vec3 = [0,0,0];
  const queue: unknown[] = [];
  night.setSource({ name:mouse.name, at(tick,world) {
    const inputs=mouse.at(tick,world);
    pending=inputs.hands.right.pendingPickup;
    mouseWrist=[...inputs.hands.right.wrist.p];
    if (pending!==previousPending) {
      const {s} = mouse.save() as {s:{lean:Vec3; right:{mode:string; line:{to?:{p:Vec3}; ticks:number; lift?:number; holds?:string}[]}}};
      const line=s.right.line.map(p => ({ticks:p.ticks,lift:p.lift,to:p.to?.p,holds:p.holds}));
      queue.push({tick,pending:pending??null,holds:inputs.hands.right.holds,lean:s.lean,mode:s.right.mode,line});
    }
    previousPending=pending;
    return inputs;
  }});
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
  const before = w.tick;
  const houseStart = [...house.p];
  assert.equal(row().length,5);
  const records = row().map(t => {
    const [a,b] = homeOf(w.things,t)!.at;
    assert(Math.hypot(t.p[0]-a,t.p[2]-b) <= .001);
    return {id:t.id, start:[...t.p], home:[a,b], firstMove:0, lastMove:0, firstRestOff:0, maxM:0, endM:0};
  });
  const contacts: unknown[] = [];
  let last = row().map(t => ({p:[...t.p],id:t.id}));
  let prev = structuredClone(w.things.handWas);
  let held = 0, houseMove = 0;
  const [width,height,length] = kindOf("card").size;
  const reach = HAND.pushRadiusM + Math.min(width,length)/2;
  inspect = () => {
    assert.equal(row().length,5);
    if (!held && w.hands.right.holds==="house_card") held=w.tick;
    if (!houseMove && house.p.some((x,i) => x!==houseStart[i])) houseMove=w.tick;
    const now = w.things.handWas;
    for (const t of row()) {
      const r=records.find(r => r.id===t.id)!;
      const p=last.find(c => c.id===t.id)!.p;
      assert.deepEqual(homeOf(w.things,t)!.at,r.home);
      // Read the table's empty-palm contract against the card BEFORE it advances.
      for (const side of ["left","right"] as const) {
        if (prev[side].holds || now[side].holds) continue;
        const [x,y,z]=now[side].p;
        const dx=p[0]-x, dz=p[2]-z, mx=x-prev[side].p[0], mz=z-prev[side].p[2];
        const gap=Math.hypot(dx,dz)-reach, bottom=y-HAND.palmBelowM-(p[1]+height/2);
        if (Math.hypot(mx,mz)>=1e-6 && dx*mx+dz*mz>0 && gap<=0 && bottom<=0 && y+HAND.palmBelowM>=p[1]-height/2) {
          contacts.push({tick:w.tick,id:t.id,side,pending,grip:now[side].p.slice(),gap,bottom,
            pushRecorded:t.data.byX===x && t.data.byZ===z});
        }
      }
      if (p[0]!==t.p[0] || p[2]!==t.p[2]) {
        if (!r.firstMove) r.firstMove=w.tick;
        r.lastMove=w.tick;
      }
      r.endM=Math.hypot(t.p[0]-r.home[0],t.p[2]-r.home[1]);
      r.maxM=Math.max(r.maxM,r.endM);
      if (t.asleep && r.endM>.001 && !r.firstRestOff) r.firstRestOff=w.tick;
    }
    last=row().map(t => ({p:[...t.p],id:t.id}));
    prev=structuredClone(now);
  };
  if (mouse.active()!=="right") switchHand();
  point([...house.p]);
  const button=w.tick;
  const shape=tablePort.shape(w,house.id)!;
  const target=graspPose("right",config,shape).p;
  const aim={x,y,id:shape.id,kind:shape.kind,flat:shape.flat,where:shape.where,p:shape.p.slice(),
    from:mouseWrist,target,acrossM:Math.hypot(mouseWrist[0]-target[0],mouseWrist[2]-target[2])};
  if (press) send({type:"down"});
  step(2); step(100);
  console.log(JSON.stringify({press,stack:stack.id,before,button,aim,queue,held,houseMove,end:w.tick,contacts,records}));
  assert.equal(w.hands.right.holds,press ? "house_card" : null);
  assert.equal(w.hands.left.holds,null);
  verify();
  const failures=records.filter(r => r.maxM>.001).map(r => r.id+" peak "+r.maxM+" m");
  assert.equal(failures.length,0,"Over 1 mm: "+failures.join(", "));
}
run(false);
run(true);
