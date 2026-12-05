// Player Hands Pass 12 regression suite:
// 1. Hand-to-felt & raised leather rail clearance across gameplay reach targets (seat rest, card pickup,
//    chip bet, house-card hold, discard) for wrist, palm, watch, knuckles, and all five fingertips.
// 2. Zero NaNs & valid unit quaternions on extreme XR controller & tracked-hand orientations.
// 3. Film vs rough rig bone-transform, tip-position, and draw-call budget parity across all 7 canonical poses.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import type { FiveFingers, HandInput, HandSide, Inputs, Pose, Quat, Vec3 } from "../src/core/world";
import { captureClayHandRest, disposeClayHandRig, poseClayHand, type ClayHandRig } from "../src/hands/clay-pose";
import { DRAWN } from "../src/hands/draw";
import { gripFor } from "../src/hands/grips";
import { add, qAxis, qMul, rot } from "../src/hands/math";
import { CURLS, carryPose, graspPose, lookPose, reachTurn, restPose, showPose, type HandPose } from "../src/hands/poses";
import { HAND, JOINT_NAMES, handPoints, jointsOf } from "../src/hands/skeleton";
import { controllerHand } from "../src/hands/sources/controllers";
import { trackedHand } from "../src/hands/sources/tracked";
import { handsSystem } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { LINE, ROWS, TABLE, placeOf, rowPlace } from "../src/scenes/table/layout";

const CANONICAL_POSE_NAMES = ["open", "rest", "pinch", "fist", "grip-fan", "grip-card", "grip-chip"] as const;

interface PoseSpec {
  pinch: number;
  curl: FiveFingers;
}

const canonicalPoses = (side: HandSide): Record<(typeof CANONICAL_POSE_NAMES)[number], PoseSpec> => {
  const fanGrip = gripFor(side, { id: "f1", kind: "fan", where: "table", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.06, halfHeight: 0.002, flat: true });
  const cardGrip = gripFor(side, { id: "c1", kind: "card", where: "table", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.044, halfHeight: 0.0005, flat: true });
  const chipGrip = gripFor(side, { id: "ch1", kind: "chip", where: "table", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.02, halfHeight: 0.0017, flat: true });
  return {
    open: { pinch: 0, curl: CURLS.open },
    rest: { pinch: 0, curl: CURLS.rest },
    pinch: { pinch: 1, curl: CURLS.pinchRest },
    fist: { pinch: 0, curl: CURLS.fist },
    "grip-fan": { pinch: fanGrip.pinch, curl: fanGrip.curl },
    "grip-card": { pinch: cardGrip.pinch, curl: cardGrip.curl },
    "grip-chip": { pinch: chipGrip.pinch, curl: chipGrip.curl },
  };
};

interface GlbJson {
  scene?: number;
  scenes?: Array<{ nodes?: number[] }>;
  nodes?: Array<{ name?: string; children?: number[]; translation?: number[]; rotation?: number[]; scale?: number[] }>;
  skins?: Array<{ joints?: number[] }>;
  meshes?: Array<{ name?: string; primitives?: Array<{ attributes: Record<string, number>; indices?: number }> }>;
  materials?: Array<{ name?: string }>;
  accessors?: Array<{ count: number }>;
}

interface ParsedGlbRig {
  rig: ClayHandRig;
  json: GlbJson;
  boneCount: number;
  meshCount: number;
  drawCalls: number;
  materialCount: number;
  totalTris: number;
}

