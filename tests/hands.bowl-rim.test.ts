// THE PEANUT BOWL IS HELD BY ITS RIM (the lead's B8045, Dec 15, 2026: "authored rim grip when a thing calls for
// holding by rim, not a fist"; his mails of Dec 15, 11:57 PM MT and Dec 16, 12:07 AM MT: "peanut bowl rim grips
// through both tiers", "finish chain and bowl"; B8047: the real mouse and the controller's own meaning).
//   - the grip's outline of the bowl is the model's own rings, both tiers;
//   - the hold written out is the search's own answer; the thumb's pad is outside the wall, the forefinger's inside
//     it, and no skin of the five fingers is in the bowl;
//   - the clay of both hands and both tiers at the grip: no point of it inside the outline;
//   - by the real mouse (the whole table, seed 2: E held and a press on the rim) and by controller frames made in
//     this file: at every tick the bowl is in the hand no skin is in it; under the mouse's hand it stands upright
//     while carried; let go, it stands on the table again; no peanut is made and no poker move goes with it.
// By ticks, never by seconds. A real headset is UNKNOWN.
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { FiveFingers, HandInput, HandSide, Inputs, Pose, Quat, Thing, Vec3, World } from "../src/core/world";
import { HAND_SIDES } from "../src/core/world";
import { readGlb } from "../src/faces/glb";
import { poseClayHand } from "../src/hands/clay-pose";
import { PAD_FOUND, PAD_GRIPS, fingerDepthInPadded, gripFor, outsideLathe, padSearch } from "../src/hands/grips";
import { dist, qAxis, qConj, qMul, rot, sub, toLocal } from "../src/hands/math";
import mouseKeys from "../src/hands/mouse-keys.json";
import type { ThingShape } from "../src/hands/port";
import { HAND, fingerChain, thumbChain } from "../src/hands/skeleton";
import { GRIP_TO_WRIST, controllerHands, type ControllersFrame } from "../src/hands/sources/controllers";
import { NUT, mouseHands, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { KINDS } from "../src/scenes/table/kinds";
import { gripPointOf } from "../src/scenes/table/queries";
import { loadClay } from "../pipeline/look/bench/hands_tools/hold_fit";

const hz = config.clock.tickHz;
const OUTLINE = PAD_GRIPS.peanut_bowl!.lathe!;
const K = KINDS.peanut_bowl!;
const BOWL: ThingShape = { id: "bowl", kind: "peanut_bowl", p: [0, 0, 0], q: [0, 0, 0, 1], radius: K.size[0] / 2, halfHeight: K.size[1] / 2, flat: false, where: "table" };
const BLEND = Math.round(config.hands.checks.blendInSeconds * hz);
const mm = (x: number) => (x * 1000).toFixed(2);
/** A point of a hand's frame in the bowl's own, as [from its axis, up it]. */
const inBowl = (thing: Pose, at: Vec3): [number, number] => {
  const d = rot(qConj(thing.q), sub(at, thing.p));
  return [Math.hypot(d[0], d[2]), d[1]];
};
/** The bowl in a hand's own frame. */
const bowlIn = (wrist: Pose, bowl: { p: Vec3; q: Quat }): Pose => ({ p: toLocal(wrist, bowl.p), q: qMul(qConj(wrist.q), bowl.q) });
/** The deepest the skin of the five fingers is in the bowl's outline. */
const deepIn = (side: HandSide, curl: FiveFingers, thing: Pose) => Math.max(...curl.map((c, f) => fingerDepthInPadded(side, f, c, thing, BOWL)));

describe("the peanut bowl's rim: the grip", () => {
  for (const tier of ["rough", "film"] as const)
    it(`${tier}: every ring of the model's bowl lies on the grip's outline to 0.1 mm, and the outline is the kind's own size`, () => {
      const part = readGlb(new Uint8Array(readFileSync(`public/models/table/table_props.${tier}.glb`))).parts.get("table.thing.peanut-bowl")!;
      const at = part.primitives[0]!.positions;
      const n = at.length / 3;
      // (the bowl is turned about its own up: a ring is ten points or more at one distance and height; the rest is the heap of peanuts)
      const key = (i: number) => `${(Math.hypot(at[i * 3]!, at[i * 3 + 2]!) * 1000).toFixed(1)},${(at[i * 3 + 1]! * 1000).toFixed(1)}`;
      const count = new Map<string, number>();
      for (let i = 0; i < n; i++) count.set(key(i), (count.get(key(i)) ?? 0) + 1);
      let rings = 0, off = 0, wide = 0, low = Infinity, high = -Infinity;
      for (let i = 0; i < n; i++) {
        if (count.get(key(i))! < 10) continue;
        const r = Math.hypot(at[i * 3]!, at[i * 3 + 2]!), y = at[i * 3 + 1]!;
        rings++;
        off = Math.max(off, Math.abs(outsideLathe(OUTLINE, r, y)));
        (wide = Math.max(wide, r)), (low = Math.min(low, y)), (high = Math.max(high, y));
      }
      console.log(`the bowl's outline, MEASURED (${tier}): ${rings} points of the model's rings (of ${n}; the rest the heap of peanuts), the farthest off the outline ${mm(off)} mm; the bowl ${mm(2 * wide)} mm across, from ${mm(low)} to ${mm(high)} mm`);
      expect(rings).toBeGreaterThan(200);
      expect(off).toBeLessThan(0.0001);
      expect(Math.abs(wide - BOWL.radius)).toBeLessThan(0.0001);
      expect(Math.abs(low + BOWL.halfHeight)).toBeLessThan(0.0001);
      expect(Math.abs(high - BOWL.halfHeight)).toBeLessThan(0.0001);
      expect(Math.abs(Math.max(...OUTLINE.map((o) => o[0])) - wide)).toBeLessThan(0.0001);
    });

  it("the bowl is held between the pads, not in the fist; the hold written out is the search's own answer; the thumb's pad is outside the wall and the forefinger's inside it; no skin is in the bowl; the hand is over the rim, clear of the felt", () => {
    for (const side of HAND_SIDES) {
      const grip = gripFor(side, BOWL);
      expect(grip.name).toBe("pinch");
      expect(grip.upright).toBe(true);
      // (no name of config hands.coreGrips is the bowl's: none is claimed)
      expect(grip.core).toBeUndefined();
      expect(padSearch(side, BOWL)).toEqual(PAD_FOUND.peanut_bowl![side]);
      const thing = grip.thingInHand;
      const deep = deepIn(side, grip.curl, thing);
      const thumb = inBowl(thing, thumbChain(side, grip.curl[0])[3]!);
      const index = inBowl(thing, fingerChain(side, 1, grip.curl[1])[3]!);
      let low = Infinity;
      for (let f = 0; f < 5; f++) for (const at of f === 0 ? thumbChain(side, grip.curl[0]) : fingerChain(side, f, grip.curl[f]!)) low = Math.min(low, inBowl(thing, at)[1]);
      low = Math.min(low, inBowl(thing, [0, 0, 0])[1]);
      const up = rot(thing.q, [0, 1, 0]);
      const gp = inBowl(thing, gripPointOf({ p: [0, 0, 0], q: [0, 0, 0, 1] }));
      console.log(`the bowl's rim grip, MEASURED (${side}): curls ${grip.curl.join(", ")}; the skin's deepest in the outline ${mm(deep)} mm; the thumb's pad ${mm(thumb[0])} mm from the axis at ${mm(thumb[1])} mm up, the forefinger's ${mm(index[0])} mm at ${mm(index[1])} mm (the wall there ${mm(56.3 / 1000)} to ${mm(64 / 1000)} mm); the lowest joint of the hand ${mm(low)} mm up the bowl (its foot ${mm(-BOWL.halfHeight)}); the bowl's up ${((Math.acos(up[1]) * 180) / Math.PI).toFixed(1)} degrees off the hand's; the table's grip point ${mm(gp[0])} mm from the axis (its opening ${mm(0.06)})`);
      expect(deep).toBeLessThan(0.0001);
      // the two pads on two sides of the wall, under the rim
      expect(outsideLathe(OUTLINE, thumb[0], thumb[1]) - HAND.tipRadius).toBeLessThan(0.001);
      expect(outsideLathe(OUTLINE, index[0], index[1]) - HAND.tipRadius).toBeLessThan(0.001);
      expect(thumb[0]).toBeGreaterThan(0.064);
      expect(index[0]).toBeLessThan(0.0563);
      // the whole hand is over the bowl's middle height: nothing of it is at the felt the bowl stands on
      expect(low - HAND.tipRadius).toBeGreaterThan(0);
      // the grip point the table reads is outside the bowl's opening: a hand closed at the grip's own place is given the bowl, not a peanut
      expect(gp[0]).toBeGreaterThan(0.06);
    }
  });

  it("the clay at the grip, both hands, both tiers: no point of it inside the bowl's outline", async () => {
    for (const side of HAND_SIDES) {
      const grip = gripFor(side, BOWL);
      for (const tier of ["rough", "film"] as const) {
        const clay = await loadClay(side, tier);
        poseClayHand(clay.rig, side, { p: [0, 0, 0], q: [0, 0, 0, 1] }, 0, grip.curl, 0);
        clay.rig.root.updateMatrixWorld(true);
        clay.mesh.skeleton.update();
        const v = new THREE.Vector3();
        let inside = 0, deepest = 0, out = 0, inn = 0;
        const near: Record<string, number> = {};
        for (let k = 0; k < clay.index.length; k++) {
          clay.mesh.getVertexPosition(clay.index[k]!, v).applyMatrix4(clay.mesh.matrixWorld);
          const [r, y] = inBowl(grip.thingInHand, [v.x, v.y, v.z]);
          const off = outsideLathe(OUTLINE, r, y);
          if (off < 0) inside++, (deepest = Math.max(deepest, -off));
          const g = clay.group[k]!;
          near[g] = Math.min(near[g] ?? Infinity, off);
          // (points by the wall under the rim: outside it, or in the bowl's hollow)
          if (off < 0.004 && y > 0 && y < 0.025) r > 0.06 ? out++ : inn++;
        }
        console.log(`the bowl's rim grip on the clay, MEASURED (${side}, ${tier}): points inside the bowl's outline ${inside}, the deepest ${mm(deepest)} mm; the thumb's pad ${mm(near["thumb pad"]!)} mm off it, the forefinger ${mm(near.index!)} mm, the middle finger ${mm(near.middle!)} mm; points within 4 mm of the wall: ${out} outside it, ${inn} inside`);
        expect(inside, `${side} ${tier}`).toBe(0);
        expect(near["thumb pad"]!, `${side} ${tier}`).toBeLessThan(0.0015);
        expect(near.index!, `${side} ${tier}`).toBeLessThan(0.0035);
        expect(out, `${side} ${tier}`).toBeGreaterThan(0);
        expect(inn, `${side} ${tier}`).toBeGreaterThan(0);
      }
    }
  }, 120_000);
});

/** What is seen over the ticks a hand has the bowl. */
interface Seen { held: number; deep: number; settledDeep: number; leastUp: number; grip: number; curlsBy: number; movedAtTake: number }
const start = () => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: 2, systems });
  const world = engine.world;
  for (let i = 0; i < hz * 120 && world.game.pending?.actor !== "You"; i++) engine.step(1);
  const bowl = world.things.list.find((t) => t && t.kind === "peanut_bowl") as Thing;
  const nuts = () => world.things.list.filter((t) => t && t.kind === "peanut" && t.where !== "away").length;
  return { engine, world, bowl, nuts, stood: [...bowl.p] as Vec3 };
};
const watch = (world: World, bowl: Thing, side: HandSide, step: () => void, ticks: number): Seen => {
  const seen: Seen = { held: 0, deep: -Infinity, settledDeep: -Infinity, leastUp: 1, grip: 0, curlsBy: -1, movedAtTake: 0 };
  const grip = gripFor(side, BOWL);
  let was = [...bowl.p] as Vec3;
  for (let i = 0; i < ticks; i++) {
    step();
    const h = world.hands[side];
    if (h.holds === bowl.id) {
      if (seen.held === 0) seen.movedAtTake = dist(bowl.p, was);
      seen.held++;
      const thing = bowlIn(h.wrist, bowl);
      const deep = deepIn(side, h.curl, thing);
      seen.deep = Math.max(seen.deep, deep);
      if (seen.curlsBy < 0 && h.curl.every((c, f) => Math.abs(c - grip.curl[f]!) < 1e-6)) seen.curlsBy = seen.held;
      if (seen.held > BLEND) {
        seen.settledDeep = Math.max(seen.settledDeep, deep);
        seen.leastUp = Math.min(seen.leastUp, rot(bowl.q, [0, 1, 0])[1]);
        seen.grip = Math.max(seen.grip, dist(thing.p, grip.thingInHand.p));
      }
    }
    was = [...bowl.p] as Vec3;
  }
  return seen;
};
const say = (how: string, side: HandSide, s: Seen) =>
  console.log(`the bowl in the hand, MEASURED (${how}, ${side}): held ${s.held} ticks; the bowl moved ${mm(s.movedAtTake)} mm on the tick it was taken; the skin's deepest in the bowl ${mm(s.deep)} mm over all of them and ${mm(s.settledDeep)} mm after the blend (${BLEND} ticks); the fingers at the grip's curls by tick ${s.curlsBy}; the bowl ${mm(s.grip)} mm at most from its place in the grip; its up least ${s.leastUp.toFixed(4)} of the room's (${((Math.acos(Math.min(1, s.leastUp)) * 180) / Math.PI).toFixed(1)} degrees off)`);
