// THE BUILT SAL, JOINED: his body's file, his head's file and the face player, posed for one tick.
// three.js and no drawing: the browser and Node both run it (tests/scene.sal.*.test.ts).
// Each drawn frame, in the order of src/faces/CONTRACT.md, section 11:
//   0. the cigar changes hands, when the performance's step says so (cigar.json, made from the body's record)
//   1. the body's performance writes EVERY bone, `neck` and `head` too, from the file's rest pose: nothing is
//      left from the frame before
//   2. faceAt   3. applyFace   4. applyBody
//   5. the shoulders by face.shoulders.yaw and the chest by face.breath, on top of the performance; then the
//      laugh's beat on the two shoulder bones by face.breath.beat (beat.json, the body's number)
// The pose is a function of world.men.Sal, the seed and the tick alone: it changes only on a puppet step
// (the face on its own step), so frames may be drawn in any order and twice.
import * as THREE from "three";
import { clockNumbers, type ShowcaseConfig } from "../../../core/config";
import { applyBody, bodyOf, mountHead, moveOwnThing, type Body } from "../../../faces/body";
import { faceAt } from "../../../faces/face";
import { breathAt, liveOf } from "../../../faces/live";
import { applyFace, type Head } from "../../../faces/head";
import { rideOf } from "../../../faces/names";
import type { Face, FaceWorld, Performance, Seat } from "../../../faces/types";
import { SAL } from "../character";
import * as puppetPose from "../puppet/pose";
import { frameOf, keysOf, poseOf } from "../puppet/pose";
import beatFile from "./beat.json";
import cigarSteps from "./cigar.json";
import { easeAt, IDLE_ROWS_DRAWN, performanceAt, type CigarStepsRow, type Ease, type Now, type Shows } from "./played";
import showsFile from "./shows.json";

/**
 * How far the chest rises at a full breath in, metres. A STARTING NUMBER, not the kit's: the kit and the
 * config give face.breath as -1 to 1 and no size. It is the stand-in's own (src/scenes/sal/character.ts,
 * idle.breathM), read from there, so the two men breathe by one number until the kit names one.
 */
export const BREATH_M = SAL.idle.breathM;
/** The bone the shoulders' turn and the breath go on: it carries both arms and the neck. */
export const CHEST = "chest";
/**
 * THE SHOULDER BEAT OF A LAUGH (the lead, Dec 2, 2026, 3:04 PM MT; kit/14-FACES.md line 64: "Each pulse is a small
 * jaw, cheek and shoulder beat"). The body's number, by its name (beat.json, made by `npm run sal:played` from the
 * body's key `laughBeat`): at `face.breath.beat` b each bone named there turns about its own X axis by
 * b x `shoulderTurnDegAtBeat1` x the bone's share, on top of what the action holds. The scene adds no number.
 */
export interface Beat {
  shoulderTurnDegAtBeat1: number;
  bones: Readonly<Record<string, number>>;
}
/**
 * THE BEAT AND THE FACE'S STEP (the lead, Dec 2, 2026, 4:16 PM MT). On the page the face is on its steps (15 a
 * second: faceAt reads the beat at the first tick of the step and holds it), so the beat changes once a step, by as
 * much as 1 from one tick to the next: 9 degrees of a shoulder bone. THREE WAYS to lay it on, and the first is the
 * one drawn until the lead rules (BEAT_ACROSS):
 *  - "none": the face's own beat, held for the step. The pose changes on a step and on no tick between two steps,
 *    which tests/scene.sal.joined.test.ts holds for every bone ("the pose is the same, number for number, on every
 *    tick between two puppet steps").
 *  - "ticks": the lead's ruling as written: inside the face step the beat changes in, the shoulders go from the
 *    step before's beat to this step's in equal parts, one a tick (beatLaid). It turns a shoulder a quarter as far
 *    in one tick, and it moves two bones on ticks between two puppet steps: THAT TEST FAILS WITH IT.
 *  - "steps": on the steps only, the mean of the step before's beat and this step's. The pose still changes on
 *    steps alone; a shoulder turns at most half as far in one tick when the beat arrives in one step.
 *  - "fall" (the lead, Dec 2, 2026, 6:27 PM MT; beatFall, below): the face's own beat wherever it is above 0, so the
 *    rise and the up-and-down are those of "none"; only the FALL AT A LAUGH'S END is eased. On the steps only.
 *  - "falls" (the lead, Dec 2, 2026; beatFall with between = true): as "fall", and ALSO eases a fall to 0 between two
 *    pulses of one laugh over BEAT_FALL_SECONDS (0.2 s, 3 face steps); the rise is untouched. On the steps only.
 * No way holds a new number: the length is the face step's own, and the fall's is the config's
 * (BEAT_FALL_SECONDS). Each is a function of the slice and the tick alone: no history.
 */
