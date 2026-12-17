// No injected presses or holds. One controller uses the card; the other keeps the clippers.
import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource } from "../src/core/headset";
import { stillInputs, type Pose, type Vec3, type HandSide } from "../src/core/world";
import { add, sub, scale, dist, norm, lerp3, qConj, qSlerp, qMul, qAxis, rot, dot, cross } from "../src/hands/math";
import { graspPose, restPose } from "../src/hands/poses";
import { shoulderOf, SLEEVE } from "../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { cardPoseOfWorld, cardStateOfWorld, cardPointOfUv, indexTipOf, fingerOnCard } from "../src/shop/touch";
import { getHouseCardLayout } from "../src/shop/card";
import { HAND } from "../src/hands/skeleton";
import { CLIPPERS_BLADE_M } from "../src/shop/hears";

for (const side of ["right", "left"] as const) for (const mode of ["early", "late", "off", "short"] as const) {
  it(`Sal, second order by controller: ${side} clippers, ${mode}`, () => {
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
    const body = scale(d, mode === "short" ? 0.27 : 0.35);
    move(side, { ...g, p: add(g.p, [0, 0.14, 0]) }, 15);
    move(side, { p: add(add(shoulder, body), scale(d, 0.553)), q }, 60, body);
    trigger = mode === "early" || mode === "short" ? 1 : 0;
    step();
    trigger = 0;
    step(100);
    for (const key of ["Buy it again", "peanuts", "buy", "back"]) tap(key);
    let payment = Infinity, slide = Infinity, skin = Infinity, late = false, cutAt = -1;
    for (let i = 0; i < 780; i++) {
      trigger = mode === "late" && w.shop.serve !== null && !late ? 1 : 0;
      if (trigger) late = true;
      step();
      const h = w.men.Sal.headDrawn!, p = moreOf(w)[side].thing!.p;
      const local = rot(qConj(h.q), sub(p, h.p));
      const ratio = (pad: number) => Math.hypot(...local.map((x, j) => x / (h.halfM[j] + pad)));
      const zone = ratio(CLIPPERS_BLADE_M);
      skin = Math.min(skin, ratio(0));
      if (w.men.Sal.action === "take the money") payment = Math.min(payment, zone);
      if (w.shop.serve?.phase === "sliding") slide = Math.min(slide, zone);
      if (w.shop.hair.salSidesCut && cutAt < 0) {
        cutAt = w.tick;
        expect(w.men.Sal.action).toBe("take the money");
        expect(zone).toBeLessThanOrEqual(1);
      }
    }
    const uses = night.set.shop.dispatchedEvents().map(x => x.event).filter(x => x.startsWith("use.clippers."));
    const clicks = w.sound.events.filter(x => x.id === "clip.on").map(x => x.tick);
    console.log("XR-SAL", JSON.stringify({ side, mode, buys, clicks, cutAt, payment, slide, skin, arm, headTravel, stride, uses }));
    expect(w.shop.bought.map(b => b.item)).toEqual(["clippers", "peanuts"]);
    expect(w.hands[side].holds).toBe(id);
    expect(arm).toBeLessThanOrEqual(SLEEVE.upperArmM + SLEEVE.forearmM + 1e-6);
    expect(stride).toBeLessThanOrEqual(2.2 / config.clock.tickHz + 1e-6);
    expect(headTravel).toBeLessThanOrEqual(0.350001);
    expect(skin).toBeGreaterThan(1);
    expect(Number.isFinite(payment + slide)).toBe(true);
    expect(payment <= 1).toBe(mode !== "short");
    expect(slide).toBeGreaterThan(1);
    expect(clicks.length).toBe(mode === "off" ? 0 : 1);
    expect(cutAt > 0).toBe(mode === "early");
    expect(uses).toEqual(mode === "early" ? ["use.clippers.sides.sal"] : []);
  }, 120000);
}
