// A PRICE PICKED WITH CONTROLLERS ON THE HOUSE CARD ONE OF THEM HOLDS (the lead's B8243, Dec 15, 2026: "Keep the same
// interaction on the headset; the free hand must still touch the price"; B8047: the controller's own meaning, not a
// script of the hands). The whole table, seed 1987, and nothing but controller frames (a grip pose, a trigger and a
// squeeze for each hand): one hand closes on the house card where it lies (by the trigger, by the squeeze), carries
// it up and turns its print to the eyes; the other, open, brings its index fingertip onto four spots of the print.
// The shop's own reader (src/shop/touch.ts) makes each press out of that fingertip. By ticks, never by seconds.
// The frames are made in this file: they stand in for a controller. A real headset is UNKNOWN.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { HandInput, HandSide, Inputs, Pose, Vec3 } from "../src/core/world";
import { HAND_SIDES } from "../src/core/world";
import { add, qSlerp, rot, scale, sub } from "../src/hands/math";
import { graspPose } from "../src/hands/poses";
import { HAND, handPoints } from "../src/hands/skeleton";
import { GRIP_TO_WRIST, controllerHand, controllerHands, type ControllersFrame } from "../src/hands/sources/controllers";
import { tablePort } from "../src/hands/table-port";
import { getHouseCardLayout } from "../src/shop/card";
import { readingPose, tapPose } from "../src/shop/cardhands";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../src/shop/touch";

interface Told { w: Pose; trigger: number; squeeze: number; ticks: number }
const other = (side: HandSide): HandSide => (side === "left" ? "right" : "left");

const play = (holder: HandSide, button: "trigger" | "squeeze") => {
  const free = other(holder);
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: 1987, systems });
  const world = engine.world;
  for (let i = 0; i < 60 * 120 && world.game.pending?.actor !== "You"; i++) engine.step(1);
  const card = world.things.list.find((t) => t.kind === "house_card")!;
  const head: Pose = { p: [0, 1.2, 0.9], q: [0, 0, 0, 1] };
  const rest = (side: HandSide): Pose => ({ p: [side === "left" ? -0.3 : 0.3, 0.95, 0.6], q: [0, 0, 0, 1] });
  // what each controller is told: a wrist to go to in so many ticks, and its two buttons meanwhile
  const plan: Record<HandSide, Told[]> = { left: [], right: [] };
  const now: Record<HandSide, { w: Pose; trigger: number; squeeze: number; from: Pose; n: number }> = {
    left: { w: rest("left"), trigger: 0, squeeze: 0, from: rest("left"), n: 0 },
    right: { w: rest("right"), trigger: 0, squeeze: 0, from: rest("right"), n: 0 },
  };
  const frame = (): ControllersFrame => {
    const of = (side: HandSide) => {
      const c = now[side], st = plan[side][0];
      if (st) {
        c.n++;
        const k = Math.min(1, c.n / st.ticks);
        c.w = { p: [0, 1, 2].map((i) => c.from.p[i]! + (st.w.p[i]! - c.from.p[i]!) * k) as Vec3, q: qSlerp(c.from.q, st.w.q, k) };
        c.trigger = st.trigger;
        c.squeeze = st.squeeze;
        if (c.n >= st.ticks) {
          plan[side].shift();
          c.from = st.w;
          c.n = 0;
        }
      }
      return { grip: { p: sub(c.w.p, rot(c.w.q, GRIP_TO_WRIST)), q: c.w.q }, trigger: c.trigger, squeeze: c.squeeze };
    };
    return { head, left: of("left"), right: of("right") };
  };
  const idle: HandInput = { tracked: true, wrist: rest("left"), pinch: 0, curl: [0.1, 0.1, 0.1, 0.1, 0.1], joints: null };
  const first: Inputs = { tick: world.tick, head, hands: { left: idle, right: idle }, presses: [] };
  engine.setSource(controllerHands(frame, first));
  const b = button === "trigger" ? { trigger: 1, squeeze: 0 } : { trigger: 0, squeeze: 1 };
  // the take: over the card, down to it open, closed on it
  const g = graspPose(holder, config, tablePort.shape(world, card.id)!);
  plan[holder].push({ w: { p: add(g.p, [0, 0.1, 0]), q: g.q }, trigger: 0, squeeze: 0, ticks: 30 }, { w: g, trigger: 0, squeeze: 0, ticks: 20 }, { w: g, ...b, ticks: 15 });
  engine.step(70);
  const took = world.hands[holder].holds;
  // the read: up before the eyes, the print turned to them
  const read = readingPose(holder, config, tablePort, world, head.p)!;
  plan[holder].push({ w: { p: read.p, q: read.q }, ...b, ticks: 50 });
  engine.step(70);
  const pose = cardPoseOfWorld(world)!;
  const mid = cardPointOfUv(pose, 0.5, 0.5), out = cardPointOfUv(pose, 0.5, 0.5, 1);
  const to = sub(head.p, mid);
  const far = Math.hypot(...to);
  const offSquareDeg = (Math.acos((sub(out, mid)[0] * to[0] + sub(out, mid)[1] * to[1] + sub(out, mid)[2] * to[2]) / far) * 180) / Math.PI;
  // the open hand as this controller shows it (no button): where its index fingertip is for a wrist
  const openCurl = controllerHand(free, { grip: { p: [0, 0, 0], q: [0, 0, 0, 1] }, trigger: 0, squeeze: 0 }, idle).curl;
  const face = () => JSON.stringify([world.shop?.card?.view, world.shop?.card?.category, world.shop?.card?.selected, world.shop?.card?.dollars]);
  /** The open hand's fingertip onto the middle of the spot that gives `press`: before it 27 ticks, onto it 9, there 6, off it 15. The tick the card first changed, from the start. */
  const touch = (press: string): number => {
    const region = getHouseCardLayout(cardStateOfWorld(world), config).regions.find((r) => r.press === press)!;
    expect(region, press).toBeDefined();
    const [u0, v0, u1, v1] = region.uv;
    const cp = cardPoseOfWorld(world)!;
    const point = cardPointOfUv(cp, (u0 + u1) / 2, (v0 + v1) / 2), normal = rot(cp.q, [0, 1, 0]);
    const at = (off: number): Pose => {
      const q = tapPose(free, point, normal, off).q;
      const tip = handPoints(free, { p: [0, 0, 0], q }, 0, openCurl).tips[1];
      return { p: sub(add(point, scale(normal, HAND.tipRadius + off)), tip), q };
    };
    plan[free].push({ w: at(0.05), trigger: 0, squeeze: 0, ticks: 27 }, { w: at(-0.002), trigger: 0, squeeze: 0, ticks: 9 }, { w: at(-0.002), trigger: 0, squeeze: 0, ticks: 6 }, { w: at(0.06), trigger: 0, squeeze: 0, ticks: 15 });
    const before = face(), t0 = world.tick;
    let changed = -1;
    for (let i = 0; i < 70; i++) {
      engine.step(1);
      if (changed < 0 && face() !== before) changed = world.tick - t0;
    }
    return changed;
  };
  return { world, card, free, took, offSquareDeg, far, touch };
};