export type BeatAcross = "none" | "ticks" | "steps" | "fall" | "falls";
export const BEAT_ACROSS: BeatAcross = "none";
/**
 * THE FALL AT A LAUGH'S END, its length in seconds: `faces.live.lineEaseSeconds` of the config ("the way from the
 * last frame of a line to the face between lines"), the face's own length for coming to rest when a sound of his
 * is over. No new number. At the face's steps of 15 a second it is 3 steps. Why not the cut's 0.6 s (9 steps):
 * beatFall says, and tests/scene.sal.beat.test.ts measures both.
 */
export const BEAT_FALL_SECONDS = (c: ShowcaseConfig): number => liveOf(c).lineEaseSeconds;
/**
 * THE BEAT LAID "fall". `at(n)` is the face's beat n face steps from this one (0: this step; below 0: earlier).
 *  - The face's beat is above 0 at this step: that beat, as "none".
 *  - It is 0 at this step: look back for the last step with a beat, at most `steps` - 1 steps back. The fall began
 *    on the step after it. It is A LAUGH'S END when the face's beat stays 0 for `steps` steps from there (the
 *    whole length of the ease holds no pulse): then the shoulders stand at that last beat x (1 - 3u^2 + 2u^3), u the
 *    steps since it over `steps`, the curve of every ease of this folder. When a pulse comes inside that length
 *    the 0 lies between two pulses of one laugh: it is laid on as 0, as "none" (the up-and-down is kept).
 * So with 3 steps a beat b falls b x 0.259, b x 0.481, b x 0.259 on three steps in place of b on one.
 * It reads the line's baked file ahead of the tick, by the slice as it stands: no history is kept.
 */
export const beatFall = (at: (n: number) => number, steps: number, between = false): number => {
  const now = at(0);
  if (now > 0 || !(steps > 1)) return now;
  for (let j = 1; j < steps; j++) {
    const was = at(-j);
    if (!(was > 0)) continue;
    if (!between) for (let n = 1; n <= steps - j; n++) if (at(n) > 0) return 0;
    const u = j / steps;
    return was * (1 - u * u * (3 - 2 * u));
  }
  return 0;
};
export const beatLaid = (was: number, now: number, tick: number, per: number, across: BeatAcross = "ticks"): number => {
  // "fall" and "falls" are not laid here (beatFall reads more than one step): where they cannot be read, the face's own.
  if (across === "none" || across === "fall" || across === "falls") return now;
  if (across === "steps") return (was + now) / 2;
  if (!(per > 1)) return now;
  const inStep = tick - Math.floor(tick / per) * per;
  return inStep + 1 >= per ? now : was + ((now - was) * (inStep + 1)) / per;
};
/**
 * THE BEAT AT A TAKE AND AT A LET-GO (the lead, Dec 2, 2026, 4:38 PM MT). A mark of his action is a tick the table
 * and the sound go by (src/scenes/sal/puppet/api.ts, marksOf). At a take and at a let-go the table moves a thing
 * to or from his hand: those are the marks whose key sets what a hand holds (holdR, holdL: "grab", "release",
 * "card:<seat>", "show") and the pot's ("pot:<seat>": it goes with his hands). A "knock" and a "riffle" take
 * nothing and let nothing go, and keep their beat (a laugh that slaps the felt keeps its shoulders). The
 * table draws the thing at the puppet's hand point, not at his bones, so a beat on that tick lifts his hand off
 * it (MEASURED before this: 28.86 mm at a take of deal 3). So the beat's weight is 0 through the puppet step a
 * mark falls in, and it eases back to 1 over `easeSteps` puppet steps each side, by the curve and the length of
 * the ease out of a cut (CUT_EASE_SECONDS: no new number). It is a function of the slice and the tick alone, and
 * it changes on puppet steps only. The marks are known from the tick the action starts and are gone when it
 * ends: the weight can step there, and tests/scene.sal.beat.test.ts states by how much.
 */
export const beatAtMarks = (marks: readonly number[], tick: number, k: number, easeSteps: number): number => {
  const step = Math.floor(tick / k);
  let w = 1;
  for (const at of marks) {
    const d = Math.abs(step - Math.floor(at / k));
    const u = easeSteps > 0 ? Math.min(1, d / easeSteps) : d === 0 ? 0 : 1;
    w = Math.min(w, u * u * (3 - 2 * u));
  }
  return w;
};
/** The ticks of the takes and let-goes of the action his slice holds (as marksOf times a mark: from the tick the action starts). */
export const takesAndLetGoes = (s: Readonly<Pick<FaceWorld["men"]["Sal"], "action" | "variant" | "args" | "actionSince" | "actionUntil">>): number[] => {
  if (s.action === "idle") return [];
  const length = s.actionUntil - s.actionSince;
  return keysOf(SAL, s.action, s.variant, s.args)
    .filter((key) => key.mark !== undefined && (key.holdR !== undefined || key.holdL !== undefined || key.mark.startsWith("pot:")))
    .map((key) => s.actionSince + Math.round(key.at * length));
};
export const BEAT: Beat = { shoulderTurnDegAtBeat1: beatFile.shoulderTurnDegAtBeat1, bones: beatFile.bones };

