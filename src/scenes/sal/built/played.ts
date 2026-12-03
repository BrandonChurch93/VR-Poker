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
  "sal.action.his-tell": "flagged when a tell shows (parts.ts, tell); drawn by the built man while the word shows and he is idle (tellAt)",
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
let business: readonly string[] | null = null;
/**
 * Read when first asked, not when this file loads: character.ts reads parts.ts, and parts.ts reads this folder
 * (`builtPlays`), so SAL may not be made yet when this file is reached.
 */
export const BUSINESS = (): readonly string[] => (business ??= SAL.business.map((b) => b.action));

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
  if (BUSINESS().includes(action)) return { kind: "NONE", name: null, why: `a business of his (src/scenes/sal/character.ts) is drawn only from performances whose \`shows\` holds its word (the lead, B232): none of the record shows "${action}". He holds the home pose` };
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
 * ARE THE IDLE'S OWN ROWS DRAWN IN THE GAME? (the lead, B237 (3); the engine's `idlePick`.) False today: with them
 * drawn THE CHECK of the ease fails (performanceAt, below, has the numbers and the two causes). The code and
 * its tests are in; this one word turns them on.
 */
export const IDLE_ROWS_DRAWN: boolean = false;
/** The engine's draw for an idle, on his slice (src/core/CONTRACT.md, section K): absent on a tree without it. */
export interface IdleSlice {
  idlePick?: number;
}
const numberOf = (name: string): number => Number(/\.(\d+)$/.exec(name)?.[1] ?? 0);
/**
 * THE IDLE'S OWN ROWS (the lead, B237 (3)): the file's performances of the idle's part
 * (`sal.action.idle-at-the-table.<n>`) that show no asked action, in the order of their numbers. The engine draws
 * among them by `idlePick`. With no `shows` at all nothing is known of the rows and none is given.
 * THE TELL'S ROW IS NOT ONE OF THEM, though its `shows` is empty too: the kit says a man's tell is "small and
 * honest, so a player who watches can learn it" (kit/02-SUBJECT.md), and a row of his tell drawn at an idle, by a
 * draw that knows nothing of his cards, would show it when he is not bluffing. What starts it is the lead's to rule.
 */
export const idleRows = (names: ReadonlySet<string>, shows: Shows): string[] => {
  if (Object.keys(shows).length === 0) return [];
  const shown = new Set(Object.values(shows).flat());
  return [...names].filter((n) => n.startsWith(`${PART_OF.idle}.`) && !shown.has(n)).sort((x, y) => numberOf(x) - numberOf(y));
};
/**
 * The idle row the draw names, at the step it has reached since the idle began: played whole, once; null before
 * it, after its last step, when there is no draw or no row, or when the row's steps are not known.
 */
export const idleAt = (pick: number | undefined, since: number, tick: number, k: number, names: ReadonlySet<string>, shows: Shows, stepsOf?: (name: string) => number | undefined): Now | null => {
  if (pick === undefined || !Number.isInteger(pick) || pick < 0 || tick < since) return null;
  const rows = idleRows(names, shows);
  if (rows.length === 0) return null;
  const name = rows[pick % rows.length]!;
  const step = Math.floor((tick - since) / k);
  const count = stepsOf?.(name);
  return count !== undefined && step < count ? { name, step, as: "PLAYS" } : null;
};
/**
 * THE TELL'S ROW (the lead, Dec 2, 2026, 3:25 PM MT; the engine's `tellSince`, src/core/CONTRACT.md, section M).
 * The kit's word (kit/02-SUBJECT.md): "He puffs faster when he is bluffing". The body's file holds one row for it,
 * `sal.action.his-tell.1`. It is drawn while `tells` holds the word AND his action is `idle`, at the step
 * floor((tick - tellSince[word]) / k): counted from the tick the word was put on, played whole and once. Before
 * that tick, after the row's last step, with no word, with no tick for the word, or in any other action: null,
 * and he is drawn as he was before this rule. An idle that begins with the word already on comes into the row at
 * the step it has reached by then.
 */
