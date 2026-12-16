// WHICH PERFORMANCE OF DONNIE'S BODY FILE PLAYS FOR WHAT THE PUPPET SAYS DONNIE DOES.
// No three.js here so Node tests can verify every mapping against src/scenes/donnie/parts.ts and the GLB.
import type { ManState } from "../../../core/world";
import { ACTIONS, LOOK_ACTIONS, LOOK_VARIANTS } from "../../sal/puppet/actions";
import { clipStepsOf, drawnAt, drawnCutOfStartAt, enteredAt, enteredBeforeAt, lateOfStartAt, type Book, type Drawn } from "../../men/drawn";
import { laughOnBeats } from "../../men/laughs";
import { PUSH_STEPS } from "../../men/pushsteps";
import type { SipRow } from "../../men/sip";
import table from "./seconds.json";
import arms from "./arms.json";

/** Puppet action -> Donnie part id, matching src/scenes/donnie/parts.ts. */
export const PART_OF: Readonly<Record<string, string>> = {
  idle: "donnie.action.idle-at-the-table",
  ante: "donnie.action.push-a-bet",
  "push a bet": "donnie.action.push-a-bet",
  "match the keys": "donnie.action.push-a-bet",
  call: "donnie.action.call",
  raise: "donnie.action.raise",
  "top up": "donnie.action.top-up-his-money",
  "look at his cards": "donnie.action.look-at-his-cards",
  knock: "donnie.action.check",
  fold: "donnie.action.fold",
  "ask for cards": "donnie.action.ask-for-cards",
  "show his cards": "donnie.action.show-his-cards",
  "pull in the pot": "donnie.action.pull-in-the-pot",
  laugh: "donnie.action.laugh",
  "lean back": "donnie.action.lean-back",
  sip: "donnie.action.sip",
  "lean in": "donnie.action.look-at-the-player",
  // Table fidgets / idle business (mapped directly to dedicated Donnie fidget performances when present)
  "puff his cigar": "donnie.action.idle-at-the-table",
  "square the deck": "donnie.action.idle-at-the-table",
  "shoot his cuffs": "donnie.action.idle-at-the-table",
  "smooth his jacket": "donnie.action.idle-at-the-table",
  "fix his hair": "donnie.action.idle-at-the-table",
  "play with his chain": "donnie.action.idle-at-the-table",
  "drum the rail": "donnie.action.idle-at-the-table",
  "eat a peanut": "donnie.action.idle-at-the-table",
};

/** Optional dedicated performance overrides for Donnie's signature idle business fidgets. */
export const BUSINESS_OF: Readonly<Record<string, string>> = {
  "fix his hair": "donnie.action.idle-at-the-table.2",
  "play with his chain": "donnie.action.idle-at-the-table.3",
  "drum the rail": "donnie.action.idle-at-the-table.4",
  "eat a peanut": "donnie.action.idle-at-the-table.5",
};

/** Line id -> puppet action that is its act (matching src/scenes/donnie/parts.ts ACTS). */
export const ACT_OF_LINE: Readonly<Record<string, string>> = {
  "B13.02": "laugh",
  "C6.04": "laugh",
  "D2.78": "laugh",
};

/** Home pose: first step of his idle-at-the-table performance. */
export const HOME_PERFORMANCE = "donnie.action.idle-at-the-table.1";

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