interface Track {
  node: THREE.Object3D;
  to: "quaternion" | "position" | "scale";
  times: ArrayLike<number>;
  values: ArrayLike<number>;
}
export interface Clip {
  name: string;
  /** Puppet steps in it: the last step is the pose it ends in. */
  steps: number;
  tracks: Track[];
}
/** Where the cigar is, by the body's record (cigar.json): in his mouth, or in a hand from step `out` up to step `back`. */
export const CIGAR: Readonly<Record<string, CigarStepsRow>> = cigarSteps.performances as Record<string, CigarStepsRow>;
/** Which performances show which asked action, by the body's record (shows.json). */
export const SHOWS: Shows = showsFile.shows as Record<string, string[]>;

/**
 * THE LOOK HELD STILL WHILE A HAND IS AT HIS MOUTH (the lead, Dec 2, 2026, B191). The numbers, in one place.
 * The cigar is taken at the pose of the step the body's record names, with the head as the performance
 * leaves it. So the live look's turn of the neck and head is weighted to 0 for `stillSteps` puppet steps
 * each side of the step the cigar leaves his mouth and of the step it is back, and eases from and to 1
 * over `easeSteps` steps outside that. What the head gives up the eyes take, up to their own limits (the
 * lids' follow shapes stay as faceAt gave them). A function of the performance's step alone: no history.
 * STARTING NUMBERS: 6 steps is 0.4 s at 15 steps a second.
 */
export const LOOK_STILL = { stillSteps: 1, easeSteps: 6 } as const;
/** 0 to 1: how much of the live look's head turn is laid on at this step of a performance whose cigar steps are `row`. */
export const lookWeight = (step: number, row: Readonly<CigarStepsRow> | undefined): number => {
  if (!row) return 1;
  const near = Math.min(Math.abs(step - row.out), Math.abs(step - row.back));
  const t = Math.max(0, Math.min(1, (near - LOOK_STILL.stillSteps) / LOOK_STILL.easeSteps));
  return t * t * (3 - 2 * t);
};

/**
 * THE CIGAR IN HIS HAND KEEPS THE LIPS' RIDE AT THE TAKE AND AT THE RETURN (the lead, Dec 2, 2026, 3:10 PM MT).
 * In his mouth the cigar rides the lips (the head file's `rideM`, src/faces/head.ts): it is not at its rest
 * place. So the hand takes it from where it rides at that tick, and puts it back to where it rides: in the
 * hand its place is the rest place plus the ride the face gives at this tick, times a weight that is 1 on the
 * step of the take and on the last step before the return, and eases to 0 over `easeSteps` steps between. With
 * a face that moves nothing the tip does not step at the take or at the return, whatever the head's scale.
 * `body.thingOut` (src/faces/types.ts) is 1 minus the same weight in the hand and 0 in his mouth, so the
 * clench lets go and comes back over the same frames. A function of the performance's step alone: no history.
 * STARTING NUMBER: 6 steps is 0.4 s, the same as LOOK_STILL's ease.
 */
export const RIDE_IN_HAND = { easeSteps: 6 } as const;
/** 0 to 1: how much of the lips' ride the cigar keeps in his hand at this step; 0 when the row does not hold it in a hand then. */
export const rideWeight = (step: number, row: Readonly<CigarStepsRow> | undefined): number => {
  if (!row || step < row.out || step >= row.back) return 0;
  const t = Math.max(0, 1 - Math.min(step - row.out, row.back - 1 - step) / RIDE_IN_HAND.easeSteps);
  return t * t * (3 - 2 * t);
};

/**
 * THE EASE OUT OF A CUT, its length in seconds: the stand-in's own number, `CUT_MOVE_MOST_SECONDS` of
 * src/scenes/sal/puppet/pose.ts (the engine's), read by name. This folder holds no number for it: on a tree
 * whose puppet does not export it the length is 0 and no ease is made.
 */
export const CUT_EASE_SECONDS: number = ((puppetPose as unknown as Record<string, unknown>).CUT_MOVE_MOST_SECONDS as number | undefined) ?? 0;