export const TELL_WORD = "sal_puffs_faster";
export const TELL_PERFORMANCE = "sal.action.his-tell.1";
/** The engine's tick for each word of `tells`, on his slice: absent on a tree without it. */
export interface TellSlice {
  tellSince?: Readonly<Record<string, number>>;
}
/** The tick the word was put on, when the tell's row may be drawn in the idle he is in now; null when not. */
export const tellSinceOf = (s: Readonly<ManState>, names: ReadonlySet<string>): number | null => {
  if (s.action !== "idle" || !s.tells.includes(TELL_WORD) || !names.has(TELL_PERFORMANCE)) return null;
  const since = (s as Readonly<ManState> & TellSlice).tellSince?.[TELL_WORD];
  return since === undefined || !Number.isFinite(since) ? null : since;
};
/** The tell's row at the step it has reached at `tick`; null when it is not drawn (above). */
export const tellAt = (s: Readonly<ManState>, tick: number, k: number, names: ReadonlySet<string>, stepsOf?: (name: string) => number | undefined): Now | null => {
  const since = tellSinceOf(s, names);
  if (since === null || tick < since || tick < s.actionSince) return null;
  const step = Math.floor((tick - since) / k);
  const count = stepsOf?.(TELL_PERFORMANCE);
  return count !== undefined && step < count ? { name: TELL_PERFORMANCE, step, as: "PLAYS" } : null;
};
/**
 * What the body shows at `tick`: a function of his state and the tick alone. `k` is ticks a puppet step
 * (clock.tickHz / clock.puppetStepHz). The step is counted from the action's first tick, so the pose changes
 * only on a puppet step. An action that is over (tick >= actionUntil) holds the home pose.
 * While his action is `idle` he holds the home pose, unless `idles` is true: then he plays the idle row the
 * engine's draw names (`idlePick % rows` of `idleRows`, from `actionSince`), whole and once, and then holds the
 * home pose. `stepsOf` gives a performance's steps; left out, an idle holds the home pose.
 * `idles` IS OFF IN THE GAME TODAY (IDLE_ROWS_DRAWN, above; man.ts passes it): MEASURED Dec 2, 2026, 2:42 PM MT with it on, three
 * nights of 14,400 ticks (seeds 1987, 2, 3; engine c0aeb333): 8 ticks inside an ease put the cigar's tip over the
 * bound of 227.56 mm, the largest 375.06 mm (seed 1987 tick 7780), and 72 changes of the cigar between his mouth
 * and a hand moved its tip 2 mm or more. Two causes. An action that starts inside the ease of the start before
 * is eased from the old row's own pose, not from the pose in between that was drawn: the slice names one start
 * back and no more. And idle 2 takes the cigar at its step 6, inside the 9 steps of the ease into it.
 */
/** One piece of a chained draw performance, from the body's record (M83). */
export interface ChainInfo {
  piece: "takeUp" | "card" | "putDown" | "sweep";
  /** Seat name ("Donnie", "You", "Vince", "Sal") for a piece aimed at a place; omitted or null for shared pieces (takeUp, putDown). */
  to?: string | null;
  startPose: string;
  endPose: string;
  /** Overlapping lead steps trimmed when this piece follows another piece in a chain (0 when omitted). */
  leadSteps?: number;
}
/** One row of the body's record that belongs to a draw chain (M83). */
export interface ChainRow {
  name: string;
  steps: number;
  chain: ChainInfo;
  cardLeaves?: readonly { step: number; to?: string }[];
}
/** One segment of a built chain: which performance plays, from which step, for how many steps. */
export interface ChainPiece {
  name: string;
  fromStep: number;
  length: number;
  cardLeaves: readonly number[];
}

const CHAIN_ACTIONS = new Set(["deal the draw", "dealer draws"]);
const matchesPlace = (to: string | null | undefined, place: string): boolean => to === undefined || to === null || to === place;