describe("a price picked with controllers on the house card one of them holds", () => {
  it("either hand takes the card by the trigger or by the squeeze and turns its print to the eyes; the other hand's open fingertip opens a tag and a thing, buys it and goes back", () => {
    for (const holder of HAND_SIDES)
      for (const button of ["trigger", "squeeze"] as const) {
        const t = play(holder, button);
        const name = `${holder} by the ${button}`;
        expect(t.took, name).toBe(t.card.id);
        expect(t.world.hands[holder].holds, name).toBe(t.card.id);
        expect(cardPoseOfWorld(t.world)!.how, name).toBe("held");
        expect(t.offSquareDeg, name).toBeLessThan(30);
        const dollars = t.world.shop!.card!.dollars as number;
        const ats: number[] = [];
        ats.push(t.touch("shop.category:Bad ideas"));
        expect(t.world.shop!.card!.category, name).toBe("Bad ideas");
        ats.push(t.touch("shop.tile:flare"));
        expect(t.world.shop!.card!.view, name).toBe("detail");
        expect(t.world.shop!.card!.selected, name).toBe("flare");
        ats.push(t.touch("shop.buy"));
        expect(t.world.shop!.card!.dollars as number, name).toBeLessThan(dollars);
        ats.push(t.touch("shop.back"));
        expect(t.world.shop!.card!.view, name).toBe("grid");
        console.log(`the house card held in the ${name}, controller frames, MEASURED: its print ${t.offSquareDeg.toFixed(1)} degrees off square to the eyes, ${t.far.toFixed(3)} m from them; the ${t.free} hand's open fingertip on tag, thing, Buy and Back: the card changed ${ats.join(", ")} ticks after each move began; $${dollars} to $${t.world.shop!.card!.dollars}`);
        for (const at of ats) expect(at, name).toBeGreaterThan(0);
        expect(t.world.hands[holder].holds, name).toBe(t.card.id);
        expect(t.world.hands[t.free].holds, name).toBeNull();
      }
  }, 240_000);
});
