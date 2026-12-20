// Controller poses only: controllerHands supplies no holds, events or presses.
// A proximity label is not a stream collision. Keep the two readings separate.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type Pose, type Vec3 } from "../../src/core/world";
import { add, dist, len, lerp3, norm, qAxis, qMul, qSlerp, rot, scale, sub } from "../../src/hands/math";
import { graspPose, restPose } from "../../src/hands/poses";
import { REACH } from "../../src/hands/reach";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { controllerHands, GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { tiltOf } from "../../src/scenes/table/glass";
import { mouthOf } from "../../src/scenes/table/peanut";
import { glassUnder, mouthPointOf, POUR } from "../../src/scenes/table/pour";
import { HEAD_REACH_M, manAt } from "../../src/shop/hears";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); }, 60_000);
const state = ({ p, q }: Pose, squeeze: number) => ({
  grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, trigger: 0, squeeze,
});
const blend = (a: Pose, b: Pose, t: number) => ({
  p: lerp3(a.p, b.p, t), q: qSlerp(a.q, b.q, t),
});
const bottle = "whiskey_bottle";
const seat: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const shoulder = shoulderOf("right", config);
const arm = SLEEVE.upperArmM + SLEEVE.forearmM;
const far = arm + REACH.leanMostM - 0.012;
const up: Vec3 = [0, 1, 0];
const clamp = (t: number) => Math.max(0, Math.min(1, t));