/**
 * THE CHAIN FOR ONE ACTION BY PLACE AND COUNT (M83).
 * Assembles [takeUp, card (x count), putDown] end-to-start with no home step between, using `chain`
 * (`piece`, `to`, `startPose`, `endPose`, `leadSteps`). Returns null unless EVERY piece for `place` exists
 * in `names` with matching poses and `count >= 1`, so today's body (which holds no `chain` rows) is untouched.
 */
export const chainFor = (
  action: string,
  args: readonly (string | number)[] | undefined,
  names: ReadonlySet<string>,
  chains: readonly ChainRow[] = [],
): ChainPiece[] | null => {
  if (!CHAIN_ACTIONS.has(action) || chains.length === 0) return null;
  const list = args ?? [];
  const place = list.find((a): a is string => typeof a === "string") ?? (action === "dealer draws" ? "Sal" : null);
  const count = list.find((a): a is number => typeof a === "number") ?? null;
  if (!place || count === null || !Number.isInteger(count) || count < 1) return null;
  const live = chains.filter((r) => names.has(r.name) && r.steps > 0);
  const takeUp = live.find((r) => r.chain.piece === "takeUp" && matchesPlace(r.chain.to, place));
  const card = live.find((r) => r.chain.piece === "card" && r.chain.to === place);
  const putDown = live.find((r) => r.chain.piece === "putDown" && matchesPlace(r.chain.to, place));
  if (!takeUp || !card || !putDown) return null;
  if (takeUp.chain.endPose !== card.chain.startPose) return null;
  if (card.chain.endPose !== card.chain.startPose) return null;
  if (card.chain.endPose !== putDown.chain.startPose) return null;
  const seg = (row: ChainRow, first: boolean): ChainPiece => {
    const lead = first ? 0 : Math.max(0, Math.min(row.chain.leadSteps ?? 0, row.steps - 1));
    const leaves = (row.cardLeaves ?? []).map((l) => l.step - lead).filter((st) => st >= 0);
    return { name: row.name, fromStep: lead, length: row.steps - lead, cardLeaves: leaves };
  };
  const out: ChainPiece[] = [seg(takeUp, true)];
  for (let i = 0; i < count; i++) out.push(seg(card, false));
  out.push(seg(putDown, false));
  return out;
};

/** Total puppet steps of a chain, and the step within the whole chain at which each card leaves his hand. */
export const chainMetrics = (pieces: readonly ChainPiece[]): { steps: number; cardLeaves: number[] } => {
  let steps = 0;
  const cardLeaves: number[] = [];
  for (const p of pieces) {
    for (const s of p.cardLeaves) cardLeaves.push(steps + s);
    steps += p.length;
  }
  return { steps, cardLeaves };
};

/** The pose at puppet step `step` of a chain (end-to-start, no home step between); null once the chain ends. */
export const chainAt = (pieces: readonly ChainPiece[], step: number): Now | null => {
  if (step < 0) return null;
  let offset = step;
  for (const p of pieces) {
    if (offset < p.length) return { name: p.name, step: p.fromStep + offset, as: "PLAYS" };
    offset -= p.length;
  }
  return null;
};

export const performanceAt = (s: Readonly<ManState>, tick: number, k: number, names: ReadonlySet<string>, shows: Shows = {}, stepsOf?: (name: string) => number | undefined, idles: boolean = false, chains: readonly ChainRow[] = []): Now => {
  const hold: Now = { name: HOME_PERFORMANCE, step: 0, as: "HOLD" };
  // The tell's row first (tellAt): then the idle's own row, where those are drawn; then the home pose.
  if (s.action === "idle") return tellAt(s, tick, k, names, stepsOf) ?? (!idles ? hold : idleAt((s as Readonly<ManState> & IdleSlice).idlePick, s.actionSince, tick, k, names, shows, stepsOf) ?? hold);
  if (tick >= s.actionUntil || tick < s.actionSince) return hold;
  const step = Math.floor((tick - s.actionSince) / k);
  const chained = chainFor(s.action, s.args, names, chains);
  if (chained) return chainAt(chained, step) ?? hold;
  const name = actFor(s, k, names) ?? playedFor(s.action, s.variant, names, shows).name;
  if (name === null) return hold;
  return { name, step, as: "PLAYS" };
};

