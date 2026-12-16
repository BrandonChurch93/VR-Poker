// WHICH PERFORMANCE OF THE BODY'S FILE PLAYS FOR WHAT THE PUPPET SAYS SAL DOES. No three.js here: Node reads it too
// (tools of this folder, the tests). The rule is the code's own word and nothing more:
//   1. src/scenes/sal/parts.ts names the part of each puppet action (PART_OF below is a copy; a test holds
//      that the two agree). The file names its performances "<part id>.<number>", from 1.
//   2. Where the puppet has as many variants of an action as the file has performances of its part, variant
//      v plays number v + 1. Where the puppet has one and the file has one, that one plays.
//   3. An action that began with a line of his whose act is that action (parts.ts, ACTS) plays the act's own
//      performance, "sal.act.<line>.1".
//   3b. A puff he begins while his tell's word shows plays the tell's own performance (TELL_PERFORMANCE below).
//   4. Where the puppet has one of an action and the file has several, no word says which: the row stays
//      UNKNOWN and number 1 plays until it is ruled (the lead, Dec 2, 2026).
//   4b. Where the puppet has several of an action and the file has ONE performance of its part, that one is
//      the only one it can be and it plays for every variant ("knock": sal.action.check.1), as the lead's
//      ruling B520 (Dec 5, 2026) has it for Vince: no action of his that the file holds is left at the home
//      pose. No row waits (NOT_YET below is empty): "show his cards" plays the file's one since Dec 16, 2026,
//      with the steps it stands still in left out (SKIPPED_STEPS below), and his cards ride his hand through it.
//   5. Everything else is UNKNOWN (the code and the file do not say which) or NONE (no part): he then holds
//      the home pose, the first step of HOME_PERFORMANCE. Nothing is guessed in between.
import type { ManState } from "../../../core/world";
import { laughOnBeats } from "../../men/laughs";
import { DRAW_SELF, DRAW_TO, drawOf, drawStep, type DrawStroke } from "../draw";
import { ACTIONS, ACT_LINES, actActionOf, ANSWER_EVENTS, LOOK_ACTIONS, LOOK_VARIANTS } from "../puppet/actions";
import builtSeconds from "./seconds.json";

/** The puppet's action -> the part id, as src/scenes/sal/parts.ts has it (tests/scene.sal.played.test.ts holds the two equal). */
export const PART_OF: Readonly<Record<string, string>> = {
  idle: "sal.action.idle-at-the-table",
  ante: "sal.action.push-a-bet",
  "push a bet": "sal.action.push-a-bet",
  "match the keys": "sal.action.push-a-bet",
  call: "sal.action.call",
  raise: "sal.action.raise",
  "top up": "sal.action.top-up-his-money",
  "look at his cards": "sal.action.look-at-his-cards",
  knock: "sal.action.check",
  fold: "sal.action.fold",
  "ask for cards": "sal.action.ask-for-cards",
  "show his cards": "sal.action.show-his-cards",
  "pull in the pot": "sal.action.pull-in-the-pot",
  laugh: "sal.action.laugh",
  "lean back": "sal.action.lean-back",
  sip: "sal.action.sip",
  "call the ante": "sal.action.call-the-ante",
  shuffle: "sal.action.shuffle",
  deal: "sal.action.deal",
  "deal the draw": "sal.action.deal-the-draw",
  "dealer draws": "sal.action.deal-the-draw",
  "gather the cards": "sal.action.pull-in-the-pot",
  "push the pot": "sal.action.push-the-pot",
  "slide stacks back": "sal.action.push-the-pot",
  "take stacks back": "sal.action.pull-in-the-pot",
  "lean in": "sal.action.look-at-the-player",
  "turn to the player": "sal.action.look-at-the-player",
  "turn to a man": "sal.action.look-at-another-man",
  "puff his cigar": "sal.action.idle-at-the-table",
  "square the deck": "sal.action.idle-at-the-table",
  "shoot his cuffs": "sal.action.idle-at-the-table",
  "smooth his jacket": "sal.action.idle-at-the-table",
  "fix his hair": "sal.action.idle-at-the-table",
  "play with his chain": "sal.action.idle-at-the-table",
  "drum the rail": "sal.action.idle-at-the-table",
  "eat a peanut": "sal.action.idle-at-the-table",
};
/** Parts parts.ts flags beside an action's own, or for a look or a tell: no puppet action is theirs alone. */
export const SIDE_PARTS: Readonly<Record<string, string>> = {
  "sal.action.swap-cards": "the dealer's own draw (\"dealer draws\", swap.ts, table/salswap.ts) carries and releases the cards he gives up with his left hand. Not the request for cards; the separate swap clip is not started",
  "sal.action.look-at-the-player": "flagged by a look at the player (parts.ts, look), by \"lean in\" and by \"turn to the player\"",
  "sal.action.look-at-another-man": "flagged by a look at another man (parts.ts, look) and by \"turn to a man\"",
  "sal.action.his-tell": "flagged when a tell shows (parts.ts, tell)",
};
/** The line of his -> the puppet action that is its act (parts.ts, ACTS; the same test holds it). */
export const ACT_OF_LINE: Readonly<Record<string, string>> = {
  "C9.03": "lean in",
  "D2.10": "laugh",
  "D2.34": "lean in",
  "D2.38": "laugh",
  "E8.06": "puff his cigar",
  "H1.04": "lean back",
  "E2.01": "act E2.01",
  "A11.07": "act A11.07",
  "C2.09": "act C2.09",
  "C6.02": "act C6.02",
  "C11.01": "act C11.01",
  "C11.04": "act C11.04",
  "C11.05": "act C11.05",
  "D1.58": "act D1.58",
  "G4.08": "act G4.08",
  "G4.22": "act G4.22",
  "G5.04": "act G5.04",
  "G5.15": "act G5.15",
  "C8.02": "act C8.02",
  "H1.10": "act H1.10",
};

