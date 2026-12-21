// No injected presses or holds. One controller uses the card; the other keeps the clippers.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type Pose, type Vec3, type HandSide } from "../../src/core/world";
import { add, sub, scale, dist, norm, lerp3, qConj, qSlerp, qMul, qAxis, rot, dot, cross } from "../../src/hands/math";
import { graspPose, restPose } from "../../src/hands/poses";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { cardPoseOfWorld, cardStateOfWorld, cardPointOfUv, indexTipOf, fingerOnCard } from "../../src/shop/touch";
import { getHouseCardLayout } from "../../src/shop/card";
import { HAND } from "../../src/hands/skeleton";
import { CLIPPERS_BLADE_M } from "../../src/shop/hears";
import { watch } from "./watch";
import { afterEach, vi } from "vitest";

// Controller input builder from the stock witness (blob 7a40285300a542cc736413e418e393ee7b5f77c3,
// lines 20–91), early mode only. Nothing from the other three modes is run.
afterEach(() => { vi.restoreAllMocks(); });
for (const side of ["right", "left"] as const) {
  it("synchronised work-reader history / " + side, () => {
    const finish = watch(side);
    const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
    const { engine } = night, w = engine.world, init = stillInputs(0, config);
    const other = side === "left" ? "right" : "left", shoulder = shoulderOf(side, config);
    const wrist: Record<HandSide, Pose> = { left: restPose("left", config), right: restPose("right", config) };
    let lean: Vec3 = [0, 0, 0], trigger = 0, squeeze = 0;
    const hand = (s: HandSide) => {
      const { p, q } = wrist[s];
      return { joints: null, grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, squeeze: s === side ? squeeze : 0, trigger: s === side ? trigger : 0 };
    };
    night.setSource(headsetSource(() => ({ head: { ...init.head, p: add(init.head.p, lean) }, left: hand("left"), right: hand("right") }), init));
    let arm = 0, stride = 0, headTravel = 0;
    const step = (count = 1) => {
      for (let j = 0; j < count; j++) {
        const prev = { left: w.hands.left.wrist.p, right: w.hands.right.wrist.p };
        engine.step(1);
        const delta = sub(w.hands.head.p, init.head.p);
        headTravel = Math.max(headTravel, dist(w.hands.head.p, init.head.p));
        for (const s of ["left", "right"] as const) {
          const p = w.hands[s].wrist.p;
          arm = Math.max(arm, dist(p, add(shoulderOf(s, config), delta)));
          if (w.tick > 1) stride = Math.max(stride, dist(p, prev[s]));
        }
      }
    };
    const move = (s: HandSide, to: Pose, ticks: number, body = lean) => {
      const from = wrist[s], base = lean;
      for (let i = 1; i <= ticks; i++) {
        lean = lerp3(base, body, i / ticks);
        wrist[s] = { p: lerp3(from.p, to.p, i / ticks), q: qSlerp(from.q, to.q, i / ticks) };
        step();
      }
    };
    const buys: number[] = [];
    const tap = (goal: string) => {
      const face = cardPoseOfWorld(w)!, state = cardStateOfWorld(w);
      const uv = goal === "open" ? [0.5, 0.5, 0.5, 0.5] : getHouseCardLayout(state).regions.find(r => r.id === goal || r.kind === goal)!.uv;
      const point = cardPointOfUv(face, (uv[0] + uv[2]) / 2, (uv[1] + uv[3]) / 2);
      const q = qMul(qAxis([0, 0, 1], other === "left" ? -0.63 : 0.63), qAxis([1, 0, 0], -0.70));
      const tip = indexTipOf(other, { q, p: [0, 0, 0] }, 0, [0.3, 0.25, 0.3, 0.3, 0.3]);
      const at = (y: number) => ({ p: sub(add(point, rot(face.q, [0, HAND.tipRadius + y, 0])), tip), q });
      move(other, at(0.055), Math.max(10, Math.ceil(dist(wrist[other].p, at(0.055).p) / 0.02)));
      move(other, at(0.0002), 8);
      expect(fingerOnCard(w, other, face, state).touching).toBe(true);
      if (goal === "buy") buys.push(w.tick);
      move(other, at(0.055), 8);
    };
    move(side, wrist[side], 30, [0, 0, -0.26]);
    for (const key of ["open", "Bad ideas", "clippers", "buy", "back"]) tap(key);
    const clip = () => w.things.list.find(t => t.id.startsWith("bought") && t.kind === "clippers");
    for (let i = 0; i < 2400 && !clip()?.asleep; i++) step();
    expect(clip()?.asleep).toBe(true);
    const id = clip()!.id, g = graspPose(side, config, tablePort.shape(w, id)!);
    const pickup = scale(norm(sub(g.p, shoulder)), Math.max(0, dist(g.p, shoulder) - 0.48));
    move(side, { ...g, p: add(g.p, [0, 0.1, 0]) }, 30, pickup);
    move(side, g, 12);
    step(5);
    squeeze = 1;
    step(24);
    expect(w.hands[side].holds).toBe(id);
    expect(w.hands[side].gripBlend).toBe(1);
    // A fixed pose in the room, not tracking Sal. The tilt accounts for the offset in this grip.
    const d = norm(sub([0, 1.34, -0.26], shoulder));
    const a = norm(rot(g.q, moreOf(w)[side].thingInHand!.p));
    const q = qMul(qAxis(norm(cross(a, d)), Math.acos(dot(a, d))), g.q);
    const body = scale(d, 0.35);
    move(side, { ...g, p: add(g.p, [0, 0.14, 0]) }, 15);
    move(side, { p: add(add(shoulder, body), scale(d, 0.553)), q }, 60, body);
    trigger = 1;
    step();
    trigger = 0;
    step(100);
    for (const key of ["Buy it again", "peanuts", "buy", "back"]) tap(key);
    step(780);
    const events = night.set.shop.dispatchedEvents().filter(x => x.event.startsWith("use.clippers."));
    const click = w.sound.events.filter(x => x.id === "clip.on").map(x => x.tick);
    console.log("route", JSON.stringify({ side, buys, click, arm, stride, headTravel, events, hair: w.shop.hair }));
    finish();
    expect(buys).toEqual([129, 1542]);
    expect(click).toEqual([1371]);
    expect(w.hands[side].holds).toBe(id);
    expect(w.shop.bought.map(b => b.item)).toEqual(["clippers", "peanuts"]);
    expect(arm).toBeLessThanOrEqual(SLEEVE.upperArmM + SLEEVE.forearmM + 1e-6);
    expect(stride).toBeLessThanOrEqual(2.2 / config.clock.tickHz + 1e-6);
    expect(headTravel).toBeLessThanOrEqual(.350001);
    // Identity of the failure being diagnosed, not a new gameplay contract.
    expect(events.map(e => e.event)).toEqual(["use.clippers.skin.sal"]);
    expect(w.shop.hair.salSidesCut).toBe(false);
  }, 120000);
}
