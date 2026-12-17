// THE PRESSING HAND OUT OF A SERVED BOOMBOX CARRIED AS IT LAY (the lead's B9709: "no auto-open"; B9734: "measure
// cost, contact and rail before proposing"). The mesh measure is that of tests/hands.mouse-boombox-clear.test.ts
// (its helpers copied; `bought` and `lookAtIt` are those of tests/hands.mouse-boombox-eject-served.test.ts), the
// bar its own: no point of the pressing hand's skin inside the drawn boombox on any tick of Shift and T.
// "Every point" (cuff and the rest with the skin) is printed by part, not barred; the carry at rest is read apart
// from the press (B9738: "record which part accounts for the remaining mesh hits, and separate existing carry
// from new presses").
// MEASURED BEFORE the all-round stage of `eject` (mouse.ts of 8c9525d1), 3 of 5 red: no key on the second boombox
// in either hand nor on the third. AS IT WAS, not the press's doing: the carrying right hand's cuff at rest, 14
// points inside the first boombox and 190 inside the third; the old way's pressing hand, the left hand carrying
// the first: cuff 128 points on 68 ticks, 35.6 mm deep, skin 0.
// MEASURED WITH that stage (52af699, held by the lead's B9738), 2 of 5 red: the second in the right hand, skin 209
// points on 8 ticks (at the most clay 40 with cuff 1,038; every point 1,078 on 122 ticks, 65.9 mm deep); the
// third, skin 0, cuff 514 on 106 ticks, 64.7 mm; the second in the left hand, no key (the open defect).
// AS IT IS NOW (the lead's B9783 and B9790: the old grasp, the direct way where there is one, else the boombox
// brought to him for the press and taken back; that stage and the turned grasp, BOOM_TAKE, are out), 5 of 5 pass:
// the pressing hand's skin 0 on all five; its cuff 0, 126, 126, 128 and 112 points, 20.9 to 35.6 mm deep, AN OPEN
// ISSUE kept apart (B9814: "Keep the cuffs listed as a separate open issue"), printed, not barred.
// F ALONE, the resting hand out of the turning boombox (B9790), is the second describe, at the foot.
import * as THREE from "three";
import { MeshBVH } from "three-mesh-bvh";
import { beforeAll, describe, expect, it } from "vitest";
import { waitForBoombox } from "./helpers/wait-for-boombox";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Pose, Thing, Vec3, World } from "../src/core/world";
import { builtHandPose, headLean } from "../src/hands/built";
import { poseClayHand } from "../src/hands/clay-pose";
import { dist } from "../src/hands/math";
import { BOUND } from "../src/hands/reach";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { BOOM_CLEAR, BOOM_TURN, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { KINDS } from "../src/scenes/table/kinds";
import { doorShareOf } from "../src/shop/boomdoor";
import { BOOM_KEYS, keyUnder } from "../src/shop/boomkeys";
import { buildShopKindMesh } from "../src/shop/props3d";
import { readTheList } from "../src/sound/testing/listread";
import { loadClay, type Clay } from "../pipeline/look/bench/hands_tools/hold_fit";

const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
const BOUND_M = BOUND.reachM + BOUND.leanMostM;

const SERVE_MOST = 2400 * 3;
const bought = (nth = 0) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  let n = 0;
  let buyNow = false;
  night.setSource({
    name: mouse.name,
    at(tick, w) {
      const i = mouse.at(tick, w);
      if (n === 30 || n === 40 || n === 50 || buyNow) i.presses.push("shop.buy:boombox");
      buyNow = false;
      n++;
      return i;
    },
  });
  const mine = (): Thing[] => world.shop.bought.map((row) => world.things.list.find((t) => t.data?.bought === row.uid)).filter((t): t is Thing => !!t);
  const box = () => mine()[nth];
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
  const ready = () => mine().length === 3 && mine().every((t) => t.asleep && t.where === "floor");
  while (world.tick < SERVE_MOST && !ready()) step(1);
  if (!ready()) throw new Error(`three boomboxes not at rest by the floor by tick ${SERVE_MOST}`);
  step(60);
  return { buy: () => { buyNow = true; }, world, mouse, step, go, key, top, box, inPicture, uses, sounds, read, down: () => mouse.push(world.tick, { type: "down" }), up: () => mouse.push(world.tick, { type: "up" }) };
};

