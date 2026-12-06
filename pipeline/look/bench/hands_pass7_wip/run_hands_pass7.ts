#!/usr/bin/env npx tsx
// Phase 4 `hands` unit — Pass 6 (M148 Call 240) bench runner.
// Renders sculpted player hands (left + wristwatch at cuff edge, right) in the real
// Three.js VR Poker scene under live L3 lighting (ZERO lighting overrides), in BOTH film & rough tiers:
// - Seat rest (film & rough) + exact hands' own draw call share (visible vs hidden)
// - Pure frontal open palm at exact known mm/px (d=1.25 m, fov=16.0 deg -> 0.487989 mm/px)
// - Back of open hand (dorsal view showing back of hand + fingernails + thumbnail vs H5)
// - Pinch from front & side at exact known mm/px (d=1.25 m, fov=15.6 deg -> 0.475714 mm/px)
// - Closed fist from front & seat (0 wall/palm strips between fingers, thumb over fore+middle)
// - Resting hand (H5) & Left wrist turned toward face (watch at cuff edge)
// - Held things (fan of five, one card, one chip) placed using the GAME'S OWN GRIPS
//   (`gripFor`, `holdOf`, `fanCardPose`) on the changed model from BOTH seat and close (film tier),
//   with true optical scale recorded accurately (mm/px and true magnification vs seat).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
// @ts-ignore — JS helper module
import { args, openPage, pngOf, now, seconds, writeRecord } from "../../../../tools/lib/page.mjs";
// @ts-ignore — JS helper module
import { root, config } from "../../../../tools/lib/paths.mjs";
import type { FiveFingers, HandSide, Pose, Quat, Vec3 } from "../../../../src/core/world";
import { HAND, PINCH, OPEN_GAP, fingerChain, thumbChain } from "../../../../src/hands/skeleton";
import { gripFor } from "../../../../src/hands/grips";
import { add, cross, norm, qAxis, qMul, rot, scale, sub } from "../../../../src/hands/math";

const qFacing = (fingers: Vec3, palm: Vec3): Quat => {
  const z = scale(norm(fingers), -1);
  let x = cross(scale(palm, -1), z);
  if (Math.hypot(x[0], x[1], x[2]) < 1e-6) x = [1, 0, 0];
  x = norm(x);
  const y = cross(z, x);
  const m00 = x[0], m01 = y[0], m02 = z[0], m10 = x[1], m11 = y[1], m12 = z[1], m20 = x[2], m21 = y[2], m22 = z[2];
  const tr = m00 + m11 + m22;
  if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; return [(m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s, s / 4]; }
  if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; return [s / 4, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s]; }
  if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; return [(m01 + m10) / s, s / 4, (m12 + m21) / s, (m02 - m20) / s]; }
  const s = Math.sqrt(1 + m22 - m00 - m11) * 2; return [(m02 + m20) / s, (m12 + m21) / s, s / 4, (m10 - m01) / s];
};
import { FAN, fanCardPose } from "../../../../src/scenes/table/cards";
import { FAN_PLATE_BELOW_MIDDLES_M } from "../../../../src/scenes/table/index";

const a = args();
const cfg = config();
const preset = a.flag("preset", "hand.before-draw");
const seed = Number(a.flag("seed", cfg.seed));
const frame = Number(a.flag("frame", "0"));
const outDir = resolve(a.flag("out", "out/work/hands_pass7_wip/renders"));

mkdirSync(outDir, { recursive: true });
const started = now();

// Exact game holdOf from src/hands/table-port.ts
const TO_HOLD: Quat = qAxis([1, 0, 0], -Math.PI / 2);
const holdOf = (thing: Pose, up: number): Pose => ({
  p: add(thing.p, rot(thing.q, [0, 0, up])),
  q: qMul(thing.q, TO_HOLD),
});
const composePose = (parent: Pose, local: Pose): Pose => ({
  p: add(parent.p, rot(parent.q, local.p)),
  q: qMul(parent.q, local.q),
});

// Compute held-thing poses directly from the game's own gripFor + holdOf + fanCardPose!
function computeGameHeld(kind: "fan" | "card" | "chip", side: HandSide, wrist: Pose) {
  const shape =
    kind === "fan"
      ? { id: "fan", kind: "fan", p: [0, 0, 0] as Vec3, q: [0, 0, 0, 1] as Quat, radius: 0.06, halfHeight: 0.002, flat: true, where: "hand" as const }
      : kind === "card"
        ? { id: "card.0", kind: "card", p: [0, 0, 0] as Vec3, q: [0, 0, 0, 1] as Quat, radius: 0.03175, halfHeight: 0.00015, flat: true, where: "hand" as const }
        : { id: "chip.0", kind: "chip", p: [0, 0, 0] as Vec3, q: [0, 0, 0, 1] as Quat, radius: 0.0195, halfHeight: 0.00165, flat: true, where: "hand" as const };
  const grip = gripFor(side, shape);
  const thingWorld = composePose(wrist, grip.thingInHand);
  if (kind === "fan") {
    const hold = holdOf(thingWorld, FAN.pivotM - FAN_PLATE_BELOW_MIDDLES_M);
    const cards = Array.from({ length: 5 }, (_, i) => fanCardPose(hold, i, 5));
    return { kind, side, grip, poses: cards };
  }
  if (kind === "card") {
    const hold = holdOf(thingWorld, FAN.pivotM);
    return { kind, side, grip, poses: [fanCardPose(hold, 0, 1)] };
  }
  return { kind, side, grip, poses: [thingWorld] };
}

