import { createHash } from "node:crypto";
import { readTheList } from "../../src/sound/testing/listread";
import { SPRAY_EMIT_SECONDS } from "../../src/shop/stream";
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
    tap("shop.tile:hairspray"); tap("shop.buy"); tap("shop.back");
    wait(() => w.shop.bought.length === count);
  }
  go("left", restPose("left", config), 40);
  expect(costs).toEqual([20, 20]);
  const take = (s: HandSide, id: string, p: Vec3) => {
    const grab = graspPose(s, config, tablePort.shape(w, id)!);
    const over = { p: add(grab.p, [0,.17,0]), q: grab.q };
    go(s, { p: [pose[s].p[0], over.p[1], pose[s].p[2]], q: grab.q }, 30);
    go(s, over, 36); go(s, grab, 24);
    squeeze[s] = 1; step(45);
    expect(w.hands[s].holds, JSON.stringify({ grab, wrist: w.hands[s].wrist, id })).toBe(id);
    go(s, over, 24); go(s, { p, q: grab.q }, 36); step(15);
  };
  const orders = () => w.shop.bought.filter(b => b.item === "hairspray").map(b => b.uid);
  const [left, right] = orders();
  expect(new Set(orders()).size).toBe(2);
  take("left", left, [-.29, 1.12, .54]);
  take("right", right, [.29, 1.20, .57]);
  const held = () => [w.hands.left.holds, w.hands.right.holds];
  expect(held()).toEqual([left, right]);
  expect([w.hands.left.gripBlend, w.hands.right.gripBlend]).toEqual([1, 1]);
  expect(w.game.view!.seats.You.dollars).toBe(cash - 40);
  function save() {
    things.push([w.tick - startTick, {list: structuredClone(w.things.list.filter(t => t.kind === "hairspray"))}]);
  }
  const burst = Math.round(SPRAY_EMIT_SECONDS * config.clock.tickHz);
  startTick = w.tick;
  save();
  trigger.left = 1; step(burst + 6);
  go("left", { p: [.09, 1.11, .42], q: pose.left.q }, 28);
  trigger.right = 1; step(burst + 8);
  const handoff = w.tick;
  trigger.left = 0; step(5);
  go("left", { p: [-.31, 1.1, .54], q: pose.left.q }, 24);
  go("right", { p: [-.10, 1.18, .46], q: pose.right.q }, 30);
  step(8);
  const loss = w.tick;
  lost = true; step(3);
  lost = false; trigger.right = 0; step(18);
  trigger.left = 1; step(burst + 10);
  const stop = w.tick;
  trigger.left = 0; step(10);
  const sound = w.sound.events.filter(e => e.id === "spray.stream");
  const a = "thing:" + left, b = "thing:" + right;
  console.log(JSON.stringify({startTick, costs, taps, handoff, loss, stop, sound}));
  expect(sound.map(r => [r.tick, r.action, r.source])).toEqual([
    [startTick + burst,"play",a], [handoff,"stop",a], [handoff,"play",b], [loss,"stop",b],
    [loss + 21 + burst,"play",a], [stop,"stop",a],
  ]);
  return { format:"vr-poker-world-take", startTick, ticks:w.tick-startTick, clock:clockNumbers(config), sound,
    slices:{things,hands:[[0,{head:first.head}]]} };
}

type Ears = {left: Float32Array, right: Float32Array};
const hash = (m:Ears) => createHash("sha256").update(m.left).update(m.right).digest("hex");
const mix = (take:object) => mixTake(take,config,{shipped:true,reverb:false});
const distance = (a:number[],b:number[]) => Math.hypot(...a.map((v,k) => v-b[k]!));

