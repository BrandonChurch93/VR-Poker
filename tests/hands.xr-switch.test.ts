// Player Hands Pass 13 regression suite:
// 1. Mid-grab tracking-loss release across card/fan, chip stack, and house card (no stuck held prop,
//    zero release velocity, no spurious knock or auto-regrab on recovery).
// 2. Seamless mid-game input-source switching across trackedHand <-> controllerHand <-> desktop
//    (mouseHands & scriptedHands), with zero NaNs and no stale holds leakage.
// 3. Felt & raised leather rail clearance on every tracking-recovery tick for both left (watch) and right hands.
// 4. WebXR reader (jointsFromXR / headFromXR), source head, finger NaN immunity, and watch-hold cancellation on loss.
// 5. Two-run bit-exact determinism when replaying a mixed source-switching + tracking-loss stream twice.
import { describe, expect, it } from "vitest";
import { setPictureTOnce } from "./hands.helpers";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { createRandom } from "../src/core/random";
import { headsetHand, headsetSource, noHeadsetHand } from "../src/core/headset";
import { stillInputs, type FiveFingers, type HandInput, type HandSide, type Inputs, type InputSource, type Pose, type Quat, type Vec3, type World } from "../src/core/world";
import { DRAWN } from "../src/hands/draw";
import { add, dist, qAxis, rot, sub } from "../src/hands/math";
import { CURLS, graspPose, reachTurn, restPose, type HandPose } from "../src/hands/poses";
import { HAND, handPoints, jointsOf } from "../src/hands/skeleton";
import { shoulderOf, SLEEVE } from "../src/hands/sleeve";
import { GRIP_TO_WRIST, controllerHand, controllerHands, type ControllerState } from "../src/hands/sources/controllers";
import { mouseHands } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";
import { headFromXR, jointsFromXR, trackedHand, trackedHands } from "../src/hands/sources/tracked";
import { handsSystem, moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { FAN_ID, system as tableSystem } from "../src/scenes/table";
import { TABLE } from "../src/scenes/table/layout";

const HEAD_POSE: Pose = { p: [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3], q: [0, 0, 0, 1] };

/** Inverse of controllerHand's GRIP_TO_WRIST offset: computes the controller grip pose that yields the desired wrist pose. */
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
  for (const n of [...h.wrist.p, ...h.wrist.q, h.pinch, ...h.curl, h.gripBlend, ...m.v, ...m.w, ...m.real.p, ...m.real.q, m.lag]) {
    expect(Number.isFinite(n), `${label} ${side} finite`).toBe(true);
  }
  const ql = Math.hypot(h.wrist.q[0], h.wrist.q[1], h.wrist.q[2], h.wrist.q[3]);
  expect(Math.abs(ql - 1), `${label} ${side} unit quat`).toBeLessThan(1e-5);
  for (const n of [...world.hands.head.p, ...world.hands.head.q]) {
    expect(Number.isFinite(n), `${label} head finite`).toBe(true);
  }
};

const assertHandClearsTable = (label: string, side: HandSide, wrist: Pose, pinch: number, curl: FiveFingers) => {
  const local = handPoints(side, { p: [0, 0, 0], q: wrist.q }, pinch, curl);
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
  for (const part of parts) {
    const c = add(wrist.p, part.d);
    for (const n of c) expect(Number.isFinite(n), `${label} ${part.name} finite`).toBe(true);
    const surf = tableSurfaceAt(c[0], c[2]);
    if (!surf) continue;
    const clearanceMm = (c[1] - part.r - surf.y) * 1000;
    expect(clearanceMm, `${label} ${part.name} clips ${surf.surface} by ${(-clearanceMm).toFixed(2)} mm`).toBeGreaterThanOrEqual(-0.05);
  }
};

const poseToJoints = (side: HandSide, hp: HandPose): number[] => jointsOf(side, { p: hp.p, q: hp.q }, hp.pinch, hp.curl);

const topChipStackId = (world: Readonly<World>): string =>
  [...tablePort.playerMoney(world)].sort((a, b) => b.p[1] - a.p[1])[0]!.id;

