import { createHash } from "node:crypto";
import { readTheList } from "../../src/sound/testing/listread";

// @ts-expect-error plain JS mixer
import { mixTake, sourceTrackOf, soundLogOf } from "../../tools/mix.mjs";

import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import { stillInputs, type HandSide, type Pose, type Thing, type Vec3 } from "../../src/core/world";
import { add, lerp3, qMul, qSlerp, rot, sub } from "../../src/hands/math";
import { graspPose, restPose } from "../../src/hands/poses";
import { HAND } from "../../src/hands/skeleton";
import { controllerHand, controllerHands, GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { getHouseCardLayout } from "../../src/shop/card";
import { tapPose } from "../../src/shop/cardhands";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, indexTipOf } from "../../src/shop/touch";

// Stock B16571 controller path. Only samples enter the night, no assignments to world state.
async function record() {
  console.log((await readTheList()).said);
  let lost = false, startTick = -1;
  const states: [number, Pick<typeof w.shop,"bought" | "clipperMotor">][] = [];
  const things: [number, { list: Thing[] }][] = [];
  const night = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const w = night.engine.world, shop = night.set.shop, first = stillInputs(0, config);
  const pose: Record<HandSide, Pose> = { left: restPose("left", config), right: restPose("right", config) };
  const squeeze = { left: 0, right: 0 }, trigger = { left: 0, right: 0 };
  const pad = (s: HandSide) => {
    const { p, q } = pose[s];
    return { grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, trigger: trigger[s], squeeze: squeeze[s] };
  };
  night.setSource(controllerHands(() => ({ head: first.head, left: pad("left"), right: lost ? { ...pad("right"), grip: null } : pad("right") }), first));
  const taps: string[] = [], costs: number[] = [];
  const step = (n = 1) => {
    for (let i = 0; i < n; i++) {
      night.engine.step(1);
      if (startTick >= 0) save();
      if (w.hands.presses.length || w.hands.autoplay) throw Error("unexpected input");
      for (const p of shop.cardTouch().presses) if (!p.startsWith("shop.hover")) taps.push(p);
      for (const e of w.game.happenings) if (e.kind === "money_spent") costs.push(e.dollars);
    }
  };
  const wait = (done: () => boolean) => {
    for (let i = 0; !done() && i < 2400; i++) step();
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
  const cash = w.game.view!.seats.You.dollars;
  tap("shop.card.pick"); tap("shop.category:Bad ideas");
  for (const count of [1, 2]) {
    tap("shop.tile:clippers"); tap("shop.buy"); tap("shop.back");
    wait(() => w.shop.bought.length === count);
  }
  go("left", restPose("left", config), 40);
  expect(costs).toEqual([30, 30]);
  const take = (s: HandSide, id: string, p: Vec3) => {
    const grab = graspPose(s, config, tablePort.shape(w, id)!);
    const over = { p: add(grab.p, [0,.17,0]), q: grab.q };
    go(s, { p: [pose[s].p[0], over.p[1], pose[s].p[2]], q: grab.q }, 30);
    go(s, over, 36); go(s, grab, 24);
    squeeze[s] = 1; step(45);
    expect(w.hands[s].holds, JSON.stringify({ grab, wrist: w.hands[s].wrist, id })).toBe(id);
    go(s, over, 24); go(s, { p, q: grab.q }, 36); step(15);
  };
  const orders = () => w.shop.bought.filter(b => b.item === "clippers").map(b => b.uid);
  const [left, right] = orders();
  expect(new Set(orders()).size).toBe(2);
  take("left", left, [-.29, 1.12, .54]);
  take("right", right, [.29, 1.20, .57]);
  const held = () => [w.hands.left.holds, w.hands.right.holds];
  expect(held()).toEqual([left, right]);
  expect([w.hands.left.gripBlend, w.hands.right.gripBlend]).toEqual([1, 1]);
  expect(w.game.view!.seats.You.dollars).toBe(cash - 60);
  function save() {
    const state = { bought: w.shop.bought, clipperMotor: w.shop.clipperMotor };
    if (JSON.stringify(states.at(-1)?.[1]) !== JSON.stringify(state)) states.push([w.tick-startTick,structuredClone(state)]);
    things.push([w.tick - startTick, {list: structuredClone(w.things.list.filter(t => t.kind === "clippers"))}]);
  }
  startTick = w.tick;
  save();
  function toggle(side:HandSide) {
    const t = w.tick-startTick;
    trigger[side] = 1; step(); trigger[side] = 0; step(10);
    return t;
  }
  toggle("left");
  const switchAt = w.tick-startTick;
  trigger.left = trigger.right = 1; step();
  trigger.left = trigger.right = 0; step(10);
  toggle("left"); // rejoin without stealing the running voice
  const loss = w.tick-startTick;
  lost = true; step(4);
  expect(held()).toEqual([left,null]);
  lost = false; squeeze.right = 0; step(12);
  go("left", { p: [.14, 1.1, .43], q: pose.left.q }, 36);
  step(10);
  const off = toggle("left");
  const restart = toggle("left");
  go("left", { p: [-.28, 1.13, .49], q: pose.left.q }, 36);
  step(8);
  squeeze.left = 0; step(36);
  expect(w.hands.left.holds).toBeNull();
  const sound = w.sound.events.filter(e => e.id === "clip.buzz");
  const takeData = {format:"vr-poker-world-take",startTick,ticks:w.tick-startTick,clock:clockNumbers(config),sound,
    slices:{things,shop:states,hands:[[0,{head:first.head}]]}};
  console.log(JSON.stringify({startTick,taps,costs,switchAt,loss,off,restart,sound,states:states.map(([t,s])=>[t,s.clipperMotor])}));
  expect(sound.map(s=>s.action)).toEqual(["play","stop","play","stop"]);
  expect(sound.slice(0,3).map(s=>s.tick-startTick)).toEqual([0,off,restart]);
  expect(w.sound.events.filter(e=>e.id === "clip.cut")).toHaveLength(0);
  return {takeData,switchAt,loss,off,restart,left,right};
}

type Pair = {left: Float32Array,right:Float32Array};
const hash = (p:Pair) => createHash("sha256").update(p.left).update(p.right).digest("hex");
const mix = (t:object) => mixTake(t,config,{shipped:true,reverb:false});
function share(p:Pair,i:number) {
  const stride = 48000/config.clock.tickHz;
  const power = (x:Float32Array) => x.subarray(i*stride,(i+1)*stride).reduce((s,v)=>s+v*v,0);
  const l=power(p.left),r=power(p.right);
  return (r-l)/(r+l);
}

it("one motor through opposing toggles and tracking loss, then switch off, restart and release", async () => {
  const {takeData:t,switchAt,loss,off,restart,left,right} = await record();
  const before = JSON.stringify(t), rows = soundLogOf(t);
  const pcm = mix(t), fixed = mix({...t,slices:{...t.slices,shop:[]}});
  const ticks = [6,switchAt+6,loss-4,loss+6,off-5,restart+5,rows[3].tick-6];
  const shares = ticks.map(i=>share(pcm,i)), stale = ticks.map(i=>share(fixed,i));
  console.log(JSON.stringify({ticks,shares,stale,pcm:hash(pcm),fixed:hash(fixed),plays:pcm.played.length}));
  expect(pcm.used["sound|clip.buzz|0"].road).toBe("shipped");
  expect(pcm.played).toHaveLength(2);
  expect.soft(shares.map(Math.sign)).toEqual([-1,1,1,-1,1,1,-1]);
  expect.soft(stale.map(Math.sign)).toEqual([-1,-1,-1,-1,-1,1,1]);
  expect.soft(hash(pcm)).not.toBe(hash(fixed));
  for (const n of [0,2]) {
    const play = rows[n], stop = rows[n+1], track = sourceTrackOf(t)(play);
    let worst = 0;
    for (let i=play.tick;i<=stop.tick+stop.fadeTicks;i++) {
      const j = Math.min(i,stop.tick-1);
      const id = j>switchAt && j<=loss ? right : left;
      const target = j===play.tick ? play.at : t.slices.things[j]![1].list.find(x=>x.id===id)!.p;
      const got = track?.at(i,stop.tick) ?? play.at;
      worst = Math.max(worst,Math.hypot(...got.map((v:number,k:number)=>v-target[k])));
    }
    console.log("motor",play.tick,stop.tick,"max error",worst);
    expect.soft(worst).toBe(0);
  }
  expect(JSON.stringify(t)).toBe(before);
},120000);
