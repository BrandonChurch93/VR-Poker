// WHAT IS DRAWN OF A BUILT MAN ON A TICK, AND HOW HE GOES OVER FROM ONE PERFORMANCE TO THE NEXT.
// The lead's ruling B520 (2), Dec 5, 2026: "An action lasts as long as its clip ... Where the man's own next
// action begins first, the scene goes over in a blend of 0.2 s or more, never a cut to the home pose."
// No three.js here: Node tools and tests read it. Vince's and Donnie's played.ts give their own book.
import type { ManState } from "../../core/world";
import { longestWayToRest, wayHomeOf, wayToRestOf, type SipRow } from "./sip";

/**
 * Puppet steps a change of performance is mixed over. STARTING NUMBER: 4 steps at 15 a second. The step the
 * new performance begins on shows 1/5 of it over the pose he was in, the next 2/5, 3/5, 4/5, and the fifth
 * step is the new performance alone: 0.267 s from the last whole old pose to the first whole new one.
 */
export const BLEND_STEPS = 4;
/**
 * THE GOING-OVER PACED BY THE WRISTS' WAY (the lead's B1456 (5), Dec 6, 2026: "the mix's first steps paced by
 * the wrist's way, in drawn.ts, so that a cut lays no wrist step over 60 mm"; B1472 (2) and (3): both wrists of
 * both men, the lay-out aims at 58.0 mm so that the bar is not met by a hair, a going-over lasts 8 steps at the
 * most). Where the book knows the arms of his file and their turns on every step of every performance (`arms`,
 * `armsOf`), each step of a going-over is laid out so that neither wrist goes further in it than WRIST_AIM_M:
 * the clip's own step and the gap's share add up along the wrist's way, and a fifth of a long gap on top of the
 * clip's step was a step no clip of his has. A going-over then lasts longer than BLEND_STEPS, by as many steps
 * as the gap needs, and no longer than OVER_MOST_STEPS: on that step what is left of the gap goes and the clip
 * stands on its own step. Where a fifth a step keeps the aim, nothing changes.
 * THE CLIP'S STEP HELD (B1472 (3)): where no lay-out of the mix alone keeps the aim, the clip's own step may
 * stand still on a drawn step while the gap goes, and take two or three of its steps in one later where they
 * are short, so that it is on its own step again when the going-over ends: nothing is drawn later than the
 * clip has it once the going-over is over, and no clip ends later. Never a sip (B1406: the sips' pace is the
 * holds' builder's), and never a clip whose hand the reach takes to his money (`Book.ownStepOf`). The wrists are read from the arms' own turns as src/scenes/men/mix.ts lays the gap on
 * them, in plain numbers: no three.js here. How the steps are laid out: `layOf`.
 */
/** The bar: no wrist's step of a going-over is longer, but where the clip's own step is (then the bar is that step). */
export const WRIST_PACE_M = 0.06;
/** What a lay-out aims at. */
export const WRIST_AIM_M = 0.058;
export const OVER_MOST_STEPS = 8;
/** The most steps a held clip stands behind its own step (B1472 (3): "at most 8" ticks; B1496 (2): "the clip held up to 2 steps and never a sip"). */
export const HELD_MOST_STEPS = 2;
/** The most steps of its own a held clip takes in one drawn step when it catches up: all it may be behind and the step's own. */
export const CATCH_UP_MOST_STEPS = HELD_MOST_STEPS + 1;
/** The bones of an arm that may go ahead of the rest in a going-over (`Drawn.ahead`): the ones between the chest and the wrist. The hand and its fingers stay with the rest. */
/** The arm that holds no glass in a sip, both men's (src/scenes/men/holds.ts: `glassHand: "R"`): the one that may leave a sip's steps home. */
export const FREE_ARM: "L" | "R" = "L";
export const AHEAD_BONES: Readonly<Record<"L" | "R", readonly string[]>> = {
  L: ["shoulder_L", "upper_arm_L", "forearm_L"],
  R: ["shoulder_R", "upper_arm_R", "forearm_R"],
};
/**
 * THE LOOK'S TURN OF THE SHOULDERS PACED AFTER A CHANGE OF ACTION (the lead's B2092 (2), B2113 (6), B2153 (3) and
 * B2183, Dec 6, 2026: "a wrist's pace in drawn.ts that counts the look's turn of the shoulders"). The lay-out above
 * paces the wrists as the arms carry them; the look's turn of the shoulders (the bone that carries both arms) came
 * on top of it, unpaced. MEASURED on c51ac0e8, three nights with the list read (seeds 2, 1987, 3), 4 ticks over
 * WRIST_PACE_M, each a step the lay-out or the clip had at 47 to 58 mm with the shoulders turning on it: Vince R
 * 65.3 mm (seed 2 tick 71,388: a cut out of a sip, the sip's share of the look given back 0.741 -> 0.593 on a look
 * of 8.4 degrees, the shoulders -2.19 -> -3.55), Donnie R 61.0 mm (seed 1987 tick 6,064: the look's own fall 5.24
 * -> 2.49 degrees on his sip's step 1), Vince L 61.2 and 61.4 mm (seed 3 ticks 87,492 and 87,496: the look's own
 * return, 1.55 degrees a step).
 * The pace: on the action's drawn step `i` (1 on its first) the shoulders' yaw of the look stands no further from
 * where it stood on the step before the action's first than `shouldersBandAt(i)`: SHOULDERS_PACE_RAD a step through
 * the steps a going-over may last (OVER_MOST_STEPS), SHOULDERS_FREE_RAD a step after them. The head takes what the
 * shoulders leave (`lookPaced`, src/scenes/men/sip.ts), so the look's whole turn is what the faces' reader gave.
 * In a sip the pace is laid before the sip's taking-off of the look's turn, which then takes off what is left by
 * its own shares: at the grab the shoulders stand at 0 as before.
 * SHOULDERS_PACE_RAD, STARTING NUMBER 0.25 degrees: the lay-out leaves 2.0 mm between its aim and the bar, and at
 * 71,388 the wrist goes 6.6 mm for a degree of the shoulders (MEASURED: 65.3 mm with -1.36 degrees, 56.0 mm with
 * +0.05), so a quarter of a degree is 1.7 mm. SHOULDERS_FREE_RAD, STARTING NUMBER 1.5 degrees. From the step on
 * which the band is SHOULDERS_BAND_MOST_RAD (twice the most the faces' reader turns the shoulders,
 * config faces.live.shoulderMaxDegrees 20) nothing is paced and the step before is not read.
 */
export const SHOULDERS_PACE_RAD = (0.25 * Math.PI) / 180;
export const SHOULDERS_FREE_RAD = (1.5 * Math.PI) / 180;
export const SHOULDERS_BAND_MOST_RAD = (40 * Math.PI) / 180;
/** How far from where it stood before the action's first step the look's turn of the shoulders may stand on the action's drawn step `i` (1 on its first), radians. */
export const shouldersBandAt = (i: number): number =>
  i <= 0 ? 0 : SHOULDERS_PACE_RAD * Math.min(i, OVER_MOST_STEPS) + SHOULDERS_FREE_RAD * Math.max(0, i - OVER_MOST_STEPS);
/** The rungs of the ladder from 0 to 1 a going-over's mixes stand on. STARTING NUMBER: 100 (a fifth is 20 rungs). */
export const MIX_RUNGS = 100;

/** One performance of the body's file at one of its puppet steps. HOLD: the home pose, nothing plays. */
export interface Plain {
  name: string;
  step: number;
  as: "PLAYS" | "HOLD";
}
/**
 * What is drawn. No `from`: this pose alone. With `from` (what he was in when this performance began): this
 * pose, and laid on it what is left, `1 - mix`, of the gap there was at the change: from this performance's
 * pose on the step the going-over began (`over`) to `from`. The performance's own steps go through whole; only
 * the gap fades. (Up to Dec 5, 9:50 AM MT the pose was `mix` of this step's over `from`: where he came from
 * the pose a clip begins in, which is every change of a night but 2 of 354 for Donnie and none over 27.6 mm of
 * the wrist for Vince, MEASURED on night.first seed 2, that held the clip's first four steps back and then
 * caught them up in one: a wrist's step of up to twice the clip's own. The lead's B843 (2).)
 * Exception B8963: a direct way into a sip out of Donnie's swap, checked through the grab, has no `over`.
 */
