// SAL'S SIP (ruling B893 & B891): pure, stateless 2-bone left-arm IK + wrist tilt so `glass.Sal`'s
// rim's lowest point reaches Sal's lips at the exact tilt angle asked by `glass.Sal.data.fill` via
// `levelLiquidOf` (src/scenes/table/level.ts), preserving 0.00 mm hand-through-glass clearance (B621)
// because `carryGlass` attaches the glass rigidly to `holds.L` relative to `row.grab`.
import * as THREE from "three";
import type { Thing } from "../../../core/world";
import type { Body } from "../../../faces/body";
import type { Head } from "../../../faces/head";
import type { FaceWorld } from "../../../faces/types";
import { salSipGlassRow } from "../../table/glass";
import { kindOf } from "../../table/kinds";
import { TABLE } from "../../table/layout";
import { START_FILL } from "../../table/setup";
import type { Clip } from "./man";
import { SALS_PLACE } from "./moneyway";

export type SipWorld = Readonly<FaceWorld> & { things?: { list?: readonly Thing[] } };

/** Per-variant sip-at-lips blending windows (steps, inclusive endpoints, 15 Hz puppet steps). */
interface SipWindow {
  /** First step where IK weight starts ramping up from 0 (> row.grab). */
  liftStart: number;
  /** First step at full lips contact & fill-angle tilt (weight = 1). */
  holdStart: number;
  /** Last step at full lips contact & fill-angle tilt (weight = 1). */
  holdEnd: number;
  /** First step where IK weight returns to 0 (< row.back). */
  lowerEnd: number;
}

export const SIP_LIPS_WINDOWS: Readonly<Record<string, SipWindow>> = {
  "sal.action.sip.1": { liftStart: 12, holdStart: 26, holdEnd: 30, lowerEnd: 45 },
  "sal.action.sip.2": { liftStart: 14, holdStart: 38, holdEnd: 38, lowerEnd: 60 },
  "sal.action.sip.3": { liftStart: 13, holdStart: 28, holdEnd: 28, lowerEnd: 44 },
};

const GLASS_KIND = kindOf("glass");
const GLASS_TALL = GLASS_KIND.size[1]; // 0.085 m
const GLASS_OUTER_R = GLASS_KIND.size[0] / 2; // 0.039 m
const GLASS_PLAIN_RAD = GLASS_OUTER_R * 0.78; // 0.03042 m (matches src/scenes/table/draw.ts levelLiquidOf)

/** Exact tilt angle (radians from upright) where `levelLiquidOf` brings the whiskey to the rim's lowest point without spilling. */
export const sipTiltForFill = (fill: number): number => {
  const f = Math.max(0.05, Math.min(0.98, Number.isFinite(fill) ? fill : START_FILL.glass));
  // Solve nominalTopY === rimLowY: tan(theta) = tall * (1 - fill) / plainRad.
  // Subtract 0.002 rad (~0.11 deg) so levelLiquidOf reports crossesRim === false with ~0.1 mm margin.
  return Math.max(0.05, Math.atan2(GLASS_TALL * (1 - f), GLASS_PLAIN_RAD) - 0.002);
};

const softRamp01 = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : t);

/** 0..1 weight of the B893 lips-and-tilt target at `(name, step)`. */
export const sipLipsWeight = (name: string, step: number): number => {
  const w = SIP_LIPS_WINDOWS[name];
  if (!w) return 0;
  if (step <= w.liftStart || step >= w.lowerEnd) return 0;
  if (step >= w.holdStart && step <= w.holdEnd) return 1;
  if (step < w.holdStart) return softRamp01((step - w.liftStart) / (w.holdStart - w.liftStart));
  return 1 - softRamp01((step - w.holdEnd) / (w.lowerEnd - w.holdEnd));
};

// Scratch math objects (zero-alloc hot path).
const _pSh = new THREE.Vector3();
const _pEl = new THREE.Vector3();
const _pWr = new THREE.Vector3();
const _pHold = new THREE.Vector3();
const _qHold = new THREE.Quaternion();
const _pHand = new THREE.Vector3();
const _qHand = new THREE.Quaternion();
const _qBone = new THREE.Quaternion();
const _qParent = new THREE.Quaternion();
const _qDelta = new THREE.Quaternion();
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vPole = new THREE.Vector3();
const _vWantEl = new THREE.Vector3();
const _vLips = new THREE.Vector3();
const _vCigar = new THREE.Vector3();
const _vFwd = new THREE.Vector3();
const _vTiltAxis = new THREE.Vector3();
const _vU = new THREE.Vector3();
const _vHoriz = new THREE.Vector3();
const _vTargetGlassP = new THREE.Vector3();
const _qTargetGlassQ = new THREE.Quaternion();
const _qRestQ = new THREE.Quaternion();
const _qRestQInv = new THREE.Quaternion();
const _qDq = new THREE.Quaternion();
const _vRelGrab = new THREE.Vector3();
const _vTargetHoldP = new THREE.Vector3();
const _qTargetHoldQ = new THREE.Quaternion();
const _vBlendHoldP = new THREE.Vector3();
const _qBlendHoldQ = new THREE.Quaternion();
const _vLocalHoldP = new THREE.Vector3();
const _qLocalHoldQ = new THREE.Quaternion();
const _qLocalHoldQInv = new THREE.Quaternion();
const _vTargetHandP = new THREE.Vector3();
const _qTargetHandQ = new THREE.Quaternion();
const _vUp = new THREE.Vector3(0, 1, 0);
const _qHeadBack = new THREE.Quaternion();
const _vHeadX = new THREE.Vector3(1, 0, 0);

interface GrabCache {
  holdP: THREE.Vector3;
  holdQ: THREE.Quaternion;
  liftStartP: THREE.Vector3;
  liftStartQ: THREE.Quaternion;
  localHoldP: THREE.Vector3;
  localHoldQ: THREE.Quaternion;
}

export interface SipRig {
  /** Applies B893 lips-and-fill-tilt left-arm IK when `now` is inside a sip carry window. Returns true if applied. */
  /**
   * `quietShapes` (B2610 (1)): his face's shapes at this tick with no row said, handed over while a row's
   * file is on his face. The rim is then aimed at his lips as those shapes have them: his clench, his frown and
   * the sip's own mouth move the aim, his speech does not (a row moves his lips up to 20 mm from one step to
   * the next, and his hand went with them). Left out: the lips as the head has them now.
   */
  apply(world: SipWorld, now: { name: string; step: number; as: string }, quietShapes?: Readonly<Record<string, number>> | null): boolean;
  /** B1162 (5)(a): shifts Sal's left hand to a clean outer-wall grip on sip clips (0 points > 2 mm inside glass). */
  applySipGrip(name: string, step: number): void;
  /** B1162 (5)(a) & B1288 (4): keeps Sal's empty left hand out of his standing glass (wall or hollow) on every non-carried tick. Returns true if moved. */
  /**
   * `towardGrip`: true (or 1) for a sip's own pose, whose hand is on its way to the glass: it is cleared
   * toward the grip. False (or 0) for every other pose: it is cleared to his lap side or over the rim. A
   * number between is the share of a mix that a cut sip's reaching pose still holds: the push is along the
   * two directions mixed by it and by his hand's place beside the glass, so the guard does not change its
   * side of the glass in one drawn step where an action cuts a sip that was reaching for it (83.1 mm of the
   * wrist, tests/scene.sal.walkhome-cutters).
   */
  clearStandingGlass(world: SipWorld, towardGrip?: boolean | number, justCut?: boolean, wideTurn?: boolean): boolean;
  /** B1038 (1): routes Sal's empty left hand over/around `glass.Sal` on the felt during cut-sip release into another action. */
  /**
   * `eased` (0 to 1, given by a walk home that the state names, B2105): how much of the clearance is asked
   * on this step, so that it comes on over the first steps after the glass is let go and is gone by the
   * ease's end (it was laid whole on the first step and taken whole on the last: 107.7 mm and 89.5 mm of
   * the wrist in one drawn step, tests/scene.sal.walkhome-cutters). With it the hand is lifted and not
   * pushed, and the lift fades with the hand's distance from the glass (all inside 115 mm, none at
   * 265 mm) instead of ending at 115 mm. Without it: as before.
   */
  clearGlassOnRelease(world: SipWorld, weight: number, eased?: number): void;
  /**
   * B1344 (3): keeps Sal's right forearm, cuff, and hand clear of standing `roll.Sal.0` and `stack.Sal.*` on the
   * felt, and of a stack he has won (it keeps the other man's id) standing in his stacks' place (B3169 (3)).
   * Returns true if moved.
   */
  /**
   * `onWay` (the lead's B2905 (A); moneyway.ts): stacks of his and his roll that do not stand on the table on this
   * tick, each at the place it will stand or stood, read as if they stood there. With none given the clear is as
   * it was, to the last bit.
   */
  clearRightStandingProps(world: SipWorld, onWay?: readonly { id: string; kind: string; p: readonly number[]; q: readonly number[] }[], did?: RightClear, watch?: RightWatch): boolean;
  /**
   * Lays a clear on his right arm by its two numbers (the lead's B2905 (A)): the hand is lifted `lift` metres
   * straight up and the elbow swivelled by `pl`, as the clear itself does it, and the hand keeps its turn in the
   * world. `have` in 0 to 1 is how much of a clear there is at all: at 1 the arm is the clear's own, and under 1 the
   * elbow is swivelled back about the line from shoulder to hand toward where it came, the hand staying where the
   * lift put it, so that with `lift` 0 and `have` near 0 the arm is as it came. `have` 0 does nothing.
   */
  poseRightClear(pl: number, lift: number, have: number): void;
}

/** The cushion the clear of his right arm keeps about a thing's own box, in metres (B1344 (3)). */
export const RIGHT_CLEAR_CUSHION_M = 0.0025;

/** What a clear of his right arm did: `pl` the elbow's swivel in 0 to 1 (under 0: nothing was done), `lift` the hand's lift in metres. */
export interface RightClear {
  pl: number;
  lift: number;
  /** How deep his arm stood in a thing's box (the box with the clear's 2.5 mm about it) as the clear found it, in metres; 0 with none. */
  pen: number;
  /** Set to have the clear only measure `pen` and turn nothing. */
  only?: boolean;
}

/**
 * Things a clear of his right arm watches and does not read (the lead's B3926): `things` from `from` on are the
 * ones a later asking would add to `onWay`, in the order it would add them. The clear lowers `first` to the
 * lowest of them that could change its answer were it read: one that would bring a measure where there was none,
 * one holding a point of his arm at a pose the clear measured clear, or his roll. With `first` left as it was,
 * a clear that reads `things` up to any index under `first` walks the same poses and gives the same answer.
 */
export interface RightWatch {
  things: readonly { id: string; kind: string; p: readonly number[]; q: readonly number[] }[];
  from: number;
  first: number;
}