export interface JoinOptions {
  config: ShowcaseConfig;
  /** The body file's scene and its performances, as GLTFLoader gives them. */
  body: THREE.Object3D;
  animations: readonly THREE.AnimationClip[];
  head: Head;
  /** The baked face files of his lines (src/faces/store.ts). Left out: every line plays with a resting mouth. */
  lines?: { get(id: string | null | undefined): Performance | null };
  /** The cigar's steps, read from the body's record beside the file (the tests do). Left out: cigar.json, made from the record by `npm run sal:played`. */
  cigar?: Readonly<Record<string, CigarStepsRow>>;
  /** Which performances show which asked action, read from the body's record beside the file (the tests do). Left out: shows.json. */
  shows?: Shows;
  /** Face steps (true, and left out) or smooth (false): what a capture sets (kit/14; src/faces/HANDOVER.md, section 8). */
  stepped?: boolean;
  /** For a test that states the move with no ease: false makes none. Left out: the ease is made. */
  ease?: boolean;
  /** True: while his action is `idle` he plays the idle row the engine's draw names (played.ts, performanceAt). Left out: IDLE_ROWS_DRAWN. */
  idleRows?: boolean;
  /** For a test on a tree whose puppet exports no length yet: the ease's seconds. Left out: CUT_EASE_SECONDS. */
  cutSeconds?: number;
  /** The laugh's shoulder beat, read from the body's own file (the tests do). Null: no beat is laid on (a test states the move without it). Left out: beat.json. */
  beat?: Beat | null;
  /** How the beat is laid across the face's step (BEAT_ACROSS says the ways). Left out: BEAT_ACROSS. */
  beatAcross?: BeatAcross;
  /** For a test that measures another length the config holds: the seconds of the fall at a laugh's end (the way "fall"). Left out: BEAT_FALL_SECONDS. */
  beatFallSeconds?: number;
  /** For a test that states the move with no mend at the marks: false lays the beat on at a mark too (beatAtMarks). Left out: the beat is 0 at a mark. */
  beatAtMarks?: boolean;
}
export interface DrawOptions {
  /** For a bench: play this performance at this step, whatever world.men.Sal says. */
  play?: { name: string; step: number };
  /** For a bench and the tests: this face in place of faceAt's. */
  face?: Face;
}
export interface Shown {
  now: Now;
  face: Face;
  cigar: "head" | "L" | "R";
  /** 0 to 1: `body.thingOut` as this frame gave it to faceAt: 0 with the cigar in his mouth, 1 in his hand, between over RIDE_IN_HAND's steps. */
  thingOut: number;
  /** 0 to 1: how much of the look's head turn was laid on (LOOK_STILL); 1 away from the cigar's take. */
  look: number;
  /**
   * 0 to 1: the laugh's beat as it was laid on the shoulders at this tick (BEAT_ACROSS, beatLaid, beatAtMarks). As
   * drawn today it is `face.breath.beat` times the share his action's takes and let-goes let through; 0 with no beat's table.
   */
  beat: number;
  /** 0 to 1: the share of the beat that was laid on, by his action's marks (beatAtMarks): 0 through the step of a mark, 1 away from every mark. */
  beatAtMarks: number;
  /** The seat as this frame gave it to faceAt (his eyes' point, half the distance between them, his forward and up); null when a face was handed in. */
  seat: Seat | null;
  /** What was done, in the order it was done: the tests read it. */
  order: string[];
  /**
   * The ease out of a cut, when this frame is inside one: the pose he was cut in, how much of the new pose is
   * shown, and what held the cigar in the old pose. Null on every other frame.
   */
  ease: (Ease & { cigarFrom: "head" | "L" | "R" }) | null;
}
export interface BuiltSal {
  /** Everything of his hangs under this; place it in the room with `seatSal`. */
  root: THREE.Group;
  body: Body;
  head: Head;
  /** Every performance name of the body's file. */
  names: ReadonlySet<string>;
  clips: ReadonlyMap<string, Clip>;
  /** The bones the performance writes: every bone of the body's file. */
  bones: readonly THREE.Object3D[];
  /** The cigar's steps he was joined with. */
  cigar: Readonly<Record<string, CigarStepsRow>>;
  /** The face in steps (true) or smooth (false); may be changed between frames. */
  stepped: boolean;
  drawAt(world: Readonly<FaceWorld>, tick: number, options?: DrawOptions): Shown;
  /** Step 1 alone: the performance's pose on every bone. */
  pose(name: string, step: number): void;
}

const _man = new THREE.Quaternion();
const _back = new THREE.Quaternion();
const _about = new THREE.Quaternion();
const _now = new THREE.Quaternion();
const _parent = new THREE.Quaternion();
const _want = new THREE.Quaternion();
const _v = new THREE.Vector3();
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _m = new THREE.Matrix4();
const _n = new THREE.Matrix4();
const _h = new THREE.Matrix4();
const _p0 = new THREE.Vector3();
const _p1 = new THREE.Vector3();
const _s0 = new THREE.Vector3();
const _s1 = new THREE.Vector3();
const _q0 = new THREE.Quaternion();
const _q1 = new THREE.Quaternion();
const UP = new THREE.Vector3(0, 1, 0);
const X_AXIS = new THREE.Vector3(1, 0, 0);

const clipsOf = (root: THREE.Object3D, animations: readonly THREE.AnimationClip[], stepHz: number): Map<string, Clip> => {
  const clips = new Map<string, Clip>();
  for (const a of animations) {
    const tracks: Track[] = [];
    let last = 0;
    for (const t of a.tracks) {
      const dot = t.name.lastIndexOf(".");
      const node = root.getObjectByName(t.name.slice(0, dot));
      const to = t.name.slice(dot + 1);
      if (!node) throw new Error(`built Sal: the performance ${a.name} moves ${t.name}, which is not in the body's file`);
      if (to !== "quaternion" && to !== "position" && to !== "scale") throw new Error(`built Sal: the performance ${a.name} has a channel this player does not read: ${t.name}`);
      tracks.push({ node, to, times: t.times, values: t.values });
      if (t.times.length > 0) last = Math.max(last, t.times[t.times.length - 1]!);
    }
    clips.set(a.name, { name: a.name, steps: Math.round(last * stepHz) + 1, tracks });
  }
  return clips;
};