const holdsIt = (s: Seen) => {
  expect(s.held).toBeGreaterThan(30);
  expect(s.deep, "no skin in the bowl at any tick it is held").toBeLessThan(0.0005);
  expect(s.curlsBy, "the fingers are closed on it").toBeGreaterThan(0);
  expect(s.curlsBy, "within the blend").toBeLessThanOrEqual(BLEND + 1);
  expect(s.grip, "the bowl is at its place in the grip").toBeLessThan(0.0005);
};

describe("the peanut bowl by its rim, by the real mouse", () => {
  const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0];
  for (const side of HAND_SIDES)
    it(`held E and a press on the rim: the ${side} hand has the bowl by its rim, standing upright while it is carried; the button let go, the bowl stands on the table; no peanut made, no poker move`, () => {
      const n = start();
      const { engine, world, bowl } = n;
      const mouse = mouseHands(config, tablePort);
      engine.setSource(mouse);
      let x = 0, y = -0.2;
      const move = (nx: number, ny: number, ticks: number) => {
        const x0 = x, y0 = y;
        for (let i = 1; i <= ticks; i++) {
          x = x0 + ((nx - x0) * i) / ticks;
          y = y0 + ((ny - y0) * i) / ticks;
          mouse.push(world.tick, { type: "move", x, y });
          engine.step(1);
        }
      };
      const key = (what: MouseDo, down: boolean) => {
        mouse.push(world.tick, { type: "key", code: code(what), down });
        engine.step(1);
      };
      /** A place on the rim's plane NUT.inM + 13 mm from the axis, toward the seat. */
      const at = (): Vec3 => {
        const to = [0 - bowl.p[0], 0.9 - bowl.p[2]];
        const l = Math.hypot(to[0]!, to[1]!);
        return [bowl.p[0] + (to[0]! / l) * (NUT.inM + 0.013), bowl.p[1] + BOWL.halfHeight, bowl.p[2] + (to[1]! / l) * (NUT.inM + 0.013)];
      };
      if (side === "left") {
        key("switch", true);
        key("switch", false);
        engine.step(20);
      }
      // the look is turned to the bowl by drags on empty space, as a player's is
      for (let drags = 0; drags < 8; drags++) {
        const sc = mouse.screenOf(at());
        if (!sc || (Math.abs(sc[0]) < 0.5 && Math.abs(sc[1]) < 0.5)) break;
        const dx = Math.max(-0.5, Math.min(0.5, sc[0] * 0.5)), dy = Math.max(-0.5, Math.min(0.5, sc[1] * 0.6));
        const x0 = dx > 0 ? -0.2 : 0.2, y0 = dy > 0 ? 0.4 : 0.95;
        move(x0, y0, 6);
        mouse.push(world.tick, { type: "down" });
        engine.step(2);
        move(x0 + dx, y0 + dy, 20);
        mouse.push(world.tick, { type: "up" });
        engine.step(5);
      }
      let sc = mouse.screenOf(at())!;
      move(sc[0], sc[1], 20);
      engine.step(20);
      key("lean", true);
      engine.step(60);
      sc = mouse.screenOf(at())!;
      move(sc[0], sc[1], 10);
      engine.step(20);
      const pending = JSON.stringify(world.game.pending);
      mouse.push(world.tick, { type: "down" });
      let t = 0;
      const seen = watch(world, bowl, side, () => {
        if (++t === 150) mouse.push(world.tick, { type: "up" });
        engine.step(1);
      }, 330);
      say("the real mouse", side, seen);
      const up = rot(bowl.q, [0, 1, 0])[1];
      console.log(`the bowl let go, MEASURED (the real mouse, ${side}): where "${bowl.where}", in the hand of ${bowl.heldBy}, its up ${up.toFixed(4)} of the room's, ${mm(dist(bowl.p, n.stood))} mm from where it stood; peanuts made ${n.nuts()}`);
      holdsIt(seen);
      expect(seen.leastUp, "the bowl stands upright in the mouse's hand").toBeGreaterThan(0.999);
      expect(bowl.heldBy).toBe(null);
      expect(bowl.where).toBe("table");
      expect(up).toBeGreaterThan(0.999);
      expect(n.nuts(), "no peanut was made").toBe(0);
      expect(JSON.stringify(world.game.pending), "no poker move went with it").toBe(pending);
    });
});

