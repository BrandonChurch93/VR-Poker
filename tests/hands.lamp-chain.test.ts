// THE LAMP'S CHAIN IN THE HAND (config hands.coreGrips, "lamp chain"; the lead's B8045 and his mails of Dec 15, 2026,
// 11:57 PM MT and Dec 16, 12:07 AM MT: "finish chain", "through both tiers"; B8047: the real mouse and the
// controller's own meaning). The room hangs the handle and reads the hand; the hands show their grip on it:
//   - the grip's outline of the handle is the room's own geometry, both tiers;
//   - the hold written out is the search's own answer, and the skin of the five fingers is clear of the outline;
//   - the clay of both hands and both tiers at the grip: no point inside the outline, both pads by it;
//   - by the real mouse (the whole table, seed 2) and by controller frames made in this file: at every tick the room
//     says a hand has the chain, the handle stands upright between that hand's two pads and no skin is in it; one
//     pull is counted and the lamp is asked out.
//   - the room reads the hand's own wrist, which is on the handle on the tick the room gives the chain; the wrist AS
//     DRAWN goes there, and back, no further in a tick than the clay hand may catch the real one up (the lead's
//     B8276: "resolve wrist snap, retain player agency and all timing").
// By ticks, never by seconds. A real headset is UNKNOWN.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { FiveFingers, HandInput, HandSide, Inputs, Pose, Quat, Vec3, World } from "../src/core/world";
import { HAND_SIDES } from "../src/core/world";
import { builtHandPose } from "../src/hands/built";
import { poseClayHand } from "../src/hands/clay-pose";
import { LAMP_CHAIN_FOUND, LAMP_CHAIN_HANDLE, PAD_GRIPS, chainGripFor, fingerDepthInPadded, outsideLathe, padSearch } from "../src/hands/grips";
import { dist, qConj, rot, sub, toLocal } from "../src/hands/math";
import mouseKeys from "../src/hands/mouse-keys.json";
import { HAND, fingerChain, thumbChain } from "../src/hands/skeleton";
import { GRIP_TO_WRIST, controllerHands, type ControllersFrame } from "../src/hands/sources/controllers";
import { mouseHands, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { handsTuning } from "../src/hands/tuning";
import { lampPlaces } from "../src/scenes/room/room";
import { buildPullCordGeometry } from "../src/scenes/room/surfaces";
import { GROUPS, loadClay, type Group } from "../pipeline/look/bench/hands_tools/hold_fit";

const hz = config.clock.tickHz;
const OUTLINE = PAD_GRIPS.lamp_chain!.lathe!;
const mm = (x: number) => (x * 1000).toFixed(2);
/** The handle where it hangs, in a hand's own frame. */
const handleIn = (wrist: Pose, handle: Vec3): Pose => ({ p: toLocal(wrist, handle), q: qConj(wrist.q) });
/** A hand that has the chain, as the page draws it (its curls; src/hands/built.ts): the deepest its skin is in the handle, how far each pad's ball is off the handle's skin, and how far the handle leans in it. */
const read = (world: Readonly<World>, side: HandSide) => {
  const h = world.hands[side];
  const thing = handleIn(h.wrist, lampPlaces(world.room).handle);
  const off = (tip: Vec3) => {
    const d = rot(qConj(thing.q), sub(tip, thing.p));
    return outsideLathe(OUTLINE, Math.hypot(d[0], d[2]), d[1]) - HAND.tipRadius;
  };
  return {
    deep: Math.max(...h.curl.map((c, f) => fingerDepthInPadded(side, f, c, thing, LAMP_CHAIN_HANDLE))),
    thumb: off(thumbChain(side, h.curl[0])[3]!),
    index: off(fingerChain(side, 1, h.curl[1])[3]!),
    grip: dist(thing.p, chainGripFor(side).thingInHand.p),
  };
};

describe("the lamp's chain: the grip", () => {
  for (const tier of ["rough", "film"] as const)
    it(`${tier}: every point of the room's handle and of its cord, as far up as the outline goes, is inside the grip's outline, and the outline is no wider or taller than the handle by more than 0.1 mm`, () => {
      const g = buildPullCordGeometry(tier);
      const at = g.getAttribute("position"), part = g.getAttribute("aPullPart");
      let worst = -Infinity, wide = 0, low = Infinity, high = -Infinity, cord = 0, points = 0;
      for (let i = 0; i < at.count; i++) {
        const r = Math.hypot(at.getX(i), at.getZ(i)), y = at.getY(i);
        if (part.getX(i) === 0) (wide = Math.max(wide, r)), (low = Math.min(low, y)), (high = Math.max(high, y));
        if (part.getX(i) === 2 || y > 0.25) continue;
        if (part.getX(i) === 1) cord = Math.max(cord, r);
        points++;
        worst = Math.max(worst, outsideLathe(OUTLINE, r, y));
      }
      g.dispose();
      console.log(`the handle's outline, MEASURED (${tier}): ${points} points of the room's handle and cord, the farthest outside the outline ${mm(worst)} mm; the handle ${mm(2 * wide)} mm across at its widest, from ${mm(low)} to ${mm(high)} mm; the cord ${mm(2 * cord)} mm across`);
      expect(points).toBeGreaterThan(100);
      expect(worst).toBeLessThanOrEqual(1e-6);
      expect(Math.max(...OUTLINE.map((o) => o[0])) - wide).toBeLessThan(0.0001);
      expect(Math.abs(low + LAMP_CHAIN_HANDLE.halfHeight)).toBeLessThan(0.0001);
      expect(Math.abs(high - LAMP_CHAIN_HANDLE.halfHeight)).toBeLessThan(0.0001);
      expect(0.0036 - cord).toBeLessThan(0.0001);
    });

  it("the grip is the kit's core grip; the hold written out is the search's own answer; the skin of the five fingers is not in the handle or its cord; the handle is within the room's reach of the wrist", () => {
    expect(config.hands.coreGrips).toContain("lamp chain");
    for (const side of HAND_SIDES) {
      const grip = chainGripFor(side);
      expect(grip.core).toBe("lamp chain");
      expect(padSearch(side, LAMP_CHAIN_HANDLE)).toEqual(LAMP_CHAIN_FOUND[side]);
      const deep = Math.max(...grip.curl.map((c, f) => fingerDepthInPadded(side, f, c, grip.thingInHand, LAMP_CHAIN_HANDLE)));
      const far = Math.hypot(...grip.thingInHand.p);
      console.log(`the lamp chain's grip, MEASURED (${side}): curls ${grip.curl.join(", ")}; the skin's deepest in the outline ${mm(deep)} mm; the handle's middle ${mm(far)} mm from the wrist (the room gives the chain within ${mm(tablePort.pulls!(createEngine({ seed: 2, systems: makeSystems({ playerByHands: true }).systems }).world)[0]!.grabM)})`);
      expect(deep).toBeLessThan(0.0005);
      expect(far).toBeLessThan(0.12);
    }
  });

  // (the clay's forefinger is thinner than the skin the grips are searched with: the same reading as the cigar's, tests/hands.cigar.test.ts)
  it("the clay at the grip, both hands, both tiers: no point of it inside the handle's outline, the thumb's pad within 1.5 mm and the forefinger within 3.5 mm of its skin, on two sides", async () => {
    for (const side of HAND_SIDES) {
      const grip = chainGripFor(side);
      for (const tier of ["rough", "film"] as const) {
        const clay = await loadClay(side, tier);
        poseClayHand(clay.rig, side, { p: [0, 0, 0], q: [0, 0, 0, 1] }, 0, grip.curl, 0);
        clay.rig.root.updateMatrixWorld(true);
        clay.mesh.skeleton.update();
        const v = new THREE.Vector3();
        const back = qConj(grip.thingInHand.q);
        let inside = 0, deepest = 0;
        const near = Object.fromEntries(GROUPS.map((g) => [g, Infinity])) as Record<Group, number>;
        const sideOf = Object.fromEntries(GROUPS.map((g) => [g, 0])) as Record<Group, number>;
        for (let k = 0; k < clay.index.length; k++) {
          clay.mesh.getVertexPosition(clay.index[k]!, v).applyMatrix4(clay.mesh.matrixWorld);
          const d = rot(back, sub([v.x, v.y, v.z], grip.thingInHand.p));
          const out = outsideLathe(OUTLINE, Math.hypot(d[0], d[2]), d[1]);
          if (out < 0) inside++, (deepest = Math.max(deepest, -out));
          const g = clay.group[k]!;
          // (the handle's own x is the line from the thumb's pad to the forefinger's)
          if (out < near[g] && Math.abs(d[1]) < LAMP_CHAIN_HANDLE.halfHeight) (near[g] = out), (sideOf[g] = Math.sign(d[0]));
        }
        console.log(`the lamp chain's grip on the clay, MEASURED (${side}, ${tier}): points inside the handle's outline ${inside}, the deepest ${mm(deepest)} mm; the thumb's pad ${mm(near["thumb pad"])} mm off it, the forefinger ${mm(near.index)} mm, on ${sideOf["thumb pad"] !== sideOf.index ? "two sides" : "ONE side"}; the middle finger ${mm(near.middle)} mm`);
        expect(inside, `${side} ${tier}`).toBe(0);
        expect(near["thumb pad"], `${side} ${tier}`).toBeLessThan(0.0015);
        expect(near.index, `${side} ${tier}`).toBeLessThan(0.0035);
        expect(sideOf["thumb pad"] * sideOf.index, `${side} ${tier}`).toBe(-1);
      }
    }
  }, 120_000);
});

/** What is seen over the ticks a hand has the chain. */
interface Seen { heldTicks: number; heldBy: HandSide | null; deep: number; thumb: [number, number]; index: [number, number]; grip: number; mostPull: number; named: string[]; jump: number; closedBy: number; openAfter: number; drawnTicks: number; drawnJump: number; drawnTurn: number }
/** The furthest the clay hand may go in a tick to catch the real one up, metres (src/hands/system.ts). */
const MOST = handsTuning.catchUpMetresPerSecond / hz;
/** The ticks the fingers have to close onto a thing (config hands.checks.blendInSeconds, in ticks). */
const BLEND = Math.round(config.hands.checks.blendInSeconds * hz);
const watch = (world: World, step: () => void, ticks: number, side: HandSide): Seen => {
  const seen: Seen = { heldTicks: 0, heldBy: null, deep: -Infinity, thumb: [Infinity, -Infinity], index: [Infinity, -Infinity], grip: 0, mostPull: 0, named: [], jump: 0, closedBy: -1, openAfter: 0, drawnTicks: 0, drawnJump: 0, drawnTurn: 0 };
  let was = world.hands[side].wrist.p;
  let drawnWas = builtHandPose(world, side).wrist, onItsWay = false;
  for (let i = 0; i < ticks; i++) {
    step();
    const l = world.room.lamp;
    seen.jump = Math.max(seen.jump, dist(was, world.hands[side].wrist.p));
    was = world.hands[side].wrist.p;
    // (the wrist as the page draws it, on the ticks it is on its way to the row's wrist and the tick it comes to it)
    const drawn = builtHandPose(world, side).wrist;
    const going = world.hands.more?.[side]?.shown !== undefined;
    if (going || onItsWay) {
      seen.drawnTicks++;
      seen.drawnJump = Math.max(seen.drawnJump, dist(drawnWas.p, drawn.p));
      const same = Math.abs(drawnWas.q[0] * drawn.q[0] + drawnWas.q[1] * drawn.q[1] + drawnWas.q[2] * drawn.q[2] + drawnWas.q[3] * drawn.q[3]);
      seen.drawnTurn = Math.max(seen.drawnTurn, (2 * Math.acos(Math.min(1, same)) * 180) / Math.PI);
    }
    drawnWas = drawn;
    onItsWay = going;
    for (const s of HAND_SIDES) if (world.hands[s].holds !== null) seen.named.push(String(world.hands[s].holds));
    if (l.chainHeldBy === null) continue;
    seen.heldTicks++;
    seen.heldBy = l.chainHeldBy;
    seen.mostPull = Math.max(seen.mostPull, l.chainPull);
    const r = read(world, l.chainHeldBy);
    seen.deep = Math.max(seen.deep, r.deep);
    seen.thumb = [Math.min(seen.thumb[0], r.thumb), Math.max(seen.thumb[1], r.thumb)];
    seen.index = [Math.min(seen.index[0], r.index), Math.max(seen.index[1], r.index)];
    seen.grip = Math.max(seen.grip, r.grip);
    // (the tick, counted from the take, by which both pads stand on the handle; and the farthest either is off it after that)
    const off = Math.max(r.thumb, r.index);
    if (seen.closedBy < 0 && off < 0.001) seen.closedBy = seen.heldTicks;
    else if (seen.closedBy >= 0) seen.openAfter = Math.max(seen.openAfter, off);
  }
  return seen;
};
const say = (how: string, side: HandSide, s: Seen) =>
  console.log(`the chain in the hand, MEASURED (${how}, ${side}): the room had it in that hand ${s.heldTicks} ticks, most pull ${mm(s.mostPull)} mm; over them the skin's deepest in the handle ${mm(s.deep)} mm, the thumb's pad ${mm(s.thumb[0])} to ${mm(s.thumb[1])} mm off its skin, the forefinger's ${mm(s.index[0])} to ${mm(s.index[1])} mm, the handle ${mm(s.grip)} mm at most from its place in the grip; both pads on it by tick ${s.closedBy} of the hold (the blend is ${BLEND} ticks) and never more than ${mm(s.openAfter)} mm off it after; the row's wrist's longest way in one tick ${mm(s.jump)} mm (the room reads it); the wrist AS DRAWN was on its way to it ${s.drawnTicks} ticks, its longest way in one of them ${mm(s.drawnJump)} mm (the catch-up's ${mm(MOST)}), its largest turn in one ${s.drawnTurn.toFixed(1)} degrees`);
const holdsIt = (side: HandSide, s: Seen) => {
  expect(s.heldBy, "the room says which hand has the chain").toBe(side);
  expect(s.heldTicks).toBeGreaterThan(10);
  expect(s.deep, "no skin in the handle").toBeLessThan(0.0005);
  expect(s.grip, "the handle is at its place in the grip").toBeLessThan(0.0005);
  for (const pad of [s.thumb, s.index]) expect(pad[0], "a pad is not in the handle").toBeGreaterThan(-0.0005);
  expect(s.closedBy, "both pads come onto the handle").toBeGreaterThan(0);
  expect(s.closedBy, "within the blend").toBeLessThanOrEqual(BLEND);
  expect(s.openAfter, "and stay on it").toBeLessThan(0.001);
  expect(s.named, "the hand names no hold").toEqual([]);
  expect(s.drawnTicks, "the drawn wrist goes to the handle and back over ticks").toBeGreaterThanOrEqual(2 * BLEND);
  expect(s.drawnJump, "and no further in a tick than the clay hand catches the real one up").toBeLessThanOrEqual(MOST + 1e-6);
};

describe("the lamp's chain in the hand, by the real mouse", () => {
  const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0];
  for (const side of HAND_SIDES)
    it(`held E and a press on the handle: the ${side} hand has the handle between its pads at every tick the room says it has the chain; one pull, the lamp asked out`, () => {
      const { systems } = makeSystems({ playerByHands: true });
      const engine = createEngine({ seed: 2, systems });
      const world = engine.world;
      const mouse = mouseHands(config, tablePort);
      engine.setSource(mouse);
      for (let i = 0; i < hz * 120 && world.game.pending?.actor !== "You"; i++) engine.step(1);
      let x = 0, y = -0.2;
      const move = (nx: number, ny: number, n: number) => {
        const x0 = x, y0 = y;
        for (let i = 1; i <= n; i++) {
          x = x0 + ((nx - x0) * i) / n;
          y = y0 + ((ny - y0) * i) / n;
          mouse.push(world.tick, { type: "move", x, y });
          engine.step(1);
        }
      };
      const key = (what: MouseDo, down: boolean) => {
        mouse.push(world.tick, { type: "key", code: code(what), down });
        engine.step(1);
      };
      const onHandle = (n: number) => {
        const at = mouse.screenOf(lampPlaces(world.room).handle)!;
        move(at[0], at[1], n);
      };
      if (side === "left") {
        key("switch", true);
        key("switch", false);
        engine.step(20);
      }
      const pending = JSON.stringify(world.game.pending);
      move(0.6, 0.5, 6);
      mouse.push(world.tick, { type: "down" });
      engine.step(1);
      move(0.6, 0.95, 20);
      mouse.push(world.tick, { type: "up" });
      engine.step(6);
      onHandle(20);
      key("lean", true);
      engine.step(60);
      onHandle(10);
      engine.step(10);
      expect(world.room.lamp.on).toBe(true);
      mouse.push(world.tick, { type: "down" });
      let n = 0;
      const seen = watch(world, () => {
        if (++n === 20) mouse.push(world.tick, { type: "up" });
        engine.step(1);
      }, 240, side);
      say("the real mouse", side, seen);
      holdsIt(side, seen);
      expect(world.room.lamp.pulls).toBe(1);
      expect(world.room.lamp.on, "the lamp is asked out").toBe(false);
      expect(world.room.lamp.chainHeldBy).toBe(null);
      expect(world.hands.more?.[side]?.shown, "the hand is drawn at its own wrist again").toBeUndefined();
      expect(JSON.stringify(world.game.pending), "no poker move went with it").toBe(pending);
    });
});