/**
 * Explicit variant -> performance name mappings where the file holds several performances of a shared part
 * (pipeline/blender/sal/actions.json `shows` tags):
 *   - `sal.action.idle-at-the-table.1`: "idle: a puff on the cigar: his chest and shoulders rise and fall, his hands stay at home"
 *   - `sal.action.idle-at-the-table.4`: "idle: a long deep puff on the cigar: he sits up as he draws, his chest and both shoulders rise high and hold, then he lets it out forward and low"
 *   - `sal.action.idle-at-the-table.5`: "idle: two slow puffs with a turn: his trunk turns a little and his right shoulder rises with each draw, a long one and a shorter one"
 */
/** Whom each performance of "push the pot" goes to, in the order of the file's numbers. */
export const POT_TO: readonly string[] = ["the player and himself", "the man on his left (Donnie)", "the man on his right (Vince)"];
/** How he calls the ante in each of the file's three, in the order of the file's numbers (hands 1, 2, 3, then round again). */
export const ANTE_HOW: readonly string[] = ["pats the felt twice", "raps his knuckles twice and opens his palm", "his finger goes round the table"];
/** How his body turns to the player whose turn begins, in the order of the file's numbers (one on by each round of each hand). */
export const TURN_PLAYER_HOW: readonly string[] = ["he leans in across the table", "he sits back and lays his right hand flat on the felt", "he leans in and taps the table"];
/** How his body turns to a man whose bet it is to open, in the order of the file's numbers. */
export const TURN_MAN_HOW: readonly string[] = ["he turns his chest to the man on his left (Donnie)", "he turns his chest to the man on his right (Vince)", "he leans on his right forearm towards the man on his right (Vince)"];
export const VARIANT_PERFORMANCES: Readonly<Record<string, readonly string[]>> = {
  "deal the draw": DRAW_TO.map((draw) => draw.name),
  "dealer draws": DRAW_SELF.map((draw) => draw.name),
  "puff his cigar": [
    "sal.action.idle-at-the-table.1",
    "sal.action.idle-at-the-table.4",
    "sal.action.idle-at-the-table.5",
  ],
  // His answer to a thing done to him: number v is the thing ANSWER_EVENTS[v] (puppet/actions.ts, `byArgs`).
  answer: ANSWER_EVENTS.map((event) => `sal.answer.${event}.1`),
  // The pot by whom it goes to (puppet/actions.ts, `byArgs`): 0 the player and himself, 1 the man on his left
  // (Donnie), 2 the man on his right (Vince). One way in the puppet; the argument picks, nothing is drawn.
  "push the pot": POT_TO.map((_to, v) => `sal.action.push-the-pot.${v + 1}`),
  // A stack that comes back out of the pot, to a seat or to himself: his right hand goes out to it where it lies
  // on the heap (./back.ts; the lead's B8454). MEASURED on the body file (rough): his right shoulder is 699 to
  // 717 mm from the heap's middle in number 2 (his right shoulder comes forward), 767 to 786 mm in number 1 and
  // 741 to 771 mm in the pull's three; his arm and fingers are 737.6 mm long. So number 2 plays for both.
  // Money that comes back from the pot (built/back.ts): the one performance of the file that brings his right
  // shoulder within his arm's length of the pot's heap. The player's extra (number 0) plays what it played.
  "slide stacks back": ["sal.action.push-the-pot.1", "sal.action.push-the-pot.2"],
  "take stacks back": ["sal.action.push-the-pot.2"],
  // The ante by the hand it opens (puppet/actions.ts, `byArgs`): the file's three in turn, hand 1 the first.
  "call the ante": ANTE_HOW.map((_how, v) => `sal.action.call-the-ante.${v + 1}`),
  // His body's turn to the seat whose turn begins (puppet/actions.ts, `byArgs`, `inRest`; respond.ts, turn_started).
  "turn to the player": TURN_PLAYER_HOW.map((_how, v) => `sal.action.look-at-the-player.${v + 1}`),
  "turn to a man": TURN_MAN_HOW.map((_how, v) => `sal.action.look-at-another-man.${v + 1}`),
  // The act of a line that is no action of the table (puppet/actions.ts, ACT_LINES): its own performance.
  ...Object.fromEntries(ACT_LINES.map((line) => [actActionOf(line), [`sal.act.${line}.1`]])),
};