/** The look: a drag on empty space from the picture's upper left to its lower right, to the look's own limits. */
const lookAtIt = (n: ReturnType<typeof bought>) => {
  const side = n.box()!.p[0] < 0 ? -1 : 1;
  n.go(-0.9 * side, 0.95, 5);
  n.down();
  n.step(2);
  n.go(0.9 * side, -0.95, 20);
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
  return { all: all.inside, skin: all.groups.clay ?? 0, deep: all.deepest, groups: all.groups as Record<string, number> };
};
const holder = (n: Night): HandSide | null => {
  const id = n.box()?.id;
  return id === undefined ? null : n.world.hands.right.holds === id ? "right" : n.world.hands.left.holds === id ? "left" : null;
};
/** Over `ticks` ticks with the boombox in a hand: the most points of the other hand and of the carrying hand inside it, what was heard and used, and how often a fingertip came onto a key. */
const seen = (n: Night, ticks: number, each?: (i: number) => void) => {
  const s0 = n.sounds().length;
  const u0 = n.uses().length;
  const r = { held: null as HandSide | null, heldSkin: 0, heldAll: 0, otherSkin: 0, otherAll: 0, otherDeep: 0, otherTicks: 0, skinTicks: 0, endOther: 0, comings: 0, keys: new Set<string>(), sounds: [] as string[], uses: [] as string[], parts: "", heldParts: "", firstTick: -1, lastTick: -1, onTick: -1 };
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
    if (a.all > r.heldAll) r.heldParts = Object.entries(a.groups).map(([k, v]) => `${k} ${v}`).join(", ");
    r.heldSkin = Math.max(r.heldSkin, a.skin);
    r.heldAll = Math.max(r.heldAll, a.all);
    r.otherSkin = Math.max(r.otherSkin, b.skin);
    if (b.all > r.otherAll) r.parts = Object.entries(b.groups).map(([k, v]) => `${k} ${v}`).join(", ");
    if (b.all > 0) {
      if (r.firstTick < 0) r.firstTick = i;
      r.lastTick = i;
    }
    r.otherAll = Math.max(r.otherAll, b.all);
    r.otherDeep = Math.max(r.otherDeep, b.deep);
    if (b.all > 0) r.otherTicks++;
    if (b.skin > 0) r.skinTicks++;
    r.endOther = b.all;
    const key = keyUnder(n.world, otherOf(h));
    const on = !!key;
    if (key) r.keys.add(key.key);
    if (on && !was) {
      r.comings++;
      r.onTick = i;
    }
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


/** He sits back: E let go, the pointer to the middle of the picture's lower part. */
const sitBack = (n: Night) => {
  n.key("lean", false);
  n.go(0, 1 - (520 / 720) * 2, 20);
  n.step(120);
};

describe("Shift and T on a served boombox carried as it lay: the pressing hand out of it (B9709, B9734, B9738)", () => {
  // (the third lies past the reach of the hand across. The second in the LEFT hand was the OPEN DEFECT of
  // tests/hands.mouse-boombox-eject-served.test.ts, no way to the key as it is carried: it is brought to him now
  // and its row passes; the row keeps its name.)
  for (const [nth, hand] of [[0, "right"], [1, "right"], [2, "right"], [0, "left"], [1, "left"]] as const) {
    it(`boombox ${nth + 1} of 3 in the ${hand} hand, sat back${nth === 1 && hand === "left" ? " (the open defect of B9724)" : ""}: Shift and T presses Eject once with no skin in it, twice`, () => {
      const n = bought(nth);
      if (hand === "left") {
        tab(n);
        n.step(10);
      }
      lookAtIt(n);
      expect(take(n)).toBe(hand);
      sitBack(n);
      // THE CARRY AS IT IS, before any press (not the press's doing): what of each hand is in the boombox at rest
      const rest = seen(n, 30);
      console.log(`MEASURED boombox ${nth + 1} of 3, ${hand} hand, AT REST before the press: the carrying hand's skin ${rest.heldSkin}, all ${rest.heldAll} (${rest.heldParts || "none"}); the other hand's skin ${rest.otherSkin}, all ${rest.otherAll} (${rest.parts || "none"})`);
      expect(rest.otherAll, "the resting hand, every point").toBe(0);
      const first = seen(n, 270, tKey(n, true));
      say(`MEASURED boombox ${nth + 1} of 3, ${hand} hand, Shift and T`, n, first);
      console.log(`  THE PRESS: the pressing hand's parts at the most: ${first.parts || "none"}; inside from tick ${first.firstTick} to ${first.lastTick} of the press, on the key at tick ${first.onTick}; the carrying hand's meanwhile: ${first.heldParts || "none"}`);
      expect([...first.keys]).toEqual(["eject"]);
      expect(first.comings).toBe(1);
      expect(n.world.shop?.tapeDoorOpen).toBe(true);
      expect(first.otherSkin, "the pressing hand's skin").toBe(0);
      expect(first.heldSkin, "the carrying hand's skin").toBe(0);
      seen(n, 80, tKey(n, false));
      seen(n, 80, tKey(n, false));
      expect(n.world.shop?.boomboxPlaying).toBe(false);
      const again = seen(n, 270, tKey(n, true));
      say(`MEASURED boombox ${nth + 1} of 3, ${hand} hand, Shift and T again`, n, again);
      expect(again.comings).toBe(1);
      expect(n.world.shop?.tapeDoorOpen).toBe(true);
      expect(again.otherSkin, "the pressing hand's skin, the second press").toBe(0);
    }, 240_000);
  }
});

// F ALONE (the lead's B9790, Dec 16, 2026: "If the F path by itself cuts into the free hand, please own that
// move-before-turn"). F turns the carried boombox to him; three more bring it round to as it was carried.
// MEASURED before any mend (a scratch run, night.later, seed 1987): the first boombox in the right hand turned
// through the resting hand, 52 points of its skin inside on 1 tick; the third in the right hand 309 points on
// 8 ticks, 24.9 mm deep.
/** The least a boombox is turned by one F in these rows, degrees. OWN NUMBER: a turn that was not made reads 0; MEASURED, the least of the twenty turns is 17.2 (the second boombox in the left hand, to him; the number stood at 20 for one run and was wrong). */
const TURNED_LEAST_DEG = 5;
describe("F alone on a served boombox, sat back: the resting hand out of it (B9790)", () => {
  for (const [nth, hand] of [[0, "right"], [1, "right"], [2, "right"], [0, "left"], [1, "left"]] as const) {
    it(`boombox ${nth + 1} of 3 in the ${hand} hand: F turns it to him and F three times more brings it round, no skin of the resting hand in it on any tick`, () => {
      const n = bought(nth);
      if (hand === "left") {
        tab(n);
        n.step(10);
      }
      lookAtIt(n);
      expect(take(n)).toBe(hand);
      sitBack(n);
      const rest = seen(n, 30);
      expect(rest.otherAll, "the resting hand, every point, before F").toBe(0);
      const f = (i: number) => {
        if (i === 0) n.key("turn", true);
        if (i === 4) n.key("turn", false);
      };
      // (the boombox as it stands, and how far it is turned from a pose, degrees)
      const pose = (): Pose => {
        const t = thingNow(n, hand)!;
        return { p: [...t.p] as Vec3, q: [...t.q] as Pose["q"] };
      };
      const degBetween = (a: Pose, b: Pose) => (2 * Math.acos(Math.min(1, Math.abs(a.q[0] * b.q[0] + a.q[1] * b.q[1] + a.q[2] * b.q[2] + a.q[3] * b.q[3]))) * 180) / Math.PI;
      const first = pose();
      const turns: { r: ReturnType<typeof seen>; deg: number; began: number }[] = [];
      for (const to of ["to him", "to the men", "up", "as it was carried"]) {
        const before = pose();
        let began = -1;
        const r = seen(n, 150, (i) => {
          f(i);
          if (began < 0 && degBetween(before, pose()) > 1) began = i;
        });
        const deg = degBetween(before, pose());
        turns.push({ r, deg, began });
        console.log(`MEASURED boombox ${nth + 1} of 3, ${hand} hand, F (${to}): the boombox turned ${deg.toFixed(1)} degrees, its turn begun by tick ${began} after F; the resting hand's skin ${r.otherSkin} points inside (on ${r.skinTicks} ticks), all ${r.otherAll} (on ${r.otherTicks} ticks, ticks ${r.firstTick} to ${r.lastTick}, ${r.endOther} at the end; ${r.parts || "none"}), deepest ${(r.otherDeep * 1000).toFixed(1)} mm; the carrying hand's skin ${r.heldSkin}, all ${r.heldAll}; held by ${r.held}`);
      }
      const last = pose();
      console.log(`MEASURED boombox ${nth + 1} of 3, ${hand} hand, after F four times: the boombox ${(dist(first.p, last.p) * 1000).toFixed(2)} mm and ${degBetween(first, last).toFixed(2)} degrees from where it was carried`);
      for (const [i, t] of turns.entries()) {
        expect(t.r.otherSkin, `F number ${i + 1}: the resting hand's skin`).toBe(0);
        expect(t.r.held, `F number ${i + 1}: still in the hand`).toBe(hand);
        // (F is not lost: the boombox is turned by each, begun no later than the wait's most and a tick)
        expect(t.deg, `F number ${i + 1}: the boombox turned, degrees`).toBeGreaterThan(TURNED_LEAST_DEG);
        expect(t.began, `F number ${i + 1}: the tick its turn began by`).toBeGreaterThanOrEqual(0);
        expect(t.began, `F number ${i + 1}: the tick its turn began by`).toBeLessThanOrEqual(BOOM_TURN.waitTicks + 2);
      }
      expect(dist(first.p, last.p), "round again: the boombox where it was carried").toBeLessThan(0.001);
      expect(degBetween(first, last), "round again: turned as it was carried, degrees").toBeLessThan(0.5);
    }, 240_000);
  }
});

// F, THEN THE KEYS (the lead's B9887, Dec 17, 2026: "then move to the next open normal-use control or
// obstruction"). The rows above press the keys of a boombox carried as it lay, and turn it with no key pressed.
// Here it is turned first (F once: to him; twice: to the men; three times: up) and then used: T plays, Shift and T
// opens the door, T seats the tape and plays again. One result each, no skin of either hand in it, the boombox
// left turned as it was before the press.
// MEASURED before the mend (mouse.ts of 06ab0c38, night.later, seed 1987), 9 of 15 red: turned to the men Shift and
// T did nothing in four of the five pairs (every way of the finger has a joint in the boombox); turned up, upside
// down, nothing in all five. NOW a boombox turned to the men is brought to him for the press as one carried as it
// lay is, and taken back. UPSIDE DOWN IT STAYS A MISS, its rows say so: brought, it came round through the
// pressing hand in one pair (3,449 points of skin inside on 20 ticks) and had no way in three. SEEN RED, 1 of the
// 5 rows of the miss, before nothing moved upside down: the first boombox in the left hand, the pressing hand
// went out and came back with nothing pressed and 44 points of its skin in the boombox on 19 ticks, 0.6 mm (and
// in the right hand out and back, its cuff 18 points). Upside down neither hand moves now.
describe("F, then T and Shift and T on a served boombox, sat back: one result each, no skin in it (B9887)", () => {
  for (const [nth, hand] of [[0, "right"], [1, "right"], [2, "right"], [0, "left"], [1, "left"]] as const) {
    for (const fs of [1, 2, 3] as const) {
      const name = fs === 3 ? "F three times (up, upside down), AN OPEN MISS (B9898): T plays, Shift and T presses nothing, nothing heard, the door shut, no skin in it, the boombox not moved, T stops" : `F ${fs === 1 ? "once (to him)" : "twice (to the men)"}: T plays, Shift and T presses Eject once, T plays again, no skin in it, the boombox left as it was turned`;
      it(`boombox ${nth + 1} of 3 in the ${hand} hand, ${name}`, () => {
        const n = bought(nth);
        if (hand === "left") {
          tab(n);
          n.step(10);
        }
        lookAtIt(n);
        expect(take(n)).toBe(hand);
        sitBack(n);
        const pose = (): Pose => {
          const t = thingNow(n, hand)!;
          return { p: [...t.p] as Vec3, q: [...t.q] as Pose["q"] };
        };
        const degBetween = (a: Pose, b: Pose) => (2 * Math.acos(Math.min(1, Math.abs(a.q[0] * b.q[0] + a.q[1] * b.q[1] + a.q[2] * b.q[2] + a.q[3] * b.q[3]))) * 180) / Math.PI;
        const carried = pose();
        for (let k = 0; k < fs; k++) {
          n.key("turn", true);
          n.step(4);
          n.key("turn", false);
          n.step(146);
        }
        const turned = pose();
        const what = `MEASURED boombox ${nth + 1} of 3, ${hand} hand, F ${fs} time(s) (${degBetween(carried, turned).toFixed(1)} degrees from as it was carried)`;
        const rest = seen(n, 30);
        console.log(`${what}, AT REST: the carrying hand's skin ${rest.heldSkin}, all ${rest.heldAll} (${rest.heldParts || "none"}); the other hand's skin ${rest.otherSkin}, all ${rest.otherAll} (${rest.parts || "none"})`);
        const play = seen(n, 80, tKey(n, false));
        say(`${what}, T`, n, play);
        const eject = seen(n, 270, tKey(n, true));
        say(`${what}, Shift and T`, n, eject);
        console.log(`  THE PRESS: the pressing hand's parts at the most: ${eject.parts || "none"}; inside from tick ${eject.firstTick} to ${eject.lastTick} of the press, on the key at tick ${eject.onTick}; the carrying hand's meanwhile: ${eject.heldParts || "none"}`);
        const after = pose();
        console.log(`  AFTER THE PRESS: the boombox ${(dist(turned.p, after.p) * 1000).toFixed(2)} mm and ${degBetween(turned, after).toFixed(2)} degrees from where it was turned to; door open ${n.world.shop?.tapeDoorOpen}`);
        const again = seen(n, 80, tKey(n, false));
        say(`${what}, T after it`, n, again);
        expect(degBetween(carried, turned), "the boombox turned by F, degrees").toBeGreaterThan(TURNED_LEAST_DEG);
        expect(rest.otherSkin, "at rest, turned: the resting hand's skin").toBe(0);
        // plain T: it plays, once, and no skin is in it
        expect(play.uses, "T").toEqual(["use.boombox.play"]);
        expect(play.sounds, "T").toEqual(["tape.buttons", "tape.hiss", TAPE]);
        expect(play.otherSkin, "T: the other hand's skin").toBe(0);
        expect(play.held, "T: still in the hand").toBe(hand);
        if (fs === 3) {
          // UPSIDE DOWN: THE MISS AS IT IS (the lead's B9898: "record blocked cases honestly"). Nothing is pressed,
          // nothing heard, the door stays shut, no skin is in the boombox, it is not moved, and T after it stops.
          expect([...eject.keys], "Shift and T, upside down").toEqual([]);
          expect(eject.comings, "Shift and T, upside down: comings onto a key").toBe(0);
          expect(eject.sounds, "Shift and T, upside down").toEqual([]);
          expect(eject.uses, "Shift and T, upside down").toEqual([]);
          expect(n.world.shop?.tapeDoorOpen, "Shift and T, upside down: the door").toBe(false);
          expect(eject.otherSkin, "Shift and T, upside down: the other hand's skin").toBe(0);
          expect(eject.heldSkin, "Shift and T, upside down: the carrying hand's skin").toBe(0);
          expect(eject.held, "Shift and T, upside down: still in the hand").toBe(hand);
          expect(eject.otherAll, "Shift and T, upside down: the other hand, every point").toBe(0);
          expect(dist(turned.p, after.p), "upside down, after: the boombox where it was, metres").toBeLessThan(0.001);
          expect(degBetween(turned, after), "upside down, after: turned as it was, degrees").toBeLessThan(0.5);
          expect(again.uses, "T after it, upside down").toEqual(["use.boombox.stop"]);
          expect(again.sounds, "T after it, upside down").toEqual(["tape.buttons"]);
          expect(again.otherSkin, "T after it, upside down: the other hand's skin").toBe(0);
          expect(again.held, "T after it, upside down: still in the hand").toBe(hand);
          return;
        }
        // Shift and T: one press of Eject, heard once, the door open, no skin in the boombox on any tick
        expect([...eject.keys], "Shift and T").toEqual(["eject"]);
        expect(eject.comings, "Shift and T: comings onto a key").toBe(1);
        expect(eject.sounds, "Shift and T").toEqual(["tape.buttons"]);
        expect(eject.uses, "Shift and T").toEqual(["use.boombox.stop"]);
        expect(eject.otherSkin, "Shift and T: the pressing hand's skin").toBe(0);
        expect(eject.heldSkin, "Shift and T: the carrying hand's skin").toBe(0);
        expect(eject.held, "Shift and T: still in the hand").toBe(hand);
        // the boombox is left turned as it was before the press
        expect(dist(turned.p, after.p), "after the press: the boombox where it was, metres").toBeLessThan(0.001);
        expect(degBetween(turned, after), "after the press: turned as it was, degrees").toBeLessThan(0.5);
        // T after it: seated, shut, playing, once
        expect(again.uses, "T after it").toEqual(["use.boombox.play"]);
        expect(again.sounds, "T after it").toEqual(["tape.buttons", "tape.load", "tape.hiss", TAPE]);
        expect(n.world.shop?.tapeDoorOpen, "T after it: the door").toBe(false);
        expect(again.otherSkin, "T after it: the other hand's skin").toBe(0);
        expect(again.held, "T after it: still in the hand").toBe(hand);
      }, 240_000);
    }
  }
});

// LEANED TO IT, E still held after the take (the lead's B9887: "the next open normal-use control or obstruction").
// The rows above all sit back first. MEASURED before the mend of Dec 17, 2026 (mouse.ts of baa74e4b), leaned, the
// boombox turned to him by F once and in the hand across from where it lay: Shift and T pressed Eject once, and
// the pressing hand went from where it rested to where it waits out past the boombox's end straight through the
// boombox: the second in the right hand, 6,471 points of its skin inside on 26 ticks, 66.1 mm deep; the first in
// the left hand, 3,652 points on 20 ticks, 66.1 mm. That way was read for a boombox brought to him and not for
// one already turned to him. It is read now, and in those two there is no way that is out of the boombox, straight
// or straight up first: Shift and T presses nothing and nothing moves, TWO OPEN MISSES (LEANED_MISS), a real missed
// press kept rather than a hand through the metal (the lead's B9898: "no passing through metal or other hand",
// "record blocked cases honestly"). Sat back the same two press once (the rows above). The bars of the other
// thirteen are those of the rows above: one press, no skin of either hand in it, the boombox where it was after.
// Every point (cuff and the rest) is printed, not barred: the cuffs are apart (B9814).
// JOINED WITH THE FLOOR LIFT KEPT OUT OF THE FURNITURE (gates_builder's 61b5e7bf; the lead's B10066 and B10106,
// Dec 17, 2026): ONE OPEN MISS, the first in the left hand. The second in the right hand is pressed (the describe
// at the foot of this file): the boombox comes up from the floor another way, the resting hand gives way to its
// own side and waits out past the boombox's end, and its way from there is out of the boombox.
const LEANED_MISS = new Set(["1 left 1"]);
describe("Shift and T on a served boombox, leaned to it with E held: one press, no skin in it (B9887)", () => {
  for (const [nth, hand] of [[0, "right"], [1, "right"], [2, "right"], [0, "left"], [1, "left"]] as const) {
    for (const fs of [0, 1, 2] as const) {
      const miss = LEANED_MISS.has(`${nth + 1} ${hand} ${fs}`);
      it(`boombox ${nth + 1} of 3 in the ${hand} hand, leaned, ${fs === 0 ? "as it lay" : fs === 1 ? "F once (to him)" : "F twice (to the men)"}: ${miss ? "AN OPEN MISS, Shift and T presses nothing, nothing heard, the door shut, no skin in it, nothing moved" : "Shift and T presses Eject once with no skin in it, the boombox where it was after"}`, () => {
        const n = bought(nth);
        if (hand === "left") {
          tab(n);
          n.step(10);
        }
        lookAtIt(n);
        expect(take(n)).toBe(hand);
        n.step(120);
        for (let k = 0; k < fs; k++) {
          n.key("turn", true);
          n.step(4);
          n.key("turn", false);
          n.step(146);
        }
        expect(n.read.headMost, "leaned: the head from the seat, metres").toBeGreaterThan(0.3);
        const was = thingNow(n, hand)!;
        const by0: Vec3 = [...n.world.hands[otherOf(hand)].wrist.p] as Vec3;
        let byMost = 0;
        const press = tKey(n, true);
        const e = seen(n, 300, (i) => {
          press(i);
          byMost = Math.max(byMost, dist(n.world.hands[otherOf(hand)].wrist.p, by0));
        });
        const now = thingNow(n, hand)!;
        say(`MEASURED boombox ${nth + 1} of 3, ${hand} hand, leaned (the head ${(n.read.headMost * 1000).toFixed(0)} mm from the seat), F ${fs} time(s), Shift and T`, n, e);
        console.log(`  the pressing hand's parts at the most: ${e.parts || "none"}; the carrying hand's: ${e.heldParts || "none"}; the boombox ended ${(dist(was.p, now.p) * 1000).toFixed(2)} mm from where it was; the pressing wrist went ${(byMost * 1000).toFixed(1)} mm at the most`);
        expect(e.held).toBe(hand);
        expect(e.uses).toEqual([]);
        if (miss) {
          expect(e.comings, "a fingertip onto a key").toBe(0);
          expect(e.sounds).toEqual([]);
          expect(n.world.shop?.tapeDoorOpen ?? false).toBe(false);
          expect(e.otherAll, "the pressing hand, every point, any tick").toBe(0);
          expect(byMost, "the pressing wrist moved, metres").toBeLessThan(0.0005);
        } else {
          expect(e.comings, "a fingertip onto a key").toBe(1);
          expect([...e.keys]).toEqual(["eject"]);
          expect(e.sounds).toEqual(["tape.buttons"]);
          expect(n.world.shop?.tapeDoorOpen).toBe(true);
        }
        expect(e.otherSkin, "the pressing hand's skin in the boombox, points, any tick").toBe(0);
        expect(e.heldSkin, "the carrying hand's skin in the boombox, points, any tick").toBe(0);
        expect(dist(was.p, now.p), "the boombox from where it was, metres").toBeLessThan(0.0005);
      }, 300_000);
    }
  }
});

// A MISSED EJECT IS RECOVERED FROM BY THE REAL MOUSE, AND LEAVES NOTHING BEHIND (the lead's B10039, Dec 17, 2026:
// "separate whether bringing the box back, turning until upright, and pressing Eject actually recovers from the
// leaned and upside-down misses. Verify the failed attempt doesn't leave a press behind or block a purchase/hand").
// The leaned miss (LEANED_MISS; two before the join with gates_builder's 61b5e7bf, where the second boombox in
// the right hand has no miss to recover from): E let go and Shift and T again; or F once more, still leaned, and
// Shift and T. The five upside-down misses (F three times, sat back): F once more, as it was carried, and Shift and T.
// After the failed press, MISS_AFTER ticks: no fingertip on a key, no tape sound, the door shut, the free hand
// where it was and free (the mouse's own state: mode free, no line, nothing held, no press waiting), and a buy
// pressed then is in the shop's orders. Then the recovery: one press, the key heard once, the door open, no skin
// of either hand in the boombox, the boombox still in the hand.
// NOT SEEN RED: written on c80b40c5 where all nine hold as written (a scratch printed them first).
const MISS_AFTER = 240;
type MouseState = { ejecting?: unknown; left: { mode: string; line: unknown[]; holds: unknown }; right: { mode: string; line: unknown[]; holds: unknown } };
describe("a missed Eject on a served boombox: nothing left behind, and the real mouse recovers it (B10039)", () => {
  const CASES = [
    [0, "left", "leaned", "E let go"],
    [0, "left", "leaned", "F once more, still leaned"],
    [0, "right", "upside down", "F once more"],
    [1, "right", "upside down", "F once more"],
    [2, "right", "upside down", "F once more"],
    [0, "left", "upside down", "F once more"],
    [1, "left", "upside down", "F once more"],
  ] as const;
  const f = (n: Night) => {
    n.key("turn", true);
    n.step(4);
    n.key("turn", false);
    n.step(146);
  };
  for (const [nth, hand, miss, how] of CASES) {
    it(`boombox ${nth + 1} of 3 in the ${hand} hand, the ${miss} miss, then ${how}: nothing after the miss, a buy still taken, Shift and T then presses Eject once with no skin in it`, () => {
      const n = bought(nth);
      const by = otherOf(hand);
      if (hand === "left") {
        tab(n);
        n.step(10);
      }
      lookAtIt(n);
      expect(take(n)).toBe(hand);
      if (miss === "leaned") {
        n.step(120);
        f(n);
      } else {
        sitBack(n);
        f(n);
        f(n);
        f(n);
      }
      const at: Vec3 = [...n.world.hands[by].wrist.p] as Vec3;
      const m = seen(n, 200, tKey(n, true));
      say(`MEASURED boombox ${nth + 1} of 3, ${hand} hand, the ${miss} miss, Shift and T`, n, m);
      expect(m.held).toBe(hand);
      expect(m.comings, "the miss: a fingertip onto a key").toBe(0);
      expect(m.sounds).toEqual([]);
      expect(m.uses).toEqual([]);
      expect(m.otherAll, "the miss: the free hand, every point, any tick").toBe(0);
      // nothing left behind
      const s0 = n.sounds().length;
      const orders0 = n.world.shop.orders.length;
      let onKey = 0;
      let moved = 0;
      for (let i = 0; i < MISS_AFTER; i++) {
        if (i === 5) n.buy();
        n.step(1);
        if (keyUnder(n.world, by) || keyUnder(n.world, hand)) onKey++;
        moved = Math.max(moved, dist(at, n.world.hands[by].wrist.p));
      }
      const st = (n.mouse.save() as { s: MouseState }).s;
      const orders = n.world.shop.orders.slice(orders0).map((o) => o.item);
      console.log(`  ${MISS_AFTER} ticks after the failed press: ticks with a fingertip on a key ${onKey}; tape sounds ${n.sounds().slice(s0).filter((id) => id.startsWith("tape.")).join(",") || "none"}; the free hand moved ${(moved * 1000).toFixed(2)} mm, mode ${st[by].mode}, line ${st[by].line.length}, holds ${st[by].holds}; a press waiting ${st.ejecting ? "yes" : "no"}; door open ${n.world.shop?.tapeDoorOpen ?? false}; orders since ${orders.join(",") || "none"}`);
      expect(onKey, "after the miss: ticks with a fingertip on a key").toBe(0);
      expect(n.sounds().slice(s0).filter((id) => id.startsWith("tape."))).toEqual([]);
      expect(moved, "after the miss: the free hand moved, metres").toBeLessThan(0.0005);
      expect([st[by].mode, st[by].line.length, st[by].holds], "after the miss: the free hand's mode, line and what it holds").toEqual(["free", 0, null]);
      expect(st.ejecting ?? null, "after the miss: a press waiting").toBeNull();
      expect(n.world.shop?.tapeDoorOpen ?? false).toBe(false);
      expect(orders, "a buy pressed after the miss is in the shop's orders").toEqual(["boombox"]);
      expect(n.world.hands[hand].holds).toBe(n.box()!.id);
      // the recovery
      if (how === "E let go") sitBack(n);
      else f(n);
      const r = seen(n, 300, tKey(n, true));
      say(`MEASURED boombox ${nth + 1} of 3, ${hand} hand: ${how}, then Shift and T`, n, r);
      expect(r.held).toBe(hand);
      expect(r.comings, "the recovery: a fingertip onto a key").toBe(1);
      expect([...r.keys]).toEqual(["eject"]);
      expect(r.sounds).toEqual(["tape.buttons"]);
      expect(r.uses).toEqual([]);
      expect(n.world.shop?.tapeDoorOpen).toBe(true);
      expect(r.otherSkin, "the recovery: the pressing hand's skin in the boombox, points, any tick").toBe(0);
      expect(r.heldSkin, "the recovery: the carrying hand's skin in the boombox, points, any tick").toBe(0);
      expect(n.world.hands[hand].holds).toBe(n.box()!.id);
    }, 300_000);
  }
});

// THE SECOND BOOMBOX IN THE RIGHT HAND, LEANED, TURNED TO HIM: A MISS BEFORE THE JOIN, A PRESS AFTER IT (the lead's
// B10106, Dec 17, 2026: "keep BOTH the original red and the clean success visible, including zero skin and cuff
// clearance, no loss of grip, door travel, and no double press. An improved press must not be 'fixed' by breaking
// the aim").
// THE ORIGINAL RED (mouse.ts of baa74e4b): Shift and T pressed once and the pressing hand went through the boombox,
// 6,471 points of its skin inside on 26 ticks, 66.1 mm. THE MISS (c80b40c5 to 42f101fb, without the join): nothing
// pressed, nothing moved. MEASURED on both trees, the same input, a tick at a time: the carrying wrist and the
// boombox end where they did to the millimetre, wrist (-0.182, 1.140, 0.648), boombox (-0.158, 0.985, 0.526), so
// the aim is as it was. What differs is the way up from the floor (gates_builder's lift keeps the boombox out of the
// furniture by the chair and turns it later): without the join the boombox came up through where the left hand
// rests and the hand gave way to the table's side of it, 0.041 m along it and 0.148 m before its face, with no way
// out past its end that is not through it; with the join the hand gives way to its own side and waits 0.330 m
// along it, out past its end (0.225 m), and the way from there is out of the boombox.
// SEEN RED on 42f101fb without the join: "the resting hand along the boombox, out past its end on its own side,
// metres: expected -0.0408 to be less than -0.225".
// The bars: the carrying wrist and the boombox within AIM_M of where they stood before the join; the resting hand
// out past the boombox's end on its own side; one press, the key heard once, nothing used; no point of either hand
// (skin, cuff or any other part) in the boombox on any tick; the boombox in the right hand on every tick and where
// it was after; the pressing wrist back where it rested; the door's share from 0 to 1 once the key is touched and
// not before; and over SETTLE ticks more with no key: no second fingertip on a key, no sound, the door still open.
const AIM_M = 0.001;
const SETTLE = 120;
describe("the second served boombox in the right hand, leaned, turned to him: pressed once since the floor lift keeps out of the furniture (B10106)", () => {
  it("the aim as it was; one press, no point of either hand in it, the grip kept, the door open to its full, and nothing after", () => {
    const n = bought(1);
    const w = n.world;
    lookAtIt(n);
    expect(take(n)).toBe("right");
    n.step(120);
    n.key("turn", true);
    n.step(4);
    n.key("turn", false);
    n.step(146);
    const id = n.box()!.id;
    const was = thingNow(n, "right")!;
    const rest: Vec3 = [...w.hands.left.wrist.p] as Vec3;
    const along = new THREE.Vector3(rest[0] - was.p[0], rest[1] - was.p[1], rest[2] - was.p[2]).applyQuaternion(new THREE.Quaternion(was.q[0], was.q[1], was.q[2], was.q[3]).invert());
    console.log(`MEASURED before the press: the carrying wrist ${w.hands.right.wrist.p.map((x) => x.toFixed(4))}, the boombox ${was.p.map((x) => x.toFixed(4))}, the resting wrist ${rest.map((x) => x.toFixed(4))}, in the boombox's own frame ${along.toArray().map((x) => x.toFixed(3))}`);
    expect(dist(w.hands.right.wrist.p, [-0.1819, 1.14, 0.6482]), "the carrying wrist from where it stood before the join, metres").toBeLessThan(AIM_M);
    expect(dist(was.p, [-0.158, 0.985, 0.5264]), "the boombox from where it stood before the join, metres").toBeLessThan(AIM_M);
    expect(along.x, "the resting hand along the boombox, out past its end on its own side, metres").toBeLessThan(-KINDS.boombox.size[0]! / 2);
    let lost = 0;
    let byMost = 0;
    let doorFrom = -1;
    let doorFull = -1;
    const press = tKey(n, true);
    const e = seen(n, 300, (i) => {
      press(i);
      if (w.hands.right.holds !== id) lost++;
      byMost = Math.max(byMost, dist(w.hands.left.wrist.p, rest));
      const share = doorShareOf(w);
      if (share > 0 && doorFrom < 0) doorFrom = i;
      if (share >= 1 && doorFull < 0) doorFull = i;
    });
    const now = thingNow(n, "right")!;
    say("MEASURED boombox 2 of 3, right hand, leaned, F once, joined: Shift and T", n, e);
    console.log(`  the pressing hand's parts at the most: ${e.parts || "none"}; the carrying hand's: ${e.heldParts || "none"}; ticks not in the right hand ${lost}; the boombox ended ${(dist(was.p, now.p) * 1000).toFixed(2)} mm from where it was; the pressing wrist went ${(byMost * 1000).toFixed(1)} mm and ended ${(dist(w.hands.left.wrist.p, rest) * 1000).toFixed(2)} mm from where it rested; on the key from tick +${e.onTick}; the door's share over 0 from +${doorFrom}, 1 from +${doorFull}`);
    expect(e.held).toBe("right");
    expect(e.comings, "a fingertip onto a key").toBe(1);
    expect([...e.keys]).toEqual(["eject"]);
    expect(e.sounds).toEqual(["tape.buttons"]);
    expect(e.uses).toEqual([]);
    expect(e.otherAll, "the pressing hand in the boombox, every point (skin, cuff and the rest), any tick").toBe(0);
    expect(e.heldAll, "the carrying hand in the boombox, every point, any tick").toBe(0);
    expect(lost, "ticks the boombox was not in the right hand").toBe(0);
    expect(dist(was.p, now.p), "the boombox from where it was, metres").toBeLessThan(0.0005);
    expect(dist(w.hands.left.wrist.p, rest), "the pressing wrist from where it rested, metres").toBeLessThan(0.0005);
    expect(doorFrom, "the door moves once the key is touched, not before").toBeGreaterThanOrEqual(e.onTick);
    expect(doorFull, "the door's share comes to 1").toBeGreaterThan(doorFrom);
    expect(w.shop?.tapeDoorOpen).toBe(true);
    // and nothing after: one press, one result
    const after = seen(n, SETTLE);
    console.log(`  ${SETTLE} ticks more, no key: a fingertip onto a key ${after.comings} time(s), tape sounds ${after.sounds.join(",") || "none"}, uses ${after.uses.join(",") || "none"}, the pressing hand's points inside ${after.otherAll}, the door's share ${doorShareOf(w).toFixed(3)}`);
    expect(after.comings, "a second fingertip onto a key").toBe(0);
    expect(after.sounds).toEqual([]);
    expect(after.uses).toEqual([]);
    expect(after.otherAll).toBe(0);
    expect(doorShareOf(w)).toBe(1);
    expect(w.shop?.tapeDoorOpen).toBe(true);
    expect(w.hands.right.holds).toBe(id);
  }, 300_000);
});
