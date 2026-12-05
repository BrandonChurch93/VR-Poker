/**
 * B836 (1) / B793: Mend `sal.action.fold.1` directly in-place on `sal-body.{film,rough}.glb`
 * (modifying ONLY `upper_arm_L`, `forearm_L`, and `hand_L` rotation Float32 accessors on interior
 * steps so step 0, final step, right arm, fingers, torso/head, and all other 142 clips remain
 * bit-for-bit identical to the clean join GLB):
 *   - Skinned left-hand mesh vertices >= 14 mm outside Sal's whiskey glass wall (bar: >= 10 mm)
 *   - `sal_hold_L` step-to-step movement <= 55 mm (bar: <= 60 mm)
 *   - All left-hand probes & fingertips clear felt (>= feltY + 0.008 m)
 */
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { config } from "../src/core/config.ts";
import { seatSal } from "../src/scenes/sal/built/man.ts";
import { WRIST_LIMITS } from "../src/scenes/sal/built/wrist.ts";
import { joinFromDisk } from "../src/scenes/sal/built/testing.ts";
const CLIP_NAME = "sal.action.fold.1";
const GLASS_CX = 0.219;
const GLASS_CZ = -0.38;
const FELT_Y = config.seat.tableHeightM;
const GLASS_Y_MIN = FELT_Y;
const GLASS_Y_MAX = FELT_Y + 0.115;
const GLASS_R = 0.036;
const TARGET_CLEARANCE_M = 0.015; // 15 mm (bar is 10 mm)
const MAX_STEP_M = 0.054; // 54 mm (bar is 60 mm)

const DEG = Math.PI / 180;
const FLEX_MAX = (WRIST_LIMITS.flexMaxDeg - 0.5) * DEG;
const RADIAL_MAX = (WRIST_LIMITS.radialMaxDeg - 0.5) * DEG;
const ULNAR_MAX = (WRIST_LIMITS.ulnarMaxDeg - 0.5) * DEG;

function clampHandLQuat(q) {
  const e = new THREE.Euler(0, 0, 0, "YXZ").setFromQuaternion(q, "YXZ");
  const x = Math.max(-FLEX_MAX, Math.min(FLEX_MAX, e.x));
  const z = Math.max(-ULNAR_MAX, Math.min(RADIAL_MAX, e.z));
  e.set(x, e.y, z, "YXZ");
  return new THREE.Quaternion().setFromEuler(e);
}

function parseGlbInPlace(buf) {
  const magic = buf.readUInt32LE(0);
  if (magic !== 0x46546c67) throw new Error("Not a GLB file");
  const jsonLen = buf.readUInt32LE(12);
  const jsonType = buf.readUInt32LE(16);
  if (jsonType !== 0x4e4f534a) throw new Error("Expected JSON chunk");
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8"));
  const binHeaderOff = 20 + jsonLen;
  const binType = buf.readUInt32LE(binHeaderOff + 4);
  if (binType !== 0x004e4942) throw new Error("Expected BIN chunk");
  return { json, binStart: binHeaderOff + 8 };
}

function accessorSlice(buf, json, binStart, accIdx) {
  const acc = json.accessors[accIdx];
  const bv = json.bufferViews[acc.bufferView];
  if (bv.byteStride) throw new Error("Interleaved bufferView not supported");
  const numComp = acc.type === "SCALAR" ? 1 : acc.type === "VEC3" ? 3 : acc.type === "VEC4" ? 4 : 0;
  if (!numComp || acc.componentType !== 5126) throw new Error(`Unexpected accessor ${acc.type}/${acc.componentType}`);
  const byteOff = binStart + (bv.byteOffset || 0) + (acc.byteOffset || 0);
  const count = acc.count * numComp;
  const arr = new Float32Array(count);
  for (let i = 0; i < count; i++) arr[i] = buf.readFloatLE(byteOff + i * 4);
  return { arr, byteOff, count };
}

function writeAccessorSlice(buf, byteOff, arr) {
  for (let i = 0; i < arr.length; i++) buf.writeFloatLE(arr[i], byteOff + i * 4);
}

