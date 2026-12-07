// WHAT THIS FILE HOLDS OF THE BALLS AND STICKS (the lead's ruling B473, item 3, Dec 4, 2026): where it builds the
// skeleton's drawing of src/hands/draw.ts (buildHands, or handsSystem.build with no browser), it holds the joints'
// reckoning and that builder's own safety, NOT what a player is drawn. In a browser the hands' system builds the two
// clay hands only and never calls that builder (tests/hands.built.test.ts).
// Player Hands Pass 15 regression suite:
// 1. Deterministic 500-tick multi-source fuzz stream mixing trackedHand, controllerHand, mouseHands,
//    and scriptedHands with random tracking dropouts/recoveries, extreme/out-of-bounds wrist positions,
//    NaN/Infinity injections, rapid pinch/release/curl spam, and simultaneous watch touches.
// 2. Seated reach-envelope & out-of-bounds clearance audit (under felt, inside rail, far behind player,
//    high above head) with strict felt/rail clearance on every tick.
// 3. Repeated buildHands -> draw -> dispose and handsSystem.build -> draw -> dispose stress cycles
//    with zero GPU resource leaks and finite bone/joint/palm transforms.
// 4. Bit-exact two-run determinism across the full 500-tick fuzz stream.
import { describe, expect, it, vi } from "vitest";
import { setPictureTOnce } from "./hands.helpers";
import * as THREE from "three";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { createRandom } from "../src/core/random";
import {
  HAND_SIDES,
  stillInputs,
  type FiveFingers,
  type FrameInfo,
  type HandInput,
  type HandSide,
  type Inputs,
  type InputSource,
  type Pose,
  type Quat,
  type Stage,
  type Vec3,
  type World,
} from "../src/core/world";
import { captureClayHandRest, disposeClayHandRig, poseClayHand } from "../src/hands/clay-pose";
import { buildHands, DRAWN } from "../src/hands/draw";
import { add, dist, qAxis, qMul, rot, sub } from "../src/hands/math";
import { CURLS, graspPose, pressPose, restPose, watchPose, type HandPose } from "../src/hands/poses";
import { HAND, handPoints, jointsOf } from "../src/hands/skeleton";
import { GRIP_TO_WRIST, controllerHand, type ControllerState } from "../src/hands/sources/controllers";
import { HOVER, mouseHands } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";
import { trackedHand } from "../src/hands/sources/tracked";
import { handsSystem, moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { system as tableSystem } from "../src/scenes/table";
import { ROOM, TABLE } from "../src/scenes/table/layout";

const HEAD_POSE: Pose = { p: [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3], q: [0, 0, 0, 1] };

const gripForWrist = (wrist: Pose): Pose => ({
  p: sub(wrist.p, rot(wrist.q, GRIP_TO_WRIST)),
  q: wrist.q,
});

const tableSurfaceAt = (x: number, z: number): { y: number; surface: "felt" | "rail" } | null => {
  const r = Math.hypot(x, z);
  if (r <= TABLE.feltRadius) return { y: TABLE.feltY, surface: "felt" };
  if (r <= TABLE.radius) return { y: TABLE.feltY + TABLE.railRise, surface: "rail" };
  return null;
};

const assertHandFinite = (label: string, world: Readonly<World>, side: HandSide) => {
  const h = world.hands[side];
  const m = moreOf(world)[side];
  const nums = [...h.wrist.p, ...h.wrist.q, h.pinch, ...h.curl, h.gripBlend, ...m.v, ...m.w, ...m.real.p, ...m.real.q, m.lag];
  for (let i = 0; i < nums.length; i++) {
    if (!Number.isFinite(nums[i])) expect.fail(`${label} ${side} num[${i}] non-finite: ${nums[i]}`);
  }
  const ql = Math.hypot(h.wrist.q[0], h.wrist.q[1], h.wrist.q[2], h.wrist.q[3]);
  if (Math.abs(ql - 1) >= 1e-5) expect(Math.abs(ql - 1), `${label} ${side} unit quat`).toBeLessThan(1e-5);
  const joints = jointsOf(side, h.wrist, h.pinch, h.curl);
  for (let i = 0; i < joints.length; i++) {
    if (!Number.isFinite(joints[i])) expect(Number.isFinite(joints[i]), `${label} ${side} joint[${i}] finite`).toBe(true);
  }
  if (m.thing) {
    for (const n of [...m.thing.p, ...m.thing.q]) {
      if (!Number.isFinite(n)) expect(Number.isFinite(n), `${label} ${side} held thing pose finite`).toBe(true);
    }
  }
  for (const n of [...world.hands.head.p, ...world.hands.head.q]) {
    if (!Number.isFinite(n)) expect(Number.isFinite(n), `${label} head finite`).toBe(true);
  }
};

const assertPropsFinite = (label: string, world: Readonly<World>) => {
  for (const t of world.things.list) {
    if (
      !Number.isFinite(t.p[0]) || !Number.isFinite(t.p[1]) || !Number.isFinite(t.p[2]) ||
      !Number.isFinite(t.q[0]) || !Number.isFinite(t.q[1]) || !Number.isFinite(t.q[2]) || !Number.isFinite(t.q[3]) ||
      !Number.isFinite(t.v[0]) || !Number.isFinite(t.v[1]) || !Number.isFinite(t.v[2]) ||
      !Number.isFinite(t.w[0]) || !Number.isFinite(t.w[1]) || !Number.isFinite(t.w[2])
    ) {
      expect.fail(`${label} thing ${t.id} has non-finite transform/velocity`);
    }
  }
};

/**
 * How far the thumb has gone on round a thing across the palm (0 to 1), read as the drawing reads it
 * (src/hands/draw.ts) and as the keep-out's own spheres are laid (src/hands/system.ts, handColliderOffsets).
 */
const aroundOf = (world: Readonly<World>, side: HandSide): number => {
  const a = world.hands.more?.[side]?.around;
  return typeof a === "number" && Number.isFinite(a) ? a : 0;
};

/**
 * The least clearance of the hand's parts over the felt and the rail, millimetres (negative: under it), and the part.
 * THE THUMB IS MEASURED AS IT IS DRAWN (the lead's ruling B1256, item 2, Dec 5, 2026): `around` is the thumb's
 * pre-shape near a thing the hand goes round. Left out, this measured a thumb that is never drawn nor kept out
 * (MEASURED on seeds 1490 to 1513: without it seed 1492 read 0.62 mm under the felt at tick 140 with the idle hover
 * off and seed 1501 read 0.34 mm under at tick 492 with it on; with it all 24 clear both ways).
 */
const leastTableClearance = (label: string, side: HandSide, wrist: Pose, pinch: number, curl: FiveFingers, around = 0) => {
  const local = handPoints(side, { p: [0, 0, 0], q: wrist.q }, pinch, curl, around);
  const parts: Array<{ name: string; d: Vec3; r: number }> = [
    { name: "wrist", d: [0, 0, 0], r: HAND.wristRadius },
    { name: "palm-collider", d: rot(wrist.q, HAND.palmCollider), r: HAND.palmRadius },
    { name: "palm-box", d: rot(wrist.q, [DRAWN.palmAtM[0], DRAWN.palmAtM[1], DRAWN.palmAtM[2]]), r: DRAWN.palmM[1] * 0.5 },
    ...local.tips.map((d, i) => ({ name: `tip[${i}]`, d, r: HAND.tipRadius })),
    ...local.knuckles.map((d, i) => ({ name: `knuckle[${i}]`, d, r: HAND.knuckleRadius })),
  ];
  if (side === "left") {
    parts.push({ name: "watch-drawn", d: rot(wrist.q, [DRAWN.watchAtM[0], DRAWN.watchAtM[1], DRAWN.watchAtM[2]]), r: DRAWN.watchM[1] * 0.5 });
    for (let i = 0; i < HAND.watchColliders.length; i++) {
      const wc = HAND.watchColliders[i];
      parts.push({ name: `watch[${i}]`, d: rot(wrist.q, wc.at), r: wc.r });
    }
  }
  let least: { mm: number; name: string; surface: "felt" | "rail" } | null = null;
  for (const part of parts) {
    const c = add(wrist.p, part.d);
    if (!Number.isFinite(c[0]) || !Number.isFinite(c[1]) || !Number.isFinite(c[2])) {
      expect.fail(`${label} ${part.name} non-finite`);
    }
    const surf = tableSurfaceAt(c[0], c[2]);
    if (!surf) continue;
    const clearanceMm = (c[1] - part.r - surf.y) * 1000;
    if (least === null || clearanceMm < least.mm) least = { mm: clearanceMm, name: part.name, surface: surf.surface };
  }
  return least;
};

const assertHandClearsTable = (label: string, side: HandSide, wrist: Pose, pinch: number, curl: FiveFingers, around = 0) => {
  const least = leastTableClearance(label, side, wrist, pinch, curl, around);
  if (least !== null && least.mm < -0.05) {
    expect(least.mm, `${label} ${least.name} clips ${least.surface} by ${(-least.mm).toFixed(2)} mm`).toBeGreaterThanOrEqual(-0.05);
  }
};

const makeMockStage = () => {
  const root = new THREE.Group();
  root.name = "stage-root";
  const standIns = new Map<string, THREE.Object3D>();
  const stage: Stage = {
    root,
    scene: new THREE.Scene(),
    camera: new THREE.PerspectiveCamera(),
    tier: "rough",
    standIn(partId: string, object: THREE.Object3D) {
      standIns.set(partId, object);
    },
  };
  return { stage, root, standIns };
};

const collectGpuResources = (root: THREE.Object3D) => {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.geometry) geometries.add(mesh.geometry);
    const mat = mesh.material;
    const list = Array.isArray(mat) ? mat : mat ? [mat] : [];
    for (const m of list) materials.add(m);
  });
  return { geometries, materials };
};

