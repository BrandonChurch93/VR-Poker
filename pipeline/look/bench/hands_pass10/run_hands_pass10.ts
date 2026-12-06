#!/usr/bin/env npx tsx
// Phase 4 `hands` unit — Pass 7 (M155 Call 246) bench runner.
// Uses ONE poser: imports `captureClayHandRest` and `poseClayHand` directly from
// `/src/hands/clay-pose.ts` in the browser (ZERO bench-side poser, ZERO fistMode).
// Closed fist uses `CURLS.fist` ([0.6, 0.9, 0.9, 0.9, 0.9]) directly through the shared poser.
// Every shot is tip-checked across all 5 tips (thumb, index, middle, ring, pinky).
// Renders held things (fan, single card, poker chip) using the game's own `gripFor`,
// `holdOf`, and `fanCardPose` from seat + close, plus palm-side close-ups for card and chip.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildSync } from "esbuild";
// @ts-ignore — JS helper module
import { args, openPage, pngOf, now, seconds, writeRecord } from "../../../../tools/lib/page.mjs";
// @ts-ignore — JS helper module
import { root, config } from "../../../../tools/lib/paths.mjs";
import type { FiveFingers, HandSide, Pose, Quat, Vec3 } from "../../../../src/core/world";
import { HAND, PINCH, OPEN_GAP, fingerChain, fingerJointAngles, thumbChain } from "../../../../src/hands/skeleton";
import { CURLS } from "../../../../src/hands/poses";
import { gripFor } from "../../../../src/hands/grips";
import { add, cross, norm, qAxis, qMul, rot, scale, sub } from "../../../../src/hands/math";
import { FAN, fanCardPose } from "../../../../src/scenes/table/cards";
import { FAN_PLATE_BELOW_MIDDLES_M } from "../../../../src/scenes/table/index";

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

const a = args();
const cfg = config();
const preset = a.flag("preset", "hand.before-draw");
const seed = Number(a.flag("seed", cfg.seed));
const frame = Number(a.flag("frame", "0"));
const outDir = resolve(a.flag("out", "pipeline/look/bench/hands_pass10/raw"));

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

// Compute held-thing poses directly from the game's own gripFor + holdOf + fanCardPose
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

const SEAT_CAM = { place: [0, 1.20, 0.90] as Vec3, aim: [0, 0.86, 0.05] as Vec3, fov: 70 };

// Exact optical scale helper: mm/px at target plane distance d (m) for 720 px tall frame
function mmPerPxAt(camPlace: Vec3, target: Vec3, fovDeg: number, heightPx = 720) {
  const d = Math.hypot(camPlace[0] - target[0], camPlace[1] - target[1], camPlace[2] - target[2]);
  return (2 * d * 1000 * Math.tan((fovDeg * Math.PI) / 360)) / heightPx;
}

const POSE_OPEN_CAM = { place: [0.0, 0.895, 1.00] as Vec3, aim: [0.0, 0.895, -0.25] as Vec3, fov: 16.0 };
const POSE_OPEN_MM_PER_PX = mmPerPxAt(POSE_OPEN_CAM.place, [0.0, 0.895, -0.25], POSE_OPEN_CAM.fov);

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

// Fan close & contact cameras
const SEAT_FAN_MM = mmPerPxAt(SEAT_CAM.place, FAN_HELD.poses[2].p, SEAT_CAM.fov);
const CLOSE_FAN_CAM = {
  place: handLocal(HELD_FAN_WRIST, "left", [0.12, -0.44, -0.12]),
  aim: handLocal(HELD_FAN_WRIST, "left", [0.02, -0.056, -0.10]),
  fov: 30,
};
const CLOSE_FAN_MM = mmPerPxAt(CLOSE_FAN_CAM.place, FAN_HELD.poses[2].p, CLOSE_FAN_CAM.fov);

