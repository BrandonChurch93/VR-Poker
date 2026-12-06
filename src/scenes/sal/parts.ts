// Big Sal's parts are built (B441 #3): no stand-in flag calls remain here.
// `ACTS` keeps the puppet's line-to-action mapping; `SAL_FLAGS` and `SAL_FLAGGED` keep the Character interface intact.
import type { Flags } from "./puppet/character";

const NOOP = (): void => {};
const NOOP_STR = (): string => "";

const ACTS: Flags["acts"] = {
  "C9.03": { action: "lean in", flag: NOOP_STR }, // he leans in
  "D2.10": { action: "laugh", flag: NOOP_STR }, // a big laugh first
  "D2.34": { action: "lean in", flag: NOOP_STR }, // leaning in
  "D2.38": { action: "laugh", flag: NOOP_STR }, // laughing
  "E8.06": { action: "puff his cigar", flag: NOOP_STR }, // he puffs
  "H1.04": { action: "lean back", flag: NOOP_STR }, // he leans back out of reach
};

export const SAL_FLAGS: Flags = {
  acts: ACTS,
  shapes: NOOP,
  action: NOOP,
  look: NOOP,
  tell: NOOP,
};

/** The action names covered by Sal's built body performances. */
export const SAL_FLAGGED: readonly string[] = [
  "idle",
  "ante",
  "push a bet",
  "match the keys",
  "call",
  "raise",
  "top up",
  "look at his cards",
  "knock",
  "fold",
  "ask for cards",
  "show his cards",
  "pull in the pot",
  "laugh",
  "lean back",
  "sip",
  "call the ante",
  "shuffle",
  "deal",
  "deal the draw",
  "dealer draws",
  "gather the cards",
  "push the pot",
  "slide stacks back",
  "take stacks back",
  "lean in",
  "puff his cigar",
  "square the deck",
  "shoot his cuffs",
  "smooth his jacket",
  "fix his hair",
  "play with his chain",
  "drum the rail",
  "eat a peanut",
  "serve",
];