/**
 * Rule 4b's rows that wait, each with what it waits for. None waits now. "show his cards" waited here until Dec
 * 16, 2026 (the lead's B8305): the table laid his cards down on the action's first ticks, the action lasts 18
 * puppet steps and the performance lays them at its step 25 of 45, so played he lifted and turned an empty hand.
 * It plays now by SKIPPED_STEPS below, and the table keeps his fan in his hold to the step that lays it
 * (src/scenes/table/cards.ts, SAL_SHOW.layStep, the number SHOW_LAY_STEP below).
 */
export const NOT_YET: Readonly<Record<string, string>> = {};

/**
 * STEPS OF A PERFORMANCE THAT ARE NOT DRAWN, so that what the hand does falls inside the ticks the game gives
 * the action (the game's seconds are not changed and nothing is started sooner). By the performance's name:
 * from the puppet step `from` on, the step drawn is `count` further on in the file.
 * "sal.action.show-his-cards.1" (45 steps): he lifts the fan (steps 0 to 7), turns it (8 to 12), holds it still
 * (13 to 22: MEASURED Dec 16, 2026, rough, both wrists and his left hold stand to 0.0 mm from step 12 to step
 * 22), lays it down (23 to 28, the cards at 25) and stays over it (29 to 44). The game gives "show his cards"
 * 18 puppet steps. Nine of the ten still steps are left out: he plays steps 0 to 13 and then 23 to 26, each
 * drawn step the file's own next move, and the step that lays the cards is his puppet step 16, inside the
 * action. tests/men.salshowplays.test.ts holds it.
 * F1.13 calls for three quick puffs. The tell file has four. Its keys 15 and 22 are the same low pose
 * on every bone. Leave out [15,22), keeping the last inhale, exhale and settle intact. No change to the
 * action's duration, the raw clip, the normal puffs or the act of E8.06.
 */
export const SKIPPED_STEPS: Readonly<Record<string, Readonly<{ from: number; count: number }>>> = {
  "sal.action.show-his-cards.1": { from: 14, count: 9 },
  "sal.action.his-tell.1": { from: 15, count: 7 },
};
/** Inverse of a fixed skip for a mark in the source clip. An omitted mark must not sound. */
export const beatOfFileMark = (name: string, step: number): number | null => {
  const skip = ownProp(SKIPPED_STEPS, name);
  if (!skip || step < skip.from) return step;
  return step < skip.from + skip.count ? null : step - skip.count;
};
/** The step of the file drawn for the puppet step `step` of the performance `name`. */
export const drawnStepOf = (name: string, step: number, action?: string, variant?: number): number => {
  if (action !== undefined && variant !== undefined) {
    const draw = drawOf(action, variant);
    if (draw?.count && draw.name === name) return drawStep(draw, step);
  }
  const skip = ownProp(SKIPPED_STEPS, name);
  return skip && Number.isFinite(step) && step >= skip.from ? step + skip.count : step;
};
/** The step of "sal.action.show-his-cards.1" on which his cards lie in his row (the file's fold_lay), and the puppet step of "show his cards" it is drawn on. */
export const SHOW_FILE_LAY_STEP = 25;
export const SHOW_LAY_STEP = SHOW_FILE_LAY_STEP - SKIPPED_STEPS["sal.action.show-his-cards.1"]!.count;