describe("WebXR tracking-loss mid-grab release", () => {
  // B10879: at the floor a wrist can be close to a lowered shoulder but out of reach once
  // the player sits back. Measure from the real shoulder, not the sleeve's drawn extension.
  for (const road of ["controllers", "tracked"] as const) {
    it(`${road}: both lost wrists stay in reach as the head rises, then catch up without dragging a live hand`, () => {
      const low = (side: HandSide): Pose => ({
        p: [side === "left" ? -0.335 : 0.349, side === "left" ? 0.394 : 0.439, 0.95],
        q: qAxis([1, 0, 0], 0.15),
      });
      let lost = false;
      let lift = 0;
      let lean: Vec3 = [0.068, -0.4, -0.018];
      const hand = (side: HandSide) => {
        if (lost) return noHeadsetHand();
        const wrist = low(side);
        wrist.p = add(wrist.p, [0, lift, 0]);
        return road === "controllers"
          ? { ...noHeadsetHand(), grip: gripForWrist(wrist) }
          : { ...noHeadsetHand(), joints: jointsOf(side, wrist, 0, CURLS.open) };
      };
      const source = headsetSource(() => ({
        head: { ...HEAD_POSE, p: add(HEAD_POSE.p, lean) }, left: hand("left"), right: hand("right"),
      }), stillInputs(0, config));
      const engine = createEngine({ seed: 1987, config, systems: [handsSystem(tablePort), tableSystem], source });
      const { world } = engine;
      const sides = ["left", "right"] as const;
      const reach = SLEEVE.upperArmM + SLEEVE.forearmM;
      engine.step(18);
      for (const side of sides) expect(dist(world.hands[side].wrist.p, low(side).p)).toBeLessThan(1e-6);
      lost = true;
      for (let i = 0; i <= 132; i++) {
        const k = Math.max(0, 1 - i / 120);
        lean = [0.068 * k, -0.4 * k, -0.018 * k];
        engine.step(1);
        for (const side of sides) {
          const { tracked, wrist, holds } = world.hands[side];
          const shoulder = add(shoulderOf(side, config), lean);
          expect(tracked).toBe(false);
          expect(holds).toBeNull();
          expect(moreOf(world)[side].v).toEqual([0, 0, 0]);
          expect(moreOf(world)[side].w).toEqual([0, 0, 0]);
          expect(dist(wrist.p, shoulder), `${side} on missing tick ${i}`).toBeLessThanOrEqual(reach + 1e-6);
          if (dist(low(side).p, shoulder) < reach - 1e-6) expect(dist(wrist.p, low(side).p)).toBeLessThan(1e-6);
          assertHandClearsTable(`untracked ${i}`, side, wrist, world.hands[side].pinch, world.hands[side].curl);
        }
        expect(moreOf(world).knocks).toEqual([]);
      }
      lost = false;
      const step = 2.2 / config.clock.tickHz;
      const start = sides.map((side) => dist(world.hands[side].wrist.p, low(side).p));
      expect(Math.min(...start)).toBeGreaterThan(step);
      const ticks = Math.ceil(Math.max(...start) / step) + 1;
      for (let i = 0; i < ticks; i++) {
        const last = sides.map((side) => world.hands[side].wrist.p);
        engine.step(1);
        for (const [j, side] of sides.entries()) {
          const { tracked, holds, wrist, pinch, curl } = world.hands[side];
          const m = moreOf(world)[side];
          expect(tracked).toBe(true);
          expect(holds).toBeNull();
          expect(dist(m.real.p, low(side).p)).toBeLessThan(1e-6);
          expect(m.v).toEqual([0, 0, 0]);
          expect(m.w).toEqual([0, 0, 0]);
          expect(dist(wrist.p, last[j]!), `${side} on recovery tick ${i}`).toBeLessThanOrEqual(step + 1e-6);
          assertHandClearsTable(`restored ${i}`, side, wrist, pinch, curl);
        }
        expect(moreOf(world).knocks).toEqual([]);
      }
      for (const side of sides) expect(dist(world.hands[side].wrist.p, low(side).p)).toBeLessThan(1e-6);

      // A fresh flick after the two wrists coincide is not a tracking gap.
      lift = 0.09;
      engine.step(1);
      for (const side of sides) {
        expect(dist(world.hands[side].wrist.p, add(low(side).p, [0, lift, 0]))).toBeLessThan(1e-6);
        expect(moreOf(world)[side].v[1]).toBeCloseTo(lift * config.clock.tickHz, 4);
      }
      expect(moreOf(world).knocks).toEqual([]);
    });
  }

  it("cleanly releases a held fan/card, chip stack, and house card on tracking loss with zero throw velocity and no spurious re-grab or knock on recovery", () => {
    const propKinds = ["fan", "chip", "house_card"] as const;

    for (const propKind of propKinds) {
      let currentJointsRight: number[] | null = null;
      const leftRest = restPose("left", config);
      const leftJoints = poseToJoints("left", leftRest);
      const first = stillInputs(0, config);

      const source = trackedHands(
        () => ({
          head: HEAD_POSE,
          left: leftJoints,
          right: currentJointsRight,
        }),
        first,
      );

      const engine = createEngine({ seed: 13, config, systems: [handsSystem(tablePort), tableSystem], source });
      setPictureTOnce(engine.world);

      // Locate target prop shape on the real table
      const targetId =
        propKind === "fan"
          ? FAN_ID
          : propKind === "house_card"
            ? "house_card"
            : topChipStackId(engine.world);
      const shape = tablePort.shape(engine.world, targetId);
      expect(shape, `${propKind} shape exists`).not.toBeNull();

      // 1. Approach from above with open hand, then lower to grasp pose (avoids sweeping light props sideways)
      const grasp = graspPose("right", config, shape!);
      const aboveGrasp: HandPose = { ...grasp, p: [grasp.p[0], grasp.p[1] + 0.14, grasp.p[2]], pinch: 0, curl: CURLS.open };
      currentJointsRight = poseToJoints("right", aboveGrasp);
      engine.step(15);
      const openGrasp: HandPose = { ...grasp, pinch: 0, curl: CURLS.open };
      currentJointsRight = poseToJoints("right", openGrasp);
      engine.step(10);
      expect(engine.world.hands.right.tracked).toBe(true);
      expect(engine.world.hands.right.holds).toBeNull();

      // 2. Pinch closed to grab the prop, then lift it 12 cm above the felt
      const closedGrasp: HandPose = { ...grasp, pinch: 1, curl: CURLS.pinchRest };
      currentJointsRight = poseToJoints("right", closedGrasp);
      engine.step(6);
      const heldId = engine.world.hands.right.holds;
      expect(heldId, `${propKind} grabbed`).not.toBeNull();
      if (propKind === "chip") {
        expect(heldId).toMatch(/^stack\.You\./);
      } else {
        expect(heldId, `${propKind} grabbed`).toBe(targetId);
      }

      const lifted: HandPose = { ...closedGrasp, p: [grasp.p[0], grasp.p[1] + 0.12, grasp.p[2]] };
      currentJointsRight = poseToJoints("right", lifted);
      engine.step(12);
      expect(engine.world.hands.right.holds, `${propKind} still held while lifted`).toBe(heldId);
      if (propKind === "fan") {
        expect(engine.world.things.list.some((t) => t.kind === "card" && t.heldBy === "right")).toBe(true);
      } else {
        expect(engine.world.things.list.find((t) => t.id === heldId)?.heldBy).toBe("right");
      }

      // 3. Drop tracking mid-grab (null joints for fan/chip, NaN-corrupted joints for house_card)
      if (propKind === "house_card") {
        const corrupt = [...poseToJoints("right", lifted)];
        corrupt[42] = Number.NaN;
        currentJointsRight = corrupt;
      } else {
        currentJointsRight = null;
      }
      engine.step(1);

      // Immediately released on tracking loss with zero throw velocity and no stuck held prop
      expect(engine.world.hands.right.tracked, `${propKind} right untracked`).toBe(false);
      expect(engine.world.hands.right.holds, `${propKind} released on tracking loss`).toBeNull();
      expect(engine.world.hands.right.grip).toBeNull();
      expect(engine.world.hands.right.gripBlend).toBe(0);
      expect(moreOf(engine.world).right.thing).toBeNull();
      expect(moreOf(engine.world).right.v).toEqual([0, 0, 0]);
      expect(moreOf(engine.world).right.w).toEqual([0, 0, 0]);
      expect(moreOf(engine.world).right.lastHeld).toBe(heldId);
      assertHandFinite(`${propKind} lost`, engine.world, "right");

      // Table released the thing as well (no permanently stuck prop in mid-air)
      if (propKind === "fan") {
        expect(engine.world.things.list.some((t) => t.kind === "card" && t.heldBy === "right")).toBe(false);
      } else {
        expect(engine.world.things.list.find((t) => t.id === heldId)?.heldBy).toBeNull();
      }

      // 4. Stay untracked for 15 ticks so the prop falls/settles cleanly
      currentJointsRight = null;
      for (let i = 0; i < 15; i++) {
        engine.step(1);
        expect(engine.world.hands.right.holds).toBeNull();
        assertHandFinite(`${propKind} still-lost-${i}`, engine.world, "right");
      }

      // 5. Recover tracking right at the prop while STILL pinching closed:
      //    must have zero velocity spike, zero spurious knocks, and NO auto-regrab without a fresh close
      const recoveredPose: HandPose = { ...closedGrasp, p: [grasp.p[0], TABLE.feltY + 0.01, grasp.p[2]] };
      currentJointsRight = poseToJoints("right", recoveredPose);
      engine.step(1);
      expect(engine.world.hands.right.tracked).toBe(true);
      expect(engine.world.hands.right.holds, `${propKind} must not auto-regrab on recovery`).toBeNull();
      expect(moreOf(engine.world).right.v).toEqual([0, 0, 0]);
      expect(moreOf(engine.world).right.w).toEqual([0, 0, 0]);
      expect(moreOf(engine.world).knocks).toEqual([]);
      assertHandFinite(`${propKind} recovered`, engine.world, "right");
      assertHandClearsTable(`${propKind} recovered clearance`, "right", engine.world.hands.right.wrist, engine.world.hands.right.pinch, engine.world.hands.right.curl);

      // 6. Open hand then close fresh: verify grabbing works normally again after recovery
      const shapeAfter = tablePort.shape(engine.world, heldId!);
      if (shapeAfter) {
        const freshGrasp = graspPose("right", config, shapeAfter);
        currentJointsRight = poseToJoints("right", { ...freshGrasp, pinch: 0, curl: CURLS.open });
        engine.step(20);
        currentJointsRight = poseToJoints("right", { ...freshGrasp, pinch: 1, curl: CURLS.pinchRest });
        engine.step(5);
        expect(engine.world.hands.right.holds, `${propKind} re-grabbable after fresh open->close`).not.toBeNull();
      }
    }
  });
});

