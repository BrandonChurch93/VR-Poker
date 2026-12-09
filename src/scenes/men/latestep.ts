// THE REACH'S LATER STEP OF A PUSH'S CLIP, WITHOUT HIS BODY'S FILE (the lead's B3408 (1) and B3413, Dec 8, 2026: "the
// late step's count ... as tables"; for world.men.<man>.headDrawn, src/scenes/men/headsum.ts).
//
// Where the way to his stack is longer than his clip's own way in, his reach draws the clip's steps later
// (src/scenes/men/reach.ts, `drawnOf`, rule (a) at the head of that file): the pose that is drawn of him on a tick
// is then another step of the clip than his book says, and his head stands elsewhere (MEASURED Dec 8, 2026, seed 2,
// tick 32180: Vince's raise.2 drawn on step 20 for step 22, his head's middle 32.8 mm off). The reach reads the
// count from his body's file with three.js; his system holds neither. So the numbers the count is a closed form of
// are made once into a table (`Reach.lateTable`, written into src/scenes/<man>/built/head.json by
// src/scenes/men/headtable.tool.ts), and this file is the count over the table: no three.js, no file read.
// tests/men.headdrawn.test.ts holds `lateDrawn` here the same as the reach's `drawnOf` on every tick of the nights.
import type { ManState, Vec3 } from "../../core/world";

/** One push clip of his. Metres, the room's axes. */
export interface LateClip {
  /** The step of the clip's first touch, and how many steps the clip has. */
  first: number;
  steps: number;
  /** A stack that lies on neither pile: how far the pad that touches stands from the grip at the touch, flat (x, z). */
  pad: number[];
  /** From the wrist's joint to the grip at the touch, the hand turned as the reach turns it. */
  grip: number[];
  /** How far over a stack's top the grip stands at the touch. */
  yUp: number;
  /** The lowest the grip stands over the felt (the wrist is kept over it). */
  floorY: number;
  /** A push after a top up, with no stack on its move: by the top up's clip, the length of the way from the wrist of each of its steps to the lifted wrist at the first touch. */
  ways: Record<string, number[]>;
  /** The same push: the clip's steps drawn after the touch, by how many steps it is late (the first row: one step late). */
  kept: number[][];
}

/** What `Reach.lateTable` gives of a man. */
export interface LateTable {
  /** The seat his stacks' stamps name (`mvSeat`). */
  seat: string;
  /** The wrist of his home pose. */
  home: number[];
  /** The two piles, flat (x, z), and the middle between them. */
  piles: number[][];
  mid: number[];
  /** A stack further than this from both piles lies elsewhere. */
  pileM: number;
  /** A hand's way in a step at the most, and what is added to a way before its steps are counted. */
  stepMostM: number;
  startM: number;
  /** Inside this ring about the table's middle the wrist is kept over the felt. */
  feltInM: number;
  clips: Record<string, LateClip>;
}

/** The kinds of a move that is a push (reach.ts, `PUSH_KINDS`) and the stamp's fields of the highest stack's top (`TOP`). */
export const LATE_PUSH_KINDS: ReadonlySet<string> = new Set(["ante", "bet", "call", "raise"]);
export const LATE_TOP = ["mvTx", "mvTy", "mvTz"] as const;

interface NowLike {
  name: string;
  step: number;
  as: string;
  over?: { name: string; step: number; as: string };
}
interface CameIn {
  step: number;
  before: { name: string; step: number };
}
/** The world as the count reads it: the tick and the things' stamps. */
export interface LateWorld {
  tick: number;
  things?: { list?: readonly ({ data?: Record<string, unknown> } | null | undefined)[] };
}

const stepsFor = (t: Readonly<LateTable>, wayM: number): number => Math.ceil((wayM + t.startM) / t.stepMostM - 1e-9);

/** The steps the first touch is late by for a push whose highest stack's top is at `top` (reach.ts, `lateOn`). */
export const lateOnTop = (t: Readonly<LateTable>, clip: Readonly<LateClip>, top: Readonly<Vec3> | null): number => {
  if (!top) return 0;
  const elsewhere = Math.min(Math.hypot(top[0] - t.piles[0]![0]!, top[2] - t.piles[0]![1]!), Math.hypot(top[0] - t.piles[1]![0]!, top[2] - t.piles[1]![1]!)) > t.pileM;
  const gx = elsewhere ? top[0] - clip.pad[0]! : t.mid[0]!;
  const gz = elsewhere ? top[2] - clip.pad[1]! : t.mid[1]!;
  let gy = top[1] + clip.yUp;
  if (Math.hypot(gx, gz) < t.feltInM && gy < clip.floorY) gy = clip.floorY;
  const wayM = Math.hypot(gx - clip.grip[0]! - t.home[0]!, gy - clip.grip[1]! - t.home[1]!, gz - clip.grip[2]! - t.home[2]!);
  return Math.max(0, stepsFor(t, wayM) - (clip.first + 1));
};

