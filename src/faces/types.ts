// THE TYPES OF src/faces (src/faces/CONTRACT.md says the same in words; read that first).
// Everything here is plain data. A Face is what one man's face is at one tick: a function of the
// world, the tick and the committed files, and of nothing else (kit/14-FACES.md; src/core/CONTRACT.md).
import type { ShowcaseConfig } from "../core/config";
import type { Vec3, World } from "../core/world";
import type { ManName } from "../game/events";

/** A turn in radians. In the head's own space: yaw to his left is positive, pitch down is positive. */
export interface Turn {
  yaw: number;
  pitch: number;
}

/** From the man's scene, room space: the point between his eyes, the way his trunk faces, and its up. */
export interface Seat {
  eyes: Vec3;
  forward: Vec3;
  up: Vec3;
  /** Half the distance between his eyes, metres. Left out: 0.04. Lets each eye aim at a near thing. */
  eyeHalfM?: number;
}

/** From the man's scene: face numbers that belong to a body action, each 0 to 1. All optional. */
export interface BodyFace {
  /** A draw on the cigar: the lips close on it and the cheeks pull in. */
  puff?: number;
  /** A grin that belongs to an action. */
  smile?: number;
  /** Brows up (above 0) or down (below 0), -1 to 1. */
  brow?: number;
}

/** Numbers of the head itself (src/faces/CONTRACT.md, section 8). Until the head file carries them, the STATED ones. */
export interface HeadNumbers {
  /** How far an eyeball turns when the eyeLook shape of that way is at 1, degrees. */
  eyeTurnDegrees: { in: number; out: number; up: number; down: number };
  /** The value of eyeBlinkLeft and eyeBlinkRight at which the lids meet. */
  blinkShutAt: { left: number; right: number };
}

/** One marked instant of a line (pipeline/faces/FORMAT.md). `s` is seconds from the line's start. */
export interface Moment {
  s: number;
  /** "closure": the lips are shut (M, B, P). "teeth": lower lip on the teeth (F, V). "peak": the mouth at its widest. "laugh": a pulse of a laugh. "rest": a pause with a resting mouth. */
  kind: "closure" | "teeth" | "peak" | "laugh" | "rest";
  /** 0 to 1: how much it matters among moments of its own kind. */
  weight: number;
  /** For a closure or a teeth moment: the stretch over which it holds, seconds from the line's start. */
  from: number;
  to: number;
}

/** A stretch of the line in which the line itself aims the eyes and lids (kit/14, section 6, last point). */
export interface LookMark {
  from: number;
  to: number;
}

/** A small move of the head or the brows on a word he leans on. */
export interface Accent {
  s: number;
  kind: "nod" | "brow" | "tilt" | "shake";
  /** 0 to 1. */
  strength: number;
  /** How long it takes, seconds. */
  seconds: number;
}

/** The performance of one row, as this folder plays it. Made from the pipeline's file by readPerformance. */
export interface Performance {
  lineId: string;
  man: ManName;
  /** Samples a second (faces.bakeHz) and how many there are. */
  hz: number;
  frames: number;
  seconds: number;
  /** True: made from the letters alone, no voice yet. */
  silent: boolean;
  /** One list of `frames` values for each shape that moves. A shape that is not here is 0. */
  curves: Record<string, Float32Array>;
  moments: Moment[];
  looks: LookMark[];
  accents: Accent[];
}

export interface FaceInput {
  man: ManName;
  world: Readonly<Pick<World, "seed" | "men" | "talk">>;
  tick: number;
  config: ShowcaseConfig;
  /** The performance of world.men[man].lineId, or null when he says nothing or the row has no file. */
  performance?: Performance | null;
  seat?: Seat;
  body?: BodyFace;
  /** True (and left out): steps of faces.stepHz. False: smooth. */
  stepped?: boolean;
  /** The line he said last, for the deeper breaths after a laugh. */
  lastPerformance?: Performance | null;
  head?: HeadNumbers;
}

export type LineState = "none" | "playing" | "no-file" | "over" | "cut";

export interface Face {
  man: ManName;
  tick: number;
  /** The face step the tick lies in. */
  step: number;
  /** Every shape name of the man, 0 up to faces.checks.maxShapeValue. */
  shapes: Record<string, number>;
  eyes: { left: Turn; right: Turn };
  /** Radians from the trunk's own facing: what the scene turns the head by. Roll to his left shoulder is positive. */
  head: { yaw: number; pitch: number; roll: number };
  /** Radians: the share of a big look that the shoulders take. */
  shoulders: { yaw: number };
  /** chest: -1 breathed out to 1 breathed in. depth: 1 is plain, more after a laugh. */
  breath: { chest: number; depth: number };
  /** 0 open to 1 shut. */
  blink: number;
  /** Room space: where the eyes aim. held: the look has settled. away: a glance away from a long look. */
  gaze: { point: Vec3; held: boolean; away: boolean };
  line: { id: string | null; state: LineState; second: number };
  layers: { mouth: "line" | "live"; lids: "live" | "line-look"; closure: number };
}
