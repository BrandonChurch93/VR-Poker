// WHAT THIS FILE HOLDS OF THE BALLS AND STICKS (the lead's ruling B473, item 3, Dec 4, 2026): where it builds the
// skeleton's drawing of src/hands/draw.ts (buildHands, or handsSystem.build with no browser), it holds the joints'
// reckoning and that builder's own safety, NOT what a player is drawn. In a browser the hands' system builds the two
// clay hands only and never calls that builder (tests/hands.built.test.ts).
// Player Hands Pass 11 regression suite:
// 1. Pose-to-pose transition continuity & mid-interpolation clearance across gameplay transitions.
// 2. Left-wrist watch/cuff clearance across wrist flexion/extension and sculpted GLB geometry.
// 3. No emissive material across left & right hand GLBs (film: 0 of 11; rough: 0 of 3).
// 4. Clean GPU resource disposal & lifecycle on unmount and rebuild for stand-in & clay-hand rigs.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import type { FiveFingers, FrameInfo, HandSide, Stage } from "../src/core/world";
import { HAND_PART, captureClayHandRest, disposeClayHandRig, poseClayHand } from "../src/hands/clay-pose";
import { buildHands, DRAWN } from "../src/hands/draw";
import { gripFor } from "../src/hands/grips";
import { dist, lerp, qAxis } from "../src/hands/math";
import { CURLS, watchPose } from "../src/hands/poses";
import {
  HAND,
  PINCH,
  fingerAdductAngle,
  fingerChain,
  fingerJointAngles,
  handPoints,
  jointsOf,
  shownCurls,
  thumbChain,
  thumbJointAngles,
} from "../src/hands/skeleton";
import { handsSystem } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";

interface PoseSpec {
  pinch: number;
  curl: FiveFingers;
}

const makePoses = (side: HandSide): Record<string, PoseSpec> => {
  const fanGrip = gripFor(side, { id: "f1", kind: "fan", where: "table", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.06, halfHeight: 0.002, flat: true });
  const cardGrip = gripFor(side, { id: "c1", kind: "card", where: "table", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.044, halfHeight: 0.0005, flat: true });
  const chipGrip = gripFor(side, { id: "ch1", kind: "chip", where: "table", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.02, halfHeight: 0.0017, flat: true });
  return {
    open: { pinch: 0, curl: CURLS.open },
    pinch: { pinch: 1, curl: CURLS.pinchRest },
    fist: { pinch: 0, curl: CURLS.fist },
    rest: { pinch: 0, curl: CURLS.rest },
    "grip-fan": { pinch: fanGrip.pinch, curl: fanGrip.curl },
    "grip-card": { pinch: cardGrip.pinch, curl: cardGrip.curl },
    "grip-chip": { pinch: chipGrip.pinch, curl: chipGrip.curl },
  };
};

const TRANSITIONS: readonly (readonly [string, string])[] = [
  ["open", "pinch"],
  ["open", "fist"],
  ["rest", "grip-fan"],
  ["rest", "grip-card"],
  ["rest", "grip-chip"],
  ["pinch", "fist"],
  ["grip-fan", "rest"],
];

const allJointAnglesRad = (sc: FiveFingers): number[] => {
  const ta = thumbJointAngles(sc[0]);
  const out = [ta.cmcX, ta.cmcY, ta.mcpX, ta.mcpY, ta.ipX, ta.ipY];
  for (let f = 1; f <= 4; f++) {
    out.push(...fingerJointAngles(f, sc[f]), fingerAdductAngle(f, sc[f]));
  }
  return out;
};

interface GlbParsed {
  json: {
    materials?: Array<{ name?: string; emissiveFactor?: number[]; emissiveTexture?: unknown }>;
    meshes?: Array<{ name?: string; primitives: Array<{ attributes: Record<string, number> }> }>;
    accessors: Array<{ bufferView: number; byteOffset?: number; count: number }>;
    bufferViews: Array<{ byteOffset?: number }>;
  };
  buf: Buffer;
  binStart: number;
}

const readGlb = (relPath: string): GlbParsed => {
  const full = path.resolve(process.cwd(), relPath);
  const buf = fs.readFileSync(full);
  const jsonLen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8"));
  return { json, buf, binStart: 20 + jsonLen + 8 };
};

/**
 * The denim cuff's vertices of a left hand's file. The film tier's cuff is a mesh of its own; the rough tier's is a
 * part of the hand's one mesh, where each vertex says its part in `_PART` (the cuff is HAND_PART.cuff).
 */