export interface Drawn extends Plain {
  from?: Drawn;
  mix?: number;
  over?: Plain;
  /**
   * The mix by bone (the lead's B1472 (3)): the arm whose bones (AHEAD_BONES) stand in this performance's pose
   * whole from the going-over's first step, none of the gap laid on them, while the rest of him goes over by
   * `mix`. Only where no lay-out with one share for every bone keeps the wrists' pace.
   */
  ahead?: "L" | "R";
  /**
   * An arm that stands in another performance's step whole (AHEAD_BONES of `side`) while the rest of him is
   * this pose: on a sip's own steps home the arm that holds no glass is already the new performance's, where
   * waiting for the steps home would leave its wrist a way no lay-out covers at the pace (`aheadFromCut`).
   */
  arm?: { side: "L" | "R"; name: string; step: number };
}
export interface Arms {
  parent: readonly number[];
  at: readonly (readonly number[])[];
  hands: readonly { parent: number; at: readonly number[] }[];
}
/** One start of his, as the puppet writes it (`before`, `befores`, and the action he is doing). */
export interface StartOf {
  action: string;
  variant: number;
  since: number;
  line: string | null;
  lineSince: number;
  /** The performance's name outright: only on a start `walk` makes for the performance drawn after another's (`Book.thenOf`). The puppet writes none. */
  plays?: string;
  /** The tick the puppet wrote for it, where `walk` draws it from a later one (his rest after a late clip or a swap). `walk` alone writes it. */
  began?: number;
  /** His rest after his tell (`Book.tell`): the tell is not looked for in it again. `walk` alone writes it. */
  told?: boolean;
}
/** A start `walk` makes, and the start made before it that it is gone over to from (`via`), where that is not the list's. */
type Link = Readonly<StartOf> & { readonly via?: Link };
/** The steps of his rest that are drawn before his tell begins in it (`Book.tell`): a going-over's most, so he is at rest when it begins. */
export const TELL_SETTLE_STEPS = 8;
/** His tell is drawn in a rest that begins this many puppet steps after the word came on, at the most (`Book.tell`). */
export const TELL_WITHIN_STEPS = 40;
/** The action a start made for his tell is written with: any name but his rest's (the puppet has no such action). */
export const TELL_START = "his tell";
/** What a man's scene knows of his file. */
export interface Book {
  /** The performance held at step 0 as his home pose. */
  home: string;
  /** The performance drawn for a start: the line's acting where the action began with its line, else the action's own; null where none is drawn. */
  nameOf(start: Readonly<StartOf>, k: number, names: ReadonlySet<string>): string | null;
  /** The puppet steps of a performance, from the file's table; null where the table does not hold it. */
  stepsOf(name: string): number | null;
  /**
   * The performance drawn after a performance's last step where his REST begins on the end of its clock (Vince's
   * and Donnie's swap of cards after their ask for them: the puppet has one action for the two, and its length is
   * the ask's); null or not there: none. It is drawn as a start of its own is, gone over to from the last step
   * before it, and his rest begins on its last step (`walk`): no tick of the night moves, and a start that comes
   * meanwhile goes over from where he is. Any other start on the end of the ask's clock is drawn as it was: no
   * swap. One link: nothing is drawn after the performance so drawn but his rest.
   */
  thenOf?(name: string): string | null;
  /**
   * THE STEPS OF A PERFORMANCE DRAWN IN TWO HALVES (the lead's B8356, Dec 16, 2026: Donnie's swap of cards "as
   * actual played performance"; "the old 89.2 mm skip is not acceptable"; "keep the 60 mm bar"): the file's steps,
   * in rising order, whose way from the step before is longer than a wrist may go in one drawn step. Each is
   * drawn twice: first half way from the step before it (the going-over's own mix, a half, `Drawn.from`), then
   * whole. The performance is drawn that many steps longer (`drawnStepsOf`); the file and the game's ticks are
   * as they were, and it is a function of the tick alone as every step is. Only for a performance nothing of
   * the game is keyed to by its step (drawn after another's, `thenOf`); null or not there: none.
   */
  halvesOf?(name: string): readonly number[] | null;
  /**
   * HIS TELL IN HIS REST (the register's rows vince.action.his-tell and donnie.action.his-tell; the lead's B8028,
   * Dec 15, 2026). The game puts `word` on his slice while his tell shows (`tells`, `tellSince`, `tellUntil`), and
   * the puppet has no action for it. The performance `plays` is drawn once a showing, as a start of its own inside
   * his rest: in the rest the word came on in, or in the rest that began TELL_WITHIN_STEPS steps after it at the
   * most; from the rest's step TELL_SETTLE_STEPS at the earliest, and only where the word still shows on that
   * tick. His rest goes on from its last step. No tick of the night moves, and a start that comes meanwhile goes
   * over from where he is. Not there: no tell is drawn in his body.
   */
  tell?: { word: string; plays: string };
  /** A sip's row (the step the hand is at the glass, the step the glass is back, the steps at the lips), from the file's table; null for a performance that is no sip. */
  sipOf?(name: string): SipRow | null;
  /** The arms of his file: the bones from the hips to the forearms (each one's parent in the list, -1 for the first, and its place under it, metres) and the two hands' places under theirs. */
  arms?: Arms;
  /** The own turns of those bones on a performance's step, four numbers a bone; null where the table does not hold it. */
  armsOf?(name: string, step: number): readonly number[] | null;
  /**
   * From a performance's step on: the next step on which the hand must stand on the clip's own step, because the
   * reach keys a touch of his money to it (src/scenes/men/pushsteps.ts): the next touch, or `step` itself while
   * the hand has money in it; null where there is none. A going-over holds no step of such a clip (the body
   * behind the clip's step at the touch: MEASURED Dec 6, 2026, tests/men.reach.test.ts, Vince's nearest pad 38.6 mm
   * from the stack at the touch where 30 is the most, 5 touches off the touch's step).
   */
  ownStepOf?(name: string, step: number): number | null;
  /**
   * His slice as his scene reads it, where the scene knows of a start what the puppet's record of it does not hold
   * (Vince: the row a laugh began with, where that row is a breath: src/scenes/men/breathact.ts, `breathSliceOf`).
   * Every reading of his slice below goes through it. Not there: the slice is read as the puppet wrote it.
   */
  sliceOf?(s: Readonly<ManState>, k: number): Readonly<ManState>;
}
/** His slice as his book reads it (`Book.sliceOf`). */
const seenBy = (book: Book, s: Readonly<ManState>, k: number): Readonly<ManState> => (book.sliceOf ? book.sliceOf(s, k) : s);

/** The action he is doing, in the shape of a start. The line is the one that stood on the action's first tick. */
export const startOf = (s: Readonly<ManState>): StartOf => {
  const atStart = s.lineAtStart ?? null;
  return {
    action: s.action,
    variant: s.variant,
    since: s.actionSince,
    line: atStart ?? s.lineId ?? s.lastLineId ?? null,
    lineSince: atStart !== null ? (s.lineSinceAtStart ?? s.lineSince) : s.lineSince,
  };
};

/** The name of the performance a start draws: the book's, or the one a start made by `walk` carries (`StartOf.plays`). */
const nameFor = (book: Book, start: Readonly<StartOf>, k: number, names: ReadonlySet<string>): string | null => start.plays ?? book.nameOf(start, k, names);

/** The performance and step of one start on a tick, with no going-over: the home pose before it, after `until`, and past the performance's last step. */
export const plainAt = (book: Book, start: Readonly<StartOf>, tick: number, k: number, names: ReadonlySet<string>, until?: number): Plain => {
  const hold: Plain = { name: book.home, step: 0, as: "HOLD" };
  if (start.action === "idle" || tick < start.since || (until !== undefined && tick >= until)) return hold;
  const name = nameFor(book, start, k, names);
  if (name === null) return hold;
  const step = Math.floor((tick - start.since) / k);
  const steps = book.stepsOf(name);
  const halves = book.halvesOf?.(name) ?? null;
  if (halves && halves.length > 0) {
    // (`Book.halvesOf`: the half of the file's step halves[j] is drawn on the drawn step halves[j] + j, the step whole on the next)
    if (steps !== null && step >= steps + halves.length) return hold;
    let before = 0;
    for (let j = 0; j < halves.length; j += 1) {
      const h = halves[j]!;
      if (h + j === step && h >= 1) return { name, step: h, as: "PLAYS", from: { name, step: h - 1, as: "PLAYS" }, mix: 0.5 } as Plain;
      if (h + j < step) before += 1;
    }
    return { name, step: step - before, as: "PLAYS" };
  }
  if (steps !== null && step >= steps) return hold;
  return { name, step, as: "PLAYS" };
};
/** The drawn steps of a performance: the file's, and one more for each of its steps drawn in two halves (`Book.halvesOf`). */
export const drawnStepsOf = (book: Book, name: string): number | null => {
  const steps = book.stepsOf(name);
  return steps === null ? null : steps + (book.halvesOf?.(name)?.length ?? 0);
};