describe("mid-game input-source switching (tracked <-> controller <-> desktop)", () => {
  it("switches cleanly between trackedHand, controllerHand, mouseHands, and scriptedHands with zero NaNs and no stale holds", () => {
    const leftRest = restPose("left", config);
    const rightRest = restPose("right", config);
    const first = stillInputs(0, config);

    let mode: "tracked" | "controller" | "lost" = "tracked";
    let trackedRight: number[] | null = poseToJoints("right", rightRest);
    let ctrlRight: ControllerState = { grip: gripForWrist({ p: rightRest.p, q: rightRest.q }), trigger: 0, squeeze: 0 };

    let lastInput: Inputs = first;
    const xrHybridSource: InputSource = {
      get name() {
        return mode === "controller" ? ("controllers" as const) : ("tracked" as const);
      },
      at(tick, _world) {
        const left = trackedHand("left", poseToJoints("left", leftRest), lastInput.hands.left);
        const right =
          mode === "tracked"
            ? trackedHand("right", trackedRight, lastInput.hands.right)
            : mode === "controller"
              ? controllerHand("right", ctrlRight, lastInput.hands.right)
              : trackedHand("right", null, lastInput.hands.right);
        lastInput = { tick, head: HEAD_POSE, hands: { left, right }, presses: [] };
        return lastInput;
      },
    };

    const engine = createEngine({ seed: 13, config, systems: [handsSystem(tablePort), tableSystem], source: xrHybridSource });
    setPictureTOnce(engine.world);

    const chipId = topChipStackId(engine.world);
    const chipShape = tablePort.shape(engine.world, chipId)!;
    const grasp = graspPose("right", config, chipShape);

    // Phase 1: trackedHand grabs a chip stack
    trackedRight = poseToJoints("right", { ...grasp, pinch: 0, curl: CURLS.open });
    engine.step(20);
    trackedRight = poseToJoints("right", { ...grasp, pinch: 1, curl: CURLS.pinchRest });
    engine.step(6);
    const heldChipId = engine.world.hands.right.holds;
    expect(heldChipId).toMatch(/^stack\.You\./);

    // Phase 2: switch directly trackedHand -> controllerHand while holding trigger=1
    mode = "controller";
    const liftPose: Pose = { p: [grasp.p[0], grasp.p[1] + 0.1, grasp.p[2]], q: grasp.q };
    ctrlRight = { grip: gripForWrist(liftPose), trigger: 1, squeeze: 0 };
    for (let i = 0; i < 10; i++) {
      engine.step(1);
      expect(engine.world.hands.right.tracked).toBe(true);
      expect(engine.world.hands.right.holds).toBe(heldChipId);
      assertHandFinite(`ctrl-hold-${i}`, engine.world, "right");
      assertHandClearsTable(`ctrl-hold-${i}`, "right", engine.world.hands.right.wrist, engine.world.hands.right.pinch, engine.world.hands.right.curl);
    }

    // Phase 3: release trigger on controller -> clean drop
    ctrlRight = { grip: gripForWrist(liftPose), trigger: 0, squeeze: 0 };
    engine.step(1);
    expect(engine.world.hands.right.holds).toBeNull();
    expect(engine.world.things.list.find((t) => t.id === heldChipId)?.heldBy).toBeNull();
    engine.step(10);

    // Phase 4: switch controllerHand -> desktop mouseHands fallback
    const mouse = mouseHands(config, tablePort);
    engine.setSource(mouse);
    engine.step(15);
    assertHandFinite("mouse-idle", engine.world, "left");
    assertHandFinite("mouse-idle", engine.world, "right");
    expect(engine.world.hands.right.tracked).toBe(true);
    expect(engine.world.hands.right.holds).toBeNull();

    // Verify stale desktop `holds` never leaks through trackedHand/controllerHand on tracking loss
    const desktopHolding: HandInput = { ...engine.world.hands.right, tracked: true, joints: null, holds: "house_card" };
    const lostTracked = trackedHand("right", null, desktopHolding);
    expect(lostTracked.tracked).toBe(false);
    expect(lostTracked.holds).toBeUndefined();
    const lostCtrl = controllerHand("right", { grip: null, trigger: 0, squeeze: 0 }, desktopHolding);
    expect(lostCtrl.tracked).toBe(false);
    expect(lostCtrl.holds).toBeUndefined();

    // Phase 5: switch desktop mouseHands -> XR lost -> trackedHand -> controllerHand
    mode = "lost";
    engine.setSource(xrHybridSource);
    engine.step(5);
    expect(engine.world.hands.right.tracked).toBe(false);
    expect(engine.world.hands.right.holds).toBeNull();
    assertHandFinite("desktop-to-lost", engine.world, "right");

    mode = "tracked";
    trackedRight = poseToJoints("right", rightRest);
    engine.step(10);
    expect(engine.world.hands.right.tracked).toBe(true);
    assertHandFinite("lost-to-tracked", engine.world, "right");
    assertHandClearsTable("lost-to-tracked", "right", engine.world.hands.right.wrist, engine.world.hands.right.pinch, engine.world.hands.right.curl);

    // Phase 6: switch to scriptedHands fallback
    const scripted = scriptedHands(config, tablePort, createRandom(13), []);
    engine.setSource(scripted);
    engine.step(10);
    expect(engine.world.hands.left.tracked).toBe(true);
    expect(engine.world.hands.right.tracked).toBe(true);
    assertHandFinite("scripted-fallback", engine.world, "left");
    assertHandFinite("scripted-fallback", engine.world, "right");
    assertHandClearsTable("scripted-fallback-left", "left", engine.world.hands.left.wrist, engine.world.hands.left.pinch, engine.world.hands.left.curl);
    assertHandClearsTable("scripted-fallback-right", "right", engine.world.hands.right.wrist, engine.world.hands.right.pinch, engine.world.hands.right.curl);
  });
});

