// SHAPES BY NAME. Nothing in src/faces knows a number of a point or a place in a list: a shape is
// found by its name (faces.shapes in the config), a part of the head by the name of its node.
import { config as defaultConfig, shapeNames } from "../core/config";
import type { ShowcaseConfig } from "../core/config";
import type { ManName } from "../game/events";
import type { HeadNumbers } from "./types";

/** The order in which men are told apart when two blinks would fall together. */
export const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];

/** The names of the head's parts (pipeline/blender/look/README.md). */
export const PARTS = { head: "head", eyeLeft: "eyeball_L", eyeRight: "eyeball_R" } as const;

/** The node of each man's own thing in his head file. */
export const OWN_THING: Readonly<Record<string, string>> = { Sal: "cigar", Vince: "toothpick" };

/**
 * Carried pose offsets (and optional inner-end taper) for a man's own thing (head-local metres & Z roll).
 * B3962 (2): Vince pose c on pn; B4145 (`m293` lot `ux`): dy -2 mm, dN +7 mm along lower-lip normal
 * [0.480625, 0.100130, 0.871133], plus inner 10 mm taper (tip radius 1.80 -> 1.05 mm, ring 1 slid +8.5 mm).
 */
export const OWN_POSE: Readonly<
  Record<
    string,
    {
      readonly offsetM: readonly [number, number, number];
      readonly turnZRad: number;
      /** When true, the pose lift applies on the mouth hold alone and eases out during hand carry (B5520 (2)). */
      readonly mouthHoldOnly?: boolean;
      /** Extra mouth-hold Z lift (rad) around `pivotLocalM` eased out by laugh weight and before hand take (B5539 (4)). */
      readonly mouthExtraTurnZRad?: number;
      readonly pivotLocalM?: readonly [number, number, number];
      readonly taperInner?: {
        readonly axis: readonly [number, number, number];
        readonly tipScale: number;
        readonly ring1SlideM: number;
      };
    }
  >
> = {
  // B5361 (3) / B5520 (2) / B5539 (4): Sal's cigar base +3.0 deg about Z around local mouth end
  // p_in = [-0.012004, -0.001939, 0.006899] (0.00 mm shift at the mouth corner), mouth hold alone,
  // plus +10.5 deg extra mouth-hold lift (+13.5 deg at rest, eased to +3.0 deg on laugh and before hand take).
  Sal: {
    offsetM: [-0.000118, 0.000626, 0],
    turnZRad: (3.0 * Math.PI) / 180,
    mouthHoldOnly: true,
    mouthExtraTurnZRad: (10.5 * Math.PI) / 180,
    pivotLocalM: [-0.012004, -0.001939, 0.006899],
  },
  Vince: {
    // B16906: seat the shaft between the two showing rims on both
    // Tripo tiers. The taper below affects only the buried end.
    offsetM: [-0.01127877, 0.00507154, -0.00847189],
    turnZRad: (9.394074 * Math.PI) / 180,
    taperInner: {
      axis: [0.6061, -0.5150, 0.6061],
      tipScale: 1.05 / 1.80,
      ring1SlideM: 0.0085,
    },
  },
};

/** A man's own shapes (Sal's cigar, Vince's toothpick). */
export const ownShapes = (man: string, c: ShowcaseConfig = defaultConfig): string[] =>
  (c.faces.shapes.extras as Record<string, string[]>)[man] ?? [];

/** True for a shape of the mouth, jaw or tongue: a spoken line owns these while it plays. */
export const isMouthShape = (name: string, man?: string, c: ShowcaseConfig = defaultConfig): boolean =>
  name.startsWith("viseme_") ||
  name.startsWith("jaw") ||
  name.startsWith("mouth") ||
  name === "tongueOut" ||
  name === "cheekPuff" ||
  (man !== undefined && ownShapes(man, c).includes(name));

export const isEyeLook = (name: string): boolean => name.startsWith("eyeLook");
export const isBlink = (name: string): boolean => name === "eyeBlinkLeft" || name === "eyeBlinkRight";

/** Every shape of a man at 0. */
export const emptyShapes = (man: string, c: ShowcaseConfig = defaultConfig): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const n of shapeNames(man, c)) out[n] = 0;
  return out;
};

/**
 * The numbers a head file carries about itself: the extras of its node `head` (in three.js, the
 * node's userData). Null when the file does not carry the eye turns; the blink value falls back to
 * 1 when only that is not there.
 */
export const headNumbersOf = (extras: unknown): HeadNumbers | null => {
  const e = (extras ?? {}) as Record<string, any>;
  const turn = e.eyeTurnDegrees;
  if (!turn || !(turn.in > 0 && turn.out > 0 && turn.up > 0 && turn.down > 0)) return null;
  const shut = e.blinkShutAt;
  return {
    eyeTurnDegrees: { in: Number(turn.in), out: Number(turn.out), up: Number(turn.up), down: Number(turn.down) },
    blinkShutAt: shut && shut.left > 0 && shut.right > 0 ? { left: Number(shut.left), right: Number(shut.right) } : { left: 1, right: 1 },
  };
};

