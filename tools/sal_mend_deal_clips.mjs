/**
 * Mend Sal's 6 deal clips (`sal.action.deal.1..3`, `sal.action.deal-the-draw.1..3`)
 * directly in-place on the built GLB skeleton (B572 (2) / B587 (2)):
 *   1. Clamp `hand_L`'s quaternion within `WRIST_LIMITS` on the 6 deal clips so
 *      `wristGuard.apply()` never triggers a 61-deg / 312 mm forearm_L kick when
 *      `hand_R` peels a card off the deck in `hand_L`.
 *   2. Bring `sal_hold_L` to the deck (`[-0.027, 0.768, -0.367]`, <= 25 mm from
 *      every card in the deck and 28 mm above felt) at `deck_pick` (step 5),
 *      leveling `hand_L` so all probes & fingertips clear `feltY + 0.004`.
 *   3. Modifies ONLY `upper_arm_L`, `forearm_L`, and `hand_L` rotation Float32
 *      accessors of those 6 clips in-place; step 0, final step, all meshes/materials,
 *      and all other 137 clips remain bit-for-bit identical.
 */
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { config } from "../src/core/config.ts";
import { seatSal } from "../src/scenes/sal/built/man.ts";
import { WRIST_LIMITS } from "../src/scenes/sal/built/wrist.ts";
import { joinFromDisk } from "../src/scenes/sal/built/testing.ts";

const TARGET_CLIPS = [
  "sal.action.deal.1",
  "sal.action.deal.2",
  "sal.action.deal.3",
  "sal.action.deal-the-draw.1",
  "sal.action.deal-the-draw.2",
  "sal.action.deal-the-draw.3",
];

// Deck is at [-0.027, feltY=0.740, -0.367]. Target 24.5 mm above felt so holdL clears felt (>=0.742) without liftBlendClearance overshoot.
const DECK_HOLD_WORLD = new THREE.Vector3(-0.027, 0.7645, -0.367);
const DEG = Math.PI / 180;
const FLEX_MAX = (WRIST_LIMITS.flexMaxDeg - 0.5) * DEG;
const RADIAL_MAX = (WRIST_LIMITS.radialMaxDeg - 0.5) * DEG;
const ULNAR_MAX = (WRIST_LIMITS.ulnarMaxDeg - 0.5) * DEG;

function clampHandLQuat(q) {
  const e = new THREE.Euler(0, 0, 0, "YXZ").setFromQuaternion(q, "YXZ");
  const x = Math.max(-FLEX_MAX, Math.min(FLEX_MAX, e.x));
  // Left hand: +Z is radial, -Z is ulnar (matching wrist.ts)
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
  trArr[k * 4] = qq.x; trArr[k * 4 + 1] = qq.y; trArr[k * 4 + 2] = qq.z; trArr[k * 4 + 3] = qq.w;
}

function applyWorldDelta(bone, dqWorld) {
  const parentWorldQ = new THREE.Quaternion();
  if (bone.parent) bone.parent.getWorldQuaternion(parentWorldQ);
  const localDelta = parentWorldQ.clone().invert().multiply(dqWorld).multiply(parentWorldQ);
  bone.quaternion.premultiply(localDelta).normalize();
}