describe("felt and raised leather rail clearance on tracking recovery", () => {
  it("enforces zero felt/rail clipping on every recovery tick for both left (watch) and right hands across tracked and controller sources", () => {
    const feltY = TABLE.feltY;
    const hazardousTargets: Array<{ label: string; p: Vec3; palm: "down" | "up"; roll: number }> = [
      { label: "into-felt-down", p: [0.08, feltY - 0.03, 0.35], palm: "down", roll: 0 },
      { label: "into-felt-up", p: [-0.08, feltY - 0.02, 0.35], palm: "up", roll: 0.2 },
      { label: "into-rail-down", p: [0.16, feltY + 0.005, 0.55], palm: "down", roll: 0 },
      { label: "into-rail-up", p: [-0.16, feltY + 0.008, 0.55], palm: "up", roll: -0.25 },
    ];

    for (const side of ["left", "right"] as const) {
      const otherSide: HandSide = side === "left" ? "right" : "left";
      const otherRest = restPose(otherSide, config);
      const sideRest = restPose(side, config);

      for (const sourceKind of ["tracked", "controller"] as const) {
        for (const target of hazardousTargets) {
          let active: "high" | "lost" | "recover" = "high";
          const highPose: HandPose = { ...sideRest, p: [target.p[0], feltY + 0.28, target.p[2]] };
          const recPose: HandPose = {
            p: target.p,
            q: reachTurn(side, config, [target.p[0], feltY, 0], target.palm, target.roll),
            pinch: 0,
            curl: CURLS.rest,
          };

          const first = stillInputs(0, config);
          let last = first;
          const src: InputSource = {
            name: sourceKind === "tracked" ? "tracked" : "controllers",
            at(tick) {
              const makeHand = (s: HandSide, hp: HandPose | null, prev: HandInput): HandInput => {
                if (sourceKind === "tracked") {
                  return trackedHand(s, hp ? poseToJoints(s, hp) : null, prev);
                }
                return controllerHand(s, { grip: hp ? gripForWrist({ p: hp.p, q: hp.q }) : null, trigger: hp?.pinch ?? 0, squeeze: 0 }, prev);
              };
              const curPose = active === "high" ? highPose : active === "recover" ? recPose : null;
              const left = makeHand("left", side === "left" ? curPose : otherRest, last.hands.left);
              const right = makeHand("right", side === "right" ? curPose : otherRest, last.hands.right);
              last = { tick, head: HEAD_POSE, hands: { left, right }, presses: [] };
              return last;
            },
          };

          const engine = createEngine({ seed: 13, config, systems: [handsSystem(tablePort)], source: src });
          // Start high, then lose tracking for 5 ticks, then recover straight into felt/rail
          engine.step(8);
          active = "lost";
          engine.step(5);
          expect(engine.world.hands[side].tracked).toBe(false);

          active = "recover";
          for (let i = 0; i < 15; i++) {
            engine.step(1);
            expect(engine.world.hands[side].tracked).toBe(true);
            if (i === 0) {
              // First recovery tick must not fire a false knock from the high->felt jump
              expect(moreOf(engine.world).knocks, `${side} ${sourceKind} ${target.label} no recovery knock`).toEqual([]);
            }
            assertHandFinite(`${side} ${sourceKind} ${target.label} t=${i}`, engine.world, side);
            assertHandClearsTable(
              `${side} ${sourceKind} ${target.label} t=${i}`,
              side,
              engine.world.hands[side].wrist,
              engine.world.hands[side].pinch,
              engine.world.hands[side].curl,
            );
          }
        }
      }
    }
  });
});