/**
 * THE ACTIONS OF THE GAME HE PLAYS WHOLE (the puppet's `rideSteps`, src/scenes/sal/puppet/system.ts): the action
 * runs out where the game's seconds end it, as before, his rest begins as before, and the steps the performance
 * has left ride that rest: his slice names the action to the performance's last step and nothing else of the
 * night moves (no business, look, laugh or order of the game comes on another tick). A start of his in those
 * steps ends it, as a start ends any action. "call the ante": the game gives it 6 puppet steps and the file's
 * three are 33, 40 and 34, so he was cut to his rest as his hand reached the felt (MEASURED Dec 15, 2026, seed
 * 1987: 23 of 23 calls cut at step 6).
 */
export const WHOLE_ACTIONS: readonly string[] = ["call the ante"];
const STEPS_OF: Readonly<Record<string, number>> = builtSeconds.steps;
const NAMES_OF: ReadonlySet<string> = new Set(Object.keys(STEPS_OF));
/** The puppet steps of the performance drawn for the action just written on his slice, for the actions he plays whole; null for every other. */
export const wholeSteps = (s: Readonly<Pick<ManState, "action" | "variant">>, _k: number): number | null => {
  if (!WHOLE_ACTIONS.includes(s.action)) return null;
  const name = playedFor(s.action, s.variant, NAMES_OF).name;
  const steps = name === null ? undefined : ownProp(STEPS_OF, name);
  return typeof steps === "number" && Number.isFinite(steps) && steps >= 1 ? steps : null;
};

/** He holds its first step when nothing else is named: the home pose (the body's own word: every performance starts there). */
export const HOME_PERFORMANCE = "sal.action.idle-at-the-table.1";

export type PlayedKind = "PLAYS" | "NONE" | "UNKNOWN";
export interface Played {
  kind: PlayedKind;
  /** The performance's name in the body's file, or null. */
  name: string | null;
  why: string;
}

/** How many performances "<part>.<n>" the file holds, by its list of names. */
export const countOf = (part: string, names: ReadonlySet<string>): number => {
  let n = 0;
  while (names.has(`${part}.${n + 1}`)) n += 1;
  return n;
};

const ownProp = <T>(rec: Readonly<Record<string, T>>, key: string): T | undefined =>
  Object.prototype.hasOwnProperty.call(rec, key) ? rec[key] : undefined;