/**
 * What is drawn of him on a tick: a function of his slice and the tick alone (the puppet's `before` and
 * `befores` say what he was doing; nothing is kept between frames). For BLEND_STEPS puppet steps after a
 * start the gap from the new performance's first drawn pose to the pose he was in on the step before it
 * (itself going over, if it was) is laid on the new one, less on every step (`Drawn`).
 *
 * A SIP CUT WITH THE GLASS IN THE HAND (the lead's ruling B706 (3)): where the pose he was in is a sip between
 * its `grab` and its `back`, the sip's own steps home are drawn first (src/scenes/men/sip.ts, `wayHomeOf`: no
 * mix, the glass is in the hand and goes down as the clip takes it), and the going-over starts from the step
 * the glass stands at its place again. What cut it (his line, his next action) begins on its own tick: its
 * sound and his face are on time, his body joins it that many steps in.
 *
 * A SIP CUT BY HIS REST (B1027 (4), B1134 (3)): the sip's own steps are drawn all the way to rest, from any
 * step of it (`homeOf`). An action that begins while he is still on that way goes over from where he is, after
 * the glass stands where one is in his hand.
 */
export const drawnAt = (book: Book, s0: Readonly<ManState>, tick: number, k: number, names: ReadonlySet<string>): Drawn => {
  const s = seenBy(book, s0, k);
  return goingOver(book, s, k, names).at(startOf(s), 0, tick, s.actionUntil);
};

/**
 * The clip's own steps a sip is drawn on after `start` cut it at `step`. His rest (a line of his own cut the
 * sip): all the way to rest, `wayToRestOf`, so the hand goes home where a whole sip takes it and not straight
 * through what stands between (B1027 (4), B1134 (3)). Any other action: to the glass's place only, `wayHomeOf`,
 * so the game's order waits for the glass and no longer (B706 (3)).
 */
const homeOf = (row: Readonly<SipRow>, step: number, start: Readonly<StartOf>): number[] | null =>
  start.action === "idle" ? wayToRestOf(row, step) : wayHomeOf(row, step);

/**
 * `beforesLong`, where `befores` is its head, as the puppet writes the two on every start (tests/men.pacebefore:
 * not its head on 0 starts of three nights). Null where it is not, or where either is empty: a slice written by
 * hand over a walked night's state carries that night's `beforesLong` beside its own `befores`, and is read by
 * `befores` alone, as it was before the list was kept (the row: tests/men.pacebefore, "a long list that befores
 * is not the head of is not read").
 */
const longOf = (s: Readonly<ManState>): readonly Readonly<StartOf>[] | null => {
  const long = s.beforesLong, short = s.befores;
  if (!long || !short || short.length === 0 || long.length < short.length) return null;
  for (let i = 0; i < short.length; i++) {
    const a = long[i]!, b = short[i]!;
    if (a.since !== b.since || a.action !== b.action || a.variant !== b.variant) return null;
  }
  return long;
};

/** His starts before this one, and what is drawn of one of them (`i`: how many starts back) on a tick. */
/**
 * How many times a start has been walked (`at` below, once for each start it is asked of) since a reader last set
 * it to 0. Read by tests/men.walk, which holds what a draw costs by the length of his list of starts (the lead's
 * B3686, Dec 8, 2026). Nothing of the game reads it.
 */
export const WALKED = { starts: 0 };