const LEFT_HAND_BONES: ReadonlySet<string> = new Set([
  "hand_L",
  "index_1_L", "index_2_L", "index_3_L",
  "little_1_L", "little_2_L", "little_3_L",
  "middle_1_L", "middle_2_L", "middle_3_L",
  "ring_1_L", "ring_2_L", "ring_3_L",
  "thumb_1_L", "thumb_2_L", "thumb_3_L",
]);
// B1328 (2): forearm_L and the sleeve cuff count with the 16 left-hand bones against the standing glass.
const LEFT_ARM_GLASS_BONES: ReadonlySet<string> = new Set([
  "forearm_L",
  ...LEFT_HAND_BONES,
]);
// B1344 (3): forearm_R and the sleeve cuff count with the 16 right-hand bones against roll.Sal.0 and stack.Sal.
const RIGHT_ARM_PROP_BONES: ReadonlySet<string> = new Set([
  "forearm_R",
  "hand_R",
  "index_1_R", "index_2_R", "index_3_R",
  "little_1_R", "little_2_R", "little_3_R",
  "middle_1_R", "middle_2_R", "middle_3_R",
  "ring_1_R", "ring_2_R", "ring_3_R",
  "thumb_1_R", "thumb_2_R", "thumb_3_R",
]);
const ROLL_KIND = kindOf("roll");
const STACK_KIND = kindOf("stack");
const ROLL_RAD = ROLL_KIND.size[0] / 2;
const ROLL_HALF_H = ROLL_KIND.size[1] / 2;
const STACK_HALF_X = STACK_KIND.size[0] / 2;
const STACK_HALF_Y = STACK_KIND.size[1] / 2;
const STACK_HALF_Z = STACK_KIND.size[2] / 2;
const _vLocalProp = new THREE.Vector3();
const _qRollInv = new THREE.Quaternion();
const _stackInvPool: THREE.Quaternion[] = [];
const _watchInvPool: THREE.Quaternion[] = [];
const _tmpBindV = new THREE.Vector3();
const _tmpBoneV = new THREE.Vector3();
const _tmpMat4 = new THREE.Matrix4();
const _tmpMeshWorldBindInv = new THREE.Matrix4();
const _tmpWorldBoneMat = new THREE.Matrix4();

interface FastVertPack {
  mesh: THREE.SkinnedMesh;
  count: number;
  /** Bind-matrix-transformed vertex positions: [x0, y0, z0, ...]. */
  bindPos: Float32Array;
  /** Packed local bone indices (0..usedBones.length-1) * 16 for 4 influences per vertex. */
  jOff: Uint16Array;
  /** Skin weights for 4 influences per vertex. */
  wts: Float32Array;
  /** Distinct skeleton bone indices referenced by vertices in this pack. */
  usedBoneIdx: Uint16Array;
  /** Corresponding Bone objects for fast world-position AABB broadphase. */
  usedBones: THREE.Bone[];
  /** Corresponding boneInverses matrices for fast per-pack bone matrix updates (no full skeleton.update()). */
  usedBoneInvs: THREE.Matrix4[];
  /** Exact per-bone local AABB in bone-local space: [cx, cy, cz, ex, ey, ez] per used bone (+5 mm slack). */
  usedBoneBox: Float32Array;
  /** Scratch buffer holding (mesh.matrixWorld * bindMatrixInverse * bone.matrixWorld * boneInverse) per used bone. */
  worldBoneMats: Float32Array;
}

const buildFastVertPack = (
  mesh: THREE.SkinnedMesh,
  vertIndices: number[],
): FastVertPack => {
  const posAttr = mesh.geometry.getAttribute("position");
  const skinIdxAttr = mesh.geometry.getAttribute("skinIndex");
  const skinWtAttr = mesh.geometry.getAttribute("skinWeight");
  const count = vertIndices.length;
  const bindPos = new Float32Array(count * 3);
  const jOff = new Uint16Array(count * 4);
  const wts = new Float32Array(count * 4);
  const boneMap = new Map<number, number>();
  const usedBoneIdxList: number[] = [];
  const usedBones: THREE.Bone[] = [];
  const usedBoneInvs: THREE.Matrix4[] = [];
  const bMinX: number[] = [], bMaxX: number[] = [];
  const bMinY: number[] = [], bMaxY: number[] = [];
  const bMinZ: number[] = [], bMaxZ: number[] = [];
  const bones = mesh.skeleton.bones;
  const boneInverses = mesh.skeleton.boneInverses;
  const bindMatrix = mesh.bindMatrix;

  const getLocalBone = (skelBoneIdx: number): number => {
    let li = boneMap.get(skelBoneIdx);
    if (li === undefined) {
      li = usedBoneIdxList.length;
      boneMap.set(skelBoneIdx, li);
      usedBoneIdxList.push(skelBoneIdx);
      usedBones.push(bones[skelBoneIdx]!);
      usedBoneInvs.push(boneInverses[skelBoneIdx]!);
      bMinX.push(Infinity); bMaxX.push(-Infinity);
      bMinY.push(Infinity); bMaxY.push(-Infinity);
      bMinZ.push(Infinity); bMaxZ.push(-Infinity);
    }
    return li;
  };

  for (let k = 0; k < count; k++) {
    const vi = vertIndices[k]!;
    _tmpBindV.fromBufferAttribute(posAttr, vi).applyMatrix4(bindMatrix);
    bindPos[k * 3] = _tmpBindV.x;
    bindPos[k * 3 + 1] = _tmpBindV.y;
    bindPos[k * 3 + 2] = _tmpBindV.z;
    for (let j = 0; j < 4; j++) {
      const w = skinWtAttr.getComponent(vi, j);
      wts[k * 4 + j] = w;
      if (w > 0) {
        const bi = skinIdxAttr.getComponent(vi, j);
        const li = getLocalBone(bi);
        jOff[k * 4 + j] = li * 16;
        const inv = boneInverses[bi];
        if (inv) {
          _tmpBoneV.copy(_tmpBindV).applyMatrix4(inv);
          if (_tmpBoneV.x < bMinX[li]!) bMinX[li] = _tmpBoneV.x;
          if (_tmpBoneV.x > bMaxX[li]!) bMaxX[li] = _tmpBoneV.x;
          if (_tmpBoneV.y < bMinY[li]!) bMinY[li] = _tmpBoneV.y;
          if (_tmpBoneV.y > bMaxY[li]!) bMaxY[li] = _tmpBoneV.y;
          if (_tmpBoneV.z < bMinZ[li]!) bMinZ[li] = _tmpBoneV.z;
          if (_tmpBoneV.z > bMaxZ[li]!) bMaxZ[li] = _tmpBoneV.z;
        }
      } else {
        jOff[k * 4 + j] = 0;
      }
    }
  }
  const usedBoneBox = new Float32Array(usedBoneIdxList.length * 6);
  const SLACK = 0.005; // 5 mm safety slack; Arvo AABB of convex bone-local boxes guarantees 0 false negatives
  for (let i = 0; i < usedBoneIdxList.length; i++) {
    const o = i * 6;
    if (bMinX[i]! <= bMaxX[i]!) {
      usedBoneBox[o] = (bMinX[i]! + bMaxX[i]!) * 0.5;
      usedBoneBox[o + 1] = (bMinY[i]! + bMaxY[i]!) * 0.5;
      usedBoneBox[o + 2] = (bMinZ[i]! + bMaxZ[i]!) * 0.5;
      usedBoneBox[o + 3] = (bMaxX[i]! - bMinX[i]!) * 0.5 + SLACK;
      usedBoneBox[o + 4] = (bMaxY[i]! - bMinY[i]!) * 0.5 + SLACK;
      usedBoneBox[o + 5] = (bMaxZ[i]! - bMinZ[i]!) * 0.5 + SLACK;
    }
  }
  return {
    mesh,
    count,
    bindPos,
    jOff,
    wts,
    usedBoneIdx: Uint16Array.from(usedBoneIdxList),
    usedBones,
    usedBoneInvs,
    usedBoneBox,
    worldBoneMats: new Float32Array(usedBoneIdxList.length * 16),
  };
};

const computePackAABB = (p: FastVertPack, out: Float64Array): void => {
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  const bones = p.usedBones;
  const box = p.usedBoneBox;
  for (let bi = 0; bi < bones.length; bi++) {
    const e = bones[bi]!.matrixWorld.elements;
    const o = bi * 6;
    const cx = box[o]!, cy = box[o + 1]!, cz = box[o + 2]!;
    const ex = box[o + 3]!, ey = box[o + 4]!, ez = box[o + 5]!;
    const e0 = e[0]!, e1 = e[1]!, e2 = e[2]!;
    const e4 = e[4]!, e5 = e[5]!, e6 = e[6]!;
    const e8 = e[8]!, e9 = e[9]!, e10 = e[10]!;
    const wcx = e0 * cx + e4 * cy + e8 * cz + e[12]!;
    const wcy = e1 * cx + e5 * cy + e9 * cz + e[13]!;
    const wcz = e2 * cx + e6 * cy + e10 * cz + e[14]!;
    const wex = (e0 < 0 ? -e0 : e0) * ex + (e4 < 0 ? -e4 : e4) * ey + (e8 < 0 ? -e8 : e8) * ez;
    const wey = (e1 < 0 ? -e1 : e1) * ex + (e5 < 0 ? -e5 : e5) * ey + (e9 < 0 ? -e9 : e9) * ez;
    const wez = (e2 < 0 ? -e2 : e2) * ex + (e6 < 0 ? -e6 : e6) * ey + (e10 < 0 ? -e10 : e10) * ez;
    if (wcx - wex < minX) minX = wcx - wex;
    if (wcx + wex > maxX) maxX = wcx + wex;
    if (wcy - wey < minY) minY = wcy - wey;
    if (wcy + wey > maxY) maxY = wcy + wey;
    if (wcz - wez < minZ) minZ = wcz - wez;
    if (wcz + wez > maxZ) maxZ = wcz + wez;
  }
  out[0] = minX; out[1] = maxX;
  out[2] = minY; out[3] = maxY;
  out[4] = minZ; out[5] = maxZ;
};

const computePacksAABB = (
  packs: readonly FastVertPack[],
  out: Float64Array,
): void => {
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  for (let pi = 0; pi < packs.length; pi++) {
    computePackAABB(packs[pi]!, _packAabbScratch);
    if (_packAabbScratch[0]! < minX) minX = _packAabbScratch[0]!;
    if (_packAabbScratch[1]! > maxX) maxX = _packAabbScratch[1]!;
    if (_packAabbScratch[2]! < minY) minY = _packAabbScratch[2]!;
    if (_packAabbScratch[3]! > maxY) maxY = _packAabbScratch[3]!;
    if (_packAabbScratch[4]! < minZ) minZ = _packAabbScratch[4]!;
    if (_packAabbScratch[5]! > maxZ) maxZ = _packAabbScratch[5]!;
  }
  out[0] = minX; out[1] = maxX;
  out[2] = minY; out[3] = maxY;
  out[4] = minZ; out[5] = maxZ;
};

