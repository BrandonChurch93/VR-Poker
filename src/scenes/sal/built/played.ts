// WHICH PERFORMANCE OF THE BODY'S FILE PLAYS FOR WHAT THE PUPPET SAYS SAL DOES. No three.js here: Node reads it too
// (tools of this folder, the tests). The rule is the code's own word and nothing more:
//   1. src/scenes/sal/parts.ts names the part of each puppet action (PART_OF below is a copy; a test holds
//      that the two agree). The file names its performances "<part id>.<number>", from 1.
//   2. Where the puppet has as many variants of an action as the file has performances of its part, variant
//      v plays number v + 1. Where the puppet has one and the file has one, that one plays.
//   3. An action that began with a line of his whose act is that action (parts.ts, ACTS) plays the act's own
//      performance, "sal.act.<line>.1".
//   4. Where the puppet has one of an action and the file has several, no word says which: the row stays
//      UNKNOWN and number 1 plays until it is ruled (the lead, Dec 2, 2026).
//   5. Everything else is UNKNOWN (the code and the file do not say which) or NONE (no part): he then holds
//      the home pose, the first step of HOME_PERFORMANCE. Nothing is guessed in between.
import type { ManState } from "../../../core/world";
import { SAL } from "../character";
import { ACTIONS, LOOK_ACTIONS, LOOK_VARIANTS } from "../puppet/actions";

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
  "push the pot": "sal.action.push-the-pot",
  "lean in": "sal.action.look-at-the-player",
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
  "sal.action.swap-cards": "flagged with \"ask for cards\" (parts.ts): the puppet has one action for the ask and the swap",
  "sal.action.look-at-the-player": "flagged by a look at the player (parts.ts, look) and by \"lean in\"",
  "sal.action.look-at-another-man": "flagged by a look at another man (parts.ts, look)",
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

/**
 * The body's record says of each performance which asked action it shows (its key `shows`, a list of words as
 * character.ts `business` and puppet/actions.ts spell them; `[]` where none). This is that key turned round:
 * for each word, the performances that show it, in the file's order. Made by `npm run sal:played` (shows.json).
 */
export type Shows = Readonly<Record<string, readonly string[]>>;
/** The words of his business, word for word as src/scenes/sal/character.ts has them. */
export const BUSINESS: readonly string[] = SAL.business.map((b) => b.action);

/**
 * Which performance one puppet action and variant draws. `names`: every performance name of the body's file.
 * Rule 0 (the lead, B232, Dec 2, 2026): where rows of the record show the action's word, variant v draws the
 * v-th of them in the file's order (v modulo their count where the puppet has more variants than the file has
 * rows). A business of his is drawn ONLY so: with no row that shows its word nothing is drawn, and a row whose
 * `shows` is empty is never drawn for a business. No number in a performance's name is read for it.
 * Rules 1, 2 and 4 (the part and its number) stand for every other action, while no row shows its word.
 */
export const playedFor = (action: string, variant: number, names: ReadonlySet<string>, shows: Shows = {}): Played => {
  const showing = (shows[action] ?? []).filter((n) => names.has(n));
  if (showing.length > 0) {
    const puppet = ACTIONS[action]?.variants ?? 1;
    const differ = puppet === showing.length ? "" : `; the counts differ (the puppet has ${puppet}), so variant v draws row v modulo ${showing.length}${showing.length > puppet ? ` and ${showing.length - puppet} of them are never drawn` : ""}`;
    return { kind: "PLAYS", name: showing[variant % showing.length]!, why: `by the record's \`shows\`: ${showing.length} of the file's performances show "${action}", variant v draws the v-th of them in the file's order${differ}` };
  }
  if (BUSINESS.includes(action)) return { kind: "NONE", name: null, why: `a business of his (src/scenes/sal/character.ts) is drawn only from performances whose \`shows\` holds its word (the lead, B232): none of the record shows "${action}". He holds the home pose` };
  const part = PART_OF[action];
  if (!part) return { kind: "NONE", name: null, why: "parts.ts names no part for this action" };
  const inFile = countOf(part, names);
  if (inFile === 0) return { kind: "NONE", name: null, why: `the file holds no performance of ${part}` };
  const variants = ACTIONS[action]?.variants ?? 1;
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
    return { kind: "UNKNOWN", name: null, why: `the puppet has ${variants} of it, the file has ${inFile} of ${part}. ${looked}. He holds the home pose` };
  }
  return { kind: "PLAYS", name: `${part}.${variant + 1}`, why: variants === 1 ? "one in the puppet, one in the file" : `variant v plays ${part}.<v + 1> (${variants} and ${inFile})` };
};

/** Rule 3: the act's performance, when this action began with the line whose act it is (within one puppet step of the line). */
export const actFor = (s: Readonly<Pick<ManState, "action" | "actionSince" | "lineId" | "lineSince" | "lastLineId">>, k: number, names: ReadonlySet<string>): string | null => {
  const line = s.lineId ?? s.lastLineId ?? null;
  if (line === null || ACT_OF_LINE[line] !== s.action) return null;
  const late = s.actionSince - s.lineSince;
  if (late < 0 || late >= 2 * k) return null;
  const name = `sal.act.${line}.1`;
  return names.has(name) ? name : null;
};

export interface Now {
  /** The performance to pose from. */
  name: string;
  /** The puppet step within it, from 0. */
  step: number;
  /** PLAYS: his action's own performance. HOLD: the home pose, because nothing is named (idle, NONE, UNKNOWN) or the action is over. */
  as: "PLAYS" | "HOLD";
}
/**
 * What the body shows at `tick`: a function of his state and the tick alone. `k` is ticks a puppet step
 * (clock.tickHz / clock.puppetStepHz). The step is counted from the action's first tick, so the pose changes
 * only on a puppet step. An action that is over (tick >= actionUntil) holds the home pose.
 */
export const performanceAt = (s: Readonly<ManState>, tick: number, k: number, names: ReadonlySet<string>, shows: Shows = {}): Now => {
  const hold: Now = { name: HOME_PERFORMANCE, step: 0, as: "HOLD" };
  if (s.action === "idle" || tick >= s.actionUntil || tick < s.actionSince) return hold;
  const name = actFor(s, k, names) ?? playedFor(s.action, s.variant, names, shows).name;
  if (name === null) return hold;
  return { name, step: Math.floor((tick - s.actionSince) / k), as: "PLAYS" };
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