type FuzzMode = "tracked" | "controller" | "mouse" | "scripted";

/** The directed watch press of the fuzz stream (ruling B357): see where it is made, in createFuzzSource. */
const DIRECTED_FROM = 428;
const DIRECTED_HOLD_AT_LEAST = 10;
const DIRECTED_PRESS_TICKS = 6;
const DIRECTED_ARRIVED_M = 0.005;
/** `since` is the tick the press began (-1: not yet); `heldTicks` how long the hands were held before it. */
interface DirectedPress { phase: "hold" | "press" | "done"; since: number; press: HandPose | null; heldTicks: number }
/** Each fuzz source's directed press, so a test can read whether and when it was made. */
const directedOf = new WeakMap<InputSource, DirectedPress>();

/** Builds a deterministic 500-tick multi-source fuzz InputSource that mixes all 4 sources,
 * dropouts, extreme/OOB wrist positions, NaN/Infinity injections, pinch/curl spam, and watch touches. */
const createFuzzSource = (seed: number): InputSource => {
  const rng = createRandom(seed);
  const s = rng.stream("hands.fuzz");
  const mouse = mouseHands(config, tablePort);
  const scripted = scriptedHands(config, tablePort, createRandom(seed + 101), [
    { do: "watch", up: true },
    { do: "press", item: "watch", seconds: 0.15 },
    { do: "watch", up: false },
    { do: "knock", hand: "right" },
    { do: "rest", hand: "right" },
  ]);

  let lastLeft: HandInput = stillInputs(0, config).hands.left;
  let lastRight: HandInput = stillInputs(0, config).hands.right;

  const directed: DirectedPress = { phase: "hold", since: -1, press: null, heldTicks: -1 };

  const pick = <T>(arr: readonly T[]): T => arr[Math.floor(s.next() * arr.length)]!;
  const randRange = (lo: number, hi: number) => s.range(lo, hi);

  const randomQuat = (): Quat => {
    const yaw = randRange(-Math.PI, Math.PI);
    const pitch = randRange(-Math.PI * 0.75, Math.PI * 0.75);
    const roll = randRange(-Math.PI, Math.PI);
    return qMul(qMul(qAxis([0, 1, 0], yaw), qAxis([1, 0, 0], pitch)), qAxis([0, 0, 1], roll));
  };

  const randomCurl = (spamClosed: boolean): FiveFingers =>
    spamClosed
      ? [randRange(0.7, 1), randRange(0.7, 1), randRange(0.75, 1), randRange(0.75, 1), randRange(0.75, 1)]
      : [randRange(0, 0.4), randRange(0, 0.4), randRange(0, 0.35), randRange(0, 0.35), randRange(0, 0.35)];

  const extremePos = (): Vec3 => {
    const kind = Math.floor(s.next() * 6);
    switch (kind) {
      case 0: // deep under felt
        return [randRange(-0.4, 0.4), TABLE.feltY - randRange(0.15, 0.55), randRange(-0.4, 0.4)];
      case 1: // inside raised leather rail
        {
          const ang = randRange(-Math.PI, Math.PI);
          const r = randRange(TABLE.feltRadius + 0.01, TABLE.radius - 0.01);
          return [Math.cos(ang) * r, TABLE.feltY + randRange(-0.12, 0.01), Math.sin(ang) * r];
        }
      case 2: // far behind player
        return [randRange(-1.5, 1.5), randRange(0.5, 1.4), randRange(2.2, 4.5)];
      case 3: // high above head / ceiling
        return [randRange(-1.0, 1.0), randRange(2.4, 4.5), randRange(-1.0, 1.0)];
      case 4: // far outside room walls & below floor
        return [randRange(-6, 6), randRange(-2.5, 0.05), randRange(-6, 6)];
      default: // near table props (for pinch spam grabs)
        return [randRange(-0.35, 0.35), TABLE.feltY + randRange(0.01, 0.14), randRange(0.15, 0.52)];
    }
  };

  const injectBadNumber = (): number => pick([Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, 1e308, -1e308]);

  const makeHandForMode = (mode: FuzzMode, side: HandSide, tick: number, mouseIn: Inputs, scriptedIn: Inputs): HandInput => {
    if (mode === "mouse") return mouseIn.hands[side];
    if (mode === "scripted") return scriptedIn.hands[side];

    const roll = s.next();
    // 14% tracking dropout
    if (roll < 0.14) {
      if (mode === "tracked") return trackedHand(side, null, side === "left" ? lastLeft : lastRight);
      return controllerHand(side, { grip: null, trigger: 0, squeeze: 0 }, side === "left" ? lastLeft : lastRight);
    }

    const spamClosed = tick % 3 === 0 || s.next() < 0.45;
    const p = extremePos();
    const q = randomQuat();
    const pinch = spamClosed ? randRange(0.75, 1.0) : randRange(0, 0.35);
    const curl = randomCurl(spamClosed);

    // 10% NaN / Infinity injection
    if (roll < 0.24) {
      if (mode === "tracked") {
        const joints = jointsOf(side, { p, q }, pinch, curl);
        const badIdx = Math.floor(s.next() * joints.length);
        joints[badIdx] = injectBadNumber();
        return trackedHand(side, joints, side === "left" ? lastLeft : lastRight);
      }
      const badKind = Math.floor(s.next() * 3);
      const ctrl: ControllerState =
        badKind === 0
          ? { grip: { p: [injectBadNumber(), p[1], p[2]], q }, trigger: pinch, squeeze: curl[2] }
          : badKind === 1
            ? { grip: { p, q: [injectBadNumber(), q[1], q[2], q[3]] }, trigger: injectBadNumber(), squeeze: injectBadNumber() }
            : { grip: { p, q: [0, 0, 0, 0] }, trigger: 2.5, squeeze: -1.5 };
      return controllerHand(side, ctrl, side === "left" ? lastLeft : lastRight);
    }

    if (mode === "tracked") {
      const joints = jointsOf(side, { p, q }, pinch, curl);
      return trackedHand(side, joints, side === "left" ? lastLeft : lastRight);
    }
    const grip = gripForWrist({ p, q });
    return controllerHand(side, { grip, trigger: pinch, squeeze: curl[2] }, side === "left" ? lastLeft : lastRight);
  };

  const source: InputSource = {
    name: "tracked",
    at(tick: number, world: Readonly<World>): Inputs {
      // Feed occasional fuzzed mouse events (including NaN/Infinity coordinates and wheel deltas)
      if (tick % 7 === 0) {
        const bad = tick % 21 === 0;
        mouse.push(tick, {
          type: "move",
          x: bad ? injectBadNumber() : randRange(-1.2, 1.2),
          y: bad ? injectBadNumber() : randRange(-1.2, 1.2),
        });
      }
      if (tick % 11 === 0) mouse.push(tick, { type: tick % 22 === 0 ? "down" : "up" });
      if (tick % 13 === 0) mouse.push(tick, { type: "wheel", dy: tick % 26 === 0 ? injectBadNumber() : randRange(-240, 240), shift: tick % 39 === 0 });
      if (tick % 17 === 0) mouse.push(tick, { type: "key", code: pick(["KeyF", "KeyK", "KeyW", "KeyH", "KeyR", "KeyL"]), down: tick % 34 === 0 });

      const mouseIn = mouse.at(tick, world);
      const scriptedIn = scripted.at(tick, world);

      // Targeted mid-grab + tracking-loss burst every 100 ticks (ticks 10..27):
      // approach open -> pinch closed to grab a real prop -> lift -> hard tracking loss
      const burst = tick % 100;
      if (burst >= 10 && burst < 28) {
        const side: HandSide = tick % 200 < 100 ? "right" : "left";
        const otherSide: HandSide = side === "left" ? "right" : "left";
        const otherRest = restPose(otherSide, config);
        const otherHand = trackedHand(otherSide, jointsOf(otherSide, { p: otherRest.p, q: otherRest.q }, otherRest.pinch, otherRest.curl), otherSide === "left" ? lastLeft : lastRight);
        const target = tablePort.all(world).find((sh) => sh.where === "table") ?? null;
        let activeHand: HandInput;
        if (burst >= 24 || !target) {
          // Hard tracking loss while holding
          activeHand = trackedHand(side, null, side === "left" ? lastLeft : lastRight);
        } else {
          const g = graspPose(side, config, target);
          const hp: HandPose =
            burst < 15
              ? { ...g, pinch: 0, curl: CURLS.open }
              : burst < 20
                ? { ...g, pinch: 1, curl: CURLS.pinchRest }
                : { ...g, p: [g.p[0], g.p[1] + 0.1, g.p[2]], pinch: 1, curl: CURLS.pinchRest };
          const j = jointsOf(side, { p: hp.p, q: hp.q }, hp.pinch, hp.curl);
          activeHand = burst % 2 === 0 ? trackedHand(side, j, side === "left" ? lastLeft : lastRight) : controllerHand(side, { grip: gripForWrist({ p: hp.p, q: hp.q }), trigger: hp.pinch, squeeze: hp.curl[2] }, side === "left" ? lastLeft : lastRight);
        }
        lastLeft = side === "left" ? activeHand : otherHand;
        lastRight = side === "right" ? activeHand : otherHand;
        return { tick, head: HEAD_POSE, hands: { left: lastLeft, right: lastRight }, presses: [] };
      }

      // One directed watch press (ruling B357), so that a press in the stream is certain by design and does not rest on
      // where the fuzz happened to leave the hands. From DIRECTED_FROM (the tick after the grab burst of ticks 410..427)
      // the left hand is held in the watch pose and the right hand at rest until both drawn hands have arrived at the
      // given ones and the watch is up; then the right index is put on the watch's own spot for DIRECTED_PRESS_TICKS.
      // It reads only the world, so two runs are the same. If the drawn hands never arrive it presses nothing and the
      // check below fails, as it should.
      if (tick >= DIRECTED_FROM && directed.phase !== "done") {
        const wPose = watchPose(config, HEAD_POSE.p);
        const rest = restPose("right", config);
        if (directed.phase === "hold") {
          const arrived = dist(world.hands.left.wrist.p, wPose.p) <= DIRECTED_ARRIVED_M && dist(world.hands.right.wrist.p, rest.p) <= DIRECTED_ARRIVED_M && moreOf(world).watch.up;
          if (arrived && tick - DIRECTED_FROM >= DIRECTED_HOLD_AT_LEAST) {
            directed.phase = "press";
            directed.since = tick;
            directed.press = pressPose(config, world.hands.left.wrist, "watch", 0);
            directed.heldTicks = tick - DIRECTED_FROM;
          }
        }
        const right = directed.phase === "press" && directed.press ? directed.press : rest;
        lastLeft = trackedHand("left", jointsOf("left", { p: wPose.p, q: wPose.q }, wPose.pinch, wPose.curl), lastLeft);
        lastRight = trackedHand("right", jointsOf("right", { p: right.p, q: right.q }, right.pinch, right.curl), lastRight);
        if (directed.phase === "press" && tick - directed.since + 1 >= DIRECTED_PRESS_TICKS) directed.phase = "done";
        return { tick, head: HEAD_POSE, hands: { left: lastLeft, right: lastRight }, presses: [] };
      }

      // Simultaneous watch-touch burst every 60 ticks for 12 ticks
      if (tick % 60 >= 40 && tick % 60 < 52) {
        const wPose = watchPose(config, HEAD_POSE.p);
        const item = pick(["watch", "seat", "leave"] as const);
        const pPose = pressPose(config, { p: wPose.p, q: wPose.q }, item, 0);
        const leftJ = jointsOf("left", { p: wPose.p, q: wPose.q }, wPose.pinch, wPose.curl);
        const rightJ = jointsOf("right", { p: pPose.p, q: pPose.q }, pPose.pinch, pPose.curl);
        lastLeft = trackedHand("left", leftJ, lastLeft);
        lastRight = trackedHand("right", rightJ, lastRight);
        return { tick, head: HEAD_POSE, hands: { left: lastLeft, right: lastRight }, presses: [] };
      }

      // Rapid source switching across all 4 sources
      const modes: readonly FuzzMode[] = ["tracked", "controller", "mouse", "scripted"];
      const leftMode = modes[(tick + Math.floor(s.next() * 4)) % 4]!;
      const rightMode = modes[(tick * 3 + Math.floor(s.next() * 4)) % 4]!;

      const left = makeHandForMode(leftMode, "left", tick, mouseIn, scriptedIn);
      const right = makeHandForMode(rightMode, "right", tick, mouseIn, scriptedIn);
      lastLeft = left;
      lastRight = right;

      // Occasional bad head pose injection
      const head: Pose =
        tick % 29 === 0
          ? { p: [injectBadNumber(), HEAD_POSE.p[1], HEAD_POSE.p[2]], q: [injectBadNumber(), 0, 0, 1] }
          : tick % 2 === 0
            ? HEAD_POSE
            : mouseIn.head;

      return { tick, head, hands: { left, right }, presses: [] };
    },
  };
  directedOf.set(source, directed);
  return source;
};

