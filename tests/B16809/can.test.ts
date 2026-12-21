// A component table, not a recorded night. Supply the crowd, men's poses,
// first grip and three nozzle contacts; run the real shop hand-end hook.
// After release only finger poses and trigger pressure drive the player.
import assert from "node:assert/strict";
import { it } from "vitest";
import { config, clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type Vec3 } from "../../src/core/world";
import { handsSystem } from "../../src/hands/system";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { system as table } from "../../src/scenes/table";
import { serveOrder } from "../../src/scenes/table/bought";
import { KINDS, kindOf, qAxis, yawOf } from "../../src/scenes/table/kinds";
import { insideReach, SEATS, TABLE } from "../../src/scenes/table/layout";
import { grabNear } from "../../src/scenes/table/queries";
import { halfOf, layAt, makeThing, wake } from "../../src/scenes/table/things";
import { ballBackOf, feltThingsOf } from "../../src/shop/ballback";
import { shopSystem } from "../../src/shop/system";
import { keepStep, vinceKeptOf, type VinceBack } from "../../src/shop/vincekeeps";

const clock = clockNumbers();
const kinds = {kindOf:(k:string)=>KINDS[k],yawOf,inReach:(x:number,z:number)=>insideReach([x,z])};
const log = (o: object) => console.log("CAN "+JSON.stringify(o));
const dist = (a:Vec3,b:Vec3) => Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);

function fixture() {
  const seed = 409, w = emptyWorld(config,seed,"live");
  const ctx = {clock,config,random:createRandom(seed)};
  const shop = shopSystem(), hands = handsSystem(tablePort);
  const src = scriptedHands(config,tablePort,ctx.random,[],{fingersOnly:true});
  hands.init(w,ctx);
  shop.init(w,ctx);
  const e = shop.engine();
  e.buyDirect("hairspray");
  e.advanceTicks(10*clock.tickHz);
  w.tick = e.tick;
  e.syncWorld(w);
  const order = e.buying.purchaseHistory[0]!;
  assert.equal(order.itemId,"hairspray");
  const id = order.uid, can = serveOrder(w.things,id,"hairspray",w.tick,w.tick,clock)[0]!;
  const hand:Vec3 = [-.675,.82,0];
  w.men.Vince.handR=hand;
  for (const name of ["Sal","Donnie","Vince"] as const) {
    const [x,z]=SEATS[name].at;
    w.men[name].headDrawn={p:[x,1.22,z],q:[0,0,0,1],halfM:[.12,.15,.12],radiusM:.15};
  }
  const row = () => (w.shop as {back?:VinceBack[]}).back?.find(r=>r.id===id);
  const step = (pinch?:number) => {
    const tick=w.tick;
    const a=src.at(tick,w);
    assert(a.hands.left.holds==null && a.hands.right.holds==null);
    if (pinch!==undefined) a.hands.left.pinch=pinch;
    hands.step(w,a,tick,ctx);
    table.step(w,a,tick,ctx);
    shop.step(w,a,tick,ctx);
    assert.equal(e.buying.purchaseHistory.length,1);
    assert.equal(w.things.list.filter(t=>t.id===id || t.data.bought===id).length,1);
    assert.equal(w.things.list.find(t=>t.id===id),can);
    assert(!w.shop.spends.length && !w.shop.serve && !w.shop.orders.length);
    w.tick++;
  };
  const pick = () => {
    const ready=w.tick;
    assert.equal(grabNear(w.things,can.p),id);
    src.add([{do:"take",thing:id,hand:"left"}]);
    let grip=-1;
    do {
      step();
      if (can.heldBy==="left" && w.hands.left.holds===id && grip<0) grip=w.tick-1;
    } while (!src.idle() && w.tick<ready+180);
    const before=e.sounds.length;
    for (let i=0;i<8;i++) step(0);
    step(1);
    const burst=e.sounds.slice(before).filter(s=>s.id==="spray.burst");
    log({ready,grip,id,p:can.p,held:can.heldBy,blend:w.hands.left.gripBlend,burst,heard:shop.heardByHands().slice(-1)});
    assert.deepEqual(src.skipped,[]);
    assert(grip>=ready && can.where==="hand" && can.heldBy==="left" && w.hands.left.holds===id);
    assert.equal(burst.length,1);
    assert.equal(burst[0].source,"thing:"+id);
    assert.equal(burst[0].tick,w.tick-1);
    assert(shop.heardByHands().some(r=>r.tick===w.tick-1 && r.by==="work" && r.what==="hairspray.spray"));
  };
  return {w,ctx,e,shop,hand,id,can,row,step,pick};
}