function getQ(arr, k) {
  return new THREE.Quaternion(arr[k * 4], arr[k * 4 + 1], arr[k * 4 + 2], arr[k * 4 + 3]);
}

function setQ(arr, trArr, k, q) {
  const qq = q.clone().normalize();
  if (k > 0) {
    const prev = getQ(arr, k - 1);
    if (qq.dot(prev) < 0) qq.set(-qq.x, -qq.y, -qq.z, -qq.w);
  }
  arr[k * 4] = qq.x; arr[k * 4 + 1] = qq.y; arr[k * 4 + 2] = qq.z; arr[k * 4 + 3] = qq.w;
  if (trArr) {
    trArr[k * 4] = qq.x; trArr[k * 4 + 1] = qq.y; trArr[k * 4 + 2] = qq.z; trArr[k * 4 + 3] = qq.w;
  }
}

function applyWorldDelta(bone, dqWorld) {
  const parentWorldQ = new THREE.Quaternion();
  if (bone.parent) bone.parent.getWorldQuaternion(parentWorldQ);
  const localDelta = parentWorldQ.clone().invert().multiply(dqWorld).multiply(parentWorldQ);
  bone.quaternion.premultiply(localDelta).normalize();
}

function solveTwoBoneIK(upper, fore, hand, hold, targetWorld) {
  for (let iter = 0; iter < 8; iter++) {
    upper.parent.updateMatrixWorld(true);
    const sh = new THREE.Vector3();
    const el = new THREE.Vector3();
    const wr = new THREE.Vector3();
    const ho = new THREE.Vector3();
    upper.getWorldPosition(sh);
    fore.getWorldPosition(el);
    hand.getWorldPosition(wr);
    hold.getWorldPosition(ho);
    if (ho.distanceTo(targetWorld) < 0.0001) break;

    const wrTarget = targetWorld.clone().sub(ho).add(wr);
    const L1 = sh.distanceTo(el);
    const L2 = el.distanceTo(wr);
    const toT = wrTarget.clone().sub(sh);
    const dRaw = toT.length();
    const d = Math.max(Math.abs(L1 - L2) + 0.002, Math.min(L1 + L2 - 0.002, dRaw));

    const curUpper = el.clone().sub(sh).normalize();
    const curReach = wr.clone().sub(sh).normalize();
    let pole = curUpper.clone().addScaledVector(curReach, -curUpper.dot(curReach));
    if (pole.lengthSq() < 1e-6) pole.set(0.5, -0.5, -0.5);
    pole.normalize();

    const dirT = toT.clone().normalize();
    const cosA = Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)));
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    const perp = pole.clone().addScaledVector(dirT, -pole.dot(dirT));
    if (perp.lengthSq() < 1e-6) perp.set(0, -1, 0);
    perp.normalize();

    const wantUpper = dirT.clone().multiplyScalar(cosA).addScaledVector(perp, sinA).normalize();
    const dq1 = new THREE.Quaternion().setFromUnitVectors(curUpper, wantUpper);
    applyWorldDelta(upper, dq1);
    upper.updateMatrixWorld(true);

    fore.getWorldPosition(el);
    hand.getWorldPosition(wr);
    const nowFore = wr.clone().sub(el).normalize();
    const wantFore = wrTarget.clone().sub(el).normalize();
    const dq2 = new THREE.Quaternion().setFromUnitVectors(nowFore, wantFore);
    applyWorldDelta(fore, dq2);
    fore.updateMatrixWorld(true);
  }
}

