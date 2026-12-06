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
 */
export interface Drawn extends Plain {
  from?: Drawn;
  mix?: number;
  over?: Plain;
}
/** One start of his, as the puppet writes it (`before`, `befores`, and the action he is doing). */
export interface StartOf {
  action: string;
  variant: number;
  since: number;
  line: string | null;
  lineSince: number;
}
/** What a man's scene knows of his file. */
export interface Book {
  /** The performance held at step 0 as his home pose. */
  home: string;
  /** The performance drawn for a start: the line's acting where the action began with its line, else the action's own; null where none is drawn. */
  nameOf(start: Readonly<StartOf>, k: number, names: ReadonlySet<string>): string | null;
  /** The puppet steps of a performance, from the file's table; null where the table does not hold it. */
  stepsOf(name: string): number | null;
  /** A sip's row (the step the hand is at the glass, the step the glass is back, the steps at the lips), from the file's table; null for a performance that is no sip. */
  sipOf?(name: string): SipRow | null;
}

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

/** The performance and step of one start on a tick, with no going-over: the home pose before it, after `until`, and past the performance's last step. */
export const plainAt = (book: Book, start: Readonly<StartOf>, tick: number, k: number, names: ReadonlySet<string>, until?: number): Plain => {
  const hold: Plain = { name: book.home, step: 0, as: "HOLD" };
  if (start.action === "idle" || tick < start.since || (until !== undefined && tick >= until)) return hold;
  const name = book.nameOf(start, k, names);
  if (name === null) return hold;
  const step = Math.floor((tick - start.since) / k);
  const steps = book.stepsOf(name);
  if (steps !== null && step >= steps) return hold;
  return { name, step, as: "PLAYS" };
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
export const drawnAt = (book: Book, s: Readonly<ManState>, tick: number, k: number, names: ReadonlySet<string>): Drawn =>
  goingOver(book, s, k, names).at(startOf(s), 0, tick, s.actionUntil);

/**
 * The clip's own steps a sip is drawn on after `start` cut it at `step`. His rest (a line of his own cut the
 * sip): all the way to rest, `wayToRestOf`, so the hand goes home where a whole sip takes it and not straight
 * through what stands between (B1027 (4), B1134 (3)). Any other action: to the glass's place only, `wayHomeOf`,
 * so the game's order waits for the glass and no longer (B706 (3)).
 */
const homeOf = (row: Readonly<SipRow>, step: number, start: Readonly<StartOf>): number[] | null =>
  start.action === "idle" ? wayToRestOf(row, step) : wayHomeOf(row, step);

/** His starts before this one, and what is drawn of one of them (`i`: how many starts back) on a tick. */
const goingOver = (book: Book, s: Readonly<ManState>, k: number, names: ReadonlySet<string>) => {
  const history: readonly Readonly<StartOf>[] = s.befores && s.befores.length > 0 ? s.befores : s.before ? [s.before] : [];
  const at = (start: Readonly<StartOf>, i: number, t: number, until?: number): Drawn => {
    const plain = plainAt(book, start, t, k, names, until);
    const elapsed = Math.floor((t - start.since) / k);
    const prev = history[i];
    if (!prev || !Number.isFinite(elapsed) || elapsed < 0 || elapsed >= BLEND_STEPS + MOST_HOME(book, names)) return plain;
    let from = at(prev, i + 1, start.since - k);
    let mixed = elapsed;
    const row = !from.from && from.as === "PLAYS" ? (book.sipOf?.(from.name) ?? null) : null;
    const home = row ? homeOf(row, from.step, start) : null;
    if (home && home.length > 0) {
      if (elapsed < home.length) return { name: from.name, step: home[elapsed]!, as: "PLAYS" };
      from = { name: from.name, step: home[home.length - 1]!, as: "PLAYS" };
      mixed = elapsed - home.length;
    }
    if (mixed >= BLEND_STEPS) return plain;
    // The same pose on both sides (home to home, or a performance begun again on the step it stood on): nothing to mix.
    if (!from.from && from.name === plain.name && from.step === plain.step) return plain;
    const over = mixed === 0 ? plain : plainAt(book, start, t - mixed * k, k, names, until);
    return { ...plain, from, mix: (mixed + 1) / (BLEND_STEPS + 1), over: { name: over.name, step: over.step, as: over.as } };
  };
  return { history, at };
};

/**
 * How he came into the performance of the action he is doing: the pose he was in on the puppet step before it
 * was first drawn, and the step of it that was drawn first (0; later where a sip's own steps home were drawn
 * first, as `drawnAt` has it). Null with no start before this one. A function of his slice alone, the same on
 * every tick of the action: what paces a hand's way in from where it was reads it (src/scenes/men/reach.ts).
 */
export const enteredAt = (book: Book, s: Readonly<ManState>, k: number, names: ReadonlySet<string>): { step: number; before: Drawn } | null => {
  const { history, at } = goingOver(book, s, k, names);
  const prev = history[0];
  if (!prev) return null;
  const from = at(prev, 1, s.actionSince - k);
  const row = !from.from && from.as === "PLAYS" ? (book.sipOf?.(from.name) ?? null) : null;
  const home = row ? homeOf(row, from.step, startOf(s)) : null;
  if (home && home.length > 0) return { step: home.length, before: { name: from.name, step: home[home.length - 1]!, as: "PLAYS" } };
  return { step: 0, before: from };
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

/** The puppet steps of the performance drawn for the action that has just been written on his slice; null where none is drawn (the puppet's `clipSteps`). */
export const clipStepsOf = (book: Book, s: Readonly<ManState>, k: number, names: ReadonlySet<string>): number | null => {
  if (s.action === "idle") return null;
  const name = book.nameOf(startOf(s), k, names);
  return name === null ? null : book.stepsOf(name);
};