describe("500-tick multi-source fuzz stream", () => {
  it("survives 500 fuzzed ticks across all 4 sources with zero exceptions, zero NaNs, strict felt/rail clearance, and zero stuck props on tracking loss", () => {
    // Seeds: the fuzz stream 1501, the engine 15.
    const source = createFuzzSource(1501);
    const engine = createEngine({ seed: 15, config, systems: [handsSystem(tablePort), tableSystem], source });
    setPictureTOnce(engine.world);

    let trackedDropouts = 0;
    let watchPresses = 0;
    let directedPresses = 0;
    let heldTicks = 0;

    for (let t = 0; t < 500; t++) {
      // Toggle helpOpen periodically during watch-touch bursts to exercise seat/leave spots too
      if (t % 60 === 40) engine.world.ui.helpOpen = (t / 60) % 2 === 0;
      engine.step(1);

      const w = engine.world;
      for (const side of HAND_SIDES) {
        assertHandFinite(`tick ${t}`, w, side);
        assertHandClearsTable(`tick ${t} ${side}`, side, w.hands[side].wrist, w.hands[side].pinch, w.hands[side].curl, aroundOf(w, side));
        if (w.hands[side].holds !== null) heldTicks++;
        if (!w.hands[side].tracked) {
          trackedDropouts++;
          expect(w.hands[side].holds, `tick ${t} ${side} released holds on tracking loss`).toBeNull();
          const stuck = w.things.list.filter((thing) => thing.heldBy === side);
          expect(stuck, `tick ${t} ${side} zero stuck table props after tracking loss`).toEqual([]);
        }
      }
      // Mutual exclusion: both hands can never hold the same prop ID
      if (w.hands.left.holds !== null && w.hands.right.holds !== null) {
        expect(w.hands.left.holds).not.toBe(w.hands.right.holds);
      }
      assertPropsFinite(`tick ${t}`, w);
      watchPresses += w.hands.presses.filter((p) => p.startsWith("watch.")).length;
      const press = directedOf.get(source)!;
      if (press.since >= 0 && t >= press.since && t < press.since + DIRECTED_PRESS_TICKS) directedPresses += w.hands.presses.filter((p) => p.startsWith("watch.")).length;
    }

    expect(trackedDropouts).toBeGreaterThan(20);
    expect(heldTicks).toBeGreaterThan(0);
    // The directed press was made inside the 500 ticks, after both drawn hands had arrived, and the watch read it once
    // (MEASURED with these seeds: held 10 ticks, pressed from tick 438, 2 watch presses in the stream in all).
    const made = directedOf.get(source)!;
    expect(made.phase, "the directed watch press was made and finished").toBe("done");
    expect(made.since + DIRECTED_PRESS_TICKS, "the directed watch press ends inside the stream").toBeLessThanOrEqual(500);
    expect(directedPresses, "the watch read the directed press once").toBe(1);
    expect(watchPresses).toBeGreaterThan(0);
  });

  // THE NAMED SEEDS (the lead's ruling B1256, item 2): the two streams on which the measure that left `around` out
  // read a thumb under the felt, each with the mouse hands' idle hover (HOVER.onArm, src/hands/sources/mouse.ts) off
  // and on. Every part as drawn stays clear of the felt and the rail on every one of the 500 ticks.
  for (const seed of [1492, 1501]) {
    for (const hover of [false, true]) {
      it(`seed ${seed}, the idle hover ${hover ? "on" : "off"}: every part of both hands as drawn clears the felt and the rail on all 500 ticks`, () => {
        const was = HOVER.onArm;
        HOVER.onArm = hover;
        try {
          const source = createFuzzSource(seed);
          const engine = createEngine({ seed: 15, config, systems: [handsSystem(tablePort), tableSystem], source });
          setPictureTOnce(engine.world);
          let least = { mm: Infinity, name: "", surface: "", tick: -1, side: "" };
          let aroundTicks = 0;
          for (let t = 0; t < 500; t++) {
            if (t % 60 === 40) engine.world.ui.helpOpen = (t / 60) % 2 === 0;
            engine.step(1);
            const w = engine.world;
            for (const side of HAND_SIDES) {
              assertHandFinite(`seed ${seed} tick ${t}`, w, side);
              const around = aroundOf(w, side);
              if (around > 0) aroundTicks++;
              const label = `seed ${seed} hover ${hover ? "on" : "off"} tick ${t} ${side}`;
              assertHandClearsTable(label, side, w.hands[side].wrist, w.hands[side].pinch, w.hands[side].curl, around);
              const l = leastTableClearance(label, side, w.hands[side].wrist, w.hands[side].pinch, w.hands[side].curl, around);
              if (l !== null && l.mm < least.mm) least = { ...l, tick: t, side };
            }
          }
          // the thumb's pre-shape was met in the stream: the measure read a thumb that had gone on round a thing
          expect(aroundTicks, `seed ${seed}: ticks with the thumb gone on round a thing`).toBeGreaterThan(0);
          expect(least.mm, `seed ${seed}: least clearance, ${least.name} of the ${least.side} hand at tick ${least.tick}`).toBeGreaterThanOrEqual(-0.05);
          console.log(`[fuzz] seed ${seed}, idle hover ${hover ? "on" : "off"}: least clearance ${least.mm.toFixed(3)} mm (${least.name}, ${least.side}, tick ${least.tick}, ${least.surface}); thumb round a thing on ${aroundTicks} hand-ticks`);
        } finally {
          HOVER.onArm = was;
        }
      });
    }
  }

  it("produces bit-exact identical world.hands and world.things across two independent 500-tick fuzz runs", () => {
    const run = () => {
      const source = createFuzzSource(1501);
      const engine = createEngine({ seed: 15, config, systems: [handsSystem(tablePort), tableSystem], source });
      setPictureTOnce(engine.world);
      const snapshots: string[] = [];
      for (let t = 0; t < 500; t++) {
        if (t % 60 === 40) engine.world.ui.helpOpen = (t / 60) % 2 === 0;
        engine.step(1);
        if (t % 25 === 0 || t === 499) {
          snapshots.push(JSON.stringify({ hands: engine.world.hands, things: engine.world.things.list }));
        }
      }
      return snapshots;
    };

    const first = run();
    const second = run();
    expect(first.length).toBe(second.length);
    for (let i = 0; i < first.length; i++) {
      expect(first[i], `bit-exact snapshot[${i}]`).toBe(second[i]);
    }
  });
});