/** The ride of an own thing from the extras of its node, or null: only [x, y, z] lists of numbers are kept. */
export const rideMOf = (extras: unknown): Record<string, number[]> | null => {
  const ride = ((extras ?? {}) as Record<string, unknown>).rideM;
  if (!ride || typeof ride !== "object") return null;
  const out: Record<string, number[]> = {};
  for (const [name, m] of Object.entries(ride as Record<string, unknown>)) {
    if (Array.isArray(m) && m.length >= 3 && m.slice(0, 3).every((v) => typeof v === "number" && Number.isFinite(v))) out[name] = [m[0], m[1], m[2]];
  }
  return Object.keys(out).length > 0 ? out : null;
};

/**
 * Where a man's own thing (Sal's cigar) sits on the lip: its rest place plus, for every shape, the
 * shape's value times the move the head file gives for it (`extras.rideM` of the thing's node:
 * one [x, y, z] in metres a shape NAME, in the space of the thing's parent). A move only, no turn.
 * A shape the file does not list moves nothing.
 */
export const rideOf = (
  rest: readonly [number, number, number],
  rideM: Readonly<Record<string, readonly number[]>>,
  shapes: Readonly<Record<string, number>>,
): [number, number, number] => {
  let x = rest[0], y = rest[1], z = rest[2];
  for (const name in rideM) {
    const w = shapes[name] ?? 0;
    const m = rideM[name]!;
    if (w === 0 || m.length < 3) continue;
    x += w * m[0]!;
    y += w * m[1]!;
    z += w * m[2]!;
  }
  // Vince's pick alone. The file's additive lip ride was fitted to an
  // unstretched jaw. On the wide laugh its end runs through the upper
  // teeth, then out into the opening. Release the pinch as the corners
  // spread and roll onto the lower lip along a quadratic arc. These are
  // head-local corrections to the existing ride, not new face weights.
  if (rideM.vince_toothpickBite) {
    const jaw = Math.min(1, Math.max(0, shapes.jawOpen ?? 0));
    const stretch = Math.min(shapes.mouthStretchLeft ?? 0, shapes.mouthStretchRight ?? 0);
    // F1.29 stretches both corners without smiling. Only release for
    // the shared part of the laugh's 1.00 smile and 0.45 stretch.
    const smile = Math.min(shapes.mouthSmileLeft ?? 0, shapes.mouthSmileRight ?? 0);
    const t = Math.max(0, Math.min(1, stretch / 0.45, smile));
    const release = Math.min(1, t * 10);
    const bow = 4 * t * (1 - t);
    const held = jaw * (1 - release);
    x += -0.00011046 * held + release * (0.00490224 + 0.00201118 * t + 0.00134665 * bow);
    y +=  0.00037088 * held + release * (-0.00835905 - 0.00601073 * t - 0.00255192 * bow);
    z +=  0.00029111 * held + release * (0.00629032 - 0.01189579 * t + 0.00028649 * bow);
  }
  return [x, y, z];
};

/**
 * Where a man's shipped head is, without ".film.glb": `<site>assets/men/<man>-head`, the man in
 * small letters (kit/14, section 3; ruling B91). `site` is the base of the site and ends in "/".
 */
export const shippedHeadUrl = (site: string, man: string): string => `${site}assets/men/${man.toLowerCase()}-head`;

export type SeatEyeCell = "laugh" | "rest" | "scowl" | "sideEye";
export type SeatEyeInHead = {
  placeM: readonly [number, number, number];
  up: readonly [number, number, number];
};

// B3851 (2) / B3855 (1): Seat camera ([0, 1.25, 0.898], world up [0, 1, 0]) transformed into
// Vince's head node space (head.matrixWorld^-1, where (0, 0, 1) is the head's front and
// toothpick is parented to head) on the live capture page at C6.21 frame 40 (laugh, pitch -0.584 deg,
// yaw 45.963 deg) and You-facing rest/scowl/sideEye poses.
const VINCE_SEAT_EYE_IN_HEAD: Readonly<Record<SeatEyeCell, SeatEyeInHead>> = {
  laugh: {
    placeM: [-0.033391, -0.098559, 1.145566],
    up: [-0.003477, 0.999942, 0.010196],
  },
  rest: {
    placeM: [-0.033391, -0.098559, 1.145566],
    up: [-0.003477, 0.999942, 0.010196],
  },
  scowl: {
    placeM: [-0.033391, -0.098559, 1.145566],
    up: [-0.003477, 0.999942, 0.010196],
  },
  sideEye: {
    placeM: [-0.033391, -0.098559, 1.145566],
    up: [-0.003477, 0.999942, 0.010196],
  },
};

export const seatEyeInHead = (man: "Vince", cell: SeatEyeCell): SeatEyeInHead => {
  if (man !== "Vince") throw new Error(`seatEyeInHead: unsupported man "${String(man)}"`);
  return VINCE_SEAT_EYE_IN_HEAD[cell];
};
