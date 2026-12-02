// Donnie's stand-ins flag themselves here, each with its part id of parts/PARTS.json as a plain string
// (src/core/CONTRACT.md, F: the parts check reads the source for these calls). When a part is built, its
// line here goes. An action of the puppet's table that has no part of its own is not in the table below.
import { standIn } from "../../core/parts";
import type { Flags } from "../sal/puppet/character";

const ACTION: Record<string, () => string> = {
  idle: () => standIn("donnie.action.idle-at-the-table"),
  ante: () => standIn("donnie.action.push-a-bet"),
  "push a bet": () => standIn("donnie.action.push-a-bet"),
  "match the keys": () => standIn("donnie.action.push-a-bet"),
  call: () => standIn("donnie.action.call"),
  raise: () => standIn("donnie.action.raise"),
  "top up": () => standIn("donnie.action.top-up-his-money"),
  "look at his cards": () => standIn("donnie.action.look-at-his-cards"),
  knock: () => standIn("donnie.action.check"),
  fold: () => standIn("donnie.action.fold"),
  "ask for cards": () => standIn("donnie.action.ask-for-cards"),
  "show his cards": () => standIn("donnie.action.show-his-cards"),
  "pull in the pot": () => standIn("donnie.action.pull-in-the-pot"),
  laugh: () => standIn("donnie.action.laugh"),
  "lean back": () => standIn("donnie.action.lean-back"),
  sip: () => standIn("donnie.action.sip"),
  "lean in": () => standIn("donnie.action.look-at-the-player"),
  // The small business of a man with nothing to do is how he idles at the table.
  "puff his cigar": () => standIn("donnie.action.idle-at-the-table"),
  "square the deck": () => standIn("donnie.action.idle-at-the-table"),
  "shoot his cuffs": () => standIn("donnie.action.idle-at-the-table"),
  "smooth his jacket": () => standIn("donnie.action.idle-at-the-table"),
  "fix his hair": () => standIn("donnie.action.idle-at-the-table"),
  "play with his chain": () => standIn("donnie.action.idle-at-the-table"),
  "drum the rail": () => standIn("donnie.action.idle-at-the-table"),
  "eat a peanut": () => standIn("donnie.action.idle-at-the-table"),
};
// Asking for cards is also the swap: his discards go down and the new cards come up.
const swap = ACTION["ask for cards"];
ACTION["ask for cards"] = () => (standIn("donnie.action.swap-cards"), swap());

/**
 * The act that goes with one line of his (the detail of its row in script/lines.json), for the lines whose
 * act is an action of the puppet's table. STAND-IN, and far from all of them: the other act rows of
 * parts/PARTS.json are things he does to what the player does, which Phase 2 does not have yet.
 */
const ACTS: Flags["acts"] = {
  "B13.02": { action: "laugh", flag: () => standIn("donnie.act.B13.02") }, // laughing
  "C6.04": { action: "laugh", flag: () => standIn("donnie.act.C6.04") }, // laughing
  "D2.78": { action: "laugh", flag: () => standIn("donnie.act.D2.78") }, // laughing
};

export const DONNIE_FLAGS: Flags = {
  acts: ACTS,
  shapes(stage, { body, head, own }) {
    // The body marks everything under it; the head and his own thing then mark their own shapes.
    stage.standIn("donnie.body", body);
    stage.standIn("donnie.head", head);
    void own;
    // Joints as straight rods, clothes as flat colours, the face as marks: no shapes of their own yet.
    standIn("donnie.skeleton");
    standIn("donnie.clothes");
    standIn("donnie.face-shapes");
  },
  action: (name) => void ACTION[name]?.(),
  look: (at) => void (at === "player" ? standIn("donnie.action.look-at-the-player") : standIn("donnie.action.look-at-another-man")),
  tell: () => void standIn("donnie.action.his-tell"),
};

/** The names of the action table that flag a part of his. */
export const DONNIE_FLAGGED: readonly string[] = Object.keys(ACTION);