describe("WebXR reader & system NaN immunity and watch-hold loss safety", () => {
  it("sanitizes non-finite XR joints, viewer poses, source heads, and finger inputs, and cancels watch hold on tracking loss", () => {
    const space = {};
    const goodPose = (p: Vec3, q: Quat = [0, 0, 0, 1]) => ({
      transform: { position: { x: p[0], y: p[1], z: p[2] }, orientation: { x: q[0], y: q[1], z: q[2], w: q[3] } },
    });

    // jointsFromXR returns null when any joint contains NaN -> headsetHand falls back to controllerHand cleanly
    const nanJointFrame = {
      getViewerPose: () => goodPose([Number.NaN, 1.2, 0.9]),
      getJointPose: (j: unknown) => ((j as { name: string }).name === "index-finger-tip" ? goodPose([Number.NaN, 0.8, 0.4]) : goodPose([0.1, 0.8, 0.4])),
    };
    const xrHand = { get: (name: string) => ({ name }) };
    expect(jointsFromXR(nanJointFrame, xrHand, space)).toBeNull();
    expect(headFromXR(nanJointFrame, space)).toBeNull();

    // headFromXR sanitizes zero/unnormalized orientation into a valid unit quaternion
    const zeroQuatHeadFrame = {
      getViewerPose: () => goodPose([0, 1.25, 0.85], [0, 0, 0, 0]),
    };
    const safeHead = headFromXR(zeroQuatHeadFrame, space);
    expect(safeHead).toEqual({ p: [0, 1.25, 0.85], q: [0, 0, 0, 1] });

    // headsetHand falls back to controller when jointsFromXR returned null
    const first = stillInputs(0, config);
    const grip: Pose = { p: [0.15, 0.88, 0.45], q: qAxis([0, 1, 0], 0.2) };
    const fallback = headsetHand("right", { ...noHeadsetHand(), joints: jointsFromXR(nanJointFrame, xrHand, space), grip, trigger: 0.5, squeeze: 0 }, first.hands.right);
    expect(fallback.tracked).toBe(true);
    expect(fallback.joints).toBeNull();
    expect(fallback.pinch).toBe(0.5);

    // controllerHands & trackedHands preserve last.head when read() returns non-finite head
    const badHeadCtrl = controllerHands(
      () => ({
        head: { p: [Number.NaN, 1.2, 0.8], q: [0, 0, 0, 0] },
        left: { grip: null, trigger: 0, squeeze: 0 },
        right: { grip, trigger: Number.NaN, squeeze: Number.POSITIVE_INFINITY },
      }),
      first,
    );
    const ctrlOut = badHeadCtrl.at(1, {} as World);
    expect(ctrlOut.head).toEqual(first.head);
    expect(Number.isFinite(ctrlOut.hands.right.pinch)).toBe(true);
    for (const c of ctrlOut.hands.right.curl) expect(Number.isFinite(c)).toBe(true);

    // handsSystem handles NaN pinch/curl/head and cancels watch touch on tracking loss
    let rightTracked = true;
    const rawSource: InputSource = {
      name: "controllers",
      at(tick) {
        const leftRest = restPose("left", config);
        const rightRest = restPose("right", config);
        return {
          tick,
          head: tick === 2 ? { p: [Number.NaN, 1.2, 0.8], q: [Number.NaN, 0, 0, 0] } : HEAD_POSE,
          hands: {
            left: { tracked: true, wrist: { p: leftRest.p, q: leftRest.q }, pinch: tick === 2 ? Number.NaN : 0, curl: tick === 2 ? [Number.NaN, -1, 2, Number.POSITIVE_INFINITY, 0] : CURLS.rest, joints: null },
            right: { tracked: rightTracked, wrist: { p: rightRest.p, q: rightRest.q }, pinch: 0, curl: CURLS.rest, joints: null },
          },
          presses: [],
        };
      },
    };
    const engine = createEngine({ seed: 13, config, systems: [handsSystem(tablePort)], source: rawSource });
    engine.step(5);
    assertHandFinite("nan-input-left", engine.world, "left");
    assertHandFinite("nan-input-right", engine.world, "right");

    // Simulate watch hold interrupted by right-hand tracking loss: watch.touching must clear and never fire watch.leave
    engine.world.ui.helpOpen = true;
    moreOf(engine.world).watch.up = true;
    moreOf(engine.world).watch.touching = "leave";
    moreOf(engine.world).watch.touchingSince = engine.world.tick - 10;
    rightTracked = false;
    engine.step(120);
    expect(moreOf(engine.world).watch.touching).toBeNull();
    expect(engine.world.hands.presses).not.toContain("watch.leave");
  });
});

