// THE TYPES OF src/faces (src/faces/CONTRACT.md says the same in words; read that first).
// Everything here is plain data. A Face is what one man's face is at one tick: a function of the
// world, the tick and the committed files, and of nothing else (kit/14-FACES.md; src/core/CONTRACT.md).
import type { ShowcaseConfig } from "../core/config";
import type { ManState, SoundEvent, SpokenLine, Vec3 } from "../core/world";
import type { ManName } from "../game/events";
import type { LaughSound, WordlessStart } from "./laugh-sound";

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

/** From the man's scene: a body laugh action in progress (actions.ts:laugh). */
export interface BodyLaugh {
  /** Tick the body's laugh action started (`s.actionSince`). */
  since: number;
  /** Tick the body's laugh action ends (`s.actionUntil`). */
  until: number;
  /** 0 to 1: the body clip's mouth-opening pulse at this tick (`told.mouthOpen`). */
  open: number;
}

/** From the man's scene: face numbers that belong to a body action, each 0 to 1. All optional. */
export interface BodyFace {
  /** A draw on the cigar: the lips close on it and the cheeks pull in. */
  puff?: number;
  /** A grin that belongs to an action. */
  smile?: number;
  /** Brows up (above 0) or down (below 0), -1 to 1. */
  brow?: number;
  /** Present while the man's body action is `laugh`: eases in/out and pulses jaw/lips/eyes/cheeks. */
  laugh?: BodyLaugh;
  /** One eyebrow alone, up, 0 to 1 (B8084: before C11.06 Vince "only raises an eyebrow"). The caller eases it. */
  browOne?: number;
  /** "open": no blink of his shows while this stands (B8084: a stare held outside a row). */
  lids?: "open";
}

/** Numbers of the head itself (CONTRACT, section 8). Until the head file carries them, the STATED ones. */
export interface HeadNumbers {
  /** How far an eyeball turns when the eyeLook shape of that way is at 1, degrees. */
  eyeTurnDegrees: { in: number; out: number; up: number; down: number };
  /** The value of eyeBlinkLeft and eyeBlinkRight at which the lids meet. */
  blinkShutAt: { left: number; right: number };
  /**
   * Each eyeball's own angle against the head's forward with no look laid, degrees (yaw to his left and pitch
   * down are positive): src/faces/heads.own.json. Left out when the balls stand on the head's forward.
   */
  eyeOwnDegrees?: { left: { yaw: number; pitch: number }; right: { yaw: number; pitch: number } };
}

/** A marked stretch of a line (pipeline/faces/FORMAT.md, section 4). Frames, both ends counted. */
export interface Mark {
  kind: "closed" | "teeth" | "open" | "rest";
  first: number;
  last: number;
  best: number;
}

/** A small move on a word he leans on (FORMAT, section 6). `frame` is the peak; rise and fall are frames. */
export interface Accent {
  kind: "nod" | "lift" | "beat" | "brow";
  frame: number;
  amount: number;
  rise: number;
  fall: number;
}

/** The mood from a frame on, until the next (FORMAT, section 7). It is already in the curves. */
export interface MoodSpan {
  frame: number;
  name: string;
  strength: number;
}

/** The performance of one row, as readPerformance gives it from public/faces/<row id>.json. */
export interface Performance {
  v: 1;
  id: string;
  man: ManName;
  kind: string;
  /** True: made from the letters alone, no voice yet. */
  silent: boolean;
  seconds: number;
  /** Frames a second (faces.bakeHz) and how many there are. */
  hz: number;
  frames: number;
  timing: { from: string; checked: boolean };
  /** For each shape the line moves: one byte a frame, or one byte held. A byte b is the value b / 255. */
  curves: Record<string, Uint8Array | number>;
  /** [first frame, last frame, word]: for a caption and the viewer. Nothing here moves by it. */
  words: [number, number, string][];
  marks: Mark[];
  steps: { hz: number; per: number; picks: string[] };
  accents: Accent[];
  mood: MoodSpan[];
  /** [first frame, last frame]: on these frames the file's own lid, squint and wide curves win over the live lids. */
  looks: [number, number][];
  /** Optional wordless sound-burst & 30 Hz level record (B613, B622) loaded beside the voice file. */
  sound?: LaughSound | null;
}

