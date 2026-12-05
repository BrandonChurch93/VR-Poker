// Head-driven clip calibration (B641 / B666): reads the loaded head's cigar tip and lower-face skin ONCE at load
// so tap-ash (`idle.2`), lifted card fan (`look-at-his-cards.1/.3`), and whiskey sip (`sip.1..3`) adapt cleanly to
// whatever head GLB is mounted, with zero per-tick mesh scans and zero handoff discontinuity.
import * as THREE from "three";
import { config as defaultConfig, look, type ShowcaseConfig } from "../../../core/config";
import { emptyWorld } from "../../../core/world";
import type { Body } from "../../../faces/body";
import type { Head } from "../../../faces/head";
import { frameOf } from "../puppet/pose";
import { fanCardPose, salFanHoldAt, salLaysCardsDown } from "../../table/cards";
import { SAL_SIP_GLASS_STEPS, salSipGlassPose } from "../../table/glass";
import { kindOf } from "../../table/kinds";
import { setTable } from "../../table/setup";
import cigarSteps from "./cigar.json";
import type { CigarStepsRow } from "./played";
import { cigarTipNow, cigarTipOf } from "./measure";

const UP = new THREE.Vector3(0, 1, 0);
const RIGHT = new THREE.Vector3(1, 0, 0);

const _about = new THREE.Quaternion();
const _now = new THREE.Quaternion();
const _want = new THREE.Quaternion();
const _parent = new THREE.Quaternion();
const _v = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _m = new THREE.Matrix4();
const _inv = new THREE.Matrix4();
const _s1 = new THREE.Vector3(1, 1, 1);

const smooth01 = (u: number): number => {
  const t = Math.max(0, Math.min(1, u));
  return t * t * (3 - 2 * t);
};

/** Bell window that is strictly 0 at `<= start` and `>= end`, and 1 across `[start + ramp, end - ramp]`. */
const bellWindow = (step: number, start: number, end: number, ramp: number): number => {
  if (step <= start || step >= end) return 0;
  const r = Math.max(1, Math.min(ramp, (end - start) * 0.45));
  const up = smooth01((step - start) / r);
  const dn = smooth01((end - step) / r);
  return Math.min(up, dn);
};

/** Rotate a bone in world space about `axis` by `angle` radians (zero allocations). */
const rotateWorld = (bone: THREE.Object3D, axis: THREE.Vector3, angle: number): void => {
  if (Math.abs(angle) < 1e-6) return;
  _about.setFromAxisAngle(axis, angle);
  bone.getWorldQuaternion(_now);
  _want.copy(_about).multiply(_now);
  if (bone.parent) bone.parent.getWorldQuaternion(_parent);
  else _parent.identity();
  bone.quaternion.copy(_parent.invert()).multiply(_want);
};

type ClipFit = {
  bone: THREE.Object3D;
  axis: THREE.Vector3;
  angle: number;
  start: number;
  end: number;
  ramp: number;
};

export type HeadFit = {
  /** Apply cached head-driven arm adjustment for `(name, step)` in O(1) time. */
  apply: (name: string, step: number) => void;
  /** One-time calibration wall-clock time in ms (for B666 (3) reporting). */
  loadMs: number;
};

const cardCorners = (p: readonly [number, number, number], q: readonly [number, number, number, number], hx: number, hz: number): [number, number, number][] => {
  _q.set(q[0], q[1], q[2], q[3]);
  const out: [number, number, number][] = [[p[0], p[1], p[2]]];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      _v.set(sx * hx, 0, sz * hz).applyQuaternion(_q);
      out.push([p[0] + _v.x, p[1] + _v.y, p[2] + _v.z]);
    }
  }
  return out;
};

/**
 * Calibrate head-relative arm offsets once at load time against the mounted `head`.
 * `poseBase(name, step)` must write the clip's base pose (including wristGuard) without headFit applied.
 */
