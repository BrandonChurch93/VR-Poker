// What makes one man's stand-in his own (kit/02-SUBJECT.md, What makes each man himself; kit/14-FACES.md,
// section 4). Each man's folder holds one of these; the shared puppet code reads it.
import type { ManName } from "../../../game/events";

/** Shares of his standing height, read by eye off picture L. The first four add up to 1. */
export interface Build {
  /** Floor to hip joint. */
  legs: number;
  /** Hip joint to the base of the neck (the shoulder line). */
  trunk: number;
  /** Shoulder line to the centre of the head (his eyes). */
  neck: number;
  /** Centre of the head to the top of his hair. Also the radius of the stand-in head. */
  headTop: number;
  /** Half the distance between the shoulder joints. */
  shoulderHalf: number;
  upperArm: number;
  /** Elbow to the middle of the palm. */
  forearm: number;
  /** Half the depth of the chest, front to back. */
  chestDepth: number;
}

export interface Business {
  /** A name of the action table. */
  action: string;
  /** How often against the others. */
  weight: number;
  /** A tell that makes it come this many times as often while it shows. */
  tell?: string;
  times?: number;
}

export interface Character {
  name: ManName;
  /** The unit of config.units, also the first word of his part ids and of his random streams. */
  unit: "sal" | "vince" | "donnie";
  build: Build;
  /** How big his gestures are (1 is plain), and how long his changes of pose take against the plain time. */
  gesture: number;
  tempo: number;
  idle: {
    /** Seconds between two shifts of his weight, and how far he shifts (radians). */
    shiftSeconds: number;
    shiftSize: number;
    /** How far his chest rises with a breath, metres, and the seconds of one breath. */
    breathM: number;
    breathSeconds: number;
    /** Seconds between blinks, on average; seconds between small darts of the eyes. */
    blinkSeconds: number;
    dartSeconds: number;
    /** A restless bounce of the knee, metres. 0 for a man who sits still. */
    bounceM: number;
  };
  /** Seconds between two pieces of idle business, lowest and highest. */
  businessSeconds: readonly [number, number];
  business: readonly Business[];
  /** How often he looks at the player when the player's hands move, 0 to 1. */
  watchesPlayer: number;
  /** Flat colours of the stand-in: trunk, head, arms. */
  colours: { trunk: number; head: number; arms: number; mark: number };
}
