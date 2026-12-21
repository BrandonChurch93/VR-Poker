import { pokerKeys } from "../../src/hands/shortcuts";
import { sight } from "../../src/scenes/table/acts";
import { footprintOf } from "../../src/scenes/table/landing";
import { insideReach } from "../../src/scenes/table/layout";
import { kindOf } from "../../src/scenes/table/kinds";
import { moneyOf, worthOf, potOf } from "../../src/scenes/table/money";
import { BOUND } from "../../src/hands/reach";
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type ThingHappening, type Pose, type Vec3 } from "../../src/core/world";
import { add, sub, dist, scale, lerp3, qSlerp, rot, qMul, qAxis } from "../../src/hands/math";
import { HAND } from "../../src/hands/skeleton";
import { cardPoseOfWorld, cardStateOfWorld, cardPointOfUv, indexTipOf, fingerOnCard } from "../../src/shop/touch";
import { getHouseCardLayout } from "../../src/shop/card";
import { graspPose, restPose } from "../../src/hands/poses";
import { shoulderOf } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

// Controller purchase adapted from B15113 for a whole paid prop, without using it.
// Simulated controller samples through the house card, grips, table physics and shop; no press or direct world writes.
const play = (watch: boolean) => {
  const side = "right";
  const night = startNight({ preset: "night.later", seed: 1060, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, init = stillInputs(0, config);
  const wrist: Record<HandSide, Pose> = { left: restPose("left", config), right: restPose("right", config) };
  const squeeze = { left: 0, right: 0 }, trigger = { left: 0, right: 0 };
  let lean: Vec3 = [0, 0, 0];
  const hand = (s: HandSide) => {
    const { p, q } = wrist[s];
    return { joints: null, grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, squeeze: squeeze[s], trigger: trigger[s] };
  };
  let look = init.head.q;
  const keys=pokerKeys(), queue:string[]=[];
  const xr = headsetSource(() => ({ head: { ...init.head, q:look, p: add(init.head.p, lean) }, left: hand("left"), right: hand("right") }), init);
  night.setSource({name:"controllers",at(tick,world){
    const input=xr.at(tick,world);
    input.presses.push(...queue.splice(0));
    return input;
  }});

  const contacts: (ThingHappening & { tick: number })[] = [];
  const debits: number[] = [];
  let arm = 0, maxLean = 0;
  const antes:number[]=[], ended:number[]=[], folds:number[]=[];
  const step = (n: number) => {
    for (let i = 0; i < n; i++) {
      const tick = w.tick;
      engine.step(1);
      for (const e of w.game.happenings) {
        if(e.kind==="money_spent") debits.push(e.dollars);
        if(e.kind==="ante_paid" && e.seat==="You") antes.push(tick);
        if(e.kind==="hand_ended") ended.push(tick);
        if(e.kind==="move" && e.seat==="You" && e.move==="fold") folds.push(tick);
        if(e.kind==="move_refused") throw Error(JSON.stringify(e));
      }
      for (const h of w.things.happened) if (h.id.startsWith("bought.")) contacts.push({ ...h, tick });
      arm = Math.max(arm, dist(wrist.right.p, add(shoulderOf(side, config), lean)));
      maxLean = Math.max(maxLean, Math.hypot(...lean));
    }
  };
  const move = (s: HandSide, to: Pose, n: number, body = lean) => {
    const from = wrist[s], base = lean;
    for (let i = 1; i <= n; i++) {
      lean = lerp3(base, body, i / n);
      wrist[s] = { p: lerp3(from.p, to.p, i / n), q: qSlerp(from.q, to.q, i / n) };
      step(1);
    }
  };
  move(side, wrist[side], 30, [0, 0, -0.26]);
  for (const goal of ["open", "Bad ideas", "hairspray", "buy", "back"]) {
    const face = cardPoseOfWorld(w)!, state = cardStateOfWorld(w);
    const uv = goal === "open" ? [0.5, 0.5, 0.5, 0.5] : getHouseCardLayout(state).regions.find(r => r.id === goal || r.kind === goal)!.uv;
    const point = cardPointOfUv(face, (uv[0] + uv[2]) / 2, (uv[1] + uv[3]) / 2);
    const q = qMul(qAxis([0, 0, 1], 0.63), qAxis([1, 0, 0], -0.70));
    const tip = indexTipOf(side, { q, p: [0, 0, 0] }, 0, [0.3, 0.25, 0.3, 0.3, 0.3]);
    const at = (y: number) => ({ p: sub(add(point, rot(face.q, [0, HAND.tipRadius + y, 0])), tip), q });
    move(side, at(0.055), Math.max(10, Math.ceil(dist(wrist[side].p, at(0.055).p) / 0.02)));
    move(side, at(0.0002), 8);
    expect(fingerOnCard(w, side, face, state).touching).toBe(true);
    move(side, at(0.055), 8);
  }
  const delivery = () => w.things.list.find(t => t.kind === "hairspray" && t.id.startsWith("bought."));
  for (let i = 0; i < 2400 && !delivery()?.asleep; i++) step(1);
  expect(w.shop.bought.map(b => b.item)).toEqual(["hairspray"]);
  const can = delivery()!;
  expect(can).toMatchObject({ asleep: true, where: "table", data: { bought: w.shop.bought[0].uid } });
  const pose = (id:string) => graspPose(side, config, tablePort.shape(w, id)!);
  const g = pose(can.id);
  console.log("delivery", w.tick, can.p, g.p, arm);
  move(side, { ...g, p: add(g.p, [0, .12, 0]) }, 40);
  move(side, g, 14);
  step(6);
  squeeze.right = 1; step(26);
  console.log("pickup", w.tick, w.hands.right.holds, can.p, arm);
  expect(w.hands.right.holds).toBe(can.id);
  move(side, { ...g, p: add(g.p, [0,.18,0]) }, 16);

  // Clear the side table on a free arc. No trigger, named target or object writes.
  const start:Pose={...g,p:[.22,1.02,.69]};
  move(side,start,36,[0,0,0]); step(8);
  const flight=.68;
  const stroke=scale(sub([1.86,.08+4.905*flight*flight,1.16],can.p),1/(1+11.25*flight));
  move(side,{...start,p:add(start.p,stroke)},4);
  const launch=w.tick;
  squeeze.right=0; step(1);
  console.log("launch",JSON.stringify({watch,launch,stroke,p:can.p,v:can.v,arm,maxLean}));
  expect(w.hands.more.right).toMatchObject({lastHeld:can.id,letGoAt:launch});
  expect(can.where).toBe("air");
  move(side,restPose(side,config),32);
  for(let i=0;i<650 && !can.asleep;i++) step(1);
  const p:Vec3=[...can.p], settled=w.tick;
  const radius=Math.hypot(...kindOf(can.kind).size)/2;
  const clear=Math.min(...(["left","right"] as const).map(s=>dist(shoulderOf(s,config),p)))-radius;
  const outside=![ [p[0],p[2]] as [number,number], ...footprintOf(can)].some(insideReach);
  console.log("settled",JSON.stringify({settled,p,clear,outside,radius,where:can.where,data:can.data,
    contacts:contacts.filter(h=>h.tick>=launch).slice(0,6)}));
  expect(can).toMatchObject({where:"floor",asleep:true,heldBy:null});
  expect(outside).toBe(true);
  expect(clear).toBeGreaterThan(BOUND.reachM+BOUND.leanMostM+.35+.2);
  expect(arm).toBeLessThanOrEqual(.56);
  expect(maxLean).toBeLessThanOrEqual(.35);
  const [x,y,z]=sub(p,init.head.p);
  const toward=qMul(qAxis([0,1,0],Math.atan2(-x,-z)),qAxis([1,0,0],Math.atan2(y,Math.hypot(x,z))));
  const away=qAxis([0,1,0],.97);
  const from=look;
  for(let i=1;i<=90;i++){look=qSlerp(from,watch?toward:away,i/90);step(1);}
  const gapTicks:number[]=[], hidden:number[]=[];
  let gone=-1, visibleError=0;
  const advance=()=>{
    const tick=w.tick, v=w.game.view!;
    if(v.stage==="none" && v.handNumber>0) {
      gapTicks.push(tick);
      const heads=[{p:init.head.p,q:look},w.hands.head];
      if(heads.every(h=>sight(h)?.outside(...p,radius))) hidden.push(tick);
      for(const h of heads) visibleError=Math.max(visibleError,dist(p,add(h.p,scale(rot(h.q,[0,0,-1]),dist(h.p,p)))));
    }
    step(1);
    if(can.where==="away" && gone<0) gone=tick;
    if(gone<0 && dist(can.p,p)>.001) throw Error("moved "+tick);
  };
  const wait=(done:()=>boolean)=>{
    for(let i=0;i<6500 && !done();i++) advance();
    expect(done(),JSON.stringify([w.tick,w.game.pending,w.game.view?.stage])).toBe(true);
  };
  const key=(what:string,k:string)=>{
    wait(()=>w.game.pending?.actor==="You" && w.game.pending.what===what);
    const event=keys.press(w,k);
    if(!event) throw Error("no shortcut "+k+" at "+w.tick);
    queue.push(event); advance();
  };
  key("ante","a"); key("turn","x"); key("ante","a");
  wait(()=>w.game.pending?.actor==="You" && w.game.pending.what==="turn");
  const loose=night.set.shop.engine().buying.looseItems.filter(b=>b.uid===can.id);
  const events=night.set.shop.dispatchedEvents().map(e=>e.event);
  const report={watch,launch,settled,p,clear,outside,arm,maxLean,can:can.where,loose,
    listed:tablePort.all(w).some(t=>t.id===can.id), firstGap:gapTicks[0],gaps:gapTicks.length,
    hidden:hidden.length,visibleError,gone,debits,antes,folds,ended,turn:w.tick,
    money:w.game.view!.seats.You.stacks,physical:worthOf(moneyOf(w.things,"You")),events};
  console.log("CAN36",JSON.stringify(report));
  expect(debits).toEqual([20]);
  expect(events.filter(e=>e.startsWith("use."))).toEqual([]);
  expect([antes.length,folds.length,ended.length,w.game.view!.handNumber]).toEqual([2,1,1,2]);
  expect(worthOf(potOf(w.things))).toBe(w.game.view!.potStacks);
  for(const s of ["You","Sal","Vince","Donnie"] as const)
    expect(worthOf(moneyOf(w.things,s))).toBe(w.game.view!.seats[s].stacks);
  expect(gapTicks.length).toBeGreaterThan(0);
  expect(hidden.length).toBe(watch?0:gapTicks.length);
  if(watch){expect(visibleError).toBeLessThan(.01);expect(gone).toBe(-1);expect(loose).toHaveLength(1);}
  return report;
};

it("a fallen, unreachable can stays watched; compare the first unseen hand boundary",()=>{
  const watched=play(true), unseen=play(false);
  expect(unseen.p).toEqual(watched.p);
  expect(unseen.launch).toBe(watched.launch);
  expect(unseen.can).toBe("away");
  expect(unseen.loose).toHaveLength(0);
},160000);