const CONTACT_FAN_AIM = handLocal(HELD_FAN_WRIST, "left", [0.028, -0.056, -0.10]);
const CONTACT_FAN_CAM = {
  place: handLocal(HELD_FAN_WRIST, "left", [0.34, -0.06, -0.13]),
  aim: CONTACT_FAN_AIM,
  fov: 22,
};
const CONTACT_FAN_MM = mmPerPxAt(CONTACT_FAN_CAM.place, CONTACT_FAN_AIM, CONTACT_FAN_CAM.fov);

// Card close (edge-on) & palm-side close cameras
const SEAT_CARD_MM = mmPerPxAt(SEAT_CAM.place, CARD_HELD.poses[0].p, SEAT_CAM.fov);
const CLOSE_CARD_AIM = handLocal(HELD_CARD_WRIST, "right", [0.028, -0.058, -0.090]);
const CLOSE_CARD_CAM = {
  place: handLocal(HELD_CARD_WRIST, "right", [0.30, -0.065, -0.11]),
  aim: CLOSE_CARD_AIM,
  fov: 22,
};
const CLOSE_CARD_MM = mmPerPxAt(CLOSE_CARD_CAM.place, CLOSE_CARD_AIM, CLOSE_CARD_CAM.fov);

const PALM_CARD_CAM = {
  place: handLocal(HELD_CARD_WRIST, "right", [0.05, -0.35, -0.095]),
  aim: CLOSE_CARD_AIM,
  fov: 24,
};
const PALM_CARD_MM = mmPerPxAt(PALM_CARD_CAM.place, CLOSE_CARD_AIM, PALM_CARD_CAM.fov);

// Chip close (edge-on) & palm-side close cameras
const SEAT_CHIP_MM = mmPerPxAt(SEAT_CAM.place, CHIP_HELD.poses[0].p, SEAT_CAM.fov);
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

const PALM_CHIP_CAM = {
  place: handLocal(HELD_CHIP_WRIST, "right", [0.05, -0.30, -0.085]),
  aim: CLOSE_CHIP_AIM,
  fov: 22,
};
const PALM_CHIP_MM = mmPerPxAt(PALM_CHIP_CAM.place, CLOSE_CHIP_AIM, PALM_CHIP_CAM.fov);