const loadGlbRig = (relPath: string): ParsedGlbRig => {
  const full = path.resolve(process.cwd(), relPath);
  const buf = fs.readFileSync(full);
  const jsonLen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8")) as GlbJson;
  const skinJoints = new Set<number>(json.skins?.[0]?.joints ?? []);
  const nodes: THREE.Object3D[] = (json.nodes ?? []).map((n, idx) => {
    const obj = skinJoints.has(idx) ? new THREE.Bone() : new THREE.Object3D();
    obj.name = n.name ?? "";
    if (n.translation) obj.position.fromArray(n.translation);
    if (n.rotation) obj.quaternion.fromArray(n.rotation);
    if (n.scale) obj.scale.fromArray(n.scale);
    return obj;
  });
  (json.nodes ?? []).forEach((n, idx) => {
    if (n.children) for (const c of n.children) nodes[idx].add(nodes[c]);
  });
  const root = new THREE.Group();
  const sceneNodes = json.scenes?.[json.scene ?? 0]?.nodes ?? [];
  for (const idx of sceneNodes) root.add(nodes[idx]);
  root.updateMatrixWorld(true);

  const meshes = json.meshes ?? [];
  const drawCalls = meshes.reduce((sum, m) => sum + (m.primitives?.length ?? 0), 0);
  const totalTris = meshes.reduce(
    (sum, m) =>
      sum +
      (m.primitives ?? []).reduce((ps, p) => {
        const idxCount = p.indices !== undefined ? (json.accessors?.[p.indices]?.count ?? 0) : 0;
        return ps + Math.floor(idxCount / 3);
      }, 0),
    0,
  );
  return {
    rig: captureClayHandRest(root),
    json,
    boneCount: skinJoints.size,
    meshCount: meshes.length,
    drawCalls,
    materialCount: json.materials?.length ?? 0,
    totalTris,
  };
};

/** Table surface height at (x, z): felt inside feltRadius, raised leather rail on (feltRadius, radius], null outside table. */
const tableSurfaceAt = (x: number, z: number): { y: number; surface: "felt" | "rail" } | null => {
  const r = Math.hypot(x, z);
  if (r <= TABLE.feltRadius) return { y: TABLE.feltY, surface: "felt" };
  if (r <= TABLE.radius) return { y: TABLE.feltY + TABLE.railRise, surface: "rail" };
  return null;
};

/** Checks wrist, palm, left-wrist watch, knuckles, and all 5 fingertips against both felt and raised rail. */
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

/** Runs a single desired pose through handsSystem(tablePort) until settled (handles catch-up speed) and returns the clay wrist. */
const settleThroughHandsSystem = (side: HandSide, pose: HandPose): Pose => {
  const head: Pose = { p: [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3], q: [0, 0, 0, 1] };
  const otherSide: HandSide = side === "left" ? "right" : "left";
  const otherRest = restPose(otherSide, config);
  const toInput = (hp: HandPose): HandInput => ({
    tracked: true,
    wrist: { p: hp.p, q: hp.q },
    pinch: hp.pinch,
    curl: hp.curl,
    joints: null,
  });
  const source = {
    name: "controllers" as const,
    at(tick: number): Inputs {
      return {
        tick,
        head,
        hands: {
          left: toInput(side === "left" ? pose : otherRest),
          right: toInput(side === "right" ? pose : otherRest),
        },
        presses: [],
      };
    },
  };
  const engine = createEngine({ seed: 12, config, systems: [handsSystem(tablePort)], source });
  // Step enough ticks for catch-up clamping to settle at target pose
  engine.step(20);
  return engine.world.hands[side].wrist;
};

