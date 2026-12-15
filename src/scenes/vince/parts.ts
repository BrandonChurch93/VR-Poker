// Vince's parts and his stand-in flags, each flag with its part id of parts/PARTS.json as a plain string
// (src/core/CONTRACT.md, F: the parts check reads the source for these calls).
//
// BUILT (the lead's B8028 rule i and B8030, Dec 15, 2026): his body, skeleton and clothes are public/assets/men/
// vince-body.{film,rough}.glb and his head with its face shapes and his toothpick is vince-head.{film,rough}.glb; the game loads them
// (./built/index.ts, ./built/shipped.ts) and no flag call for them is left here. An action is built where the body's
// file holds at least as many performances of it as its row of the register asks for and the game draws them
// (./built/played.ts); its flag call is gone too.
//
// STILL FLAGGED, each call left on purpose: an action whose row asks for at least acting.actionVariantsMin
// performances where the file holds fewer; the two looks (the game's look is the live layer's and the file holds
// one clip of each where the row asks for three); the swap and the tell (one clip each in the file, started by no code).
import { standIn } from "../../core/parts";
import type { Flags } from "../sal/puppet/character";

const NOOP = (): void => {};
const NOOP_STR = (): string => "";

/** The puppet's actions whose part is built: nothing is flagged for them. */
const BUILT: readonly string[] = [
  "idle", // vince.action.idle-at-the-table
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
];

/** The puppet's actions whose part is still a stand-in by its row's own words: the flag stays. */
const ACTION: Record<string, () => string> = {
  "look at his cards": () => standIn("vince.action.look-at-his-cards"), // 1 of 3 in the file
  fold: () => standIn("vince.action.fold"), // 2 of 3
  "ask for cards": () => standIn("vince.action.ask-for-cards"), // 2 of 3
  "pull in the pot": () => standIn("vince.action.pull-in-the-pot"), // 1 of 3
  laugh: () => standIn("vince.action.laugh"), // 1 of 3
  "lean back": () => standIn("vince.action.lean-back"), // 1 of 3
  sip: () => standIn("vince.action.sip"), // 2 of 3
  "lean in": () => standIn("vince.action.look-at-the-player"), // 1 of 3
};
// Asking for cards is also the swap: his discards go down and the new cards come up. The file's one clip of the swap is drawn
// after his ask where his rest follows it (./built/played.ts, BOOK.thenOf; src/scenes/men/drawn.ts). The flag stays until the
// register's row is brought true with the nights' count (the next commit).
const swap = ACTION["ask for cards"] ?? NOOP_STR;
ACTION["ask for cards"] = () => (standIn("vince.action.swap-cards"), swap());

/**
 * The act that goes with one line of his (the detail of its row in script/lines.json), for the lines whose
 * act is an action of the puppet's table. BUILT: the body's file holds `vince.act.<line>.1` for each and the action
 * begun with the line draws it (./built/played.ts, actFor). The other act rows of parts/PARTS.json are things he
 * does to what the player does; no code starts them and the file holds none of them.
 */
const ACTS: Flags["acts"] = {
  "C6.21": { action: "laugh", flag: NOOP_STR }, // the one time Vince laughs
  "E1.06": { action: "nod", flag: NOOP_STR }, // a small nod
};

export const VINCE_FLAGS: Flags = {
  acts: ACTS,
  // His built body and head are what the game loads: no shape of his is flagged.
  shapes: NOOP,
  action: (name) => void ACTION[name]?.(),
  look: (at) => void (at === "player" ? standIn("vince.action.look-at-the-player") : standIn("vince.action.look-at-another-man")),
  tell: () => void standIn("vince.action.his-tell"),
};

/** The names of the action table that have a part of his, built or still flagged. */
export const VINCE_FLAGGED: readonly string[] = [...BUILT, ...Object.keys(ACTION).filter((name) => !BUILT.includes(name))];
