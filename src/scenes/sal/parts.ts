// Big Sal's stand-ins flag themselves here, each with its part id of parts/PARTS.json as a plain string
// (src/core/CONTRACT.md, F: the parts check reads the source for these calls). When a part is built, its
// line here goes. An action of the puppet's table that has no part of its own is not in the table below.
import { standIn } from "../../core/parts";
import { builtPlays } from "./built";
import type { Flags } from "./puppet/character";

const ACTION: Record<string, () => string> = {
  idle: () => standIn("sal.action.idle-at-the-table"),
  ante: () => standIn("sal.action.push-a-bet"),
  "push a bet": () => standIn("sal.action.push-a-bet"),
  "match the keys": () => standIn("sal.action.push-a-bet"),
  call: () => standIn("sal.action.call"),
  raise: () => standIn("sal.action.raise"),
  "top up": () => standIn("sal.action.top-up-his-money"),
  "look at his cards": () => standIn("sal.action.look-at-his-cards"),
  knock: () => standIn("sal.action.check"),
  fold: () => standIn("sal.action.fold"),
  "ask for cards": () => standIn("sal.action.ask-for-cards"),
  "show his cards": () => standIn("sal.action.show-his-cards"),
  "pull in the pot": () => standIn("sal.action.pull-in-the-pot"),
  laugh: () => standIn("sal.action.laugh"),
  "lean back": () => standIn("sal.action.lean-back"),
  sip: () => standIn("sal.action.sip"),
  "call the ante": () => standIn("sal.action.call-the-ante"),
  shuffle: () => standIn("sal.action.shuffle"),
  deal: () => standIn("sal.action.deal"),
  "deal the draw": () => standIn("sal.action.deal-the-draw"),
  "dealer draws": () => standIn("sal.action.deal-the-draw"),
  "push the pot": () => standIn("sal.action.push-the-pot"),
  "lean in": () => standIn("sal.action.look-at-the-player"),
  // The small business of a man with nothing to do is how he idles at the table.
  "puff his cigar": () => standIn("sal.action.idle-at-the-table"),
  "square the deck": () => standIn("sal.action.idle-at-the-table"),
  "shoot his cuffs": () => standIn("sal.action.idle-at-the-table"),
  "smooth his jacket": () => standIn("sal.action.idle-at-the-table"),
  "fix his hair": () => standIn("sal.action.idle-at-the-table"),
  "play with his chain": () => standIn("sal.action.idle-at-the-table"),
  "drum the rail": () => standIn("sal.action.idle-at-the-table"),
  "eat a peanut": () => standIn("sal.action.idle-at-the-table"),
};
// Asking for cards is also the swap: his discards go down and the new cards come up.
const swap = ACTION["ask for cards"];
ACTION["ask for cards"] = () => (standIn("sal.action.swap-cards"), swap());

/**
 * The act that goes with one line of his (the detail of its row in script/lines.json), for the lines whose
 * act is an action of the puppet's table. STAND-IN, and far from all of them: the other act rows of
 * parts/PARTS.json are things he does to what the player does, which Phase 2 does not have yet.
 */
const ACTS: Flags["acts"] = {
  "C9.03": { action: "lean in", flag: () => standIn("sal.act.C9.03") }, // he leans in
  "D2.10": { action: "laugh", flag: () => standIn("sal.act.D2.10") }, // a big laugh first
  "D2.34": { action: "lean in", flag: () => standIn("sal.act.D2.34") }, // leaning in
  "D2.38": { action: "laugh", flag: () => standIn("sal.act.D2.38") }, // laughing
  "E8.06": { action: "puff his cigar", flag: () => standIn("sal.act.E8.06") }, // he puffs
  "H1.04": { action: "lean back", flag: () => standIn("sal.act.H1.04") }, // he leans back out of reach
};

export const SAL_FLAGS: Flags = {
  acts: ACTS,
  shapes(stage, { body, head, own }) {
    // The body marks everything under it; the head and his own thing then mark their own shapes.
    stage.standIn("sal.body", body);
    stage.standIn("sal.head", head);
    if (own) stage.standIn("sal.cigar", own);
    // Joints as straight rods, clothes as flat colours, the face as marks: no shapes of their own yet.
    standIn("sal.skeleton");
    standIn("sal.clothes");
    standIn("sal.face-shapes");
  },
  // The built man plays this action and variant himself: no stand-in flag is raised for it (the lead, B262).
  action: (name, variant) => void (builtPlays(name, variant) ? undefined : ACTION[name]?.()),
  look: (at) => void (at === "player" ? standIn("sal.action.look-at-the-player") : standIn("sal.action.look-at-another-man")),
  tell: () => void standIn("sal.action.his-tell"),
};

/** The names of the action table that flag a part of his. */
export const SAL_FLAGGED: readonly string[] = Object.keys(ACTION);