describe("hand-to-felt & raised rail clearance across gameplay reach zones", () => {
  const eyes: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
  const feltY = TABLE.feltY;

  it("keeps restPose clear of the raised leather rail on both hands without keepOut intervention", () => {
    for (const side of ["left", "right"] as const) {
      const rest = restPose(side, config);
      // Confirm restPose sits over the rail band (0.517 < r <= 0.600) and still clears railTop cleanly
      const r = Math.hypot(rest.p[0], rest.p[2]);
      expect(r).toBeGreaterThan(TABLE.feltRadius);
      expect(r).toBeLessThanOrEqual(TABLE.radius);
      assertHandClearsTable(`${side} raw restPose`, side, { p: rest.p, q: rest.q }, rest.pinch, rest.curl);
      const settled = settleThroughHandsSystem(side, rest);
      assertHandClearsTable(`${side} settled restPose`, side, settled, rest.pinch, rest.curl);
    }
  });

  it("enforces zero felt/rail clipping across all five gameplay reach zones for both left and right hands", () => {
    const housePlace = placeOf("house_card").at;
    const discardPlace = placeOf("discards").at;
    const moneyParts = placeOf("money.You").parts;

    const cardShapeAt = (x: number, z: number) => ({
      id: "card",
      kind: "card",
      p: [x, feltY + 0.0005, z] as Vec3,
      q: [0, 0, 0, 1] as Quat,
      radius: 0.044,
      halfHeight: 0.0005,
      flat: true,
      where: "table",
    });
    const fanShape = {
      id: "fan",
      kind: "fan",
      p: [ROWS.You.at[0], feltY + 0.002, ROWS.You.at[1]] as Vec3,
      q: [0, 0, 0, 1] as Quat,
      radius: 0.06,
      halfHeight: 0.002,
      flat: true,
      where: "table",
    };
    const chipShapeAt = (x: number, z: number) => ({
      id: "chip",
      kind: "chip",
      p: [x, feltY + 0.0017, z] as Vec3,
      q: [0, 0, 0, 1] as Quat,
      radius: 0.02,
      halfHeight: 0.0017,
      flat: true,
      where: "table",
    });
    const houseShape = {
      id: "house_card",
      kind: "card",
      p: [housePlace[0], feltY + 0.0005, housePlace[1]] as Vec3,
      q: [0, 0, 0, 1] as Quat,
      radius: 0.0625,
      halfHeight: 0.0005,
      flat: true,
      where: "table",
    };

    for (const side of ["left", "right"] as const) {
      const fanGrip = gripFor(side, fanShape);
      const targets: Array<{ label: string; pose: HandPose }> = [];

      // 1. Seat rest zone (rail edge sweep, palm-down & palm-up)
      for (const x of [-0.24, -0.14, 0.0, 0.14, 0.24]) {
        for (const z of [0.52, 0.56]) {
          for (const palm of ["down", "up"] as const) {
            targets.push({
              label: `${side} seat-rest(${x},${z},${palm})`,
              pose: { p: [x, feltY + 0.025, z], q: reachTurn(side, config, [x, feltY, 0], palm, 0.1), pinch: 0, curl: CURLS.rest },
            });
          }
        }
      }

      // 2. Card pickup zone (fan + all 5 dealt row slots)
      targets.push({ label: `${side} card-pickup(fan)`, pose: graspPose(side, config, fanShape) });
      for (let slot = 0; slot < 5; slot++) {
        const [cx, cz] = rowPlace("You", slot);
        targets.push({ label: `${side} card-pickup(slot-${slot})`, pose: graspPose(side, config, cardShapeAt(cx, cz)) });
      }

      // 3. Chip bet zone (player money stacks/roll pickup + pot / past-the-line bet drop)
      for (let i = 0; i < moneyParts.length; i++) {
        const [mx, mz] = moneyParts[i].at;
        targets.push({ label: `${side} chip-pickup(${i})`, pose: graspPose(side, config, chipShapeAt(mx, mz)) });
      }
      for (const [bx, bz] of [
        [-0.08, LINE.radius - 0.05],
        [0, 0],
        [0.08, LINE.radius - 0.05],
      ] as const) {
        targets.push({
          label: `${side} chip-bet-drop(${bx},${bz})`,
          pose: carryPose(side, config, chipShapeAt(bx, bz), [bx, feltY + 0.0037, bz], "down"),
        });
      }

      // 4. House-card hold zone (house_card pickup/carry + lookPose + showPose)
      targets.push({ label: `${side} house-card-grasp`, pose: graspPose(side, config, houseShape) });
      targets.push({ label: `${side} house-card-carry`, pose: carryPose(side, config, houseShape, [housePlace[0], feltY + 0.0025, housePlace[1]], "down") });
      targets.push({ label: `${side} house-card-look`, pose: lookPose(side, config, fanGrip, eyes) });
      targets.push({ label: `${side} house-card-show`, pose: showPose(side, config, fanGrip) });

      // 5. Discard zone (discard pile + past-the-line discard drop, palm-down and palm-up)
      for (const [dx, dz] of [
        [discardPlace[0], discardPlace[1]],
        [0.0, 0.08],
        [-0.07, 0.03],
      ] as const) {
        targets.push({
          label: `${side} discard-down(${dx},${dz})`,
          pose: carryPose(side, config, cardShapeAt(dx, dz), [dx, feltY + 0.0025, dz], "down"),
        });
        targets.push({
          label: `${side} discard-up(${dx},${dz})`,
          pose: carryPose(side, config, cardShapeAt(dx, dz), [dx, feltY + 0.0325, dz], "up"),
        });
      }

      for (const { label, pose } of targets) {
        const clayWrist = settleThroughHandsSystem(side, pose);
        assertHandClearsTable(label, side, clayWrist, pose.pinch, pose.curl);
      }
    }
  });
});

