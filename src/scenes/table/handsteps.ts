// A THING MOVES WHEN THE HAND THAT MOVES IT IS AT IT (the lead's rulings B528 and B572, Dec 5, 2026).
//
// The rules and gaps.ts do not change: the world says, as before, on which tick a stack or a card begins its
// way and where it lands. What changes is where the thing is DRAWN on the ticks between. A man's scene knows
// when his hand is at the thing and where his hold is; the table does not. So:
//
//   1. a scene REGISTERS a giver of steps for its man (`registerHandSteps`);
//   2. the table asks it once for every move of every thing (`handStepsOf`), with a `HandMove`: the seat, the
//      kind of move, the thing, the move's first tick, and his action as the world had it on that tick;
//   3. the giver answers `HandSteps` (the tick the hand is at the thing, the tick it lets go, and the hold's
//      place in the room for any tick between), or null when its clip has no hand at the thing;
//   4. the reader (`placeOnMove`) says where the thing is on a tick: it STANDS where it lay until the touch,
//      RIDES at the hold until the let go, then GOES to its landing place with no step over 60 mm in a tick.
//
// With no giver or no answer the thing moves as it did before, and the case is counted by kind (`noSteps`).
//
// Everything here is a closed form of the move, the steps and the tick: nothing is kept from one drawing to
// the next, so a still drawn at any tick shows what the running page shows at that tick.
//
// A giver must answer the same for the same move whenever it is asked (it is asked again after the action
// is over, for a still). It reads the move, not the world of the moment.
import type { ManName } from "../../game/events";
import type { Vec3 } from "../../core/world";

/** The kinds of move a man's hand makes with the table's things. */
export type MoveKind = "deal" | "gather" | "pot" | "ante" | "bet" | "call" | "raise" | "fold" | "discard" | "show" | "top_up";

/** One move of one thing by a man's hand, as the table knows it on the tick the thing's way begins. */
export interface HandMove {
  /** Whose hand moves it. */
  seat: ManName;
  kind: MoveKind;
  /** The thing's id and kind in world.things ("card.17", "card"; a stack's id, "stack"). */
  thing: string;
  thingKind: string;
  /** The tick the thing's way begins in the world (the rules' tick). No answer may touch before it. */
  first: number;
  /** Which of the things of this one move it is, from 0, and how many there are (the 3rd of 5 stacks of an ante; the 7th of 20 dealt cards). */
  nth: number;
  of: number;
  /** Where the thing lies before the move and where it lands, in the room, in metres. */
  from: Vec3;
  to: Vec3;
  /** His action as world.men had it on `first`: its name, its variant and the tick it began. The giver finds its clip by these. */
  action: string;
  variant: number;
  actionSince: number;
  /** The first tick on which he was doing another action than that one, or null: his action was cut there. Written by the table. */
  cutAt: number | null;
}

/** A hand's steps for one move. Ticks are the world's. */
export interface HandSteps {
  /** The tick the hand is at the thing. `first` or later. At this tick the hold is within `STEPS.touchMostM` of `move.from`. */
  touch: number;
  /** The tick the hand lets the thing go. `touch` or later. */
  letGo: number;
  /** The hold's place in the room, in metres, on any tick from `touch` to `letGo`. */
  holdAt(tick: number): Vec3;
}

/** A scene's giver: the steps of its man's hand for a move, or null when it has none for it. */
export type StepsGiver = (move: Readonly<HandMove>) => HandSteps | null;

/** TUNING. The limits the lead's rulings set (B528 3 and 5), and the pace of a thing that goes on from a hand or alone. */
export const STEPS = {
  /** No thing goes further than this in one tick after the hand let it go, in metres. */
  stepMostM: 0.06,
  /** At the touch the hold is no further than this from the thing, in metres. */
  touchMostM: 0.03,
  /** A thing that goes on from the hand slows to a stop; its first tick's step is this, in metres (under `stepMostM`). */
  goFirstStepM: 0.05,
  /** A thing whose man's action was cut before the hand had it goes alone, in a slide of this long or longer, in seconds. */
  aloneLeastSeconds: 0.2,
} as const;

const givers = new Map<ManName, StepsGiver>();

/** A scene registers its man's giver. One giver a seat; a second takes the first's place. Returns what takes it away again. */
export const registerHandSteps = (seat: ManName, giver: StepsGiver): (() => void) => {
  givers.set(seat, giver);
  asked.clear();
  return () => {
    if (givers.get(seat) === giver) givers.delete(seat);
    asked.clear();
  };
};

/** How many moves had no giver or no answer, by seat and kind of move ("Vince ante"), since `forgetNoSteps`. Each move is counted once. */
export const noSteps = new Map<string, number>();
const counted = new Set<string>();
export const forgetNoSteps = () => {
  noSteps.clear();
  counted.clear();
};