const goingOver = (book: Book, s0: Readonly<ManState>, k: number, names: ReadonlySet<string>, long = false) => {
  const s = seenBy(book, s0, k);
  // (`long`: the list kept as long as the shoulders' pace lasts, `beforesLong`, where the slice holds it.)
  const list = (long ? longOf(s) : null) ?? s.befores;
  const history: readonly Readonly<StartOf>[] = list && list.length > 0 ? list : s.before ? [s.before] : [];
  /** TRIAL 3: how many ticks late the clip of `prev` (history[j - 1]) is drawn, where a start on tick `since` falls on its clock's end; 0 where it is not late or `since` cut it. */
  const lateAtEnd = (prev: Readonly<StartOf>, j: number, since: number): number => {
    if (prev.action === "idle") return 0;
    const name = book.nameOf(prev, k, names);
    const steps = name === null ? null : book.stepsOf(name);
    if (steps === null || since - prev.since !== steps * k) return 0;
    return lateOf(prev, j);
  };
  /**
   * HIS SWAP AFTER HIS ASK (`Book.thenOf`; the register's rows vince.action.swap-cards and donnie.action.swap-cards,
   * the lead's B8028, Dec 15, 2026): the start `walk` makes for the performance drawn after `prev`'s, where his rest
   * began on tick `since`, the end of `prev`'s clock; `late`: the ticks `prev`'s clip is drawn late. Null where
   * there is none, or `since` cut it.
   */
  const thenAtEnd = (prev: Readonly<StartOf>, since: number, late: number): { start: StartOf; end: number } | null => {
    if (prev.action === "idle" || prev.plays !== undefined || !book.thenOf) return null;
    const name = book.nameOf(prev, k, names);
    const steps = name === null ? null : book.stepsOf(name);
    if (name === null || steps === null || since - prev.since !== steps * k) return null;
    const plays = book.thenOf(name);
    const more = plays === null ? null : drawnStepsOf(book, plays);
    return plays === null || more === null || more < 1 ? null : { start: { ...prev, since: since + late, plays }, end: since + late + more * k };
  };
  /**
   * HIS TELL IN HIS REST (`Book.tell`): the ticks his tell is drawn on in his rest that the puppet began on `began`
   * and that is drawn from `since` (later, after a late clip or his swap); null where none is.
   */
  const tellIn = (began: number, since: number): { since: number; end: number; plays: string; steps: number } | null => {
    const tell = book.tell;
    const steps = tell ? book.stepsOf(tell.plays) : null;
    if (!tell || steps === null || steps < 1) return null;
    const on = s.tellSince?.[tell.word], off = s.tellUntil?.[tell.word];
    const shown = on ?? off?.since;
    if (shown === undefined) return null;
    const settled = since + TELL_SETTLE_STEPS * k;
    let at: number;
    if (began <= shown) at = Math.max(settled, since + Math.ceil((shown - since) / k) * k);
    else if (began - shown <= TELL_WITHIN_STEPS * k) at = settled;
    else return null;
    // (taken off before he came to it: none)
    if (on === undefined && off && off.until <= at) return null;
    return { since: at, end: at + steps * k, plays: tell.plays, steps };
  };
  // WALKED ONCE A GOING-OVER (the lead's B3686, Dec 8, 2026: "can the list be walked once a draw"). What is drawn of
  // a start of the list on a tick is a function of that start, the starts before it and the tick, and `at` asks it
  // of the start before ahead of every early return; `lateOf` asks it again where a start began on the clock's end
  // of the clip before it, so each such start in the list doubled the walks. MEASURED on b17daecd, rough, night.first
  // seed 3, every 4th tick: Donnie, the walks of a start a draw 3.8 with 1 start in the list, 118 with 8, 1,339 with
  // 16 (the most 4,017, tick 52296); 0.438 ms a draw with 1 start, 1.829 with 16. What a start of the list drew on a
  // tick, and how late its clip is, are now kept for this one going-over (nothing is kept from one call to the
  // next, so a slice made by hand is read as it stands): tests/men.walk holds the count.
  const drew: Map<number, Drawn>[] = [];
  const lateWas: (number | undefined)[] = [];
  const at = (start: Readonly<StartOf>, i: number, t: number, until?: number): Drawn => {
    if (i === 0 || until !== undefined || start !== history[i - 1]) return walk(start, i, t, until);
    const kept = (drew[i] ??= new Map());
    let d = kept.get(t);
    if (!d) kept.set(t, (d = walk(start, i, t, until)));
    return d;
  };
  // What a start `walk` made drew on the step before the start made after it began: kept for this one going-over, as `drew` is.
  const viaDrew = new Map<string, Drawn>();
  const viaAt = (via: Link, i: number, t: number): Drawn => {
    const key = `${i}:${via.since}:${via.plays ?? via.action}:${t}`;
    let d = viaDrew.get(key);
    if (!d) viaDrew.set(key, (d = walk(via, i, t, undefined, via.via)));
    return d;
  };
  // (`via`: the start made for the performance drawn between the start before and this one, `thenAtEnd` and `tellIn`; this one is drawn from its last step.)
  // (`given`: what the start before drew on the step before this one began, where the caller holds it.)
  const walk = (start: Readonly<StartOf>, i: number, t: number, until?: number, via?: Link, given?: Drawn): Drawn => {
    WALKED.starts++;
    const elapsed = Math.floor((t - start.since) / k);
    const prev = via ?? history[i];
    // TRIAL 3: on a tick before this start began (asked for where the start before it ran under one drawn step,
    // a rest of no length between an action's end and the next start), what was drawn is the start before's.
    if (prev && Number.isFinite(elapsed) && elapsed < 0) return at(prev, i + 1, t);
    if (!prev || !Number.isFinite(elapsed) || elapsed < 0) return plainAt(book, start, t, k, names, until);
    // TRIAL 3 (the holds' builder's road (iii), the lead's B2756 (A), Dec 7, 2026; /tmp only): his rest begun at
    // the end of the clock of an action whose clip was joined late (after a sip's steps home) finds the clip short
    // of its end, or not begun. What was being drawn goes on as it was, to the clip's last step, and the rest
    // begins there: its going-over home starts from the clip's last step. No tick of the night moves.
    // ANY START on the clock's end of an action whose clip is drawn late, not his rest alone (the lead's B2906 and
    // B2920 (2), Dec 7, 2026; tests/men.moneyhand): the puppet's next business begins on that same tick as his
    // rest does, and cut the late clip steps into it: a push's clip before its touch, so its stack left with no
    // hand at it (MEASURED: Vince, seed 1987, "raise" since 35,168 joined 22 steps late, "lean back" on 35,280 at
    // the clip's step 5, the stack away 18 ticks, 477.9 mm from his hand), and where the hand was at the money the
    // reach was dropped in one step (his right wrist 93.0 mm, Donnie's 214.3 mm). The clip goes on to its last
    // step and the start's own clip is joined there at its first step, as late as the clip before it was; a start
    // on ITS clock's end is as late again (`lateOf`), until his rest takes the lateness up or a start cuts in.
    if (!via) {
      const left = lateAtEnd(prev, i + 1, start.since);
      // HIS SWAP AFTER HIS ASK (`thenAtEnd`): drawn from the ask's last step as a start of its own, and his rest begins on its last step.
      const then = start.action === "idle" ? thenAtEnd(prev, start.since, left) : null;
      if (then) return t < then.start.since ? at(prev, i + 1, t) : t < then.end ? walk(then.start, i, t) : walk({ ...start, since: then.end, began: start.since }, i, t, undefined, then.start);
      if (left > 0) return t < start.since + left ? at(prev, i + 1, t) : at({ ...start, since: start.since + left, began: start.since }, i, t, start.action === "idle" ? undefined : until);
    }
    let from = given;
    // HIS TELL IN HIS REST (`tellIn`): drawn from his rest as a start of its own, and his rest goes on from its last step.
    // Not in a rest that began on a sip's step (the sip's own steps home are drawn under it, the glass in his hand).
    if (book.tell && start.action === "idle" && !start.told) {
      const tell = tellIn(start.began ?? start.since, start.since);
      if (tell && t >= tell.since) {
        const over = book.armsOf && book.arms ? OVER_MOST_STEPS : BLEND_STEPS;
        const before = via ? null : (from ??= at(prev, i + 1, start.since - k));
        if (!(before && before.as === "PLAYS" && book.sipOf?.(before.name))) {
          // (the going-over from its last step is over: he is at rest, and nothing more is walked for it)
          if (t >= tell.end + over * k) return plainAt(book, start, t, k, names);
          const rest: Link = via ? { ...start, via } : start;
          const told: Link = { ...start, action: TELL_START, since: tell.since, plays: tell.plays, via: rest };
          if (t < tell.end) return walk(told, i, t, undefined, rest);
          // (its last step is drawn plain where the going-over into it is over by then: not walked again)
          return walk({ ...start, since: tell.end, told: true }, i, t, undefined, told, tell.steps - 1 >= over ? plainAt(book, told, tell.end - k, k, names) : undefined);
        }
      }
    }
    from ??= via ? viaAt(via, i, start.since - k) : at(prev, i + 1, start.since - k);
    let mixed = elapsed;
    // A sip, whole or still going over itself (B1487 (3): a sip cut on its first steps went straight to rest,
    // through what stands between; it goes by the clip's own steps as a later cut does, and what was left of
    // its own gap is carried as it stood).
    const row = from.as === "PLAYS" ? (book.sipOf?.(from.name) ?? null) : null;
    const home = row ? homeOf(row, from.step, start) : null;
    // THE CUTTER JOINED AT ITS OWN FIRST STEP (the lead's B2620 (1), laid by his B2679 (2) and B2708, Dec 7,
    // 2026; written by the holds' builder, laid on this file by the men's builder): a performance that cut a
    // sip is joined at its own first step when the sip's steps home are drawn, not at the step its clock has
    // run to: every step of it is drawn `late` drawn steps after its tick, to its end.
    const late = home ? home.length * k : 0;
    const till = until === undefined ? undefined : until - late;
    const plain = plainAt(book, start, t - late, k, names, till);
    if (elapsed >= (book.armsOf && book.arms ? OVER_MOST_STEPS : BLEND_STEPS) + MOST_HOME(book, names)) return plain;
    let side: "L" | "R" | undefined;
    let lag = 0;
    if (home && home.length > 0) {
      const way = homeward(book, from, home, (e) => (e === elapsed ? plain : plainAt(book, start, t - late - (elapsed - e) * k, k, names, till)));
      if (elapsed < home.length) return way.at(elapsed);
      from = way.at(home.length - 1);
      side = way.side;
      lag = way.lag;
      mixed = elapsed - home.length;
    }
    if (mixed >= (book.armsOf && book.arms ? OVER_MOST_STEPS : BLEND_STEPS)) return plain;
    // The same pose on both sides (home to home, or a performance begun again on the step it stood on): nothing to mix.
    if (!from.from && from.name === plain.name && from.step === plain.step) return plain;
    // The performance's step `c` drawn steps after the going-over began.
    // (`lag`: the arm that left the sip at the cut stands that many of the performance's steps behind; the going-over begins there.)
    const plainOf = (c: number): Plain => (c - lag === mixed ? plain : plainAt(book, start, t - late - (mixed - (c - lag)) * k, k, names, till));
    const first = plainOf(0);
    const lay = pacedLay(book, from, first, plainOf, side, lag);
    if (lay.direct && mixed >= lay.mix.length) return plain;
    const mix = lay.mix[mixed]!;
    const now = plainOf(lay.clip[mixed]!);
    if (mix >= 1) return now;
    const gap = lay.direct ? {} : { over: { name: first.name, step: first.step, as: first.as } };
    return { ...now, from, mix, ...gap, ...(lay.ahead ? { ahead: lay.ahead } : {}) };
  };
  /**
   * How many ticks late the clip of a start is drawn (`i`: how many starts back, as `at`): the cut sip's own steps
   * home that are drawn before it, 0 where none are. The same count `at` joins the clip by.
   */
  const lateOf = (start: Readonly<StartOf>, i: number): number => {
    if (i === 0 || start !== history[i - 1]) return lateWalked(start, i);
    return (lateWas[i] ??= lateWalked(start, i));
  };
  const lateWalked = (start: Readonly<StartOf>, i: number): number => {
    const prev = history[i];
    if (!prev) return 0;
    // begun on the clock's end of a clip drawn late: as late as that clip
    const left = lateAtEnd(prev, i + 1, start.since);
    if (left > 0) return left;
    if (start.action === "idle") return 0;
    const from = at(prev, i + 1, start.since - k);
    const row = from.as === "PLAYS" ? (book.sipOf?.(from.name) ?? null) : null;
    const home = row ? homeOf(row, from.step, start) : null;
    return home ? home.length * k : 0;
  };
  return { history, at, lateOf };
};

/**
 * A sip's own steps home under the performance that cut it (`home`: the sip's steps, one a drawn step; `clipAt`:
 * the new performance's step on each of them and after). What was left of the sip's own gap, and an arm that
 * had left it, are carried as they stood. `side`: the arm that is the new performance's from the cut.
 */
const homeward = (book: Book, from: Readonly<Drawn>, home: readonly number[], clipAt: (e: number) => Plain): { at: (e: number) => Drawn; side?: "L" | "R"; lag: number } => {
  // On a direct approach keep the share, still mixing with each moving pose
  // rather than adding the cut step's gap on the way back.
  const over = from.over ?? (from.from?.name === DONNIE_SWAP ? undefined : { name: from.name, step: from.step, as: from.as });
  const carried = {
    ...(from.from && from.mix !== undefined && from.mix < 1 ? { from: from.from, mix: from.mix, over, ...(from.ahead ? { ahead: from.ahead } : {}) } : {}),
    ...(from.arm ? { arm: from.arm } : {}),
  };
  const plainHome = (e: number): Drawn => ({ name: from.name, step: home[e]!, as: "PLAYS", ...carried });
  const withArm = (lag: number) => (e: number): Drawn => {
    const p = clipAt(Math.max(0, e - lag));
    return { ...plainHome(e), arm: { side: FREE_ARM, name: p.name, step: p.step } };
  };
  const lag = from.arm ? -1 : aheadFromCut(book, from, home.length, plainHome, withArm, clipAt);
  return lag < 0 ? { at: plainHome, lag: 0 } : { at: withArm(lag), side: FREE_ARM, lag };
};