describe("extreme XR controller & tracked-hand orientation NaN immunity", () => {
  it("produces zero NaNs and valid unit quaternions across extreme XR orientations in controllerHand, skeleton, handsSystem, and poseClayHand", () => {
    const restLeft = restPose("left", config);
    const lastInput: HandInput = {
      tracked: true,
      wrist: { p: restLeft.p, q: restLeft.q },
      pinch: 0,
      curl: CURLS.rest,
      joints: null,
    };

    const extremeQuats: Array<[string, Quat]> = [
      ["identity", [0, 0, 0, 1]],
      ["neg-identity", [0, 0, 0, -1]],
      ["flip-180-x", [1, 0, 0, 0]],
      ["flip-180-y", [0, 1, 0, 0]],
      ["flip-180-z", [0, 0, 1, 0]],
      ["gimbal-pos-90-z", qAxis([0, 0, 1], Math.PI / 2)],
      ["gimbal-neg-90-z", qAxis([0, 0, 1], -Math.PI / 2)],
      ["gimbal-pos-90-x", qAxis([1, 0, 0], Math.PI / 2)],
      ["gimbal-neg-90-x", qAxis([1, 0, 0], -Math.PI / 2)],
      ["gimbal-pos-90-y", qAxis([0, 1, 0], Math.PI / 2)],
      ["gimbal-neg-90-y", qAxis([0, 1, 0], -Math.PI / 2)],
      ["compound-180-90-180", qMul(qAxis([1, 0, 0], Math.PI), qAxis([0, 0, 1], Math.PI / 2))],
      ["unnormalized-huge", [1e6, -2e6, 3e6, 4e6]],
      ["unnormalized-tiny", [1e-10, 0, 0, 1e-10]],
      ["zero-quat", [0, 0, 0, 0]],
      ["nan-quat", [Number.NaN, 0, 0, 1]],
      ["inf-quat", [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, 0, 1]],
    ];

    const leftRough = loadGlbRig("public/models/hands/left-hand.rough.glb");
    try {
      for (const [name, q] of extremeQuats) {
        for (const [trigger, squeeze] of [
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 1],
          [Number.NaN, Number.POSITIVE_INFINITY],
        ] as const) {
          const ch = controllerHand("left", { grip: { p: [-0.14, TABLE.feltY + 0.06, 0.54], q }, trigger, squeeze }, lastInput);
          expect(ch.tracked, `${name} tracked`).toBe(true);
          for (const n of [...ch.wrist.p, ...ch.wrist.q, ch.pinch, ...ch.curl]) {
            expect(Number.isFinite(n), `${name} controllerHand finite`).toBe(true);
          }
          const qLen = Math.hypot(ch.wrist.q[0], ch.wrist.q[1], ch.wrist.q[2], ch.wrist.q[3]);
          expect(Math.abs(qLen - 1), `${name} wrist.q unit length`).toBeLessThan(1e-5);

          // 25-joint skeleton & handPoints
          const joints = jointsOf("left", ch.wrist, ch.pinch, ch.curl);
          expect(joints.length).toBe(25 * 7);
          for (const n of joints) expect(Number.isFinite(n), `${name} jointsOf finite`).toBe(true);
          for (let j = 0; j < 25; j++) {
            const jl = Math.hypot(joints[j * 7 + 3], joints[j * 7 + 4], joints[j * 7 + 5], joints[j * 7 + 6]);
            expect(Math.abs(jl - 1), `${name} joint[${j}] unit quat`).toBeLessThan(1e-5);
          }

          const pts = handPoints("left", ch.wrist, ch.pinch, ch.curl);
          for (const v of [...pts.tips, ...pts.knuckles, pts.wrist, pts.pinchPoint, pts.palmPoint]) {
            for (const n of v) expect(Number.isFinite(n), `${name} handPoints finite`).toBe(true);
          }

          // Clay rig poser
          const tipErrs = poseClayHand(leftRough.rig, "left", ch.wrist, ch.pinch, ch.curl);
          for (const [tipName, err] of Object.entries(tipErrs)) {
            expect(Number.isFinite(err), `${name} clay ${tipName} finite`).toBe(true);
            expect(err, `${name} clay ${tipName} err`).toBeLessThanOrEqual(0.05);
          }
        }
      }

      // Non-finite grip position & non-finite tracked joints safely fall back to untracked without NaNs
      const badPos = controllerHand("left", { grip: { p: [Number.NaN, 0.8, 0.5], q: [0, 0, 0, 1] }, trigger: 0, squeeze: 0 }, lastInput);
      expect(badPos.tracked).toBe(false);
      for (const n of [...badPos.wrist.p, ...badPos.wrist.q]) expect(Number.isFinite(n)).toBe(true);

      const badJoints = new Array<number>(25 * 7).fill(0);
      badJoints[10] = Number.NaN;
      const trackedBad = trackedHand("left", badJoints, lastInput);
      expect(trackedBad.tracked).toBe(false);
      for (const n of [...trackedBad.wrist.p, ...trackedBad.wrist.q]) expect(Number.isFinite(n)).toBe(true);
    } finally {
      disposeClayHandRig(leftRough.rig);
    }
  });
});