// Browser-side helper matching src/hands/skeleton.ts (Pass 6 HAND numbers & pad-touch PINCH).
const POSE_HELPER = `
(() => {
  const HAND = ${JSON.stringify({
    knuckleX: HAND.knuckleX,
    knuckleZ: HAND.knuckleZ,
    bones: HAND.bones,
    bend: HAND.bend,
    thumbBase: HAND.thumbBase,
    thumbStraight: HAND.thumbStraight,
    thumbClose: HAND.thumbClose,
    thumbBones: HAND.thumbBones,
    thumbBend: HAND.thumbBend,
    tipRadius: HAND.tipRadius,
  })};
  const PINCH = ${JSON.stringify(PINCH)};
  const FINGERS = ["index-finger", "middle-finger", "ring-finger", "pinky-finger"];
  const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0]/l, v[1]/l, v[2]/l]; };
  const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
  const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
  const add = (a, b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]];
  const scale = (a, s) => [a[0]*s, a[1]*s, a[2]*s];

  const fingerChain = (side, fIdx, curl) => {
    const t = side === "left" ? 1 : -1;
    const b = HAND.bones[fIdx];
    const k = [t * HAND.knuckleX[fIdx], 0, HAND.knuckleZ];
    const a1 = curl * HAND.bend[0];
    const a2 = a1 + curl * HAND.bend[1];
    const a3 = a2 + curl * HAND.bend[2];
    const dir = (a) => [0, -Math.sin(a), -Math.cos(a)];
    const j1 = add(k, scale(dir(a1), b[0]));
    const j2 = add(j1, scale(dir(a2), b[1]));
    const j3 = add(j2, scale(dir(a3), b[2]));
    return [k, j1, j2, j3];
  };
  const thumbFrame = (side) => {
    const t = side === "left" ? 1 : -1;
    const d0 = norm([t * HAND.thumbStraight[0], HAND.thumbStraight[1], HAND.thumbStraight[2]]);
    const raw = [t * HAND.thumbClose[0], HAND.thumbClose[1], HAND.thumbClose[2]];
    const d1 = norm(sub(raw, scale(d0, dot(raw, d0))));
    return { d0, d1, base: [t * HAND.thumbBase[0], HAND.thumbBase[1], HAND.thumbBase[2]] };
  };
  const thumbChain = (side, curl) => {
    const { d0, d1, base } = thumbFrame(side);
    const dir = (a) => add(scale(d0, Math.cos(a)), scale(d1, Math.sin(a)));
    const j1 = add(base, scale(d0, HAND.thumbBones[0]));
    const j2 = add(j1, scale(dir(curl * HAND.thumbBend[0]), HAND.thumbBones[1]));
    const j3 = add(j2, scale(dir(curl * HAND.thumbBend[1]), HAND.thumbBones[2]));
    return [base, j1, j2, j3];
  };
  const shownCurls = (pinch, curl) => {
    const p = Math.max(0, Math.min(1, pinch));
    return [
      curl[0] + (PINCH.thumb - curl[0]) * p,
      curl[1] + (PINCH.index - curl[1]) * p,
      Math.max(0, Math.min(1, curl[2])),
      Math.max(0, Math.min(1, curl[3])),
      Math.max(0, Math.min(1, curl[4])),
    ];
  };
  const qFacing = (fingers, palm) => {
    const z = scale(norm(fingers), -1);
    let x = cross(scale(palm, -1), z);
    if (Math.hypot(...x) < 1e-6) x = [1, 0, 0];
    x = norm(x);
    const y = cross(z, x);
    const m00 = x[0], m01 = y[0], m02 = z[0], m10 = x[1], m11 = y[1], m12 = z[1], m20 = x[2], m21 = y[2], m22 = z[2];
    const tr = m00 + m11 + m22;
    if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; return [(m21-m12)/s, (m02-m20)/s, (m10-m01)/s, s/4]; }
    if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; return [s/4, (m01+m10)/s, (m02+m20)/s, (m21-m12)/s]; }
    if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; return [(m01+m10)/s, s/4, (m12+m21)/s, (m02-m20)/s]; }
    const s = Math.sqrt(1 + m22 - m00 - m11) * 2; return [(m02+m20)/s, (m12+m21)/s, s/4, (m10-m01)/s];
  };

  window.vrPokerHandsBench = {
    HAND, FINGERS, PINCH, shownCurls, fingerChain, thumbChain, thumbFrame, qFacing,
    captureRest(root) {
      const bones = {};
      const restQ = {};
      root.updateMatrixWorld(true);
      root.traverse((o) => {
        if (o.isBone) {
          bones[o.name] = o;
          restQ[o.name] = o.quaternion.clone();
        }
      });
      return { bones, restQ };
    },
    poseHand(entry, side, pos, quat, pinch, curl, fistMode = false) {
      const { root, bones, restQ } = entry;
      const t = side === "left" ? 1 : -1;
      const c = shownCurls(pinch, curl);
      for (const [name, b] of Object.entries(bones)) b.quaternion.copy(restQ[name]);
      root.position.set(pos[0], pos[1], pos[2]);
      root.quaternion.set(quat[0], quat[1], quat[2], quat[3]);
      root.updateMatrixWorld(true);

      const rotateBoneWristAxis = (boneName, wristAxis, angleRad) => {
        const b = bones[boneName];
        if (!b || Math.abs(angleRad) < 1e-6) return;
        const Q = b.quaternion.constructor;
        const V = b.position.constructor;
        const qDeltaWorld = new Q().setFromAxisAngle(
          new V(wristAxis[0], wristAxis[1], wristAxis[2]).normalize().applyQuaternion(root.quaternion),
          angleRad
        );
        b.parent.updateMatrixWorld(true);
        const qParentW = new Q();
        b.parent.getWorldQuaternion(qParentW);
        const qBoneW = new Q();
        b.getWorldQuaternion(qBoneW);
        qBoneW.premultiply(qDeltaWorld);
        b.quaternion.copy(qParentW.invert().multiply(qBoneW));
        b.updateMatrixWorld(true);
      };

      // Natural MCP adduction in closed fist so all 4 fingers press tightly together (0 wall, 0 palm strips!)
      const fistAdduct = [0.115, 0.035, -0.075, -0.155];
      for (let fi = 0; fi < 4; fi++) {
        const fname = FINGERS[fi];
        const fc = c[fi + 1];
        if (fistMode) {
          rotateBoneWristAxis(fname + "-phalanx-proximal", [0, t, 0], fistAdduct[fi]);
        }
        rotateBoneWristAxis(fname + "-phalanx-proximal", [-1, 0, 0], fc * HAND.bend[0]);
        rotateBoneWristAxis(fname + "-phalanx-intermediate", [-1, 0, 0], fc * HAND.bend[1]);
        rotateBoneWristAxis(fname + "-phalanx-distal", [-1, 0, 0], fc * HAND.bend[2]);
      }

      const { d0, d1 } = thumbFrame(side);
      const thAxis = cross(d0, d1);
      const tc = c[0];
      if (fistMode) {
        // Natural fist thumb opposition: CMC swings across the palm so thumb rests cleanly
        // across BOTH fore and middle fingers without cutting into them!
        rotateBoneWristAxis("thumb-metacarpal", [0, t, 0], 0.78);
        rotateBoneWristAxis("thumb-metacarpal", [-1, 0, 0], 0.34);
        rotateBoneWristAxis("thumb-phalanx-proximal", [0, t, 0], 0.52);
        rotateBoneWristAxis("thumb-phalanx-proximal", [-1, 0, 0], 0.12);
        rotateBoneWristAxis("thumb-phalanx-distal", [0, t, 0], 0.24);
      } else {
        rotateBoneWristAxis("thumb-phalanx-proximal", thAxis, tc * HAND.thumbBend[0]);
        rotateBoneWristAxis("thumb-phalanx-distal", thAxis, tc * (HAND.thumbBend[1] - HAND.thumbBend[0]));
      }
      root.updateMatrixWorld(true);

      const invRoot = root.matrixWorld.clone().invert();
      const V = root.position.constructor;
      const tipErrorsMm = {};
      if (!fistMode) {
        const checkTip = (boneName, expectedLocal) => {
          const b = bones[boneName];
          if (!b) return;
          const wp = new V();
          b.getWorldPosition(wp);
          wp.applyMatrix4(invRoot);
          const err = Math.hypot(wp.x - expectedLocal[0], wp.y - expectedLocal[1], wp.z - expectedLocal[2]) * 1000;
          tipErrorsMm[boneName] = Number(err.toFixed(2));
        };
        checkTip("thumb-tip", thumbChain(side, tc)[3]);
        for (let fi = 0; fi < 4; fi++) {
          checkTip(FINGERS[fi] + "-tip", fingerChain(side, fi, c[fi + 1])[3]);
        }
      }
      return tipErrorsMm;
    },
  };
})();
`;