const readCuffPositions = (glb: GlbParsed): Float32Array => {
  if (glb.json.meshes?.some((m) => m.name === "left_denim_cuff_mesh")) return readMeshPositions(glb, "left_denim_cuff_mesh");
  const mesh = glb.json.meshes?.find((m) => m.name === "left_hand_mesh");
  if (!mesh) throw new Error("Missing mesh left_hand_mesh");
  const all = readMeshPositions(glb, "left_hand_mesh");
  const acc = glb.json.accessors[(mesh.primitives[0].attributes as Record<string, number>)["_PART"]!];
  const bv = glb.json.bufferViews[acc.bufferView];
  const offset = glb.binStart + (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
  const out: number[] = [];
  for (let i = 0; i < acc.count; i++) {
    if (Math.round(glb.buf.readFloatLE(offset + i * 4)) !== HAND_PART.cuff) continue;
    out.push(all[i * 3]!, all[i * 3 + 1]!, all[i * 3 + 2]!);
  }
  return Float32Array.from(out);
};

const readMeshPositions = (glb: GlbParsed, meshName: string): Float32Array => {
  const mesh = glb.json.meshes?.find((m) => m.name === meshName);
  if (!mesh) throw new Error(`Missing mesh ${meshName}`);
  const acc = glb.json.accessors[mesh.primitives[0].attributes.POSITION];
  const bv = glb.json.bufferViews[acc.bufferView];
  const offset = glb.binStart + (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
  const out = new Float32Array(acc.count * 3);
  for (let i = 0; i < acc.count * 3; i++) out[i] = glb.buf.readFloatLE(offset + i * 4);
  return out;
};

const makeMockStage = (): { stage: Stage; root: THREE.Group; flagged: string[] } => {
  const root = new THREE.Group();
  const flagged: string[] = [];
  const stage = {
    root,
    scene: new THREE.Scene(),
    camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30),
    tier: "rough",
    standIn: (id: string, o: THREE.Object3D) => {
      flagged.push(id);
      markStandIn(id, o);
    },
  } as Stage;
  return { stage, root, flagged };
};

const collectGpuResources = (root: THREE.Object3D) => {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.geometry) geometries.add(mesh.geometry);
    const mat = mesh.material;
    const list = Array.isArray(mat) ? mat : mat ? [mat] : [];
    for (const m of list) {
      materials.add(m);
      for (const value of Object.values(m as unknown as Record<string, unknown>)) {
        if (value && typeof value === "object" && (value as { isTexture?: boolean }).isTexture) {
          textures.add(value as THREE.Texture);
        }
      }
    }
  });
  return { geometries, materials, textures };
};

