// Donnie's parts and his stand-in flags, each flag with its part id of parts/PARTS.json as a plain string
// (src/core/CONTRACT.md, F: the parts check reads the source for these calls).
//
// BUILT (the lead's B8028 rule i and B8030, Dec 15, 2026): his body, skeleton and clothes are public/assets/men/
// donnie-body.{film,rough}.glb and his head with its face shapes is donnie-head.{film,rough}.glb; the game loads them
// (./built/index.ts, ./built/shipped.ts) and no flag call for them is left here. An action is built where the body's
// file holds at least as many performances of it as its row of the register asks for and the game draws them
// (./built/played.ts); its flag call is gone too.
//
// Looks are not body clips: the live layer drives eyes, head and shoulders from three independently
// timed alternatives (faces/live.ts). The running puppet chooses them, including when he leans in.
import { standIn } from "../../core/parts";
import type { Flags } from "../sal/puppet/character";

const NOOP = (): void => {};
const NOOP_STR = (): string => "";

/** The puppet's actions whose part is built: nothing is flagged for them. */
const BUILT: readonly string[] = [
  "idle", // donnie.action.idle-at-the-table
  "lean in",
  "ante", // donnie.action.push-a-bet
  "push a bet",
  "match the keys",
  "call",
  "raise",
  "top up", // donnie.action.top-up-his-money
  "look at his cards",
  "knock", // donnie.action.check
  "fold",
  "ask for cards", // donnie.action.ask-for-cards; the swap's flag stays below
  "show his cards",
  "pull in the pot",
  "laugh",
  "lean back",
  "sip",
  "puff his cigar", // the small business of a man with nothing to do is how he idles at the table
  "square the deck",
  "shoot his cuffs",
  "smooth his jacket",
  "fix his hair",
  "play with his chain",
  "drum the rail",
  "eat a peanut",
];

/** The puppet's actions whose part is still a stand-in by its row's own words: the flag stays. */
const ACTION: Record<string, () => string> = {
  "ask for cards": () => standIn("donnie.action.swap-cards"),
};

/**
 * The act that goes with one line of his (the detail of its row in script/lines.json), for the lines whose
 * act is an action of the puppet's table. BUILT: the body's file holds `donnie.act.<line>.1` for each and the action
 * begun with the line draws it (./built/played.ts, actFor). A line's directed look is played
 * separately in ../men/lineacts.ts so that it does not interrupt the hands.
 */
const ACTS: Flags["acts"] = {
  "B13.02": { action: "laugh", flag: NOOP_STR }, // laughing
  "C6.04": { action: "laugh", flag: NOOP_STR }, // laughing
  "D2.78": { action: "laugh", flag: NOOP_STR }, // laughing
};

export const DONNIE_FLAGS: Flags = {
  acts: ACTS,
  // His built body and head are what the game loads: no shape of his is flagged.
  shapes: NOOP,
  action: (name) => void ACTION[name]?.(),
  look: NOOP,
  // His tell is built: his body draws its performance inside his rest when the word shows (./built/played.ts,
  // BOOK.tell; src/scenes/men/drawn.ts). No flag.
  tell: NOOP,
};

/** The names of the action table that have a part of his, built or still flagged. */
export const DONNIE_FLAGGED: readonly string[] = [...BUILT, ...Object.keys(ACTION).filter((name) => !BUILT.includes(name))];