it("tracks two controller-bought cans by order through transfer, tracking loss and a fresh squeeze", async () => {
  const t = await record(), original = structuredClone(t);
  const rows = soundLogOf(t), make = sourceTrackOf(t);
  const result = mix(t), fixed = hash(mix({...t,slices:{...t.slices,things:[]}}));
  expect(result.used["sound|spray.stream|"+rows[0].take].road).toBe("shipped");
  const steady = structuredClone(t);
  for (const n of [0,2,4]) {
    const r = rows[n], end = rows[n+1].tick, id = r.source.slice(6), track = make(r);
    const owner = (i:number) => t.slices.things[i]![1].list.find(x => x.id === id)!;
    const error:number[] = [], travel:number[] = [];
    for (let i=r.tick; i<=end+2; i++) {
      const p = i === r.tick ? r.at : owner(Math.min(i,end-1)).p;
      if (i > r.tick && i < end) {
        expect(owner(i)).toMatchObject({kind:"hairspray",where:"hand",owner:"You",data:{bought:id,item:"hairspray"}});
        steady.slices.things[i]![1].list.find(x => x.id === id)!.p = [...r.at] as Vec3;
      }
      error.push(distance(track?.at(i,end) ?? r.at,p));
      travel.push(distance(p,r.at));
    }
    console.log(JSON.stringify({id,play:r.tick,end,at:r.at,last:owner(end-1).p,travel:Math.max(...travel),error:Math.max(...error)}));
    if (n < 4) expect(Math.max(...travel)).toBeGreaterThan(.12);
    expect.soft(Math.max(...error)).toBe(0);
    expect.soft(track).not.toBeNull();
  }
  const pcm = hash(result), still = mix(steady), stationary = hash(still);
  const shares = (m:Ears) => [rows[0].tick+3,rows[1].tick-5,rows[2].tick+7,rows[3].tick-4,rows[4].tick+4].map(i => {
    const stride = m.left.length/t.ticks;
    const power = (x:Float32Array) => x.subarray(i*stride,(i+1)*stride).reduce((sum,v) => sum + v*v,0);
    const l = power(m.left), r = power(m.right);
    return (r-l)/(r+l);
  });
  console.log(JSON.stringify({pcm,fixed,stationary,voices:result.played.length,moving:shares(result),still:shares(still)}));
  expect(result.played).toHaveLength(3);
  expect(shares(result).map(Math.sign)).toEqual([-1,1,1,-1,-1]);
  expect(shares(still).map(Math.sign)).toEqual([-1,-1,1,1,-1]);
  expect(stationary).toBe(fixed);
  expect.soft(pcm).not.toBe(fixed);
  expect(t).toEqual(original);
  const r = rows[0], end = rows[1].tick, id = r.source.slice(6);
  for (const patch of [{source:"hairspray"},{source:"thing:bogus"},{action:"stop"},{kind:"music"},{loop:false},{key:"other"},{id:"spray.burst"}])
    expect(make({...r,...patch})).toBeNull();
  const bad = structuredClone(t);
  const base = r.tick + 10;
  for (let i=1;i<=10;i++) {
    const list = bad.slices.things[base+i]![1].list, can = list.find(x => x.id === id)!;
    if (i===1) can.p[0] = NaN;
    if (i===2) list.push(structuredClone(can));
    if (i===3) can.kind = "die";
    if (i===4) can.data.bought = "bought.999";
    if (i===5) can.where = "away";
    if (i===6) can.data.broken = true;
    if (i===7) list.splice(list.indexOf(can),1);
    if (i===8) can.heldBy = null;
    if (i===9) can.owner = "Sal";
    if (i===10) can.data.item = "extinguisher";
  }
  const path = sourceTrackOf(bad)(r);
  const at = (i:number) => t.slices.things[i]![1].list.find(x => x.id === id)!.p;
  expect(path.at(r.tick,end)).toEqual(r.at);
  expect(path.at(base,end)).toEqual(at(base));
  for (let i=1;i<=10;i++) expect(path.at(base+i,end)).toEqual(at(base));
  expect(path.at(base+11,end)).toEqual(at(base+11));
  expect(make({...r,tick:-5}).at(base,end)).toEqual(at(base));
  path.set({...r,action:"set",source:rows[2].source,at:rows[2].at});
  expect(path.at(base+12,end)).toEqual(at(base+12));
}, 150000);