describe("pose-to-pose transition continuity & mid-interpolation clearance", () => {
  it("preserves Pass 10 endpoint invariants (PINCH, CURLS.fist, open hand)", () => {
    expect(PINCH.thumb).toBe(0.48);
    // the thumb's end bone is 25.5 mm (17.0 before B541 (3)'s measure on H5): the pads now meet at index 0.69, 19.499 mm apart
    expect(PINCH.index).toBe(0.69);
    expect(PINCH.gap * 1000).toBeCloseTo(19.499, 2);
    expect(CURLS.fist).toEqual([0.6, 0.9, 0.9, 0.9, 0.9]);
    expect(CURLS.open).toEqual([0.05, 0.08, 0.1, 0.1, 0.1]);
    // thumbTransitionArc is identically 0 at <= 0.48 and >= 0.60
    const atPinch = thumbJointAngles(0.48);
    const atFist = thumbJointAngles(0.6);
    expect(atPinch.cmcX).toBeCloseTo(HAND.thumbOpp.cmcX + ((0.48 - 0.45) / 0.15) ** 2 * (3 - 2 * ((0.48 - 0.45) / 0.15)) * HAND.thumbWrap.cmcX, 12);
    expect(atFist.cmcX).toBeCloseTo(HAND.thumbOpp.cmcX + HAND.thumbWrap.cmcX, 12);
    expect(atFist.cmcY).toBeCloseTo(HAND.thumbOpp.cmcY + HAND.thumbWrap.cmcY, 12);
    expect(atFist.mcpY).toBeCloseTo(HAND.thumbOpp.mcpY + HAND.thumbWrap.mcpY, 12);
  });

  it("sweeps all gameplay transitions densely with zero NaNs, >= 19.0 mm tip clearance, and bounded continuous joint deltas", () => {
    const minTipGapM = 2 * HAND.tipRadius;
    const identityWrist = { p: [0, 0, 0] as [number, number, number], q: [0, 0, 0, 1] as [number, number, number, number] };

    for (const side of ["left", "right"] as const) {
      const poses = makePoses(side);
      for (const [fromName, toName] of TRANSITIONS) {
        for (const [aName, bName] of [
          [fromName, toName],
          [toName, fromName],
        ] as const) {
          const A = poses[aName];
          const B = poses[bName];
          let maxDelta100 = 0;
          let maxDelta1000 = 0;
          let minTipGap = Infinity;
          let nonFiniteCount = 0;

          for (const steps of [100, 1000]) {
            let prev: number[] | null = null;
            for (let i = 0; i <= steps; i++) {
              const t = i / steps;
              const pinch = lerp(A.pinch, B.pinch, t);
              const curl = A.curl.map((v, k) => lerp(v, B.curl[k], t)) as FiveFingers;
              const sc = shownCurls(pinch, curl);
              const th = thumbChain(side, sc[0]);
              const ix = fingerChain(side, 1, sc[1]);
              const tipGap = dist(th[3], ix[3]);
              if (tipGap < minTipGap) minTipGap = tipGap;

              const angles = allJointAnglesRad(sc);
              for (const a of angles) if (!Number.isFinite(a)) nonFiniteCount++;

              if (steps === 100) {
                const pts = handPoints(side, identityWrist, pinch, curl);
                for (const v of [...pts.tips, ...pts.knuckles, pts.wrist, pts.pinchPoint, pts.palmPoint]) {
                  for (const n of v) if (!Number.isFinite(n)) nonFiniteCount++;
                }
                const joints = jointsOf(side, identityWrist, pinch, curl);
                if (joints.length !== 25 * 7) nonFiniteCount++;
                for (const n of joints) if (!Number.isFinite(n)) nonFiniteCount++;
              }

              if (prev) {
                for (let k = 0; k < angles.length; k++) {
                  const dDeg = (Math.abs(angles[k] - prev[k]) * 180) / Math.PI;
                  if (steps === 100) maxDelta100 = Math.max(maxDelta100, dDeg);
                  else maxDelta1000 = Math.max(maxDelta1000, dDeg);
                }
              }
              prev = angles;
            }
          }

          expect(nonFiniteCount, `${side} ${aName}->${bName} non-finite transforms`).toBe(0);
          expect(minTipGap, `${side} ${aName}->${bName} min tip gap`).toBeGreaterThanOrEqual(minTipGapM - 1e-6);
          // Bounded per-step joint angle deltas & strict continuity (shrinks cleanly with finer steps, no step snap)
          expect(maxDelta100, `${side} ${aName}->${bName} maxDelta@100`).toBeLessThan(4.5);
          expect(maxDelta1000, `${side} ${aName}->${bName} maxDelta@1000`).toBeLessThan(1.0);
          expect(maxDelta1000, `${side} ${aName}->${bName} continuity shrink`).toBeLessThan(maxDelta100 * 0.5);
        }
      }
    }
  });
});