export const makeHeadFit = (
  root: THREE.Object3D,
  body: Body,
  head: Head,
  clips: ReadonlyMap<string, { steps: number }>,
  poseBase: (name: string, step: number) => void,
  c: ShowcaseConfig = defaultConfig,
): HeadFit => {
  const savedPos = root.position.clone();
  const savedRot = root.rotation.clone();
  const savedScale = root.scale.clone();
  const fr = frameOf("Sal", c);
  root.position.set(fr.seat[0], fr.seat[1], fr.seat[2]);
  root.rotation.set(0, Math.atan2(fr.f[0], fr.f[2]), 0);
  root.scale.set(1, 1, 1);
  root.updateMatrixWorld(true);

  const fits = new Map<string, ClipFit>();
  const armL = body.root.getObjectByName("upper_arm_L");
  const armR = body.root.getObjectByName("upper_arm_R");
  const own = head.own;
  const localTip = cigarTipOf(head);

  // 1. Tap-ash (`sal.action.idle-at-the-table.2`): align cigar tip X with the ashtray's X for any head's cigar offset.
  const idle2Name = "sal.action.idle-at-the-table.2";
  const idle2Clip = clips.get(idle2Name);
  const idle2Cigar = (cigarSteps.performances as Record<string, CigarStepsRow>)[idle2Name];
  if (armR && own && localTip && idle2Clip && idle2Cigar && idle2Clip.steps === idle2Cigar.steps) {
    const ashtrayX = look.smoke.thread.starts[1]![0];
    // Compute the cigar's in-hand matrix at the take step (`idle2Cigar.out`), matching man.ts's `cigarInHand`.
    poseBase(idle2Name, idle2Cigar.out);
    root.updateMatrixWorld(true);
    const cigarRestMat = new THREE.Matrix4().compose(
      new THREE.Vector3(own.rest[0], own.rest[1], own.rest[2]),
      own.restTurn,
      own.restSize,
    );
    const inHandMat = new THREE.Matrix4()
      .copy(body.holds[idle2Cigar.hand].matrixWorld)
      .invert()
      .multiply(own.home.matrixWorld)
      .multiply(cigarRestMat);

    const tipXAt = (step: number, yaw: number): { x: number; d: number } => {
      poseBase(idle2Name, step);
      root.updateMatrixWorld(true);
      rotateWorld(armR, UP, yaw);
      root.updateMatrixWorld(true);
      _m.copy(body.holds[idle2Cigar.hand].matrixWorld).multiply(inHandMat);
      _v.copy(localTip).applyMatrix4(_m);
      const a = look.smoke.thread.starts[1]!;
      return { x: _v.x, d: Math.hypot(_v.x - a[0], _v.y - a[1], _v.z - a[2]) };
    };

    // Find the step closest to the ashtray.
    let bestStep = 20;
    let bestD = Infinity;
    for (let s = 14; s <= 34; s += 2) {
      const r = tipXAt(s, 0);
      if (r.d < bestD) {
        bestD = r.d;
        bestStep = s;
      }
    }
    const base = tipXAt(bestStep, 0);
    if (Math.abs(base.x - ashtrayX) > 0.012) {
      // Secant/binary solve for world-Y yaw on `upper_arm_R` so tip.x hits `ashtrayX`.
      let lo = -0.35;
      let hi = 0.35;
      const fLo = tipXAt(bestStep, lo).x - ashtrayX;
      const fHi = tipXAt(bestStep, hi).x - ashtrayX;
      if (fLo * fHi <= 0) {
        for (let iter = 0; iter < 8; iter++) {
          const mid = 0.5 * (lo + hi);
          const fMid = tipXAt(bestStep, mid).x - ashtrayX;
          if ((fMid > 0) === (fLo > 0)) lo = mid;
          else hi = mid;
        }
        const angle = 0.5 * (lo + hi);
        if (Math.abs(angle) > 1e-4) {
          fits.set(idle2Name, {
            bone: armR,
            axis: UP,
            angle,
            start: idle2Cigar.out,
            end: idle2Cigar.back - 1,
            ramp: 8,
          });
        }
      }
    }
  }

  // 2. Lifted `look-at-his-cards.1/.3`: keep the 5-card fan > 0.115 m from the loaded head's cigar tip.
  if (armL && own && localTip) {
    const cardSz = kindOf("card").size;
    const hx = cardSz[0] / 2;
    const hz = cardSz[2] / 2;
    const holdL = new THREE.Vector3();

    for (const variant of [0, 1, 2]) {
      const name = `sal.action.look-at-his-cards.${variant + 1}`;
      const clip = clips.get(name);
      if (!clip) continue;
      if (salLaysCardsDown({ action: "look at his cards", variant, actionSince: 0, actionUntil: clip.steps * 4 }, 0)) {
        continue;
      }
      const cardStart = 2;
      const cardEnd = clip.steps - 3;
      const cardRamp = 4;
      const cardCigarAtStep = (s: number, angle: number): number => {
        poseBase(name, s);
        root.updateMatrixWorld(true);
        if (angle !== 0) {
          const w = bellWindow(s, cardStart, cardEnd, cardRamp);
          rotateWorld(armL, UP, angle * w);
          root.updateMatrixWorld(true);
        }
        body.holds.L.getWorldPosition(holdL);
        const tip = cigarTipNow(head, localTip);
        const fan = salFanHoldAt([holdL.x, holdL.y, holdL.z]);
        let minD = Infinity;
        for (let i = 0; i < 5; i++) {
          const cp = fanCardPose(fan, i, 5);
          for (const pt of cardCorners(cp.p, cp.q, hx, hz)) {
            const d = Math.hypot(pt[0] - tip[0], pt[1] - tip[1], pt[2] - tip[2]);
            if (d < minD) minD = d;
          }
        }
        return minD;
      };

      const TARGET_CARD_CIGAR = 0.114;
      let baseD = Infinity;
      let worstCardStep = 9;
      for (let s = 2; s < clip.steps - 2; s += 2) {
        const d = cardCigarAtStep(s, 0);
        if (d < baseD) {
          baseD = d;
          worstCardStep = s;
        }
      }
      if (baseD < 0.106) {
        // Positive rotation about world +Y swings the lifted left hand horizontally forward/outward
        // away from the cigar while preserving card lift height above the felt exactly.
        let lo = 0;
        let hi = 0.35;
        for (let iter = 0; iter < 7; iter++) {
          const mid = 0.5 * (lo + hi);
          if (cardCigarAtStep(worstCardStep, mid) < TARGET_CARD_CIGAR) lo = mid;
          else hi = mid;
        }
        fits.set(name, {
          bone: armL,
          axis: UP,
          angle: hi,
          start: cardStart,
          end: cardEnd,
          ramp: cardRamp,
        });
      }
    }
  }

  // 3. Whiskey sip (`sal.action.sip.1..3`): keep the carried glass >= 0.022 m clear of the loaded head's skin.
  const skin = head.skins[0]?.mesh;
  if (armL && skin) {
    // Collect front/lower-face skin vertices ONCE at rest (head-local positions) so we never scan the whole head per tick.
    const posAttr = skin.geometry.attributes.position!;
    const stride = posAttr.count > 16_000 ? 4 : 1;
    const lowerVerts: THREE.Vector3[] = [];
    skin.geometry.computeBoundingBox();
    const bb = skin.geometry.boundingBox!;
    const yCut = bb.min.y + (bb.max.y - bb.min.y) * 0.85;
    const zCut = bb.min.z + (bb.max.z - bb.min.z) * 0.30;
    for (let i = 0; i < posAttr.count; i += stride) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      const vz = posAttr.getZ(i);
      if (vy <= yCut && vz >= zCut) {
        lowerVerts.push(new THREE.Vector3(vx, vy, vz));
      }
    }

    const gKind = kindOf("glass");
    const gRad = gKind.size[0] / 2;
    const gHalfH = gKind.size[1] / 2;
    const feltY = c.seat.tableHeightM;
    const tempThings = emptyWorld(c, 1).things;
    setTable(tempThings);
    const salGlass = tempThings.list.find((t) => t.id === "glass.Sal");
    const restGlass: { p: [number, number, number]; q: [number, number, number, number] } = salGlass
      ? { p: [...salGlass.p], q: [...salGlass.q] }
      : { p: [0.219, feltY + gHalfH, -0.38], q: [0, 0, 0, 1] };
    const readHoldL = (): { p: [number, number, number]; q: [number, number, number, number] } => {
      body.holds.L.getWorldPosition(_v);
      body.holds.L.getWorldQuaternion(_q);
      return { p: [_v.x, _v.y, _v.z], q: [_q.x, _q.y, _q.z, _q.w] };
    };
    const tp = new THREE.Vector3();
    const tq = new THREE.Quaternion();

    for (const [name, row] of Object.entries(SAL_SIP_GLASS_STEPS)) {
      const clip = clips.get(name);
      if (!clip || clip.steps !== row.steps) continue;
      poseBase(name, row.grab);
      root.updateMatrixWorld(true);
      const holdAtGrab = readHoldL();

      const sipStart = row.grab;
      const sipEnd = row.back - 2;
      const sipRamp = 2;
      const headSdfAtStep = (s: number, yaw: number): number => {
        poseBase(name, s);
        root.updateMatrixWorld(true);
        if (yaw !== 0) {
          const w = bellWindow(s, sipStart, sipEnd, sipRamp);
          rotateWorld(armL, UP, yaw * w);
          root.updateMatrixWorld(true);
        }
        const pose = salSipGlassPose(readHoldL(), holdAtGrab, restGlass, feltY);
        _m.compose(tp.set(pose.p[0], pose.p[1], pose.p[2]), tq.set(pose.q[0], pose.q[1], pose.q[2], pose.q[3]), _s1);
        _inv.copy(_m).invert().multiply(skin.matrixWorld);
        let minSdf = Infinity;
        for (let i = 0; i < lowerVerts.length; i++) {
          _v.copy(lowerVerts[i]!).applyMatrix4(_inv);
          const dr = Math.hypot(_v.x, _v.z) - gRad;
          const dy = Math.abs(_v.y) - gHalfH;
          const sdf = dr > 0 && dy > 0 ? Math.hypot(dr, dy) : Math.max(dr, dy);
          if (sdf < minSdf) minSdf = sdf;
        }
        return minSdf;
      };

      const steps: number[] = [];
      for (let s = row.grab + 1; s < row.back; s += 2) steps.push(s);
      if (row.grab + 3 < row.back && !steps.includes(row.grab + 3)) steps.push(row.grab + 3);
      let baseSdf = Infinity;
      let worstSipStep = steps[0] ?? row.grab + 2;
      for (const s of steps) {
        const sdf = headSdfAtStep(s, 0);
        if (sdf < baseSdf) {
          baseSdf = sdf;
          worstSipStep = s;
        }
      }
      const TARGET_SIP_SDF = 0.030;
      if (baseSdf < 0.024) {
        // Positive rotation about world +Y swings `holds.L` forward (+Z) away from the chin/lips while preserving
        // lift height and glass tilt angle exactly.
        let lo = 0;
        let hi = 0.55;
        for (let iter = 0; iter < 8; iter++) {
          const mid = 0.5 * (lo + hi);
          if (headSdfAtStep(worstSipStep, mid) < TARGET_SIP_SDF) lo = mid;
          else hi = mid;
        }
        fits.set(name, {
          bone: armL,
          axis: UP,
          angle: hi,
          start: sipStart,
          end: sipEnd,
          ramp: sipRamp,
        });
      }
    }
  }

  root.position.copy(savedPos);
  root.rotation.copy(savedRot);
  root.scale.copy(savedScale);
  root.updateMatrixWorld(true);

  return {
    // B751: men's code reads no wall clock; kept at 0 for interface compatibility.
    loadMs: 0,
    apply: (name: string, step: number): void => {
      const fit = fits.get(name);
      if (!fit) return;
      const w = bellWindow(step, fit.start, fit.end, fit.ramp);
      if (w <= 0) return;
      root.updateMatrixWorld(true);
      rotateWorld(fit.bone, fit.axis, fit.angle * w);
    },
  };
};