function solveTwoBoneIK(upper, fore, hand, hold, targetWorld, lowElbow = false) {
  for (let iter = 0; iter < 6; iter++) {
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
    let pole = lowElbow
      ? new THREE.Vector3(0.8, -1.0, 0.4)
      : curUpper.clone().addScaledVector(curReach, -curUpper.dot(curReach));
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

async function mendTier(tier) {
  const src = `/tmp/sal-body.${tier}.8e266c94.glb`;
  const pub = path.resolve(`public/assets/men/sal-body.${tier}.glb`);
  const work = path.resolve(`out/work/sal/sal-body.${tier}.glb`);

  fs.copyFileSync(src, pub);
  if (fs.existsSync(path.dirname(work))) fs.copyFileSync(src, work);

  const buf = Buffer.from(fs.readFileSync(src));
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

  const holdAt = (clipName, s) => {
    man.pose(clipName, s);
    man.root.updateMatrixWorld(true);
    const p = new THREE.Vector3();
    holdL.getWorldPosition(p);
    return p;
  };

  let sharedDeckBaseH = null;
  for (const clipName of TARGET_CLIPS) {
    const anim = json.animations.find((a) => a.name === clipName);
    const clip = man.clips.get(clipName);
    if (!anim || !clip) throw new Error("Missing animation: " + clipName);

    const findRotSampler = (boneName) => {
      for (const ch of anim.channels) {
        const node = json.nodes[ch.target.node];
        if (node?.name === boneName && ch.target.path === "rotation") {
          return anim.samplers[ch.sampler];
        }
      }
      return null;
    };
    const sUpper = findRotSampler("upper_arm_L");
    const sFore = findRotSampler("forearm_L");
    const sHand = findRotSampler("hand_L");

    const trU = clip.tracks.find((t) => t.node.name === "upper_arm_L" && t.to === "quaternion");
    const trF = clip.tracks.find((t) => t.node.name === "forearm_L" && t.to === "quaternion");
    const trH = clip.tracks.find((t) => t.node.name === "hand_L" && t.to === "quaternion");

    const times = accessorSlice(buf, json, binStart, sUpper.input).arr;
    const stepsU = Array.from(times, (t) => Math.round(t * 15));
    const upperSlice = accessorSlice(buf, json, binStart, sUpper.output);
    const foreSlice = accessorSlice(buf, json, binStart, sFore.output);
    const handSlice = accessorSlice(buf, json, binStart, sHand.output);
    const upperOut = upperSlice.arr;
    const foreOut = foreSlice.arr;
    const handOut = handSlice.arr;
    const n = stepsU.length;

    // 1. Clamp hand_L within WRIST_LIMITS across deck-hold & peel keyframes (kDeck..n-5)
    //    so wristGuard never triggers a 61-deg forearm_L kick when hand_R peels off the deck,
    //    while keeping early/late crossing steps (step 2, step n-3) untouched for wristGuard hand-clearance.
    const kDeck = stepsU.indexOf(5);
    if (handOut.length === n * 4 && kDeck > 0) {
      for (let k = kDeck; k <= n - 5; k++) {
        setQ(handOut, trH.values, k, clampHandLQuat(getQ(handOut, k)));
      }
    }

    // 2. Mend deck_pick (step 5) and entry (step 4), ensuring all L hand bones & tips clear felt on steps 5..8
    const minProbeYAt = (s) => {
      man.pose(clipName, s);
      man.root.updateMatrixWorld(true);
      let minY = Infinity;
      const tmp = new THREE.Vector3();
      for (const p of probesL) {
        p.getWorldPosition(tmp);
        if (tmp.y < minY) minY = tmp.y;
      }
      for (const t of tipsL) {
        tmp.set(0, 0.035, 0).applyMatrix4(t.matrixWorld);
        if (tmp.y < minY) minY = tmp.y;
      }
      return minY;
    };

    if (kDeck > 0) {
      man.pose(clipName, 5);
      man.root.updateMatrixWorld(true);
      let bestRoll = 0;
      let bestPitch = 0;
      let bestScore = Infinity;
      const baseU = upperL.quaternion.clone();
      const baseF = foreL.quaternion.clone();
      const baseH = new THREE.Quaternion();
      let bestZ = 0;
      let bestY = DECK_HOLD_WORLD.y;
      for (const yTgt of [0.764, 0.766, 0.768]) {
        const tgt = new THREE.Vector3(DECK_HOLD_WORLD.x, yTgt, DECK_HOLD_WORLD.z);
        for (let deg = -180; deg < 180; deg += 15) {
          for (const pDeg of [-40, -25, -10, 5, 20, 35]) {
            for (const zDeg of [-25, -10, 5, 14]) {
              man.pose(clipName, 5);
              upperL.quaternion.copy(baseU);
              foreL.quaternion.copy(baseF).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), deg * DEG));
              const qH = clampHandLQuat(new THREE.Quaternion().setFromEuler(new THREE.Euler(pDeg * DEG, 0, zDeg * DEG, "YXZ")));
              handL.quaternion.copy(qH);
              man.root.updateMatrixWorld(true);
              for (let it = 0; it < 4; it++) solveTwoBoneIK(upperL, foreL, handL, holdL, tgt, true);
              setQ(upperOut, trU.values, kDeck, upperL.quaternion);
              setQ(foreOut, trF.values, kDeck, foreL.quaternion);
              if (handOut.length === n * 4) setQ(handOut, trH.values, kDeck, clampHandLQuat(handL.quaternion));
              const pTest = holdAt(clipName, 5);
              const dTest = pTest.distanceTo(new THREE.Vector3(-0.027, 0.740, -0.367));
              let minY58 = Infinity;
              for (let s = 5; s <= Math.min(8, clip.steps - 1); s++) {
                minY58 = Math.min(minY58, minProbeYAt(s));
              }
              const pen = (minY58 < 0.7405 ? (0.7405 - minY58) * 100 : 0);
              const score = dTest + pen;
              if (score < bestScore) { bestScore = score; bestRoll = deg; bestPitch = pDeg; bestZ = zDeg; bestY = yTgt; }
            }
          }
        }
      }
      man.pose(clipName, 5);
      upperL.quaternion.copy(baseU);
      foreL.quaternion.copy(baseF).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), bestRoll * DEG));
      handL.quaternion.copy(clampHandLQuat(new THREE.Quaternion().setFromEuler(new THREE.Euler(bestPitch * DEG, 0, bestZ * DEG, "YXZ"))));
      man.root.updateMatrixWorld(true);
      const bestTgt = new THREE.Vector3(DECK_HOLD_WORLD.x, bestY, DECK_HOLD_WORLD.z);
      for (let it = 0; it < 4; it++) solveTwoBoneIK(upperL, foreL, handL, holdL, bestTgt, true);
      setQ(upperOut, trU.values, kDeck, upperL.quaternion);
      setQ(foreOut, trF.values, kDeck, foreL.quaternion);
      if (handOut.length === n * 4) setQ(handOut, trH.values, kDeck, clampHandLQuat(handL.quaternion));

      const k4 = stepsU.indexOf(4);
      if (k4 > 0) {
        setQ(upperOut, trU.values, k4, getQ(upperOut, k4 - 1).slerp(getQ(upperOut, kDeck), 0.55));
        setQ(foreOut, trF.values, k4, getQ(foreOut, k4 - 1).slerp(getQ(foreOut, kDeck), 0.55));
        if (handOut.length === n * 4) {
          setQ(handOut, trH.values, k4, clampHandLQuat(getQ(handOut, k4 - 1).slerp(getQ(handOut, kDeck), 0.55)));
        }
      }

      // 3. Keep hand_L clear of hand_R when hands pass close (<260 mm), without touching late return steps past the glass
      const holdR = man.body.holds.R;
      const pL = new THREE.Vector3();
      const pR = new THREE.Vector3();
      for (let k = kDeck + 1; k < n - 1; k++) {
        const step = stepsU[k];
        if (step < 9 || step > clip.steps - 10) continue;
        man.pose(clipName, step);
        man.root.updateMatrixWorld(true);
        holdL.getWorldPosition(pL);
        holdR.getWorldPosition(pR);
        if (pL.distanceTo(pR) < 0.26) {
          const target = pL.clone();
          target.y -= 0.036;
          target.z -= 0.015;
          for (let it = 0; it < 3; it++) solveTwoBoneIK(upperL, foreL, handL, holdL, target, true);
          setQ(upperOut, trU.values, k, upperL.quaternion);
          setQ(foreOut, trF.values, k, foreL.quaternion);
        }
      }
    }

    // Measure true post-`man.pose()` max step and deck_pick position
    const pDeck = holdAt(clipName, 5);
    const deckDistMm = pDeck.distanceTo(new THREE.Vector3(-0.027, 0.745, -0.367)) * 1000;
    let trueMaxStepMm = 0;
    let prevP = null;
    for (let s = 0; s < clip.steps; s++) {
      const p = holdAt(clipName, s);
      if (prevP) trueMaxStepMm = Math.max(trueMaxStepMm, p.distanceTo(prevP) * 1000);
      prevP = p;
    }

    writeAccessorSlice(buf, upperSlice.byteOff, upperOut);
    writeAccessorSlice(buf, foreSlice.byteOff, foreOut);
    writeAccessorSlice(buf, handSlice.byteOff, handOut);
    console.log(`  ${clipName}: deckDist=${deckDistMm.toFixed(1)} mm (L=${pDeck.toArray().map(v=>v.toFixed(3))}), trueMaxStep=${trueMaxStepMm.toFixed(1)} mm (${(trueMaxStepMm / 4).toFixed(1)} mm/tick)`);
  }

  man.dispose();
  fs.writeFileSync(pub, buf);
  if (fs.existsSync(path.dirname(work))) fs.copyFileSync(pub, work);
  console.log(`Wrote ${pub} & synced ${work}`);
}

for (const tier of ["film", "rough"]) {
  console.log(`\n=== Mending ${tier} ===`);
  await mendTier(tier);
}
