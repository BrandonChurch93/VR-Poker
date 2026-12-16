// WHICH PERFORMANCE OF VINCE'S BODY FILE PLAYS FOR WHAT THE PUPPET SAYS VINCE DOES.
// No three.js here so Node tools and tests can read it directly. Mirrors src/scenes/sal/built/played.ts.
import type { ManState } from "../../../core/world";
import { ACTIONS, LOOK_ACTIONS, LOOK_VARIANTS } from "../../sal/puppet/actions";
import { clipStepsOf, drawnAt, drawnCutOfStartAt, enteredAt, enteredBeforeAt, lateOfStartAt, type Book, type Drawn } from "../../men/drawn";
import { breathSliceOf, laughIsBreath } from "../../men/breathact";
import { laughOnBeats } from "../../men/laughs";
import { PUSH_STEPS } from "../../men/pushsteps";
import type { SipRow } from "../../men/sip";
import table from "./seconds.json";
import arms from "./arms.json";

/** The puppet's action -> the part id, matching src/scenes/vince/parts.ts (verified by tests/scene.vince.body.test.ts). */
export const PART_OF: Readonly<Record<string, string>> = {
  idle: "vince.action.idle-at-the-table",
  ante: "vince.action.push-a-bet",
  "push a bet": "vince.action.push-a-bet",
  "match the keys": "vince.action.push-a-bet",
  call: "vince.action.call",
  raise: "vince.action.raise",
  "top up": "vince.action.top-up-his-money",
  "look at his cards": "vince.action.look-at-his-cards",
  knock: "vince.action.check",
  fold: "vince.action.fold",
  "ask for cards": "vince.action.ask-for-cards",
  "show his cards": "vince.action.show-his-cards",
  "pull in the pot": "vince.action.pull-in-the-pot",
  laugh: "vince.action.laugh",
  "lean back": "vince.action.lean-back",
  sip: "vince.action.sip",
  "lean in": "vince.action.look-at-the-player",
  "puff his cigar": "vince.action.idle-at-the-table",
  "square the deck": "vince.action.idle-at-the-table",
  "shoot his cuffs": "vince.action.idle-at-the-table",
  "smooth his jacket": "vince.action.idle-at-the-table",
  "fix his hair": "vince.action.idle-at-the-table",
  "play with his chain": "vince.action.idle-at-the-table",
  "drum the rail": "vince.action.idle-at-the-table",
  "eat a peanut": "vince.action.idle-at-the-table",
};

/** Parts parts.ts flags beside an action's own, or for a look or a tell. */
export const SIDE_PARTS: Readonly<Record<string, string>> = {
  "vince.action.look-at-the-player": 'flagged by a look at the player (parts.ts, look) and by "lean in"',
  "vince.action.look-at-another-man": "flagged by a look at another man (parts.ts, look)",
  "vince.action.his-tell": "drawn inside his rest when his tell's word shows (BOOK.tell below); no puppet action is its own",
};

/** The line of his -> the puppet action that is its act (parts.ts, ACTS). */
export const ACT_OF_LINE: Readonly<Record<string, string>> = {
  "C6.21": "laugh",
  "E1.06": "nod",
};

/** His asks for cards and the swap that is drawn after one (`BOOK.thenOf`). */
const ASK = "vince.action.ask-for-cards.";
export const SWAP = "vince.action.swap-cards.1";
/**
 * His tell (kit/02-SUBJECT.md: "The toothpick stops moving when his hand is good"): the word the game puts on his
 * slice while it shows, and the file's one performance of it for his body (he settles, his right hand flat on the
 * felt and still). Drawn inside his rest (`BOOK.tell`).
 */
export const TELL_WORD = "vince_toothpick_stops";
export const TELL = "vince.action.his-tell.1";

/** Home pose: first step of his table idle performance. */
export const HOME_PERFORMANCE = "vince.action.idle-at-the-table.1";

export type PlayedKind = "PLAYS" | "NONE" | "UNKNOWN";
export interface Played {
  kind: PlayedKind;
  name: string | null;
  why: string;
}

/** How many performances "<part>.<n>" the file holds, by its list of names. */
export const countOf = (part: string, names: ReadonlySet<string>): number => {
  let n = 0;
  while (names.has(`${part}.${n + 1}`)) n += 1;
  return n;
};