const SEAT_CAM = { place: [0, 1.20, 0.90] as Vec3, aim: [0, 0.86, 0.05] as Vec3, fov: 70 };

// Exact optical scale helper: mm/px at target plane distance d (m) for 720 px tall frame
function mmPerPxAt(camPlace: Vec3, target: Vec3, fovDeg: number, heightPx = 720) {
  const d = Math.hypot(camPlace[0] - target[0], camPlace[1] - target[1], camPlace[2] - target[2]);
  return (2 * d * 1000 * Math.tan((fovDeg * Math.PI) / 360)) / heightPx;
}

const POSE_OPEN_CAM = { place: [0.0, 0.895, 1.33] as Vec3, aim: [0.0, 0.895, 0.08] as Vec3, fov: 16.0 };
const POSE_OPEN_MM_PER_PX = mmPerPxAt(POSE_OPEN_CAM.place, [0.0, 0.895, 0.08], POSE_OPEN_CAM.fov);

const PINCH_CAM = { place: [0.0, 0.885, 1.33] as Vec3, aim: [0.0, 0.885, 0.08] as Vec3, fov: 15.6 };
const PINCH_MM_PER_PX = mmPerPxAt(PINCH_CAM.place, [0.0, 0.885, 0.08], PINCH_CAM.fov);

const REST_LEFT = {
  pos: [-0.15, 0.825, 0.50] as Vec3,
  fingers: [0.12, 0.02, -0.99] as Vec3,
  palm: [0.06, -0.99, -0.06] as Vec3,
  pinch: 0,
  curl: [0.30, 0.28, 0.34, 0.40, 0.46] as FiveFingers,
};
const REST_RIGHT = {
  pos: [0.15, 0.825, 0.50] as Vec3,
  fingers: [-0.12, 0.02, -0.99] as Vec3,
  palm: [-0.06, -0.99, -0.06] as Vec3,
  pinch: 0,
  curl: [0.30, 0.28, 0.34, 0.40, 0.46] as FiveFingers,
};