/** Rules 1, 2 and 4 for one puppet action and variant. `names`: every performance name of the body's file. */
export const playedFor = (action: string, variant: number, names: ReadonlySet<string>): Played => {
  const part = ownProp(PART_OF, action);
  const safeVariant = Number.isFinite(variant) ? Math.max(0, Math.trunc(variant)) : 0;
  const explicit = ownProp(VARIANT_PERFORMANCES, action);
  // An action with no part of its own whose every variant is named (his answers): the named one plays.
  if (!part && explicit) {
    const name = explicit[safeVariant] ?? null;
    if (!name || !names.has(name)) return { kind: "NONE", name: null, why: `the file holds no performance ${name ?? `for variant ${variant}`}` };
    return { kind: "PLAYS", name, why: `variant ${safeVariant} is named: ${name}` };
  }
  if (!part) return { kind: "NONE", name: null, why: "parts.ts names no part for this action" };
  const inFile = countOf(part, names);
  if (inFile === 0) return { kind: "NONE", name: null, why: `the file holds no performance of ${part}` };
  if (explicit) {
    const name = explicit[safeVariant] ?? null;
    if (!name || !names.has(name)) return { kind: "NONE", name: null, why: `the file holds no performance ${name ?? `for variant ${variant}`}` };
    if (ownProp(ACTIONS, action)?.byArgs) return { kind: "PLAYS", name, why: `picked by the action's arguments, not drawn (actions.ts, byArgs): number ${safeVariant} of ${explicit.length} is ${name}` };
    return { kind: "PLAYS", name, why: `explicitly mapped to ${name} (actions.json shows: ["${action}"])` };
  }
  const variants = ownProp(ACTIONS, action)?.variants ?? 1;
  if (variants !== inFile) {
    const looked = "Looked for a word that names which, in src/scenes/sal/parts.ts, in src/scenes/sal/puppet/actions.ts and in the performances' own words in the body's record: found none";
    // One in the puppet, several in the file: not ruled which. Number 1 plays until it is (the lead, Dec 2, 2026); the others are built and never started.
    if (variants === 1)
      return {
        kind: "UNKNOWN",
        name: `${part}.1`,
        why:
          action === "idle"
            ? `not ruled which: the puppet has 1 of it, the file has ${inFile} of ${part}. ${looked}. The first step of number 1 is held (the home pose): the puppet's idle has no end, and the breath on top is the face player's`
            : `not ruled which: the puppet has 1 of it, the file has ${inFile} of ${part}. ${looked}. Number 1 plays until it is ruled`,
      };
    // Rule 4b: several in the puppet, one in the file: that one plays, whichever variant the puppet drew.
    if (inFile === 1) {
      const waits = ownProp(NOT_YET, action);
      if (waits) return { kind: "UNKNOWN", name: null, why: `the puppet has ${variants} of it, the file has one of ${part}. ${waits}. He holds the home pose` };
      return { kind: "PLAYS", name: `${part}.1`, why: `the puppet has ${variants} of it, the file has one of ${part}: that one plays for each (B520)` };
    }
    return { kind: "UNKNOWN", name: null, why: `the puppet has ${variants} of it, the file has ${inFile} of ${part}. ${looked}. He holds the home pose` };
  }
  const clampedVariant = Math.min(inFile - 1, safeVariant);
  return { kind: "PLAYS", name: `${part}.${clampedVariant + 1}`, why: variants === 1 ? "one in the puppet, one in the file" : `variant v plays ${part}.<v + 1> (${variants} and ${inFile})` };
};

/**
 * Rule 3b, HIS TELL (kit/02-SUBJECT.md: "He puffs faster when he is bluffing"). A puff he begins while the word
 * `sal_puffs_faster` shows on his slice is the tell's own performance: three quick puffs, his shoulders up with
 * each, in the two seconds a puff of his takes. The game puts the word on and takes it off (world.men.Sal.tells);
 * the puppet makes his puffs come sooner and oftener while it shows (puppet/system.ts, character.ts); here the
 * puff itself becomes the quick one. Whether the word showed on the action's first tick is read from the slice's
 * own `tellSince` and `tellUntil` (CONTRACT.md section M), so a word taken off part way does not change the
 * performance he is in.
 */
export const TELL_WORD = "sal_puffs_faster";
export const TELL_ACTION = "puff his cigar";
export const TELL_PERFORMANCE = "sal.action.his-tell.1";
export type TellSlice = Readonly<Pick<ManState, "tellSince" | "tellUntil">>;
/** Whether his tell's word showed on `tick` (a tick of now or of the showing before this one). */
export const tellShowedAt = (s: TellSlice | null | undefined, tick: number): boolean => {
  if (!s || !Number.isFinite(tick)) return false;
  const on = s.tellSince ? ownProp(s.tellSince, TELL_WORD) : undefined;
  if (typeof on === "number" && Number.isFinite(on) && on <= tick) return true;
  const was = s.tellUntil ? ownProp(s.tellUntil, TELL_WORD) : undefined;
  return !!was && Number.isFinite(was.since) && Number.isFinite(was.until) && was.since <= tick && tick < was.until;
};
/** The tell's performance for an action begun on `since`, or null: the action is not his puff, the word did not show then, or the file holds none. */
export const tellFor = (s: TellSlice | null | undefined, action: string, since: number, names: ReadonlySet<string>): string | null =>
  action === TELL_ACTION && tellShowedAt(s, since) && names.has(TELL_PERFORMANCE) ? TELL_PERFORMANCE : null;