interface HandSpec {
  pos: Vec3;
  fingers?: Vec3;
  palm?: Vec3;
  quat?: Quat;
  pinch?: number;
  curl?: FiveFingers;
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
    // Pure frontal open palm (zero tilt) at exact known mm/px for automatic 29-row outline ruler vs H3
    name: "pose_open",
    cam: POSE_OPEN_CAM,
    left: null,
    right: {
      pos: [0.0, 0.84, -0.25],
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
    // Pinch FRONT view matching H3's O-hand at exact known mm/px (pads kiss at one spot, open O-ring)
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
    // Closed fist FRONT: posed via CURLS.fist through the shared src/hands/clay-pose.ts poser (NO fistMode!)
    name: "pose_fist_front",
    cam: { place: [0.0, 0.865, 1.33], aim: [0.0, 0.865, 0.08], fov: 14.8 },
    left: null,
    right: {
      pos: [0.0, 0.845, 0.08],
      fingers: [0.0, 0.98, -0.16],
      palm: [0.0, 0.16, 0.98],
      pinch: 0,
      curl: CURLS.fist,
    },
  },
  {
    // Closed fist from SEAT view: CURLS.fist through the shared poser
    name: "pose_fist_seat",
    cam: SEAT_CAM,
    left: REST_LEFT,
    right: {
      pos: [0.14, 0.86, 0.48],
      fingers: [-0.14, 0.22, -0.96],
      palm: [-0.15, -0.96, -0.22],
      pinch: 0,
      curl: CURLS.fist,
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

// Film-only held things placed by the GAME'S OWN GRIPS (seat, close, plus palm-side for card & chip)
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
    name: "held_card_palm",
    cam: PALM_CARD_CAM,
    left: null,
    right: { pos: HELD_CARD_WRIST.p, quat: HELD_CARD_WRIST.q, pinch: CARD_HELD.grip.pinch, curl: CARD_HELD.grip.curl },
    held: { kind: "card", poses: CARD_HELD.poses },
    opticalMeta: { mmPerPx: Number(PALM_CARD_MM.toFixed(4)), vsSeatScale: Number((SEAT_CARD_MM / PALM_CARD_MM).toFixed(2)) },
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
  {
    name: "held_chip_palm",
    cam: PALM_CHIP_CAM,
    left: null,
    right: { pos: HELD_CHIP_WRIST.p, quat: HELD_CHIP_WRIST.q, pinch: CHIP_HELD.grip.pinch, curl: CHIP_HELD.grip.curl },
    held: { kind: "chip", poses: CHIP_HELD.poses },
    opticalMeta: { mmPerPx: Number(PALM_CHIP_MM.toFixed(4)), vsSeatScale: Number((SEAT_CHIP_MM / PALM_CHIP_MM).toFixed(2)) },
  },
];

async function runTier(tier: "film" | "rough", shotsSpec: ShotSpec[], lampParam: "0" | "1" = "1", nameSuffix = "") {
  const { page, close, consoleLines } = await openPage({
    width: 1280,
    height: 720,
    tier,
    seed,
    query: { preset, bench: "men", lamp: lampParam },
  });
  const results: Record<string, any> = {};
  try {
    await page.evaluate(async ({ preset, seed }: any) => {
      const t = await (window as any).vrPoker.makeTake({ preset, seed });
      await (window as any).vrPoker.loadTake(t.text);
    }, { preset, seed });
    await page.evaluate((f: number) => (window as any).vrPoker.still("room.v1", f), frame);

    // Bundle and inject the shared poser directly from src/hands/clay-pose.ts (ONE poser for game & bench!)
    const clayPoseBundle = buildSync({
      entryPoints: [resolve(root, "src/hands/clay-pose.ts")],
      bundle: true,
      format: "iife",
      globalName: "vrPokerClayPose",
      write: false,
    }).outputFiles[0].text;
    await page.addScriptTag({ content: clayPoseBundle });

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
        const rig = (window as any).vrPokerClayPose.captureClayHandRest(added);
        (window as any).vrPokerHands = (window as any).vrPokerHands || {};
        (window as any).vrPokerHands[side] = rig;
        return { ...info, boneCount: Object.keys(rig.bones).length };
      }, { side, b64 });
    };

    const leftInfo = await loadGlb("left");
    const rightInfo = await loadGlb("right");
    const emissiveAudit = await page.evaluate(() => {
      const checked: Array<{ side: string; mesh: string; mat: string; emissiveHex: number; emissiveIntensity: number; hasEmissiveMap: boolean }> = [];
      for (const side of ["left", "right"]) {
        const rig = (window as any).vrPokerHands?.[side];
        if (!rig) continue;
        rig.root.traverse((o: any) => {
          if (!o.isMesh) return;
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          for (const m of mats) {
            if (!m) continue;
            const hex = m.emissive ? m.emissive.getHex() : 0;
            const intensity = typeof m.emissiveIntensity === "number" ? m.emissiveIntensity : 0;
            checked.push({
              side,
              mesh: o.name || "",
              mat: m.name || "",
              emissiveHex: hex,
              emissiveIntensity: intensity,
              hasEmissiveMap: Boolean(m.emissiveMap),
            });
          }
        });
      }
      const nonZero = checked.filter((r) => (r.emissiveHex !== 0 && r.emissiveIntensity > 0) || r.hasEmissiveMap);
      return { totalMaterials: checked.length, emissiveCount: nonZero.length, nonZero, checked };
    });
    results._loaded = { left: leftInfo, right: rightInfo, emissiveAudit };