describe("the peanut bowl by its rim, by controller frames", () => {
  for (const side of HAND_SIDES)
    it(`the ${side} controller comes open to the rim from above, pulls its trigger, lifts the bowl 100 mm, brings it down and lets go: the bowl between that hand's pads, no skin in it; it stands on the table again; no peanut`, () => {
      const n = start();
      const { engine, world, bowl } = n;
      const grip = gripFor(side, BOWL);
      // the wrist that has the standing bowl at its place in the grip, of the turns about the bowl's up the one that leaves the wrist nearest the seat
      let q: Quat = [0, 0, 0, 1], p: Vec3 = [0, 0, 0], near = Infinity;
      for (let a = 0; a < 360; a += 15) {
        const tq = qMul(qMul(bowl.q, qAxis([0, 1, 0], (a * Math.PI) / 180)), qConj(grip.thingInHand.q));
        const tp = sub(bowl.p, rot(tq, grip.thingInHand.p));
        const d = dist(tp, [side === "left" ? -0.2 : 0.2, tp[1], 0.9]);
        if (d < near) (near = d), (q = tq), (p = tp);
      }
      const head: Pose = { p: [0, 1.2, 0.9], q: [0, 0, 0, 1] };
      const rest = (s: HandSide): Pose => ({ p: [s === "left" ? -0.25 : 0.25, bowl.p[1] + 0.2, 0.75], q: [0, 0, 0, 1] });
      const over: Vec3 = [p[0], p[1] + 0.1, p[2]];
      const plan: { p: Vec3; trigger: number; ticks: number }[] = [
        { p: over, trigger: 0, ticks: 40 },
        { p, trigger: 0, ticks: 30 },
        { p, trigger: 0, ticks: 10 },
        { p, trigger: 1, ticks: 20 },
        { p: over, trigger: 1, ticks: 30 },
        { p: over, trigger: 1, ticks: 20 },
        { p: [p[0], p[1] + 0.002, p[2]], trigger: 1, ticks: 30 },
        { p: [p[0], p[1] + 0.002, p[2]], trigger: 0, ticks: 40 },
      ];
      let from = rest(side).p, at = from, k = 0, trigger = 0;
      const frame = (): ControllersFrame => {
        const st = plan[0];
        if (st) {
          k++;
          const s = Math.min(1, k / st.ticks);
          at = [0, 1, 2].map((i) => from[i]! + (st.p[i]! - from[i]!) * s) as Vec3;
          trigger = st.trigger;
          if (k >= st.ticks) plan.shift(), (from = st.p), (k = 0);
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
      // (the open hand comes down to the rim: the bowl is not pushed by it)
      engine.step(80);
      const pushed = dist(bowl.p, n.stood);
      const seen = watch(world, bowl, side, () => engine.step(1), 140);
      say("controller frames, the trigger", side, seen);
      const up = rot(bowl.q, [0, 1, 0])[1];
      console.log(`the bowl let go, MEASURED (controller frames, ${side}): the open hand come to the rim pushed it ${mm(pushed)} mm; then where "${bowl.where}", in the hand of ${bowl.heldBy}, its up ${up.toFixed(4)} of the room's, ${mm(dist(bowl.p, n.stood))} mm from where it stood; peanuts made ${n.nuts()}`);
      holdsIt(seen);
      expect(pushed).toBeLessThan(0.001);
      expect(seen.movedAtTake, "the bowl is taken where it stands").toBeLessThan(0.001);
      expect(bowl.heldBy).toBe(null);
      expect(bowl.where).toBe("table");
      expect(up).toBeGreaterThan(0.999);
      expect(n.nuts(), "no peanut was made").toBe(0);
      expect(JSON.stringify(world.game.pending), "no poker move went with it").toBe(pending);
    });
});