/** Maps one puppet action and variant to a performance in Vince's body GLB. */
export const playedFor = (action: string, variant: number, names: ReadonlySet<string>): Played => {
  const part = PART_OF[action];
  if (!part) return { kind: "NONE", name: null, why: "parts.ts names no part for this action" };
  const inFile = countOf(part, names);
  if (inFile === 0) return { kind: "NONE", name: null, why: `the file holds no performance of ${part}` };
  const variants = ACTIONS[action]?.variants ?? 1;
  // The puppet's k of an action is drawn by the file's clip ((k - 1) mod n) + 1 (the lead's ruling B520, Dec 5,
  // 2026): where the puppet has more of an action than the file has clips the clips go round, and no action
  // of his that the file holds is left at the home pose.
  const number = (((variant % inFile) + inFile) % inFile) + 1;
  if (variants !== inFile) {
    if (variants === 1) {
      return {
        kind: "UNKNOWN",
        name: `${part}.1`,
        why:
          action === "idle"
            ? `the puppet has 1 of it, the file has ${inFile} of ${part}; step 0 of number 1 is held as the home pose`
            : `the puppet has 1 of it, the file has ${inFile} of ${part}; number 1 plays`,
      };
    }
    return {
      kind: "PLAYS",
      name: `${part}.${number}`,
      why: `the puppet has ${variants} of it, the file has ${inFile} of ${part}; the puppet's k plays ${part}.<((k - 1) mod ${inFile}) + 1>`,
    };
  }
  return {
    kind: "PLAYS",
    name: `${part}.${number}`,
    why: variants === 1 ? "one in the puppet, one in the file" : `variant v plays ${part}.<v + 1> (${variants} and ${inFile})`,
  };
};

/** The act's performance when this action began with the line whose act it is. */
export const actFor = (
  s: Readonly<Pick<ManState, "action" | "actionSince" | "lineId" | "lineSince" | "lastLineId">>,
  k: number,
  names: ReadonlySet<string>,
): string | null => {
  const line = s.lineId ?? s.lastLineId ?? null;
  if (line === null || ACT_OF_LINE[line] !== s.action) return null;
  const late = s.actionSince - s.lineSince;
  // A laugh led by the row's beats begins on the row's first beat, not with the line: it is the row's own all the same (B2298 (4)).
  const onBeats = s.action === "laugh" && laughOnBeats(line, s.lineSince, s.actionSince, k);
  if (!onBeats && (late < 0 || late >= 2 * k)) return null;
  const name = `vince.act.${line}.1`;
  return names.has(name) ? name : null;
};

/** The puppet steps of every performance of his body's file (seconds.json, made from the file by src/scenes/men/clipsteps.tool.ts). */
export const CLIP_STEPS: Readonly<Record<string, number>> = table.steps;
/** The names of the table's performances: what the puppet's side reads where the file itself is not loaded. */
export const CLIP_NAMES: ReadonlySet<string> = new Set(Object.keys(CLIP_STEPS));

/** His sips' rows (seconds.json, `sips`): the step his hand is at the glass, the step the glass is back, the steps at the lips (src/scenes/men/sip.ts). */
export const SIPS: Readonly<Record<string, SipRow>> = (table as { sips?: Record<string, SipRow> }).sips ?? {};

/** What the scene knows of his file, for what is drawn of him (src/scenes/men/drawn.ts). */
/** The arms' own turns of a performance's step, from the file's table (whole numbers there, one part in `parts`). */
const ARMS_HELD = new Map<string, readonly number[]>();
const ARMS = (name: string, step: number): readonly number[] | null => {
  const row = (arms.turns as Record<string, number[][]>)[name]?.[step];
  if (!row) return null;
  const key = `${name}:${step}`;
  let own = ARMS_HELD.get(key);
  if (!own) ARMS_HELD.set(key, (own = row.map((x) => x / arms.parts)));
  return own;
};
/** The performance of a start by the puppet's action and its line's act: what the action's LENGTH is counted by (`clipSteps`). */
const nameOfAction: Book["nameOf"] = (start, k, names) =>
  actFor({ action: start.action, actionSince: start.since, lineId: start.line, lineSince: start.lineSince, lastLineId: start.line }, k, names) ??
  playedFor(start.action, start.variant, names).name;
export const BOOK: Book = {
  home: HOME_PERFORMANCE,
  // A laugh of the game begun with a row that is a breath (D2.r04: src/scenes/men/breathact.ts) draws no laugh: he
  // holds his home pose under it and the breath's one pulse is laid on that (his man.ts; the lead's B4069 (4), Dec 8,
  // 2026: "where the row said is that wav, the game's laugh action draws the breath and not the laugh").
  nameOf: (start, k, names) => (laughIsBreath(start.action, start.since, start.line, start.lineSince, k) ? null : nameOfAction(start, k, names)),
  // The row a laugh began with is read from his slice (the puppet's record of the start holds the row before it).
  sliceOf: (s, k) => breathSliceOf(s, k),
  stepsOf: (name) => CLIP_STEPS[name] ?? null,
  // THE SWAP AFTER THE ASK (the register's row vince.action.swap-cards; the lead's B8028, "the next unbuilt thing"): the
  // puppet has one action for the two ("ask for cards"), as long as his ask's performance. Where his rest follows
  // it, the file's one swap is drawn first and his rest begins on its last step (src/scenes/men/drawn.ts, `Book.thenOf`).
  thenOf: (name) => (name.startsWith(ASK) && CLIP_STEPS[SWAP] !== undefined ? SWAP : null),
  // HIS TELL (the register's row vince.action.his-tell; the lead's B8028): the puppet has no action for it. It is drawn
  // once a showing of the word, inside his rest (src/scenes/men/drawn.ts, `Book.tell`).
  ...(CLIP_STEPS[TELL] !== undefined ? { tell: { word: TELL_WORD, plays: TELL } } : {}),
  sipOf: (name) => SIPS[name] ?? null,
  arms: arms.chain,
  armsOf: (name, step) => ARMS(name, step),
  ownStepOf: (name, step) => {
    for (const [touch, letGo] of PUSH_STEPS[name] ?? []) {
      if (step <= touch) return touch;
      if (step <= letGo) return step;
    }
    return null;
  },
};