// Held-thing wrist poses (in front of the player's seat over the rail, showing game's own grips cleanly)
const HELD_FAN_WRIST: Pose = {
  p: [-0.12, 0.90, 0.44],
  q: qFacing([0.14, 0.96, -0.24], [0.28, -0.20, 0.94]),
};
const HELD_CARD_WRIST: Pose = {
  p: [0.11, 0.90, 0.44],
  q: qFacing([-0.14, 0.96, -0.22], [-0.24, -0.26, -0.93]),
};
const HELD_CHIP_WRIST: Pose = {
  p: [0.11, 0.89, 0.46],
  q: qFacing([-0.14, 0.96, -0.22], [-0.26, -0.26, -0.93]),
};

const FAN_HELD = computeGameHeld("fan", "left", HELD_FAN_WRIST);
const CARD_HELD = computeGameHeld("card", "right", HELD_CARD_WRIST);
const CHIP_HELD = computeGameHeld("chip", "right", HELD_CHIP_WRIST);

// Helper: convert a point in hand-local coordinates (x=+thumbSide*t, y=+dorsal, z=-fingers) to world space
const handLocal = (wrist: Pose, side: HandSide, local: Vec3): Vec3 => {
  const t = side === "left" ? 1 : -1;
  return add(wrist.p, rot(wrist.q, [t * local[0], local[1], local[2]]));
};

// Compute seat vs pinch-contact-side close optical scales accurately for held things
const SEAT_FAN_MM = mmPerPxAt(SEAT_CAM.place, FAN_HELD.poses[2].p, SEAT_CAM.fov);
const CLOSE_FAN_CAM = {
  place: handLocal(HELD_FAN_WRIST, "left", [0.12, -0.44, -0.12]),
  aim: handLocal(HELD_FAN_WRIST, "left", [0.02, -0.04, -0.10]),
  fov: 30,
};
const CLOSE_FAN_MM = mmPerPxAt(CLOSE_FAN_CAM.place, FAN_HELD.poses[2].p, CLOSE_FAN_CAM.fov);

const CONTACT_FAN_AIM = handLocal(HELD_FAN_WRIST, "left", [0.036, -0.040, -0.105]);
const CONTACT_FAN_CAM = {
  place: handLocal(HELD_FAN_WRIST, "left", [0.34, -0.06, -0.14]),
  aim: CONTACT_FAN_AIM,
  fov: 22,
};
const CONTACT_FAN_MM = mmPerPxAt(CONTACT_FAN_CAM.place, CONTACT_FAN_AIM, CONTACT_FAN_CAM.fov);

const SEAT_CARD_MM = mmPerPxAt(SEAT_CAM.place, CARD_HELD.poses[0].p, SEAT_CAM.fov);
const CLOSE_CARD_AIM = handLocal(HELD_CARD_WRIST, "right", [0.038, -0.041, -0.105]);
const CLOSE_CARD_CAM = {
  place: handLocal(HELD_CARD_WRIST, "right", [0.30, -0.07, -0.13]),
  aim: CLOSE_CARD_AIM,
  fov: 22,
};
const CLOSE_CARD_MM = mmPerPxAt(CLOSE_CARD_CAM.place, CLOSE_CARD_AIM, CLOSE_CARD_CAM.fov);

const SEAT_CHIP_MM = mmPerPxAt(SEAT_CAM.place, CHIP_HELD.poses[0].p, SEAT_CAM.fov);
// Camera sits in the chip's plane, perpendicular to both the pinch axis (chip normal) and outward rim direction,
// looking edge-on into the thumb-pad + 3.3 mm clay chip + index-pad sandwich!
const CHIP_TH_W = add(HELD_CHIP_WRIST.p, rot(HELD_CHIP_WRIST.q, thumbChain("right", CHIP_HELD.grip.curl[0])[3]));
const CHIP_IX_W = add(HELD_CHIP_WRIST.p, rot(HELD_CHIP_WRIST.q, fingerChain("right", 1, CHIP_HELD.grip.curl[1])[3]));
const CHIP_PINCH_MID = scale(add(CHIP_TH_W, CHIP_IX_W), 0.5);
const CHIP_AXIS_W = rot(CHIP_HELD.poses[0].q, [0, 1, 0]);
const CHIP_OUT_W = norm(sub(CHIP_HELD.poses[0].p, CHIP_PINCH_MID));
const CHIP_SIDE_W = norm(cross(CHIP_AXIS_W, CHIP_OUT_W));
const CLOSE_CHIP_AIM = scale(add(CHIP_PINCH_MID, CHIP_HELD.poses[0].p), 0.5);
const CLOSE_CHIP_CAM = {
  place: add(CLOSE_CHIP_AIM, add(add(scale(CHIP_SIDE_W, 0.25), scale(CHIP_OUT_W, 0.05)), scale(CHIP_AXIS_W, 0.03))),
  aim: CLOSE_CHIP_AIM,
  fov: 22,
};
const CLOSE_CHIP_MM = mmPerPxAt(CLOSE_CHIP_CAM.place, CLOSE_CHIP_AIM, CLOSE_CHIP_CAM.fov);

interface HandSpec {
  pos: Vec3;
  fingers?: Vec3;
  palm?: Vec3;
  quat?: Quat;
  pinch?: number;
  curl?: FiveFingers;
  fistMode?: boolean;
}
interface ShotSpec {
  name: string;
  cam: { place: Vec3; aim: Vec3; fov: number };
  left: HandSpec | null;
  right: HandSpec | null;
  held?: { kind: "fan" | "card" | "chip"; poses: Pose[] };
  opticalMeta?: { mmPerPx: number; vsSeatScale?: number };
}