describe("seated reach-envelope & out-of-bounds clearance audit", () => {
  it("keeps both hands strictly clear of felt, raised rail, and room walls under extreme out-of-bounds wrist targets and during recovery", () => {
    const extremeTargets: Array<{ name: string; p: Vec3; q: Quat }> = [
      { name: "deep under felt center", p: [0, TABLE.feltY - 0.35, 0], q: [0, 0, 0, 1] },
      { name: "under felt near player", p: [0.15, TABLE.feltY - 0.2, 0.35], q: qAxis([1, 0, 0], -0.9) },
      { name: "below floor under table", p: [-0.1, -0.4, 0.1], q: qAxis([0, 0, 1], Math.PI) },
      { name: "inside raised leather rail", p: [0, TABLE.feltY - 0.05, 0.56], q: qAxis([1, 0, 0], 0.6) },
      { name: "inside rail side", p: [0.55, TABLE.feltY + 0.005, 0.1], q: qAxis([0, 1, 0], -1.2) },
      { name: "far behind player", p: [0.25, 0.9, 3.8], q: [0, 0, 0, 1] },
      { name: "high above head", p: [-0.2, 4.2, 0.4], q: qAxis([1, 0, 0], 1.4) },
      { name: "far outside corner", p: [-5.5, -2.0, -5.5], q: qAxis([0, 1, 0], 2.1) },
    ];

    for (const side of HAND_SIDES) {
      const otherSide: HandSide = side === "left" ? "right" : "left";
      const otherRest = restPose(otherSide, config);
      let current: HandPose = restPose(side, config);

      const toInput = (hp: HandPose): HandInput => ({
        tracked: true,
        wrist: { p: hp.p, q: hp.q },
        pinch: hp.pinch,
        curl: hp.curl,
        joints: null,
      });

      const source: InputSource = {
        name: "controllers",
        at(tick) {
          return {
            tick,
            head: HEAD_POSE,
            hands: {
              left: toInput(side === "left" ? current : otherRest),
              right: toInput(side === "right" ? current : otherRest),
            },
            presses: [],
          };
        },
      };

      const engine = createEngine({ seed: 15, config, systems: [handsSystem(tablePort)], source });

      for (const target of extremeTargets) {
        // Jump to extreme target and hold for 10 ticks, then recover to restPose for 20 ticks
        current = { p: target.p, q: target.q, pinch: 0.8, curl: CURLS.fist };
        for (let k = 0; k < 10; k++) {
          engine.step(1);
          const st = engine.world.hands[side];
          assertHandFinite(`${side} ${target.name} tick ${k}`, engine.world, side);
          assertHandClearsTable(`${side} ${target.name} tick ${k}`, side, st.wrist, st.pinch, st.curl, aroundOf(engine.world, side));
          // Wrist remains within room walls
          expect(st.wrist.p[0]).toBeGreaterThanOrEqual(ROOM.x0 - 0.01);
          expect(st.wrist.p[0]).toBeLessThanOrEqual(ROOM.x1 + 0.01);
          expect(st.wrist.p[1]).toBeGreaterThanOrEqual(-0.01);
          expect(st.wrist.p[1]).toBeLessThanOrEqual(ROOM.ceiling + 0.01);
          expect(st.wrist.p[2]).toBeGreaterThanOrEqual(ROOM.z0 - 0.01);
          expect(st.wrist.p[2]).toBeLessThanOrEqual(ROOM.z1 + 0.01);
        }
        current = restPose(side, config);
        for (let k = 0; k < 20; k++) {
          engine.step(1);
          const st = engine.world.hands[side];
          assertHandFinite(`${side} recover from ${target.name} tick ${k}`, engine.world, side);
          assertHandClearsTable(`${side} recover from ${target.name} tick ${k}`, side, st.wrist, st.pinch, st.curl, aroundOf(engine.world, side));
        }
      }
    }
  });
});

