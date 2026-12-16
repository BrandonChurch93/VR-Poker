// WHAT THE OTHER FOLDERS READ OF THE MEN, as functions over the world alone (world.men, world.seed,
// world.tick). Nothing here keeps anything: asked twice for the same world, it answers the same.
//   mouthPoint   where his voice sounds from (the sound's `at` of a line; the source "<Man>.mouth")
//   headBox      the box no caption may cover
//   handPoints   where his two hands are and what each holds, while he acts and while he rests
//   isActing     whether he is in the middle of an action; isBusy: in the middle of an action of the game
//   manSolids    his solid, for the player's hands and for thrown things
//   actionMarks  the ticks of his present action that the table and the sound want: a card let go
//                toward a seat, stacks grabbed and let go, a knock, a riffle
import { config, type ShowcaseConfig } from "../../../core/config";
import type { ManState, Vec3, World } from "../../../core/world";
import type { ManName } from "../../../game/events";
import { DONNIE } from "../../donnie/character";
import { VINCE } from "../../vince/character";
import { builtState } from "../built";
import salPlaces from "../built/places.json";
import { BUILT_FILES_ON_MAIN } from "../built/shipped";
import { SAL } from "../character";
import { actionOf } from "./actions";
import type { Character } from "./character";
import { frameOf, keysOf, MEN, pointOf, poseOf, sizesOf, trunkAtRest, type ManPose } from "./pose";
import { underRide } from "./rides";
import { tidy3 } from "./vec";

export const CHARACTERS: Readonly<Record<ManName, Character>> = { Sal: SAL, Vince: VINCE, Donnie: DONNIE };
export { MEN };

type Men = Pick<World, "men" | "seed" | "tick">;

/** His whole pose at the world's tick. */
// While something drawn rides his rest (rides.ts) his pose for the other folders is his rest's, as his places are.
export const manPose = (world: Readonly<Men>, man: ManName, c: ShowcaseConfig = config): ManPose => poseOf(underRide(world.men[man]), world.tick, world.seed, CHARACTERS[man], c);

export const mouthPoint = (world: Readonly<Men>, man: ManName, c: ShowcaseConfig = config): Vec3 => manPose(world, man, c).mouth;

export interface Box {
  min: Vec3;
  max: Vec3;
}
export interface BuiltHead {
  centre: readonly [number, number, number];
  radiusM: number;
  halfSize?: readonly [number, number, number];
}
export type PinnedHeads = Partial<Record<ManName, BuiltHead>>;
const PINNED_HEADS: PinnedHeads = {
  Sal: {
    centre: [salPlaces.head.centre[0]!, salPlaces.head.centre[1]!, salPlaces.head.centre[2]!],
    radiusM: salPlaces.head.radiusM,
    halfSize: [salPlaces.head.halfSize[0]!, salPlaces.head.halfSize[1]!, salPlaces.head.halfSize[2]!],
  },
};
const activeBuiltHeads = (): PinnedHeads =>
  BUILT_FILES_ON_MAIN && builtState().drawn !== "stand-in" && (builtState().drawn === "built" || builtState().why === "") ? PINNED_HEADS : {};
/** A box in room space around his head, his hair and what he has in his mouth. */
export const headBox = (world: Readonly<Men>, man: ManName, c: ShowcaseConfig = config, built: PinnedHeads = activeBuiltHeads()): Box => {
  const p = manPose(world, man, c);
  const bh = built[man];
  if (bh) {
    const rest = trunkAtRest(CHARACTERS[man], c).head;
    const cx = bh.centre[0] + (p.head[0] - rest[0]);
    const cy = bh.centre[1] + (p.head[1] - rest[1]);
    const cz = bh.centre[2] + (p.head[2] - rest[2]);
    const hx = bh.halfSize ? bh.halfSize[0] : bh.radiusM;
    const hy = bh.halfSize ? bh.halfSize[1] : bh.radiusM;
    const hz = bh.halfSize ? bh.halfSize[2] : bh.radiusM;
    return { min: [cx - hx, cy - hy, cz - hz], max: [cx + hx, cy + hy, cz + hz] };
  }
  const r = p.headRadius * 1.2;
  return { min: [p.head[0] - r, p.head[1] - r, p.head[2] - r], max: [p.head[0] + r, p.head[1] + r, p.head[2] + r] };
};

/**
 * Each man's mouth as he sits at rest, by the source names of the sound (CONTRACT.md, E: "Sal.mouth"): for a
 * helper that wants one place a man before the night starts. His mouth as it moves is mouthPoint, or world.men.<name>.mouth.
 */