const COMMON_SHOTS: ShotSpec[] = [
  {
    name: "seat_rest",
    cam: SEAT_CAM,
    left: REST_LEFT,
    right: REST_RIGHT,
  },
  {
    // Pure frontal open palm (zero tilt) at exact known mm/px for automatic outline ruler vs H3
    name: "pose_open",
    cam: POSE_OPEN_CAM,
    left: null,
    right: {
      pos: [0.0, 0.84, 0.08],
      fingers: [0.0, 1.0, 0.0],
      palm: [0.0, 0.0, 1.0],
      pinch: 0,
      curl: [0.0, 0.0, 0.0, 0.0, 0.0],
    },
    opticalMeta: { mmPerPx: Number(POSE_OPEN_MM_PER_PX.toFixed(6)) },
  },
  {
    // Back of open hand (dorsal view) beside H5's right hand — shows nails, back of hand, cuff
    name: "pose_back",
    cam: { place: [0.0, 0.895, 1.33], aim: [0.0, 0.895, 0.08], fov: 16.0 },
    left: null,
    right: {
      pos: [0.0, 0.84, 0.08],
      fingers: [0.0, 1.0, 0.0],
      palm: [0.0, 0.0, -1.0],
      pinch: 0,
      curl: [0.0, 0.0, 0.0, 0.0, 0.0],
    },
    opticalMeta: { mmPerPx: Number(POSE_OPEN_MM_PER_PX.toFixed(6)) },
  },
  {
    // Pinch FRONT view matching H3's O-hand at exact known mm/px (pads kiss tip-to-tip, open O-ring, visible thumbnail)
    name: "pose_pinch_front",
    cam: PINCH_CAM,
    left: null,
    right: {
      pos: [0.0, 0.84, 0.08],
      fingers: [0.0, 0.99, -0.10],
      palm: [-0.30, 0.10, 0.95],
      pinch: 1.0,
      curl: [0.35, 0.35, 0.14, 0.18, 0.22],
    },
    opticalMeta: { mmPerPx: Number(PINCH_MM_PER_PX.toFixed(6)) },
  },
  {
    // Pinch SIDE view at exact same mm/px showing tip-to-tip pad contact + open O-ring behind them
    name: "pose_pinch_side",
    cam: PINCH_CAM,
    left: {
      pos: [0.02, 0.84, 0.08],
      fingers: [-0.06, 0.99, -0.06],
      palm: [-0.99, 0.06, 0.08],
      pinch: 1.0,
      curl: [0.35, 0.35, 0.14, 0.18, 0.22],
    },
    right: null,
    opticalMeta: { mmPerPx: Number(PINCH_MM_PER_PX.toFixed(6)) },
  },
  {
    // Closed fist FRONT: 4 fingers tight against each other (0 wall, 0 palm strips), thumb across fore & middle
    name: "pose_fist_front",
    cam: { place: [0.0, 0.865, 1.33], aim: [0.0, 0.865, 0.08], fov: 14.8 },
    left: null,
    right: {
      pos: [0.0, 0.845, 0.08],
      fingers: [0.0, 0.98, -0.16],
      palm: [0.0, 0.16, 0.98],
      pinch: 0,
      curl: [0.85, 0.96, 0.98, 0.98, 0.96],
      fistMode: true,
    },
  },
  {
    // Closed fist from SEAT view (left resting, right closed fist over table)
    name: "pose_fist_seat",
    cam: SEAT_CAM,
    left: REST_LEFT,
    right: {
      pos: [0.14, 0.86, 0.48],
      fingers: [-0.14, 0.22, -0.96],
      palm: [-0.15, -0.96, -0.22],
      pinch: 0,
      curl: [0.85, 0.96, 0.98, 0.98, 0.96],
      fistMode: true,
    },
  },
  {
    // Resting hand matching H5 right hand (shows fingernails & thumbnail clearly)
    name: "pose_rest",
    cam: { place: [0.03, 1.38, 1.25], aim: [0.03, 0.85, 0.12], fov: 11.4 },
    left: null,
    right: {
      pos: [0.09, 0.85, 0.12],
      fingers: [-0.90, -0.16, -0.40],
      palm: [-0.14, -0.97, 0.18],
      pinch: 0,
      curl: [0.30, 0.28, 0.34, 0.40, 0.46],
    },
  },
  {
    // Left wrist turned toward face — watch seated at cuff edge
    name: "watch_face",
    cam: { place: [-0.02, 1.09, 1.355], aim: [-0.02, 0.925, 0.12], fov: 10.2 },
    left: {
      pos: [-0.02, 0.915, 0.12],
      fingers: [0.96, 0.14, -0.24],
      palm: [-0.10, -0.45, -0.88],
      pinch: 0,
      curl: [0.40, 0.55, 0.62, 0.68, 0.74],
    },
    right: null,
  },
];

