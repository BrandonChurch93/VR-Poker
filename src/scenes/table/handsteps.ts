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
import type { ManState, Thing, ThingsSlice, Vec3, World } from "../../core/world";
import { hyp3 } from "./hyp";
import { yawOf } from "./kinds";

/** The kinds of move a man's hand makes with the table's things. */
export type HandMoveKind = "deal" | "gather" | "pot" | "take_back" | "ante" | "bet" | "call" | "raise" | "fold" | "discard" | "show" | "pick_up" | "lay_down" | "top_up" | "fine" | "purchase" | "roll_in" | "change_out" | "refund" | "keys";

/** One move of one thing by a man's hand, as the table knows it on the tick the thing's way begins. */
/** A stack where it lies: x, y, z of its middle and its turn about the upright, radians. */
export type StackLay = readonly [number, number, number, number];

export interface HandMove {
  /** Whose hand moves it. */
  seat: ManName;
  kind: HandMoveKind;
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
  /**
   * The `from` of the highest thing of this one move (the stacks of one push, one pot, one top up: the same on
   * every thing of the move; of two as high, the first to go). `moveOf` always gives it: a thing whose move
   * has no other thing, or that was stamped alone, has its own `from`. A move made by hand (a test) may leave
   * it out. (Asked for by the men's builder, Dec 5, 2026: how far the hand's way in is hangs on the highest.)
   */
  top?: Vec3;
  /** Shared rise of a far return whose push crosses a standing roll. */
  returnLift?: number;
  /**
   * THE TICK IT LIES, where that is later than its own way from the let go ends (the lead's B9053 and B9076, Dec 16,
   * 2026: "own the actual one-landing fix for 27090, preserving release and stack continuity"). A stack of a
   * roll's change that goes to the pot, let go from the top of the pillar still in his hand, whose landing place
   * that pillar is still over when its way across ends: it stays over the pillar and lies on this tick, in the
   * world and in the drawing (rollways.ts writes it once, on the stamp's tick; onmove.ts, `changeLandsAt`).
   * `landingTickOf` gives it; `placeOnMove` does not know it (the way across is the stack's own).
   */
  landsAt?: number;
  /**
   * THE GROUP OF A RETURN (the lead's B8528 and B8534, Dec 16, 2026: "For multi-stack return make one real bundle
   * under the hand if reachable ... All stacks must have a physical cause"; "For disjoint stacks consider a short
   * gathering sweep inside the approach then taking the group"). The `from` of every stack of one return of more
   * than one (a "take_back" with its seat written), in the order they go (`nth` 0 first, the highest): the same
   * frozen list on every stack of it, so a giver asked for one stack knows where its hand has to be for each.
   * Absent on a move of one thing and on every other kind. `stampGroup` writes it; no giver writes in it.
   */
  group?: readonly Vec3[];
  /**
   * With `group`: the place on the felt (x, z) the first of the group (`nth` 0) lands, the same on every stack
   * of the return. Each stack's own `to` is its own place in his piles, and they differ; the one hand that has
   * them all has one way. (Asked for by the men's builder, Dec 16, 2026, 5:07 AM MT.)
   */
  groupTo?: readonly [number, number];
  /**
   * With `group`: the place on the felt (x, z) each stack of the group lands, in the group's order, the same
   * frozen list on every stack of it (`stampGroup` writes it where it is told each stack's landing). A hand that
   * still has a stack of the return keeps it `STEPS.groupApartM` in the flat from every one of them: a stack let
   * go before lies or lands there. (Agreed with the men's builder, Dec 16, 2026, 6:31 AM MT; the lead's B8594.)
   */
  groupLands?: readonly (readonly [number, number])[];
  /**
   * How much of a way from a man's hand the thing gives up in a tick while it goes, metres (a card that left
   * his fan onto a path: cards.ts, `rideOn` writes `mvRide`), or absent. A thing that goes alone from where it
   * lay goes that much slower, so the two together are no longer in a tick than the go alone is.
   */
  ride?: number;
  /**
   * The thing is not out yet: it comes out of his hand on this move and never lay anywhere (a stack made where
   * "man": `mvFromHand`; a stack of a top up). `from` is then no place it lay, so it rides AT the hold, not as
   * it sat in it at the touch, and the hold at the touch is not asked to be near `from`. `moveOf` writes it.
   * (Asked for by the men's builder, Dec 15, 2026, on the lead's B8039, 3.)
   */
  fromHand?: true;
  /**
   * A PIECE OF A ROLL THE MAN BROKE HIMSELF FOR THIS PUSH (the lead's B9038 and B9047, Dec 16, 2026: "roll_in, 2
   * change_out, 3 mvFromHand from actual roll; one other stack stays live until touch"): the tick of that break,
   * the same on the roll ("roll_in", his own seat, `from` where the roll lies), on the stacks of its change that
   * go to his piles ("change_out", his own seat) and on those the push takes for the pot (the push's own kind).
   * On each of the stacks `fromHand` is true and `from` is THE ROLL'S PLACE: his hand takes the roll there and has
   * the stacks from there. Absent on every other move; written only for a seat and a kind a giver's owner has
   * registered (`registerOwnBreak`). `moveOf` writes it.
   * ALSO on every stack of that push that LIES (his own stack the push takes from his pile, live and drawn where
   * it lies until his hand's touch): there `fromHand` is absent and `from` is its own place.
   */
  ownBreak?: number;
  /** With `ownBreak`, on every piece of it: where the roll lay when it was broken, in the room, metres. */
  ownRoll?: Vec3;
  /**
   * With `ownBreak`, on every piece of it (the roll, its change, the push's stacks out of the roll and the push's
   * stacks that lie): how many stacks of his lay in his piles on the break's tick (`OwnBreakShape.lying`), so a
   * giver can tell two breaks of one action and one size of push apart (the wrist's builder, Dec 16, 2026: "both 4
   * total ... identical roll input cannot distinguish 1 vs 3"). The table reads it nowhere: no way, tick, count
   * or owner follows it.
   */
  ownLying?: number;
  /**
   * WHAT A PUSH GOES OVER (the lead's B10125, Dec 17, 2026: "the lift inside the giver ... the minimal stamp
   * extension"). `push`: every stack of this push that lay on the table when it was written, in the order they
   * go, each as [x, y, z, turn about the upright]: where it lay and how it is drawn turned while it stands and
   * rides. `lying`: the same four of every other stack of the mover's that lay on the table then. A giver reads
   * the heights its hold must clear from them; with neither the move is as it was. The table reads them
   * nowhere: no way, tick, count or owner follows them. `stampOver` writes them.
   */
  push?: readonly StackLay[];
  lying?: readonly StackLay[];
  /** His action as world.men had it on `first`: its name, its variant and the tick it began. The giver finds its clip by these. */
  action: string;
  variant: number;
  actionSince: number;
  /**
   * The tick that action ends, as world.men had it when the action was written on the move (`mvUntil`), or
   * absent: a move written by its own name while he was not doing it, a move made by hand. A giver may not read
   * `cutAt`, and the action's length is not in the move: so it counts its touch and its let go inside this.
   * (Asked for by the men's builder, Dec 15, 2026, 2:13 PM MT: Sal's top up of 24 ticks was counted as 54.)
   */
  actionUntil?: number;
  /**
   * That action's args, as world.men had them when the action was written on the move (`mvArgs`), or absent as
   * `actionUntil` is. A copy: no giver writes in it. Sal's "push the pot" has three performances and which one
   * plays hangs on who wins (args[0]); his body has the args, his giver has only the move.
   * (Asked for by the men's builder, Dec 15, 2026, 4:06 PM MT.)
   */
  args?: readonly (string | number)[];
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
  /**
   * The tick the thing comes to rest on the push's own clock (the giver's let go and the slide after it), said
   * when the let go here is LATER than the giver's: a drawn hand on a carried road (onmove.ts,
   * `withNamedTouch`). The slide after such a let go is shortened toward that tick, to no less than
   * `STEPS.lateLeastShare` of its own length (the lead's B2813 (2)(c), B2901 (3)). Absent: its own length.
   */
  arriveBy?: number;
}

/** A scene's giver: the steps of its man's hand for a move, or null when it has none for it. */
export type StepsGiver = (move: Readonly<HandMove>) => HandSteps | null;

/**
 * TUNING. The limits the lead's rulings set (B528 3 and 5), and the pace of a thing that goes on from a hand or alone.
 * `aloneLeastSeconds` (0.2 s, 12 ticks at 60 a second) is no ruling's number: it is the table's builder's own design
 * choice of Dec 5, 2026 (commit 0bbfa2628), so said by the lead's B3021 (2) of Dec 7, 2026.
 */