describe("two-run bit-exact determinism across source switching and tracking loss", () => {
  it("produces bit-exact identical world.hands and world.things at every tick when replaying the same mixed input stream twice", () => {
    const runOnce = () => {
      const leftRest = restPose("left", config);
      const rightRest = restPose("right", config);
      const first = stillInputs(0, config);
      const mouse = mouseHands(config, tablePort);
      const scripted = scriptedHands(config, tablePort, createRandom(13), []);
      let lastXr = first;

      const engine = createEngine({ seed: 13, config, systems: [handsSystem(tablePort), tableSystem] });
      setPictureTOnce(engine.world);

      const chipId = tablePort.playerMoney(engine.world)[0]!.id;
      const chipShape = tablePort.shape(engine.world, chipId)!;
      const chipGrasp = graspPose("right", config, chipShape);
      const chipLift: HandPose = { ...chipGrasp, p: [chipGrasp.p[0], chipGrasp.p[1] + 0.1, chipGrasp.p[2]], pinch: 1, curl: CURLS.pinchRest };

      const houseShape = tablePort.shape(engine.world, "house_card")!;
      const houseGrasp = graspPose("right", config, houseShape);

      const mixedSource: InputSource = {
        name: "tracked",
        at(tick, world) {
          // 0..19: tracked open approach to chip
          // 20..29: tracked pinch grab & lift chip
          // 30..39: tracking loss mid-grab (null joints) -> clean release
          // 40..54: controller recovery into felt/rail -> open approach to house_card
          // 55..69: controller grab & lift house_card
          // 70..79: controller tracking loss (grip: null) -> clean release
          // 80..99: desktop mouseHands fallback
          // 100..119: desktop scriptedHands fallback
          // 120..139: back to trackedHand rest
          if (tick >= 80 && tick < 100) return mouse.at(tick, world);
          if (tick >= 100 && tick < 120) return scripted.at(tick, world);

          const left = trackedHand("left", poseToJoints("left", leftRest), lastXr.hands.left);
          let right: HandInput;
          if (tick < 20) {
            right = trackedHand("right", poseToJoints("right", { ...chipGrasp, pinch: 0, curl: CURLS.open }), lastXr.hands.right);
          } else if (tick < 30) {
            right = trackedHand("right", poseToJoints("right", tick < 24 ? { ...chipGrasp, pinch: 1, curl: CURLS.pinchRest } : chipLift), lastXr.hands.right);
          } else if (tick < 40) {
            right = trackedHand("right", null, lastXr.hands.right);
          } else if (tick < 55) {
            const p: Pose = tick < 45 ? { p: [houseGrasp.p[0], TABLE.feltY - 0.02, houseGrasp.p[2]], q: houseGrasp.q } : { p: houseGrasp.p, q: houseGrasp.q };
            right = controllerHand("right", { grip: gripForWrist(p), trigger: 0, squeeze: 0 }, lastXr.hands.right);
          } else if (tick < 70) {
            const p: Pose = tick < 60 ? { p: houseGrasp.p, q: houseGrasp.q } : { p: [houseGrasp.p[0], houseGrasp.p[1] + 0.09, houseGrasp.p[2]], q: houseGrasp.q };
            right = controllerHand("right", { grip: gripForWrist(p), trigger: 1, squeeze: 0 }, lastXr.hands.right);
          } else if (tick < 80) {
            right = controllerHand("right", { grip: null, trigger: 1, squeeze: 0 }, lastXr.hands.right);
          } else {
            right = trackedHand("right", poseToJoints("right", rightRest), lastXr.hands.right);
          }
          lastXr = { tick, head: HEAD_POSE, hands: { left, right }, presses: [] };
          return lastXr;
        },
      };

      engine.setSource(mixedSource);

      const snapshots: string[] = [];
      for (let t = 0; t < 140; t++) {
        engine.step(1);
        assertHandFinite(`det t=${t}`, engine.world, "left");
        assertHandFinite(`det t=${t}`, engine.world, "right");
        const w = engine.world;
        const m = moreOf(w);
        snapshots.push(
          JSON.stringify({
            tick: w.tick,
            head: w.hands.head,
            left: w.hands.left,
            right: w.hands.right,
            moreLeft: { v: m.left.v, w: m.left.w, thing: m.left.thing, lag: m.left.lag, blocked: m.left.blocked },
            moreRight: { v: m.right.v, w: m.right.w, thing: m.right.thing, lag: m.right.lag, blocked: m.right.blocked },
            props: [chipId, "house_card"].map((id) => {
              const thing = w.things.list.find((x) => x.id === id);
              return thing ? { id: thing.id, p: thing.p, q: thing.q, heldBy: thing.heldBy, where: thing.where } : null;
            }),
          }),
        );
      }
      return snapshots;
    };

    const runA = runOnce();
    const runB = runOnce();
    expect(runA).toHaveLength(140);
    expect(runB).toEqual(runA);
  });
});