/**
 * Whether the arm that holds no glass leaves a sip's steps home at the cut (the mix by bone, B1472 (3)), and
 * how many of the new performance's steps behind it goes (0 first, to HELD_MOST_STEPS); -1: it does not. Only
 * where the going-over after the steps home has no lay-out that keeps the wrists' pace, and with that arm the
 * new performance's from the cut it has: its wrist no further than the aim on any of the steps home (or no
 * further than the clip's own step there, where that is over the aim), and the lay-out after them kept.
 */
const aheadFromCut = (book: Book, from: Readonly<Drawn>, H: number, plainHome: (e: number) => Drawn, withArm: (lag: number) => (e: number) => Drawn, clipAt: (e: number) => Plain): number => {
  const arms = book.arms;
  if (!arms || !book.armsOf) return -1;
  const first = clipAt(H);
  if (first.as !== "PLAYS") return -1;
  const steps: string[] = [];
  for (let e = 0; e <= H + OVER_MOST_STEPS; e++) {
    const p = clipAt(e);
    steps.push(`${p.as}${p.name}:${p.step}`);
  }
  const key = "cut|" + keyOf(plainHome(H - 1)) + "<" + keyOf(from) + ">|" + steps.join(",");
  let cuts = CUTS.get(arms);
  const known = cuts?.get(key);
  if (known !== undefined) return known;
  const made = ((): number => {
    if (pacedLay(book, plainHome(H - 1), first, (c) => clipAt(H + c)).kept) return -1;
    const was = armsOfDrawn(book, from);
    if (!was) return -1;
    const o = FREE_ARM === "L" ? 0 : 3;
    for (let lag = 0; lag <= Math.min(HELD_MOST_STEPS, H - 1); lag++) {
      const homeAt = withArm(lag);
      let w0 = wristsOf(arms, was), c0: number[] | null = null, p0: Plain | null = null, ok = true;
      for (let e = 0; e < H && ok; e++) {
        const p = clipAt(Math.max(0, e - lag));
        const own = p.as === "PLAYS" ? book.armsOf(p.name, p.step) : null;
        const now = own ? armsOfDrawn(book, homeAt(e)) : null;
        if (!own || !now) return -1;
        const w = wristsOf(arms, now), c = wristsOf(arms, own);
        const far = Math.hypot(w[o]! - w0[o]!, w[o + 1]! - w0[o + 1]!, w[o + 2]! - w0[o + 2]!);
        const clips = c0 && p0 && p0.name === p.name ? Math.hypot(c[o]! - c0[o]!, c[o + 1]! - c0[o + 1]!, c[o + 2]! - c0[o + 2]!) : 0;
        if (far > WRIST_AIM_M && !(clips > WRIST_AIM_M && far <= clips)) ok = false;
        w0 = w;
        c0 = c;
        p0 = p;
      }
      if (ok && pacedLay(book, homeAt(H - 1), clipAt(H - lag), (c) => clipAt(H - lag + c), FREE_ARM, lag).kept) return lag;
    }
    return -1;
  })();
  if (!cuts || cuts.size >= LAID_MOST) CUTS.set(arms, (cuts = new Map()));
  cuts.set(key, made);
  return made;
};
const CUTS = new WeakMap<object, Map<string, number>>();


// Turns as four numbers [x, y, z, w]; the going-over's own sums, as src/scenes/men/mix.ts lays them on the bones.
const turnTimes = (a: readonly number[], ai: number, b: readonly number[], bi: number, out: number[], oi: number): void => {
  const ax = a[ai]!, ay = a[ai + 1]!, az = a[ai + 2]!, aw = a[ai + 3]!, bx = b[bi]!, by = b[bi + 1]!, bz = b[bi + 2]!, bw = b[bi + 3]!;
  out[oi] = ax * bw + aw * bx + ay * bz - az * by;
  out[oi + 1] = ay * bw + aw * by + az * bx - ax * bz;
  out[oi + 2] = az * bw + aw * bz + ax * by - ay * bx;
  out[oi + 3] = aw * bw - ax * bx - ay * by - az * bz;
};
/** The short way from turn a to turn b by t. */
const turnBetween = (a: readonly number[], ai: number, b: readonly number[], bi: number, t: number, out: number[], oi: number): void => {
  let bx = b[bi]!, by = b[bi + 1]!, bz = b[bi + 2]!, bw = b[bi + 3]!;
  const ax = a[ai]!, ay = a[ai + 1]!, az = a[ai + 2]!, aw = a[ai + 3]!;
  let cos = ax * bx + ay * by + az * bz + aw * bw;
  if (cos < 0) { cos = -cos; bx = -bx; by = -by; bz = -bz; bw = -bw; }
  let ka = 1 - t, kb = t;
  if (cos < 0.999999) {
    const half = Math.acos(cos), sin = Math.sin(half);
    ka = Math.sin((1 - t) * half) / sin;
    kb = Math.sin(t * half) / sin;
  }
  const x = ax * ka + bx * kb, y = ay * ka + by * kb, z = az * ka + bz * kb, w = aw * ka + bw * kb;
  const n = Math.hypot(x, y, z, w) || 1;
  out[oi] = x / n; out[oi + 1] = y / n; out[oi + 2] = z / n; out[oi + 3] = w / n;
};
const NO_TURN: readonly number[] = [0, 0, 0, 1];

/** The arms' own turns of a going-over's step: the new step's (`now`), with `left` of the gap from `over` to `from` laid on (mix.ts's rule; `over` null on the step the going-over begins: the new pose over the old by what is left). `skip`: the bones no gap is laid on (an arm ahead). */
const armsMixed = (now: readonly number[], from: readonly number[], over: readonly number[] | null, left: number, skip: readonly boolean[] | null = null): number[] => {
  const out = new Array<number>(now.length);
  const gap = [0, 0, 0, 1], part = [0, 0, 0, 1], back = [0, 0, 0, 1];
  for (let i = 0; i < now.length; i += 4) {
    if (skip?.[i >> 2]) { out[i] = now[i]!; out[i + 1] = now[i + 1]!; out[i + 2] = now[i + 2]!; out[i + 3] = now[i + 3]!; continue; }
    if (!over) { turnBetween(now, i, from, i, left, out, i); continue; }
    back[0] = -over[i]!; back[1] = -over[i + 1]!; back[2] = -over[i + 2]!; back[3] = over[i + 3]!;
    turnTimes(from, i, back, 0, gap, 0);
    turnBetween(NO_TURN, 0, gap, 0, left, part, 0);
    turnTimes(part, 0, now, i, out, i);
  }
  return out;
};

/** Of the arms' bones the ones of one arm alone: over that wrist and over no other (AHEAD_BONES, by the chain's own shape). */
const aheadOf = (arms: Readonly<Arms>, side: "L" | "R"): readonly boolean[] => {
  let both = AHEAD.get(arms);
  if (!both) {
    const over = arms.hands.map((h) => {
      const on = arms.parent.map(() => false);
      for (let b = h.parent; b >= 0; b = arms.parent[b]!) on[b] = true;
      return on;
    });
    both = { L: arms.parent.map((_, b) => !!over[0]?.[b] && !over[1]?.[b]), R: arms.parent.map((_, b) => !!over[1]?.[b] && !over[0]?.[b]) };
    AHEAD.set(arms, both);
  }
  return both[side];
};
const AHEAD = new WeakMap<object, Record<"L" | "R", readonly boolean[]>>();

/** The arms' own turns of what is drawn; null where the table does not hold a pose of it. */
const armsOfDrawn = (book: Book, d: Readonly<Drawn>): readonly number[] | null => {
  const rest = armsUnder(book, d);
  if (!rest || !d.arm) return rest;
  const its = book.arms ? book.armsOf?.(d.arm.name, d.arm.step) : null;
  if (!its) return null;
  const on = aheadOf(book.arms!, d.arm.side);
  const out = rest.slice();
  for (let b = 0; b < on.length; b++) if (on[b]) for (let c = 0; c < 4; c++) out[b * 4 + c] = its[b * 4 + c]!;
  return out;
};
const armsUnder = (book: Book, d: Readonly<Drawn>): readonly number[] | null => {
  const own = book.armsOf?.(d.name, d.step);
  if (!own) return null;
  if (!d.from || d.mix === undefined || d.mix >= 1) return own;
  const o = d.over ?? d;
  const from = armsOfDrawn(book, d.from);
  const same = o.name === d.name && o.step === d.step;
  const over = same ? null : book.armsOf?.(o.name, o.step);
  if (!from || over === undefined) return null;
  return armsMixed(own, from, over, 1 - Math.max(0, d.mix), d.ahead && book.arms ? aheadOf(book.arms, d.ahead) : null);
};