describe("the lamp's chain in the hand, by controller frames", () => {
  for (const side of HAND_SIDES)
    for (const button of ["trigger"] as const)
      it(`the ${side} controller comes to the handle open, pulls its ${button}, goes 60 mm down and lets go: the handle is between that hand's pads at every tick the room says it has the chain; one pull`, () => {
        const { systems } = makeSystems({ playerByHands: true });
        const engine = createEngine({ seed: 2, systems });
        const world = engine.world;
        for (let i = 0; i < hz * 120 && world.game.pending?.actor !== "You"; i++) engine.step(1);
        const handle = [...lampPlaces(world.room).handle] as Vec3;
        const head: Pose = { p: [handle[0], handle[1] - 0.25, handle[2] + 0.45], q: [0, 0, 0, 1] };
        const rest = (s: HandSide): Pose => ({ p: [handle[0] + (s === "left" ? -0.25 : 0.25), handle[1] - 0.3, handle[2] + 0.3], q: [0, 0, 0, 1] });
        // a wrist as a player's might be: 90 mm before the handle and 30 mm under it, level, the fingers ahead
        const q: Quat = [0, 0, 0, 1];
        const by: Vec3 = [handle[0] + (side === "left" ? -0.02 : 0.02), handle[1] - 0.03, handle[2] + 0.09];
        const plan: { p: Vec3; trigger: number; ticks: number }[] = [
          { p: by, trigger: 0, ticks: 40 },
          { p: by, trigger: 1, ticks: 12 },
          { p: [by[0], by[1] - 0.06, by[2]], trigger: 1, ticks: 20 },
          { p: [by[0], by[1] - 0.06, by[2]], trigger: 1, ticks: 10 },
          { p: [by[0], by[1] - 0.06, by[2]], trigger: 0, ticks: 30 },
        ];
        let from = rest(side).p, at = from, n = 0, trigger = 0;
        const frame = (): ControllersFrame => {
          const st = plan[0];
          if (st) {
            n++;
            const k = Math.min(1, n / st.ticks);
            at = [0, 1, 2].map((i) => from[i]! + (st.p[i]! - from[i]!) * k) as Vec3;
            trigger = st.trigger;
            if (n >= st.ticks) plan.shift(), (from = st.p), (n = 0);
          }
          const mine = { grip: { p: sub(at, rot(q, GRIP_TO_WRIST)), q }, trigger, squeeze: 0 };
          const o = rest(side === "left" ? "right" : "left");
          const other = { grip: { p: sub(o.p, rot(o.q, GRIP_TO_WRIST)), q: o.q }, trigger: 0, squeeze: 0 };
          return side === "left" ? { head, left: mine, right: other } : { head, left: other, right: mine };
        };
        const idle: HandInput = { tracked: true, wrist: rest("left"), pinch: 0, curl: [0.1, 0.1, 0.1, 0.1, 0.1] as FiveFingers, joints: null };
        const first: Inputs = { tick: world.tick, head, hands: { left: idle, right: idle }, presses: [] };
        engine.setSource(controllerHands(frame, first));
        const pending = JSON.stringify(world.game.pending);
        const seen = watch(world, () => engine.step(1), 112, side);
        say(`controller frames, the ${button}`, side, seen);
        holdsIt(side, seen);
        expect(seen.mostPull).toBeGreaterThan(0.055);
        expect(world.room.lamp.pulls).toBe(1);
        expect(world.room.lamp.on, "the lamp is asked out").toBe(false);
        expect(world.room.lamp.chainHeldBy).toBe(null);
      expect(world.hands.more?.[side]?.shown, "the hand is drawn at its own wrist again").toBeUndefined();
        expect(JSON.stringify(world.game.pending), "no poker move went with it").toBe(pending);
      });
});