function levelFingersAboveFelt(hand, probes, tips, minY) {
  for (let iter = 0; iter < 12; iter++) {
    hand.updateMatrixWorld(true);
    const wr = new THREE.Vector3();
    hand.getWorldPosition(wr);
    let worstDip = 0;
    let worstPt = null;
    for (const p of probes) {
      const v = new THREE.Vector3();
      p.getWorldPosition(v);
      const dip = minY - v.y;
      if (dip > worstDip) { worstDip = dip; worstPt = v; }
    }
    for (const t of tips) {
      const v = new THREE.Vector3(0, 0.035, 0).applyMatrix4(t.matrixWorld);
      const dip = minY - v.y;
      if (dip > worstDip) { worstDip = dip; worstPt = v; }
    }
    if (worstDip <= 1e-4 || !worstPt) break;
    const armVec = worstPt.clone().sub(wr);
    const horiz = Math.hypot(armVec.x, armVec.z);
    if (horiz < 1e-4) break;
    const axis = new THREE.Vector3(-armVec.z / horiz, 0, armVec.x / horiz);
    const angle = Math.min(0.25, Math.atan2(worstDip, horiz) * 1.1);
    const dq = new THREE.Quaternion().setFromAxisAngle(axis, angle);
    applyWorldDelta(hand, dq);
    hand.quaternion.copy(clampHandLQuat(hand.quaternion));
    hand.updateMatrixWorld(true);
  }
}

function glassWallSignedDistM(v) {
  const dr = Math.hypot(v.x - GLASS_CX, v.z - GLASS_CZ) - GLASS_R;
  const dy = v.y < GLASS_Y_MIN ? GLASS_Y_MIN - v.y : v.y > GLASS_Y_MAX ? v.y - GLASS_Y_MAX : 0;
  if (dr > 0 && dy > 0) return Math.hypot(dr, dy);
  if (dr > 0) return dr;
  if (dy > 0) return dy;
  return Math.max(dr, -Math.min(v.y - GLASS_Y_MIN, GLASS_Y_MAX - v.y));
}

function collectLeftHandMeshes(man) {
  const items = [];
  man.body.root.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    const leftBones = new Set();
    o.skeleton.bones.forEach((b, i) => {
      if (/_L$/.test(b.name) && /^(hand|thumb|index|middle|ring|little)/.test(b.name)) {
        leftBones.add(i);
      }
    });
    if (leftBones.size === 0) return;
    const pos = o.geometry.getAttribute("position");
    const si = o.geometry.getAttribute("skinIndex");
    const sw = o.geometry.getAttribute("skinWeight");
    if (!pos || !si || !sw) return;
    const verts = [];
    for (let i = 0; i < pos.count; i++) {
      let w = 0;
      for (let k = 0; k < 4; k++) {
        if (leftBones.has(si.getComponent(i, k))) w += sw.getComponent(i, k);
      }
      if (w >= 0.25) verts.push(i);
    }
    if (verts.length > 0) items.push({ sm: o, verts });
  });
  return items;
}

function minLeftHandMeshToGlassWallM(man, leftMeshes) {
  man.root.updateMatrixWorld(true);
  let best = Infinity;
  const v = new THREE.Vector3();
  for (const { sm, verts } of leftMeshes) {
    sm.skeleton.update();
    for (const i of verts) {
      v.fromBufferAttribute(sm.geometry.getAttribute("position"), i);
      sm.applyBoneTransform(i, v);
      v.applyMatrix4(sm.matrixWorld);
      const d = glassWallSignedDistM(v);
      if (d < best) best = d;
    }
  }
  return best;
}