/** Where the two wrists stand under those turns, metres, in the frame of the arms' first bone's parent: [left x, y, z, right x, y, z]. */
const wristsOf = (arms: Readonly<Arms>, turns: readonly number[]): number[] => {
  const n = arms.parent.length;
  const world = new Array<number>(n * 4), place = new Array<number>(n * 3);
  const turn = (q: readonly number[], qi: number, v: readonly number[]): [number, number, number] => {
    const x = q[qi]!, y = q[qi + 1]!, z = q[qi + 2]!, w = q[qi + 3]!, vx = v[0]!, vy = v[1]!, vz = v[2]!;
    const tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx);
    return [vx + w * tx + (y * tz - z * ty), vy + w * ty + (z * tx - x * tz), vz + w * tz + (x * ty - y * tx)];
  };
  for (let i = 0; i < n; i++) {
    const p = arms.parent[i]!;
    if (p < 0) {
      for (let c = 0; c < 4; c++) world[i * 4 + c] = turns[i * 4 + c]!;
      for (let c = 0; c < 3; c++) place[i * 3 + c] = arms.at[i]![c]!;
    } else {
      turnTimes(world, p * 4, turns, i * 4, world, i * 4);
      const at = turn(world, p * 4, arms.at[i]!);
      for (let c = 0; c < 3; c++) place[i * 3 + c] = place[p * 3 + c]! + at[c]!;
    }
  }
  const out: number[] = [];
  for (const h of arms.hands) {
    const at = turn(world, h.parent * 4, h.at);
    out.push(place[h.parent * 3]! + at[0], place[h.parent * 3 + 1]! + at[1], place[h.parent * 3 + 2]! + at[2]);
  }
  return out;
};

/** A going-over laid out: on each of its drawn steps the share of the new performance (1: it alone) and the step of it drawn, counted from the one the going-over began on. */
interface Lay {
  mix: readonly number[];
  clip: readonly number[];
  /** Mix from the old pose to each current step, not over the clip's first step. */
  direct?: boolean;
  ahead?: "L" | "R";
  /** Both wrists keep the aim on every step of it. */
  kept: boolean;
}
const DONNIE_SWAP = "donnie.action.swap-cards.1";
/** The fifths of B843 (2), the clip on its own step: what a book that does not know the arms draws. */
const FIFTHS: Lay = (() => {
  const mix: number[] = [], clip: number[] = [];
  for (let e = 0; e <= Math.max(BLEND_STEPS, OVER_MOST_STEPS); e++) { mix.push(e >= BLEND_STEPS ? 1 : (e + 1) / (BLEND_STEPS + 1)); clip.push(e); }
  return { mix, clip, kept: false };
})();

/**
 * How a going-over is laid out (`Lay`). A book that does not know the arms: the fifths. One that does: the
 * whole going-over is laid out once (`layOf`), the same on each of its steps, from the pose he comes from and
 * the performance's steps it goes over to. The clip's step is held only for a performance that is no sip and
 * no rest.
 */
const pacedLay = (book: Book, from: Readonly<Drawn>, first: Readonly<Plain>, plainOf: (c: number) => Plain, side?: "L" | "R", lag = 0): Lay => {
  const arms = book.arms;
  const was = arms ? armsOfDrawn(book, from) : null;
  if (!arms || !was) return FIFTHS;
  const nows: (readonly number[])[] = [];
  const steps: string[] = [];
  // One step more than the going-over's most: the step after it, the clip's alone, that the last mixed step must reach.
  for (let c = 0; c <= OVER_MOST_STEPS + lag; c++) {
    const p = plainOf(c);
    const now = book.armsOf!(p.name, p.step);
    if (!now) return FIFTHS;
    nows.push(now);
    steps.push(`${p.name}:${p.step}`);
  }
  // Laid out once for each going-over: what it comes from and the steps it goes over to say all of it.
  const key = (side ?? "") + lag + "|" + keyOf(from) + "|" + steps.join(",");
  let laid = LAID.get(arms)?.get(key);
  if (!laid) {
    // A clip whose hand the reach takes to his money is never held: its touch is keyed to the clip's own step (`Book.ownStepOf`).
    const begun = plainOf(lag);
    const own = begun.as === "PLAYS" ? (book.ownStepOf?.(begun.name, begun.step) ?? null) : null;
    // B9253. A first feasible gap after the swap leaves too little room for the
    // live shoulder turn (seed 3, 94388: 62.94 mm L). Minimize the longest
    // step instead, still blending the original gap, with no clip step held.
    const lean = !side && !lag && from.name === DONNIE_SWAP && first.name.startsWith("donnie.action.lean-back.");
    const mayHold = !lean && first.as === "PLAYS" && !book.sipOf?.(first.name) && own === null;
    laid = layOf(arms, was, nows, 1 / (BLEND_STEPS + 1), mayHold, side, lag, lean ? "leastGap" : "gap");
    // B8963. Out of Donnie's swap the gap to the first sip pose can add to the
    // glass arm's own swing on every available path. Only if that search failed,
    // try the same ladder straight to each moving pose. No step may be held,
    // and the glass must be met in the unmixed grab pose on its own step.
    if (!laid.kept && !side && !lag && from.name === DONNIE_SWAP && first.as === "PLAYS") {
      const sip = book.sipOf?.(first.name);
      if (sip && first.step === 0) {
        const direct = layOf(arms, was, nows.slice(0, sip.grab + 1), 1 / (BLEND_STEPS + 1), false, undefined, 0, "direct");
        if (direct.kept && direct.mix[sip.grab] === 1) laid = { ...direct, direct: true };
      }
    }
    let held = LAID.get(arms);
    if (!held || held.size >= LAID_MOST) LAID.set(arms, (held = new Map()));
    held.set(key, laid);
  }
  return laid;
};
/** The layouts already made, by the arms they were made for (a book's own): the same going-over is asked for on every tick it lasts. */
const LAID = new WeakMap<object, Map<string, Lay>>();
const LAID_MOST = 4000;
const keyOf = (d: Readonly<Drawn>): string =>
  `${d.name}:${d.step}` + (d.arm ? `+${d.arm.side}${d.arm.name}:${d.arm.step}` : "") + (d.from && d.mix !== undefined && d.mix < 1 ? `~${d.mix}${d.ahead ?? ""}~${d.over ? d.over.name + ":" + d.over.step : ""}<${keyOf(d.from)}>` : "");

/**
 * A going-over's steps, 0 to OVER_MOST_STEPS - 1: the mix of each on a ladder of MIX_RUNGS rungs from 0 to 1
 * (never down), and the clip's step drawn on each (never back, never ahead of its own). The first drawn step
 * takes a fifth of the gap at the most (B843 (2), B520 (2): a change is gone over, never cut: tests/men.clips.test.ts);
 * only where 1 to 3 give no way under that, the three again with any share on the first step. In this order:
 *  1. the clip on its own step throughout, no more than 1, 2, 3, 4, 5 fifths of the gap a step: the first of
 *     those under which both wrists keep WRIST_AIM_M on every step; a fifth a step where that keeps it, as it
 *     always was;
 *  2. `held`: the clip's step may stand still on a drawn step and take up to CATCH_UP_MOST_STEPS of its steps
 *     in one later, any share of the gap a step, both wrists within the aim on every step;
 *  3. the mix by bone (`only`: this alone, with that arm): one arm ahead (`Drawn.ahead`: its bones in the new pose whole from the first step), the
 *     one whose wrist has the shorter way to go first, the rest of him laid out as in 1 and then, `held`, 2;
 *  4. no way keeps the aim: the way whose longest step is least, every bone on one share.
 * Of the ways that pass: the one that ends soonest (the top rung, the clip on its own step); of those the clip
 * nearest its own step on each drawn step in turn, then the largest mix. On the last step all that is left
 * goes. A drawn step that takes one step of the clip and is no longer than the clip's own step there is the
 * clip's (B1472 (3): "where a clip's own step is itself over 60 mm, the bar there is that clip's own step").
 */