describe("left-wrist watch & cuff clearance across wrist flexion/extension", () => {
  it("keeps sculpted denim cuff clear of the watch dial face in both film and rough left-hand GLBs", () => {
    for (const rel of ["public/models/hands/left-hand.film.glb", "public/models/hands/left-hand.rough.glb"]) {
      const glb = readGlb(rel);
      const dial = readMeshPositions(glb, "left_watch_dial_mesh");
      const cuff = readCuffPositions(glb);
      expect(cuff.length / 3, `${rel} cuff vertices`).toBeGreaterThan(500);

      let dMinY = Infinity;
      let dMaxY = -Infinity;
      let dCenterZ = 0;
      let dMaxR = 0;
      const dCount = dial.length / 3;
      for (let i = 0; i < dCount; i++) {
        dMinY = Math.min(dMinY, dial[i * 3 + 1]);
        dMaxY = Math.max(dMaxY, dial[i * 3 + 1]);
        dCenterZ += dial[i * 3 + 2];
      }
      dCenterZ /= dCount;
      for (let i = 0; i < dCount; i++) {
        dMaxR = Math.max(dMaxR, Math.hypot(dial[i * 3], dial[i * 3 + 2] - dCenterZ));
      }

      let intersectingDial = 0;
      let centerObstructed = 0;
      let minAboveGapMm = Infinity;
      for (let i = 0; i < cuff.length / 3; i++) {
        const x = cuff[i * 3];
        const y = cuff[i * 3 + 1];
        const z = cuff[i * 3 + 2];
        const r = Math.hypot(x, z - dCenterZ);
        if (r < dMaxR && y > 0.01) {
          if (y > dMaxY) minAboveGapMm = Math.min(minAboveGapMm, (y - dMaxY) * 1000);
          else if (y >= dMinY - 0.001) intersectingDial++;
        }
        if (r < 0.006 && y > 0.01) centerObstructed++;
      }

      expect(intersectingDial, `${rel} cuff vertices intersecting watch dial`).toBe(0);
      expect(centerObstructed, `${rel} cuff vertices obstructing central watch dial`).toBe(0);
      expect(minAboveGapMm, `${rel} proximal cuff lip clearance above dial`).toBeGreaterThan(1.5);
    }
  });

  it("maintains left-wrist watch clearance across -60..+60 deg flexion/extension and gameplay poses", () => {
    const poses = makePoses("left");
    const watch = watchPose(config, [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3]);
    const testPoses: Array<{ name: string; pinch: number; curl: FiveFingers }> = [
      { name: "watch", pinch: watch.pinch, curl: watch.curl },
      { name: "rest", ...poses.rest },
      { name: "open", ...poses.open },
      { name: "pinch", ...poses.pinch },
      { name: "fist", ...poses.fist },
      { name: "grip-fan", ...poses["grip-fan"] },
    ];

    // Stand-in watch dorsal clearance above palm box
    const palmTopY = DRAWN.palmAtM[1] + DRAWN.palmM[1] * 0.5;
    const watchBottomY = DRAWN.watchAtM[1] - DRAWN.watchM[1] * 0.5;
    expect(watchBottomY - palmTopY).toBeGreaterThan(0.015);

    // Across wrist flexion/extension (-60..+60 deg around wrist X-axis), no fingertip enters the dorsal watch volume
    // and all transformed joints stay finite.
    for (let deg = -60; deg <= 60; deg += 5) {
      const q = qAxis([1, 0, 0], (deg * Math.PI) / 180);
      for (const pose of testPoses) {
        const sc = shownCurls(pose.pinch, pose.curl);
        const tipsLocal = [thumbChain("left", sc[0])[3], ...[1, 2, 3, 4].map((f) => fingerChain("left", f, sc[f])[3])];
        for (const tip of tipsLocal) {
          // Watch sits on dorsal wrist: y > +0.014, z > -0.012
          const inWatchZone = tip[1] > 0.014 && tip[2] > -0.012;
          expect(inWatchZone, `left ${pose.name} @ ${deg}deg tip clipped watch zone`).toBe(false);
        }
        const joints = jointsOf("left", { p: [0, 0.85, 0.45], q }, pose.pinch, pose.curl);
        for (const n of joints) expect(Number.isFinite(n)).toBe(true);
      }
    }
  });
});

describe("no emissive material across hand GLBs (0 of the film tier's 11, 0 of the rough tier's 3)", () => {
  it("confirms no emissive material across left + right hand GLBs for both film and rough tiers", () => {
    for (const tier of ["film", "rough"] as const) {
      const left = readGlb(`public/models/hands/left-hand.${tier}.glb`);
      const right = readGlb(`public/models/hands/right-hand.${tier}.glb`);
      const mats = [...(left.json.materials ?? []), ...(right.json.materials ?? [])];
      // film: 7 on the left and 4 on the right; rough: each hand's one material, and the watch's face on the left
      expect(mats.length, `${tier} total hand materials`).toBe(tier === "film" ? 11 : 3);
      const emissive = mats.filter((m) => {
        const ef = m.emissiveFactor ?? [0, 0, 0];
        return ef[0] > 0 || ef[1] > 0 || ef[2] > 0 || Boolean(m.emissiveTexture);
      });
      expect(emissive, `${tier} emissive materials`).toEqual([]);
    }
  });
});