const updatePackWorldBoneMats = (p: FastVertPack): void => {
  const m = p.mesh;
  _tmpMeshWorldBindInv.multiplyMatrices(m.matrixWorld, m.bindMatrixInverse);
  const bones = p.usedBones;
  const invs = p.usedBoneInvs;
  const out = p.worldBoneMats;
  for (let i = 0; i < bones.length; i++) {
    _tmpMat4.multiplyMatrices(bones[i]!.matrixWorld, invs[i]!);
    _tmpWorldBoneMat.multiplyMatrices(_tmpMeshWorldBindInv, _tmpMat4);
    _tmpWorldBoneMat.toArray(out, i * 16);
  }
};
const _aabbScratch = new Float64Array(6);
const _packAabbScratch = new Float64Array(6);
// Measured on film & rough sal-body at sip grab (B1288): lowering the grip on the glass and turning the
// wrist (+35° yaw, +10° pitch, -10° roll) with folded thumb and curled fingers wraps the fingers outside
// the 78 mm x 85 mm glass cylinder (0 pts > 2 mm inside on both tiers) while keeping both of Sal's eyes
// completely unobstructed from the seat camera at all fills (0.80, 0.50, 0.35, 0.20) and keeping the elbow
// low enough to eliminate rough-tier sal_jacket shoulder-to-elbow spikes.
const SIP_GRIP_SHIFT_X = 0.132;
const SIP_GRIP_SHIFT_Y = -0.020;
const SIP_GRIP_SHIFT_Z = -0.055;
const SIP_GRIP_ROT = new THREE.Quaternion().setFromEuler(
  new THREE.Euler((10 * Math.PI) / 180, (35 * Math.PI) / 180, (-10 * Math.PI) / 180, "YXZ"),
);
const SIP_GRIP_ID = new THREE.Quaternion();
const _qGripStep = new THREE.Quaternion();
const _qFingerStep = new THREE.Quaternion();
const _vXAxis = new THREE.Vector3(1, 0, 0);
const SIP_FINGER_CURLS: readonly [string, number][] = [
  ["thumb_1_L", 0.85],
  ["thumb_2_L", 0.35],
  ["index_1_L", 0.10],
  ["middle_1_L", 0.10],
  ["ring_1_L", 0.10],
  ["little_1_L", 0.10],
  ["index_2_L", 0.12],
  ["middle_2_L", 0.12],
  ["ring_2_L", 0.12],
  ["little_2_L", 0.12],
];
const _pFore = new THREE.Vector3();
/** How wide the ramp is over which the standing glass's guard turns its push toward the grip for a sip begun out of an idle and mixed, metres (see `clearStandingGlass`, `wideTurn`). */
const SIP_TURN_WIDE_M = 0.24;
const _pHandOrig = new THREE.Vector3();
const _qHandOrig = new THREE.Quaternion();
const _qUpperOrig = new THREE.Quaternion();
const _qForeOrig = new THREE.Quaternion();
const _qHandLocalOrig = new THREE.Quaternion();
const _pClearEl = new THREE.Vector3();
const _vClearAxis = new THREE.Vector3();
const _vClearWas = new THREE.Vector3();
const _vClearNow = new THREE.Vector3();
const _vClearCross = new THREE.Vector3();
const _qClearTurn = new THREE.Quaternion();
const _qClearNow = new THREE.Quaternion();