const layOf = (arms: Readonly<Arms>, was: readonly number[], nows: readonly (readonly number[])[], fifth: number, held: boolean, only?: "L" | "R", lag = 0, path: "gap" | "leastGap" | "direct" = "gap"): Lay => {
  const direct = path === "direct";
  // E drawn steps; the clip's steps 0 to C - 1, the first `lag` of them behind its own on the first drawn step.
  const C = nows.length, E = C - lag, L = MIX_RUNGS, W = L + 1;
  const farL = (a: readonly number[], b2: readonly number[]): number => Math.hypot(a[0]! - b2[0]!, a[1]! - b2[1]!, a[2]! - b2[2]!);
  const farR = (a: readonly number[], b2: readonly number[]): number => Math.hypot(a[3]! - b2[3]!, a[4]! - b2[4]!, a[5]! - b2[5]!);
  const w0 = wristsOf(arms, was);
  let stood: (number[] | undefined)[] = new Array(C * W);
  let skip: readonly boolean[] | null = null;
  // The most rungs the first drawn step takes (B843 (2): a fifth of the gap on the step the new performance begins on).
  let first = L;
  // the wrists with the clip on its step c and the mix on rung j
  const at = (c: number, j: number): number[] => (stood[c * W + j] ??= wristsOf(arms, j >= L ? nows[c]! : armsMixed(nows[c]!, was, direct || c === 0 ? null : nows[0]!, 1 - j / L, skip)));
  // the clip's own step into its step c, each wrist's
  const ownL = nows.map((_, c) => (c === 0 ? 0 : farL(at(c, L), at(c - 1, L))));
  const ownR = nows.map((_, c) => (c === 0 ? 0 : farR(at(c, L), at(c - 1, L))));
  // The step into (clip step c, rung j) from (clip step c0, rung i); c0 < 0: from where he stood. The longer of
  // the two wrists'; a wrist that goes no further than the clip's own step takes it there counts as no step.
  const step = (c0: number, i: number, c: number, j: number): number => {
    const a = at(c, j), b2 = c0 < 0 ? w0 : at(c0, i);
    let l = farL(a, b2), r = farR(a, b2);
    if (c0 >= 0 && c === c0 + 1) {
      if (ownL[c]! > WRIST_AIM_M && l <= ownL[c]!) l = 0;
      if (ownR[c]! > WRIST_AIM_M && r <= ownR[c]!) r = 0;
    }
    return Math.max(l, r);
  };
  const at3 = (e: number, c: number, j: number): number => (e * C + c) * W + j;
  // The way under a bar `most` on every step, `cap` rungs a step at the most; null where there is none.
  const way = (most: number, cap: number, re: boolean): Lay | null => {
    const reach = new Uint8Array(E * C * W);
    let end = -1;
    for (let e = 0; e < E && end < 0; e++) {
      const last = e === E - 1;
      for (let c = re && !last ? Math.max(0, e + lag - HELD_MOST_STEPS) : e + lag; c <= e + lag; c++)
        for (let j = last ? L : 0; j <= L; j++) {
          let ok = false;
          if (e === 0) ok = (last || j <= Math.min(cap, first)) && step(-1, 0, c, j) <= most;
          else
            for (let c0 = re ? Math.max(0, c - CATCH_UP_MOST_STEPS) : c - 1; c0 <= Math.min(c, e - 1 + lag) && !ok; c0++)
              for (let i = last ? 0 : Math.max(0, j - cap); i <= j && !ok; i++) if (reach[at3(e - 1, c0, i)] && step(c0, i, c, j) <= most) ok = true;
          if (ok) reach[at3(e, c, j)] = 1;
        }
      if (reach[at3(e, e + lag, L)]) end = e;
    }
    if (end < 0) return null;
    // back: from this place the end is come to on step `end`
    const back = new Uint8Array(E * C * W);
    back[at3(end, end + lag, L)] = 1;
    for (let e = end - 1; e >= 0; e--)
      for (let c = re ? Math.max(0, e + lag - HELD_MOST_STEPS) : e + lag; c <= e + lag; c++)
        for (let i = 0; i <= L; i++) {
          if (!reach[at3(e, c, i)]) continue;
          const top = e + 1 === E - 1 ? L : Math.min(L, i + cap);
          let ok = false;
          for (let c1 = re ? c : c + 1; c1 <= Math.min(e + 1 + lag, re ? c + CATCH_UP_MOST_STEPS : c + 1) && !ok; c1++)
            for (let j = top; j >= i && !ok; j--) if (back[at3(e + 1, c1, j)] && step(c, i, c1, j) <= most) ok = true;
          if (ok) back[at3(e, c, i)] = 1;
        }
    const mix: number[] = [], clip: number[] = [];
    let pc = -1, pi = 0;
    for (let e = 0; e <= end; e++) {
      const top = e === E - 1 ? L : e === 0 ? Math.min(cap, first) : Math.min(L, pi + cap);
      let got = false;
      for (let c = e === 0 ? lag : Math.min(e + lag, re ? pc + CATCH_UP_MOST_STEPS : pc + 1); c >= (e === 0 ? (re ? Math.max(0, lag - HELD_MOST_STEPS) : lag) : re ? pc : pc + 1) && !got; c--)
        for (let j = top; j >= pi && !got; j--)
          if (back[at3(e, c, j)] && step(pc, pi, c, j) <= most) {
            mix.push(j / L);
            clip.push(c);
            pc = c;
            pi = j;
            got = true;
          }
      if (!got) return null;
    }
    for (let e = end + 1; e < E; e++) { mix.push(1); clip.push(e + lag); }
    return { mix, clip, kept: most <= WRIST_AIM_M };
  };
  const rungsAFifth = Math.round(fifth * L);
  const tried = (re: boolean): Lay | null => {
    if (re || lag > 0) return way(WRIST_AIM_M, L, true);
    for (let fifths = 1; fifths * rungsAFifth <= L; fifths++) {
      const w = way(WRIST_AIM_M, fifths * rungsAFifth, false);
      if (w) return w;
    }
    return null;
  };
  // The mix by bone: one arm ahead, the one whose wrist has the shorter way to go first.
  const gapL = farL(w0, at(0, L)), gapR = farR(w0, at(0, L));
  const all = stood;
  // First with a fifth of the gap on the first step, as a going-over always began; then with any share on it.
  // Reserve room for the shoulders on the direct sip and the lean after a swap.
  if (path === "leastGap") first = rungsAFifth;
  for (const rungs of path === "gap" ? [rungsAFifth, L] : []) {
    first = rungs;
    for (const re of only ? [] : held ? [false, true] : [false]) {
      const w = tried(re);
      if (w) return w;
    }
    for (const side of only ? [only] : gapL <= gapR ? (["L", "R"] as const) : (["R", "L"] as const)) {
      skip = aheadOf(arms, side);
      stood = new Array(E * W);
      for (const re of held ? [false, true] : [false]) {
        const w = tried(re);
        if (w) return { ...w, ahead: side };
      }
    }
    skip = null;
    stood = all;
  }
  if (lag > 0) return { mix: nows.slice(lag).map(() => 1), clip: nows.slice(lag).map((_, e) => e + lag), kept: false };
  // No way keeps the aim: the least longest step over every way (worst: the least of it on the way to each place).
  let worst = new Float64Array(E * W).fill(Infinity);
  for (let j = 0; j <= Math.min(L, first); j++) worst[j] = step(-1, 0, 0, j);
  for (let e = 1; e < E; e++) {
    const next = new Float64Array(E * W).fill(Infinity);
    const last = e === E - 1;
    for (let c = held && !last ? Math.max(0, e - HELD_MOST_STEPS) : e; c <= e; c++)
      for (let j = last ? L : 0; j <= L; j++) {
        let best = Infinity;
        for (let c0 = held ? Math.max(0, c - CATCH_UP_MOST_STEPS) : c - 1; c0 <= Math.min(c, e - 1); c0++)
          for (let i = 0; i <= j; i++) {
            const w = worst[c0 * W + i]!;
            if (w >= best) continue;
            const m = Math.max(w, step(c0, i, c, j));
            if (m < best) best = m;
          }
        next[c * W + j] = best;
      }
    worst = next;
  }
  return way(worst[(E - 1) * W + L]! + 1e-9, L, held) ?? FIFTHS;
};