/** What of the game a face may read (src/faces/acts.ts): only what the table shows every seat. */
export interface FaceGame {
  readonly view: { readonly stage: string; readonly showdown: { readonly endedBy: string; readonly winners: readonly string[]; readonly shown: readonly { readonly seat: string; readonly handKind: string }[] } | null } | null;
  readonly pending: { readonly actor: string; readonly what: string } | null;
  readonly waitingSince: number;
}

/** The parts of the world faceAt reads. A whole World fits. */
export interface FaceWorld {
  seed: number;
  men: Record<ManName, ManState>;
  talk: { speaking: readonly SpokenLine[] };
  /** Left out by a caller with no game (a bench, a viewer): then no act that reads it is played. */
  game?: FaceGame;
  /** The night's sound log, read only (src/faces/acts.ts `firstRowSince`). Left out by a caller with none. */
  sound?: { readonly events: readonly Readonly<Pick<SoundEvent, "tick" | "action" | "kind" | "source">>[] };
}

export interface FaceInput {
  man: ManName;
  world: Readonly<FaceWorld>;
  tick: number;
  config: ShowcaseConfig;
  /** The performance of world.men[man].lineId, or null when he says nothing or the row has no file. */
  performance?: Performance | null;
  /** The performance of the line he said last: for the way out of a line, and deeper breaths after a laugh. */
  lastPerformance?: Performance | null;
  seat?: Seat;
  body?: BodyFace;
  /** True (and left out): steps of faces.stepHz. False: smooth. */
  stepped?: boolean;
  head?: HeadNumbers;
  /** His resting face between lines. Left out: restOf(man). */
  rest?: Readonly<Record<string, number>>;
  /** Optional wordless sound-burst & 30 Hz level record (B613) overriding `performance.sound`. */
  laughSound?: LaughSound | null;
  /** Optional manifest `timing.wordlessStart` override (B856 (6)); defaults to registered manifest timing. */
  wordlessStart?: WordlessStart | null;
  /**
   * Optional applied yaw/pitch of the drawn head and shoulders (B2125 (3) / B2093 (4)).
   * When a hold (e.g. glass-up sip easing) turns or eases the head and shoulders after or outside the
   * reader's own pose, pass the drawn angles here so the eyes aim using what is actually drawn.
   */
  appliedLook?: AppliedLook | null;
}

export interface AppliedLook {
  headYaw: number;
  headPitch?: number;
  shouldersYaw: number;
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
  /**
   * Radians: each eyeball's own angle with no look laid, which the aim takes off so that the ball's forward (not
   * the head's) is what `eyes` turns. There only when a look is laid and the head carries the angles
   * (`HeadNumbers.eyeOwnDegrees`); `applyFace` reads it. `eyes` and the eyeLook shapes do not change by it.
   */
  eyesOwn?: { left: Turn; right: Turn };
  /** Radians from the trunk's own facing: what the scene turns the head by. Roll to his left shoulder is positive. */
  head: { yaw: number; pitch: number; roll: number };
  /** Radians: the share of a big look that the shoulders take. */
  shoulders: { yaw: number };
  /** chest: -1 breathed out to 1 breathed in. depth: 1 is plain, more after a laugh. beat: 0 to 1, a pulse of a laugh now. */
  breath: { chest: number; depth: number; beat: number };
  /** 0 open to 1 shut. */
  blink: number;
  /** Room space: where the eyes aim. held: the look has settled. away: a glance away from a long look. */
  gaze: { point: Vec3; held: boolean; away: boolean };
  /** frame: the frame of the file the face shows, or -1. closed: that frame lies in a marked closure. */
  line: { id: string | null; state: LineState; frame: number; closed: boolean; silent: boolean; mood: string | null };
  /** Who has the mouth and the lids at this tick (kit/14, section 6, last point). */
  layers: { mouth: "line" | "live"; lids: "live" | "line-look"; ease: number };
  /** 0 to 1: active laugh weight alone (sound laugh hold, wordless laugh hold, or speaking-row laugh envelope; 0 at rest/smile/speech). */
  laughWeight?: number;
  /** The face-only act of a row with no recording he is on, and the frame of its file shown (src/faces/acts.ts). Left out with none. */
  act?: { id: string; frame: number };
}