it("finger and trigger control on an unobstructed can",()=>{
  const {w,can,step,pick}=fixture();
  layAt(w.things,can,0,.29,[0,0,0,1]);
  step();
  pick();
});

it("Vince's blocked roll: the purchased can settles in reach and works again",()=>{
  const {w,ctx,e,shop,hand,id,can,row,step,pick}=fixture();
  // Ordinary resting single firecrackers; pitch exceeds their footprints.
  const singles=[];
  for (const x of [-.46,-.4,-.34,-.28,-.22,-.16]) for(let j=-5;j<=5;j++) {
    const z=j*.075;
    if (Math.hypot(Math.abs(x)+.004,Math.abs(z)+.02)>TABLE.feltRadius || singles.length===48) continue;
    const made:string="made."+(singles.length+1);
    singles.push(makeThing(w.things,"firecracker",[x,TABLE.feltY+.004,z],{id:made,owner:"You",data:{made}}));
  }
  assert.equal(singles.length,48);
  const origins=singles.map(t=>[...t.p] as Vec3);
  can.where="hand"; can.heldBy="left"; can.data.path=false;
  can.p=[-.25,1,.12]; can.q=qAxis([1,0,0],.25);
  w.hands.left.holds=id;
  w.hands.left.tracked=true;
  for(let i=1;i<=3;i++){
    e.advanceTicks(3*clock.tickHz);
    w.tick=e.tick;
    e.readWorld(w);
    const res=e.useItem({item:"hairspray",kind:"spray",men:["Vince"]},{uid:id,kind:"hairspray"}).resolutions[0]!;
    assert.equal(res.newTemper,i);
    if(i===3) assert.deepEqual(res.answerBack,{kind:"vince_take_item",itemUid:id});
  }
  const took=w.tick;
  shop.step(w,stillInputs(took,config),took,ctx);
  assert.deepEqual(w.shop.taken,[id]);
  w.tick++;
  step();
  assert.equal(can.where,"away");
  assert.equal(vinceKeptOf(w)[0].overflow?.id,"made.48");
  wake(singles[47]);
  step();
  assert(!vinceKeptOf(w)[0].overflow);
  while(w.tick<took+120) step();
  const end=w.tick;
  const blockers=feltThingsOf(w,id,TABLE.feltY,TABLE.feltRadius,kinds);
  const raw=ballBackOf("Vince",hand,TABLE.feltY,TABLE.feltRadius,blockers,kinds.inReach);
  assert.equal(raw.how,"throw");
  assert.equal(vinceKeptOf(w)[0].away,true);
  // Counterfactual copies of the same pre-end scene. Do not ask the
  // engine for another purchase, contact or hand end.
  const control = (label:string, change:(c:typeof w)=>void, mode="throw") => {
    const c={...w,things:structuredClone(w.things),shop:structuredClone(w.shop),
      men:{...w.men,Vince:structuredClone(w.men.Vince)}};
    change(c);
    const mem={kept:structuredClone([...vinceKeptOf(w)])};
    const got=keepStep(c,end,mem,[],true,TABLE.feltY,TABLE.feltRadius,kinds).back[0]!;
    const before=ballBackOf("Vince",hand,TABLE.feltY,TABLE.feltRadius,
      feltThingsOf(c,id,TABLE.feltY,TABLE.feltRadius,kinds),kinds.inReach);
    if(mode==="drop"){
      assert.deepEqual(got.v,[0,0,0]);
      assert.deepEqual(got.p,[0,TABLE.feltY+.15,TABLE.feltRadius*.4]);
    } else {
      assert.equal(before.how,mode);
      assert.deepEqual(got.p,before.p,label);
      assert.deepEqual(got.v,before.v,label);
    }
    log({label,mode,unchanged:true});
  };
  control("roll",c=>{c.things.list=c.things.list.filter(t=>t.id===id)},"roll");
  control("no hand",c=>{delete c.men.Vince.handR; delete c.men.Vince.handL},"drop");
  control("duplicate receipt",c=>{c.shop.bought.push({...c.shop.bought[0]})});
  control("other purchase",c=>{
    const b=c.things.list.find(t=>t.id===id)!;
    b.kind="ball"; b.data.item="ball"; c.shop.bought[0].item="ball";
  });
  control("duplicate can",c=>{c.things.list.push(structuredClone(can))});
  control("tipped",c=>{c.things.list.find(t=>t.id===id)!.data.tip=true});
  control("hand",c=>{makeThing(c.things,"ball",[0,1,.17],{where:"hand"}).heldBy="right"});
  control("air",c=>{wake(makeThing(c.things,"ball",[0,1,.17],{where:"air"}))});
  control("head",c=>{c.men.Vince.headDrawn!.p=[-.34,1.36,.06]});
  control("other release",c=>{
    (c.shop as {back?: VinceBack[]}).back=[{id:"bought.2",p:raw.p,v:raw.v}];
  });
  control("ball held",c=>{
    c.shop.ballHeld=[{id:"bought.2",man:"Vince",p:raw.p,hand,since:end-20}];
  });
  control("blocked landing",c=>{
    for(const x of [-.08,.02,.12,.22]) for(const z of [.15,.25,.35])
      makeThing(c.things,"ball",[x,TABLE.feltY+.03,z]);
  });
  w.game.happenings=[{kind:"hand_ended",tick:end,hand:1,dollarsAfter:{You:180,Vince:200,Sal:200,Donnie:200}}];
  step();
  w.game.happenings=[];
  const given=row()!;
  log({took,end,obstacles:blockers.length,raw,given,q:can.q});
  assert.deepEqual(given.p,raw.p);
  assert.equal(given.v[1],raw.v[1]);
  assert.equal(given.returnedAt,end);
  assert.equal(given.overflow?.id,"made.48");
  assert.equal(vinceKeptOf(w).length,0);
  assert.equal(can.where,"away");
  let last=given.p, maxStep=0, nearest=Infinity, moved=0, first:Vec3|undefined;
  const radius=Math.hypot(...kindOf(can.kind).size)/2;
  const other=Math.hypot(...kindOf("firecracker").size)/2;
  for(let n=1;n<=180;n++){
    step();
    assert(!row() && !can.data.path && !can.heldBy && can.owner==="You");
    const d=dist(last,can.p);
    maxStep=Math.max(d,maxStep);
    last=[...can.p];
    assert([...can.p,...can.v,...can.q,...can.w].every(Number.isFinite));
    singles.forEach((t,i)=>{
      moved=Math.max(moved,dist(t.p,origins[i]));
      nearest=Math.min(nearest,dist(t.p,can.p)-radius-other-d);
    });
    const events=w.things.happened.filter(r=>r.id===id);
    for(const event of events) {
      assert.equal(event.what,"landed");
      assert.equal(event.on,"felt");
      first??=event.at;
    }
    if(n===1 || n%12===0 || events.length || can.asleep)
      log({tick:w.tick-1,n,p:can.p,v:can.v,where:can.where,events,asleep:can.asleep});
    if(can.asleep)break;
  }
  log({at:w.tick-1,rest:can.p,where:can.where,inside:insideReach([can.p[0],can.p[2]]),maxStep,nearest,moved});
  assert.equal(can.where,"table");
  assert.notDeepEqual(given.v,raw.v);
  assert(first && dist(first,can.p)>.01);
  assert(maxStep<.085 && nearest>0 && moved===0);
  assert(can.asleep && can.data.on==="felt" && !can.data.tip);
  assert(Math.abs(can.p[1]-TABLE.feltY-halfOf(can))<1e-8);
  assert(insideReach([can.p[0],can.p[2]]) && Math.hypot(can.p[0],can.p[2])+radius<TABLE.feltRadius);
  pick();
},30000);