// Film-only held things placed by the GAME'S OWN GRIPS (seat & close, accurate optical scale!)
const FILM_HELD_SHOTS: ShotSpec[] = [
  {
    name: "held_fan_seat",
    cam: SEAT_CAM,
    left: { pos: HELD_FAN_WRIST.p, quat: HELD_FAN_WRIST.q, pinch: FAN_HELD.grip.pinch, curl: FAN_HELD.grip.curl },
    right: REST_RIGHT,
    held: { kind: "fan", poses: FAN_HELD.poses },
    opticalMeta: { mmPerPx: Number(SEAT_FAN_MM.toFixed(4)), vsSeatScale: 1.0 },
  },
  {
    name: "held_fan_close",
    cam: CLOSE_FAN_CAM,
    left: { pos: HELD_FAN_WRIST.p, quat: HELD_FAN_WRIST.q, pinch: FAN_HELD.grip.pinch, curl: FAN_HELD.grip.curl },
    right: null,
    held: { kind: "fan", poses: FAN_HELD.poses },
    opticalMeta: { mmPerPx: Number(CLOSE_FAN_MM.toFixed(4)), vsSeatScale: Number((SEAT_FAN_MM / CLOSE_FAN_MM).toFixed(2)) },
  },
  {
    name: "held_fan_contact",
    cam: CONTACT_FAN_CAM,
    left: { pos: HELD_FAN_WRIST.p, quat: HELD_FAN_WRIST.q, pinch: FAN_HELD.grip.pinch, curl: FAN_HELD.grip.curl },
    right: null,
    held: { kind: "fan", poses: FAN_HELD.poses },
    opticalMeta: { mmPerPx: Number(CONTACT_FAN_MM.toFixed(4)), vsSeatScale: Number((SEAT_FAN_MM / CONTACT_FAN_MM).toFixed(2)) },
  },
  {
    name: "held_card_seat",
    cam: SEAT_CAM,
    left: REST_LEFT,
    right: { pos: HELD_CARD_WRIST.p, quat: HELD_CARD_WRIST.q, pinch: CARD_HELD.grip.pinch, curl: CARD_HELD.grip.curl },
    held: { kind: "card", poses: CARD_HELD.poses },
    opticalMeta: { mmPerPx: Number(SEAT_CARD_MM.toFixed(4)), vsSeatScale: 1.0 },
  },
  {
    name: "held_card_close",
    cam: CLOSE_CARD_CAM,
    left: null,
    right: { pos: HELD_CARD_WRIST.p, quat: HELD_CARD_WRIST.q, pinch: CARD_HELD.grip.pinch, curl: CARD_HELD.grip.curl },
    held: { kind: "card", poses: CARD_HELD.poses },
    opticalMeta: { mmPerPx: Number(CLOSE_CARD_MM.toFixed(4)), vsSeatScale: Number((SEAT_CARD_MM / CLOSE_CARD_MM).toFixed(2)) },
  },
  {
    name: "held_chip_seat",
    cam: SEAT_CAM,
    left: REST_LEFT,
    right: { pos: HELD_CHIP_WRIST.p, quat: HELD_CHIP_WRIST.q, pinch: CHIP_HELD.grip.pinch, curl: CHIP_HELD.grip.curl },
    held: { kind: "chip", poses: CHIP_HELD.poses },
    opticalMeta: { mmPerPx: Number(SEAT_CHIP_MM.toFixed(4)), vsSeatScale: 1.0 },
  },
  {
    name: "held_chip_close",
    cam: CLOSE_CHIP_CAM,
    left: null,
    right: { pos: HELD_CHIP_WRIST.p, quat: HELD_CHIP_WRIST.q, pinch: CHIP_HELD.grip.pinch, curl: CHIP_HELD.grip.curl },
    held: { kind: "chip", poses: CHIP_HELD.poses },
    opticalMeta: { mmPerPx: Number(CLOSE_CHIP_MM.toFixed(4)), vsSeatScale: Number((SEAT_CHIP_MM / CLOSE_CHIP_MM).toFixed(2)) },
  },
];