describe("film vs rough rig bone-transform & draw-call parity", () => {
  it("keeps the film tier's draw-call, mesh, material and bone counts, the same bones on the rough tier, and the rough tier's ruled share of draws", () => {
    const buildFilm = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "public/models/hands/build.film.json"), "utf8")) as {
      hands: Array<{ side: string; meshCount: number; boneCount: number; totalTris: number; skinningWarnings: number }>;
    };
    const buildRough = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "public/models/hands/build.rough.json"), "utf8")) as {
      hands: Array<{ side: string; meshCount: number; boneCount: number; totalTris: number; skinningWarnings: number }>;
    };

    const expectedBudget: Record<HandSide, { drawCalls: number; materials: number; bones: number }> = {
      left: { drawCalls: 7, materials: 7, bones: 25 },
      right: { drawCalls: 4, materials: 4, bones: 25 },
    };
    // The rough tier (ruled B373, B390: both hands with their cuffs in 6 draws, the main pass and the lamp's shadow
    // pass counted). A rough file holds the hand as one mesh with one material, a coarser hand for the shadow pass
    // with the same material, and on the left the watch's face with its own: one mesh of the file for each draw.
    const expectedRough: Record<HandSide, { drawCalls: number; materials: number; bones: number }> = {
      left: { drawCalls: 3, materials: 2, bones: 25 },
      right: { drawCalls: 2, materials: 1, bones: 25 },
    };

    let filmTotalDrawCalls = 0;
    let roughTotalDrawCalls = 0;

    for (const side of ["left", "right"] as const) {
      const film = loadGlbRig(`public/models/hands/${side}-hand.film.glb`);
      const rough = loadGlbRig(`public/models/hands/${side}-hand.rough.glb`);
      try {
        const exp = expectedBudget[side];
        expect(film.boneCount, `${side} film bones`).toBe(exp.bones);
        expect(rough.boneCount, `${side} rough bones`).toBe(exp.bones);
        expect(film.meshCount, `${side} film meshes`).toBe(exp.drawCalls);
        expect(rough.meshCount, `${side} rough meshes`).toBe(expectedRough[side].drawCalls);
        expect(film.drawCalls, `${side} film draw calls`).toBe(exp.drawCalls);
        expect(rough.drawCalls, `${side} rough draw calls`).toBe(expectedRough[side].drawCalls);
        expect(film.materialCount, `${side} film materials`).toBe(exp.materials);
        expect(rough.materialCount, `${side} rough materials`).toBe(expectedRough[side].materials);
        expect(rough.boneCount, `${side} rough bones`).toBe(expectedRough[side].bones);
        expect((rough.json.meshes ?? []).map((m) => m.name).sort(), `${side} rough meshes of the file`).toEqual(
          [`${side}_hand_mesh`, `${side}_hand_shadow_mesh`, ...(side === "left" ? ["left_watch_dial_mesh"] : [])].sort(),
        );

        // The rough tier has fewer triangles (its main pass's hand and its shadow pass's hand together) and the same bones
        expect(rough.totalTris, `${side} rough tris < film tris`).toBeLessThan(film.totalTris);

        // Build manifests agree with parsed GLBs and carry 0 skinning warnings
        const fMeta = buildFilm.hands.find((h) => h.side === side)!;
        const rMeta = buildRough.hands.find((h) => h.side === side)!;
        expect(fMeta.skinningWarnings).toBe(0);
        expect(rMeta.skinningWarnings).toBe(0);
        expect(fMeta.meshCount).toBe(film.meshCount);
        expect(rMeta.meshCount).toBe(rough.meshCount);
        expect(fMeta.boneCount).toBe(film.boneCount);
        expect(rMeta.boneCount).toBe(rough.boneCount);

        filmTotalDrawCalls += film.drawCalls;
        roughTotalDrawCalls += rough.drawCalls;
      } finally {
        disposeClayHandRig(film.rig);
        disposeClayHandRig(rough.rig);
      }
    }

    // Left + right: the film tier 7 + 4 = 11 meshes; the rough tier 3 + 2 = 5 draws in its two passes, of the 6 ruled
    expect(filmTotalDrawCalls).toBe(11);
    expect(roughTotalDrawCalls).toBe(5);
    expect(roughTotalDrawCalls).toBeLessThanOrEqual(6);
  });

  it("produces identical bone positions, bone orientations, and 0.00 mm tip error between film and rough rigs across all 7 canonical poses", () => {
    const wrist: Pose = { p: [0.05, TABLE.feltY + 0.14, 0.42], q: qAxis([0, 1, 0], 0.25) };
    const vf = new THREE.Vector3();
    const vr = new THREE.Vector3();
    const qf = new THREE.Quaternion();
    const qr = new THREE.Quaternion();

    for (const side of ["left", "right"] as const) {
      const film = loadGlbRig(`public/models/hands/${side}-hand.film.glb`);
      const rough = loadGlbRig(`public/models/hands/${side}-hand.rough.glb`);
      try {
        const filmBoneNames = Object.keys(film.rig.bones).sort();
        const roughBoneNames = Object.keys(rough.rig.bones).sort();
        expect(filmBoneNames, `${side} bone name set parity`).toEqual(roughBoneNames);
        expect(filmBoneNames, `${side} matches canonical 25 WebXR joint names`).toEqual([...JOINT_NAMES].sort());

        const poses = canonicalPoses(side);
        for (const poseName of CANONICAL_POSE_NAMES) {
          const spec = poses[poseName];
          const filmTipErr = poseClayHand(film.rig, side, wrist, spec.pinch, spec.curl);
          const roughTipErr = poseClayHand(rough.rig, side, wrist, spec.pinch, spec.curl);

          // Exact 0.00 mm tip accuracy vs skeleton.ts in both tiers
          for (const [tipName, err] of Object.entries(filmTipErr)) {
            expect(err, `${side} film ${poseName} ${tipName}`).toBeLessThanOrEqual(0.01);
          }
          for (const [tipName, err] of Object.entries(roughTipErr)) {
            expect(err, `${side} rough ${poseName} ${tipName}`).toBeLessThanOrEqual(0.01);
          }
          expect(roughTipErr, `${side} ${poseName} tip error parity`).toEqual(filmTipErr);

          // Every bone world position and orientation matches identically between film and rough
          for (const boneName of filmBoneNames) {
            film.rig.bones[boneName].getWorldPosition(vf);
            rough.rig.bones[boneName].getWorldPosition(vr);
            const posDiffMm = vf.distanceTo(vr) * 1000;
            expect(posDiffMm, `${side} ${poseName} ${boneName} pos diff`).toBeLessThan(1e-3);

            film.rig.bones[boneName].getWorldQuaternion(qf);
            rough.rig.bones[boneName].getWorldQuaternion(qr);
            const quatDiff = 1 - Math.min(1, Math.abs(qf.dot(qr)));
            expect(quatDiff, `${side} ${poseName} ${boneName} quat diff`).toBeLessThan(1e-6);
          }
        }
      } finally {
        disposeClayHandRig(film.rig);
        disposeClayHandRig(rough.rig);
      }
    }
  });
});
