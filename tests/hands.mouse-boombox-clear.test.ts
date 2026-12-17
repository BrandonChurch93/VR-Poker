// AN EMPTY HAND AND THE BOOMBOX IN THE OTHER HAND, BY THE MOUSE (the lead's B9229, Dec 16, 2026: "check and close
// the lingering hand-through-boombox contact using real drawn pose and existing reaches, plus watch/too-far stops.
// Compare plain T and either hand including regrip").
//
// HOW IT IS READ: the boombox's model as the shop draws it on the thing (src/shop/props3d.ts, fitted as
// src/shop/draw3d.ts fits it) where the hand has it, and the hands' own files posed as src/hands/built.ts poses them
// on that tick (the wrist with the head's lean; the sleeve's mean over the ticks before is not read). A point of a
// hand is inside when, in four of the six ways out along the axes, it has met more backs than fronts of the model.
// "skin" is the clay alone; "all" every point of the hand's one mesh (cuff, nails, watch).
//
// MEASURED before the change (ad630be4, night.later, seed 1987): the resting hand stood in the carried boombox on
// every tick (right carrying, leaned: 551 points of skin, 32.5 mm; left carrying, leaned: 4,853 of 6,723, 66.1 mm);
// after Tab the hand the mouse moves stood in it whole (6,329); the pressing hand's thumb and middle finger were
// 169 points in on the key (right carrying, sat back). Plain T added nothing of its own.
//
// What is NOT held here, and is printed as a measure: the pressing hand's sleeve through the press, the carrying
// hand's own sleeve, and the ticks on which the boombox itself is moved across a hand.
// (bought, lookAtIt and take are those of tests/hands.mouse-boombox.test.ts; three-mesh-bvh is the tree's own, as
// tests/men.donnie-loss-clearance.test.ts uses it.)
import * as THREE from "three";
import { MeshBVH } from "three-mesh-bvh";
import { beforeAll, describe, expect, it } from "vitest";
import { waitForBoombox } from "./helpers/wait-for-boombox";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Pose, Vec3, World } from "../src/core/world";
import { builtHandPose, headLean } from "../src/hands/built";
import { poseClayHand } from "../src/hands/clay-pose";
import { dist } from "../src/hands/math";
import { BOUND } from "../src/hands/reach";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { BOOM_CLEAR, EJECT, TURNS, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { KINDS } from "../src/scenes/table/kinds";
import { BOOM_KEYS, keyUnder } from "../src/shop/boomkeys";
import { buildShopKindMesh } from "../src/shop/props3d";
import { readTheList } from "../src/sound/testing/listread";
import { loadClay, type Clay } from "../pipeline/look/bench/hands_tools/hold_fit";

const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
const BOUND_M = BOUND.reachM + BOUND.leanMostM;

const bought = () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  let n = 0;
  night.setSource({
    name: mouse.name,
    at(tick, w) {
      const i = mouse.at(tick, w);
      if (n === 30) i.presses.push("shop.buy:boombox");
      n++;
      return i;
    },
  });
  const box = () => world.things.list.find((t) => t.kind === "boombox");
  const read = { stepMost: 0, stepAt: -1, wristMost: 0, wristAt: -1, headMost: 0 };
  let last: Vec3 | null = null;
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      night.engine.step(1);
      const t = box();
      if (!t) continue;
      const side = world.hands.right.holds === t.id ? "right" : world.hands.left.holds === t.id ? "left" : null;
      const inHand = side ? moreOf(world)[side].thing : null;
      const p: Vec3 = inHand ? [inHand.p[0], inHand.p[1], inHand.p[2]] : [t.p[0], t.p[1], t.p[2]];
      if (last && t.asleep !== undefined) {
        const d = dist(p, last);
        if (side && d > read.stepMost) {
          read.stepMost = d;
          read.stepAt = world.tick;
        }
      }
      last = p;
      const head = world.hands.head.p;
      read.headMost = Math.max(read.headMost, dist(head, seatHead));
      for (const hand of ["left", "right"] as const) {
        const S = shoulderOf(hand, config);
        const far = dist(world.hands[hand].wrist.p, [S[0] + head[0] - seatHead[0], S[1] + head[1] - seatHead[1], S[2] + head[2] - seatHead[2]]);
        if (side === hand && far > read.wristMost) {
          read.wristMost = far;
          read.wristAt = world.tick;
        }
      }
    }
  };
  let x = -0.9;
  let y = 0.95;
  const go = (tx: number, ty: number, ticks: number) => {
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((tx - x0) * i) / ticks;
      y = y0 + ((ty - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  const top = (): Vec3 => {
    const t = box()!;
    return [t.p[0], t.p[1] + 0.149, t.p[2]];
  };
  const inPicture = (at: Vec3): boolean => {
    const s = mouse.screenOf(at);
    return !!s && Math.abs(s[0]) <= 1 && Math.abs(s[1]) <= 1;
  };
  const uses = (): string[] => night.set.shop.dispatchedEvents().map((d) => d.event).filter((e) => e.startsWith("use."));
  const sounds = (): string[] => world.sound.events.filter((e) => e.action === "play").map((e) => e.id);
  waitForBoombox(world, step);
  return { world, mouse, step, go, key, top, box, inPicture, uses, sounds, read, down: () => mouse.push(world.tick, { type: "down" }), up: () => mouse.push(world.tick, { type: "up" }) };
};

/** The look: a drag on empty space from the picture's upper left to its lower right, to the look's own limits. */
const lookAtIt = (n: ReturnType<typeof bought>) => {
  n.go(-0.9, 0.95, 5);
  n.down();
  n.step(2);
  n.go(0.9, -0.95, 20);
  n.up();
  n.step(5);
};
/** The pointer on it, E, the press: the hand that took it. */
const take = (n: ReturnType<typeof bought>) => {
  const s = n.mouse.screenOf(n.top())!;
  n.go(s[0], s[1], 20);
  n.step(10);
  n.key("lean", true);
  n.step(60);
  const leaned = n.mouse.screenOf(n.top());
  if (leaned) n.go(leaned[0], leaned[1], 6);
  n.step(20);
  n.down();
  n.step(120);
  const id = n.box()!.id;
  return n.world.hands.right.holds === id ? ("right" as const) : n.world.hands.left.holds === id ? ("left" as const) : null;
};

type Night = ReturnType<typeof bought>;
const otherOf = (side: HandSide): HandSide => (side === "right" ? "left" : "right");

/** The boombox as the shop draws it, in the thing's own space, metres: all its triangles in one BVH. */
const drawn = (rough: boolean) => {
  const want = KINDS.boombox.size;
  const model = buildShopKindMesh("boombox", "boombox", { shape: "box", size: want, colour: KINDS.boombox.colour }, rough);
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const centre = box.getCenter(new THREE.Vector3());
  const axis = want[0] >= want[1] && want[0] >= want[2] ? 0 : want[1] >= want[2] ? 1 : 2;
  const k = want[axis] / size.getComponent(axis);
  const middle = new THREE.Vector3(centre.x * k, box.min.y * k + want[1] / 2, centre.z * k);
  const pos: number[] = [];
  const v = new THREE.Vector3();
  let meshes = 0;
  model.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    meshes++;
    const g = m.geometry;
    const p = g.getAttribute("position");
    const idx = g.index;
    const n = idx ? idx.count : p.count;
    for (let i = 0; i < n; i++) {
      v.fromBufferAttribute(p, idx ? idx.getX(i) : i).applyMatrix4(m.matrixWorld).multiplyScalar(k).sub(middle);
      pos.push(v.x, v.y, v.z);
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  const bvh = new MeshBVH(geo);
  geo.computeBoundingBox();
  return { bvh, geo, box: geo.boundingBox!.clone(), tris: pos.length / 9, meshes };
};
const DIRS = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, -1)];
const ray = new THREE.Ray();
/** In how many of the six ways out a point of the thing's space is inside a solid of the model (backs met less fronts met, over 0). */
const insideWays = (d: ReturnType<typeof drawn>, p: THREE.Vector3): number => {
  let ways = 0;
  for (const dir of DIRS) {
    ray.origin.copy(p);
    ray.direction.copy(dir);
    const hits = d.bvh.raycast(ray, THREE.DoubleSide);
    let wind = 0;
    for (const h of hits) wind += h.face!.normal.dot(dir) > 0 ? 1 : -1;
    if (wind > 0) ways++;
  }
  return ways;
};
const target = { point: new THREE.Vector3(), distance: 0, faceIndex: 0 };
const mInv = new THREE.Matrix4();
const q4 = new THREE.Quaternion();
const vv = new THREE.Vector3();
const PARTS = ["clay", "cuff", "nails", "button", "strap", "case"];
/** Every point of a hand's one mesh (clay, cuff and the rest) posed at `wrist` against the drawn boombox where `thing` is: points inside by part, the deepest. */
const throughAt = (d: ReturnType<typeof drawn>, clay: Clay, wrist: Pose, pinch: number, curl: never, around: number, thing: Pose) => {
  poseClayHand(clay.rig, clay.side, wrist, pinch, curl, around);
  clay.rig.root.updateMatrixWorld(true);
  clay.mesh.skeleton.update();
  mInv.compose(new THREE.Vector3(...thing.p), q4.set(...thing.q), new THREE.Vector3(1, 1, 1)).invert();
  const part = clay.mesh.geometry.getAttribute("_part");
  const n = clay.mesh.geometry.getAttribute("position").count;
  let inside = 0, deepest = 0;
  const groups: Record<string, number> = {};
  for (let k = 0; k < n; k++) {
    clay.mesh.getVertexPosition(k, vv).applyMatrix4(clay.mesh.matrixWorld).applyMatrix4(mInv);
    if (!d.box.containsPoint(vv)) continue;
    if (insideWays(d, vv) < 4) continue;
    inside++;
    const g = PARTS[part ? Math.round(part.getX(k)) : 0] ?? "other";
    groups[g] = (groups[g] ?? 0) + 1;
    d.bvh.closestPointToPoint(vv, target);
    deepest = Math.max(deepest, target.distance);
  }
  return { inside, deepest, groups };
};

let clays: Record<HandSide, Clay>;
let model: ReturnType<typeof drawn>;
beforeAll(async () => {
  await readTheList();
  clays = { left: await loadClay("left", "rough"), right: await loadClay("right", "rough") };
  model = drawn(true);
});

const thingNow = (n: Night, held: HandSide): Pose | null => {
  const t = moreOf(n.world)[held].thing;
  return t ? { p: [t.p[0], t.p[1], t.p[2]], q: [t.q[0], t.q[1], t.q[2], t.q[3]] as never } : null;
};
/** A hand as src/hands/built.ts draws it on this tick against the boombox where `thing` is: its points inside. */
const drawnThrough = (clay: Clay, w: World, thing: Pose) => {
  const g = builtHandPose(w, clay.side);
  const lean = headLean(w);
  const wrist = lean && g.wrist ? { ...g.wrist, lean, withHead: true } : g.wrist;
  const all = throughAt(model, clay, wrist as Pose, g.pinch, g.curl as never, g.around, thing);
  return { all: all.inside, skin: all.groups.clay ?? 0, deep: all.deepest };
};
const holder = (n: Night): HandSide | null => {
  const id = n.box()?.id;
  return id === undefined ? null : n.world.hands.right.holds === id ? "right" : n.world.hands.left.holds === id ? "left" : null;
};
/** Over `ticks` ticks with the boombox in a hand: the most points of the other hand and of the carrying hand inside it, what was heard and used, and how often a fingertip came onto a key. */
const seen = (n: Night, ticks: number, each?: (i: number) => void) => {
  const s0 = n.sounds().length;
  const u0 = n.uses().length;
  const r = { held: null as HandSide | null, heldSkin: 0, heldAll: 0, otherSkin: 0, otherAll: 0, otherDeep: 0, otherTicks: 0, skinTicks: 0, endOther: 0, comings: 0, keys: new Set<string>(), sounds: [] as string[], uses: [] as string[] };
  let was = false;
  for (let i = 0; i < ticks; i++) {
    each?.(i);
    n.step(1);
    const h = holder(n);
    const t = h ? thingNow(n, h) : null;
    if (!h || !t) continue;
    r.held = h;
    const a = drawnThrough(clays[h], n.world, t);
    const b = drawnThrough(clays[otherOf(h)], n.world, t);
    r.heldSkin = Math.max(r.heldSkin, a.skin);
    r.heldAll = Math.max(r.heldAll, a.all);
    r.otherSkin = Math.max(r.otherSkin, b.skin);
    r.otherAll = Math.max(r.otherAll, b.all);
    r.otherDeep = Math.max(r.otherDeep, b.deep);
    if (b.all > 0) r.otherTicks++;
    if (b.skin > 0) r.skinTicks++;
    r.endOther = b.all;
    const key = keyUnder(n.world, otherOf(h));
    const on = !!key;
    if (key) r.keys.add(key.key);
    if (on && !was) r.comings++;
    was = on;
  }
  r.sounds = n.sounds().slice(s0).filter((id) => id.startsWith("tape."));
  r.uses = n.uses().slice(u0);
  return r;
};
const say = (what: string, n: Night, r: ReturnType<typeof seen>) =>
  console.log(
    `${what}: held by ${r.held}; the other hand's skin ${r.otherSkin} points inside (on ${r.skinTicks} ticks), all ${r.otherAll} (on ${r.otherTicks} ticks, ${r.endOther} at the end), deepest ${(r.otherDeep * 1000).toFixed(1)} mm; ` +
      `the carrying hand's skin ${r.heldSkin}, all ${r.heldAll}; came onto ${[...r.keys].join(",") || "no key"} ${r.comings} time(s); sounds ${r.sounds.join(",") || "none"}; uses ${r.uses.join(",") || "none"}; ` +
      `door open ${n.world.shop?.tapeDoorOpen}, playing ${n.world.shop?.boomboxPlaying}; wrists L ${n.world.hands.left.wrist.p.map((x) => x.toFixed(3))} R ${n.world.hands.right.wrist.p.map((x) => x.toFixed(3))}`,
  );
/** T, or Shift and T: down now, up 20 ticks later. */
const tKey = (n: Night, shift: boolean) => (i: number) => {
  if (i === 0) n.mouse.push(n.world.tick, { type: "key", code: code("tip"), down: true, shift });
  if (i === 20) n.mouse.push(n.world.tick, { type: "key", code: code("tip"), down: false, shift });
};
const tab = (n: Night) => {
  n.key("switch", true);
  n.step(2);
  n.key("switch", false);
};
/** A wrist's way from its shoulder as the head has it, metres. */
const fromShoulder = (n: Night, side: HandSide): number => {
  const S = shoulderOf(side, config);
  const head = n.world.hands.head.p;
  return dist(n.world.hands[side].wrist.p, [S[0] + head[0] - seatHead[0], S[1] + head[1] - seatHead[1], S[2] + head[2] - seatHead[2]]);
};
const TAPE = config.music.tape.id;

describe("an empty hand keeps out of the boombox the other hand has, by the mouse (B9229)", () => {
  it("the handle and the body the press keeps out of are where the model has them", () => {
    for (const rough of [true, false]) {
      const d = drawn(rough);
      const pos = d.geo.getAttribute("position");
      const over = new THREE.Box3();
      const v = new THREE.Vector3();
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        if (v.y > BOOM_KEYS.topY + BOOM_KEYS.upM + 0.001) over.expandByPoint(v);
      }
      console.log(`the boombox's model, ${rough ? "rough" : "film"} tier, ${d.tris} triangles: box ${d.box.min.toArray().map((x) => x.toFixed(4))} to ${d.box.max.toArray().map((x) => x.toFixed(4))}; over the keys its points lie from ${over.min.toArray().map((x) => x.toFixed(4))} to ${over.max.toArray().map((x) => x.toFixed(4))}`);
      // all that stands over the keys is the handle, inside the box the press keeps out of
      expect(over.min.x).toBeGreaterThanOrEqual(-BOOM_CLEAR.handle.halfX);
      expect(over.max.x).toBeLessThanOrEqual(BOOM_CLEAR.handle.halfX);
      expect(over.min.z).toBeGreaterThanOrEqual(BOOM_CLEAR.handle.z[0]);
      expect(over.max.z).toBeLessThanOrEqual(BOOM_CLEAR.handle.z[1]);
      // and the whole model is inside the kind's box, which the empty hand keeps out of
      const half = KINDS.boombox.size.map((x) => x / 2 + 0.0015);
      expect(Math.max(-d.box.min.x, d.box.max.x)).toBeLessThanOrEqual(half[0]!);
      expect(Math.max(-d.box.min.y, d.box.max.y)).toBeLessThanOrEqual(half[1]!);
      expect(Math.max(-d.box.min.z, d.box.max.z)).toBeLessThanOrEqual(half[2]!);
    }
  });

  for (const which of ["right", "left"] as const) {
    for (const leaned of [true, false]) {
      it(`the ${which} hand carries it, ${leaned ? "leaned to it" : "sat back"}: the other hand rests clear of it on its arm; plain T plays; Shift and T presses Eject once with no skin in it; the hand is back where it rested`, () => {
        const n = bought();
        const { world } = n;
        lookAtIt(n);
        if (which === "left") {
          tab(n);
          n.step(10);
        }
        expect(take(n)).toBe(which);
        if (!leaned) {
          n.key("lean", false);
          n.step(150);
        }
        const by = otherOf(which);
        // at rest
        const rest = seen(n, 30);
        say(`${which} carries, ${leaned ? "leaned" : "sat back"}, at rest`, n, rest);
        expect(rest.otherAll, "the resting hand, every point").toBe(0);
        expect(rest.heldSkin, "the carrying hand's skin").toBe(0);
        const at: Vec3 = [world.hands[by].wrist.p[0], world.hands[by].wrist.p[1], world.hands[by].wrist.p[2]];
        console.log(`  the resting ${by} wrist at ${at.map((x) => x.toFixed(3))}: ${fromShoulder(n, by).toFixed(3)} m from its shoulder (arm ${ARM_M} m), ${dist(at, world.hands[which].wrist.p).toFixed(3)} m from the carrying wrist`);
        // the reach as it was: on the arm as drawn, and the wrists apart as they were kept
        expect(fromShoulder(n, by)).toBeLessThanOrEqual(ARM_M + 1e-6);
        expect(dist(at, world.hands[which].wrist.p)).toBeGreaterThanOrEqual(0.2 - 1e-6);
        // plain T: the carrying finger; it plays, once, and no hand is in it
        const t = seen(n, 80, tKey(n, false));
        say("  plain T", n, t);
        expect(t.otherAll).toBe(0);
        expect(t.heldSkin).toBe(0);
        expect(t.comings).toBe(0);
        expect(t.uses).toEqual(["use.boombox.play"]);
        expect(t.sounds).toEqual(["tape.buttons", "tape.hiss", TAPE]);
        // Shift and T: one press of Eject, no skin in the boombox on any tick
        const e = seen(n, 160, tKey(n, true));
        say("  Shift and T", n, e);
        expect([...e.keys]).toEqual(["eject"]);
        expect(e.comings).toBe(1);
        expect(e.sounds).toEqual(["tape.buttons"]);
        expect(e.uses).toEqual(["use.boombox.stop"]);
        expect(world.shop?.tapeDoorOpen).toBe(true);
        expect(e.otherSkin, "the pressing hand's skin").toBe(0);
        expect(e.heldSkin).toBe(0);
        // and it is back where it rested, clear
        expect(dist(world.hands[by].wrist.p, at)).toBeLessThan(0.002);
        expect(e.endOther).toBe(0);
        // T after it: seated, shut, playing, once
        const again = seen(n, 80, tKey(n, false));
        expect(again.uses).toEqual(["use.boombox.play"]);
        expect(again.sounds).toEqual(["tape.buttons", "tape.load", "tape.hiss", TAPE]);
        expect(again.otherAll).toBe(0);
      }, 300_000);
    }
  }

  for (const which of ["right", "left"] as const) {
    it(`the ${which} hand turns the door toward the player: the other hand presses Eject without passing through the case`, () => {
      const n = bought();
      lookAtIt(n);
      if (which === "left") {
        tab(n);
        n.step(10);
      }
      expect(take(n)).toBe(which);
      n.key("lean", false);
      n.step(150);
      n.key("turn", true);
      n.step(2);
      n.key("turn", false);
      n.step(100);
      const e = seen(n, 160, tKey(n, true));
      say("Eject with door facing player", n, e);
      expect([...e.keys]).toEqual(["eject"]);
      expect(e.comings).toBe(1);
      expect(e.sounds).toEqual(["tape.buttons"]);
      expect(n.world.shop?.tapeDoorOpen).toBe(true);
      expect(e.otherSkin, "the pressing hand's skin").toBe(0);
      expect(e.heldSkin, "the carrying hand's skin").toBe(0);
      expect(e.endOther).toBe(0);
    }, 120_000);

    it(`after Tab with the ${which} hand's boombox latched: the hand the mouse moves does not go into it, T and Shift and T do nothing; taken again, T stops and Shift and T ejects, once each`, () => {
      const n = bought();
      const { world } = n;
      lookAtIt(n);
      if (which === "left") {
        tab(n);
        n.step(10);
      }
      expect(take(n)).toBe(which);
      expect(seen(n, 80, tKey(n, false)).uses).toEqual(["use.boombox.play"]);
      tab(n);
      // the pointer stands on the boombox: the empty hand is asked into it
      const latched = seen(n, 150);
      say(`${which} carries, latched by Tab, the pointer on it`, n, latched);
      expect(latched.held).toBe(which);
      expect(latched.otherAll, "the hand the mouse moves, every point, every tick").toBe(0);
      const idleT = seen(n, 60, tKey(n, false));
      const idleE = seen(n, 100, tKey(n, true));
      say("  T, then Shift and T, latched", n, idleE);
      for (const r of [idleT, idleE]) {
        expect(r.sounds).toEqual([]);
        expect(r.uses).toEqual([]);
        expect(r.comings).toBe(0);
        expect(r.otherAll).toBe(0);
      }
      expect(world.shop?.boomboxPlaying).toBe(true);
      expect(world.shop?.tapeDoorOpen).toBe(false);
      // the pointer across it and back
      const box = thingNow(n, which)!;
      const m = n.mouse.screenOf(box.p) ?? n.mouse.screenOf(world.hands[otherOf(which)].wrist.p) ?? [0, -0.5];
      const across = seen(n, 120, (i) => n.mouse.push(world.tick, { type: "move", x: m[0] + (i < 30 ? -0.3 + i * 0.02 : i < 60 ? 0.3 - (i - 30) * 0.02 : 0), y: m[1] }));
      say("  the pointer across it and back onto it", n, across);
      expect(across.otherSkin, "the hand the mouse moves, its skin, every tick").toBe(0);
      // taken again: Tab back, the button
      tab(n);
      n.step(5);
      n.down();
      const back = seen(n, 150);
      say("  taken again", n, back);
      expect(back.otherSkin).toBe(0);
      expect(back.endOther).toBe(0);
      const stop = seen(n, 80, tKey(n, false));
      expect(stop.uses).toEqual(["use.boombox.stop"]);
      expect(stop.sounds).toEqual(["tape.buttons"]);
      const e = seen(n, 160, tKey(n, true));
      say("  Shift and T after it is taken again", n, e);
      expect(e.comings).toBe(1);
      expect([...e.keys]).toEqual(["eject"]);
      expect(e.sounds).toEqual(["tape.buttons"]);
      expect(e.uses).toEqual([]);
      expect(world.shop?.tapeDoorOpen).toBe(true);
      expect(e.otherSkin).toBe(0);
    }, 300_000);
  }

  it("latched by the pointer leaving the page and taken again by the button: T and Shift and T do nothing latched, and each works once after", () => {
    const n = bought();
    const { world } = n;
    lookAtIt(n);
    const which = take(n)!;
    expect(which).not.toBeNull();
    n.mouse.push(world.tick, { type: "cancel" });
    const latched = seen(n, 60);
    expect(latched.otherAll).toBe(0);
    const idleT = seen(n, 60, tKey(n, false));
    const idleE = seen(n, 100, tKey(n, true));
    for (const r of [idleT, idleE]) {
      expect(r.sounds).toEqual([]);
      expect(r.uses).toEqual([]);
      expect(r.comings).toBe(0);
      expect(r.otherAll).toBe(0);
    }
    expect(world.shop?.tapeDoorOpen).toBe(false);
    n.down();
    expect(seen(n, 60).otherAll).toBe(0);
    const play = seen(n, 80, tKey(n, false));
    expect(play.uses).toEqual(["use.boombox.play"]);
    const e = seen(n, 160, tKey(n, true));
    say("latched by cancel, taken again, Shift and T", n, e);
    expect(e.comings).toBe(1);
    expect(e.uses).toEqual(["use.boombox.stop"]);
    expect(e.otherSkin).toBe(0);
    expect(world.shop?.tapeDoorOpen).toBe(true);
  }, 300_000);

  it("the stops: with the watch up, and with no way onto the Eject key that has every joint out of the boombox (carried far to the carrying hand's side, sat back, the ways onto a boombox brought to him MADE UP none), Shift and T is no press, no sound and no reach begun; the ways as they are, it is brought and pressed once there; plain T still plays", () => {
    // the watch up, then the right hand takes it
    {
      const n = bought();
      const { world } = n;
      lookAtIt(n);
      n.key("watch", true);
      n.step(2);
      n.key("watch", false);
      n.step(90);
      expect(take(n)).toBe("right");
      const at: Vec3 = [world.hands.left.wrist.p[0], world.hands.left.wrist.p[1], world.hands.left.wrist.p[2]];
      const rest = seen(n, 30);
      const e = seen(n, 140, tKey(n, true));
      say("the watch up, the right hand carries, Shift and T", n, e);
      console.log(`  the watch's hand moved ${(dist(at, world.hands.left.wrist.p) * 1000).toFixed(2)} mm`);
      expect(rest.otherAll).toBe(0);
      expect(e.sounds).toEqual([]);
      expect(e.uses).toEqual([]);
      expect(e.comings).toBe(0);
      expect(e.otherAll).toBe(0);
      expect(dist(at, world.hands.left.wrist.p)).toBeLessThan(1e-6);
      expect(world.shop?.tapeDoorOpen).toBe(false);
      const t = seen(n, 80, tKey(n, false));
      expect(t.uses).toEqual(["use.boombox.play"]);
    }
    // too far: the boombox carried away to the carrying hand's side, sat back. MEASURED before the stop (the way
    // farthest from the carrying hand taken for want of a clear one): one press at each of these four places with
    // 1,030 to 1,076 points of the pressing hand's skin inside the boombox, 12.2 mm, on 40 ticks.
    // SINCE THE BOOMBOX IS BROUGHT TO HIM FOR THE PRESS (the lead's B9783 and B9790, Dec 16, 2026; mouse.ts, `eject`)
    // there is a way at each of these four places: MEASURED 4 pressed, 0 stopped, the pressing hand's skin 0 points
    // inside, and this row red on its count of stops. The stop is kept by a MADE-UP want of ways: one night with
    // the ways onto a boombox turned to him taken away for each press (EJECT.frontDeg emptied, the control of
    // tests/hands.mouse-boombox-eject-served.test.ts), where every line of the row as it was holds; then a night
    // with the ways as they are, where each place is pressed once. (Plain T after presses is heard with tape.load:
    // the door has been open, src/shop/items.ts.)
    for (const madeUp of [true, false]) {
      const n = bought();
      const { world } = n;
      lookAtIt(n);
      expect(take(n)).toBe("right");
      n.key("lean", false);
      n.step(150);
      const y = n.mouse.screenOf(thingNow(n, "right")!.p)?.[1] ?? -0.5;
      let stops = 0;
      let presses = 0;
      for (const x of [0.2, 0.5, 0.8, 0.98]) {
        n.go(x, y, 30);
        n.step(90);
        const box = thingNow(n, "right")!;
        const at: Vec3 = [world.hands.left.wrist.p[0], world.hands.left.wrist.p[1], world.hands.left.wrist.p[2]];
        let moved = 0;
        const ways = madeUp ? EJECT.frontDeg.splice(0) : [];
        let e: ReturnType<typeof seen>;
        try {
          e = seen(n, 160, (i) => {
            tKey(n, true)(i);
            moved = Math.max(moved, dist(at, world.hands.left.wrist.p));
          });
        } finally {
          EJECT.frontDeg.push(...ways);
        }
        moved = Math.max(moved, dist(at, world.hands.left.wrist.p));
        say(`the pointer at x ${x}${madeUp ? ", the ways onto a boombox brought to him MADE UP none" : ", the ways as they are"}: the boombox at ${box.p.map((v) => v.toFixed(3))}, Shift and T`, n, e);
        console.log(`  the left wrist went at most ${(moved * 1000).toFixed(1)} mm from where it rested; it rests ${fromShoulder(n, "left").toFixed(3)} m from its shoulder (bound ${BOUND_M.toFixed(2)} m)`);
        if (e.comings === 0) {
          // no press: nothing heard, nothing used, and no reach begun
          stops++;
          expect(e.sounds).toEqual([]);
          expect(e.uses).toEqual([]);
          expect(moved).toBeLessThan(0.001);
        } else {
          presses++;
          expect(e.comings).toBe(1);
          expect(e.sounds).toEqual(["tape.buttons"]);
          expect(e.otherSkin).toBe(0);
        }
        expect(world.hands.right.holds).toBe(n.box()!.id);
      }
      console.log(`  ${madeUp ? "the ways MADE UP none" : "the ways as they are"}: ${presses} place(s) pressed, ${stops} stopped`);
      if (madeUp) expect(stops, "a place with no clear way onto the key was tried").toBeGreaterThan(0);
      else expect([presses, stops], "the ways as they are: each place pressed, none stopped").toEqual([4, 0]);
      // and plain T there, the carrying finger's: it plays
      const t = seen(n, 80, tKey(n, false));
      expect(t.uses).toEqual(["use.boombox.play"]);
      expect(t.sounds).toEqual(madeUp ? ["tape.buttons", "tape.hiss", TAPE] : ["tape.buttons", "tape.load", "tape.hiss", TAPE]);
      expect(t.otherAll).toBe(0);
    }
  }, 300_000);

  // A REAL STOP, the source and its ways untouched (the lead's B10066, Dec 17, 2026: "keep a real negative control,
  // not a weaker assertion"). The four far places of the row above have had a way since the boombox is brought to
  // him, so nothing real is refused there and its stop is a made-up one. Here one is refused as the source stands:
  // the left hand carries it, leaned to it with E held, turned to him by F once, and the way from where the right
  // hand rests out past the boombox's end goes through the boombox (mouse.ts, `eject`, "ONE ALREADY TURNED TO HIM").
  // SEEN RED with that refusal taken out of `eject` for the run (see the commit). AN OPEN MISS, and recovered by
  // sitting back: the same boombox turned the same way, one press.
  it("a real stop, nothing made up: the left hand carries it leaned to it, turned to him by F once, and the right hand's way out past its end goes through it: Shift and T is no press, no sound, no reach begun, no point of the hand in it and nothing left waiting; sat back, turned the same way, it is pressed once with no skin in it", () => {
    const n = bought();
    const { world } = n;
    lookAtIt(n);
    tab(n);
    n.step(10);
    expect(take(n)).toBe("left");
    n.key("turn", true);
    n.step(2);
    n.key("turn", false);
    n.step(100);
    const state = () => {
      const st = (n.mouse.save() as { s: { ejecting?: unknown; left: { turn: number }; right: { mode: string; line: unknown[]; holds: unknown } } }).s;
      return { waiting: st.ejecting ?? null, turn: TURNS[st.left.turn], mode: st.right.mode, line: st.right.line.length, holds: st.right.holds ?? null };
    };
    const before = state();
    expect(before.turn).toBe("you");
    expect(before.waiting).toBeNull();
    const rest = seen(n, 30);
    expect(rest.otherAll, "the resting hand, every point").toBe(0);
    const at: Vec3 = [world.hands.right.wrist.p[0], world.hands.right.wrist.p[1], world.hands.right.wrist.p[2]];
    let moved = 0;
    const e = seen(n, 200, (i) => {
      tKey(n, true)(i);
      moved = Math.max(moved, dist(at, world.hands.right.wrist.p));
    });
    moved = Math.max(moved, dist(at, world.hands.right.wrist.p));
    say("the left hand carries, leaned, turned to him, the source as it is: Shift and T", n, e);
    console.log(`  the right wrist went at most ${(moved * 1000).toFixed(1)} mm from where it rested; the mouse has ${JSON.stringify(state())}`);
    expect(e.comings, "a fingertip came onto a key").toBe(0);
    expect(e.otherSkin, "the pressing hand's skin").toBe(0);
    expect(e.otherAll, "the pressing hand, every point, every tick").toBe(0);
    expect(e.sounds).toEqual([]);
    expect(e.uses).toEqual([]);
    expect(moved, "a reach begun").toBeLessThan(0.001);
    expect(world.shop?.tapeDoorOpen).toBe(false);
    expect(state(), "the mouse's own state after the miss").toEqual(before);
    expect(world.hands.left.holds).toBe(n.box()!.id);
    // sat back, turned the same way: the same key, once
    n.key("lean", false);
    n.step(150);
    expect(state().turn).toBe("you");
    const r = seen(n, 200, tKey(n, true));
    say("  sat back, turned the same way: Shift and T", n, r);
    expect([...r.keys]).toEqual(["eject"]);
    expect(r.comings).toBe(1);
    expect(r.sounds).toEqual(["tape.buttons"]);
    expect(r.otherSkin, "the pressing hand's skin").toBe(0);
    expect(r.heldSkin, "the carrying hand's skin").toBe(0);
    expect(world.shop?.tapeDoorOpen).toBe(true);
    expect(world.hands.left.holds).toBe(n.box()!.id);
  }, 300_000);
});