async function runTier(tier: "film" | "rough", shotsSpec: ShotSpec[]) {
  const { page, close, consoleLines } = await openPage({
    width: 1280,
    height: 720,
    tier,
    seed,
    query: { preset, bench: "men", lamp: "1" },
  });
  const results: Record<string, any> = {};
  try {
    await page.evaluate(async ({ preset, seed }: any) => {
      const t = await (window as any).vrPoker.makeTake({ preset, seed });
      await (window as any).vrPoker.loadTake(t.text);
    }, { preset, seed });
    await page.evaluate((f: number) => (window as any).vrPoker.still("room.v1", f), frame);
    await page.evaluate(POSE_HELPER);

    // Hide stand-in player hands & build cloned held-prop meshes (5 cards for fan + 1 chip) from real scene geometries
    await page.evaluate(() => {
      let top = (window as any).vrPokerWorld.bench.group;
      while (top.parent) top = top.parent;
      let cardSrc: any = null;
      let chipSrc: any = null;
      let anyMesh: any = null;
      top.traverse((o: any) => {
        if (o.userData && (o.userData.standIn === "hands.left-hand" || o.userData.standIn === "hands.right-hand")) {
          o.visible = false;
        }
        if (o.name === "hands.left-hand" || o.name === "hands.right-hand") {
          o.visible = false;
        }
        if (o.isMesh && !anyMesh) anyMesh = o;
        if (o.name === "every card" && o.geometry) cardSrc = o;
        if ((o.name === "every cap" || o.name === "every roll") && o.geometry && !chipSrc) chipSrc = o;
      });
      const MeshCtor = anyMesh ? anyMesh.constructor : null;
      (window as any).vrPokerHeldProps = { cards: [], chip: null };
      if (MeshCtor && cardSrc) {
        for (let i = 0; i < 5; i++) {
          const mat = Array.isArray(cardSrc.material)
            ? cardSrc.material.map((m: any) => { const c = m.clone(); c.vertexColors = false; return c; })
            : (() => { const c = cardSrc.material.clone(); c.vertexColors = false; return c; })();
          const m = new MeshCtor(cardSrc.geometry, mat);
          m.name = `hands.bench.held_card_${i}`;
          m.castShadow = true;
          m.receiveShadow = true;
          m.visible = false;
          top.add(m);
          (window as any).vrPokerHeldProps.cards.push(m);
        }
      }
      if (MeshCtor && chipSrc) {
        const c = (Array.isArray(chipSrc.material) ? chipSrc.material[0] : chipSrc.material).clone();
        c.vertexColors = false;
        if (c.color) c.color.setHex(0xb82925); // red clay poker chip (39 x 3.3 mm)
        const m = new MeshCtor(chipSrc.geometry, c);
        chipSrc.geometry.computeBoundingBox();
        const bb = chipSrc.geometry.boundingBox;
        const sx = 0.039 / Math.max(1e-4, bb.max.x - bb.min.x);
        const sy = 0.0033 / Math.max(1e-4, bb.max.y - bb.min.y);
        const sz = 0.039 / Math.max(1e-4, bb.max.z - bb.min.z);
        m.scale.set(sx, sy, sz);
        m.name = "hands.bench.held_chip";
        m.castShadow = true;
        m.receiveShadow = true;
        m.visible = false;
        top.add(m);
        (window as any).vrPokerHeldProps.chip = m;
      }
    });

    const loadGlb = async (side: HandSide) => {
      const glbPath = resolve(root, `public/models/hands/${side}-hand.${tier}.glb`);
      const b64 = readFileSync(glbPath).toString("base64");
      return await page.evaluate(async ({ side, b64 }: any) => {
        const raw = atob(b64);
        const bytes = new Uint8Array(raw.length);
        for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
        const info = await (window as any).vrPokerWorld.bench.addHead(bytes.buffer, [0, 0, 0], 0);
        const grp = (window as any).vrPokerWorld.bench.group;
        const added = grp.children[grp.children.length - 1];
        let top = grp;
        while (top.parent) top = top.parent;
        top.add(added);
        added.name = `hands.built.${side}`;
        const { bones, restQ } = (window as any).vrPokerHandsBench.captureRest(added);
        (window as any).vrPokerHands = (window as any).vrPokerHands || {};
        (window as any).vrPokerHands[side] = { root: added, bones, restQ };
        return { ...info, boneCount: Object.keys(bones).length };
      }, { side, b64 });
    };

    const leftInfo = await loadGlb("left");
    const rightInfo = await loadGlb("right");
    results._loaded = { left: leftInfo, right: rightInfo };

    // Measure exact seat baseline WITH hands hidden for hands' own draw call share
    const noHandsStats = await page.evaluate(async ({ cam, frame }: any) => {
      (window as any).vrPokerHands.left.root.visible = false;
      (window as any).vrPokerHands.right.root.visible = false;
      (window as any).vrPoker.setCamera(cam.place, cam.aim, cam.fov);
      await (window as any).vrPoker.still("room.v1", frame);
      return (window as any).vrPoker.stats();
    }, { cam: SEAT_CAM, frame });
    results._seatWithoutHands = noHandsStats;

    for (const shot of shotsSpec) {
      const t0 = now();
      const res = await page.evaluate(async ({ shot, frame }: any) => {
        const H = (window as any).vrPokerHandsBench;
        const hands = (window as any).vrPokerHands;
        const props = (window as any).vrPokerHeldProps || { cards: [], chip: null };
        for (const c of props.cards) c.visible = false;
        if (props.chip) props.chip.visible = false;

        const tipErrs: Record<string, any> = {};
        for (const side of ["left", "right"]) {
          const p = shot[side];
          if (!p) {
            hands[side].root.visible = false;
            continue;
          }
          hands[side].root.visible = true;
          const q = p.quat ? p.quat : H.qFacing(p.fingers, p.palm);
          tipErrs[side] = H.poseHand(hands[side], side, p.pos, q, p.pinch ?? 0, p.curl ?? [0.30, 0.28, 0.34, 0.40, 0.46], Boolean(p.fistMode));
        }

        if (shot.held) {
          if (shot.held.kind === "fan" || shot.held.kind === "card") {
            shot.held.poses.forEach((pose: Pose, idx: number) => {
              const m = props.cards[idx];
              if (!m) return;
              m.position.set(pose.p[0], pose.p[1], pose.p[2]);
              m.quaternion.set(pose.q[0], pose.q[1], pose.q[2], pose.q[3]);
              m.visible = true;
            });
          } else if (shot.held.kind === "chip" && props.chip) {
            const pose = shot.held.poses[0];
            props.chip.position.set(pose.p[0], pose.p[1], pose.p[2]);
            props.chip.quaternion.set(pose.q[0], pose.q[1], pose.q[2], pose.q[3]);
            props.chip.visible = true;
          }
        }

        (window as any).vrPoker.setCamera(shot.cam ? shot.cam.place : null, shot.cam ? shot.cam.aim : undefined, shot.cam ? shot.cam.fov : undefined);
        const dataUrl = await (window as any).vrPoker.still("room.v1", frame);
        const stats = (window as any).vrPoker.stats();
        return { dataUrl, stats, tipErrs };
      }, { shot, frame });

      const file = resolve(outDir, `${shot.name}_${tier}.png`);
      writeFileSync(file, pngOf(res.dataUrl));
      writeRecord(file, { what: "hands pass 7 bench", tier, preset, seed, frame, shot: shot.name, stats: res.stats, tipErrs: res.tipErrs, opticalMeta: shot.opticalMeta });
      results[shot.name] = { file, stats: res.stats, tipErrs: res.tipErrs, opticalMeta: shot.opticalMeta };
      console.log(`[bench] ${shot.name} (${tier}): calls=${res.stats.perSample.calls} tris=${res.stats.perSample.triangles} tipErr=${JSON.stringify(res.tipErrs)} (${seconds(t0).toFixed(1)}s)`);
    }

    if (results.seat_rest) {
      const withHandsCalls = results.seat_rest.stats.perSample.calls;
      const withoutHandsCalls = noHandsStats.perSample.calls;
      const handsOwnDraws = withHandsCalls - withoutHandsCalls;
      results._handsOwnDrawShare = {
        seatWithHandsCalls: withHandsCalls,
        seatWithoutHandsCalls: withoutHandsCalls,
        handsOwnCalls: handsOwnDraws,
        sharePct: Number(((handsOwnDraws / Math.max(1, withHandsCalls)) * 100).toFixed(1)),
      };
      console.log(`[bench] hands own draw share (${tier}): ${handsOwnDraws} / ${withHandsCalls} (${results._handsOwnDrawShare.sharePct}%)`);
    }

    for (const l of consoleLines.filter((l: string) => /^(error|pageerror)/.test(l)).slice(-6)) {
      console.log("  page " + l);
    }
  } finally {
    await close();
  }
  return results;
}