/** Rule 3: the act's performance, when this action began with the line whose act it is (within one puppet step of the line), or is the row's laugh begun on the row's beats (src/scenes/men/laughs.ts, `laughOnBeats`). */
export const actFor = (s: Readonly<Pick<ManState, "action" | "actionSince" | "lineId" | "lineSince" | "lastLineId">>, k: number, names: ReadonlySet<string>): string | null => {
  const line = s.lineId ?? s.lastLineId ?? null;
  if (line === null || ownProp(ACT_OF_LINE, line) !== s.action) return null;
  const late = s.actionSince - s.lineSince;
  // A laugh led by the row's beats begins on the row's first beat, not with the line: it is the row's own all the same (B2298 (4)).
  const onBeats = s.action === "laugh" && laughOnBeats(line, s.lineSince, s.actionSince, k);
  if (!onBeats && (!Number.isFinite(late) || !Number.isFinite(k) || late < 0 || late >= 2 * k)) return null;
  const name = `sal.act.${line}.1`;
  return names.has(name) ? name : null;
};

export interface Now {
  /** The game orders a single seat. Two different seats can share a file
   * key before or between tosses, but need different packet positions. */
  stroke?: DrawStroke;
  /** The performance to pose from. */
  name: string;
  /** The puppet step within it, from 0. */
  step: number;
  /** PLAYS: his action's own performance. HOLD: the home pose, because nothing is named (idle, NONE, UNKNOWN) or the action is over. */
  as: "PLAYS" | "HOLD";
}
/** Keep the game beat as well as the source key, also for a cut read back
 * from history. Other actions have exactly their old three fields. */
export const playingPose = (name: string, beat: number, action: string, variant: number, max = Infinity): Now => {
  const file = drawnStepOf(name, beat, action, variant);
  const step = Number.isFinite(file) ? Math.max(0, Math.min(max, file)) : 0;
  const route = drawOf(action, variant);
  const p: Now = { name, step, as: "PLAYS" };
  if (route?.count && route.name === name && beat > 0) p.stroke = { route, beat };
  return p;
};
/** Clips whose hand release step exceeds a 0.9 s game action window and are squeezed to fit `[actionSince, actionUntil]` in lockstep with `handsteps.ts`. */
const SQUEEZE_LET_GO_STEP: Readonly<Record<string, number>> = {
  "sal.action.call.2": 25,
  "sal.action.top-up-his-money.1": 24,
};

/** Ticks a step of `name` takes in an action of `span` ticks: `k`, or less for a squeezed performance. */
export const stepTicksOf = (name: string, span: number, k: number): number => {
  const squeezeStep = SQUEEZE_LET_GO_STEP[name];
  return squeezeStep !== undefined && span > 2 && span < squeezeStep * k ? Math.min(k, (span - 2) / squeezeStep) : k;
};

/**
 * What the body shows at `tick`: a function of his state and the tick alone. `k` is ticks a puppet step
 * (clock.tickHz / clock.puppetStepHz). The step is counted from the action's first tick, so the pose changes
 * only on a puppet step. An action that is over (tick >= actionUntil) holds the home pose.
 */
export const performanceAt = (s: Readonly<ManState>, tick: number, k: number, names: ReadonlySet<string>): Now => {
  const hold: Now = { name: HOME_PERFORMANCE, step: 0, as: "HOLD" };
  if (
    !Number.isFinite(tick) ||
    !Number.isFinite(k) ||
    k <= 0 ||
    !Number.isFinite(s.actionSince) ||
    !Number.isFinite(s.actionUntil) ||
    s.action === "idle" ||
    tick >= s.actionUntil ||
    tick < s.actionSince
  )
    return hold;
  const name = actFor(s, k, names) ?? tellFor(s, s.action, s.actionSince, names) ?? playedFor(s.action, s.variant, names).name;
  if (name === null) return hold;
  const kEff = stepTicksOf(name, s.actionUntil - s.actionSince, k);
  const elapsed = Math.floor((tick - s.actionSince) / k) * k;
  const beat = Math.floor(elapsed / kEff);
  return Number.isFinite(beat) && beat >= 0 ? playingPose(name, beat, s.action, s.variant) : hold;
};

/** One row of cigar.json: the hand that takes the cigar, the step it leaves his mouth, the step it is back, the steps of the performance. */
export interface CigarStepsRow {
  hand: "L" | "R";
  out: number;
  back: number;
  steps: number;
}

/** The puppet's look actions and how many ways the puppet turns: for the table (they are not actions of ACTIONS). */
export const LOOKS = { actions: LOOK_ACTIONS, variants: LOOK_VARIANTS } as const;