describe("repeated buildHands -> draw -> dispose & clay rig stress cycles", () => {
  it("completes 25 buildHands -> draw -> dispose cycles with zero GPU resource leaks and finite transforms", () => {
    const source = createFuzzSource(1502);
    const engine = createEngine({ seed: 15, config, systems: [handsSystem(tablePort), tableSystem], source });
    setPictureTOnce(engine.world);
    const frame = { diagnostic: "none" } as unknown as FrameInfo;

    for (let cycle = 0; cycle < 25; cycle++) {
      const { stage, root } = makeMockStage();
      const drawer = buildHands(stage);
      expect(root.children.length).toBe(2);

      const { geometries, materials } = collectGpuResources(root);
      expect(geometries.size).toBe(7);
      expect(materials.size).toBe(3);

      const geoSpies = [...geometries].map((g) => vi.spyOn(g, "dispose"));
      const matSpies = [...materials].map((m) => vi.spyOn(m, "dispose"));

      // Step & draw across 4 fuzzed ticks per cycle
      for (let k = 0; k < 4; k++) {
        engine.step(1);
        drawer(engine.world, frame);
        root.traverse((o) => {
          expect(Number.isFinite(o.position.x)).toBe(true);
          expect(Number.isFinite(o.position.y)).toBe(true);
          expect(Number.isFinite(o.position.z)).toBe(true);
          expect(Number.isFinite(o.quaternion.x)).toBe(true);
          expect(Number.isFinite(o.quaternion.y)).toBe(true);
          expect(Number.isFinite(o.quaternion.z)).toBe(true);
          expect(Number.isFinite(o.quaternion.w)).toBe(true);
          expect(Number.isFinite(o.scale.y)).toBe(true);
        });
      }

      drawer.dispose();
      expect(root.children.length).toBe(0);
      for (const sp of geoSpies) expect(sp).toHaveBeenCalledTimes(1);
      for (const sp of matSpies) expect(sp).toHaveBeenCalledTimes(1);

      // Post-dispose draw & double-dispose are safe no-ops
      drawer(engine.world, frame);
      drawer.dispose();
      for (const sp of geoSpies) expect(sp).toHaveBeenCalledTimes(1);
      for (const sp of matSpies) expect(sp).toHaveBeenCalledTimes(1);
    }
  });

  it("completes 15 handsSystem build -> draw -> rebuild -> dispose cycles with zero leaked resources", async () => {
    const { stage, root } = makeMockStage();
    const system = handsSystem(tablePort);
    const source = createFuzzSource(1503);
    const engine = createEngine({ seed: 15, config, systems: [system], source });
    const frame = { diagnostic: "none" } as unknown as FrameInfo;

    const allGeoSpies: ReturnType<typeof vi.spyOn>[] = [];
    const allMatSpies: ReturnType<typeof vi.spyOn>[] = [];

    for (let cycle = 0; cycle < 15; cycle++) {
      await system.build!(stage, {} as never);
      expect(root.children.length).toBe(2);
      const { geometries, materials } = collectGpuResources(root);
      allGeoSpies.push(...[...geometries].map((g) => vi.spyOn(g, "dispose")));
      allMatSpies.push(...[...materials].map((m) => vi.spyOn(m, "dispose")));

      engine.step(3);
      system.draw!(engine.world, frame);
      if (cycle % 2 === 0) {
        system.dispose();
        expect(root.children.length).toBe(0);
      }
      // On odd cycles, next build() must auto-dispose the previous drawer
    }

    system.dispose();
    expect(root.children.length).toBe(0);
    for (const sp of allGeoSpies) expect(sp).toHaveBeenCalledTimes(1);
    for (const sp of allMatSpies) expect(sp).toHaveBeenCalledTimes(1);
  });

  it("poses and disposes clay-hand rigs cleanly under NaN/extreme wrist inputs without leaks", () => {
    for (let cycle = 0; cycle < 10; cycle++) {
      const parent = new THREE.Group();
      const root = new THREE.Group();
      parent.add(root);
      const wrist = new THREE.Bone();
      wrist.name = "wrist";
      root.add(wrist);
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.08), new THREE.MeshBasicMaterial());
      root.add(mesh);

      const geoSpy = vi.spyOn(mesh.geometry, "dispose");
      const matSpy = vi.spyOn(mesh.material, "dispose");

      const rig = captureClayHandRest(root);
      poseClayHand(
        rig,
        cycle % 2 === 0 ? "left" : "right",
        { p: [Number.NaN, Number.POSITIVE_INFINITY, -Number.POSITIVE_INFINITY], q: [Number.NaN, 0, 0, 0] },
        Number.NaN,
        [Number.NaN, 2, -1, Number.POSITIVE_INFINITY, 0.5],
      );
      expect(Number.isFinite(root.position.x)).toBe(true);
      expect(Number.isFinite(root.position.y)).toBe(true);
      expect(Number.isFinite(root.position.z)).toBe(true);
      expect(Number.isFinite(root.quaternion.x)).toBe(true);
      expect(Number.isFinite(root.quaternion.w)).toBe(true);

      disposeClayHandRig(rig);
      disposeClayHandRig(rig);
      expect(parent.children.length).toBe(0);
      expect(geoSpy).toHaveBeenCalledTimes(1);
      expect(matSpy).toHaveBeenCalledTimes(1);
    }
  });
});