/**
 * THE FIELDS OF A CUT on his slice (the engine's, src/core/CONTRACT.md, section K), read here by name so that
 * this folder also stands on a tree whose slice does not carry them yet: there no ease is made, as before.
 * `cut`: his action started over one that had not run out. `cutOf`: that one, with the tick it began and the
 * line as it stood on its first tick. Both are set on the puppet step an action starts and stay until the next.
 */
/** What the man was doing before, as the engine writes it (src/core/CONTRACT.md, section K). */
export interface Before {
  action: string;
  variant: number;
  since: number;
  line?: string | null;
  lineSince?: number;
}
export interface CutSlice {
  cut?: boolean;
  /** The action that was cut; null when `cut` is false. */
  cutOf?: Before | null;
  /** What he was doing until this start, written at EVERY start, an idle's too, cut or not; null before his first. */
  before?: Before | null;
}
export interface Ease {
  /** The pose he stood in when he was cut: the old performance and the step it had reached (HOLD: the home pose). */
  from: Now;
  /** Puppet steps since the cut, from 0, and the steps the ease lasts. */
  step: number;
  steps: number;
  /** 0 to 1: how much of the new action's pose is shown. 0 on the cut's own step. */
  w: number;
}
/**
 * THE EASE OUT OF A CUT (the lead, B249 and B259: no part of him and no thing he holds may jump at a cut), AND
 * OUT OF A PERFORMANCE THAT WAS LEFT WITH STEPS TO GO. For `steps` puppet steps from the tick an action began he
 * is shown between the pose he stood in the tick before and the new action's pose at this tick, by 3u² − 2u³ of
 * the steps gone by, as the stand-in eases (src/scenes/sal/puppet/pose.ts). A function of his slice and the tick
 * alone: no history is kept.
 * What he was doing before is read from `before` (written at every start, an idle's too) where the slice carries
 * it, else from `cutOf` at a cut. He is eased when the start is a cut, or when the performance drawn for the
 * action before had steps left (the engine's action is often shorter than the performance: "lean back" is 22
 * steps, sal.action.lean-back.1 is 42). A performance that had run to its last step is not eased out of: the next
 * one plays from its first step as the file has it.
 * `stepsOf` gives a performance's steps; left out, only a cut is eased.
 * Null when there is nothing to ease out of, when the ease is over, or when the slice carries no such field.
 * ONE LEVEL ONLY: an action that starts while an ease is still going is eased from the old performance's own
 * pose, not from the pose in between that was drawn.
 */
