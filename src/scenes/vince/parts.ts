// Vince's stand-ins flag themselves here, each with its part id of parts/PARTS.json as a plain string
// (src/core/CONTRACT.md, F: the parts check reads the source for these calls). When a part is built, its
// line here goes. An action of the puppet's table that has no part of its own is not in the table below.
import { standIn } from "../../core/parts";
import type { Flags } from "../sal/puppet/character";

const ACTION: Record<string, () => string> = {
  idle: () => standIn("vince.action.idle-at-the-table"),
  ante: () => standIn("vince.action.push-a-bet"),
  "push a bet": () => standIn("vince.action.push-a-bet"),
  "match the keys": () => standIn("vince.action.push-a-bet"),
  call: () => standIn("vince.action.call"),
  raise: () => standIn("vince.action.raise"),
  "top up": () => standIn("vince.action.top-up-his-money"),
  "look at his cards": () => standIn("vince.action.look-at-his-cards"),
  knock: () => standIn("vince.action.check"),
  fold: () => standIn("vince.action.fold"),
  "ask for cards": () => standIn("vince.action.ask-for-cards"),
  "show his cards": () => standIn("vince.action.show-his-cards"),
  "pull in the pot": () => standIn("vince.action.pull-in-the-pot"),
  laugh: () => standIn("vince.action.laugh"),
  "lean back": () => standIn("vince.action.lean-back"),
  sip: () => standIn("vince.action.sip"),
  "lean in": () => standIn("vince.action.look-at-the-player"),
  // The small business of a man with nothing to do is how he idles at the table.
  "puff his cigar": () => standIn("vince.action.idle-at-the-table"),
  "square the deck": () => standIn("vince.action.idle-at-the-table"),
  "shoot his cuffs": () => standIn("vince.action.idle-at-the-table"),
  "smooth his jacket": () => standIn("vince.action.idle-at-the-table"),
  "fix his hair": () => standIn("vince.action.idle-at-the-table"),
  "play with his chain": () => standIn("vince.action.idle-at-the-table"),
  "drum the rail": () => standIn("vince.action.idle-at-the-table"),
  "eat a peanut": () => standIn("vince.action.idle-at-the-table"),
};
// Asking for cards is also the swap: his discards go down and the new cards come up.
const swap = ACTION["ask for cards"];
ACTION["ask for cards"] = () => (standIn("vince.action.swap-cards"), swap());

/**
 * The act that goes with one line of his (the detail of its row in script/lines.json), for the lines whose
 * act is an action of the puppet's table. STAND-IN, and far from all of them: the other act rows of
 * parts/PARTS.json are things he does to what the player does, which Phase 2 does not have yet.
 */
const ACTS: Flags["acts"] = {
  "C6.21": { action: "laugh", flag: () => standIn("vince.act.C6.21") }, // the one time Vince laughs
  "D2.r04": { action: "laugh", flag: () => standIn("vince.action.laugh") }, // the script's cue for his one laugh sound (F1.17), said under Donnie's D2.78: the body laughs with it (B3772 (2))
  "E1.06": { action: "nod", flag: () => standIn("vince.act.E1.06") }, // a small nod
};

export const VINCE_FLAGS: Flags = {
  acts: ACTS,
  shapes(stage, { body, head, own }) {
    // The body marks everything under it; the head and his own thing then mark their own shapes.
    stage.standIn("vince.body", body);
    stage.standIn("vince.head", head);
    if (own) stage.standIn("vince.toothpick", own);
    // Joints as straight rods, clothes as flat colours, the face as marks: no shapes of their own yet.
    standIn("vince.skeleton");
    standIn("vince.clothes");
    standIn("vince.face-shapes");
  },
  action: (name) => void ACTION[name]?.(),
  look: (at) => void (at === "player" ? standIn("vince.action.look-at-the-player") : standIn("vince.action.look-at-another-man")),
  tell: () => void standIn("vince.action.his-tell"),
};

/** The names of the action table that flag a part of his. */
export const VINCE_FLAGGED: readonly string[] = Object.keys(ACTION);