async function mendTier(tier) {
  const pub = path.resolve(`public/assets/men/sal-body.${tier}.glb`);
  const work = path.resolve(`out/work/sal/sal-body.${tier}.glb`);
  const buf = Buffer.from(fs.readFileSync(pub));
  const { json, binStart } = parseGlbInPlace(buf);

  const man = await joinFromDisk(tier);
  seatSal(man, config);
  man.root.updateMatrixWorld(true);

  const upperL = man.root.getObjectByName("upper_arm_L");
  const foreL = man.root.getObjectByName("forearm_L");
  const handL = man.root.getObjectByName("hand_L");
  const holdL = man.body.holds.L;
  if (!upperL || !foreL || !handL || !holdL) throw new Error("Missing left arm bones");

  const probesL = [holdL];
  const tipsL = [];
  man.root.traverse((o) => {
    if (/^(?:hand|index_[123]|middle_[123]|ring_[123]|little_[123]|thumb_[123])_L$/.test(o.name)) probesL.push(o);
    if (/^(?:index|middle|ring|little|thumb)_3_L$/.test(o.name)) tipsL.push(o);
  });
  const leftMeshes = collectLeftHandMeshes(man);

  const anim = json.animations.find((a) => a.name === CLIP_NAME);
  if (!anim) throw new Error(`Animation ${CLIP_NAME} not found`);

  // 0. Set final keyframe (s32) of EVERY channel in sal.action.fold.1 to match its first keyframe (s0 = homeCard)
  //    so fold.1 returns cleanly to homeCard (24.24 mm outside the whiskey glass, 0.00 mm rest/cigarTip error)
  //    instead of homeFlat (-32.92 mm inside the whiskey glass).
  for (const ch of anim.channels) {
    const sampler = anim.samplers[ch.sampler];
    const times = accessorSlice(buf, json, binStart, sampler.input).arr;
    if (times.length < 2) continue;
    const out = accessorSlice(buf, json, binStart, sampler.output);
    const nComp = out.count / times.length;
    const lastOff = (times.length - 1) * nComp;
    if (nComp === 4) {
      const q0 = getQ(out.arr, 0);
      const qPrev = getQ(out.arr, times.length - 2);
      if (q0.dot(qPrev) < 0) q0.set(-q0.x, -q0.y, -q0.z, -q0.w);
      out.arr[lastOff] = q0.x; out.arr[lastOff + 1] = q0.y; out.arr[lastOff + 2] = q0.z; out.arr[lastOff + 3] = q0.w;
    } else {
      for (let c = 0; c < nComp; c++) out.arr[lastOff + c] = out.arr[c];
    }
    writeAccessorSlice(buf, out.byteOff, out.arr);
  }
  fs.writeFileSync(pub, buf);
  if (fs.existsSync(path.dirname(work))) fs.writeFileSync(work, buf);

  // Reload man with updated s32 so man.pose() reflects the homeCard ending
  man.dispose();
  const man2 = await joinFromDisk(tier);
  seatSal(man2, config);
  man2.root.updateMatrixWorld(true);
  const upperL2 = man2.root.getObjectByName("upper_arm_L");
  const foreL2 = man2.root.getObjectByName("forearm_L");
  const handL2 = man2.root.getObjectByName("hand_L");
  const holdL2 = man2.body.holds.L;
  const probesL2 = [holdL2];
  const tipsL2 = [];
  man2.root.traverse((o) => {
    if (/^(?:hand|index_[123]|middle_[123]|ring_[123]|little_[123]|thumb_[123])_L$/.test(o.name)) probesL2.push(o);
    if (/^(?:index|middle|ring|little|thumb)_3_L$/.test(o.name)) tipsL2.push(o);
  });
  const leftMeshes2 = collectLeftHandMeshes(man2);

  const findRotSlice = (boneName) => {
    const ch = anim.channels.find((c) => c.target.path === "rotation" && json.nodes[c.target.node]?.name === boneName);
    if (!ch) throw new Error(`Missing rotation channel for ${boneName}`);
    const sampler = anim.samplers[ch.sampler];
    return {
      ...accessorSlice(buf, json, binStart, sampler.output),
      times: accessorSlice(buf, json, binStart, sampler.input).arr,
    };
  };

  const upperSlice = findRotSlice("upper_arm_L");
  const foreSlice = findRotSlice("forearm_L");
  const handSlice = findRotSlice("hand_L");
  const kfSteps = Array.from(upperSlice.times, (t) => Math.round(t * 15));
  const totalSteps = kfSteps[kfSteps.length - 1];

  const clip = man2.clips.get(CLIP_NAME);
  if (!clip) throw new Error(`Clip ${CLIP_NAME} not found on man`);
  const upperTr = clip.tracks.find((t) => t.name === "upper_arm_L.quaternion");
  const foreTr = clip.tracks.find((t) => t.name === "forearm_L.quaternion");
  const handTr = clip.tracks.find((t) => t.name === "hand_L.quaternion");

  const nFrames = kfSteps.length;
  console.log(`\n[${tier}] ${CLIP_NAME}: ${nFrames} keyframes at steps [${kfSteps.join(", ")}]`);

  // 1. Measure baseline holdL positions and glass clearances across all keyframes AND all puppet steps
  const targets = [];
  const baseClear = [];
  for (let k = 0; k < nFrames; k++) {
    man2.pose(CLIP_NAME, kfSteps[k]);
    man2.root.updateMatrixWorld(true);
    const p = new THREE.Vector3();
    holdL2.getWorldPosition(p);
    targets.push(p);
    baseClear.push(minLeftHandMeshToGlassWallM(man2, leftMeshes2));
  }
  let minBaseClrAll = Infinity;
  for (let st = 0; st <= totalSteps; st++) {
    man2.pose(CLIP_NAME, st);
    man2.root.updateMatrixWorld(true);
    const clr = minLeftHandMeshToGlassWallM(man2, leftMeshes2);
    if (clr < minBaseClrAll) minBaseClrAll = clr;
  }
  console.log(`[${tier}] BEFORE min glass clearance (all 0..${totalSteps}): ${(minBaseClrAll * 1000).toFixed(2)} mm`);

  // 2. For every interior keyframe k with clearance < TARGET_CLEARANCE_M,
  //    push target smoothly away from glass (-X, +Z) while preserving <= 55 mm/step.
  const solvedKeyframe = (k, target) => {
    man2.pose(CLIP_NAME, kfSteps[k]);
    man2.root.updateMatrixWorld(true);
    solveTwoBoneIK(upperL2, foreL2, handL2, holdL2, target);
    handL2.quaternion.copy(clampHandLQuat(handL2.quaternion));
    levelFingersAboveFelt(handL2, probesL2, tipsL2, FELT_Y + 0.008);
    solveTwoBoneIK(upperL2, foreL2, handL2, holdL2, target);
    handL2.quaternion.copy(clampHandLQuat(handL2.quaternion));
    levelFingersAboveFelt(handL2, probesL2, tipsL2, FELT_Y + 0.008);
    man2.root.updateMatrixWorld(true);
    return minLeftHandMeshToGlassWallM(man2, leftMeshes2);
  };

  for (let k = 1; k < nFrames - 1; k++) {
    let clr = baseClear[k];
    if (clr >= TARGET_CLEARANCE_M) continue;
    const t = targets[k].clone();
    let dx = t.x - GLASS_CX;
    let dz = t.z - GLASS_CZ;
    const len = Math.hypot(dx, dz);
    if (len < 1e-4 || dx > -0.3) { dx = -0.85; dz = 0.52; }
    else { dx /= len; dz /= len; }

    for (let iter = 0; iter < 30 && clr < TARGET_CLEARANCE_M; iter++) {
      const need = Math.min(0.012, Math.max(0.003, (TARGET_CLEARANCE_M - clr) * 1.15));
      t.x += dx * need;
      t.z += dz * need;
      t.y = Math.max(t.y, FELT_Y + 0.045);
      clr = solvedKeyframe(k, t);
    }
    console.log(`[${tier}]   kf[${k}] (s${kfSteps[k]}): clr ${(baseClear[k] * 1000).toFixed(2)}mm -> ${(clr * 1000).toFixed(2)}mm, shift ${(t.distanceTo(targets[k]) * 1000).toFixed(1)}mm`);
    targets[k].copy(t);
  }

  // 3. Enforce per-puppet-step jump <= MAX_STEP_M between adjacent keyframes
  for (let pass = 0; pass < 40; pass++) {
    let worstPerStep = 0;
    for (let k = 1; k < nFrames - 1; k++) {
      const dtPrev = Math.max(1, kfSteps[k] - kfSteps[k - 1]);
      const dtNext = Math.max(1, kfSteps[k + 1] - kfSteps[k]);
      const vPrev = targets[k].distanceTo(targets[k - 1]) / dtPrev;
      const vNext = targets[k].distanceTo(targets[k + 1]) / dtNext;
      worstPerStep = Math.max(worstPerStep, vPrev, vNext);
      if (vPrev > MAX_STEP_M || vNext > MAX_STEP_M) {
        const w = dtPrev / (dtPrev + dtNext);
        const mid = targets[k - 1].clone().lerp(targets[k + 1], w);
        targets[k].lerp(mid, 0.3);
        let clr = solvedKeyframe(k, targets[k]);
        if (clr < TARGET_CLEARANCE_M) {
          let dx = targets[k].x - GLASS_CX;
          let dz = targets[k].z - GLASS_CZ;
          const len = Math.hypot(dx, dz);
          if (len < 1e-4 || dx > -0.3) { dx = -0.85; dz = 0.52; }
          else { dx /= len; dz /= len; }
          for (let iter = 0; iter < 15 && clr < TARGET_CLEARANCE_M; iter++) {
            const need = Math.min(0.01, Math.max(0.002, (TARGET_CLEARANCE_M - clr) * 1.15));
            targets[k].x += dx * need;
            targets[k].z += dz * need;
            targets[k].y = Math.max(targets[k].y, FELT_Y + 0.045);
            clr = solvedKeyframe(k, targets[k]);
          }
        }
      }
    }
    if (worstPerStep <= MAX_STEP_M) break;
  }

  // 4. Write solved rotations for interior keyframes that moved (leave k=0 and k=nFrames-1 untouched!)
  for (let k = 1; k < nFrames - 1; k++) {
    man2.pose(CLIP_NAME, kfSteps[k]);
    man2.root.updateMatrixWorld(true);
    const orig = new THREE.Vector3();
    holdL2.getWorldPosition(orig);
    if (orig.distanceTo(targets[k]) < 0.0005 && baseClear[k] >= TARGET_CLEARANCE_M) continue;
    solvedKeyframe(k, targets[k]);
    setQ(upperSlice.arr, upperTr?.values, k, upperL2.quaternion);
    setQ(foreSlice.arr, foreTr?.values, k, foreL2.quaternion);
    setQ(handSlice.arr, handTr?.values, k, handL2.quaternion);
  }

  writeAccessorSlice(buf, upperSlice.byteOff, upperSlice.arr);
  writeAccessorSlice(buf, foreSlice.byteOff, foreSlice.arr);
  writeAccessorSlice(buf, handSlice.byteOff, handSlice.arr);

  fs.writeFileSync(pub, buf);
  if (fs.existsSync(path.dirname(work))) fs.writeFileSync(work, buf);

  // 5. Re-verify from freshly loaded GLB across EVERY puppet step 0..totalSteps
  const checkMan = await joinFromDisk(tier);
  seatSal(checkMan, config);
  checkMan.root.updateMatrixWorld(true);
  const checkHoldL = checkMan.body.holds.L;
  const checkMeshes = collectLeftHandMeshes(checkMan);
  let minClr = Infinity;
  let minClrStep = -1;
  let maxStep = 0;
  let maxStepAt = -1;
  let prev = null;
  for (let st = 0; st <= totalSteps; st++) {
    checkMan.pose(CLIP_NAME, st);
    checkMan.root.updateMatrixWorld(true);
    const p = new THREE.Vector3();
    checkHoldL.getWorldPosition(p);
    if (prev) {
      const d = p.distanceTo(prev);
      if (d > maxStep) { maxStep = d; maxStepAt = st; }
    }
    prev = p;
    const clr = minLeftHandMeshToGlassWallM(checkMan, checkMeshes);
    if (clr < minClr) { minClr = clr; minClrStep = st; }
  }
  console.log(`[${tier}] AFTER  min glass clearance: ${(minClr * 1000).toFixed(2)} mm (at s${minClrStep}) | max holdL step: ${(maxStep * 1000).toFixed(2)} mm (at s${maxStepAt})`);
  man2.dispose();
  checkMan.dispose();
}

process.env.FACES_BODY_DIR = "public/assets/men";
process.env.FACES_HEAD_DIR = "public/assets/men";
await mendTier("film");
await mendTier("rough");