export const easeAt = (s: Readonly<ManState>, tick: number, k: number, names: ReadonlySet<string>, shows: Shows, steps: number, stepsOf?: (name: string) => number | undefined, idles: boolean = false): Ease | null => {
  const hold: Now = { name: HOME_PERFORMANCE, step: 0, as: "HOLD" };
  // THE TELL'S ROW, EASED IN. The word was put on inside this idle: for `steps` puppet steps from that tick he is
  // shown between what the idle held the tick before (the home pose, or the idle's own row) and the tell's row.
  // ONE LEVEL ONLY, as below: an ease of the idle's own start that was still going is left where it stood.
  const tell = steps > 0 ? tellSinceOf(s, names) : null;
  if (tell !== null && tell > s.actionSince && tick >= tell && tellAt(s, tick, k, names, stepsOf)) {
    const step = Math.floor((tick - tell) / k);
    if (step < steps) {
      const from = (idles ? idleAt((s as Readonly<ManState> & IdleSlice).idlePick, s.actionSince, tell - 1, k, names, shows, stepsOf) : null) ?? hold;
      const u = step / steps;
      return { from, step, steps, w: u * u * (3 - 2 * u) };
    }
  }
  const start = easeOfStart(s, tick, k, names, shows, steps, stepsOf, idles);
  if (start) return start;
  // The idle began with the word already on, so he comes into the tell's row at a step past its first, and nothing
  // above eases him (the action before had run out): he is eased from the home pose, from the idle's first tick.
  if (tell !== null && tell <= s.actionSince && tick >= s.actionSince) {
    const step = Math.floor((tick - s.actionSince) / k);
    const into = tellAt(s, s.actionSince, k, names, stepsOf);
    if (into && into.step > 0 && step < steps) {
      const u = step / steps;
      return { from: hold, step, steps, w: u * u * (3 - 2 * u) };
    }
  }
  return null;
};
/** The ease out of what he did before this action's start (easeAt, above, says the whole rule). */
const easeOfStart = (s: Readonly<ManState>, tick: number, k: number, names: ReadonlySet<string>, shows: Shows, steps: number, stepsOf?: (name: string) => number | undefined, idles: boolean = false): Ease | null => {
  const c = s as Readonly<ManState> & CutSlice;
  const cut = c.cut === true;
  const of = c.before ?? (cut ? c.cutOf : null);
  if (!of || !(steps > 0) || tick < s.actionSince) return null;
  // An action that is over holds the home pose (performanceAt): nothing more is eased toward. An idle has no end.
  if (s.action !== "idle" && tick >= s.actionUntil) return null;
  const step = Math.floor((tick - s.actionSince) / k);
  if (step >= steps) return null;
  const hold: Now = { name: HOME_PERFORMANCE, step: 0, as: "HOLD" };
  let from = hold;
  if (of.action === "idle") {
    // The idle before: `idlePick` is still that idle's number (it moves only when an idle begins), so it is read
    // only when the one before is an idle, never when this start is one.
    // THE TELL'S ROW, EASED OUT OF: the word is still on and was put on before this start, so the idle before drew
    // the tell's row from that tick (or from its own first tick). The step it had reached at this start is read
    // as the idle's own row is. A word taken off since has no tick on the slice: then nothing is known of it here.
    const since = s.action === "idle" ? undefined : s.tells.includes(TELL_WORD) && names.has(TELL_PERFORMANCE) ? (s as Readonly<ManState> & TellSlice).tellSince?.[TELL_WORD] : undefined;
    const tellRow: Now | null = since !== undefined && since < s.actionSince && Math.floor((s.actionSince - since) / k) < (stepsOf?.(TELL_PERFORMANCE) ?? 0) ? { name: TELL_PERFORMANCE, step: Math.floor((s.actionSince - since) / k), as: "PLAYS" } : null;
    const row = tellRow ?? (!idles || s.action === "idle" ? null : idleAt((s as Readonly<ManState> & IdleSlice).idlePick, of.since, s.actionSince, k, names, shows, stepsOf));
    // Its last step is where the row ends of itself: nothing is eased out of there unless it is a cut.
    if (row && (cut || row.step < (stepsOf?.(row.name) ?? 0) - 1)) from = row;
  } else {
    const act = actFor({ action: of.action, actionSince: of.since, lineId: of.line ?? null, lineSince: of.lineSince ?? Number.NEGATIVE_INFINITY, lastLineId: null }, k, names);
    const name = act ?? playedFor(of.action, of.variant, names, shows).name;
    if (name !== null) {
      const reached = Math.max(0, Math.floor((s.actionSince - of.since) / k));
      const count = stepsOf?.(name);
      // Not a cut: he is eased only out of a performance that had steps left.
      if (!cut && (count === undefined || reached >= count - 1)) return null;
      from = { name, step: count === undefined ? reached : Math.min(reached, count - 1), as: "PLAYS" };
    }
  }
  // Out of the home pose into the home pose there is nothing to ease (a start with no cut over an action he does not play).
  if (!cut && from.as === "HOLD") return null;
  const u = step / steps;
  return { from, step, steps, w: u * u * (3 - 2 * u) };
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