export const mouthsAtRest = (c: ShowcaseConfig = config): Record<string, Vec3> => {
  const out: Record<string, Vec3> = {};
  for (const man of MEN) {
    const ch = CHARACTERS[man];
    out[`${man}.mouth`] = tidy3(pointOf("mouth", ch, frameOf(man, c), sizesOf(ch, c), trunkAtRest(ch, c)));
  }
  return out;
};

export interface HandPoints {
  left: Vec3;
  right: Vec3;
  /** The kind of thing each hand holds ("card", "cards", "stack", "glass", "cigar", ...), or null. */
  holdsLeft: string | null;
  holdsRight: string | null;
}
export const handPoints = (world: Readonly<Men>, man: ManName, c: ShowcaseConfig = config): HandPoints => {
  const p = manPose(world, man, c);
  return { left: p.handL, right: p.handR, holdsLeft: p.holdsL, holdsRight: p.holdsR };
};

/** In the middle of any action (the game's, a reaction, his idle business). */
export const isActing = (world: Readonly<Men>, man: ManName): boolean => world.men[man].action !== "idle" && world.tick < world.men[man].actionUntil;
/** In the middle of an action of the game: the one thing a waiting game would wait for. The game does not wait (src/game/night.ts keeps its own pace). */
export const isBusy = (world: Readonly<Men>, man: ManName): boolean => world.men[man].busyUntil !== null && world.tick < (world.men[man].busyUntil ?? 0);
export const anyManActing = (world: Readonly<Men>): boolean => MEN.some((m) => isActing(world, m));

/** One piece of a man's solid: a ball (b left out) or a rod with round ends from a to b. Room space, metres. */
export interface Solid {
  man: ManName;
  part: "head" | "trunk" | "upperArmL" | "forearmL" | "upperArmR" | "forearmR" | "handL" | "handR";
  a: Vec3;
  b: Vec3 | null;
  radius: number;
}
export const manSolids = (world: Readonly<Men>, man: ManName, c: ShowcaseConfig = config): Solid[] => {
  const p = manPose(world, man, c);
  const b = CHARACTERS[man].build;
  const h = p.headRadius / b.headTop;
  const limb = 0.027 * h;
  return [
    { man, part: "head", a: p.head, b: null, radius: p.headRadius },
    { man, part: "trunk", a: p.hips, b: p.neck, radius: Math.max(b.chestDepth, b.shoulderHalf * 0.8) * h },
    { man, part: "upperArmL", a: p.shoulderL, b: p.elbowL, radius: limb },
    { man, part: "forearmL", a: p.elbowL, b: p.handL, radius: limb * 0.85 },
    { man, part: "upperArmR", a: p.shoulderR, b: p.elbowR, radius: limb },
    { man, part: "forearmR", a: p.elbowR, b: p.handR, radius: limb * 0.85 },
    { man, part: "handL", a: p.handL, b: null, radius: limb * 1.2 },
    { man, part: "handR", a: p.handR, b: null, radius: limb * 1.2 },
  ];
};
export const menSolids = (world: Readonly<Men>, c: ShowcaseConfig = config): Solid[] => MEN.flatMap((m) => manSolids(world, m, c));

export interface ActionMark {
  man: ManName;
  action: string;
  /** "grab", "release", "knock", "riffle", "show", "card:<seat>", "pot:<seat>". */
  mark: string;
  /** The tick the pose with the mark is reached. */
  tick: number;
}
/** The marks of the action a man's state holds, each with its tick: known from the tick the action starts. */
export const marksOf = (s: Readonly<ManState>, man: ManName): ActionMark[] => {
  if (s.action === "idle") return [];
  const length = s.actionUntil - s.actionSince;
  const out: ActionMark[] = [];
  for (const key of keysOf(CHARACTERS[man], s.action, s.variant, s.args)) if (key.mark) out.push({ man, action: s.action, mark: key.mark, tick: s.actionSince + Math.round(key.at * length) });
  return out;
};
export const actionMarks = (world: Readonly<Men>, man: ManName): ActionMark[] => marksOf(world.men[man], man);
/** The marks that land on this very tick, of all three men: what the table moves and the sound plays now. */
export const marksNow = (world: Readonly<Men>): ActionMark[] => MEN.flatMap((m) => actionMarks(world, m)).filter((m) => m.tick === world.tick);

/** How long an action takes for these arguments, seconds: the table's helpers plan a card's path with it. */
export const actionSeconds = (action: string, args: readonly (string | number)[] = []): number => actionOf(action).seconds(args);