describe("hands GPU resource disposal & lifecycle", () => {
  it("disposes every unique geometry and material on stand-in drawer teardown with zero leaks and idempotency", () => {
    const { stage, root } = makeMockStage();
    const drawer = buildHands(stage);
    expect(root.children.length).toBe(2);

    const { geometries, materials } = collectGpuResources(root);
    // Left (ball, stick, palm, watch) + Right (ball, stick, palm) = 7 unique geometries; 3 unique materials (left, right, watch)
    expect(geometries.size).toBe(7);
    expect(materials.size).toBe(3);

    const geoSpies = [...geometries].map((g) => vi.spyOn(g, "dispose"));
    const matSpies = [...materials].map((m) => vi.spyOn(m, "dispose"));

    drawer.dispose();
    expect(root.children.length).toBe(0);
    for (const s of geoSpies) expect(s).toHaveBeenCalledTimes(1);
    for (const s of matSpies) expect(s).toHaveBeenCalledTimes(1);

    // Idempotent second call: no double-dispose
    drawer.dispose();
    for (const s of geoSpies) expect(s).toHaveBeenCalledTimes(1);
    for (const s of matSpies) expect(s).toHaveBeenCalledTimes(1);
  });

  it("cleanly disposes prior resources on handsSystem rebuild and unmount", async () => {
    const { stage, root } = makeMockStage();
    const system = handsSystem(tablePort);

    await system.build!(stage, {} as never);
    expect(root.children.length).toBe(2);
    const first = collectGpuResources(root);
    const firstGeoSpies = [...first.geometries].map((g) => vi.spyOn(g, "dispose"));
    const firstMatSpies = [...first.materials].map((m) => vi.spyOn(m, "dispose"));

    // Rebuild: must dispose first build's resources and leave only 2 hand groups on stage.root
    await system.build!(stage, {} as never);
    expect(root.children.length).toBe(2);
    for (const s of firstGeoSpies) expect(s).toHaveBeenCalledTimes(1);
    for (const s of firstMatSpies) expect(s).toHaveBeenCalledTimes(1);

    const second = collectGpuResources(root);
    const secondGeoSpies = [...second.geometries].map((g) => vi.spyOn(g, "dispose"));
    const secondMatSpies = [...second.materials].map((m) => vi.spyOn(m, "dispose"));

    // Unmount
    system.dispose();
    expect(root.children.length).toBe(0);
    for (const s of secondGeoSpies) expect(s).toHaveBeenCalledTimes(1);
    for (const s of secondMatSpies) expect(s).toHaveBeenCalledTimes(1);

    // Repeat dispose & draw after dispose are safe no-ops
    system.dispose();
    system.draw!({} as never, { diagnostic: "none" } as unknown as FrameInfo);
    for (const s of secondGeoSpies) expect(s).toHaveBeenCalledTimes(1);
    for (const s of secondMatSpies) expect(s).toHaveBeenCalledTimes(1);
  });

  it("disposes clay-hand rig geometries, materials, and textures exactly once via disposeClayHandRig", () => {
    const parent = new THREE.Group();
    const root = new THREE.Group();
    parent.add(root);

    const wristBone = new THREE.Bone();
    wristBone.name = "wrist";
    root.add(wristBone);

    const sharedGeo = new THREE.BoxGeometry(0.05, 0.02, 0.08);
    const extraGeo = new THREE.SphereGeometry(0.01, 6, 6);
    const mapTex = new THREE.DataTexture(new Uint8Array([255, 200, 180, 255]), 1, 1);
    const normalTex = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1);
    const roughTex = new THREE.DataTexture(new Uint8Array([180, 180, 180, 255]), 1, 1);

    const matA = new THREE.MeshStandardMaterial({ map: mapTex, normalMap: normalTex, roughnessMap: roughTex });
    const matB = new THREE.MeshStandardMaterial({ map: mapTex }); // shares mapTex with matA

    const mesh1 = new THREE.Mesh(sharedGeo, matA);
    const mesh2 = new THREE.Mesh(sharedGeo, [matA, matB]); // shares sharedGeo & matA
    const mesh3 = new THREE.Mesh(extraGeo, matB);
    root.add(mesh1, mesh2, mesh3);

    const rig = captureClayHandRest(root);
    // Sanity-check poseClayHand before disposal (zero NaNs)
    const tipErrors = poseClayHand(rig, "left", { p: [0, 0.85, 0.45], q: [0, 0, 0, 1] }, 0, CURLS.open);
    expect(Object.values(tipErrors).every(Number.isFinite)).toBe(true);

    const spies = [
      vi.spyOn(sharedGeo, "dispose"),
      vi.spyOn(extraGeo, "dispose"),
      vi.spyOn(matA, "dispose"),
      vi.spyOn(matB, "dispose"),
      vi.spyOn(mapTex, "dispose"),
      vi.spyOn(normalTex, "dispose"),
      vi.spyOn(roughTex, "dispose"),
    ];

    disposeClayHandRig(rig);
    expect(parent.children.length).toBe(0);
    expect(Object.keys(rig.bones).length).toBe(0);
    expect(Object.keys(rig.restQ).length).toBe(0);
    for (const s of spies) expect(s).toHaveBeenCalledTimes(1);

    // Idempotent repeat call
    disposeClayHandRig(rig);
    for (const s of spies) expect(s).toHaveBeenCalledTimes(1);
  });
});