/** What is drawn: a performance at a step, and for the first steps after a change the pose he was in, mixed under it (`from`, `mix`). */
export type Now = Drawn;

/**
 * Which performance and puppet step Vince shows at `tick`, from his slice alone. An action is drawn to the end
 * of its performance; where another begins first, or it ends, he goes over from the pose he was in
 * (src/scenes/men/drawn.ts; the lead's ruling B520 (2)): never a cut to the home pose.
 */
/** Every performance name of his body's file (seconds.json, `steps`). */
export const FILE_NAMES: ReadonlySet<string> = new Set(Object.keys((table as unknown as { steps: Record<string, number> }).steps));
/** What is drawn of him on a tick, read with his file's own names: for his own things' places (src/scenes/men/own.ts). */
export const ownDrawnAt = (s: Readonly<ManState>, tick: number, k: number): Drawn => drawnAt(BOOK, s, tick, k, FILE_NAMES);

export const performanceAt = (s: Readonly<ManState>, tick: number, k: number, names: ReadonlySet<string>): Now => drawnAt(BOOK, s, tick, k, names);

/** How he came into the performance he is in: the pose before it and its first drawn step (src/scenes/men/drawn.ts, `enteredAt`). */
export const enteredOf = (s: Readonly<ManState>, k: number, names: ReadonlySet<string>): { step: number; before: Drawn; from: Drawn } | null => enteredAt(BOOK, s, k, names);

/** How he came into the action before the one he is doing, where that action's pace was still on at the cut (src/scenes/men/drawn.ts, `enteredBeforeAt`; the lead's B2527 (2)). */
export const enteredBeforeOf = (s: Readonly<ManState>, k: number, names: ReadonlySet<string>): { since: number; band: number; before: Drawn; known: boolean } | null => enteredBeforeAt(BOOK, s, k, names);

/** The ticks the clip of his start that began on `since` is drawn late, a cut sip's steps home drawn first; null where his slice no longer holds it (src/scenes/men/drawn.ts, `lateOfStartAt`). */
export const lateOfStart = (s: Readonly<ManState>, since: number, k: number, names: ReadonlySet<string>): number | null => lateOfStartAt(BOOK, s, since, k, names);
/** The tick the drawn clip of his start that began on `since` is cut, null: drawn to its end; undefined where his slice no longer holds it (src/scenes/men/drawn.ts, `drawnCutOfStartAt`). */
export const drawnCutOfStart = (s: Readonly<ManState>, since: number, k: number, names: ReadonlySet<string>): number | null | undefined => drawnCutOfStartAt(BOOK, s, since, k, names);

/** The puppet steps of the performance drawn for the action just written on his slice (the puppet's `clipSteps`); null where none is. */
// The LENGTH of his action is not changed by what is drawn under a breath row: a laugh of the game begun with one
// lasts as long as the laugh's clip, as it did, so the night's ticks are the same and only what is drawn of him
// under the row differs (B4069 (4)).
const LENGTH_BOOK: Book = { ...BOOK, nameOf: nameOfAction, sliceOf: undefined };
export const clipSteps = (s: Readonly<ManState>, k: number): number | null => clipStepsOf(LENGTH_BOOK, s, k, CLIP_NAMES);

/** The most puppet steps any of an action's variants is drawn for; null where none is drawn (for a business he may not begin unless it can end). */
export const longestSteps = (action: string): number | null => {
  let most: number | null = null;
  for (let v = 0; v < (ACTIONS[action]?.variants ?? 1); v++) {
    const name = playedFor(action, v, CLIP_NAMES).name;
    const steps = name === null ? null : (CLIP_STEPS[name] ?? null);
    if (steps !== null && (most === null || steps > most)) most = steps;
  }
  return most;
};

export const LOOKS = { actions: LOOK_ACTIONS, variants: LOOK_VARIANTS } as const;
