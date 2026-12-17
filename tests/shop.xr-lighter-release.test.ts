import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource } from "../src/core/headset";
import { stillInputs, type HandSide, type Pose, type Vec3 } from "../src/core/world";
import { add, sub, dist, scale, norm, lerp3, qSlerp, rot, qMul, qAxis } from "../src/hands/math";
import { HAND } from "../src/hands/skeleton";
import { cardPoseOfWorld, cardStateOfWorld, cardPointOfUv, indexTipOf, fingerOnCard } from "../src/shop/touch";
import { getHouseCardLayout } from "../src/shop/card";
import { graspPose, restPose } from "../src/hands/poses";
import { shoulderOf } from "../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

// A live night with the page's timings. No shop presses, synthetic holds, or forced use.
beforeAll(async () => { console.log((await readTheList()).said); });

const play = (side: HandSide, bought: boolean) => {
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, init = stillInputs(0, config);
  const wrist: Record<HandSide, Pose> = { left: restPose("left", config), right: restPose("right", config) };
  const squeeze = { left: 0, right: 0 }, trigger = { left: 0, right: 0 };
  let lean: Vec3 = [0, 0, 0], lost = false;
  const hand = (s: HandSide) => {
    const { p, q } = wrist[s];
    return { joints: null, grip: lost && s === side ? null : { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, squeeze: squeeze[s], trigger: trigger[s] };
  };
  night.setSource(headsetSource(() => ({ head: { ...init.head, p: add(init.head.p, lean) }, left: hand("left"), right: hand("right") }), init));
  const move = (s: HandSide, to: Pose, n: number, body = lean) => {
    const from = wrist[s], base = lean;
    for (let i = 1; i <= n; i++) {
      lean = lerp3(base, body, i / n);
      wrist[s] = { p: lerp3(from.p, to.p, i / n), q: qSlerp(from.q, to.q, i / n) };
      engine.step(1);
    }
  };
  let id = "lighter";
  if (bought) {
    move(side, wrist[side], 30, [0, 0, -0.26]);
    for (const goal of ["open", "lighter", "buy", "back"]) {
      const face = cardPoseOfWorld(w)!, state = cardStateOfWorld(w);
      const uv = goal === "open" ? [0.5, 0.5, 0.5, 0.5] : getHouseCardLayout(state).regions.find(r => r.id === goal || r.kind === goal)!.uv;
      const point = cardPointOfUv(face, (uv[0] + uv[2]) / 2, (uv[1] + uv[3]) / 2);
      const q = qMul(qAxis([0, 0, 1], side === "left" ? -0.63 : 0.63), qAxis([1, 0, 0], -0.70));
      const tip = indexTipOf(side, { q, p: [0, 0, 0] }, 0, [0.3, 0.25, 0.3, 0.3, 0.3]);
      const at = (y: number) => ({ p: sub(add(point, rot(face.q, [0, HAND.tipRadius + y, 0])), tip), q });
      move(side, at(0.055), Math.max(10, Math.ceil(dist(wrist[side].p, at(0.055).p) / 0.02)));
      move(side, at(0.0002), 8);
      expect(fingerOnCard(w, side, face, state).touching).toBe(true);
      move(side, at(0.055), 8);
    }
    const delivery = () => w.things.list.find(t => t.kind === "lighter" && t.id.startsWith("bought"));
    for (let i = 0; i < 2400 && !delivery()?.asleep; i++) engine.step(1);
    expect(w.shop.bought.map(b => b.item)).toEqual(["lighter"]);
    expect(delivery()?.asleep).toBe(true);
    id = delivery()!.id;
  } else engine.step(60);

  const take = (s: HandSide, target: string) => {
    const g = graspPose(s, config, tablePort.shape(w, target)!), shoulder = shoulderOf(s, config);
    const body = scale(norm(sub(g.p, shoulder)), Math.max(0, dist(g.p, shoulder) - 0.5));
    move(s, { ...g, p: add(g.p, [0, 0.1, 0]) }, 45, body);
    move(s, g, 12);
    engine.step(5);
    squeeze[s] = 1;
    engine.step(24);
    expect(w.hands[s].holds).toBe(target);
    expect(w.hands[s].gripBlend).toBe(1);
    move(s, { ...g, p: add(g.p, [0, 0.12, 0]) }, 18);
    engine.step(10);
    expect(w.shop.lighterLit).not.toBe(true);
    return g;
  };
  const start = take(side, id);
  return { engine, w, id, squeeze, trigger, take, lose: () => { lost = true; },
    lower: () => { move(side, start, 18); engine.step(12); },
    park: () => move(side, { ...start, p: add(shoulderOf(side, config), [0, -0.15, -0.18]) }, 48) };
};

for (const side of ["right", "left"] as const) for (const bought of [false, true]) {
  const ways = bought ? ["next", "second"] as const : ["next", "second", "trigger up", "grip up", "lost", "place", "no flick"] as const;
  for (const way of ways) it(`${side} ${bought ? "bought" : "table"} lighter: ${way}`, () => {
    const { engine, w, id, squeeze, trigger, lose, lower } = play(side, bought);
    if (way === "place") lower();
    const flick = way !== "no flick";
    trigger[side] = flick ? 1 : 0;
    engine.step(1);
    const at = w.tick;
    expect(w.hands[side].holds).toBe(id);
    expect(w.shop.lighterLit === true).toBe(flick);
    // Either button alone keeps the actual grip. Only the release of the thing shuts it.
    if (way === "trigger up") trigger[side] = 0;
    if (way === "grip up") squeeze[side] = 0;
    const wait = way === "second" ? 1 : way === "trigger up" || way === "grip up" ? 11 : 0;
    for (let i = 0; i < wait; i++) {
      engine.step(1);
      expect(w.hands[side].holds).toBe(id);
      expect(w.shop.lighterLit).toBe(true);
    }
    if (way === "lost") lose();
    else trigger[side] = squeeze[side] = 0;
    let out = -1, off = -1;
    for (let i = 0; i < 120; i++) {
      engine.step(1);
      if (out < 0 && !w.hands[side].holds) out = w.tick;
      if (off < 0 && !w.shop.lighterLit) off = w.tick;
    }
    const item = w.things.list.find(t => t.id === id)!;
    console.log("XR-LIGHTER", JSON.stringify({ side, id, way, at, out, off, end: w.tick, lit: w.shop.lighterLit, where: item.where, asleep: item.asleep, held: item.heldBy }));
    if (way !== "lost") expect(out).toBe(at + wait + 1);
    expect(out).toBeGreaterThan(at);
    expect(item.heldBy).toBeNull();
    expect(item.asleep).toBe(true);
    expect(item.where).toBe("table");
    expect(off >= out && off <= out + 3, "lid closes within three ticks of release (shop.lightershut)").toBe(true);
    expect(w.shop.lighterLit).not.toBe(true);
  }, 30000);
}

for (const drop of ["left", "right"] as const) it(`only the left lighter was flicked; release the ${drop} one first`, () => {
  const { engine, w, id, trigger, squeeze, take, park } = play("left", true);
  park();
  take("right", "lighter");
  expect(w.hands.left.holds).toBe(id);
  trigger.left = 1;
  engine.step(1);
  trigger.left = 0;
  engine.step(12);
  expect(w.shop.lighterLit).toBe(true);
  squeeze[drop] = 0;
  engine.step(4);
  const other = drop === "left" ? "right" : "left";
  expect(w.hands[drop].holds).toBeNull();
  expect(w.hands[other].holds).toBe(other === "left" ? id : "lighter");
  console.log("XR-TWO", JSON.stringify({ drop, tick: w.tick, lit: w.shop.lighterLit }));
  expect(w.shop.lighterLit).toBe(drop !== "left");
  squeeze[other] = 0;
  engine.step(4);
  expect(w.shop.lighterLit).not.toBe(true);
}, 30000);