export const STEPS = {
  /** No thing goes further than this in one tick after the hand let it go, in metres. */
  stepMostM: 0.06,
  /** At the touch the hold is no further than this from the thing, in metres. */
  touchMostM: 0.03,
  /** A thing that goes on from the hand slows to a stop; its first tick's step is this, in metres (under `stepMostM`). */
  goFirstStepM: 0.05,
  /**
   * A thing whose man's action was cut before the hand let it go goes alone, in a slide of this long or longer, in
   * seconds. A design choice of Dec 5, 2026, not a ruling's number (above). A cut named on the let-go tick itself
   * is no cut before the let go (B3021 (1)).
   */
  aloneLeastSeconds: 0.2,
  /** A thing that goes alone with a way from a hand still on it (`HandMove.ride`) starts no slower than this, in metres a tick. */
  goLeastFirstStepM: 0.01,
  /**
   * After a LATE let go (`HandSteps.arriveBy`) the slide takes no less than this share of its own length, in
   * ticks. Its first step stays `goFirstStepM` and it still slows to its stop, less steeply the shorter it
   * is: at a half it would go at an even pace and stop in one tick (ruled out, B2901 (3)); at the whole it
   * is the slide as it always was. MEASURED in three nights at this share
   * (tests/table.touchlate.test.ts): the last step before it rests 12.6 mm at most (by form 42 to 50 mm at a
   * half, 1.3 to 3.1 mm at the whole).
   */
  lateLeastShare: 0.75,
  /**
   * TUNING. A stack of a return of several, let go while the hand still has others, comes down once it is this
   * far in the flat from where it sat in his hold (`groupGoHeight`), metres. Nearer than a stack is wide (63 mm)
   * two are one over the other however they are turned; further than a stack's corner to corner (`groupApartM`)
   * none are. This is between the two: two stacks that lie the same way, their short sides along the go, each
   * turned up to 16 degrees, are clear of one another at it. Other turns: not read.
   */
  groupClearM: 0.1,
  /** Two stacks whose middles are this far apart in the flat have no part of one over the other however they are turned: a stack's corner to corner (134 by 63 mm), metres. */
  groupApartM: Math.hypot(0.134, 0.063),
  /** And it changes its height by no more than this in a tick, metres (four stacks' heights; with the go's first step still under `stepMostM`). */
  groupHeightStepM: 0.024,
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

/**
 * THE TICK OF THE TOUCH, NAMED BY THE MAN'S SCENE FOR A MOVE OF CHIPS (the lead's B2817 (1), Dec 7, 2026: "a
 * man's drawn hand may be up to 18 drawn steps late while the engine's clock is not. A stack must never
 * leave the felt before the drawn hand touches it. Give the men's scene one input by which it names the tick
 * of the touch for a move of chips, and make the drawn stack wait for it. The engine's ticks, the pot and
 * every amount stay as they are.").
 *
 * A giver's `touch` is a closed form of the move alone and is asked once a move. This is asked at every
 * drawing of a stack on a move, with the tick drawn and the world of that tick, so it may say what the move
 * alone does not: where his drawn hand is now. It answers the tick on which his drawn hand is at the stack
 * (the world's ticks), `Infinity` while it cannot say yet (the stack waits), or null: it names none, and the
 * stack is drawn as it is with no namer. Asked for stacks alone (`thingKind` "stack"). Nothing is kept of an
 * answer: a still drawn at a tick shows what the page shows at that tick if the namer answers by the world
 * and the tick. Once it has named a tick that is past, it must go on naming that tick for the move.
 * What the reader does with the answer is onmove.ts's (`withNamedTouch`); nothing in the world reads it.
 *
 * It may answer more than the tick (`NamedTouch`; the men's builder's mail of Dec 7, 2026, 2:39 PM MT: on his
 * carried road the let go and the hold are late by the same steps as the touch, and the push's own clock
 * ends, and his rest begins, while its drawn clip still plays). A giver is a closed form of the move and is
 * asked once; what is late is said here, at every drawing.
 */
export type TouchNamer = (move: Readonly<HandMove>, tick: number, world: Readonly<World>) => number | NamedTouch | null;

/** A namer's fuller answer: the drawn hand's own touch, let go and hold, and where the drawn clip is cut. */
export interface NamedTouch {
  /** The tick his drawn hand is at the stack; `Infinity` while it cannot say yet. */
  touch: number;
  /** The tick his drawn hand lets the stack go. Before `touch` it is `touch`. Absent: the giver's. */
  letGo?: number;
  /** His drawn hold's place in the room, in metres, on any tick from `touch` to `letGo`. Absent: the giver's. */
  holdAt?(tick: number): Vec3;
  /**
   * The tick the DRAWN clip of the move's action is cut, or null: it is drawn to its end. Absent: the table's
   * own reading, the first tick he was doing another action (`HandMove.cutAt`), which on a late road is true
   * of every push whose clock ends before its drawn clip does.
   */
  cutAt?: number | null;
}

const namers = new Map<ManName, TouchNamer>();

/**
 * WHETHER A MAN'S HAND REACHES A BROKEN ROLL WHERE IT LIES (the lead's B9355, Dec 16, 2026: "own a return path for the
 * single exact locked roll after release outside dealer reach"). The reading is the man's scene's own (the table
 * imports nothing of a man): a broken roll lying at rest with its middle at `lay` (room metres), stamped for no
 * one yet: would his fresh "break a roll" take it there, seated or stood. rollways.ts (`handOffHeldRolls`) asks it
 * before it stamps a missed roll anew.
 */
export type RollReach = (things: ThingsSlice, lay: Readonly<Vec3>) => boolean;
const rollReaches = new Map<ManName, RollReach>();
/** A scene registers its man's reading of his reach of a roll. One a seat; a second takes the first's place. Returns what takes it away again. */
export const registerRollReach = (seat: ManName, reads: RollReach): (() => void) => {
  rollReaches.set(seat, reads);
  return () => {
    if (rollReaches.get(seat) === reads) rollReaches.delete(seat);
  };
};
/** The reading: null with none registered for the seat (the roll is then stamped anew where it lies, as before). */
export const rollReachOf = (seat: ManName, things: ThingsSlice, lay: Readonly<Vec3>): boolean | null => {
  const reads = rollReaches.get(seat);
  return reads ? reads(things, lay) === true : null;
};

/** A scene registers its man's namer of the touch. One a seat; a second takes the first's place. Returns what takes it away again. */
export const registerTouchTick = (seat: ManName, namer: TouchNamer): (() => void) => {
  namers.set(seat, namer);
  return () => {
    if (namers.get(seat) === namer) namers.delete(seat);
  };
};

/** What the seat's scene names for the touch of a move of chips at this drawing, as it answered it, or null: no namer, no stack, or no tick answered. */
export const namedTouchOf = (move: Readonly<HandMove>, tick: number, world: Readonly<World>): number | NamedTouch | null => {
  if (move.thingKind !== "stack") return null;
  const namer = namers.get(move.seat);
  if (!namer) return null;
  const named = namer(move, tick, world);
  if (typeof named === "number") return Number.isNaN(named) ? null : named;
  return named && typeof named === "object" && typeof named.touch === "number" && !Number.isNaN(named.touch) ? named : null;
};
/** The tick the seat's scene names for the touch of a move of chips at this drawing, or null: no namer, no stack, or no number answered. */
export const touchTickOf = (move: Readonly<HandMove>, tick: number, world: Readonly<World>): number | null => {
  const named = namedTouchOf(move, tick, world);
  return named === null || typeof named === "number" ? named : named.touch;
};

/** How many moves had no giver or no answer, by seat and kind of move ("Vince ante"), since `forgetNoSteps`. Each move is counted once. */
export const noSteps = new Map<string, number>();
const counted = new Set<string>();
export const forgetNoSteps = () => {
  noSteps.clear();
  counted.clear();
};

const asked = new Map<string, HandSteps | null>();
// Everything of a move a giver may read but `cutAt` (it must answer the same after a cut): two moves of two
// nights played in one process that share a thing, a tick and an action's start are still two moves when
// his action, its variant or the places differ (the lead's B844, 1).
// (the two lists of `stampOver`, each one frozen list for one text: a number for each, so that a move with them and
// the same move without are two moves)
const LAYS_IDS = new WeakMap<object, number>();
let laysIds = 0;
const laysId = (list: object): number => {
  let id = LAYS_IDS.get(list);
  if (id === undefined) LAYS_IDS.set(list, (id = ++laysIds));
  return id;
};
const keyOf = (m: Readonly<HandMove>) => `${m.seat}|${m.kind}|${m.thing}|${m.first}|${m.nth}|${m.of}|${m.action}|${m.variant}|${m.actionSince}|${m.from.join(",")}|${m.to.join(",")}|${(m.top ?? m.from).join(",")}|${m.ride ?? 0}|${m.returnLift ?? 0}|${m.actionUntil ?? ""}|${m.args ? m.args.join(",") : ""}|${m.ownBreak ?? ""}|${(m.ownRoll ?? []).join(",")}|${m.ownLying ?? ""}|${m.push ? laysId(m.push) : ""}|${m.lying ? laysId(m.lying) : ""}`;
/** A new night begins (the table's `init`): no answer of the night before is kept. The givers stay. */
export const forgetSteps = () => {
  asked.clear();
  counted.clear();
  LAYS_READ.clear();
};
const fine = (v: Vec3 | undefined): v is Vec3 => !!v && v.length === 3 && v.every(Number.isFinite);

/**
 * The giver's answer for a move, asked once a move and kept, NOT counted in `noSteps` (handStepsOf counts): for a
 * rule that asks whether a hand has steps for a move before it lets the move be that hand's (rollways.ts,
 * revertOwnBreaksWithNoHand; B9047).
 */
export const stepsAnswerOf = (move: Readonly<HandMove>): HandSteps | null => {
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
  return steps;
};

/**
 * The steps of the seat's hand for a move, or null: no giver, no answer, or an answer that cannot be (a touch
 * before the move's first tick, a let go before the touch, a hold that is no place). Asked of the giver once
 * a move; a move with none is counted once in `noSteps`. With `ask` false no giver is asked (the stamp says
 * no hand of his is at it: `mvAlone`): the move has no steps and is counted the same.
 */
export const handStepsOf = (move: Readonly<HandMove>, ask = true): HandSteps | null => {
  const key = keyOf(move);
  const steps = ask ? stepsAnswerOf(move) : null;
  if (!steps && !counted.has(key)) {
    counted.add(key);
    const name = `${move.seat} ${move.kind}`;
    noSteps.set(name, (noSteps.get(name) ?? 0) + 1);
  }
  return steps;
};

const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const far = (a: Vec3, b: Vec3): number => hyp3(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** How many ticks a thing takes from `a` to `b` when it starts at `goFirstStepM` a tick and slows evenly to a stop: its first step is its longest. */
const goTicks = (a: Vec3, b: Vec3, least = 1, firstStepM: number = STEPS.goFirstStepM): number => Math.max(least, Math.ceil((2 * far(a, b)) / firstStepM));
/**
 * The first step of a thing that goes alone from where it lay (its hand never had it: `leaves` before the
 * touch): `goFirstStepM` less what it gives up of a way from a hand in the same tick (`move.ride`), and
 * `goLeastFirstStepM` at the least. A thing that goes on from a hand has no such way left on it.
 */
const firstStepOf = (move: Readonly<HandMove>, steps: HandSteps, leaves: number): number =>
  move.returnLift && leaves < steps.touch ? 0.024 :
  leaves < steps.touch && typeof move.ride === "number" && move.ride > 0 ? Math.max(STEPS.goLeastFirstStepM, STEPS.goFirstStepM - move.ride) : STEPS.goFirstStepM;
/** Where it is `n` ticks into such a way of `ticks` ticks. `power` is the slowing's: 2 for a slide of its own length (`goPower`). */
const goAt = (a: Vec3, b: Vec3, n: number, ticks: number, power = 2): Vec3 => {
  const u = Math.min(1, Math.max(0, n / ticks));
  const e = power === 2 ? 1 - (1 - u) * (1 - u) : 1 - Math.pow(1 - u, power);
  return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e];
};
/**
 * The ticks of the slide after a let go on tick `leaves`. Its own length (`goTicks`) unless the let go was
 * late (`arriveBy` said) and less than that is left to the clock's tick: then what is left, and no less than
 * `STEPS.lateLeastShare` of its own length.
 */
const goTicksBy = (a: Vec3, b: Vec3, least: number, firstStepM: number, leaves: number, arriveBy: number | undefined): number => {
  const own = goTicks(a, b, least, firstStepM);
  if (arriveBy === undefined || !(arriveBy - leaves < own)) return own;
  return Math.max(1, Math.max(arriveBy - leaves, Math.ceil(own * STEPS.lateLeastShare)));
};
/**
 * The power of the slowing of a slide of `ticks` ticks whose own length is longer: the one that makes its
 * first step `firstStepM`, (1 - 1/ticks)^power = 1 - firstStepM / way, between 1 (an even pace) and 2 (the
 * slide of its own length). The first step is the longest for every power of 1 or more.
 */
const goPower = (a: Vec3, b: Vec3, ticks: number, firstStepM: number): number => {
  if (ticks >= goTicks(a, b, 1, firstStepM) || ticks <= 1) return 2;
  const way = far(a, b);
  if (!(way > firstStepM)) return 2;
  return Math.min(2, Math.max(1, Math.log(1 - firstStepM / way) / Math.log(1 - 1 / ticks)));
};

/**
 * THE HEIGHT OF A STACK OF A RETURN OF SEVERAL WHILE IT GOES ON FROM THE HAND (the lead's B8590 and B8594, Dec 16,
 * 2026: "whether ... one stack vanishes into another after release"; MEASURED before, tests/table.backbundle: on
 * a straight way a stack let go from the top of his column dips into the one still under his hand on its first
 * tick, 1.3 to 5.5 mm, and the lowest comes up into the pile from its side, to 4.5 mm).
 * The flat way and the ticks are the go's own (`goAt`): only the height is told here.
 *   It lands HIGHER than it left (it was low in his column, with nothing over it by then: the top goes first): it
 *   comes up at once, `groupHeightStepM` a tick, and is at its landing's height before it is over the pile.
 *   It lands LOWER than it left (it was high in his column, the others still under his hand below it): it keeps
 *   its height until it is `groupClearM` in the flat from where it sat in his hold, on that tick and every tick
 *   after it, and comes down then; where it is never that far it comes down on the tick it lands.
 */
const groupGoHeight = (move: Readonly<HandMove>, steps: HandSteps, at: Vec3, n: number, ticks: number, power: number): number => {
  const dy = move.to[1] - at[1];
  if (dy >= 0) return at[1] + Math.min(dy, STEPS.groupHeightStepM * n);
  const off = inHold(move, steps);
  let clearFrom = ticks;
  for (let i = ticks - 1; i >= 1; i--) {
    const p = goAt(at, move.to, i, ticks, power);
    const h = steps.holdAt(steps.letGo + i);
    if (hyp3(p[0] - h[0] - off[0], 0, p[2] - h[2] - off[2]) < STEPS.groupClearM) break;
    clearFrom = i;
  }
  return Math.max(move.to[1], at[1] - STEPS.groupHeightStepM * Math.max(0, n - clearFrom + 1));
};

/** What a thing on a move is doing on a tick. */
export type MovePart = "stands" | "rides" | "goes" | "landed";

/**
 * How the thing sits in the hold while it rides: where it lay at the touch, measured from the hold at the touch. It does not jump to the hold.
 * A thing that is not out yet (`move.fromHand`) lay nowhere: it is at the hold itself.
 */
const inHold = (move: Readonly<HandMove>, steps: HandSteps): Vec3 => (move.fromHand === true ? [0, 0, 0] : sub(move.from, steps.holdAt(steps.touch)));

/**
 * The reader. Where a thing on a move is on a tick, with the steps of the hand that moves it:
 *   before the touch it stands where it lay;
 *   from the touch to the let go it rides at the hold (as it sat in it at the touch);
 *   after the let go it goes to its landing place, slowing, its longest step `goFirstStepM`;
 *   and if his action was cut (`move.cutAt`) before the let go, it goes alone from where it was on that tick,
 *   in a slide of `aloneLeastSeconds` or longer.
 *   A cut on the let-go tick itself is no cut before it: the hand had the thing to its let go.
 * `tickHz` is the clock's (config.clock.tickHz).
 */
export const placeOnMove = (move: Readonly<HandMove>, steps: HandSteps, tick: number, tickHz: number): { p: Vec3; part: MovePart } => {
  const cut = move.cutAt !== null && move.cutAt < steps.letGo ? move.cutAt : null;
  const ridesUntil = cut === null ? steps.letGo : cut;
  if (tick < steps.touch && (cut === null || tick < cut)) return { p: [move.from[0], move.from[1], move.from[2]], part: "stands" };
  if (tick <= ridesUntil && tick >= steps.touch) return { p: add(steps.holdAt(tick), inHold(move, steps)), part: "rides" };
  // It goes on: from the hand at the let go, or alone from where it was when his action was cut.
  const leaves = cut === null ? steps.letGo : cut;
  const at: Vec3 = leaves >= steps.touch ? add(steps.holdAt(leaves), inHold(move, steps)) : [move.from[0], move.from[1], move.from[2]];
  const firstStepM = firstStepOf(move, steps, leaves);
  const ticks = goTicksBy(at, move.to, cut === null ? 1 : Math.ceil(STEPS.aloneLeastSeconds * tickHz), firstStepM, leaves, cut === null ? steps.arriveBy : undefined);
  const n = tick - leaves;
  if (n >= ticks) return { p: [move.to[0], move.to[1], move.to[2]], part: "landed" };
  const power = cut === null && steps.arriveBy !== undefined ? goPower(at, move.to, ticks, firstStepM) : 2;
  const p = goAt(at, move.to, n, ticks, power);
  // A stack of a return of several that his hand let go: its height is told apart from its flat way.
  if (cut === null && move.kind === "take_back" && move.group !== undefined && move.group.length > 1 && leaves >= steps.touch) p[1] = groupGoHeight(move, steps, at, n, ticks, power);
  if (move.returnLift) {
    // The hand has already raised its piece. An interrupted or unstaffed
    // return takes a shorter first stride, with room to rise on that stride.
    // Do not drop as soon as the hand opens: the roll can still be below.
    const high = move.from[1] + move.returnLift;
    p[1] = Math.max(p[1], Math.min(high, at[1] + n * 0.042, move.to[1] + (ticks - n) * STEPS.groupHeightStepM));
  }
  return { p, part: "goes" };
};

/** The tick on which the thing lands (for the sound; the lead's B528, 4). */
export const landingTickOf = (move: Readonly<HandMove>, steps: HandSteps, tickHz: number): number => {
  const cut = move.cutAt !== null && move.cutAt < steps.letGo ? move.cutAt : null;
  const leaves = cut === null ? steps.letGo : cut;
  const at: Vec3 = leaves >= steps.touch ? add(steps.holdAt(leaves), inHold(move, steps)) : [move.from[0], move.from[1], move.from[2]];
  const own = leaves + goTicksBy(at, move.to, cut === null ? 1 : Math.ceil(STEPS.aloneLeastSeconds * tickHz), firstStepOf(move, steps, leaves), leaves, cut === null ? steps.arriveBy : undefined);
  return cut === null && move.landsAt !== undefined && move.landsAt > own ? move.landsAt : own;
};

// ---- the stamp: what the world keeps of a move, on the thing itself (world.things is the table's) ----
// Plain data in `thing.data`, written on the tick the thing's way begins and never by a drawing:
//   mvSeat, mvKind, mvFirst, mvNth, mvOf   the move, as `MoveBy` and the tick say it
//   mvFx, mvFy, mvFz, mvFace                where the thing lay, and (a card) whether its face was up
//   mvAction, mvVariant, mvSince, mvKnown   his action for the move, and the tick it was written (stampMen)
//   mvUntil                                 the tick that action ends as he had it then (stampMen; none where he is not doing it)
//   mvArgs                                  that action's args as he had them then, as JSON text (thing.data holds no list)
//   mvCut                                   the first tick he was doing another, or null (stampMen)
// The landing place is the way's own (toX, toZ of the path).

/** Who moves a thing and how: given by the table's own code where it starts the thing's way. */
export interface MoveBy {
  seat: ManName;
  kind: HandMoveKind;
  nth: number;
  of: number;
  /** A stack that comes back ("take_back"): the seat it goes to. `stampMen` waits for the dealer's gesture to THAT seat. */
  to?: string;
}

/** TUNING. A stamp older than this is taken off the thing: no hand's move lasts so long. In seconds. */
export const STAMP_KEPT_SECONDS = 20;

const STAMP_KEYS = ["mvSeat", "mvKind", "mvFirst", "mvNth", "mvOf", "mvFx", "mvFy", "mvFz", "mvTx", "mvTy", "mvTz", "mvFace", "mvFromHand", "mvOwn", "mvOwnX", "mvOwnY", "mvOwnZ", "mvOwnLying", "mvAction", "mvVariant", "mvSince", "mvUntil", "mvArgs", "mvKnown", "mvCut", "mvLandsAt", "mvAlone", "mvRide", "mvReturnLift", "mvTo", "mvGroup", "mvGroupX", "mvGroupZ", "mvGroupLands", "mvPush", "mvLying", "mvCarry", "mvSeenN", "mvSeenSince", "mvWaitOut", "mvQueued", "mvHold", "mvBound", "mvAgain"] as const;

/** Takes the stamp off a thing: its next way is nobody's hand's. */
export const unstampMove = (t: Thing) => {
  if (!("mvSeat" in t.data)) return;
  for (const key of STAMP_KEYS) delete t.data[key];
};

/** Writes the stamp of a move on a thing, on the tick its way begins, from where it lies now. */
export const stampMove = (t: Thing, by: MoveBy, tick: number) => {
  // A stack of a change that is held back or waits for a fresh reach (rollways.ts; B8982) and is put on a new way
  // while it is in his hand (the game takes it for a bet: money.ts, changeByOf) is held and waits as before.
  const kept = by.kind === "change_out" && t.data.mvKind === "change_out" ? ([t.data.mvHold, t.data.mvBound, t.data.mvAgain] as const) : null;
  unstampMove(t);
  if (kept) {
    if (kept[0] !== undefined) t.data.mvHold = kept[0];
    if (kept[1] !== undefined) t.data.mvBound = kept[1];
    if (kept[2] !== undefined) t.data.mvAgain = kept[2];
  }
  t.data.mvSeat = by.seat;
  t.data.mvKind = by.kind;
  t.data.mvFirst = tick;
  t.data.mvNth = by.nth;
  t.data.mvOf = by.of;
  t.data.mvFx = t.p[0];
  t.data.mvFy = t.p[1];
  t.data.mvFz = t.p[2];
  t.data.mvFace = t.data.faceUp === true;
  if (typeof by.to === "string") t.data.mvTo = by.to;
  // A stack that is not on the table yet (he pulls out more money for this move: money.ts, pushToPot and
  // bringStacks make it at his hand's place, in the air): it is not drawn standing there (B844, 2).
  if (t.kind === "stack" && t.where === "man") t.data.mvFromHand = true;
};

/**
 * Keeps a thing's stamp, whole, through `change` (a new way of it, which takes a stamp off or writes one anew):
 * after it the stamp is as it was but for the place the move is from (`mvFx, mvFy, mvFz`), which is where the thing
 * is then, and it is no longer of a man's own break (`mvOwn` and the roll's place are taken off). B9047, the
 * fallback of an own break no hand has steps for (rollways.ts).
 */
export const keepStampThrough = (t: Thing, change: () => void): void => {
  const kept: Record<string, unknown> = {};
  for (const key of STAMP_KEYS) if (key in t.data) kept[key] = t.data[key];
  change();
  for (const key of STAMP_KEYS) delete t.data[key];
  Object.assign(t.data, kept);
  t.data.mvFx = t.p[0];
  t.data.mvFy = t.p[1];
  t.data.mvFz = t.p[2];
  for (const key of ["mvOwn", "mvOwnX", "mvOwnY", "mvOwnZ", "mvOwnLying"]) delete t.data[key];
};

/**
 * The things of one move, all stamped: each is given the place of the highest of them before the move
 * (`mvTx, mvTy, mvTz`; of two as high, the one that goes first), which `moveOf` gives as `top`. Called where
 * the table starts the things of one move on their ways (money.ts).
 */
export const stampTop = (things: readonly Thing[]) => {
  let top: Thing | null = null;
  for (const t of things) {
    if (typeof t.data.mvSeat !== "string") continue;
    if (!top || Number(t.data.mvFy) > Number(top.data.mvFy) || (Number(t.data.mvFy) === Number(top.data.mvFy) && Number(t.data.mvNth) < Number(top.data.mvNth))) top = t;
  }
  if (!top) return;
  for (const t of things) {
    if (typeof t.data.mvSeat !== "string") continue;
    t.data.mvTx = top.data.mvFx;
    t.data.mvTy = top.data.mvFy;
    t.data.mvTz = top.data.mvFz;
  }
};

/**
 * The stacks of one push, all stamped and on their ways (after `stampTop`): each that lay on the table is given
 * where all of them lay and how each is turned (`mvPush`, JSON text: thing.data holds no list; the order they
 * go), and the same of every other stack of the mover's that lies on the table on this tick, on no way and
 * under no stamp (`mvLying`). `moveOf` gives them as `push` and `lying`. Only read by a giver: nothing of the
 * table follows them. Called where the table starts the stacks of one push (money.ts).
 */
export const stampOver = (things: readonly Thing[], list: readonly (Thing | null | undefined)[]) => {
  const mine = things.filter((t) => t.kind === "stack" && typeof t.data.mvSeat === "string" && t.data.mvFromHand !== true).sort((a, b) => Number(a.data.mvNth) - Number(b.data.mvNth));
  if (mine.length === 0) return;
  const seat = mine[0]!.data.mvSeat;
  const push = JSON.stringify(mine.map((t) => [Number(t.data.mvFx), Number(t.data.mvFy), Number(t.data.mvFz), typeof t.data.fromYaw === "number" && t.data.path === true ? t.data.fromYaw : yawOf(t.q)]));
  const lying = JSON.stringify(
    list.filter((t): t is Thing => !!t && t.kind === "stack" && t.owner === seat && t.where === "table" && t.heldBy === null && t.data.path !== true && typeof t.data.mvSeat !== "string").map((t) => [t.p[0], t.p[1], t.p[2], yawOf(t.q)]),
  );
  for (const t of mine) {
    t.data.mvPush = push;
    t.data.mvLying = lying;
  }
};

/**
 * The stacks of one return, all stamped (after `stampTop`): each is given the places all of them lay before the
 * move, in the order they go (`mvGroup`, JSON text: thing.data holds no list), which `moveOf` gives as `group`.
 * `to`: where the first of them (nth 0) lands on the felt (`mvGroupX`, `mvGroupZ`; the move's `groupTo`).
 * Fewer than two: none is written. Called where the table sends the stacks of one return (money.ts, potTo).
 *
 * A RETURN OF MORE THAN ONE CARRY (the lead's B8553, B8560): a return worth more than BACK_CARRY_MOST stacks is
 * carries one after the other, the highest pieces first. Each carry is its own group (its own list, its own
 * first piece's landing: `to` as a function gives a piece's), and each piece is given its carry (`mvCarry`, from
 * 0), which `stampMen` reads: carry c of a seat is written to his c-th gesture to that seat. `worthOf`: a
 * piece's worth in stacks (a roll's is more than one). A return of one carry is written as it was, with no `mvCarry`.
 */
export const stampGroup = (things: readonly Thing[], to?: readonly [number, number] | ((t: Thing) => readonly [number, number] | undefined), worthOf: (t: Thing) => number = () => 1) => {
  const all = things.filter((t) => typeof t.data.mvSeat === "string").sort((a, b) => Number(a.data.mvNth) - Number(b.data.mvNth));
  // THE CARRIES (see BACK_CARRY_MOST): by worth, as the dealer's gestures are ordered: the pieces before which
  // less than five stacks' worth goes are the first carry, less than ten the second, and so on.
  const worth = all.reduce((sum, t) => sum + Math.max(1, worthOf(t)), 0);
  const carries = Math.max(1, Math.ceil(worth / BACK_CARRY_MOST));
  if (all.length < 2 && carries < 2) return;
  const of: number[] = [];
  let before = 0;
  for (const t of all) {
    of.push(Math.min(carries - 1, Math.floor(before / BACK_CARRY_MOST)));
    before += Math.max(1, worthOf(t));
  }
  // No gesture of his with nothing under it while a carry before it has a piece to spare: its last goes with the next.
  for (let c = carries - 1; c >= 1; c--) {
    if (of.includes(c)) continue;
    let i = of.length - 1;
    while (i >= 0 && of[i]! >= c) i--;
    if (i >= 0 && of.filter((x) => x === of[i]).length > 1) of[i] = c;
  }
  for (let c = 0; c < carries; c++) {
    const mine = all.filter((_, i) => of[i] === c);
    if (mine.length === 0) continue;
    const text = mine.length >= 2 ? JSON.stringify(mine.map((t) => [Number(t.data.mvFx), Number(t.data.mvFy), Number(t.data.mvFz)])) : null;
    const lands = typeof to === "function" ? to(mine[0]!) : c === 0 ? to : undefined;
    // Where each of them lands (told a stack's landing only): every one, or none is written.
    const each = typeof to === "function" && text !== null ? mine.map((t) => to(t)) : [];
    const landsText = each.length === mine.length && each.every((l) => l !== undefined && Number.isFinite(l[0]) && Number.isFinite(l[1])) ? JSON.stringify(each.map((l) => [l![0], l![1]])) : null;
    for (const t of mine) {
      if (carries > 1) {
        t.data.mvCarry = c;
        // The top of a carry is its own first piece: the one of the whole return went with the first carry.
        t.data.mvTx = mine[0]!.data.mvFx;
        t.data.mvTy = mine[0]!.data.mvFy;
        t.data.mvTz = mine[0]!.data.mvFz;
      }
      if (text === null) continue;
      t.data.mvGroup = text;
      if (lands && Number.isFinite(lands[0]) && Number.isFinite(lands[1])) {
        t.data.mvGroupX = lands[0];
        t.data.mvGroupZ = lands[1];
      }
      if (landsText !== null) t.data.mvGroupLands = landsText;
    }
  }
};

/**
 * The actions of a man in which his hand takes owed money out of the player's pile (owed.ts): no stack is
 * taken in any other. The men's builder names a new one here.
 */
export const TAKE_ACTIONS: readonly string[] = ["take the money"];

/**
 * The moves that have one action of the man's, by kind (the lead's B785, 4): the cards are gathered by "gather
 * the cards" and the pot is pulled in by "pull in the pot", whatever he is doing on the tick the stamp is
 * written. `his` are the actions of his that are that move's (the dealer plays "gather the cards" as the pot
 * goes; its clip is the pot's).
 *
 * `own` are the actions of `his` that the stamp is written by their own name: the dealer who pushes the pot
 * to its winner is doing the pot's action, and his giver finds his clip by "push the pot" (the lead's B8026
 * (4 iii), Dec 15, 2026: "the pot's push and gather in step with the hands that move it"). MEASURED on a
 * trial join of 89fe9c0b with the first table's f11bb5f5, night.first of seed 2 to tick 50,000 with the three
 * men built (a probe): 8 pots, and in none did a piece move while Sal played "push the pot"; the 34 pieces
 * pushed to the player (the dealer's stamp, first tick 15661) went alone. Sal plays it on the game's
 * pot_ended, 148 to 1,169 ticks before the pieces go on pot_pushed: that is his puppet's, not the table's,
 * so until he plays it as the pot goes this changes nothing in that night.
 */
/** The dealer's action for a roll of the player's that the game breaks (src/scenes/sal/puppet/respond.ts, roll_broken). */
/**
 * THE SEATS AND KINDS OF PUSH FOR WHICH A MAN'S OWN ROLL BREAK IS HIS HAND'S MOVE (the lead's B9047, Dec 16, 2026:
 * "no hardcoded seed/tick, no broad scope, regression controls"). Empty until a giver's owner registers one, with
 * the shapes of push it takes (`takes`; none given: every shape of that seat and kind): with
 * none registered money.ts (pushToPot) breaks a man's own roll exactly as before, nothing stamped. Returns the
 * function that takes the registration off.
 */
/**
 * The shape of a push that breaks a roll of the man's own, as the table has it on the break's tick: how many stacks
 * the push is of, how many stacks the roll is worth, how many stacks of his lie in his piles then, and how many
 * he has in all that are not rolls (those and the ones on a way), and where the roll and those lying stacks are. A
 * registration may take only some shapes. (The man's action and its variant are not known on that tick.)
 */
export interface OwnBreakShape {
  stacks: number;
  worth: number;
  lying: number;
  loose: number;
  /** Where the roll that would be broken lies, in metres, in the room. */
  rollAt: Vec3;
  /** Where each of his stacks that lie in his piles then lies (`lying` of them), in the order the table has them. */
  lyingAt: Vec3[];
}
const OWN_BREAKS = new Map<string, ((shape: Readonly<OwnBreakShape>) => boolean) | null>();
export const registerOwnBreak = (seat: ManName, kind: HandMoveKind, takes?: (shape: Readonly<OwnBreakShape>) => boolean): (() => void) => {
  const key = `${seat}|${kind}`;
  OWN_BREAKS.set(key, takes ?? null);
  return () => void OWN_BREAKS.delete(key);
};
export const ownBreakIsByHand = (seat: string, kind: string, shape: Readonly<OwnBreakShape>): boolean => {
  const key = `${seat}|${kind}`;
  if (!OWN_BREAKS.has(key)) return false;
  const takes = OWN_BREAKS.get(key);
  return takes ? takes(shape) === true : true;
};

export const ROLL_ACTION = "break a roll";
// Match the compulsory orders in sal/puppet/respond.ts. A look or a
// reaction isn't a reason to hold up cash or cards. Both the initial
// deal and replacements are stamped "deal"; the dealer can draw too.
const moveOrders: Partial<Record<HandMoveKind, readonly string[]>> = {
  ante: ["ante"], bet: ["push a bet"], call: ["call"], raise: ["raise"], fold: ["fold"],
  top_up: ["top up"], show: ["show his cards"],
  deal: ["deal", "deal the draw", "dealer draws"], discard: ["ask for cards", "dealer draws"],
};
const NAMED: Partial<Record<HandMoveKind, { name: string; his: readonly string[]; own?: readonly string[]; fresh?: true }>> = {
  gather: { name: "gather the cards", his: ["gather the cards"] },
  keys: { name: "take the keys", his: ["take the keys"] },
  pot: { name: "pull in the pot", his: ["pull in the pot", "gather the cards", "push the pot"], own: ["push the pot"] },
  // Money the game took from the player that his hand takes out of the player's pile (owed.ts; B8259): the
  // stamp is written on the tick of his touch, inside the action, so it is written at once and by its own name.
  fine: { name: "take the money", his: TAKE_ACTIONS, own: TAKE_ACTIONS },
  purchase: { name: "take the money", his: TAKE_ACTIONS, own: TAKE_ACTIONS },
  // THE DEALER BREAKS THE PLAYER'S ROLL (the lead's B8694, Dec 16, 2026: "own the new actual roll-break failure
  // and its timing stamps on the table side"; agreed with the men's builder, 8:00 AM MT). The roll that goes to
  // his hand ("roll_in") and each stack of its change that comes out of it ("change_out", the pot's one and the
  // piles' ones alike: money.ts, breakRoll) are written by the action's own name, and only to an action of his
  // that began with the break (`fresh`): one he was still in from an earlier roll is not this roll's.
  // MEASURED before, tests/table.awardride BYHANDS=1 SEED=5 on d558d5e7bf: the roll and its five stacks had no
  // stamp; 6 of 6 went with no bone of his hand within 60 mm (the roll 127 mm at the least, the stacks 144 to 162).
  roll_in: { name: ROLL_ACTION, his: [ROLL_ACTION], fresh: true },
  change_out: { name: ROLL_ACTION, his: [ROLL_ACTION], fresh: true },
  // A COLLECTED PRICE THE GAME GAVE BACK COMES BACK IN HIS HAND (owedback.ts, "refund"; the lead's B9457 and B9463,
  // Dec 16, 2026: "own table/handsteps.ts and owedback.ts ONLY for Sal's collected refund"; agreed with the men's
  // builder, 5:46 and 5:51 PM MT). His gesture for it is "break a roll" with "refund" first among its args
  // (`REFUND_ARG`), asked by his own scene while the stacks stand in his hold. The stamp is written only with such
  // an action, begun with or after the stamp (`fresh`); see `isRefundAction` and the wait in stampMen, below.
  // MEASURED before (tests/table.owedbooks BOOKS=paid, seed 1987): said 4202 inside his "take the money" (4020 to
  // 4320), the stamp written on +4 with that action, no giver: 5 stacks went 60 ticks each with no hand, lit.
  refund: { name: ROLL_ACTION, his: [ROLL_ACTION], fresh: true },
};

/**
 * Each tick, after the table has started the tick's ways.
 *
 * A new stamp gets the man's action. The game says a move on one tick; the table shows it on the next
 * (`first`); the man's own action for it begins on his next puppet step, which is `first` itself or up to
 * `waitTicks` after it (MEASURED Dec 5, 2026, hand.whole seed 2: 0 to 3 ticks after). So: an action that
 * began on `first - 1` or later is the move's unless its order is still unread; otherwise the stamp waits, at most
 * `waitTicks`, for him to begin one, and takes the action he is doing then if he begins none.
 * A gather and a pot are written by the move's own name and not by what he is doing (`NAMED`).
 * An older stamp gets the tick on which he first did another action (`mvCut`); one older than
 * `STAMP_KEPT_SECONDS` is taken off.
 */
/**
 * TUNING. A stack that comes back waits this long at most, where it lay, for the dealer to begin the gesture that
 * is its own while that gesture is his next (`BACK_ACTIONS`). In seconds: three gestures one after another.
 */
export const BACK_WAIT_SECONDS = 3;

/**
 * THE MOST STACKS' WORTH OF ONE GESTURE OF THE DEALER'S FOR STACKS THAT COME BACK (the lead's B8553, Dec 16, 2026:
 * "a shared formula and cap based on reachable returns"; the men's builder's BACK.most and `backCarries`,
 * src/scenes/sal/puppet/respond.ts: the same number, his to order by). The game's bound, STATED from game.ts and
 * showcase.json: a return to one seat is his round's money less the player's, 2 x (1 + 2 raises) = 6 stacks at the
 * most after the draw with the player in for nothing.
 */
export const BACK_CARRY_MOST = 5;

/**
 * THE LIMIT OF THAT WAIT (the lead's B8560, Dec 16, 2026: "variable queue wait based on actual queue length with
 * an explicit finite tick limit using the longest legal sequence, not swallowing a timeout"). A stack that comes
 * back waits where it lay for as long as its own gesture is still to come in his queue (the queue as it is on
 * each tick), and no longer than this: BACK_WAIT_SECONDS for what he is doing first, and the gestures of the
 * longest legal return, Donnie 6, Vince 2 and his own 4 on one tick: 116 + 52 + 68 + 100 = 336 ticks at 60 a
 * second (a gesture of m stacks is 52 + 16 x (m - 1) ticks, the men's builder's). A wait that ends at the limit
 * with the gesture still in his queue is written on the stack (`mvWaitOut`, the tick): it is then written with
 * what he does, as before, and a reader can tell. BEFORE: BACK_WAIT_SECONDS alone, 180 ticks; his own four of that
 * return begin 236 ticks after it.
 */
export const BACK_WAIT_MOST_SECONDS = BACK_WAIT_SECONDS + 336 / 60;

/**
 * THE DEALER'S GESTURE FOR A STACK THAT COMES BACK, BY THE SEAT IT GOES TO (the lead's B8483, Dec 16, 2026: "each
 * take_back stamped to its real destination ... the two distinct full 52-tick gestures must not attach all stacks
 * to the first"). To himself: "take stacks back". To another seat: "slide stacks back" with that seat as its first
 * arg (src/scenes/sal/puppet/respond.ts, stacks_returned; the men's builder's).
 * MEASURED before this, night.first of seed 5 with hand 4's first deal made (tests/table.awardride, GIVE), the men's
 * 89fa03aaa3 joined: on tick 26670 three stacks come back to Donnie and one to Sal; he plays "slide stacks back"
 * to Donnie and then "take stacks back"; all four were stamped with the first, the one that is his own with it.
 */
const backGestureIs = (action: string, args: readonly (string | number)[] | undefined, dealer: string, to: string): boolean =>
  to === dealer ? action === "take stacks back" : action === "slide stacks back" && (args === undefined || args.length === 0 || args[0] === to);

/**
 * A ROLL THE DEALER BREAKS WAITS FOR HIS "break a roll" WHILE THAT ACTION IS STILL TO COME (the lead's B8788, Dec 16,
 * 2026: "coordinate queue-aware deferral with shop & men as required; prefer letting it finish later over
 * delivering before payment ... cancellation, repeated orders, no double charge or loss, no forever wait").
 *
 * BEFORE (MEASURED, tests/table.awardride MOUSEBUY, seed 1987, four buys by the mouse; the men's 1f38c6a544 joined):
 * the game breaks the roll at the player's place on tick 6144 for a price; the dealer is in "serve" from +4 for 240
 * ticks; the stamps of the roll and its five stacks were written ALONE at +4 and never again; 0 of 6 with a hand.
 *
 * NOW. A piece of a broken roll ("roll_in", "change_out") whose action he has not begun after `waitTicks` waits on
 * for as long as "break a roll" stands in what he has still to do (his `queue`, `inbox` or `awaits`, as they are
 * on each tick), and no longer than ROLL_WAIT_MOST_SECONDS from its stamp. While it waits it is marked
 * (`mvQueued`, the tick) and rollways.ts keeps its world's way from beginning: the roll lies where it lay, a
 * roll no hand can take (money.ts, isBrokenRoll), the stacks are in his hand, not out. The game's tick, the
 * counts and the owners are the break's own, as ever: nothing is made or taken by the wait.
 *   - He begins it: written at once with his action, as on the tick it began after the break.
 *   - It is no longer to come (cancelled, dropped) or the limit is reached: written ALONE on that tick, as before
 *     at `waitTicks`; at the limit with the action still to come, `mvWaitOut` says so. The roll goes away, the
 *     stacks come: nothing is lost and nothing waits for ever.
 *   - TWO ROLLS BROKEN ONE AFTER THE OTHER: one "break a roll" is one roll's. Of the rolls that wait the one broken
 *     first takes the action he begins; an action that a roll's pieces were written with is not another roll's.
 * The limit, STATED not measured: what he may be in when the break comes, a serve of 240 ticks or a take of 300
 * (the shop's and the men's builders'), and one more before his "break a roll": 600 ticks.
 */
export const ROLL_WAIT_MOST_SECONDS = 10;
const isRollPiece = (t: Readonly<Thing>): boolean => t.data.mvKind === "roll_in" || t.data.mvKind === "change_out";
/** The break a piece is of: the tick the roll was broken (money.ts, breakRoll), kept through a new way of the piece. */
const breakOf = (t: Readonly<Thing>): number => (typeof t.data.brokeAt === "number" ? t.data.brokeAt : Number(t.data.mvFirst));
/** The first of the args of the "break a roll" that brings a given-back price back (NAMED.refund). */
export const REFUND_ARG = "refund";
/** Whether these are the args of the refund's gesture: an ordinary break of his has none, or the roll's own. */
const isRefundArgs = (args: unknown): boolean => Array.isArray(args) && args[0] === REFUND_ARG;
/** Whether the action he is in is the refund's gesture and no roll's break. */
export const isRefundAction = (man: Readonly<ManState>): boolean => man.action === ROLL_ACTION && isRefundArgs(man.args);
/**
 * Whether "break a roll" is among what the man has still to do: for a roll (the default), one that is not the
 * refund's gesture; for a refund (`refund` true), only that one. Neither is ever counted as the other's.
 */
export const rollActionToCome = (man: Readonly<ManState>, refund = false): boolean =>
  [man.queue, man.inbox, man.awaits].some((l) => Array.isArray(l) && l.some((q) => q?.action === ROLL_ACTION && isRefundArgs(q.args) === refund));

/** Whether the roll broken on `broke` is still the one the table left in the player's hand: not handed over, not stamped anew, not away. */
const rollNotHandedOver = (list: readonly Thing[], broke: number): boolean =>
  list.some((r) => !!r && r.kind === "roll" && r.data.handOff === broke && r.where !== "away");

export const stampMen = (list: readonly Thing[], men: Readonly<Partial<Record<ManName, ManState>>>, tick: number, tickHz: number, waitTicks: number) => {
  // The rolls that wait and the actions that rolls were written with, as they are before this tick's stamps.
  const rollOldest = new Map<string, number>();
  const rollTook = new Map<string, number>();
  for (const t of list) {
    if (!t || !t.data || typeof t.data.mvSeat !== "string" || !isRollPiece(t)) continue;
    // (A piece of a man's own break, `mvOwn`, waits in no queue: it is written with the push's action, below.)
    if (typeof t.data.mvOwn === "number") continue;
    const seat = t.data.mvSeat;
    // (A piece held back for a roll still in the player's hand, `mvHold`, waits for no action: it is not the oldest.)
    if (typeof t.data.mvSince !== "number") {
      if (typeof t.data.mvHold !== "number") rollOldest.set(seat, Math.min(rollOldest.get(seat) ?? Infinity, breakOf(t)));
    } else if (t.data.mvAlone !== true) rollTook.set(`${seat}|${t.data.mvSince}`, breakOf(t));
  }
  for (const t of list) {
    if (!t || !t.data || typeof t.data.mvSeat !== "string") continue;
    const first = Number(t.data.mvFirst);
    // (A stack held back for a roll still left in the player's hand keeps its stamp however long he holds it, B9302.
    // MEASURED before, EVADE_UP=99999, break 6145: the stamp was taken off here on +1201 with the roll in his hand
    // and all five went to his piles with no stamp and no hand; three of them were then taken as a price.)
    // (So too a roll's piece stamped anew that still waits for his fresh gesture, `mvAgain` with no action written: B9326.)
    const waitsAnew = t.data.mvAgain === true && typeof t.data.mvSince !== "number" && isRollPiece(t);
    if (tick - first > STAMP_KEPT_SECONDS * tickHz && !waitsAnew && !(typeof t.data.mvHold === "number" && rollNotHandedOver(list, t.data.mvHold))) {
      unstampMove(t);
      continue;
    }
    const man = men[t.data.mvSeat as ManName];
    if (!man) continue;
    if (typeof t.data.mvSince !== "number") {
      // A stack that comes back, with its seat written: his gesture to that seat is its action. He is doing it:
      // written at once, below, as any move is. He is not, and it waits in his queue behind another of the same
      // tick's (or he has not begun any yet): the stack waits where it lay. Neither: written as before.
      if (t.data.mvKind === "take_back" && typeof t.data.mvTo === "string") {
        const to = t.data.mvTo;
        const dealer = t.data.mvSeat as string;
        // Its carry (stampGroup): carry c is written to his c-th gesture to that seat since the return. Each
        // gesture of his to that seat is counted once on the stack, by its first tick.
        const carry = typeof t.data.mvCarry === "number" ? t.data.mvCarry : 0;
        const his = backGestureIs(man.action, man.args, dealer, to) && man.actionSince >= first - 1;
        if (his && t.data.mvSeenSince !== man.actionSince) {
          t.data.mvSeenSince = man.actionSince;
          t.data.mvSeenN = Number(t.data.mvSeenN ?? 0) + 1;
        }
        const ahead = carry + 1 - Number(t.data.mvSeenN ?? 0);
        const doing = his && ahead === 0;
        if (!doing) {
          // Its own gesture is still to come while as many gestures to that seat as it has yet to see are in his queue.
          const queued = ahead >= 1 && Array.isArray(man.queue) && man.queue.filter((q) => backGestureIs(q.action, q.args, dealer, to)).length >= ahead;
          const most = Math.round(BACK_WAIT_MOST_SECONDS * tickHz);
          if ((queued && tick - first < most) || tick - first < waitTicks) continue;
          if (queued) t.data.mvWaitOut = tick;
        }
      }
      // A piece of a roll the man broke himself for a push of his (`mvOwn`; B9047) has no action of its own: it is
      // written with the action he is in, as the push's stacks are (the last lines of this branch).
      const named = typeof t.data.mvOwn === "number" ? undefined : NAMED[t.data.mvKind as HandMoveKind];
      if (named) {
        // The move's own action, whatever he does. He is doing it (whenever it began): its variant and its
        // start are written at once. He is not: the stamp waits `waitTicks` for him to begin it, and then is
        // written with no hand at it (`mvAlone`): no giver is asked, and the thing goes alone.
        const roll = isRollPiece(t);
        const seat = t.data.mvSeat as string;
        // The last tick but one a roll's piece waits: `ROLL_WAIT_MOST_SECONDS` from its stamp, or the tick written
        // on it (`mvBound`: the change held back for a roll in the player's hand keeps the break's own limit).
        const most = typeof t.data.mvBound === "number" ? t.data.mvBound : first + Math.round(ROLL_WAIT_MOST_SECONDS * tickHz);
        // THE CHANGE OF A ROLL THE DEALER'S HAND MISSED IN THE PLAYER'S (rollways.ts, handOffHeldRolls; the lead's
        // B8982): held back in his hand, whatever he does, until the roll lies and is stamped anew (`mvHold` is
        // taken off there) or the break's limit is reached; then it is written as any piece is, below.
        // NO CHANGE GOES ON ITS OWN WHILE ITS ROLL IS NOT HANDED OVER (the lead's B9302, Dec 16, 2026: "Take B ... No
        // change should travel on its own, nor does a holder get to spend both"). MEASURED before (tests/
        // table.awardride EVADE=150 EVADE_UP=700 HOLDROLL=1, break 6145): on the limit, +600, with the roll still in
        // the player's hand, all five were written alone and went 915 to 955 mm with no hand at them, 42 to 43 ticks
        // each, and lay in his piles from +644 while he held the roll they were the change of. NOW: past the limit
        // the stack stays held, unseen in the dealer's hand, for as long as the roll of its break is still the one
        // the table left in the player's hand and has not stamped anew (`handOff`, rollways.ts: in his hand, or let
        // go and not lying yet). The roll that lies is stamped anew and takes this hold off with its own limit
        // (handOffHeldRolls). The limit stands where no such roll is. The game waits for none of it.
        if (roll && typeof t.data.mvHold === "number") {
          if (tick < most || rollNotHandedOver(list, t.data.mvHold)) {
            t.data.mvQueued = tick;
            continue;
          }
          delete t.data.mvHold;
          t.data.mvWaitOut = tick;
        }
        const mine = !roll || (breakOf(t) === rollOldest.get(seat) && (rollTook.get(`${seat}|${man.actionSince}`) ?? breakOf(t)) === breakOf(t));
        // A roll's piece is never written with the refund's gesture, nor a refund with a roll's break, whichever
        // comes first (the lead's B9463: "must not consume one another in either order").
        const refund = t.data.mvKind === "refund";
        const kindly = roll ? !isRefundAction(man) : refund ? isRefundAction(man) : true;
        const doing = named.his.includes(man.action) && (named.fresh !== true || man.actionSince >= first - 1) && mine && kindly;
        if (!doing && tick - first < waitTicks) continue;
        if (!doing && refund) {
          // THE REFUND WAITS IN HIS HAND FOR HIS OWN GESTURE, as a roll's piece does and no longer: while his scene's
          // ask for it stands in his queue, inbox or awaits (he is in a take, a serve, a break), to
          // ROLL_WAIT_MOST_SECONDS from the stamp: the same limit, no new one. Marked `mvQueued` on each tick;
          // rollways.ts keeps its world's way from beginning: in his hand, unseen, the player's by the count from
          // the tick it was said. The ask gone, or never there: written alone at once, as before. The limit
          // reached with the ask still standing: written alone, `mvWaitOut` the tick. A stack that goes alone is a
          // fault the tests keep red; nothing here sends it by another way. The game waits for none of it.
          const toCome = rollActionToCome(man, true);
          if (toCome && tick < most) {
            t.data.mvQueued = tick;
            continue;
          }
          if (toCome) t.data.mvWaitOut = tick;
        }
        if (!doing && roll) {
          // His "break a roll" is still to come: the piece waits (above, ROLL_WAIT_MOST_SECONDS).
          // (A piece stamped anew for a fresh reach, `mvAgain`, waits for it whether or not it stands in his
          // queue yet: the lead's B8982, "re-stamp for a fresh reach, no lone flight".)
          const toCome = rollActionToCome(man) || t.data.mvAgain === true;
          // A PIECE STAMPED ANEW AFTER A DELAYED RELEASE IS NEVER WRITTEN ALONE: IT WAITS FOR HIS FRESH GESTURE (the
          // lead's B9326, Dec 16, 2026: "fix 5g: insist on fresh bounded dealer gesture after a delayed release while
          // the table is active ... missing action remains RED"). MEASURED before (tests/table.rollbreak 5g, made, no
          // fresh action): the roll and all five written alone 600 ticks after the new stamp (+1066), the roll moving
          // 22 ticks with no hand at it, the change in his piles with no hand. NOW the limit does not end the wait
          // of an `mvAgain` piece: the roll lies where it lay, the change stays in his hand, until his action for it
          // begins. A gesture that never comes is a fault the tests keep red (no whole later sending); it is not
          // covered by sending the pieces alone. The night's end is not this rule's (the lead: the joiner's part).
          if (toCome && (tick < most || t.data.mvAgain === true)) {
            t.data.mvQueued = tick;
            continue;
          }
          if (toCome) t.data.mvWaitOut = tick;
        }
        t.data.mvAction = doing && named.own?.includes(man.action) ? man.action : named.name;
        t.data.mvVariant = doing ? man.variant : 0;
        t.data.mvSince = doing ? man.actionSince : first;
        if (doing && typeof man.actionUntil === "number") t.data.mvUntil = man.actionUntil;
        if (doing && Array.isArray(man.args)) t.data.mvArgs = JSON.stringify(man.args);
        t.data.mvKnown = tick;
        t.data.mvCut = null;
        if (!doing) t.data.mvAlone = true;
        continue;
      }
      if (tick - first < waitTicks) {
        if (man.actionSince < first - 1) continue;
        // The puppet steps BEFORE the game. If he started (say) an answer on the
        // tick the game ordered the ante, it cannot be that ante. Keep the thing
        // at its source until he reads the order, within the usual one-step limit.
        if (man.actionSince === first - 1) {
          const orders = moveOrders[t.data.mvKind as HandMoveKind];
          if (orders && man.inbox?.some(q => q.action && orders.includes(q.action))) continue;
        }
      }
      t.data.mvAction = man.action;
      t.data.mvVariant = man.variant;
      t.data.mvSince = man.actionSince;
      if (typeof man.actionUntil === "number") t.data.mvUntil = man.actionUntil;
      if (Array.isArray(man.args)) t.data.mvArgs = JSON.stringify(man.args);
      t.data.mvKnown = tick;
      t.data.mvCut = null;
    } else if (t.data.mvCut === null && t.data.mvAlone !== true && man.actionSince !== t.data.mvSince) t.data.mvCut = tick;
  }
};

/** A stamped thing whose man's action is not written yet (`stampMen` waits for him to begin it): where it lay, or null. */
export const waitingForHisAction = (t: Readonly<Thing>): Vec3 | null => {
  const d = t.data;
  return d && typeof d.mvSeat === "string" && typeof d.mvSince !== "number" ? [Number(d.mvFx), Number(d.mvFy), Number(d.mvFz)] : null;
};

/** Whether a seat's scene has registered a giver. */
export const hasGiver = (seat: ManName): boolean => givers.has(seat);

/**
 * A move with no steps whose man's action was written late: by then the thing has waited where it lay, so
 * it does not move as before (that way is some ticks on already, and joining it would be a step in one
 * tick). It goes alone from the tick the action was written, as a move cut before the touch does.
 */
export const aloneSteps = (move: Readonly<HandMove>, known: number): { move: HandMove; steps: HandSteps } | null =>
  known > move.first ? { move: { ...move, cutAt: known }, steps: { touch: Number.MAX_SAFE_INTEGER, letGo: Number.MAX_SAFE_INTEGER, holdAt: () => [move.from[0], move.from[1], move.from[2]] } } : null;

/** A tree whose moves give their action's args (`HandMove.args`): a giver reads this word by name. */
export const MOVE_GIVES_ARGS = true;

// One list for each text written, made once and frozen: every stack of one action reads the same list.
const ARGS_READ = new Map<string, readonly (string | number)[]>();
const argsOf = (text: string): readonly (string | number)[] => {
  let list = ARGS_READ.get(text);
  if (!list) {
    let read: unknown = [];
    try {
      read = JSON.parse(text);
    } catch {
      read = [];
    }
    list = Object.freeze(Array.isArray(read) ? read.filter((a): a is string | number => typeof a === "string" || typeof a === "number") : []);
    if (ARGS_READ.size >= 64) ARGS_READ.clear();
    ARGS_READ.set(text, list);
  }
  return list;
};

// One list for each group written, made once and frozen: every stack of one return reads the same list.
const GROUPS_READ = new Map<string, readonly Vec3[]>();
const groupOf = (text: string): readonly Vec3[] | null => {
  let list = GROUPS_READ.get(text);
  if (!list) {
    let read: unknown = [];
    try {
      read = JSON.parse(text);
    } catch {
      read = [];
    }
    const places = Array.isArray(read) ? read.filter((a): a is Vec3 => Array.isArray(a) && a.length === 3 && a.every((x) => typeof x === "number" && Number.isFinite(x))) : [];
    list = Object.freeze(places.map((a) => Object.freeze([a[0], a[1], a[2]]) as unknown as Vec3));
    if (GROUPS_READ.size >= 64) GROUPS_READ.clear();
    GROUPS_READ.set(text, list);
  }
  return list.length >= 2 ? list : null;
};

const LAYS_READ = new Map<string, readonly StackLay[]>();
/**
 * The stacks a stamp names with their turns (`mvPush`, `mvLying`, JSON text): the same frozen list for the same
 * text, kept for the night (`forgetSteps`): a move's key says its lists by which list they are (`laysId`).
 */
const laysOf = (text: string): readonly StackLay[] => {
  let list = LAYS_READ.get(text);
  if (!list) {
    let read: unknown = [];
    try {
      read = JSON.parse(text);
    } catch {
      read = [];
    }
    const lays = Array.isArray(read) ? read.filter((a): a is [number, number, number, number] => Array.isArray(a) && a.length === 4 && a.every((x) => typeof x === "number" && Number.isFinite(x))) : [];
    list = Object.freeze(lays.map((a) => Object.freeze([a[0], a[1], a[2], a[3]] as const)));
    LAYS_READ.set(text, list);
  }
  return list;
};

const LANDS_READ = new Map<string, readonly (readonly [number, number])[]>();
/** The landings of a group as the stamp holds them (`mvGroupLands`, JSON text), or null: the same frozen list for the same text. */
const landsOf = (text: string): readonly (readonly [number, number])[] | null => {
  let list = LANDS_READ.get(text);
  if (!list) {
    let read: unknown = [];
    try {
      read = JSON.parse(text);
    } catch {
      read = [];
    }
    const places = Array.isArray(read) ? read.filter((a): a is [number, number] => Array.isArray(a) && a.length === 2 && a.every((x) => typeof x === "number" && Number.isFinite(x))) : [];
    list = Object.freeze(places.map((a) => Object.freeze([a[0], a[1]] as const)));
    if (LANDS_READ.size >= 64) LANDS_READ.clear();
    LANDS_READ.set(text, list);
  }
  return list.length >= 2 ? list : null;
};

/** The move a thing carries, with its landing place `to`, or null: no stamp, or one whose man's action is not written yet. */
export const moveOf = (t: Readonly<Thing>, to: Vec3): HandMove | null => {
  const d = t.data;
  if (!d || typeof d.mvSeat !== "string" || typeof d.mvSince !== "number") return null;
  const from: Vec3 = [Number(d.mvFx), Number(d.mvFy), Number(d.mvFz)];
  const top: Vec3 = [Number(d.mvTx), Number(d.mvTy), Number(d.mvTz)];
  return {
    seat: d.mvSeat as ManName,
    kind: d.mvKind as HandMoveKind,
    thing: t.id,
    thingKind: t.kind,
    first: Number(d.mvFirst),
    nth: Number(d.mvNth),
    of: Number(d.mvOf),
    from,
    to,
    top: typeof d.mvTx === "number" && top.every(Number.isFinite) ? top : [from[0], from[1], from[2]],
    action: String(d.mvAction),
    variant: Number(d.mvVariant),
    actionSince: d.mvSince,
    ...(typeof d.mvUntil === "number" ? { actionUntil: d.mvUntil } : {}),
    ...(typeof d.mvArgs === "string" ? { args: argsOf(d.mvArgs) } : {}),
    cutAt: typeof d.mvCut === "number" ? d.mvCut : null,
    ...(typeof d.mvLandsAt === "number" ? { landsAt: d.mvLandsAt } : {}),
    ...(typeof d.mvRide === "number" && d.mvRide > 0 ? { ride: d.mvRide } : {}),
    ...(typeof d.mvReturnLift === "number" && d.mvReturnLift > 0 ? { returnLift: d.mvReturnLift } : {}),
    ...(d.mvFromHand === true || d.mvKind === "top_up" ? { fromHand: true as const } : {}),
    ...(typeof d.mvOwn === "number" ? { ownBreak: d.mvOwn, ownRoll: [Number(d.mvOwnX), Number(d.mvOwnY), Number(d.mvOwnZ)] as Vec3 } : {}),
    ...(typeof d.mvOwn === "number" && typeof d.mvOwnLying === "number" ? { ownLying: d.mvOwnLying } : {}),
    ...(typeof d.mvPush === "string" && typeof d.mvLying === "string" ? { push: laysOf(d.mvPush), lying: laysOf(d.mvLying) } : {}),
    ...(typeof d.mvGroup === "string" && groupOf(d.mvGroup) ? { group: groupOf(d.mvGroup)! } : {}),
    ...(typeof d.mvGroup === "string" && groupOf(d.mvGroup) && typeof d.mvGroupX === "number" && typeof d.mvGroupZ === "number" ? { groupTo: [d.mvGroupX, d.mvGroupZ] as const } : {}),
    ...(typeof d.mvGroup === "string" && groupOf(d.mvGroup) && typeof d.mvGroupLands === "string" && landsOf(d.mvGroupLands)?.length === groupOf(d.mvGroup)!.length ? { groupLands: landsOf(d.mvGroupLands)! } : {}),
  };
};
