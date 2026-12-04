// WHICH PERFORMANCE OF DONNIE'S BODY FILE PLAYS FOR WHAT THE PUPPET SAYS DONNIE DOES.
// No three.js here so Node tests can verify every mapping against src/scenes/donnie/parts.ts and the GLB.
import type { ManState } from "../../../core/world";
import { ACTIONS, LOOK_ACTIONS, LOOK_VARIANTS } from "../../sal/puppet/actions";

/** Puppet action -> Donnie part id, matching src/scenes/donnie/parts.ts. */
export const PART_OF: Readonly<Record<string, string>> = {
  idle: "donnie.action.idle-at-the-table",
  ante: "donnie.action.push-a-bet",
  "push a bet": "donnie.action.push-a-bet",
  "match the keys": "donnie.action.push-a-bet",
  call: "donnie.action.call",
  raise: "donnie.action.raise",
  "top up": "donnie.action.top-up-his-money",
  "look at his cards": "donnie.action.look-at-his-cards",
  knock: "donnie.action.check",
  fold: "donnie.action.fold",
  "ask for cards": "donnie.action.ask-for-cards",
  "show his cards": "donnie.action.show-his-cards",
  "pull in the pot": "donnie.action.pull-in-the-pot",
  laugh: "donnie.action.laugh",
  "lean back": "donnie.action.lean-back",
  sip: "donnie.action.sip",
  "lean in": "donnie.action.look-at-the-player",
  // Table fidgets / idle business (mapped directly to dedicated Donnie fidget performances when present)
  "puff his cigar": "donnie.action.idle-at-the-table",
  "square the deck": "donnie.action.idle-at-the-table",
  "shoot his cuffs": "donnie.action.idle-at-the-table",
  "smooth his jacket": "donnie.action.idle-at-the-table",
  "fix his hair": "donnie.action.idle-at-the-table",
  "play with his chain": "donnie.action.idle-at-the-table",
  "drum the rail": "donnie.action.idle-at-the-table",
  "eat a peanut": "donnie.action.idle-at-the-table",
};

/** Optional dedicated performance overrides for Donnie's signature idle business fidgets. */
export const BUSINESS_OF: Readonly<Record<string, string>> = {
  "fix his hair": "donnie.action.idle-at-the-table.2",
  "play with his chain": "donnie.action.idle-at-the-table.3",
  "drum the rail": "donnie.action.idle-at-the-table.4",
  "eat a peanut": "donnie.action.idle-at-the-table.5",
};

/** Line id -> puppet action that is its act (matching src/scenes/donnie/parts.ts ACTS). */
export const ACT_OF_LINE: Readonly<Record<string, string>> = {
  "B13.02": "laugh",
  "C6.04": "laugh",
  "D2.78": "laugh",
};

/** Home pose: first step of his idle-at-the-table performance. */
export const HOME_PERFORMANCE = "donnie.action.idle-at-the-table.1";

export type PlayedKind = "PLAYS" | "NONE" | "UNKNOWN";
export interface Played {
  kind: PlayedKind;
  name: string | null;
  why: string;
}

/** How many performances "<part>.<n>" the file holds, by its list of names. */
export const countOf = (part: string, names: ReadonlySet<string>): number => {
  let n = 0;
  while (names.has(`${part}.${n + 1}`)) n += 1;
  return n;
};

/** Resolve one puppet action and variant against the GLB's performance names. */
export const playedFor = (action: string, variant: number, names: ReadonlySet<string>): Played => {
  const biz = BUSINESS_OF[action];
  if (biz && names.has(biz)) {
    return { kind: "PLAYS", name: biz, why: `Donnie signature business performance ${biz}` };
  }
  const part = PART_OF[action];
  if (!part) return { kind: "NONE", name: null, why: "parts.ts names no part for this action" };
  const inFile = countOf(part, names);
  if (inFile === 0) return { kind: "NONE", name: null, why: `the file holds no performance of ${part}` };
  const variants = ACTIONS[action]?.variants ?? 1;
  if (variants !== inFile) {
    if (variants === 1) {
      return {
        kind: "UNKNOWN",
        name: `${part}.1`,
        why: `puppet has 1 of ${action}, file has ${inFile} of ${part}; number 1 plays`,
      };
    }
    const idx = ((variant % inFile) + inFile) % inFile;
    return { kind: "PLAYS", name: `${part}.${idx + 1}`, why: `variant ${variant} mapped to ${part}.${idx + 1}` };
  }
  const idx = Math.max(0, Math.min(inFile - 1, variant));
  return {
    kind: "PLAYS",
    name: `${part}.${idx + 1}`,
    why: variants === 1 ? "one in the puppet, one in the file" : `variant ${idx} plays ${part}.${idx + 1} (${variants} and ${inFile})`,
  };
};

/** Line-specific act performance when the action began with that line. */
export const actFor = (
  s: Readonly<Pick<ManState, "action" | "actionSince" | "lineId" | "lineSince" | "lastLineId">>,
  k: number,
  names: ReadonlySet<string>,
): string | null => {
  const line = s.lineId ?? s.lastLineId ?? null;
  if (line === null || ACT_OF_LINE[line] !== s.action) return null;
  const late = s.actionSince - s.lineSince;
  if (late < 0 || late >= 2 * k) return null;
  const name = `donnie.act.${line}.1`;
  return names.has(name) ? name : null;
};

export interface Now {
  name: string;
  step: number;
  as: "PLAYS" | "HOLD";
}

/** Deterministic performance + puppet step at `tick` from Donnie's state alone. */
export const performanceAt = (s: Readonly<ManState>, tick: number, k: number, names: ReadonlySet<string>): Now => {
  const hold: Now = { name: HOME_PERFORMANCE, step: 0, as: "HOLD" };
  if (s.action === "idle" || tick >= s.actionUntil || tick < s.actionSince) return hold;
  const name = actFor(s, k, names) ?? playedFor(s.action, s.variant, names).name;
  if (name === null) return hold;
  return { name, step: Math.floor((tick - s.actionSince) / k), as: "PLAYS" };
};

export const LOOKS = { actions: LOOK_ACTIONS, variants: LOOK_VARIANTS } as const;