const asked = new Map<string, HandSteps | null>();
const keyOf = (m: Readonly<HandMove>) => `${m.seat}|${m.kind}|${m.thing}|${m.first}|${m.actionSince}`;
const fine = (v: Vec3 | undefined): v is Vec3 => !!v && v.length === 3 && v.every(Number.isFinite);

/**
 * The steps of the seat's hand for a move, or null: no giver, no answer, or an answer that cannot be (a touch
 * before the move's first tick, a let go before the touch, a hold that is no place). Asked of the giver once
 * a move; a move with none is counted once in `noSteps`.
 */
export const handStepsOf = (move: Readonly<HandMove>): HandSteps | null => {
  const key = keyOf(move);
  let steps = asked.get(key);
  if (steps === undefined) {
    const given = givers.get(move.seat)?.(move) ?? null;
    steps =
      given && Number.isFinite(given.touch) && Number.isFinite(given.letGo) && given.touch >= move.first && given.letGo >= given.touch && fine(given.holdAt(given.touch)) && fine(given.holdAt(given.letGo))
        ? given
        : null;
    if (asked.size > 4096) asked.clear();
    asked.set(key, steps);
  }
  if (!steps && !counted.has(key)) {
    counted.add(key);
    const name = `${move.seat} ${move.kind}`;
    noSteps.set(name, (noSteps.get(name) ?? 0) + 1);
  }
  return steps;
};

const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const far = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** How many ticks a thing takes from `a` to `b` when it starts at `goFirstStepM` a tick and slows evenly to a stop: its first step is its longest. */
const goTicks = (a: Vec3, b: Vec3, least = 1): number => Math.max(least, Math.ceil((2 * far(a, b)) / STEPS.goFirstStepM));
/** Where it is `n` ticks into such a way of `ticks` ticks. */
const goAt = (a: Vec3, b: Vec3, n: number, ticks: number): Vec3 => {
  const u = Math.min(1, Math.max(0, n / ticks));
  const e = 1 - (1 - u) * (1 - u);
  return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e];
};

/** What a thing on a move is doing on a tick. */
export type MovePart = "stands" | "rides" | "goes" | "landed";

/** How the thing sits in the hold while it rides: where it lay at the touch, measured from the hold at the touch. It does not jump to the hold. */
const inHold = (move: Readonly<HandMove>, steps: HandSteps): Vec3 => sub(move.from, steps.holdAt(steps.touch));

/**
 * The reader. Where a thing on a move is on a tick, with the steps of the hand that moves it:
 *   before the touch it stands where it lay;
 *   from the touch to the let go it rides at the hold (as it sat in it at the touch);
 *   after the let go it goes to its landing place, slowing, its longest step `goFirstStepM`;
 *   and if his action was cut (`move.cutAt`) before the let go, it goes alone from where it was on that tick,
 *   in a slide of `aloneLeastSeconds` or longer.
 * `tickHz` is the clock's (config.clock.tickHz).
 */
export const placeOnMove = (move: Readonly<HandMove>, steps: HandSteps, tick: number, tickHz: number): { p: Vec3; part: MovePart } => {
  const cut = move.cutAt !== null && move.cutAt <= steps.letGo ? move.cutAt : null;
  const ridesUntil = cut === null ? steps.letGo : cut;
  if (tick < steps.touch && (cut === null || tick < cut)) return { p: [move.from[0], move.from[1], move.from[2]], part: "stands" };
  if (tick <= ridesUntil && tick >= steps.touch) return { p: add(steps.holdAt(tick), inHold(move, steps)), part: "rides" };
  // It goes on: from the hand at the let go, or alone from where it was when his action was cut.
  const leaves = cut === null ? steps.letGo : cut;
  const at: Vec3 = leaves >= steps.touch ? add(steps.holdAt(leaves), inHold(move, steps)) : [move.from[0], move.from[1], move.from[2]];
  const ticks = goTicks(at, move.to, cut === null ? 1 : Math.ceil(STEPS.aloneLeastSeconds * tickHz));
  const n = tick - leaves;
  return n >= ticks ? { p: [move.to[0], move.to[1], move.to[2]], part: "landed" } : { p: goAt(at, move.to, n, ticks), part: "goes" };
};

/** The tick on which the thing lands (for the sound; the lead's B528, 4). */
export const landingTickOf = (move: Readonly<HandMove>, steps: HandSteps, tickHz: number): number => {
  const cut = move.cutAt !== null && move.cutAt <= steps.letGo ? move.cutAt : null;
  const leaves = cut === null ? steps.letGo : cut;
  const at: Vec3 = leaves >= steps.touch ? add(steps.holdAt(leaves), inHold(move, steps)) : [move.from[0], move.from[1], move.from[2]];
  return leaves + goTicks(at, move.to, cut === null ? 1 : Math.ceil(STEPS.aloneLeastSeconds * tickHz));
};