/** The clip's step on a step of its performance, the first touch `late` steps late (reach.ts, `stepOn`). */
export const lateStepOn = (first: number, step: number, late: number): number => (late <= 0 ? step : step <= first + late ? Math.round((step * first) / (first + late)) : step - late);

/** A push with no stack on its move, come into from his top up: how many steps late its touch is (reach.ts, `afterTopUp`). */
export const lateAfterTopUp = (t: Readonly<LateTable>, clip: Readonly<LateClip>, came: Readonly<CameIn> | null): number => {
  const ways = came ? clip.ways[came.before.name] : undefined;
  if (!came || !ways || ways.length === 0) return 0;
  const own = clip.first - came.step + 1;
  if (own < 1) return 0;
  const wayM = ways[Math.min(ways.length - 1, Math.max(0, came.before.step))]!;
  return Math.max(own, stepsFor(t, wayM)) - own;
};

/** The same push's clip step on a step of its performance (reach.ts, `stepAfterTopUp`). */
export const lateStepAfterTopUp = (clip: Readonly<LateClip>, step: number, late: number): number => {
  if (late <= 0 || step <= clip.first + late) return lateStepOn(clip.first, step, late);
  const kept = clip.kept[late - 1];
  if (!kept) throw new Error(`the late steps' table holds no row for a push ${late} steps late after a top up (${clip.kept.length} rows)`);
  return kept[Math.min(kept.length - 1, step - clip.first - late - 1)] ?? clip.steps - 1;
};

/** The slice of the start whose clip is drawn (reach.ts, `pushOf`): his rest, begun on a push whose late clip is still drawn, read as it stood in that push. */
const pushOf = (s: Readonly<ManState>, now: Readonly<NowLike>, clipOf: (action: string, variant: number) => string | null): Readonly<ManState> => {
  const b = s.before;
  if (!b || b.action === "idle" || clipOf(b.action, b.variant) !== now.name || (s.action !== "idle" && clipOf(s.action, s.variant) === now.name)) return s;
  const befores = s.befores && s.befores.length > 0 ? s.befores.slice(1) : [];
  const long = s.beforesLong && s.beforesLong.length > 0 ? s.beforesLong.slice(1) : undefined;
  return { ...s, action: b.action, variant: b.variant, actionSince: b.since, actionUntil: s.actionSince, before: befores[0] ?? null, befores, ...(long ? { beforesLong: long } : {}) } as ManState;
};

/** His stacks on the move of the action he is doing: whether there is one, and the top of the highest as the stamps have it (reach.ts, `onMove`). */
const onMove = (t: Readonly<LateTable>, world: Readonly<LateWorld>, s: Readonly<ManState>): { top: Vec3 | null } | null => {
  let top: Vec3 | null = null;
  let any = false;
  const firstTick = world.tick === s.actionSince;
  for (const thing of world.things?.list ?? []) {
    const d = thing?.data;
    if (!d || d.mvSeat !== t.seat || !LATE_PUSH_KINDS.has(d.mvKind as string)) continue;
    if (d.mvSince !== s.actionSince && !(firstTick && typeof d.mvSince !== "number" && typeof d.mvFirst === "number")) continue;
    any = true;
    if (!top && LATE_TOP.every((key) => typeof d[key] === "number" && Number.isFinite(d[key]))) top = [Number(d[LATE_TOP[0]]), Number(d[LATE_TOP[1]]), Number(d[LATE_TOP[2]])];
  }
  return any ? { top } : null;
};

/**
 * What is drawn of him where his book says `now` (reach.ts, `drawnOf`): on a push's clip whose first touch is late,
 * the same performance on the clip's step for this step of it. `clipOf`: the clip his body plays for an action and
 * variant; `entered`: how he came into the action of a slice (his played.ts, `enteredOf`).
 */
export const lateDrawn = <T extends NowLike>(
  t: Readonly<LateTable>,
  world: Readonly<LateWorld>,
  s0: Readonly<ManState>,
  now: T,
  clipOf: (action: string, variant: number) => string | null,
  entered: (of: Readonly<ManState>) => Readonly<CameIn> | null,
): T => {
  if (now.as !== "PLAYS") return now;
  const clip = t.clips[now.name];
  if (!clip) return now;
  const s = pushOf(s0, now, clipOf);
  const on = onMove(t, world, s);
  const late = on ? lateOnTop(t, clip, on.top) : lateAfterTopUp(t, clip, entered(s));
  if (late <= 0) return now;
  const stepOf = (step: number): number => (on ? lateStepOn(clip.first, step, late) : lateStepAfterTopUp(clip, step, late));
  const over = now.over && now.over.name === now.name ? { ...now.over, step: stepOf(now.over.step) } : now.over;
  return { ...now, step: stepOf(now.step), ...(over ? { over } : {}) };
};