/** Builds a reusable zero-alloc B893 sip IK rig for a joined `BuiltSal`. */
export const makeSipRig = (
  root: THREE.Object3D,
  body: Body,
  head: Head,
  clips: ReadonlyMap<string, Clip>,
  poseClip: (name: string, step: number) => void,
): SipRig => {
  const upper = root.getObjectByName("upper_arm_L") ?? null;
  const fore = root.getObjectByName("forearm_L") ?? null;
  const hand = root.getObjectByName("hand_L") ?? null;
  const upperR = root.getObjectByName("upper_arm_R") ?? null;
  const foreR = root.getObjectByName("forearm_R") ?? null;
  const handR = root.getObjectByName("hand_R") ?? null;
  const holdL = body.holds.L;
  const fingerCurlBones: { bone: THREE.Object3D; rad: number }[] = [];
  for (const [bName, rad] of SIP_FINGER_CURLS) {
    const b = root.getObjectByName(bName);
    if (b) fingerCurlBones.push({ bone: b, rad });
  }

  // Pre-index all skinned vertices owned by Sal's left forearm, cuff, and hand (17 bones: forearm_L + 16 hand bones)
  // for zero-alloc standing-glass clearance (B1288 (4), B1328 (2)), and right arm (17 bones: forearm_R + 16 hand bones)
  // for standing roll.Sal.0 / stack.Sal.* clearance (B1344 (3)).
  const handLPacks: FastVertPack[] = [];
  const handRPacks: FastVertPack[] = [];
  root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isSkinnedMesh || !m.skeleton) return;
    const idx = m.geometry.getAttribute("skinIndex");
    const wt = m.geometry.getAttribute("skinWeight");
    if (!idx || !wt) return;
    const bones = m.skeleton.bones;
    const vertsLFore: number[] = [];
    const vertsLHand: number[] = [];
    const vertsRFore: number[] = [];
    const vertsRHand: number[] = [];
    for (let i = 0; i < idx.count; i++) {
      let armWL = 0;
      let foreWL = 0;
      let armWR = 0;
      let foreWR = 0;
      for (let j = 0; j < 4; j++) {
        const bName = bones[idx.getComponent(i, j)]?.name ?? "";
        const w = wt.getComponent(i, j);
        if (LEFT_ARM_GLASS_BONES.has(bName)) {
          armWL += w;
          if (bName === "forearm_L") foreWL += w;
        }
        if (RIGHT_ARM_PROP_BONES.has(bName)) {
          armWR += w;
          if (bName === "forearm_R") foreWR += w;
        }
      }
      if (armWL > 0.01) (foreWL > 0.01 ? vertsLFore : vertsLHand).push(i);
      if (armWR > 0.01) (foreWR > 0.01 ? vertsRFore : vertsRHand).push(i);
    }
    if (vertsLFore.length > 0) handLPacks.push(buildFastVertPack(m, vertsLFore));
    if (vertsLHand.length > 0) handLPacks.push(buildFastVertPack(m, vertsLHand));
    if (vertsRFore.length > 0) handRPacks.push(buildFastVertPack(m, vertsRFore));
    if (vertsRHand.length > 0) handRPacks.push(buildFastVertPack(m, vertsRHand));
  });
  const nearStacksScratch: Thing[] = [];
  const watchNearScratch: Thing[] = [];
  const watchAtScratch: number[] = [];

  // Memoize grab-step hold pose, lift-start hold pose, and rigid hand_L -> sal_hold_L offset per sip clip.
  const grabCache = new Map<string, GrabCache>();
  const getGrabCache = (name: string, grabStep: number, liftStartStep: number): GrabCache => {
    const cached = grabCache.get(name);
    if (cached) return cached;
    const saved: { o: THREE.Object3D; p: THREE.Vector3; q: THREE.Quaternion }[] = [];
    root.traverse((o) => {
      if ((o as THREE.Bone).isBone) saved.push({ o, p: o.position.clone(), q: o.quaternion.clone() });
    });
    poseClip(name, grabStep);
    root.updateMatrixWorld(true);
    const holdP = new THREE.Vector3();
    const holdQ = new THREE.Quaternion();
    holdL.getWorldPosition(holdP);
    holdL.getWorldQuaternion(holdQ);
    const handP = new THREE.Vector3();
    const handQ = new THREE.Quaternion();
    hand!.getWorldPosition(handP);
    hand!.getWorldQuaternion(handQ);
    const handQInv = handQ.clone().invert();
    const localHoldP = holdP.clone().sub(handP).applyQuaternion(handQInv);
    const localHoldQ = handQInv.clone().multiply(holdQ);

    let liftStartP = holdP.clone();
    let liftStartQ = holdQ.clone();
    if (liftStartStep !== grabStep) {
      poseClip(name, liftStartStep);
      root.updateMatrixWorld(true);
      holdL.getWorldPosition(liftStartP);
      holdL.getWorldQuaternion(liftStartQ);
    }

    for (const s of saved) {
      s.o.position.copy(s.p);
      s.o.quaternion.copy(s.q);
    }
    root.updateMatrixWorld(true);
    const entry: GrabCache = { holdP, holdQ, liftStartP, liftStartQ, localHoldP, localHoldQ };
    grabCache.set(name, entry);
    return entry;
  };

  /** Analytical 2-bone IK: rotates `upper` and `fore` so `hand` reaches `targetHandP`.
   *  `poleLift` in [0, 1] swivels the elbow upward around the shoulder->hand axis (0 = natural low elbow, 1 = high elbow over glass). */
  const solveLeftArm = (targetHandP: THREE.Vector3, poleLift = 0): void => {
    if (!upper || !fore || !hand) return;
    upper.getWorldPosition(_pSh);
    fore.getWorldPosition(_pEl);
    hand.getWorldPosition(_pWr);
    const l1 = _pSh.distanceTo(_pEl);
    const l2 = _pEl.distanceTo(_pWr);
    if (l1 < 1e-4 || l2 < 1e-4) return;

    _vA.subVectors(targetHandP, _pSh);
    let dist = _vA.length();
    const maxR = (l1 + l2) * 0.996;
    const minR = Math.abs(l1 - l2) + 0.01;
    if (dist > maxR) {
      _vA.multiplyScalar(maxR / dist);
      dist = maxR;
    } else if (dist < minR && dist > 1e-6) {
      _vA.multiplyScalar(minR / dist);
      dist = minR;
    }
    const dir = _vA.clone().normalize();
    const cosA = Math.max(-1, Math.min(1, (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist)));
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));

    // Pole vector: keep elbow naturally down and slightly out to Sal's left (+X in Sal's world frame, facing +Z),
    // or swivel upward toward +Y when `poleLift > 0` to arc forearm_L + cuff cleanly over the standing glass (B1328 (2)).
    const pl = Math.max(0, Math.min(1, poleLift));
    _vPole.set(0.55 - 0.10 * pl, -0.82 + 1.72 * pl, 0.15 - 0.10 * pl).normalize();
    // Make pole orthogonal to `dir`.
    _vPole.addScaledVector(dir, -_vPole.dot(dir));
    if (_vPole.lengthSq() < 1e-6) _vPole.set(1, 0, 0).addScaledVector(dir, -dir.x);
    _vPole.normalize();

    _vWantEl.copy(_pSh).addScaledVector(dir, l1 * cosA).addScaledVector(_vPole, l1 * sinA);

    // 1. Rotate upper_arm_L so upper->fore points to _vWantEl.
    _vA.subVectors(_pEl, _pSh).normalize();
    _vB.subVectors(_vWantEl, _pSh).normalize();
    _qDelta.setFromUnitVectors(_vA, _vB);
    upper.parent!.getWorldQuaternion(_qParent);
    upper.getWorldQuaternion(_qHand);
    upper.quaternion.copy(_qParent).invert().multiply(_qDelta).multiply(_qHand);
    upper.updateMatrixWorld(true);

    // 2. Rotate forearm_L so fore->hand points to targetHandP.
    fore.getWorldPosition(_pEl);
    hand.getWorldPosition(_pWr);
    _vA.subVectors(_pWr, _pEl).normalize();
    _vB.subVectors(targetHandP, _pEl).normalize();
    _qDelta.setFromUnitVectors(_vA, _vB);
    fore.parent!.getWorldQuaternion(_qParent);
    fore.getWorldQuaternion(_qHand);
    fore.quaternion.copy(_qParent).invert().multiply(_qDelta).multiply(_qHand);
    fore.updateMatrixWorld(true);
  };

  /** Analytical 2-bone IK for Sal's right arm (mirror of `solveLeftArm`): rotates `upper_arm_R` and `forearm_R`
   *  so `hand_R` stays at `targetHandP`, while `poleLift` in [0, 1] swivels the right elbow upward over `roll.Sal.0` / `stack.Sal.*` (B1344 (3)). */
  const solveRightArm = (targetHandP: THREE.Vector3, poleLift = 0): void => {
    if (!upperR || !foreR || !handR) return;
    upperR.getWorldPosition(_pSh);
    foreR.getWorldPosition(_pEl);
    handR.getWorldPosition(_pWr);
    const l1 = _pSh.distanceTo(_pEl);
    const l2 = _pEl.distanceTo(_pWr);
    if (l1 < 1e-4 || l2 < 1e-4) return;

    _vA.subVectors(targetHandP, _pSh);
    let dist = _vA.length();
    const maxR = (l1 + l2) * 0.996;
    const minR = Math.abs(l1 - l2) + 0.01;
    if (dist > maxR) {
      _vA.multiplyScalar(maxR / dist);
      dist = maxR;
    } else if (dist < minR && dist > 1e-6) {
      _vA.multiplyScalar(minR / dist);
      dist = minR;
    }
    const dir = _vA.clone().normalize();
    const cosA = Math.max(-1, Math.min(1, (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist)));
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));

    // Pole vector: mirror of left arm (-X is Sal's right in Sal's world frame facing +Z);
    // `poleLift > 0` swivels the right elbow upward toward +Y to arc forearm_R + cuff cleanly over roll.Sal.0 & stack.Sal.
    const pl = Math.max(0, Math.min(1, poleLift));
    _vPole.set(-0.55 + 0.10 * pl, -0.82 + 1.72 * pl, 0.15 - 0.10 * pl).normalize();
    _vPole.addScaledVector(dir, -_vPole.dot(dir));
    if (_vPole.lengthSq() < 1e-6) _vPole.set(-1, 0, 0).addScaledVector(dir, dir.x);
    _vPole.normalize();

    _vWantEl.copy(_pSh).addScaledVector(dir, l1 * cosA).addScaledVector(_vPole, l1 * sinA);

    _vA.subVectors(_pEl, _pSh).normalize();
    _vB.subVectors(_vWantEl, _pSh).normalize();
    _qDelta.setFromUnitVectors(_vA, _vB);
    upperR.parent!.getWorldQuaternion(_qParent);
    upperR.getWorldQuaternion(_qHand);
    upperR.quaternion.copy(_qParent).invert().multiply(_qDelta).multiply(_qHand);
    upperR.updateMatrixWorld(true);

    foreR.getWorldPosition(_pEl);
    handR.getWorldPosition(_pWr);
    _vA.subVectors(_pWr, _pEl).normalize();
    _vB.subVectors(targetHandP, _pEl).normalize();
    _qDelta.setFromUnitVectors(_vA, _vB);
    foreR.parent!.getWorldQuaternion(_qParent);
    foreR.getWorldQuaternion(_qHand);
    foreR.quaternion.copy(_qParent).invert().multiply(_qDelta).multiply(_qHand);
    foreR.updateMatrixWorld(true);
  };

  // B999 (3) + B1038 (2): Read Sal's lip contact point from the loaded head (not a hardcoded offset)
  // so the sip automatically follows any new head file (e.g. 287cb56d):
  //   1. Prefer a named lip anchor on the head (`sal_lips` / `lips` / `mouth_lips`) if present.
  //   2. Otherwise measure the point between the upper and lower lips from the head's lip morph
  //      targets (vertices moving > 50% of peak displacement on `mouthRollUpper`/`mouthRollLower`,
  //      else `mouthUpperUpLeft/Right` + `mouthLowerDownLeft/Right`), projected to the front-most
  // Resolve Sal's lip vertices once per loaded head, then read their live morphed world pose at
  // sip time so the rim tracks the actual lips (including live facial morphs like cigar clench or
  // frown) on both the current head and any replacement head (B999 (3), B1038 (2)).
  interface LipVert {
    mesh: THREE.Mesh;
    i: number;
  }
  interface LipSource {
    anchor: THREE.Object3D | null;
    upper: LipVert[];
    lower: LipVert[];
  }
  const resolveLipSource = (): LipSource => {
    for (const anchorName of ["sal_lips", "lips", "mouth_lips"]) {
      const anchor = head.root.getObjectByName(anchorName);
      if (anchor) return { anchor, upper: [], lower: [] };
    }
    const collectLip = (shapes: readonly string[]): LipVert[] => {
      const all: { mesh: THREE.Mesh; i: number; far: number }[] = [];
      let most = 0;
      const d = new THREE.Vector3();
      for (const skin of head.skins) {
        const mPos = skin.mesh.geometry.morphAttributes.position as THREE.BufferAttribute[] | undefined;
        if (!mPos) continue;
        const moves = shapes
          .map((s) => (skin.at[s] === undefined ? undefined : mPos[skin.at[s]!]))
          .filter((m): m is THREE.BufferAttribute => m !== undefined);
        if (moves.length === 0) continue;
        const count = moves[0]!.count;
        for (let i = 0; i < count; i++) {
          let far = 0;
          for (const m of moves) {
            const len = d.fromBufferAttribute(m, i).length();
            if (len > far) far = len;
          }
          if (far > 0) {
            if (far > most) most = far;
            all.push({ mesh: skin.mesh, i, far });
          }
        }
      }
      if (all.length === 0 || most <= 0) return [];
      const cut = most * 0.5;
      return all.filter((x) => x.far > cut).map(({ mesh, i }) => ({ mesh, i }));
    };
    const lipShapePairs: ReadonlyArray<{ upper: readonly string[]; lower: readonly string[] }> = [
      { upper: ["mouthRollUpper"], lower: ["mouthRollLower"] },
      { upper: ["mouthUpperUpLeft", "mouthUpperUpRight"], lower: ["mouthLowerDownLeft", "mouthLowerDownRight"] },
    ];
    for (const pair of lipShapePairs) {
      const upper = collectLip(pair.upper);
      const lower = collectLip(pair.lower);
      if (upper.length > 0 && lower.length > 0) return { anchor: null, upper, lower };
    }
    return { anchor: null, upper: [], lower: [] };
  };
  let cachedLipSource: LipSource | null = null;
  const _vLipTmp = new THREE.Vector3();
  const _vLipUpper = new THREE.Vector3();
  const _vLipLower = new THREE.Vector3();
  const _vHeadFwd = new THREE.Vector3();
  const _vHeadUp = new THREE.Vector3();
  const readLiveLipsWorld = (own: NonNullable<Head["own"]>, out: THREE.Vector3, quietShapes?: Readonly<Record<string, number>> | null): void => {
    if (!cachedLipSource) cachedLipSource = resolveLipSource();
    if (quietShapes && !cachedLipSource.anchor) {
      // Read with the shapes of his face with no row said, then put back what the head wears.
      const kept = head.skins.map(({ mesh }) => mesh.morphTargetInfluences!.slice());
      for (const { mesh, at } of head.skins) {
        const values = mesh.morphTargetInfluences!;
        for (const name in at) values[at[name]!] = quietShapes[name] ?? 0;
      }
      readLiveLipsWorld(own, out, null);
      head.skins.forEach(({ mesh }, i) => {
        const values = mesh.morphTargetInfluences!;
        const was = kept[i]!;
        for (let j = 0; j < values.length; j++) values[j] = was[j]!;
      });
      return;
    }
    if (cachedLipSource.anchor) {
      cachedLipSource.anchor.getWorldPosition(out);
      return;
    }
    const { upper, lower } = cachedLipSource;
    if (upper.length > 0 && lower.length > 0) {
      _vHeadFwd.set(0, 0, 1).transformDirection(head.root.matrixWorld).normalize();
      _vHeadUp.set(0, 1, 0).transformDirection(head.root.matrixWorld).normalize();
      _vLipUpper.set(0, 0, 0);
      let front = -Infinity;
      for (const v of upper) {
        v.mesh.getVertexPosition(v.i, _vLipTmp).applyMatrix4(v.mesh.matrixWorld);
        _vLipUpper.add(_vLipTmp);
        const f = _vLipTmp.dot(_vHeadFwd);
        if (f > front) front = f;
      }
      _vLipUpper.multiplyScalar(1 / upper.length);
      _vLipLower.set(0, 0, 0);
      let frontLower = -Infinity;
      let frontLowerY = 0;
      for (const v of lower) {
        v.mesh.getVertexPosition(v.i, _vLipTmp).applyMatrix4(v.mesh.matrixWorld);
        _vLipLower.add(_vLipTmp);
        const f = _vLipTmp.dot(_vHeadFwd);
        if (f > frontLower) {
          frontLower = f;
          frontLowerY = _vLipTmp.dot(_vHeadUp);
        }
      }
      _vLipLower.multiplyScalar(1 / lower.length);
      out.addVectors(_vLipUpper, _vLipLower).multiplyScalar(0.5);
      // B1099 (3): place rim target at the upper edge of the front-most lower-lip surface (-0.7 mm along
      // headFwd, +3 mm along headUp) so the tilted rim sits 0-2 mm from the lower lip surface, <= 6 mm
      // from the point between lips, and <= 1 mm through lips (zero penetration) on both film and rough.
      out.addScaledVector(_vHeadFwd, frontLower - out.dot(_vHeadFwd) - 0.0007);
      out.addScaledVector(_vHeadUp, frontLowerY - out.dot(_vHeadUp) + 0.003);
      return;
    }
    out.set(0, own.rest[1] - 0.004, own.rest[2] + 0.025).applyMatrix4(own.home.matrixWorld);
  };

  /** The glass's fill as read for the step of the sip being drawn (see `apply`). */
  let fillRead: { name: string; step: number; fill: number } | null = null;

  return {
    apply(world, now, quietShapes) {
      if (now.as !== "PLAYS" || !upper || !fore || !hand) return false;
      const w = sipLipsWeight(now.name, now.step);
      if (w <= 0) return false;
      const clip = clips.get(now.name);
      const row = salSipGlassRow(now, clip?.steps);
      if (!row || now.step <= row.grab || now.step >= row.back) return false;

      // Read glass.Sal rest pose and fill from world.things.
      const glass = world.things?.list?.find((t) => t && t.id === "glass.Sal");
      if (!glass || glass.where !== "table" || glass.data.on !== "felt") return false;
      const rawFill = Number(glass.data?.fill);
      const fill = Number.isFinite(rawFill) ? rawFill : START_FILL.glass;
      // The fill is read once for a step of the sip, on the first tick the step is drawn: the world lowers it
      // one tick after his whole step (MEASURED night.first seed 2: data.fill changes on tick 5005, "sip" since
      // 4888, his body's step on 5004; his left hold went 2.21 mm on that one tick, tests/scene.sal.body-wholestep).
      // His tilt answers the new fill on his next step.
      if (!fillRead || fillRead.name !== now.name || fillRead.step !== now.step) fillRead = { name: now.name, step: now.step, fill };
      const theta = sipTiltForFill(fillRead.fill);

      // Gentle natural head tilt-back for low fills (theta > 40 deg) so the nose clears the upper rim.
      const headBack = Math.max(0, (theta - 0.70) * 0.45) * w;
      if (headBack > 1e-4) {
        body.head.quaternion.multiply(_qHeadBack.setFromAxisAngle(_vHeadX, -headBack));
        root.updateMatrixWorld(true);
      }

      const win = SIP_LIPS_WINDOWS[now.name]!;
      const gc = getGrabCache(now.name, row.grab, win.liftStart);

      // Current posed holdL world pose (from the clip).
      holdL.getWorldPosition(_pHold);
      holdL.getWorldQuaternion(_qHold);

      // Sal's lips target in world space, read live from the loaded head (B999 (3), B1038 (2)).
      const own = head.own;
      if (!own) return false;
      readLiveLipsWorld(own, _vLips, quietShapes);

      // Horizontal forward direction of Sal's head (+Z in head local -> world, projected horizontal).
      _vFwd.set(0, 0, 1).transformDirection(own.home.matrixWorld);
      _vFwd.y = 0;
      if (_vFwd.lengthSq() < 1e-6) _vFwd.set(0, 0, 1);
      else _vFwd.normalize();

      // Tilt axis such that rotating +Y by +theta leans the glass's top toward Sal's mouth (-_vFwd).
      // cross(+Y, -_vFwd) = cross((0,1,0), (0,0,-1)) = (-1, 0, 0); rotating (0,1,0) by +theta around (-1,0,0) -> (0, cos, -sin).
      _vTiltAxis.set(-_vFwd.z, 0, _vFwd.x).normalize();
      _qRestQ.set(glass.q[0], glass.q[1], glass.q[2], glass.q[3]);
      _qRestQInv.copy(_qRestQ).invert();
      _qTargetGlassQ.setFromAxisAngle(_vTiltAxis, theta).multiply(_qRestQ);

      // Glass axis u and rim's lowest outer point offset.
      _vU.copy(_vUp).applyQuaternion(_qTargetGlassQ).normalize();
      _vHoriz.set(0, -1, 0).addScaledVector(_vU, _vU.y);
      if (_vHoriz.lengthSq() > 1e-10) _vHoriz.normalize();
      else _vHoriz.copy(_vFwd).negate();

      // Position glass center so rim's lowest outer point lands at _vLips.
      _vTargetGlassP
        .copy(_vLips)
        .addScaledVector(_vU, -GLASS_TALL / 2)
        .addScaledVector(_vHoriz, -GLASS_OUTER_R);
      // Safety floor above felt.
      const minY = TABLE.feltY + GLASS_TALL / 2;
      if (_vTargetGlassP.y < minY) _vTargetGlassP.y = minY;

      // Invert carryGlass: find exact target holdL world pose that puts glass.Sal at (_vTargetGlassP, _qTargetGlassQ).
      _qDq.copy(_qTargetGlassQ).multiply(_qRestQInv);
      _qTargetHoldQ.copy(_qDq).multiply(gc.holdQ);
      _vRelGrab.set(glass.p[0], glass.p[1], glass.p[2]).sub(gc.holdP).applyQuaternion(_qDq);
      _vTargetHoldP.copy(_vTargetGlassP).sub(_vRelGrab);

      // Interpolate directly between fixed start/end anchors (liftStart on lift, grab on return) and lips target
      // so clip velocity never double-counts on top of the IK ramp.
      if (now.step <= win.holdEnd) {
        _vBlendHoldP.lerpVectors(gc.liftStartP, _vTargetHoldP, w);
        _qBlendHoldQ.slerpQuaternions(gc.liftStartQ, _qTargetHoldQ, w);
      } else {
        _vBlendHoldP.lerpVectors(gc.holdP, _vTargetHoldP, w);
        _qBlendHoldQ.slerpQuaternions(gc.holdQ, _qTargetHoldQ, w);
      }
      // Gentle outward arc to Sal's left (+X, away from his right hand that holds the cigar; zero
      // value & zero slope at grab/lips/back) keeps the glass rim well clear of the cigar without
      // ever flipping sign mid-arc when his right hand moves the cigar across center (B1038 (3)).
      if (w > 0 && w < 1) {
        const s = Math.sin(Math.PI * w);
        _vBlendHoldP.x += 0.028 * s * s;
      }

      // Convert blended holdL pose -> hand_L world pose via rigid localHold offset.
      _qLocalHoldQ.copy(gc.localHoldQ);
      _qLocalHoldQInv.copy(_qLocalHoldQ).invert();
      _qTargetHandQ.copy(_qBlendHoldQ).multiply(_qLocalHoldQInv);
      _vLocalHoldP.copy(gc.localHoldP).applyQuaternion(_qTargetHandQ);
      _vTargetHandP.copy(_vBlendHoldP).sub(_vLocalHoldP);

      // Solve 2-bone left-arm IK and set exact hand_L orientation.
      solveLeftArm(_vTargetHandP);
      hand.parent!.getWorldQuaternion(_qParent);
      hand.quaternion.copy(_qParent).invert().multiply(_qTargetHandQ);
      root.updateMatrixWorld(true);
      return true;
    },
    applySipGrip(name, step) {
      if (!upper || !fore || !hand) return;
      const clip = clips.get(name);
      const row = salSipGlassRow({ name, step, as: "PLAYS" }, clip?.steps);
      if (!row || !clip) return;
      // Ramp to full outer-wall grip offset BEFORE the hand enters the glass zone (steps 0..grab-6)
      // Ease linearly into the outer-wall grip across approach (0 -> grab) and back out across
      // withdraw (back -> clip.steps-1), with a gentle +Y lift arc over the glass rim so the
      // approaching/withdrawing hand clears the standing glass smoothly at <= 15 mm/step.
      const holdStart = Math.max(1, row.grab - 2);
      const holdEnd = Math.min(clip.steps - 2, row.back + 2);
      const preSpan = Math.max(1, holdStart);
      const postEnd = clip.steps - 1;
      const postSpan = Math.max(1, postEnd - holdEnd);
      let w = 0;
      let arcY = 0;
      if (step >= holdStart && step <= holdEnd) {
        w = 1;
      } else if (step > 0 && step < holdStart) {
        const u = step / preSpan;
        w = u;
        const s = Math.sin(Math.PI * u);
        arcY = 0.098 * s * s;
      } else if (step > holdEnd && step < postEnd) {
        const u = (step - holdEnd) / postSpan;
        w = 1 - u;
        const s = Math.sin(Math.PI * u);
        arcY = 0.098 * s * s;
      }
      if (w <= 1e-4 && arcY <= 1e-4) return;
      root.updateMatrixWorld(true);
      hand.getWorldPosition(_pHand);
      hand.getWorldQuaternion(_qHand);
      _vTargetHandP.copy(_pHand);
      _vTargetHandP.x += SIP_GRIP_SHIFT_X * w;
      _vTargetHandP.y += SIP_GRIP_SHIFT_Y * w + arcY;
      _vTargetHandP.z += SIP_GRIP_SHIFT_Z * w;
      _qGripStep.copy(SIP_GRIP_ID).slerp(SIP_GRIP_ROT, w);
      _qHand.premultiply(_qGripStep);
      solveLeftArm(_vTargetHandP);
      hand.parent!.getWorldQuaternion(_qParent);
      hand.quaternion.copy(_qParent).invert().multiply(_qHand);
      for (let fi = 0; fi < fingerCurlBones.length; fi++) {
        const fc = fingerCurlBones[fi]!;
        _qFingerStep.setFromAxisAngle(_vXAxis, fc.rad * w);
        fc.bone.quaternion.multiply(_qFingerStep);
      }
      root.updateMatrixWorld(true);
    },
    clearStandingGlass(world, towardGrip = false, justCut = false, wideTurn = false) {
      const gripShare = typeof towardGrip === "number" ? (Number.isFinite(towardGrip) ? Math.max(0, Math.min(1, towardGrip)) : 0) : towardGrip ? 1 : 0;
      if (!upper || !fore || !hand || handLPacks.length === 0) return false;
      const list = world.things?.list;
      if (!list) return false;
      let glass: Thing | undefined;
      for (let i = 0; i < list.length; i++) {
        const t = list[i];
        if (t && t.id === "glass.Sal") { glass = t; break; }
      }
      if (!glass || glass.where !== "table" || glass.data.on !== "felt") return false;
      const gx = glass.p[0];
      const gy = TABLE.feltY + GLASS_TALL / 2;
      const gz = glass.p[2];
      const safeR = GLASS_OUTER_R + 0.001;
      const safeHalfY = GLASS_TALL / 2 + 0.001;
      // Exact convex bone-sphere AABB broadphase (0 false negatives, ~1 us, zero skeleton.update()).
      computePacksAABB(handLPacks, _aabbScratch);
      if (
        _aabbScratch[1]! < gx - safeR || _aabbScratch[0]! > gx + safeR ||
        _aabbScratch[3]! < gy - safeHalfY || _aabbScratch[2]! > gy + safeHalfY ||
        _aabbScratch[5]! < gz - safeR || _aabbScratch[4]! > gz + safeR
      ) {
        return false;
      }
      holdL.getWorldPosition(_pHold);
      fore.getWorldPosition(_pFore);
      const segX = _pHold.x - _pFore.x;
      const segY = _pHold.y - _pFore.y;
      const segZ = _pHold.z - _pFore.z;
      const segLenSq = segX * segX + segY * segY + segZ * segZ;
      let tSeg = segLenSq > 1e-8
        ? ((gx - _pFore.x) * segX + (gy - _pFore.y) * segY + (gz - _pFore.z) * segZ) / segLenSq
        : 1;
      if (tSeg < 0) tSeg = 0;
      else if (tSeg > 1) tSeg = 1;
      const cDx = _pFore.x + segX * tSeg - gx;
      const cDy = _pFore.y + segY * tSeg - gy;
      const cDz = _pFore.z + segZ * tSeg - gz;
      if (cDx * cDx + cDy * cDy + cDz * cDz > 0.18 * 0.18) return false;

      let maxIn = 0;
      let maxTopInY = 0;
      const safeRSq = safeR * safeR;
      // How deep the deepest point of his left arm's skin stands in the glass (`maxIn`) and how far under its
      // top (`maxTopInY`). `anyIn`: what a try of stage 1 asks, which is only whether any point is still more
      // than 0.1 mm inside; it stops at the first one found and places no more points, and its two numbers
      // are read by nobody (a try that clears returns; where none clears the arm is put back and measured
      // whole). The tries that found him still in measured every point to the end (the lead's B3371, B3811:
      // 0.165 ms a draw in the dearest 1,000 ticks of seed 2's night, film).
      const measure = (anyIn = false): void => {
        maxIn = 0;
        maxTopInY = 0;
        for (let pi = 0; pi < handLPacks.length; pi++) {
          const p = handLPacks[pi]!;
          computePackAABB(p, _packAabbScratch);
          if (
            _packAabbScratch[1]! < gx - safeR || _packAabbScratch[0]! > gx + safeR ||
            _packAabbScratch[3]! < gy - safeHalfY || _packAabbScratch[2]! > gy + safeHalfY ||
            _packAabbScratch[5]! < gz - safeR || _packAabbScratch[4]! > gz + safeR
          ) continue;
          updatePackWorldBoneMats(p);
          const count = p.count;
          const bp = p.bindPos;
          const jOff = p.jOff;
          const wts = p.wts;
          const wm = p.worldBoneMats;
          for (let k = 0; k < count; k++) {
            const p3 = k * 3;
            const px = bp[p3]!, py = bp[p3 + 1]!, pz = bp[p3 + 2]!;
            const k4 = k * 4;
            let wx = 0, wy = 0, wz = 0;
            const w0 = wts[k4]!;
            if (w0 > 0) {
              const o = jOff[k4]!;
              wx += w0 * (wm[o]! * px + wm[o + 4]! * py + wm[o + 8]! * pz + wm[o + 12]!);
              wy += w0 * (wm[o + 1]! * px + wm[o + 5]! * py + wm[o + 9]! * pz + wm[o + 13]!);
              wz += w0 * (wm[o + 2]! * px + wm[o + 6]! * py + wm[o + 10]! * pz + wm[o + 14]!);
            }
            const w1 = wts[k4 + 1]!;
            if (w1 > 0) {
              const o = jOff[k4 + 1]!;
              wx += w1 * (wm[o]! * px + wm[o + 4]! * py + wm[o + 8]! * pz + wm[o + 12]!);
              wy += w1 * (wm[o + 1]! * px + wm[o + 5]! * py + wm[o + 9]! * pz + wm[o + 13]!);
              wz += w1 * (wm[o + 2]! * px + wm[o + 6]! * py + wm[o + 10]! * pz + wm[o + 14]!);
            }
            const w2 = wts[k4 + 2]!;
            if (w2 > 0) {
              const o = jOff[k4 + 2]!;
              wx += w2 * (wm[o]! * px + wm[o + 4]! * py + wm[o + 8]! * pz + wm[o + 12]!);
              wy += w2 * (wm[o + 1]! * px + wm[o + 5]! * py + wm[o + 9]! * pz + wm[o + 13]!);
              wz += w2 * (wm[o + 2]! * px + wm[o + 6]! * py + wm[o + 10]! * pz + wm[o + 14]!);
            }
            const w3 = wts[k4 + 3]!;
            if (w3 > 0) {
              const o = jOff[k4 + 3]!;
              wx += w3 * (wm[o]! * px + wm[o + 4]! * py + wm[o + 8]! * pz + wm[o + 12]!);
              wy += w3 * (wm[o + 1]! * px + wm[o + 5]! * py + wm[o + 9]! * pz + wm[o + 13]!);
              wz += w3 * (wm[o + 2]! * px + wm[o + 6]! * py + wm[o + 10]! * pz + wm[o + 14]!);
            }
            const dy = wy - gy;
            const inY = safeHalfY - (dy < 0 ? -dy : dy);
            if (inY <= 0) continue;
            const dx = wx - gx;
            const dz = wz - gz;
            const rSq = dx * dx + dz * dz;
            if (rSq >= safeRSq) continue;
            const inR = safeR - Math.sqrt(rSq);
            const depth = inR < inY ? inR : inY;
            if (depth > maxIn) maxIn = depth;
            if (anyIn && maxIn > 1e-4) return;
            const topY = safeHalfY - dy;
            if (topY > maxTopInY) maxTopInY = topY;
          }
        }
      };

      measure();
      if (maxIn <= 1e-4) return false;
      // The first measure's two numbers, for stage 2 (see "Restore before Stage 2"). Kept inside this call only.
      const firstIn = maxIn;
      const firstTopInY = maxTopInY;

      hand.getWorldPosition(_pHandOrig);
      hand.getWorldQuaternion(_qHandOrig);
      _qUpperOrig.copy(upper.quaternion);
      _qForeOrig.copy(fore.quaternion);
      _qHandLocalOrig.copy(hand.quaternion);

      // Stage 1 (B1328 (2)): try swiveling ONLY the elbow upward around shoulder->hand while keeping
      // hand_L at its exact original world pose (0.0 mm drift on pot/deck grabs and sip grip).
      {
        let clearedLift = -1;
        let prevLift = 0;
        for (const lift of [0.25, 0.5, 0.75, 1.0]) {
          upper.quaternion.copy(_qUpperOrig);
          fore.quaternion.copy(_qForeOrig);
          hand.quaternion.copy(_qHandLocalOrig);
          upper.updateMatrixWorld(true);
          solveLeftArm(_pHandOrig, lift);
          hand.parent!.getWorldQuaternion(_qParent);
          hand.quaternion.copy(_qParent).invert().multiply(_qHandOrig);
          upper.updateMatrixWorld(true);
          measure(true);
          if (maxIn <= 1e-4) {
            clearedLift = lift;
            break;
          }
          prevLift = lift;
        }
        if (clearedLift >= 0) {
          let lo = prevLift;
          let hi = clearedLift;
          for (let b = 0; b < 3; b++) {
            const mid = 0.5 * (lo + hi);
            upper.quaternion.copy(_qUpperOrig);
            fore.quaternion.copy(_qForeOrig);
            hand.quaternion.copy(_qHandLocalOrig);
            upper.updateMatrixWorld(true);
            solveLeftArm(_pHandOrig, mid);
            hand.parent!.getWorldQuaternion(_qParent);
            hand.quaternion.copy(_qParent).invert().multiply(_qHandOrig);
            upper.updateMatrixWorld(true);
            measure(true);
            if (maxIn <= 1e-4) hi = mid;
            else lo = mid;
          }
          upper.quaternion.copy(_qUpperOrig);
          fore.quaternion.copy(_qForeOrig);
          hand.quaternion.copy(_qHandLocalOrig);
          upper.updateMatrixWorld(true);
          solveLeftArm(_pHandOrig, hi);
          hand.parent!.getWorldQuaternion(_qParent);
          hand.quaternion.copy(_qParent).invert().multiply(_qHandOrig);
          upper.updateMatrixWorld(true);
          return true;
        }
        // Restore before Stage 2.
        upper.quaternion.copy(_qUpperOrig);
        fore.quaternion.copy(_qForeOrig);
        hand.quaternion.copy(_qHandLocalOrig);
        upper.updateMatrixWorld(true);
        // His arm is as it came in (the three turns copied back), so its measure is the first measure's again:
        // the two numbers are taken from it and the points are not placed a second time (the lead's B3811;
        // on the three nights every such measure gave the first one's two numbers to the bit).
        maxIn = firstIn;
        maxTopInY = firstTopInY;
      }

      // Stage 2: smooth hand clearance when elbow swivel alone cannot clear the glass.
      const nearDx = _pHold.x - gx;
      const nearDz = _pHold.z - gz;
      const gripNorm = Math.hypot(SIP_GRIP_SHIFT_X, SIP_GRIP_SHIFT_Z);
      const gripDirX = SIP_GRIP_SHIFT_X / gripNorm;
      const gripDirZ = SIP_GRIP_SHIFT_Z / gripNorm;
      let pushDirX: number;
      let pushDirY: number;
      let pushDirZ: number;
      let stage2Pole = 0;
      if (gripShare >= 1) {
        const u = Math.max(0, Math.min(1, (nearDx + 0.04) / 0.12));
        const bx = gripDirX * u;
        const by = 0.85 * (1 - u);
        const bz = gripDirZ * u + -0.53 * (1 - u);
        const bn = Math.hypot(bx, by, bz) || 1;
        pushDirX = bx / bn;
        pushDirY = by / bn;
        pushDirZ = bz / bn;
      } else if (gripShare > 0) {
        // Between the two: each direction as it is alone, mixed, and the elbow's lift with it. The sip's side
        // counts by the share and by how far his hand still is on the grip's side of the glass (`u`), so the
        // push turns where the mix carries his hand past the glass and lies along its travel (held on the
        // sip's side by the share alone, the wrist made up 24.6 mm of push in the step it left the glass).
        const u = Math.max(0, Math.min(1, (nearDx + 0.04) / 0.12));
        const gx0 = gripDirX * u;
        const gy0 = 0.85 * (1 - u);
        const gz0 = gripDirZ * u + -0.53 * (1 - u);
        const gn = Math.hypot(gx0, gy0, gz0) || 1;
        const uReach = Math.max(0, Math.min(1, (nearDz + 0.12) / 0.14));
        const px0 = -Math.SQRT1_2 * (1 - uReach);
        const py0 = uReach;
        const pz0 = -Math.SQRT1_2 * (1 - uReach);
        const pn = Math.hypot(px0, py0, pz0) || 1;
        // The grip's weight in the push. On the step a reaching sip is cut and the two after it (`justCut`; the
        // mix's shares there are 0.978, 0.910, 0.800 of 9 steps) the weight keeps the share until his hand is
        // past the glass (0.16 where `u` has 0.04), so the push is continuous with the sip's own guard the
        // step before (share 1): by `u` from the cut's step the direction changed its side in one step where
        // his chest stood low (tests/scene.sal.walkhome-seeds: 66.2 mm on seed 8, the seventh cutter, a sip
        // cut at its step 8). From the third step after the cut, and where nothing was cut, share x `u` as it
        // stood, to the bit: the ninth cutter needs the turn there (67.0 mm over his own with the weight kept).
        // `wideTurn` (a sip begun out of an idle and mixed with nothing cut; man.ts says which): the weight's
        // ramp is SIP_TURN_WIDE_M wide about the same middle (20 mm past the glass's middle) where `u` is 120 mm.
        // His hold crosses the glass at 60 mm a step there, so `u` went 0.000, 0.421, 0.921 on three steps and
        // the push changed its side in one (-0.29, 0.61, -0.73 then 0.81, 0.15, -0.57: his left wrist 85.5 mm
        // in the sip's step 7, 60.3 over the sip's own; tests/scene.sal.idle-start row 2, a sip out of an idle
        // of 1 step after "fold"). The direction the grip's side pushes in alone keeps `u`.
        const uTurn = wideTurn ? Math.max(0, Math.min(1, (nearDx - 0.02 + SIP_TURN_WIDE_M / 2) / SIP_TURN_WIDE_M)) : u;
        const gm = gripShare * (justCut ? Math.max(0, Math.min(1, (nearDx + 0.16) / 0.12)) : uTurn);
        const bx = (px0 / pn) * (1 - gm) + (gx0 / gn) * gm;
        const by = (py0 / pn) * (1 - gm) + (gy0 / gn) * gm;
        const bz = (pz0 / pn) * (1 - gm) + (gz0 / gn) * gm;
        const bn = Math.hypot(bx, by, bz);
        if (bn > 1e-3) {
          pushDirX = bx / bn;
          pushDirY = by / bn;
          pushDirZ = bz / bn;
        } else {
          // The two cancel: straight up, over the rim.
          pushDirX = 0;
          pushDirY = 1;
          pushDirZ = 0;
        }
        stage2Pole = 0.65 * uReach * (1 - gm);
      } else {
        // Continuously blend from (-SQRT1_2, 0, -SQRT1_2) on Sal's lap side to (+Y) over the glass rim
        // on forward reaches toward the pot/deck, with gentle elbow lift so forearm_L + cuff arc cleanly over.
        const uReach = Math.max(0, Math.min(1, (nearDz + 0.12) / 0.14));
        const bx = -Math.SQRT1_2 * (1 - uReach);
        const by = uReach;
        const bz = -Math.SQRT1_2 * (1 - uReach);
        const bn = Math.hypot(bx, by, bz) || 1;
        pushDirX = bx / bn;
        pushDirY = by / bn;
        pushDirZ = bz / bn;
        stage2Pole = 0.65 * uReach;
      }

      for (let iter = 0; iter < 12; iter++) {
        if (iter > 0) measure();
        if (maxIn <= 1e-4) break;
        hand.getWorldPosition(_pHand);
        hand.getWorldQuaternion(_qBone);
        _vTargetHandP.copy(_pHand);
        const stepDepth = pushDirY > 0.7 ? Math.max(maxIn, maxTopInY * 0.55) : maxIn;
        const push = stepDepth + 0.0015;
        _vTargetHandP.x += pushDirX * push;
        _vTargetHandP.y += pushDirY * push;
        _vTargetHandP.z += pushDirZ * push;
        solveLeftArm(_vTargetHandP, stage2Pole);
        hand.parent!.getWorldQuaternion(_qParent);
        hand.quaternion.copy(_qParent).invert().multiply(_qBone);
        upper.updateMatrixWorld(true);
      }
      return true;
    },
    clearGlassOnRelease(world, weight, eased) {
      if (!upper || !fore || !hand) return;
      const glass = world.things?.list?.find((t) => t && t.id === "glass.Sal");
      if (!glass || glass.where !== "table" || glass.data.on !== "felt") return;
      upper.updateMatrixWorld(true);
      hand.getWorldPosition(_pHand);
      holdL.getWorldPosition(_pHold);
      const gx = glass.p[0];
      const gz = glass.p[2];
      const gTopY = TABLE.feltY + GLASS_TALL;
      const dx = _pHold.x - gx;
      const dz = _pHold.z - gz;
      const distXZ = Math.hypot(dx, dz);
      // Hand mesh extends ~55 mm from holds.L; keep holds.L >= 115 mm radially or >= 90 mm above glass top
      // so every vertex of the left hand & cuff clears the 36 mm glass wall by >= 10 mm on every step.
      const minClearR = 0.115;
      const minClearY = gTopY + 0.095;
      const arc = Math.sin(Math.PI * Math.max(0, Math.min(1, weight)));
      if (eased !== undefined) {
        // A walk home the state names: his hand may be carried right across the glass (drawn 37 mm from its
        // middle), where a push away from the middle turns about in one step. It is lifted over, and no
        // more: all of the lift inside 115 mm, none at 265 mm, and `eased` of that.
        const fadeR = minClearR + 0.15;
        const nearT = Math.max(0, Math.min(1, (fadeR - distXZ) / (fadeR - minClearR)));
        // And it is shed evenly with the ease's own share over its last two fifths (`weight` from 0.6 on), not
        // all at once where the hand leaves the glass behind (54 mm of lift in one step, 67.6 mm of the
        // wrist), and not from the ease's half on either: under a shuffle his forearm is still over the glass
        // there, the guard of the standing glass turns his elbow on one step and the wrist goes 71.7 mm.
        const shed = Math.max(0, Math.min(1, 2.5 * (1 - weight)));
        const ask = Math.max(0, Math.min(1, eased)) * Math.min(nearT * nearT * (3 - 2 * nearT), shed);
        const lift = Math.max(0, minClearY - _pHold.y) * ask;
        if (lift <= 1e-5) return;
        _vTargetHandP.copy(_pHand);
        _vTargetHandP.y += lift;
        solveLeftArm(_vTargetHandP);
        upper.updateMatrixWorld(true);
        return;
      }
      const needsClear = distXZ < minClearR && _pHold.y < minClearY;
      if (!needsClear && arc <= 1e-4) return;
      _vTargetHandP.copy(_pHand);
      // Smoothly lift up and outward (+X, toward Sal's left away from the glass) over the glass.
      const liftY = Math.max(0, minClearY - _pHold.y) + 0.055 * arc;
      const pushR = Math.max(0, minClearR - distXZ);
      if (pushR > 0) {
        if (distXZ > 1e-4) {
          _vTargetHandP.x += (dx / distXZ) * pushR;
          _vTargetHandP.z += (dz / distXZ) * pushR;
        } else {
          _vTargetHandP.x += pushR;
        }
      }
      _vTargetHandP.y += liftY;
      solveLeftArm(_vTargetHandP);
      upper.updateMatrixWorld(true);
    },
    poseRightClear(pl: number, lift: number, have: number): void {
      if (!upperR || !foreR || !handR || !(have > 0)) return;
      upperR.getWorldPosition(_pSh);
      foreR.getWorldPosition(_pClearEl);
      handR.getWorldPosition(_pHandOrig);
      handR.getWorldQuaternion(_qHandOrig);
      _vTargetHandP.copy(_pHandOrig);
      _vTargetHandP.y += lift;
      solveRightArm(_vTargetHandP, pl);
      upperR.updateMatrixWorld(true);
      if (have < 1) {
        // The swivel back: the elbow as it came and as it is solved, each seen across the line from shoulder to hand.
        handR.getWorldPosition(_vClearAxis).sub(_pSh);
        if (_vClearAxis.lengthSq() > 1e-8) {
          _vClearAxis.normalize();
          _vClearWas.subVectors(_pClearEl, _pSh);
          _vClearWas.addScaledVector(_vClearAxis, -_vClearWas.dot(_vClearAxis));
          foreR.getWorldPosition(_vClearNow).sub(_pSh);
          _vClearNow.addScaledVector(_vClearAxis, -_vClearNow.dot(_vClearAxis));
          if (_vClearWas.lengthSq() > 1e-8 && _vClearNow.lengthSq() > 1e-8) {
            const angle = Math.atan2(_vClearAxis.dot(_vClearCross.crossVectors(_vClearNow, _vClearWas)), _vClearNow.dot(_vClearWas));
            _qClearTurn.setFromAxisAngle(_vClearAxis, angle * (1 - have));
            upperR.parent!.getWorldQuaternion(_qParent);
            upperR.getWorldQuaternion(_qClearNow);
            upperR.quaternion.copy(_qParent).invert().multiply(_qClearTurn).multiply(_qClearNow);
            upperR.updateMatrixWorld(true);
          }
        }
      }
      handR.parent!.getWorldQuaternion(_qParent);
      handR.quaternion.copy(_qParent).invert().multiply(_qHandOrig);
      upperR.updateMatrixWorld(true);
    },
    clearRightStandingProps(world: SipWorld, onWay?: readonly { id: string; kind: string; p: readonly number[]; q: readonly number[] }[], did?: RightClear, watch?: RightWatch): boolean {
      if (did) {
        did.pl = -1;
        did.lift = 0;
        did.pen = 0;
      }
      if (!upperR || !foreR || !handR || handRPacks.length === 0) return false;
      const list = world.things?.list;
      if (!list) return false;

      // Exact convex bone-sphere AABB broadphase for Sal's right forearm+cuff+hand (~1 us, zero skeleton.update()).
      computePacksAABB(handRPacks, _aabbScratch);
      const aMinX = _aabbScratch[0]!, aMaxX = _aabbScratch[1]!;
      const aMinY = _aabbScratch[2]!, aMaxY = _aabbScratch[3]!;
      const aMinZ = _aabbScratch[4]!, aMaxZ = _aabbScratch[5]!;

      const MARGIN = RIGHT_CLEAR_CUSHION_M; // 2.5 mm safety cushion outside physical prop bounds
      const rollR = ROLL_RAD + MARGIN;
      const rollHY = ROLL_HALF_H + MARGIN;
      const stackHX = STACK_HALF_X + MARGIN;
      const stackHY = STACK_HALF_Y + MARGIN;
      const stackHZ = STACK_HALF_Z + MARGIN;
      const stackBoundR = Math.hypot(stackHX, stackHZ);

      let roll: Thing | undefined;
      nearStacksScratch.length = 0;
      let minX = Infinity, maxX = -Infinity;
      let minY = Infinity, maxY = -Infinity;
      let minZ = Infinity, maxZ = -Infinity;

      const nStanding = list.length;
      const nAll = nStanding + (onWay ? onWay.length : 0);
      for (let i = 0; i < nAll; i++) {
        const t = (i < nStanding ? list[i]! : onWay![i - nStanding]!) as Thing;
        if (i < nStanding && t.where !== "table") continue;
        if (t.id === "roll.Sal.0") {
          const px = t.p[0], py = t.p[1], pz = t.p[2];
          if (
            aMaxX < px - rollR || aMinX > px + rollR ||
            aMaxY < py - rollHY || aMinY > py + rollHY ||
            aMaxZ < pz - rollR || aMinZ > pz + rollR
          ) continue;
          roll = t;
          if (px - rollR < minX) minX = px - rollR;
          if (px + rollR > maxX) maxX = px + rollR;
          if (py - rollHY < minY) minY = py - rollHY;
          if (py + rollHY > maxY) maxY = py + rollHY;
          if (pz - rollR < minZ) minZ = pz - rollR;
          if (pz + rollR > maxZ) maxZ = pz + rollR;
        } else if (t.id.startsWith("stack.Sal.") || (t.kind === "stack" && t.p[0] >= SALS_PLACE.x0 && t.p[0] <= SALS_PLACE.x1 && t.p[2] >= SALS_PLACE.z0 && t.p[2] <= SALS_PLACE.z1)) {
          // A stack of his wherever it stands, and a stack he has won (it keeps the other man's id) standing in
          // his stacks' place (the lead's B3077 (2), B3169 (3)).
          const px = t.p[0], py = t.p[1], pz = t.p[2];
          if (
            aMaxX < px - stackBoundR || aMinX > px + stackBoundR ||
            aMaxY < py - stackHY || aMinY > py + stackHY ||
            aMaxZ < pz - stackBoundR || aMinZ > pz + stackBoundR
          ) continue;
          nearStacksScratch.push(t);
          if (px - stackBoundR < minX) minX = px - stackBoundR;
          if (px + stackBoundR > maxX) maxX = px + stackBoundR;
          if (py - stackHY < minY) minY = py - stackHY;
          if (py + stackHY > maxY) maxY = py + stackHY;
          if (pz - stackBoundR < minZ) minZ = pz - stackBoundR;
          if (pz + stackBoundR > maxZ) maxZ = pz + stackBoundR;
        }
      }
      const nStacks = nearStacksScratch.length;

      // The watched things near his arm by the same rule, lowest first, and the box of the read and the watched
      // together. His roll on a way would be read in place of his roll standing, so it is never only watched.
      let nWatch = 0;
      let wMinX = minX, wMaxX = maxX;
      let wMinY = minY, wMaxY = maxY;
      let wMinZ = minZ, wMaxZ = maxZ;
      if (watch) {
        watchNearScratch.length = 0;
        watchAtScratch.length = 0;
        for (let j = watch.from; j < watch.first; j++) {
          const t = watch.things[j]! as Thing;
          if (t.id === "roll.Sal.0") {
            watch.first = j;
            break;
          }
          if (!(t.id.startsWith("stack.Sal.") || (t.kind === "stack" && t.p[0] >= SALS_PLACE.x0 && t.p[0] <= SALS_PLACE.x1 && t.p[2] >= SALS_PLACE.z0 && t.p[2] <= SALS_PLACE.z1))) continue;
          const px = t.p[0], py = t.p[1], pz = t.p[2];
          if (
            aMaxX < px - stackBoundR || aMinX > px + stackBoundR ||
            aMaxY < py - stackHY || aMinY > py + stackHY ||
            aMaxZ < pz - stackBoundR || aMinZ > pz + stackBoundR
          ) continue;
          watchNearScratch.push(t);
          watchAtScratch.push(j);
          if (px - stackBoundR < wMinX) wMinX = px - stackBoundR;
          if (px + stackBoundR > wMaxX) wMaxX = px + stackBoundR;
          if (py - stackHY < wMinY) wMinY = py - stackHY;
          if (py + stackHY > wMaxY) wMaxY = py + stackHY;
          if (pz - stackBoundR < wMinZ) wMinZ = pz - stackBoundR;
          if (pz + stackBoundR > wMaxZ) wMaxZ = pz + stackBoundR;
        }
        nWatch = watchNearScratch.length;
        while (_watchInvPool.length < nWatch) _watchInvPool.push(new THREE.Quaternion());
        for (let wi = 0; wi < nWatch; wi++) {
          const s = watchNearScratch[wi]!;
          _watchInvPool[wi]!.set(s.q[0], s.q[1], s.q[2], s.q[3]).invert();
        }
      }
      const watchLow = nWatch > 0 ? watchAtScratch[0]! : 0;
      if (!roll && nStacks === 0) {
        // Nothing is measured as the things are; with a watched thing near, a measure would be made.
        if (nWatch > 0 && watchLow < watch!.first) watch!.first = watchLow;
        return false;
      }

      if (roll) _qRollInv.set(roll.q[0], roll.q[1], roll.q[2], roll.q[3]).invert();
      while (_stackInvPool.length < nStacks) _stackInvPool.push(new THREE.Quaternion());
      for (let si = 0; si < nStacks; si++) {
        const s = nearStacksScratch[si]!;
        _stackInvPool[si]!.set(s.q[0], s.q[1], s.q[2], s.q[3]).invert();
      }

      // How deep the deepest point of his right arm's skin stands in the roll or a stack. `anyIn`: what a try
      // of the elbow or of the lift asks, which is only whether any point is still inside; it gets the first
      // one found, and no more points are placed. The tries that found him still in measured every point to
      // the end for a depth nobody read (the lead's B3371, B3712: 0.238 ms a draw in the dearest 1,000 ticks
      // of seed 2's night, film). The first measure of a call is made whole: its depth is `did.pen`.
      // The lowest watched thing under `seen` that holds the point, by the stacks' own test; else `seen`.
      const watchedAt = (wx: number, wy: number, wz: number, seen: number): number => {
        for (let wi = 0; wi < nWatch; wi++) {
          if (watchAtScratch[wi]! >= seen) break;
          const s = watchNearScratch[wi]!;
          if (Math.abs(wy - s.p[1]) >= stackHY) continue;
          _vLocalProp.set(wx - s.p[0], wy - s.p[1], wz - s.p[2]).applyQuaternion(_watchInvPool[wi]!);
          if (stackHX - Math.abs(_vLocalProp.x) <= 0) continue;
          if (stackHY - Math.abs(_vLocalProp.y) <= 0) continue;
          if (stackHZ - Math.abs(_vLocalProp.z) <= 0) continue;
          return watchAtScratch[wi]!;
        }
        return seen;
      };
      // Whether a read thing holds the point, by the measure's own tests (asked only of a point the measure
      // leaves out as outside the read things' box, which it would reach with a watched thing read).
      const readHolds = (wx: number, wy: number, wz: number): boolean => {
        if (roll) {
          _vLocalProp.set(wx - roll.p[0], wy - roll.p[1], wz - roll.p[2]).applyQuaternion(_qRollInv);
          if (rollHY - Math.abs(_vLocalProp.y) > 0 && rollR - Math.hypot(_vLocalProp.x, _vLocalProp.z) > 0) return true;
        }
        for (let si = 0; si < nStacks; si++) {
          const s = nearStacksScratch[si]!;
          if (Math.abs(wy - s.p[1]) >= stackHY) continue;
          _vLocalProp.set(wx - s.p[0], wy - s.p[1], wz - s.p[2]).applyQuaternion(_stackInvPool[si]!);
          if (stackHX - Math.abs(_vLocalProp.x) <= 0) continue;
          if (stackHY - Math.abs(_vLocalProp.y) <= 0) continue;
          if (stackHZ - Math.abs(_vLocalProp.z) <= 0) continue;
          return true;
        }
        return false;
      };
      const measurePen = (anyIn = false): number => {
        let maxPen = 0;
        // The lowest watched thing that could change this measure were it read. It counts only for a measure
        // that finds no point in: one that finds a point in finds it with a thing more.
        let seen = nWatch > 0 ? watch!.first : 0;
        for (let pi = 0; pi < handRPacks.length; pi++) {
          const p = handRPacks[pi]!;
          computePackAABB(p, _packAabbScratch);
          let packRead = true;
          if (
            _packAabbScratch[1]! < minX || _packAabbScratch[0]! > maxX ||
            _packAabbScratch[3]! < minY || _packAabbScratch[2]! > maxY ||
            _packAabbScratch[5]! < minZ || _packAabbScratch[4]! > maxZ
          ) {
            if (
              nWatch === 0 || seen <= watchLow ||
              _packAabbScratch[1]! < wMinX || _packAabbScratch[0]! > wMaxX ||
              _packAabbScratch[3]! < wMinY || _packAabbScratch[2]! > wMaxY ||
              _packAabbScratch[5]! < wMinZ || _packAabbScratch[4]! > wMaxZ
            ) continue;
            packRead = false;
          }
          updatePackWorldBoneMats(p);
          const count = p.count;
          const bp = p.bindPos;
          const jOff = p.jOff;
          const wts = p.wts;
          const wm = p.worldBoneMats;
          for (let k = 0; k < count; k++) {
            const p3 = k * 3;
            const px = bp[p3]!, py = bp[p3 + 1]!, pz = bp[p3 + 2]!;
            const k4 = k * 4;
            let wx = 0, wy = 0, wz = 0;
            const w0 = wts[k4]!;
            if (w0 > 0) {
              const o = jOff[k4]!;
              wx += w0 * (wm[o]! * px + wm[o + 4]! * py + wm[o + 8]! * pz + wm[o + 12]!);
              wy += w0 * (wm[o + 1]! * px + wm[o + 5]! * py + wm[o + 9]! * pz + wm[o + 13]!);
              wz += w0 * (wm[o + 2]! * px + wm[o + 6]! * py + wm[o + 10]! * pz + wm[o + 14]!);
            }
            const w1 = wts[k4 + 1]!;
            if (w1 > 0) {
              const o = jOff[k4 + 1]!;
              wx += w1 * (wm[o]! * px + wm[o + 4]! * py + wm[o + 8]! * pz + wm[o + 12]!);
              wy += w1 * (wm[o + 1]! * px + wm[o + 5]! * py + wm[o + 9]! * pz + wm[o + 13]!);
              wz += w1 * (wm[o + 2]! * px + wm[o + 6]! * py + wm[o + 10]! * pz + wm[o + 14]!);
            }
            const w2 = wts[k4 + 2]!;
            if (w2 > 0) {
              const o = jOff[k4 + 2]!;
              wx += w2 * (wm[o]! * px + wm[o + 4]! * py + wm[o + 8]! * pz + wm[o + 12]!);
              wy += w2 * (wm[o + 1]! * px + wm[o + 5]! * py + wm[o + 9]! * pz + wm[o + 13]!);
              wz += w2 * (wm[o + 2]! * px + wm[o + 6]! * py + wm[o + 10]! * pz + wm[o + 14]!);
            }
            const w3 = wts[k4 + 3]!;
            if (w3 > 0) {
              const o = jOff[k4 + 3]!;
              wx += w3 * (wm[o]! * px + wm[o + 4]! * py + wm[o + 8]! * pz + wm[o + 12]!);
              wy += w3 * (wm[o + 1]! * px + wm[o + 5]! * py + wm[o + 9]! * pz + wm[o + 13]!);
              wz += w3 * (wm[o + 2]! * px + wm[o + 6]! * py + wm[o + 10]! * pz + wm[o + 14]!);
            }
            if (!packRead || wx < minX || wx > maxX || wy < minY || wy > maxY || wz < minZ || wz > maxZ) {
              // Not read as the things are. With a watched thing read the box is wider and it may be.
              if (nWatch === 0 || seen <= watchLow) continue;
              if (wx < wMinX || wx > wMaxX || wy < wMinY || wy > wMaxY || wz < wMinZ || wz > wMaxZ) continue;
              if (readHolds(wx, wy, wz)) seen = watchLow;
              else seen = watchedAt(wx, wy, wz, seen);
              continue;
            }
            if (nWatch > 0 && seen > watchLow) seen = watchedAt(wx, wy, wz, seen);
            if (roll) {
              _vLocalProp.set(wx - roll.p[0], wy - roll.p[1], wz - roll.p[2]).applyQuaternion(_qRollInv);
              const penY = rollHY - Math.abs(_vLocalProp.y);
              if (penY > 0) {
                const penR = rollR - Math.hypot(_vLocalProp.x, _vLocalProp.z);
                if (penR > 0) {
                  const pen = penY < penR ? penY : penR;
                  if (anyIn) return pen;
                  if (pen > maxPen) maxPen = pen;
                }
              }
            }
            for (let si = 0; si < nStacks; si++) {
              const s = nearStacksScratch[si]!;
              if (Math.abs(wy - s.p[1]) >= stackHY) continue;
              _vLocalProp.set(wx - s.p[0], wy - s.p[1], wz - s.p[2]).applyQuaternion(_stackInvPool[si]!);
              const qx = stackHX - Math.abs(_vLocalProp.x);
              if (qx <= 0) continue;
              const qy = stackHY - Math.abs(_vLocalProp.y);
              if (qy <= 0) continue;
              const qz = stackHZ - Math.abs(_vLocalProp.z);
              if (qz <= 0) continue;
              const pen = qx < qy ? (qx < qz ? qx : qz) : (qy < qz ? qy : qz);
              if (anyIn) return pen;
              if (pen > maxPen) maxPen = pen;
            }
          }
        }
        if (nWatch > 0 && maxPen <= 0 && seen < watch!.first) watch!.first = seen;
        return maxPen;
      };

      const initPen = measurePen();
      if (initPen <= 0) return false;
      if (did) {
        did.pen = initPen;
        if (did.only) return true;
      }

      // Save original right-arm pose & exact hand_R world pose so Stage 1 keeps hand_R at 0.00 mm drift.
      _qUpperOrig.copy(upperR.quaternion);
      _qForeOrig.copy(foreR.quaternion);
      _qHandLocalOrig.copy(handR.quaternion);
      handR.getWorldPosition(_pHandOrig);
      handR.getWorldQuaternion(_qHandOrig);

      const applySwivel = (pl: number): number => {
        upperR.quaternion.copy(_qUpperOrig);
        foreR.quaternion.copy(_qForeOrig);
        handR.quaternion.copy(_qHandLocalOrig);
        upperR.updateMatrixWorld(true);
        solveRightArm(_pHandOrig, pl);
        handR.parent!.getWorldQuaternion(_qParent);
        handR.quaternion.copy(_qParent).invert().multiply(_qHandOrig);
        upperR.updateMatrixWorld(true);
        return measurePen(true);
      };

      // Stage 1: minimal elbow swivel keeping hand_R at exact original world pose (0.00 mm drift).
      if (applySwivel(1.0) <= 0) {
        let lo = 0;
        let hi = 1.0;
        for (let iter = 0; iter < 6; iter++) {
          const mid = (lo + hi) * 0.5;
          if (applySwivel(mid) <= 0) hi = mid;
          else lo = mid;
        }
        applySwivel(hi);
        if (did) did.pl = hi;
        return true;
      }

      // Stage 2 fallback (only if full elbow swivel still leaves penetration): lift hand_R minimally in +Y.
      let lift = 0.006;
      for (let iter = 0; iter < 8; iter++) {
        upperR.quaternion.copy(_qUpperOrig);
        foreR.quaternion.copy(_qForeOrig);
        handR.quaternion.copy(_qHandLocalOrig);
        upperR.updateMatrixWorld(true);
        _vTargetHandP.copy(_pHandOrig);
        _vTargetHandP.y += lift;
        solveRightArm(_vTargetHandP, 1.0);
        handR.parent!.getWorldQuaternion(_qParent);
        handR.quaternion.copy(_qParent).invert().multiply(_qHandOrig);
        upperR.updateMatrixWorld(true);
        if (did) {
          did.pl = 1.0;
          did.lift = lift;
        }
        if (measurePen(true) <= 0) break;
        lift += 0.008;
      }
      return true;
    },
  };
};
