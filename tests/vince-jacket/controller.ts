// Replayed headset poses, not a hardware claim. No shop presses, named
// holds, forced actions, injected impacts or changes to the live world.
import assert from "node:assert/strict";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type Pose, type Vec3, type World } from "../../src/core/world";
import { add, dist, lerp3, norm, qAxis, qMul, qSlerp, rot, scale, sub } from "../../src/hands/math";
import { graspPose, restPose } from "../../src/hands/poses";
import { HAND } from "../../src/hands/skeleton";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { ballCatchHand } from "../../src/shop/ballback";
import { getHouseCardLayout } from "../../src/shop/card";
import { HAND_LENGTH_M } from "../../src/shop/hears";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, fingerOnCard, indexTipOf } from "../../src/shop/touch";

export function play(watch: (w: World) => void) {
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const w = night.engine.world, init = stillInputs(0, config);
  const wrist: Record<HandSide, Pose> = { left: restPose("left", config), right: restPose("right", config) };
  const right = wrist.right;
  let squeeze = 0, lean: Vec3 = [0, 0, 0];
  const controller = (side: HandSide) => {
    const { p, q } = wrist[side];
    return { joints: null, grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, trigger: 0, squeeze: side === "left" ? squeeze : 0 };
  };
  night.setSource(headsetSource(() => ({
    head: { ...init.head, p: add(init.head.p, lean) }, left: controller("left"), right: controller("right"),
  }), init));
  const reach = { left: 0, right: 0 };
  let head = 0;
  const step = () => {
    night.engine.step();
    const shift = sub(w.hands.head.p, init.head.p);
    head = Math.max(head, Math.hypot(...shift));
    for (const side of ["left", "right"] as const) {
      const shoulder = add(shoulderOf(side, config), shift);
      assert(w.hands[side].tracked);
      reach[side] = Math.max(reach[side], dist(wrist[side].p, shoulder), dist(w.hands[side].wrist.p, shoulder));
    }
  };
  const move = (to: Pose, ticks: number, body = lean) => {
    const from = wrist.left, base = lean;
    for (let i = 1; i <= ticks; ++i) {
      lean = lerp3(base, body, i / ticks);
      wrist.left = { p: lerp3(from.p, to.p, i / ticks), q: qSlerp(from.q, to.q, i / ticks) };
      step();
    }
  };

  // Touch the actual print, then take the ball only after delivery.
  move(wrist.left, 10, [0, 0, -0.1]);
  for (const goal of ["open", "Fun and games", "ball", "buy", "back"]) {
    const face = cardPoseOfWorld(w)!, state = cardStateOfWorld(w);
    const uv = goal === "open" ? [0.5, 0.5, 0.5, 0.5]
      : getHouseCardLayout(state).regions.find(r => r.id === goal || r.kind === goal)!.uv;
    const point = cardPointOfUv(face, (uv[0] + uv[2]) / 2, (uv[1] + uv[3]) / 2);
    const q = qMul(qAxis([0, 0, 1], -0.63), qAxis([1, 0, 0], -0.7));
    const tip = indexTipOf("left", { q, p: [0, 0, 0] }, 0, [0.3, 0.25, 0.3, 0.3, 0.3]);
    const at = (y: number) => ({ p: sub(add(point, rot(face.q, [0, HAND.tipRadius + y, 0])), tip), q });
    move(at(0.055), Math.max(10, Math.ceil(dist(wrist.left.p, at(0.055).p) / 0.02)), [0, 0, -0.26]);
    move(at(0.0002), 8);
    assert(fingerOnCard(w, "left", face, state).touching, goal);
    move(at(0.055), 8);
  }
  move(restPose("left", config), 48, [0, 0, 0]);
  const ball = () => w.things.list.find(b => b.kind === "ball" && b.id.startsWith("bought"));
  const release = 1594, press = 1760, hz = config.clock.tickHz;
  while (w.tick < release - 180 && !ball()?.asleep) step();
  const b = ball();
  assert(b?.asleep);
  const g = graspPose("left", config, tablePort.shape(w, b.id)!), shoulder = shoulderOf("left", config);
  const body = scale(norm(sub(g.p, shoulder)), Math.max(0, dist(g.p, shoulder) - 0.5));
  move({ ...g, p: add(g.p, [0, 0.1, 0]) }, 45, body);
  move(g, 12);
  move(g, 5);
  squeeze = 1;
  move(g, 24);
  assert.equal(w.hands.left.holds, b.id);
  move({ ...g, p: add(g.p, [0, 0.12, 0]) }, 18);
  const origin: Vec3 = [-0.2, 1.12, 0.5], v: Vec3 = [-1.835, 1.55, -1.57];
  const launch = add(w.hands.left.wrist.p, sub(origin, b.p)), front = add(launch, scale(v, 2 / hz));
  move({ p: add(launch, scale(v, -5 / hz)), q: g.q }, 70, [0, 0, 0]);
  while (w.tick < release - 6) step();

  // Fixed room aim, not a wrist snapped to his moving jacket. Close while
  // approaching so no earlier resting pat can cause this interruption.
  const axis = norm(sub([-0.717, 0.986, -0.09], shoulder));
  const hit: number[] = [];
  while (w.tick < 2060) {
    const t = w.tick;
    wrist.left = { p: add(launch, scale(v, Math.min(2, t - release + 1) / hz)), q: g.q };
    if (t >= release) squeeze = 0;
    if (t >= press - 80 && t <= press + 100) {
      const f = Math.min(1, (t - press + 80) / 80, (press + 100 - t) / 80);
      lean = scale(axis, f * 0.425);
      wrist.right = { ...right, p: add(right.p, lean) };
      wrist.left = { q: qSlerp(g.q, qAxis([0, 1, 0], 0.52), f),
        p: lerp3(front, add(shoulder, scale(axis, 0.425 + 0.545)), f) };
      if (t >= press && t < press + 20) squeeze = 1;
    }
    const lapel = w.men.Vince.own?.jacket;
    step();
    if (t === release - 1) assert(b.heldBy === "left" && dist(b.p, origin) < 0.0001);
    if (t === release) assert(b.where === "air" && w.hands.more.left.letGoAt === t);
    if (t === press) assert(lapel && dist(w.hands.more.left.real.p, lapel) < HAND_LENGTH_M);
    if (t >= release) assert(!w.hands.left.holds && !w.hands.right.holds);
    for (const e of w.things.happened) if (e.what === "hit" && e.id === b.id && e.on === "Vince") {
      assert(!ballCatchHand(w, "Vince", e.at));
      hit.push(t);
    }
    assert(!w.shop.ballHeld?.some(h => h.man === "Vince"));
    if (w.tick >= 1609) watch(w);
  }
  assert.deepEqual(hit, [1609]);
  assert.deepEqual(night.set.shop.dispatchedEvents().map(e => [e.raisedTick, e.event]), [
    [30, "buy.card"], [850, "buy.ball"], [1609, "use.ball.hit.vince"], [1760, "hands.jacket.vince"],
  ]);
  assert(head <= 0.45 && Math.max(reach.left, reach.right) <= SLEEVE.upperArmM + SLEEVE.forearmM);
  console.log("controller maxima, metres", { head, ...reach });
}