/**
 * How he came into the performance of the action he is doing: the pose he was in on the puppet step before it
 * was first drawn, and `step`, the drawn step of the ACTION on which it was first drawn (0; later where a sip's
 * own steps home were drawn first, as `drawnAt` has it: there the performance is joined at its own first step,
 * so `step` is the length of that way and not a step of the performance). Null with no start before this one.
 * A function of his slice alone, the same on every tick of the action: what paces a hand's way in from where it
 * was reads it (src/scenes/men/reach.ts).
 *
 * `from` is the pose he was drawn in on the puppet step before the ACTION's first tick. It is `before` but where
 * a sip's own steps home stand between: there `before` is the last step of that way, some steps after the
 * action's first tick, and `from` is the step of the sip the cut found him on. What stood on the step before the
 * action (the look's turn of his shoulders, for its pace) is read on `from` (tests/men.sipcuthome: read on
 * `before`, the pace of his rest after a cut sip began at his rest's turn and not at the sip's, a turn of 4.8
 * degrees in one step and a wrist step of 64.8 mm, Vince).
 */
export const enteredAt = (book: Book, s0: Readonly<ManState>, k: number, names: ReadonlySet<string>): { step: number; before: Drawn; from: Drawn } | null => {
  const s = seenBy(book, s0, k);
  const { history, at, lateOf } = goingOver(book, s, k, names);
  const prev = history[0];
  if (!prev) return null;
  const from = at(prev, 1, s.actionSince - k);
  // An action begun on the clock's end of a clip drawn late (`at`: any start there, B2920 (2)): its own clip is
  // joined at its first step after that clip's last, `step` drawn steps on; `before` is that last step as drawn.
  // (His rest so begun is read as it was: from the step the clock's end found him on.)
  if (s.action !== "idle") {
    const left = lateOf(startOf(s), 0);
    const row0 = from.as === "PLAYS" ? (book.sipOf?.(from.name) ?? null) : null;
    if (left > 0 && !(row0 && homeOf(row0, from.step, startOf(s)))) return { step: left / k, before: at(prev, 1, s.actionSince + left - k), from };
  }
  const row = from.as === "PLAYS" ? (book.sipOf?.(from.name) ?? null) : null;
  const home = row ? homeOf(row, from.step, startOf(s)) : null;
  if (home && home.length > 0) {
    const start = startOf(s);
    // (B2620 (1), B2623 (2)(b), B2679 (2), B2708: the holds' builder's hunk, laid on this file by the men's builder.)
    // the way home as `at` draws it. The performance is joined at its own first step after the steps home, so
    // under them it is not yet begun (the same late clock as `at`'s): `before` is the pose drawn on the walk's
    // last step. `step` stays the step of the action's own clock on which the performance is first drawn (what
    // src/scenes/men/reach.ts compares with its `now.step`); the step of the performance drawn there is now its
    // first, not that one.
    const late = home.length * k;
    const way = homeward(book, from, home, (e) => plainAt(book, start, s.actionSince + e * k - late, k, names));
    return { step: home.length, before: way.at(home.length - 1), from };
  }
  return { step: 0, before: from, from };
};

/**
 * How he came into the action BEFORE the one he is doing, for the pace of the look's turn of his shoulders (the
 * lead's B2527 (2), Dec 7, 2026: "on a cut out of an action whose own pace was still on, before is read with that
 * action's pace laid on it (its own before on its own entered pose, its band at the step of the cut), one level
 * deep, the drawer keeping nothing"): that action's first tick, the band of its pace on its last drawn step
 * (`shouldersBandAt`), and the pose he was drawn in on the puppet step before its first tick, as `enteredAt`'s
 * `from` is for the action he is doing (a sip's step where that action cut a sip, not the end of its way home). Null with no start before this one, and where that action's pace was over
 * by the cut (from its step 34 nothing is paced and nothing of it is read). One level and no deeper: the pace the
 * action before that one may have had is not read.
 *
 * WHERE THE SLICE'S CHAIN ENDS (the lead's B2549 (3)): `befores` holds the starts under 9 puppet steps before the
 * action's and the one before those, and the pace lasts 34 steps, so on a cut at steps 9 to 33 of the action before
 * `befores` does not hold the start that action was entered from. MEASURED on three nights (tests/men.pacebefore's
 * head): that start was not his rest on 477 to 3,045 paced steps a night, so the pose is not taken as his home pose.
 * It is read from `beforesLong` (src/core/world.ts), the same list kept 34 and 9 steps back, which holds on every
 * cut out of a paced action every start `befores` held when that action began (34 alone held the start it was
 * entered from and not what he was still going over from on that step: MEASURED, Donnie, seed 1987, tick 40,228,
 * the one pose of 1,631 compared that differed). `known` is false only where the slice holds no start before that action (his
 * first of the night, or a slice made by hand with no `beforesLong`): there the pose is his home pose at rest.
 */
export const enteredBeforeAt = (book: Book, s0: Readonly<ManState>, k: number, names: ReadonlySet<string>): { since: number; band: number; before: Drawn; known: boolean } | null => {
  const s = seenBy(book, s0, k);
  const { history, at } = goingOver(book, s, k, names, true);
  const prev = history[0];
  if (!prev) return null;
  const band = shouldersBandAt(Math.floor((s.actionSince - 1 - prev.since) / k) + 1);
  if (!(band < SHOULDERS_BAND_MOST_RAD)) return null;
  const came = history[1];
  if (!came) return { since: prev.since, band, before: { name: book.home, step: 0, as: "HOLD" }, known: false };
  return { since: prev.since, band, before: at(came, 2, prev.since - k), known: true };
};

const mostHome = new WeakMap<Book, number>();
/** The most drawn steps any sip of the book takes home (0 for a book with no sips): how long after a start the pose before it can still be drawn. */
const MOST_HOME = (book: Book, names: ReadonlySet<string>): number => {
  let most = mostHome.get(book);
  if (most === undefined) {
    most = 0;
    if (book.sipOf) for (const name of names) { const row = book.sipOf(name); if (row) most = Math.max(most, longestWayToRest(row)); }
    mostHome.set(book, most);
  }
  return most;
};

/**
 * THE TICKS A START'S CLIP IS DRAWN LATE (the lead's B2813 (2) and B2820 (3), Dec 7, 2026: "the touch wins over the
 * drawn stack"): for his start that began on `since` (the one he is in, or one of `befores`), how many ticks after
 * its own tick each step of its clip is drawn, because the steps home of the sip it cut are drawn first; 0 where
 * it cut no sip. Null where the slice no longer holds that start. Read by the reach, which names the table the
 * tick his drawn hand is at a stack (src/scenes/men/reach.ts, `namer`).
 */
export const lateOfStartAt = (book: Book, s0: Readonly<ManState>, since: number, k: number, names: ReadonlySet<string>): number | null => {
  const s = seenBy(book, s0, k);
  const { history, lateOf } = goingOver(book, s, k, names);
  if (s.actionSince === since) return lateOf(startOf(s), 0);
  for (let j = 0; j < history.length; j++) if (history[j]!.since === since) return lateOf(history[j]!, j + 1);
  return null;
};

/**
 * THE TICK THE DRAWN CLIP OF A START IS CUT (the table's reader, `NamedTouch.cutAt`, src/scenes/table/handsteps.ts,
 * Dec 7, 2026): for his start that began on `since`, the tick of the first later start that takes what is drawn of
 * him away from its clip before the clip's last step is drawn; null where it is drawn to its end, or is the start
 * he is in. His rest begun on the tick the clip's clock ends does not cut a clip drawn late: the clip goes on to
 * its last step and the rest begins there (`lateAtEnd` above). A start that comes before that last step is drawn
 * does. Undefined where the slice no longer holds the start.
 */
export const drawnCutOfStartAt = (book: Book, s0: Readonly<ManState>, since: number, k: number, names: ReadonlySet<string>): number | null | undefined => {
  const s = seenBy(book, s0, k);
  if (s.actionSince === since) return null;
  const { history, lateOf } = goingOver(book, s, k, names);
  const j = history.findIndex((h) => h.since === since);
  if (j < 0) return undefined;
  const name = book.nameOf(history[j]!, k, names);
  const steps = name === null ? null : book.stepsOf(name);
  if (steps === null) return (history[j - 1] ?? startOf(s)).since;
  const clockEnd = since + steps * k;
  const drawnEnd = clockEnd + lateOf(history[j]!, j + 1);
  // (the starts after it, the oldest first)
  for (let i = j - 1; i >= -1; i--) {
    const next = i >= 0 ? history[i]! : startOf(s);
    if (next.since >= drawnEnd) return null;
    if (i === j - 1 && next.since === clockEnd) continue;
    return next.since;
  }
  return null;
};

/** The puppet steps of the performance drawn for the action that has just been written on his slice; null where none is drawn (the puppet's `clipSteps`). */
export const clipStepsOf = (book: Book, s0: Readonly<ManState>, k: number, names: ReadonlySet<string>): number | null => {
  const s = seenBy(book, s0, k);
  if (s.action === "idle") return null;
  const name = book.nameOf(startOf(s), k, names);
  return name === null ? null : book.stepsOf(name);
};
