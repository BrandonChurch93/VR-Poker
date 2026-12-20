import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type Thing, type Pose, type Vec3 } from "../../src/core/world";
import { add, sub, dot, dist, scale, norm, lerp3, qSlerp, rot, qMul, qAxis } from "../../src/hands/math";
import { HAND } from "../../src/hands/skeleton";
import { cardPoseOfWorld, cardStateOfWorld, cardPointOfUv, indexTipOf, fingerOnCard } from "../../src/shop/touch";
import { getHouseCardLayout } from "../../src/shop/card";
import { graspPose, restPose } from "../../src/hands/poses";
import { shoulderOf } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";
import { checkGuards, checkReturn } from "./guards";
import { available, supported } from "../../src/scenes/table/mounted/target";
import { rocketPoseAt, shopRocketOf } from "../../src/shop/rocket";
import { KINDS } from "../../src/scenes/table/kinds";

beforeAll(async () => { console.log((await readTheList()).said); });

// Simulated controller samples through the house card, grips, table physics and shop; no press or direct world writes.
it.each([0, 0.08])("held rocket vs thrown die, lateral launch offset %f m", offset => {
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

  const step = (n: number) => { for (let i = 0; i < n; i++) engine.step(1); };
  const move = (s: HandSide, to: Pose, n: number, body = lean) => {
    const from = wrist[s], base = lean;
    for (let i = 1; i <= n; i++) {
      lean = lerp3(base, body, i / n);
      wrist[s] = { p: lerp3(from.p, to.p, i / n), q: qSlerp(from.q, to.q, i / n) };
      step(1);
    }
  };
  move(side, wrist[side], 30, [0, 0, -0.26]);
  for (const goal of ["open", "Bad ideas", "bottle_rocket", "buy", "back"]) {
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
  const delivery = () => w.things.list.find(t => t.kind === "bottle_rocket" && t.id.startsWith("bought"));
  for (let i = 0; i < 2400 && !delivery()?.asleep; i++) engine.step(1);
  expect(w.shop.bought.map(b => b.item)).toEqual(["bottle_rocket"]);
  expect(delivery()?.asleep).toBe(true);

  const die = w.things.list.find(t => t.id === "dice.1")!;
  const lighter = w.things.list.find(t => t.kind === "lighter")!, rocket = delivery()!;
  const grab = (s: HandSide, t: Thing) => {
    const g = graspPose(s, config, tablePort.shape(w, t.id)!), shoulder = shoulderOf(s, config);
    const body = scale(norm(sub(g.p, shoulder)), Math.max(0, dist(g.p, shoulder) - 0.5));
    move(s, { ...g, p: add(g.p, [0, 0.14, 0]) }, 55, body);
    move(s, g, 15);
    step(5);
    squeeze[s] = 1;
    step(22);
    expect(w.hands[s].holds).toBe(t.id);
  };
  const put = (s: HandSide, t: Thing, p: Vec3, n: number) =>
    move(s, { ...wrist[s], p: add(wrist[s].p, sub(p, t.p)) }, n);

  grab("right", die);
  move("right", { ...wrist.right, p: [0.24, 1.24, 0.32] }, 35, [0.05, 0, -0.36]);
  step(6);
  put("right", die, [0.25, 1.23, 0.18], 18);
  step(5);
  move("right", { ...wrist.right, p: add(wrist.right.p, [0.048, 0.012, -0.090]) }, 4);
  squeeze.right = 0;
  step(1);
  expect(die.where).toBe("air");
  expect(die.v[2]).toBeLessThan(-1);
  move("right", restPose("right", config), 44, [0, 0, -0.18]);
  step(140);
  expect(die).toMatchObject({ owner: "You", where: "floor", asleep: true });
  expect(available(w, die) && supported(die)).toBe(true);
  const home = structuredClone(die);
  // Same throw and grips in both runs. Only move the ignition point, not the obstruction.
  const start: Vec3 = [-0.246 + offset, 1.11, 0.45];
  grab("right", lighter);
  move("right", { ...wrist.right, p: [0.30, 1.19, 0.58] }, 35, [0, 0, -0.21]);
  grab("left", rocket);
  move("left", { ...wrist.left, p: [-0.18, 1.14, 0.47] }, 41, [0, 0, -0.24]);
  step(6);
  put("left", rocket, start, 32);
  step(6);
  put("left", rocket, start, 8);
  step(6);
  put("right", lighter, add(start, [0.115, 0.035, 0]), 36);
  step(7);
  expect(xr.kinds()).toEqual({ left: "controller", right: "controller" });
  expect([rocket.heldBy, lighter.heldBy]).toEqual(["left", "right"]);
  expect(shopRocketOf(w)).toBeNull();
  const protectedState = () => ({
    things: w.things.list.filter(t => ["card", "stack", "bill", "roll", "keys"].includes(t.kind))
      .map(({ id, owner, where, p, q }) => ({ id, owner, where, p, q })),
    dollars: w.game.view!.seats.You.dollars, pending: w.game.pending, temper: w.shop.temper,
  });
  const before = structuredClone(protectedState());
  trigger.right = 1;
  step(3);
  const r = shopRocketOf(w)!;
  expect(r.thing).toBe(rocket.id);
  expect(r.mounted).toBeUndefined();
  expect(w.hands.left.holds).toBeNull();
  expect(rocket.where).toBe("away");
  expect(dist(r.from.p, start)).toBeLessThan(1e-5);
  // Independent witness: entire bounding sphere of the die fits within the flying box.
  const at = r.until - 2, a = rocketPoseAt(r, at), delta = sub(home.p, a.p);
  const axes: Vec3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const local = axes.map(v => dot(rot(a.q, v), delta));
  expect(a.phase).toBe("flight");
  if (!offset) expect(local.every((x, i) => Math.abs(x) + Math.hypot(...KINDS.die.size) / 2 < KINDS.bottle_rocket.size[i] / 2)).toBe(true);
  else expect(Math.hypot(local[1], local[2])).toBeGreaterThan(0.05);
  const kicks: number[] = [];
  const contacts: number[] = [];
  const receipts: number[] = [];
  while (w.tick <= r.until + 180) {
    const asleep = die.asleep, tick = w.tick;
    if (tick <= at) expect(die.p).toEqual(home.p);
    if (tick === at && !offset) checkGuards(structuredClone(w), die.id);
    step(1);
    if (w.shop.heldImpact?.pending.length) contacts.push(tick);
    if (w.things.mountedReadTick === tick - 1) receipts.push(tick);
    if (asleep && !die.asleep) kicks.push(tick);
    expect(w.shop.mountedImpact).toBeUndefined();
  }
  const events = night.set.shop.dispatchedEvents().map(e => e.event).filter(e => e.startsWith("use.bottle_rocket."));
  console.log({ offset, home: home.p, since: r.since, at, local, contacts, receipts, kicks, moved: dist(home.p, die.p), events });
  expect(events).toEqual(["use.bottle_rocket.launch", "use.bottle_rocket.spent"]);
  expect(protectedState()).toEqual(before);
  expect(die.asleep).toBe(true);
  expect(kicks).toEqual(offset ? [] : [at + 1]);
  expect(receipts).toEqual(kicks);
  expect(contacts).toEqual(offset ? [] : [at]);
  expect(w.shop.heldImpact).toBeUndefined();
  if (offset) {
    expect(die.p).toEqual(home.p);
    expect(w.things.mountedReturns).toBeUndefined();
  } else {
    expect(dist(home.p, die.p)).toBeGreaterThan(0.10);
    expect(w.things.mountedReturns?.map(h => h.id)).toEqual([die.id]);
    checkReturn(structuredClone(w), home);
  }
});
