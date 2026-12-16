// What makes one man's stand-in his own (kit/02-SUBJECT.md, What makes each man himself; kit/14-FACES.md,
// section 4). Each man's folder holds one of these; the shared puppet code reads it.
import type { Object3D } from "three";
import type { Stage } from "../../../core/world";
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

/**
 * How the man's stand-ins flag themselves (src/core/CONTRACT.md, F). Each man's folder writes these with
 * his part ids as plain strings, because the parts check reads the source for them.
 */
export interface Flags {
  /** The shapes: the whole puppet, his head (inside the puppet), and the thing in his mouth if he has one. */
  shapes(stage: Stage, shapes: { body: Object3D; head: Object3D; own: Object3D | null }): void;
  /** An action of the action table has begun. A name with no part of its own flags nothing. */
  /** `variant` is the one just picked, so that a folder can flag an action only when its built man does not play that performance himself. */
  action(name: string, variant: number): void;
  /** He turns to look at the player or at another man. */
  look(at: "player" | "man"): void;
  /** One of his tells is showing. */
  tell(): void;
  /** By the id of a line of his: the action he does as he begins to say it, and the flag of that act's part. */
  acts: Readonly<Record<string, { action: string; flag(): string }>>;
}

/**
 * How long the state names a cut sip, in puppet steps (`homing` of a man's slice, src/scenes/sal/puppet/system.ts):
 * a ceiling over the longest walk home of Sal's, 39 puppet steps (23 of the sip's own and the ease of 16),
 * which tests/scene.sal.walkhome measures at every cut point and holds under this count.
 */
export const HOMING_STEPS = 40;

export interface Character {
  name: ManName;
  /**
   * The actions whose cut the state names until the walk home is over (`homing` of his slice), and for how
   * many puppet steps. Given for a man whose drawer walks a cut action home over more than BEFORES_STEPS
   * (Sal's sip). Without it the field is never written.
   */
  homing?: {
    actions: readonly string[];
    steps: number;
    /**
     * The steps of his body the walk home takes from a cut of `action`, variant `variant`, on its step `step`
     * (the drawer's own count; Sal: src/scenes/sal/built/walkhome.ts). Left out: `steps`, the ceiling.
     */
    walk?: (action: string, variant: number, step: number) => number;
  };
  /**
   * How many puppet steps a start must have run, when the next one began, for `befores` to end at it
   * (`beforesAfterStart`, src/scenes/sal/puppet/system.ts; the lead's B2709 (1), Dec 7, 2026). Given for a
   * man whose drawer walks a cut action home over more than BEFORES_STEPS and reads it from `befores` (the
   * built Vince and Donnie). Left out: BEFORES_STEPS, 9, and his list is the one written before. Sal leaves
   * it out: his cut sip is named by `homing`.
   */
  beforesKeepSteps?: number;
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
  flags: Flags;
  /** Flat colours of the stand-in: trunk, head, arms. */
  colours: { trunk: number; head: number; arms: number; mark: number };
}
