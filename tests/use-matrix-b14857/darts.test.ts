// B14857. Adapt the real controller path in tests/loose-cracker/flight.test.ts to a paid three-dart order.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type ThingHappening, type Pose, type Vec3 } from "../../src/core/world";
import { add, sub, dist, scale, norm, lerp3, qSlerp, rot, qMul, qAxis } from "../../src/hands/math";
import { FLIGHT_SECONDS } from "../../src/shop/hears";
import { HAND } from "../../src/hands/skeleton";
import { cardPoseOfWorld, cardStateOfWorld, cardPointOfUv, indexTipOf, fingerOnCard } from "../../src/shop/touch";
import { getHouseCardLayout } from "../../src/shop/card";
import { graspPose, restPose } from "../../src/hands/poses";
import { SLEEVE, shoulderOf } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

// Simulated controller samples through the house card, grips, table physics and shop; no press or direct world writes.
const play = (mode: "hold" | "throw" | "second") => {
  const side = "right";
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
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

  const contacts: (ThingHappening & { tick: number })[] = [];
  const receipts: unknown[] = [], changes: unknown[] = [], caught = new Set<string>();
  let last: string | null = null, peakStep = 0, extent = 0, peakHead = 0, tracking = true, measure = false;
  const hz = config.clock.tickHz, shoulder = shoulderOf("left", config);
  const step = (n: number) => {
    for (let i = 0; i < n; i++) {
      const tick = w.tick;
      engine.step(1);
      for (const h of w.things.happened) if (h.id.startsWith("bought.") && h.speed > 0) contacts.push({ ...h, tick });
      for (const s of w.shop.spends) receipts.push([s.what, s.stacks, s.to]);
      for (const d of w.shop.dartHeld ?? []) caught.add(d.id);
      const h = w.hands.left;
      if (last !== h.holds) { last = h.holds; changes.push([tick, last]); }
      if (measure) {
        tracking &&= h.tracked && !w.hands.more.left.recovering;
        extent = Math.max(extent,dist(add(shoulder, lean),wrist.left.p));
      }
    }
  };
  const move = (s: HandSide, to: Pose, n: number, body = lean) => {
    const from = wrist[s], base = lean;
    for (let i = 1; i <= n; i++) {
      const old = wrist.left.p, prev = lean;
      lean = lerp3(base, body, i / n);
      wrist[s] = { p: lerp3(from.p, to.p, i / n), q: qSlerp(from.q, to.q, i / n) };
      if (measure) {
        peakStep = Math.max(peakStep,dist(old,wrist.left.p));
        peakHead = Math.max(peakHead,dist(prev,lean));
      }
      step(1);
    }
  };
  move(side, wrist[side], 30, [0, 0, -0.26]);
  for (const goal of ["open", "Fun and games", "darts", "buy", "back"]) {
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
  const darts = () => w.things.list.filter(t => t.kind === "dart" && t.data.bought === "bought.1");
  for (let i = 0; i < 2400 && !(darts().length === 3 && darts().every(t => t.asleep)); i++) step(1);
  expect(receipts).toEqual([["darts",2,"house"]]);
  expect(darts().map(t => [t.asleep,t.owner])).toEqual(Array(3).fill([true,"You"]));
  move("right",restPose("right",config),40);
  const pose = (id: string) => graspPose("left", config, tablePort.shape(w,id)!);
  const leanTo = (p: Vec3) => scale(norm(sub(p,shoulder)),Math.max(0,dist(p,shoulder)-0.49));
  const order = darts().sort((a,b) => a.p[0] - b.p[0]);
  const g = pose(order[0]!.id);
  move("left",{ ...g,p:add(g.p,[0,0.08,0]) },48,leanTo(g.p));
  move("left",g,12); step(5);
  trigger.left = 1; step(20);
  const a = darts().find(t => t.id === w.hands.left.holds);
  expect(a, JSON.stringify({changes, order:order.map(t=>[t.id,t.p]), g})).toBeDefined();
  const id = a!.id;
  const start: Pose = { q:g.q,p:[-0.08,1.03,0.62] };
  move("left",start,36,[0,0,-0.22]); step(6);
  expect(w.hands.left.holds).toBe(id);
  expect(w.hands.left.gripBlend).toBe(1);
  const b = darts().filter(t=>t.id!==id).sort((u,v)=>dist(pose(u.id).p,shoulder)-dist(pose(v.id).p,shoulder))[0]!;
  const spare = pose(b.id);
  const before = w.shop.temper.Sal;
  measure = true;
  move("left",{ ...start,p:add(start.p,[0.02,0.18,-0.2]) },4);
  const launch = w.tick;
  if (mode !== "hold") trigger.left = 0;
  step(1);
  const v = [...a!.v], from = [...a!.p];
  let other: string | null = null, second: number | null = null, blend = 0;
  if (mode !== "hold") {
    expect(w.hands.more.left).toMatchObject({ lastHeld:id, letGoAt:launch });
    expect(a!.where).toBe("air");
    // Identical return path and tracking in both throw runs. Only close on another dart in the second.
    move("left",spare,12,leanTo(spare.p)); step(2);
    if (mode === "second") trigger.left = 1;
    step(7);
    other = w.hands.left.holds;
    blend = w.hands.left.gripBlend;
    if (mode === "second") second = w.tick;
    trigger.left = 0; step(1);
  }
  const lastRelease = [w.hands.more.left.lastHeld,w.hands.more.left.letGoAt];
  step(90);
  const hit = contacts.find(h=>h.id===id && h.what==="hit" && h.on==="Sal" && h.tick>=launch);
  const heard = night.set.shop.heardByHands().filter(e=>e.tick>=launch && e.by==="throw");
  const events = night.set.shop.dispatchedEvents().filter(e=>e.event.startsWith("use.darts.") && e.raisedTick>=launch);
  const sound = w.sound.events.filter(e=>e.tick>=launch && (e.id==="catch.palm" || e.id==="darts.bounce")).map(e=>[e.tick,e.id,e.source]);
  console.log("B14857", JSON.stringify({mode,receipts,id,launch,from,v,spare,changes,other,blend,second,lastRelease,
    extent,peakStep,peakHead,tracking,contacts:contacts.filter(h=>h.tick>=launch).slice(0,8),hit,heard,events,sound,
    caught:[...caught],before,after:w.shop.temper.Sal,where:a!.where}));
  expect(tracking).toBe(true);
  expect(extent).toBeLessThanOrEqual(SLEEVE.upperArmM+SLEEVE.forearmM+0.000002);
  expect(peakStep).toBeLessThanOrEqual(0.08);
  if (mode==="hold") {
    expect(w.hands.left.holds).toBe(id);
    expect(hit).toBeUndefined();
    expect(heard).toEqual([]);
    expect(events).toEqual([]);
    expect(w.shop.temper.Sal).toBe(before);
    return;
  }
  if (mode==="second") {
    expect(darts().map(t=>t.id)).toContain(other);
    expect(other).not.toBe(id);
    expect(lastRelease).toEqual([other,second]);
    expect(contacts.some(h=>h.tick>=launch && h.id!==id && h.what==="hit" && h.on==="Sal")).toBe(false);
  } else expect(lastRelease).toEqual([id,launch]);
  expect(hit).toBeDefined();
  expect(hit!.tick).toBeGreaterThan(second ?? launch);
  expect(hit!.tick-launch).toBeLessThanOrEqual(FLIGHT_SECONDS*hz);
  return {id,launch,v,from,hit,heard,events,sound,before,after:w.shop.temper.Sal};
};
function answer(r: NonNullable<ReturnType<typeof play>>) {
  expect(r.heard).toEqual([{tick:r.hit!.tick,by:"throw",what:"darts.throw_at_man"}]);
  expect(r.events.map(e=>e.event)).toEqual(["use.darts.hit.sal"]);
  expect(r.events[0]!.givenTick).not.toBeNull();
  expect(r.sound.filter(s=>s[2]==="Sal")).toHaveLength(1);
  expect(r.after).toBe(r.before+1);
}
let control: ReturnType<typeof play>;
it("no throw: the paid dart stays in the hand and raises no hit",()=>{ play("hold"); },60000);
it("single throw: a table hit on Sal is heard and answered",()=>{
  control = play("throw");
  answer(control!);
},60000);
it("same flight: a later release by the same hand cannot erase the first dart",()=>{
  const r = play("second")!;
  expect(control).toBeDefined();
  expect([r.id,r.launch,r.v,r.from,r.hit]).toEqual([control!.id,control!.launch,control!.v,control!.from,control!.hit]);
  answer(r);
},60000);
