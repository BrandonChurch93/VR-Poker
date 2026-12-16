// Big Sal's parts are built (B441 #3): no stand-in flag calls remain here.
// `ACTS` keeps the puppet's line-to-action mapping; `SAL_FLAGS` and `SAL_FLAGGED` keep the Character interface intact.
import { ACT_LINES, actActionOf } from "./puppet/actions";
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
  // The acts that are no action of the table: each plays its own performance whole (puppet/actions.ts, ACT_LINES).
  "E2.01": { action: "act E2.01", flag: NOOP_STR }, // he points at the line
  "A11.07": { action: "act A11.07", flag: NOOP_STR }, // to the man who called
  "C2.09": { action: "act C2.09", flag: NOOP_STR }, // while you pour
  "C6.02": { action: "act C6.02", flag: NOOP_STR }, // the answer to C6.01
  "C11.01": { action: "act C11.01", flag: NOOP_STR }, // after 5 seconds of your stare
  "C11.04": { action: "act C11.04", flag: NOOP_STR }, // he stares back
  "C11.05": { action: "act C11.05", flag: NOOP_STR }, // he blinks first
  "D1.58": { action: "act D1.58", flag: NOOP_STR }, // mouth full of peanuts
  "G4.08": { action: "act G4.08", flag: NOOP_STR }, // sooty
  "G4.22": { action: "act G4.22", flag: NOOP_STR }, // frosted white
  "G5.04": { action: "act G5.04", flag: NOOP_STR }, // wiping his eyes
  "G5.15": { action: "act G5.15", flag: NOOP_STR }, // he tosses his hair back first
  "C8.02": { action: "act C8.02", flag: NOOP_STR }, // in the dark, his right hand out to the near edge of the pot
  "H1.10": { action: "act H1.10", flag: NOOP_STR }, // dripping, he has not moved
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
  "turn to the player",
  "turn to a man",
  "puff his cigar",
  "square the deck",
  "shoot his cuffs",
  "smooth his jacket",
  "fix his hair",
  "play with his chain",
  "drum the rail",
  "eat a peanut",
  "serve",
  // His answers to what the player does to him and the acts of his lines (sal.answer.*, sal.act.*).
  "answer",
  ...ACT_LINES.map(actActionOf),
];
