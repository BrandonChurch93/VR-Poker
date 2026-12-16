// Vince's parts and his stand-in flags, each flag with its part id of parts/PARTS.json as a plain string
// (src/core/CONTRACT.md, F: the parts check reads the source for these calls).
//
// BUILT (the lead's B8028 rule i and B8030, Dec 15, 2026): his body, skeleton and clothes are public/assets/men/
// vince-body.{film,rough}.glb and his head with its face shapes and his toothpick is vince-head.{film,rough}.glb; the game loads them
// (./built/index.ts, ./built/shipped.ts) and no flag call for them is left here. An action is built where the body's
// file holds at least as many performances of it as its row of the register asks for and the game draws them
// (./built/played.ts); its flag call is gone too.
//
// All his frequent actions have three performances on each tier. Looks are not body clips:
// the live layer drives eyes, head and shoulders from three independently timed alternatives
// (faces/live.ts). The running puppet chooses them, including when he leans toward the player.
import type { Flags } from "../sal/puppet/character";

const NOOP = (): void => {};
const NOOP_STR = (): string => "";

/** The puppet's actions whose part is built: nothing is flagged for them. */
const BUILT: readonly string[] = [
  "idle", // vince.action.idle-at-the-table
  "lean in",
  "ante", // vince.action.push-a-bet
  "push a bet",
  "match the keys",
  "call",
  "raise",
  "top up", // vince.action.top-up-his-money
  "knock", // vince.action.check
  "show his cards",
  "puff his cigar", // the small business of a man with nothing to do is how he idles at the table
  "square the deck",
  "shoot his cuffs",
  "smooth his jacket",
  "fix his hair",
  "play with his chain",
  "drum the rail",
  "eat a peanut",
  "look at his cards",
  "fold",
  "ask for cards",
  "pull in the pot",
  "laugh",
  "lean back",
  "sip",
];
// Asking for cards is also the swap: his discards go down and the new cards come up. The file's one clip of the swap is drawn
// after his ask where his rest follows it (./built/played.ts, BOOK.thenOf; src/scenes/men/drawn.ts): no flag of its own.

/**
 * The act that goes with one line of his (the detail of its row in script/lines.json), for the lines whose
 * act is an action of the puppet's table. BUILT: the body's file holds `vince.act.<line>.1` for each and the action
 * begun with the line draws it (./built/played.ts, actFor). A line's directed look is played
 * separately in ../men/lineacts.ts so that it does not interrupt the hands.
 */
const ACTS: Flags["acts"] = {
  "C6.21": { action: "laugh", flag: NOOP_STR }, // the one time Vince laughs
  "E1.06": { action: "nod", flag: NOOP_STR }, // a small nod
};

export const VINCE_FLAGS: Flags = {
  acts: ACTS,
  // His built body and head are what the game loads: no shape of his is flagged.
  shapes: NOOP,
  action: NOOP,
  look: NOOP,
  // His tell is built: his body draws its performance inside his rest when the word shows (./built/played.ts,
  // BOOK.tell; src/scenes/men/drawn.ts). No flag.
  tell: NOOP,
};

/** The names of the action table that have a part of his, built or still flagged. */
export const VINCE_FLAGGED: readonly string[] = BUILT;