/** The key that holds at `time`: the last one at or before it (the file's samplers are STEP). */
const keyAt = (times: ArrayLike<number>, time: number): number => {
  let lo = 0;
  let hi = times.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (times[mid]! <= time) lo = mid;
    else hi = mid - 1;
  }
  return lo;
};

/** Joins a loaded body and a loaded head. Fails loudly, with the name, when a name of the contract is missing. */
export const joinSal = (options: JoinOptions): BuiltSal => {
  const c = options.config;
  const clock = clockNumbers(c);
  const k = clock.tickHz / clock.puppetStepHz;
  const root = new THREE.Group();
  root.name = "sal.built";
  root.add(options.body);
  const body = bodyOf("Sal", root, { config: c });
  const chest = options.body.getObjectByName(CHEST);
  if (!chest) throw new Error(`built Sal: the body's file holds no bone named ${CHEST}`);
  const bones: THREE.Object3D[] = [];
  options.body.traverse((o) => void ((o as THREE.Bone).isBone && bones.push(o)));
  const rest = bones.map((o) => ({ p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() }));
  const clips = clipsOf(options.body, options.animations, clock.puppetStepHz);
  const names: ReadonlySet<string> = new Set(clips.keys());
  const head = options.head;
  const cigar = options.cigar ?? CIGAR;
  const shows = options.shows ?? SHOWS;
  // The laugh's beat: the bones it names, each with its turn at beat 1 (radians). A name the file does not hold is said aloud.
  const beat = options.beat === undefined ? BEAT : options.beat;
  const beatAcross = options.beatAcross ?? BEAT_ACROSS;
  const markSteps = Math.round((options.cutSeconds ?? CUT_EASE_SECONDS) * clock.puppetStepHz);
  /** The fall at a laugh's end, in face steps (the way "fall"). */
  const fallSteps = Math.round((options.beatFallSeconds ?? BEAT_FALL_SECONDS(c)) * c.faces.stepHz);
  const beatBones = Object.entries(beat?.bones ?? {}).map(([name, share]) => {
    const bone = options.body.getObjectByName(name);
    if (!bone) throw new Error(`built Sal: the body's file holds no bone named ${name} (the laugh's beat, beat.json)`);
    return { bone, rad: (beat!.shoulderTurnDegAtBeat1 * share * Math.PI) / 180 };
  });
  mountHead(body, head);
  const headRest = new THREE.Quaternion();
  root.updateMatrixWorld(true);
  // How the bone `head` stands at rest, seen from the man's own axes: his look "before any look is added" is read against it.
  root.getWorldQuaternion(_man);
  body.head.getWorldQuaternion(headRest).premultiply(_man.invert());

  const pose = (name: string, step: number): void => {
    for (let i = 0; i < bones.length; i++) {
      const o = bones[i]!;
      const r = rest[i]!;
      o.position.copy(r.p);
      o.quaternion.copy(r.q);
      o.scale.copy(r.s);
    }
    const clip = clips.get(name);
    if (!clip) return;
    const time = (Math.min(Math.max(step, 0), clip.steps - 1) + 0.25) / clock.puppetStepHz;
    for (const t of clip.tracks) {
      const at = keyAt(t.times, time);
      if (t.to === "quaternion") t.node.quaternion.fromArray(t.values as number[], at * 4);
      else t.node[t.to].fromArray(t.values as number[], at * 3);
    }
  };

  /** A turn about the man's own up, laid on where the bone stands now (as applyBody lays the head's). */
  const yawOnTop = (bone: THREE.Object3D, yaw: number): void => {
    root.getWorldQuaternion(_man);
    _back.copy(_man).invert();
    _about.setFromAxisAngle(UP, yaw);
    bone.getWorldQuaternion(_now);
    _want.copy(_man).multiply(_about).multiply(_back).multiply(_now);
    if (bone.parent) bone.parent.getWorldQuaternion(_parent);
    else _parent.identity();
    bone.quaternion.copy(_parent.invert()).multiply(_want);
  };
  /** The bone moves along the man's own up by `m` metres. */
  const riseOnTop = (bone: THREE.Object3D, m: number): void => {
    root.getWorldQuaternion(_man);
    _v.copy(UP).applyQuaternion(_man);
    if (bone.parent) {
      bone.parent.getWorldQuaternion(_parent);
      _v.applyQuaternion(_parent.invert());
      bone.parent.getWorldScale(_a);
      _v.divide(_a);
    }
    bone.position.addScaledVector(_v, m);
  };

  const cigarWanted = (now: Now): "head" | "L" | "R" => {
    const steps = cigar[now.name];
    const clip = clips.get(now.name);
    if (!steps || !clip || clip.steps !== steps.steps || now.as !== "PLAYS") return "head";
    return now.step >= steps.out && now.step < steps.back ? steps.hand : "head";
  };

  const stepsOf = (n: string): number | undefined => clips.get(n)?.steps;
  const idles = options.idleRows ?? IDLE_ROWS_DRAWN;
  // THE EASE OUT OF A CUT (played.ts, easeAt). Its steps, from the one number both men read.
  const easeSteps = options.ease === false ? 0 : Math.round((options.cutSeconds ?? CUT_EASE_SECONDS) * clock.puppetStepHz);
  /** The pose he was cut in, bone by bone, kept for this one frame. */
  const cutPose = bones.map(() => ({ p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3() }));
  /**
   * Where the cigar sits in a hand in the performance `name`, under the hold node: as the take puts it (the pose
   * of the step the record names, the cigar at its rest place in his mouth). A word of the two files alone, so it
   * is worked out once for each performance.
   */
  const inHand = new Map<string, THREE.Matrix4>();
  /** The mount's scale the kept places were worked out at: a new scale on the node (the mount's test) makes them again. */
  let inHandAt = "";
  const cigarInHand = (name: string): THREE.Matrix4 => {
    const scaleNow = `${body.mount.scale.x} ${body.mount.scale.y} ${body.mount.scale.z}`;
    if (scaleNow !== inHandAt) {
      inHand.clear();
      inHandAt = scaleNow;
    }
    let m = inHand.get(name);
    if (!m) {
      const own = head.own!;
      const row = cigar[name]!;
      pose(name, row.out);
      root.updateMatrixWorld(true);
      // the cigar at its rest place under its own parent in the head, wherever its node hangs now
      _n.compose(_p0.set(own.rest[0], own.rest[1], own.rest[2]), own.restTurn, own.restSize);
      m = new THREE.Matrix4().copy(body.holds[row.hand].matrixWorld).invert().multiply(own.home.matrixWorld).multiply(_n);
      inHand.set(name, m);
    }
    return m;
  };

  const drawAt = (world: Readonly<FaceWorld>, tick: number, o: DrawOptions = {}): Shown => {
    const s = world.men.Sal;
    const order: string[] = [];
    const now: Now = o.play ? { name: o.play.name, step: o.play.step, as: "PLAYS" } : performanceAt(s, tick, k, names, shows, stepsOf, idles);
    // 0. The cigar. Into a hand it is taken at the pose of the step the record names, with the head as the
    // performance leaves it and the cigar at its rest place: so where it sits in the hand does not hang on
    // which frames were drawn before.
    const own = head.own;
    const want = own ? cigarWanted(now) : "head";
    // The ease out of a cut: the pose he was cut in, and what held the cigar in it.
    const cut = o.play ? null : easeAt(s, tick, k, names, shows, easeSteps, stepsOf, idles);
    const cutClip = cut ? clips.get(cut.from.name) : undefined;
    const from: Now | null = cut ? { ...cut.from, step: Math.min(cut.from.step, (cutClip?.steps ?? 1) - 1) } : null;
    const cigarFrom = own && from ? cigarWanted(from) : "head";
    // The cigar went from a hand to his mouth at the cut: it is carried there over the ease (below), from where
    // it sat in that hand, kept here as its place under the chest in the pose he was cut in.
    const carry = own && from && cigarFrom !== "head" && want === "head" ? new THREE.Matrix4() : null;
    if (carry) carry.copy(cigarInHand(from!.name));
    if (own && own.heldBy === null) {
      // In his mouth it starts every frame from its rest: the ease below may have moved it on the frame before.
      own.node.position.set(own.rest[0], own.rest[1], own.rest[2]);
      own.node.quaternion.copy(own.restTurn);
      own.node.scale.copy(own.restSize);
    }
    if (own && want !== (own.heldBy ?? "head")) {
      if (want === "head") moveOwnThing(body, head, "head");
      else {
        if (own.heldBy !== null) moveOwnThing(body, head, "head");
        own.node.position.set(own.rest[0], own.rest[1], own.rest[2]);
        pose(now.name, cigar[now.name]!.out);
        root.updateMatrixWorld(true);
        moveOwnThing(body, head, want);
      }
      order.push(`cigar to ${want}`);
    }
    // How much of the lips' ride the cigar keeps in his hand on this frame (RIDE_IN_HAND), and the hand's
    // place for it: both from the performance's step alone.
    const riding = own && want !== "head" && now.as === "PLAYS" ? rideWeight(now.step, cigar[now.name]) : 0;
    const thingOut = want === "head" ? 0 : 1 - riding;
    // (worked out here, before the action's pose is written: the first call for a performance poses the bones)
    const inHandNow = own && want !== "head" && now.as === "PLAYS" && cigar[now.name] ? cigarInHand(now.name) : null;
    const handHome = riding > 0 && inHandNow ? _h.copy(inHandNow).multiply(_n.compose(_p0.set(own!.rest[0], own!.rest[1], own!.rest[2]), own!.restTurn, own!.restSize).invert()) : null;
    // 1. The action writes every bone. Inside the ease out of a cut: the pose he was cut in first, then the new
    // action's pose, and every bone is shown between the two.
    if (cut && from) {
      pose(from.name, from.step);
      for (let i = 0; i < bones.length; i++) {
        const b = bones[i]!;
        const c0 = cutPose[i]!;
        c0.p.copy(b.position);
        c0.q.copy(b.quaternion);
        c0.s.copy(b.scale);
      }
      if (carry) {
        root.updateMatrixWorld(true);
        carry.premultiply(body.holds[cigarFrom as "L" | "R"].matrixWorld).premultiply(_m.copy(chest.matrixWorld).invert());
      }
      pose(now.name, now.step);
      for (let i = 0; i < bones.length; i++) {
        const b = bones[i]!;
        const c0 = cutPose[i]!;
        b.position.lerpVectors(c0.p, b.position, cut.w);
        b.quaternion.copy(_q0.copy(c0.q).slerp(b.quaternion, cut.w));
        b.scale.lerpVectors(c0.s, b.scale, cut.w);
      }
    } else pose(now.name, now.step);
    root.updateMatrixWorld(true);
    order.push("action");
    // 2. The face. The seat is his own, at this tick, before any look: the point between his eyes, and the way
    // the bone `head` faces and its up as the action left them.
    let face = o.face;
    let beatWas: number | null = null;
    /** The beat laid "fall" (beatFall), when that way is drawn and the face's beat could be read as the face reads it. */
    let beatFell: number | null = null;
    let seat: Seat | null = null;
    if (!face) {
      const eyeL = head.eyes.left;
      const eyeR = head.eyes.right;
      // The mounted head's two eyeballs (`eyeball_L`, `eyeball_R`, at the mount's scale): the point midway between
      // them, and half the distance between them. With no eyeballs in the file: the head's own point, and the face
      // player's own half (src/faces/live.ts, `seat.eyeHalfM ?? 0.04`).
      let eyeHalfM: number | undefined;
      if (eyeL && eyeR) {
        _v.copy(eyeL.getWorldPosition(_a)).add(eyeR.getWorldPosition(_b)).multiplyScalar(0.5);
        eyeHalfM = _a.distanceTo(_b) / 2;
      } else head.root.getWorldPosition(_v);
      body.head.getWorldQuaternion(_now);
      root.getWorldQuaternion(_man);
      // the action's own turn of the head, in the room: where the bone stands now over where it stands at rest
      _want.copy(_man).multiply(headRest).invert().premultiply(_now).multiply(_man);
      const forward = _a.set(0, 0, 1).applyQuaternion(_want);
      const up = _b.set(0, 1, 0).applyQuaternion(_want);
      const told = poseOf(s, tick, world.seed, SAL, c);
      face = faceAt({
        man: "Sal",
        world,
        tick,
        config: c,
        performance: options.lines?.get(s.lineId) ?? null,
        lastPerformance: options.lines?.get(s.lastLineId) ?? null,
        seat: (seat = { eyes: [_v.x, _v.y, _v.z], forward: [forward.x, forward.y, forward.z], up: [up.x, up.y, up.z], ...(eyeHalfM === undefined ? {} : { eyeHalfM }) }),
        body: { puff: told.puff, smile: told.smile, brow: told.brow, thingOut },
        stepped: man.stepped,
        head: head.numbers,
      });
      // The beat one face step earlier, for the ease across the step (beatLaid): read as the face reads this
      // step's (src/faces/face.ts, `laughLine`: the file of the line he says, or of the one he said last), from
      // the slice as it stands now. Where that file does not give the face's own beat at this step's first tick,
      // nothing is eased. A line that began inside the step before has no beat there: the ease starts from 0.
      if (man.stepped && beatAcross !== "none") {
        const per = c.clock.tickHz / c.faces.stepHz;
        const first = Math.floor(tick / per) * per;
        const file = options.lines?.get(s.lineId) ?? options.lines?.get(s.lastLineId) ?? null;
        const at = (n: number): number => breathAt(world, "Sal", first + n * per, c, file).beat;
        if (at(0) === face.breath.beat) {
          if (beatAcross === "fall" || beatAcross === "falls") beatFell = beatFall(at, fallSteps, beatAcross === "falls");
          else beatWas = at(-1);
        }
      }
    }
    order.push("faceAt");
    // The look held still round the cigar's take (LOOK_STILL): by this step of this performance alone.
    const lookOf = (n: Now): number => (n.as === "PLAYS" && clips.get(n.name)?.steps === cigar[n.name]?.steps ? lookWeight(n.step, cigar[n.name]) : 1);
    // Inside the ease the look's weight goes from the old pose's to the new one's with the bones.
    const look = cut && from ? lookOf(from) + (lookOf(now) - lookOf(from)) * cut.w : lookOf(now);
    if (look < 1) {
      const from: Face = face;
      const lim = head.numbers.eyeTurnDegrees;
      const use = c.faces.live.eyeUse;
      const rad = Math.PI / 180;
      const eye = (e: { yaw: number; pitch: number }, left: boolean): { yaw: number; pitch: number } => {
        const yaw = e.yaw + (1 - look) * from.head.yaw;
        const top = ((left ? yaw > 0 : yaw < 0) ? lim.out : lim.in) * rad * use;
        return { yaw: Math.max(-top, Math.min(top, yaw)), pitch: Math.max(-lim.up * rad * use, Math.min(lim.down * rad * use, e.pitch + (1 - look) * from.head.pitch)) };
      };
      face = {
        ...from,
        eyes: { left: eye(from.eyes.left, true), right: eye(from.eyes.right, false) },
        head: { yaw: from.head.yaw * look, pitch: from.head.pitch * look, roll: from.head.roll * look },
      };
    }
    // 3 and 4.
    applyFace(head, face);
    order.push("applyFace");
    // In his hand near the take and the return: the rest place plus this frame's ride, by the weight.
    if (handHome && own && own.rideM && own.heldBy !== null) {
      const at = rideOf(own.rest, own.rideM, face.shapes);
      _p0.set(own.rest[0] + (at[0] - own.rest[0]) * riding, own.rest[1] + (at[1] - own.rest[1]) * riding, own.rest[2] + (at[2] - own.rest[2]) * riding);
      handHome.multiply(_n.compose(_p0, own.restTurn, own.restSize)).decompose(own.node.position, own.node.quaternion, own.node.scale);
    } else if (inHandNow && own && own.heldBy !== null) {
      // In his hand away from them: where the take puts it, by the two files alone.
      inHandNow.decompose(own.node.position, own.node.quaternion, own.node.scale);
    }
    applyBody(body, face);
    order.push("applyBody");
    // 5. The scene's two: the shoulders and the chest, on top, from this frame's pose alone.
    yawOnTop(chest, face.shoulders.yaw);
    order.push("shoulders");
    riseOnTop(chest, BREATH_M * Math.max(-2, Math.min(2, face.breath.chest * face.breath.depth)));
    order.push("breath");
    // The laugh's beat: each shoulder bone about its own X axis, on top of the action's turn. No beat: no bone is touched.
    // At a mark of his action the hand is on a thing: no beat through that step, eased each side (beatAtMarks).
    const atMarks = o.play || options.beatAtMarks === false || beatBones.length === 0 ? 1 : beatAtMarks(takesAndLetGoes(s), tick, k, markSteps);
    // With no beat's table (JoinOptions.beat null) no bone is turned and the beat laid on is 0.
    const laid = beatBones.length === 0 ? 0 : (beatFell !== null ? beatFell : beatWas === null ? face.breath.beat : beatLaid(beatWas, face.breath.beat, tick, c.clock.tickHz / c.faces.stepHz, beatAcross)) * atMarks;
    if (laid !== 0) for (const b of beatBones) b.bone.quaternion.multiply(_about.setFromAxisAngle(X_AXIS, laid * b.rad));
    order.push("beat");
    root.updateMatrixWorld(true);
    // 6. The cigar's own move at a cut: from where it sat in the hand (riding the chest as it stands now) to
    // where it is drawn in his mouth on this frame, by the ease's weight. It is in his mouth's care from the
    // cut's tick (`cigar` says "head"); only its place is carried.
    if (carry && cut && own) {
      _m.multiplyMatrices(chest.matrixWorld, carry).decompose(_p0, _q0, _s0);
      own.node.matrixWorld.decompose(_p1, _q1, _s1);
      _p0.lerp(_p1, cut.w);
      _q0.slerp(_q1, cut.w);
      _s0.lerp(_s1, cut.w);
      _n.compose(_p0, _q0, _s0).premultiply(_m.copy(own.node.parent!.matrixWorld).invert()).decompose(own.node.position, own.node.quaternion, own.node.scale);
      own.node.updateMatrixWorld(true);
    }
    return { now, face, cigar: want, thingOut, look, beat: laid, beatAtMarks: atMarks, seat, order, ease: cut && from ? { ...cut, from, cigarFrom } : null };
  };

  const man: BuiltSal = { root, body, head, names, clips, bones, cigar, stepped: options.stepped !== false, drawAt, pose };
  return man;
};

/** Puts him on his seat in the room: the body's file has his hips over 0, 0, the floor at y 0, and he faces +z. */
export const seatSal = (man: Pick<BuiltSal, "root">, c: ShowcaseConfig): void => {
  const fr = frameOf("Sal", c);
  man.root.position.set(fr.seat[0], fr.seat[1], fr.seat[2]);
  man.root.rotation.set(0, Math.atan2(fr.f[0], fr.f[2]), 0);
  man.root.updateMatrixWorld(true);
};
