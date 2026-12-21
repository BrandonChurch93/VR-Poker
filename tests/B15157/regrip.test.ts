import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type Pose, type Vec3 } from "../../src/core/world";
import { add, sub, dist, lerp3, qSlerp, rot, qMul, qAxis } from "../../src/hands/math";
import { HAND } from "../../src/hands/skeleton";
import { cardPoseOfWorld, cardStateOfWorld, cardPointOfUv, indexTipOf, fingerOnCard } from "../../src/shop/touch";
import { getHouseCardLayout } from "../../src/shop/card";
import { graspPose, restPose } from "../../src/hands/poses";
import { SLEEVE, shoulderOf } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

// Controller purchase adapted from B15136. Independent seed, no throw: set down on felt, release, withdraw, then fresh squeeze.
// Simulated controller samples through the house card, grips, table physics and shop; no press or direct world writes.
const play = (translated: boolean) => {
  const side = "right";
  const night = startNight({ preset: "night.later", seed: 1571, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, init = stillInputs(0, config);
  const wrist: Record<HandSide, Pose> = { left: restPose("left", config), right: restPose("right", config) };
  const squeeze = { left: 0, right: 0 }, trigger = { left: 0, right: 0 };
  let lean: Vec3 = [0, 0, 0];
  const hand = (s: HandSide) => {
    const { p, q } = wrist[s];
    return { joints: null, grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, squeeze: squeeze[s], trigger: trigger[s] };
  };
  const xr = headsetSource(() => ({ head: { ...init.head, p: add(init.head.p, lean) }, left: hand("left"), right: hand("right") }), init);
  night.setSource(xr);
  const debits: number[] = [];
  let arm = 0, maxLean = 0;
  const samples: { tick:number; close:number; press:number; local:Vec3; head:Vec3; solid:Vec3; held:string|null; stream:string|null; can:Vec3 }[] = [];
  let tracking = false;
  const step = (n: number) => {
    for (let i = 0; i < n; i++) {
      const tick = w.tick;
      engine.step(1);
      for (const e of w.game.happenings) {
        if(e.kind==="money_spent") debits.push(e.dollars);
        if(e.kind==="move_refused") throw Error(JSON.stringify(e));
      }
      for (const s of ["left","right"] as const) arm = Math.max(arm, dist(wrist[s].p,add(shoulderOf(s,config),lean)));
      if(tracking) samples.push({tick, close:squeeze.right, press:trigger.right, local:sub(wrist.right.p,lean),
        head:[...w.hands.head.p], solid:[...w.hands.right.wrist.p], held:w.hands.right.holds,
        stream:w.shop.sprayStream?.thing ?? null, can:[...can.p]});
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


  // Put it down gently at the serving spot. Both trials then return to neutral.
  move(side,{...g,p:add(g.p,[0,.012,0])},20);
  step(12);
  const release=w.tick;
  squeeze.right=0; step(12);
  move(side,{...g,p:add(g.p,[0,.155,0])},18);
  const seated:Vec3=[0,0,0], forward:Vec3=[0,0,-.26];
  move(side,{...g,p:sub(add(g.p,[0,.155,0]),forward)},34,seated);
  step(60);
  const rest={tick:w.tick, p:[...can.p], q:[...can.q], where:can.where, asleep:can.asleep, held:w.hands.right.holds};
  console.log("REST57",JSON.stringify({translated,release,rest,arm,maxLean,debits}));
  expect(rest).toMatchObject({where:"table",asleep:true,held:null});
  // Recompute after settling. Same local path relative to the moving shoulder.
  const target=pose(can.id), local=sub(target.p,forward);
  const d:Vec3=translated?forward:seated;
  const closePose={...target,p:add(local,d)};
  tracking=true;
  move(side,{...target,p:add(closePose.p,[0,.155,0])},34,d);
  move(side,closePose,18,d);
  step(8);
  const grip=w.tick;
  squeeze.right=1; step(32);
  move(side,{...target,p:add(closePose.p,[0,.13,0])},16);
  step(12);
  const press=w.tick;
  trigger.right=1; step(15);
  const stream=w.shop.sprayStream?.thing ?? null;
  trigger.right=0; step(15);
  const summary={translated,release,rest,grip,press,stream,debits,arm,maxLean,
    id:can.id,held:w.hands.right.holds,after:w.shop.sprayStream?.thing??null,
    receipts:w.shop.bought.map(b=>b.uid),loose:night.set.shop.engine().buying.looseItems.filter(r=>r.uid===can.id).length,
    firstHeld:samples.find(s=>s.held===can.id),firstUse:samples.find(s=>s.stream===can.id),
    atGrip:samples.find(s=>s.tick===grip),atPress:samples.find(s=>s.tick===press)};
  console.log("CAN57",JSON.stringify(summary));
  return {summary,samples};
};

it("paid felt regrip: neutral vs 26 cm seated lean with identical shoulder-relative close and trigger",()=>{
  const a=play(false), b=play(true);
  const s=a.summary,t=b.summary;
  const mismatch=(key:"held"|"stream")=>{
    const i=a.samples.findIndex((row,i)=>row[key]!==b.samples[i][key]);
    return i===-1?null:{neutral:a.samples[i],lean:b.samples[i]};
  };
  const delta=Math.max(...a.samples.map((r,i)=>dist(r.local,b.samples[i].local)));
  console.log("PAIR57",JSON.stringify({delta,firstGrip:mismatch("held"),firstPress:mismatch("stream")}));
  expect(t.rest).toEqual(s.rest);
  expect(t.id).toBe(s.id);
  expect(delta).toBeLessThan(1e-8);
  expect(a.samples.map(r=>[r.tick,r.close,r.press])).toEqual(b.samples.map(r=>[r.tick,r.close,r.press]));
  for(const r of [s,t]){
    expect(r.debits).toEqual([20]);
    expect(r.receipts).toEqual([r.id]);
    expect(r.arm).toBeLessThanOrEqual(SLEEVE.upperArmM+SLEEVE.forearmM);
    expect(r.maxLean).toBeLessThanOrEqual(.261);
    expect(r.after).toBeNull();
    expect(r.loose).toBe(1);
  }
  expect(a.samples.some(r=>r.held===s.id||r.stream===s.id)).toBe(false);
  expect(t.firstHeld!.tick).toBeGreaterThanOrEqual(t.grip);
  expect(t.firstHeld!.tick).toBeLessThan(t.press);
  expect(t.firstUse!.tick).toBeGreaterThanOrEqual(t.press);
  expect(t.held).toBe(t.id);
  expect(t.stream).toBe(t.id);
},160000);