/** Resolve one puppet action and variant against the GLB's performance names. */
export const playedFor = (action: string, variant: number, names: ReadonlySet<string>): Played => {
  const biz = BUSINESS_OF[action];
  if (biz && names.has(biz)) {
    return { kind: "PLAYS", name: biz, why: `Donnie signature business performance ${biz}` };
  }
  const part = PART_OF[action];
  if (!part) return { kind: "NONE", name: null, why: "parts.ts names no part for this action" };
  const inFile = countOf(part, names);
  if (inFile === 0) return { kind: "NONE", name: null, why: `the file holds no performance of ${part}` };
  const variants = ACTIONS[action]?.variants ?? 1;
  if (variants !== inFile) {
    if (variants === 1) {
      return {
        kind: "UNKNOWN",
        name: `${part}.1`,
        why: `puppet has 1 of ${action}, file has ${inFile} of ${part}; number 1 plays`,
      };
    }
    const idx = ((variant % inFile) + inFile) % inFile;
    return { kind: "PLAYS", name: `${part}.${idx + 1}`, why: `variant ${variant} mapped to ${part}.${idx + 1}` };
  }
  const idx = Math.max(0, Math.min(inFile - 1, variant));
  return {
    kind: "PLAYS",
    name: `${part}.${idx + 1}`,
    why: variants === 1 ? "one in the puppet, one in the file" : `variant ${idx} plays ${part}.${idx + 1} (${variants} and ${inFile})`,
  };
};

/** Line-specific act performance when the action began with that line. */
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
  const name = `donnie.act.${line}.1`;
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
/**
 * His tell (kit/02-SUBJECT.md: "He cannot stop grinning with good cards"): the word the game puts on his slice
 * while it shows, and the file's one performance of it for his body (he cannot sit still: his left hand comes up
 * off the felt twice). Drawn inside his rest (`BOOK.tell`).
 */
export const TELL_WORD = "donnie_grins";
export const TELL = "donnie.action.his-tell.1";
/**
 * HIS SWAP OF CARDS AFTER HIS ASK FOR THEM (the register's row donnie.action.swap-cards; the lead's B8356, Dec 16,
 * 2026: "as actual played performance"; "the old 89.2 mm skip is not acceptable"; "keep the 60 mm bar"). The puppet
 * has one action for the ask and the swap ("ask for cards"), as long as his ask's performance; where his rest
 * follows it the file's one swap is drawn first and his rest begins on its last step, as Vince's is
 * (src/scenes/men/drawn.ts, `Book.thenOf`). His left wrist goes 89.2 mm on the file's steps 9 and 10 (its way
 * home from his cards; every other step of either wrist is 57 mm or less: tests/men.wriststeps.test.ts reads the
 * file), so those two are drawn in two halves each (`Book.halvesOf`). So is its step 8 (54 and 56 mm in the file:
 * MEASURED Dec 16, 2026, nights as played, rough, seeds 1987, 3 and 7, ticks 106928, 14276 and 61328: 64.4 to
 * 64.5 mm of his left wrist and 62.3 to 62.5 of his right on that step with what the night lays on the clip).
 * 28 drawn steps for the file's 25. No tick of the game moves and the puppet writes nothing more.
 * tests/men.donnieswap.test.ts holds it.
 */
const ASK = "donnie.action.ask-for-cards.";
export const SWAP = "donnie.action.swap-cards.1";
export const SWAP_HALVES: readonly number[] = [8, 9, 10];
export const BOOK: Book = {
  home: HOME_PERFORMANCE,
  thenOf: (name) => (name.startsWith(ASK) && CLIP_STEPS[SWAP] !== undefined ? SWAP : null),
  halvesOf: (name) => (name === SWAP ? SWAP_HALVES : null),
  // HIS TELL (the register's row donnie.action.his-tell; the lead's B8028): the puppet has no action for it. It is
  // drawn once a showing of the word, inside his rest (src/scenes/men/drawn.ts, `Book.tell`).
  ...(CLIP_STEPS[TELL] !== undefined ? { tell: { word: TELL_WORD, plays: TELL } } : {}),
  nameOf: (start, k, names) =>
    actFor({ action: start.action, actionSince: start.since, lineId: start.line, lineSince: start.lineSince, lastLineId: start.line }, k, names) ??
    playedFor(start.action, start.variant, names).name,
  stepsOf: (name) => CLIP_STEPS[name] ?? null,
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
 * Which performance and puppet step Donnie shows at `tick`, from his slice alone. An action is drawn to the end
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
export const clipSteps = (s: Readonly<ManState>, k: number): number | null => clipStepsOf(BOOK, s, k, CLIP_NAMES);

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