it("tracks one flowing bottle across the table without equating proximity with a face hit", () => {
  const n = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const { engine } = n, w = engine.world, shop = n.set.shop.engine();
  const rest = restPose("right", config), other = restPose("left", config);
  let wrist: Pose = rest, squeeze = 0;
  n.setSource(controllerHands(() => {
    const v = sub(wrist.p, shoulder);
    const lean = scale(norm(v), Math.min(REACH.leanMostM, Math.max(0, len(v) - arm + 0.01)));
    return {
      head: { p: add(seat, lean), q: [0, 0, 0, 1] },
      left: state({ p: add(other.p, lean), q: other.q }, 0),
      right: state(wrist, squeeze),
    };
  }, stillInputs(0, config)));
  const step = () => engine.step(1);
  for (let i = 0; i < 910; i++) step();
  const take = graspPose("right", config, tablePort.shape(w, bottle)!);
  // Approach from above, as in tests/controller-pour/served.test.ts.
  // A low approach from rest sweeps through the player's glass.
  const raise = (a: Pose, y: number): Pose => ({ p: add(a.p, [0, y, 0]), q: a.q });
  const go = (end: Pose, ticks: number) => {
    const start = wrist;
    for (let i = 1; i <= ticks; i++) { wrist = blend(start, end, i / ticks); step(); }
  };
  go(raise(rest, 0.35), 24);
  go(raise(take, 0.36), 42);
  go(take, 34);
  go(take, 6);
  squeeze = 1;
  for (let i = 0; i < 30; i++) step();
  const item = w.things.list.find(t => t.id === bottle)!;
  const grip = w.hands.more.right.grabbedAt;
  console.log("TAKE", JSON.stringify({ grip, held: w.hands.right.holds, take, actual: w.hands.right.wrist, bottle: item.p }));
  expect(w.hands.right.holds).toBe(bottle);
  const lift = raise(take, 0.16);
  go(lift, 18);
  const local = w.hands.more.right.thingInHand!;
  const offset = rot(take.q, local.p);
  const axis = norm([offset[0], 0, offset[2]]);
  const aim = (p: Vec3, tip: number): Pose => {
    const d = norm(sub(p, shoulder));
    // Turn the pouring lip out toward the seat instead of keeping the
    // bottle crosswise. Neither the reach nor the permitted lean changes.
    const yaw = Math.atan2(d[0], d[2]) - Math.atan2(axis[0], axis[2]) + 0.85;
    const turn = qMul(qAxis(up, yaw), qAxis(axis, tip));
    return { p: add(shoulder, scale(d, Math.min(far, dist(p, shoulder) - 0.33))), q: qMul(turn, take.q) };
  };
  const men = ["Donnie", "Vince", "Sal"] as const;
  const head = (man: typeof men[number]) => w.men[man].headDrawn!.p;
  const from = [...head("Donnie")] as Vec3, to = [...head("Vince")] as Vec3;
  const flows: number[] = [], spills: number[] = [];
  const segments: { start: number; end: number; heldAt: string | null; nozzleAt: string | null; glass: string | null; sip: boolean; ground: string | null }[] = [];
  let maxArm = 0, maxLean = 0, maxStep = 0, previous = w.hands.right.wrist.p;
  let minSip = Infinity;
  for (let k = 1; k <= 250; k++) {
    const u = clamp((k - 100) / 120);
    const tip = 1.92 * clamp((k - 50) / 24);
    // Sweep along an arc, not a jump across the middle of the table.
    const a = aim(from, tip), b = aim(to, tip);
    const arc = blend(a, b, u);
    const d = norm(sub(arc.p, shoulder));
    arc.p = add(shoulder, scale(d, (1 - u) * dist(a.p, shoulder) + u * dist(b.p, shoulder)));
    wrist = blend(lift, arc, clamp(k / 50));
    step();
    const tick = w.tick - 1, right = w.hands.more.right;
    expect([item.heldBy, w.hands.right.holds, right.grabbedAt]).toEqual(["right", bottle, grip]);
    const lean = sub(w.hands.head.p, seat), actual = w.hands.right.wrist.p;
    maxArm = Math.max(maxArm, dist(actual, add(shoulder, lean)));
    maxLean = Math.max(maxLean, len(lean));
    maxStep = Math.max(maxStep, dist(actual, previous));
    previous = actual;
    if (w.things.happened.some(r => r.what === "spill" && r.id === bottle)) spills.push(tick);
    if (item.data.pourTick !== tick) continue;
    flows.push(tick);
    const held = right.thing!.p, nozzle = mouthPointOf(item);
    const heldAt = manAt(w, held), nozzleAt = manAt(w, nozzle);
    const glass = glassUnder(w.things.list, item, nozzle)?.id ?? null;
    const sip = item.data.sipTick === tick;
    const ground = item.data.wetTick === tick ? String(item.data.wetOn) : null;
    const last = segments.at(-1);
    if (last && last.end + 1 === tick && last.heldAt === heldAt && last.nozzleAt === nozzleAt &&
        last.glass === glass && last.sip === sip && last.ground === ground) last.end = tick;
    else segments.push({ start: tick, end: tick, heldAt, nozzleAt, glass, sip, ground });
    const playerM = dist(nozzle, mouthOf(w));
    minSip = Math.min(minSip, playerM);
    const heads = men.map(man => {
      const p = head(man), delta = sub(nozzle, p);
      return { man, p, centerM: dist(held, p), nozzleM: len(delta), horizontalM: Math.hypot(delta[0], delta[2]), aboveM: delta[1] };
    });
    console.log("FLOW", JSON.stringify({ tick, held, nozzle, tilt: tiltOf(item), heldAt, nozzleAt, heads,
      playerM, glass, pourTo: item.data.pourInTick === tick ? item.data.pourTo : null, sip, ground,
      landing: ground ? [item.data.wetX, item.data.wetY, item.data.wetZ] : null }));
  }
  const events = shop.raisedEvents.filter(e => e.event.startsWith("hands.drink.")).map(e => [e.tick, e.event]);
  const sounds = w.sound.events.filter(e => e.id === "liquid.poured").map(e => [e.tick, e.source]);
  console.log("CROSS", JSON.stringify({ grip, arm, maxArm, maxLean, maxStep, minSip, sipM: POUR.atMouthM,
    proximityM: HEAD_REACH_M, flows: flows.length, spills, segments, events, sounds,
    temper: w.shop.temper, wet: men.map(m => [m, w.shop.marks?.[m]?.wetUntil]) }));
  expect(maxArm).toBeLessThanOrEqual(arm + 1e-6);
  expect(maxLean).toBeLessThanOrEqual(REACH.leanMostM + 1e-6);
  expect(flows.length).toBeGreaterThan(120);
  expect(flows.at(-1)! - flows[0]! + 1).toBe(flows.length);
  expect(segments[0]!.heldAt).toBe("Donnie");
  expect(segments.at(-1)!.heldAt).toBe("Vince");
}, 120_000);