const onlyChip = a.flag("only-chip", "0") === "1";
if (onlyChip) {
  const chipShots = FILM_HELD_SHOTS.filter((s) => s.name.startsWith("held_chip_"));
  const chipRes = await runTier("film", chipShots);
  const summaryPath = resolve(outDir, "summary.json");
  const prev = JSON.parse(readFileSync(summaryPath, "utf8"));
  prev.heldGrips.chip = {
    curl: CHIP_HELD.grip.curl,
    thingInHand: CHIP_HELD.grip.thingInHand,
    seatMmPerPx: Number(SEAT_CHIP_MM.toFixed(4)),
    closeMmPerPx: Number(CLOSE_CHIP_MM.toFixed(4)),
    closeVsSeat: Number((SEAT_CHIP_MM / CLOSE_CHIP_MM).toFixed(2)),
  };
  Object.assign(prev.film, chipRes);
  writeFileSync(summaryPath, JSON.stringify(prev, null, 2) + "\n");
  console.log(`[bench] Updated chip shots in ${seconds(started).toFixed(1)}s -> ${outDir}`);
  process.exit(0);
}

const filmRes = await runTier("film", [...COMMON_SHOTS, ...FILM_HELD_SHOTS]);
const roughRes = await runTier("rough", COMMON_SHOTS);

const summary = {
  madeSeconds: Number(seconds(started).toFixed(1)),
  poseOpenMmPerPx: Number(POSE_OPEN_MM_PER_PX.toFixed(6)),
  pinchMmPerPx: Number(PINCH_MM_PER_PX.toFixed(6)),
  pinchSkeleton: {
    thumbCurl: PINCH.thumb,
    indexCurl: PINCH.index,
    tipCenterGapMm: Number((PINCH.gap * 1000).toFixed(3)),
    twoTipRadiusMm: Number((2 * HAND.tipRadius * 1000).toFixed(3)),
    clearanceMm: Number(((PINCH.gap - 2 * HAND.tipRadius) * 1000).toFixed(3)),
    openGapMm: Number((OPEN_GAP * 1000).toFixed(3)),
  },
  heldGrips: {
    fan: {
      curl: FAN_HELD.grip.curl,
      thingInHand: FAN_HELD.grip.thingInHand,
      seatMmPerPx: Number(SEAT_FAN_MM.toFixed(4)),
      closeMmPerPx: Number(CLOSE_FAN_MM.toFixed(4)),
      closeVsSeat: Number((SEAT_FAN_MM / CLOSE_FAN_MM).toFixed(2)),
      contactMmPerPx: Number(CONTACT_FAN_MM.toFixed(4)),
      contactVsSeat: Number((SEAT_FAN_MM / CONTACT_FAN_MM).toFixed(2)),
    },
    card: { curl: CARD_HELD.grip.curl, thingInHand: CARD_HELD.grip.thingInHand, seatMmPerPx: Number(SEAT_CARD_MM.toFixed(4)), closeMmPerPx: Number(CLOSE_CARD_MM.toFixed(4)), closeVsSeat: Number((SEAT_CARD_MM / CLOSE_CARD_MM).toFixed(2)) },
    chip: { curl: CHIP_HELD.grip.curl, thingInHand: CHIP_HELD.grip.thingInHand, seatMmPerPx: Number(SEAT_CHIP_MM.toFixed(4)), closeMmPerPx: Number(CLOSE_CHIP_MM.toFixed(4)), closeVsSeat: Number((SEAT_CHIP_MM / CLOSE_CHIP_MM).toFixed(2)) },
  },
  film: filmRes,
  rough: roughRes,
};
writeFileSync(resolve(outDir, "summary.json"), JSON.stringify(summary, null, 2) + "\n");
console.log(`[bench] Done in ${seconds(started).toFixed(1)}s -> ${outDir}`);