    // Measure exact seat baseline WITH hands hidden for hands' own draw call share
    const noHandsStats = await page.evaluate(async ({ cam, frame }: any) => {
      (window as any).vrPokerHands.left.root.visible = false;
      (window as any).vrPokerHands.right.root.visible = false;
      (window as any).vrPoker.setCamera(cam.place, cam.aim, cam.fov);
      await (window as any).vrPoker.still("room.v1", frame);
      return (window as any).vrPoker.stats();
    }, { cam: SEAT_CAM, frame });
    results._seatWithoutHands = noHandsStats;

    // Pre-compute hand quaternions in Node so browser receives exact Quat for every hand
    const resolvedShots = shotsSpec.map((shot) => ({
      ...shot,
      left: shot.left
        ? { ...shot.left, quat: shot.left.quat ?? qFacing(shot.left.fingers!, shot.left.palm!) }
        : null,
      right: shot.right
        ? { ...shot.right, quat: shot.right.quat ?? qFacing(shot.right.fingers!, shot.right.palm!) }
        : null,
    }));

    for (const shot of resolvedShots) {
      const t0 = now();
      const res = await page.evaluate(async ({ shot, frame }: any) => {
        const clay = (window as any).vrPokerClayPose;
        const hands = (window as any).vrPokerHands;
        const props = (window as any).vrPokerHeldProps || { cards: [], chip: null };
        for (const c of props.cards) c.visible = false;
        if (props.chip) props.chip.visible = false;

        const tipErrs: Record<string, any> = {};
        for (const side of ["left", "right"] as const) {
          const p = shot[side];
          if (!p) {
            hands[side].root.visible = false;
            continue;
          }
          hands[side].root.visible = true;
          tipErrs[side] = clay.poseClayHand(
            hands[side],
            side,
            { p: p.pos, q: p.quat },
            p.pinch ?? 0,
            p.curl ?? [0.30, 0.28, 0.34, 0.40, 0.46],
          );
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

      const file = resolve(outDir, `${shot.name}${nameSuffix}_${tier}.png`);
      writeFileSync(file, pngOf(res.dataUrl));
      writeRecord(file, { what: `hands pass 10 bench (lamp=${lampParam}, main light + G3 grade)`, tier, lamp: lampParam, preset, seed, frame, shot: `${shot.name}${nameSuffix}`, stats: res.stats, tipErrs: res.tipErrs, opticalMeta: shot.opticalMeta });
      results[shot.name] = { file, stats: res.stats, tipErrs: res.tipErrs, opticalMeta: shot.opticalMeta };
      console.log(`[bench] ${shot.name}${nameSuffix} (${tier}, lamp=${lampParam}): calls=${res.stats.perSample.calls} tris=${res.stats.perSample.triangles} tipErr=${JSON.stringify(res.tipErrs)} (${seconds(t0).toFixed(1)}s)`);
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

const onlyOpen = a.flag("only-open", "0") === "1";
if (onlyOpen) {
  const openShot = COMMON_SHOTS.filter((s) => s.name === "pose_open");
  await runTier("film", openShot);
  await runTier("rough", openShot);
  console.log(`[bench] Updated pose_open (film & rough) in ${seconds(started).toFixed(1)}s -> ${outDir}`);
  process.exit(0);
}

const ROUGH_ONLY = process.argv.includes("--rough-only");
const prevSummary = ROUGH_ONLY ? JSON.parse(readFileSync(resolve(outDir, "..", "summary.json"), "utf8")) : null;
const filmRes = ROUGH_ONLY ? prevSummary.film : await runTier("film", [...COMMON_SHOTS, ...FILM_HELD_SHOTS], "1", "");
const roughRes = await runTier("rough", [...COMMON_SHOTS, ...FILM_HELD_SHOTS], "1", "");
const darkShots = COMMON_SHOTS.filter((s) => s.name === "pose_open" || s.name === "watch_face" || s.name === "seat_rest");
const darkFilmRes = ROUGH_ONLY ? prevSummary.darkRoom : await runTier("film", darkShots, "0", "_dark");

const pinchTh = thumbChain("right", PINCH.thumb);
const pinchIx = fingerChain("right", 1, PINCH.index);
const pinchIxAnglesDeg = fingerJointAngles(1, PINCH.index).map((r) => Number(((r * 180) / Math.PI).toFixed(2)));
const pinchPoly = [pinchTh[1], pinchTh[2], pinchTh[3], pinchIx[3], pinchIx[2], pinchIx[1], pinchIx[0]].map((p) => [p[1] * 1000, p[2] * 1000]);
let pinchLoopAreaYzMm2 = 0;
for (let i = 0; i < pinchPoly.length; i++) {
  const [y1, z1] = pinchPoly[i]!;
  const [y2, z2] = pinchPoly[(i + 1) % pinchPoly.length]!;
  pinchLoopAreaYzMm2 += y1 * z2 - y2 * z1;
}
pinchLoopAreaYzMm2 = Math.abs(pinchLoopAreaYzMm2) * 0.5;
const pinchYs = pinchPoly.map((p) => p[0]!);
const pinchZs = pinchPoly.map((p) => p[1]!);
const pinchSpanY = Math.max(...pinchYs) - Math.min(...pinchYs);
const pinchSpanZ = Math.max(...pinchZs) - Math.min(...pinchZs);
const pinchLoopAspect = Math.max(pinchSpanY, pinchSpanZ) / Math.max(1, Math.min(pinchSpanY, pinchSpanZ));

const summary = {
  madeSeconds: Number(seconds(started).toFixed(1)),
  poserSource: "/src/hands/clay-pose.ts",
  fistCurls: CURLS.fist,
  poseOpenMmPerPx: Number(POSE_OPEN_MM_PER_PX.toFixed(6)),
  pinchMmPerPx: Number(PINCH_MM_PER_PX.toFixed(6)),
  pinchSkeleton: {
    thumbCurl: PINCH.thumb,
    indexCurl: PINCH.index,
    tipCenterGapMm: Number((PINCH.gap * 1000).toFixed(3)),
    twoTipRadiusMm: Number((2 * HAND.tipRadius * 1000).toFixed(3)),
    clearanceMm: Number(((PINCH.gap - 2 * HAND.tipRadius) * 1000).toFixed(3)),
    openGapMm: Number((OPEN_GAP * 1000).toFixed(3)),
    loopAreaYzMm2: Number(pinchLoopAreaYzMm2.toFixed(1)),
    loopAspect: Number(pinchLoopAspect.toFixed(2)),
    indexJointAnglesDeg: pinchIxAnglesDeg,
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
    card: {
      curl: CARD_HELD.grip.curl,
      thingInHand: CARD_HELD.grip.thingInHand,
      seatMmPerPx: Number(SEAT_CARD_MM.toFixed(4)),
      closeMmPerPx: Number(CLOSE_CARD_MM.toFixed(4)),
      closeVsSeat: Number((SEAT_CARD_MM / CLOSE_CARD_MM).toFixed(2)),
      palmMmPerPx: Number(PALM_CARD_MM.toFixed(4)),
      palmVsSeat: Number((SEAT_CARD_MM / PALM_CARD_MM).toFixed(2)),
    },
    chip: {
      curl: CHIP_HELD.grip.curl,
      thingInHand: CHIP_HELD.grip.thingInHand,
      seatMmPerPx: Number(SEAT_CHIP_MM.toFixed(4)),
      closeMmPerPx: Number(CLOSE_CHIP_MM.toFixed(4)),
      closeVsSeat: Number((SEAT_CHIP_MM / CLOSE_CHIP_MM).toFixed(2)),
      palmMmPerPx: Number(PALM_CHIP_MM.toFixed(4)),
      palmVsSeat: Number((SEAT_CHIP_MM / PALM_CHIP_MM).toFixed(2)),
    },
  },
  film: filmRes,
  rough: roughRes,
  darkRoom: darkFilmRes,
};
writeFileSync(resolve(outDir, "../summary.json"), JSON.stringify(summary, null, 2) + "\n");
console.log(`[bench] Done in ${seconds(started).toFixed(1)}s -> ${outDir}`);
